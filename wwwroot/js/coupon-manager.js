/**
 * Agrismart - Central Coupon & Promotion Manager
 * Manages store coupons created by Admin Console and Nursery Merchants.
 */
(() => {
  const STORAGE_KEY = "agrismartCoupons";
  const APPLIED_KEY = "agrismartAppliedCoupon";

  const DEFAULT_COUPONS = [
    {
      id: "cpn_seed_green10",
      code: "GREEN10",
      discountType: "percentage",
      discountValue: 10,
      targetType: "all",
      targetEmail: "",
      targetName: "All Customers",
      minSpend: 0,
      expiryDate: "2026-12-31",
      usageLimit: 0, // 0 = unlimited
      usedCount: 142,
      createdBy: "admin",
      creatorName: "Agrismart Admin Console",
      status: "active",
      createdAt: "2026-01-15T09:00:00.000Z",
      note: "Global storewide welcome discount for all botanical lovers.",
    },
    {
      id: "cpn_seed_agri10",
      code: "AGRI10",
      discountType: "percentage",
      discountValue: 10,
      targetType: "all",
      targetEmail: "",
      targetName: "All Customers",
      minSpend: 20,
      expiryDate: "2026-12-31",
      usageLimit: 0,
      usedCount: 50,
      createdBy: "admin",
      creatorName: "Agrismart Database",
      status: "active",
      createdAt: "2026-01-01T00:00:00.000Z",
      note: "10% off for orders over $20.",
    },
    {
      id: "cpn_seed_green20",
      code: "GREEN20",
      discountType: "percentage",
      discountValue: 20,
      targetType: "all",
      targetEmail: "",
      targetName: "All Customers",
      minSpend: 50,
      expiryDate: "2026-12-31",
      usageLimit: 0,
      usedCount: 30,
      createdBy: "admin",
      creatorName: "Agrismart Database",
      status: "active",
      createdAt: "2026-01-01T00:00:00.000Z",
      note: "20% off for orders over $50.",
    },
    {
      id: "cpn_seed_welcome15",
      code: "WELCOME15",
      discountType: "percentage",
      discountValue: 15,
      targetType: "all",
      targetEmail: "",
      targetName: "All Customers",
      minSpend: 25,
      expiryDate: "2026-12-31",
      usageLimit: 0,
      usedCount: 88,
      createdBy: "admin",
      creatorName: "Agrismart Admin Console",
      status: "active",
      createdAt: "2026-02-01T10:30:00.000Z",
      note: "Special 15% discount on orders of $25 or more.",
    },
    {
      id: "cpn_seed_sarah20",
      code: "VIP-SARAH",
      discountType: "percentage",
      discountValue: 20,
      targetType: "user",
      targetEmail: "sarah.m@botanicmail.com",
      targetName: "Sarah Mansour",
      minSpend: 0,
      expiryDate: "2026-12-31",
      usageLimit: 1,
      usedCount: 0,
      createdBy: "admin",
      creatorName: "Operations Lead (Admin)",
      status: "active",
      createdAt: "2026-10-20T14:15:00.000Z",
      note: "Emerald VIP loyalty perk reward for high botanical retention.",
    },
    {
      id: "cpn_seed_rawabi_alaa",
      code: "RAWABI-ALAA",
      discountType: "fixed",
      discountValue: 10,
      targetType: "user",
      targetEmail: "alaafrihat52@gmail.com",
      targetName: "Alaa Frihat",
      minSpend: 30,
      expiryDate: "2026-12-31",
      usageLimit: 1,
      usedCount: 0,
      createdBy: "merchant",
      creatorName: "Al-Rawabi Botanical Nursery",
      status: "active",
      createdAt: "2026-11-01T11:00:00.000Z",
      note: "Merchant courtesy voucher ($10 off) for botanical supplies.",
    },
  ];

  function readCoupons() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) {
        saveCoupons(DEFAULT_COUPONS);
        return [...DEFAULT_COUPONS];
      }
      const parsed = JSON.parse(raw);
      if (!Array.isArray(parsed) || !parsed.length) {
        saveCoupons(DEFAULT_COUPONS);
        return [...DEFAULT_COUPONS];
      }
      return parsed;
    } catch {
      return [...DEFAULT_COUPONS];
    }
  }

  function saveCoupons(coupons) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(coupons));
      window.dispatchEvent(
        new CustomEvent("agrismart:couponschange", { detail: { coupons } }),
      );
    } catch (e) {
      console.warn("Could not save coupons to localStorage", e);
    }
  }

  function normalizeCode(raw) {
    return String(raw || "")
      .trim()
      .toUpperCase()
      .replace(/[^A-Z0-9_-]/g, "");
  }

  const AgrismartCoupons = {
    getAll() {
      return readCoupons();
    },

    get(code) {
      const target = normalizeCode(code);
      return readCoupons().find((c) => c.code.toUpperCase() === target) || null;
    },

    getForUser(email) {
      const normEmail = String(email || "")
        .trim()
        .toLowerCase();
      const all = readCoupons();
      return all.filter((c) => {
        if (c.status !== "active") return false;
        if (c.targetType === "all") return true;
        if (!normEmail) return false;
        return (
          String(c.targetEmail || "")
            .trim()
            .toLowerCase() === normEmail
        );
      });
    },

    create(params) {
      const code = normalizeCode(params.code);
      if (!code) {
        return { success: false, error: "Coupon code is required." };
      }
      if (code.length < 3) {
        return {
          success: false,
          error: "Coupon code must be at least 3 characters.",
        };
      }

      const all = readCoupons();
      if (all.some((c) => c.code.toUpperCase() === code)) {
        return {
          success: false,
          error: `Coupon code "${code}" already exists.`,
        };
      }

      const discountType =
        params.discountType === "fixed" ? "fixed" : "percentage";
      const discountValue = Math.max(0.1, Number(params.discountValue) || 10);
      const targetType = params.targetType === "user" ? "user" : "all";
      const targetEmail = String(params.targetEmail || "")
        .trim()
        .toLowerCase();
      const targetName =
        String(params.targetName || "").trim() ||
        (targetType === "all" ? "All Customers" : targetEmail || "Customer");
      const minSpend = Math.max(0, Number(params.minSpend) || 0);
      const expiryDate =
        params.expiryDate ||
        new Date(Date.now() + 30 * 86400000).toISOString().slice(0, 10);
      const usageLimit = Math.max(0, parseInt(params.usageLimit, 10) || 0);
      const createdBy = params.createdBy === "merchant" ? "merchant" : "admin";
      const creatorId = String(params.creatorId || "").trim().toLowerCase();
      const creatorName =
        String(params.creatorName || "").trim() ||
        (createdBy === "merchant"
          ? "Al-Rawabi Botanical Nursery"
          : "Operations Lead (Admin)");
      const note = String(params.note || "").trim();

      const newCoupon = {
        id: `cpn_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        code,
        discountType,
        discountValue,
        targetType,
        targetEmail,
        targetName,
        minSpend,
        expiryDate,
        usageLimit,
        usedCount: 0,
        redemptions: [],
        createdBy,
        ...(createdBy === "merchant" && creatorId ? { creatorId } : {}),
        creatorName,
        status: "active",
        createdAt: new Date().toISOString(),
        note,
      };

      all.unshift(newCoupon);
      saveCoupons(all);
      return { success: true, coupon: newCoupon };
    },

    delete(code) {
      const target = normalizeCode(code);
      const all = readCoupons();
      const filtered = all.filter((c) => c.code.toUpperCase() !== target);
      if (filtered.length !== all.length) {
        saveCoupons(filtered);
        return true;
      }
      return false;
    },

    toggleStatus(code) {
      const target = normalizeCode(code);
      const all = readCoupons();
      const item = all.find((c) => c.code.toUpperCase() === target);
      if (item) {
        item.status = item.status === "active" ? "paused" : "active";
        saveCoupons(all);
        return item.status;
      }
      return null;
    },

    validate(code, userEmail = "", subtotal = 0) {
      const target = normalizeCode(code);
      if (!target) {
        return {
          valid: false,
          error: "Please enter a coupon code.",
          errorAr: "يرجى إدخال رمز الكوبون.",
        };
      }

      const coupon = this.get(target);
      if (!coupon) {
        return {
          valid: false,
          error: `Coupon "${target}" was not found.`,
          errorAr: `رمز الكوبون "${target}" غير موجود.`,
        };
      }

      if (coupon.status !== "active") {
        return {
          valid: false,
          error: `Coupon "${target}" is currently inactive.`,
          errorAr: `الكوبون "${target}" غير نشط حاليًا.`,
        };
      }

      // Check Expiry Date
      if (coupon.expiryDate) {
        const exp = new Date(coupon.expiryDate + "T23:59:59");
        if (Date.now() > exp.getTime()) {
          return {
            valid: false,
            error: `Coupon "${target}" expired on ${coupon.expiryDate}.`,
            errorAr: `انتهت صلاحية الكوبون "${target}" بتاريخ ${coupon.expiryDate}.`,
          };
        }
      }

      // Check User Target
      const normEmail = String(userEmail || "")
        .trim()
        .toLowerCase();
      if (coupon.targetType === "user" && coupon.targetEmail) {
        const requiredEmail = coupon.targetEmail.toLowerCase();
        if (!normEmail || normEmail !== requiredEmail) {
          const recipient = coupon.targetName || coupon.targetEmail;
          return {
            valid: false,
            error: `Coupon "${target}" is reserved exclusively for ${recipient}.`,
            errorAr: `هذا الكوبون مخصص حصريًا للعميل (${recipient}).`,
          };
        }
      }

      // Check Min Spend
      const currentSubtotal = Math.max(0, Number(subtotal) || 0);
      if (coupon.minSpend > 0 && currentSubtotal < coupon.minSpend) {
        return {
          valid: false,
          error: `Minimum order spend of $${coupon.minSpend.toFixed(2)} required for coupon "${target}".`,
          errorAr: `الحد الأدنى للطلب لاستخدام هذا الكوبون هو $${coupon.minSpend.toFixed(2)}.`,
        };
      }

      // Check Usage Limit
      if (coupon.usageLimit > 0 && coupon.usedCount >= coupon.usageLimit) {
        return {
          valid: false,
          error: `Coupon "${target}" has reached its maximum usage limit.`,
          errorAr: `وصل هذا الكوبون إلى الحد الأقصى لمرات الاستخدام.`,
        };
      }

      // Calculate effective discount rate & amount
      let discountAmount = 0;
      let discountRate = 0;
      if (coupon.discountType === "fixed") {
        discountAmount = Math.min(coupon.discountValue, currentSubtotal);
        discountRate =
          currentSubtotal > 0 ? discountAmount / currentSubtotal : 0;
      } else {
        discountRate = Math.min(1, Math.max(0, coupon.discountValue / 100));
        discountAmount = currentSubtotal * discountRate;
      }

      return {
        valid: true,
        coupon,
        discountRate,
        discountAmount,
        discountType: coupon.discountType,
        discountValue: coupon.discountValue,
        message:
          coupon.discountType === "fixed"
            ? `Coupon "${target}" applied: $${coupon.discountValue.toFixed(2)} off your order.`
            : `Coupon "${target}" applied: ${coupon.discountValue}% off your subtotal.`,
        messageAr:
          coupon.discountType === "fixed"
            ? `تم تطبيق الكوبون "${target}": خصم $${coupon.discountValue.toFixed(2)} على طلبك.`
            : `تم تطبيق الكوبون "${target}": خصم ${coupon.discountValue}% على مجموع سلتك.`,
      };
    },

    recordUsage(code, details = {}) {
      const target = normalizeCode(code);
      const all = readCoupons();
      const item = all.find((c) => c.code.toUpperCase() === target);
      if (!item) return false;
      const orderId = String(details.orderId || "").trim();
      if (!orderId && !details.allowWithoutOrderId) return false;
      item.redemptions = Array.isArray(item.redemptions) ? item.redemptions : [];
      if (orderId && item.redemptions.some((entry) => entry.orderId === orderId)) return true;
      item.redemptions.push({
        customerEmail: String(details.customerEmail || "").trim().toLowerCase(),
        customerName: String(details.customerName || "Customer").trim() || "Customer",
        orderId,
        discountAmount: Math.max(0, Number(details.discountAmount) || 0),
        redeemedAt: details.redeemedAt || new Date().toISOString(),
      });
      item.usedCount = (item.usedCount || 0) + 1;
      saveCoupons(all);
      return true;
    },
  };

  window.AgrismartCoupons = AgrismartCoupons;
})();
