// '홈피 데이터' 시트 전용 연결 (앱스 스크립트)
// 비밀 열쇠(KEY)를 아는 곳에만 시트 내용을 탭별 CSV 글로 내줌. 시트 '웹에 게시'는 꺼 둠.
// 권한은 '시트 보기'만 씀 (Sheets 고급 서비스, appsscript.json의 oauthScopes = spreadsheets.readonly)
// 이 파일은 설명용 사본입니다. 실제 코드는 앱스 스크립트 프로젝트 '홈피 시트 연결'에 있고, 거기에만 진짜 KEY가 있습니다.
// 코드를 고치면: 배포 → 배포 관리 → 연필 → 버전 '새 버전' → 배포 (주소는 그대로)
const KEY = "여기에_비밀_열쇠";
const SHEET_ID = "1DjhM6Vs7sQmH_yv31p74uRn6jnX4KwD-r3EzuGOF_6Q";
const TABS = { intro: 575001667, experience: 192193121, works: 969051571, lectures: 1244670160, books: 2101532684, skills: 164315882, hobbies: 1759607405, contact: 785491638 };

function doGet(e) {
  const out = (o) => ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
  if (!e || !e.parameter || e.parameter.key !== KEY) return out({ error: "forbidden" });
  const meta = Sheets.Spreadsheets.get(SHEET_ID, { fields: "sheets.properties(sheetId,title)" });
  const title = {};
  meta.sheets.forEach(s => title[s.properties.sheetId] = s.properties.title);
  const keys = Object.keys(TABS).filter(k => title[TABS[k]]);
  const ranges = keys.map(k => "'" + title[TABS[k]].replace(/'/g, "''") + "'");
  const got = Sheets.Spreadsheets.Values.batchGet(SHEET_ID, { ranges: ranges, valueRenderOption: "FORMATTED_VALUE" });
  const res = {};
  keys.forEach((k, i) => {
    const rows = got.valueRanges[i].values || [];
    const w = Math.max(0, ...rows.map(r => r.length));
    res[k] = rows.map(r => { const c = r.slice(); while (c.length < w) c.push(""); return c.map(x => '"' + String(x).replace(/"/g, '""') + '"').join(","); }).join("\n");
  });
  return out(res);
}
