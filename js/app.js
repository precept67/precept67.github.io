// 시트 열 순서: 날짜, 제목, 링크
const SAMPLE_POSTS = [
  { date: "2026-12-08", title: "홈페이지를 시작합니다", link: "" }
];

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
  const rows = parseCsv(await res.text()).slice(1); // 첫 줄은 머리글
  return rows
    .filter(r => r[1])
    .map(r => ({ date: r[0], title: r[1], link: r[2] || "" }));
}

function renderPosts(posts) {
  const ul = document.getElementById("post-list");
  ul.innerHTML = "";
  if (!posts.length) {
    ul.innerHTML = '<li class="muted">아직 글이 없습니다.</li>';
    return;
  }
  for (const p of posts) {
    const li = document.createElement("li");
    const date = document.createElement("span");
    date.className = "date";
    date.textContent = p.date;
    li.appendChild(date);
    const title = document.createElement(p.link ? "a" : "span");
    title.textContent = p.title;
    if (p.link) { title.href = p.link; title.target = "_blank"; title.rel = "noopener"; }
    li.appendChild(title);
    ul.appendChild(li);
  }
}

document.getElementById("year").textContent = new Date().getFullYear();
loadPosts()
  .then(renderPosts)
  .catch(() => {
    document.getElementById("post-list").innerHTML =
      '<li class="muted">글을 불러오지 못했습니다.</li>';
  });
