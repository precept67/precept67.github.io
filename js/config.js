// 홈피 설정
// 구글 드라이브(구글 스프레드시트 '홈피 데이터')를 데이터베이스로 씁니다.
// 시트를 "웹에 게시 → CSV"로 공개한 주소를 아래에 넣습니다.
// profileCsvUrl을 비워 두거나 읽지 못하면 js/sample.js의 예시가 보입니다.
window.SITE_CONFIG = {
  // '시트1' 탭: 날짜, 제목, 링크
  postsCsvUrl: "https://docs.google.com/spreadsheets/d/e/2PACX-1vTjXF2cLNnwnELYZBsfCWNKNBJFXwanhsCCxZQtgIS4FxxvlnW04P1MpAcdQD2SyUf3ACUDaT6Kb1jI/pub?output=csv",
  // 시트 전체를 '웹에 게시'한 주소(끝의 ?… 없이)와 메뉴별 탭 번호(gid)
  // 탭 번호는 시트에서 그 탭을 눌렀을 때 주소창의 gid= 뒤 숫자입니다.
  sheetPubUrl: "https://docs.google.com/spreadsheets/d/e/2PACX-1vTjXF2cLNnwnELYZBsfCWNKNBJFXwanhsCCxZQtgIS4FxxvlnW04P1MpAcdQD2SyUf3ACUDaT6Kb1jI/pub",
  tabs: {
    소개: 575001667,      // 구분(소개·직함·좌우명), 제목, 내용, 링크
    경험: 192193121,      // 제목, 기간, 내용, 링크
    한일: 969051571,
    저서: 2101532684,
    배움: 458322354,
    프로그램: 164315882,  // 제목, 수준(상·중·하), 내용, 링크
    취미: 1759607405,
    연락처: 785491638
  },
  // 예전 '프로필' 탭(새 탭들을 못 읽을 때만 씀): 구분, 제목, 기간, 내용, 수준, 링크
  profileCsvUrl: "https://docs.google.com/spreadsheets/d/e/2PACX-1vTjXF2cLNnwnELYZBsfCWNKNBJFXwanhsCCxZQtgIS4FxxvlnW04P1MpAcdQD2SyUf3ACUDaT6Kb1jI/pub?gid=1358200262&single=true&output=csv"
};
