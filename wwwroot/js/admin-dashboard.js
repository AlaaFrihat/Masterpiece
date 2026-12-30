document.addEventListener("DOMContentLoaded", () => {
  const F = window.AgrismartFigures;
  const { t, number, money, esc, name, set } = F;
  const byId = (id) => document.getElementById(id);
  const periods = ["today", "7d", "month"];
  let period = "7d";
  let series = "sales";
  let data = null;
  let request = 0;

  const toast = (text) => {
    const el = byId("adminToast");
    if (!el) return;
    el.textContent = text;
    el.classList.add("show");
    clearTimeout(el._timer);
    el._timer = setTimeout(() => el.classList.remove("show"), 2400);
  };

  const session = window.AgrismartAdmin?.session();
  if (session?.name) {
    if (byId("adminName")) byId("adminName").textContent = session.name;
    byId("welcomeName").textContent = session.name.split(" ")[0];
  }

  const states = () => ({
    new: ["amber", t("New", "جديد")],
    packing: ["amber", t("Preparing", "قيد التجهيز")],
    ready: ["amber", t("Ready to ship", "جاهز للشحن")],
    transit: ["blue", t("On the way", "في الطريق")],
    delivered: ["green", t("Delivered", "تم التسليم")],
    failed: ["amber", t("Delivery failed", "تعذّر التسليم")],
    returned: ["amber", t("Returned", "مُرجع")],
    cancelled: ["amber", t("Cancelled", "ملغى")],
    refunded: ["amber", t("Refunded", "تم رد المبلغ")],
  });
  const itemsText = (order) => order.items.map((i) => `${i.name} × ${i.qty}`).join(", ");

  function drawAttention() {
    const items = [];
    const open = data.report.open;
    const add = (tone, icon, title, sub, href, action) => items.push({ tone, icon, title, sub, href, action });
    if (data.pendingNurseries)
      add("amber", "⏳", t(`New nursery applications: ${data.pendingNurseries}`, `طلبات مشاتل جديدة: ${data.pendingNurseries}`),
        t("Waiting for your approval", "بانتظار موافقتك"), "/Admin/Nurseries", t("Review", "راجع"));
    if (open.failed)
      add("red", "!", t(`Failed deliveries: ${open.failed}`, `توصيلات متعذّرة: ${open.failed}`),
        t("Send again or return", "أعد الإرسال أو سجّل الإرجاع"), "/Admin/Live", t("Open orders", "افتح الطلبات"));
    if (open.ready)
      add("amber", "▣", t(`Ready to ship: ${open.ready}`, `جاهزة للشحن: ${open.ready}`),
        t("Assign a carrier", "عيّن شركة التوصيل"), "/Admin/Live", t("Open orders", "افتح الطلبات"));
    data.stock.low.forEach((p) =>
      add(p.stock ? "amber" : "red", "!", `${name(p)}: ${p.stock ? t(`${p.stock} left`, `بقي ${p.stock}`) : t("sold out", "نفدت الكمية")}`,
        t("Restock the warehouse", "أعد تعبئة المستودع"), "/Admin/Inventory", t("Open inventory", "افتح المخزون")));
    set("attentionCount", items.length ? t(`${items.length} to review`, `للمراجعة: ${items.length}`) : t("All clear", "كل شيء تمام"));
    byId("attentionList").innerHTML = items.length
      ? items.map((it) => `<div><b class="alert-icon ${it.tone}">${it.icon}</b><span><strong>${esc(it.title)}</strong><small>${esc(it.sub)}</small></span><a class="ag-btn ag-btn--primary alert-action" href="${it.href}">${esc(it.action)}</a></div>`).join("")
      : `<div><b class="alert-icon green">✓</b><span><strong>${t("Nothing needs your attention right now", "لا شيء يحتاج انتباهك الآن")}</strong></span></div>`;
  }

  function drawChart() {
    const rows = data.report.series;
    const values = rows.map((r) => r[series]);
    const max = Math.max(0, ...values);
    const line = F.points(values, max, 700, 220);
    document.querySelector(".sales-panel .line").setAttribute("points", line);
    document.querySelector(".sales-panel .area").setAttribute("points", `0,220 ${line} 700,220`);
    byId("salesLabels").innerHTML = F.labels(rows, 6);
    const best = rows[values.indexOf(max)];
    const shown = series === "sales" ? money(max) : number(max);
    set("salesPeak", max
      ? t(`● Best: ${shown} on ${F.bucket(best.day, rows)}`, `● الأعلى: ${shown} في ${F.bucket(best.day, rows)}`)
      : t("No delivered sales in this period", "لا مبيعات مسلّمة في هذه الفترة"));
  }

  function draw() {
    if (!data) return;
    const r = data.report;
    set("salesTotal", money(r.sales));
    set("salesChange", F.change(r.sales, r.previousSales));
    set("ordersOpen", number(r.open.total));
    set("ordersWaiting", t(`To prepare: ${r.open.waiting}`, `بانتظار التجهيز: ${r.open.waiting}`));
    set("ordersTransit", t(`On the way: ${r.open.transit}`, `في الطريق: ${r.open.transit}`));
    byId("statUnits").innerHTML = `${number(data.stock.units)} <em>${t("units", "قطعة")}</em>`;
    set("statSkus", t(`Products: ${data.stock.products}`, `المنتجات: ${data.stock.products}`));
    set("statRooms", t(`Categories: ${data.stock.categories}`, `التصنيفات: ${data.stock.categories}`));
    byId("ratingAverage").innerHTML = r.rating.count ? `${number(r.rating.average, 1)} <em>/ 5.0</em>` : "—";
    set("ratingStars", "★".repeat(Math.round(r.rating.average || 0)));
    set("ratingCount", t(`Reviews: ${r.rating.count}`, `التقييمات: ${r.rating.count}`));

    byId("categoryShares").innerHTML = r.categories.length
      ? r.categories.slice(0, 5).map((c) => `<div class="category"><span>${esc(name(c))} <b>${c.share}%</b></span><i><em style="width: ${c.share}%"></em></i></div>`).join("")
      : `<p>${t("No delivered sales in this period", "لا مبيعات مسلّمة في هذه الفترة")}</p>`;

    const labels = states();
    byId("shipmentRows").innerHTML = data.recent.length
      ? data.recent.map((o) => {
          const [tone, label] = labels[o.status] || ["amber", o.status];
          return `<tr><td><strong dir="ltr">${esc(o.id)}</strong></td><td>${esc(o.customer)}</td><td>${o.items.map((i) => `<div><span>${esc(name(i))}</span> <bdi>× ${i.qty}</bdi></div>`).join("")}</td><td>${esc(o.city)}</td><td><strong>${money(o.total)}</strong></td><td><span class="status-pill ${tone}">● ${esc(label)}</span></td><td></td></tr>`;
        }).join("")
      : `<tr><td colspan="7">${t("No orders yet", "لا توجد طلبات بعد")}</td></tr>`;

    byId("latestFeedback").innerHTML = r.rating.latest.length
      ? r.rating.latest.slice(0, 2).map((v) => `<div class="feedback"><span class="stars">${"★".repeat(v.rating)}</span><p dir="auto">${esc(v.comment)}</p><small><strong>${esc(v.kind === "product" ? v.label : v.kind === "packing" ? t("Packaging", "التغليف") : t("Delivery", "التوصيل"))}</strong> · <span>${F.dateTime(v.updated)}</span></small></div>`).join("")
      : `<p>${t("No reviews yet", "لا توجد تقييمات بعد")}</p>`;
    set("reviewsLink", t(`Manage reviews (${r.rating.count}) →`, `إدارة التقييمات (${r.rating.count}) ←`));
    drawAttention();
    drawChart();
  }

  async function refresh() {
    const id = ++request;
    try {
      const next = await F.load("admin?period=" + period);
      if (id !== request) return;
      data = next;
      draw();
    } catch {
      if (id === request) toast(t("Could not load the figures. Try again.", "تعذّر تحميل الأرقام. حاول مرة أخرى."));
    }
  }
  refresh();
  F.onLanguage(draw);

  document.querySelectorAll(".range-switch button").forEach((button, i) =>
    button.addEventListener("click", () => {
      period = periods[i];
      refresh();
    }));

  document.querySelectorAll(".sales-panel .tabs button").forEach((tab) =>
    tab.addEventListener("click", () => {
      document.querySelectorAll(".sales-panel .tabs button").forEach((b) => b.classList.toggle("active", b === tab));
      series = tab.dataset.series;
      if (data) drawChart();
    }));

  byId("exportButton")?.addEventListener("click", () => {
    if (!data) return;
    const r = data.report;
    const labels = states();
    F.csv(`agrismart-report-${r.from}-${r.to}.csv`, [
      [t("From", "من"), r.from, t("To", "إلى"), r.to],
      [t("Delivered sales", "المبيعات المسلّمة"), r.sales],
      [],
      [t("Day", "اليوم"), t("Sales", "المبيعات"), t("Orders", "الطلبات"), t("Units", "القطع")],
      ...r.series.map((s) => [s.day, s.sales, s.orders, s.units]),
      [],
      [t("Order", "الطلب"), t("Customer", "العميل"), t("Items", "المنتجات"), t("City", "المدينة"), t("Total", "الإجمالي"), t("Status", "الحالة")],
      ...data.recent.map((o) => [o.id, o.customer, itemsText(o), o.city, o.total, labels[o.status]?.[1] || o.status]),
    ]);
    toast(t("Report exported", "تم تصدير التقرير"));
  });

  byId("adminSearch")?.addEventListener("input", (event) => {
    const term = event.target.value.toLowerCase();
    document.querySelectorAll("#shipmentRows tr").forEach((row) => {
      row.hidden = !row.textContent.toLowerCase().includes(term);
    });
  });
});
