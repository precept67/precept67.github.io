// 잠긴 홈피 만들기: 시트 내용을 받아 비밀번호로 잠그고, 비밀 주소 폴더에 페이지를 만듦
//
// 필요한 값 (환경 변수가 먼저, 없으면 .lock 폴더의 파일 — .lock은 깃허브에 올라가지 않음)
//   LOCK_DIR      비밀 주소 폴더 이름      (.lock/dir)
//   LOCK_PASSWORD 홈피 비밀번호            (.lock/password)
//   SHEET_URL     시트 전용 연결(앱스 스크립트) 주소 (.lock/sheet-url)
//   SHEET_KEY     그 연결의 비밀 열쇠      (.lock/sheet-key)
// 깃허브 자동 작업(.github/workflows/lock.yml)은 같은 값을 깃허브 '비밀 보관함'에서 받음
//
// 내용이 그대로면 결과 파일도 한 글자도 바뀌지 않음 → 바뀐 게 없으면 올릴 것도 없음
import { readFileSync, writeFileSync, mkdirSync, existsSync } from "node:fs";
import { webcrypto as crypto, createHash } from "node:crypto";

const val = (env, file) => (process.env[env] || (existsSync(file) ? readFileSync(file, "utf8") : "")).trim();
const dir = val("LOCK_DIR", ".lock/dir");
const password = val("LOCK_PASSWORD", ".lock/password");
const sheetUrl = val("SHEET_URL", ".lock/sheet-url");
const sheetKey = val("SHEET_KEY", ".lock/sheet-key");
if (!dir || !password || !sheetUrl || !sheetKey) { console.error("LOCK_DIR · LOCK_PASSWORD · SHEET_URL · SHEET_KEY 가 필요합니다"); process.exit(1); }

// 1. 시트 내용 받기 (탭마다 CSV 글)
const res = await fetch(`${sheetUrl}?key=${encodeURIComponent(sheetKey)}`, { redirect: "follow" });
const text = await res.text();
let tabs;
try { tabs = JSON.parse(text); } catch (e) { throw new Error("시트 연결에서 이상한 답이 왔습니다: " + text.slice(0, 120)); }
if (tabs.error) throw new Error("시트 연결이 거절했습니다: " + tabs.error);
const KEYS = ["intro", "experience", "works", "lectures", "books", "skills", "hobbies", "contact"];
for (const k of KEYS) if (typeof tabs[k] !== "string") throw new Error(`시트에서 '${k}' 탭을 받지 못했습니다`);

// 2. 잠그기: 비밀번호 → 열쇠(PBKDF2) → AES-GCM
//    소금(salt)은 처음 한 번 정하면 그대로 씀 → 받은 사람 기기에 기억된 열쇠가 계속 맞음
//    iv는 내용에서 뽑음 → 같은 내용이면 같은 결과
const enc = new TextEncoder();
const b64 = u => Buffer.from(u).toString("base64");
const old = existsSync(`${dir}/data.js`) ? JSON.parse(readFileSync(`${dir}/data.js`, "utf8").replace(/^window\.LOCKED=/, "").replace(/;\s*$/, "")) : null;
const iter = 310000;
const salt = old && old.iter === iter ? Buffer.from(old.salt, "base64") : crypto.getRandomValues(new Uint8Array(16));
const plain = enc.encode(JSON.stringify(Object.fromEntries(KEYS.map(k => [k, tabs[k]]))));
const base = await crypto.subtle.importKey("raw", enc.encode(password), "PBKDF2", false, ["deriveBits"]);
const raw = new Uint8Array(await crypto.subtle.deriveBits({ name: "PBKDF2", hash: "SHA-256", salt, iterations: iter }, base, 256));
const mac = await crypto.subtle.importKey("raw", raw, { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
const iv = new Uint8Array(await crypto.subtle.sign("HMAC", mac, plain)).slice(0, 12);
const key = await crypto.subtle.importKey("raw", raw, "AES-GCM", false, ["encrypt"]);
const data = new Uint8Array(await crypto.subtle.encrypt({ name: "AES-GCM", iv }, key, plain));

mkdirSync(dir, { recursive: true });
const dataJs = `window.LOCKED=${JSON.stringify({ salt: b64(salt), iv: b64(iv), iter, data: b64(data) })};\n`;
writeFileSync(`${dir}/data.js`, dataJs);
const ver = createHash("sha256").update(dataJs).digest("hex").slice(0, 10);

// 3. 페이지: 페이지 본(pages/*.tpl)을 본떠 비밀 폴더에 만듦 — 경로는 한 단계 위, 시트 주소(config.js)는 넣지 않음
for (const f of ["index", "experience", "works", "books", "skills", "hobbies", "contact"]) {
  let h = readFileSync(`pages/${f}.tpl`, "utf8");
  h = h.replace(/(href|src)="(css|js|img)\//g, '$1="../$2/')
       .replace(/\s*<script src="\.\.\/js\/(config|sample)\.js[^"]*"><\/script>/g, "")
       .replace(/(\s*)<script src="\.\.\/js\/app\.js/, `$1<script src="data.js?v=${ver}"></script>$1<script src="../js/app.js`)
       .replace(/<\/title>/, '</title>\n  <meta name="robots" content="noindex, nofollow">')
       .replace(/(<link rel="stylesheet" href="\.\.\/css\/style\.css[^>]*>)/, '$1\n  <link rel="stylesheet" href="../css/lock.css?v=1">')
       .replace(/\s*<link rel="preconnect" href="https:\/\/docs\.google\.com">/, "");
  writeFileSync(`${dir}/${f}.html`, h);
}
console.log(`잠근 페이지를 ${dir}/ 에 만들었습니다 (탭 ${KEYS.length}개)`);
