/* AI assistant hub: the start screen, "a plant for your space", "my plants" and routing between
   the tools. Diagnosis lives in ai-assistant.js; this file only switches to it.
   Markup/illustrations come from ai-art.js (window.rdArt); styling from ai-redesign.css. */
(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const root = $("#rdRoot");
  const home = $("#hubHome"), bar = $("#hubBar"), recView = $("#hubRecommend"),
    plantsView = $("#hubPlants"), diagView = $("#viewDiagnose"), helpView = $("#aiHelp"), mobileBar = $("#hubMobileBar");
  if (!home || !window.rdArt) return;
  const A = window.rdArt, I = A.icon;

  const isAr = () => document.documentElement.lang === "ar";
  const t = (en, ar) => (isAr() ? ar : en);
  const esc = (v) => String(v ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  const money = (v) => "$" + Number(v || 0).toFixed(2);

  const state = {
    view: "", sub: "", step: 0, light: null, care: null, results: null, saved: new Set(), plants: null, room: "", q: "", sort: "due", day: null, careOpen: new Set(), photos: {}, shop: null,
    loading: false, roomPhoto: null, error: "", recError: "", askError: "", open: new Set(), busy: new Set(),
  };
  const signedIn = () => Boolean(localStorage.getItem("agrismartSession"));
  const requireLogin = (what) => !window.AgrismartAuth || window.AgrismartAuth.requireLogin(what);

  // Icons in the static markup are filled in here so the cshtml stays readable.
  function injectIcons(scope = root) {
    $$("[data-rd-icon]", scope).forEach((el) => {
      if (el.dataset.rdDone) return;
      el.dataset.rdDone = "1";
      el.insertAdjacentHTML("afterbegin", I(el.dataset.rdIcon, el.hasAttribute("data-flip") ? "flip" : ""));
    });
  }

  /* ───────── toasts ───────── */
  const toasts = document.createElement("div");
  toasts.className = "toasts"; toasts.id = "rdToasts"; toasts.setAttribute("role", "status"); toasts.setAttribute("aria-live", "polite");
  root.append(toasts);
  function toast(message) {
    const el = document.createElement("div");
    el.className = "toast"; el.textContent = message;
    toasts.append(el);
    setTimeout(() => el.remove(), 4800);
  }

  async function api(path, options = {}) {
    const response = await fetch("/api/plants/" + path, {
      ...options,
      headers: { accept: "application/json", ...(options.body ? { "content-type": "application/json" } : {}) },
    });
    if (response.status === 401) {
      localStorage.removeItem("agrismartSession");
      requireLogin("my plants");
      throw new Error(t("Please sign in to continue.", "سجّل الدخول للمتابعة."));
    }
    if (response.status === 429) throw new Error(t("Too many requests. Wait a minute.", "طلبات كثيرة. انتظر دقيقة."));
    const data = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(data.message || t("Something went wrong.", "حدث خطأ ما."));
    return data;
  }

  // Photos are resized in the browser so any phone photo works (the API accepts about 900 KB).
  async function readPhoto(file) {
    if (!file) throw new Error("");
    let small;
    try { small = await A.shrinkImage(file); }
    catch { throw new Error(t("Please choose a photo (JPG, PNG or WebP).", "اختر صورة (JPG أو PNG أو WebP).")); }
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result));
      reader.onerror = () => reject(new Error(t("The photo could not be read.", "تعذرت قراءة الصورة.")));
      reader.readAsDataURL(small);
    });
  }

  /* ───────── preferences kept per user (reminders, skipped days) ───────── */
  const PREFS_KEY = "agrismartPlantPrefs";
  let prefsCache = null;
  const readPrefs = () => {
    let stored = {};
    try { stored = window.AgrismartAuth?.readUserData(PREFS_KEY, {}) || {}; } catch { /* no storage */ }
    return { notify: false, snooze: {}, notified: "", ...stored };
  };
  const prefs = () => (prefsCache ||= readPrefs());
  const savePrefs = (next) => {
    prefsCache = next;
    try { window.AgrismartAuth?.writeUserData(PREFS_KEY, next); } catch { /* storage is optional */ }
  };

  /* ───────── watering and feeding dates ───────── */
  const DAY = 86400000;
  const FEED_EVERY = 30;
  const startOfDay = (d) => new Date(d.getFullYear(), d.getMonth(), d.getDate());
  const today = () => startOfDay(new Date());
  const dayKey = (d) => `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
  const fmtDate = (v) => new Date(v).toLocaleDateString(isAr() ? "ar-JO" : "en-GB", { day: "numeric", month: "short" });
  function dueIn(p) {
    let n = 0;
    if (p.lastWateredAt) {
      const next = startOfDay(new Date(p.lastWateredAt));
      next.setDate(next.getDate() + p.everyDays);
      n = Math.max(0, Math.round((next - today()) / DAY));
    }
    // "Skip a day" (rain, a day away) pushes a due plant to the day it was moved to.
    const until = prefs().snooze[p.id];
    if (n === 0 && until && until > today().getTime()) n = Math.round((until - today().getTime()) / DAY);
    return n;
  }
  const sinceWatered = (p) => (p.lastWateredAt ? Math.max(0, Math.round((today() - startOfDay(new Date(p.lastWateredAt))) / DAY)) : null);
  const wateredToday = (p) => sinceWatered(p) === 0;
  const dueText = (n) =>
    n === 0 ? t("Water today", "اسقِها اليوم")
      : n === 1 ? t("Water tomorrow", "اسقِها غداً")
        : n === 2 ? t("Water in 2 days", "اسقِها بعد يومين")
          : t(`Water in ${n} days`, `اسقِها بعد ${n} ${n <= 10 ? "أيام" : "يوماً"}`);
  const agoText = (n) =>
    n === 0 ? t("today", "اليوم") : n === 1 ? t("yesterday", "أمس") : n === 2 ? t("2 days ago", "قبل يومين")
      : t(`${n} days ago`, `قبل ${n} ${n <= 10 ? "أيام" : "يوماً"}`);
  const inDays = (n) => (n === 0 ? t("today", "اليوم") : n === 1 ? t("tomorrow", "غداً") : t(`in ${n} days`, `بعد ${n} ${n <= 10 ? "أيام" : "يوماً"}`));
  const resting = () => [11, 0, 1].includes(new Date().getMonth()); // Dec to Feb: plants rest, no feeding
  const lastCare = (p, kind) => { const c = (p.care || []).find((x) => x.kind === kind); return c ? new Date(c.at) : null; };
  // Days until the next feeding, or null while the plants are resting for winter.
  function fertIn(p) {
    if (resting()) return null;
    const next = startOfDay(lastCare(p, "fertilize") || new Date(p.createdAt || Date.now()));
    next.setDate(next.getDate() + FEED_EVERY);
    return Math.max(0, Math.round((next - today()) / DAY));
  }
  const artFor = (p) => {
    const s = `${p.species} ${p.nickname}`.toLowerCase();
    return /monstera|مونستيرا/.test(s) ? "monstera" : /pothos|بوتس/.test(s) ? "pothos" : /snake|ثعبان|sansev/.test(s) ? "snake"
      : /spider|عنكبوت/.test(s) ? "spider" : /palm|نخيل/.test(s) ? "palm" : /lily|زنبق|aspidistra|حديد/.test(s) ? "aspidistra" : "zz";
  };

  /* ───────── rooms, streak, season ───────── */
  const ROOMS = [["Living room", "الصالون"], ["Bedroom", "غرفة النوم"], ["Kitchen", "المطبخ"], ["Balcony", "البلكونة"], ["Office", "المكتب"], ["Garden", "الحديقة"]];
  const roomKey = (r) => ROOMS.find((x) => x[0] === r || x[1] === r)?.[0] || r;
  const roomLabel = (r) => { const m = ROOMS.find((x) => x[0] === r || x[1] === r); return m ? t(m[0], m[1]) : r; };

  // Days in a row with at least one watering (today may still be open, so yesterday keeps it alive).
  function streakOf(plants) {
    const days = new Set();
    plants.forEach((p) => (p.waters || []).forEach((w) => days.add(dayKey(new Date(w)))));
    const d = today();
    if (!days.has(dayKey(d))) d.setDate(d.getDate() - 1);
    let streak = 0;
    while (days.has(dayKey(d))) { streak++; d.setDate(d.getDate() - 1); }
    const times = [...days].map((k) => { const [y, m, dd] = k.split("-").map(Number); return new Date(y, m - 1, dd).getTime(); }).sort((a, b) => a - b);
    let best = 0, run = 0, prev = null;
    for (const ms of times) { run = prev !== null && Math.round((ms - prev) / DAY) === 1 ? run + 1 : 1; best = Math.max(best, run); prev = ms; }
    return { streak, best };
  }
  // The account page turns this into the "Steady hand" badge.
  function saveStreak(plants) {
    try {
      const now = streakOf(plants), old = window.AgrismartAuth.readUserData("agrismartPlantStreak", {}) || {};
      const best = Math.max(now.best, Number(old.best) || 0);
      if (best !== old.best || now.streak !== old.streak) window.AgrismartAuth.writeUserData("agrismartPlantStreak", { streak: now.streak, best });
    } catch { /* the badge is optional */ }
  }

  function seasonTip() {
    const m = new Date().getMonth();
    if (m === 11 || m <= 1) return { ico: "moon", en: "Winter: plants grow slowly. Water a little less, keep them away from cold glass and heaters, and skip feeding until spring.", ar: "الشتاء: النباتات بتنمو ببطء. قلّل السقاية شوي، أبعدها عن الزجاج البارد والمدافئ، وأوقف التسميد لحد الربيع." };
    if (m <= 4) return { ico: "sprout", en: "Spring: growth is starting again. It is a good time to repot and to feed your plants once a month.", ar: "الربيع: النمو بيرجع يبدأ. وقت مناسب لتغيير الأصيص وتسميد نباتاتك مرة بالشهر." };
    if (m <= 8) return { ico: "sun", en: "Summer heat: water early in the morning or in the evening, move plants out of the hot afternoon sun, and check the soil more often.", ar: "حر الصيف: اسقِ بالصبح الباكر أو بالمسا، أبعد النباتات عن شمس الظهيرة، وافحص التربة أكثر." };
    return { ico: "leaf", en: "Autumn: slow down feeding and bring plants in before the cold nights start.", ar: "الخريف: خفّف التسميد وأدخل النباتات قبل ما تبدأ الليالي الباردة." };
  }

  /* ───────── reminders (browser notifications, shown while the site is open) ───────── */
  const canNotify = () => "Notification" in window;
  function maybeNotify(plants) {
    try {
      if (!canNotify() || Notification.permission !== "granted") return;
      const pf = prefs();
      if (!pf.notify || pf.notified === dayKey(new Date())) return;
      const water = plants.filter((p) => dueIn(p) === 0 && !wateredToday(p));
      const feed = plants.filter((p) => fertIn(p) === 0);
      if (!water.length && !feed.length) return;
      const names = (l) => l.slice(0, 3).map((p) => p.nickname).join(", ") + (l.length > 3 ? "…" : "");
      const parts = [];
      if (water.length) parts.push(t(`Water: ${names(water)}`, `للسقاية: ${names(water)}`));
      if (feed.length) parts.push(t(`Feed: ${names(feed)}`, `للتسميد: ${names(feed)}`));
      new Notification(t("Your plants need you", "نباتاتك بتحتاجك"), { body: parts.join(" · ") });
      savePrefs({ ...pf, notified: dayKey(new Date()) });
    } catch { /* some browsers only allow notifications from a service worker */ }
  }
  setInterval(() => { if (state.plants && signedIn()) maybeNotify(state.plants); }, 30 * 60000);

  async function loadPlants() {
    if (!signedIn()) { state.plants = null; return render(); }
    prefsCache = null;
    try {
      state.plants = (await api("mine")).plants;
      state.error = "";
      saveStreak(state.plants);
      maybeNotify(state.plants);
    } catch (e) {
      state.plants = null;
      state.error = e.message;
    }
    render();
  }

  // Care supplies from the real catalogue, loaded the first time a care panel opens.
  async function ensureShop() {
    if (state.shop !== null) return;
    state.shop = false;
    try {
      const list = await (await fetch("/api/database/products", { headers: { accept: "application/json" } })).json();
      const live = (list || []).filter((x) => (x.stock ?? 1) > 0);
      const fert = live.filter((x) => /fertiliz|seed/i.test(x.category) && /fertiliz|feed|food|plant/i.test(x.name));
      const pots = live.filter((x) => /pot/i.test(x.category) && /pot|planter/i.test(x.name));
      const fix = (x) => x && { ...x, image: x.image && !/^(https?:|data:|\/)/.test(x.image) ? "/" + x.image : x.image };
      const prot = live.filter((x) => /protection/i.test(x.category));
      state.shop = { fert: fix(fert.find((x) => /balanced|indoor|organic/i.test(x.name)) || fert[0]), pot: fix(pots[0]), prot: fix(prot.find((x) => /neem/i.test(x.name)) || prot[0]) };
    } catch { state.shop = false; }
    render();
  }

  async function loadPhotos(id) {
    if (state.photos[id]) return;
    try { state.photos[id] = (await api(`mine/${id}/photos`)).photos; } catch { state.photos[id] = []; }
    render();
  }

  /* ───────── AI suggestions ───────── */
  let asking = 0;
  const resetAdvice = () => { asking++; state.results = null; state.loading = false; state.recError = ""; };
  async function askAi() {
    if (!requireLogin("Agrismart AI")) return;
    const mine = ++asking;
    state.loading = true; state.results = null; state.recError = "";
    render();
    try {
      const data = await api("recommend-ai", { method: "POST", body: JSON.stringify({ light: state.light, care: state.care, dataUrl: state.roomPhoto, language: isAr() ? "ar" : "en" }) });
      if (mine !== asking) return;
      state.results = data.results;
    } catch (e) {
      if (mine !== asking) return;
      // Without the AI, fall back to the catalog rules and say so.
      const data = await api(`recommend?light=${state.light}&care=${state.care}`).catch(() => null);
      state.results = data ? data.results : [];
      state.recError = e.message + (data ? " " + t("These picks are from the store's rules, not the AI.", "هذه الاقتراحات من قواعد المتجر وليست من الذكاء.") : "");
      if (!data) state.results = null, state.recFailed = true;
    }
    state.loading = false;
    render(true);
  }

  /* ───────── templates ───────── */
  const fieldChoice = (name, value, ico, label, desc, checked) =>
    `<label class="opt"><input type="radio" name="${name}" value="${value}" data-pick="${name}" ${checked ? "checked" : ""}><span class="box"><span class="o-ico">${I(ico)}</span><b>${label}</b><small>${desc}</small></span><span class="tick">${I("check")}</span></label>`;

  const STARTERS = [
    ["How often should I water a Monstera in winter?", "كم مرة أسقي المونستيرا بالشتاء؟"],
    ["Why are my plant's leaves turning yellow?", "ليش أوراق نبتتي عم تصفرّ؟"],
    ["Which plants are safe for cats?", "أي النباتات آمنة للقطط؟"],
  ];

  function homeHtml() {
    const plants = state.plants;
    const due = (plants || []).filter((p) => dueIn(p) === 0).length;
    const note = !signedIn() ? `<li>${I("user")}${t("Sign in to keep your plants", "سجّل الدخول لتحفظ نباتاتك")}</li>`
      : plants && !plants.length ? `<li>${I("plus")}${t("Add your first plant", "أضف أول نبتة")}</li>`
        : plants ? `<li class="${due ? "is-alert" : ""}">${I("drop")}${due ? (due === 1 ? t("1 plant to water today", "نبتة تحتاج سقاية اليوم") : t(`${due} plants to water today`, `${due} نباتات تحتاج سقاية اليوم`)) : t("All watered, nice work", "كلها مسقية، أحسنت")}</li>` : "";
    const card = (c, scene, tag, title, desc, meta, cta, href) => `<article class="tool-card tool-card--${c}">
  <div class="tool-art">${A.sceneArt(scene)}</div>
  <div class="tool-body"><span class="tag">${tag}</span><h2>${title}</h2><p>${desc}</p><ul class="meta">${meta}</ul></div>
  <div class="tool-cta"><a class="btn btn--block" href="${href}">${cta}${I("arrow", "flip")}</a></div></article>`;
    return `<header class="home-hero"><span class="eyebrow">${I("leaf")}${t("Your plant helper", "مساعد نباتاتك")}</span>
