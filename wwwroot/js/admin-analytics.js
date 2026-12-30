document.addEventListener("DOMContentLoaded", () => {
  const F = window.AgrismartFigures;
  const { t, number, money, esc, name, set } = F;
  const byId = (id) => document.getElementById(id);
  const sort = document.querySelector(".room-tools select");
  const custom = byId("customRange");
  let query = "period=30d";
  let series = "sales";
  let data = null;
  let request = 0;

  const toast = (message) => {
    const el = byId("analyticsToast");
    el.textContent = message;
    el.classList.add("show");
    window.setTimeout(() => el.classList.remove("show"), 2300);
  };
  const empty = () => `<p>${t("No delivered sales in this period", "لا مبيعات مسلّمة في هذه الفترة")}</p>`;
  const categories = () => [...data.report.categories].sort((a, b) => b[sort.value] - a[sort.value]);

  function drawCategories() {
    byId("roomRows").innerHTML = categories().map((c) =>
      `<tr><td><div class="room-cell"><strong>${esc(name(c))}</strong></div></td><td><strong>${money(c.sales)}</strong></td><td><div class="share-cell"><i><em style="width:${c.share}%"></em></i>${c.share}%</div></td><td>${t(`Units sold: ${c.units}`, `القطع المباعة: ${c.units}`)}</td><td>${t("Best seller:", "الأكثر مبيعًا:")} ${esc(name(c.top))}</td><td>${t("Average order", "متوسط الطلب")} ${money(c.average)}</td></tr>`).join("");
    set("roomTotal", money(data.report.sales));
  }

  function drawChart() {
    const rows = data.report.series;
    const shown = (v) => (series === "sales" || series === "fees" ? money(v) : number(v));
    const values = rows.map((r) => r[series]);
    const prior = series === "sales" && data.report.previousSales != null ? rows.map((r) => r.previous) : null;
    const max = Math.max(0, ...values, ...(prior || []));
    const line = F.points(values, max, 1100, 300);
    document.querySelector(".current-line").setAttribute("points", line);
    document.querySelector(".area-fill").setAttribute("points", `0,300 ${line} 1100,300`);
    document.querySelector(".prior-line").setAttribute("points", prior ? F.points(prior, max, 1100, 300) : "");
    byId("chartLabels").innerHTML = F.labels(rows, 6);
    set("legendCurrent", t(`This period (${shown(values.reduce((a, b) => a + b, 0))})`, `هذه الفترة (${shown(values.reduce((a, b) => a + b, 0))})`));
    byId("legendPriorWrap").hidden = !prior;
    if (prior) set("legendPrior", t(`Previous period (${money(data.report.previousSales)})`, `الفترة السابقة (${money(data.report.previousSales)})`));
    const best = Math.max(...values);
    byId("chartPeak").hidden = !best;
    if (best) {
      const when = F.bucket(rows[values.indexOf(best)].day, rows);
      set("chartPeak", t(`Best: ${shown(best)} on ${when}`, `الأعلى: ${shown(best)} في ${when}`));
    }
  }

  function draw() {
    if (!data) return;
    const r = data.report;
    const days = Math.round((new Date(r.to) - new Date(r.from)) / 86400000) + 1;
    set("mSales", money(r.sales));
    set("mSalesChange", F.change(r.sales, r.previousSales));
    set("mDaily", money(r.sales / days));
    set("mAverage", money(r.average));
    set("mAverageChange", F.change(r.average, r.previousAverage));
    set("mOrders", number(r.orders));
    set("mFees", money(r.fees));
    set("mUnits", number(r.units));
    set("mReturns", r.returnRate == null ? "—" : r.returnRate + "%");
    set("mReturned", number(r.returned));
    set("analyticsCaption", t(
      `${F.day(r.from)} – ${F.day(r.to)} · Delivered sales, after discounts, without shipping and tax`,
      `${F.day(r.from)} – ${F.day(r.to)} · المبيعات المسلّمة بعد الخصم، دون التوصيل والضريبة`));

    const c = data.customers;
    set("customerAverage", money(c.average));
    set("customerCount", t(`Customers with a delivered order: ${c.buyers}`, `العملاء الذين استلموا طلبًا: ${c.buyers}`));
    set("customerRepeat", c.buyers ? Math.round((100 * c.repeat) / c.buyers) + "%" : "—");
    set("customerRepeatNote", t(`Bought more than once: ${c.repeat}`, `اشتروا أكثر من مرة: ${c.repeat}`));
    byId("channelRows").innerHTML = r.sellers.length
      ? r.sellers.map((s) => `<div class="channel-row"><span>● ${esc(name(s))}<br><small>${t(`Orders: ${s.orders}`, `الطلبات: ${s.orders}`)}</small></span><strong>${money(s.sales)} <small>${s.share}%</small></strong><i><em style="width:${s.share}%"></em></i></div>`).join("")
      : empty();
    byId("varietyRows").innerHTML = r.products.length
      ? r.products.map((p, i) => `<div class="variety-row"><span class="variety-name">${esc(name(p))} <b class="rank">#${i + 1}</b><small>${t(`Units sold: ${p.units}`, `القطع المباعة: ${p.units}`)}</small></span><span class="variety-value">${money(p.sales)}<small>${t(`${p.share}% of sales`, `${p.share}% من المبيعات`)}</small></span></div>`).join("")
      : empty();
    drawCategories();
    drawChart();
  }

  async function refresh() {
    const id = ++request;
    try {
      const next = await F.load("admin?" + query);
      if (id !== request) return;
      data = next;
      draw();
    } catch {
      if (id === request) toast(t("Could not load the figures. Try again.", "تعذّر تحميل الأرقام. حاول مرة أخرى."));
    }
  }
  refresh();
  F.onLanguage(draw);

  document.querySelectorAll(".analytics-period [data-period]").forEach((button) =>
    button.addEventListener("click", () => {
      document.querySelectorAll(".analytics-period button").forEach((item) => item.classList.toggle("active", item === button));
      custom.hidden = button.dataset.period !== "custom";
      if (!custom.hidden) {
        const today = new Intl.DateTimeFormat("sv-SE", { timeZone: "Asia/Amman" }).format(new Date());
        byId("customFrom").max = byId("customTo").max = today;
        byId("customFrom").value ||= data?.report.from || today;
        byId("customTo").value ||= today;
        return;
      }
      query = "period=" + button.dataset.period;
      refresh();
    }));
  custom.addEventListener("submit", (event) => {
    event.preventDefault();
    const [from, to] = [byId("customFrom").value, byId("customTo").value];
    if (from > to) return toast(t("The start date must come before the end date.", "يجب أن يسبق تاريخ البداية تاريخ النهاية."));
    query = `period=custom&from=${from}&to=${to}`;
    refresh();
  });
  document.querySelectorAll(".series-tabs [data-series]").forEach((button) =>
    button.addEventListener("click", () => {
      document.querySelectorAll(".series-tabs button").forEach((item) => item.classList.toggle("active", item === button));
      series = button.dataset.series;
      if (data) drawChart();
    }));
  sort.addEventListener("change", () => data && drawCategories());

  byId("exportAnalytics")?.addEventListener("click", () => {
    if (!data) return;
    const r = data.report;
    F.csv(`agrismart-analytics-${r.from}-${r.to}.csv`, [
      [t("From", "من"), r.from, t("To", "إلى"), r.to],
      [t("Delivered sales", "المبيعات المسلّمة"), r.sales, t("Commission", "العمولة"), r.fees, t("Delivered orders", "الطلبات المسلّمة"), r.orders],
      [],
      [t("Day", "اليوم"), t("Sales", "المبيعات"), t("Commission", "العمولة"), t("Orders", "الطلبات"), t("Units", "القطع")],
      ...r.series.map((s) => [s.day, s.sales, s.fees, s.orders, s.units]),
      [],
      [t("Category", "التصنيف"), t("Sales", "المبيعات"), "%", t("Units", "القطع"), t("Average order", "متوسط الطلب")],
      ...categories().map((c) => [name(c), c.sales, c.share, c.units, c.average]),
      [],
      [t("Product", "المنتج"), t("Sales", "المبيعات"), t("Units", "القطع")],
      ...r.products.map((p) => [name(p), p.sales, p.units]),
    ]);
    toast(t("Report exported", "تم تصدير التقرير"));
  });
});
