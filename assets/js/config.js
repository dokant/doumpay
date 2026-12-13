/* 홈페이지 설정 — 이 파일 한 곳만 고치면 모든 쪽에 반영됩니다.

   1) applyEndpoint: 신청 접수 주소(설치_배포안내.md 3절)
      구글 Apps Script 웹앱을 배포한 뒤 받은 주소(https://script.google.com/macros/s/…/exec)를
      따옴표 안에 붙여 넣으세요. 비어 있으면 신청서는 '전화로 신청' 안내를 보여 줍니다.

   2) consent17: 1.7 신청서 새 항목 '시행 보류' 스위치
      false(지금) = 새 항목을 숨기고 보내지도 않습니다. 화면과 전송 데이터가 예전과 같습니다.
      true        = 정책 통계 활용 동의(선택), 제휴 기업 제공 동의(선택), '어디서 알게 되셨나요'(선택)를 보여 주고 보냅니다.
      켜기 전에 할 일(14_공익캠페인/00_기준/동의설계.md 5절):
        ① 개인정보처리방침을 개정안대로 고치고 7일 전 공지  ② Apps Script 새 버전 배포(새 저장 열)
        ③ 제휴 기업 제공 동의 칸(3단)은 배포 파일에서 빼 두었습니다. 원본은 site 밖
           11_협회홈페이지/보류_블록/제3자제공동의.html 에 있습니다. 받는 자 이름·보유 기간을 채운 뒤
           campaign.html 의 '보류: 제3자 제공 동의 칸' 주석 한 줄을 그 블록으로 바꾸고 생성기를 다시 실행합니다.
           (넣지 않고 켜면 1·2단과 '어디서 알게 되셨나요'만 나옵니다)

   3) channels: 협회 채널 주소. 주소를 넣은 채널만 바닥글·안내 쪽에 나타나고, 빈 값("")이면 숨깁니다.
      https:// 로 시작하는 주소만 씁니다.

   4) posters: 홈페이지에 보일 포스터 그림(시각보강 V-7). 그림 파일은 site/assets/img/poster/ 에 넣고
      파일 이름을 적습니다. 비어 있으면([]) campaign·guide 쪽의 포스터 칸 자체가 숨습니다.
      예: posters: [{ file: "poster01.png", alt: "그림 설명(화면낭독기용)", caption: "그림 아래 한 줄(선택)" }]
      파일 이름은 영문·숫자·_·-·. 만, png·jpg·webp만 받습니다.
      그림 속 글자도 금지 표현 규칙(CLAUDE.md 3절)을 따릅니다. 올리기 전에 협회장 확인. */
window.SITE_CONFIG = {
  applyEndpoint: "https://script.google.com/macros/s/AKfycbwtX-5l1e3B3F-ST4tHidDIv1mnnYLds75jFs4tDRjCMDUE6OmgjaLsCzwauY7Z4x9o/exec",
  phone: "010-7517-8192",
  consent17: false,
  channels: {
    instagram: "https://www.instagram.com/cmspa_official/",
    threads: "https://www.threads.com/@cmspa_official",
    facebook: "https://www.facebook.com/profile.php?id=61597169504129",
    kakao: "",       // 카카오톡 채널
    naverPlace: "",  // 네이버 플레이스
    daangn: ""       // 당근 비즈프로필
  },
  posters: []
};