<h1 id="hubTitle" tabindex="-1" data-focus>${t('What would you like to <span class="accent-word">do</span> today?', 'شو بدك <span class="accent-word">تعمل</span> اليوم؟')}</h1>
<p>${t("Pick the one that fits. Each takes about a minute, and you can switch at any time.", "اختر الأنسب إلك. كل أداة بتاخد حوالي دقيقة، وبتقدر تبدّل بينهم بأي وقت.")}</p></header>
<div class="tools">
${card("diag", "diag", t("Something looks wrong?", "في شي مش مظبوط؟"), t("Diagnose my plant", "شخّص نبتتي"), t("Send a photo of the leaves. You will get the likely causes and a simple step-by-step plan.", "ارفع صورة لأوراق النبتة، وبتحصل على الأسباب المحتملة وخطة بسيطة خطوة بخطوة."),
      `<li>${I("clock")}${t("About 1 minute", "حوالي دقيقة")}</li><li>${I("camera")}${t("1 photo", "صورة وحدة")}</li>`, t("Start diagnosis", "ابدأ التشخيص"), "#diagnose")}
${card("sug", "sug", t("Not sure what to grow?", "مش عارف شو تزرع؟"), t("Suggest a plant", "رشّحلي نبتة"), t("Tell us about your light and your time. We will suggest plants from our shop that will be happy there.", "خبّرنا عن الإضاءة ووقتك، وبنقترح عليك نباتات من متجرنا بترتاح عندك."),
      `<li>${I("sliders")}${t("2 quick questions", "سؤالان سريعان")}</li><li>${I("clock")}${t("30 seconds", "30 ثانية")}</li>`, t("Find my plant", "ابحث عن نبتتي"), "#recommend")}
${card("plants", "plants", t("Keep them thriving", "خلّيهم بأحسن حال"), t("My plants", "نباتاتي"), t("Add your plants, see when each needs water, and keep photos to watch how they recover.", "أضف نباتاتك، وشوف متى تحتاج كل وحدة ماي، واحفظ صوراً لتتابع تعافيها."),
      note, t("Open my plants", "افتح نباتاتي"), "#plants")}
