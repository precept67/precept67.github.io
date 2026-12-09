// 잠긴 홈피 만들기: 시트 내용을 받아 비밀번호로 잠그고, 비밀 주소 폴더에 페이지를 만듦
// 쓰는 법: node tools/lock.mjs
//   비밀 주소 폴더 이름은 .lock/dir, 비밀번호는 .lock/password 에 적어 둠 (.lock은 깃허브에 올라가지 않음)
//   .lock/csv/<탭>.csv 가 있으면 그것을 쓰고, 없으면 시트를 '웹에 게시'한 주소에서 받음
import { readFileSync, writeFileSync, mkdirSync, existsSync, rmSync } from "node:fs";
import { webcrypto as crypto } from "node:crypto";

const dir = readFileSync(".lock/dir", "utf8").trim();
const password = readFileSync(".lock/password", "utf8").trim();
if (!dir || !password) { console.error(".lock/dir 과 .lock/password 가 필요합니다"); process.exit(1); }

// 시트 주소와 탭 번호는 js/config.js에서 읽음
const cfgText = readFileSync("js/config.js", "utf8");
const window = {}; new Function("window", cfgText)(window);
const cfg = window.SITE_CONFIG;
const TABS = { intro: "소개", experience: "경험", works: "한일", lectures: "강의", books: "저서", skills: "프로그램", hobbies: "취미", contact: "연락처" };

const tabs = {};
for (const [key, name] of Object.entries(TABS)) {
  const local = `.lock/csv/${key}.csv`;
  if (existsSync(local)) { tabs[key] = readFileSync(local, "utf8"); continue; }
  const url = `${cfg.sheetPubUrl}?gid=${cfg.tabs[name]}&single=true&output=csv&t=${Date.now()}`;
  const res = await fetch(url);
  const text = await res.text();
  if (!res.ok || /^\s*</.test(text)) throw new Error(`${name} 탭을 읽지 못했습니다`);
  tabs[key] = text;
}

// 비밀번호 → 열쇠(PBKDF2 31만 번) → AES-GCM으로 잠금
const enc = new TextEncoder();
const salt = crypto.getRandomValues(new Uint8Array(16));
const iv = crypto.getRandomValues(new Uint8Array(12));
const iter = 310000;
const base = await crypto.subtle.importKey("raw", enc.encode(password), "PBKDF2", false, ["deriveBits"]);
const raw = new Uint8Array(await crypto.subtle.deriveBits({ name: "PBKDF2", hash: "SHA-256", salt, iterations: iter }, base, 256));
const key = await crypto.subtle.importKey("raw", raw, "AES-GCM", false, ["encrypt"]);
const data = new Uint8Array(await crypto.subtle.encrypt({ name: "AES-GCM", iv }, key, enc.encode(JSON.stringify(tabs))));
const b64 = u => Buffer.from(u).toString("base64");

mkdirSync(dir, { recursive: true });
const ver = Date.now().toString(36);
writeFileSync(`${dir}/data.js`, `window.LOCKED=${JSON.stringify({ salt: b64(salt), iv: b64(iv), iter, data: b64(data) })};\n`);

// 페이지: 원래 페이지(pages/)를 본떠 비밀 폴더에 만듦 — 경로는 한 단계 위, 시트 주소(config.js)는 넣지 않음
for (const f of ["index", "experience", "works", "books", "skills", "hobbies", "contact"]) {
  let h = readFileSync(`pages/${f}.html`, "utf8");
  h = h.replace(/(href|src)="(css|js|img)\//g, '$1="../$2/')
       .replace(/\s*<script src="\.\.\/js\/(config|sample)\.js[^"]*"><\/script>/g, "")
       .replace(/(\s*)<script src="\.\.\/js\/app\.js/, `$1<script src="data.js?v=${ver}"></script>$1<script src="../js/app.js`)
       .replace(/<\/title>/, '</title>\n  <meta name="robots" content="noindex, nofollow">')
       .replace(/(<link rel="stylesheet" href="\.\.\/css\/style\.css[^>]*>)/, '$1\n  <link rel="stylesheet" href="../css/lock.css?v=1">')
       .replace(/\s*<link rel="preconnect" href="https:\/\/docs\.google\.com">/, "");
  writeFileSync(`${dir}/${f}.html`, h);
}
console.log(`잠근 페이지를 ${dir}/ 에 만들었습니다 (탭 ${Object.keys(tabs).length}개)`);
