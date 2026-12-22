/* 카드가맹점정산보호협회 홈페이지 — 메뉴·채널·신청서 v1.1 (2026-12-13: 1.7 채널 연결 자리, 신청서 '시행 보류' 스위치)
   v1.2 (2026-12-13 시각보강 1차): OX 퀴즈·용어 카드·입금일 달력·셀프 체크 결과 카드·포스터 자리 — 맨 아래 */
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
  var card = box.querySelector("[data-result-card]"); // V-6 결과 카드(그림·눈금). 결과 문장은 위 msg 그대로
  box.addEventListener("change", function () {
    var n = box.querySelectorAll('input[type="checkbox"]:checked').length;
    out.textContent = msg[n];
    cta.hidden = n === 0;
    if (card) card.setAttribute("data-level", String(n));
  });
})();

/* ==========================================================================
   시각보강 1차 (2026-12-13). 화면 글은 모두 HTML에 있고(문구검사 대상), 여기에는 짧은 안내 말만 둡니다.
   자바스크립트가 꺼져 있으면 퀴즈 풀이·용어 풀이가 펼쳐진 채 보이고, 달력·포스터 칸은 숨겨진 채로 남습니다.
   ========================================================================== */

// V-3 정산 상식 OX 퀴즈: 풀이를 접어 두었다가 O/X를 누르면 보여 줌. 점수는 어디에도 저장하지 않음.
(function () {
  document.querySelectorAll("[data-quiz]").forEach(function (quiz) {
    var qs = quiz.querySelectorAll(".quiz-q");
    var score = quiz.querySelector("[data-quiz-score]");
    var again = quiz.querySelector("[data-quiz-again]");
    function reset() {
      qs.forEach(function (q) {
        q.removeAttribute("data-done");
        q.querySelector(".quiz-btns").hidden = false;
        q.querySelector(".quiz-exp").hidden = true;
        var mark = q.querySelector(".quiz-mark");
        mark.hidden = true; mark.className = "quiz-mark"; mark.textContent = "";
        q.querySelectorAll(".quiz-btn").forEach(function (b) { b.disabled = false; b.classList.remove("picked"); b.setAttribute("aria-pressed", "false"); });
      });
      score.hidden = true; score.textContent = "";
      if (again) again.hidden = true;
    }
    quiz.classList.add("quiz-on");
    reset();
    quiz.addEventListener("click", function (e) {
      var b = e.target.closest(".quiz-btn");
      if (b && !b.disabled) {
        var q = b.closest(".quiz-q");
        var right = b.getAttribute("data-pick") === q.getAttribute("data-answer");
        q.setAttribute("data-done", right ? "right" : "wrong");
        q.querySelectorAll(".quiz-btn").forEach(function (x) { x.disabled = true; });
        b.classList.add("picked"); b.setAttribute("aria-pressed", "true");
        var mark = q.querySelector(".quiz-mark");
        mark.textContent = right ? "맞았어요!" : "아쉬워요. 풀이를 읽어 보세요.";
        mark.classList.add(right ? "right" : "wrong");
        mark.hidden = false;
        q.querySelector(".quiz-exp").hidden = false;
        var done = quiz.querySelectorAll(".quiz-q[data-done]").length;
        if (done === qs.length) {
          var ok = quiz.querySelectorAll('.quiz-q[data-done="right"]').length;
          score.textContent = qs.length + "문제 중 " + ok + "개 맞혔어요." + (ok === qs.length ? " 정산 상식이 탄탄하시네요!" : " 헷갈리는 부분은 방문 날 함께 봐 드립니다.");
          score.hidden = false;
          if (again) again.hidden = false;
        }
      }
      if (e.target.closest("[data-quiz-again]")) {
        reset();
        var first = quiz.querySelector(".quiz-btn");
        if (first) first.focus();
      }
    });
  });
})();

