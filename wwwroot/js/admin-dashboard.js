document.addEventListener("DOMContentLoaded", () => {
  const getLang = () =>
    localStorage.getItem("agrismartLanguage") ||
    localStorage.getItem("agrismartAdminLang") ||
    "en";

  const toast = (text) => {
    const el = document.getElementById("adminToast");
    if (!el) return;
    el.textContent = text;
    el.classList.add("show");
    clearTimeout(el._timer);
    el._timer = setTimeout(() => el.classList.remove("show"), 2400);
  };

  const session = window.AgrismartAdmin?.session();
  if (session && document.getElementById("adminName")) {
    document.getElementById("adminName").textContent =
      session.name || "Sarah Alaa";
  }

  const rows = [
    [
      "#AG-8941",
      "Layla Al-Khatib",
      "Fiddle Leaf Fig (L) + Terracotta Pot",
      "Amman, Abdoun",
      "$45.00",
      "Moss Hydrated",
      "green",
    ],
    [
      "#AG-8940",
      "Tariq Mansour",
      "Monstera Deliciosa + Self-Watering Base",
      "Dubai, Marina",
      "$62.50",
      "In Transit (Courier)",
      "blue",
    ],
    [
      "#AG-8939",
      "Nour Haddad",
      "Sansevieria Laurentii + Bedroom Low-light",
      "Amman, Dabouq",
      "$28.99",
      "Delivered",
      "green",
    ],
    [
      "#AG-8938",
      "Zaid Qasim",
      "Cascade White Orchid + Gift Wrap",
      "Riyadh, Olaya",
      "$54.00",
      "Prep Station 2",
      "amber",
    ],
  ];

  const renderShipments = (list) => {
    const tbody = document.getElementById("shipmentRows");
    if (!tbody) return;
    tbody.innerHTML = list
      .map(
        (row) => `
      <tr>
        <td><strong>${row[0]}</strong></td>
        <td><span class="customer-avatar">${row[1]
          .split(" ")
          .map((v) => v[0])
          .join("")}</span>${row[1]}</td>
        <td>${row[2]}</td>
        <td>⌖ ${row[3]}</td>
        <td><strong>${row[4]}</strong></td>
        <td><span class="status-pill ${row[6]}">● ${row[5]}</span></td>
        <td><button class="row-action" aria-label="Open order" title="View Order"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m9 18 6-6-6-6"/></svg></button></td>
      </tr>
    `,
      )
      .join("");
  };

  renderShipments(rows);

  // Inventory numbers come from the same plant list and stock counts the inventory page uses.
  const stats = window.AgrismartAdminStats;
  const renderStats = () => {
    if (!stats) return;
    const s = stats.summary();
    const isAr = getLang() === "ar";
    const units = document.getElementById("statUnits");
    const skus = document.getElementById("statSkus");
    const rooms = document.getElementById("statRooms");
    if (units) units.innerHTML = `${s.units.toLocaleString("en-US")} <em>${isAr ? "قطعة" : "units"}</em>`;
    if (skus) skus.textContent = isAr ? `${s.skus} صنفاً` : `${s.skus} SKUs`;
    if (rooms) rooms.textContent = isAr ? `${s.rooms.length} فئات للغرف` : `${s.rooms.length} Room Categories`;
  };
  renderStats();
  // language.js fires this event before the page finishes switching, so wait a moment.
  window.addEventListener("agrismart:languagechange", () => setTimeout(renderStats, 60));

  // "Needs your attention": the few things an admin can act on today, each counted from its own source
  // (nursery applications, stock levels, orders still waiting in the table below).
  const renderAttention = () => {
    const list = document.getElementById("attentionList");
    const count = document.getElementById("attentionCount");
    if (!list) return;
    const isAr = getLang() === "ar";
    const items = [];

    if (stats) {
      const pending = stats.nurseries().pending;
      if (pending > 0) {
        items.push({
          tone: "amber",
          icon: "⏳",
          title: isAr ? (pending === 1 ? "طلب تسجيل مشتل جديد" : `${pending} طلبات تسجيل مشاتل جديدة`) : `${pending} new nursery application${pending === 1 ? "" : "s"}`,
          sub: isAr ? "بانتظار مراجعة الرخصة" : "Waiting for licence review",
          href: "/Admin/Nurseries",
          action: isAr ? "راجع" : "Review",
        });
      }
      stats.summary().critical.slice(0, 2).forEach((plant) => {
        const soldOut = plant.stock === 0;
        items.push({
          tone: soldOut ? "red" : "amber",
          icon: "!",
          title: isAr
            ? `${plant.name}: ${soldOut ? "نفدت الكمية" : `بقي ${plant.stock}`}`
            : `${plant.name}: ${soldOut ? "sold out" : `${plant.stock} left`}`,
          sub: isAr ? "أعد التخزين قبل الطلب القادم" : "Restock before the next order",
          href: "/Admin/Inventory",
          action: isAr ? "افتح المخزون" : "Open inventory",
        });
      });
    }

    const waiting = rows.filter((r) => r[6] === "amber").length;
    if (waiting > 0) {
      items.push({
        tone: "amber",
        icon: "▣",
        title: isAr ? (waiting === 1 ? "طلب واحد بانتظار الشحن" : `${waiting} طلبات بانتظار الشحن`) : `${waiting} order${waiting === 1 ? "" : "s"} waiting to ship`,
        sub: isAr ? "ما زالت في محطة التجهيز" : "Still at the prep station",
        href: "/Admin/Live",
        action: isAr ? "افتح الطلبات" : "Open orders",
      });
    }

    if (count) {
      count.textContent = items.length
        ? isAr
          ? items.length === 1 ? "عنصر واحد يحتاج إجراء" : items.length === 2 ? "عنصران يحتاجان إجراء" : `${items.length} عناصر تحتاج إجراء`
          : `${items.length} action item${items.length === 1 ? "" : "s"}`
        : isAr ? "كل شيء تمام" : "All clear";
    }
    const esc = (v) => String(v).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
    list.innerHTML = items.length
      ? items
          .map(
            (it) => `<div><b class="alert-icon ${it.tone}">${it.icon}</b><span><strong>${esc(it.title)}</strong><small>${esc(it.sub)}</small></span><a class="ag-btn ag-btn--primary alert-action" href="${it.href}">${esc(it.action)}</a></div>`,
          )
          .join("")
      : `<div><b class="alert-icon green">✓</b><span><strong>${isAr ? "لا شيء يحتاج انتباهك الآن" : "Nothing needs your attention right now"}</strong></span></div>`;
  };
  renderAttention();
  window.addEventListener("agrismart:languagechange", () => setTimeout(renderAttention, 60));

  // Range Switcher Data
  const rangeData = {
    Today: {
      sales: "$3,480.00",
      orders: "18",
      peak: "● Today Peak: $3,480.00",
      growth: "+4.2%",
    },
    "Last 7 Days": {
      sales: "$48,920.50",
      orders: "142",
      peak: "● 7-Day Peak: $8,940.00",
      growth: "+18.4%",
    },
    "This Month": {
      sales: "$148,250.00",
      orders: "520",
      peak: "● Month Peak: $14,200.00",
      growth: "+24.1%",
    },
  };

  window.addEventListener("agrismart:rangechange", (e) => {
    const range = e.detail?.range;
    const data = rangeData[range];
    if (!data) return;

    const salesEl = document.querySelector(
      ".metric-grid article:nth-child(1) strong",
    );
    const ordersEl = document.querySelector(
      ".metric-grid article:nth-child(2) strong",
    );
    const growthEl = document.querySelector(
      ".metric-grid article:nth-child(1) footer b",
    );
    const peakEl = document.querySelector(".chart .peak");

    if (salesEl) salesEl.textContent = data.sales;
    if (ordersEl) ordersEl.textContent = data.orders;
    if (growthEl) growthEl.textContent = `↗ ${data.growth}`;
    if (peakEl) peakEl.textContent = data.peak;

    const isAr = getLang() === "ar";
    toast(`${isAr ? "تم تحديث البيانات إلى:" : "Viewing range:"} ${range}`);
  });

  // Chart Tabs
  document.querySelectorAll(".sales-panel .tabs button").forEach((tab) => {
    tab.addEventListener("click", () => {
      document
        .querySelectorAll(".sales-panel .tabs button")
        .forEach((b) => b.classList.remove("active"));
      tab.classList.add("active");
      const text = tab.textContent.trim();
      const peakEl = document.querySelector(".chart .peak");
      const isAr = getLang() === "ar";

      if (text.includes("Specimens") || text.includes("الشتلات")) {
        if (peakEl)
          peakEl.textContent = isAr
            ? "● ذروة المبيعات: 182 شتلة اليوم"
            : "● Today Volume: 182 specimens";
      } else if (text.includes("Season") || text.includes("الموسم")) {
        if (peakEl)
          peakEl.textContent = isAr
            ? "● موسم الخريف: نمو +32% في النباتات الداخلية"
            : "● Autumn Cycle: +32% Foliage Growth";
      } else {
        if (peakEl)
          peakEl.textContent = isAr
            ? "● ذروة اليوم: $3,480.00"
            : "● Today Peak: $3,480.00";
      }
      toast(`${tab.textContent.trim()} ${isAr ? "محدد" : "view selected"}`);
    });
  });

  // Quick Dispatch Action
  const dispatchBtn = document.querySelector(".dispatch-action");
  if (dispatchBtn) {
    dispatchBtn.addEventListener("click", () => {
      rows.forEach((r) => {
        if (r[6] === "amber") {
          r[5] = "In Transit (Courier)";
          r[6] = "blue";
        }
      });
      renderShipments(rows);
      renderAttention();
      const isAr = getLang() === "ar";
      toast(
        isAr
          ? "تم إرسال الشحنات الجاهزة مع المناديب"
          : "Dispatched queued orders to courier vans",
      );
    });
  }

  // Export CSV
  const exportBtn = document.getElementById("exportButton");
  if (exportBtn) {
    exportBtn.addEventListener("click", () => {
      const csv = [
        "Order ID,Customer,Item,Location,Amount,Status",
        ...rows.map((row) => row.map((value) => `"${value}"`).join(",")),
      ].join("\n");
      const link = document.createElement("a");
      link.href = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
      link.download = "agrismart-shipments.csv";
      link.click();
      URL.revokeObjectURL(link.href);
      const isAr = getLang() === "ar";
      toast(
        isAr ? "تم تصدير تقرير الشحنات بنجاح" : "Report exported successfully",
      );
    });
  }

  // Live Feed Table Refresh
  const refreshTableBtn = document.querySelector(
    ".table-tools button:nth-child(2)",
  );
  if (refreshTableBtn) {
    refreshTableBtn.addEventListener("click", () => {
      renderShipments(rows);
      toast(
        getLang() === "ar"
          ? "تم تحديث سجل الشحنات المباشر"
          : "Live shipments feed refreshed",
      );
    });
  }

  // Search in Dashboard
  const searchInput = document.getElementById("adminSearch");
  if (searchInput) {
    searchInput.addEventListener("input", (event) => {
      const term = event.target.value.toLowerCase();
      document.querySelectorAll("#shipmentRows tr").forEach((row) => {
        row.hidden = !row.textContent.toLowerCase().includes(term);
      });
    });
  }

  // Modal: Add Plant
  const modal = document.getElementById("plantModal");
  const addPlantBtn = document.getElementById("addPlantButton");
  const closePlantModalBtn = document.getElementById("closePlantModal");
  const savePlantBtn = document.getElementById("savePlant");

  if (addPlantBtn && modal) {
    addPlantBtn.addEventListener("click", () => {
      modal.hidden = false;
      document.getElementById("newPlantName")?.focus();
    });
  }

  if (closePlantModalBtn && modal) {
    closePlantModalBtn.addEventListener("click", () => {
      modal.hidden = true;
    });
  }

  if (savePlantBtn && modal) {
    savePlantBtn.addEventListener("click", () => {
      const nameInput = document.getElementById("newPlantName");
      const priceInput = document.getElementById("newPlantPrice");
      const name = nameInput?.value.trim();
      const numPrice = parseFloat(priceInput?.value.trim() || 25);
      const price = `$${numPrice.toFixed(2)}`;

      if (!name) return;

      try {
        const stored = localStorage.getItem("agrismartAdminPlants");
        let plants = [];
        if (stored) {
          plants = JSON.parse(stored);
        }
        if (!Array.isArray(plants) || !plants.length) {
          // Nothing saved yet: start from the full starting list, not a two-plant stub,
          // so adding one plant here does not shrink the inventory page.
          plants = stats ? stats.plants() : [];
        }

        // Add new plant to the top of the inventory
        plants.unshift([
          name,
          "Botanical Specimen",
          "Indoor Room",
          "Foliage Plants",
          "High",
          "1x/wk",
          price,
          "25 in stock",
          "NEW",
          0,
          false,
          numPrice
        ]);

        localStorage.setItem("agrismartAdminPlants", JSON.stringify(plants));
        window.dispatchEvent(new Event("agrismart:admin-plants-change"));
      } catch (e) {
        console.warn("Could not persist plant to inventory:", e);
      }

      modal.hidden = true;
      if (nameInput) nameInput.value = "";
      if (priceInput) priceInput.value = "";

      const isAr = getLang() === "ar";
      toast(
        isAr
          ? `تمت إضافة "${name}" (${price}) إلى قائمة المخزون والمنتجات بنجاح`
          : `Saved ${name} (${price}) to inventory & catalogue`,
      );
    });
  }
});
