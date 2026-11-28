// =========================================================
// SIAMFOOTBALL — Interactive Application Logic
// =========================================================

(function () {
  let currentCategory = "all";
  let currentScoreLeague = "all";
  let currentStandingsKey = "epl";
  let searchQuery = "";
  let visibleCount = 6;
  let breakingIndex = 0;

  // DOM Elements
  const breakingText = document.getElementById("breakingText");
  const currentDateEl = document.getElementById("currentDate");
  const liveScoreTrack = document.getElementById("liveScoreTrack");
  const heroGrid = document.getElementById("heroGrid");
  const newsGrid = document.getElementById("newsGrid");
  const newsSectionTitle = document.getElementById("newsSectionTitle");
  const emptyState = document.getElementById("emptyState");
  const loadMoreBtn = document.getElementById("loadMoreBtn");
  const transferGrid = document.getElementById("transferGrid");
  const standingsBody = document.getElementById("standingsBody");
  const trendingList = document.getElementById("trendingList");
  const fixturesList = document.getElementById("fixturesList");
  const highlightsGrid = document.getElementById("highlightsGrid");
  const searchInput = document.getElementById("searchInput");
  const searchClear = document.getElementById("searchClear");
  const resetFilterBtn = document.getElementById("resetFilterBtn");
  const articleModal = document.getElementById("articleModal");
  const modalContent = document.getElementById("modalContent");
  const closeModalBtn = document.getElementById("closeModalBtn");
  const themeToggle = document.getElementById("themeToggle");
  const themeIcon = document.getElementById("themeIcon");
  const mobileMenuBtn = document.getElementById("mobileMenuBtn");
  const mainNav = document.getElementById("mainNav");
  const toastEl = document.getElementById("toast");

  // ---------- Utilities ----------
  function getFallback(title) {
    return createFallbackPoster(title, "#0f172a", "#1e293b");
  }

  function updateThaiDate() {
    const now = new Date();
    const formatted = now.toLocaleDateString("th-TH", {
      weekday: "long",
      day: "numeric",
      month: "long",
      year: "numeric"
    });
    currentDateEl.textContent = formatted;
  }

  function startBreakingTicker() {
    breakingText.textContent = BREAKING_NEWS[0];
    setInterval(() => {
      breakingIndex = (breakingIndex + 1) % BREAKING_NEWS.length;
      breakingText.textContent = BREAKING_NEWS[breakingIndex];
    }, 5000);
  }

  function showToast(msg) {
    toastEl.textContent = msg;
    toastEl.hidden = false;
    clearTimeout(showToast._timer);
    showToast._timer = setTimeout(() => {
      toastEl.hidden = true;
    }, 2600);
  }

  // ---------- Render Live Scores ----------
  function renderLiveScores() {
    const filtered = currentScoreLeague === "all"
      ? LIVE_SCORES
      : LIVE_SCORES.filter(m => m.group === currentScoreLeague);

    liveScoreTrack.innerHTML = filtered.map(m => `
      <div class="score-card">
        <div class="score-meta">
          <span>${m.league}</span>
          <span class="score-status ${m.isLive ? "is-live" : ""}">${m.status}</span>
        </div>
        <div class="score-row">
          <span>${m.home}</span>
          <span class="score-num">${m.homeScore}</span>
        </div>
        <div class="score-row">
          <span>${m.away}</span>
          <span class="score-num">${m.awayScore}</span>
        </div>
      </div>
    `).join("");
  }

  // ---------- Render Hero Section ----------
  function renderHero() {
    const featured = NEWS_ARTICLES.filter(a => a.featured);
    if (!featured.length) return;
    const main = featured[0];
    const subs = featured.slice(1, 4);

    heroGrid.innerHTML = `
      <article class="hero-main" data-article-id="${main.id}">
        <img src="${main.image}" alt="${main.title}" onerror="this.src='${getFallback(main.title)}'" />
        <div class="hero-overlay">
          <span class="cat-badge">${main.category}</span>
          <h1>${main.title}</h1>
          <p class="hero-excerpt">${main.excerpt}</p>
          <div class="meta-line">
            <span>🕒 ${main.timeAgo}</span>
            <span>👁 ${main.views}</span>
          </div>
        </div>
      </article>
      <div class="hero-side">
        ${subs.map(item => `
          <article class="hero-sub-card" data-article-id="${item.id}">
            <div class="hero-sub-thumb">
              <img src="${item.image}" alt="${item.title}" onerror="this.src='${getFallback(item.title)}'" />
            </div>
            <div class="hero-sub-body">
              <div>
                <span class="cat-badge">${item.category}</span>
                <h3>${item.title}</h3>
              </div>
              <div class="meta-line">
                <span>🕒 ${item.timeAgo}</span>
                <span>👁 ${item.views}</span>
              </div>
            </div>
          </article>
        `).join("")}
      </div>
    `;
  }

  // ---------- Render News Feed ----------
  function getFilteredNews() {
    return NEWS_ARTICLES.filter(item => {
      const matchCat = currentCategory === "all" || item.category === currentCategory;
      const q = searchQuery.trim().toLowerCase();
      const matchQuery = !q ||
        item.title.toLowerCase().includes(q) ||
        item.excerpt.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q);
      return matchCat && matchQuery;
    });
  }

  function renderNews() {
    const filtered = getFilteredNews();
    newsSectionTitle.textContent = currentCategory === "all"
      ? (searchQuery ? `ผลการค้นหา "${searchQuery}"` : "ข่าวฟุตบอลล่าสุด")
      : `ข่าว${currentCategory}`;

    if (filtered.length === 0) {
      newsGrid.innerHTML = "";
      emptyState.hidden = false;
      loadMoreBtn.hidden = true;
      return;
    }

    emptyState.hidden = true;
    const toShow = filtered.slice(0, visibleCount);

    newsGrid.innerHTML = toShow.map(item => `
      <article class="news-card" data-article-id="${item.id}">
        <div class="news-thumb">
          <img src="${item.image}" alt="${item.title}" loading="lazy" onerror="this.src='${getFallback(item.title)}'" />
          <span class="cat-badge">${item.category}</span>
        </div>
        <div class="news-body">
          <h3>${item.title}</h3>
          <p>${item.excerpt}</p>
          <div class="news-foot">
            <span>🕒 ${item.timeAgo}</span>
            <span>👁 ${item.views}</span>
          </div>
        </div>
      </article>
    `).join("");

    loadMoreBtn.hidden = visibleCount >= filtered.length;
  }

  // ---------- Render Transfers ----------
  function renderTransfers() {
    transferGrid.innerHTML = TRANSFER_WATCH.map(t => `
      <div class="transfer-card">
        <div class="transfer-top">
          <span class="transfer-player">${t.player}</span>
          <span class="transfer-status ${t.statusClass}">${t.status}</span>
        </div>
        <div class="transfer-route">${t.from} ➔ <strong>${t.to}</strong></div>
        <div class="transfer-fee">${t.fee}</div>
      </div>
    `).join("");
  }

  // ---------- Render Standings ----------
  function renderStandings() {
    const rows = STANDINGS[currentStandingsKey] || [];
    standingsBody.innerHTML = rows.map(r => {
      const rankClass = r.zone === "top" ? "rank-top" : (r.zone === "rel" ? "rank-rel" : "");
      return `
        <tr>
          <td><span class="rank-pill ${rankClass}">${r.rank}</span></td>
          <td class="text-left"><strong>${r.team}</strong></td>
          <td>${r.p}</td>
          <td>${r.gd}</td>
          <td class="pts">${r.pts}</td>
        </tr>
      `;
    }).join("");
  }

  // ---------- Render Trending ----------
  function renderTrending() {
    const sorted = [...NEWS_ARTICLES]
      .sort((a, b) => parseInt(b.views.replace(/,/g, ""), 10) - parseInt(a.views.replace(/,/g, ""), 10))
      .slice(0, 5);

    trendingList.innerHTML = sorted.map((item, idx) => `
      <li class="trending-item" data-article-id="${item.id}">
        <span class="trending-num">0${idx + 1}</span>
        <div>
          <h4>${item.title}</h4>
          <span class="trending-views">${item.category} • 👁 ${item.views}</span>
        </div>
      </li>
    `).join("");
  }

  // ---------- Render Fixtures ----------
  function renderFixtures() {
    fixturesList.innerHTML = UPCOMING_FIXTURES.map(f => `
      <div class="fixture-item">
        <div class="fixture-league">
          <span>${f.league}</span>
          <span>${f.time}</span>
        </div>
        <div class="fixture-teams">
          <span>${f.home}</span>
          <span class="vs-tag">VS</span>
          <span>${f.away}</span>
        </div>
      </div>
    `).join("");
  }

  // ---------- Render Highlights ----------
  function renderHighlights() {
    highlightsGrid.innerHTML = VIDEO_HIGHLIGHTS.map(v => `
      <article class="video-card" data-video-id="${v.id}">
        <div class="video-thumb">
          <img src="${v.image}" alt="${v.title}" loading="lazy" onerror="this.src='${getFallback(v.title)}'" />
          <div class="play-circle">▶</div>
          <span class="video-duration">${v.duration}</span>
        </div>
        <div class="video-info">
          <h4>${v.title}</h4>
          <span>👁 ${v.views}</span>
        </div>
      </article>
    `).join("");
  }

  // ---------- Modal Logic ----------
  function openArticleModal(id) {
    const article = NEWS_ARTICLES.find(a => a.id === Number(id));
    if (!article) return;

    modalContent.innerHTML = `
      <img class="modal-hero-img" src="${article.image}" alt="${article.title}" onerror="this.src='${getFallback(article.title)}'" />
      <div class="modal-article">
        <span class="cat-badge">${article.category}</span>
        <h2 id="modalTitle">${article.title}</h2>
        <div class="modal-meta">
          <span>✍️ ${article.author}</span>
          <span>🕒 ${article.timeAgo}</span>
          <span>👁 ${article.views} ครั้ง</span>
        </div>
        <div class="modal-paragraphs">
          ${article.content.map(p => `<p>${p}</p>`).join("")}
        </div>
        <div class="modal-actions">
          <button class="btn-primary" id="shareArticleBtn">แชร์ข่าวนี้</button>
          <button class="btn-outline" id="closeModalInside">ปิดหน้าต่าง</button>
        </div>
      </div>
    `;

    articleModal.hidden = false;
    document.body.style.overflow = "hidden";

    document.getElementById("shareArticleBtn").addEventListener("click", () => {
      if (navigator.clipboard) {
        navigator.clipboard.writeText(window.location.href).catch(() => {});
      }
      showToast("คัดลอกลิงก์ข่าวเรียบร้อยแล้ว!");
    });
    document.getElementById("closeModalInside").addEventListener("click", closeModal);
  }

  function openVideoModal(id) {
    const video = VIDEO_HIGHLIGHTS.find(v => v.id === Number(id));
    if (!video) return;

    modalContent.innerHTML = `
      <img class="modal-hero-img" src="${video.image}" alt="${video.title}" onerror="this.src='${getFallback(video.title)}'" />
      <div class="modal-article">
        <span class="cat-badge">คลิปไฮไลท์ • ${video.duration}</span>
        <h2 id="modalTitle">${video.title}</h2>
        <div class="modal-meta">
          <span>👁 ${video.views}</span>
          <span>🎬 ตัวอย่างโหมดพรีวิววิดีโอ (สามารถฝังลิงก์ YouTube iframe แทนภาพนี้ได้)</span>
        </div>
        <div class="modal-paragraphs">
          <p>${video.summary}</p>
        </div>
        <div class="modal-actions">
          <button class="btn-outline" id="closeModalInside">ปิดหน้าต่าง</button>
        </div>
      </div>
    `;

    articleModal.hidden = false;
    document.body.style.overflow = "hidden";
    document.getElementById("closeModalInside").addEventListener("click", closeModal);
  }

  function closeModal() {
    articleModal.hidden = true;
    document.body.style.overflow = "";
  }

  // ---------- Category Sync ----------
  function setCategory(cat) {
    currentCategory = cat;
    visibleCount = 6;
    document.querySelectorAll(".nav-link[data-category]").forEach(btn => {
      btn.classList.toggle("active", btn.dataset.category === cat);
    });
    document.querySelectorAll(".tab-btn[data-category]").forEach(btn => {
      btn.classList.toggle("active", btn.dataset.category === cat);
    });
    renderNews();
  }

  // ---------- Event Listeners ----------
  document.addEventListener("click", (e) => {
    const articleEl = e.target.closest("[data-article-id]");
    if (articleEl) {
      openArticleModal(articleEl.dataset.articleId);
      return;
    }

    const videoEl = e.target.closest("[data-video-id]");
    if (videoEl) {
      openVideoModal(videoEl.dataset.videoId);
      return;
    }

    const navCat = e.target.closest(".nav-link[data-category]");
    if (navCat) {
      setCategory(navCat.dataset.category);
      mainNav.classList.remove("open");
      if (navCat.dataset.category !== "all") {
        document.getElementById("news-section").scrollIntoView({ behavior: "smooth" });
      }
      return;
    }

    const tabCat = e.target.closest(".tab-btn[data-category]");
    if (tabCat) {
      setCategory(tabCat.dataset.category);
      return;
    }

    const footerCat = e.target.closest("[data-footer-cat]");
    if (footerCat) {
      setCategory(footerCat.dataset.footerCat);
      return;
    }

    const scoreChip = e.target.closest("#scoreFilters .chip");
    if (scoreChip) {
      currentScoreLeague = scoreChip.dataset.league;
      document.querySelectorAll("#scoreFilters .chip").forEach(c => c.classList.remove("active"));
      scoreChip.classList.add("active");
      renderLiveScores();
      return;
    }

    const standTab = e.target.closest("#standingsTabs .mini-tab");
    if (standTab) {
      currentStandingsKey = standTab.dataset.table;
      document.querySelectorAll("#standingsTabs .mini-tab").forEach(t => t.classList.remove("active"));
      standTab.classList.add("active");
      renderStandings();
      return;
    }
  });

  searchInput.addEventListener("input", (e) => {
    searchQuery = e.target.value;
    searchClear.hidden = !searchQuery;
    visibleCount = 6;
    renderNews();
  });

  searchClear.addEventListener("click", () => {
    searchInput.value = "";
    searchQuery = "";
    searchClear.hidden = true;
    renderNews();
  });

  resetFilterBtn.addEventListener("click", () => {
    searchInput.value = "";
    searchQuery = "";
    searchClear.hidden = true;
    setCategory("all");
  });

  loadMoreBtn.addEventListener("click", () => {
    visibleCount += 4;
    renderNews();
  });

  closeModalBtn.addEventListener("click", closeModal);
  articleModal.addEventListener("click", (e) => {
    if (e.target === articleModal) closeModal();
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !articleModal.hidden) closeModal();
  });

  // Theme Toggle
  const savedTheme = localStorage.getItem("siamfootball-theme");
  if (savedTheme === "dark") {
    document.body.classList.add("dark-mode");
    themeIcon.textContent = "☀️";
  }

  themeToggle.addEventListener("click", () => {
    const isDark = document.body.classList.toggle("dark-mode");
    themeIcon.textContent = isDark ? "☀️" : "🌙";
    localStorage.setItem("siamfootball-theme", isDark ? "dark" : "light");
  });

  mobileMenuBtn.addEventListener("click", () => {
    mainNav.classList.toggle("open");
  });

  document.getElementById("logoHome").addEventListener("click", (e) => {
    e.preventDefault();
    searchInput.value = "";
    searchQuery = "";
    searchClear.hidden = true;
    setCategory("all");
    window.scrollTo({ top: 0, behavior: "smooth" });
  });

  // ---------- Init ----------
  updateThaiDate();
  startBreakingTicker();
  renderLiveScores();
  renderHero();
  renderNews();
  renderTransfers();
  renderStandings();
  renderTrending();
  renderFixtures();
  renderHighlights();
})();
