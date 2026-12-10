/* W1th Church — shared site JS
 * Handles: nav injection, footer injection, hamburger toggle, video helpers.
 *
 * Pages live at varying depths (root, /pages/<area>/<page>.html).
 * Rather than hardcode "../" in every page, this script derives an absolute
 * site root from its OWN <script src> URL — all internal links
 * are built relative to that root. So every page can include this same
 * script with a relative path and Just Work.
 */
(function () {
  "use strict";

  // ----- Site root resolution -----
  // main.js lives at <root>/assets/js/main.js, so going up two levels
  // from the script URL gives us the absolute site root.
  const SCRIPT_URL = new URL(document.currentScript.src, window.location.href);
  const SITE_ROOT = new URL("../../", SCRIPT_URL).href; // trailing slash

  function url(path) {
    // path is relative to site root; never starts with /
    return new URL(path.replace(/^\/+/, ""), SITE_ROOT).href;
  }

  // ----- Site map -----
  // Authoritative list of pages. The "file" is relative to site root.
  // Pages that don't exist yet still appear in the nav and route to the
  // shared "준비 중" page so menu state stays consistent.
  const NAV = [
    {
      title: "w1th 교회소개",
      items: [
        { label: "인사말",        file: "pages/about/intro.html" },
        { label: "섬기는 사람들", file: "pages/about/people.html" },
        { label: "예배 시간",     file: "pages/about/service.html" },
        { label: "교회 시설",     file: "pages/about/location.html" },
        { label: "찾아오시는 길", file: "pages/about/directions.html" },
      ],
    },
    {
      title: "w1th 예배영상",
      items: [
        { label: "주일 예배 영상", file: "pages/worship/sunday.html" },
        { label: "금요 예배 영상", file: "pages/worship/friday.html" },
        { label: "새벽 묵상",      file: "pages/worship/dawn.html" },
      ],
    },
    {
      title: "w1th 교회학교",
      items: [
        { label: "Kids/Children", file: "pages/school/children.html" },
        { label: "Teens",        file: "pages/school/teens.html" },
        { label: "Youth",        file: "pages/school/youth.html" },
      ],
    },
    {
      title: "w1th 교회소식",
      items: [
        { label: "행사 사진", file: "pages/events/photos.html" },
      ],
    },
  ];

  // ----- Current page detection -----
  function currentPath() {
    // Strip trailing index.html, query, hash
    let p = window.location.pathname;
    if (p.endsWith("/")) p += "index.html";
    return p;
  }

  // ----- Header / nav -----
  function buildHeader() {
    const host = document.getElementById("site-header");
    if (!host) return;

    const here = currentPath();

    const groupsHtml = NAV.map((group) => {
      const subItems = group.items
        .map((it) => {
          const href = url(it.file);
          const isCurrent = here.endsWith("/" + it.file);
          return `<li><a href="${href}"${isCurrent ? ' aria-current="page"' : ""}>${it.label}</a></li>`;
        })
        .join("");
      return `
        <li class="menu-group">
          <span class="menu-title">${group.title}</span>
          <ul class="submenu">${subItems}</ul>
        </li>`;
    }).join("");

    host.innerHTML = `
      <div class="container header-inner">
        <a class="brand" href="${url("index.html")}" aria-label="위드교회 홈으로">
          <img src="${url("src/heart.svg")}" alt="" class="brand-heart" aria-hidden="true" />
          <span class="brand-stack">
            <img src="${url("src/presbyterian.svg")}" alt="대한예수교장로회" class="brand-presbyterian" />
            <img src="${url("src/wordmark-text.svg")}" alt="위드교회 W1th Church" class="brand-wordmark" />
          </span>
        </a>
        <button class="hamburger" type="button" aria-label="메뉴 열기" aria-expanded="false" aria-controls="main-nav">
          <span></span><span></span><span></span>
        </button>
        <nav class="main-nav" id="main-nav" aria-label="주요 메뉴">
          <ul>${groupsHtml}</ul>
        </nav>
      </div>`;

    // Hamburger behavior
    const burger = host.querySelector(".hamburger");
    const nav = host.querySelector(".main-nav");
    burger.addEventListener("click", () => {
      const open = nav.classList.toggle("is-open");
      burger.setAttribute("aria-expanded", String(open));
      burger.setAttribute("aria-label", open ? "메뉴 닫기" : "메뉴 열기");
    });
    // Close nav when a link is tapped on mobile
    nav.addEventListener("click", (e) => {
      if (e.target.tagName === "A" && window.matchMedia("(max-width: 1023px)").matches) {
        nav.classList.remove("is-open");
        burger.setAttribute("aria-expanded", "false");
      }
    });
  }

  // ----- Footer -----
  // Shared footer text for every page. Rendered with white-space: pre-wrap,
  // so line breaks below show up as-is.
  const FOOTER_TEXT = [
    "교회 주소",
    "경기 용인시 수지구 상현로11번길 26 단독상가",
    "(현대성우 2차 아파트 안에 있는 단독상가입니다. 아파트 정문에서 경비실을 마주보고 오른쪽 길로 내려오시면 교회가 있습니다.)",
    "※ 네이버 지도에서 ‘위드교회’ 검색 가능",
    "",
    "전화 : 0505-922-9191",
    "",
    "온라인 헌금 : 우리은행 1005-404-785623 위드교회",
  ].join("\n");

  function buildFooter() {
    const host = document.getElementById("site-footer");
    if (!host) return;
    host.innerHTML = `
      <div class="container">
        <div class="footer-content">${escapeHtml(FOOTER_TEXT)}</div>
        <div class="footer-meta">© ${new Date().getFullYear()} 위드교회 W1th Church</div>
      </div>`;
  }

  // ----- YouTube playlist embed (single iframe fallback) -----
  function embedPlaylist(targetId, playlistId) {
    const target = document.getElementById(targetId);
    if (!target) return;
    target.innerHTML = `
      <div class="video-wrap">
        <div class="video-frame">
          <iframe
            src="https://www.youtube.com/embed/videoseries?list=${encodeURIComponent(playlistId)}"
            title="YouTube 플레이리스트"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
            allowfullscreen
            referrerpolicy="strict-origin-when-cross-origin"
            loading="lazy"></iframe>
        </div>
        <p class="text-center mt-3">
          <a class="btn btn--ghost" href="https://www.youtube.com/playlist?list=${encodeURIComponent(playlistId)}" target="_blank" rel="noopener">유튜브에서 플레이리스트 보기</a>
        </p>
      </div>`;
  }

  // ----- YouTube: embed the single latest video from a playlist -----
  // Used on the homepage's "최근 주일 예배" teaser. The playlistItems.list
  // endpoint returns items in playlist position order (not date), so we sort
  // by snippet.publishedAt (= date added to playlist) descending and take the
  // newest. Falls back to embedPlaylist() if the API is unavailable.
  async function embedLatestVideo(targetId, playlistId, { apiKey } = {}) {
    const target = document.getElementById(targetId);
    if (!target) return;
    const key = apiKey || (window.W1TH_CONFIG && window.W1TH_CONFIG.YOUTUBE_API_KEY);
    if (!key || /YOUR_.+_HERE$/.test(key)) {
      return embedPlaylist(targetId, playlistId);
    }
    try {
      const apiUrl = `https://www.googleapis.com/youtube/v3/playlistItems?part=snippet&maxResults=50&playlistId=${encodeURIComponent(playlistId)}&key=${encodeURIComponent(key)}`;
      const res = await fetch(apiUrl);
      if (!res.ok) throw new Error("HTTP " + res.status);
      const data = await res.json();
      const items = (data.items || [])
        .filter((it) => it.snippet && it.snippet.resourceId && it.snippet.resourceId.kind === "youtube#video")
        .filter((it) => !/^(Private|Deleted) video$/i.test(it.snippet.title))
        .sort((a, b) => new Date(b.snippet.publishedAt) - new Date(a.snippet.publishedAt));
      if (items.length === 0) {
        target.innerHTML = `<p class="muted text-center">아직 영상이 업로드되지 않았습니다.</p>`;
        return;
      }
      const v = items[0];
      target.innerHTML = `
        <div class="video-wrap">
          <div class="video-frame">
            <iframe
              src="https://www.youtube.com/embed/${encodeURIComponent(v.snippet.resourceId.videoId)}?rel=0"
              title="${escapeHtml(v.snippet.title)}"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
              allowfullscreen
              referrerpolicy="strict-origin-when-cross-origin"
              loading="lazy"></iframe>
          </div>
          <div class="video-featured-info">
            <h3 class="video-featured-title">${escapeHtml(v.snippet.title)}</h3>
            <div class="video-featured-meta">${formatDate(v.snippet.publishedAt)}</div>
          </div>
        </div>`;
    } catch (e) {
      console.warn("최신 영상 로드 실패 — 단일 임베드로 폴백:", e);
      embedPlaylist(targetId, playlistId);
    }
  }

  // ----- YouTube playlist grid (Data API v3) -----
  // Renders: large featured player on top + grid of remaining thumbnails.
  // Click on a thumbnail swaps it into the featured player.
  // Falls back to embedPlaylist() if API key is missing or the request fails.
  async function embedPlaylistGrid(targetId, playlistId, { apiKey, maxResults = 16 } = {}) {
    const target = document.getElementById(targetId);
    if (!target) return;
    const key = apiKey || (window.W1TH_CONFIG && window.W1TH_CONFIG.YOUTUBE_API_KEY);
    if (!key || /YOUR_.+_HERE$/.test(key)) {
      console.warn("YOUTUBE_API_KEY 없음 또는 placeholder — 단일 임베드로 폴백");
      return embedPlaylist(targetId, playlistId);
    }
    target.innerHTML = `<p class="muted text-center">영상 목록을 불러오는 중...</p>`;
    try {
      const apiUrl = `https://www.googleapis.com/youtube/v3/playlistItems?part=snippet&maxResults=${maxResults}&playlistId=${encodeURIComponent(playlistId)}&key=${encodeURIComponent(key)}`;
      const res = await fetch(apiUrl);
      if (!res.ok) {
        const errText = await res.text();
        console.warn("YouTube API 응답 에러:", res.status, errText);
        throw new Error("HTTP " + res.status);
      }
      const data = await res.json();
      const items = (data.items || []).filter(
        (it) => it.snippet && it.snippet.resourceId && it.snippet.resourceId.kind === "youtube#video"
        // Skip private/deleted videos which show up with placeholder titles
      ).filter((it) => !/^(Private|Deleted) video$/i.test(it.snippet.title));

      if (items.length === 0) {
        target.innerHTML = `<p class="muted text-center">아직 영상이 업로드되지 않았습니다.</p>`;
        return;
      }

      const featured = items[0];
      const rest = items.slice(1);
      const playlistUrl = `https://www.youtube.com/playlist?list=${encodeURIComponent(playlistId)}`;

      target.innerHTML = `
        <div class="video-gallery">
          <div class="video-wrap">
            <div class="video-frame">
              <iframe id="${escapeAttr(targetId)}__player"
                src="https://www.youtube.com/embed/${encodeURIComponent(featured.snippet.resourceId.videoId)}?rel=0"
                title="${escapeHtml(featured.snippet.title)}"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                allowfullscreen
                referrerpolicy="strict-origin-when-cross-origin"
                loading="lazy"></iframe>
            </div>
            <div class="video-featured-info">
              <h3 class="video-featured-title">${escapeHtml(featured.snippet.title)}</h3>
              <div class="video-featured-meta">${formatDate(featured.snippet.publishedAt)}</div>
            </div>
          </div>

          ${rest.length ? `
            <h3 class="video-grid-heading">지난 영상</h3>
            <div class="video-grid">
              ${rest.map((it) => videoThumbCard(it)).join("")}
            </div>` : ""}

          <p class="text-center mt-4">
            <a class="btn btn--ghost" href="${playlistUrl}" target="_blank" rel="noopener">유튜브에서 전체 영상 보기</a>
          </p>
        </div>`;

      // Click handlers: swap the featured player
      const playerEl = document.getElementById(`${targetId}__player`);
      const titleEl = target.querySelector(".video-featured-title");
      const metaEl = target.querySelector(".video-featured-meta");
      target.querySelectorAll(".video-card").forEach((card) => {
        card.addEventListener("click", () => {
          const vid = card.getAttribute("data-video-id");
          const title = card.getAttribute("data-video-title") || "";
          const date = card.getAttribute("data-video-date") || "";
          if (!vid || !playerEl) return;
          playerEl.src = `https://www.youtube.com/embed/${encodeURIComponent(vid)}?autoplay=1&rel=0`;
          playerEl.title = title;
          if (titleEl) titleEl.textContent = title;
          if (metaEl) metaEl.textContent = date;
          playerEl.scrollIntoView({ behavior: "smooth", block: "start" });
        });
      });
    } catch (e) {
      console.warn("YouTube 플레이리스트 그리드 로드 실패 — 단일 임베드로 폴백:", e);
      embedPlaylist(targetId, playlistId);
    }
  }

  function videoThumbCard(item) {
    const sn = item.snippet;
    const vid = sn.resourceId.videoId;
    const title = sn.title;
    const thumb =
      (sn.thumbnails.medium && sn.thumbnails.medium.url) ||
      (sn.thumbnails.high && sn.thumbnails.high.url) ||
      (sn.thumbnails.default && sn.thumbnails.default.url) ||
      "";
    const date = formatDate(sn.publishedAt);
    return `
      <button class="video-card" type="button"
        data-video-id="${escapeAttr(vid)}"
        data-video-title="${escapeAttr(title)}"
        data-video-date="${escapeAttr(date)}"
        aria-label="${escapeAttr(title)} 재생">
        <div class="video-card-thumb">
          <img src="${escapeAttr(thumb)}" alt="" loading="lazy" />
          <span class="video-card-play" aria-hidden="true">▶</span>
        </div>
        <div class="video-card-info">
          <div class="video-card-title">${escapeHtml(title)}</div>
          <div class="video-card-date">${escapeHtml(date)}</div>
        </div>
      </button>`;
  }

  function formatDate(iso) {
    if (!iso) return "";
    const d = new Date(iso);
    if (isNaN(d)) return "";
    return `${d.getFullYear()}.${String(d.getMonth() + 1).padStart(2, "0")}.${String(d.getDate()).padStart(2, "0")}`;
  }

  function escapeAttr(s) {
    return escapeHtml(s);
  }

  // ----- Utilities -----
  function escapeHtml(s) {
    return String(s)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  // Expose helpers used by individual pages
  window.W1TH = {
    url,
    embedPlaylist,
    embedLatestVideo,
    embedPlaylistGrid,
    copyToClipboard(text, btn) {
      navigator.clipboard.writeText(text).then(() => {
        if (btn) {
          const orig = btn.textContent;
          btn.textContent = "복사 완료";
          setTimeout(() => (btn.textContent = orig), 1500);
        }
      });
    },
  };

  // ----- Boot -----
  document.addEventListener("DOMContentLoaded", () => {
    buildHeader();
    buildFooter();
  });
})();