</div>
<section class="ask" aria-labelledby="askH">
  <h2 id="askH">${I("chat")}${t("Not sure where to start? Just ask.", "مش عارف من وين تبدأ؟ اسأل بكلماتك.")}</h2>
  <form class="ask-form" id="hubAsk" novalidate>
    <label class="sr-only" for="hubAskInput">${t("Your question", "سؤالك")}</label>
    <input id="hubAskInput" type="text" maxlength="500" autocomplete="off" dir="auto" placeholder="${t("e.g. How often do I water a Monstera in winter?", "مثال: كم مرة أسقي المونستيرا بالشتاء؟")}" ${state.askError ? 'aria-invalid="true" aria-describedby="hubAskErr"' : ""}>
    <button class="btn" type="submit">${t("Ask", "اسأل")}${I("send", "flip")}</button>
  </form>
  <p class="field-error" id="hubAskErr" role="alert" ${state.askError ? "" : "hidden"}>${I("alert")}<span>${esc(state.askError)}</span></p>
  <div class="ask-try"><span>${t("Try one:", "جرّب واحد:")}</span>${STARTERS.map(([e, a]) => `<button type="button" class="pill-btn" data-ask="${esc(t(e, a))}">${t(e, a)}</button>`).join("")}</div>
</section>
<div class="row" style="justify-content:center;margin-top:18px"><span class="muted small">${t("Also in the assistant:", "كمان بالمساعد:")}</span>
<a class="pill-btn" href="#chat/orders">${t("Find an order", "تتبّع طلب")}</a><a class="pill-btn" href="#chat/products">${t("Find products", "ابحث عن منتجات")}</a><a class="pill-btn" href="#chat/stores">${t("Nearby pickup", "الاستلام القريب")}</a></div>
<p class="fineprint">${t("Guidance is educational and does not replace an in-person plant specialist.", "الإرشادات تعليمية ولا تغني عن مختص نباتات بشكل مباشر.")}</p>`;
  }

  const toolHead = (cls, ico, title, sub) => `<header class="tool-head ${cls}"><span class="badge">${I(ico)}</span><div><h1 data-focus tabindex="-1">${title}</h1><p>${sub}</p></div></header>`;

  const RQ = [
    { k: "light", ico: "sun", q: ["How much light does the spot get?", "قديش الإضاءة بالمكان؟"], s: ["Pick the one that sounds most like your space.", "اختر الأقرب لمكانك."],
      o: [["low", "light", "Low", "ضعيفة", "A shady corner or a small window. You would need a lamp to read at noon.", "زاوية ظليلة أو شباك صغير. بتحتاج لمبة تقرأ بالظهر."],
        ["medium", "sun", "Medium", "متوسطة", "Bright room, but the sun does not hit the plant directly.", "غرفة مضيئة، بس الشمس ما بتضرب النبتة مباشرة."],
        ["bright", "sun", "Bright", "قوية", "A few hours of direct sun, like a south-facing window.", "كم ساعة شمس مباشرة، مثل شباك جنوبي."]],
      help: ["Not sure? Try the hand-shadow test", "مش متأكد؟ جرّب اختبار ظل اليد", "At midday, hold your hand 30 cm above the spot. A sharp, dark shadow means bright light. A soft, blurry shadow means medium. Barely a shadow means low.", "وقت الظهر، حط إيدك 30 سم فوق المكان. ظل حاد وغامق يعني إضاءة قوية. ظل ناعم ومشوّش يعني متوسطة. بالكاد في ظل يعني ضعيفة."] },
    { k: "care", ico: "clock", q: ["How much time can you give your plant?", "قديش بتقدر تعطي وقت للنبتة؟"], s: ["Be honest, there is no wrong answer. We will match it.", "كون صريح، ما في جواب غلط. رح نطابقه."],
      o: [["little", "clock", "Very little", "قليل جداً", "A quick watering now and then. I forget sometimes.", "سقاية سريعة من وقت لوقت. أحياناً بنسى."],
        ["regular", "drop", "Regular care", "عناية منتظمة", "I am happy to water weekly and keep an eye on it.", "بسقي كل أسبوع وبتابعها."]] },
  ];
  const optLabel = (k, v) => { const q = RQ.find((x) => x.k === k); const o = q.o.find((x) => x[0] === v); return o ? t(o[2], o[3]) : ""; };

  function recommendHtml() {
    const head = toolHead("t-sug", "light", t("Suggest a plant", "رشّحلي نبتة"), t("Tell us about your space. We pick from plants that are in stock in our shop.", "خبّرنا عن مكانك. بنختار من النباتات المتوفرة في متجرنا."));
    let body;
    if (state.loading) {
      body = `<section class="card loading t-sug" aria-live="polite" aria-busy="true">${A.growAnim()}<div><h2 class="step-title" data-focus tabindex="-1">${t("Finding plants that suit you…", "عم ندوّر على نباتات بتناسبك…")}</h2><p class="step-sub">${t("The AI is choosing from plants in stock. This can take a minute.", "الذكاء عم يختار من النباتات المتوفرة. قد ياخد دقيقة.")}</p></div><div class="skel"><i style="width:90%"></i><i style="width:70%"></i><i style="width:80%"></i></div></section>`;
    } else if (state.recFailed && !state.results) {
      body = `<section class="card err-card t-sug">${A.errArt("offline")}<h2 data-focus tabindex="-1">${t("We could not load suggestions", "ما قدرنا نحمّل الاقتراحات")}</h2><p class="muted">${esc(state.recError)}</p><div class="btns"><button type="button" class="btn" data-action="ask">${I("refresh")}${t("Try again", "جرّب مرة ثانية")}</button><button type="button" class="btn btn--ghost" data-action="restart">${t("Change my answers", "عدّل إجاباتي")}</button></div></section>`;
    } else if (state.results) {
      const chips = RQ.map((q, i) => `<button type="button" class="answer-chip" data-action="edit" data-step="${i}">${I(q.ico)}${optLabel(q.k, state[q.k])}<span class="edit">${I("sliders")}</span></button>`).join("")
        + (state.roomPhoto ? `<button type="button" class="answer-chip" data-action="edit" data-step="2">${I("image")}${t("Photo added", "أضيفت صورة")}<span class="edit">${I("sliders")}</span></button>` : "");
      const res = state.results;
      if (!res.length) {
        body = `<section class="card err-card t-sug"><div class="err-art" style="display:grid;place-items:center">${A.plantArt("empty")}</div><h2 data-focus tabindex="-1">${t("No match in stock yet", "ما في نبتة مطابقة بالمخزون حالياً")}</h2><p class="muted">${t("No plant in stock fits these answers. Try another light level.", "لا توجد نبتة متوفرة تناسب هذه الإجابات. جرّب إضاءة أخرى.")}</p><div class="answers" style="justify-content:center">${chips}</div></section>`;
      } else {
        body = `<div class="t-sug"><div class="result-head"><h2 data-focus tabindex="-1">${res.length === 1 ? t("1 plant that suits your space", "نبتة وحدة بتناسب مكانك") : res.length === 2 ? t("2 plants that suit your space", "نبتتين بتناسبوا مكانك") : t(`${res.length} plants that suit your space`, `${res.length} نباتات بتناسب مكانك`)}</h2>
<div class="answers"><span class="muted small">${t("Your answers (tap to change):", "إجاباتك (اضغط للتعديل):")}</span>${chips}<button type="button" class="link-btn link-btn--muted" data-action="restart">${t("Start over", "ابدأ من جديد")}</button></div>
${state.recError ? `<div class="callout callout--warn" role="status">${I("alert")}<span>${esc(state.recError)}</span></div>` : ""}</div>
<div class="pcards">${res.map((p, i) => `<article class="pcard ${i === 0 ? "best" : ""}" aria-labelledby="pn-${p.id}">
  <div class="pic">${p.image ? `<img src="${esc(p.image)}" alt="${esc(p.name)}" loading="lazy">` : A.plantArt("zz")}</div>${i === 0 ? `<span class="badge-best">${t("Best match", "الأنسب")}</span>` : ""}
  <div class="pbody"><div class="row row--between" style="align-items:baseline"><h3 id="pn-${p.id}">${esc(isAr() ? p.nameAr || p.name : p.name)}</h3><b class="num" dir="ltr">${money(p.price)}</b></div>
  <p class="why">${esc(isAr() ? p.reasonAr || p.reason : p.reason)}</p>
  <div class="acts"><button type="button" class="btn" data-buy="${p.id}">${I("cart")}${t("Add to cart", "أضف للسلة")}</button>
  <button type="button" class="btn btn--ghost" data-save="${p.id}" ${state.saved.has(p.id) ? "disabled" : ""}>${I(state.saved.has(p.id) ? "check" : "plus")}${state.saved.has(p.id) ? t("Saved to my plants", "حُفظت في نباتاتي") : t("Save to my plants", "احفظها في نباتاتي")}</button></div></div></article>`).join("")}</div></div>`;
      }
    } else {
      const total = 3;
      const dotsHtml = `<span class="q-dots" aria-hidden="true">${Array.from({ length: total }, (_, i) => `<i class="${i < state.step ? "is-done" : i === state.step ? "is-now" : ""}"></i>`).join("")}</span>`;
      const prog = `<div class="q-progress"><span>${t(`Question ${state.step + 1} of ${total}`, `السؤال ${state.step + 1} من ${total}`)}</span>${dotsHtml}</div>`;
      if (state.step < 2) {
        const Q = RQ[state.step], cur = state[Q.k];
        body = `<section class="card stack-lg t-sug" style="max-width:860px"><form data-form="step" class="stack-lg" novalidate>${prog}
