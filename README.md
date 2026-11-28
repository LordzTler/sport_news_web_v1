# SIAMFOOTBALL — เว็บข่าวฟุตบอลสไตล์ SiamSport

โปรเจกต์เว็บไซต์ข่าวสารฟุตบอลสไตล์สื่อกีฬาไทย (โทนแดง-ดำ-ขาว) สร้างด้วย **HTML5 + CSS3 + Vanilla JavaScript** แบบไม่มี Dependency เพื่อความเสถียรสูงสุด เปิดใช้งานและแก้ไขต่อใน **VS Code** ได้ทันทีโดยไม่ติดปัญหา `npm install` หรือ CORS

## โครงสร้างโฟลเดอร์
```text
siamsport-football-web/
├── index.html          # หน้าหลักของเว็บไซต์
├── css/
│   └── style.css       # สไตล์ทั้งหมด (รองรับ Responsive + Dark Mode)
├── js/
│   ├── data.js         # ข้อมูลข่าว ผลบอลสด ตารางคะแนน โปรแกรม และไฮไลท์ (แก้ไขง่าย)
│   └── app.js          # ระบบกรองหมวดหมู่ ค้นหา หน้าต่างอ่านข่าว และสลับธีม
└── README.md
```

## วิธีเปิดรันใน VS Code
1. แตกไฟล์ `siamsport-football-web.zip`
2. เปิดโปรแกรม **VS Code** แล้วเลือก `File > Open Folder...` เลือกโฟลเดอร์ `siamsport-football-web`
3. วิธีพรีวิว (เลือกอย่างใดอย่างหนึ่ง):
   - **แนะนำ:** ติดตั้ง Extension ชื่อ **Live Server** ใน VS Code แล้วคลิกขวาที่ `index.html` เลือก **Open with Live Server**
   - **แบบเร็วที่สุด:** ดับเบิลคลิกไฟล์ `index.html` เพื่อเปิดบนเบราว์เซอร์ได้ทันที

## การต่อยอดเพิ่มเติม
- แก้ไขข่าวสาร ผลบอล หรือตารางคะแนนได้ทันทีในไฟล์ `js/data.js`
- หากต้องการดึงผลบอลสดจริงในอนาคต สามารถเชื่อมต่อ API (เช่น API-Football หรือ Football-Data.org) ในไฟล์ `js/app.js`
