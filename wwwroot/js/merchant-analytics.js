document.addEventListener("DOMContentLoaded", () => {
  const F = window.AgrismartFigures;
  const { t, number, money, esc, name, set } = F;
  const byId = (id) => document.getElementById(id);
  const range = byId("analyticsRange");
  let data = null;
  let request = 0;
  const empty = (text) => `<p class="analytics-empty">${text}</p>`;
  const noSales = () => t("No delivered sales in this period", "لا مبيعات مسلّمة في هذه الفترة");

  // At most six points (three on a phone), so each one has room for its amount below the chart.
  const phone = window.matchMedia("(max-width: 560px)");
  function grouped(series) {
    const size = Math.ceil(series.length / (phone.matches ? 3 : 6));
    const rows = [];
    for (let i = 0; i < series.length; i += size) {
      const part = series.slice(i, i + size);
      const first = F.bucket(part[0].day, series);
      const last = F.bucket(part.at(-1).day, series);
      rows.push({
        label: first === last ? first : `${first} – ${last}`,
        sales: part.reduce((sum, r) => sum + r.sales, 0),
        orders: part.reduce((sum, r) => sum + r.orders, 0),
      });
    }
    return rows;
  }

  function draw() {
    if (!data) return;
    const r = data.report;
    set("analyticsSales", money(r.sales));
    set("analyticsSalesNote", r.previousSales == null
      ? t("Since your first sale", "منذ أول عملية بيع")
      : t(`${F.change(r.sales, r.previousSales)} vs. previous period`, `${F.change(r.sales, r.previousSales)} عن الفترة السابقة`));
    set("analyticsOrders", number(r.orders));
    set("analyticsUnits", t(`Units sold: ${r.units}`, `القطع المباعة: ${r.units}`));
    set("analyticsAverageOrder", r.orders ? money(r.average) : "—");
    set("analyticsDeliveryRate", r.returnRate == null ? "—" : number(100 - r.returnRate, 1) + "%");
    set("analyticsReturned", t(`Returned deliveries: ${r.returned}`, `التوصيلات المُرجعة: ${r.returned}`));

    const rows = grouped(r.series);
    const peak = Math.max(...rows.map((row) => row.sales)) * 1.15 || 1;
    const step = 1000 / rows.length;
    const points = rows.map((row, i) => [(i + 0.5) * step, 190 - (row.sales / peak) * 180]);
    const line = points.map(([x, y], i) => `${i ? "L" : "M"}${x} ${y}`).join(" ");
    byId("analyticsMonthlySales").innerHTML = `<svg viewBox="0 0 1000 200" preserveAspectRatio="none" aria-hidden="true"><path class="ag-grid-line" d="M0 100H1000"/><path class="ag-area" d="${line} L${points.at(-1)[0]} 200 L${points[0][0]} 200 Z"/><path class="ag-line-path" d="${line}"/></svg><div class="ag-line-labels" style="grid-template-columns:repeat(${rows.length},minmax(0,1fr))">${rows.map((row) => `<div dir="auto"><strong>${money(row.sales)}</strong><span>${esc(row.label)}</span><small>${t(`Orders: ${row.orders}`, `الطلبات: ${row.orders}`)}</small></div>`).join("")}</div>`;

    byId("analyticsTopProducts").innerHTML = r.products.map((row) => `<tr><td><span class="ag-item"><span class="ag-item-icon"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 19c0-8 5-13 14-14-1 9-6 14-14 14z"/><path d="M5 19l7-7"/></svg></span><strong>${esc(name(row))}</strong></span></td><td>${row.units}</td><td>${money(row.sales)}</td></tr>`).join("")
      || `<tr><td colspan="3">${noSales()}</td></tr>`;
    byId("analyticsDeliveryZones").innerHTML = r.cities.map((row) => `<div class="analytics-zone-row"><div><span>${esc(name(row))}</span><strong>${row.share}%</strong></div><div class="analytics-zone-track"><span style="width:${row.share}%"></span></div></div>`).join("") || empty(noSales());
    byId("analyticsRestockItems").innerHTML = data.low.map((row) => `<article class="analytics-restock-card"><div><span class="stock-badge ${row.stock ? "is-low" : "is-out"}">${row.stock ? t(`Left: ${row.stock}`, `المتبقي: ${row.stock}`) : t("Sold out", "نفدت الكمية")}</span><h4>${esc(name(row))}</h4><p class="analytics-demo-price">${t("Price", "السعر")}: <strong>${money(row.price)}</strong></p></div><a class="btn-merchant btn-merchant--sm btn-merchant--primary" href="/Merchant/Dashboard">${t("Update stock", "تحديث المخزون")}</a></article>`).join("")
      || empty(t("All your products have enough stock", "كل منتجاتك متوفرة بكمية كافية"));
    byId("analyticsReviews").innerHTML = r.rating.latest.map((v) => `<article class="analytics-demo-review"><div><strong>${esc(v.kind === "product" ? v.label : t("Packaging", "التغليف"))}</strong><span>${"★".repeat(v.rating)} ${v.rating}.0</span></div><small>${F.dateTime(v.updated)}</small><p dir="auto">${esc(v.comment)}</p></article>`).join("")
      || empty(t("No reviews yet", "لا توجد تقييمات بعد"));
  }

  async function refresh() {
    const id = ++request;
    try {
      const next = await F.load("merchant?period=" + range.value);
      if (id !== request) return;
      data = next;
      draw();
    } catch {
      if (id === request) byId("analyticsMonthlySales").innerHTML = empty(t("Could not load the figures. Reload the page.", "تعذّر تحميل الأرقام. أعد تحميل الصفحة."));
    }
  }
  phone.addEventListener("change", draw);
  range.addEventListener("change", refresh);
  F.onLanguage(draw);
  refresh();
});