<fieldset class="stack-lg" style="border:0;padding:0;margin:0"><legend style="padding:0"><span class="step-title" data-focus tabindex="-1" style="display:block">${t(...Q.q)}</span><span class="step-sub" style="display:block">${t(...Q.s)}</span></legend>
<div class="choices ${Q.o.length === 3 ? "choices--3" : "choices--2"}">${Q.o.map(([v, ic, e, a, de, da]) => fieldChoice(Q.k, v, ic, t(e, a), t(de, da), cur === v)).join("")}</div></fieldset>
${Q.help ? `<details class="explain"><summary>${I("info")}${t(Q.help[0], Q.help[1])}</summary><div class="body">${t(Q.help[2], Q.help[3])}</div></details>` : ""}
<div class="form-actions">${state.step > 0 ? `<button type="button" class="btn btn--ghost" data-action="back">${I("back", "flip")}${t("Back", "رجوع")}</button>` : ""}<button class="btn grow" type="submit" id="recNext" ${cur ? "" : "disabled"}>${t("Next", "التالي")}${I("arrow", "flip")}</button></div></form></section>`;
      } else {
        body = `<section class="card stack-lg t-sug" style="max-width:860px"><form data-form="step" class="stack-lg" novalidate>${prog}
<div><h2 class="step-title" data-focus tabindex="-1">${t("Want to show us the spot? (optional)", "بدك تورينا المكان؟ (اختياري)")}</h2><p class="step-sub">${t("A photo of the corner or shelf helps the AI judge the light. You can skip this.", "صورة للزاوية أو الرف بتساعد الذكاء يقدّر الإضاءة. بتقدر تتخطى.")}</p></div>
${state.roomPhoto ? `<div class="preview"><div class="ph"><img src="${state.roomPhoto}" alt="${t("Your photo of the spot", "صورتك للمكان")}"></div><div class="stack" style="gap:8px"><span class="photo-ok">${I("check")}${t("Photo added", "تمت إضافة الصورة")}</span><button type="button" class="link-btn link-btn--muted" data-action="rm-room">${t("Remove photo", "احذف الصورة")}</button></div></div>`
          : `<label class="drop" for="hubRoom"><span class="big">${I("image")}</span><span class="drop-text"><b>${t("Add a photo of the space", "أضف صورة للمكان")}</b><small>${t("JPG, PNG or WebP. Large photos are resized for you.", "JPG أو PNG أو WebP. الصور الكبيرة بنصغّرها إلك.")}</small></span><span class="btn btn--sm">${I("upload")}${t("Choose a photo", "اختر صورة")}</span><input class="sr-only" type="file" id="hubRoom" accept="image/*"></label>`}
<p class="field-error" role="alert" ${state.recError && !state.results ? "" : "hidden"}>${I("alert")}<span>${esc(state.recError)}</span></p>
<div class="form-actions"><button type="button" class="btn btn--ghost" data-action="back">${I("back", "flip")}${t("Back", "رجوع")}</button><button class="btn grow" type="submit">${state.roomPhoto ? t("Find my plants", "ابحث عن نباتاتي") : t("Skip the photo and find my plants", "تخطَّ الصورة وابحث")}${I("arrow", "flip")}</button></div></form></section>`;
      }
    }
    return `${head}${body}`;
  }

  const CARE = {
    water: ["drop", "Watered", "سُقيت"],
    fertilize: ["sprout", "Fed", "تم تسميدها"],
    prune: ["scissors", "Pruned", "تم تقليمها"],
    repot: ["pot", "Repotted", "تم تغيير أصيصها"],
  };
  const CARE_BTN = { fertilize: ["I fed it", "سمّدتها"], prune: ["I pruned it", "قلّمتها"], repot: ["I repotted it", "غيّرت الأصيص"] };
  const shopImg = (x) => (x.image ? `<img src="${esc(x.image)}" alt="" loading="lazy">` : I("bag"));

  function timelineHtml(p) {
    const photos = state.photos[p.id];
    if (!photos) return `<div class="timeline" id="tl-${p.id}" aria-busy="true"><div class="skel"><i style="width:80%"></i><i style="width:60%"></i></div></div>`;
    if (!photos.length) return `<div class="timeline" id="tl-${p.id}"><h4>${t("Growth timeline", "خط نمو النبتة")}</h4><p class="hint">${t("No photos yet. Add one today and the AI will compare it with the next ones.", "ما في صور بعد. أضف صورة اليوم والذكاء بيقارنها مع الصور الجاية.")}</p></div>`;
    const last = photos[photos.length - 1];
    return `<div class="timeline" id="tl-${p.id}"><h4>${t("Growth timeline", "خط نمو النبتة")}</h4>
      <div class="tl-list">${photos.map((ph, i) => `<div class="tl"><div class="ph"><img src="${esc(ph.image)}" alt="${t("Photo from", "صورة بتاريخ")} ${fmtDate(ph.at)}"></div><b>${fmtDate(ph.at)}</b><span>${i === 0 && photos.length > 1 ? t("First", "الأولى") : i === photos.length - 1 && photos.length > 1 ? t("Latest", "الأخيرة") : ""}</span></div>`).join("")}</div>
      ${last.note ? `<p class="hub-note">${esc(last.note)}</p>` : photos.length > 1 ? "" : `<p class="hint">${t("Add another photo and the AI will compare the two.", "أضف صورة ثانية والذكاء بيقارن بينهم.")}</p>`}</div>`;
  }

  function carePanel(p) {
    const entries = [
      ...(p.waters || []).slice(0, 4).map((at) => ({ kind: "water", at })),
      ...(p.care || []),
    ].sort((a, b) => new Date(b.at) - new Date(a.at)).slice(0, 6);
    const shop = state.shop || {};
    const strip = [shop.fert, shop.pot, shop.prot].filter(Boolean);
    return `<div class="carep" id="care-${p.id}"><h4>${t("Log care", "سجّل عناية")}</h4>
  <div class="care-acts">${["fertilize", "prune", "repot"].map((k) => `<button type="button" class="pill-btn" data-care="${k}" data-id="${p.id}">${I(CARE[k][0])}${t(...CARE_BTN[k])}</button>`).join("")}</div>
  <h4>${t("History", "السجل")}</h4>
  ${entries.length ? `<ul class="hist">${entries.map((e) => `<li>${I(CARE[e.kind][0])}<span>${t(CARE[e.kind][1], CARE[e.kind][2])}</span><time>${fmtDate(e.at)}</time>${e.id ? `<button type="button" class="link-btn link-btn--muted" data-care-undo="${e.id}" data-id="${p.id}">${t("Undo", "تراجع")}</button>` : ""}</li>`).join("")}</ul>` : `<p class="hint">${t("Nothing logged yet.", "ما في شي مسجّل بعد.")}</p>`}
  ${strip.length ? `<h4>${t("From our shop", "من متجرنا")}</h4><div class="shop-strip">${strip.map((x) => `<div class="shopi"><div class="si">${shopImg(x)}</div><div><b>${esc(isAr() ? x.nameAr || x.name : x.name)}</b><small dir="ltr">${money(x.price)}</small></div><button type="button" class="btn btn--sm" style="--acc:var(--plant)" data-shop="${x.id}">${I("cart")}${t("Add", "أضف")}</button></div>`).join("")}</div>` : ""}</div>`;
  }

  function plantCard(p) {
    const n = dueIn(p), ago = sinceWatered(p), f = fertIn(p), busy = state.busy.has(p.id);
    const ratio = ago === null ? 100 : Math.min(100, Math.round((ago / p.everyDays) * 100));
    const pic = p.image ? `<img src="${esc(p.image)}" alt="${esc(p.species)}">` : A.plantArt(artFor(p));
    const due = n === 0 && !wateredToday(p);
    const feedLine = f === null ? t("Resting season: no feeding until spring", "موسم الراحة: لا تسميد لحد الربيع")
      : f === 0 ? `<span class="due-photo">${t("Time to feed it", "حان وقت التسميد")}</span>` : t(`Feed ${inDays(f)}`, `التسميد ${inDays(f)}`);
    return `<article class="plant ${due ? "is-due" : ""}" aria-labelledby="pl-${p.id}">
  <div class="top"><div class="pic">${pic}</div><div><h3 id="pl-${p.id}">${esc(p.nickname)}</h3><p class="muted small">${esc(p.species)}</p>
    <div class="badges"><span class="badge ${n === 0 ? "badge--due" : "badge--ok"}">${I("drop")}${dueText(n)}</span>${p.room ? `<span class="chip">${I("pin")}${esc(roomLabel(p.room))}</span>` : ""}</div>
    <div class="waterbar" role="img" aria-label="${ago === null ? t("Not watered yet", "ما انسقت بعد") : t(`Watered ${agoText(ago)}, every ${p.everyDays} days`, `سُقيت ${agoText(ago)}، كل ${p.everyDays} أيام`)}"><i style="width:${ratio}%"></i></div></div></div>
  <div class="facts"><div>${I("clock")}${ago === null ? t(`Not watered yet · every ${p.everyDays} days`, `ما انسقت بعد · كل ${p.everyDays} أيام`) : t(`Last watered ${agoText(ago)} · every ${p.everyDays} days`, `آخر سقاية ${agoText(ago)} · كل ${p.everyDays} أيام`)}</div><div>${I("sprout")}${feedLine}</div></div>
  <div class="acts">${wateredToday(p)
        ? `<button type="button" class="btn btn--soft" style="--acc-tint:var(--diag-tint)" data-water="${p.id}" data-undo="1" ${busy ? "disabled" : ""}>${I("check")}${t("Undo watering", "تراجع عن السقاية")}</button>`
        : `<button type="button" class="btn ${n === 0 ? "" : "btn--soft"}" data-water="${p.id}" ${busy ? "disabled" : ""}>${I("drop")}${t("I watered it", "سقيتها")}</button>`}
    <label class="btn btn--soft" style="cursor:pointer">${I("camera")}${p.firstPhoto ? t("Today's photo", "صورة اليوم") : t("Add a photo", "أضف صورة")}<input class="sr-only" type="file" data-photo="${p.id}" accept="image/*" tabindex="-1"></label></div>
  <div class="more"><div class="more-l"><button type="button" data-action="care" data-id="${p.id}" data-fk="care-${p.id}" aria-expanded="${state.careOpen.has(p.id)}" aria-controls="care-${p.id}">${I("history")}${t("Care", "العناية")}</button>
    <button type="button" data-action="tl" data-id="${p.id}" data-fk="tl-${p.id}" aria-expanded="${state.open.has(p.id)}" aria-controls="tl-${p.id}">${I("image")}${t("Growth", "النمو")}</button></div>
    <div class="more-r"><button type="button" class="ib" data-action="diag" data-id="${p.id}" title="${t("Diagnose", "شخّص")}">${I("spot")}<span class="sr-only">${t("Diagnose", "شخّص")} ${esc(p.nickname)}</span></button>
    <button type="button" class="ib" data-action="share" data-id="${p.id}" title="${t("Share", "شارك")}">${I("share")}<span class="sr-only">${t("Share", "شارك")} ${esc(p.nickname)}</span></button>
    <button type="button" class="ib" data-action="edit-open" data-id="${p.id}" title="${t("Edit", "عدّل")}">${I("edit")}<span class="sr-only">${t("Edit", "عدّل")} ${esc(p.nickname)}</span></button>
    <button type="button" class="ib rm" data-remove="${p.id}" title="${t("Remove", "احذف")}">${I("trash")}<span class="sr-only">${t("Remove", "احذف")} ${esc(p.nickname)}</span></button></div></div>
  ${state.careOpen.has(p.id) ? carePanel(p) : ""}${state.open.has(p.id) ? timelineHtml(p) : ""}</article>`;
  }

  function visiblePlants() {
    let list = [...state.plants];
    if (state.room) list = list.filter((p) => (p.room ? roomKey(p.room) : "") === state.room);
    const q = state.q.trim().toLowerCase();
    if (q) list = list.filter((p) => `${p.nickname} ${p.species}`.toLowerCase().includes(q));
    const byName = (a, b) => a.nickname.localeCompare(b.nickname);
    list.sort(state.sort === "name" ? byName : (a, b) => dueIn(a) - dueIn(b) || byName(a, b));
    return list;
  }
  const gridHtml = () => {
    const list = visiblePlants();
    return list.length ? list.map(plantCard).join("") : `<p class="muted" style="grid-column:1/-1">${t("No plant matches. Try another room or search.", "ما في نبتة مطابقة. جرّب غرفة أو بحث ثاني.")}</p>`;
  };
  const paintGrid = () => { const g = $("#plGrid"); if (g) g.innerHTML = gridHtml(); };

  function weekPlan(plants) {
    return Array.from({ length: 7 }, (_, i) => {
      const date = new Date(); date.setDate(date.getDate() + i);
      return {
        i, date,
        label: i === 0 ? t("Today", "اليوم") : date.toLocaleDateString(isAr() ? "ar-JO" : "en-US", { weekday: "short" }),
        water: plants.filter((p) => { const d = dueIn(p); return d <= i && (i - d) % p.everyDays === 0; }),
        feed: plants.filter((p) => fertIn(p) === i),
        done: i === 0 ? plants.filter(wateredToday) : [],
      };
    });
  }

  function reminderBar() {
    if (!canNotify()) return "";
    const on = prefs().notify && Notification.permission === "granted";
    const blocked = Notification.permission === "denied";
    return `<div class="remind-bar">${I("bell")}<span>${blocked ? t("Notifications are blocked in your browser settings.", "الإشعارات محظورة من إعدادات المتصفح.")
      : on ? t("Reminders are on. They show while Agrismart is open in your browser.", "التذكيرات شغّالة. بتظهر وموقع أجري سمارت مفتوح بالمتصفح.")
        : t("Get a reminder when a plant needs water or food.", "استلم تذكير لما تحتاج نبتة ماي أو سماد.")}</span>
      ${blocked ? "" : `<button type="button" class="btn btn--sm btn--ghost" data-action="${on ? "notify-off" : "notify-on"}" data-fk="notify">${on ? t("Turn off", "إيقاف") : t("Turn on reminders", "فعّل التذكيرات")}</button>`}</div>`;
  }

  function plantsHtml() {
    const plants = state.plants;
    const head = `<div class="plants-head t-plants"><div class="tool-head" style="margin:0"><span class="badge">${I("drop")}</span><div><h1 data-focus tabindex="-1">${t("My plants", "نباتاتي")}</h1><p>${plants && plants.length ? t("Everything your plants need, in one place.", "كل شي بتحتاجه نباتاتك بمكان واحد.") : t("Add your plants once and keep track of them here.", "أضف نباتاتك مرة وحدة وتابعها من هون.")}</p></div></div>
      <button type="button" class="btn" style="--acc:var(--plant)" data-action="add-open">${I("plus")}${t("Add a plant", "أضف نبتة")}</button></div>
      <p class="field-error" role="status" ${state.error ? "" : "hidden"}>${I("alert")}<span>${esc(state.error)}</span></p>`;
    let body;
    if (!signedIn()) {
      body = `<section class="pl-empty t-plants"><div class="art">${A.plantArt("empty")}</div><h2>${t("Sign in to keep your plants", "سجّل الدخول لتحفظ نباتاتك")}</h2><p>${t("Your plants, watering dates and photos are saved to your account.", "نباتاتك ومواعيد السقاية وصورها بتنحفظ بحسابك.")}</p><div class="row" style="justify-content:center"><button type="button" class="btn" style="--acc:var(--plant)" data-action="signin">${I("user")}${t("Sign in", "تسجيل الدخول")}</button></div></section>`;
    } else if (plants === null) {
      body = `<div class="pl-grid t-plants" aria-busy="true">${[1, 2, 3].map(() => `<div class="plant" style="padding:20px"><div class="skel"><i style="width:60%"></i><i style="width:90%"></i><i style="width:75%"></i></div></div>`).join("")}</div>`;
    } else if (!plants.length) {
      body = `<section class="pl-empty t-plants"><div class="art">${A.plantArt("empty")}</div><h2>${t("Your plant shelf is waiting", "رف نباتاتك بانتظارك")}</h2>
