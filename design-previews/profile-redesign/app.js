/* Agrismart "My account" redesign preview. Mock data only, no network. */
(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const root = document.documentElement;
  const esc = (v) => String(v).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  const isAr = () => root.lang === "ar";
  const t = (en, ar) => (isAr() ? ar : en);

  /* ---------- icons ---------- */
  const P = {
    user: '<circle cx="12" cy="8" r="4"/><path d="M4 20c0-4 3.6-6 8-6s8 2 8 6"/>',
    box: '<path d="M3 7.5 12 3l9 4.5v9L12 21l-9-4.5z"/><path d="m3 7.5 9 4.5 9-4.5M12 12v9"/>',
    pin: '<path d="M12 21s7-6 7-11a7 7 0 0 0-14 0c0 5 7 11 7 11z"/><circle cx="12" cy="10" r="2.5"/>',
    heart: '<path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.600-7 10-7 10z"/>',
    lock: '<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
    trophy: '<path d="M8 4h8v6a4 4 0 0 1-8 0zM8 6H5a3 3 0 0 0 3 4M16 6h3a3 3 0 0 1-3 4M12 14v4M8 21h8M10 18h4"/>',
    game: '<rect x="2.500" y="7" width="19" height="10" rx="5"/><path d="M7 10v4M5 12h4M15.500 11h.01M18 13h.01"/>',
    logout: '<path d="M10 4H6a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h4"/><path d="M15 8l4 4-4 4M19 12H9"/>',
    camera: '<path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.500"/>',
    check: '<path d="m5 12.500 4.500 4.500L19 7"/>', plus: '<path d="M12 5v14M5 12h14"/>', x: '<path d="M6 6l12 12M18 6 6 18"/>',
    trash: '<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/>', edit: '<path d="M4 20h4L19 9l-4-4L4 16zM13 7l4 4"/>',
    eye: '<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>', eyeoff: '<path d="M3 3l18 18M10.500 6.200A9 9 0 0 1 12 6c6 0 10 6 10 6a17 17 0 0 1-3.200 3.800M6.300 7.500C3.700 9.300 2 12 2 12s4 7 10 7c1.600 0 3-.4 4.300-1M9.900 9.900a3 3 0 0 0 4.200 4.200"/>',
    star: '<path d="m12 3 2.700 5.600 6.100.9-4.400 4.300 1 6.100L12 17l-5.400 2.900 1-6.100L3.200 9.500l6.100-.9z"/>',
    leaf: '<path d="M5 19c0-8 5-13 14-14 0 9-5 14-13 14z"/><path d="M5 19c3-5 6-7 10-9"/>', drop: '<path d="M12 3s6 6.500 6 11a6 6 0 0 1-12 0c0-4.500 6-11 6-11z"/>',
    cart: '<circle cx="9" cy="20" r="1.500"/><circle cx="18" cy="20" r="1.500"/><path d="M3 4h2.500l2.200 11h11l2-8H6.500"/>', truck: '<path d="M2 6h12v10H2zM14 10h4l3 3v3h-7zM6 19h.01M17 19h.01"/>',
    flame: '<path d="M12 3c1 4 5 5.500 5 10a5 5 0 0 1-10 0c0-2 1-3 2-4 0 2 1 3 2 3 0-3-1-6 1-9z"/>', gift: '<rect x="3" y="8" width="18" height="4"/><path d="M5 12v8h14v-8M12 8v12M12 8S9 8 8.500 6a2.200 2.200 0 0 1 4-1.500C13 6 12 8 12 8zm0 0s3 0 3.500-2a2.200 2.200 0 0 0-4-1.500"/>',
    bolt: '<path d="M13 3 5 14h6l-1 7 8-11h-6z"/>', info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/>', home: '<path d="M4 11 12 4l8 7v9H4z"/><path d="M9 20v-6h6v6"/>',
    briefcase: '<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M9 7V5h6v2"/>', arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>', stethoscope: '<path d="M6 3v6a4 4 0 0 0 8 0V3M10 13v2a4 4 0 0 0 8 0v-1"/><circle cx="18" cy="12" r="2"/>',
  };
  const I = (n, c = "") => `<svg class="ico ${c}" viewBox="0 0 24 24" aria-hidden="true">${P[n] || ""}</svg>`;
  const plant = (k) => {
    const pots = { a: ["#c97b4f", "#3f9b52"], b: ["#d9d2c3", "#2c7a40"], c: ["#8a5a3b", "#6bb36f"] }[k] || ["#c97b4f", "#3f9b52"];
    return `<svg class="plant" viewBox="0 0 100 100" aria-hidden="true"><path d="M50 62C46 40 34 32 22 34c2 14 12 24 28 28z" fill="${pots[1]}"/><path d="M50 62c4-24 16-34 30-32-2 16-14 28-30 32z" fill="${pots[1]}" opacity=".85"/><path d="M50 62V38" stroke="${pots[1]}" stroke-width="3" stroke-linecap="round"/><path d="M30 64h40l-5 26H35z" fill="${pots[0]}"/><rect x="27" y="60" width="46" height="8" rx="3" fill="${pots[0]}"/></svg>`;
  };

  /* ---------- state + mock data ---------- */
  const S = {
    view: "details", filter: "all", points: 40, quizIdx: 0, quizDone: false, quizScore: 0, picked: null, quizPlayed: false,
    user: { first: "Wadea", last: "Yousef", phone: "+962 79 123 4567", gender: "male", email: "wadea@example.com", photo: "" },
    addresses: [
      { id: 1, label: ["Home", "البيت"], name: "Wadea Yousef", line: "Al-Rabyeh, Street 14, Building 8", city: ["Amman", "عمّان"], phone: "+962 79 123 4567", def: true, ico: "home" },
      { id: 2, label: ["Work", "الشغل"], name: "Wadea Yousef", line: "Abdali Boulevard, Office 304", city: ["Amman", "عمّان"], phone: "+962 79 123 4567", def: false, ico: "briefcase" },
    ],
    wish: [
      { id: 1, name: ["Monstera Deliciosa", "مونستيرا ديليسيوزا"], price: 24, tag: ["Easy care", "عناية سهلة"], k: "a" },
      { id: 2, name: ["Snake Plant", "نبتة جلد النمر"], price: 18.5, tag: ["Low light", "إضاءة ضعيفة"], k: "b" },
      { id: 3, name: ["Pothos in clay pot", "بوتس بأصيص فخاري"], price: 12, tag: ["Pet-friendly care", "مناسبة للبيت"], k: "c" },
    ],
    orders: [
      { id: "AG-20261204-7KQ2", date: "2026-12-04", status: "transit", step: 3, total: 47.5, items: ["a", "c"], count: 3 },
      { id: "AG-20261122-3MD9", date: "2026-11-22", status: "delivered", step: 4, total: 18.5, items: ["b"], count: 1 },
      { id: "AG-20261015-9ZP4", date: "2026-10-15", status: "delivered", step: 4, total: 62, items: ["a", "b", "c"], count: 5 },
    ],
  };
  const level = () => Math.floor(S.points / 100) + 1;
  const toNext = () => 100 - (S.points % 100);

  const MENU = [
    ["details", "user", ["My details", "بياناتي"]], ["orders", "box", ["My orders", "طلباتي"]], ["addresses", "pin", ["Addresses", "العناوين"]],
    ["wishlist", "heart", ["Wishlist", "المفضلة"]], ["password", "lock", ["Password", "كلمة المرور"]],
    ["achievements", "trophy", ["Achievements", "إنجازاتي"]], ["play", "game", ["Play & win", "العب واربح"]],
  ];
  const initials = () => (S.user.first[0] + (S.user.last[0] || "")).toUpperCase();
  const avatarHtml = (big) => `<span class="avatar" ${big ? "" : 'aria-hidden="true"'}>${S.user.photo ? `<img src="${S.user.photo}" alt="">` : esc(initials())}</span>`;

  /* ---------- shell ---------- */
  function side() {
    const pct = S.points % 100;
    $("#side").innerHTML = `<div class="me">${avatarHtml()}<div style="flex:1;min-width:0"><b>${t("Hi", "أهلاً")}, ${esc(S.user.first)}</b><span class="lvl">${t("Level", "المستوى")} ${level()}</span>
      <div class="xp" role="progressbar" aria-valuenow="${pct}" aria-valuemin="0" aria-valuemax="100" aria-label="${t("Progress to next level", "التقدّم للمستوى التالي")}"><i style="width:${pct}%"></i></div>
      <div class="xp-txt">${t(`${toNext()} points to level ${level() + 1}`, `باقي ${toNext()} نقطة للمستوى ${level() + 1}`)}</div></div></div>
    <nav class="menu" aria-label="${t("My account", "حسابي")}">${MENU.map(([id, ic, [en, ar]]) => `<a href="#${id}" ${S.view === id ? 'aria-current="page"' : ""}>${I(ic)}<span>${t(en, ar)}</span>${id === "wishlist" && S.wish.length ? `<span class="badge">${S.wish.length}</span>` : ""}${id === "orders" ? `<span class="badge">${S.orders.filter((o) => o.status !== "delivered").length || ""}</span>` : ""}</a>`).join("").replace('<span class="badge"></span>', "")}
      <hr><button type="button" class="logout" data-act="logout">${I("logout", "flip")}<span>${t("Log out", "تسجيل الخروج")}</span></button></nav>`;
    $("#siteNote").textContent = t("Signed in as", "مسجّل باسم") + " " + S.user.email;
  }
  const head = (title, sub, extra = "") => `<header class="p-head"><h1 tabindex="-1" id="ph">${title}</h1>${extra}<p>${sub}</p></header>`;

  /* ---------- views ---------- */
  const V = {};
  V.details = () => `${head(t("My details", "بياناتي"), t("Keep your name and contact details up to date so deliveries reach you.", "حافظ على اسمك وبيانات التواصل محدّثة ليوصلك الطلب بسهولة."))}
  <form class="card stack-lg" id="fDetails" novalidate>
    <div class="photo-row">${avatarHtml(true)}<div class="stack" style="gap:8px"><b>${t("Profile photo", "صورة الحساب")}</b><div class="row"><label class="btn btn--ghost btn--sm" style="cursor:pointer">${I("camera")}${t("Change photo", "غيّر الصورة")}<input class="sr-only" type="file" id="photoIn" accept="image/*"></label>${S.user.photo ? `<button type="button" class="btn btn--ghost btn--sm" data-act="rmphoto">${t("Remove", "احذف")}</button>` : ""}</div><span class="hint">${t("JPG or PNG. We shrink big photos for you.", "JPG أو PNG. بنصغّر الصور الكبيرة إلك.")}</span></div></div>
    <div class="grid2">
      <div class="field"><label for="first">${t("First name", "الاسم الأول")}</label><input class="input" id="first" value="${esc(S.user.first)}" autocomplete="given-name" dir="auto"><p class="err" id="e-first" role="alert" hidden></p></div>
      <div class="field"><label for="last">${t("Last name", "اسم العائلة")}</label><input class="input" id="last" value="${esc(S.user.last)}" autocomplete="family-name" dir="auto"></div>
      <div class="field"><label for="phone">${t("Phone", "رقم الهاتف")}</label><input class="input" id="phone" value="${esc(S.user.phone)}" type="tel" autocomplete="tel" dir="ltr" style="text-align:start"><p class="err" id="e-phone" role="alert" hidden></p></div>
      <div class="field"><label for="gender">${t("Gender (optional)", "الجنس (اختياري)")}</label><select class="input" id="gender">${[["", "Prefer not to say", "أفضّل عدم الذكر"], ["male", "Male", "ذكر"], ["female", "Female", "أنثى"]].map(([v, e, a]) => `<option value="${v}" ${S.user.gender === v ? "selected" : ""}>${t(e, a)}</option>`).join("")}</select></div>
      <div class="field" style="grid-column:1/-1"><label for="email">${t("Email", "البريد الإلكتروني")}</label><input class="input" id="email" value="${esc(S.user.email)}" readonly dir="ltr" style="text-align:start"><span class="hint">${I("check")} ${t("Verified. To change your email, contact support.", "موثّق. لتغيير البريد تواصل مع الدعم.")}</span></div>
    </div>
    <div class="row"><button class="btn" type="submit">${t("Save changes", "احفظ التغييرات")}</button><button class="btn btn--ghost" type="button" data-act="reset">${t("Cancel", "إلغاء")}</button></div>
  </form>`;

  const STATUS = { transit: [["On the way", "بالطريق"], "tag--blue"], delivered: [["Delivered", "تم التسليم"], ""], prep: [["Preparing", "قيد التجهيز"], "tag--warn"] };
  const dfmt = (d) => new Date(d).toLocaleDateString(isAr() ? "ar-JO" : "en-GB", { day: "numeric", month: "short", year: "numeric" });
  V.orders = () => {
    const list = S.orders.filter((o) => S.filter === "all" || (S.filter === "active" ? o.status !== "delivered" : o.status === "delivered"));
    const steps = [["Placed", "تم الطلب"], ["Packed", "تم التجهيز"], ["On the way", "بالطريق"], ["Delivered", "تم التسليم"]];
    return `${head(t("My orders", "طلباتي"), t("Track what is on its way and reorder your favourites.", "تابع طلباتك الحالية وأعد طلب المفضّل عندك."))}
    <div class="filters" role="group" aria-label="${t("Filter orders", "تصفية الطلبات")}">${[["all", "All", "الكل"], ["active", "In progress", "قيد التنفيذ"], ["done", "Delivered", "تم التسليم"]].map(([k, e, a]) => `<button type="button" class="pill" data-filter="${k}" aria-pressed="${S.filter === k}">${t(e, a)}</button>`).join("")}</div>
    ${list.length ? list.map((o) => `<article class="card order" aria-labelledby="o-${o.id}"><div class="order-top"><div><b id="o-${o.id}" dir="ltr">#${o.id}</b><div class="muted small">${dfmt(o.date)} · ${t(`${o.count} items`, `${o.count} منتجات`)}</div></div><span class="tag ${STATUS[o.status][1]}">${t(...STATUS[o.status][0])}</span></div>
      <div class="order-items">${o.items.map((k) => `<span class="thumb">${plant(k)}</span>`).join("")}</div>
      <ol class="track" aria-label="${t("Order progress", "تقدّم الطلب")}">${steps.map(([e, a], i) => `<li class="${i < o.step ? "on" : ""}" ${i === o.step - 1 ? 'aria-current="step"' : ""}>${t(e, a)}</li>`).join("")}</ol>
      <div class="order-foot"><span class="total" dir="ltr">$${o.total.toFixed(2)}</span><div class="row"><button class="btn btn--ghost btn--sm" data-act="reorder">${I("cart")}${t("Order again", "أعد الطلب")}</button>${o.status !== "delivered" ? `<button class="btn btn--sm" data-act="track">${I("truck")}${t("Track order", "تتبّع الطلب")}</button>` : ""}</div></div></article>`).join("")
        : `<div class="card empty"><span class="ring">${I("box")}</span><h2>${t("No orders here yet", "ما في طلبات هون لسا")}</h2><p class="muted">${t("When you place an order it will show up here.", "لما تعمل طلب رح يظهر هون.")}</p><a class="btn" href="#orders" data-filter="all">${t("Show all orders", "اعرض كل الطلبات")}</a></div>`}`;
  };

  V.addresses = () => `${head(t("Addresses", "العناوين"), t("Where should we deliver? Pick a default for faster checkout.", "وين بدنا نوصّل؟ اختر عنوان افتراضي لدفع أسرع."))}
    <div class="cards">${S.addresses.map((a) => `<article class="card addr ${a.def ? "is-default" : ""}" aria-label="${t(...a.label)}"><span class="addr-ico">${I(a.ico)}</span><div class="row" style="gap:8px"><b>${t(...a.label)}</b>${a.def ? `<span class="tag">${I("check")}${t("Default", "الافتراضي")}</span>` : ""}</div>
      <address>${esc(a.name)}<br>${esc(a.line)}<br>${t(...a.city)}<br><span dir="ltr">${esc(a.phone)}</span></address>
      <div class="acts"><button class="btn btn--ghost btn--sm" data-edit="${a.id}">${I("edit")}${t("Edit", "عدّل")}</button>${a.def ? "" : `<button class="btn btn--ghost btn--sm" data-default="${a.id}">${t("Make default", "اجعله افتراضي")}</button><button class="icon-btn" data-del="${a.id}" aria-label="${t("Delete", "احذف")} ${t(...a.label)}">${I("trash")}</button>`}</div></article>`).join("")}
      <button class="add-card" data-act="addaddr">${I("plus")}<span>${t("Add a new address", "أضف عنوان جديد")}</span></button></div>`;

  V.wishlist = () => `${head(t("Wishlist", "المفضّلة"), t("Plants you love, saved for later.", "النباتات اللي حبيتها، محفوظة لوقت لاحق."))}
    ${S.wish.length ? `<div class="cards">${S.wish.map((w) => `<article class="card wish"><button class="icon-btn heart-btn" data-unwish="${w.id}" aria-label="${t("Remove from wishlist", "أزل من المفضّلة")}: ${t(...w.name)}">${I("heart")}</button><div class="pic">${plant(w.k)}</div><div class="body"><span class="tag" style="justify-self:start">${t(...w.tag)}</span><b>${t(...w.name)}</b><div class="row" style="justify-content:space-between"><span class="price" dir="ltr">$${w.price.toFixed(2)}</span><button class="btn btn--sm" data-act="addcart">${I("cart")}${t("Add to cart", "أضف للسلة")}</button></div></div></article>`).join("")}</div>`
      : `<div class="card empty"><span class="ring">${I("heart")}</span><h2>${t("Your wishlist is empty", "مفضّلتك فاضية")}</h2><p class="muted">${t("Tap the heart on any plant to save it here.", "اضغط على القلب بأي نبتة لتنحفظ هون.")}</p><a class="btn" href="#wishlist">${t("Browse plants", "تصفّح النباتات")}</a></div>`}`;

  const PW = [["len", ["At least 8 characters", "٨ أحرف على الأقل"], (v) => v.length >= 8], ["num", ["A number", "رقم"], (v) => /\d/.test(v)], ["up", ["An upper-case letter", "حرف كبير"], (v) => /[A-Z]/.test(v)], ["sp", ["A symbol", "رمز"], (v) => /[^A-Za-z0-9]/.test(v)]];
  V.password = () => `${head(t("Password", "كلمة المرور"), t("Use a strong password you do not use anywhere else.", "استخدم كلمة مرور قوية ما بتستخدمها بمكان ثاني."))}
  <form class="card stack-lg" id="fPw" novalidate style="max-width:640px">${[["cur", "Current password", "كلمة المرور الحالية", "current-password"], ["new", "New password", "كلمة المرور الجديدة", "new-password"], ["conf", "Confirm new password", "تأكيد كلمة المرور الجديدة", "new-password"]].map(([id, e, a, ac]) => `<div class="field"><label for="${id}">${t(e, a)}</label><div class="pw"><input class="input" id="${id}" type="password" autocomplete="${ac}" dir="ltr" style="text-align:start"><button type="button" data-eye="${id}" aria-label="${t("Show password", "أظهر كلمة المرور")}" aria-pressed="false">${I("eye")}</button></div><p class="err" id="e-${id}" role="alert" hidden></p></div>`).join("")}
    <div class="stack" style="gap:10px"><div class="meter" id="meter" data-s="0" aria-hidden="true"><i></i><i></i><i></i><i></i></div><ul class="checks" id="checks">${PW.map(([k, [e, a]]) => `<li data-k="${k}">${I("check")}<span>${t(e, a)}</span></li>`).join("")}</ul></div>
    <div class="row"><button class="btn" type="submit">${t("Update password", "حدّث كلمة المرور")}</button></div></form>`;

  const BADGES = () => [
    ["First order", "أول طلب", "Place your first order", "اعمل أول طلب", "box", 1, 1], ["Green thumb", "إيد خضراء", "Add 3 plants to My plants", "أضف ٣ نباتات إلى نباتاتي", "leaf", 2, 3],
    ["Plant doctor", "طبيب النبات", "Diagnose a plant with the AI", "شخّص نبتة بالذكاء الاصطناعي", "stethoscope", 0, 1], ["Collector", "جامع نباتات", "Save 5 plants to your wishlist", "احفظ ٥ نباتات بالمفضّلة", "heart", S.wish.length, 5],
    ["Quiz whiz", "نجم الأسئلة", "Get a perfect quiz score", "احصل على علامة كاملة بالأسئلة", "bolt", S.quizPlayed && S.quizScore === 3 ? 1 : 0, 1], ["On a roll", "مواظب", "Play 3 days in a row", "العب ٣ أيام متتالية", "flame", S.quizPlayed ? 2 : 1, 3],
  ];
  V.achievements = () => `${head(t("Achievements", "إنجازاتي"), t("Small wins as you grow. Every badge adds points.", "إنجازات صغيرة وانت عم تزرع. كل شارة بتضيف نقاط."))}
  <div class="card level-card"><div class="level-ring" style="--p:${S.points % 100}"><span><small>${t("Level", "المستوى")}</small>${level()}</span></div><div><h2>${t(`${S.points} points`, `${S.points} نقطة`)}</h2><p>${t(`${toNext()} more points to reach level ${level() + 1}. Order, diagnose and play to earn them.`, `باقي ${toNext()} نقطة لتوصل المستوى ${level() + 1}. اطلب وشخّص والعب لتجمعها.`)}</p></div></div>
  <h2 style="margin:24px 0 12px;font-size:1.2rem">${t("Your badges", "شاراتك")}</h2>
  <div class="badges">${BADGES().map(([e, a, de, da, ic, cur, goal]) => { const done = cur >= goal; return `<article class="card badge-card ${done ? "" : "locked"}"><span class="badge-ico">${I(done ? ic : "lock")}</span><div><b>${t(e, a)}</b><span class="muted small">${t(de, da)}</span></div>${done ? `<span class="tag">${I("check")}${t("Earned", "تم الحصول عليها")}</span>` : `<div class="bar" role="progressbar" aria-valuenow="${cur}" aria-valuemin="0" aria-valuemax="${goal}" aria-label="${t(e, a)}"><i style="width:${(cur / goal) * 100}%"></i></div><span class="hint">${cur} / ${goal}</span>`}</article>`; }).join("")}</div>`;

  const QUIZ = [
    [["How often should most houseplants be watered?", "كم مرة تُسقى معظم نباتات البيت؟"], [["Every day", "كل يوم"], ["When the top soil feels dry", "لما تنشف التربة من فوق"], ["Only once a month", "مرة بالشهر فقط"]], 1],
    [["Yellow lower leaves are most often a sign of…", "الأوراق السفلية الصفراء غالباً علامة على…"], [["Too much water", "زيادة سقاية"], ["Too little sun", "قلة شمس"], ["Too many leaves", "كثرة الأوراق"]], 0],
    [["Which plant copes best with low light?", "أي نبتة بتتحمل الإضاءة الضعيفة أكثر؟"], [["Cactus", "صبّار"], ["Snake plant", "نبتة جلد النمر"], ["Rosemary", "إكليل الجبل"]], 1],
  ];
  const REWARDS = [[100, "5% off your next order", "خصم ٥٪ على طلبك القادم", "gift"], [250, "Free delivery", "توصيل مجاني", "truck"], [500, "A free small plant", "نبتة صغيرة مجاناً", "leaf"]];
  V.play = () => {
    let quiz;
    if (S.quizDone) quiz = `<div class="empty"><span class="ring">${I("trophy")}</span><h2>${t(`You scored ${S.quizScore} of 3`, `علامتك ${S.quizScore} من ٣`)}</h2><p class="muted">${t(`+${S.quizScore * 10} points added. A new quiz opens tomorrow.`, `انضافت ${S.quizScore * 10} نقطة. رح يفتح سؤال جديد بكرا.`)}</p></div>`;
    else { const [q, opts, right] = QUIZ[S.quizIdx]; quiz = `<div class="stack" role="group" aria-labelledby="qq"><div class="row" style="justify-content:space-between"><span class="tag tag--warn">${t(`Question ${S.quizIdx + 1} of 3`, `السؤال ${S.quizIdx + 1} من ٣`)}</span><span class="muted small">+10 ${t("points each", "نقاط لكل سؤال")}</span></div><h2 id="qq" style="font-size:1.25rem">${t(...q)}</h2>
      <div class="quiz-opts">${opts.map(([e, a], i) => `<button type="button" class="q-opt ${S.picked !== null ? (i === right ? "right" : i === S.picked ? "wrong" : "") : ""}" data-pick="${i}" ${S.picked !== null ? "disabled" : ""}><span class="k">${"ABC"[i]}</span>${t(e, a)}${S.picked !== null && i === right ? `<span style="margin-inline-start:auto">${I("check")}</span>` : ""}</button>`).join("")}</div>
      ${S.picked !== null ? `<div class="row"><p class="muted" role="status">${S.picked === right ? t("Correct! +10 points", "صح! +١٠ نقاط") : t("Not quite. The right answer is highlighted.", "مش تماماً. الجواب الصحيح مظلّل.")}</p><button class="btn grow" data-act="next" style="margin-inline-start:auto">${S.quizIdx === 2 ? t("See my score", "شوف علامتي") : t("Next question", "السؤال التالي")}${I("arrow", "flip")}</button></div>` : ""}</div>`; }
    return `${head(t("Play & win", "العب واربح"), t("A quick plant quiz each day. Collect points and swap them for rewards.", "سؤال سريع عن النباتات كل يوم. اجمع نقاط وبدّلها بمكافآت."), `<span class="pts grow">${I("star")}${S.points} ${t("points", "نقطة")}</span>`)}
    <div class="stack-lg"><section class="card" aria-label="${t("Daily quiz", "سؤال اليوم")}"><h2 style="margin-bottom:14px;font-size:1.15rem">${I("bolt")} ${t("Daily plant quiz", "سؤال النباتات اليومي")}</h2>${quiz}</section>
    <section class="card" aria-labelledby="rw"><h2 id="rw" style="margin-bottom:14px;font-size:1.15rem">${t("Rewards", "المكافآت")}</h2><div class="rewards">${REWARDS.map(([pts, e, a, ic], i) => `<div class="reward"><span class="addr-ico">${I(ic)}</span><div><b>${t(e, a)}</b><div class="muted small">${pts} ${t("points", "نقطة")}</div></div><button class="btn btn--sm ${S.points >= pts ? "btn--lime" : "btn--ghost"}" data-redeem="${i}" ${S.points >= pts ? "" : "disabled"}>${S.points >= pts ? t("Redeem", "استبدل") : t(`${pts - S.points} to go`, `باقي ${pts - S.points}`)}</button></div>`).join("")}</div></section></div>`;
  };

  /* ---------- render + routing ---------- */
  function render(focus = true) {
    side();
    $("#panel").innerHTML = V[S.view]();
    if (S.view === "password") pwBind();
    if (focus) $("#ph")?.focus({ preventScroll: true });
  }
  function route() {
    const h = location.hash.slice(1);
    S.view = V[h] ? h : "details";
    S.picked = null;
    render();
    window.scrollTo({ top: 0 });
  }
  window.addEventListener("hashchange", route);

  /* ---------- toasts, dialog ---------- */
  function toast(msg, undo) {
    const el = document.createElement("div"); el.className = "toast"; el.append(msg);
    if (undo) { const b = document.createElement("button"); b.type = "button"; b.textContent = t("Undo", "تراجع"); b.onclick = () => { undo(); el.remove(); }; el.append(b); }
    $("#toasts").append(el); setTimeout(() => el.remove(), undo ? 6500 : 3800);
  }
  const dlg = $("#dlg");
  function openDlg(html) { dlg.innerHTML = html; dlg.showModal(); (dlg.querySelector("[autofocus]") || dlg.querySelector("input,button"))?.focus(); }
  dlg.addEventListener("click", (e) => { if (e.target === dlg) dlg.close(); });

  function addrForm(a) {
    const n = a || { label: ["", ""], name: `${S.user.first} ${S.user.last}`, line: "", city: ["", ""], phone: S.user.phone };
    openDlg(`<form method="dialog" id="fAddr" novalidate data-id="${a ? a.id : ""}"><h2>${a ? t("Edit address", "عدّل العنوان") : t("Add a new address", "أضف عنوان جديد")}</h2>
      <div class="field"><label for="al">${t("Name this place", "سمّي المكان")}</label><input class="input" id="al" value="${esc(t(...n.label))}" placeholder="${t("Home, Work…", "البيت، الشغل…")}" autofocus dir="auto"></div>
      <div class="field"><label for="ad">${t("Street and building", "الشارع والمبنى")}</label><input class="input" id="ad" value="${esc(n.line)}" dir="auto"><p class="err" id="e-ad" role="alert" hidden>${I("info")}${t("Please enter the street and building.", "اكتب الشارع والمبنى.")}</p></div>
      <div class="grid2"><div class="field"><label for="ac">${t("City", "المدينة")}</label><select class="input" id="ac">${[["Amman", "عمّان"], ["Zarqa", "الزرقاء"], ["Irbid", "إربد"], ["Aqaba", "العقبة"]].map(([e, ar]) => `<option ${n.city[0] === e ? "selected" : ""} value="${e}">${t(e, ar)}</option>`).join("")}</select></div>
      <div class="field"><label for="ap">${t("Phone", "الهاتف")}</label><input class="input" id="ap" value="${esc(n.phone)}" type="tel" dir="ltr" style="text-align:start"></div></div>
      <div class="acts"><button type="button" class="btn btn--ghost" data-close>${t("Cancel", "إلغاء")}</button><button class="btn" type="submit">${t("Save address", "احفظ العنوان")}</button></div></form>`);
  }

  /* ---------- password bits ---------- */
  function pwBind() {
    $("#new").addEventListener("input", (e) => {
      const v = e.target.value; let score = 0;
      PW.forEach(([k, , fn]) => { const ok = fn(v); if (ok) score++; $(`#checks [data-k=${k}]`).classList.toggle("ok", ok); });
      $("#meter").dataset.s = v ? score : 0;
    });
  }

  /* ---------- events ---------- */
  document.addEventListener("click", (e) => {
    const f = e.target.closest("[data-filter]"); if (f) { S.filter = f.dataset.filter; render(false); $(`[data-filter="${S.filter}"]`)?.focus(); return; }
    const eye = e.target.closest("[data-eye]");
    if (eye) { const inp = $("#" + eye.dataset.eye); const show = inp.type === "password"; inp.type = show ? "text" : "password"; eye.innerHTML = I(show ? "eyeoff" : "eye"); eye.setAttribute("aria-pressed", show); eye.setAttribute("aria-label", show ? t("Hide password", "أخفِ كلمة المرور") : t("Show password", "أظهر كلمة المرور")); return; }
    if (e.target.closest("[data-close]")) { dlg.close(); return; }
    const b = e.target.closest("[data-act],[data-edit],[data-default],[data-del],[data-unwish],[data-pick],[data-redeem]"); if (!b) return;
    const d = b.dataset;
    if (d.edit) addrForm(S.addresses.find((a) => a.id == d.edit));
    else if (d.default) { S.addresses.forEach((a) => (a.def = a.id == d.default)); S.addresses.sort((a, b) => b.def - a.def); render(false); toast(t("Default address updated.", "تم تحديث العنوان الافتراضي.")); }
    else if (d.del) { const i = S.addresses.findIndex((a) => a.id == d.del), [gone] = S.addresses.splice(i, 1); render(false); toast(t("Address deleted.", "تم حذف العنوان."), () => { S.addresses.splice(i, 0, gone); render(false); }); }
    else if (d.unwish) { const i = S.wish.findIndex((w) => w.id == d.unwish), [gone] = S.wish.splice(i, 1); render(false); toast(t("Removed from wishlist.", "تمت الإزالة من المفضّلة."), () => { S.wish.splice(i, 0, gone); render(false); }); }
    else if (d.pick !== undefined) { S.picked = +d.pick; if (S.picked === QUIZ[S.quizIdx][2]) { S.quizScore++; S.points += 10; } render(false); $("[data-act=next]")?.focus(); }
    else if (d.redeem !== undefined) { const [pts, e1, a1] = REWARDS[d.redeem]; S.points -= pts; render(false); openDlg(`<form method="dialog"><h2>${I("gift")} ${t("Reward unlocked", "فتحت المكافأة")}</h2><p>${t(e1, a1)}</p><p class="pts" style="justify-self:start" dir="ltr">AGRI-${Math.random().toString(36).slice(2, 8).toUpperCase()}</p><p class="hint">${t("Preview only: no real code is created.", "مجرد معاينة: ما بنتج كود حقيقي.")}</p><div class="acts"><button class="btn" data-close type="button" autofocus>${t("Done", "تمام")}</button></div></form>`); }
    else switch (d.act) {
      case "next": if (S.quizIdx === 2) { S.quizDone = true; S.quizPlayed = true; } else { S.quizIdx++; S.picked = null; } render(false); $("#qq, .empty h2")?.setAttribute("tabindex", "-1"); ($("#qq") || $(".empty h2"))?.focus(); break;
      case "logout": openDlg(`<form method="dialog"><h2>${t("Log out?", "تسجيل الخروج؟")}</h2><p class="muted">${t("You can sign back in any time. Your cart and plants stay saved.", "بتقدر ترجع تسجّل دخول بأي وقت. السلة ونباتاتك بتضل محفوظة.")}</p><div class="acts"><button type="button" class="btn btn--ghost" data-close autofocus>${t("Stay signed in", "خليني مسجّل")}</button><button class="btn btn--danger" type="button" data-close data-bye>${I("logout", "flip")}${t("Log out", "اخرج")}</button></div></form>`); dlg.querySelector("[data-bye]").addEventListener("click", () => toast(t("Preview: you would be signed out here.", "معاينة: هون رح يتم تسجيل خروجك.")), { once: true }); break;
      case "reset": render(false); toast(t("Changes discarded.", "تم تجاهل التغييرات.")); break;
      case "rmphoto": S.user.photo = ""; render(false); break;
      case "addaddr": addrForm(); break;
      case "addcart": toast(t("Added to cart (preview).", "أُضيف للسلة (معاينة).")); break;
      case "reorder": toast(t("Items added to your cart (preview).", "أُضيفت المنتجات للسلة (معاينة).")); break;
      case "track": toast(t("Opens the order tracking page.", "بيفتح صفحة تتبّع الطلب.")); break;
    }
  });

  document.addEventListener("change", (e) => {
    if (e.target.id !== "photoIn") return;
    const file = e.target.files[0]; if (!file) return;
    if (!file.type.startsWith("image/")) return toast(t("Please choose an image.", "اختر صورة."));
    const r = new FileReader(); r.onload = () => { S.user.photo = r.result; render(false); toast(t("Photo updated (not saved yet).", "تم تغيير الصورة (لسا ما انحفظت).")); }; r.readAsDataURL(file);
  });

  const setErr = (id, msg) => { const el = $("#e-" + id), inp = $("#" + id); if (!el) return; el.hidden = !msg; el.innerHTML = msg ? I("info") + esc(msg) : ""; inp?.setAttribute("aria-invalid", msg ? "true" : "false"); if (inp) inp.setAttribute("aria-describedby", msg ? "e-" + id : ""); };
  document.addEventListener("submit", (e) => {
    const f = e.target;
    if (f.id === "fDetails") {
      e.preventDefault(); let bad = null;
      const first = $("#first").value.trim(), phone = $("#phone").value.trim();
      setErr("first", first ? "" : t("Please enter your first name.", "اكتب اسمك الأول.")); if (!first) bad = "first";
      const okPhone = /^\+?[\d\s-]{8,16}$/.test(phone); setErr("phone", okPhone ? "" : t("Enter a valid phone number.", "اكتب رقم هاتف صحيح.")); if (!okPhone && !bad) bad = "phone";
      if (bad) return $("#" + bad).focus();
      Object.assign(S.user, { first, last: $("#last").value.trim(), phone, gender: $("#gender").value }); render(false); toast(t("Your details were saved.", "تم حفظ بياناتك."));
    } else if (f.id === "fPw") {
      e.preventDefault(); let bad = null; const cur = $("#cur").value, nw = $("#new").value, cf = $("#conf").value;
      setErr("cur", cur ? "" : t("Enter your current password.", "اكتب كلمة المرور الحالية.")); if (!cur) bad = "cur";
      const strong = PW.every(([, , fn]) => fn(nw)); setErr("new", strong ? "" : t("Your new password does not meet all the rules yet.", "كلمة المرور الجديدة ما حققت كل الشروط بعد.")); if (!strong && !bad) bad = "new";
      setErr("conf", cf && cf === nw ? "" : t("The two passwords do not match.", "كلمتا المرور غير متطابقتين.")); if (!(cf && cf === nw) && !bad) bad = "conf";
      if (bad) return $("#" + bad).focus(); f.reset(); render(false); toast(t("Password updated.", "تم تحديث كلمة المرور."));
    } else if (f.id === "fAddr") {
      e.preventDefault(); const line = $("#ad").value.trim(); setErr("ad", line ? "" : "x"); if (!line) { $("#e-ad").hidden = false; return $("#ad").focus(); }
      const [, ar] = [["Amman", "عمّان"], ["Zarqa", "الزرقاء"], ["Irbid", "إربد"], ["Aqaba", "العقبة"]].find(([en]) => en === $("#ac").value);
      const label = $("#al").value.trim() || t("Other", "آخر"), id = f.dataset.id;
      const rec = { label: [label, label], name: `${S.user.first} ${S.user.last}`, line, city: [$("#ac").value, ar], phone: $("#ap").value.trim(), def: false, ico: "pin" };
      if (id) Object.assign(S.addresses.find((a) => a.id == id), rec, { ico: S.addresses.find((a) => a.id == id).ico }); else S.addresses.push({ id: Date.now(), ...rec });
      dlg.close(); render(false); toast(t("Address saved.", "تم حفظ العنوان."));
    }
  });

  /* ---------- demo controls ---------- */
  $("#langBtn").addEventListener("click", () => { const ar = !isAr(); root.lang = ar ? "ar" : "en"; root.dir = ar ? "rtl" : "ltr"; $("#langBtn").textContent = ar ? "English" : "العربية"; $("#themeBtn").textContent = root.dataset.theme === "dark" ? t("Light", "فاتح") : t("Dark", "غامق"); dlg.close(); render(false); });
  $("#themeBtn").addEventListener("click", () => { const dark = root.dataset.theme !== "dark"; root.dataset.theme = dark ? "dark" : "light"; $("#themeBtn").textContent = dark ? t("Light", "فاتح") : t("Dark", "غامق"); $("#themeBtn").setAttribute("aria-pressed", dark); });
  route();
})();
