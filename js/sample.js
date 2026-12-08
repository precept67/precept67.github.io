// 시트 '프로필' 탭을 읽지 못할 때 보여 줄 예시 내용
// 실제 내용은 구글 시트 '홈피 데이터' → '프로필' 탭에서 고칩니다.
// 열 순서: 구분, 제목, 기간, 내용, 수준, 링크
window.SAMPLE_PROFILE = [
  { kind: "intro", title: "성경을 공부하는 김상현입니다.", body: "이곳은 저를 소개하는 공간입니다. (예시)\n이 칸에 하고 싶은 이야기를 적어 주세요." },
  { kind: "motto", title: "좌우명이나 아끼는 한 문장을 적어 주세요.", body: "출처" },
  { kind: "experience", title: "주빌리안커뮤니티", period: "0000 – 현재", body: "맡은 일을 적어 주세요." },
  { kind: "experience", title: "도서출판 J&G", period: "0000 – 현재", body: "맡은 일을 적어 주세요." },
  { kind: "works", title: "성경 족보 앱", period: "2026", body: "성경 인물의 족보를 살펴보는 앱을 만들었습니다." },
  { kind: "works", title: "개인 홈페이지", period: "2026", body: "깃허브 페이지와 구글 시트로 만든 이 홈페이지입니다.", link: "https://precept67.github.io" },
  { kind: "books", title: "성경 프로파일링", period: "준비 중", body: "책 소개를 적어 주세요." },
  { kind: "education", title: "학교 · 자격증 이름", period: "0000년", body: "전공이나 내용을 적어 주세요." },
  { kind: "skills", title: "로고스 성경 프로그램", level: "상", body: "어떤 일에 쓰는지 적어 주세요." },
  { kind: "skills", title: "옵시디언", level: "상", body: "어떤 일에 쓰는지 적어 주세요." },
  { kind: "skills", title: "구글 시트", level: "중", body: "어떤 일에 쓰는지 적어 주세요." },
  { kind: "skills", title: "깃허브", level: "하", body: "어떤 일에 쓰는지 적어 주세요." },
  { kind: "hobbies", title: "취미 이름", body: "왜 좋아하는지 적어 주세요." },
  { kind: "contact", title: "이메일", body: "이메일 주소를 적어 주세요." },
  { kind: "contact", title: "홈페이지", body: "precept67.github.io", link: "https://precept67.github.io" }
].map(x => Object.assign({ title: "", period: "", body: "", level: "", link: "" }, x));