<p>${t("Add the plants you already have, or find a new one. You will see when each needs water and can keep photos to watch it grow.", "أضف النباتات اللي عندك، أو دوّر على وحدة جديدة. رح تشوف متى تحتاج كل وحدة ماي وتحفظ صور لتتابع نموها.")}</p>
<div class="row" style="justify-content:center"><button type="button" class="btn" style="--acc:var(--plant)" data-action="add-open">${I("plus")}${t("Add a plant", "أضف نبتة")}</button><a class="btn btn--ghost" href="#recommend">${t("Find a plant for my space", "دوّر لي على نبتة لمكاني")}</a></div>
<ul class="benefits"><li>${I("drop")}<b>${t("Watering dates", "مواعيد السقاية")}</b><span>${t("See at a glance what needs water today.", "شوف بنظرة وحدة شو بدو ماي اليوم.")}</span></li><li>${I("camera")}<b>${t("Follow-up photos", "صور المتابعة")}</b><span>${t("The AI compares photos to show how a plant is changing.", "الذكاء بيقارن الصور ليوريك كيف عم تتغير النبتة.")}</span></li><li>${I("calendar")}<b>${t("A weekly view", "عرض أسبوعي")}</b><span>${t("Plan your week of watering.", "خطط لأسبوع السقاية.")}</span></li></ul></section>`;
    } else {
      const dueNow = plants.filter((p) => dueIn(p) === 0 && !wateredToday(p));
      const feedNow = plants.filter((p) => fertIn(p) === 0);
      const week = weekPlan(plants), sk = streakOf(plants), tip = seasonTip();
      const doneToday = plants.filter(wateredToday).length;
      const sel = state.day !== null ? week[state.day] : null;
      const nextUp = [...plants].sort((a, b) => dueIn(a) - dueIn(b))[0];
      const weekBusy = week.some((w) => w.water.length || w.feed.length);
      const rooms = [...new Set(plants.filter((p) => p.room).map((p) => roomKey(p.room)))];
      const thumb = (p) => `<div class="thumb">${p.image ? `<img src="${esc(p.image)}" alt="">` : A.plantArt(artFor(p))}</div>`;
      const tasks = dueNow.map((p) => `<div class="task">${thumb(p)}<div><b>${t(`Water ${esc(p.nickname)}`, `اسقِ ${esc(p.nickname)}`)}</b><small>${t(`Every ${p.everyDays} days`, `كل ${p.everyDays} أيام`)}</small></div><div class="task-acts"><button type="button" class="btn btn--sm" style="--acc:var(--plant)" data-water="${p.id}" ${state.busy.has(p.id) ? "disabled" : ""}>${I("check")}${t("Done", "تمّت")}</button><button type="button" class="btn btn--sm btn--ghost" data-snooze="${p.id}" title="${t("Rain or away? Move it to tomorrow.", "مطر أو مسافر؟ أجّلها ليوم.")}">${t("Skip a day", "أجّل يوم")}</button></div></div>`).join("")
        + feedNow.map((p) => `<div class="task task--feed">${thumb(p)}<div><b>${t(`Feed ${esc(p.nickname)}`, `سمّد ${esc(p.nickname)}`)}</b><small>${t(`Every ${FEED_EVERY} days`, `كل ${FEED_EVERY} يوماً`)}</small></div><div class="task-acts"><button type="button" class="btn btn--sm" style="--acc:var(--plant)" data-care="fertilize" data-id="${p.id}">${I("check")}${t("Done", "تمّت")}</button></div></div>`).join("");
      body = `<ul class="stats t-plants" aria-label="${t("Your plant stats", "إحصائيات نباتاتك")}">
  <li class="${sk.streak ? "is-hot" : ""}">${I("flame")}<b>${sk.streak}</b><span>${sk.streak === 1 ? t("day watering streak", "يوم سقاية متتالي") : t("days watering streak", "أيام سقاية متتالية")}</span></li>
  <li>${I("drop")}<b>${doneToday}/${plants.length}</b><span>${t("watered today", "انسقت اليوم")}</span></li>
  <li>${I("leaf")}<b>${plants.length}</b><span>${plants.length === 1 ? t("plant", "نبتة") : t("plants", "نباتات")}</span></li></ul>
