/* AgriSmart AI Assistant: redesign DEMO. Mock data + simulated interactions only.
   Nothing here talks to a server. State lives in memory and resets on reload. */
(() => {
  "use strict";
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = (v) => String(v ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  const VIEWS = ["home", "diagnose", "suggest", "plants", "chat"];

  const S = {
    lang: "en", theme: "light", view: "home", menu: false, panel: false, offline: false,
    diag: { step: "photo", photo: null, photoName: "", signs: [], plant: "", progress: 0, done: [], saved: false, err: "", errKind: "photo", upErr: "" },
    sug: { q: 0, a: { light: null, time: null, pets: null, size: null }, status: "asking", mode: "cards", nomatch: false },
    plants: { list: null, open: [], addedId: 10 },
    set: { water: true, photo: true, email: true, push: false, time: "08:00" },
    chat: { tab: "chat", msgs: [], status: "idle", photo: null, draft: "", lastQ: "", failed: false },
    ask: { value: "", error: "" },
    order: { value: "", status: "idle" },
    prod: { q: "", status: "idle" },
    near: { shown: false },
  };
  const t = (en, ar) => (S.lang === "ar" ? ar : en);
  let timers = [];
  const later = (fn, ms) => { const id = setTimeout(fn, ms); timers.push(id); return id; };
  const clearTimers = () => { timers.forEach(clearTimeout); timers = []; };

  /* ====================== mock data ====================== */
  const makePlants = () => [
    { id: 1, nick: "Monty", species: "Monstera", art: "monstera", every: 7, last: 7, photoEvery: 14, lastPhoto: 3,
      photos: [{ ago: 21, sick: true, en: "Yellow patches on two leaves", ar: "بقع صفراء على ورقتين" }, { ago: 10, sick: true, en: "Watering less, patches stopped spreading", ar: "قلّلت السقاية والبقع وقفت" }, { ago: 3, sick: false, en: "A new leaf is opening", ar: "طلعت ورقة جديدة" }] },
    { id: 2, nick: "Penny", species: "Golden pothos", art: "pothos", every: 7, last: 3, photoEvery: 7, lastPhoto: 7,
      photos: [{ ago: 7, sick: false, en: "Moved to the kitchen shelf", ar: "نقلتها لرف المطبخ" }] },
    { id: 3, nick: "Sansi", species: "Snake plant", art: "snake", every: 14, last: 9, photoEvery: 30, lastPhoto: 12,
      photos: [{ ago: 12, sick: false, en: "Repotted into fresh mix", ar: "غيّرت التربة والأصيص" }] },
  ];
  S.plants.list = makePlants();

  const CATALOG = [
    { id: "snake", art: "snake", en: "Snake plant", ar: "نبتة الثعبان", sci: "Dracaena trifasciata", light: [1, 3], water: [14, "Every 2 weeks", "كل أسبوعين"], effort: 1, safe: false, size: 3, grow: ["Up to 1 m, upright", "حتى متر، عمودية"], price: 12,
      why: ["Handles dim corners and forgives forgotten waterings.", "بتتحمّل الزوايا الخافتة وبتسامحك إذا نسيت تسقيها."] },
    { id: "zz", art: "zz", en: "ZZ plant", ar: "نبتة زي زي", sci: "Zamioculcas zamiifolia", light: [1, 2], water: [18, "Every 2–3 weeks", "كل 2–3 أسابيع"], effort: 1, safe: false, size: 2, grow: ["60–90 cm, arching", "60–90 سم، منحنية"], price: 18,
      why: ["Stores water in its stems, so it is hard to overwater by accident.", "بتخزّن الماي بسيقانها، فصعب تغرقها بالغلط."] },
    { id: "pothos", art: "pothos", en: "Golden pothos", ar: "بوتس ذهبي", sci: "Epipremnum aureum", light: [1, 3], water: [7, "Weekly", "كل أسبوع"], effort: 1, safe: false, size: 2, grow: ["Trailing vines, 1–2 m", "متدلية، 1–2 متر"], price: 9,
      why: ["Easy, fast-growing and tells you clearly when it is thirsty.", "سهلة وسريعة النمو وبتوريك بوضوح لما تعطش."] },
    { id: "spider", art: "spider", en: "Spider plant", ar: "نبتة العنكبوت", sci: "Chlorophytum comosum", light: [2, 3], water: [7, "Weekly", "كل أسبوع"], effort: 2, safe: true, size: 1, grow: ["30–40 cm, arching", "30–40 سم، منحنية"], price: 8,
      why: ["Safe for cats and dogs, and happy in a pot on a shelf.", "آمنة للقطط والكلاب، وبترتاح بأصيص على رف."] },
    { id: "palm", art: "palm", en: "Parlour palm", ar: "نخيل الصالون", sci: "Chamaedorea elegans", light: [1, 2], water: [8, "Every 7–10 days", "كل 7–10 أيام"], effort: 2, safe: true, size: 2, grow: ["60–100 cm, feathery", "60–100 سم، ريشية"], price: 22,
      why: ["Pet-safe and does well in softer light.", "آمنة للحيوانات وبتنجح بإضاءة هادئة."] },
    { id: "cast", art: "aspidistra", en: "Cast iron plant", ar: "نبتة الحديد", sci: "Aspidistra elatior", light: [1, 2], water: [10, "Every 10 days", "كل 10 أيام"], effort: 1, safe: true, size: 2, grow: ["60–80 cm, upright", "60–80 سم، منتصبة"], price: 20,
      why: ["Nearly unkillable, pet-safe and made for shady rooms.", "صعب تموت، آمنة للحيوانات ومناسبة للغرف الظليلة."] },
  ];
  const LV = { low: 1, med: 2, bright: 3, little: 1, some: 2, lots: 3, small: 1, mid: 2, large: 3 };
  const lightWord = (n) => [null, t("Low", "ضعيفة"), t("Medium", "متوسطة"), t("Bright", "قوية")][n];
  const lightRange = (r) => (r[0] === r[1] ? lightWord(r[0]) : `${lightWord(r[0])} ${t("to", "إلى")} ${lightWord(r[1])}`);
  const effortWord = (n) => [null, t("Very easy", "سهلة جداً"), t("Easy", "سهلة"), t("Needs attention", "بدها اهتمام")][n];

  function recommend() {
    const a = S.sug.a;
    if (S.sug.nomatch) return [];
    const L = LV[a.light] || 2, T = LV[a.time] || 2, Z = LV[a.size] || 2;
    let pool = CATALOG.filter((p) => a.pets !== "yes" || p.safe);
    const max = 90;
    pool = pool.map((p) => {
      const d = L < p.light[0] ? p.light[0] - L : L > p.light[1] ? L - p.light[1] : 0;
      const light = d === 0 ? 40 : d === 1 ? 14 : 0;
      const time = p.effort <= T ? 30 : Math.max(0, 30 - 15 * (p.effort - T));
      const size = 20 - Math.min(20, Math.abs(p.size - Z) * 10);
      return { p, pct: Math.min(98, Math.round(((light + time + size) / max) * 100)) };
    }).sort((x, y) => y.pct - x.pct);
    return pool.filter((x) => x.pct >= 50).slice(0, 3);
  }

  /* ====================== icons / small pieces ====================== */
  const I = (n, c) => icon(n, c);
  const dots = (n, max = 3) => `<span class="effort" aria-hidden="true">${Array.from({ length: max }, (_, i) => `<i class="${i < n ? "on" : ""}"></i>`).join("")}</span>`;
  const btn = (label, action, o = {}) =>
    `<button type="button" class="btn ${o.cls || ""}" data-action="${action}" ${o.attrs || ""}${o.fk ? ` data-fk="${o.fk}"` : ""}${o.dis ? " disabled" : ""}>${o.ico ? I(o.ico, o.flip ? "flip" : "") : ""}${label}${o.icoEnd ? I(o.icoEnd, "flip") : ""}</button>`;
  const dueIn = (p) => Math.max(0, p.every - p.last);
  const photoDue = (p) => p.lastPhoto >= p.photoEvery;
  const dueText = (n) => (n === 0 ? t("Water today", "اسقِها اليوم") : n === 1 ? t("Water tomorrow", "اسقِها غداً") : n === 2 ? t("Water in 2 days", "اسقِها بعد يومين") : t(`Water in ${n} days`, `اسقِها بعد ${n} ${n <= 10 ? "أيام" : "يوماً"}`));
  const agoText = (n) => (n === 0 ? t("today", "اليوم") : n === 1 ? t("yesterday", "أمس") : n === 2 ? t("2 days ago", "قبل يومين") : t(`${n} days ago`, `قبل ${n} ${n <= 10 ? "أيام" : "يوماً"}`));
  const todayTasks = () => {
    const out = [];
    S.plants.list.forEach((p) => { if (dueIn(p) === 0) out.push({ type: "water", p }); });
    S.plants.list.forEach((p) => { if (photoDue(p)) out.push({ type: "photo", p }); });
    return out;
  };
  const time12 = (h) => { const [hh, mm] = h.split(":").map(Number); const ap = hh >= 12 ? t("PM", "م") : t("AM", "ص"); return `${((hh + 11) % 12) + 1}:${String(mm).padStart(2, "0")} ${ap}`; };

  /* ====================== shell ====================== */
  const NAV = [["Home", "الرئيسية"], ["Plants", "النباتات"], ["Nurseries", "المشاتل"], ["About", "من نحن"], ["Contact", "تواصل معنا"], ["AI Assistant", "المساعد الذكي"], ["Nearby Stores", "المتاجر القريبة"]];

  function headerHtml() {
    const links = NAV.map(([en, ar], i) => `<a href="#" ${i === 5 ? 'aria-current="page"' : ""} data-action="${i === 5 ? "nav" : "demo-link"}" data-view="home">${t(en, ar)}</a>`).join("");
    return `<div class="wrap">
  <a class="brand" href="#" data-action="demo-link" aria-label="Agrismart"><img src="assets/logo.svg" alt="Agrismart" /></a>
  <nav class="nav-pill" aria-label="${t("Main navigation", "التنقل الرئيسي")}">${links}</nav>
  <div class="head-actions">
    <div class="seg" role="group" aria-label="${t("Language", "اللغة")}">
      <button type="button" data-action="lang" data-l="en" aria-pressed="${S.lang === "en"}" lang="en">EN</button>
      <button type="button" data-action="lang" data-l="ar" aria-pressed="${S.lang === "ar"}" lang="ar">العربية</button>
    </div>
    <button type="button" class="icon-btn" data-action="theme" aria-label="${S.theme === "dark" ? t("Switch to light mode", "الوضع الفاتح") : t("Switch to dark mode", "الوضع الداكن")}">${I(S.theme === "dark" ? "sun" : "moon")}</button>
    <a class="icon-btn" href="#" data-action="demo-link" aria-label="${t("My account", "حسابي")}">${I("user")}</a>
    <button type="button" class="logout" data-action="demo-link">${t("Logout", "تسجيل الخروج")}</button>
    <button type="button" class="icon-btn menu-btn" data-action="menu" aria-expanded="${S.menu}" aria-controls="drawer" aria-label="${t("Menu", "القائمة")}">${I(S.menu ? "x" : "menu")}</button>
  </div>
  <nav class="drawer ${S.menu ? "is-open" : ""}" id="drawer" aria-label="${t("Mobile navigation", "قائمة الجوال")}">${links}</nav>
</div>`;
  }

  const bannerHtml = () => `<div class="wrap"><b>${t("Design preview", "نموذج تصميم")}</b><span>${t("Sample data only. Nothing is saved, uploaded or sent, and the live page is untouched.", "بيانات تجريبية فقط. ما بينحفظ ولا بينرفع ولا بينرسل أي شي، والصفحة الأصلية ما تغيّرت.")}</span><button type="button" data-action="panel">${t("Jump to a demo state", "روح لحالة معيّنة")}</button></div>`;

  /* ====================== reusable blocks ====================== */
  const crumbs = (cur) => `<div class="crumbs"><nav aria-label="${t("Breadcrumb", "مسار التنقل")}"><ol><li><a href="#" data-action="demo-link">${t("Home", "الرئيسية")}</a></li><li ${cur ? "" : 'aria-current="page"'}>${cur ? `<a href="#home" data-action="nav" data-view="home">${t("AI Assistant", "المساعد الذكي")}</a>` : t("AI Assistant", "المساعد الذكي")}</li>${cur ? `<li aria-current="page">${cur}</li>` : ""}</ol></nav>
    <span class="status ${S.offline ? "is-off" : ""}" role="status">${S.offline ? t("Assistant is resting", "المساعد مش متوفر حالياً") : t("Assistant is ready", "المساعد جاهز")}</span></div>`;

  const TABS = [["diagnose", "diag", "camera", "Diagnose", "تشخيص"], ["suggest", "sug", "home", "Suggest a plant", "رشّحلي نبتة"], ["plants", "plants", "drop", "My plants", "نباتاتي"], ["chat", "chat", "chat", "Chat & help", "محادثة ومساعدة"]];
  const tabsHtml = () => `<div class="tool-switch"><a class="back" href="#home" data-action="nav" data-view="home">${I("back", "flip")}${t("All tools", "كل الأدوات")}</a>
<nav class="tabs" aria-label="${t("Assistant tools", "أدوات المساعد")}">${TABS.map(([v, c, ic, en, ar]) => `<a class="tab tab--${c}" href="#${v}" data-action="nav" data-view="${v}" ${S.view === v ? 'aria-current="page"' : ""}>${I(ic === "home" ? "light" : ic)}${t(en, ar)}</a>`).join("")}</nav></div>`;

  const toolHead = (cls, ic, title, sub) => `<header class="tool-head ${cls}"><span class="badge">${I(ic)}</span><div><h1 data-focus tabindex="-1">${title}</h1><p>${sub}</p></div></header>`;

  const STARTERS = [
    ["How often should I water a Monstera in winter?", "كم مرة أسقي المونستيرا بالشتاء؟"],
    ["Why are my plant's leaves turning yellow?", "ليش أوراق نبتتي عم تصفرّ؟"],
    ["Which plants are safe for cats?", "أي النباتات آمنة للقطط؟"],
  ];
  function askHtml(compact) {
    return `<section class="ask ${compact ? "ask--compact" : ""}" aria-labelledby="askH">
  <h2 id="askH">${I("chat")}${compact ? t("Still have a question? Ask the assistant.", "عندك سؤال؟ اسأل المساعد.") : t("Not sure where to start? Just ask.", "مش عارف من وين تبدأ؟ اسأل بكلماتك.")}</h2>
  <form class="ask-form" data-form="ask" novalidate>
    <label class="sr-only" for="askInput">${t("Your question", "سؤالك")}</label>
    <input id="askInput" type="text" maxlength="500" autocomplete="off" value="${esc(S.ask.value)}" placeholder="${t("e.g. How often do I water a Monstera in winter?", "مثال: كم مرة أسقي المونستيرا بالشتاء؟")}" ${S.ask.error ? 'aria-invalid="true" aria-describedby="askErr"' : ""} dir="auto" />
    <button class="btn" type="submit">${t("Ask", "اسأل")}${I("send", "flip")}</button>
  </form>
  <p class="field-error" id="askErr" role="alert" ${S.ask.error ? "" : "hidden"}>${I("alert")}<span>${esc(S.ask.error)}</span></p>
  <div class="ask-try"><span>${t("Try one:", "جرّب واحد:")}</span>${STARTERS.map(([e, a]) => `<button type="button" class="pill-btn" data-action="starter" data-q="${esc(t(e, a))}">${t(e, a)}</button>`).join("")}</div>
</section>`;
  }

  /* ====================== HOME ====================== */
  function homeHtml() {
    const n = todayTasks().length;
    const card = (c, art, tag, title, desc, meta, cta, view, extra) => `<article class="tool-card tool-card--${c}">
  <div class="tool-art">${sceneArt(art)}</div>
  <div class="tool-body"><span class="tag">${tag}</span><h2>${title}</h2><p>${desc}</p><ul class="meta">${meta}</ul></div>
  <div class="tool-cta"><button type="button" class="btn btn--block" data-action="nav" data-view="${view}">${cta}${I("arrow", "flip")}</button></div>
</article>`;
    return `${crumbs()}
<section class="home-hero"><span class="eyebrow">${I("leaf")}${t("Your plant helper", "مساعد نباتاتك")}</span>
<h1 data-focus tabindex="-1">${t('What would you like to <span class="accent-word">do</span> today?', 'شو بدك <span class="accent-word">تعمل</span> اليوم؟')}</h1>
<p>${t("Pick the one that fits. Each takes about a minute, and you can switch at any time.", "اختر الأنسب إلك. كل أداة بتاخد حوالي دقيقة، وبتقدر تبدّل بينهم بأي وقت.")}</p></section>
<div class="tools">
${card("diag", "diag", t("Something looks wrong?", "في شي مش مظبوط؟"), t("Diagnose my plant", "شخّص نبتتي"), t("Send a photo of the leaves. You will get the likely cause and a simple step-by-step plan.", "ارفع صورة لأوراق النبتة، وبتحصل على السبب المحتمل وخطة بسيطة خطوة بخطوة."),
  `<li>${I("clock")}${t("About 1 minute", "حوالي دقيقة")}</li><li>${I("camera")}${t("1 photo", "صورة وحدة")}</li>`, t("Start diagnosis", "ابدأ التشخيص"), "diagnose")}
${card("sug", "sug", t("Not sure what to grow?", "مش عارف شو تزرع؟"), t("Suggest a plant", "رشّحلي نبتة"), t("Answer 4 quick questions about your space and your time. We will suggest plants that will be happy there.", "جاوب على 4 أسئلة سريعة عن مكانك ووقتك، وبنقترح عليك نباتات بترتاح عندك."),
  `<li>${I("sliders")}${t("4 questions", "4 أسئلة")}</li><li>${I("clock")}${t("30 seconds", "30 ثانية")}</li>`, t("Find my plant", "ابحث عن نبتتي"), "suggest")}
${card("plants", "plants", t("Keep them thriving", "خلّيهم بأحسن حال"), t("My plants", "نباتاتي"), t("Add your plants, get watering reminders and keep follow-up photos to see how they recover.", "أضف نباتاتك، واستلم تذكيرات السقاية، واحفظ صور المتابعة لتشوف كيف بتتحسن."),
  S.plants.list.length ? `<li class="${n ? "is-alert" : ""}">${I("drop")}${n ? (n === 1 ? t("1 thing to do today", "مهمة وحدة اليوم") : t(`${n} things to do today`, `${n} مهام اليوم`)) : t("All caught up", "كل شي تمام")}</li>` : `<li>${I("plus")}${t("Add your first plant", "أضف أول نبتة")}</li>`, t("Open my plants", "افتح نباتاتي"), "plants")}
</div>
${askHtml(false)}
<div class="row" style="justify-content:center;margin-top:18px"><span class="muted small">${t("Also in the assistant:", "كمان بالمساعد:")}</span>
<button type="button" class="pill-btn" data-action="help-tab" data-tab="order">${t("Find an order", "تتبّع طلب")}</button>
<button type="button" class="pill-btn" data-action="help-tab" data-tab="products">${t("Find products", "ابحث عن منتجات")}</button>
<button type="button" class="pill-btn" data-action="help-tab" data-tab="nearby">${t("Nearby pickup", "الاستلام القريب")}</button></div>
<p class="fineprint">${t("Guidance is educational and does not replace an in-person plant specialist.", "الإرشادات تعليمية ولا تغني عن مختص نباتات بشكل مباشر.")}</p>`;
  }

  /* ====================== DIAGNOSE ====================== */
  const stepsHtml = (labels, cur) => `<ol class="steps" aria-label="${t("Progress", "التقدم")}">${labels.map((l, i) => `<li ${i === cur ? 'aria-current="step"' : ""} class="${i < cur ? "is-done" : ""}"><span class="lbl">${l}</span></li>`).join("")}</ol>`;
  const dSteps = () => [t("Photo", "الصورة"), t("Details", "التفاصيل"), t("Care plan", "خطة العناية")];

  const TIPS = [
    ["sun", "Use daylight, no flash", "استخدم ضوء النهار بدون فلاش", "Flash hides colour changes. Stand near a window instead.", "الفلاش بيخفي تغيّر الألوان. وقف قرب شباك."],
    ["leaf", "Get close to the problem", "قرّب من المشكلة", "Fill the frame with the affected leaf so spots and edges are sharp.", "خلّي الورقة المصابة تملأ الصورة لتظهر البقع والأطراف بوضوح."],
    ["image", "Add a second, wider photo", "أضف صورة ثانية أوسع", "Show the whole plant and the pot. Shape and soil say a lot.", "صوّر النبتة كاملة مع الأصيص. الشكل والتربة بيقولوا كثير."],
    ["spot", "Show both sides of the leaf", "صوّر وجهي الورقة", "Pests often hide underneath. Lift a leaf gently if you can.", "الحشرات غالباً بتختبي تحت الورقة. ارفعها بلطف إذا قدرت."],
  ];

  function diagHtml() {
    const d = S.diag;
    const head = toolHead("t-diag", "camera", t("Diagnose my plant", "شخّص نبتتي"), t("A photo and a few details are all we need. No plant knowledge required.", "صورة وكم تفصيل وبس. ما بتحتاج خبرة بالنباتات."));
    let body = "";
    if (d.step === "photo") {
      body = `${stepsHtml(dSteps(), 0)}<div class="split t-diag">
<section class="card stack" aria-labelledby="stepT">
  <div><h2 class="step-title" id="stepT">${t("Add a photo of your plant", "أضف صورة لنبتتك")}</h2><p class="step-sub">${t("A clear photo of the part that worries you works best.", "أفضل صورة هي اللي بتوضّح الجزء اللي قلقان منه.")}</p></div>
  ${d.photo ? `<div class="preview"><div class="ph"><img src="${d.photo}" alt="${t("Your selected plant photo", "صورة النبتة اللي اخترتها")}" /></div>
    <div class="stack" style="gap:10px"><span class="photo-ok">${I("check")}${t("Photo added", "تمت إضافة الصورة")}</span><span class="name">${esc(d.photoName)}</span>
    <div class="row"><label class="btn btn--ghost btn--sm" for="photoGallery" style="cursor:pointer">${I("refresh")}${t("Change photo", "غيّر الصورة")}</label><button type="button" class="link-btn link-btn--muted" data-action="remove-photo">${t("Remove", "احذف")}</button></div></div></div>
    <div class="form-actions">${btn(t("Continue", "تابع"), "to-details", { icoEnd: "arrow", attrs: 'data-focus-btn="1"' })}</div>`
      : `<div class="drop" id="dropzone"><span class="big">${I("camera")}</span>
    <div><h3>${t("Take or upload a photo", "التقط أو ارفع صورة")}</h3><p class="muted small">${t("Drag a photo here, or choose an option below.", "اسحب صورة هون، أو اختر من الأسفل.")}</p></div>
    <div class="btns"><label class="btn" for="photoCamera" style="cursor:pointer">${I("camera")}${t("Take a photo", "التقط صورة")}</label><label class="btn btn--ghost" for="photoGallery" style="cursor:pointer">${I("image")}${t("Choose from gallery", "اختر من المعرض")}</label></div>
    <p class="or small">${t("JPG, PNG or WebP, up to 8 MB. We resize it for you.", "JPG أو PNG أو WebP حتى 8 ميغا. بنصغّرها إلك.")}</p></div>
    ${d.upErr ? `<p class="field-error" role="alert">${I("alert")}<span>${esc(d.upErr)}</span></p>` : ""}
    <div class="row"><button type="button" class="link-btn" data-action="sample-photo">${t("Try it with a sample photo", "جرّب بصورة تجريبية")}</button><span aria-hidden="true" class="muted">·</span><button type="button" class="link-btn link-btn--muted" data-action="diag-describe">${t("No photo? Describe it instead", "ما في صورة؟ صِف المشكلة")}</button></div>`}
  <input class="sr-only" type="file" id="photoCamera" accept="image/*" capture="environment" data-input="photo" tabindex="-1" aria-label="${t("Take a photo", "التقط صورة")}" />
  <input class="sr-only" type="file" id="photoGallery" accept="image/png,image/jpeg,image/webp" data-input="photo" tabindex="-1" aria-label="${t("Choose from gallery", "اختر من المعرض")}" />
</section>
<aside class="stack sticky">
  <section class="card" aria-labelledby="tipsT"><h2 id="tipsT" style="margin-bottom:14px">${t("A photo that helps", "صورة بتفيد")}</h2><ul class="tips">${TIPS.map(([ic, e, a, de, da]) => `<li class="tip"><span class="tip-ico">${I(ic)}</span><div><b>${t(e, a)}</b><span>${t(de, da)}</span></div></li>`).join("")}</ul></section>
  <div class="callout">${I("info")}<span>${t("Demo only: your photo stays on this device and is not uploaded anywhere.", "نموذج تجريبي: صورتك بتضل على جهازك وما بتنرفع لأي مكان.")}</span></div>
</aside></div>`;
    } else if (d.step === "details") {
      const SIGNS = [["yellow", "yellow", "Yellow leaves", "أوراق صفراء", "Whole leaf or edges turning yellow", "الورقة كلها أو أطرافها بتصفرّ"], ["wilt", "wilt", "Drooping", "ذبول", "Leaves or stems hang down, soft", "الأوراق أو السيقان متدلية وطرية"], ["brown", "brown", "Brown tips", "أطراف بنية", "Dry, crispy brown edges", "أطراف جافة ومقرمشة"], ["spot", "spot", "Spots", "بقع", "Dark, pale or sticky spots", "بقع غامقة أو باهتة أو لزجة"], ["bug", "bug", "Tiny bugs", "حشرات صغيرة", "Small insects or fine webbing", "حشرات صغيرة أو خيوط رفيعة"], ["grow", "grow", "No new growth", "ما في نمو جديد", "Nothing new for a long time", "ما طلع شي جديد من فترة طويلة"]];
      body = `${stepsHtml(dSteps(), 1)}<div class="split t-diag"><form class="card stack-lg" data-form="diag-details" novalidate>
  <div><h2 class="step-title" data-focus tabindex="-1">${t("Anything else you have noticed?", "في شي ثاني لاحظته؟")}</h2><p class="step-sub">${t("Optional, but it makes the advice more accurate. Tap all that apply.", "اختياري، بس بيخلّي النصيحة أدق. اختر كل اللي ينطبق.")}</p></div>
  <fieldset style="border:0;padding:0;margin:0" class="choices choices--chips"><legend class="sr-only">${t("Signs you have noticed", "العلامات اللي لاحظتها")}</legend>
  ${SIGNS.map(([k, ic, e, a, he, ha]) => `<label class="opt opt--chip"><input type="checkbox" data-sign="${k}" ${d.signs.includes(k) ? "checked" : ""} /><span class="box"><span class="o-ico">${I(ic)}</span><b>${t(e, a)}</b><small>${t(he, ha)}</small></span><span class="tick">${I("check")}</span></label>`).join("")}</fieldset>
  <div class="field"><label for="plantName">${t("What plant is it? (optional)", "شو اسم النبتة؟ (اختياري)")}</label>
  <input class="input" id="plantName" data-input="plant" maxlength="60" autocomplete="off" value="${esc(d.plant)}" placeholder="${t("e.g. Monstera", "مثال: مونستيرا")}" dir="auto" aria-describedby="plantHint" />
  <p class="hint" id="plantHint">${t("Not sure? Leave it empty and we will try to recognise it from the photo.", "مش متأكد؟ اتركه فاضي وبنحاول نتعرّف عليها من الصورة.")}</p>
  <div class="chiprow">${["Monstera", "Pothos", "Snake plant", "Peace lily"].map((n, i) => `<button type="button" class="pill-btn" data-action="plant-chip" data-n="${n}">${t(n, ["مونستيرا", "بوتس", "نبتة الثعبان", "زنبق السلام"][i])}</button>`).join("")}</div></div>
  <div class="form-actions"><button type="button" class="btn btn--ghost" data-action="diag-back">${I("back", "flip")}${t("Back", "رجوع")}</button><button class="btn grow" type="submit">${t("Diagnose my plant", "شخّص نبتتي")}${I("arrow", "flip")}</button></div>
</form>
<aside class="card mini-sum sticky" aria-label="${t("Your plant so far", "نبتتك لحد الآن")}"><h2 style="font-size:1.05rem">${t("Your plant so far", "نبتتك لحد الآن")}</h2>
  <div class="ph">${d.photo ? `<img src="${d.photo}" alt="${t("Your plant photo", "صورة نبتتك")}" />` : `<span class="small" style="padding:18px;text-align:center">${I("image")}<br>${t("No photo. We will go by your description.", "ما في صورة. رح نعتمد على وصفك.")}</span>`}</div>
  <div class="tagrow" id="signTags" aria-live="polite">${signTags()}</div></aside></div>`;
    } else if (d.step === "loading") {
      const L = [t("Checking the photo is clear", "نتأكد إنو الصورة واضحة"), t("Looking at leaves, stems and soil", "نفحص الأوراق والسيقان والتربة"), t("Comparing with common plant problems", "نقارن مع مشاكل النباتات الشائعة"), t("Writing your care plan", "نكتب خطة العناية")];
      body = `${stepsHtml(dSteps(), 2)}<section class="card loading t-diag" aria-live="polite" aria-busy="true">${growAnim()}
<div><h2 class="step-title" data-focus tabindex="-1">${t("Looking at your plant…", "عم نفحص نبتتك…")}</h2><p class="step-sub">${t("This usually takes under a minute. You can leave this page open.", "عادةً بياخد أقل من دقيقة. خلّي الصفحة مفتوحة.")}</p></div>
<div class="progress" role="progressbar" aria-label="${t("Analysis progress", "تقدم التحليل")}" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${d.progress * 25 + 10}"><i style="width:${d.progress * 25 + 10}%"></i></div>
<ul class="load-steps">${L.map((x, i) => `<li class="${i < d.progress ? "is-done" : i === d.progress ? "is-now" : ""}"><span class="dot">${I("check")}</span>${x}</li>`).join("")}</ul>
<button type="button" class="btn btn--ghost btn--sm" data-action="diag-cancel" data-fk="cancel">${t("Cancel", "إلغاء")}</button></section>`;
    } else if (d.step === "error") {
      const off = d.errKind === "offline";
      body = `<section class="card err-card t-diag">${errArt(off ? "offline" : "photo")}
<h2 data-focus tabindex="-1">${off ? t("The assistant is taking a short break", "المساعد بياخد استراحة قصيرة") : t("We could not see the leaf clearly", "ما قدرنا نشوف الورقة بوضوح")}</h2>
<p class="muted">${off ? t("Nothing you entered was lost. Please try again in a minute.", "ما ضاع أي شي دخلته. جرّب مرة ثانية بعد دقيقة.") : t("This happens when a photo is dark, blurry or taken from too far away. It is easy to fix.", "هيك بيصير إذا الصورة غامقة أو مهزوزة أو بعيدة. وحلّها سهل.")}</p>
${off ? "" : `<ul class="why"><li>${I("sun")}<span>${t("Take it near a window, in daylight.", "صوّر قرب شباك بضوء النهار.")}</span></li><li>${I("leaf")}<span>${t("Move closer so one leaf fills the frame.", "قرّب لتملأ ورقة وحدة الصورة.")}</span></li><li>${I("camera")}<span>${t("Hold still and tap to focus before you shoot.", "ثبّت إيدك والمس الشاشة للتركيز قبل ما تصوّر.")}</span></li></ul>`}
<div class="btns">${btn(off ? t("Try again", "جرّب مرة ثانية") : t("Try another photo", "جرّب صورة ثانية"), off ? "diag-retry" : "diag-restart", { ico: "refresh" })}${off ? btn(t("Ask a question instead", "اسأل بدلاً من ذلك"), "nav", { cls: "btn--ghost", attrs: 'data-view="chat"' }) : btn(t("Describe it in words", "صِف المشكلة بالكلمات"), "diag-describe", { cls: "btn--ghost" })}</div></section>`;
    } else {
      body = resultHtml();
    }
    return `${crumbs(t("Diagnose", "التشخيص"))}${tabsHtml()}${head}${body}${askHtml(true)}`;
  }
  const SIGN_LABEL = { yellow: ["Yellow leaves", "أوراق صفراء"], wilt: ["Drooping", "ذبول"], brown: ["Brown tips", "أطراف بنية"], spot: ["Spots", "بقع"], bug: ["Tiny bugs", "حشرات صغيرة"], grow: ["No new growth", "ما في نمو"] };
  const signTags = () => (S.diag.signs.length ? S.diag.signs.map((k) => `<span class="tagx">${t(...SIGN_LABEL[k])}</span>`).join("") : `<span class="muted small">${t("No signs selected yet.", "ما اخترت علامات لسا.")}</span>`);

  const PLAN = [
    ["today", "Today", "اليوم", [["d1", "Pause watering and check the soil: push a finger 5 cm deep. If it feels wet, wait.", "وقّف السقاية وافحص التربة: ادخل إصبعك 5 سم. إذا حسّيتها مبلولة، استنّى."], ["d2", "Empty any water sitting in the saucer under the pot.", "فرّغ أي ماي واقف بالصحن تحت الأصيص."]]],
    ["week", "This week", "هذا الأسبوع", [["w1", "Trim fully yellow leaves with clean scissors.", "قصّ الأوراق الصفراء بالكامل بمقص نظيف."], ["w2", "Move the pot to bright, indirect light (no harsh midday sun).", "انقل الأصيص لمكان مضيء بدون شمس مباشرة قوية."]]],
    ["two", "Next 2 weeks", "الأسبوعين الجايين", [["n1", "Water only when the top 5 cm of soil is dry.", "اسقِ فقط لما أول 5 سم من التربة تنشف."], ["n2", "Take a follow-up photo in 7 days to compare.", "صوّر نبتتك بعد 7 أيام للمقارنة."]]],
  ];
  const planCount = () => PLAN.reduce((n, g) => n + g[3].length, 0);

  function resultHtml() {
    const d = S.diag;
    return `${stepsHtml(dSteps(), 2).replace('aria-current="step"', 'aria-current="step"')}
<div class="split t-diag">
<div class="stack-lg">
  <section class="verdict"><div><span class="kicker">${I("check")}${t("Good news: this looks fixable", "خبر حلو: المشكلة قابلة للحل")}</span>
    <h2 data-focus tabindex="-1">${t("Most likely: overwatering", "السبب الأرجح: زيادة السقاية")}</h2>
    <p>${t("The soil is staying wet for too long, so the roots cannot get enough air. Yellow patches on the lower leaves are the first sign.", "التربة بتضل رطبة وقت طويل، فالجذور ما بتاخد هوا كافي. البقع الصفراء على الأوراق السفلية هي أول علامة.")}</p>
    <div class="sure"><span>${t("How sure are we?", "قديش متأكدين؟")}</span><span class="meter" aria-hidden="true"><i class="on"></i><i class="on"></i><i class="on"></i><i></i></span><span>${t("Fairly sure", "متأكدين نوعاً ما")}</span></div></div>${leafyArt()}</section>
  <details class="explain"><summary>${I("info")}${t("What does “root rot” mean?", "شو يعني «عفن الجذور»؟")}</summary><div class="body">${t("Roots need air as well as water. When soil stays soggy, roots can start to decay. Caught early, most plants recover well. A photo cannot show what is under the soil, so check the roots if there is no improvement in 2 weeks.", "الجذور بتحتاج هوا مثل ما بتحتاج ماي. لما التربة تضل غرقانة، الجذور ممكن تبدأ تتعفن. إذا انتبهت بدري، أغلب النباتات بتتعافى. الصورة ما بتوري اللي تحت التربة، فإذا ما تحسّنت خلال أسبوعين افحص الجذور.")}</div></details>
  <section class="card stack" aria-labelledby="planT"><div class="row row--between"><h2 id="planT">${t("Your care plan", "خطة العناية")}</h2><span class="tagx" id="planCount" style="background:var(--diag-tint)">${t(`${d.done.length} of ${planCount()} done`, `${d.done.length} من ${planCount()} تمّت`)}</span></div>
  ${PLAN.map(([k, e, a, items]) => `<div class="plan-group"><h3><span class="when">${t(e, a)}</span></h3>${items.map(([id, te, ta]) => `<label class="todo"><input type="checkbox" data-task="${id}" ${d.done.includes(id) ? "checked" : ""} /><span>${t(te, ta)}</span></label>`).join("")}</div>`).join("")}</section>
  <div class="better-worse"><div class="bw bw--good"><b>${I("sprout")}${t("Getting better", "علامات التحسّن")}</b><span>${t("New leaves are firm and green, and the soil dries out between waterings.", "الأوراق الجديدة قوية وخضراء، والتربة بتنشف بين السقايات.")}</span></div>
  <div class="bw bw--bad"><b>${I("alert")}${t("Ask a nursery if…", "اسأل مشتل إذا…")}</b><span>${t("Stems turn black or soft, or the soil smells sour. Repot into fresh mix and trim soft roots.", "السيقان صارت سودا أو طرية، أو ريحة التربة حامضة. غيّر التربة وقصّ الجذور الطرية.")}</span></div></div>
  <section class="card" aria-labelledby="altT"><h2 id="altT" style="margin-bottom:8px">${t("Other possibilities", "احتمالات ثانية")}</h2>
  <div class="alt"><b>${t("Not enough light", "إضاءة قليلة")}</b><span class="likely">${t("Less likely", "أقل احتمالاً")}</span><small>${t("Plants in dim spots use less water, so soil stays wet longer.", "النباتات بالأماكن الخافتة بتستهلك ماي أقل، فالتربة بتضل رطبة أكثر.")}</small></div>
  <div class="alt"><b>${t("Normal ageing of old leaves", "شيخوخة طبيعية للأوراق القديمة")}</b><span class="likely">${t("Possible", "ممكن")}</span><small>${t("One yellow lower leaf now and then is normal.", "ورقة سفلية صفراء من وقت لوقت أمر طبيعي.")}</small></div></section>
  <section class="card" aria-labelledby="prT"><h2 id="prT" style="margin-bottom:6px">${t("Helpful from our nurseries", "مفيد من مشاتلنا")} <span class="muted small" style="font-weight:600">${t("(optional)", "(اختياري)")}</span></h2>
  <div class="prod"><span class="pic">${I("bag")}</span><div><b>${t("Well-draining potting mix, 5 L", "تربة زراعية جيدة الصرف، 5 لتر")}</b><span class="muted small">${t("Lets extra water escape", "بتخلّي الماي الزايد يطلع")}</span></div><div class="row" style="gap:8px"><span class="price num">$6.50</span><button type="button" class="btn btn--soft btn--sm" style="--acc-tint:var(--plant-tint)" data-action="toast" data-en="Demo: added to cart" data-ar="تجريبي: أُضيف للسلة">${I("cart")}<span class="sr-only">${t("Add to cart", "أضف للسلة")}</span></button></div></div>
  <div class="prod"><span class="pic">${I("drop")}</span><div><b>${t("Soil moisture meter", "جهاز قياس رطوبة التربة")}</b><span class="muted small">${t("Takes the guesswork out of watering", "بيشيل التخمين من السقاية")}</span></div><div class="row" style="gap:8px"><span class="price num">$9.00</span><button type="button" class="btn btn--soft btn--sm" style="--acc-tint:var(--plant-tint)" data-action="toast" data-en="Demo: added to cart" data-ar="تجريبي: أُضيف للسلة">${I("cart")}<span class="sr-only">${t("Add to cart", "أضف للسلة")}</span></button></div></div></section>
  <p class="muted small">${t("Plant guidance is educational and cannot replace an in-person specialist.", "إرشادات النباتات تعليمية ولا تغني عن مختص بشكل مباشر.")}</p>
</div>
<aside class="stack sticky">
  <section class="card next-card" aria-labelledby="nextT"><h2 id="nextT">${I("check")}${t("What next?", "شو الخطوة الجاية؟")}</h2>
  <div class="mini-sum"><div class="ph" style="aspect-ratio:16/9">${d.photo ? `<img src="${d.photo}" alt="${t("Your plant photo", "صورة نبتتك")}" />` : plantArt("monstera", { sick: true })}</div><div class="tagrow">${signTags()}</div></div>
  ${d.saved ? `<div class="saved-note">${I("check")}<span>${t("Saved to My plants. First reminders: water in 7 days, follow-up photo in 7 days.", "انحفظت بنباتاتي. أول تذكيرات: سقاية بعد 7 أيام وصورة متابعة بعد 7 أيام.")}</span></div>${btn(t("View my plants", "شوف نباتاتي"), "nav", { cls: "btn--soft", attrs: 'data-view="plants"', icoEnd: "arrow" })}` : btn(t("Save & remind me", "احفظها وذكّرني"), "save-plant", { cls: "btn--block", ico: "bell", fk: "save" })}
  ${btn(t("Ask a follow-up question", "اسأل سؤال متابعة"), "followup", { cls: "btn--ghost btn--block", ico: "chat" })}
  ${btn(t("Diagnose another plant", "شخّص نبتة ثانية"), "diag-restart", { cls: "btn--ghost btn--block", ico: "camera" })}
  <button type="button" class="link-btn link-btn--muted" data-action="toast" data-en="Demo: share link copied" data-ar="تجريبي: تم نسخ رابط المشاركة">${I("share")} ${t("Share this report", "شارك التقرير")}</button></section>
</aside></div>
<div class="sticky-bar">${d.saved ? btn(t("View my plants", "شوف نباتاتي"), "nav", { attrs: 'data-view="plants"' }) : btn(t("Save & remind me", "احفظها وذكّرني"), "save-plant", { ico: "bell" })}${btn(t("Ask", "اسأل"), "followup", { cls: "btn--ghost", ico: "chat" })}</div>`;
  }

  /* ====================== SUGGEST ====================== */
  const QS = [
    { k: "light", ic: "sun", q: ["How much light does the spot get?", "قديش الإضاءة بالمكان؟"], s: ["Pick the one that sounds most like your space.", "اختر الأقرب لمكانك."],
      o: [["low", "light", "Low", "ضعيفة", "A shady corner or a small window. You would need a lamp to read at noon.", "زاوية ظليلة أو شباك صغير. بتحتاج لمبة تقرأ بالظهر."], ["med", "sun", "Medium", "متوسطة", "Bright room, but sun does not hit the plant directly.", "غرفة مضيئة، بس الشمس ما بتضرب النبتة مباشرة."], ["bright", "sun", "Bright", "قوية", "A few hours of direct sun, like a south-facing window.", "كم ساعة شمس مباشرة، مثل شباك جنوبي."]],
      help: ["Not sure? Try the hand-shadow test", "مش متأكد؟ جرّب اختبار ظل اليد", "At midday, hold your hand 30 cm above the spot. A sharp, dark shadow means bright light. A soft, blurry shadow means medium. Barely a shadow means low.", "وقت الظهر، حط إيدك 30 سم فوق المكان. ظل حاد وغامق يعني إضاءة قوية. ظل ناعم ومشوّش يعني متوسطة. بالكاد في ظل يعني ضعيفة."] },
    { k: "time", ic: "clock", q: ["How much time do you want to spend on plant care?", "قديش بدك تعطي وقت لعناية النبتة؟"], s: ["Be honest, there is no wrong answer. We will match it.", "كون صريح، ما في جواب غلط. رح نطابقه."],
      o: [["little", "clock", "Almost none", "تقريباً ولا شي", "About 5 minutes a week. I forget sometimes.", "حوالي 5 دقائق بالأسبوع. أحياناً بنسى."], ["some", "drop", "A little", "شوي", "A weekly watering and a quick look.", "سقاية أسبوعية ونظرة سريعة."], ["lots", "sprout", "Happy to fuss", "بحب الاهتمام", "Misting, pruning and feeding are a joy.", "الرش والتقليم والتسميد بيعجبوني."]] },
    { k: "pets", ic: "paw", q: ["Do pets or small children share the space?", "في حيوانات أليفة أو أطفال صغار بالمكان؟"], s: ["Some plants can upset tummies if chewed.", "بعض النباتات ممكن تأذي المعدة إذا انمضغت."],
      o: [["yes", "paw", "Yes, keep it pet-safe", "إي، بدي نبتة آمنة", "We will only show plants that are safe if nibbled.", "رح نعرض بس النباتات الآمنة إذا انقضمت."], ["no", "check", "No, any plant is fine", "لا، أي نبتة مناسبة", "We will show the best matches overall.", "رح نعرض أفضل النتائج بشكل عام."]] },
    { k: "size", ic: "ruler", q: ["How big a plant fits your space?", "قديش حجم النبتة اللي بتناسب مكانك؟"], s: ["Think about the shelf, table or floor space you have.", "فكّر بمساحة الرف أو الطاولة أو الأرض."],
      o: [["small", "ruler", "Small", "صغيرة", "Fits a desk or shelf, up to 40 cm.", "بتناسب مكتب أو رف، حتى 40 سم."], ["mid", "ruler", "Medium", "متوسطة", "Sits on a table or floor corner, up to 1 m.", "على طاولة أو زاوية أرض، حتى متر."], ["large", "ruler", "Large", "كبيرة", "A statement plant for the floor, taller than 1 m.", "نبتة بارزة للأرض، أطول من متر."]] },
  ];
  const ansLabel = (k, v) => { const q = QS.find((x) => x.k === k); const o = q.o.find((x) => x[0] === v); return o ? t(o[2], o[3]) : ""; };
  const sSteps = () => [t("Your space", "مكانك"), t("Your plants", "نباتاتك")];

  function sugHtml() {
    const s = S.sug;
    const head = toolHead("t-sug", "light", t("Suggest a plant", "رشّحلي نبتة"), t("Four quick questions. We match plants to your space, your time and your home.", "أربع أسئلة سريعة. بنطابق النباتات مع مكانك ووقتك وبيتك."));
    let body;
    if (s.status === "asking") {
      const Q = QS[s.q], cur = s.a[Q.k];
      body = `<section class="card stack-lg t-sug" style="max-width:860px"><form data-form="sug-next" class="stack-lg" novalidate>
<div class="q-progress"><span>${t(`Question ${s.q + 1} of 4`, `السؤال ${s.q + 1} من 4`)}</span><span class="q-dots" aria-hidden="true">${QS.map((_, i) => `<i class="${i < s.q ? "is-done" : i === s.q ? "is-now" : ""}"></i>`).join("")}</span></div>
<fieldset style="border:0;padding:0;margin:0" class="stack-lg"><legend style="padding:0"><span class="step-title" data-focus tabindex="-1" style="display:block">${t(...Q.q)}</span><span class="step-sub" style="display:block">${t(...Q.s)}</span></legend>
<div class="choices ${Q.o.length === 3 ? "choices--3" : "choices--2"}">${Q.o.map(([v, ic, e, a, de, da]) => `<label class="opt"><input type="radio" name="${Q.k}" value="${v}" data-q="${Q.k}" ${cur === v ? "checked" : ""} /><span class="box"><span class="o-ico">${I(ic)}</span><b>${t(e, a)}</b><small>${t(de, da)}</small></span><span class="tick">${I("check")}</span></label>`).join("")}</div></fieldset>
${Q.help ? `<details class="explain"><summary>${I("info")}${t(Q.help[0], Q.help[1])}</summary><div class="body">${t(Q.help[2], Q.help[3])}</div></details>` : ""}
<div class="form-actions">${s.q > 0 ? `<button type="button" class="btn btn--ghost" data-action="sug-back">${I("back", "flip")}${t("Back", "رجوع")}</button>` : ""}<button class="btn grow" type="submit" id="sugNext" ${cur ? "" : "disabled"}>${s.q === 3 ? t("Show my plants", "اعرض نباتاتي") : t("Next", "التالي")}${I("arrow", "flip")}</button></div></form></section>`;
    } else if (s.status === "loading") {
      body = `<section class="card loading t-sug" aria-live="polite" aria-busy="true">${growAnim()}<div><h2 class="step-title" data-focus tabindex="-1">${t("Finding plants that suit you…", "عم ندوّر على نباتات بتناسبك…")}</h2><p class="step-sub">${t("Matching your answers with plants from nurseries near you.", "عم نطابق إجاباتك مع نباتات من مشاتل قريبة منك.")}</p></div><div class="skel"><i style="width:90%"></i><i style="width:70%"></i><i style="width:80%"></i></div></section>`;
    } else if (s.status === "error") {
      body = `<section class="card err-card t-sug">${errArt("offline")}<h2 data-focus tabindex="-1">${t("We could not load suggestions", "ما قدرنا نحمّل الاقتراحات")}</h2><p class="muted">${t("Your answers are saved. Please try again.", "إجاباتك محفوظة. جرّب مرة ثانية.")}</p><div class="btns">${btn(t("Try again", "جرّب مرة ثانية"), "sug-find", { ico: "refresh" })}</div></section>`;
    } else {
      const res = recommend();
      const chips = QS.map((q, i) => `<button type="button" class="answer-chip" data-action="sug-edit" data-q="${i}" aria-label="${t("Change", "تعديل")}: ${t(...q.q)}">${I(q.ic)}${ansLabel(q.k, s.a[q.k])}<span class="edit">${I("sliders")}</span></button>`).join("");
      if (!res.length) {
        body = `<section class="card err-card t-sug"><div class="err-art" style="display:grid;place-items:center">${plantArt("empty", { label: "" })}</div><h2 data-focus tabindex="-1">${t("No match yet", "ما في نتيجة مطابقة لسا")}</h2><p class="muted">${t("Nothing in stock fits every answer. Loosening one of them usually helps.", "ما في نبتة متوفرة بتناسب كل الإجابات. تغيير إجابة وحدة عادةً بيساعد.")}</p><div class="answers" style="justify-content:center">${chips}</div><div class="btns">${btn(t("Start over", "ابدأ من جديد"), "sug-restart", { ico: "refresh" })}</div></section>`;
      } else {
        const cards = res.map(({ p, pct }, i) => `<article class="pcard ${i === 0 ? "best" : ""}" aria-labelledby="pn-${p.id}">
  <div class="pic">${plantArt(p.art)}</div>${i === 0 ? `<span class="badge-best">${t("Best match", "الأنسب")}</span>` : ""}<span class="match num">${pct}% ${t("match", "ملاءمة")}</span>
  <div class="pbody"><div><h3 id="pn-${p.id}">${t(p.en, p.ar)}</h3><span class="sci">${p.sci}</span></div>
  <p class="why">${t(...p.why)}</p>
  <dl class="specs">
   <div>${I("sun")}<dt>${t("Light", "الإضاءة")}</dt><dd>${lightRange(p.light)}</dd></div>
   <div>${I("drop")}<dt>${t("Water", "السقاية")}</dt><dd>${t(p.water[1], p.water[2])}</dd></div>
   <div>${I("clock")}<dt>${t("Care", "العناية")}</dt><dd>${dots(p.effort)}${effortWord(p.effort)}</dd></div>
   <div>${I("paw")}<dt>${t("Pet-safe", "آمنة للحيوانات")}</dt><dd class="${p.safe ? "yes" : "no"}">${p.safe ? t("Yes", "نعم") : t("No, keep out of reach", "لا، بعيداً عن المتناول")}</dd></div>
   <div>${I("ruler")}<dt>${t("Size", "الحجم")}</dt><dd>${t(...p.grow)}</dd></div>
  </dl>
  <div class="acts"><button type="button" class="btn" data-action="sug-cart" data-id="${p.id}">${I("cart")}${t("Add to cart", "أضف للسلة")} · <span class="num">$${p.price}</span></button>
  <button type="button" class="btn btn--ghost" data-action="sug-save" data-id="${p.id}">${I("plus")}${t("Save to my plants", "احفظها بنباتاتي")}</button></div></div></article>`).join("");
        const rowsDef = [["light", t("Light", "الإضاءة"), (p) => lightRange(p.light)], ["water", t("Water", "السقاية"), (p) => t(p.water[1], p.water[2])], ["care", t("Care effort", "جهد العناية"), (p) => dots(p.effort) + effortWord(p.effort)], ["pet", t("Pet-safe", "آمنة للحيوانات"), (p) => `<span class="${p.safe ? "yes" : "no"}">${p.safe ? t("Yes", "نعم") : t("No", "لا")}</span>`], ["size", t("Size", "الحجم"), (p) => t(...p.grow)], ["price", t("Price", "السعر"), (p) => `<b class="num">$${p.price}</b>`]];
        const table = `<div class="cmp-wrap" tabindex="0" role="region" aria-label="${t("Plant comparison table", "جدول مقارنة النباتات")}"><table class="cmp"><caption>${t("Compare your matches side by side.", "قارن بين الخيارات جنباً إلى جنب.")}</caption><thead><tr><th scope="col"><span class="sr-only">${t("Feature", "الميزة")}</span></th>${res.map(({ p, pct }, i) => `<th scope="col" class="${i === 0 ? "is-best" : ""}"><div class="col-head"><span class="mini">${plantArt(p.art)}</span><b>${t(p.en, p.ar)}</b><span class="${i === 0 ? "tag-best" : "muted small"}">${i === 0 ? t("Best match", "الأنسب") + " · " : ""}${pct}%</span></div></th>`).join("")}</tr></thead>
<tbody>${rowsDef.map(([k, l, fn]) => `<tr><th scope="row">${l}</th>${res.map(({ p }, i) => `<td class="${i === 0 ? "is-best" : ""}">${fn(p)}</td>`).join("")}</tr>`).join("")}<tr><th scope="row"><span class="sr-only">${t("Actions", "إجراءات")}</span></th>${res.map(({ p }, i) => `<td class="${i === 0 ? "is-best" : ""}"><button type="button" class="btn btn--sm" style="--acc:var(--sug)" data-action="sug-cart" data-id="${p.id}">${t("Add to cart", "أضف للسلة")}</button></td>`).join("")}</tr></tbody></table></div>`;
        body = `<div class="t-sug"><div class="result-head"><div class="row row--between"><h2 data-focus tabindex="-1">${(res.length === 1 ? t("1 plant that suits your space", "نبتة وحدة بتناسب مكانك") : res.length === 2 ? t("2 plants that suit your space", "نبتتين بتناسبوا مكانك") : t(`${res.length} plants that suit your space`, `${res.length} نباتات بتناسب مكانك`))}</h2>
<div class="view-toggle" role="group" aria-label="${t("Result layout", "طريقة العرض")}"><button type="button" data-action="sug-mode" data-mode="cards" aria-pressed="${s.mode === "cards"}" data-fk="m-cards">${I("grid")}${t("Cards", "بطاقات")}</button><button type="button" data-action="sug-mode" data-mode="table" aria-pressed="${s.mode === "table"}" data-fk="m-table">${I("table")}${t("Compare", "مقارنة")}</button></div></div>
<div class="answers"><span class="muted small">${t("Your answers (tap to change):", "إجاباتك (اضغط للتعديل):")}</span>${chips}<button type="button" class="link-btn link-btn--muted" data-action="sug-restart">${t("Start over", "ابدأ من جديد")}</button></div></div>
${s.mode === "cards" ? `<div class="pcards">${cards}</div>` : table}
<p class="fineprint" style="text-align:start">${t("Prices and availability are sample data in this demo.", "الأسعار والتوفر بيانات تجريبية بهذا النموذج.")}</p></div>`;
      }
    }
    return `${crumbs(t("Suggest a plant", "رشّحلي نبتة"))}${tabsHtml()}${head}${body}${askHtml(true)}`;
  }

  /* ====================== MY PLANTS ====================== */
  function plantCard(p, o = {}) {
    const n = dueIn(p), open = S.plants.open.includes(p.id);
    const ratio = Math.min(100, Math.round((p.last / p.every) * 100));
    const latest = p.photos[p.photos.length - 1];
    const pic = p.cover ? `<img src="${p.cover}" alt="${esc(p.nick)}" />` : plantArt(p.art, { sick: latest && latest.sick });
    const tl = open ? `<div class="timeline" id="tl-${p.id}"><h4>${t("Photo timeline", "الجدول الزمني للصور")}</h4><div class="tl-list">${p.photos.map((ph) => `<div class="tl"><div class="ph">${ph.src ? `<img src="${ph.src}" alt="" />` : plantArt(p.art, { sick: ph.sick })}</div><b>${agoText(ph.ago)}</b><span>${esc(ph.en ? t(ph.en, ph.ar) : ph.note || "")}</span></div>`).join("")}
      <label class="tl tl--new" style="cursor:pointer"><div class="ph">${I("camera")}</div><b>${t("Add photo", "أضف صورة")}</b><span>${t("Compare progress", "قارن التقدم")}</span><input class="sr-only" type="file" accept="image/*" data-input="plant-photo" data-id="${p.id}" tabindex="-1" /></label></div>
      <p class="hint">${t("Photos are kept in order so you can see recovery over time.", "الصور مرتبة لتشوف التعافي مع الوقت.")}</p></div>` : "";
    return `<article class="plant ${n === 0 && !o.example ? "is-due" : ""}" aria-labelledby="pl-${p.id}">
  <div class="top"><div class="pic">${pic}</div><div><h3 id="pl-${p.id}">${esc(p.nick)}</h3><p class="muted small">${esc(p.species)}</p>
    <div style="margin-top:8px"><span class="badge ${n === 0 ? "badge--due" : "badge--ok"}">${I("drop")}${dueText(n)}</span></div>
    <div class="waterbar" role="img" aria-label="${t(`Watered ${agoText(p.last)}, every ${p.every} days`, `سُقيت ${agoText(p.last)}، كل ${p.every} أيام`)}"><i style="width:${ratio}%"></i></div></div></div>
  <div class="facts"><div>${I("clock")}${t(`Last watered ${agoText(p.last)} · every ${p.every} days`, `آخر سقاية ${agoText(p.last)} · كل ${p.every} أيام`)}</div>
    <div class="${photoDue(p) ? "due-photo" : ""}">${I("camera")}${photoDue(p) ? t("Follow-up photo due today", "صورة المتابعة مستحقة اليوم") : t(`Last photo ${agoText(p.lastPhoto)}`, `آخر صورة ${agoText(p.lastPhoto)}`)}</div></div>
  ${o.example ? "" : `<div class="acts">${p.last === 0 ? `<button type="button" class="btn btn--soft" style="--acc-tint:var(--diag-tint)" data-action="unwater" data-id="${p.id}" data-fk="w${p.id}">${I("check")}${t("Watered, undo", "تمت السقاية، تراجع")}</button>` : `<button type="button" class="btn ${n === 0 ? "" : "btn--soft"}" data-action="water" data-id="${p.id}" data-fk="w${p.id}">${I("drop")}${t("I watered it", "سقيتها")}</button>`}
    <label class="btn btn--soft" for="ph-${p.id}" style="cursor:pointer">${I("camera")}${t("Add photo", "أضف صورة")}</label><input class="sr-only" id="ph-${p.id}" type="file" accept="image/*" data-input="plant-photo" data-id="${p.id}" tabindex="-1" /></div>
  <div class="more"><button type="button" data-action="tl" data-id="${p.id}" aria-expanded="${open}" aria-controls="tl-${p.id}" data-fk="t${p.id}">${I("image")}${t(`Photo timeline (${p.photos.length})`, `صور المتابعة (${p.photos.length})`)}</button><button type="button" class="rm" data-action="remove" data-id="${p.id}">${I("trash")}<span class="sr-only">${t("Remove", "احذف")} ${esc(p.nick)}</span></button></div>${tl}`}
</article>`;
  }

  function plantsHtml() {
    const L = S.plants.list, tasks = todayTasks();
    const head = `<div class="plants-head t-plants"><div class="tool-head" style="margin:0"><span class="badge">${I("drop")}</span><div><h1 data-focus tabindex="-1">${t("My plants", "نباتاتي")}</h1><p>${L.length ? t("Everything your plants need, in one place.", "كل شي بتحتاجه نباتاتك بمكان واحد.") : t("Add your plants once. We will do the remembering.", "أضف نباتاتك مرة وحدة، ونحنا علينا التذكير.")}</p></div></div>${btn(t("Add a plant", "أضف نبتة"), "add-open", { ico: "plus", cls: "", attrs: 'style="--acc:var(--plant)"', fk: "add" })}</div>`;
    let body;
    if (!L.length) {
      const ex = { id: 0, nick: "Penny", species: t("Golden pothos", "بوتس ذهبي"), art: "pothos", every: 7, last: 3, photoEvery: 7, lastPhoto: 2, photos: [{ ago: 2 }] };
      body = `<section class="pl-empty t-plants"><div class="art">${plantArt("empty")}</div><h2>${t("Your plant shelf is waiting", "رف نباتاتك بانتظارك")}</h2>
<p>${t("Add the plants you already have, or find a new one. We will remind you when to water and when to take a photo.", "أضف النباتات اللي عندك، أو دوّر على وحدة جديدة. رح نذكّرك متى تسقي ومتى تصوّر.")}</p>
<div class="row" style="justify-content:center">${btn(t("Add a plant", "أضف نبتة"), "add-open", { ico: "plus", attrs: 'style="--acc:var(--plant)"' })}${btn(t("Find a plant for my space", "دوّر لي على نبتة لمكاني"), "nav", { cls: "btn--ghost", attrs: 'data-view="suggest"' })}</div>
<ul class="benefits"><li>${I("bell")}<b>${t("Watering reminders", "تذكير بالسقاية")}</b><span>${t("A gentle nudge on the right day.", "تنبيه لطيف بالوقت المناسب.")}</span></li><li>${I("camera")}<b>${t("Follow-up photos", "صور المتابعة")}</b><span>${t("See how a plant recovers over weeks.", "شوف كيف بتتعافى النبتة عبر الأسابيع.")}</span></li><li>${I("calendar")}<b>${t("A weekly view", "عرض أسبوعي")}</b><span>${t("Know what needs you, at a glance.", "اعرف شو بدها منك بنظرة وحدة.")}</span></li></ul>
<div class="example-wrap"><span class="ribbon">${t("Example", "مثال")}</span>${plantCard(ex, { example: true })}</div></section>`;
    } else {
      const week = Array.from({ length: 7 }, (_, i) => {
        const names = L.filter((p) => { const d = dueIn(p); return d <= i && (i - d) % p.every === 0; });
        const d = new Date(); d.setDate(d.getDate() + i);
        return { i, names, label: i === 0 ? t("Today", "اليوم") : d.toLocaleDateString(S.lang === "ar" ? "ar-JO" : "en-US", { weekday: "short" }) };
      });
      body = `${tasks.length ? `<section class="today" aria-labelledby="todayT"><h2 id="todayT">${I("bell")}${t("To do today", "مهام اليوم")}</h2>
${tasks.map(({ type, p }) => `<div class="task"><div class="thumb">${plantArt(p.art)}</div><div><b>${type === "water" ? t(`Water ${p.nick}`, `اسقِ ${p.nick}`) : t(`Take a follow-up photo of ${p.nick}`, `صوّر ${p.nick} للمتابعة`)}</b><small>${type === "water" ? t(`Every ${p.every} days · last ${agoText(p.last)}`, `كل ${p.every} أيام · آخر مرة ${agoText(p.last)}`) : t("Helps you see if it is improving", "بتساعدك تشوف إذا عم تتحسن")}</small></div>
${type === "water" ? `<button type="button" class="btn btn--sm" data-action="water" data-id="${p.id}" data-fk="tw${p.id}">${I("check")}${t("Done", "تمّت")}</button>` : `<label class="btn btn--sm" for="tp-${p.id}" style="cursor:pointer">${I("camera")}${t("Add photo", "أضف صورة")}</label><input class="sr-only" id="tp-${p.id}" type="file" accept="image/*" data-input="plant-photo" data-id="${p.id}" tabindex="-1" />`}</div>`).join("")}</section>`
        : `<section class="today" style="border-color:var(--diag)"><div class="allgood">${I("check")}<span>${t("All caught up. Nothing needs you today.", "كل شي تمام. ما في شي بدو منك اليوم.")}</span></div></section>`}
<h2 style="font-size:1.15rem;margin-bottom:10px">${t("This week", "هذا الأسبوع")}</h2>
<div class="week t-plants" role="list">${week.map((w) => `<div class="day ${w.i === 0 ? "is-today" : ""}" role="listitem" aria-label="${w.label}: ${w.names.length ? w.names.map((p) => p.nick).join(", ") : t("nothing to water", "لا سقاية")}"><b>${w.label}</b><div class="drops">${w.names.map(() => I("drop")).join("")}</div>${w.names.map((p) => `<span>${esc(p.nick)}</span>`).join("")}</div>`).join("")}</div>
<h2 style="font-size:1.15rem;margin-bottom:12px">${t("All my plants", "كل نباتاتي")}</h2>
<div class="pl-grid t-plants">${L.map((p) => plantCard(p)).join("")}</div>
<section class="card remind t-plants" aria-labelledby="remT"><h2 id="remT">${I("bell")} ${t("How should we remind you?", "كيف تحب نذكّرك؟")}</h2>
<div class="toggle-row"><div><b>${t("Watering reminders", "تذكير السقاية")}</b><small>${t("On the day each plant is due", "باليوم اللي كل نبتة بتحتاج فيه ماي")}</small></div><label class="switch"><input type="checkbox" data-set="water" ${S.set.water ? "checked" : ""} aria-label="${t("Watering reminders", "تذكير السقاية")}" /><span></span></label></div>
<div class="toggle-row"><div><b>${t("Follow-up photo reminders", "تذكير صور المتابعة")}</b><small>${t("Every 7 to 14 days, you choose per plant", "كل 7 إلى 14 يوم، بتختار لكل نبتة")}</small></div><label class="switch"><input type="checkbox" data-set="photo" ${S.set.photo ? "checked" : ""} aria-label="${t("Follow-up photo reminders", "تذكير صور المتابعة")}" /><span></span></label></div>
<div class="toggle-row"><div><b>${t("By email", "عبر البريد")}</b></div><label class="switch"><input type="checkbox" data-set="email" ${S.set.email ? "checked" : ""} aria-label="${t("By email", "عبر البريد")}" /><span></span></label></div>
<div class="toggle-row"><div><b>${t("Browser notification", "إشعار المتصفح")}</b></div><label class="switch"><input type="checkbox" data-set="push" ${S.set.push ? "checked" : ""} aria-label="${t("Browser notification", "إشعار المتصفح")}" /><span></span></label></div>
<div class="toggle-row"><label for="remTime"><b>${t("Remind me at", "ذكّرني الساعة")}</b></label><select class="select" id="remTime" data-set="time">${["07:00", "08:00", "09:00", "18:00"].map((h) => `<option value="${h}" ${S.set.time === h ? "selected" : ""}>${time12(h)}</option>`).join("")}</select></div></section>`;
    }
    return `${crumbs(t("My plants", "نباتاتي"))}${tabsHtml()}${head}${body}${askHtml(true)}`;
  }

  const SPECIES = [["Monstera", "مونستيرا", 7, "monstera"], ["Pothos", "بوتس", 7, "pothos"], ["Snake plant", "نبتة الثعبان", 14, "snake"], ["Spider plant", "نبتة العنكبوت", 7, "spider"], ["Peace lily", "زنبق السلام", 6, "aspidistra"], ["Aloe vera", "ألوة فيرا", 14, "snake"]];
  function addDialogHtml(preset) {
    return `<form method="dialog" data-form="add" novalidate>
<div class="dlg-head"><div><h2 id="addTitle" tabindex="-1" data-dfocus>${t("Add a plant", "أضف نبتة")}</h2><p class="muted small">${t("Takes about 20 seconds. You can change everything later.", "بتاخد حوالي 20 ثانية. وبتقدر تغيّر كل شي لاحقاً.")}</p></div><button type="button" class="icon-btn" data-action="add-cancel" aria-label="${t("Close", "إغلاق")}">${I("x")}</button></div>
<div class="field"><label for="addName">${t("What plant is it?", "شو اسم النبتة؟")}</label><input class="input" id="addName" maxlength="60" autocomplete="off" dir="auto" placeholder="${t("e.g. Pothos", "مثال: بوتس")}" aria-describedby="addErr" value="${esc(preset || "")}" />
<p class="field-error" id="addErr" role="alert" hidden>${I("alert")}<span>${t("Please type or pick a plant name.", "اكتب أو اختر اسم نبتة.")}</span></p>
<div class="chiprow">${SPECIES.map(([e, a, d], i) => `<button type="button" class="pill-btn" data-action="add-species" data-i="${i}">${t(e, a)}</button>`).join("")}</div></div>
<div class="field"><label for="addNick">${t("Give it a nickname (optional)", "أعطها لقب (اختياري)")}</label><input class="input" id="addNick" maxlength="40" autocomplete="off" dir="auto" placeholder="${t("e.g. Penny", "مثال: ليلى")}" /></div>
<div class="field"><span class="label" id="evL">${t("Water every", "اسقِها كل")}</span><div class="stepper" role="group" aria-labelledby="evL"><button type="button" data-action="add-step" data-d="-1" aria-label="${t("One day less", "يوم أقل")}">−</button><output id="addEvery" aria-live="polite" data-v="7">${t("7 days", "7 أيام")}</output><button type="button" data-action="add-step" data-d="1" aria-label="${t("One day more", "يوم أكثر")}">+</button></div>
<p class="hint" id="evHint">${t("We suggest this from the plant you pick. Not sure? Keep the suggestion.", "بنقترح هالمدة حسب النبتة اللي بتختارها. مش متأكد؟ خلّيها كما هي.")}</p></div>
<fieldset class="field" style="border:0;padding:0;margin:0"><legend class="label" style="padding:0 0 8px">${t("When did you last water it?", "متى آخر مرة سقيتها؟")}</legend><div class="choices choices--3 opt--plant">${[["0", "Today", "اليوم"], ["1", "Yesterday", "أمس"], ["4", "A few days ago", "قبل كم يوم"]].map(([v, e, a], i) => `<label class="opt opt--plant"><input type="radio" name="lastW" value="${v}" ${i === 0 ? "checked" : ""} /><span class="box"><b>${t(e, a)}</b></span><span class="tick">${I("check")}</span></label>`).join("")}</div></fieldset>
<label class="todo todo--plain" style="--diag:var(--plant)"><input type="checkbox" id="addPhotoRem" checked /><span>${t("Remind me to take a follow-up photo every 7 days", "ذكّرني آخذ صورة متابعة كل 7 أيام")}</span></label>
<div class="form-actions"><button type="button" class="btn btn--ghost" data-action="add-cancel">${t("Cancel", "إلغاء")}</button><button class="btn grow" style="--acc:var(--plant)" type="submit">${I("plus")}${t("Add plant", "أضف النبتة")}</button></div></form>`;
  }

  /* ====================== CHAT & HELP ====================== */
  const hasAr = (s) => /[\u0600-\u06FF]/.test(s);
  const nowT = () => new Date().toLocaleTimeString(S.lang === "ar" ? "ar-JO" : "en-US", { hour: "numeric", minute: "2-digit" });
  function replyFor(q) {
    const ar = hasAr(q), l = q.toLowerCase();
    const T = (e, a) => (ar ? a : e);
    if (/lemon|ليمون/.test(l))
      return { blocks: [{ p: T("Lemon trees love sun and need a little attention. Here are the four basics:", "أشجار الليمون بتحب الشمس وبدها شوية اهتمام. هاي أهم أربع نقاط:") }, { ul: [T("Light: 6–8 hours of direct sun a day.", "الإضاءة: 6–8 ساعات شمس مباشرة باليوم."), T("Water: when the top 3 cm of soil is dry.", "السقاية: لما أول 3 سم من التربة تنشف."), T("Pot: a large pot with drainage holes.", "الأصيص: كبير وفيه فتحات تصريف."), T("Feeding: citrus fertiliser every month in spring and summer.", "التسميد: سماد حمضيات كل شهر بالربيع والصيف.")] }, { p: T("Is your lemon tree in a pot or in the ground?", "شجرة الليمون عندك بأصيص ولا بالأرض؟") }], next: [["products", T("Find citrus fertiliser", "ابحث عن سماد حمضيات")]] };
    if (/water|monstera|سق|ماء|مونستيرا/.test(l))
      return { blocks: [{ p: T("In winter, most Monsteras need water about every 10–14 days. They grow slowly in the cold, so the soil stays wet longer.", "بالشتاء أغلب المونستيرا بتحتاج ماي كل 10–14 يوم. نموها بيبطأ بالبرد، فالتربة بتضل رطبة أكثر.") }, { ul: [T("Push a finger 5 cm into the soil first.", "ادخل إصبعك 5 سم بالتربة أول."), T("Water only if it feels dry.", "اسقِ فقط إذا حسّيتها ناشفة."), T("Empty the saucer after 15 minutes.", "فرّغ الصحن بعد 15 دقيقة.")] }], next: [["plants", T("Set a watering reminder", "ضبط تذكير سقاية")]] };
    if (/yellow|leaf|leaves|sick|اصفر|تصفر|صفراء|اوراق|أوراق/.test(l))
      return { blocks: [{ p: T("Yellow leaves are most often caused by too much water, but light and feeding can play a part.", "اصفرار الأوراق غالباً سببه زيادة الماي، بس الإضاءة والتسميد ممكن يكون إلهم دور.") }, { p: T("A photo would help me be more precise.", "صورة بتساعدني أكون أدق.") }], next: [["diagnose", T("Diagnose with a photo", "شخّص بالصورة")]] };
    if (/pet|cat|dog|safe|قط|قطط|كلب|حيوان/.test(l))
      return { blocks: [{ p: T("These popular plants are safe if a cat or dog nibbles them:", "هاي نباتات شائعة آمنة إذا قضمها قط أو كلب:") }, { ul: [T("Spider plant", "نبتة العنكبوت"), T("Parlour palm", "نخيل الصالون"), T("Cast iron plant", "نبتة الحديد")] }], next: [["suggest", T("Find a pet-safe plant", "ابحث عن نبتة آمنة")]] };
    if (/order|track|طلب|شحن|توصيل/.test(l))
      return { blocks: [{ p: T("I can check an order for you. You only need the order number from your confirmation email.", "بقدر أفحص طلبك. بس بدي رقم الطلب من رسالة التأكيد.") }], next: [["order", T("Track an order", "تتبّع طلب")]] };
    return { blocks: [{ p: T("Happy to help. Here is a general tip: most houseplants prefer bright, indirect light and soil that dries slightly between waterings.", "بسعدني أساعدك. نصيحة عامة: أغلب نباتات البيت بتفضّل ضوء مضيء غير مباشر وتربة بتنشف شوي بين السقايات.") }, { p: T("Tell me which plant you have and what you have noticed, and I will be more specific.", "خبّرني أي نبتة عندك وشو لاحظت، وبصير أدق.") }], next: [["diagnose", T("Diagnose with a photo", "شخّص بالصورة")], ["suggest", T("Suggest a plant", "رشّحلي نبتة")]] };
  }
  function ask(q, fromAsk) {
    q = (q || "").trim();
    if (!q) return false;
    S.chat.tab = "chat";
    if (!S.chat.msgs.length) S.chat.msgs.push({ role: "bot", greet: true, time: nowT() });
    S.chat.msgs.push({ role: "me", text: q, photo: S.chat.photo, time: nowT() });
    S.chat.photo = null; S.chat.lastQ = q; S.chat.draft = ""; S.chat.failed = false;
    if (fromAsk) { S.ask.value = ""; S.ask.error = ""; go("chat"); }
    respond(q);
    return true;
  }
  function respond(q) {
    S.chat.status = "typing"; S.chat.failed = false; render(false, true);
    later(() => {
      if (S.offline) { S.chat.status = "idle"; S.chat.failed = true; }
      else { S.chat.status = "idle"; S.chat.msgs.push({ role: "bot", ...replyFor(q), time: nowT() }); }
      render(false, true);
      const log = $("#chatLog"); if (log) log.scrollTop = log.scrollHeight;
    }, 1300);
  }

  const bubble = (m) => {
    if (m.role === "me") return `<div class="msg me"><div class="bubble">${m.photo ? `<img class="att" src="${m.photo}" alt="${t("Attached photo", "صورة مرفقة")}" />` : ""}<p dir="auto">${esc(m.text)}</p></div><span class="time">${t("You", "أنت")} · ${m.time}</span></div>`;
    if (m.greet) return `<div class="msg bot"><span class="avatar">${I("sprout")}</span><div class="col"><div class="bubble"><p>${t("Hi! I am the Agrismart assistant. Ask me anything about plant care, our products or your order.", "أهلاً! أنا مساعد أغريسمارت. اسألني عن العناية بالنباتات أو منتجاتنا أو طلبك.")}</p></div><span class="time">${m.time}</span></div></div>`;
    const blocks = m.blocks.map((b) => (b.p ? `<p dir="auto">${esc(b.p)}</p>` : `<ul class="bl" dir="auto">${b.ul.map((x) => `<li>${esc(x)}</li>`).join("")}</ul>`)).join("");
    const next = (m.next || []).length ? `<div class="next-actions"><span class="muted small">${t("Suggested next step", "الخطوة المقترحة")}</span>${m.next.map(([v, l]) => `<button type="button" class="btn btn--soft btn--sm" style="--acc-tint:var(--tint)" data-action="${["order", "products", "nearby"].includes(v) ? "help-tab" : "nav"}" data-${["order", "products", "nearby"].includes(v) ? "tab" : "view"}="${v}">${esc(l)}${I("arrow", "flip")}</button>`).join("")}</div>` : "";
    return `<div class="msg bot"><span class="avatar">${I("sprout")}</span><div class="col"><div class="bubble">${blocks}${next}</div><span class="time">${m.time} · ${t("AI-generated, double-check important advice", "من إنتاج الذكاء الاصطناعي، راجع النصائح المهمة")}</span></div></div>`;
  };

  function chatPanel() {
    const c = S.chat;
    const hasMsgs = c.msgs.length > 0;
    const welcome = `<div class="welcome"><span class="avatar big">${I("sprout")}</span><h2>${t("How can I help today?", "كيف بقدر أساعدك اليوم؟")}</h2><p class="muted">${t("Ask in your own words, in English or Arabic. Tap an idea to start.", "اسأل بكلماتك، بالعربي أو الإنجليزي. اضغط على فكرة لتبدأ.")}</p>
<div class="starter-grid">${[["leaf", "Why are my plant's leaves turning yellow?", "ليش أوراق نبتتي عم تصفرّ؟"], ["drop", "How often should I water a Monstera in winter?", "كم مرة أسقي المونستيرا بالشتاء؟"], ["paw", "Which plants are safe for cats?", "أي النباتات آمنة للقطط؟"], ["bag", "Where is my order?", "وين طلبي؟"]].map(([ic, e, a]) => `<button type="button" class="starter" data-action="starter-chat" data-q="${esc(t(e, a))}">${I(ic)}<span>${t(e, a)}</span></button>`).join("")}</div></div>`;
    const typing = c.status === "typing" ? `<div class="msg bot" role="status" aria-label="${t("The assistant is typing", "المساعد عم يكتب")}"><span class="avatar">${I("sprout")}</span><div class="col"><div class="bubble"><span class="dots-loading"><i></i><i></i><i></i></span></div></div></div>` : "";
    const failed = c.failed ? `<div class="msg bot"><span class="avatar" style="background:var(--danger-tint);color:var(--danger)">${I("alert")}</span><div class="col"><div class="bubble err"><p><b>${t("I could not answer just now.", "ما قدرت أجاوب هلأ.")}</b> ${t("Your message is saved. Please try again.", "رسالتك محفوظة. جرّب مرة ثانية.")}</p><button type="button" class="btn btn--sm" data-action="chat-retry" style="--acc:var(--primary);margin-top:10px">${I("refresh")}${t("Try again", "جرّب مرة ثانية")}</button></div></div></div>` : "";
    return `<section class="chat card" aria-label="${t("Chat with the assistant", "محادثة مع المساعد")}">
<header class="chat-head"><span class="avatar">${I("sprout")}</span><div><b>${t("Agrismart assistant", "مساعد أغريسمارت")}</b><span class="muted small" style="display:block">${t("Plant care, products and your orders", "العناية بالنباتات والمنتجات وطلباتك")}</span></div>
<button type="button" class="btn btn--ghost btn--sm" data-action="chat-new" ${hasMsgs ? "" : "disabled"}>${I("plus")}${t("New chat", "محادثة جديدة")}</button></header>
<div class="chat-log" id="chatLog" role="log" aria-live="polite" aria-relevant="additions" tabindex="0" aria-label="${t("Conversation", "المحادثة")}">${hasMsgs ? c.msgs.map(bubble).join("") + typing + failed : welcome}</div>
<form class="composer" data-form="chat" novalidate>
${c.photo ? `<div class="attached"><img src="${c.photo}" alt="" /><span>${t("Photo attached", "تم إرفاق صورة")}</span><button type="button" class="icon-btn" style="width:40px;height:40px" data-action="chat-photo-remove" aria-label="${t("Remove photo", "احذف الصورة")}">${I("x")}</button></div>` : ""}
<div class="composer-row"><label class="icon-btn attach" for="chatPhoto" title="${t("Add a photo", "أضف صورة")}" style="cursor:pointer">${I("camera")}<span class="sr-only">${t("Add a photo", "أضف صورة")}</span></label><input class="sr-only" type="file" id="chatPhoto" accept="image/*" data-input="chat-photo" tabindex="-1" />
<label class="sr-only" for="chatInput">${t("Your message", "رسالتك")}</label><input id="chatInput" class="chat-input" type="text" dir="auto" maxlength="500" autocomplete="off" value="${esc(c.draft)}" placeholder="${t("Ask about a plant, a product or an order…", "اسأل عن نبتة أو منتج أو طلب…")}" ${c.status === "typing" ? "" : ""} />
<button class="send" type="submit" aria-label="${t("Send message", "أرسل الرسالة")}" ${c.status === "typing" ? "disabled" : ""}>${I("arrow", "flip")}</button></div>
<p class="chat-note">${I("info")}<span>${t("Messages and photos are sent to the AI service. Please do not share passwords or card details.", "الرسائل والصور بتنرسل لخدمة الذكاء الاصطناعي. لا تشارك كلمات مرور أو بيانات بطاقات.")}</span></p></form></section>`;
  }

  const ORDER_STEPS = [["Order placed", "تم الطلب", "Mon 8 Dec", "الاثنين 8 ديسمبر"], ["Packed at the nursery", "جُهّز بالمشتل", "Tue 9 Dec", "الثلاثاء 9 ديسمبر"], ["Out for delivery", "بالطريق إليك", "Today", "اليوم"], ["Delivered", "تم التسليم", "Expected by 6 pm", "متوقع قبل 6 مساءً"]];
  function orderPanel() {
    const o = S.order;
    const res = o.status === "found" ? `<section class="card stack" aria-live="polite"><div class="row row--between"><div><h2 data-focus tabindex="-1">${t("Order", "الطلب")} <span dir="ltr" class="num">${esc(o.value || "AG-10482")}</span></h2><p class="muted small">${t("2 items · Monstera, ceramic pot", "صنفان · مونستيرا، أصيص سيراميك")}</p></div><span class="badge badge--due" style="background:var(--diag);">${t("Out for delivery", "بالطريق إليك")}</span></div>
<ol class="ostep">${ORDER_STEPS.map(([e, a, de, da], i) => `<li class="${i < 2 ? "is-done" : i === 2 ? "is-now" : ""}"><span class="dot">${i < 2 ? I("check") : ""}</span><div><b>${t(e, a)}</b><span class="muted small">${t(de, da)}</span></div></li>`).join("")}</ol>
<div class="callout">${I("clock")}<span>${t("Your driver will call before arriving. Someone should be home to receive the plants.", "السائق رح يتصل قبل الوصول. لازم يكون حدا بالبيت يستلم النباتات.")}</span></div></section>`
      : o.status === "error" ? `<section class="card err-card">${errArt("photo")}<h2 data-focus tabindex="-1">${t("We could not find that order", "ما لقينا هالطلب")}</h2><p class="muted">${t("Check the number in your confirmation email. It looks like AG-10482.", "تأكد من الرقم برسالة التأكيد. شكله مثل AG-10482.")}</p></section>` : "";
    return `<section class="card stack"><div><h2 class="step-title" ${o.status === "idle" ? "data-focus tabindex=\"-1\"" : ""}>${t("Where is my order?", "وين طلبي؟")}</h2><p class="step-sub">${t("Enter the order number from your confirmation email.", "اكتب رقم الطلب من رسالة التأكيد.")}</p></div>
<form class="ask-form" data-form="order" novalidate><label class="sr-only" for="orderNo">${t("Order number", "رقم الطلب")}</label><input id="orderNo" type="text" dir="ltr" autocomplete="off" placeholder="AG-10482" value="${esc(o.value)}" /><button class="btn" type="submit" style="--acc:var(--primary)">${I("pin")}${t("Track order", "تتبّع الطلب")}</button></form>
<p class="hint">${t("Demo tip: try AG-10482 to see a result, or anything else to see the “not found” message.", "نصيحة للتجربة: جرّب AG-10482 لتشوف نتيجة، أو أي رقم ثاني لتشوف رسالة «غير موجود».")}</p></section>${res}`;
  }
  const PRODUCTS = [["Citrus & fruit tree fertiliser, 1 kg", "سماد حمضيات وأشجار مثمرة، 1 كغ", "Feeds lemon, orange and fig trees", "بيغذّي الليمون والبرتقال والتين", 11, "drop", "fert"], ["Terracotta pot with saucer, 25 cm", "أصيص فخار مع صحن، 25 سم", "Breathable clay helps soil dry evenly", "الفخار بيتنفّس وبيجفف التربة بالتساوي", 7.5, "bag", "pot"], ["Neem oil spray, 250 ml", "رشاش زيت النيم، 250 مل", "Gentle control of common houseplant pests", "مكافحة لطيفة لآفات نباتات البيت", 8.5, "bug", "pest"], ["Basil & herb seed mix", "بذور ريحان وأعشاب", "Quick starters for a sunny windowsill", "بذور سريعة لشباك مشمس", 3.25, "sprout", "seed"]];
  function productsPanel() {
    const p = S.prod, q = p.q.trim().toLowerCase();
    const list = p.status === "idle" ? [] : PRODUCTS.filter((x) => !q || (x[0] + x[1] + x[6]).toLowerCase().includes(q) || (q === "fertilizer" && x[6] === "fert") || (q === "pots" && x[6] === "pot") || (q === "seeds" && x[6] === "seed") || (q === "pest control" && x[6] === "pest"));
    const results = p.status === "idle" ? `<p class="muted">${t("Search above, or pick a category to see ideas.", "ابحث فوق، أو اختر فئة لتشوف أفكار.")}</p>` : list.length ? list.map((x) => `<div class="prod"><span class="pic">${I(x[5])}</span><div><b>${t(x[0], x[1])}</b><span class="muted small">${t(x[2], x[3])}</span></div><div class="row" style="gap:8px"><span class="price num">$${x[4]}</span><button type="button" class="btn btn--soft btn--sm" style="--acc-tint:var(--plant-tint)" data-action="toast" data-en="Demo: added to cart" data-ar="تجريبي: أُضيف للسلة">${I("cart")}<span class="sr-only">${t("Add to cart", "أضف للسلة")}</span></button></div></div>`).join("") : `<div class="err-card" style="padding:12px 0"><h2 data-focus tabindex="-1" style="font-size:1.2rem">${t("No products found", "ما لقينا منتجات")}</h2><p class="muted">${t("Try a simpler word, like “pot” or “fertiliser”.", "جرّب كلمة أبسط مثل «أصيص» أو «سماد».")}</p></div>`;
    return `<section class="card stack"><div><h2 class="step-title">${t("Find products", "ابحث عن منتجات")}</h2><p class="step-sub">${t("Search by name or pick a category.", "ابحث بالاسم أو اختر فئة.")}</p></div>
<form class="ask-form" data-form="prod" novalidate><label class="sr-only" for="prodQ">${t("Search products", "ابحث عن منتجات")}</label><input id="prodQ" type="text" dir="auto" autocomplete="off" placeholder="${t("e.g. fertiliser for a lemon tree", "مثال: سماد لشجرة ليمون")}" value="${esc(p.q)}" /><button class="btn" type="submit" style="--acc:var(--primary)">${t("Search", "بحث")}</button></form>
<div class="chiprow">${[["Fertilizer", "سماد"], ["Pots", "أصص"], ["Seeds", "بذور"], ["Pest control", "مكافحة آفات"]].map(([e, a]) => `<button type="button" class="pill-btn" data-action="prod-chip" data-q="${e}">${t(e, a)}</button>`).join("")}</div>
<div aria-live="polite">${results}</div></section>`;
  }
  const NURS = [["Green Corner Nursery", "مشتل الركن الأخضر", "Abdoun, Amman", "عبدون، عمّان", 1.2, "Open until 8 pm", "مفتوح حتى 8 مساءً", true], ["Zaytoun Garden Centre", "مركز الزيتون للحدائق", "Sweileh, Amman", "الصويلح، عمّان", 3.8, "Open until 6 pm", "مفتوح حتى 6 مساءً", true], ["Wadi Plants", "نباتات الوادي", "Dabouq, Amman", "دابوق، عمّان", 6.4, "Opens tomorrow 9 am", "يفتح غداً 9 صباحاً", false]];
  function nearbyPanel() {
    return `<section class="card stack"><div><h2 class="step-title">${t("Nearby pickup", "الاستلام القريب")}</h2><p class="step-sub">${t("Collect your order, or see which nursery has the plant in stock.", "استلم طلبك، أو شوف أي مشتل عنده النبتة.")}</p></div>
<div class="row">${btn(t("Use my location", "استخدم موقعي"), "near-loc", { ico: "pin", attrs: 'style="--acc:var(--primary)"' })}<span class="muted small">${S.near.shown ? t("Showing sample places near Amman (demo, your location is not read).", "عرض أماكن تجريبية قرب عمّان (نموذج، موقعك ما بيتقرأ).") : t("In this demo we show sample nurseries.", "بهذا النموذج بنعرض مشاتل تجريبية.")}</span></div>
${NURS.map(([e, a, pe, pa, km, he, ha, open]) => `<div class="near"><span class="pic">${I("pin")}</span><div><b>${t(e, a)}</b><span class="muted small" style="display:block">${t(pe, pa)} · <span class="num">${km}</span> ${t("km", "كم")}</span><span class="small" style="color:${open ? "var(--primary)" : "var(--ink-2)"};font-weight:700">${t(he, ha)}</span></div><button type="button" class="btn btn--ghost btn--sm" data-action="toast" data-en="Demo: opens directions" data-ar="تجريبي: بيفتح الاتجاهات">${t("Directions", "الاتجاهات")}</button></div>`).join("")}</section>`;
  }

  function chatHtml() {
    const tab = S.chat.tab;
    const tabs = [["chat", "chat", "Chat with AI", "محادثة مع الذكاء"], ["order", "bag", "Find an order", "تتبّع طلب"], ["products", "cart", "Find products", "ابحث عن منتجات"], ["nearby", "pin", "Nearby pickup", "الاستلام القريب"]];
    const panel = tab === "chat" ? chatPanel() : tab === "order" ? orderPanel() : tab === "products" ? productsPanel() : nearbyPanel();
    return `${crumbs(t("Chat & help", "محادثة ومساعدة"))}${tabsHtml()}
<header class="tool-head" style="--acc:var(--primary);--acc-tint:var(--tint)"><span class="badge">${I("chat")}</span><div><h1 ${tab === "chat" ? 'data-focus tabindex="-1"' : ""}>${t("Chat & help", "محادثة ومساعدة")}</h1><p>${t("Ask anything, or jump straight to what you need.", "اسأل أي شي، أو روح مباشرة للي بدك إياه.")}</p></div></header>
<div class="help-tabs" role="tablist" aria-label="${t("Help options", "خيارات المساعدة")}">${tabs.map(([k, ic, e, a]) => `<button type="button" role="tab" id="ht-${k}" aria-selected="${tab === k}" aria-controls="hp" tabindex="${tab === k ? 0 : -1}" data-action="help-tab" data-tab="${k}">${I(ic)}${t(e, a)}</button>`).join("")}</div>
<div id="hp" role="tabpanel" aria-labelledby="ht-${tab}" class="stack-lg" style="max-width:920px">${panel}</div>`;
  }

  /* ====================== demo panel ====================== */
  const DEMOS = [
    [["Home", "الرئيسية"], [["home", "Home", "الرئيسية"]]],
    [["Diagnose", "التشخيص"], [["diag-photo", "Photo (empty)", "الصورة (فارغة)"], ["diag-details", "Details", "التفاصيل"], ["diag-loading", "Loading", "تحميل"], ["diag-result", "Result", "النتيجة"], ["diag-error", "Photo error", "خطأ بالصورة"], ["diag-offline", "Offline error", "خطأ اتصال"]]],
    [["Suggest a plant", "رشّحلي نبتة"], [["sug-q1", "Question 1", "السؤال 1"], ["sug-loading", "Loading", "تحميل"], ["sug-results", "Results", "النتائج"], ["sug-compare", "Compare table", "جدول المقارنة"], ["sug-nomatch", "No match", "لا نتيجة"]]],
    [["My plants", "نباتاتي"], [["plants-list", "Example list", "قائمة مثال"], ["plants-empty", "Empty state", "حالة فارغة"], ["plants-add", "Add-a-plant form", "نموذج الإضافة"]]],
    [["Chat & help", "محادثة ومساعدة"], [["chat-welcome", "Welcome", "الترحيب"], ["chat-convo", "Conversation (AR)", "محادثة (عربي)"], ["chat-error", "Chat error", "خطأ بالمحادثة"], ["order-found", "Order found", "طلب موجود"], ["order-missing", "Order not found", "طلب غير موجود"], ["prod-results", "Products", "منتجات"], ["near", "Nearby pickup", "الاستلام القريب"]]],
  ];
  function panelHtml() {
    return `<button type="button" class="demo-fab" data-action="panel" aria-expanded="${S.panel}" aria-controls="demoPanel" aria-label="${t("Demo states", "حالات العرض")}">${I("sliders")}<span class="fab-label">${t("Demo states", "حالات العرض")}</span></button>
${S.panel ? `<section class="demo-panel" id="demoPanel" aria-label="${t("Demo states", "حالات العرض")}"><div class="row row--between"><h2>${t("Jump to a state", "روح لحالة")}</h2><button type="button" class="icon-btn" style="width:40px;height:40px" data-action="panel" aria-label="${t("Close", "إغلاق")}">${I("x")}</button></div>
${DEMOS.map(([g, items]) => `<div><h3>${t(...g)}</h3><div class="grp">${items.map(([k, e, a]) => `<button type="button" class="pill-btn" data-action="demo-state" data-s="${k}">${t(e, a)}</button>`).join("")}</div></div>`).join("")}
<div class="toggle-row"><div><b>${t("Assistant offline", "المساعد غير متوفر")}</b><small>${t("Chat and diagnosis show their error states", "المحادثة والتشخيص بيعرضوا حالة الخطأ")}</small></div><label class="switch"><input type="checkbox" data-set="offline" ${S.offline ? "checked" : ""} aria-label="${t("Assistant offline", "المساعد غير متوفر")}" /><span></span></label></div>
<button type="button" class="btn btn--ghost btn--sm" data-action="reset">${I("refresh")}${t("Reset the demo", "إعادة ضبط النموذج")}</button></section>` : ""}`;
  }

  /* ====================== render / navigation ====================== */
  const VIEW_FN = { home: homeHtml, diagnose: diagHtml, suggest: sugHtml, plants: plantsHtml, chat: chatHtml };
  const TITLES = { home: ["AI Assistant", "المساعد الذكي"], diagnose: ["Diagnose", "التشخيص"], suggest: ["Suggest a plant", "رشّحلي نبتة"], plants: ["My plants", "نباتاتي"], chat: ["Chat & help", "محادثة ومساعدة"] };

  function render(focus = false, keepScroll = true) {
    const ae = document.activeElement, fk = ae && ae.dataset && ae.dataset.fk, aid = ae && ae.id;
    const root = document.documentElement;
    root.lang = S.lang; root.dir = S.lang === "ar" ? "rtl" : "ltr"; root.dataset.theme = S.theme;
    $("#siteHeader").innerHTML = headerHtml();
    $("#demoBanner").innerHTML = bannerHtml();
    $("#app").innerHTML = `<div class="wrap">${VIEW_FN[S.view]()}</div>`;
    $("#footerNote").textContent = t("AgriSmart AI Assistant · redesign demo for review", "مساعد أغريسمارت الذكي · نموذج إعادة التصميم للمراجعة");
    $("#demoPanelHost").innerHTML = panelHtml();
    $("#skipLink").textContent = t("Skip to content", "تخطّي إلى المحتوى");
    document.title = `${t(...TITLES[S.view])} | ${t("AI Assistant redesign (DEMO)", "إعادة تصميم المساعد (نموذج)")}`;
    const sticky = S.view === "diagnose" && S.diag.step === "result";
    document.body.classList.toggle("has-sticky", sticky);
    if (focus) {
      const h = $("#app [data-focus]");
      if (h) h.focus({ preventScroll: true });
      window.scrollTo({ top: 0 });
    } else if (fk) { const el = $(`[data-fk="${fk}"]`); if (el) el.focus({ preventScroll: true }); }
    else if (aid && ["chatInput", "askInput", "plantName", "orderNo", "prodQ"].includes(aid)) { const el = document.getElementById(aid); if (el) { el.focus({ preventScroll: true }); const v = el.value; el.value = ""; el.value = v; } }
  }

  function go(view, focus = true) {
    clearTimersIfLeaving(view);
    S.view = view; S.menu = false;
    if (location.hash.slice(1) !== view) { S.pendingFocus = focus; location.hash = view; } else render(focus);
  }
  function clearTimersIfLeaving(view) { if (view !== "diagnose" && S.diag.step === "loading") { S.diag.step = "photo"; clearTimers(); } }
  window.addEventListener("hashchange", () => { const v = location.hash.slice(1); S.view = VIEWS.includes(v) ? v : "home"; S.menu = false; render(S.pendingFocus !== false); S.pendingFocus = undefined; });

  /* toasts */
  function toast(msg, undo) {
    const el = document.createElement("div"); el.className = "toast";
    el.innerHTML = `<span>${esc(msg)}</span>${undo ? `<button type="button">${t("Undo", "تراجع")}</button>` : ""}`;
    if (undo) el.querySelector("button").addEventListener("click", () => { undo(); el.remove(); });
    $("#toasts").append(el); setTimeout(() => el.remove(), 4800);
  }

  /* diagnose flow */
  function resetDiag() { clearTimers(); S.diag = { step: "photo", photo: null, photoName: "", signs: [], plant: "", progress: 0, done: [], saved: false, err: "", errKind: "photo", upErr: "" }; }
  function startDiag() {
    clearTimers(); S.diag.step = "loading"; S.diag.progress = 0; render(true);
    [1, 2, 3].forEach((n, i) => later(() => { S.diag.progress = n; render(false); }, 1100 * (i + 1)));
    later(() => { if (S.offline) { S.diag.step = "error"; S.diag.errKind = "offline"; } else { S.diag.step = "result"; } render(true); }, 4700);
  }
  const SAMPLE = () => svgUrl(samplePhotoSvg());
  function readFile(file, done) {
    if (!file) return;
    if (!file.type.startsWith("image/")) { S.diag.upErr = t("That file is not a photo. Please choose a JPG, PNG or WebP image.", "هذا الملف مش صورة. اختر صورة JPG أو PNG أو WebP."); render(false); return; }
    if (file.size > 8 * 1024 * 1024) { S.diag.upErr = t("That photo is larger than 8 MB. Please choose a smaller one.", "الصورة أكبر من 8 ميغا. اختر وحدة أصغر."); render(false); return; }
    const r = new FileReader(); r.onload = () => done(String(r.result), file.name); r.readAsDataURL(file);
  }

  function addPlantFrom(species, art, every, nick, last, fromDiag) {
    const id = ++S.plants.addedId;
    S.plants.list.push({ id, nick: nick || species, species, art, every, last: last || 0, photoEvery: 7, lastPhoto: 0, photos: [{ ago: 0, sick: false, en: fromDiag ? "From your diagnosis" : "First photo", ar: fromDiag ? "من التشخيص" : "أول صورة", src: fromDiag && S.diag.photo ? S.diag.photo : undefined }] });
    return id;
  }

  /* ====================== events ====================== */
  document.addEventListener("click", (e) => {
    const a = e.target.closest("[data-action]"); if (!a) return;
    const act = a.dataset.action, id = Number(a.dataset.id);
    const P = (i) => S.plants.list.find((p) => p.id === i);
    switch (act) {
      case "nav": e.preventDefault(); go(a.dataset.view); break;
      case "demo-link": e.preventDefault(); toast(t("Demo preview: this link is switched off.", "نموذج تجريبي: هذا الرابط غير مفعّل."), null); break;
      case "lang": S.lang = a.dataset.l; render(false); break;
      case "theme": S.theme = S.theme === "dark" ? "light" : "dark"; render(false); break;
      case "menu": S.menu = !S.menu; render(false); $("[data-action=menu]")?.focus(); break;
      case "panel": S.panel = !S.panel; render(false); (S.panel ? $("#demoPanel .pill-btn") : $(".demo-fab"))?.focus(); break;
      case "toast": toast(t(a.dataset.en, a.dataset.ar)); break;
      case "reset": clearTimers(); S.diag = { step: "photo", photo: null, photoName: "", signs: [], plant: "", progress: 0, done: [], saved: false, err: "", errKind: "photo", upErr: "" }; S.sug = { q: 0, a: { light: null, time: null, pets: null, size: null }, status: "asking", mode: "cards", nomatch: false }; S.plants.list = makePlants(); S.plants.open = []; S.chat = { tab: "chat", msgs: [], status: "idle", photo: null, draft: "", lastQ: "", failed: false }; S.offline = false; S.order = { value: "", status: "idle" }; S.prod = { q: "", status: "idle" }; S.panel = false; go("home"); break;
      case "demo-state": S.panel = false; demoState(a.dataset.s); break;
      /* diagnose */
      case "sample-photo": S.diag.photo = SAMPLE(); S.diag.photoName = t("sample-leaf.jpg (demo)", "ورقة-تجريبية.jpg (نموذج)"); S.diag.upErr = ""; render(false); $("[data-focus-btn]")?.focus(); break;
      case "remove-photo": S.diag.photo = null; render(false); break;
      case "to-details": S.diag.step = "details"; render(true); break;
      case "diag-describe": S.diag.step = "details"; S.diag.photo = null; render(true); break;
      case "diag-back": S.diag.step = "photo"; render(true); break;
      case "plant-chip": S.diag.plant = a.dataset.n; $("#plantName").value = a.dataset.n; break;
      case "diag-cancel": clearTimers(); S.diag.step = "details"; render(true); break;
      case "diag-restart": resetDiag(); render(true); break;
      case "diag-retry": S.offline = false; startDiag(); break;
      case "save-plant": { const sp = (S.diag.plant || "Monstera"); const idx = SPECIES.findIndex((s) => s[0].toLowerCase() === sp.toLowerCase()); S.diag.saved = true; addPlantFrom(sp, idx >= 0 ? SPECIES[idx][3] : "monstera", idx >= 0 ? SPECIES[idx][2] : 7, sp, 0, true); render(false); toast(t("Saved to My plants.", "انحفظت بنباتاتي.")); break; }
      case "followup": S.chat.draft = t("I have a question about my plant diagnosis: ", "عندي سؤال عن تشخيص نبتتي: "); S.chat.tab = "chat"; go("chat"); setTimeout(() => $("#chatInput")?.focus(), 60); break;
      /* suggest */
      case "sug-back": S.sug.q = Math.max(0, S.sug.q - 1); render(true); break;
      case "sug-edit": S.sug.q = Number(a.dataset.q); S.sug.status = "asking"; render(true); break;
      case "sug-restart": S.sug = { q: 0, a: { light: null, time: null, pets: null, size: null }, status: "asking", mode: "cards", nomatch: false }; render(true); break;
      case "sug-mode": S.sug.mode = a.dataset.mode; render(false); break;
      case "sug-find": findPlants(); break;
      case "sug-cart": { const p = CATALOG.find((x) => x.id === a.dataset.id); toast(t(`Demo: ${p.en} added to cart`, `تجريبي: أُضيفت ${p.ar} للسلة`)); break; }
      case "sug-save": { const p = CATALOG.find((x) => x.id === a.dataset.id); addPlantFrom(p.en, p.art, Math.min(p.water[0], 14), p.en, 0); a.disabled = true; a.innerHTML = I("check") + t("Saved to my plants", "انحفظت بنباتاتي"); toast(t(`${p.en} added to My plants`, `أُضيفت ${p.ar} إلى نباتاتي`)); break; }
      /* plants */
      case "water": { const p = P(id); p.prevLast = p.last; p.last = 0; render(false); toast(t(`${p.nick} watered. Next: ${dueText(p.every).toLowerCase()}.`, `سُقيت ${p.nick}. الجاية: ${dueText(p.every)}.`), () => { p.last = p.prevLast; render(false); }); break; }
      case "unwater": { const p = P(id); p.last = p.prevLast ?? 3; render(false); break; }
      case "tl": { const i = S.plants.open.indexOf(id); i >= 0 ? S.plants.open.splice(i, 1) : S.plants.open.push(id); render(false); break; }
      case "remove": { const i = S.plants.list.findIndex((p) => p.id === id); const [p] = S.plants.list.splice(i, 1); render(true); toast(t(`${p.nick} removed.`, `تم حذف ${p.nick}.`), () => { S.plants.list.splice(i, 0, p); render(false); }); break; }
      case "add-open": openAdd(); break;
      case "add-cancel": $("#addDialog").close(); break;
      case "add-species": { const s = SPECIES[Number(a.dataset.i)]; $("#addName").value = t(s[0], s[1]); const o = $("#addEvery"); o.dataset.v = s[2]; o.textContent = t(`${s[2]} days`, `${s[2]} أيام`); $("#addName").dataset.art = s[3]; $("#addName").dataset.idx = a.dataset.i; $("#addErr").hidden = true; break; }
      case "add-step": { const o = $("#addEvery"); const v = Math.min(30, Math.max(1, Number(o.dataset.v) + Number(a.dataset.d))); o.dataset.v = v; o.textContent = t(`${v} ${v === 1 ? "day" : "days"}`, `${v} ${v <= 10 ? "أيام" : "يوماً"}`); break; }
      /* chat */
      case "starter": S.ask.value = a.dataset.q; ask(a.dataset.q, true); break;
      case "starter-chat": ask(a.dataset.q, false); render(false, true); break;
      case "chat-new": S.chat.msgs = []; S.chat.failed = false; S.chat.status = "idle"; clearTimers(); render(false); break;
      case "chat-retry": S.chat.failed = false; respond(S.chat.lastQ); break;
      case "chat-photo-remove": S.chat.photo = null; render(false); break;
      case "help-tab": S.chat.tab = a.dataset.tab; if (S.view !== "chat") go("chat"); else render(true); break;
      case "prod-chip": S.prod = { q: a.dataset.q, status: "done" }; render(false); break;
      case "near-loc": S.near.shown = true; render(false); toast(t("Demo: showing sample places near Amman.", "تجريبي: عرض أماكن تجريبية قرب عمّان.")); break;
    }
  });

  function findPlants() { S.sug.status = "loading"; render(true); later(() => { S.sug.status = S.offline ? "error" : "results"; render(true); }, 1800); }

  document.addEventListener("change", (e) => {
    const el = e.target;
    if (el.dataset.input === "photo") { const f = el.files[0]; el.value = ""; readFile(f, (url, name) => { S.diag.photo = url; S.diag.photoName = name; S.diag.upErr = ""; render(false); $("[data-focus-btn]")?.focus(); }); }
    else if (el.dataset.input === "plant-photo") { const f = el.files[0]; const p = S.plants.list.find((x) => x.id === Number(el.dataset.id)); el.value = ""; readFile(f, (url) => { p.photos.push({ ago: 0, src: url, note: t("Added just now", "أُضيفت الآن") }); p.lastPhoto = 0; if (!S.plants.open.includes(p.id)) S.plants.open.push(p.id); render(false); toast(t(`Photo added to ${p.nick}'s timeline.`, `أُضيفت الصورة لجدول ${p.nick}.`)); }); S.diag.upErr = ""; }
    else if (el.dataset.input === "chat-photo") { const f = el.files[0]; el.value = ""; readFile(f, (url) => { S.chat.photo = url; render(false); $("#chatInput")?.focus(); }); }
    else if (el.dataset.sign) { const k = el.dataset.sign, i = S.diag.signs.indexOf(k); i >= 0 ? S.diag.signs.splice(i, 1) : S.diag.signs.push(k); $("#signTags").innerHTML = signTags(); }
    else if (el.dataset.task) { const i = S.diag.done.indexOf(el.dataset.task); i >= 0 ? S.diag.done.splice(i, 1) : S.diag.done.push(el.dataset.task); $("#planCount").textContent = t(`${S.diag.done.length} of ${planCount()} done`, `${S.diag.done.length} من ${planCount()} تمّت`); }
    else if (el.dataset.q) { S.sug.a[el.dataset.q] = el.value; const n = $("#sugNext"); if (n) n.disabled = false; }
    else if (el.dataset.set) { const k = el.dataset.set; if (k === "offline") { S.offline = el.checked; render(false); } else S.set[k] = el.type === "checkbox" ? el.checked : el.value; }
  });
  document.addEventListener("input", (e) => {
    const el = e.target;
    if (el.id === "askInput") { S.ask.value = el.value; if (S.ask.error) { S.ask.error = ""; el.removeAttribute("aria-invalid"); $("#askErr").hidden = true; } }
    else if (el.id === "chatInput") S.chat.draft = el.value;
    else if (el.dataset.input === "plant") S.diag.plant = el.value;
    else if (el.id === "orderNo") S.order.value = el.value;
    else if (el.id === "prodQ") S.prod.q = el.value;
    else if (el.id === "addName") $("#addErr").hidden = true;
  });
  document.addEventListener("submit", (e) => {
    const f = e.target.closest("form[data-form]"); if (!f) return;
    const kind = f.dataset.form;
    if (kind === "add") { e.preventDefault(); addSubmit(); return; }
    e.preventDefault();
    if (kind === "ask") { if (!S.ask.value.trim()) { S.ask.error = t("Type a question first, or tap one of the ideas below.", "اكتب سؤال أولاً، أو اضغط على إحدى الأفكار تحت."); render(false); $("#askInput").focus(); return; } ask(S.ask.value, true); }
    else if (kind === "chat") { const v = S.chat.draft.trim(); if (!v && !S.chat.photo) return; ask(v || t("Here is a photo of my plant.", "هاي صورة نبتتي."), false); render(false); $("#chatInput")?.focus(); const log = $("#chatLog"); if (log) log.scrollTop = log.scrollHeight; }
    else if (kind === "diag-details") startDiag();
    else if (kind === "sug-next") { if (S.sug.q < 3) { S.sug.q++; render(true); } else findPlants(); }
    else if (kind === "order") { const v = S.order.value.trim().toUpperCase(); S.order.value = v; S.order.status = /^AG-?10482$/.test(v) ? "found" : "error"; if (S.order.status === "found") S.order.value = "AG-10482"; render(false); $("#hp [data-focus]")?.focus({ preventScroll: true }); }
    else if (kind === "prod") { S.prod.status = "done"; render(false); $("#hp [data-focus]")?.focus({ preventScroll: true }); }
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && S.panel) { S.panel = false; render(false); $(".demo-fab")?.focus(); }
    if (e.key === "Escape" && S.menu) { S.menu = false; render(false); }
    const tab = e.target.closest && e.target.closest('[role="tab"]');
    if (tab && (e.key === "ArrowRight" || e.key === "ArrowLeft")) {
      const tabs = $$('[role="tab"]'), i = tabs.indexOf(tab), rtl = S.lang === "ar";
      const n = tabs[(i + (((e.key === "ArrowRight") !== rtl) ? 1 : -1) + tabs.length) % tabs.length];
      S.chat.tab = n.dataset.tab; render(false); $(`#ht-${S.chat.tab}`).focus(); e.preventDefault();
    }
  });
  /* drag and drop onto the photo zone */
  ["dragover", "dragleave", "drop"].forEach((ev) => document.addEventListener(ev, (e) => {
    const z = e.target.closest && e.target.closest("#dropzone"); if (!z) return;
    e.preventDefault();
    if (ev === "dragover") z.classList.add("is-drag"); else z.classList.remove("is-drag");
    if (ev === "drop") readFile(e.dataTransfer.files[0], (url, name) => { S.diag.photo = url; S.diag.photoName = name; S.diag.upErr = ""; render(false); });
  }));

  /* add-a-plant dialog */
  function openAdd(preset) {
    const d = $("#addDialog"); d.innerHTML = addDialogHtml(preset);
    d.showModal(); $("#addTitle").focus();
  }
  function addSubmit() {
    const name = $("#addName"), v = name.value.trim();
    if (!v) { $("#addErr").hidden = false; name.setAttribute("aria-invalid", "true"); name.focus(); return; }
    const idx = name.dataset.idx !== undefined ? Number(name.dataset.idx) : SPECIES.findIndex((s) => [s[0], s[1]].some((x) => x.toLowerCase() === v.toLowerCase()));
    const sp = SPECIES[idx];
    const nick = $("#addNick").value.trim();
    const every = Number($("#addEvery").dataset.v);
    const last = Number(($("input[name=lastW]:checked") || {}).value || 0);
    addPlantFrom(sp ? t(sp[0], sp[1]) : v, sp ? sp[3] : "zz", every, nick || v, last);
    $("#addDialog").close(); S.plants.open = []; render(false); toast(t(`${nick || v} added. We will remind you in time.`, `أُضيفت ${nick || v}. رح نذكّرك بالوقت المناسب.`));
  }
  $("#addDialog").addEventListener("click", (e) => { if (e.target === e.currentTarget) e.currentTarget.close(); });

  /* ====================== demo states ====================== */
  function demoState(s) {
    clearTimers();
    const sample = () => { S.diag.photo = SAMPLE(); S.diag.photoName = "sample-leaf.jpg"; };
    const sugDone = () => { S.sug.a = { light: "low", time: "little", pets: "yes", size: "mid" }; S.sug.q = 3; S.sug.nomatch = false; };
    switch (s) {
      case "home": go("home"); break;
      case "diag-photo": resetDiag(); go("diagnose"); break;
      case "diag-details": resetDiag(); sample(); S.diag.step = "details"; S.diag.signs = ["yellow", "wilt"]; S.diag.plant = "Monstera"; go("diagnose"); break;
      case "diag-loading": resetDiag(); sample(); S.diag.signs = ["yellow"]; S.view = "diagnose"; location.hash = "diagnose"; startDiag(); break;
      case "diag-result": resetDiag(); sample(); S.diag.signs = ["yellow", "wilt"]; S.diag.step = "result"; go("diagnose"); break;
      case "diag-error": resetDiag(); sample(); S.diag.step = "error"; S.diag.errKind = "photo"; go("diagnose"); break;
      case "diag-offline": resetDiag(); sample(); S.diag.step = "error"; S.diag.errKind = "offline"; go("diagnose"); break;
      case "sug-q1": S.sug = { q: 0, a: { light: null, time: null, pets: null, size: null }, status: "asking", mode: "cards", nomatch: false }; go("suggest"); break;
      case "sug-loading": sugDone(); S.view = "suggest"; location.hash = "suggest"; findPlants(); break;
      case "sug-results": sugDone(); S.sug.status = "results"; S.sug.mode = "cards"; go("suggest"); break;
      case "sug-compare": sugDone(); S.sug.status = "results"; S.sug.mode = "table"; go("suggest"); break;
      case "sug-nomatch": sugDone(); S.sug.status = "results"; S.sug.nomatch = true; go("suggest"); break;
      case "plants-list": S.plants.list = makePlants(); go("plants"); break;
      case "plants-empty": S.plants.list = []; go("plants"); break;
      case "plants-add": go("plants"); setTimeout(() => openAdd("Pothos"), 80); break;
      case "chat-welcome": S.chat = { tab: "chat", msgs: [], status: "idle", photo: null, draft: "", lastQ: "", failed: false }; go("chat"); break;
      case "chat-convo": S.chat = { tab: "chat", msgs: [{ role: "bot", greet: true, time: nowT() }, { role: "me", text: "مرحبا", time: nowT() }, { role: "bot", blocks: [{ p: "أهلاً فيك! كيف بقدر أساعدك اليوم؟" }, { p: "ممكن تسألني عن العناية بنبتة، أو تختار فكرة من الأسفل." }], time: nowT() }, { role: "me", text: "ليمون", time: nowT() }, { role: "bot", ...replyFor("ليمون"), time: nowT() }], status: "idle", photo: null, draft: "", lastQ: "ليمون", failed: false }; S.lang = "ar"; go("chat"); break;
      case "chat-error": S.chat = { tab: "chat", msgs: [{ role: "bot", greet: true, time: nowT() }, { role: "me", text: t("How often should I water a Monstera in winter?", "كم مرة أسقي المونستيرا بالشتاء؟"), time: nowT() }], status: "idle", photo: null, draft: "", lastQ: "water", failed: true }; go("chat"); break;
      case "order-found": S.chat.tab = "order"; S.order = { value: "AG-10482", status: "found" }; go("chat"); break;
      case "order-missing": S.chat.tab = "order"; S.order = { value: "AG-99999", status: "error" }; go("chat"); break;
      case "prod-results": S.chat.tab = "products"; S.prod = { q: "fertiliser", status: "done" }; go("chat"); break;
      case "near": S.chat.tab = "nearby"; S.near.shown = true; go("chat"); break;
    }
  }

  /* boot */
  const h = location.hash.slice(1);
  S.view = VIEWS.includes(h) ? h : "home";
  if (!VIEWS.includes(h)) history.replaceState(null, "", "#home");
  render(false);
})();
