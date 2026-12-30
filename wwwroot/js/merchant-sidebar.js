document.addEventListener("DOMContentLoaded", () => {
  const body = document.body;
  const nav = document.querySelector("body > .nav");
  const list = nav?.querySelector(".nav__links");
  if (!nav || !list || !document.querySelector(".merchant-top-strip")) return;

  const user = window.AgrismartAuth?.currentUser?.();
  const isMerchant = user && (user.role === "merchant" || user.role === "trader" || user.accountType === "merchant" || user.accountType === "trader");
  const isStorefront = /merchant\/store\/?$/i.test(location.pathname) || /store\.html/i.test(location.pathname);

  if (isStorefront && !isMerchant) {
    body.classList.remove("merchant-sidebar-mode");
    document.querySelector(".merchant-top-strip")?.remove();
    document.querySelector(".merchant-preview-banner")?.remove();

    const navLinks = document.getElementById("navLinks");
    if (navLinks) {
      navLinks.innerHTML = `
        <li><a href="/">Home</a></li>
        <li><a href="/Shop">Plants</a></li>
        <li><a href="/Home/Stores" class="active">Nurseries</a></li>
        <li><a href="/Home/About">About</a></li>
        <li><a href="/Home/Contact">Contact</a></li>
        <li><a href="/Home/AiAssistant">AI Assistant</a></li>
        <li><a href="/Home/NearbyStores">Nearby Stores</a></li>
      `;
    }
    const navLogo = document.querySelector(".nav__logo");
    if (navLogo) {
      navLogo.href = "/";
      navLogo.querySelector(".nav-merchant-tag")?.remove();
    }
    const navActions = document.querySelector(".nav__actions");
    if (navActions && !document.getElementById("cartBtn")) {
      const cartBtn = document.createElement("button");
      cartBtn.className = "btn-icon";
      cartBtn.id = "cartBtn";
      cartBtn.type = "button";
      cartBtn.setAttribute("aria-label", "Open Cart");
      cartBtn.onclick = () => window.openCart && window.openCart();
      cartBtn.innerHTML = `
        <svg class="lucide-cart-animated" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <path d="M6.29977 5H21L19 12H7.37671M20 16H8L6 3H3M9 20C9 20.5523 8.55228 21 8 21C7.44772 21 7 20.5523 7 20C7 19.4477 7.44772 19 8 19C8.55228 19 9 19.4477 9 20ZM20 20C20 20.5523 19.5523 21 19 21C18.4477 21 18 20.5523 18 20C18 19.4477 18.4477 19 19 19C19.5523 19 20 19.4477 20 20Z" />
        </svg>
        <span class="cart-count" id="cartCount">0</span>
      `;
      const authControl = document.getElementById("loginPageButton");
      if (authControl) navActions.insertBefore(cartBtn, authControl);
      else navActions.appendChild(cartBtn);
    }
    return;
  }

  body.classList.add("merchant-sidebar-mode");
  const main = document.querySelector("main");
  const navActions = nav.querySelector(".nav__actions");
  const topbar = document.createElement("header");
  topbar.className = "merchant-topbar";
  topbar.innerHTML = `
    <div class="merchant-topbar-search-wrap">
    <div class="merchant-topbar-search">
      <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m16 16 4 4"/></svg>
      <input type="search" id="merchantGlobalSearch" placeholder="Search orders, plants, customers…" aria-label="Search merchant workspace" aria-controls="merchantGlobalSearchResults" aria-autocomplete="list" autocomplete="off">
    </div><div class="merchant-search-results" id="merchantGlobalSearchResults" role="listbox" aria-label="Search results" hidden></div></div>
    <div class="merchant-topbar-actions"></div>`;
  if (main) main.before(topbar);
  const topbarActions = topbar.querySelector(".merchant-topbar-actions");

  const langSwitcher = navActions?.querySelector(".lang-switcher");
  const themeToggle = navActions?.querySelector(".theme-bee");
  const authControl = navActions?.querySelector("#loginPageButton");
  const authAccountIcon = authControl?.previousElementSibling?.matches("[data-account-icon]")
    ? authControl.previousElementSibling
    : null;
  [langSwitcher, themeToggle].forEach((control) => {
    if (control) topbarActions.append(control);
  });
  authAccountIcon?.remove();

  const authUser = user || {};

  const notificationWrap = document.createElement("div");
  notificationWrap.className = "merchant-notification-wrap";
  const notification = document.createElement("button");
  notification.className = "merchant-notification-button";
  notification.type = "button";
  notification.setAttribute("aria-label", "Notifications");
  notification.setAttribute("aria-expanded", "false");
  notification.setAttribute("aria-controls", "merchantNotificationPanel");
  notification.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9"/><path d="M10 21h4"/></svg><span class="merchant-notification-count" id="merchantNotificationCount" hidden></span>';
  const notificationPanel = document.createElement("section");
  notificationPanel.className = "merchant-notification-panel";
  notificationPanel.id = "merchantNotificationPanel";
  notificationPanel.hidden = true;
  notificationPanel.setAttribute("aria-label", "Notifications");
  notificationPanel.innerHTML = '<div class="merchant-notification-heading"><span class="merchant-notification-title"><strong data-i18n="Notifications">Notifications</strong><span class="merchant-notification-pill" id="merchantNotificationPill" hidden></span></span><button type="button" id="merchantMarkNotificationsRead" data-i18n="Mark all as read">Mark all as read</button></div><div class="notif-filters" role="group" aria-label="Filter notifications"><button type="button" class="is-active" data-filter="all" aria-pressed="true">All</button><button type="button" data-filter="order" aria-pressed="false">Orders</button><button type="button" data-filter="product" aria-pressed="false">Stock</button></div><div class="merchant-notification-list" id="merchantNotificationList"></div>';
  notificationWrap.append(notification, notificationPanel);
  topbarActions.append(notificationWrap);

  // one menu for every merchant page, in the order of the approved design
  const isMvc = !location.pathname.toLowerCase().endsWith(".html");
  const NAV = [
    ["Dashboard", "Dashboard", '<rect x="4" y="4" width="7" height="7" rx="2"/><rect x="13" y="4" width="7" height="7" rx="2"/><rect x="4" y="13" width="7" height="7" rx="2"/><rect x="13" y="13" width="7" height="7" rx="2"/>'],
    ["Orders", "Orders", '<path d="M3 7l9-4 9 4v10l-9 4-9-4z"/><path d="M3 7l9 4 9-4M12 11v10"/>'],
    ["My storefront", "Storefront", '<path d="M4 9l1-5h14l1 5M4 9v11h16V9M4 9h16M9 20v-6h6v6"/>'],
    ["Analytics", "Analytics", '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>'],
    ["Wallet & payouts", "Wallet", '<rect x="3" y="6" width="18" height="14" rx="3"/><path d="M16 13h2M3 10h18"/>'],
    ["Invoices", "Invoice", '<path d="M6 3h9l4 4v14H6z"/><path d="M14 3v5h5M9 13h7M9 17h5"/>'],
    ["Nursery profile", "Profile", '<path d="M5 19c0-8 5-13 14-14-1 9-6 14-14 14z"/><path d="M5 19l7-7"/>'],
    ["Account & security", "Account", '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>'],
    ["Support", "Contact", '<path d="M4 5h16v11H9l-5 4z"/>'],
  ];
  const currentPath = location.pathname.toLowerCase().replace(/\/+$/, "");
  const escapeText = (value) => String(value ?? "").replace(/[&<>"']/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[char]);
  list.innerHTML = NAV.map(([label, page, icon]) => {
    const key = page.toLowerCase();
    const href = isMvc ? `/Merchant/${page}` : `${key}.html`;
    const active = currentPath.endsWith(`/merchant/${key}`) || currentPath.endsWith(`/merchant/${key}.html`) || (key === "dashboard" && currentPath.endsWith("/merchant"));
    return `<li><a href="${href}"${active ? ' class="active" aria-current="page"' : ""}><span class="merchant-side-icon" aria-hidden="true"><svg viewBox="0 0 24 24">${icon}</svg></span><span>${escapeText(label)}</span></a></li>`;
  }).join("");

  const sideLabel = document.createElement("p");
  sideLabel.className = "merchant-side-label";
  sideLabel.textContent = "MERCHANT HUB";
  list.before(sideLabel);

  const liveStore = document.createElement("a");
  liveStore.className = "merchant-side-live";
  liveStore.href = location.protocol !== "file:" ? "/Shop" : "../shop.html";
  liveStore.textContent = "View live store ↗";

  let storeProfile = {};
  try { storeProfile = JSON.parse(localStorage.getItem("agrismartMerchantStoreProfile") || "{}") || {}; } catch { /* ignore */ }
  const userBlock = document.createElement("a");
  userBlock.className = "merchant-side-user";
  userBlock.href = isMvc ? "/Merchant/Account" : "account.html";
  const userAvatar = document.createElement("span");
  userAvatar.className = "merchant-side-avatar";
  const userCopy = document.createElement("span");
  userCopy.className = "merchant-side-copy";
  const userName = document.createElement("strong");
  const userRole = document.createElement("small");
  userRole.textContent = "Merchant Hub";
  userCopy.append(userName, userRole);
  userBlock.append(userAvatar, userCopy);
  const renderUserBlock = () => {
    const isAr = document.documentElement.lang === "ar";
    const displayName = (isAr && storeProfile.nameAr) || storeProfile.name || authUser.businessName || authUser.name || "Agrismart Nursery";
    userName.textContent = displayName;
    userAvatar.textContent = displayName.trim().charAt(0).toUpperCase();
    userBlock.setAttribute("aria-label", `${isAr ? "حساب التاجر" : "Merchant account"}: ${displayName}`);
  };
  renderUserBlock();
  window.addEventListener("agrismart:languagechange", renderUserBlock);

  list.after(liveStore);
  if (authControl) {
    authControl.classList.add("merchant-logout");
    liveStore.after(authControl);
    authControl.after(userBlock);
  } else {
    liveStore.after(userBlock);
  }

  const arabicButton = topbarActions.querySelector("#lang-ar");
  if (arabicButton) arabicButton.textContent = "AR";

  nav.querySelectorAll(".hamburger").forEach((button) => button.remove());
  const toggle = document.createElement("button");
  toggle.className = "hamburger merchant-sidebar-toggle";
  toggle.type = "button";
  toggle.setAttribute("aria-label", "Open navigation menu");
  toggle.setAttribute("aria-expanded", "false");
  toggle.innerHTML = "<span></span><span></span><span></span>";
  topbar.prepend(toggle);

  document.querySelectorAll("[data-chips-for]").forEach((box) => {
    const select = document.getElementById(box.dataset.chipsFor);
    if (!select) return;
    const chips = [...select.options].map((option) => {
      const chip = document.createElement("button");
      chip.type = "button";
      chip.textContent = option.textContent.trim();
      chip.addEventListener("click", () => {
        select.value = option.value;
        select.dispatchEvent(new Event("change", { bubbles: true }));
      });
      box.append(chip);
      return { chip, value: option.value };
    });
    const paint = () => chips.forEach(({ chip, value }) => {
      const on = value === select.value;
      chip.classList.toggle("is-active", on);
      chip.setAttribute("aria-pressed", String(on));
    });
    select.addEventListener("change", paint);
    paint();
  });

  const setOpen = (open) => {
    nav.classList.toggle("merchant-sidebar-open", open);
    body.classList.toggle("merchant-sidebar-visible", open);
    toggle.setAttribute("aria-expanded", String(open));
  };
  toggle.addEventListener("click", (event) => {
    event.stopPropagation();
    setOpen(!nav.classList.contains("merchant-sidebar-open"));
  });
  list.addEventListener("click", (event) => {
    if (event.target.closest("a")) setOpen(false);
  });
  body.addEventListener("click", (event) => {
    if (body.classList.contains("merchant-sidebar-visible") && !nav.contains(event.target) && !toggle.contains(event.target)) setOpen(false);
  });
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") setOpen(false);
  });

  navActions?.remove();

  const globalSearch = topbar.querySelector("#merchantGlobalSearch");
  const searchResults = topbar.querySelector("#merchantGlobalSearchResults");
  const dashboardSearch = document.getElementById("productSearchInput");
  const ordersSearch = document.getElementById("orderSearchInput");
  const escapeHtml = (value) => String(value ?? "").replace(/[&<>"']/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[char]);
  const desk={agrismartMerchantOrders:[],agrismartMerchantProducts:[]};
  const readArray=key=>desk[key]||[];
  const ammanMonth=time=>new Intl.DateTimeFormat("sv-SE",{timeZone:"Asia/Amman",year:"numeric",month:"2-digit"}).format(new Date(time));
  function receiveOrders(rows){
    const revenue=document.getElementById("kpiTotalRevenue");
    if(revenue)revenue.textContent="$"+rows
      .filter(o=>o.status==="delivered"&&o.delivered&&ammanMonth(o.delivered)===ammanMonth(Date.now()))
      .reduce((sum,o)=>sum+o.sales,0).toLocaleString("en-US",{minimumFractionDigits:2,maximumFractionDigits:2});
    desk.agrismartMerchantOrders=rows.map(o=>({...o,items:o.items.map(i=>i.name+" × "+i.qty).join(", ")}));
    window.dispatchEvent(new Event("agrismart:merchant-orders-change"));
  }
  window.addEventListener("agrismart:orders-loaded",e=>receiveOrders(e.detail));
  window.addEventListener("agrismart:products-loaded",e=>{
    desk.agrismartMerchantProducts=e.detail;
    window.dispatchEvent(new Event("agrismart:merchant-products-change"));
  });
  if(!document.getElementById("ordersTableBody"))
    fetch("/api/orderdesk/merchant").then(r=>r.json()).then(d=>receiveOrders(d.rows)).catch(()=>{});
  if(!document.getElementById("productCategoryFilter"))
    fetch("/api/merchant/products").then(r=>r.json()).then(data=>{
      if(Array.isArray(data))window.dispatchEvent(new CustomEvent("agrismart:products-loaded",{detail:data}));
    }).catch(()=>{});
  const normalizeOrder = (order) => ({
    ...order,
    customerName: order.customerName || order.customer || "Customer",
    city: order.city || order.location || "",
    total: Number(order.total ?? order.amount) || 0,
    items: order.items || "",
  });
  const makeSearchEntries = () => [
    ...readArray("agrismartMerchantProducts").map((product) => ({
      kind: "product", title: product.name || product.nameAr || "Plant",
      detail: [product.sku, product.botanical, product.category].filter(Boolean).join(" · "),
      term: product.name || product.sku || "", search: `${product.name || ""} ${product.nameAr || ""} ${product.sku || ""} ${product.botanical || ""} ${product.category || ""}`,
    })),
    ...readArray("agrismartMerchantOrders").filter((order) => !order.isSample && !["#AG-M801", "#AG-M800", "#AG-M799", "#AG-M798", "#AG-8941", "#AG-8940", "#AG-8939", "#AG-8938"].includes(String(order.id || ""))).map(normalizeOrder).map((order) => ({
      kind: "order", title: `${order.id || "Order"} · ${order.customerName}`,
      detail: `${order.items} · $${order.total.toFixed(2)}`,
      term: order.id || order.customerName,
      search: `${order.id || ""} ${order.customerName} ${order.customerEmail || ""} ${order.phone || ""} ${order.items} ${order.city}`,
    })),
  ];
  const applyLocalSearch = (query) => {
    const input = dashboardSearch || ordersSearch;
    if (!input) return;
    if (dashboardSearch && query) document.querySelector('.merchant-tab-btn[data-tab="inventory"]')?.click();
    input.value = query;
    input.dispatchEvent(new Event("input", { bubbles: true }));
  };
  const navigateToSearch = (kind, term) => {
    if ((kind === "product" && dashboardSearch) || (kind === "order" && ordersSearch)) {
      applyLocalSearch(term);
      searchResults.hidden = true;
      globalSearch.blur();
      return;
    }
    const path = kind === "product" ? "dashboard.html" : "orders.html";
    window.location.href = `${path}?search=${encodeURIComponent(term)}`;
  };
  const renderSearchResults = () => {
    const query = globalSearch.value.trim().toLocaleLowerCase();
    applyLocalSearch(globalSearch.value.trim());
    if (!query) { searchResults.hidden = true; searchResults.innerHTML = ""; return; }
    const matches = makeSearchEntries().filter((entry) => entry.search.toLocaleLowerCase().includes(query)).slice(0, 8);
    const isAr = document.documentElement.lang === "ar";
    searchResults.innerHTML = matches.length
      ? matches.map((entry, index) => `<button type="button" class="merchant-search-result" role="option" aria-selected="false" data-result-index="${index}" data-kind="${entry.kind}" data-term="${escapeHtml(entry.term)}"><span class="merchant-search-result-kind">${entry.kind === "product" ? (isAr ? "منتج" : "Product") : (isAr ? "طلب" : "Order")}</span><span class="merchant-search-result-copy"><strong>${escapeHtml(entry.title)}</strong><small>${escapeHtml(entry.detail)}</small></span><span aria-hidden="true">↵</span></button>`).join("")
      : `<p class="merchant-search-empty">${isAr ? "ما لقينا منتجات أو طلبات تطابق البحث." : "No products or orders match this search."}</p>`;
    searchResults.hidden = false;
  };
  globalSearch?.addEventListener("input", renderSearchResults);
  window.addEventListener("agrismart:languagechange", () => { if (globalSearch.value.trim()) renderSearchResults(); });
  globalSearch?.addEventListener("keydown", (event) => {
    if (event.key === "Escape") { searchResults.hidden = true; return; }
    if (event.key === "Enter") {
      const first = searchResults.querySelector(".merchant-search-result");
      if (first) { event.preventDefault(); navigateToSearch(first.dataset.kind, first.dataset.term); }
    }
  });
  searchResults?.addEventListener("click", (event) => {
    const result = event.target.closest(".merchant-search-result");
    if (result) navigateToSearch(result.dataset.kind, result.dataset.term);
  });
  document.addEventListener("click", (event) => {
    if (!event.target.closest(".merchant-topbar-search-wrap")) searchResults.hidden = true;
  });
  const initialSearch = new URLSearchParams(location.search).get("search");
  if (initialSearch && (dashboardSearch || ordersSearch)) {
    globalSearch.value = initialSearch;
    applyLocalSearch(initialSearch);
    renderSearchResults();
  }

  const notificationCount = topbar.querySelector("#merchantNotificationCount");
  const notificationList = topbar.querySelector("#merchantNotificationList");
  const readNotificationIds = () => {
    try { const saved = JSON.parse(localStorage.getItem("agrismartMerchantReadNotifications") || "[]"); return new Set(Array.isArray(saved) ? saved : []); }
    catch { return new Set(); }
  };
  let currentNotifications = [];
  let notificationFilter = "all";
  const renderNotifications = () => {
    const isAr = document.documentElement.lang === "ar";
    const pendingOrders = readArray("agrismartMerchantOrders").filter((order) => !order.isSample && !["#AG-M801", "#AG-M800", "#AG-M799", "#AG-M798", "#AG-8941", "#AG-8940", "#AG-8939", "#AG-8938"].includes(String(order.id || ""))).map(normalizeOrder).filter((order) => ["new", "packing", "packaging"].includes(order.status));
    const lowStock = readArray("agrismartMerchantProducts").filter((product) => Number(product.stock) <= 5);
    currentNotifications = [
      ...pendingOrders.map((order) => ({ id: `order:${order.id}:${order.status}`, kind: "order", term: order.id, isNew: order.status === "new", customer: order.customerName, items: order.items })),
      ...lowStock.map((product) => ({ id: `stock:${product.id || product.sku}`, kind: "product", term: product.name || product.sku, name: isAr && product.nameAr ? product.nameAr : product.name, stock: Number(product.stock) })),
    ];
    const read = readNotificationIds();
    const unread = currentNotifications.filter((item) => !read.has(item.id)).length;
    notificationCount.textContent = unread > 9 ? "9+" : String(unread);
    notificationCount.hidden = unread === 0;
    notification.setAttribute("aria-label", isAr ? `الإشعارات، ${unread} غير مقروءة` : `Notifications, ${unread} unread`);
    const pill = topbar.querySelector("#merchantNotificationPill");
    pill.textContent = String(unread);
    pill.hidden = unread === 0;
    const labels = isAr ? { all: "الكل", order: "طلبات", product: "مخزون" } : { all: "All", order: "Orders", product: "Stock" };
    notificationPanel.querySelectorAll(".notif-filters button").forEach((chip) => {
      const label = labels[chip.dataset.filter];
      if (chip.textContent !== label) chip.textContent = label;
    });
    const visible = currentNotifications.filter((item) => notificationFilter === "all" || item.kind === notificationFilter);
    notificationList.innerHTML = visible.length
      ? visible.map((item) => notificationMarkup(item, read.has(item.id), isAr)).join("")
      : `<p class="merchant-notification-empty">${isAr ? "ما في تنبيهات هون حاليًا." : "Nothing to show here right now."}</p>`;
  };
  const notificationIcons = {
    order: '<svg viewBox="0 0 24 24"><path d="M12 3 4 7.5v9L12 21l8-4.5v-9L12 3Z"/><path d="m4 7.5 8 4.5 8-4.5M12 12v9"/></svg>',
    product: '<svg viewBox="0 0 24 24"><path d="M12 4 2.8 20h18.4L12 4Z"/><path d="M12 10v4M12 17h.01"/></svg>',
  };
  const summarizeItems = (items, isAr) => {
    const parts = String(items || "").split(/,\s*/).filter(Boolean);
    if (parts.length < 2) return parts[0] || "";
    const more = parts.length - 1;
    return isAr ? `${parts[0]} و${more === 1 ? "منتج آخر" : `${more} منتجات أخرى`}` : `${parts[0]} and ${more} more`;
  };
  const notificationMarkup = (item, isRead, isAr) => {
    const isOrder = item.kind === "order";
    const title = isOrder
      ? (item.isNew ? (isAr ? `طلب جديد من ${item.customer}` : `New order from ${item.customer}`) : (isAr ? `طلب ${item.customer} قيد التغليف` : `Packing ${item.customer}'s order`))
      : (isAr ? "المخزون قرّب يخلص" : "Stock is running low");
    const detail = isOrder ? summarizeItems(item.items, isAr) : `${item.name} · ${isAr ? `باقي ${item.stock}` : `${item.stock} left`}`;
    const action = isOrder ? (isAr ? "عرض الطلب" : "View order") : (isAr ? "تزويد المخزون" : "Restock");
    const reference = isOrder ? `<bdi class="notif-ref">${escapeHtml(item.term)}</bdi>` : "<span></span>";
    return `<button type="button" class="merchant-notification-item${isRead ? " is-read" : ""}" data-id="${escapeHtml(item.id)}" data-kind="${item.kind}" data-term="${escapeHtml(item.term)}"><span class="notif-icon notif-icon--${item.kind}" aria-hidden="true">${notificationIcons[item.kind]}</span><span class="notif-body"><strong>${escapeHtml(title)}</strong><small>${escapeHtml(detail)}</small><span class="notif-foot">${reference}<span class="notif-action">${action}</span></span></span></button>`;
  };
  const setNotificationsOpen = (open) => {
    notificationPanel.hidden = !open;
    notification.setAttribute("aria-expanded", String(open));
    if (open) renderNotifications();
  };
  notification.addEventListener("click", () => setNotificationsOpen(notificationPanel.hidden));
  topbar.querySelector("#merchantMarkNotificationsRead")?.addEventListener("click", () => {
    try { localStorage.setItem("agrismartMerchantReadNotifications", JSON.stringify(currentNotifications.map((item) => item.id))); } catch { /* ignore */ }
    renderNotifications();
  });
  notificationPanel.querySelector(".notif-filters").addEventListener("click", (event) => {
    const chip = event.target.closest("button[data-filter]");
    if (!chip) return;
    notificationFilter = chip.dataset.filter;
    notificationPanel.querySelectorAll(".notif-filters button").forEach((button) => {
      const active = button === chip;
      button.classList.toggle("is-active", active);
      button.setAttribute("aria-pressed", String(active));
    });
    renderNotifications();
  });
  notificationList.addEventListener("click", (event) => {
    const item = event.target.closest(".merchant-notification-item");
    if (!item) return;
    const read = readNotificationIds(); read.add(item.dataset.id);
    try { localStorage.setItem("agrismartMerchantReadNotifications", JSON.stringify([...read])); } catch { /* ignore */ }
    navigateToSearch(item.dataset.kind, item.dataset.term);
  });
  document.addEventListener("click", (event) => {
    if (!event.target.closest(".merchant-notification-wrap")) setNotificationsOpen(false);
  });
  document.addEventListener("keydown", (event) => { if (event.key === "Escape") setNotificationsOpen(false); });
  window.addEventListener("storage", renderNotifications);
  ["agrismart:merchant-orders-change", "agrismart:merchant-products-change", "agrismart:languagechange"].forEach((name) => window.addEventListener(name, renderNotifications));
  renderNotifications();

  const dashboard = document.querySelector(".merchant-main .merchant-container");
  if (dashboard && document.getElementById("productsTableBody")) {
    const overview = document.createElement("section");
    overview.className = "merchant-overview-grid";
    overview.setAttribute("aria-label", "Nursery sales and stock overview");
    const todo = (key, label, icon) => `<button type="button" data-todo="${key}"><span class="merchant-todo-icon"><svg viewBox="0 0 24 24" aria-hidden="true">${icon}</svg></span><span>${label}</span><b id="merchantTodo-${key}">0</b></button>`;
    overview.innerHTML = `
      <article class="merchant-sales-card">
        <div class="ag-card-head"><h2>Recent order sales</h2><strong class="merchant-sales-total" id="merchantRecentSalesTotal">$0.00</strong></div>
        <div class="merchant-sales-chart" id="merchantSalesChart"></div>
      </article>
      <article class="merchant-todo-card">
        <h2>To do today</h2>
        ${todo("new", "Accept new orders", '<path d="M3 7l9-4 9 4v10l-9 4-9-4z"/><path d="M3 7l9 4 9-4M12 11v10"/>')}
        ${todo("packing", "Dispatch packed orders", '<path d="M3 7h11v10H3zM14 10h4l3 3v4h-7z"/><circle cx="7.5" cy="18" r="2"/><circle cx="18" cy="18" r="2"/>')}
        ${todo("stock", "Restock low plants", '<path d="M5 19c0-8 5-13 14-14-1 9-6 14-14 14z"/><path d="M5 19l7-7"/>')}
        ${todo("coupons", "Active coupons", '<path d="M3 12V4h8l10 10-8 8z"/><circle cx="7.5" cy="8.5" r="1.5"/>')}
      </article>`;
    const kpis = dashboard.querySelector(".kpi-grid");
    if (kpis) kpis.after(overview);

    const escapeHtml = (value) => String(value).replace(/[&<>"']/g, (char) => ({
      "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
    })[char]);
    window.addEventListener("agrismart:merchant-orders-change",()=>refreshOverview());
    const refreshOverview = () => {
      const orders = readArray("agrismartMerchantOrders").slice(0, 6);
      const products = readArray("agrismartMerchantProducts");
      const total = orders.reduce((sum, order) => sum + (Number(order.amount) || 0), 0);
      const totalEl = document.getElementById("merchantRecentSalesTotal");
      if (totalEl) totalEl.textContent = `$${total.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

      const chart = document.getElementById("merchantSalesChart");
      if (chart) {
        if (!orders.length) chart.innerHTML = '<p class="merchant-overview-empty">No order activity to chart yet.</p>';
        else {
          const values = orders.map((order) => Number(order.amount) || 0).reverse();
          const max = Math.max(...values, 1);
          const min = Math.min(...values, 0);
          const span = Math.max(max - min, 1);
          const points = values.map((value, index) => `${30 + index * (540 / Math.max(values.length - 1, 1))},${118 - ((value - min) / span) * 82}`).join(" ");
          const labels = orders.slice().reverse().map((order) => escapeHtml(order.id || "Order"));
          const labelMarkup = labels.map((label, index) => `<text x="${30 + index * (540 / Math.max(labels.length - 1, 1))}" y="151" text-anchor="middle">${label}</text>`).join("");
          chart.innerHTML = `<svg viewBox="0 0 600 164" role="img" aria-label="Recent order values shown as a line chart"><path class="merchant-chart-gridline" d="M24 36H576M24 77H576M24 118H576"/><polyline class="merchant-chart-area" points="30,118 ${points} 570,118"/><polyline class="merchant-chart-line" points="${points}"/>${values.map((value, index) => `<circle class="merchant-chart-point" cx="${30 + index * (540 / Math.max(values.length - 1, 1))}" cy="${118 - ((value - min) / span) * 82}" r="4"><title>$${value.toFixed(2)}</title></circle>`).join("")}${labelMarkup}</svg>`;
        }
      }

      const lowStock = products.filter((product) => Number(product.stock) <= 5);
      const allOrders = readArray("agrismartMerchantOrders");
      const setTodo = (key, value) => {
        const node = document.getElementById(`merchantTodo-${key}`);
        if (node) node.textContent = String(value);
      };
      setTodo("new", allOrders.filter((order) => order.status === "new").length);
      setTodo("packing", allOrders.filter((order) => order.status === "packing").length);
      setTodo("stock", lowStock.length);
      setTodo("coupons", Number(document.getElementById("badgeCouponsCount")?.textContent) || 0);
      const note = document.getElementById("kpiRestockNote");
      if (note && lowStock.length) note.textContent = document.documentElement.lang === "ar" ? `${lowStock.length} بحاجة تزويد` : `${lowStock.length} need restock`;
    };
    refreshOverview();
    window.addEventListener("storage", refreshOverview);
    window.addEventListener("agrismart:merchant-products-change", refreshOverview);
    const ordersBody = document.getElementById("ordersTableBody");
    if (ordersBody) new MutationObserver(refreshOverview).observe(ordersBody, { childList: true });
    const couponBadge = document.getElementById("badgeCouponsCount");
    if (couponBadge) new MutationObserver(refreshOverview).observe(couponBadge, { childList: true, characterData: true, subtree: true });
    window.addEventListener("agrismart:languagechange", refreshOverview);
    overview.querySelectorAll("[data-todo]").forEach((button) => {
      button.addEventListener("click", () => {
        const key = button.dataset.todo;
        document.querySelector(`.merchant-tab-btn[data-tab="${key === "coupons" ? "coupons" : "inventory"}"]`)?.click();
        if (key === "new" || key === "packing") {
          const filter = document.getElementById("orderStatusFilter");
          if (filter) { filter.value = key; filter.dispatchEvent(new Event("change", { bubbles: true })); }
        }
        const target = document.getElementById(key === "coupons" ? "panel-coupons" : key === "stock" ? "panel-inventory" : "panel-orders");
        target?.scrollIntoView({ behavior: "smooth", block: "start" });
      });
    });
  }

  const seasonalProgress = [...document.querySelectorAll(".seasonal-progress-fill")];
  seasonalProgress.forEach((fill, index) => {
    fill.style.setProperty("--progress-delay", `${index * 130}ms`);
  });
  if (seasonalProgress.length) {
    const revealProgress = (fill) => fill.classList.add("is-visible");
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || !("IntersectionObserver" in window)) {
      seasonalProgress.forEach(revealProgress);
    } else {
      const progressObserver = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          revealProgress(entry.target);
          progressObserver.unobserve(entry.target);
        });
      }, { threshold: 0.35, rootMargin: "0px 0px -6% 0px" });
      seasonalProgress.forEach((fill) => progressObserver.observe(fill));
    }
  }

  const animateMetric = (element) => {
    if (element.dataset.merchantCounted === "true") return;
    const original = element.textContent.trim();
    const match = original.match(/(-?\d[\d,]*(?:\.\d+)?)/);
    if (!match) return;
    const target = Number(match[0].replace(/,/g, ""));
    if (!Number.isFinite(target)) return;
    element.dataset.merchantCounted = "true";
    const prefix = original.slice(0, match.index);
    const suffix = original.slice(match.index + match[0].length);
    const decimals = (match[0].split(".")[1] || "").length;
    const start = performance.now();
    const duration = 1250;
    element.classList.add("merchant-count-in");
    let shown = element.textContent;
    const frame = (now) => {
      // The real figure arrived while counting. Leave it alone.
      if (element.textContent !== shown) return;
      const progress = Math.max(0, Math.min(1, (now - start) / duration));
      const eased = 1 - Math.pow(1 - progress, 3);
      const value = target * eased;
      const formatted = value.toLocaleString(undefined, {
        minimumFractionDigits: decimals,
        maximumFractionDigits: decimals,
      });
      element.textContent = progress < 1 ? `${prefix}${formatted}${suffix}` : original;
      shown = element.textContent;
      if (progress < 1) requestAnimationFrame(frame);
    };
    requestAnimationFrame(frame);
  };
  const metricSelector = ".kpi-value, .orders-kpi-card [id^='kpi'], .coupon-kpi-val, [id^='kpiTotal'], [id^='kpiPending'], [id^='kpiShipped'], [id^='kpiDelivered']";
  const motionCards = document.querySelectorAll("body.merchant-sidebar-mode .merchant-main :is(article,.kpi-card,.orders-kpi-card,.table-card,.wholesale-card,.coupon-kpi-card,.merchant-overview-card,.merchant-stock-row,.profile-card,.preset-cover-card,.account-sidebar-card,.account-content-card,.security-card,.status-setting-card,.channel-card,.ticket-form-card,.tickets-log-card,.support-faq-card,.storefront-header-card,.review-card,.preview-card,.preview-stats-card,.health-pass-card,.analytics-restock-card,.analytics-demo-review,.panel)");
  const cardPositions = new Map();
  motionCards.forEach((card) => {
    const position = cardPositions.get(card.parentElement) || 0;
    cardPositions.set(card.parentElement, position + 1);
    card.style.setProperty("--merchant-card-delay", `${Math.min(position * 85, 340)}ms`);
  });
  const revealCard = (card) => {
    card.classList.add("merchant-card-enter");
    if (card.matches(metricSelector)) animateMetric(card);
    card.querySelectorAll(metricSelector).forEach(animateMetric);
  };
  if ("IntersectionObserver" in window) {
    const cardObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        revealCard(entry.target);
        observer.unobserve(entry.target);
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -5% 0px" });
    motionCards.forEach((card) => cardObserver.observe(card));
  } else {
    motionCards.forEach(revealCard);
  }
});
