document.addEventListener("DOMContentLoaded", () => {
  const F = window.AgrismartFigures;
  const { t, number, money, esc, set } = F;
  const customerRows = document.getElementById("customerRows");
  const profileSearchEl = document.getElementById("profileSearch");
  const tierFilterEl = document.getElementById("tierFilter");
  const PAGE = 10;
  const DAYS_30 = 30 * 86400000;
  let customers = [];
  let totals = null;
  let page = 0;
  let recentOnly = false;

  const levels = () => ({
    canopy: ["vip", t("★ Canopy", "★ كانوبي")],
    bloom: ["gold", t("☆ Bloom", "☆ بلوم")],
    sprout: ["sprout", t("🌱 Sprout", "🌱 سبراوت")],
    seedling: ["sprout", t("Seedling", "سيدلنغ")],
  });
  const cityName = (city) => (city ? t(city, totals.regions[city] || city) : "—");
  const matching = () => {
    const search = (profileSearchEl?.value || "").trim().toLowerCase();
    const level = tierFilterEl?.value || "all";
    return customers.filter((c) =>
      (level === "all" || c.level === level) &&
      (!recentOnly || (c.lastOrder && Date.now() - new Date(c.lastOrder) < DAYS_30)) &&
      `${c.name} ${c.email} ${c.phone || ""} ${c.city || ""}`.toLowerCase().includes(search));
  };

  function renderCustomers() {
    if (!customerRows || !totals) return;
    const list = matching();
    const pages = Math.max(1, Math.ceil(list.length / PAGE));
    page = Math.min(page, pages - 1);
    const names = levels();
    customerRows.innerHTML = list.slice(page * PAGE, page * PAGE + PAGE).map((c, index) => {
      const [style, label] = names[c.level];
      const initials = c.name.split(" ").filter(Boolean).slice(0, 2).map((w) => w[0]).join("").toUpperCase();
      return `<tr><td><div class="customer-identity"><span class="customer-avatar avatar-${index % 4}">${esc(initials)}</span><span><strong>${esc(c.name)}</strong><small>${esc(c.email)}</small></span></div></td><td><span class="tier-chip ${style}">${label}</span></td><td><strong>${money(c.spent)}</strong><small>${t(`Delivered orders: ${c.orders}`, `الطلبات المسلّمة: ${c.orders}`)}</small></td><td>${esc(cityName(c.city))}</td><td>${F.dateTime(c.lastOrder)}</td><td><button type="button" class="btn-customer-coupon" data-customer-name="${esc(c.name)}" data-customer-email="${esc(c.email)}">🏷️ ${t("Issue Coupon", "إصدار كوبون")}</button></td></tr>`;
    }).join("") || `<tr><td colspan="6">${t("No matching customers", "لا يوجد عملاء مطابقون")}</td></tr>`;

    const first = list.length ? page * PAGE + 1 : 0;
    const last = Math.min(list.length, (page + 1) * PAGE);
    set("customerCount", t(`Showing ${first}–${last} of ${list.length}`, `عرض ${first}–${last} من ${list.length}`));
    const nav = document.getElementById("customerPages");
    nav.replaceChildren();
    const go = (label, target, disabled) => {
      const button = document.createElement("button");
      button.type = "button";
      button.textContent = label;
      button.disabled = disabled;
      button.addEventListener("click", () => { page = target; renderCustomers(); });
      nav.append(button);
    };
    if (pages > 1) {
      go(t("Previous", "السابق"), page - 1, page === 0);
      go(t("Next", "التالي"), page + 1, page === pages - 1);
    }

    const buyers = customers.filter((c) => c.orders);
    const repeat = buyers.filter((c) => c.orders > 1).length;
    const joined = customers.filter((c) => Date.now() - new Date(c.joined) < DAYS_30).length;
    const closed = totals.returned + totals.delivered;
    set("customersTotal", number(customers.length));
    set("customersNew", t(`Joined in the last 30 days: ${joined}`, `انضموا خلال آخر 30 يومًا: ${joined}`));
    set("customersRepeat", buyers.length ? Math.round((100 * repeat) / buyers.length) + "%" : "—");
    set("customersRepeatNote", t(`${repeat} of ${buyers.length} buyers`, `${repeat} من ${buyers.length} مشترين`));
    set("customersReturns", closed ? number((100 * totals.returned) / closed, 1) + "%" : "—");
    set("customersReturnsNote", t(`Returned deliveries: ${totals.returned}`, `التوصيلات المُرجعة: ${totals.returned}`));
    document.querySelectorAll("[data-level-count]").forEach((el) => {
      el.textContent = number(customers.filter((c) => c.level === el.dataset.levelCount).length);
    });
  }
  F.load("customers").then((data) => {
    totals = data;
    customers = data.rows;
    renderCustomers();
  }).catch(() => notify(t("Could not load the customers. Reload the page.", "تعذّر تحميل العملاء. أعد تحميل الصفحة.")));
  F.onLanguage(renderCustomers);

  const applyCustomerFilters = () => {
    page = 0;
    renderCustomers();
  };
  profileSearchEl?.addEventListener("input", applyCustomerFilters);
  document.getElementById("globalCustomerSearch")?.addEventListener("input", (event) => {
    if (profileSearchEl) profileSearchEl.value = event.target.value;
    applyCustomerFilters();
  });
  const paintTabs = (tier) =>
    document.querySelectorAll(".profile-tabs button[data-tier]").forEach((tab) => tab.classList.toggle("active", tab.dataset.tier === tier));
  tierFilterEl?.addEventListener("change", () => {
    recentOnly = false;
    paintTabs(tierFilterEl.value);
    applyCustomerFilters();
  });
  document.querySelectorAll(".profile-tabs button[data-tier]").forEach((button) =>
    button.addEventListener("click", () => {
      recentOnly = button.dataset.tier === "recent";
      tierFilterEl.value = recentOnly ? "all" : button.dataset.tier;
      paintTabs(button.dataset.tier);
      applyCustomerFilters();
    }));

  const notify = (text) => {
    const toast = document.getElementById("customerToast");
    if (!toast) return;
    toast.textContent = text;
    toast.classList.add("show");
    setTimeout(() => toast.classList.remove("show"), 2400);
  };

  const exportCohortEl = document.getElementById("exportCohort");
  if (exportCohortEl) {
    exportCohortEl.addEventListener("click", () => {
      const names = levels();
      F.csv("agrismart-customers.csv", [
        [t("Name", "الاسم"), t("Email", "البريد"), t("Level", "المستوى"), t("Purchases", "المشتريات"), t("Delivered orders", "الطلبات المسلّمة"), t("City", "المدينة"), t("Last order", "آخر طلب")],
        ...matching().map((c) => [c.name, c.email, names[c.level][1], c.spent, c.orders, c.city || "", c.lastOrder ? c.lastOrder.slice(0, 10) : ""]),
      ]);
      notify(t("Customers exported", "تم تصدير العملاء"));
    });
  }


  // ══════════════════════════════════════════════════════════
  // ── CUSTOMER COUPONS LOGIC (ADMIN CONSOLE) ──
  // ══════════════════════════════════════════════════════════
  const couponTableBody = document.getElementById("couponTableBody");
  const couponsCountBadge = document.getElementById("couponsCountBadge");
  const adminCouponModal = document.getElementById("adminCouponModal");
  const adminCouponForm = document.getElementById("adminCouponForm");
  const couponSearchInput = document.getElementById("couponSearchInput");
  const adminCouponUserSelect = document.getElementById("adminCouponUserSelect");
  const adminCouponTargetType = document.getElementById("adminCouponTargetType");
  const adminCouponUserSelectWrap = document.getElementById("adminCouponUserSelectWrap");
  const customEmailWrap = document.getElementById("customEmailWrap");
  const adminCouponCustomEmail = document.getElementById("adminCouponCustomEmail");
  const adminCouponCode = document.getElementById("adminCouponCode");
  const adminCouponType = document.getElementById("adminCouponType");
  const adminCouponValue = document.getElementById("adminCouponValue");
  const adminCouponValueLabel = document.getElementById("adminCouponValueLabel");
  const adminCouponExpiry = document.getElementById("adminCouponExpiry");
  const btnAdminGenCode = document.getElementById("btnAdminGenCode");

  let currentCouponFilter = "all";

  // Populate Customer Select Options
  function populateCouponUserOptions(selectedEmail = "") {
    if (!adminCouponUserSelect) return;
    adminCouponUserSelect.innerHTML = "";

    const userMap = new Map();
    customers.forEach((c) => userMap.set(c.email.toLowerCase(), { name: c.name, email: c.email }));

    userMap.forEach((u) => {
      const opt = document.createElement("option");
      opt.value = u.email;
      opt.textContent = `${u.name} (${u.email})`;
      opt.dataset.name = u.name;
      if (selectedEmail && u.email.toLowerCase() === selectedEmail.toLowerCase()) {
        opt.selected = true;
      }
      adminCouponUserSelect.appendChild(opt);
    });

    const customOpt = document.createElement("option");
    customOpt.value = "__custom__";
    customOpt.textContent = "➕ Enter Custom Customer Email...";
    adminCouponUserSelect.appendChild(customOpt);
  }

  // Generate a random clean coupon code
  function generateRandomCouponCode(customerName = "") {
    const prefixes = ["VIP", "BOTANIC", "GROW", "BLOOM", "PLANT", "SPECIAL"];
    let prefix = prefixes[Math.floor(Math.random() * prefixes.length)];
    if (customerName) {
      const first = customerName.split(" ")[0].toUpperCase().replace(/[^A-Z]/g, "");
      if (first.length >= 3) prefix = "VIP-" + first;
    }
    const val = adminCouponValue ? adminCouponValue.value : "20";
    const randSuffix = Math.random().toString(36).substring(2, 5).toUpperCase();
    return `${prefix}${val}-${randSuffix}`;
  }

  // Render Coupons Table
  function renderCoupons() {
    if (!couponTableBody || !window.AgrismartCoupons) return;
    const all = window.AgrismartCoupons.getAll();
    const query = couponSearchInput ? couponSearchInput.value.trim().toLowerCase() : "";

    let filtered = all.filter((c) => {
      // Filter tab
      if (currentCouponFilter === "active" && c.status !== "active") return false;
      if (currentCouponFilter === "user" && c.targetType !== "user") return false;
      if (currentCouponFilter === "global" && c.targetType !== "all") return false;
      if (currentCouponFilter === "merchant" && c.createdBy !== "merchant") return false;

      // Search query
      if (query) {
        const matchStr = `${c.code} ${c.targetEmail || ""} ${c.targetName || ""} ${c.creatorName || ""} ${c.note || ""}`.toLowerCase();
        if (!matchStr.includes(query)) return false;
      }
      return true;
    });

    if (couponsCountBadge) {
      const activeCount = all.filter((c) => c.status === "active").length;
      couponsCountBadge.textContent = `${activeCount} Active (${all.length} Total)`;
    }

    if (!filtered.length) {
      couponTableBody.innerHTML = `<tr><td colspan="8" class="empty-table-cell" style="text-align: center; padding: 32px 16px; color: #6b776f;">No coupons match the selected filter. Click <strong>"+ Create New Coupon"</strong> to issue a coupon.</td></tr>`;
      return;
    }

    couponTableBody.innerHTML = filtered
      .map((c) => {
        const isUserTarget = c.targetType === "user" && c.targetEmail;
        const targetHtml = isUserTarget
          ? `<div class="coupon-customer-cell"><span class="coupon-user-avatar">👤</span><div><strong>${esc(c.targetName || c.targetEmail)}</strong><small>${esc(c.targetEmail)}</small></div></div>`
          : `<span class="coupon-global-pill">🌐 All Customers (Global)</span>`;

        const discountHtml = c.discountType === "fixed"
          ? `<span class="discount-badge discount-fixed">$${Number(c.discountValue).toFixed(2)} OFF</span>`
          : `<span class="discount-badge discount-pct">${c.discountValue}% OFF</span>`;

        const minSpendText = c.minSpend > 0 ? `$${Number(c.minSpend).toFixed(2)}` : "None ($0)";
        const statusClass = c.status === "active" ? "status-active" : "status-paused";
        const statusLabel = c.status === "active" ? "● Active" : "⏸ Paused";
        const issuerBadge = c.createdBy === "merchant"
          ? `<span class="issuer-chip merchant-chip" title="${esc(c.creatorName)}">🏪 Nursery Partner</span>`
          : `<span class="issuer-chip admin-chip" title="${esc(c.creatorName)}">👑 Admin Console</span>`;

        return `
          <tr data-coupon-code="${esc(c.code)}">
            <td>
              <div class="coupon-code-pill-wrap">
                <code class="coupon-code-pill">${esc(c.code)}</code>
                <button type="button" class="btn-copy-code" data-code="${esc(c.code)}" title="Copy coupon code">📋</button>
              </div>
            </td>
            <td>${discountHtml}</td>
            <td>${targetHtml}</td>
            <td><small class="min-spend-val">${minSpendText}</small></td>
            <td><small class="expiry-val">${esc(c.expiryDate || "No Expiry")}</small></td>
            <td>${issuerBadge}</td>
            <td><span class="coupon-status-chip ${statusClass}">${statusLabel}</span></td>
            <td>
              <div class="coupon-actions-cell">
                <button type="button" class="btn-toggle-coupon" data-action="toggle" data-code="${esc(c.code)}" title="${c.status === "active" ? "Pause coupon" : "Activate coupon"}">
                  ${c.status === "active" ? '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5v14M15 5v14"/></svg>' : '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m9 5 10 7-10 7V5Z"/></svg>'}
                </button>
                <button type="button" class="btn-delete-coupon" data-action="delete" data-code="${esc(c.code)}" title="Delete coupon">
                  <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M10 11v6m4-6v6M6 7l1 13h10l1-13M9 7V4h6v3"/></svg>
                </button>
              </div>
            </td>
          </tr>
        `;
      })
      .join("");
  }

  // Open Create Coupon Modal
  function openCouponModal(prefillEmail = "", prefillName = "") {
    if (!adminCouponModal) return;
    populateCouponUserOptions(prefillEmail);

    if (prefillEmail) {
      if (adminCouponTargetType) adminCouponTargetType.value = "user";
      if (adminCouponUserSelectWrap) adminCouponUserSelectWrap.style.display = "block";
      if (adminCouponUserSelect) {
        adminCouponUserSelect.value = prefillEmail;
        if (adminCouponUserSelect.value !== prefillEmail) {
          // If email wasn't in list, select custom
          adminCouponUserSelect.value = "__custom__";
          if (customEmailWrap) customEmailWrap.style.display = "block";
          if (adminCouponCustomEmail) adminCouponCustomEmail.value = prefillEmail;
        }
      }
    }

    // Set default expiry date (30 days ahead)
    if (adminCouponExpiry && !adminCouponExpiry.value) {
      const exp = new Date(Date.now() + 30 * 86400000);
      adminCouponExpiry.value = exp.toISOString().slice(0, 10);
    }

    // Auto-generate a fresh code
    if (adminCouponCode) {
      adminCouponCode.value = generateRandomCouponCode(prefillName);
    }

    adminCouponModal.showModal();
  }

  function closeCouponModal() {
    if (adminCouponModal) adminCouponModal.close();
  }

  // Attach Table & Header Buttons
  const openAdminCouponBtn = document.getElementById("openAdminCouponBtn");
  if (openAdminCouponBtn) {
    openAdminCouponBtn.addEventListener("click", () => openCouponModal());
  }

  const openCreateCouponInPanelBtn = document.getElementById("openCreateCouponInPanelBtn");
  if (openCreateCouponInPanelBtn) {
    openCreateCouponInPanelBtn.addEventListener("click", () => openCouponModal());
  }

  const closeAdminCouponModal = document.getElementById("closeAdminCouponModal");
  if (closeAdminCouponModal) {
    closeAdminCouponModal.addEventListener("click", closeCouponModal);
  }

  const cancelAdminCouponModal = document.getElementById("cancelAdminCouponModal");
  if (cancelAdminCouponModal) {
    cancelAdminCouponModal.addEventListener("click", closeCouponModal);
  }

  if (adminCouponModal) {
    adminCouponModal.addEventListener("click", (e) => {
      if (e.target === adminCouponModal) closeCouponModal();
    });
  }

  // Handle Customer Rows "Issue Coupon" Button
  if (customerRows) {
    customerRows.addEventListener("click", (e) => {
      const btn = e.target.closest(".btn-customer-coupon");
      if (!btn) return;
      const email = btn.dataset.customerEmail || "";
      const name = btn.dataset.customerName || "";
      openCouponModal(email, name);
    });
  }

  // Target Type Change (User vs All)
  if (adminCouponTargetType) {
    adminCouponTargetType.addEventListener("change", () => {
      const isUser = adminCouponTargetType.value === "user";
      if (adminCouponUserSelectWrap) {
        adminCouponUserSelectWrap.style.display = isUser ? "block" : "none";
      }
    });
  }

  // Customer Select Change
  if (adminCouponUserSelect) {
    adminCouponUserSelect.addEventListener("change", () => {
      const isCustom = adminCouponUserSelect.value === "__custom__";
      if (customEmailWrap) customEmailWrap.style.display = isCustom ? "block" : "none";
      const selOpt = adminCouponUserSelect.selectedOptions[0];
      const custName = selOpt ? (selOpt.dataset.name || "") : "";
      if (adminCouponCode) adminCouponCode.value = generateRandomCouponCode(custName);
    });
  }

  // Generate Code Button
  if (btnAdminGenCode) {
    btnAdminGenCode.addEventListener("click", () => {
      const selOpt = adminCouponUserSelect ? adminCouponUserSelect.selectedOptions[0] : null;
      const custName = selOpt ? (selOpt.dataset.name || "") : "";
      if (adminCouponCode) adminCouponCode.value = generateRandomCouponCode(custName);
    });
  }

  // Discount Type Change (Percentage vs Fixed)
  if (adminCouponType) {
    adminCouponType.addEventListener("change", () => {
      const isFixed = adminCouponType.value === "fixed";
      if (adminCouponValueLabel) {
        adminCouponValueLabel.textContent = isFixed ? "Cash Discount Amount ($)" : "Discount Rate (%)";
      }
      if (adminCouponValue) {
        adminCouponValue.max = isFixed ? "500" : "100";
        adminCouponValue.value = isFixed ? "10" : "20";
      }
    });
  }

  // Form Submission
  if (adminCouponForm) {
    adminCouponForm.addEventListener("submit", (e) => {
      e.preventDefault();
      if (!window.AgrismartCoupons) return;

      const code = adminCouponCode.value.trim().toUpperCase();
      const targetType = adminCouponTargetType.value;
      let targetEmail = "";
      let targetName = "All Customers";

      if (targetType === "user") {
        if (adminCouponUserSelect.value === "__custom__") {
          targetEmail = adminCouponCustomEmail.value.trim();
          targetName = targetEmail;
        } else {
          targetEmail = adminCouponUserSelect.value;
          const opt = adminCouponUserSelect.selectedOptions[0];
          targetName = opt ? (opt.dataset.name || targetEmail) : targetEmail;
        }
        if (!targetEmail) {
          notify("Please select or enter a customer email address.");
          return;
        }
      }

      const discountType = adminCouponType.value;
      const discountValue = Number(adminCouponValue.value) || 10;
      const minSpend = Number(document.getElementById("adminCouponMinSpend").value) || 0;
      const expiryDate = adminCouponExpiry.value;
      const usageLimit = parseInt(document.getElementById("adminCouponUsageLimit").value, 10) || 1;
      const note = document.getElementById("adminCouponNote").value.trim();

      const result = window.AgrismartCoupons.create({
        code,
        discountType,
        discountValue,
        targetType,
        targetEmail,
        targetName,
        minSpend,
        expiryDate,
        usageLimit,
        createdBy: "admin",
        creatorName: "Operations Lead (Admin)",
        note,
      });

      if (result.success) {
        closeCouponModal();
        renderCoupons();
        const discDesc = discountType === "fixed" ? `$${discountValue} OFF` : `${discountValue}% OFF`;
        notify(`🎉 Coupon "${code}" (${discDesc}) successfully created for ${targetName}!`);
        adminCouponForm.reset();
      } else {
        notify(`⚠️ ${result.error}`);
      }
    });
  }

  // Coupon Table Actions (Toggle, Delete, Copy)
  if (couponTableBody) {
    couponTableBody.addEventListener("click", (e) => {
      const copyBtn = e.target.closest(".btn-copy-code");
      if (copyBtn) {
        const code = copyBtn.dataset.code;
        if (navigator.clipboard) {
          navigator.clipboard.writeText(code);
        }
        notify(`📋 Coupon code "${code}" copied to clipboard!`);
        return;
      }

      const toggleBtn = e.target.closest(".btn-toggle-coupon");
      if (toggleBtn) {
        const code = toggleBtn.dataset.code;
        const newStatus = window.AgrismartCoupons.toggleStatus(code);
        renderCoupons();
        notify(`Coupon "${code}" is now ${newStatus === "active" ? "Active ●" : "Paused ⏸"}.`);
        return;
      }

      const delBtn = e.target.closest(".btn-delete-coupon");
      if (delBtn) {
        const code = delBtn.dataset.code;
        if (confirm(`Are you sure you want to delete coupon "${code}"?`)) {
          window.AgrismartCoupons.delete(code);
          renderCoupons();
          notify(`Coupon "${code}" was deleted.`);
        }
        return;
      }
    });
  }

  // Coupon Search & Filter
  if (couponSearchInput) {
    couponSearchInput.addEventListener("input", () => renderCoupons());
  }

  document.querySelectorAll("[data-coupon-filter]").forEach((tabBtn) => {
    tabBtn.addEventListener("click", () => {
      document.querySelectorAll("[data-coupon-filter]").forEach((b) => b.classList.remove("active"));
      tabBtn.classList.add("active");
      currentCouponFilter = tabBtn.dataset.couponFilter;
      renderCoupons();
    });
  });

  // Listen to coupon storage changes from other tabs/merchant
  window.addEventListener("agrismart:couponschange", () => {
    renderCoupons();
  });

  // Initial render of coupons
  renderCoupons();
});
