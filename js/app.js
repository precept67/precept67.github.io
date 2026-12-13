// 김상현 홈피 — 모든 페이지가 함께 쓰는 스크립트
// 각 페이지의 <body data-page="..."> 값을 보고 알맞은 내용을 그립니다.

const PAGES = [
  { file: "./",              key: "home",       name: "Home" },
  { file: "experience.html", key: "experience", name: "Experience", ko: "경험",     en: "EXPERIENCE", desc: "걸어온 길" },
  { file: "works.html",      key: "works",      name: "Works", ko: "한 일",    en: "WORKS",      desc: "해 온 일과 만든 것" },
  { file: "books.html",      key: "books",      name: "Books", ko: "저서",     en: "BOOKS",      desc: "쓴 책과 쓰고 있는 책" },
  { file: "skills.html",     key: "skills",     name: "Skills", ko: "프로그램", en: "SKILLS",     desc: "쓰는 프로그램과 사용 정도" },
  { file: "hobbies.html",    key: "hobbies",    name: "Hobbies", ko: "취미",     en: "HOBBIES",    desc: "좋아하는 것들" },
  { file: "contact.html",    key: "contact",    name: "Contact", ko: "연락",     en: "CONTACT",    desc: "연락하는 방법" }
];

const LEVELS = [
  { key: "상", label: "능숙하게 다룹니다", n: 3 },
  { key: "중", label: "필요한 일은 해냅니다", n: 2 },
  { key: "하", label: "기본 기능을 씁니다", n: 1 }
];

const page = document.body.dataset.page || "home";
// 잠긴 홈피(비밀 주소 + 비밀번호): 비밀 주소 폴더 안의 페이지는 window.LOCKED(암호로 잠근 시트 내용)를 가짐
const LOCK = window.LOCKED || null;
const ASSET = LOCK ? "../" : ""; // 그림은 한 단계 위(원래 자리)의 img 폴더에 있음
let LOCK_TABS = null;            // 비밀번호로 푼 시트 내용
// 첫 화면 소개 영역 디자인(css/design.css)
document.body.classList.add("design-b");
// 하위 페이지 디자인(css/pages.css): 파스텔 갤러리
if (page !== "home") document.body.classList.add("look-b");
const main = document.getElementById("content");

/* ---------- 공통: 머리말 · 꼬리말 ---------- */
function buildChrome() {
  const header = document.createElement("header");
  header.className = "site-header";
  header.innerHTML = `
    <div class="wrap">
      <a class="logo" href="./"><span class="logo-mark"><img src="${ASSET}img/avatar.webp?v=2" alt="" width="160" height="160"></span>김상현</a>
      <div class="nav-scroller">
        <button class="nav-arrow prev" type="button" aria-label="메뉴 왼쪽으로" tabindex="-1">‹</button>
        <nav aria-label="페이지">
          ${PAGES.map(p =>
            `<a href="${p.file}"${p.key === page ? ' aria-current="page"' : ""}>${p.name}</a>`).join("")}
        </nav>
        <button class="nav-arrow next" type="button" aria-label="메뉴 오른쪽으로" tabindex="-1">›</button>
      </div>
    </div>`;
  document.body.prepend(header);

  const footer = document.createElement("footer");
  footer.className = "site-footer";
  footer.innerHTML = `
    <div class="wrap">
      <span>© ${new Date().getFullYear()} 김상현</span>
    </div>`;
  document.body.append(footer);

  const nav = header.querySelector("nav");
  const cur = header.querySelector('[aria-current="page"]');


  // 화면이 좁아 메뉴가 넘치면 양옆 화살표로 좌우 이동
  const scroller = header.querySelector(".nav-scroller");
  const updateArrows = () => {
    const max = nav.scrollWidth - nav.clientWidth;
    scroller.classList.toggle("can-left", nav.scrollLeft > 2);
    scroller.classList.toggle("can-right", nav.scrollLeft < max - 2);
  };
  header.querySelector(".nav-arrow.prev").addEventListener("click", () =>
    nav.scrollBy({ left: -nav.clientWidth * 0.6, behavior: "smooth" }));
  header.querySelector(".nav-arrow.next").addEventListener("click", () =>
    nav.scrollBy({ left: nav.clientWidth * 0.6, behavior: "smooth" }));
  // 넓이가 바뀌면 화살표를 뺀 상태로 다시 재서, 메뉴가 다 들어가면 화살표를 없앰
  const refit = () => {
    const sl = nav.scrollLeft;
    scroller.classList.remove("can-left", "can-right");
    if (nav.scrollWidth - nav.clientWidth <= 1) return;
    nav.scrollTo({ left: sl, behavior: "instant" });
    updateArrows();
  };
  nav.addEventListener("scroll", updateArrows, { passive: true });
  window.addEventListener("resize", refit);
  if (document.fonts) document.fonts.ready.then(refit);
  refit();
  // 지금 페이지 메뉴를 가운데로
  if (cur) { nav.scrollTo({ left: cur.offsetLeft - nav.clientWidth / 2 + cur.clientWidth / 2, behavior: "instant" }); updateArrows(); }

  // Home(·로고)을 누르면 언제나 첫 화면 맨 위, 처음 모습으로
  header.querySelectorAll('a[href="./"]').forEach(a => a.addEventListener("click", e => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.button) return;
    e.preventDefault();
    sessionStorage.setItem("goHome", "1");
    location.href = new URL("./", location.href).href; // 주소의 #top 등을 지우고 새로 불러오기
  }));
}

// 첫 화면을 새로 열 때는 이전 스크롤 위치를 되살리지 않음
if ("scrollRestoration" in history) history.scrollRestoration = "manual";
if (page === "home" && (sessionStorage.getItem("goHome") || !location.hash)) {
  sessionStorage.removeItem("goHome");
  if (location.hash) history.replaceState(null, "", location.pathname);
  window.scrollTo(0, 0);
}

/* ---------- 데이터 ---------- */
function parseCsv(text) {
  const rows = [];
  let row = [], cell = "", q = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (q) {
      if (c === '"' && text[i + 1] === '"') { cell += '"'; i++; }
      else if (c === '"') q = false;
      else cell += c;
    } else if (c === '"') q = true;
    else if (c === ",") { row.push(cell); cell = ""; }
    else if (c === "\n") { row.push(cell); rows.push(row); row = []; cell = ""; }
    else if (c !== "\r") cell += c;
  }
  if (cell || row.length) { row.push(cell); rows.push(row); }
  return rows;
}

// 구글이 같은 주소의 사본을 몇 분씩 붙잡아 두므로, 주소 끝에 매번 다른 값을 붙여 새로 받음
function fresh(url) { return url + (url.includes("?") ? "&" : "?") + "t=" + Date.now(); }
async function fetchCsv(url) {
  const res = await fetch(fresh(url), { cache: "no-store" }); // 시트를 고치면 바로 보이도록 브라우저 사본을 쓰지 않음
  if (!res.ok) throw new Error(res.status);
  const text = await res.text();
  if (/^\s*</.test(text)) throw new Error("not csv"); // 게시되지 않은 탭이면 HTML이 옴
  return parseCsv(text).slice(1); // 첫 줄은 머리글
}
async function fetchCsvWithHead(url) {
  const res = await fetch(fresh(url), { cache: "no-store" });
  if (!res.ok) throw new Error(res.status);
  const text = await res.text();
  if (/^\s*</.test(text)) throw new Error("not csv");
  return parseCsv(text);
}

