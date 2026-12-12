/**
 * Agrismart - Nursery Order Fulfillment Script
 * Handles order listing, filtering, search, status updates, and CSV export.
 */

(() => {
  const ORDERS_KEY = "agrismartMerchantOrders";

  const DEFAULT_ORDERS = [
    {
      id: "#AG-8941",
      customerName: "Layla Al-Khatib",
      customerAr: "ليلى الخطيب",
      phone: "+962 7 9123 4567",
      city: "Amman, Abdoun",
      cityAr: "عمان، عبدون",
      items: "Fiddle Leaf Fig (L) + Terracotta Pot",
      itemsAr: "تين مرن تين ورقي (كبير) + أصيص فخاري",
      date: "Nov 2, 2026 · 11:20 AM",
      total: "$45.00",
      amount: 45.0,
      payment: "Paid via Card",
      status: "packing",
      isSample: true
    },
    {
      id: "#AG-8940",
      customerName: "Tariq Mansour",
      customerAr: "طارق منصور",
      phone: "+971 50 234 5678",
      city: "Dubai, Marina",
      cityAr: "دبي، مارينا",
      items: "Monstera Deliciosa + Self-Watering Base",
      itemsAr: "مونستيرا ديليسيوزا + قاعدة ذاتية السقاية",
      date: "Nov 2, 2026 · 10:05 AM",
      total: "$62.50",
      amount: 62.5,
      payment: "Cash on Delivery",
      status: "transit",
      isSample: true
    },
    {
      id: "#AG-8939",
      customerName: "Nour Haddad",
      customerAr: "نور حداد",
      phone: "+962 7 8899 0011",
      city: "Amman, Dabouq",
      cityAr: "عمان، دابوق",
      items: "Sansevieria Laurentii + Low-light Base",
      itemsAr: "جلد النمر لورينتي + قاعدة للأماكن منخفضة الإضاءة",
      date: "Nov 1, 2026 · 04:45 PM",
      total: "$28.99",
      amount: 28.99,
      payment: "Paid via Apple Pay",
      status: "delivered",
      isSample: true
    },
    {
      id: "#AG-8938",
      customerName: "Zaid Qasim",
      customerAr: "زيد قاسم",
      phone: "+966 54 112 3344",
      city: "Riyadh, Olaya",
      cityAr: "الرياض، العليا",
      items: "Cascade White Orchid + Gift Wrap",
      itemsAr: "أوركيد أبيض متدلي + تغليف هدايا فاخر",
      date: "Nov 1, 2026 · 02:15 PM",
      total: "$54.00",
      amount: 54.0,
      payment: "Paid via Card",
      status: "new",
      isSample: true
    }
  ];

  let currentFilter = "all";
  let searchQuery = "";

  const isArabic = () => document.documentElement.lang === "ar";

  function normalizeOrder(order) {
    if (!order || typeof order !== "object" || Array.isArray(order)) return null;

    const statusAliases = { packaging: "packing", shipped: "transit" };
    const rawStatus = String(order.status || "new").toLowerCase();
    const status = statusAliases[rawStatus] || rawStatus;

    const amount = Number(String(order.total ?? order.amount ?? 0).replace(/[^\d.-]/g, "")) || 0;
    const isAr = isArabic();

    const customerName = isAr
      ? (order.customerAr || order.customerName || order.customer || "عميل")
      : (order.customerName || order.customer || "Customer");

    const city = isAr
      ? (order.cityAr || order.locationAr || order.city || order.location || "عمان")
      : (order.city || order.location || "Amman");

    const payment = String(
      order.payment ||
      (order.paymentMethod ? (isAr ? `دفع بواسطة ${order.paymentMethod}` : `Paid via ${order.paymentMethod}`) : (isAr ? "تم الدفع" : "Paid"))
    );

    let date = order.date || "—";
    if (order.createdAt && Number.isFinite(Date.parse(order.createdAt))) {
      try {
        date = new Date(order.createdAt).toLocaleString(isAr ? "ar-JO" : "en-US", {
          month: "short",
          day: "numeric",
          year: "numeric",
          hour: "numeric",
          minute: "2-digit"
        });
      } catch {
        date = order.date || "—";
      }
    }

    let items = "";
    if (Array.isArray(order.lineItems) && order.lineItems.length) {
      items = order.lineItems
        .filter((i) => i && typeof i === "object")
        .map((i) => `${Number(i.qty) || 1}× ${isAr ? (i.nameAr || i.name || "عنصر") : (i.name || "Item")}`)
        .join(", ");
    } else {
      items = isAr ? (order.itemsAr || order.items || "مجموعة نباتات") : String(order.items || "Order items");
    }

    const sampleOrder = DEFAULT_ORDERS.some((sample) => sample.id === order.id);

    return {
      ...order,
      isSample: Boolean(order.isSample || sampleOrder),
      id: String(order.id || "#AG-0000"),
      customerName,
      phone: String(order.phone || "+962 7 9000 0000"),
      city,
      payment,
      items,
      amount,
      total: `$${amount.toFixed(2)}`,
      date,
      status
    };
  }

  function getOrders() {
    try {
      const stored = localStorage.getItem(ORDERS_KEY);
      if (stored) {
        const parsed = JSON.parse(stored);
        if (Array.isArray(parsed) && parsed.length) {
          const validOrders = parsed
            .filter((o) => o && typeof o === "object" && !Array.isArray(o))
            .map(normalizeOrder)
            .filter(Boolean);
          if (validOrders.length) return validOrders;
        }
      }
    } catch (e) {
      console.warn("Error reading merchant orders:", e);
    }

    // Default sample orders
    const defaults = DEFAULT_ORDERS.map(normalizeOrder);
    try {
      localStorage.setItem(ORDERS_KEY, JSON.stringify(defaults));
    } catch {}
    return defaults;
  }

  function saveOrders(orders) {
    try {
      localStorage.setItem(ORDERS_KEY, JSON.stringify(orders));
      window.dispatchEvent(new Event("agrismart:merchant-orders-change"));
    } catch (e) {
      console.error("Error saving merchant orders:", e);
    }
  }

  function updateKPIs(orders) {
    const total = orders.length;
    const pending = orders.filter((o) => o.status === "new" || o.status === "packing").length;
    const shipped = orders.filter((o) => o.status === "transit").length;
    const delivered = orders.filter((o) => o.status === "delivered").length;

    const elTotal = document.getElementById("kpiTotalOrders");
    const elPending = document.getElementById("kpiPendingOrders");
    const elShipped = document.getElementById("kpiShippedOrders");
    const elDelivered = document.getElementById("kpiDeliveredOrders");

    if (elTotal) elTotal.textContent = total;
    if (elPending) elPending.textContent = pending;
    if (elShipped) elShipped.textContent = shipped;
    if (elDelivered) elDelivered.textContent = delivered;

    const counts = { all: total, new: 0, packing: 0, transit: 0, delivered: 0 };
    orders.forEach((o) => { if (o.status in counts) counts[o.status] += 1; });
    document.querySelectorAll("#filterTabs [data-filter]").forEach((tab) => {
      tab.dataset.count = counts[tab.dataset.filter] ?? 0;
    });
  }

  function renderOrders() {
    const orders = getOrders();
    updateKPIs(orders);

    const filtered = orders.filter((order) => {
      const matchesFilter = currentFilter === "all" || order.status === currentFilter;
      const q = searchQuery.toLowerCase();
      const matchesSearch =
        !q ||
        String(order.id).toLowerCase().includes(q) ||
        String(order.customerName).toLowerCase().includes(q) ||
        String(order.items).toLowerCase().includes(q) ||
        String(order.city).toLowerCase().includes(q) ||
        String(order.phone).toLowerCase().includes(q);
      return matchesFilter && matchesSearch;
    });

    const tbody = document.getElementById("ordersTableBody");
    if (!tbody) return;

    const isAr = isArabic();

    if (!filtered.length) {
      tbody.innerHTML = `
        <tr>
          <td colspan="7" style="text-align:center; padding: 3rem 1rem; color: var(--text-muted, #64748b);">
            <div style="font-size: 2rem; margin-bottom: 0.5rem;">📦</div>
            <div>${isAr ? "لا توجد طلبات تطابق معايير البحث الحالية." : "No orders match the current criteria."}</div>
          </td>
        </tr>
      `;
      return;
    }

    const statusLabels = {
      new: { text: isAr ? "طلب جديد" : "New Order", cls: "new" },
      packing: { text: isAr ? "قيد التجهيز والتغليف" : "In Packaging", cls: "packaging" },
      transit: { text: isAr ? "تم الشحن مع المندوب" : "In Transit", cls: "shipped" },
      delivered: { text: isAr ? "تم التسليم بنجاح" : "Delivered", cls: "delivered" },
      cancelled: { text: isAr ? "طلب ملغي" : "Cancelled", cls: "cancelled" }
    };

    const optLabels = {
      new: isAr ? "طلب جديد" : "New",
      packing: isAr ? "قيد التغليف" : "In Packaging",
      transit: isAr ? "تم الشحن" : "Shipped",
      delivered: isAr ? "تم التسليم" : "Delivered"
    };

    tbody.innerHTML = filtered
      .map((order) => {
        const statusInfo = statusLabels[order.status] || statusLabels.new;
        return `
          <tr>
            <td>
              <strong>${order.id}</strong>
              <div class="ag-muted">${order.date}</div>
            </td>
            <td>
              <strong>${order.customerName}</strong>
              <div class="ag-muted">${order.phone}</div>
            </td>
            <td>
              <div>${order.items}</div>
              <small class="ag-muted">${order.payment}</small>
            </td>
            <td>${order.city}</td>
            <td><strong>${order.total}</strong></td>
            <td>
              <span class="badge-status ${statusInfo.cls}">${statusInfo.text}</span>
            </td>
            <td>
              <div class="action-btns">
                <select class="select-status" onchange="window.AgrismartOrders.changeStatus('${order.id}', this.value)" aria-label="Order status">
                  <option value="new" ${order.status === "new" ? "selected" : ""}>${optLabels.new}</option>
                  <option value="packing" ${order.status === "packing" ? "selected" : ""}>${optLabels.packing}</option>
                  <option value="transit" ${order.status === "transit" ? "selected" : ""}>${optLabels.transit}</option>
                  <option value="delivered" ${order.status === "delivered" ? "selected" : ""}>${optLabels.delivered}</option>
                </select>
                <a href="invoice.html?id=${encodeURIComponent(order.id)}" class="btn-sm btn-outline" title="${isAr ? "عرض وثيقة الشحن" : "Print Packing Slip"}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 3h7l5 5v13H7z"/><path d="M14 3v5h5M10 13h6M10 17h6"/></svg> ${isAr ? "وثيقة" : "Slip"}</a>
              </div>
            </td>
          </tr>
        `;
      })
      .join("");
  }

  function syncCustomerOrderStores(orderId, newStatus) {
    try {
      const clean = (val) => String(val || "").replace(/^#/, "").trim().toLowerCase();
      const targetClean = clean(orderId);
      const isDelivered = newStatus === "delivered";
      const nowIso = new Date().toISOString();

      const syncList = (list) => {
        if (!Array.isArray(list)) return false;
        let modified = false;
        list.forEach((item) => {
          if (item && clean(item.id) === targetClean) {
            item.status = newStatus;
            if (isDelivered) {
              item.deliveredAt = item.deliveredAt || nowIso;
            }
            modified = true;
          }
        });
        return modified;
      };

      // 1. agrismartOrders
      try {
        const rawOrders = localStorage.getItem("agrismartOrders");
        if (rawOrders) {
          const parsed = JSON.parse(rawOrders);
          if (syncList(parsed)) {
            localStorage.setItem("agrismartOrders", JSON.stringify(parsed));
          }
        }
      } catch {}

      // 2. agrismartLastOrder
      try {
        const rawLast = localStorage.getItem("agrismartLastOrder");
        if (rawLast) {
          const last = JSON.parse(rawLast);
          if (last && clean(last.id) === targetClean) {
            last.status = newStatus;
            if (isDelivered) {
              last.deliveredAt = last.deliveredAt || nowIso;
            }
            localStorage.setItem("agrismartLastOrder", JSON.stringify(last));
          }
        }
      } catch {}

      // 3. User-scoped keys in localStorage (agrismartOrders:*, agrismartLastOrder:*)
      for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i);
        if (!key) continue;
        if (key.startsWith("agrismartOrders:") || key.startsWith("agrismartOrders_")) {
          try {
            const scoped = JSON.parse(localStorage.getItem(key) || "[]");
            if (syncList(scoped)) {
              localStorage.setItem(key, JSON.stringify(scoped));
            }
          } catch {}
        } else if (key.startsWith("agrismartLastOrder:") || key.startsWith("agrismartLastOrder_")) {
          try {
            const scopedLast = JSON.parse(localStorage.getItem(key) || "null");
            if (scopedLast && clean(scopedLast.id) === targetClean) {
              scopedLast.status = newStatus;
              if (isDelivered) {
                scopedLast.deliveredAt = scopedLast.deliveredAt || nowIso;
              }
              localStorage.setItem(key, JSON.stringify(scopedLast));
            }
          } catch {}
        }
      }

      // 4. Update SQL Server Database via API
      fetch("/api/database/orders/status", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ orderId: orderId, status: newStatus }),
      }).catch(() => {});

      // 5. Fire window events
      window.dispatchEvent(
        new CustomEvent("agrismart:orderstatuschange", {
          detail: { orderId, status: newStatus },
        }),
      );
      window.dispatchEvent(new Event("storage"));
      window.dispatchEvent(new Event("agrismart:orderschange"));
    } catch (e) {
      console.warn("Error syncing order stores:", e);
    }
  }

  function changeOrderStatus(orderId, newStatus) {
    const clean = (val) => String(val || "").replace(/^#/, "").trim().toLowerCase();
    const orders = getOrders();
    const target = orders.find((o) => clean(o.id) === clean(orderId));
    if (target) {
      target.status = newStatus;
      if (newStatus === "delivered") {
        target.deliveredAt = new Date().toISOString();
      }
      saveOrders(orders);
      renderOrders();
    }
    syncCustomerOrderStores(orderId, newStatus);
  }

  function exportOrdersCSV() {
    const orders = getOrders();
    let csv = "\uFEFFOrder ID,Customer Name,Phone,City,Items,Date,Total,Payment,Status\n";
    orders.forEach((o) => {
      const escape = (val) => `"${String(val ?? "").replace(/"/g, '""')}"`;
      csv += `${escape(o.id)},${escape(o.customerName)},${escape(o.phone)},${escape(o.city)},${escape(o.items)},${escape(o.date)},${escape(o.total)},${escape(o.payment)},${escape(o.status)}\n`;
    });

    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `agrismart-orders-${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }

  // Expose global methods
  window.AgrismartOrders = {
    render: renderOrders,
    changeStatus: changeOrderStatus,
    exportCSV: exportOrdersCSV,
    getOrders
  };

  // Legacy window bindings for existing inline handlers
  window.changeOrderStatus = changeOrderStatus;
  window.exportOrdersCSV = exportOrdersCSV;

  document.addEventListener("DOMContentLoaded", () => {
    // Tab switching
    const filterTabs = document.querySelectorAll("#filterTabs .filter-tab");
    filterTabs.forEach((tab) => {
      tab.addEventListener("click", () => {
        filterTabs.forEach((t) => t.classList.remove("active"));
        tab.classList.add("active");
        currentFilter = tab.dataset.filter || "all";
        renderOrders();
      });
    });

    // Search input
    const searchInput = document.getElementById("orderSearchInput");
    if (searchInput) {
      searchInput.addEventListener("input", (e) => {
        searchQuery = e.target.value.trim();
        renderOrders();
      });
    }

    // Export button binding
    const exportBtn = document.querySelector('button[onclick="exportOrdersCSV()"]');
    if (exportBtn) {
      exportBtn.onclick = null;
      exportBtn.addEventListener("click", (e) => {
        e.preventDefault();
        exportOrdersCSV();
      });
    }

    // Ensure initial storage exists
    if (!localStorage.getItem(ORDERS_KEY)) {
      saveOrders(DEFAULT_ORDERS.map((o) => normalizeOrder({ ...o, isSample: true })));
    }

    renderOrders();

    // Check search parameter from URL (e.g. from global search)
    const searchFromUrl = new URLSearchParams(location.search).get("search");
    if (searchFromUrl && searchInput) {
      searchInput.value = searchFromUrl;
      searchQuery = searchFromUrl;
      renderOrders();
    }

    document.addEventListener("agrismart:languagechange", renderOrders);
    window.addEventListener("agrismart:merchant-orders-change", renderOrders);
  });
})();
