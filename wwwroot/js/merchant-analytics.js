document.addEventListener("DOMContentLoaded", () => {
  // Representative presentation data for the merchant demo dashboard.
  const isAr = () => document.documentElement.lang === "ar";
  const money = (n) => `$${Number(n).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  const escapeHtml = (value) => String(value ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  const products = [
    { name: "Olive Bonsai Specimen (15Y)", units: 28, revenue: 1820 },
    { name: "Variegated Monstera Albo", units: 14, revenue: 1540 },
    { name: "Terracotta Cylinder Pot (3-Pack)", units: 45, revenue: 1440 },
    { name: "Heritage Tomato Seeds", units: 82, revenue: 533 },
  ];
  const months = [
    { label: "May 2026 (Peak Spring)", labelAr: "مايو 2026 (ذروة الربيع)", revenue: 2840, orders: 72 },
    { label: "April 2026", labelAr: "أبريل 2026", revenue: 2190, orders: 54 },
    { label: "March 2026", labelAr: "مارس 2026", revenue: 1620, orders: 38 },
    { label: "February 2026 (Winter Dormancy)", labelAr: "فبراير 2026 (سكون الشتاء)", revenue: 980, orders: 22 },
  ];
  const zones = [
    { city: "Amman (Abdoun, Dabouq, Weibdeh)", cityAr: "عمّان (عبدون، دابوق، اللويبدة)", share: 58 },
    { city: "Zarqa & New Zarqa", cityAr: "الزرقاء والزرقاء الجديدة", share: 18 },
    { city: "Irbid & Northern Governorates", cityAr: "إربد والمحافظات الشمالية", share: 14 },
    { city: "Salt & Madaba", cityAr: "السلط ومادبا", share: 10 },
  ];
  const opportunities = [
    { badge: "Market Shortage", badgeAr: "نقص في السوق", trend: "+42% Surge", name: "Monstera Thai Constellation", detail: "High search volume among Jordan plant collectors with only 2 nurseries stocking stock.", detailAr: "يزداد البحث عنها بين هواة النباتات في الأردن، ولا تتوفر إلا لدى مشتلين.", price: 95 },
    { badge: "Top Seller", badgeAr: "الأكثر مبيعًا", trend: "+28% Demand", name: "Ficus Lyrata (Fiddle Leaf Fig)", detail: "Standard 1.5m indoor trees sought for interior design and bright living rooms.", detailAr: "أشجار داخلية بارتفاع 1.5 متر مطلوبة للتصميم الداخلي وغرف المعيشة المضيئة.", price: 45 },
    { badge: "Spring Season", badgeAr: "موسم الربيع", trend: "+64% Demand", name: "Liquid Seaweed Kelp Booster (1L)", detail: "Spring fertilization routine surge with fast inventory turnaround.", detailAr: "يزداد الطلب عليه ضمن روتين تسميد الربيع مع حركة مخزون سريعة.", price: 14.5 },
    { badge: "Rare Specimen", badgeAr: "نبتة نادرة", trend: "+35% Demand", name: "Philodendron Pink Princess", detail: "Acclimated specimens sought by verified plant collectors.", detailAr: "إقبال من هواة جمع النباتات على الشتلات المتأقلمة ذات الأوراق الوردية.", price: 75 },
  ];
  const reviews = [
    { name: "Dr. Layla Haddad", product: "Variegated Monstera Albo", rating: "★★★★★ 5.0", text: "The plant arrived in excellent condition, with careful packaging and helpful care instructions.", textAr: "وصلت النبتة بحالة ممتازة وتغليف مرتب، وكانت إرشادات العناية مفيدة جدًا." },
    { name: "Zaid Masri", product: "Olive Bonsai Specimen", rating: "★★★★★ 5.0", text: "A beautiful centerpiece and quick, thoughtful guidance from the nursery team.", textAr: "قطعة جميلة ومميزة، وفريق المشتل قدّم لي نصائح سريعة ومفيدة." },
    { name: "Rania Kawar", product: "Terracotta Cylinder Pots", rating: "★★★★★ 4.9", text: "Excellent drainage, careful packing, and same-day delivery in Amman.", textAr: "تصريف ممتاز وتغليف بعناية وتوصيل في نفس اليوم داخل عمّان." },
  ];
  const set = (id, value) => { const el = document.getElementById(id); if (el) el.textContent = value; };

  function render() {
    const ar = isAr();
    set("analyticsViews", "4,850");
    set("analyticsConversion", "4.6%");
    set("analyticsAverageOrder", "$58.40");
    set("analyticsDeliveryRate", "99.2%");
    const monthly = document.getElementById("analyticsMonthlySales");
    if (monthly) {
      const rows = [...months].reverse();
      const peak = Math.max(...rows.map((row) => row.revenue)) * 1.15;
      const step = 1000 / rows.length;
      const points = rows.map((row, i) => [(i + 0.5) * step, 190 - (row.revenue / peak) * 180]);
      const line = points.map(([x, y], i) => `${i ? "L" : "M"}${x} ${y}`).join(" ");
      monthly.innerHTML = `<svg viewBox="0 0 1000 200" preserveAspectRatio="none" aria-hidden="true"><path class="ag-grid-line" d="M0 100H1000"/><path class="ag-area" d="${line} L${points.at(-1)[0]} 200 L${points[0][0]} 200 Z"/><path class="ag-line-path" d="${line}"/></svg><div class="ag-line-labels" style="grid-template-columns:repeat(${rows.length},minmax(0,1fr))">${rows.map((row) => `<div dir="auto"><strong>${money(row.revenue)}</strong><span>${escapeHtml(ar ? row.labelAr : row.label)}</span><small>${row.orders} ${ar ? "طلبًا" : "Orders"}</small></div>`).join("")}</div>`;
    }
    const top = document.getElementById("analyticsTopProducts");
    if (top) top.innerHTML = products.map((row) => `<tr><td><span class="ag-item"><span class="ag-item-icon"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 19c0-8 5-13 14-14-1 9-6 14-14 14z"/><path d="M5 19l7-7"/></svg></span><strong>${escapeHtml(row.name)}</strong></span></td><td>${row.units}</td><td>${money(row.revenue)}</td></tr>`).join("");
    const geo = document.getElementById("analyticsDeliveryZones");
    if (geo) geo.innerHTML = zones.map((row) => `<div class="analytics-zone-row"><div><span>${escapeHtml(ar ? row.cityAr : row.city)}</span><strong>${row.share}%</strong></div><div class="analytics-zone-track"><span style="width:${row.share}%"></span></div></div>`).join("");
    const restock = document.getElementById("analyticsRestockItems");
    if (restock) restock.innerHTML = opportunities.map((row) => `<article class="analytics-restock-card"><div><span class="stock-badge is-instock">${escapeHtml(ar ? row.badgeAr : row.badge)}</span><strong class="analytics-demand-trend">${escapeHtml(row.trend)}</strong><h4>${escapeHtml(row.name)}</h4><p>${escapeHtml(ar ? row.detailAr : row.detail)}</p><p class="analytics-demo-price">${ar ? "متوسط سعر البيع" : "Avg Selling Price"}: <strong>${money(row.price)}</strong></p></div><a class="btn-merchant btn-merchant--sm btn-merchant--primary" href="dashboard.html">${ar ? "إضافة للمخزون" : "+ Stock Specimen"}</a></article>`).join("");
    const reviewList = document.getElementById("analyticsReviews");
    if (reviewList) reviewList.innerHTML = reviews.map((review) => `<article class="analytics-demo-review"><div><strong>${escapeHtml(review.name)}</strong><span>${escapeHtml(review.rating)}</span></div><small>${escapeHtml(review.product)}</small><p>${escapeHtml(ar ? review.textAr : review.text)}</p></article>`).join("");
  }
  window.addEventListener("agrismart:languagechange", render);
  render();
});
