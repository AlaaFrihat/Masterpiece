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

  const reviews = [
    {
      name: "Sarah Mansour",
      product: "Fiddle Leaf Fig (XL)",
      initials: "SM",
      quote:
        "“The Fiddle Leaf arrived perfectly hydrated in organic moss wrap! Not a single creased leaf. The temperature indicator sticker was bright green upon arrival.”",
      meta: "Delivered in 22 hrs",
      city: "Amman, Jordan · 2 hours ago",
      tag: "Verified Buyer",
    },
    {
      name: "Tariq Haddad",
      product: "Japanese Juniper Bonsai",
      initials: "TH",
      quote:
        "“Nursery pruning shears included in the kit made the first trim seamless. Soil moisture meter read 60% right out of the crate.”",
      meta: "Climate Packaging Pass",
      city: "Dubai, UAE · 5 hours ago",
      tag: "Verified Buyer",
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

  const renderReviews = () => {
    const reviewGrid = document.getElementById("reviewGrid");
    if (!reviewGrid) return;
    reviewGrid.innerHTML = reviews
      .map(
        (review) =>
          `<article class="review-card"><div class="review-person"><span>${review.initials}</span><div><strong>${review.name}</strong><small>✿ ${review.tag} · ${review.product}</small></div><b>★★★★★</b></div><div class="review-content"><span class="review-plant">♧</span><blockquote>${review.quote}</blockquote></div><div class="review-meta"><span>${review.meta}</span><span>${review.city}</span></div><div class="review-actions"><label><input type="checkbox" checked> Feature on Storefront</label><button>Public Reply</button><button aria-label="Save review">♧</button></div></article>`,
      )
      .join("");
  };

  renderCustomers(customers);
  renderReviews();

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

  const mobileMenuEl = document.getElementById("mobileMenu");
  const adminSidebarEl = document.getElementById("adminSidebar");
  if (mobileMenuEl && adminSidebarEl) {
    mobileMenuEl.addEventListener("click", () =>
      adminSidebarEl.classList.toggle("open"),
    );
  }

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

  // =========================================================================
  // Contact Inquiries & Merchant Support Tickets Live Sync
  // =========================================================================
  const INQUIRY_STORAGE_KEY = "agrismart_contact_messages";
  const MERCHANT_TICKETS_KEY = "agrismartMerchantTickets";

  const getInquiries = () => {
    // 1. Customer Inquiries
    let customerMessages = [];
    try {
      const raw = localStorage.getItem(INQUIRY_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) customerMessages = parsed;
      }
    } catch (e) {
      console.warn("Could not parse customer inquiries", e);
    }

    if (customerMessages.length === 0) {
      customerMessages = [
        {
          id: "INQ-8821",
          sourceType: "customer",
          name: "Alaa Frihat",
          firstName: "Alaa",
          lastName: "Frihat",
          email: "alaafrihat52@gmail.com",
          phone: "+962 6 555 0100",
          topic: "Order & Delivery",
          subject: "Delivery status and packaging inquiry",
          message:
            "Hello Agrismart team, I would like to inquire about express delivery times in Amman and confirm whether cold-pack hydration wraps are included with the Monstera order. Thank you!",
          attachment: null,
          date: new Date(Date.now() - 3600000 * 3).toISOString(),
          dateFormatted: "Today, 11:30 AM",
          status: "new",
        },
        {
          id: "INQ-8762",
          sourceType: "customer",
          name: "Rania K.",
          firstName: "Rania",
          lastName: "K.",
          email: "rania.k@careplants.jo",
          phone: "+962 7 9123 4567",
          topic: "Plant Health",
          subject: "Yellow leaf diagnosis on Monstera",
          message:
            "Attached leaf photo for lower foliage discoloration. Please let Dr. Haneen know if adjusting light or checking root humidity is recommended.",
          attachment: "monstera_leaf_underside.jpg",
          date: new Date(Date.now() - 3600000 * 22).toISOString(),
          dateFormatted: "Yesterday, 04:15 PM",
          status: "replied",
        },
      ];
      localStorage.setItem(INQUIRY_STORAGE_KEY, JSON.stringify(customerMessages));
    } else {
      customerMessages.forEach((m) => {
        m.sourceType = "customer";
      });
    }

    // 2. Merchant Support Tickets (from merchant/contact.html)
    let merchantTickets = [];
    try {
      const rawM = localStorage.getItem(MERCHANT_TICKETS_KEY);
      if (rawM) {
        const parsedM = JSON.parse(rawM);
        if (Array.isArray(parsedM)) merchantTickets = parsedM;
      }
    } catch (e) {
      console.warn("Could not parse merchant tickets", e);
    }

    if (merchantTickets.length === 0) {
      merchantTickets = [
        {
          id: "TKT-2026-3237",
          sourceType: "merchant",
          subject: "dsasd",
          message: "asds",
          department: "Courier & Driver Dispatch",
          departmentAr: "مندوبو التوصيل واستلام الشتلات",
          priority: "normal",
          status: "open",
          date: "Today, 03:31 PM",
          dateAr: "اليوم، 03:31 PM",
          orderId: "",
          merchantName: "Nursery Partner Hub",
          email: "partner@rawabi-green.jo",
          phone: "+962 7 9811 2233",
        },
        {
          id: "TKT-2026-8239",
          sourceType: "merchant",
          subject: "saasd",
          message: "dasdd",
          department: "Courier & Driver Dispatch",
          departmentAr: "مندوبو التوصيل واستلام الشتلات",
          priority: "normal",
          status: "open",
          date: "Today, 03:31 PM",
          dateAr: "اليوم، 03:31 PM",
          orderId: "",
          merchantName: "Nursery Partner Hub",
          email: "partner@rawabi-green.jo",
          phone: "+962 7 9811 2233",
        },
        {
          id: "TKT-2026-0849",
          sourceType: "merchant",
          subject: "Driver Crate Exchange at Greenhouse Gate",
          message:
            "Driver arrived without insulated horticultural carriers for delicate orchids. Requested dispatch support.",
          department: "Courier & Driver Dispatch",
          departmentAr: "مندوبو التوصيل واستلام الشتلات",
          priority: "high",
          status: "open",
          date: "Today, 10:15 AM",
          dateAr: "اليوم، ١٠:١٥ ص",
          orderId: "#AG-M804",
          merchantName: "Rawabi Plants Nursery",
          email: "dispatch@rawabi-plants.jo",
          phone: "+962 7 7722 9901",
        },
      ];
      localStorage.setItem(MERCHANT_TICKETS_KEY, JSON.stringify(merchantTickets));
    } else {
      const isArLang = (localStorage.getItem("agrismartLanguage") || "en") === "ar";
      merchantTickets.forEach((t) => {
        t.sourceType = "merchant";
        if (!t.name) t.name = isArLang ? (t.merchantNameAr || t.merchantName || "مشتل شريك") : (t.merchantName || "Nursery Partner");
        if (!t.topic) t.topic = isArLang ? (t.departmentAr || t.department || "الدعم اللوجستي") : (t.department || "Driver Dispatch");
        if (!t.dateFormatted) t.dateFormatted = isArLang ? (t.dateAr || t.date || "اليوم") : (t.date || t.dateAr || "Today");
        if (!t.email) t.email = "partner-support@agrismart.jo";
      });
    }

    return [...customerMessages, ...merchantTickets];
  };

  const updateItemStatus = (id, newStatus) => {
    // Check if customer message
    try {
      const rawC = localStorage.getItem(INQUIRY_STORAGE_KEY);
      const cList = rawC ? JSON.parse(rawC) : [];
      const cIdx = cList.findIndex((item) => item.id === id);
      if (cIdx !== -1) {
        cList[cIdx].status = newStatus;
        localStorage.setItem(INQUIRY_STORAGE_KEY, JSON.stringify(cList));
        return;
      }
    } catch {}

    // Check if merchant ticket
    try {
      const rawM = localStorage.getItem(MERCHANT_TICKETS_KEY);
      const mList = rawM ? JSON.parse(rawM) : [];
      const mIdx = mList.findIndex((item) => item.id === id);
      if (mIdx !== -1) {
        mList[mIdx].status = newStatus;
        localStorage.setItem(MERCHANT_TICKETS_KEY, JSON.stringify(mList));
        return;
      }
    } catch {}
  };

  const deleteItem = (id) => {
    try {
      const rawC = localStorage.getItem(INQUIRY_STORAGE_KEY);
      let cList = rawC ? JSON.parse(rawC) : [];
      const cIdx = cList.findIndex((item) => item.id === id);
      if (cIdx !== -1) {
        const removed = cList.splice(cIdx, 1)[0];
        localStorage.setItem(INQUIRY_STORAGE_KEY, JSON.stringify(cList));
        return removed.name || "Customer Message";
      }
    } catch {}

    try {
      const rawM = localStorage.getItem(MERCHANT_TICKETS_KEY);
      let mList = rawM ? JSON.parse(rawM) : [];
      const mIdx = mList.findIndex((item) => item.id === id);
      if (mIdx !== -1) {
        const removed = mList.splice(mIdx, 1)[0];
        localStorage.setItem(MERCHANT_TICKETS_KEY, JSON.stringify(mList));
        return removed.subject || removed.id;
      }
    } catch {}

    return "Item";
  };

  let currentInquiryFilter = "all";
  let inquirySearchQuery = "";

  const renderInquiries = () => {
    const listEl = document.getElementById("inquiryList");
    const countBadgeEl = document.getElementById("inquiryCountBadge");
    const navBadgeEl = document.getElementById("navInquiryBadge");
    if (!listEl) return;

    const allInquiries = getInquiries();
    const openCount = allInquiries.filter(
      (inq) => inq.status === "new" || inq.status === "open",
    ).length;

    if (countBadgeEl) {
      countBadgeEl.textContent = `${openCount} New / Open`;
    }
    if (navBadgeEl) {
      if (openCount > 0) {
        navBadgeEl.textContent = openCount;
        navBadgeEl.style.display = "inline-block";
      } else {
        navBadgeEl.style.display = "none";
      }
    }

    // Filter inquiries
    const filtered = allInquiries.filter((inq) => {
      const isPending = inq.status === "new" || inq.status === "open";
      const isDone = inq.status === "replied" || inq.status === "resolved";

      let matchesFilter = true;
      if (currentInquiryFilter === "customers") {
        matchesFilter = inq.sourceType === "customer";
      } else if (currentInquiryFilter === "merchants") {
        matchesFilter = inq.sourceType === "merchant";
      } else if (currentInquiryFilter === "new") {
        matchesFilter = isPending;
      } else if (currentInquiryFilter === "replied") {
        matchesFilter = isDone;
      }

      const haystack = `${inq.id} ${inq.name || ""} ${inq.email || ""} ${inq.phone || ""} ${inq.topic || inq.department || ""} ${inq.subject || ""} ${inq.message || ""} ${inq.orderId || ""}`.toLowerCase();
      const matchesSearch =
        !inquirySearchQuery || haystack.includes(inquirySearchQuery);
      return matchesFilter && matchesSearch;
    });

    if (filtered.length === 0) {
      listEl.innerHTML = `
        <div class="inquiry-empty-state">
          <p>🌿 No inquiries or support tickets found matching the selected filter.</p>
        </div>
      `;
      return;
    }

    listEl.innerHTML = filtered
      .map((inq) => {
        const isMerchant = inq.sourceType === "merchant";
        const isPending = inq.status === "new" || inq.status === "open";

        const initials = isMerchant
          ? "🏪"
          : (
              (inq.firstName?.[0] || inq.name?.[0] || "A") +
              (inq.lastName?.[0] || "")
            ).toUpperCase();

        const priorityLabel =
          inq.priority === "high"
            ? '<span class="inquiry-priority-pill high">⚠ عالي</span>'
            : inq.priority
              ? '<span class="inquiry-priority-pill normal">عادي</span>'
              : "";

        return `
          <article class="inquiry-card ${isPending ? "is-new" : "is-replied"}" data-id="${inq.id}">
            <div class="inquiry-top">
              <div class="inquiry-sender">
                <span class="customer-avatar ${isMerchant ? "avatar-merchant" : "avatar-1"}">${initials}</span>
                <div>
                  <strong>
                    ${inq.name || inq.merchantName || "Nursery Partner"}
                    ${
                      isMerchant
                        ? '<span class="inquiry-source-pill merchant">🏪 Nursery Ticket</span>'
                        : '<span class="inquiry-source-pill customer">👤 Customer</span>'
                    }
                  </strong>
                  <small>
                    <code>${inq.id}</code>
                    ${inq.email ? `· <a href="mailto:${inq.email}">${inq.email}</a>` : ""}
                    ${inq.phone ? `· <span>${inq.phone}</span>` : ""}
                  </small>
                </div>
              </div>
              <div class="inquiry-tags">
                ${priorityLabel}
                <span class="inquiry-topic-pill">🏷 ${inq.topic || inq.department || "General"}</span>
                <span class="inquiry-status-pill ${isPending ? "new" : "replied"}">
                  ${isPending ? (isMerchant ? "⏳ قيد المتابعة" : "● New Message") : isMerchant ? "✓ تم الحل" : "✓ Replied"}
                </span>
                <span class="inquiry-date">${inq.dateFormatted || inq.date || ""}</span>
              </div>
            </div>

            <div class="inquiry-body">
              <h4 class="inquiry-subject">${inq.subject || "No Subject"}</h4>
              <p class="inquiry-text">${inq.message || ""}</p>
              ${
                inq.orderId
                  ? `<div class="inquiry-attachment">📦 <span>Referenced Order: ${inq.orderId}</span></div>`
                  : ""
              }
              ${
                inq.attachment
                  ? `<div class="inquiry-attachment">📎 <span>Attachment: ${inq.attachment}</span></div>`
                  : ""
              }
            </div>

            <div class="inquiry-actions">
              ${
                inq.email
                  ? `<a
                      class="inquiry-btn inquiry-btn-reply"
                      href="mailto:${inq.email}?subject=Re: [${inq.id}] ${encodeURIComponent(inq.subject || "Support Inquiry")}&body=${encodeURIComponent(
                        `Hello,\n\nThank you for reaching out to Agrismart Operations regarding ticket #${inq.id}.\n\nInquiry details:\n"${inq.message}"\n\n[Write your resolution or response here]\n\nBest regards,\nAgrismart Botanical Operations Team`,
                      )}"
                      target="_blank"
                      rel="noopener"
                    >
                      ✉ Reply via Email
                    </a>`
                  : ""
              }
              <button
                class="inquiry-btn inquiry-btn-toggle"
                data-action="toggle-status"
                data-id="${inq.id}"
                data-current="${inq.status}"
                data-type="${inq.sourceType}"
              >
                ${
                  isPending
                    ? isMerchant
                      ? "✓ Mark as Resolved"
                      : "✓ Mark as Replied"
                    : isMerchant
                      ? "↺ Reopen Ticket"
                      : "↺ Mark as New"
                }
              </button>
              <button
                class="inquiry-btn inquiry-btn-delete"
                data-action="delete"
                data-id="${inq.id}"
                title="Delete item"
              >
                <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M10 11v6m4-6v6M6 7l1 13h10l1-13M9 7V4h6v3"/></svg> Delete
              </button>
            </div>
          </article>
        `;
      })
      .join("");
  };

  // Initial render of inquiries
  renderInquiries();

  // Inquiry filter tabs
  document.querySelectorAll(".inquiry-filter-tabs button").forEach((button) => {
    button.addEventListener("click", () => {
      document
        .querySelectorAll(".inquiry-filter-tabs button")
        .forEach((b) => b.classList.remove("active"));
      button.classList.add("active");
      currentInquiryFilter = button.dataset.filter || "all";
      renderInquiries();
    });
  });

  // Inquiry search
  const inquirySearchEl = document.getElementById("inquirySearch");
  if (inquirySearchEl) {
    inquirySearchEl.addEventListener("input", (e) => {
      inquirySearchQuery = e.target.value.trim().toLowerCase();
      renderInquiries();
    });
  }

  // Inquiry actions delegation (toggle status, delete)
  const inquiryListEl = document.getElementById("inquiryList");
  if (inquiryListEl) {
    inquiryListEl.addEventListener("click", (event) => {
      const target = event.target.closest("[data-action]");
      if (!target) return;

      const action = target.dataset.action;
      const id = target.dataset.id;
      const current = target.dataset.current;
      const type = target.dataset.type;

      if (action === "toggle-status") {
        let nextStatus;
        if (type === "merchant") {
          nextStatus = current === "open" ? "resolved" : "open";
        } else {
          nextStatus = current === "new" ? "replied" : "new";
        }

        updateItemStatus(id, nextStatus);
        renderInquiries();
        notify(
          nextStatus === "resolved" || nextStatus === "replied"
            ? `Ticket #${id} marked as resolved / replied.`
            : `Ticket #${id} reopened / marked as pending.`,
        );
      } else if (action === "delete") {
        const name = deleteItem(id);
        renderInquiries();
        notify(`Deleted: ${name}`);
      }
    });
  }

  // Live sync: update inquiries if another tab adds or edits messages/tickets
  window.addEventListener("storage", (e) => {
    if (e.key === INQUIRY_STORAGE_KEY || e.key === MERCHANT_TICKETS_KEY) {
      renderInquiries();
    }
  });

  window.addEventListener("agrismart:languagechange", () => {
    applyCustomerFilters();
    renderInquiries();
  });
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
