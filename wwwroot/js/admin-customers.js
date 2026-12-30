document.addEventListener("DOMContentLoaded", () => {
  const customers = [
    {
      name: "Sarah Mansour",
      email: "sarah.m@botanicmail.com",
      tier: "vip",
      tierLabel: "Emerald VIP",
      spend: "$540.00",
      orders: "11 Orders fulfilled",
      room: "Living Room · Foliage",
      health: "9/9 Alive",
      initials: "SM",
    },
    {
      name: "Tariq Haddad",
      email: "tariq.h@ammanstore.jo",
      tier: "gold",
      tierLabel: "Gold Planter",
      spend: "$315.50",
      orders: "6 Orders fulfilled",
      room: "Workspace · Bonsai",
      health: "4/5 Alive",
      initials: "TH",
    },
    {
      name: "Lina Al-Husseini",
      email: "lina.plantnook@gmail.com",
      tier: "vip",
      tierLabel: "Emerald VIP",
      spend: "$892.00",
      orders: "18 Orders fulfilled",
      room: "Terrace · Exotic Palms",
      health: "14/14 Alive",
      initials: "LH",
    },
    {
      name: "Omar Qasim",
      email: "omar.qasim@outlook.com",
      tier: "sprout",
      tierLabel: "New Sprout",
      spend: "$89.00",
      orders: "1 Order fulfilled",
      room: "Bedroom · Air Purifying",
      health: "1/1 Alive",
      initials: "OQ",
    },
  ];



  const customerRows = document.getElementById("customerRows");
  const renderCustomers = (list) => {
    if (!customerRows) return;
    customerRows.innerHTML = list
      .map(
        (customer, index) =>
          `<tr><td><div class="customer-identity"><span class="customer-avatar avatar-${index}">${customer.initials}</span><span><strong>${customer.name}${customer.tier === "vip" ? " ★" : ""}</strong><small>${customer.email}</small></span></div></td><td><span class="tier-chip ${customer.tier}">${customer.tier === "vip" ? "★ " : customer.tier === "gold" ? "☆ " : "🌱 "}${customer.tierLabel}</span></td><td><strong>${customer.spend}</strong><small>${customer.orders}</small></td><td>${customer.room}</td><td><div class="health-score"><i><em style="width:${customer.health.startsWith("4/") ? "80%" : "100%"}"></em></i><strong>${customer.health}</strong></div></td><td><button type="button" class="btn-customer-coupon" data-customer-name="${customer.name}" data-customer-email="${customer.email}" title="Issue Coupon for ${customer.name}">🏷️ Issue Coupon</button></td></tr>`,
      )
      .join("");
  };

  renderCustomers(customers);

  const applyCustomerFilters = () => {
    const searchEl = document.getElementById("profileSearch");
    const tierEl = document.getElementById("tierFilter");
    if (!searchEl || !tierEl) return;
    const search = searchEl.value.trim().toLowerCase();
    const tier = tierEl.value;
    renderCustomers(
      customers.filter(
        (customer) =>
          (tier === "all" || customer.tier === tier) &&
          `${customer.name} ${customer.email} ${customer.room}`
            .toLowerCase()
            .includes(search),
      ),
    );
  };

  const profileSearchEl = document.getElementById("profileSearch");
  if (profileSearchEl) {
    profileSearchEl.addEventListener("input", applyCustomerFilters);
  }

  const globalSearchEl = document.getElementById("globalCustomerSearch");
  if (globalSearchEl) {
    globalSearchEl.addEventListener("input", (event) => {
      if (profileSearchEl) profileSearchEl.value = event.target.value;
      applyCustomerFilters();
    });
  }

  const tierFilterEl = document.getElementById("tierFilter");
  if (tierFilterEl) {
    tierFilterEl.addEventListener("change", applyCustomerFilters);
  }

  document.querySelectorAll(".profile-tabs button[data-tier]").forEach((button) =>
    button.addEventListener("click", () => {
      document
        .querySelectorAll(".profile-tabs button[data-tier]")
        .forEach((tab) => tab.classList.remove("active"));
      button.classList.add("active");
      const tier = button.dataset.tier === "vip" ? "vip" : "all";
      if (tierFilterEl) tierFilterEl.value = tier;
      applyCustomerFilters();
    }),
  );

  const notify = (text) => {
    const toast = document.getElementById("customerToast");
    if (!toast) return;
    toast.textContent = text;
    toast.classList.add("show");
    setTimeout(() => toast.classList.remove("show"), 2400);
  };

  const vipPerksEl = document.getElementById("vipPerks");
  if (vipPerksEl) {
    vipPerksEl.addEventListener("click", () =>
      notify("VIP care perks are ready to issue to selected members."),
    );
  }

  const moreFiltersEl = document.getElementById("moreFilters");
  if (moreFiltersEl) {
    moreFiltersEl.addEventListener("click", () =>
      notify("Choose a club tier or room preference to refine profiles."),
    );
  }

  document.querySelectorAll(".doctor-case button").forEach((button) =>
    button.addEventListener("click", () =>
      notify(`Care response prepared: ${button.textContent.trim()}`),
    ),
  );

  const exportCohortEl = document.getElementById("exportCohort");
  if (exportCohortEl) {
    exportCohortEl.addEventListener("click", () => {
      const csv = [
        "Name,Email,Tier,Customer Lifetime Value,Orders,Room Preference,Plant Health",
        ...customers.map((customer) =>
          [
            customer.name,
            customer.email,
            customer.tierLabel,
            customer.spend,
            customer.orders,
            customer.room,
            customer.health,
          ]
            .map((value) => `"${value}"`)
            .join(","),
        ),
      ].join("\n");
      const link = document.createElement("a");
      link.href = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
      link.download = "agrismart-customer-cohort.csv";
      link.click();
      URL.revokeObjectURL(link.href);
      notify("Customer cohort CSV exported.");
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
    // Add built-in customers
    customers.forEach((c) => {
      userMap.set(c.email.toLowerCase(), { name: c.name, email: c.email });
    });

    // Add demo users & stored accounts if available
    try {
      const stored = JSON.parse(localStorage.getItem("agrismartUsers") || "[]");
      if (Array.isArray(stored)) {
        stored.forEach((u) => {
          if (u.email && !userMap.has(u.email.toLowerCase())) {
            userMap.set(u.email.toLowerCase(), { name: u.name || u.email, email: u.email });
          }
        });
      }
    } catch { /* ignore */ }

    // Always ensure current customer accounts exist
    if (!userMap.has("sarah.m@botanicmail.com")) {
      userMap.set("sarah.m@botanicmail.com", { name: "Sarah Mansour", email: "sarah.m@botanicmail.com" });
    }
    if (!userMap.has("alaafrihat52@gmail.com")) {
      userMap.set("alaafrihat52@gmail.com", { name: "Alaa Frihat", email: "alaafrihat52@gmail.com" });
    }
    if (!userMap.has("demo@agrismart.com")) {
      userMap.set("demo@agrismart.com", { name: "Agrismart Demo User", email: "demo@agrismart.com" });
    }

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
          ? `<div class="coupon-customer-cell"><span class="coupon-user-avatar">👤</span><div><strong>${c.targetName || c.targetEmail}</strong><small>${c.targetEmail}</small></div></div>`
          : `<span class="coupon-global-pill">🌐 All Customers (Global)</span>`;

        const discountHtml = c.discountType === "fixed"
          ? `<span class="discount-badge discount-fixed">$${Number(c.discountValue).toFixed(2)} OFF</span>`
          : `<span class="discount-badge discount-pct">${c.discountValue}% OFF</span>`;

        const minSpendText = c.minSpend > 0 ? `$${Number(c.minSpend).toFixed(2)}` : "None ($0)";
        const statusClass = c.status === "active" ? "status-active" : "status-paused";
        const statusLabel = c.status === "active" ? "● Active" : "⏸ Paused";
        const issuerBadge = c.createdBy === "merchant"
          ? `<span class="issuer-chip merchant-chip" title="${c.creatorName}">🏪 Nursery Partner</span>`
          : `<span class="issuer-chip admin-chip" title="${c.creatorName}">👑 Admin Console</span>`;

        return `
          <tr data-coupon-code="${c.code}">
            <td>
              <div class="coupon-code-pill-wrap">
                <code class="coupon-code-pill">${c.code}</code>
                <button type="button" class="btn-copy-code" data-code="${c.code}" title="Copy coupon code">📋</button>
              </div>
            </td>
            <td>${discountHtml}</td>
            <td>${targetHtml}</td>
            <td><small class="min-spend-val">${minSpendText}</small></td>
            <td><small class="expiry-val">${c.expiryDate || "No Expiry"}</small></td>
            <td>${issuerBadge}</td>
            <td><span class="coupon-status-chip ${statusClass}">${statusLabel}</span></td>
            <td>
              <div class="coupon-actions-cell">
                <button type="button" class="btn-toggle-coupon" data-action="toggle" data-code="${c.code}" title="${c.status === "active" ? "Pause coupon" : "Activate coupon"}">
                  ${c.status === "active" ? '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5v14M15 5v14"/></svg>' : '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m9 5 10 7-10 7V5Z"/></svg>'}
                </button>
                <button type="button" class="btn-delete-coupon" data-action="delete" data-code="${c.code}" title="Delete coupon">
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
