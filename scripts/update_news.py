import os
import json
import re
import time
import urllib.request
import xml.etree.ElementTree as ET
from google import genai

# 1. แหล่งข่าว RSS ฟุตบอลจากหลายเว็บไซต์
RSS_FEEDS = [
    "https://feeds.bbci.co.uk/sport/football/rss.xml",
    "https://www.skysports.com/rss/12040"
]

def fetch_rss_items(limit_per_feed=6):
    collected = []
    for url in RSS_FEEDS:
        try:
            req = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0"})
            with urllib.request.urlopen(req, timeout=15) as resp:
                xml_data = resp.read()
            root = ET.fromstring(xml_data)
            items = root.findall(".//item")[:limit_per_feed]
            for item in items:
                title = item.findtext("title", "").strip()
                desc = re.sub(r"<[^>]+>", "", item.findtext("description", "")).strip()
                if title:
                    collected.append({"title": title, "summary": desc[:300]})
        except Exception as e:
            print(f"Skip feed {url}: {e}")
    return collected

def get_candidate_models(client):
    # ดึงรายชื่อโมเดล Gemini ทั้งหมดที่บัญชีรองรับ generateContent มาเป็นตัวสำรองอัตโนมัติ
    candidates = ["models/gemini-3.8-flash"]
    try:
        for m in client.models.list():
            name = getattr(m, "name", "")
            actions = getattr(m, "supported_actions", []) or []
            if "gemini" in name.lower() and "generateContent" in actions:
                # ข้ามโมเดลเฉพาะทางที่ไม่เหมาะกับการสร้าง JSON ข่าว
                if any(skip in name.lower() for skip in ["embedding", "imagen", "veo", "tts", "audio", "robotics", "computer-use"]):
                    continue
                if name not in candidates:
                    candidates.append(name)
    except Exception as e:
        print(f"Could not list extra models: {e}")

    # จัดลำดับให้ลองรุ่น flash / lite ก่อน เพราะตอบสนองเร็วและโควตาเยอะ
    primary = candidates[:1]
    flash_others = [m for m in candidates[1:] if "flash" in m.lower() or "lite" in m.lower()]
    remaining = [m for m in candidates[1:] if m not in flash_others]
    return primary + flash_others + remaining

def generate_thai_news(raw_items):
    client = genai.Client(api_key=os.environ["GEMINI_API_KEY"])
    prompt = f"""
คุณเป็นบรรณาธิการข่าวฟุตบอลชาวไทย จงคัดเลือกข่าวที่สำคัญที่สุด 8 ข่าวจากรายการด้านล่าง
แล้วเรียบเรียงใหม่เป็นภาษาไทยสไตล์สื่อกีฬา (ห้ามคัดลอกตรงตัว ให้สรุปและเขียนใหม่ให้อ่านสนุก น่าติดตาม)

ข้อมูลข่าวดิบ:
{json.dumps(raw_items, ensure_ascii=False)}

ตอบกลับเป็น JSON Object เท่านั้น ตามโครงสร้างนี้:
{{
  "breaking_news": ["พาดหัวข่าวด่วนสั้นๆ 4 ข้อ"],
  "articles": [
    {{
      "id": 101,
      "featured": true,
      "category": "เลือก 1 ค่าจาก: พรีเมียร์ลีก, ไทยลีก, ลาลีกา, แชมเปียนส์ลีก, ตลาดซื้อขาย",
      "title": "พาดหัวข่าวภาษาไทย",
      "excerpt": "คำโปรยสั้นๆ 2 บรรทัด",
      "image": "https://images.unsplash.com/photo-1522778119026-d647f0596c20?auto=format&fit=crop&w=1000&q=80",
      "author": "กองบรรณาธิการ SIAMFOOTBALL",
      "timeAgo": "อัปเดตวันนี้",
      "views": "12,500",
      "content": ["ย่อหน้าที่ 1", "ย่อหน้าที่ 2", "ย่อหน้าที่ 3"]
    }}
  ]
}}
หมายเหตุ: ให้ตั้งค่า featured เป็น true เฉพาะ 4 ข่าวแรก และ false สำหรับข่าวที่เหลือ
"""
    models_to_try = get_candidate_models(client)
    print("Available models to try:", models_to_try)

    last_error = None
    for model_name in models_to_try:
        for attempt in range(1, 3):
            try:
                print(f"Trying {model_name} (attempt {attempt})...")
                response = client.models.generate_content(
                    model=model_name,
                    contents=prompt,
                    config={"response_mime_type": "application/json"}
                )
                return json.loads(response.text)
            except Exception as e:
                last_error = e
                print(f"Model {model_name} attempt {attempt} failed: {e}")
                time.sleep(5)

    raise RuntimeError(f"All models failed. Last error: {last_error}")

def update_data_js(ai_data):
    with open("js/data.js", "r", encoding="utf-8") as f:
        js_code = f.read()

    breaking_js = "const BREAKING_NEWS = " + json.dumps(ai_data["breaking_news"], ensure_ascii=False, indent=2) + ";"
    articles_js = "const NEWS_ARTICLES = " + json.dumps(ai_data["articles"], ensure_ascii=False, indent=2) + ";"

    js_code = re.sub(r"const BREAKING_NEWS = \[[\s\S]*?\];", breaking_js, js_code, count=1)
    js_code = re.sub(r"const NEWS_ARTICLES = \[[\s\S]*?\];", articles_js, js_code, count=1)

    with open("js/data.js", "w", encoding="utf-8") as f:
        f.write(js_code)

if __name__ == "__main__":
    raw = fetch_rss_items()
    if raw:
        structured = generate_thai_news(raw)
        update_data_js(structured)
        print("Updated js/data.js successfully.")