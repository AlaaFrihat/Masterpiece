document.addEventListener("DOMContentLoaded", () => {
  const getLang = () =>
    localStorage.getItem("agrismartLanguage") ||
    localStorage.getItem("agrismartAdminLang") ||
    "en";

  let toastEl = document.getElementById("categoriesToast");
  if (!toastEl) {
    toastEl = document.createElement("div");
    toastEl.id = "categoriesToast";
    toastEl.className = "toast";
    document.body.appendChild(toastEl);
  }

  const toast = (msg) => {
    toastEl.textContent = msg;
    toastEl.classList.add("show");
    clearTimeout(toastEl._timer);
    toastEl._timer = setTimeout(() => toastEl.classList.remove("show"), 2400);
  };

  // =========================================================================
  // Storage Keys & Seed Data
  // =========================================================================
  const CATEGORIES_KEY = "agrismart_categories";
  const ROOMS_KEY = "agrismart_rooms";
  const CAMPAIGNS_KEY = "agrismart_campaigns";



  const defaultRooms = [
    {
      id: "indoor",
      title: "Indoor Room",
      subtitle: "Living & Lounges",
      position: "Position #1",
      catalog: "142 Plants",
      conv: "4.8%",
      sales: "$18,420",
      topSku: "Monstera L...",
      active: true,
      imgClass: "room-1",
    },
    {
      id: "workspace",
      title: "Workspace",
      subtitle: "Desks & Studios",
      position: "Position #2",
      catalog: "68 Plants",
      conv: "5.2%",
      sales: "$12,390",
      topSku: "Snake Plant ...",
      active: true,
      imgClass: "room-2",
    },
    {
      id: "outdoor",
      title: "Outdoor Room",
      subtitle: "Balconies & Gardens",
      position: "Position #3",
      catalog: "89 Plants",
      conv: "3.9%",
      sales: "$9,850",
      topSku: "Hibiscus Bra...",
      active: true,
      imgClass: "room-3",
    },
    {
      id: "bedroom",
      title: "Bedroom",
      subtitle: "Quiet & Low Light",
      position: "Position #4",
      catalog: "54 Plants",
      conv: "4.4%",
      sales: "$11,200",
      topSku: "ZZ Plant Zen...",
      active: true,
      imgClass: "room-4",
    },
    {
      id: "bathroom",
      title: "Bathroom",
      subtitle: "High Moisture",
      position: "Position #5",
      catalog: "39 Plants",
      conv: "4.1%",
      sales: "$6,430",
      topSku: "Bird’s Nest F...",
      active: true,
      imgClass: "room-5",
    },
  ];

  const defaultCampaigns = [
    {
      id: "autumn",
      title: "Autumn Promo Deal",
      badge: "50% OFF",
      subtitle: "Scheduled: 21–30 Sept",
      target: "Target Collection: Best Seller Deals",
      clicks: "1,489 clicks (9.2% CTR)",
      timerSeconds: 0,
      status: "Live",
      slotType: "Hero Card Banner",
    },
    {
      id: "flash",
      title: "Get 60% off · Limited Offer",
      badge: "NATURE'S SPECIAL DISCOUNT",
      subtitle: "Flash sale countdown",
      target: "Attached Coupon: GREEN60",
      clicks: "342 uses of 500 cap",
      timerSeconds: 8699,
      status: "Live",
      slotType: "Countdown Timer Bar",
    },
    {
      id: "weekly",
      title: "Exclusive Discounts on Must-Have Greens",
      badge: "WEEKLY GREEN DEALS",
      subtitle: "With curated nursery care instructions",
      target: "Featured SKU: Fiddle Leaf Fig Large",
      clicks: "+22.4% this week",
      timerSeconds: 0,
      status: "Live",
      slotType: "Mid-Feed Strip",
    },
  ];

  const getStoredList = (key, defaults) => {
    try {
      const raw = localStorage.getItem(key);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch (e) {
      console.warn("Storage read error", e);
    }
    localStorage.setItem(key, JSON.stringify(defaults));
    return defaults;
  };

  const saveStoredList = (key, list) => {
    localStorage.setItem(key, JSON.stringify(list));
  };

  let categories = [];
  const money = value => "$" + Number(value).toLocaleString("en-US", {minimumFractionDigits:2, maximumFractionDigits:2});
  const escapeHtml = value => {
    const span = document.createElement("span");
    span.textContent = value ?? "";
    return span.innerHTML;
  };
  let rooms = getStoredList(ROOMS_KEY, defaultRooms);
  let campaigns = getStoredList(CAMPAIGNS_KEY, defaultCampaigns);

  // =========================================================================
  // Metrics Refresh
  // =========================================================================
  const updateMetrics = () => {
    const activeRooms = rooms.filter((r) => r.active).length;
    const roomCountEl = document.getElementById("metricRoomCount");
    if (roomCountEl) {
      roomCountEl.innerHTML = `${rooms.length} <em>${activeRooms === rooms.length ? "All Active" : `${activeRooms} Active`}</em>`;
    }

    const catCountEl = document.getElementById("metricCategoryCount");
    if (catCountEl) {
      catCountEl.textContent = categories.filter(c => c.visibility !== "Hidden / Draft").length + " active";
      document.getElementById("metricCategorySub").textContent = categories.reduce((sum,c) => sum+c.count,0) + " products";
      document.getElementById("metricGmvShare").textContent = money(categories.reduce((sum,c) => sum+c.amount,0));
    }

    const activeCampaigns = campaigns.filter((c) => c.status === "Live").length;
    const bannerCountEl = document.getElementById("metricBannerCount");
    if (bannerCountEl) {
      bannerCountEl.innerHTML = `${campaigns.length} <em>${activeCampaigns} Active</em>`;
    }
  };

  // =========================================================================
  // Categories Table, Search & Pagination (5 per page)
  // =========================================================================
  const ITEMS_PER_PAGE = 5;
  let currentPage = 1;
  let currentSearchQuery = "";


  const getFilteredCategories = () => {
    if (!currentSearchQuery) return categories;
    return categories.filter((c) => {
      const haystack = `${c.name} ${c.division} ${c.slug} ${c.topItem} ${c.visibility}`.toLowerCase();
      return haystack.includes(currentSearchQuery);
    });
  };



  const renderCategoriesTable = () => {
    const root = document.getElementById("categoryRows");
    const countText = document.getElementById("taxonomyCountText");
    const pagination = document.getElementById("pageNumbers");
    const prevBtn = document.getElementById("prevPageBtn");
    const nextBtn = document.getElementById("nextPageBtn");
    if (!root) return;

    const filtered = getFilteredCategories();
    const totalItems = filtered.length;
    const totalPages = Math.max(1, Math.ceil(totalItems / ITEMS_PER_PAGE));

    if (currentPage > totalPages) currentPage = totalPages;
    if (currentPage < 1) currentPage = 1;

    const startIdx = (currentPage - 1) * ITEMS_PER_PAGE;
    const pageItems = filtered.slice(startIdx, startIdx + ITEMS_PER_PAGE);

    if (pageItems.length === 0) {
      root.innerHTML = `
        <div style="padding: 26px; text-align: center; color: #78897e; font-size: 14px;">
          🌿 No botanical categories match your search.
        </div>
      `;
    } else {
      root.innerHTML = pageItems
        .map(
          (c) => `
        <div class="taxonomy-row" data-id="${c.id}">
          <span>
            <b class="category-thumb">♧</b>
            <strong>${escapeHtml(c.name)}<small>${escapeHtml(c.division)}</small></strong>
          </span>
          <a href="${encodeURI(c.slug)}">${escapeHtml(c.slug)}</a>
          <span>${c.skus}</span>
          <span>${escapeHtml(c.topItem)}</span><strong class="gmv">${c.gmv}</strong>
          <em class="visibility">${c.visibility}</em>
          <span>
            <div class="cat-actions-wrap">
              <button class="cat-action-btn cat-edit-btn" data-action="edit" data-id="${c.id}" title="Edit Category" aria-label="Edit Category"><svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="m15 5 4 4M4 20l4.5-1 11-11a2.12 2.12 0 0 0-3-3l-11 11L4 20Z"/></svg></button>
              <button class="cat-action-btn cat-del-btn" data-action="delete" data-id="${c.id}" title="Delete Category" aria-label="Delete Category"><svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 7h16M10 11v6m4-6v6M6 7l1 13h10l1-13M9 7V4h6v3"/></svg></button>
            </div>
          </span>
        </div>
      `,
        )
        .join("");
    }

    if (countText) {
      const from = totalItems === 0 ? 0 : startIdx + 1;
      const to = Math.min(startIdx + ITEMS_PER_PAGE, totalItems);
      countText.textContent = `Showing ${from} to ${to} of ${totalItems} botanical categories`;
    }

    if (prevBtn) prevBtn.disabled = currentPage <= 1;
    if (nextBtn) nextBtn.disabled = currentPage >= totalPages;

    if (pagination) {
      let pageHtml = "";
      for (let i = 1; i <= totalPages; i++) {
        pageHtml += `<button class="page-num ${i === currentPage ? "active" : ""}" data-page="${i}">${i}</button>`;
      }
      pagination.innerHTML = pageHtml;
    }
  };

  // Pagination clicks
  const prevBtn = document.getElementById("prevPageBtn");
  const nextBtn = document.getElementById("nextPageBtn");
  const pageNumbers = document.getElementById("pageNumbers");

  if (prevBtn) {
    prevBtn.addEventListener("click", () => {
      if (currentPage > 1) {
        currentPage--;
        renderCategoriesTable();
      }
    });
  }

  if (nextBtn) {
    nextBtn.addEventListener("click", () => {
      const totalPages = Math.ceil(getFilteredCategories().length / ITEMS_PER_PAGE);
      if (currentPage < totalPages) {
        currentPage++;
        renderCategoriesTable();
      }
    });
  }

  if (pageNumbers) {
    pageNumbers.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-page]");
      if (btn) {
        currentPage = parseInt(btn.dataset.page, 10);
        renderCategoriesTable();
      }
    });
  }

  // Search filter
  const categorySearchInput = document.getElementById("categorySearch");
  const globalSearchInput = document.getElementById("globalCategorySearch");

  const handleSearch = (query) => {
    currentSearchQuery = query.trim().toLowerCase();
    currentPage = 1;
    renderCategoriesTable();
  };

  if (categorySearchInput) {
    categorySearchInput.addEventListener("input", (e) => {
      if (globalSearchInput) globalSearchInput.value = e.target.value;
      handleSearch(e.target.value);
    });
  }

  if (globalSearchInput) {
    globalSearchInput.addEventListener("input", (e) => {
      if (categorySearchInput) categorySearchInput.value = e.target.value;
      handleSearch(e.target.value);
    });
  }

  // =========================================================================
  // Category Modal (Create & Edit)
  // =========================================================================
  const categoryModal = document.getElementById("categoryModal");
  const closeCategoryModalBtn = document.getElementById("closeCategoryModal");
  const saveCategoryBtn = document.getElementById("saveCategoryBtn");
  const deleteCategoryBtn = document.getElementById("deleteCategoryBtn");

  const catEditIdInput = document.getElementById("catEditId");
  const catNameInput = document.getElementById("catNameInput");
  const catDivisionInput = document.getElementById("catDivisionInput");
  const catSlugInput = document.getElementById("catSlugInput");
  const arabicName = document.getElementById("catNameAr");
  const catVisibilitySelect = document.getElementById("catVisibilitySelect");
  const catModalTitle = document.getElementById("catModalTitle");
  const feedback = document.createElement("div");
  feedback.setAttribute("role", "alert");
  feedback.style.cssText = "margin-top:12px;font-size:14px;line-height:1.5;overflow-wrap:anywhere";
  saveCategoryBtn.parentElement.before(feedback);
  saveCategoryBtn.type = "button";
  catSlugInput.placeholder = "Optional — generated from the category name";
  const message = (en, ar) => getLang() === "ar" ? ar : en;
  function showFeedback(text, error = false) {
    feedback.style.color = error ? "var(--ag-danger, #c13434)" : "inherit";
    feedback.textContent = text;
    feedback.hidden = !text;
  }

  const openCategoryModal = (catId = null) => {
    if (!categoryModal) return;
    showFeedback("");
    if (catId) {
      const cat = categories.find((c) => c.id === catId);
      if (!cat) return;
      catEditIdInput.value = cat.id;
      catNameInput.value = cat.name;
      catDivisionInput.value = cat.division || "";
      catSlugInput.value = cat.slug;
      if (arabicName) arabicName.value = cat.nameAr || "";
      catVisibilitySelect.value = cat.visibility;
      catModalTitle.textContent = "Edit Botanical Category";
      if (deleteCategoryBtn) deleteCategoryBtn.style.display = "inline-block";
    } else {
      catEditIdInput.value = "";
      catNameInput.value = "";
      catDivisionInput.value = "";
      catSlugInput.value = "";
      if (arabicName) arabicName.value = "";
      catVisibilitySelect.value = "Active & Featured";
      catModalTitle.textContent = "Create Botanical Category";
      if (deleteCategoryBtn) deleteCategoryBtn.style.display = "none";
    }
    categoryModal.removeAttribute("hidden");
    categoryModal.hidden = false;
    categoryModal.style.display = "grid";
    catNameInput.focus();
  };

  const closeCategoryModal = () => {
    if (categoryModal) {
      categoryModal.setAttribute("hidden", "");
      categoryModal.hidden = true;
      categoryModal.style.display = "none";
    }
  };

  if (closeCategoryModalBtn) {
    closeCategoryModalBtn.addEventListener("click", closeCategoryModal);
  }
  if (categoryModal) {
    categoryModal.addEventListener("click", (e) => {
      if (e.target === categoryModal) closeCategoryModal();
    });
  }

  // Create button in heading
  const createCategoryBtn = document.getElementById("createCategoryBtn");
  if (createCategoryBtn) {
    createCategoryBtn.addEventListener("click", () => openCategoryModal(null));
  }

  async function request(path, method = "GET", data) {
    const res = await fetch("/api/categories" + path, {
      method, headers: {"Content-Type":"application/json"}, body: JSON.stringify(data),
      credentials: "same-origin", cache: "no-store", signal: AbortSignal.timeout(20000)
    });
    if (res.status === 401 || res.status === 403 || res.redirected)
      throw new Error(message("Sign in as admin in another tab, then retry.", "سجّل دخول الأدمن في تبويب آخر ثم أعد المحاولة."));
    if (!res.ok) {
      const type = res.headers.get("content-type") || "";
      let detail = "";
      if (res.status < 500 && type.includes("text/plain")) detail = await res.text();
      if (res.status < 500 && type.includes("json")) {
        const problem = await res.json();
        detail = Object.values(problem.errors || {}).flat().join(" ") || problem.message || problem.title;
      }
      const error = new Error(detail || message("Category request failed", "تعذّر تنفيذ طلب التصنيف") + " (HTTP " + res.status + ")");
      error.status = res.status;
      throw error;
    }
    return res.status === 204 ? null : res.json();
  }

  const importButton = document.getElementById("importCategories");
  let legacy = [];
  try {
    legacy = JSON.parse(localStorage.getItem(CATEGORIES_KEY) || "[]")
      .filter(c => /^cat_\d{10,}$/.test(c.id) && c.name);
  } catch { /* Leave unreadable local data untouched. */ }
  const pending = () => legacy.filter(c => !localStorage.getItem("imported_" + c.id) &&
    !categories.some(row => row.name.toLowerCase() === c.name.trim().toLowerCase()));

  async function refresh() {
    const rows = await request("/admin");
    categories = rows.map(c => ({...c, skus: c.count + " SKUs", gmv: money(c.amount)}));
    updateMetrics();
    renderCategoriesTable();
    if (!importButton) return;
    importButton.hidden = pending().length === 0;
    importButton.textContent = "Import local categories (" + pending().length + ")";
  }

  if (importButton) importButton.onclick = async () => {
    const items = pending();
    if (!confirm("Import these categories using new links based on their names?\n" + items.map(c => c.name).join("\n"))) return;
    importButton.disabled = true;
    try {
      for (const c of items) {
        await request("", "POST", {name:c.name, division:c.division, visibility:c.visibility});
        localStorage.setItem("imported_" + c.id, "1");
      }
      toast("Local categories imported.");
    } catch (e) { toast(e.message); }
    finally { importButton.disabled = false; await refresh().catch(e => toast(e.message)); }
  };

  saveCategoryBtn.onclick = async (event) => {
    event.preventDefault();
    if (saveCategoryBtn.disabled) return;
    const id = catEditIdInput.value;
    const name = catNameInput.value.trim();
    if (!name || name.length > 120) {
      showFeedback(message("Enter a name of 1–120 characters.", "أدخل اسم التصنيف من ١ إلى ١٢٠ حرفاً."), true);
      catNameInput.focus();
      return;
    }
    const others = categories.filter(c => String(c.id) !== id);
    if (others.some(c => c.name.trim().toLowerCase() === name.toLowerCase())) {
      showFeedback(message("This category already exists. Choose another name.", "التصنيف موجود مسبقاً. اختر اسماً آخر."), true);
      catNameInput.focus();
      return;
    }
    const typed = catSlugInput.value.trim().replace(/^\/?categories\/?$/i, "").replace(/^\/?categories\//i, "");
    const normalize = value => value.toLowerCase().replace(/[^\p{L}\p{Nd}]+/gu,"-").replace(/^-+|-+$/g,"");
    const used = value => others.some(c => c.slug === "/categories/" + value);
    let slug = normalize(typed);
    if (!id && (!slug || used(slug) || /^group-\d+$/.test(slug))) {
      const base = normalize(name) || "category";
      slug = base;
      for (let i = 2; used(slug) || /^group-\d+$/.test(slug); i++)
        slug = base.slice(0, 120 - String(i).length - 1) + "-" + i;
    }
    if (used(slug) || slug.length > 120) {
      showFeedback(message("Use a unique link up to 120 characters.", "اختر رابطاً غير مكرر بطول لا يتجاوز ١٢٠ حرفاً."), true);
      catSlugInput.focus();
      return;
    }
    saveCategoryBtn.disabled = true;
    showFeedback(message("Saving…", "جارٍ الحفظ…"));
    try {
      const saved = await request(id ? "/" + id : "", id ? "PUT" : "POST", {
        name, nameAr: arabicName?.value, division: catDivisionInput.value.trim(),
        slug, visibility: catVisibilitySelect.value
      });
      closeCategoryModal();
      currentPage = 1;
      currentSearchQuery = "";
      if (categorySearchInput) categorySearchInput.value = "";
      if (globalSearchInput) globalSearchInput.value = "";
      try {
        await refresh();
        const index = categories.findIndex(c => String(c.id) === String(saved.id));
        if (index >= ITEMS_PER_PAGE) {
          currentPage = Math.floor(index / ITEMS_PER_PAGE) + 1;
          renderCategoriesTable();
        }
        toast(message("Category saved", "تم حفظ التصنيف") + " — /categories/" + slug);
      } catch {
        document.getElementById("taxonomyCountText").textContent = message("Saved. Reload to refresh the list.", "تم الحفظ. حدّث الصفحة لعرض القائمة.");
      }
    } catch (e) {
      showFeedback(e.name === "TimeoutError" ? message("Request timed out. Refresh to check before retrying.", "انتهت مهلة الطلب. حدّث الصفحة للتحقق قبل إعادة المحاولة.") : e.message, true);
    }
    finally { saveCategoryBtn.disabled = false; }
  };

  async function removeCategory(id) {
    if (!id || !confirm("Delete this category?")) return;
    try {
      await request("/" + id, "DELETE");
      closeCategoryModal();
      await refresh();
      toast("Category deleted.");
    } catch (e) { toast(e.message); }
  }
  deleteCategoryBtn.onclick = () => removeCategory(catEditIdInput.value);
  document.getElementById("categoryRows").onclick = event => {
    const button = event.target.closest("button[data-action]");
    if (!button) return;
    if (button.dataset.action === "edit") openCategoryModal(button.dataset.id);
    else removeCategory(button.dataset.id);
  };
  // Export Taxonomy CSV
  const exportBtn = document.getElementById("exportTaxonomyBtn");
  if (exportBtn) {
    exportBtn.addEventListener("click", () => {
      const csv = [
        ["Category", "Division", "Storefront Slug", "Live SKUs", "Top Performing Item", "30-Day GMV", "Visibility"],
        ...categories.map((c) => [c.name, c.division, c.slug, c.skus, c.topItem, c.gmv, c.visibility]),
      ]
        .map(r => r.map(cell => '"' + String(cell ?? "").replace(/^[=+@-]/, "'$&").replaceAll('"','""') + '"').join(","))
        .join("\n");

      const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
      const link = document.createElement("a");
      link.href = URL.createObjectURL(blob);
      link.download = "agrismart-taxonomy.csv";
      link.click();
      URL.revokeObjectURL(link.href);
      toast(getLang() === "ar" ? "تم تصدير ملف التصنيفات بنجاح" : "Taxonomy classifications exported as CSV");
    });
  }

  // =========================================================================
  // Room Collections Grid & Modal
  // =========================================================================
  const roomGridEl = document.getElementById("roomGrid");
  const roomModal = document.getElementById("roomModal");
  const closeRoomModalBtn = document.getElementById("closeRoomModal");
  const saveRoomBtn = document.getElementById("saveRoomBtn");

  const roomEditIdInput = document.getElementById("roomEditId");
  const roomNameInput = document.getElementById("roomNameInput");
  const roomSubtitleInput = document.getElementById("roomSubtitleInput");
  const roomCatalogInput = document.getElementById("roomCatalogInput");
  const roomConvInput = document.getElementById("roomConvInput");
  const roomSalesInput = document.getElementById("roomSalesInput");
  const roomPositionInput = document.getElementById("roomPositionInput");
  const roomTopSkuInput = document.getElementById("roomTopSkuInput");

  // icons from the design file, one per room
  const roomIcons = {
    indoor: '<path d="M4 9l1-5h14l1 5M4 9v11h16V9M4 9h16M9 20v-6h6v6"/>',
    bedroom: '<path d="M5 19c0-8 5-13 14-14-1 9-6 14-14 14z"/><path d="M5 19l7-7"/>',
    bathroom: '<path d="M12 3s6 7 6 11a6 6 0 0 1-12 0c0-4 6-11 6-11z"/>',
    workspace: '<rect x="4" y="4" width="7" height="7" rx="2"/><rect x="13" y="4" width="7" height="7" rx="2"/><rect x="4" y="13" width="7" height="7" rx="2"/><rect x="13" y="13" width="7" height="7" rx="2"/>',
    outdoor: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.5 1.5M17.5 17.5L19 19M5 19l1.5-1.5M17.5 6.5L19 5"/>',
  };

  const renderRooms = () => {
    if (!roomGridEl) return;
    roomGridEl.innerHTML = rooms
      .map(
        (room, idx) => `
      <article data-room-id="${room.id}">
        <div class="room-head">
          <span class="room-icon"><svg viewBox="0 0 24 24" aria-hidden="true">${roomIcons[room.id] || roomIcons.indoor}</svg></span>
          <em class="room-state ${room.active ? "on" : ""}">${room.active ? "Active" : "Hidden"}</em>
        </div>
        <h3>${room.title}</h3>
        <small class="room-meta"><span>${room.catalog}</span> · <span>${room.conv}</span> <span>conversion</span></small>
        <div class="room-foot">
          <button type="button" class="room-edit-btn" data-room-id="${room.id}" aria-label="Edit Room">Edit</button>
          <i class="toggle ${room.active ? "on" : ""}" data-room-id="${room.id}" title="Home Feed Status"></i>
        </div>
      </article>
    `,
      )
      .join("");
  };

  const openRoomModal = (roomId) => {
    if (!roomModal) return;
    const room = rooms.find((r) => r.id === roomId);
    if (!room) return;

    roomEditIdInput.value = room.id;
    roomNameInput.value = room.title;
    roomSubtitleInput.value = room.subtitle || "";
    roomCatalogInput.value = room.catalog;
    roomConvInput.value = room.conv;
    roomSalesInput.value = room.sales;
    roomPositionInput.value = room.position || "";
    roomTopSkuInput.value = room.topSku;

    roomModal.removeAttribute("hidden");
    roomModal.hidden = false;
    roomModal.style.display = "grid";
    roomNameInput.focus();
  };

  const closeRoomModal = () => {
    if (roomModal) {
      roomModal.setAttribute("hidden", "");
      roomModal.hidden = true;
      roomModal.style.display = "none";
    }
  };

  if (closeRoomModalBtn) {
    closeRoomModalBtn.addEventListener("click", closeRoomModal);
  }
  if (roomModal) {
    roomModal.addEventListener("click", (e) => {
      if (e.target === roomModal) closeRoomModal();
    });
  }

  if (saveRoomBtn) {
    saveRoomBtn.addEventListener("click", () => {
      const id = roomEditIdInput.value;
      const idx = rooms.findIndex((r) => r.id === id);
      if (idx === -1) return;

      rooms[idx].title = roomNameInput.value.trim() || rooms[idx].title;
      rooms[idx].subtitle = roomSubtitleInput.value.trim();
      rooms[idx].catalog = roomCatalogInput.value.trim() || rooms[idx].catalog;
      rooms[idx].conv = roomConvInput.value.trim() || rooms[idx].conv;
      rooms[idx].sales = roomSalesInput.value.trim() || rooms[idx].sales;
      rooms[idx].position = roomPositionInput.value.trim() || rooms[idx].position;
      rooms[idx].topSku = roomTopSkuInput.value.trim() || rooms[idx].topSku;

      saveStoredList(ROOMS_KEY, rooms);
      closeRoomModal();
      renderRooms();
      toast(`Room "${rooms[idx].title}" updated.`);
    });
  }

  // Room grid delegation for edit button and toggle
  if (roomGridEl) {
    roomGridEl.addEventListener("click", (e) => {
      const editBtn = e.target.closest(".room-edit-btn");
      const toggle = e.target.closest(".toggle");

      if (editBtn) {
        openRoomModal(editBtn.dataset.roomId);
      } else if (toggle) {
        const id = toggle.dataset.roomId;
        const room = rooms.find((r) => r.id === id);
        if (room) {
          room.active = !room.active;
          saveStoredList(ROOMS_KEY, rooms);
          toggle.classList.toggle("on", room.active);
          const state = toggle.closest("article").querySelector(".room-state");
          state.textContent = room.active ? "Active" : "Hidden";
          state.classList.toggle("on", room.active);
          updateMetrics();
          toast(
            room.active
              ? `Room "${room.title}" activated on home feed.`
              : `Room "${room.title}" hidden from home feed.`,
          );
        }
      }
    });
  }

  // Reorder Storefront button (Cycles room positions)
  const reorderRoomsBtn = document.getElementById("reorderRoomsBtn");
  if (reorderRoomsBtn) {
    reorderRoomsBtn.addEventListener("click", () => {
      // Shift rooms array
      const first = rooms.shift();
      rooms.push(first);
      rooms.forEach((r, idx) => {
        r.position = `Position #${idx + 1}`;
      });
      saveStoredList(ROOMS_KEY, rooms);
      renderRooms();
      toast(getLang() === "ar" ? "تم تحديث ترتيب العرض في واجهة المتجر بنجاح" : "Storefront layout order updated.");
    });
  }

  // =========================================================================
  // Promotional Campaign Banners & Modal
  // =========================================================================
  const campaignGridEl = document.getElementById("campaignGrid");
  const campaignModal = document.getElementById("campaignModal");
  const closeCampaignModalBtn = document.getElementById("closeCampaignModal");
  const saveCampaignBtn = document.getElementById("saveCampaignBtn");
  const newBannerBtn = document.getElementById("newBannerBtn");

  const campEditIdInput = document.getElementById("campaignEditId");
  const campTitleInput = document.getElementById("campTitleInput");
  const campBadgeInput = document.getElementById("campBadgeInput");
  const campSubtitleInput = document.getElementById("campSubtitleInput");
  const campExtraInput = document.getElementById("campExtraInput");
  const campTimerInput = document.getElementById("campTimerInput");
  const campStatusSelect = document.getElementById("campStatusSelect");

  const formatTimer = (seconds) => {
    const h = String(Math.floor(seconds / 3600)).padStart(2, "0");
    const m = String(Math.floor((seconds % 3600) / 60)).padStart(2, "0");
    const s = String(seconds % 60).padStart(2, "0");
    return `${h}　:　${m}　:　${s}`;
  };

  const renderCampaigns = () => {
    if (!campaignGridEl) return;
    campaignGridEl.innerHTML = campaigns
      .map((camp) => {
        const isLive = camp.status === "Live";
        const hasTimer = camp.timerSeconds > 0;

        return `
        <article data-camp-id="${camp.id}">
          <span style="${isLive ? "" : "background:#fed7aa; color:#c2410c;"}">${isLive ? "Live on Storefront" : "Paused"}</span>
          <small>${camp.slotType || "Promo Banner"}</small>
          <div class="${hasTimer ? "countdown" : ""}">
            <b>${camp.badge}</b>
            <h3>${camp.title}</h3>
            ${
              hasTimer
                ? `<strong id="timerDisplay_${camp.id}">${formatTimer(camp.timerSeconds)}</strong>`
                : `<p>${camp.subtitle || ""}</p><button class="banner-action-link">Shop now →</button>`
            }
          </div>
          <p>
            ${camp.target}<br />Clicks/Usage: <b>${camp.clicks}</b>
          </p>
          <footer>
            <button class="camp-edit-btn" data-camp-id="${camp.id}">Edit Content</button>
            <button class="camp-pause-btn" data-camp-id="${camp.id}">${isLive ? "Pause" : "Resume"}</button>
          </footer>
        </article>
      `;
      })
      .join("");
  };

  // Ticking countdown timer
  setInterval(() => {
    campaigns.forEach((camp) => {
      if (camp.status === "Live" && camp.timerSeconds > 0) {
        camp.timerSeconds--;
        const el = document.getElementById(`timerDisplay_${camp.id}`);
        if (el) el.textContent = formatTimer(camp.timerSeconds);
      }
    });
  }, 1000);

  const openCampaignModal = (campId = null) => {
    if (!campaignModal) return;
    if (campId) {
      const camp = campaigns.find((c) => c.id === campId);
      if (!camp) return;
      campEditIdInput.value = camp.id;
      campTitleInput.value = camp.title;
      campBadgeInput.value = camp.badge;
      campSubtitleInput.value = camp.subtitle || "";
      campExtraInput.value = camp.target;
      campTimerInput.value = camp.timerSeconds ? formatTimer(camp.timerSeconds).replace(/　:　/g, ":") : "00:00:00";
      campStatusSelect.value = camp.status;
    } else {
      campEditIdInput.value = "";
      campTitleInput.value = "New Seasonal Green Offer";
      campBadgeInput.value = "30% OFF";
      campSubtitleInput.value = "Valid for next 7 days";
      campExtraInput.value = "Target Collection: Rare Tropicals";
      campTimerInput.value = "12:00:00";
      campStatusSelect.value = "Live";
    }
    campaignModal.removeAttribute("hidden");
    campaignModal.hidden = false;
    campaignModal.style.display = "grid";
    campTitleInput.focus();
  };

  const closeCampaignModal = () => {
    if (campaignModal) {
      campaignModal.setAttribute("hidden", "");
      campaignModal.hidden = true;
      campaignModal.style.display = "none";
    }
  };

  if (closeCampaignModalBtn) {
    closeCampaignModalBtn.addEventListener("click", closeCampaignModal);
  }
  if (campaignModal) {
    campaignModal.addEventListener("click", (e) => {
      if (e.target === campaignModal) closeCampaignModal();
    });
  }

  if (newBannerBtn) {
    newBannerBtn.addEventListener("click", () => openCampaignModal(null));
  }

  if (saveCampaignBtn) {
    saveCampaignBtn.addEventListener("click", () => {
      const id = campEditIdInput.value;
      const title = campTitleInput.value.trim() || "New Campaign";
      const badge = campBadgeInput.value.trim() || "Special Offer";
      const subtitle = campSubtitleInput.value.trim();
      const target = campExtraInput.value.trim() || "Target: Featured Plants";
      const status = campStatusSelect.value;

      // Parse timer
      let timerSeconds = 0;
      const timerStr = campTimerInput.value.trim();
      if (timerStr && timerStr.includes(":")) {
        const parts = timerStr.split(":").map(Number);
        if (parts.length === 3) timerSeconds = parts[0] * 3600 + parts[1] * 60 + parts[2];
        else if (parts.length === 2) timerSeconds = parts[0] * 60 + parts[1];
      }

      if (id) {
        const idx = campaigns.findIndex((c) => c.id === id);
        if (idx !== -1) {
          campaigns[idx] = {
            ...campaigns[idx],
            title,
            badge,
            subtitle,
            target,
            status,
            timerSeconds,
          };
          saveStoredList(CAMPAIGNS_KEY, campaigns);
          toast(`Campaign "${title}" updated.`);
        }
      } else {
        const newCamp = {
          id: `camp_${Date.now()}`,
          title,
          badge,
          subtitle,
          target,
          status,
          timerSeconds,
          clicks: "0 clicks",
          slotType: "Promo Banner",
        };
        campaigns.push(newCamp);
        saveStoredList(CAMPAIGNS_KEY, campaigns);
        toast(`New campaign slot "${title}" created.`);
      }

      closeCampaignModal();
      updateMetrics();
      renderCampaigns();
    });
  }

  if (campaignGridEl) {
    campaignGridEl.addEventListener("click", (e) => {
      const editBtn = e.target.closest(".camp-edit-btn");
      const pauseBtn = e.target.closest(".camp-pause-btn");

      if (editBtn) {
        openCampaignModal(editBtn.dataset.campId);
      } else if (pauseBtn) {
        const id = pauseBtn.dataset.campId;
        const camp = campaigns.find((c) => c.id === id);
        if (camp) {
          camp.status = camp.status === "Live" ? "Paused" : "Live";
          saveStoredList(CAMPAIGNS_KEY, campaigns);
          updateMetrics();
          renderCampaigns();
          toast(camp.status === "Live" ? `Campaign "${camp.title}" resumed.` : `Campaign "${camp.title}" paused.`);
        }
      }
    });
  }


  // Initial renders
  updateMetrics();
  renderRooms();
  refresh().catch(e => { document.getElementById("taxonomyCountText").textContent = e.message; toast(e.message); });
  renderCampaigns();
});