${reminderBar()}
${tasks ? `<section class="today" aria-labelledby="todayT"><h2 id="todayT">${I("bell")}${t("To do today", "مهام اليوم")}</h2>${tasks}</section>`
        : `<section class="today" style="border-color:var(--diag)"><div class="allgood">${I("check")}<span>${t("All caught up. Nothing needs water today.", "كل شي تمام. ما في شي بدو ماي اليوم.")}</span></div></section>`}
<aside class="tip" aria-label="${t("Seasonal tip", "نصيحة الموسم")}">${I(tip.ico)}<div><b>${t("Seasonal tip", "نصيحة الموسم")}</b><p>${t(tip.en, tip.ar)}</p></div></aside>
<h2 style="font-size:1.15rem;margin-bottom:10px">${t("This week", "هذا الأسبوع")}</h2>
<div class="week t-plants" role="group" aria-label="${t("This week", "هذا الأسبوع")}">${week.map((w) => {
          const more = (l) => (l.length > 2 ? `<span>+${l.length - 2}</span>` : "");
          const empty = !w.water.length && !w.feed.length && !w.done.length;
          return `<button type="button" class="day ${w.i === 0 ? "is-today" : ""} ${empty ? "is-rest" : ""} ${state.day === w.i ? "is-sel" : ""}" data-action="day" data-i="${w.i}" data-fk="day-${w.i}" aria-pressed="${state.day === w.i}" aria-label="${w.label}: ${empty ? t("nothing planned", "لا شي مخطط") : [...w.water.map((p) => t(`water ${p.nickname}`, `اسقِ ${p.nickname}`)), ...w.feed.map((p) => t(`feed ${p.nickname}`, `سمّد ${p.nickname}`)), ...w.done.map((p) => t(`${p.nickname} watered`, `${p.nickname} انسقت`))].join(", ")}"><b>${w.label}</b>
            <div class="drops">${w.done.length ? `<i class="ok">${I("check")}</i>` : ""}${w.water.slice(0, 3).map(() => I("drop")).join("")}${w.feed.length ? `<i class="fd">${I("sprout")}</i>` : ""}${empty ? `<em>–</em>` : ""}</div>
            ${w.water.slice(0, 2).map((p) => `<span>${esc(p.nickname)}</span>`).join("")}${more(w.water)}</button>`;
        }).join("")}</div>
${sel ? `<div class="day-detail" role="status"><b>${sel.label} · ${fmtDate(sel.date)}</b><ul>${[
          ...sel.done.map((p) => `<li>${I("check")}${t(`${esc(p.nickname)} was watered`, `${esc(p.nickname)} انسقت`)}</li>`),
          ...sel.water.map((p) => `<li>${I("drop")}${t(`Water ${esc(p.nickname)}`, `اسقِ ${esc(p.nickname)}`)}</li>`),
          ...sel.feed.map((p) => `<li>${I("sprout")}${t(`Feed ${esc(p.nickname)}`, `سمّد ${esc(p.nickname)}`)}</li>`)].join("") || `<li>${t("Nothing planned. A rest day.", "ما في شي مخطط. يوم راحة.")}</li>`}</ul></div>`
        : !weekBusy && nextUp ? `<p class="week-legend">${t(`Nothing is due this week. Next up: ${esc(nextUp.nickname)} ${inDays(dueIn(nextUp))}.`, `ما في سقاية هالأسبوع. الجاية: ${esc(nextUp.nickname)} ${inDays(dueIn(nextUp))}.`)}</p>`
          : `<p class="week-legend">${t("Tap a day to see the plan.", "اضغط على يوم لتشوف الخطة.")}</p>`}
<div class="plants-bar"><h2 style="font-size:1.15rem">${t("All my plants", "كل نباتاتي")}</h2>
  <div class="filters">${rooms.length ? `<div class="chiprow" role="group" aria-label="${t("Filter by room", "تصفية حسب الغرفة")}"><button type="button" class="pill-btn" data-action="room" data-room="" data-fk="room-all" aria-pressed="${state.room === ""}">${t("All", "الكل")}</button>${rooms.map((r, i) => `<button type="button" class="pill-btn" data-action="room" data-room="${esc(r)}" data-fk="room-${i}" aria-pressed="${state.room === r}">${esc(roomLabel(r))}</button>`).join("")}</div>` : ""}
  <div class="row">${plants.length > 5 ? `<label class="sr-only" for="plQ">${t("Search my plants", "ابحث بنباتاتي")}</label><input class="input plq" id="plQ" type="search" value="${esc(state.q)}" placeholder="${t("Search…", "ابحث…")}" autocomplete="off" dir="auto">` : ""}
  <label class="sr-only" for="plSort">${t("Sort plants", "ترتيب النباتات")}</label><select class="input plsort" id="plSort"><option value="due" ${state.sort === "due" ? "selected" : ""}>${t("Needs water first", "الأقرب للسقاية أولاً")}</option><option value="name" ${state.sort === "name" ? "selected" : ""}>${t("Name", "الاسم")}</option></select></div></div></div>
<div class="pl-grid t-plants" id="plGrid">${gridHtml()}</div>`;
    }
    return `${head}${body}<dialog class="dlg" id="rdAdd" aria-labelledby="rdAddTitle"></dialog><dialog class="dlg" id="rdEdit" aria-labelledby="rdEditTitle"></dialog>`;
  }

  const SPECIES = [["Monstera", "مونستيرا"], ["Pothos", "بوتس"], ["Snake plant", "نبتة الثعبان"], ["Spider plant", "نبتة العنكبوت"], ["Peace lily", "زنبق السلام"], ["Aloe vera", "ألوة فيرا"]];
  const roomField = (id, value) => `<div class="field"><label for="${id}">${t("Which room is it in? (optional)", "بأي غرفة؟ (اختياري)")}</label><input class="input" id="${id}" maxlength="40" autocomplete="off" dir="auto" value="${esc(value ? roomLabel(value) : "")}" placeholder="${t("e.g. Living room", "مثال: الصالون")}">
<div class="chiprow">${ROOMS.map(([e, a]) => `<button type="button" class="pill-btn" data-action="room-fill" data-target="${id}" data-n="${esc(t(e, a))}">${t(e, a)}</button>`).join("")}</div></div>`;

  function openAdd() {
    if (!requireLogin("my plants")) return;
    const d = $("#rdAdd"); if (!d) return;
    d.innerHTML = `<form method="dialog" data-form="add" novalidate>
<div class="dlg-head"><div><h2 id="rdAddTitle" tabindex="-1">${t("Add a plant", "أضف نبتة")}</h2><p class="muted small">${t("We set a watering rhythm from the plant you choose.", "بنضبط إيقاع السقاية حسب النبتة اللي بتختارها.")}</p></div><button type="button" class="icon-btn" data-action="add-cancel" aria-label="${t("Close", "إغلاق")}">${I("x")}</button></div>
<div class="field"><label for="rdAddName">${t("What plant is it?", "شو اسم النبتة؟")}</label><input class="input" id="rdAddName" maxlength="80" autocomplete="off" dir="auto" placeholder="${t("e.g. Pothos", "مثال: بوتس")}" aria-describedby="rdAddErr">
<p class="field-error" id="rdAddErr" role="alert" hidden>${I("alert")}<span>${t("Please type or pick a plant name.", "اكتب أو اختر اسم نبتة.")}</span></p>
<div class="chiprow">${SPECIES.map(([e, a]) => `<button type="button" class="pill-btn" data-action="add-species" data-n="${esc(t(e, a))}">${t(e, a)}</button>`).join("")}</div></div>
<div class="field"><label for="rdAddNick">${t("Give it a nickname (optional)", "أعطها لقب (اختياري)")}</label><input class="input" id="rdAddNick" maxlength="80" autocomplete="off" dir="auto" placeholder="${t("e.g. Penny", "مثال: ليلى")}"></div>
${roomField("rdAddRoom", "")}
<p class="p-error field-error" id="rdAddFail" role="alert" hidden></p>
<div class="form-actions"><button type="button" class="btn btn--ghost" data-action="add-cancel">${t("Cancel", "إلغاء")}</button><button class="btn grow" style="--acc:var(--plant)" type="submit">${I("plus")}${t("Add plant", "أضف النبتة")}</button></div></form>`;
    d.showModal(); $("#rdAddTitle").focus();
  }

  function openEdit(id) {
    const p = state.plants?.find((x) => x.id === id), d = $("#rdEdit"); if (!p || !d) return;
    d.innerHTML = `<form method="dialog" data-form="edit" data-id="${id}" novalidate>