// V-5 용어 카드: 누르면 뒤집혀 풀이가 보임(키보드 Enter·Space도 됨)
(function () {
  document.querySelectorAll("[data-flips]").forEach(function (deck) {
    deck.classList.add("on");
    deck.querySelectorAll(".flip").forEach(function (card) {
      var word = card.querySelector(".flip-front .flip-word");
      var desc = card.querySelector(".flip-back p");
      var name = word ? word.textContent : "";
      card.setAttribute("role", "button");
      card.setAttribute("tabindex", "0");
      card.setAttribute("aria-pressed", "false");
      card.setAttribute("aria-label", name + " — 눌러서 풀이 보기");
      function toggle() {
        var open = card.classList.toggle("is-open");
        card.setAttribute("aria-pressed", String(open));
        card.setAttribute("aria-label", open && desc ? name + ": " + desc.textContent : name + " — 눌러서 풀이 보기");
      }
      card.addEventListener("click", toggle);
      card.addEventListener("keydown", function (e) {
        if (e.key === "Enter" || e.key === " ") { e.preventDefault(); toggle(); }
      });
    });
  });
})();

// V-4 카드 입금일 감 잡기: 결제한 날 + 가정한 영업일 수 → 쉬는 날을 건너뛴 '예시' 날짜를 달력으로.
// 정확한 입금일을 약속하지 않음(카드사·계약마다 다름 — HTML 안내 문장 참고).
(function () {
  var box = document.querySelector("[data-paycal]");
  if (!box) return;
  // 주말 밖의 쉬는 날: 2027년 공휴일·대체공휴일(우주항공청 2027년 월력요항, 2026-06-29). 공휴일 발표가 바뀌면 여기만 고칩니다.
  var HOLI = {
    "2026-12-25": "성탄절",
    "2027-01-01": "신정",
    "2027-02-06": "설날 연휴", "2027-02-07": "설날", "2027-02-08": "설날 연휴", "2027-02-09": "대체공휴일",
    "2027-03-01": "삼일절", "2027-05-01": "노동절", "2027-05-03": "대체공휴일", "2027-05-05": "어린이날", "2027-05-13": "부처님오신날",
    "2027-06-06": "현충일", "2027-07-17": "제헌절", "2027-07-19": "대체공휴일", "2027-08-15": "광복절", "2027-08-16": "대체공휴일",
    "2027-09-14": "추석 연휴", "2027-09-15": "추석", "2027-09-16": "추석 연휴",
    "2027-10-03": "개천절", "2027-10-04": "대체공휴일", "2027-10-09": "한글날", "2027-10-11": "대체공휴일",
    "2027-12-25": "성탄절", "2027-12-27": "대체공휴일",
    "2028-01-01": "신정"
  };
  var MIN = "2026-12-01", MAX = "2027-12-31";
  var WD = ["일", "월", "화", "수", "목", "금", "토"];
  var ui = box.querySelector(".paycal-ui"), input = box.querySelector("[data-paycal-date]");
  var grid = box.querySelector("[data-paycal-grid]"), out = box.querySelector("[data-paycal-result]");
  if (!ui || !input || !grid || !out) return;
  function pad(n) { return (n < 10 ? "0" : "") + n; }
  function key(d) { return d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate()); }
  function parse(s) { var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s || ""); return m ? new Date(+m[1], +m[2] - 1, +m[3]) : null; }
  function add(d, n) { return new Date(d.getFullYear(), d.getMonth(), d.getDate() + n); }
  function offName(d) { var w = d.getDay(); return HOLI[key(d)] || (w === 0 ? "일요일" : w === 6 ? "토요일" : ""); }
  function label(d) { return (d.getMonth() + 1) + "월 " + d.getDate() + "일(" + WD[d.getDay()] + ")"; }
  function nDays() { var r = box.querySelector('input[name="paycal-n"]:checked'); return r ? +r.value : 2; }
  function clamp(s) { return s < MIN ? MIN : s > MAX ? MAX : s; }

  function draw() {
    var pay = parse(input.value);
    if (!pay) { out.textContent = "결제한 날을 골라 주세요."; grid.innerHTML = ""; return; }
    var n = nDays(), d = pay, counted = 0, offs = [];
    while (counted < n) { d = add(d, 1); var o = offName(d); if (o) offs.push([d, o]); else counted++; }
    var dep = d, payK = key(pay), depK = key(dep);
    var start = add(pay, -pay.getDay()), end = add(dep, 6 - dep.getDay());
    var html = "";
    for (var c = start; c <= end; c = add(c, 1)) {
      var k = key(c), cls = "pc-day", tag = "", off = offName(c), inside = c >= pay && c <= dep;
      if (!inside) cls += " out";
      if (off) cls += " off";
      if (k === payK) { cls += " pay"; tag = "결제"; }
      else if (k === depK) { cls += " dep"; tag = "입금 예시"; }
      else if (inside && !off) cls += " count";
      else if (inside && off) tag = "쉬는 날";
      var num = (c.getDate() === 1 || k === key(start)) ? (c.getMonth() + 1) + "/" + c.getDate() : String(c.getDate());
      html += '<div class="' + cls + '"><span>' + num + "</span>" + (tag ? "<small>" + tag + "</small>" : "") + "</div>";
    }
    grid.innerHTML = html;
    var gap = Math.round((dep - pay) / 864e5);
    var txt = label(pay) + "에 결제했다면, 영업일 " + n + "일 뒤로 칠 때 " + label(dep) + "쯤입니다.";
    var sub = offs.length
      ? "사이에 쉬는 날 " + offs.length + "일(" + offs.map(function (x) { return (x[0].getMonth() + 1) + "/" + x[0].getDate() + " " + x[1]; }).join(", ") + ")이 끼어 달력으로는 " + gap + "일 뒤로 밀립니다."
      : "사이에 쉬는 날이 없어 밀리지 않는 예시입니다.";
    out.textContent = txt;
    var span = document.createElement("span");
    span.textContent = sub + " 실제 날짜는 카드사·계약마다 다릅니다.";
    out.appendChild(span);
  }

  input.min = MIN; input.max = MAX;
  input.value = clamp(key(new Date()));
  ui.hidden = false;
  input.addEventListener("change", function () { if (input.value) input.value = clamp(input.value); draw(); });
  box.addEventListener("change", function (e) { if (e.target.name === "paycal-n") draw(); });
  box.addEventListener("click", function (e) {
    var b = e.target.closest("[data-paycal-preset]");
    if (!b) return;
    var v = b.getAttribute("data-paycal-preset");
    if (v === "fri") { var t = new Date(); v = key(add(t, (5 - t.getDay() + 7) % 7)); }
    input.value = clamp(v);
    draw();
  });
  draw();
})();

// V-7 포스터 자리: config.js posters(assets/img/poster/ 안 파일 이름)가 있을 때만 칸을 보임
(function () {
  var slots = document.querySelectorAll("[data-posters]");
  if (!slots.length) return;
  var list = ((window.SITE_CONFIG || {}).posters || []).map(function (p) {
    return typeof p === "string" ? { file: p } : (p || {});
  }).filter(function (p) { return /^[A-Za-z0-9_.-]+\.(png|jpe?g|webp)$/i.test(String(p.file || "")); });
  slots.forEach(function (slot) {
    if (!list.length) { slot.hidden = true; return; }
    var box = slot.querySelector("[data-poster-list]");
    list.forEach(function (p) {
      var fig = document.createElement("figure"), img = document.createElement("img");
      img.src = "assets/img/poster/" + p.file;
      img.alt = String(p.alt || "카드가맹점정산보호협회 캠페인 포스터");
      img.loading = "lazy"; img.decoding = "async";
      fig.appendChild(img);
      if (p.caption) { var cap = document.createElement("figcaption"); cap.textContent = String(p.caption); fig.appendChild(cap); }
      box.appendChild(fig);
    });
    slot.hidden = false;
  });
})();
