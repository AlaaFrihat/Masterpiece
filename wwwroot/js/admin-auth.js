(() => {
  const SESSION_KEY = "agrismartAdminSession";
  const LANG_KEY = "agrismartAdminLang";
  const DEFAULT_ADMINS = [
    {
      name: "Sarah Alaa",
      email: "admin@agrismart.com",
      role: "admin",
      title: "Operations Lead",
    },
    {
      name: "Alaa Frihat",
      email: "alaafrihat52@gmail.com",
      role: "admin",
      title: "Botanical Operations Director",
    },
  ];

  const read = (key) => {
    try {
      return JSON.parse(localStorage.getItem(key) || "null");
    } catch {
      return null;
    }
  };
  const isAdminFolder = location.pathname.includes("/admin/") || location.pathname.endsWith("/admin");
  const isAdminPage = document.body?.dataset.adminPage === "true";
  const session = () => read(SESSION_KEY);
  const logout = (e) => {
    if (e && e.preventDefault) e.preventDefault();
    if (location.protocol !== "file:") {
      fetch("/api/database/logout", { method: "POST", keepalive: true }).catch(() => {});
    }
    try {
      localStorage.removeItem(SESSION_KEY);
      sessionStorage.removeItem(SESSION_KEY);
      sessionStorage.removeItem("agrismartAdminSession");
      // the server sign-out ends the storefront session too
      localStorage.removeItem("agrismartSession");
      sessionStorage.removeItem("agrismartCheckoutDetails");
    } catch {}
    const isLocal = window.location.protocol === "file:";
    if (isLocal) {
      location.href = isAdminFolder ? "../index.html" : "index.html";
    } else {
      location.href = "/";
    }
  };
  const isSignedIn = () => session()?.role === "admin";

  window.AgrismartAdmin = { session, logout, isSignedIn };

  // Language management (LTR / RTL)
  const setLanguage = (lang) => {
    localStorage.setItem(LANG_KEY, lang);
    localStorage.setItem("agrismartLanguage", lang);
    if (window.applyLanguage) {
      window.applyLanguage(lang);
    } else {
      const isAr = lang === "ar";
      document.documentElement.setAttribute("lang", isAr ? "ar" : "en");
      document.documentElement.setAttribute("dir", isAr ? "rtl" : "ltr");
    }
  };

  window.addEventListener("agrismart:languagechange", (e) => {
    const lang = (
      e.detail?.language ||
      localStorage.getItem("agrismartLanguage") ||
      "en"
    ).toUpperCase();
    document.querySelectorAll(".top-actions .lang").forEach((btn) => {
      btn.classList.toggle(
        "active",
        btn.textContent.trim().toUpperCase() === lang,
      );
    });
  });

  document.addEventListener("DOMContentLoaded", async () => {
    // Restore language preference
    const savedLang = (
      localStorage.getItem("agrismartLanguage") ||
      localStorage.getItem(LANG_KEY) ||
      "en"
    ).toUpperCase();
    document.querySelectorAll(".top-actions .lang").forEach((btn) => {
      btn.classList.toggle(
        "active",
        btn.textContent.trim().toUpperCase() === savedLang,
      );
      btn.addEventListener("click", () => {
        const lang = btn.textContent.trim().toLowerCase();
        setLanguage(lang);
      });
    });

    const form = document.getElementById("adminLoginForm");

    const isMvc = !location.pathname.toLowerCase().endsWith(".html");
    const adminLoginUrl = isMvc ? "/Account/AdminLogin" : (isAdminFolder ? "login.html" : "admin/login.html");
    const adminDashboardUrl = isMvc ? "/Admin/Dashboard" : (isAdminFolder ? "dashboard.html" : "admin/dashboard.html");

    // Route guard for protected admin pages
    if (isAdminPage && !isSignedIn()) {
      location.replace(`${adminLoginUrl}?required=1`);
      return;
    }

    // Auto-redirect if already signed in on login page
    if (form && isSignedIn()) {
      location.replace(adminDashboardUrl);
      return;
    }

    // Login Form Handler & Logout Alert
    if (form) {
      if (location.search.includes("logged_out=1")) {
        const isAr =
          (localStorage.getItem("agrismartLanguage") ||
            localStorage.getItem(LANG_KEY) ||
            "en") === "ar";
        const logoutNotice = document.createElement("div");
        logoutNotice.className = "admin-logout-alert";
        logoutNotice.innerHTML = `<span>✓</span> <span>${
          isAr
            ? "تم تسجيل الخروج من لوحة تحكم المشرف بنجاح."
            : "You have been logged out of the Admin Console."
        }</span>`;
        form.before(logoutNotice);

        if (form.elements.password) {
          form.elements.password.value = "";
        }
      }

      const error = document.getElementById("adminLoginError");
      form.addEventListener("submit", async (event) => {
        event.preventDefault();
        const email = form.elements.email.value.trim().toLowerCase();
        const password = form.elements.password.value;
        let match = null;

        // 1. Authenticate with secure Database API
        try {
          const response = await fetch("/api/database/admin-login", {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify({ email, password }),
          });

          if (response.ok) {
            const data = await response.json();
            if (data && data.success && data.user) {
              match = data.user;
            }
          }
        } catch {
          // Network error or offline
        }

        // 2. Offline / local file:/// preview fallback
        if (!match && window.location.protocol === "file:") {
          const fallback = DEFAULT_ADMINS.find(
            (admin) => admin.email.toLowerCase() === email && admin.role === "admin"
          );
          if (fallback && password === "Admin123!") {
            match = fallback;
          }
        }

        if (!match) {
          if (error) error.hidden = false;
          return;
        }

        localStorage.setItem(
          SESSION_KEY,
          JSON.stringify({
            name: match.name,
            email: match.email,
            role: match.role || "admin",
            title: match.title || "Operations Lead",
          }),
        );
        location.href = isAdminFolder ? "dashboard.html" : "admin-dashboard.html";
      });
    }

    // Logout triggers
    document.querySelectorAll("[data-admin-logout]").forEach((button) => {
      button.addEventListener("click", logout);
      if (!button.querySelector("span")) {
        button.innerHTML = `<span>${button.textContent.trim()}</span>`;
      }
    });

    // Global click listener for any logout triggers anywhere in document
    document.addEventListener("click", (e) => {
      const logoutBtn = e.target.closest(
        "[data-admin-logout], .logout-button, #dropdownLogoutBtn, .profile-logout-btn",
      );
      if (logoutBtn) {
        e.preventDefault();
        logout(e);
      }
    });

    // Dynamic session sync for UI elements across all admin pages
    const currentSession = session();
    if (currentSession && isAdminPage) {
      document.querySelectorAll(".admin-profile").forEach((profile) => {
        const strong = profile.querySelector("strong");
        const small = profile.querySelector("small");
        const avatar = profile.querySelector(".avatar");
        if (strong) strong.textContent = currentSession.name || "Sarah Alaa";
        if (small && currentSession.title)
          small.textContent = currentSession.title;
        if (avatar && currentSession.name) {
          avatar.textContent = currentSession.name
            .split(" ")
            .map((n) => n[0])
            .join("")
            .slice(0, 2)
            .toUpperCase();
        }
      });
      const nameHeading = document.getElementById("adminName");
      if (nameHeading)
        nameHeading.textContent = currentSession.name || "Sarah Alaa";
    }

    // Unified Admin Navigation & Active State Sync
    const isMvcNav = !location.pathname.toLowerCase().endsWith(".html");
    const SECTION_PAGE_MAP = {
      overview: isMvcNav ? "/Admin/Dashboard" : (isAdminFolder ? "dashboard.html" : "admin/dashboard.html"),
      orders: isMvcNav ? "/Admin/Live" : (isAdminFolder ? "live.html" : "admin/live.html"),
      inventory: isMvcNav ? "/Admin/Inventory" : (isAdminFolder ? "inventory.html" : "admin/inventory.html"),
      categories: isMvcNav ? "/Admin/Categories" : (isAdminFolder ? "categories.html" : "admin/categories.html"),
      nurseries: isMvcNav ? "/Admin/Nurseries" : (isAdminFolder ? "nurseries.html" : "admin/nurseries.html"),
      customers: isMvcNav ? "/Admin/Customers" : (isAdminFolder ? "customers.html" : "admin/customers.html"),
      analytics: isMvcNav ? "/Admin/Analytics" : (isAdminFolder ? "analytics.html" : "admin/analytics.html"),
      settings: isMvcNav ? "/Admin/Settings" : (isAdminFolder ? "settings.html" : "admin/settings.html"),
    };

    const determineCurrentSection = () => {
      const path = location.pathname.toLowerCase();
      if (path.includes("live") || path.includes("orders")) return "orders";
      if (path.includes("inventory")) return "inventory";
      if (path.includes("categories")) return "categories";
      if (path.includes("nurseries")) return "nurseries";
      if (path.includes("customers")) return "customers";
      if (path.includes("analytics")) return "analytics";
      if (path.includes("settings")) return "settings";
      if (path.includes("dashboard")) {
        const p = new URLSearchParams(location.search).get("section");
        if (p && p !== "overview" && SECTION_PAGE_MAP[p]) {
          location.replace(SECTION_PAGE_MAP[p]);
          return p;
        }
        return "overview";
      }
      return "overview";
    };

    const currentActiveSection = determineCurrentSection();

    document.querySelectorAll(".admin-nav :is(button, a)").forEach((button) => {
      button.removeAttribute("onclick");
      if (!button.dataset.section) {
        const text = button.textContent.toLowerCase();
        if (text.includes("overview") || text.includes("نظرة عامة"))
          button.dataset.section = "overview";
        else if (
          text.includes("orders") ||
          text.includes("fulfillment") ||
          text.includes("طلبات")
        )
          button.dataset.section = "orders";
        else if (
          text.includes("products") ||
          text.includes("inventory") ||
          text.includes("مخزون")
        )
          button.dataset.section = "inventory";
        else if (
          text.includes("categories") ||
          text.includes("rooms") ||
          text.includes("تصنيفات")
        )
          button.dataset.section = "categories";
        else if (
          text.includes("nurseries") ||
          text.includes("partners") ||
          text.includes("مشاتل")
        )
          button.dataset.section = "nurseries";
        else if (
          text.includes("customers") ||
          text.includes("reviews") ||
          text.includes("عملاء")
        )
          button.dataset.section = "customers";
        else if (
          text.includes("analytics") ||
          text.includes("revenue") ||
          text.includes("تحليلات")
        )
          button.dataset.section = "analytics";
        else if (text.includes("settings") || text.includes("إعدادات"))
          button.dataset.section = "settings";
      }

      const sec = button.dataset.section;
      if (sec) {
        button.classList.toggle("active", sec === currentActiveSection);
      }

      // Real links keep their own href, so they open normally (new tab, copy link, back button).
      if (button.tagName === "A") {
        if (sec && sec === currentActiveSection) button.setAttribute("aria-current", "page");
        return;
      }

      button.addEventListener("click", (e) => {
        e.preventDefault();
        const section = button.dataset.section;
        if (!section || !SECTION_PAGE_MAP[section]) return;

        const targetUrl = SECTION_PAGE_MAP[section];
        if (!location.pathname.endsWith(targetUrl)) {
          location.href = targetUrl;
        }
      });
    });

    // Date range switch buttons sync
    document.querySelectorAll(".range-switch button").forEach((btn) => {
      btn.addEventListener("click", () => {
        document
          .querySelectorAll(".range-switch button")
          .forEach((b) => b.classList.remove("selected"));
        btn.classList.add("selected");
        window.dispatchEvent(
          new CustomEvent("agrismart:rangechange", {
            detail: { range: btn.textContent.trim() },
          }),
        );
      });
    });

    // Mobile menu toggle
    const mobileBtn = document.getElementById("mobileMenu");
    const sidebar = document.getElementById("adminSidebar");
    if (mobileBtn && sidebar) {
      mobileBtn.addEventListener("click", () =>
        sidebar.classList.toggle("open"),
      );
    }

    // Close mobile menu on outside click
    if (sidebar) {
      document.addEventListener("click", (e) => {
        if (window.innerWidth <= 900 && sidebar.classList.contains("open")) {
          const mobileMenuBtn = document.getElementById("mobileMenu");
          if (
            !sidebar.contains(e.target) &&
            (!mobileMenuBtn || !mobileMenuBtn.contains(e.target))
          ) {
            sidebar.classList.remove("open");
          }
        }
      });
    }

    // ==========================================================================
    // Topbar Notifications & Profile Dropdown
    // ==========================================================================
    const initAdminTopDropdowns = () => {
      const topActions =
        document.querySelector(".admin-topbar .top-actions") ||
        document.querySelector(".top-actions");
      if (!topActions) return;

      const notifyBtn = topActions.querySelector(".notify");
      const profileBtn = topActions.querySelector(".admin-profile");
      if (!notifyBtn && !profileBtn) return;
      if (notifyBtn) {
        notifyBtn.setAttribute("aria-expanded", "false");
        notifyBtn.setAttribute("aria-controls", "notificationsDropdown");
      }
      if (profileBtn) {
        profileBtn.setAttribute("aria-expanded", "false");
        profileBtn.setAttribute("aria-controls", "profileDropdown");
      }

      let notifDropdown = document.getElementById("notificationsDropdown");
      let profileDropdown = document.getElementById("profileDropdown");

      if (!notifDropdown) {
        notifDropdown = document.createElement("div");
        notifDropdown.className = "notifications-dropdown";
        notifDropdown.id = "notificationsDropdown";
        notifDropdown.setAttribute("role", "menu");
        notifDropdown.setAttribute("aria-label", "Notifications");
        notifDropdown.innerHTML = `
          <div class="dropdown-header">
            <div class="dropdown-header-title">
              <strong data-i18n="Notifications">Notifications</strong>
              <span class="notif-count-pill" id="notifUnreadBadge" data-i18n="3 Unread">3 Unread</span>
            </div>
            <button type="button" class="dropdown-action-btn" id="markAllReadBtn" data-i18n="Mark all as read">Mark all as read</button>
          </div>
          <div class="notif-filters" role="group" aria-label="Filter notifications">
            <button type="button" class="is-active" data-filter="all" aria-pressed="true" data-en="All" data-ar="الكل">All</button>
            <button type="button" data-filter="order" aria-pressed="false" data-en="Orders" data-ar="طلبات">Orders</button>
            <button type="button" data-filter="stock" aria-pressed="false" data-en="Stock" data-ar="مخزون">Stock</button>
            <button type="button" data-filter="review" aria-pressed="false" data-en="Reviews" data-ar="تقييمات">Reviews</button>
          </div>
          <div class="dropdown-list" id="notificationsList">
            <div class="dropdown-item unread" data-kind="order" data-notif-link="admin-dashboard-live.html">
              <div class="dropdown-item-icon green"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3 4 7.5v9L12 21l8-4.5v-9L12 3Z"/><path d="m4 7.5 8 4.5 8-4.5M12 12v9"/></svg></div>
              <div class="dropdown-item-content">
                <strong data-i18n="New Order #AG-9482 awaiting moss hydration">New Order #AG-9482 awaiting moss hydration</strong>
                <p data-i18n="Customer: Razan Haddad · 2x Monstera Albo · $84.00">Customer: Razan Haddad · 2x Monstera Albo · $84.00</p>
                <span class="notif-foot"><span class="dropdown-item-time" data-i18n="4m ago">4m ago</span><span class="notif-action" data-en="View order" data-ar="عرض الطلب">View order</span></span>
              </div>
              <div class="unread-dot"></div>
            </div>
            <div class="dropdown-item unread" data-kind="stock" data-notif-link="admin-inventory.html">
              <div class="dropdown-item-icon amber"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 4 2.8 20h18.4L12 4Z"/><path d="M12 10v4M12 17h.01"/></svg></div>
              <div class="dropdown-item-content">
                <strong data-i18n="Critical Stock Alert: Variegated Monstera">Critical Stock Alert: Variegated Monstera</strong>
                <p data-i18n="Only 2 pots left in Bay 3 · Urgent greenhouse repotting">Only 2 pots left in Bay 3 · Urgent greenhouse repotting</p>
                <span class="notif-foot"><span class="dropdown-item-time" data-i18n="18m ago">18m ago</span><span class="notif-action" data-en="Restock" data-ar="تزويد المخزون">Restock</span></span>
              </div>
              <div class="unread-dot"></div>
            </div>
            <div class="dropdown-item unread" data-kind="review" data-notif-link="admin-customers.html">
              <div class="dropdown-item-icon gold"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m12 3 2.7 5.5 6.1.9-4.4 4.3 1 6.1-5.4-2.9-5.4 2.9 1-6.1-4.4-4.3 6.1-.9L12 3Z"/></svg></div>
              <div class="dropdown-item-content">
                <strong data-i18n="New 5-Star Botanical Review">New 5-Star Botanical Review</strong>
                <p data-i18n="Kristin Watson: Pristine moss packaging, fast delivery">Kristin Watson: Pristine moss packaging, fast delivery</p>
                <span class="notif-foot"><span class="dropdown-item-time" data-i18n="42m ago">42m ago</span><span class="notif-action" data-en="View review" data-ar="عرض التقييم">View review</span></span>
              </div>
              <div class="unread-dot"></div>
            </div>
            <div class="dropdown-item" data-kind="order" data-notif-link="admin-dashboard-live.html">
              <div class="dropdown-item-icon blue"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 6h11v10H3zM14 10h4l3 3v3h-7"/><circle cx="7" cy="17" r="2"/><circle cx="17" cy="17" r="2"/></svg></div>
              <div class="dropdown-item-content">
                <strong data-i18n="Climate Fleet Van 4 Dispatched">Climate Fleet Van 4 Dispatched</strong>
                <p data-i18n="14 parcels departed for Amman West route (21.8°C / 64% RH)">14 parcels departed for Amman West route (21.8°C / 64% RH)</p>
                <span class="notif-foot"><span class="dropdown-item-time" data-i18n="1h ago">1h ago</span><span class="notif-action" data-en="View shipment" data-ar="تتبّع الشحنة">View shipment</span></span>
              </div>
            </div>
          </div>
          <div class="dropdown-footer">
            <a href="admin-dashboard-live.html" data-i18n="View all orders &amp; dispatches →">View all orders &amp; dispatches →</a>
          </div>
        `;
        topActions.appendChild(notifDropdown);
      }

      if (!profileDropdown) {
        const sess = session() || {
          name: "Sarah Alaa",
          email: "admin@agrismart.com",
          title: "Operations Lead",
        };
        const initials = sess.name
          ? sess.name
              .split(" ")
              .map((p) => p[0])
              .join("")
              .slice(0, 2)
              .toUpperCase()
          : "SA";
        const curLang = localStorage.getItem("agrismartLanguage") || "en";
        const isAr = curLang === "ar";

        profileDropdown = document.createElement("div");
        profileDropdown.className = "profile-dropdown";
        profileDropdown.id = "profileDropdown";
        profileDropdown.setAttribute("role", "menu");
        profileDropdown.setAttribute("aria-label", "Admin Profile Menu");
        profileDropdown.innerHTML = `
          <div class="profile-dropdown-card">
            <div class="profile-dropdown-avatar">${initials}</div>
            <div class="profile-dropdown-meta">
              <strong id="dropdownUserName">${sess.name}</strong>
              <small id="dropdownUserEmail">${sess.email || "admin@agrismart.com"}</small>
              <span class="profile-role-badge" data-i18n="Operations Lead">${sess.title || "Operations Lead"}</span>
            </div>
          </div>
          <div class="profile-session-status">
            <span class="dot-green"></span>
            <span data-i18n="2FA Session Verified · Amman Regional Hub">2FA Session Verified · Amman Regional Hub</span>
          </div>
          <div class="profile-dropdown-menu">
            <a href="admin-settings.html" class="profile-menu-item">
              <span class="menu-item-icon">⚙️</span>
              <span data-i18n="Settings &amp; Operations">Settings &amp; Operations</span>
            </a>
            <a href="admin-dashboard-live.html" class="profile-menu-item">
              <span class="menu-item-icon">▣</span>
              <span data-i18n="Orders &amp; Fulfillment">Orders &amp; Fulfillment</span>
            </a>
            <a href="admin-inventory.html" class="profile-menu-item">
              <span class="menu-item-icon">♧</span>
              <span data-i18n="Products &amp; Inventory">Products &amp; Inventory</span>
            </a>
            <a href="ai-assistant.html" class="profile-menu-item">
              <span class="menu-item-icon">📖</span>
              <span data-i18n="Plant Care Wiki">Plant Care Wiki</span>
            </a>
            <a href="index.html" class="profile-menu-item">
              <span class="menu-item-icon">↗</span>
              <span data-i18n="View Live Store">View Live Store</span>
            </a>
            <button type="button" class="profile-menu-item" id="dropdownLangToggle">
              <span class="menu-item-icon">🌐</span>
              <span id="dropdownLangText" data-i18n="${isAr ? "Switch to English" : "Switch to العربية"}">${isAr ? "Switch to English" : "Switch to العربية"}</span>
            </button>
          </div>
          <div class="profile-dropdown-footer">
            <button type="button" class="profile-logout-btn" id="dropdownLogoutBtn">
              <span>🚪</span>
              <span data-i18n="Log out">Log out</span>
            </button>
          </div>
        `;
        topActions.appendChild(profileDropdown);
      }

      // Toggle Notifications
      if (notifyBtn) {
        notifyBtn.setAttribute("title", "Notifications / الإشعارات");
        notifyBtn.addEventListener("click", (e) => {
          e.stopPropagation();
          const isOpen = notifDropdown.classList.contains("show");
          profileDropdown.classList.remove("show");
          notifDropdown.classList.toggle("show", !isOpen);
          notifyBtn.setAttribute("aria-expanded", String(!isOpen));
          profileBtn?.setAttribute("aria-expanded", "false");
        });
      }

      // Toggle Profile
      if (profileBtn) {
        profileBtn.setAttribute("title", "Account Profile / حساب المشرف");
        profileBtn.addEventListener("click", (e) => {
          e.stopPropagation();
          const isOpen = profileDropdown.classList.contains("show");
          notifDropdown.classList.remove("show");
          profileDropdown.classList.toggle("show", !isOpen);
          profileBtn.setAttribute("aria-expanded", String(!isOpen));
          notifyBtn?.setAttribute("aria-expanded", "false");
        });
      }

      // Notification filter chips and bilingual labels
      const localizeNotifications = () => {
        const isAr = document.documentElement.lang === "ar";
        notifDropdown.querySelectorAll("[data-en][data-ar]").forEach((el) => {
          const label = isAr ? el.dataset.ar : el.dataset.en;
          if (el.textContent !== label) el.textContent = label;
        });
      };
      localizeNotifications();
      window.addEventListener("agrismart:languagechange", localizeNotifications);
      notifDropdown.querySelector(".notif-filters")?.addEventListener("click", (e) => {
        const chip = e.target.closest("button[data-filter]");
        if (!chip) return;
        notifDropdown.querySelectorAll(".notif-filters button").forEach((button) => {
          const active = button === chip;
          button.classList.toggle("is-active", active);
          button.setAttribute("aria-pressed", String(active));
        });
        notifDropdown.querySelectorAll(".dropdown-item").forEach((item) => {
          item.hidden = chip.dataset.filter !== "all" && item.dataset.kind !== chip.dataset.filter;
        });
      });

      // Click on notification items to open link and mark as read
      notifDropdown.querySelectorAll(".dropdown-item").forEach((item) => {
        item.addEventListener("click", () => {
          item.classList.remove("unread");
          const unreadCount = notifDropdown.querySelectorAll(
            ".dropdown-item.unread",
          ).length;
          const badge = document.getElementById("notifUnreadBadge");
          if (badge) {
            const isAr =
              (localStorage.getItem("agrismartLanguage") || "en") === "ar";
            badge.textContent = isAr
              ? `${unreadCount} غير مقروءة`
              : `${unreadCount} Unread`;
            badge.classList.toggle("empty", unreadCount === 0);
          }
          if (unreadCount === 0) {
            const dot = notifyBtn?.querySelector("i");
            if (dot) dot.classList.add("read");
          }
          const link = item.dataset.notifLink;
          if (link) {
            setTimeout(() => {
              location.href = link;
            }, 180);
          }
        });
      });

      // Mark all as read button
      const markAllBtn = document.getElementById("markAllReadBtn");
      if (markAllBtn) {
        markAllBtn.addEventListener("click", (e) => {
          e.stopPropagation();
          notifDropdown
            .querySelectorAll(".dropdown-item.unread")
            .forEach((item) => {
              item.classList.remove("unread");
            });
          const badge = document.getElementById("notifUnreadBadge");
          const isAr =
            (localStorage.getItem("agrismartLanguage") || "en") === "ar";
          if (badge) {
            badge.textContent = isAr ? "0 غير مقروءة" : "0 Unread";
            badge.classList.add("empty");
          }
          const dot = notifyBtn?.querySelector("i");
          if (dot) dot.classList.add("read");
          const toast =
            document.getElementById("adminToast") ||
            document.querySelector(".toast");
          if (toast) {
            toast.textContent = isAr
              ? "تم تعليم جميع الإشعارات كمقروءة"
              : "All notifications marked as read";
            toast.classList.add("show");
            setTimeout(() => toast.classList.remove("show"), 2200);
          }
        });
      }

      // Language toggle inside dropdown
      const langToggleBtn = document.getElementById("dropdownLangToggle");
      if (langToggleBtn) {
        langToggleBtn.addEventListener("click", (e) => {
          e.stopPropagation();
          const cur = localStorage.getItem("agrismartLanguage") || "en";
          const next = cur === "ar" ? "en" : "ar";
          setLanguage(next);
          profileDropdown.classList.remove("show");
        });
      }

      // Logout button inside dropdown
      const dropdownLogoutBtn = document.getElementById("dropdownLogoutBtn");
      if (dropdownLogoutBtn) {
        dropdownLogoutBtn.addEventListener("click", (e) => {
          e.stopPropagation();
          logout();
        });
      }

      // Close on outside click
      document.addEventListener("click", (e) => {
        if (
          !e.target.closest(".notifications-dropdown") &&
          !e.target.closest(".notify")
        ) {
          notifDropdown.classList.remove("show");
          notifyBtn?.setAttribute("aria-expanded", "false");
        }
        if (
          !e.target.closest(".profile-dropdown") &&
          !e.target.closest(".admin-profile")
        ) {
          profileDropdown.classList.remove("show");
          profileBtn?.setAttribute("aria-expanded", "false");
        }
      });

      // Close on Escape key
      document.addEventListener("keydown", (e) => {
        if (e.key === "Escape") {
          notifDropdown.classList.remove("show");
          profileDropdown.classList.remove("show");
          notifyBtn?.setAttribute("aria-expanded", "false");
          profileBtn?.setAttribute("aria-expanded", "false");
        }
      });
    };

    initAdminTopDropdowns();
  });
})();