<div class="dlg-head"><div><h2 id="rdEditTitle" tabindex="-1">${t("Edit plant", "عدّل النبتة")}</h2><p class="muted small">${esc(p.species)}</p></div><button type="button" class="icon-btn" data-action="edit-cancel" aria-label="${t("Close", "إغلاق")}">${I("x")}</button></div>
<div class="field"><label for="rdEditNick">${t("Nickname", "اللقب")}</label><input class="input" id="rdEditNick" maxlength="80" autocomplete="off" dir="auto" value="${esc(p.nickname)}"></div>
${roomField("rdEditRoom", p.room)}
<p class="p-error field-error" id="rdEditFail" role="alert" hidden></p>
<div class="form-actions"><button type="button" class="btn btn--ghost" data-action="edit-cancel">${t("Cancel", "إلغاء")}</button><button class="btn grow" style="--acc:var(--plant)" type="submit">${I("check")}${t("Save", "احفظ")}</button></div></form>`;
    d.showModal(); $("#rdEditTitle").focus();
  }

  /* A picture card for the plant, made in the browser. Falls back to no photo if the image cannot be drawn. */
  async function sharePlant(id) {
    const p = state.plants.find((x) => x.id === id); if (!p) return;
    const sk = streakOf(state.plants);
    const loadImg = (src) => new Promise((ok, no) => { const im = new Image(); im.crossOrigin = "anonymous"; im.onload = () => ok(im); im.onerror = no; im.src = src; });
    const draw = async (withPhoto) => {
      const W = 1080, H = 1350, c = document.createElement("canvas"); c.width = W; c.height = H;
      const g = c.getContext("2d"), font = '"Plus Jakarta Sans", Cairo, "Segoe UI", sans-serif';
      const bg = g.createLinearGradient(0, 0, W, H); bg.addColorStop(0, "#0f3d2c"); bg.addColorStop(1, "#0b2a20");
      g.fillStyle = bg; g.fillRect(0, 0, W, H);
      g.direction = isAr() ? "rtl" : "ltr"; g.textAlign = "center";
      const x = 140, y = 130, w = W - 280, h = 640;
      g.save(); g.beginPath(); g.roundRect(x, y, w, h, 56); g.clip();
      g.fillStyle = "#b8f03a"; g.fillRect(x, y, w, h);
      if (withPhoto && p.image) {
        const im = await loadImg(p.image), r = Math.max(w / im.width, h / im.height), dw = im.width * r, dh = im.height * r;
        g.drawImage(im, x + (w - dw) / 2, y + (h - dh) / 2, dw, dh);
      } else {
        g.fillStyle = "#12301a"; g.font = `800 300px ${font}`; g.fillText((p.nickname || "?").trim().charAt(0).toUpperCase(), W / 2, y + h / 2 + 100);
      }
      g.restore();
      g.fillStyle = "#ffffff"; g.font = `800 84px ${font}`; g.fillText(p.nickname, W / 2, 900, W - 200);
      g.fillStyle = "#b9cabf"; g.font = `500 44px ${font}`; g.fillText(p.species + (p.room ? " · " + roomLabel(p.room) : ""), W / 2, 970, W - 200);
      g.fillStyle = "#b8f03a"; g.font = `800 48px ${font}`;
      g.fillText(sk.streak ? t(`${sk.streak}-day watering streak`, `${sk.streak} أيام سقاية متتالية`) : t(`${(p.waters || []).length} waterings logged`, `${(p.waters || []).length} سقاية مسجلة`), W / 2, 1090, W - 200);
      g.fillStyle = "#ffffff"; g.font = `800 44px ${font}`; g.fillText("Agrismart", W / 2, 1250);
      return c;
    };
    let blob;
    try { blob = await new Promise((ok) => draw(true).then((c) => c.toBlob(ok, "image/png"))); }
    catch { blob = await new Promise((ok) => draw(false).then((c) => c.toBlob(ok, "image/png"))); }
    if (!blob) throw new Error(t("The card could not be made.", "تعذّر إنشاء البطاقة."));
    const file = new File([blob], "my-plant.png", { type: "image/png" });
    if (navigator.canShare?.({ files: [file] })) {
      try { await navigator.share({ files: [file], title: p.nickname }); } catch (e) { if (e.name !== "AbortError") throw e; }
    } else {
      const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = "my-plant.png"; a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 4000);
      toast(t("Your plant card was saved to your downloads.", "انحفظت بطاقة نبتتك بالتنزيلات."));
    }
  }

  const NAV = [["diagnose", "camera", "Diagnose", "تشخيص", "Diagnose", "تشخيص"], ["recommend", "light", "Suggest a plant", "رشّحلي نبتة", "Suggest", "ترشيح"], ["plants", "drop", "My plants", "نباتاتي", "My plants", "نباتاتي"], ["chat", "chat", "Chat & help", "محادثة ومساعدة", "Chat", "محادثة"]];
  const TABCLS = { diagnose: "diag", recommend: "sug", plants: "plants", chat: "chat" };

  function render(focus = false) {
    const v = state.view;
    home.hidden = v !== "";
    bar.hidden = v === "";
    diagView.hidden = v !== "diagnose";
    recView.hidden = v !== "recommend";
    plantsView.hidden = v !== "plants";
    helpView.hidden = v !== "chat";
    const current = (id) => (v === id ? ' aria-current="page"' : "");
    const fk = document.activeElement?.dataset?.fk;
    bar.innerHTML = `<a class="back" href="#">${I("back", "flip")}${t("All tools", "كل الأدوات")}</a><div class="tabs">` +
      NAV.map(([id, ic, en, ar]) => `<a class="tab tab--${TABCLS[id]}" href="#${id}"${current(id)}>${I(ic)}${t(en, ar)}</a>`).join("") + "</div>";
    mobileBar.innerHTML = NAV.map(([id, ic, , , en, ar]) => `<a href="#${id}"${current(id)}>${I(ic)}${t(en, ar)}</a>`).join("");
    if (v === "") home.innerHTML = homeHtml();
    if (v === "recommend") recView.innerHTML = recommendHtml();
    if (v === "plants") plantsView.innerHTML = plantsHtml();
    document.body.classList.toggle("rd-chatview", v === "chat");
    $(".ai-how")?.toggleAttribute("hidden", v !== "");
    if (focus) {
      const target = { "": "#hubTitle", diagnose: "#diagTitle", recommend: "#hubRecommend [data-focus]", plants: "#hubPlants [data-focus]", chat: "#helpTitle" }[v];
      $(target)?.focus({ preventScroll: true });
    } else if (fk) $(`[data-fk="${fk}"]`)?.focus({ preventScroll: true });
  }

  function route() {
    const [hash, sub = ""] = location.hash.slice(1).split("/");
    state.view = ["diagnose", "recommend", "plants", "chat"].includes(hash) ? hash : "";
    state.sub = sub;
    state.error = ""; state.askError = "";
    if (state.view === "recommend" && state.results && !state.loading) { /* keep results while browsing */ }
    render(true);
    if (state.view === "" || state.view === "plants") loadPlants();
    if (state.view === "chat") {
      const wanted = { orders: "orders", products: "products", stores: "stores", chat: "chat" }[sub];
      const active = $(".ai-tab.is-active");
      const target = $(`.ai-tab[data-panel="${wanted || (active ? active.dataset.panel : "chat")}"]`);
      if (target && !(active && active === target)) target.click();
    }
  }

  function goAsk(value) {
    location.hash = "chat/chat";
    // route() runs from hashchange; wait one turn so the chat panel exists, then send.
    setTimeout(() => {
      const input = $("#chatInput"); if (!input) return;
      input.value = value;
      $("#chatForm").requestSubmit();
    }, 60);
  }

  async function savePlant(body) {
    if (!requireLogin("my plants")) return false;
    await api("mine", { method: "POST", body: JSON.stringify(body) });
    return true;
  }

  /* ───────── events ───────── */
  root.addEventListener("click", async (event) => {
    const el = event.target.closest("[data-action],[data-buy],[data-save],[data-water],[data-remove],[data-ask],[data-care],[data-care-undo],[data-shop],[data-snooze]");
    if (!el || !root.contains(el)) return;
    const d = el.dataset;
    try {
      if (d.ask) { goAsk(d.ask); }
      else if (d.action === "ask") { await askAi(); }
      else if (d.action === "back") { state.step = Math.max(0, state.step - 1); render(true); }
      else if (d.action === "edit") { state.step = Number(d.step); resetAdvice(); render(true); }
      else if (d.action === "restart") { resetAdvice(); state.step = 0; state.light = state.care = null; state.roomPhoto = null; state.recFailed = false; render(true); }
      else if (d.action === "rm-room") { state.roomPhoto = null; render(); }
      else if (d.action === "signin") { requireLogin("my plants"); }
      else if (d.action === "add-open") { openAdd(); }
      else if (d.action === "add-cancel") { $("#rdAdd").close(); }
      else if (d.action === "add-species") { $("#rdAddName").value = d.n; $("#rdAddErr").hidden = true; }
      else if (d.action === "tl") {
        const id = Number(d.id);
        if (state.open.has(id)) state.open.delete(id); else { state.open.add(id); loadPhotos(id); }
        render();
      }
      else if (d.action === "care") {
        const id = Number(d.id);
        if (state.careOpen.has(id)) state.careOpen.delete(id); else { state.careOpen.add(id); ensureShop(); }
        render();
      }
      else if (d.action === "day") { const i = Number(d.i); state.day = state.day === i ? null : i; render(); }
      else if (d.action === "room") { state.room = d.room; render(); }
      else if (d.action === "room-fill") { $("#" + d.target).value = d.n; }
      else if (d.action === "edit-open") { openEdit(Number(d.id)); }
      else if (d.action === "edit-cancel") { $("#rdEdit").close(); }
      else if (d.action === "diag") {
        const plant = state.plants.find((x) => x.id === Number(d.id));
        location.hash = "diagnose";
        setTimeout(() => { const input = $("#plantName"); if (input && plant) { input.value = plant.species; input.dispatchEvent(new Event("input", { bubbles: true })); } }, 120);
      }
      else if (d.action === "share") { await sharePlant(Number(d.id)); }
      else if (d.action === "notify-on") {
        if (!canNotify()) return;
        const result = Notification.permission === "granted" ? "granted" : await Notification.requestPermission();
        if (result === "granted") { savePrefs({ ...prefs(), notify: true, notified: "" }); toast(t("Reminders are on.", "تم تفعيل التذكيرات.")); maybeNotify(state.plants || []); }
        render();
      }
      else if (d.action === "notify-off") { savePrefs({ ...prefs(), notify: false }); render(); }
      else if (d.snooze) {
        const tomorrow = today(); tomorrow.setDate(tomorrow.getDate() + 1);
        savePrefs({ ...prefs(), snooze: { ...prefs().snooze, [d.snooze]: tomorrow.getTime() } });
        render(); toast(t("Moved to tomorrow.", "تم التأجيل لبكرا."));
      }
      else if (d.care) {
        await api(`mine/${d.id}/care`, { method: "POST", body: JSON.stringify({ kind: d.care }) });
        await loadPlants(); toast(t("Care saved.", "تم حفظ العناية."));
      }
      else if (d.careUndo) {
        await api(`mine/${d.id}/care/${d.careUndo}`, { method: "DELETE" });
        await loadPlants();
      }
      else if (d.shop) {
        if (!requireLogin("the shopping cart")) return;
        const item = [state.shop?.fert, state.shop?.pot, state.shop?.prot].find((x) => x && String(x.id) === d.shop);
        if (item && window.addToCart?.("shop_" + item.id, item.name, Number(item.price), item.image, 1, item.category) !== false) {
          el.innerHTML = I("check") + t("Added", "أضيف"); el.disabled = true;
        }
      }
      else if (d.buy) {
        if (!requireLogin("the shopping cart")) return;
        const p = state.results.find((x) => String(x.id) === d.buy);
        if (p && window.addToCart?.("shop_" + p.id, p.name, Number(p.price), p.image, 1, "Plant") !== false) {
          el.innerHTML = I("check") + t("Added to cart", "أضيفت إلى السلة");
          el.disabled = true;
        }
      } else if (d.save) {
        if (await savePlant({ productId: Number(d.save) })) {
          state.saved.add(Number(d.save));
          render();
          toast(t("Saved to My plants.", "انحفظت في نباتاتي."));
        }
      } else if (d.water) {
        const id = Number(d.water);
        state.busy.add(id); render();
        try { await api(`mine/${id}/water`, { method: "POST", body: JSON.stringify({ undo: Boolean(d.undo) }) }); }
        finally { state.busy.delete(id); }
        await loadPlants();
        if (!d.undo) toast(t("Watering saved.", "تم حفظ السقاية."));
      } else if (d.remove) {
        if (!window.confirm(t("Remove this plant and its photos?", "حذف هذه النبتة وصورها؟"))) return;
        await api(`mine/${d.remove}`, { method: "DELETE" });
        await loadPlants();
        toast(t("Plant removed.", "تم حذف النبتة."));
      }
    } catch (e) {
      state.error = state.recError = e.message;
      render();
    }
  });

  root.addEventListener("change", async (event) => {
    const input = event.target;
    if (input.id === "plSort") { state.sort = input.value; paintGrid(); return; }
    if (input.dataset.pick) {
      state[input.dataset.pick] = input.value;
      const next = $("#recNext"); if (next) next.disabled = false;
      return;
    }
    const room = input.id === "hubRoom";
    if (!room && !input.dataset.photo) return;
    if (!requireLogin("Agrismart AI")) { input.value = ""; return; }
    const file = input.files[0];
    input.value = "";
    try {
      const dataUrl = await readPhoto(file);
      if (room) {
        state.roomPhoto = dataUrl; resetAdvice(); render();
      } else {
        state.error = t("Saving your photo… comparing can take a minute.", "نحفظ صورتك… المقارنة قد تأخذ دقيقة."); render();
        const data = await api(`mine/${input.dataset.photo}/photo`, { method: "POST", body: JSON.stringify({ dataUrl, language: isAr() ? "ar" : "en" }) });
        state.open.add(Number(input.dataset.photo));
        delete state.photos[input.dataset.photo];
        loadPhotos(Number(input.dataset.photo));
        await loadPlants();
        state.error = data.compared && !data.note
          ? t("Photo saved, but the AI did not finish comparing it. Try another photo later.", "حُفظت الصورة، لكن الذكاء لم يُكمل المقارنة. جرّب بصورة أخرى لاحقاً.")
          : "";
        render();
        if (!state.error) toast(t("Photo saved.", "تم حفظ الصورة."));
      }
    } catch (e) {
      state.error = state.recError = e.message;
      render();
    }
  });

  root.addEventListener("submit", async (event) => {
    const f = event.target;
    if (f.id === "hubAsk") {
      event.preventDefault();
      const value = $("#hubAskInput").value.trim();
      if (!value) {
        state.askError = t("Type a question first, or tap one of the ideas below.", "اكتب سؤال أولاً، أو اضغط على إحدى الأفكار تحت.");
        render(); $("#hubAskInput").focus(); return;
      }
      goAsk(value);
    } else if (f.dataset.form === "step") {
      event.preventDefault();
      if (state.step < 2) { if (!state[RQ[state.step].k]) return; state.step++; render(true); }
      else askAi();
    } else if (f.dataset.form === "add") {
      event.preventDefault();
      const name = $("#rdAddName"), species = name.value.trim();
      if (!species) { $("#rdAddErr").hidden = false; name.setAttribute("aria-invalid", "true"); name.focus(); return; }
      try {
        const room = $("#rdAddRoom").value.trim();
        if (await savePlant({ species, nickname: $("#rdAddNick").value.trim() || undefined, room: room ? roomKey(room) : undefined })) {
          $("#rdAdd").close(); await loadPlants(); toast(t("Plant added.", "تمت إضافة النبتة."));
        }
      } catch (e) { const fail = $("#rdAddFail"); fail.hidden = false; fail.textContent = e.message; }
    } else if (f.dataset.form === "edit") {
      event.preventDefault();
      const nick = $("#rdEditNick").value.trim(), room = $("#rdEditRoom").value.trim();
      const fail = $("#rdEditFail");
      if (!nick) { fail.hidden = false; fail.textContent = t("Give the plant a name.", "أعطِ النبتة اسماً."); $("#rdEditNick").focus(); return; }
      try {
        await api(`mine/${f.dataset.id}`, { method: "PUT", body: JSON.stringify({ nickname: nick, room: room ? roomKey(room) : "" }) });
        $("#rdEdit").close(); await loadPlants(); toast(t("Plant updated.", "تم تحديث النبتة."));
      } catch (e) { fail.hidden = false; fail.textContent = e.message; }
    }
  });
  root.addEventListener("input", (event) => {
    if (event.target.id === "rdAddName") $("#rdAddErr").hidden = true;
    if (event.target.id === "plQ") { state.q = event.target.value; paintGrid(); }
  });
  document.addEventListener("click", (event) => { if (event.target.id === "rdAdd" || event.target.id === "rdEdit") event.target.close(); });

  /* Offer to keep the diagnosed plant (summary card in the diagnosis view). */
  const saveBtn = $("#saveDiagnosed"), saveName = $("#saveDiagnosedName");
  let diagnosed = "";
  const labelSave = (done) => {
    saveBtn.innerHTML = I(done ? "check" : "plus") + (done ? t("Saved to my plants", "حُفظت في نباتاتي") : t("Save to my plants and follow up", "احفظها في نباتاتي وتابعها"));
    saveBtn.disabled = done;
  };
  document.addEventListener("agrismart:diagnosis", (event) => {
    diagnosed = event.detail.plant;
    try { window.AgrismartAuth?.writeUserData("agrismartDiagnoses", (Number(window.AgrismartAuth.readUserData("agrismartDiagnoses", 0)) || 0) + 1); } catch { /* counter is optional */ }
    saveBtn.hidden = false;
    saveName.hidden = Boolean(diagnosed);
    saveName.placeholder = t("Plant name", "اسم النبتة");
    labelSave(false);
  });
  saveBtn?.addEventListener("click", async () => {
    const species = diagnosed || saveName.value.trim();
    if (!species) return saveName.focus();
    try {
      if (await savePlant({ species })) { labelSave(true); saveName.hidden = true; toast(t("Saved to My plants.", "انحفظت في نباتاتي.")); }
    } catch (e) { saveBtn.textContent = e.message; }
  });

  window.addEventListener("hashchange", () => { route(); window.scrollTo({ top: 0 }); });
  // AI reasons are written in one language, so a switch clears them.
  document.addEventListener("agrismart:languagechange", () => { resetAdvice(); render(); });
  injectIcons();
  route();
})();
