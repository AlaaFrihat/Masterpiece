/* Login page UI behaviour: opening animation, role selector, floating labels helpers,
   magnetic button, demo accounts and EN/AR switching. Authentication itself lives in auth.js. */
(() => {
  const wrap = document.getElementById("leWrap");
  const LANG_KEY = "agrismartLanguage";
  const INTRO_KEY = "agrismartLoginIntro";

  // ── Opening curtain: play once per browser session ──
  let introSeen = false;
  try { introSeen = sessionStorage.getItem(INTRO_KEY) === "1"; } catch { /* ignore */ }
  if (introSeen) {
    wrap.classList.add("le-skip");
    // Shift every SMIL start time forward so the illustration doesn't wait for the (skipped) curtain.
    document.querySelectorAll("#leArt animate, #leArt animateTransform, #leArt animateMotion").forEach((node) => {
      const begin = parseFloat(node.getAttribute("begin"));
      if (!Number.isNaN(begin)) node.setAttribute("begin", Math.max(0, begin - 1.8).toFixed(2) + "s");
    });
  } else {
    try { sessionStorage.setItem(INTRO_KEY, "1"); } catch { /* ignore */ }
  }

  // ── Language (EN / AR) ──
  const translatable = Array.from(document.querySelectorAll("[data-ar]"));
  translatable.forEach((el) => { el.dataset.en = el.textContent.trim(); });
  const note = document.getElementById("leNote");
  const MESSAGES = {
    social: ["Social sign-in isn't available yet. Use your email and password.", "تسجيل الدخول عبر الحسابات الاجتماعية غير متاح بعد. استخدم البريد وكلمة المرور."],
    reset: ["Password reset isn't available yet. Please contact support.", "استعادة كلمة المرور غير متاحة بعد. يرجى التواصل مع الدعم."],
    demoPassword: ["Type the admin password, or save it on this computer to fill it in (see README).", "اكتب كلمة سر المشرف، أو احفظها على جهازك لتُعبّأ تلقائيًا (انظر README)."],
  };
  let lastNote = null;

  function applyLang(lang) {
    const ar = lang === "ar";
    document.documentElement.lang = ar ? "ar" : "en";
    document.documentElement.dir = ar ? "rtl" : "ltr";
    translatable.forEach((el) => { el.textContent = ar ? el.dataset.ar : el.dataset.en; });
    document.querySelectorAll("[data-ar-label]").forEach((el) => {
      el.dataset.enLabel ??= el.getAttribute("aria-label");
      el.setAttribute("aria-label", ar ? el.dataset.arLabel : el.dataset.enLabel);
    });
    document.title = ar ? "أجري سمارت - تسجيل الدخول" : "Agrismart - Login";
    document.getElementById("toggle-pwd").setAttribute("aria-label", ar ? "إظهار كلمة المرور" : "Show password");
    document.querySelectorAll(".le-h1").forEach((h) => h.classList.toggle("ar", ar));
    placeIndicator();
    if (lastNote) showNote(lastNote);
    try { localStorage.setItem(LANG_KEY, ar ? "ar" : "en"); } catch { /* ignore */ }
    const detail = { detail: { language: ar ? "ar" : "en" } };
    document.dispatchEvent(new CustomEvent("agrismart:languagechange", { bubbles: true, ...detail }));
    window.dispatchEvent(new CustomEvent("agrismart:languagechange", detail));
  }
  document.getElementById("leLang").addEventListener("click", () => {
    applyLang(document.documentElement.lang === "ar" ? "en" : "ar");
  });

  function showNote(kind) {
    lastNote = kind;
    const ar = document.documentElement.lang === "ar";
    note.textContent = MESSAGES[kind][ar ? 1 : 0];
    note.classList.add("show");
    clearTimeout(showNote.t);
    showNote.t = setTimeout(() => { note.classList.remove("show"); lastNote = null; }, 4500);
  }
  document.querySelectorAll("[data-soon]").forEach((btn) => {
    btn.addEventListener("click", () => showNote(btn.dataset.soon));
  });

  // ── Role selector (sliding indicator; also picks which demo account to fill) ──
  const roles = document.getElementById("leRoles");
  const indicator = document.getElementById("leIndicator");
  const roleButtons = Array.from(roles.querySelectorAll("button"));
  let roleIndex = 0;
  function placeIndicator() {
    const dir = document.documentElement.dir === "rtl" ? -1 : 1;
    indicator.style.transform = `translateX(${dir * roleIndex * 100}%)`;
  }
  roleButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      roleIndex = Number(btn.dataset.role);
      roleButtons.forEach((b) => {
        const on = b === btn;
        b.classList.toggle("on", on);
        b.setAttribute("aria-selected", String(on));
      });
      placeIndicator();
    });
  });

  // ── Password visibility ──
  const pw = document.getElementById("password");
  const eye = document.getElementById("leEye");
  document.getElementById("toggle-pwd").addEventListener("click", () => {
    const show = pw.type === "password";
    pw.type = show ? "text" : "password";
    eye.textContent = show ? "visibility" : "visibility_off";
  });

  // ── Magnetic submit button ──
  const btn = document.getElementById("leSubmit");
  const fine = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  if (fine) {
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

  // Loading state while auth.js verifies the credentials (it handles the submit itself).
  document.getElementById("auth-form").addEventListener("submit", () => {
    const icon = btn.querySelector(".le-arrow");
    btn.classList.add("loading");
    icon.textContent = "progress_activity";
    setTimeout(() => {
      btn.classList.remove("loading");
      icon.textContent = "arrow_forward";
    }, 2200);
  });

  // ── Demo accounts ──
  // The server only renders the button and the account list while developing, so a published
  // site shows no credentials at all.
  const DEMOS = window.AGRISMART_DEMO_ACCOUNTS;
  const demoButton = document.getElementById("leDemo");
  if (demoButton && Array.isArray(DEMOS)) demoButton.addEventListener("click", () => {
    const [mail, pass] = DEMOS[roleIndex] || DEMOS[0];
    const email = document.getElementById("email");
    email.value = "";
    pw.value = pass;
    if (!pass) { showNote("demoPassword"); pw.focus(); }
    let i = 0;
    clearInterval(applyLang.typing);
    applyLang.typing = setInterval(() => {
      email.value = mail.slice(0, ++i);
      if (i >= mail.length) clearInterval(applyLang.typing);
    }, 28);
  });

  // Start in the saved language (shared with the rest of the site).
  let saved = "en";
  try { saved = localStorage.getItem(LANG_KEY) === "ar" ? "ar" : "en"; } catch { /* ignore */ }
  applyLang(saved);
})();
