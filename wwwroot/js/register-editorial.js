/* Register page UI behaviour (account type, password strength, language, motion).
   Account creation itself is handled by auth.js (#createAccountForm). */
(() => {
  const wrap = document.getElementById("leWrap");
  const LANG_KEY = "agrismartLanguage";
  const INTRO_KEY = "agrismartLoginIntro";
  const $ = (id) => document.getElementById(id);
  const isAr = () => document.documentElement.lang === "ar";

  // Opening curtain: once per browser session (shared with the login page).
  let seen = false;
  try { seen = sessionStorage.getItem(INTRO_KEY) === "1"; } catch { /* ignore */ }
  if (seen) {
    wrap.classList.add("le-skip");
    document.querySelectorAll("#leArt animate, #leArt animateTransform, #leArt animateMotion").forEach((n) => {
      const b = parseFloat(n.getAttribute("begin"));
      if (!Number.isNaN(b)) n.setAttribute("begin", Math.max(0, b - 1.8).toFixed(2) + "s");
    });
  } else {
    try { sessionStorage.setItem(INTRO_KEY, "1"); } catch { /* ignore */ }
  }

  // ── Translations ──
  const translatable = Array.from(document.querySelectorAll("[data-ar]"));
  translatable.forEach((el) => { el.dataset.en = el.textContent.trim(); });
  const TEXT = {
    heading: { personal: ["Create your account", "أنشئ حسابك"], business: ["Create your business account", "أنشئ حساب نشاطك التجاري"] },
    desc: {
      personal: ["Start nurturing your plants today.", "ابدأ رحلتك مع النباتات اليوم."],
      business: ["Set up your shop profile and request wholesale access.", "جهّز ملف متجرك واطلب صلاحية الجملة."],
    },
    submit: { personal: ["Create account", "إنشاء حساب"], business: ["Create business account", "إنشاء حساب تجاري"] },
    strength: {
      empty: ["", ""],
      weak: ["Weak", "ضعيفة"],
      fair: ["Fair", "مقبولة"],
      good: ["Good", "جيدة"],
      strong: ["Strong", "قوية"],
    },
    social: ["Social sign-up isn't available yet. Use your email and password.", "التسجيل عبر الحسابات الاجتماعية غير متاح بعد. استخدم البريد وكلمة المرور."],
  };
  let accountType = "personal";
  let strengthLevel = "empty";

  function renderDynamic() {
    const i = isAr() ? 1 : 0;
    $("registrationHeading").textContent = TEXT.heading[accountType][i];
    $("registrationDescription").textContent = TEXT.desc[accountType][i];
    $("registrationSubmitText").textContent = TEXT.submit[accountType][i];
    $("passwordStrengthValue").textContent = TEXT.strength[strengthLevel][i];
  }

  const note = $("leNote");
  let noteTimer;
  function showNote() {
    note.textContent = TEXT.social[isAr() ? 1 : 0];
    note.classList.add("show");
    clearTimeout(noteTimer);
    noteTimer = setTimeout(() => note.classList.remove("show"), 4500);
  }
  document.querySelectorAll("[data-soon]").forEach((b) => b.addEventListener("click", showNote));

  function applyLang(lang) {
    const ar = lang === "ar";
    document.documentElement.lang = ar ? "ar" : "en";
    document.documentElement.dir = ar ? "rtl" : "ltr";
    translatable.forEach((el) => {
      // Dynamic nodes are rendered by renderDynamic().
      if (["registrationHeading", "registrationDescription", "registrationSubmitText"].includes(el.id)) return;
      el.textContent = ar ? el.dataset.ar : el.dataset.en;
    });
    document.querySelectorAll("[data-ar-label]").forEach((el) => {
      el.dataset.enLabel ??= el.getAttribute("aria-label");
      el.setAttribute("aria-label", ar ? el.dataset.arLabel : el.dataset.enLabel);
    });
    document.title = ar ? "أجري سمارت - إنشاء حساب" : "Agrismart - Create account";
    document.querySelectorAll(".le-h1").forEach((h) => h.classList.toggle("ar", ar));
    $("togglePasswordBtn").setAttribute("aria-label", ar ? "إظهار كلمة المرور" : "Show password");
    renderDynamic();
    placeIndicator();
    try { localStorage.setItem(LANG_KEY, ar ? "ar" : "en"); } catch { /* ignore */ }
    const detail = { detail: { language: ar ? "ar" : "en" } };
    document.dispatchEvent(new CustomEvent("agrismart:languagechange", { bubbles: true, ...detail }));
    window.dispatchEvent(new CustomEvent("agrismart:languagechange", detail));
  }
  $("leLang").addEventListener("click", () => applyLang(isAr() ? "en" : "ar"));

  // ── Account type ──
  const personal = $("role-personal");
  const trader = $("role-trader");
  const indicator = $("leIndicator");
  const bizSection = $("businessFields");
  function placeIndicator() {
    const dir = document.documentElement.dir === "rtl" ? -1 : 1;
    indicator.style.transform = `translateX(${dir * (accountType === "business" ? 100 : 0)}%)`;
  }
  function setAccountType(type) {
    const biz = type === "business";
    accountType = biz ? "business" : "personal";
    $("accountType").value = accountType;
    personal.classList.toggle("on", !biz);
    trader.classList.toggle("on", biz);
    personal.setAttribute("aria-pressed", String(!biz));
    trader.setAttribute("aria-pressed", String(biz));
    bizSection.hidden = !biz;
    $("traderBadgeField").hidden = !biz;
    bizSection.querySelectorAll("input, select, textarea").forEach((f) => { f.disabled = !biz; });
    placeIndicator();
    renderDynamic();
  }
  personal.addEventListener("click", () => setAccountType("personal"));
  trader.addEventListener("click", () => setAccountType("business"));

  // ── Password visibility + strength ──
  const pw = $("passwordField");
  $("togglePasswordBtn").addEventListener("click", () => {
    const show = pw.type === "password";
    pw.type = show ? "text" : "password";
    $("passwordIconState").textContent = show ? "visibility" : "visibility_off";
    $("togglePasswordBtn").setAttribute("aria-pressed", String(show));
  });

  const meter = $("passwordStrengthMeter");
  const segments = Array.from(meter.querySelectorAll(".reg-pwd-segment"));
  const rules = Array.from(document.querySelectorAll("[data-password-rule]"));
  function updateStrength() {
    const v = pw.value;
    const met = {
      length: v.length >= 8,
      case: /[a-z]/.test(v) && /[A-Z]/.test(v),
      number: /\d/.test(v),
      symbol: /[^A-Za-z0-9]/.test(v),
    };
    rules.forEach((li) => {
      const ok = Boolean(met[li.dataset.passwordRule]);
      li.classList.toggle("is-met", ok);
      li.querySelector("i").textContent = ok ? "✓" : "○";
    });
    const score = v ? Object.values(met).filter(Boolean).length + Number(v.length >= 12) : 0;
    strengthLevel = !v ? "empty" : score <= 1 ? "weak" : score === 2 ? "fair" : score <= 4 ? "good" : "strong";
    const active = v ? Math.max(1, Math.ceil((score * segments.length) / 5)) : 0;
    segments.forEach((s, i) => s.classList.toggle("is-active", i < active));
    meter.dataset.strength = strengthLevel;
    meter.setAttribute("aria-valuenow", String(score));
    renderDynamic();
  }
  pw.addEventListener("input", updateStrength);

  // ── Magnetic submit + loading state ──
  const btn = $("leSubmit");
  if (window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
    btn.addEventListener("mousemove", (e) => {
      const r = btn.getBoundingClientRect();
      const x = e.clientX - r.left;
      const y = e.clientY - r.top;
      btn.style.setProperty("--x", x + "px");
      btn.style.setProperty("--y", y + "px");
      btn.style.transform = `translate(${(x - r.width / 2) * 0.1}px, ${(y - r.height / 2) * 0.25}px)`;
    });
    btn.addEventListener("mouseleave", () => { btn.style.transform = "none"; });
  }
  $("createAccountForm").addEventListener("submit", () => {
    const icon = btn.querySelector(".le-arrow");
    btn.classList.add("loading");
    icon.textContent = "progress_activity";
    setTimeout(() => { btn.classList.remove("loading"); icon.textContent = "arrow_forward"; }, 2200);
  });

  // Start state
  setAccountType("personal");
  updateStrength();
  let saved = "en";
  try { saved = localStorage.getItem(LANG_KEY) === "ar" ? "ar" : "en"; } catch { /* ignore */ }
  applyLang(saved);
})();
