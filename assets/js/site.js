/* 카드가맹점정산보호협회 홈페이지 — 메뉴·채널·신청서 v1.1 (2026-12-13: 1.7 채널 연결 자리, 신청서 '시행 보류' 스위치) */
(function () {
  "use strict";
  var cfg = window.SITE_CONFIG || {};

  /* ---------- 휴대폰 메뉴 ---------- */
  var btn = document.querySelector(".menu-btn");
  var nav = document.getElementById("site-nav");
  if (btn && nav) {
    btn.addEventListener("click", function () {
      var open = btn.getAttribute("aria-expanded") === "true";
      btn.setAttribute("aria-expanded", String(!open));
      btn.setAttribute("aria-label", open ? "메뉴 열기" : "메뉴 닫기");
      nav.classList.toggle("open", !open);
      document.body.style.overflow = open ? "" : "hidden";
    });
    nav.addEventListener("click", function (e) {
      if (e.target.closest("a")) {
        btn.setAttribute("aria-expanded", "false");
        btn.setAttribute("aria-label", "메뉴 열기");
        nav.classList.remove("open");
        document.body.style.overflow = "";
      }
    });
  }

  /* ---------- 협회 채널 연결: config.js channels에 https 주소가 있는 것만 보이기 ---------- */
  var ch = cfg.channels || {};
  document.querySelectorAll("[data-channels]").forEach(function (box) {
    var any = false;
    box.querySelectorAll("a[data-channel]").forEach(function (a) {
      var url = String(ch[a.getAttribute("data-channel")] || "").trim();
      if (/^https:\/\/[^\s"<>]+$/.test(url)) {
        a.setAttribute("href", url);
        a.hidden = false;
        any = true;
      }
    });
    box.hidden = !any;
  });

  /* ---------- 유입 경로(src) 기억: ?src=insta 등 ---------- */
  var SRC_KEY = "kcmspa_src";
  var params = new URLSearchParams(location.search);
  var src = (params.get("src") || "").replace(/[^a-z0-9_-]/gi, "").slice(0, 30);
  try {
    if (src) sessionStorage.setItem(SRC_KEY, src);
    else src = sessionStorage.getItem(SRC_KEY) || "";
  } catch (e) { /* 저장소가 막힌 환경 */ }
  // 다른 페이지로 갈 때도 신청 링크에 src를 붙여 둔다
  if (src) {
    document.querySelectorAll('a[href^="campaign.html"]').forEach(function (a) {
      var h = a.getAttribute("href");
      if (h.indexOf("src=") === -1) {
        var parts = h.split("#");
        a.setAttribute("href", parts[0] + (parts[0].indexOf("?") > -1 ? "&" : "?") + "src=" + encodeURIComponent(src) + (parts[1] ? "#" + parts[1] : ""));
      }
    });
  }

  /* ---------- 신청서 ---------- */
  var form = document.getElementById("apply-form");
  if (!form) return;
  var status = document.getElementById("form-status");

  // 1.7 새 항목 '시행 보류' 스위치(config.js consent17). 꺼져 있으면 새 항목은 숨긴 채 보내지도 않는다.
  var c17 = cfg.consent17 === true;
  var partnerBox = form.querySelector("[data-partner]");
  // 받는 자 이름이 아직 자리 표시(중괄호 두 개 토큰·[확인 필요])면 스위치를 켜도 제3자 제공 칸은 숨겨 둔다
  var partnerReady = !!partnerBox && !/\{\{|\[확인 필요\]/.test(partnerBox.textContent);
  if (c17) {
    form.querySelectorAll('[data-c17="off"]').forEach(function (el) { el.hidden = true; });
    form.querySelectorAll('[data-c17="on"]').forEach(function (el) {
      if (el === partnerBox && !partnerReady) return;
      if (el.hasAttribute("data-heard-etc")) return; // '기타'를 고를 때만
      el.hidden = false;
    });
    var heard = form.elements.heard_from, etcBox = form.querySelector("[data-heard-etc]");
    if (heard && etcBox) heard.addEventListener("change", function () { etcBox.hidden = heard.value !== "etc"; });
  }
  var startedAt = Date.now();
  form.elements.src.value = src || "direct";

  function digits(v) { return (v || "").replace(/\D/g, ""); }

  // 휴대폰 번호 입력 중 자동 하이픈
  var phone = form.elements.phone;
  phone.addEventListener("input", function () {
    var d = digits(phone.value).slice(0, 11);
    var out = d;
    if (d.length > 7) out = d.slice(0, 3) + "-" + d.slice(3, d.length - 4) + "-" + d.slice(-4);
    else if (d.length > 3) out = d.slice(0, 3) + "-" + d.slice(3);
    phone.value = out;
  });

  // 시·도를 고르면 그 지역 시·군·구 목록 채우기 (regions.js)
  var regionSel = form.elements.region, districtSel = form.elements.district;
  function fillDistricts() {
    var list = [];
    (window.KR_REGIONS || []).forEach(function (r) { if (r[0] === regionSel.value) list = r[1]; });
    districtSel.innerHTML = "";
    var first = document.createElement("option");
    first.value = "";
    first.textContent = regionSel.value ? "선택해 주세요" : "시·도를 먼저 골라 주세요";
    districtSel.appendChild(first);
    list.forEach(function (name) {
      var o = document.createElement("option");
      o.textContent = name;
      districtSel.appendChild(o);
    });
    districtSel.disabled = !list.length;
    if (list.length === 1) districtSel.value = list[0]; // 세종처럼 하나뿐이면 자동 선택
  }
  regionSel.addEventListener("change", fillDistricts);
  fillDistricts();

  var rules = {
    store: function (v) { return v.trim().length >= 2 || "상호를 적어 주세요."; },
    owner: function (v) { return v.trim().length >= 2 || "성함을 적어 주세요."; },
    phone: function (v) { return /^01[016789]\d{7,8}$/.test(digits(v)) || "휴대폰 번호를 확인해 주세요. (예: 010-1234-5678)"; },
    region: function (v) { return !!v || "시·도를 골라 주세요."; },
    district: function (v) { return !!v || "시·군·구를 골라 주세요."; },
    industry: function (v) { return !!v || "업종을 골라 주세요."; }
  };

  function setError(name, msg) {
    var el = form.elements[name];
    var field = el.closest(".field");
    var err = field && field.querySelector(".err");
    if (!field) return;
    if (msg === true) {
      field.classList.remove("invalid");
      el.removeAttribute("aria-invalid");
    } else {
      field.classList.add("invalid");
      el.setAttribute("aria-invalid", "true");
      if (err) err.textContent = msg;
    }
  }
  Object.keys(rules).forEach(function (name) {
    var el = form.elements[name];
    el.addEventListener("blur", function () { if (el.value) setError(name, rules[name](el.value)); });
    el.addEventListener("change", function () { if (el.closest(".field").classList.contains("invalid")) setError(name, rules[name](el.value)); });
  });

  var agree = form.elements.agree_privacy;
  var agreeLabel = agree.closest(".check");
  agree.addEventListener("change", function () { agreeLabel.classList.toggle("invalid", !agree.checked); });

  function showStatus(msg, isError) {
    status.textContent = msg;
    status.classList.toggle("error", !!isError);
  }

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    var firstBad = null;
    Object.keys(rules).forEach(function (name) {
      var r = rules[name](form.elements[name].value);
      setError(name, r);
      if (r !== true && !firstBad) firstBad = form.elements[name];
    });
    if (!agree.checked) {
      agreeLabel.classList.add("invalid");
      if (!firstBad) firstBad = agree;
    }
    if (firstBad) {
      showStatus("빠진 항목을 확인해 주세요.", true);
      firstBad.focus();
      return;
    }
    if (form.elements.website.value) return; // 자동 등록 차단(사람에게는 보이지 않는 칸)

    if (!cfg.applyEndpoint) {
      showStatus("온라인 접수를 준비하고 있습니다. 전화(" + (cfg.phone || "") + ")로 신청해 주세요.", true);
      return;
    }

    var data = {
      store: form.elements.store.value.trim(),
      owner: form.elements.owner.value.trim(),
      phone: digits(phone.value),
      region: form.elements.region.value,
      district: form.elements.district.value.trim(),
      industry: form.elements.industry.value,
      call_time: form.elements.call_time.value,
      memo: form.elements.memo.value.trim().slice(0, 500),
      agree_privacy: true,
      agree_news: form.elements.agree_news.checked,
      src: form.elements.src.value,
      page: location.pathname.split("/").pop() || "index.html",
      elapsed: Math.round((Date.now() - startedAt) / 1000),
      website: ""
    };
    if (c17) {
      var HEARD = ["forum", "merchant", "tax", "van", "flyer", "visit", "kakao", "naver", "local", "sns", "press", "friend", "etc"];
      var hv = form.elements.heard_from ? form.elements.heard_from.value : "";
      data.agree_stats = !!(form.elements.agree_stats && form.elements.agree_stats.checked);
      if (partnerReady) data.agree_partner = !!(form.elements.agree_partner && form.elements.agree_partner.checked);
      data.heard_from = HEARD.indexOf(hv) > -1 ? hv : "";
      data.heard_etc = hv === "etc" ? form.elements.heard_etc.value.trim().slice(0, 40) : "";
    }

    var submit = form.querySelector('button[type="submit"]');
    submit.disabled = true;
    submit.setAttribute("aria-busy", "true");
    showStatus("접수하고 있습니다…", false);

    // text/plain 본문 → 사전 요청(preflight) 없이 Apps Script로 보냄
    fetch(cfg.applyEndpoint, { method: "POST", body: JSON.stringify(data), redirect: "follow" })
      .then(function (r) { return r.json(); })
      .then(function (res) {
        if (!res || !res.ok) throw new Error((res && res.message) || "접수하지 못했습니다.");
        var done = document.getElementById("apply-done");
        document.getElementById("ticket").textContent = res.id;
        form.hidden = true;
        done.hidden = false;
        if (window.kcmspaTrack) window.kcmspaTrack("lead");
        done.setAttribute("tabindex", "-1");
        done.focus();
      })
      .catch(function (err) {
        submit.disabled = false;
        submit.removeAttribute("aria-busy");
        var msg = err && err.message && !/fetch|network|json/i.test(err.message) ? err.message : "접수하지 못했습니다. 잠시 뒤 다시 누르시거나 전화(" + (cfg.phone || "") + ")로 신청해 주세요.";
        showStatus(msg, true);
      });
  });
})();

// 휴대폰 하단 신청 막대: 신청서(#apply)가 화면에 보이면 내려서 가리지 않게
(function () {
  var bar = document.querySelector(".mobile-cta"), target = document.getElementById("apply");
  if (!bar || !target || !("IntersectionObserver" in window)) return;
  new IntersectionObserver(function (es) { bar.classList.toggle("away", es[0].isIntersecting); }, { rootMargin: "0px 0px -20% 0px" }).observe(target);
})();

// 10초 셀프 체크 (정산 가이드)
(function () {
  var box = document.querySelector("[data-selfcheck]");
  if (!box) return;
  var out = box.querySelector("[data-result]"), cta = box.querySelector("[data-result-cta]");
  var msg = ["해당하는 것이 없네요. 잘 챙기고 계십니다.", "1개 — 한 번 점검해 보세요.", "2개 — 한 번 점검해 보세요.", "3개 — 지금 신청하시길 권해 드립니다.", "4개 — 지금 신청하시길 권해 드립니다."];
  box.addEventListener("change", function () {
    var n = box.querySelectorAll('input[type="checkbox"]:checked').length;
    out.textContent = msg[n];
    cta.hidden = n === 0;
  });
})();
