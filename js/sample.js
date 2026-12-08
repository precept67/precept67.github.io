// 시트 '프로필' 탭을 읽지 못할 때 보여 줄 예시 내용
// 실제 내용은 구글 시트 '홈피 데이터' → '프로필' 탭에서 고칩니다.
// 열 순서: 구분, 제목, 기간, 내용, 수준, 링크
window.SAMPLE_PROFILE = [
  {"kind": "intro", "title": "성경을 공부하는 김상현입니다.", "body": "오랜 기간 귀납적 성경 연구(PBS) 전문 기관의 행정 책임자이자 강사로 헌신하며 성경을 가르쳐왔다. 행정과 교육 사역의 디지털 전환을 주도했으며, 현재는 교계에 ‘페이퍼리스(Paperless)’ 스마트워크 방법론을 전수하는 디지털 사역자로 알려져 있다.\n특히 복음 중심의 희년(Jubilee) 사상에 깊은 관심을 두고 연구와 교육에 매진하고 있다. 이와 관련하여 ‘주빌리언 커뮤니티’에서 활발한 기고와 강의를 통해 성경적 토지 정의와 경제관을 나누는 일에 앞장서는 중이다.\n자신의 모든 업무와 사역 환경을 ‘종이 없는 사무실’로 완벽히 구현했으며, 페이스북 그룹 ‘한국 로고스소프트웨어 사용자 모임’과 ‘구글어스 성경지도’를 운영하며 실질적인 노하우를 공유하고 있다. 지금은 다가오는 AI 시대에 필연적으로 등장할 사역의 변화를 준비하고 솔루션을 제공하며, 이 시대에 필요한 새로운 형태의 공동체 개척을 꿈꾸고 있다."},
  {"kind": "role", "title": "희년성경연구원 원장"},
  {"kind": "role", "title": "주빌리언 커뮤니티 대표"},
  {"kind": "role", "title": "도서출판 제이앤지 대표"},
  {"kind": "role", "title": "앱 개발자"},
  {"kind": "role", "title": "페이스북 ‘구글어스성경지도’ 그룹 운영자", "link": "https://www.facebook.com/groups/635811829873846"},
  {"kind": "role", "title": "페이스북 ‘로고스성경소프트웨어 사용자모임’ 그룹 운영자"},
  {"kind": "motto", "title": "踏雪野中去(답설야중거)\n不須胡亂行(불수호란행)\n今日我行跡(금일아행적)\n遂作後人程(수작후인정)", "body": "이를 위하여 너희가 부르심을 입었으니 그리스도도 너희를 위하여 고난을 받으사 너희에게 본을 끼쳐 그 자취를 따라오게 하려 하셨느니라\n벧전 2:21 (개역한글)"},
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
