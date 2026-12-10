/**
 * Agrismart Real-Time Stock & Inventory Manager
 * Tracks stock count, limits customer quantities, and displays clear stock availability.
 */
(() => {
  const STOCK_STORAGE_KEY = "agrismartStockCatalog";

  // Real botanical nursery inventory default counts
  const DEFAULT_STOCK_CATALOG = {
    // Flagship Plants (including Areca Palm from cart with limited stock of 5)
    "areca palm": 5,
    "3": 5,
    "palm": 5,
    "peace lily": 8,
    "4": 8,
    "lily": 8,
    "peace_lily": 8,
    "monstera deliciosa": 15,
    "1": 15,
    "monstera": 15,
    "shop_2": 15,
    "desert rose cactus": 14,
    "2": 14,
    "cactus": 14,
    "snake plant": 32,
    "5": 32,
    "snake": 32,
    "shop_3": 32,
    "basil herb pot": 20,
    "6": 20,
    "basil": 20,
    "lucky bamboo": 40,
    "7": 40,
    "bamboo": 40,
    "hibiscus outdoor": 7,
    "8": 7,
    "hibiscus": 7,
    "fiddle leaf fig": 48,
    "shop_0": 48,
    "zz plant": 26,
    "shop_4": 26,
    "phalaenopsis orchid": 19,
    "shop_5": 19,
    "french lavender": 35,
    "lavender": 35,
    "shop_7": 35,
    "aloe vera medicinal": 52,
    "aloe vera": 52,
    "bird of paradise": 12,
    "golden pothos devil's ivy": 64,
    "golden pothos": 64,
    "jade plant money tree": 28,
    "jade plant": 28,

    // Pots & Botanical Accessories
    "terracotta planter": 18,
    "ceramic plant pot": 12,
    "brass watering can": 9,
    "moisture meter": 25,
    "garden hand trowel": 30,
    "botanical pruning shears": 15,
    "macrame plant hanger": 22,
    "plant mister spray": 35,
    "organic potting soil": 40,

    // Seeds Catalog
    "damask rose seeds": 15,
    "royal black iris seeds": 10,
    "golden chamomile seeds": 25,
    "royal petunia mix seeds": 20,
    "sweet bell pepper seeds": 30,
    "crisp garden cucumber seeds": 25,
    "black beauty eggplant seeds": 20,
    "tender baby zucchini seeds": 25,
    "wild mountain thyme seeds": 35,
    "mediterranean rosemary seeds": 30,
    "mountain medicinal sage seeds": 25,
    "italian flat-leaf parsley seeds": 40,
    "sweet cantaloupe melon seeds": 20,
    "crimson sweet watermelon seeds": 25,
    "golden cape gooseberry seeds": 15,
    "tropical passion fruit seeds": 18,
    "cherry tomato seeds": 35,
    "sweet basil seeds": 40,
    "sunflower seeds": 30,
    "marigold seeds": 20,
    "strawberry seeds": 20,
    "peppermint seeds": 25,
    "coriander seeds": 30,

    // Fertilizers & Nutrition
    "organic plant food concentrate": 22,
    "balanced indoor plant fertilizer": 18,
    "seaweed plant tonic": 15,
    "cactus & succulent feed": 20,
    "slow-release plant food pellets": 25,
    "orchid bloom fertilizer": 16,
    "tomato & vegetable fertilizer": 18,
    "root growth starter": 20,
    "premium worm castings": 14,
    "citrus plant fertilizer": 15,

    // Plant Protection
    "neem oil spray": 20,
    "insecticidal soap spray": 22,
    "copper fungicide spray": 15,
    "powdery mildew treatment": 18,
    "yellow sticky traps": 30,
    "fungus gnat control granules": 16,
    "diatomaceous earth powder": 14,
    "pruning tool disinfectant": 25,
  };

  function normalizeKey(str) {
    if (!str) return "";
    return String(str)
      .toLowerCase()
      .trim()
      .replace(/[’']/g, "'")
      .replace(/\s+/g, " ");
  }

  function readCatalog() {
    try {
      const stored = JSON.parse(localStorage.getItem(STOCK_STORAGE_KEY));
      if (stored && typeof stored === "object") {
        return Object.assign({}, DEFAULT_STOCK_CATALOG, stored);
      }
    } catch (_) {}
    return Object.assign({}, DEFAULT_STOCK_CATALOG);
  }

  function saveCatalog(catalog) {
    try {
      localStorage.setItem(STOCK_STORAGE_KEY, JSON.stringify(catalog));
    } catch (_) {}
  }

  const catalog = readCatalog();

  window.AgrismartStock = {
    /**
     * Get real stock count for a given product ID or Name
     */
    getStock(id, name) {
      const activeCatalog = readCatalog();
      const idKey = normalizeKey(id);
      const nameKey = normalizeKey(name);

      if (idKey && activeCatalog[idKey] !== undefined) return Number(activeCatalog[idKey]);
      if (nameKey && activeCatalog[nameKey] !== undefined) return Number(activeCatalog[nameKey]);

      // Fuzzy check by substring in name
      for (const [key, val] of Object.entries(activeCatalog)) {
        if (key.length > 3 && (nameKey.includes(key) || key.includes(nameKey))) {
          return Number(val);
        }
      }

      // Default realistic stock for unlisted items
      return 10;
    },

    /**
     * Set / update stock for a product (e.g. from Admin Console or Checkout)
     */
    setStock(idOrName, count, extraName = "") {
      const newStock = Math.max(0, parseInt(count, 10) || 0);
      const primary = normalizeKey(idOrName);
      const secondary = normalizeKey(extraName);
      const activeCatalog = readCatalog();

      const keysToUpdate = new Set();
      if (primary) keysToUpdate.add(primary);
      if (secondary) keysToUpdate.add(secondary);

      // Match related aliases in the catalog
      for (const k of Object.keys(activeCatalog)) {
        if (
          primary &&
          (k === primary ||
            (primary.length > 3 && (k.includes(primary) || primary.includes(k))))
        ) {
          keysToUpdate.add(k);
        }
        if (
          secondary &&
          (k === secondary ||
            (secondary.length > 3 && (k.includes(secondary) || secondary.includes(k))))
        ) {
          keysToUpdate.add(k);
        }
      }

      keysToUpdate.forEach((k) => {
        activeCatalog[k] = newStock;
      });
      saveCatalog(activeCatalog);

      window.dispatchEvent(
        new CustomEvent("agrismart:stockchange", {
          detail: { keys: Array.from(keysToUpdate), stock: newStock },
        })
      );
      return newStock;
    },

    /**
     * Deduct stock on successful checkout
     */
    deductStock(id, name, qty) {
      const current = this.getStock(id, name);
      const deductAmount = Math.max(0, Number(qty) || 0);
      const remaining = Math.max(0, current - deductAmount);
      this.setStock(id, remaining, name);
      return remaining;
    },

    /**
     * Detailed status analysis
     */
    getStatus(id, name, currentQty) {
      const stock = this.getStock(id, name);
      const qty = Number(currentQty) || 0;
      const atLimit = qty >= stock;
      const isLowStock = stock <= 5;
      const isOutOfStock = stock <= 0;
      const remaining = Math.max(0, stock - qty);

      return {
        stock,
        currentQty: qty,
        remaining,
        atLimit,
        isLowStock,
        isOutOfStock,
      };
    },

    /**
     * Check if buyer can add additional quantity
     */
    canAdd(id, name, currentQty, addAmount = 1) {
      const stock = this.getStock(id, name);
      const qty = Number(currentQty) || 0;
      const availableToAdd = Math.max(0, stock - qty);
      const allowed = availableToAdd >= addAmount && availableToAdd > 0;

      return {
        allowed,
        stock,
        currentQty: qty,
        availableToAdd,
        exceedsBy: Math.max(0, qty + addAmount - stock),
      };
    },
  };

  /**
   * Agrismart Real-Time Discounts Manager
   * Synchronizes custom admin discounts with the storefront (shop, homepage, product pages).
   */
  const DISCOUNTS_STORAGE_KEY = "agrismartDiscounts";

  function readDiscounts() {
    try {
      const data = JSON.parse(localStorage.getItem(DISCOUNTS_STORAGE_KEY));
      if (data && typeof data === "object") return data;
    } catch (_) {}
    return {};
  }

  function saveDiscounts(discounts) {
    try {
      localStorage.setItem(DISCOUNTS_STORAGE_KEY, JSON.stringify(discounts));
      window.dispatchEvent(
        new CustomEvent("agrismart:discountchange", { detail: discounts }),
      );
    } catch (_) {}
  }

  window.AgrismartDiscounts = {
    getAll() {
      return readDiscounts();
    },

    get(nameOrId) {
      if (!nameOrId) return null;
      const discounts = readDiscounts();
      const norm = normalizeKey(nameOrId);
      if (discounts[norm]) return discounts[norm];

      for (const [key, val] of Object.entries(discounts)) {
        if (key.length > 3 && (norm.includes(key) || key.includes(norm))) {
          return val;
        }
      }
      return null;
    },

    set(name, percent, originalPrice) {
      const discounts = readDiscounts();
      const norm = normalizeKey(name);
      const pct = Math.max(0, Math.min(95, parseInt(percent, 10) || 0));
      const orig = Number(originalPrice) || 25;

      if (pct <= 0) {
        delete discounts[norm];
        for (const k of Object.keys(discounts)) {
          if (k.length > 3 && (norm.includes(k) || k.includes(norm))) {
            delete discounts[k];
          }
        }
      } else {
        const discountPrice = Number((orig * (1 - pct / 100)).toFixed(2));
        discounts[norm] = {
          name,
          percent: pct,
          originalPrice: orig,
          discountPrice,
          badge: `${pct}% OFF`,
          updatedAt: new Date().toISOString(),
        };
      }

      saveDiscounts(discounts);
      return discounts[norm] || null;
    },

    remove(name) {
      return this.set(name, 0);
    },
  };
})();
