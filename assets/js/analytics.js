/* 방문 분석: 구글 애널리틱스(GA4) + 네이버 애널리틱스
   - 실제 주소(cmspa.cloud)에서만 작동 → 미리보기·시험 화면은 집계에서 빠짐
   - 신청 완료: GA4 'generate_lead' 이벤트 + 네이버 전환(신청)
   - 전화 버튼 누름: GA4 'phone_click' 이벤트 */
(function () {
  "use strict";
  var GA_ID = "G-DJD34DXB8N";
  var NAVER_WA = "201f8c9d7dfc380";
  var live = /(^|\.)cmspa\.cloud$/.test(location.hostname);

  function load(src, onload) {
    var s = document.createElement("script");
    s.async = true; s.src = src;
    if (onload) s.onload = onload;
    document.head.appendChild(s);
  }

  window.dataLayer = window.dataLayer || [];
  window.gtag = window.gtag || function () { window.dataLayer.push(arguments); };

  if (live) {
    load("https://www.googletagmanager.com/gtag/js?id=" + GA_ID);
    window.gtag("js", new Date());
    window.gtag("config", GA_ID);

    window.wcs_add = window.wcs_add || {};
    window.wcs_add.wa = NAVER_WA;
    load("https://wcs.pstatic.net/wcslog.js", function () { if (window.wcs) window.wcs_do(); });
  }

  function srcValue() {
    try { return sessionStorage.getItem("kcmspa_src") || ""; } catch (e) { return ""; }
  }
  function page() { return location.pathname.split("/").pop() || "index.html"; }

  // site.js가 신청 완료 때 부름
  window.kcmspaTrack = function (name) {
    if (!live) return;
    if (name === "lead") {
      window.gtag("event", "generate_lead", { form_page: page(), src: srcValue() });
      if (window.wcs && window.wcs.cnv) {
        var nasa = { cnv: window.wcs.cnv("4", "1") }; // 4 = 신청·예약
        window.wcs_do(nasa);
      }
    }
  };

  document.addEventListener("click", function (e) {
    var a = e.target.closest && e.target.closest('a[href^="tel:"]');
    if (a && live) window.gtag("event", "phone_click", { form_page: page(), src: srcValue() });
  });
})();