// 메뉴별 시트 탭 (탭 이름은 config.js의 tabs와 같아야 함)
const TABS = { intro: "소개", experience: "경험", works: "한일", lectures: "강의", books: "저서", skills: "프로그램", hobbies: "취미", contact: "연락처" };
const INTRO_KINDS = { 소개: "intro", 직함: "role", 좌우명: "motto" };

// 탭 하나 읽기: 첫 줄 머리글(제목·기간·내용·수준·링크, 소개 탭은 구분도)로 칸을 찾음
async function loadTab(key) {
  if (LOCK) {
    const rows = parseCsv(LOCK_TABS[key] || "");
    return tabRows(key, rows);
  }
  const c = window.SITE_CONFIG || {};
  const gid = c.tabs && c.tabs[TABS[key]];
  if (!c.sheetPubUrl || gid == null) throw new Error("no tab " + key);
  const rows = await fetchCsvWithHead(`${c.sheetPubUrl}?gid=${gid}&single=true&output=csv`);
  return tabRows(key, rows);
}
function tabRows(key, rows) {
  const head = (rows[0] || []).map(h => h.trim());
  return rows.slice(1).map(r => {
    const get = name => { const i = head.indexOf(name); return i < 0 ? "" : (r[i] || "").trim(); };
    return {
      kind: key === "intro" ? (INTRO_KINDS[get("구분")] || "") : key,
      title: get("제목"), period: get("기간"), body: get("내용"), level: get("수준"), link: get("링크"), image: get("이미지"), group: get("분류"), about: get("소개")
    };
  }).filter(x => x.kind && (x.title || x.body));
}

// 글 탭 열 순서: 날짜, 제목, 링크
async function loadPosts() {
  const url = window.SITE_CONFIG && window.SITE_CONFIG.postsCsvUrl;
  if (!url) return [];
  const rows = await fetchCsvWithHead(url);
  const head = (rows[0] || []).map(h => h.trim());
  const col = (name, i) => { const k = head.indexOf(name); return k < 0 ? i : k; };
  const D = col("날짜", 0), T = col("제목", 1), L = col("링크", 2), I = head.indexOf("이미지");
  return rows.slice(1)
    .filter(r => r[T] && r[T].trim())
    .map(r => ({ date: (r[D] || "").trim(), title: r[T].trim(), link: (r[L] || "").trim(), image: I < 0 ? "" : (r[I] || "").trim() }))
    .sort((a, b) => b.date.localeCompare(a.date));
}

/* ---------- 빠르게 보여 주기 ----------
   한 번 받은 시트 내용은 이 브라우저에 저장해 두었다가 다음에 바로 보여 주고,
   뒤에서 새 내용을 받아 달라졌으면 다시 그림 */
const CACHE_PREFIX = "hp1:";
function cacheGet(k) { try { const v = localStorage.getItem(CACHE_PREFIX + k); return v ? JSON.parse(v) : null; } catch (e) { return null; } }
function cacheSet(k, v) { try { localStorage.setItem(CACHE_PREFIX + k, JSON.stringify(v)); } catch (e) { /* 저장 못 해도 그냥 진행 */ } }

// keys 탭들을 읽어 draw(items, sample, partial)를 부름. early 탭이 먼저 오면 그것만으로 한 번 그려 봄(홈의 '소개')
async function withProfile(keys, draw, early) {
  const saved = keys.map(k => cacheGet("tab:" + k));
  let shown = null;
  if (saved.every(Boolean)) { shown = JSON.stringify(saved); draw(saved.flat(), false, false); }
  const jobs = keys.map(loadTab);
  if (!shown && early && keys.includes(early)) {
    jobs[keys.indexOf(early)].then(part => { if (!shown) draw(part, false, true); }).catch(() => {});
  }
  try {
    const parts = await Promise.all(jobs);
    parts.forEach((part, i) => cacheSet("tab:" + keys[i], part));
    const now = JSON.stringify(parts);
    if (now !== shown) { shown = now; draw(parts.flat(), false, false); }
    return;
  } catch (e) { /* 탭을 못 읽으면 아래로 */ }
  if (!shown) draw(window.SAMPLE_PROFILE || [], true, false); // 저장본도 없으면 예시
}

// 다시 그릴 때는 나타나는 효과 없이 바로 보이게
let drawnOnce = false;
function afterDraw() {
  if (performance.mark) performance.mark("hp-drawn");
  if (drawnOnce) document.querySelectorAll(".reveal:not(.in)").forEach(e => e.classList.add("in"));
  else observeReveal();
  drawnOnce = true;
}

