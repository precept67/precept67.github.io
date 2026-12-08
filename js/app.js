// 시트 열 순서: 날짜, 제목, 링크
const SAMPLE_POSTS = [
  { date: "2026-12-08", title: "홈페이지를 시작합니다", link: "" }
];

document.documentElement.classList.add("js");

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

async function loadPosts() {
  const url = window.SITE_CONFIG && window.SITE_CONFIG.postsCsvUrl;
  if (!url) return SAMPLE_POSTS;
  const res = await fetch(url);
  if (!res.ok) throw new Error(res.status);
  const rows = parseCsv(await res.text()).slice(1); // 첫 줄은 머리글
  return rows
    .filter(r => r[1] && r[1].trim())
    .map(r => ({ date: (r[0] || "").trim(), title: r[1].trim(), link: (r[2] || "").trim() }))
    .sort((a, b) => b.date.localeCompare(a.date)); // 최근 글이 위로
}

// 2026-12-08 → 2026. 12. 08
function formatDate(s) {
  const m = s.match(/^(\d{4})-(\d{1,2})-(\d{1,2})/);
  return m ? `${m[1]}. ${m[2].padStart(2, "0")}. ${m[3].padStart(2, "0")}` : s;
}

function renderPosts(posts) {
  const ul = document.getElementById("post-list");
  ul.innerHTML = "";
  if (!posts.length) {
    ul.innerHTML = '<li class="post-card post-empty">아직 글이 없습니다.</li>';
    return;
  }
  for (const p of posts) {
    const li = document.createElement("li");
    const safeLink = /^https?:\/\//i.test(p.link) ? p.link : "";
    li.className = "post-card reveal" + (safeLink ? " has-link" : "");

    const inner = document.createElement(safeLink ? "a" : "div");
    inner.className = "post-inner";
    if (safeLink) { inner.href = safeLink; inner.target = "_blank"; inner.rel = "noopener"; }

    const date = document.createElement("span");
    date.className = "post-date";
    date.textContent = formatDate(p.date);
    const title = document.createElement("span");
    title.className = "post-title";
    title.textContent = p.title;
    inner.append(date, title);

    if (safeLink) {
      const arrow = document.createElement("span");
      arrow.className = "post-arrow";
      arrow.textContent = "→";
      inner.appendChild(arrow);
    }
    li.appendChild(inner);
    ul.appendChild(li);
  }
  observeReveal();
}

// 화면에 들어올 때 부드럽게 나타나기
const io = "IntersectionObserver" in window
  ? new IntersectionObserver(entries => {
      for (const e of entries) {
        if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
      }
    }, { threshold: 0.1 })
  : null;

function observeReveal() {
  document.querySelectorAll(".reveal:not(.in)").forEach((el, i) => {
    el.style.transitionDelay = Math.min(i, 5) * 70 + "ms";
    if (io) io.observe(el); else el.classList.add("in");
  });
}

document.getElementById("year").textContent = new Date().getFullYear();
observeReveal();
loadPosts()
  .then(renderPosts)
  .catch(() => {
    document.getElementById("post-list").innerHTML =
      '<li class="post-card post-empty">글을 불러오지 못했습니다.</li>';
  });
