/*
 * One place for the admin numbers that several pages show (plants, stock, rooms, sale items).
 *
 * Every page reads from the same two sources the inventory page already uses:
 *   - the plant list (localStorage "agrismartAdminPlants", or the starting list in admin-plants-seed.js)
 *   - the stock counts (AgrismartStock.getStock, from stock-manager.js)
 * so the dashboard, inventory and categories pages can no longer disagree.
 *
 * Nothing here writes data: it only reads and counts.
 */
(function () {
  "use strict";

  const PLANTS_KEY = "agrismartAdminPlants";
  const NURSERIES_KEY = "agrismartNurseriesData_v1"; // same key admin-nurseries.js saves to
  const LOW_STOCK_LIMIT = 5; // same rule the inventory table uses for its "Low Stock" badge

  function plants() {
    try {
      const raw = localStorage.getItem(PLANTS_KEY);
      if (raw) {
        const saved = JSON.parse(raw);
        if (Array.isArray(saved)) return saved;
      }
    } catch (_) {}
    return (window.AGRISMART_ADMIN_PLANTS_SEED || []).map((p) => [...p]);
  }

  function stockOf(plant) {
    const stock = window.AgrismartStock;
    if (stock && typeof stock.getStock === "function") return stock.getStock("", plant[0]);
    return parseInt(plant[7], 10) || 0;
  }

  const unique = (list) => [...new Set(list.filter(Boolean))];

  // Pass the page's own in-memory list when it has unsaved edits; otherwise the saved list is used.
  function summary(currentList) {
    const list = Array.isArray(currentList) ? currentList : plants();
    const rows = list.map((p) => ({ name: p[0], room: p[2], category: p[3], badge: p[8], stock: stockOf(p) }));
    const critical = rows.filter((r) => r.stock <= LOW_STOCK_LIMIT).sort((a, b) => a.stock - b.stock);
    return {
      skus: rows.length,
      units: rows.reduce((sum, r) => sum + r.stock, 0),
      rooms: unique(rows.map((r) => r.room)),
      categories: unique(rows.map((r) => r.category)),
      onSale: rows.filter((r) => /%\s*OFF/i.test(r.badge || "")).length,
      depleted: critical.filter((r) => r.stock === 0),
      critical,
    };
  }

  // Nursery counts: the saved data if the nurseries page has been used, otherwise its starting data.
  function nurseries() {
    let data = null;
    try {
      data = JSON.parse(localStorage.getItem(NURSERIES_KEY));
    } catch (_) {}
    if (!data || typeof data !== "object") data = window.AGRISMART_NURSERIES_SEED || {};
    const count = (key) => (Array.isArray(data[key]) ? data[key].length : 0);
    return { pending: count("pending"), active: count("active"), rejected: count("rejected") };
  }

  window.AgrismartAdminStats = { plants, summary, nurseries, LOW_STOCK_LIMIT };
})();
