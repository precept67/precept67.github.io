// 홈피 설정
// 구글 드라이브(구글 스프레드시트 '홈피 데이터')를 데이터베이스로 씁니다.
// 시트를 "웹에 게시 → CSV"로 공개한 주소를 아래에 넣습니다.
// profileCsvUrl을 비워 두거나 읽지 못하면 js/sample.js의 예시가 보입니다.
window.SITE_CONFIG = {
  // '시트1' 탭: 날짜, 제목, 링크
  postsCsvUrl: "https://docs.google.com/spreadsheets/d/e/2PACX-1vTjXF2cLNnwnELYZBsfCWNKNBJFXwanhsCCxZQtgIS4FxxvlnW04P1MpAcdQD2SyUf3ACUDaT6Kb1jI/pub?output=csv",
  // '프로필' 탭: 구분, 제목, 기간, 내용, 수준, 링크
  profileCsvUrl: "https://docs.google.com/spreadsheets/d/e/2PACX-1vTjXF2cLNnwnELYZBsfCWNKNBJFXwanhsCCxZQtgIS4FxxvlnW04P1MpAcdQD2SyUf3ACUDaT6Kb1jI/pub?gid=1358200262&single=true&output=csv"
};