/* ---------- 그리기 도구 ---------- */
function el(tag, cls, text) {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (text != null) e.textContent = text;
  return e;
}
function safeLink(s) {
  return /^(https?:\/\/|mailto:|tel:)/i.test(s) ? s : "";
}
// 시트 '이미지' 칸 → 그림 주소
//  · 구글 드라이브 공유 링크(링크가 있는 모든 사용자 보기) → 바로 보이는 주소로 바꿈
//  · https:// 로 시작하는 그림 주소 → 그대로
//  · 파일 이름(예: logos.png) → 이 홈피의 img 폴더에서 찾음
function imageUrl(s) {
  s = (s || "").trim();
  if (!s) return "";
  const m = s.match(/drive\.google\.com\/(?:file\/d\/|open\?id=|uc\?(?:export=\w+&)?id=|thumbnail\?id=)([\w-]{20,})/);
  if (m) return `https://drive.google.com/thumbnail?id=${m[1]}&sz=w1200`;
  if (/^https?:\/\//i.test(s)) return s;
  if (/^[^\s/\\:]+(\/[^\s/\\:]+)*\.(jpe?g|png|webp|gif|avif|svg)$/i.test(s)) return ASSET + "img/" + s.replace(/^img\//i, "");
  return "";
}
// 그림 한 장 (못 불러오면 자리를 비움)
function picture(src, alt, cls) {
  const box = el("div", cls);
  const img = el("img");
  img.src = src; img.alt = alt || ""; img.loading = "lazy"; img.decoding = "async";
  img.onerror = () => box.remove();
  box.append(img);
  return box;
}
function paragraphs(text, cls) {
  const box = el("div", cls);
  text.split(/\n+/).filter(Boolean).forEach(t => box.append(el("p", null, t)));
  return box;
}
function formatDate(s) {
  const m = s.match(/^(\d{4})-(\d{1,2})-(\d{1,2})/);
  return m ? `${m[1]}. ${m[2].padStart(2, "0")}. ${m[3].padStart(2, "0")}` : s;
}
function emptyNote(msg) {
  return el("p", "empty reveal", msg || "아직 적은 내용이 없습니다.");
}

// 하위 페이지 제목: 번호 · 영어 이름 · 한글 이름 · 설명
function pageTitle(p) {
  const subs = PAGES.filter(x => x.key !== "home");
  const no = String(subs.indexOf(p) + 1).padStart(2, "0");
  const head = el("header", "page-title reveal");
  const left = el("div", "page-title-main");
  const h1 = el("h1", null, p.name);
  h1.append(el("span", "page-ko", p.ko));
  left.append(el("span", "page-no", no), h1);
  head.append(left, el("p", "page-desc", p.desc));
  return head;
}

// 아래쪽 이전 · 다음 페이지
function pager(p) {
  const subs = PAGES.filter(x => x.key !== "home");
  const i = subs.indexOf(p);
  const home = PAGES[0];
  const prev = i > 0 ? subs[i - 1] : home;
  const next = i < subs.length - 1 ? subs[i + 1] : home;
  const nav = el("nav", "pager");
  nav.setAttribute("aria-label", "이전 · 다음 페이지");
  const arrow = dir => {
    const i = el("span", "pager-arrow");
    i.innerHTML = `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${dir === "prev" ? '<path d="M19 12H5M11 6l-6 6 6 6"/>' : '<path d="M5 12h14M13 6l6 6-6 6"/>'}</svg>`;
    return i;
  };
  const make = (q, cls, label) => {
    const a = el("a", "pager-link " + cls);
    a.href = q.file;
    a.setAttribute("aria-label", label + ": " + q.name);
    const name = el("span", "pager-name", q.name);
    if (q.ko) name.append(el("span", "menu-ko", q.ko));
    if (cls === "prev") a.append(arrow("prev"), name); else a.append(name, arrow("next"));
    return a;
  };
  nav.append(make(prev, "prev", "이전"), make(next, "next", "다음"));
  return nav;
}

function pageHead(p) {
  const head = el("section", "page-head");
  const wrap = el("div", "wrap");
  wrap.append(el("p", "eyebrow reveal", p.en), el("h1", "reveal", p.name), el("div", "rule reveal"), el("p", "lead reveal", p.desc));
  head.append(wrap);
  return head;
}

function sampleBanner() {
  return el("p", "sample-note reveal",
    "지금 보이는 내용은 예시입니다. 구글 시트 '홈피 데이터'의 메뉴별 탭을 고치면 이곳이 바뀝니다.");
}

// 기간이 있는 줄 목록 (경험 · 배움)
function timeline(items) {
  if (!items.length) return emptyNote();
  const ol = el("ol", "timeline panel");
  for (const x of items) {
    const li = el("li", "tl-item reveal");
    li.append(el("span", "tl-period", x.period || ""));
    const box = el("div", "tl-body");
    const src = imageUrl(x.image);
    if (src) { li.classList.add("has-image"); box.append(picture(src, x.title, "tl-image")); }
    const link = safeLink(x.link);
    const h = el("h3", "tl-title");
    if (link) {
      const a = el("a", null, x.title);
      a.href = link; a.target = "_blank"; a.rel = "noopener";
      h.append(a);
    } else h.textContent = x.title;
    const main = el("div", "tl-main");
    main.append(h);
    if (x.body) main.append(paragraphs(x.body, "tl-text"));
    box.append(main);
    if (x.about) box.append(el("p", "tl-about", x.about));
    li.append(box);
    ol.append(li);
  }
  return ol;
}

// 카드 목록 (한 일 · 저서 · 취미)
function cards(items, cols) {
  if (!items.length) return emptyNote();
  const ul = el("ul", "card-grid" + (cols === 2 ? " two" : cols === 3 ? " three" : ""));
  for (const x of items) {
    const link = safeLink(x.link);
    const li = el("li", "card reveal" + (link ? " has-link" : ""));
    const inner = el(link ? "a" : "div", "card-inner");
    if (link) { inner.href = link; inner.target = "_blank"; inner.rel = "noopener"; }
    const src = imageUrl(x.image);
    if (src) { li.classList.add("has-image"); inner.append(picture(src, x.title, "card-image")); }
    if (x.period) inner.append(el("span", "card-meta", x.period));
    inner.append(el("h3", "card-title", x.title));
    if (x.body) inner.append(paragraphs(x.body, "card-text"));
    if (link) inner.append(el("span", "card-more", "열어 보기 ↗"));
    li.append(inner);
    ul.append(li);
  }
  return ul;
}

// 저서: 책 표지 + 설명
function books(items) {
  if (!items.length) return emptyNote();
  const ul = el("ul", "book-list");
  for (const x of items) {
    const link = safeLink(x.link);
    const li = el("li", "book reveal" + (link ? " has-link" : ""));
    const inner = el(link ? "a" : "div", "book-inner");
    if (link) { inner.href = link; inner.target = "_blank"; inner.rel = "noopener"; }
    const src = imageUrl(x.image);
    let cover;
    if (src) cover = picture(src, x.title + " 표지", "book-cover book-photo");
    else {
      cover = el("div", "book-cover");
      cover.setAttribute("aria-hidden", "true");
      cover.append(el("span", "book-cover-title", x.title), el("span", "book-cover-author", "김상현"));
    }
    const info = el("div", "book-info");
    if (x.period) info.append(el("span", "book-status", x.period));
    info.append(el("h3", "card-title", x.title));
    if (x.body) info.append(paragraphs(x.body, "card-text"));
    if (link) info.append(el("span", "card-more", "열어 보기 ↗"));
    inner.append(cover, info);
    li.append(inner);
    ul.append(li);
  }
  return ul;
}

function meter(n) {
  const m = el("span", "meter");
  m.setAttribute("aria-hidden", "true");
  for (let i = 1; i <= 3; i++) m.append(el("i", i <= n ? "on" : ""));
  return m;
}

// 프로그램: 프로그램마다 사용 정도를 막대로
// 수준 칸: 상·중·하, 1~5 숫자, 또는 0~100% 모두 받음
// 앞 글자 = 큰 칸(상·중·하), 뒤 글자 = 그 안의 위치. 한 글자만 쓰면 가운데
const USAGE_WORDS = [
  { key: "상상", pct: 100, label: "아주 능숙하게 다룹니다" },
  { key: "상중", pct: 90, label: "능숙하게 다룹니다" },
  { key: "상하", pct: 80, label: "능숙한 편입니다" },
  { key: "중상", pct: 70, label: "잘 다룹니다" },
  { key: "중중", pct: 60, label: "필요한 일은 해냅니다" },
  { key: "중하", pct: 50, label: "자주 씁니다" },
  { key: "하상", pct: 40, label: "조금 다룹니다" },
  { key: "하중", pct: 30, label: "기본 기능을 씁니다" },
  { key: "하하", pct: 20, label: "써 본 적이 있습니다" },
  { key: "상", pct: 90, label: "능숙하게 다룹니다" },
  { key: "중", pct: 60, label: "필요한 일은 해냅니다" },
  { key: "하", pct: 30, label: "기본 기능을 씁니다" }
];
function usage(level) {
  const v = String(level || "").trim();
  const W = USAGE_WORDS.find(x => v === x.key) || USAGE_WORDS.find(x => v.startsWith(x.key));
  if (W) return { pct: W.pct, label: W.label };
  const pct = v.match(/^(\d+(?:\.\d+)?)\s*%$/);
  if (pct) return { pct: Math.min(100, +pct[1]), label: v };
  const n = v.match(/^(\d+(?:\.\d+)?)\s*(?:\/\s*5)?$/);
  if (n && +n[1] <= 5) return { pct: +n[1] * 20, label: n[1] + " / 5" };
  return { pct: null, label: v };
}

// 프로그램 로고: 이미지 칸 → 프로그램 아이콘(img/logos) → 링크 주소의 사이트 아이콘 → 첫 글자
// 회사 로고가 아니라 프로그램마다 자기 아이콘을 씀
const LOGO_DIR = ASSET + "img/logos/";
const LOGO_SITES = [
  [/로고스|logos/i, LOGO_DIR + "logos.png"],
  [/옵시디언|obsidian/i, LOGO_DIR + "obsidian.png"],
  [/노션|notion/i, LOGO_DIR + "notion.png"],
  [/구글\s*시트|google\s*sheets?/i, LOGO_DIR + "google-sheets.png"],
  [/구글\s*문서|google\s*docs?/i, LOGO_DIR + "google-docs.png"],
  [/구글\s*드라이브|google\s*drive/i, "https://www.gstatic.com/images/branding/product/1x/drive_2020q4_48dp.png"],
  [/구글\s*어스|google\s*earth/i, LOGO_DIR + "google-earth.png"],
  [/깃허브|github/i, "github.com"],
  [/인디자인|indesign/i, "https://upload.wikimedia.org/wikipedia/commons/4/48/Adobe_InDesign_CC_icon.svg"],
  [/포토샵|photoshop/i, "https://upload.wikimedia.org/wikipedia/commons/a/af/Adobe_Photoshop_CC_icon.svg"],
  [/일러스트|illustrator/i, "https://upload.wikimedia.org/wikipedia/commons/f/fb/Adobe_Illustrator_CC_icon.svg"],
  [/어피니티\s*퍼블리셔|affinity\s*publisher/i, LOGO_DIR + "affinity-publisher.png"],
  [/어피니티\s*디자이너|affinity\s*designer/i, LOGO_DIR + "affinity-designer.png"],
  [/어피니티\s*포토|affinity\s*photo/i, LOGO_DIR + "affinity-photo.png"],
  [/파워포인트|powerpoint/i, LOGO_DIR + "powerpoint.png"],
  [/엑셀|excel/i, LOGO_DIR + "excel.png"],
  [/워드|\bword\b/i, LOGO_DIR + "word.png"],
  [/키노트|keynote/i, LOGO_DIR + "keynote.png"],
  [/파이널\s*컷|final\s*cut/i, LOGO_DIR + "finalcut.png"],
  [/엑스코드|xcode/i, LOGO_DIR + "xcode.png"],
  [/visual\s*studio\s*code|vs\s*code/i, LOGO_DIR + "vscode.png"],
  [/visual\s*studio|비주얼\s*스튜디오|윈도우즈?\s*개발/i, "https://upload.wikimedia.org/wikipedia/commons/5/59/Visual_Studio_Icon_2019.svg"],
  [/android\s*studio|안드로이드/i, LOGO_DIR + "android-studio.png"],
  [/파이썬|python/i, "python.org"],
  [/마진\s*노트|marginnote/i, LOGO_DIR + "marginnote.png"],
  [/마인드\s*노드|mindnode/i, LOGO_DIR + "mindnode.png"],
  [/pdf\s*expert/i, LOGO_DIR + "pdfexpert.png"],
  [/프레지|prezi/i, LOGO_DIR + "prezi.png"],
  [/피그마|figma/i, LOGO_DIR + "figma.png"],
  [/클로드|claude/i, LOGO_DIR + "claude.png"],
  [/한글|hwp|한컴/i, LOGO_DIR + "hangul.png"],
  [/데본씽크|devonthink/i, "devontechnologies.com"],
  [/안티\s*그래비티|antigravity/i, LOGO_DIR + "antigravity.png"],
  [/로고이스트|logoist/i, LOGO_DIR + "logoist.png"],
  [/팝\s*클립|popclip/i, LOGO_DIR + "popclip.png"],
  [/^\s*(페이지|페이지스|pages)\s*$/i, LOGO_DIR + "pages.png"],
  [/넘버스|numbers/i, LOGO_DIR + "numbers.png"],
  [/잉크\s*스케이프|inkscape/i, LOGO_DIR + "inkscape.png"],
  [/제미나이|gemini/i, "gemini.google.com"],
  [/[챗쳇]\s*(gpt|지피티)|chatgpt/i, "chatgpt.com"],
  [/캔바|canva/i, "canva.com"],
  [/어코던스|accordance/i, "accordancebible.com"],
  [/바이블\s*웍스|bibleworks/i, "bibleworks.com"]
];
function logoSrc(x) {
  const own = imageUrl(x.image);
  if (own) return own;
  const hit = LOGO_SITES.find(([re]) => re.test(x.title));
  let host = hit ? hit[1] : "";
  if (!host && /^https?:\/\//.test(x.link || "")) { try { host = new URL(x.link).hostname; } catch (e) {} }
  if (/^https:/.test(host) || host.startsWith(LOGO_DIR)) return host; // 내 로고 그림(img/logos, 잠긴 홈피에선 ../img/logos)
  return host ? "https://www.google.com/s2/favicons?domain=" + host + "&sz=128" : "";
}
function programLogo(x) {
  const box = el("div", "skill-logo");
  const mono = el("span", "skill-logo-mono", (x.title.trim()[0] || "?").toUpperCase());
  const src = logoSrc(x);
  if (src) {
    const img = el("img");
    img.src = src; img.alt = ""; img.loading = "lazy"; img.decoding = "async";
    img.onerror = () => { img.remove(); box.append(mono); };
    box.append(img);
  } else box.append(mono);
  return box;
}

function skillRow(x, u) {
  const li = el("li", "skill-row reveal");
  li.append(programLogo(x));
  const main = el("div", "skill-main");
  const top = el("div", "skill-top");
  const name = el("h3", "skill-name");
  if (x.link) {
    const a = el("a", "", x.title);
    a.href = x.link; a.target = "_blank"; a.rel = "noopener";
    name.append(a);
  } else name.append(document.createTextNode(x.title));
  top.append(name);
  if (u.label) top.append(el("span", "skill-level", u.label));
  main.append(top);
  if (u.pct !== null) {
    const bar = el("div", "usage-bar");
    bar.setAttribute("role", "meter");
    bar.setAttribute("aria-valuemin", "0");
    bar.setAttribute("aria-valuemax", "100");
    bar.setAttribute("aria-valuenow", String(Math.round(u.pct)));
    bar.setAttribute("aria-label", x.title + " 사용 정도");
    const fill = el("span", "usage-fill");
    fill.style.width = u.pct + "%";
    bar.append(fill);
    main.append(bar);
  }
  if (x.body) main.append(paragraphs(x.body, "skill-text"));
  li.append(main);
  return li;
}

// 한 일: 한일 탭 '분류' 칸으로 나누고(시트에 처음 나온 순서), 강의 탭 묶음은 접어서 붙임
//  · 강의 묶음 이름에 '신우회'가 있으면 '설교' 갈래에, 나머지는 '강의' 갈래에 붙음
function worksPage(works, lecs) {
  const parts = new Map();
  const part = name => { if (!parts.has(name)) parts.set(name, { cards: [], lecs: [] }); return parts.get(name); };
  for (const x of works) part((x.group || "").trim() || "그 밖에").cards.push(x);
  const names = [...parts.keys()];
  const find = re => names.find(n => re.test(n));
  // 강의 묶음 가운데 OWN에 맞는 것(지금은 Jubilean 성경연구)은 따로 한 갈래가 되어 '만든 것' 바로 다음에 펼쳐서 보여 줌
  const OWN = /^Jubilean/i;
  const own = new Map();
  for (const x of lecs) {
    const g = (x.group || "").trim();
    if (OWN.test(g)) { if (!own.has(g)) own.set(g, { cards: [], lecs: [], open: true }); own.get(g).lecs.push(x); continue; }
    const target = (/신우회/.test(g) && find(/설교/)) || find(/강의/) || "성경 강의와 세미나";
    part(target).lecs.push(x);
  }
  if (own.size) {
    const all = [...parts], at = all.findIndex(([n]) => n === "만든 것") + 1;
    all.splice(at, 0, ...own);
    parts.clear(); for (const [k, v] of all) parts.set(k, v);
  }
  const ids = { "만든 것": "made", "Jubilean 성경연구": "jubilean", "설교와 집회": "preach", "성경 강의와 세미나": "teach" };
  const wrap = el("div", "works-parts");
  const nav = el("nav", "works-chips reveal");
  nav.setAttribute("aria-label", "한 일 갈래");
  wrap.append(nav);
  let i = 0;
  for (const [name, p] of parts) {
    i++;
    const id = ids[name] || "part-" + i;
    const n = p.cards.length + p.lecs.length;
    const a = el("a", "works-chip"); a.href = "#" + id;
    a.append(el("span", "", name), el("span", "skill-group-count", n + ""));
    nav.append(a);
    const sec = el("section", "works-part"); sec.id = id;
    const h = el("h2", "works-part-head reveal");
    h.append(el("span", "", name), el("span", "skill-group-count", n + "개"));
    sec.append(h);
    if (p.open) { const box = el("div", "lecture-groups"); box.append(timeline(p.lecs)); sec.append(box); wrap.append(sec); continue; }
    const teach = /강의/.test(name);
    if (teach && p.lecs.length) sec.append(folded(p.lecs));
    if (p.cards.length) sec.append(cards(p.cards, 2));
    if (!teach && p.lecs.length) sec.append(folded(p.lecs));
    wrap.append(sec);
  }
  return wrap;
}
// 강의 묶음을 접힌 상자로 (이름 · 기간 · 개수 · 표지 몇 장, 누르면 연표)
function folded(items) {
  const groups = new Map();
  for (const x of items) { const g = x.group || "그 밖에"; if (!groups.has(g)) groups.set(g, []); groups.get(g).push(x); }
  const box = el("div", "works-folds");
  for (const [g, list] of groups) {
    const years = list.flatMap(x => (x.period.match(/\d{4}/g) || []).map(Number));
    const now = list.some(x => /현재/.test(x.period));
    const span = years.length ? Math.min(...years) + " ~ " + (now ? "현재" : Math.max(...years)) : "";
    const d = el("details", "works-fold reveal");
    const sm = el("summary");
    sm.append(el("span", "works-fold-name", g), el("span", "works-fold-meta", span + " · " + list.length + "개"));
    const covers = el("span", "works-fold-covers");
    for (const x of list.filter(x => x.image).slice(0, 5)) { const i = el("img"); i.src = imageUrl(x.image); i.alt = ""; i.loading = "lazy"; covers.append(i); }
    sm.append(covers);
    const inner = el("div", "lecture-groups"); inner.append(timeline(list));
    d.append(sm, inner);
    box.append(d);
  }
  return box;
}

// 프로그램: '분류' 칸으로 묶고(시트에 처음 나온 순서), 묶음 안에서는 많이 쓰는 순
function skills(items) {
  if (!items.length) return emptyNote();
  const groups = new Map();
  for (const x of items.filter(x => x.title.trim())) {
    const g = (x.group || "").trim() || "그 밖에";
    if (!groups.has(g)) groups.set(g, []);
    groups.get(g).push({ x, u: usage(x.level) });
  }
  if (groups.has("그 밖에")) { const rest = groups.get("그 밖에"); groups.delete("그 밖에"); groups.set("그 밖에", rest); }
  const wrap = el("div", "skill-groups");
  for (const [g, list] of groups) {
    list.sort((a, b) => (b.u.pct ?? -1) - (a.u.pct ?? -1));
    const sec = el("section", "skill-group");
    const h = el("h2", "skill-group-head reveal");
    h.append(el("span", "", g), el("span", "skill-group-count", list.length + "개"));
    sec.append(h);
    const ul = el("ul", "skill-board");
    for (const { x, u } of list) ul.append(skillRow(x, u));
    sec.append(ul);
    wrap.append(sec);
  }
  return wrap;
}

// 연락처 아이콘
const ICONS = {
  mail: '<path d="M4 6h16v12H4z"/><path d="m4 7 8 6 8-6"/>',
  web: '<circle cx="12" cy="12" r="8.5"/><path d="M3.5 12h17M12 3.5c2.5 2.6 3.6 5.4 3.6 8.5s-1.1 5.9-3.6 8.5c-2.5-2.6-3.6-5.4-3.6-8.5S9.5 6.1 12 3.5z"/>',
  phone: '<path d="M6.6 3.5h3l1.5 4-2 1.3a11 11 0 0 0 6.1 6.1l1.3-2 4 1.5v3a2 2 0 0 1-2.2 2A16.5 16.5 0 0 1 4.6 5.7a2 2 0 0 1 2-2.2z"/>',
  people: '<circle cx="9" cy="8.5" r="3"/><path d="M3.5 19c.6-3 2.8-4.8 5.5-4.8s4.9 1.8 5.5 4.8"/><circle cx="16.5" cy="9.5" r="2.4"/><path d="M15.5 14.4c2.6-.3 4.5 1.3 5 4.1"/>',
  play: '<rect x="3.5" y="5.5" width="17" height="13" rx="3"/><path d="m10.5 9.5 4 2.5-4 2.5z"/>',
  link: '<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1"/><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>'
};
function contactIcon(kind, link) {
  const k = (kind + " " + link).toLowerCase();
  const name = /메일|mail/.test(k) ? "mail" : /전화|휴대|phone|tel:/.test(k) ? "phone"
    : /유튜브|youtube/.test(k) ? "play" : /페이스북|facebook|카카오|kakao|그룹|모임/.test(k) ? "people"
    : /홈페이지|블로그|웹|http/.test(k) ? "web" : "link";
  const span = el("span", "contact-icon");
  span.innerHTML = `<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[name]}</svg>`;
  return span;
}

function contactList(items) {
  if (!items.length) return emptyNote("연락처는 곧 추가됩니다.");
  const ul = el("ul", "contact-grid");
  for (const x of items) {
    let link = safeLink(x.link);
    const value = x.body || x.link;
    if (!link && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) link = "mailto:" + value;
    const li = el("li", "contact-card reveal" + (link ? " has-link" : ""));
    const inner = el(link ? "a" : "div", "contact-inner");
    if (link) {
      inner.href = link;
      if (/^https?:/i.test(link)) { inner.target = "_blank"; inner.rel = "noopener"; }
    }
    const text = el("span", "contact-text");
    text.append(el("span", "contact-kind", x.title), el("span", "contact-value", value));
    const src = imageUrl(x.image);
    inner.append(src ? picture(src, "", "contact-icon contact-photo") : contactIcon(x.title, link), text);
    if (link) inner.append(el("span", "contact-arrow", "→"));
    li.append(inner);
    ul.append(li);
  }
  return ul;
}

function postList(posts) {
  const ul = el("ul", "post-list");
  if (!posts.length) { ul.append(el("li", "post-card post-empty", "아직 글이 없습니다.")); return ul; }
  for (const p of posts) {
    const link = safeLink(p.link);
    const li = el("li", "post-card reveal" + (link ? " has-link" : ""));
    const inner = el(link ? "a" : "div", "post-inner");
    if (link) { inner.href = link; inner.target = "_blank"; inner.rel = "noopener"; }
    const src = imageUrl(p.image);
    if (src) { li.classList.add("has-image"); inner.append(picture(src, p.title, "post-image")); }
    inner.append(el("span", "post-date", formatDate(p.date)), el("span", "post-title", p.title));
    if (link) inner.append(el("span", "post-arrow", "→"));
    li.append(inner);
    ul.append(li);
  }
  return ul;
}

/* ---------- 페이지 ---------- */
function renderHome(items, sample) {
  const intro = items.filter(x => x.kind === "intro");
  const motto = items.find(x => x.kind === "motto");
  if (intro[0] && intro[0].title) document.querySelector(".hero .lead").textContent = intro[0].title;

  const wrap = document.querySelector("#intro .wrap");
  wrap.innerHTML = "";
  if (sample) wrap.append(sampleBanner());

  // 직함 목록
  const roles = items.filter(x => x.kind === "role");
  if (roles.length) {
    const ul = el("ul", "role-list reveal");
    for (const x of roles) {
      const li = el("li");
      const link = safeLink(x.link);
      if (link) {
        const a = el("a", null, x.title + " ↗");
        a.href = link; a.target = "_blank"; a.rel = "noopener";
        li.append(a);
      } else li.textContent = x.title;
      ul.append(li);
    }
    wrap.append(ul);
  }

  const bodyText = intro.map(x => x.body).filter(Boolean).join("\n");
  wrap.append(bodyText ? paragraphs(bodyText, "intro-text reveal") : emptyNote());

  // 좌우명: 여러 줄 가능, '원문(읽기)' 꼴이면 읽기를 작게
  if (motto) {
    const q = el("blockquote", "motto reveal");
    const lines = motto.title.split(/\n+/).filter(Boolean);
    const box = el("div", "motto-lines" + (lines.length > 1 ? " multi" : ""));
    for (const line of lines) {
      const m = line.match(/^(.+?)\s*[(（]([^)）]+)[)）]\s*$/);
      const p = el("p");
      if (m) p.append(el("span", "motto-han", m[1]), el("span", "motto-read", m[2]));
      else p.textContent = line;
      box.append(p);
    }
    q.append(box);
    // 내용 칸: 마지막 줄은 출처, 그 앞 줄들은 성경 본문
    if (motto.body) {
      const parts = motto.body.split(/\n+/).filter(Boolean);
      const ref = parts.pop();
      if (parts.length) {
        // 출처를 본문 끝에 이어 붙임
        const verse = paragraphs(parts.join("\n"), "motto-verse");
        verse.lastElementChild.append(" ", el("cite", null, ref));
        q.append(verse);
      } else q.append(el("cite", null, ref));
    }
    wrap.append(q);
  }

  const menu = document.getElementById("menu-grid");
  menu.innerHTML = "";
  const counts = {};
  items.forEach(x => { const k = x.kind === "lectures" ? "works" : x.kind; counts[k] = (counts[k] || 0) + 1; }); // 강의는 한 일에 셈
  PAGES.filter(p => p.key !== "home").forEach((p, i) => {
    const a = el("a", "menu-card reveal");
    a.href = p.file;
    a.append(el("span", "menu-no", String(i + 1).padStart(2, "0")), (() => { const n = el("span", "menu-name", p.name); n.append(el("span", "menu-ko", p.ko)); return n; })(), el("span", "menu-desc", p.desc));
    if (counts[p.key]) a.append(el("span", "menu-count", counts[p.key] + "개"));
    menu.append(a);
  });
}

// 첫 화면(이름·선·문구·그림): 홈은 index.html에 있고, 다른 페이지는 여기서 같은 모양으로 만듦
function buildHero() {
  if (document.querySelector(".hero")) return;
  const sec = el("section", "hero");
  sec.innerHTML = `
    <div class="wrap hero-grid">
      <div class="hero-left">
        <div class="hero-name">
          <p class="hero-title name-anim" aria-label="KIM SANGHYUN"><span class="name-line" aria-hidden="true">KIM</span><span class="name-line" aria-hidden="true">SANGHYUN</span></p>
          <div class="rule reveal"></div>
          <p class="lead reveal">&nbsp;</p>
        </div>
      </div>
      <img class="hero-photo reveal" src="${ASSET}img/profile.webp" alt="김상현 얼굴 그림" width="1036" height="840">
    </div>`;
  main.prepend(sec);
}

function setLead(items) {
  const intro = items.find(x => x.kind === "intro");
  const lead = document.querySelector(".hero .lead");
  if (lead) lead.textContent = intro && intro.title ? intro.title : "개인 홈페이지에 오신 것을 환영합니다.";
}

// 영어 이름: 글꼴이 준비되면 (늦어도 0.8초 뒤) 데이터와 상관없이 바로 부드럽게 나타남
function startNameAnim() {
  let done = false;
  const go = () => { if (done) return; done = true; requestAnimationFrame(() => document.documentElement.classList.add("name-ready")); };
  if (document.fonts && document.fonts.load) document.fonts.load('700 1em "Noto Serif KR"', "KIM SANGHYUN").then(go, go);
  setTimeout(go, 800);
}

/* ---------- 복음 제시 첫 화면 (희년법적 복음) ----------
   잠긴 홈피의 홈에 처음 들어와 비밀번호로 연 뒤(브라우저 창마다 한 번) 장면이 차례로 바뀐 뒤 사라지고 홈이 드러남.
   글은 여기 GOSPEL 목록만 고치면 됨. 구절은 개역한글 */
const GOSPEL = [
  { title: "기업이란?", define: "하나님으로부터 물려받은<br>재산이나 직업", kinds: ["관계 기업", "생명 기업", "토지 기업"] },
  { title: "기업의 주인은 하나님이십니다", verse: "태초에 하나님이<br>천지를 창조하시니라", ref: "창세기 1:1" },
  { title: "우리는 기업을 상실한 상태에 있습니다", verse: "모든 사람이 죄를 범하였으매<br>하나님의 영광에 이르지 못하더니", ref: "로마서 3:23" },
  { title: "하나님의 계획은 우리가<br>기업을 회복하는 것입니다", verse: "내가 진실로 진실로 너희에게 이르노니<br>내 말을 듣고 또 나 보내신 이를 믿는 자는<br>영생을 얻었고 심판에 이르지 아니하나니<br>사망에서 생명으로 옮겼느니라", ref: "요한복음 5:24" },
  { title: "하나님은 기업의 회복자를 보내셨습니다", verse: "그리스도께서 한 번 죄를 위하여 죽으사<br>의인으로서 불의한 자를 대신하셨으니<br>이는 우리를 하나님 앞으로<br>인도하려 하심이라", ref: "베드로전서 3:18" },
  { title: "기업의 회복자를 영접해야 합니다", verse: "영접하는 자 곧 그 이름을 믿는 자들에게는<br>하나님의 자녀가 되는 권세를 주셨으니", ref: "요한복음 1:12" },
  { title: "영접이란?", define: "예수 그리스도를<br>기업의 회복자로 모셔 들이는 것", kinds: ["관계 기업의 중보자", "생명 기업의 구세주", "토지 기업의 주"], verse: "볼지어다 내가 문 밖에 서서 두드리노니<br>누구든지 내 음성을 듣고 문을 열면<br>내가 그에게로 들어가 그와 더불어 먹고<br>그는 나와 더불어 먹으리라", ref: "요한계시록 3:20" },
];
const GOSPEL_STEP = 4500; // 장면 하나가 보이는 시간(밀리초)

/* 복음 화면 배경 음악: 파일 없이 브라우저에서 잔잔한 화음을 만듦 (G–Em–C–D, 장면마다 화음 하나) */
let GOSPEL_AC = null;
function gospelAudio() {
  if (!GOSPEL_AC) { const AC = window.AudioContext || window.webkitAudioContext; if (AC) GOSPEL_AC = new AC(); }
  if (GOSPEL_AC && GOSPEL_AC.state !== "running") GOSPEL_AC.resume().catch(() => {});
  return GOSPEL_AC;
}
function gospelMusic(ac) {
  const VOL = 0.08, CH = [[43, 55, 59, 62], [40, 55, 59, 64], [36, 55, 60, 64], [38, 54, 57, 62]];
  const master = ac.createGain(); master.gain.value = 0;
  const lp = ac.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.value = 1600;
  const echo = ac.createDelay(); echo.delayTime.value = 0.34;
  const fb = ac.createGain(); fb.gain.value = 0.35; const wet = ac.createGain(); wet.gain.value = 0.5;
  master.connect(lp); lp.connect(ac.destination); lp.connect(echo); echo.connect(fb); fb.connect(echo); echo.connect(wet); wet.connect(ac.destination);
  const tone = (m, t, v) => {
    const o = ac.createOscillator(), g = ac.createGain();
    o.type = "sine"; o.frequency.value = 440 * Math.pow(2, (m - 69) / 12);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + 1.6); g.gain.exponentialRampToValueAtTime(0.0005, t + 6);
    o.connect(g); g.connect(master); o.start(t); o.stop(t + 6.1);
  };
  let next = ac.currentTime + 0.1, i = 0, timer = null, on = false;
  const tick = () => { while (next < ac.currentTime + 1.5) { CH[i++ % 4].forEach((m, k) => tone(m, next, k ? 0.05 : 0.07)); next += GOSPEL_STEP / 1000; } };
  const fade = (to, sec) => { const t = ac.currentTime; master.gain.cancelScheduledValues(t); master.gain.setValueAtTime(master.gain.value, t); master.gain.linearRampToValueAtTime(to, t + sec); };
  return {
    get on() { return on; },
    start() { if (on) return; on = true; next = Math.max(next, ac.currentTime + 0.1); tick(); timer = setInterval(tick, 300); fade(VOL, 3); },
    stop(sec = 1.2) { if (!on) return; on = false; fade(0, sec); setTimeout(() => { if (!on) clearInterval(timer); }, sec * 1000 + 50); },
  };
}
function gospelIntro() {
  if (!LOCK || page !== "home" || sessionStorage.getItem("gospelSeen")) return;
  sessionStorage.setItem("gospelSeen", "1");
  const box = el("section", "gospel");
  box.setAttribute("aria-label", "희년법적 복음");
  box.innerHTML = `<button class="gospel-music" type="button" aria-pressed="false">♪ 음악 켜기</button><button class="gospel-skip" type="button">건너뛰기</button>` +
    GOSPEL.map(g => `<div class="gospel-scene">
      <h2 class="gospel-title">${g.title}</h2><div class="gospel-line"></div>
      ${g.define ? `<p class="gospel-define">${g.define}</p>` : ""}
      ${g.kinds ? `<p class="gospel-kinds">${g.kinds.map(k => `<span>${k}</span>`).join("")}</p>` : ""}
      ${g.verse ? `<p class="gospel-verse${g.define ? " small" : ""}">${g.verse}</p>` : ""}
      ${g.ref ? `<p class="gospel-ref">${g.ref}</p>` : ""}
    </div>`).join("") +
    `<div class="gospel-dots">${GOSPEL.map(() => "<i></i>").join("")}</div>`;
  document.body.append(box);
  const scenes = [...box.querySelectorAll(".gospel-scene")], dots = [...box.querySelectorAll(".gospel-dots i")];
  const timers = [];
  const show = i => { scenes.forEach((s, k) => s.classList.toggle("on", k === i)); dots.forEach((d, k) => d.classList.toggle("on", k === i)); };
  const ac = gospelAudio(), music = ac && gospelMusic(ac), mbtn = box.querySelector(".gospel-music");
  const markMusic = () => { mbtn.textContent = music.on ? "♪ 음악 끄기" : "♪ 음악 켜기"; mbtn.setAttribute("aria-pressed", music.on); };
  if (!music) mbtn.remove();
  else {
    mbtn.addEventListener("click", () => { if (music.on) music.stop(); else { gospelAudio(); music.start(); } markMusic(); });
    // 비밀번호를 넣고 들어오면 바로 흐름. 브라우저가 소리를 막으면 '음악 켜기' 단추로 켬
    const tryStart = () => { if (ac.state === "running" && !music.on) { music.start(); markMusic(); } };
    tryStart(); ac.addEventListener("statechange", tryStart, { once: true });
  }
  const finish = () => {
    if (music) music.stop(1.3);
    timers.forEach(clearTimeout);
    box.classList.add("done");
    document.removeEventListener("keydown", onKey);
    setTimeout(() => box.remove(), 1300);
  };
  const onKey = e => { if (e.key === "Escape") finish(); };
  box.querySelector(".gospel-skip").addEventListener("click", finish);
  document.addEventListener("keydown", onKey);
  scenes.forEach((_, i) => timers.push(setTimeout(() => show(i), 300 + i * GOSPEL_STEP)));
  timers.push(setTimeout(finish, 300 + scenes.length * GOSPEL_STEP + 1500)); // 마지막 장면은 글이 많아 1.5초 더
}

/* ---------- 잠금 풀기 ----------
   비밀번호 → (PBKDF2) 열쇠 → (AES-GCM) 시트 내용. 맞으면 열쇠를 이 기기에 기억해 다음엔 묻지 않음 */
const b64 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
const KEY_SLOT = "hp-key:" + location.pathname.split("/").slice(0, -1).join("/");
async function openWith(rawKey) {
  const key = await crypto.subtle.importKey("raw", rawKey, "AES-GCM", false, ["decrypt"]);
  const plain = await crypto.subtle.decrypt({ name: "AES-GCM", iv: b64(LOCK.iv) }, key, b64(LOCK.data));
  LOCK_TABS = JSON.parse(new TextDecoder().decode(plain));
}
async function keyFrom(password) {
  const base = await crypto.subtle.importKey("raw", new TextEncoder().encode(password), "PBKDF2", false, ["deriveBits"]);
  return new Uint8Array(await crypto.subtle.deriveBits({ name: "PBKDF2", hash: "SHA-256", salt: b64(LOCK.salt), iterations: LOCK.iter }, base, 256));
}
async function unlock() {
  const saved = localStorage.getItem(KEY_SLOT);
  if (saved) { try { await openWith(b64(saved)); document.body.classList.add("opened"); return; } catch (e) { localStorage.removeItem(KEY_SLOT); } }
  const box = el("section", "gate");
  box.innerHTML = `
    <form class="gate-card" autocomplete="off">
      <div class="gate-icon" aria-hidden="true">🔒</div>
      <h1 class="gate-title">김상현</h1>
      <p class="gate-msg">초대받은 분만 볼 수 있는 페이지입니다.<br>함께 받으신 비밀번호를 넣어 주세요.</p>
      <input class="gate-input" type="password" inputmode="text" placeholder="비밀번호" aria-label="비밀번호" required>
      <button class="gate-btn" type="submit">열기</button>
      <p class="gate-err" role="alert"></p>
    </form>`;
  main.append(box);
  const form = box.querySelector("form"), input = box.querySelector("input"), err = box.querySelector(".gate-err"), btn = box.querySelector("button");
  input.focus();
  await new Promise(done => form.addEventListener("submit", async e => {
    e.preventDefault();
    if (LOCK && page === "home" && !sessionStorage.getItem("gospelSeen")) gospelAudio(); // 누르는 순간에 소리 허락
    err.textContent = ""; btn.disabled = true; btn.textContent = "여는 중…";
    try {
      const raw = await keyFrom(input.value);
      await openWith(raw);
      localStorage.setItem(KEY_SLOT, btoa(String.fromCharCode(...raw)));
      box.remove(); document.body.classList.add("opened");
      done();
    } catch (x) {
      err.textContent = "비밀번호가 맞지 않습니다.";
      btn.disabled = false; btn.textContent = "열기"; input.select();
    }
  }));
}

async function render() {
  if (LOCK) await unlock();
  gospelIntro(); // 비밀번호로 연 뒤에 보임
  buildChrome();
  buildHero();
  startNameAnim();
  const p = PAGES.find(x => x.key === page);

  if (page === "home") {
    withProfile(Object.keys(TABS), (items, sample) => { renderHome(items, sample); afterDraw(); }, "intro");
    return;
  }

  document.title = p.name + " · 김상현";
  // 각 페이지 내용은 첫 화면 아래 선에서 시작
  const sec = el("section", "section page-body");
  const wrap = el("div", "wrap");
  const body = el("div", "page-content");
  const nav = pager(p);
  sec.append(wrap);
  main.append(sec);
  wrap.append(pageTitle(p), body, nav);

  if (page === "posts") {
    withProfile(["intro"], items => setLead(items));
    const drawPosts = list => { body.innerHTML = ""; body.append(postList(list)); afterDraw(); };
    const saved = cacheGet("posts");
    if (saved) drawPosts(saved);
    try {
      const list = await loadPosts();
      cacheSet("posts", list);
      if (JSON.stringify(list) !== JSON.stringify(saved)) drawPosts(list);
    } catch (e) {
      if (!saved) { body.innerHTML = ""; body.append(emptyNote("글을 불러오지 못했습니다.")); afterDraw(); }
    }
    return;
  }

  if (page === "works") {
    withProfile(["intro", "works", "lectures"], (items, sample) => {
      setLead(items);
      body.innerHTML = "";
      if (sample) body.append(sampleBanner());
      const works = items.filter(x => x.kind === "works" && !/lectures\.html/.test(x.link || ""));
      const lecs = items.filter(x => x.kind === "lectures");
      body.append(worksPage(works, lecs));
      afterDraw();
    });
    return;
  }
  withProfile(page in TABS ? ["intro", page] : ["intro"], (items, sample) => {
    setLead(items);
    body.innerHTML = "";
    if (sample) body.append(sampleBanner());
    const mine = items.filter(x => x.kind === page);
    if (page === "experience" || page === "education") body.append(timeline(mine));
    else if (page === "skills") body.append(skills(mine));
    else if (page === "contact") body.append(contactList(mine));
    else if (page === "books") body.append(books(mine));
    else if (page === "hobbies") body.append(cards(mine, 3));
    else body.append(cards(mine, 2));
    afterDraw();
  });
}

/* ---------- 나타나는 효과 ---------- */
const io = "IntersectionObserver" in window
  ? new IntersectionObserver(entries => {
      for (const e of entries) {
        if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
      }
    }, { threshold: 0.08 })
  : null;

function observeReveal() {
  document.querySelectorAll(".reveal:not(.in)").forEach((e, i) => {
    e.style.transitionDelay = Math.min(i, 6) * 60 + "ms";
    if (io) io.observe(e); else e.classList.add("in");
  });
}

render();
