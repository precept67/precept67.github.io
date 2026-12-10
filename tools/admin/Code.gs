/**
 * 홈피 관리 화면 (앱스 스크립트, '홈피 데이터' 시트에 붙은 프로젝트 '홈피 관리')
 * 이 시트 한 개만 읽고 쓸 수 있음 (아래 @OnlyCurrentDoc)
 * 웹 앱: 실행 = 나, 접근 = 나만 → 내 구글 계정으로 로그인해야 열림
 * 'GITHUB_TOKEN'(프로젝트 설정 → 스크립트 속성)이 있으면 '홈피에 반영' 단추가 깃허브 자동 작업을 바로 돌림
 * 이 파일은 tools/admin/에 사본이 있음
 * @OnlyCurrentDoc
 */
const TABS = [
  { key: "intro", name: "소개", gid: 575001667 },
  { key: "experience", name: "경험", gid: 192193121 },
  { key: "works", name: "한 일", gid: 969051571 },
  { key: "lectures", name: "강의", gid: 1244670160 },
  { key: "books", name: "저서", gid: 2101532684 },
  { key: "skills", name: "프로그램", gid: 164315882 },
  { key: "hobbies", name: "취미", gid: 1759607405 },
  { key: "contact", name: "연락처", gid: 785491638 }
];
const REPO = "precept67/precept67.github.io";
const WORKFLOW = "lock.yml";

function doGet() {
  return HtmlService.createHtmlOutputFromFile("admin").setTitle("홈피 관리")
    .addMetaTag("viewport", "width=device-width, initial-scale=1");
}

function sheetOf_(gid) {
  const sh = SpreadsheetApp.getActiveSpreadsheet().getSheets().find(s => s.getSheetId() === gid);
  if (!sh) throw new Error("시트에서 탭을 찾지 못했습니다");
  return sh;
}
function read_(sh) {
  const r = sh.getDataRange().getDisplayValues();
  const head = r[0] || [];
  const rows = r.slice(1).filter(x => x.some(c => String(c).trim() !== ""));
  return { head, rows };
}
function stamp_(d) {
  const b = Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, JSON.stringify(d), Utilities.Charset.UTF_8);
  return Utilities.base64Encode(b);
}

// 모든 탭 읽기
function getData() {
  return TABS.map(t => {
    const d = read_(sheetOf_(t.gid));
    return { key: t.key, name: t.name, head: d.head, rows: d.rows, stamp: stamp_(d) };
  });
}

// 탭 하나 저장: 머리글은 그대로, 그 아래를 rows로 바꿈
// 불러온 뒤 시트가 바뀌었으면(stamp 다름) 덮어쓰지 않음
function saveTab(key, rows, stamp) {
  const lock = LockService.getDocumentLock();
  lock.waitLock(20000);
  try {
    const t = TABS.find(x => x.key === key);
    if (!t) throw new Error("모르는 탭입니다");
    const sh = sheetOf_(t.gid);
    const now = read_(sh);
    if (stamp_(now) !== stamp) throw new Error("그사이 시트가 바뀌었습니다. 새로 불러온 뒤 다시 고쳐 주세요.");
    const w = now.head.length;
    const clean = rows.map(r => { const c = []; for (let i = 0; i < w; i++) c.push(r[i] == null ? "" : String(r[i])); return c; })
      .filter(r => r.some(c => c.trim() !== ""));
    const old = Math.max(sh.getLastRow() - 1, 0);
    const n = Math.max(old, clean.length);
    if (n > 0) {
      const body = clean.slice();
      while (body.length < n) body.push(new Array(w).fill(""));
      const range = sh.getRange(2, 1, n, w);
      range.setNumberFormat("@"); // 날짜·숫자로 바뀌지 않게 글자 그대로
      range.setValues(body);
    }
    SpreadsheetApp.flush();
    const d = read_(sh);
    return { rows: d.rows, stamp: stamp_(d) };
  } finally {
    lock.releaseLock();
  }
}

// 홈피에 바로 반영: 깃허브 자동 작업 돌리기
function publish() {
  const token = PropertiesService.getScriptProperties().getProperty("GITHUB_TOKEN");
  const link = "https://github.com/" + REPO + "/actions/workflows/" + WORKFLOW;
  if (!token) return { ok: false, link: link };
  const res = UrlFetchApp.fetch("https://api.github.com/repos/" + REPO + "/actions/workflows/" + WORKFLOW + "/dispatches", {
    method: "post", contentType: "application/json", muteHttpExceptions: true,
    headers: { Authorization: "Bearer " + token, Accept: "application/vnd.github+json" },
    payload: JSON.stringify({ ref: "main" })
  });
  return { ok: res.getResponseCode() === 204, code: res.getResponseCode(), link: link };
}
