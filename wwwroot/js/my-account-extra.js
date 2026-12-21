/* My Account: wishlist, achievements, daily quiz and the level shown on the identity card.
   Everything is computed from what the account really has (orders, wishlist, plants, diagnoses, quiz) and
   saved per user with AgrismartAuth.writeUserData. Nothing here is mock data. */
(() => {
  const root = document.getElementById("acct");
  const Auth = window.AgrismartAuth;
  if (!root || !Auth) return;
  let session = null;
  try { session = JSON.parse(localStorage.getItem("agrismartSession") || "null"); } catch { /* ignore */ }
  if (!session || !session.email) return;

  const $ = (s, r = document) => r.querySelector(s);
  const isAr = () => document.documentElement.lang === "ar" || document.documentElement.dir === "rtl";
  const t = (en, ar) => (isAr() ? ar : en);
  const esc = (v) => String(v ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  const P = {
    heart: '<path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/>',
    cart: '<circle cx="9" cy="20" r="1.5"/><circle cx="18" cy="20" r="1.5"/><path d="M3 4h2.5l2.2 11h11l2-8H6.5"/>',
    box: '<path d="M3 7.5 12 3l9 4.5v9L12 21l-9-4.5z"/><path d="m3 7.5 9 4.5 9-4.5M12 12v9"/>',
    leaf: '<path d="M5 19c0-8 5-13 14-14 0 9-5 14-13 14z"/><path d="M5 19c3-5 6-7 10-9"/>',
    doctor: '<path d="M6 3v6a4 4 0 0 0 8 0V3M10 13v2a4 4 0 0 0 8 0v-1"/><circle cx="18" cy="12" r="2"/>',
    bolt: '<path d="M13 3 5 14h6l-1 7 8-11h-6z"/>', flame: '<path d="M12 3c1 4 5 5.5 5 10a5 5 0 0 1-10 0c0-2 1-3 2-4 0 2 1 3 2 3 0-3-1-6 1-9z"/>',
    lock: '<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>', check: '<path d="m5 12.5 4.5 4.5L19 7"/>',
    trophy: '<path d="M8 4h8v6a4 4 0 0 1-8 0zM8 6H5a3 3 0 0 0 3 4M16 6h3a3 3 0 0 1-3 4M12 14v4M8 21h8M10 18h4"/>',
    gift: '<rect x="3" y="8" width="18" height="4"/><path d="M5 12v8h14v-8M12 8v12"/>', truck: '<path d="M2 6h12v10H2zM14 10h4l3 3v3h-7zM6 19h.01M17 19h.01"/>',
    arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>', star: '<path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z"/>',
  };
  const I = (n) => `<svg class="xc-ico" viewBox="0 0 24 24" aria-hidden="true">${P[n] || ""}</svg>`;

  /* ---------- data ---------- */
  const read = (key, fallback) => Auth.readUserData(key, fallback);
  const write = (key, value) => Auth.writeUserData(key, value);
  const wishlist = () => { const w = read("agrismartWishlist", {}); return w && typeof w === "object" ? w : {}; };
  const orders = () => {
    const list = read("agrismartOrders", []);
    const email = String(session.email).toLowerCase();
    return (Array.isArray(list) ? list : []).filter((o) => !o.customerEmail || String(o.customerEmail).toLowerCase() === email);
  };
  const diagnoses = () => Number(read("agrismartDiagnoses", 0)) || 0;
  const quiz = () => Object.assign({ last: "", score: 0, points: 0, streak: 0, perfect: false, best: 0 }, read("agrismartQuiz", {}));
  let plants = 0;
  const todayKey = () => { const d = new Date(); return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`; };
  const yesterdayKey = () => { const d = new Date(Date.now() - 86400000); return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`; };

  async function loadPlants() {
    try {
      const r = await fetch("/api/plants/mine", { headers: { accept: "application/json" } });
      if (!r.ok) return;
      const data = await r.json();
      plants = Array.isArray(data.plants) ? data.plants.length : 0;
    } catch { /* not signed in on the server: stays 0 */ }
    refresh();
  }

  const badges = () => {
    const q = quiz();
    return [
      { id: "order", ico: "box", en: "First order", ar: "أول طلب", den: "Place your first order", dar: "اعمل أول طلب", cur: orders().length, goal: 1 },
      { id: "plants", ico: "leaf", en: "Green thumb", ar: "إيد خضراء", den: "Add 3 plants to My plants", dar: "أضف ٣ نباتات إلى نباتاتي", cur: plants, goal: 3 },
      { id: "doctor", ico: "doctor", en: "Plant doctor", ar: "طبيب النبات", den: "Diagnose a plant with the AI", dar: "شخّص نبتة بالذكاء الاصطناعي", cur: diagnoses(), goal: 1 },
      { id: "wish", ico: "heart", en: "Collector", ar: "جامع نباتات", den: "Save 5 plants to your wishlist", dar: "احفظ ٥ نباتات بالمفضّلة", cur: Object.keys(wishlist()).length, goal: 5 },
      { id: "perfect", ico: "bolt", en: "Quiz whiz", ar: "نجم الأسئلة", den: "Get a perfect quiz score", dar: "احصل على علامة كاملة بالأسئلة", cur: q.perfect ? 1 : 0, goal: 1 },
      { id: "steady", ico: "drop", en: "Steady hand", ar: "إيد ثابتة", den: "Water your plants 7 days in a row", dar: "اسقِ نباتاتك ٧ أيام متتالية", cur: Number((read("agrismartPlantStreak", {}) || {}).best) || 0, goal: 7 },
      { id: "streak", ico: "flame", en: "On a roll", ar: "مواظب", den: "Play the quiz 3 days in a row", dar: "العب ٣ أيام متتالية", cur: q.streak, goal: 3 },
    ];
  };
  const points = () => badges().filter((b) => b.cur >= b.goal).length * 20 + quiz().points;
  const level = () => Math.floor(points() / 100) + 1;

  /* ---------- identity card + tab badges ---------- */
  function paintIdentity() {
    const pts = points(), pct = pts % 100, next = 100 - pct;
    $("#acctLevelLabel").textContent = t(`Level ${level()}`, `المستوى ${level()}`);
    $("#acctXpFill").style.width = pct + "%";
    $("#acctXpBar").setAttribute("aria-valuenow", pct);
    $("#acctXpBar").setAttribute("aria-label", t("Progress to next level", "التقدّم للمستوى التالي"));
    $("#acctXpText").textContent = t(`${next} points to level ${level() + 1}`, `باقي ${next} نقطة للمستوى ${level() + 1}`);
    const w = Object.keys(wishlist()).length;
    const b = $('[data-acct-badge="wishlist"]');
    if (b) { b.textContent = w; b.hidden = !w; }
  }

  /* ---------- wishlist ---------- */
  function paintWishlist() {
    const el = $("#acctWishlist"); if (!el) return;
    const w = wishlist(), keys = Object.keys(w);
    if (!keys.length) {
      el.innerHTML = `<div class="xc-empty"><span class="xc-eico">${I("heart")}</span><h3>${t("Your wishlist is empty", "مفضّلتك فاضية")}</h3><p>${t("Tap the heart on any plant to save it here.", "اضغط على القلب بأي نبتة لتنحفظ هون.")}</p><a class="xc-btn" href="/Shop">${t("Browse plants", "تصفّح النباتات")}</a></div>`;
      return;
    }
    el.innerHTML = `<div class="xc-cards">${keys.map((k) => { const it = w[k] || {}; return `<article class="xc-card"><button type="button" class="xc-heart" data-unwish="${esc(k)}" aria-label="${t("Remove from wishlist", "أزل من المفضّلة")}: ${esc(it.name)}"><svg viewBox="0 0 24 24" aria-hidden="true">${P.heart}</svg></button>
      <div class="xc-pic">${it.img ? `<img src="${esc(it.img)}" alt="" loading="lazy">` : ""}</div><div class="xc-body"><b>${esc(it.name || k)}</b><div class="xc-row"><span class="xc-price" dir="ltr">$${Number(it.price || 0).toFixed(2)}</span><button type="button" class="xc-btn" data-cart="${esc(k)}">${I("cart")}${t("Add to cart", "أضف للسلة")}</button></div></div></article>`; }).join("")}</div>`;
  }

  /* ---------- achievements ---------- */
  function paintAchievements() {
    const el = $("#acctAchievements"); if (!el) return;
    const pts = points(), pct = pts % 100;
    el.innerHTML = `<div class="xc-level"><div class="xc-ring" style="--p:${pct}"><span><small>${t("Level", "المستوى")}</small>${level()}</span></div><div><h3>${t(`${pts} points`, `${pts} نقطة`)}</h3><p>${t(`${100 - pct} more points to reach level ${level() + 1}. Each badge is worth 20 points, and the daily quiz adds more.`, `باقي ${100 - pct} نقطة لتوصل المستوى ${level() + 1}. كل شارة بـ ٢٠ نقطة، وسؤال اليوم بيضيف أكثر.`)}</p></div></div>
    <h3 class="xc-h">${t("Your badges", "شاراتك")}</h3><div class="xc-badges">${badges().map((b) => { const done = b.cur >= b.goal; return `<article class="xc-badge ${done ? "" : "is-locked"}"><span class="xc-badge-ico">${I(done ? b.ico : "lock")}</span><div><b>${t(b.en, b.ar)}</b><small>${t(b.den, b.dar)}</small></div>${done ? `<span class="xc-tag">${I("check")}${t("Earned", "تم الحصول عليها")}</span>` : `<div class="xc-bar" role="progressbar" aria-valuenow="${b.cur}" aria-valuemin="0" aria-valuemax="${b.goal}" aria-label="${t(b.en, b.ar)}"><i style="width:${(b.cur / b.goal) * 100}%"></i></div><small>${b.cur} / ${b.goal}</small>`}</article>`; }).join("")}</div>`;
  }

  /* ---------- daily quiz ---------- */
  const QUIZ = [
    [["How often should most houseplants be watered?", "كم مرة تُسقى معظم نباتات البيت؟"], [["Every day", "كل يوم"], ["When the top soil feels dry", "لما تنشف التربة من فوق"], ["Only once a month", "مرة بالشهر فقط"]], 1],
    [["Yellow lower leaves are most often a sign of…", "الأوراق السفلية الصفراء غالباً علامة على…"], [["Too much water", "زيادة سقاية"], ["Too little sun", "قلة شمس"], ["Too many leaves", "كثرة الأوراق"]], 0],
    [["Which plant copes best with low light?", "أي نبتة بتتحمل الإضاءة الضعيفة أكثر؟"], [["Cactus", "صبّار"], ["Snake plant", "نبتة جلد النمر"], ["Rosemary", "إكليل الجبل"]], 1],
  ];
  const run = { idx: 0, score: 0, picked: null };
  function paintPlay(focus) {
    const el = $("#acctPlay"); if (!el) return;
    const q = quiz(), played = q.last === todayKey();
    let body;
    if (played) {
      body = `<div class="xc-empty"><span class="xc-eico">${I("trophy")}</span><h3>${t(`You scored ${q.score} of 3 today`, `علامتك اليوم ${q.score} من ٣`)}</h3><p>${t("A new quiz opens tomorrow. Come back to keep your streak.", "رح يفتح سؤال جديد بكرا. ارجع عشان تحافظ على تتابعك.")}</p></div>`;
    } else {
      const [qq, opts, right] = QUIZ[run.idx];
      body = `<div role="group" aria-labelledby="xcq" class="xc-quiz"><div class="xc-row"><span class="xc-tag xc-tag--warn">${t(`Question ${run.idx + 1} of 3`, `السؤال ${run.idx + 1} من ٣`)}</span><span class="xc-muted">+10 ${t("points each", "نقاط لكل سؤال")}</span></div>
      <h3 id="xcq" tabindex="-1">${t(...qq)}</h3><div class="xc-opts">${opts.map(([e, a], i) => `<button type="button" class="xc-opt ${run.picked !== null ? (i === right ? "is-right" : i === run.picked ? "is-wrong" : "") : ""}" data-pick="${i}" ${run.picked !== null ? "disabled" : ""}><span class="k">${"ABC"[i]}</span>${t(e, a)}${run.picked !== null && i === right ? `<span style="margin-inline-start:auto">${I("check")}</span>` : ""}</button>`).join("")}</div>
      ${run.picked !== null ? `<div class="xc-row"><p class="xc-muted" role="status">${run.picked === right ? t("Correct! +10 points", "صح! +١٠ نقاط") : t("Not quite. The right answer is highlighted.", "مش تماماً. الجواب الصحيح مظلّل.")}</p><button type="button" class="xc-btn" data-next>${run.idx === 2 ? t("See my score", "شوف علامتي") : t("Next question", "السؤال التالي")}${I("arrow")}</button></div>` : ""}</div>`;
    }
    el.innerHTML = `<div class="xc-row" style="margin-bottom:14px"><h3 class="xc-h" style="margin:0">${t("Daily plant quiz", "سؤال النباتات اليومي")}</h3><span class="xc-pts">${I("star")}${points()} ${t("points", "نقطة")}</span></div>${body}
    <div class="xc-rewards" aria-labelledby="xcrw"><h3 class="xc-h" id="xcrw" style="margin:14px 0 0">${t("Rewards", "المكافآت")}</h3><p class="xc-muted" style="margin:0">${t("Rewards you can swap points for are on their way. Keep collecting.", "المكافآت اللي بتبدّل فيها النقاط جاية قريباً. كمّل اجمع نقاط.")}</p>
    ${[["gift", "5% off your next order", "خصم ٥٪ على طلبك القادم", 100], ["truck", "Free delivery", "توصيل مجاني", 250], ["leaf", "A free small plant", "نبتة صغيرة مجاناً", 500]].map(([ic, e, a, p]) => `<div class="xc-reward"><span class="xc-badge-ico">${I(ic)}</span><div><b>${t(e, a)}</b><div class="xc-muted">${p} ${t("points", "نقطة")}</div></div><span class="xc-tag xc-tag--warn">${t("Coming soon", "قريباً")}</span></div>`).join("")}</div>`;
    if (focus) $("#xcq")?.focus({ preventScroll: true });
  }
  function finishQuiz() {
    const q = quiz(), gained = run.score * 10;
    const streak = q.last === yesterdayKey() ? q.streak + 1 : 1;
    write("agrismartQuiz", { last: todayKey(), score: run.score, points: q.points + gained, streak, perfect: q.perfect || run.score === 3, best: Math.max(q.best, run.score) });
    run.idx = 0; run.score = 0; run.picked = null;
    refresh(); paintPlay(false);
    $("#acctPlay .xc-empty h3")?.setAttribute("tabindex", "-1"); $("#acctPlay .xc-empty h3")?.focus();
  }

  /* ---------- events ---------- */
  root.addEventListener("click", (e) => {
    const un = e.target.closest("[data-unwish]");
    if (un) { const w = wishlist(); delete w[un.dataset.unwish]; write("agrismartWishlist", w); window.dispatchEvent(new Event("agrismart:wishlistchange")); refresh(); return; }
    const c = e.target.closest("[data-cart]");
    if (c) {
      const k = c.dataset.cart, it = wishlist()[k]; if (!it) return;
      if (typeof window.addToCart === "function") {
        if (window.addToCart(k, it.name, Number(it.price), it.img) !== false) { const w = wishlist(); delete w[k]; write("agrismartWishlist", w); window.dispatchEvent(new Event("agrismart:wishlistchange")); refresh(); }
      } else location.href = "/Shop";
      return;
    }
    const pick = e.target.closest("[data-pick]");
    if (pick && run.picked === null) { run.picked = +pick.dataset.pick; if (run.picked === QUIZ[run.idx][2]) run.score++; paintPlay(false); $("[data-next]")?.focus(); return; }
    if (e.target.closest("[data-next]")) { if (run.idx === 2) finishQuiz(); else { run.idx++; run.picked = null; paintPlay(true); } }
  });

  function refresh() { paintIdentity(); paintWishlist(); paintAchievements(); paintPlay(false); }
  document.addEventListener("agrismart:languagechange", refresh);
  window.addEventListener("agrismart:wishlistchange", () => { paintIdentity(); paintWishlist(); paintAchievements(); });
  window.addEventListener("storage", () => refresh());
  // Refresh the panel a user opens, and move focus to its title.
  document.querySelectorAll("[data-account-tab]").forEach((tab) => tab.addEventListener("click", (ev) => {
    refresh();
    const panel = $(`[data-account-panel="${tab.dataset.accountTab}"]`);
    if (panel && ev.isTrusted) window.setTimeout(() => $(".account-panel-title", panel)?.focus({ preventScroll: true }), 0);
  }));
  refresh();
  loadPlants();
})();
