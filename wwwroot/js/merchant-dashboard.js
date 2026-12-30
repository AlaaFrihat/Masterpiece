/**
 * Agrismart - Merchant & Nursery Dashboard Script
 */

(() => {
  const SESSION_KEY = "agrismartSession";



  const isArabic = () => document.documentElement.lang === "ar";





  let catalog = [];
  const getProducts = () => catalog;
  const escapeText = text => String(text ?? "").replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll('"',"&quot;");
  const endpoint = "/api/merchant/products";
  async function loadCatalog() {
    const res = await fetch(endpoint);
    if (!res.ok) throw new Error("Sign in with your merchant account to manage products.");
    catalog = await res.json();
    window.dispatchEvent(new CustomEvent("agrismart:products-loaded",{detail:catalog}));
  }

  async function saveProducts(products) {
    const changed = products.find(p => !catalog.includes(p));
    const old = changed ? catalog.find(p => p.id === changed.id) : catalog.find(p => !products.includes(p));
    try {
      const res = await fetch(endpoint + (old ? "/" + old.id.slice(3) : ""), {
        method: !changed ? "DELETE" : old ? "PUT" : "POST",
        headers: {"Content-Type":"application/json"},
        body: changed ? JSON.stringify({...changed, previousStock:old?.stock}) : undefined
      });
      if (!res.ok) throw new Error(res.headers.get("content-type")?.includes("text/plain") ? await res.text() : "Unable to save product.");
      await loadCatalog();
      window.dispatchEvent(new Event("agrismart:merchant-products-change"));
      return true;
    } catch (e) { showToast(e.message,true); return false; }
  }



  function showToast(message, isError = false) {
    let toast = document.getElementById("merchantToast");
    if (!toast) {
      toast = document.createElement("div");
      toast.id = "merchantToast";
      toast.style.cssText =
        "position:fixed;bottom:24px;inset-inline-end:24px;padding:12px 20px;border-radius:12px;background:#17231c;color:#fff;font-weight:600;font-size:0.92rem;box-shadow:0 8px 24px rgba(0,0,0,0.2);z-index:9999;transition:all 0.3s ease;opacity:0;transform:translateY(10px);pointer-events:none;";
      document.body.appendChild(toast);
    }
    toast.textContent = message;
    toast.style.background = isError ? "#dc2626" : "#10b951";
    toast.style.opacity = "1";
    toast.style.transform = "translateY(0)";
    setTimeout(() => {
      toast.style.opacity = "0";
      toast.style.transform = "translateY(10px)";
    }, 2800);
  }

  document.addEventListener("DOMContentLoaded", () => {
    // Check authentication
    const session = (() => {
      try {
        return JSON.parse(localStorage.getItem(SESSION_KEY) || "null");
      } catch {
        return null;
      }
    })();

    if (!session) {
      const isSub = location.pathname.includes("/merchant/");
      location.replace(isSub ? "../auth/login.html?required=1" : "auth/login.html?required=1");
      return;
    }

    // Populate Merchant Hero Info
    const storeNameEl = document.getElementById("storeHeroName");
    const storeCityEl = document.getElementById("storeHeroCity");
    const storePhoneEl = document.getElementById("storeHeroPhone");
    const storeInitialEl = document.getElementById("storeHeroInitial");
    const topStripStoreName = document.getElementById("topStripStoreName");

    let merchantAccount=null;
    window.addEventListener("agrismart:merchant-account",e=>{
      merchantAccount=e.detail;updateHeroInfo();
    });
    function updateHeroInfo() {
      const businessName=merchantAccount?.businessName || session.businessName || session.name || "";
      if(storePhoneEl)storePhoneEl.textContent=merchantAccount?.phone || session.phone || "";

      if (storeNameEl) storeNameEl.textContent = businessName;
      if (storeInitialEl)
        storeInitialEl.textContent = businessName.charAt(0).toUpperCase();
      if (topStripStoreName) topStripStoreName.textContent = businessName;

      if (storeCityEl) {
        storeCityEl.textContent=merchantAccount?.city || "";
      }
    }

    updateHeroInfo();

    // Tab switching
    const tabButtons = document.querySelectorAll(".merchant-tab-btn");
    const tabPanels = document.querySelectorAll(".merchant-panel");

    tabButtons.forEach((btn) => {
      btn.addEventListener("click", () => {
        const target = btn.dataset.tab;
        tabButtons.forEach((b) => b.classList.remove("is-active"));
        tabPanels.forEach((p) => p.classList.remove("is-active"));

        btn.classList.add("is-active");
        const panel = document.getElementById(`panel-${target}`);
        if (panel) panel.classList.add("is-active");
      });
    });

    const categoryLabels = {};
    const addCategory = document.getElementById("newProductCategory");
    const editCategory = document.getElementById("editProductCategory");
    const filterCategory = document.getElementById("productCategoryFilter");
    addCategory.replaceChildren();
    editCategory.replaceChildren();
    filterCategory.replaceChildren(new Option(isArabic() ? "كل التصنيفات" : "All categories","all"));
    async function initCatalog() {
      const response = await fetch("/api/categories");
      if (!response.ok) throw new Error("Unable to load categories.");
      const categories = await response.json();
      await loadCatalog();
      for (const c of categories) {
        categoryLabels[c.id] = {en:c.name, ar:c.nameAr || c.name};
        for (const select of [filterCategory,addCategory,editCategory])
          select.add(new Option(isArabic() && c.nameAr ? c.nameAr : c.name, c.id));
      }
      for (const p of catalog) {
        if (categoryLabels[p.category]) continue;
        const label = p.categoryName + " (Hidden)";
        categoryLabels[p.category] = {en:label,ar:label};
        filterCategory.add(new Option(label,p.category));
        const option = new Option(label,p.category);
        option.disabled = true;
        editCategory.add(option);
      }
      renderProductList();
    }

    // ── Render Products ──
    function renderProductList() {
      const products = getProducts();
      const tbody = document.getElementById("productsTableBody");
      const searchVal = (
        document.getElementById("productSearchInput")?.value || ""
      )
        .trim()
        .toLowerCase();
      const catVal =
        document.getElementById("productCategoryFilter")?.value || "all";
      const stockVal =
        document.getElementById("productStockFilter")?.value || "all";

      if (!tbody) return;

      const filtered = products.filter((p) => {
        const matchSearch =
          !searchVal ||
          p.name.toLowerCase().includes(searchVal) ||
          p.botanical.toLowerCase().includes(searchVal);
        const matchCat = catVal === "all" || p.category === catVal;
        const matchStock = stockVal === "all" || p.status === stockVal;
        return matchSearch && matchCat && matchStock;
      });

      // Update KPI
      const kpiProducts = document.getElementById("kpiTotalProducts");
      if (kpiProducts) kpiProducts.textContent = products.length;

      const badgeCount = document.getElementById("badgeInventoryCount");
      if (badgeCount) badgeCount.textContent = products.length;

      if (!filtered.length) {
        tbody.innerHTML = `
          <tr>
            <td colspan="7" style="text-align:center;padding:2.5rem;color:var(--m-text-muted);">
              ${isArabic() ? "لا توجد نباتات أو منتجات تطابق البحث." : "No plants or products match your search."}
            </td>
          </tr>`;
        return;
      }

      tbody.innerHTML = filtered
        .map((product) => {
          const isOutOfStock =
            product.status === "out-of-stock" || product.stock <= 0;
          const isLow = product.stock > 0 && product.stock <= 5;
          const badgeClass = isOutOfStock
            ? "is-out"
            : isLow
              ? "is-low"
              : "is-instock";
          const badgeText = isOutOfStock
            ? isArabic()
              ? "نفد المخزون"
              : "Out of Stock"
            : isLow
              ? isArabic()
                ? "مخزون منخفض"
                : "Low Stock"
              : isArabic()
                ? "متوفر"
                : "In Stock";

          const catLabel = categoryLabels[product.category]
            ? isArabic()
              ? categoryLabels[product.category].ar
              : categoryLabels[product.category].en
            : product.category;
          const pName =
            isArabic() && product.nameAr ? product.nameAr : product.name;
          const unitsText = isArabic() ? "وحدة" : "units";

          const hasSale =
            product.salePrice &&
            Number(product.salePrice) < Number(product.price);

          return `
          <tr data-product-id="${product.id}">
            <td>
              <div class="product-cell">
                <img class="product-thumb" src="${escapeText(product.image)}" alt="${escapeText(pName)}">
                <div class="product-info-col">
                  <span class="product-name">${escapeText(pName)}</span>
                  <span class="product-subtitle">${escapeText(product.botanical)}</span>
                </div>
              </div>
            </td>
            <td><span class="category-tag">${escapeText(catLabel)}</span></td>
            <td>
              ${
                hasSale
                  ? `
                <span style="text-decoration:line-through;color:var(--m-text-muted);font-size:0.85rem;">$${Number(product.price).toFixed(2)}</span>
                <strong style="color:#b91c1c;margin-inline-start:4px;">$${Number(product.salePrice).toFixed(2)}</strong>
                <span class="sale-badge">% Sale</span>
              `
                  : `
                <strong>$${Number(product.price).toFixed(2)}</strong>
              `
              }
            </td>
            <td><span style="color:var(--m-text-muted);">$${Number(product.wholesalePrice).toFixed(2)}</span></td>
            <td>
              <div class="stock-qty-cell">
                <button type="button" class="btn-stock-step" data-action="step-stock" data-step="-1" data-id="${product.id}" title="${isArabic() ? "إنقاص الكمية" : "Decrease stock"}">−</button>
                <span class="stock-qty-num">${product.stock}</span>
                <button type="button" class="btn-stock-step" data-action="step-stock" data-step="1" data-id="${product.id}" title="${isArabic() ? "زيادة الكمية" : "Increase stock"}">+</button>
              </div>
              <small style="display:block;color:var(--m-text-muted);font-size:0.75rem;margin-top:2px;">${unitsText}</small>
            </td>
            <td>
              <span class="stock-badge ${badgeClass}">${badgeText}</span>
            </td>
            <td>
              <div class="row-actions">
                <button class="btn-icon-sm is-edit" data-action="edit" data-id="${product.id}" title="${isArabic() ? "تعديل بيانات المنتج" : "Edit Product"}">
                  <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m15 5 4 4M4 20l4.5-1 11-11a2.12 2.12 0 0 0-3-3l-11 11L4 20Z"/></svg>
                </button>
                <button class="btn-icon-sm" data-action="toggle-stock" data-id="${product.id}" title="${isArabic() ? "تبديل التوفر" : "Toggle In-Stock"}">
                  ${isOutOfStock ? '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M8 12h8"/></svg>' : '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="m8.5 12 2.3 2.3 4.8-5"/></svg>'}
                </button>
                <button class="btn-icon-sm is-delete" data-action="delete" data-id="${product.id}" title="${isArabic() ? "حذف" : "Delete"}">
                  <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M10 11v6m4-6v6M6 7l1 13h10l1-13M9 7V4h6v3"/></svg>
                </button>
              </div>
            </td>
          </tr>
        `;
        })
        .join("");
    }

    initCatalog().catch(e => showToast(e.message,true));

    // Filters & Search handlers
    document
      .getElementById("productSearchInput")
      ?.addEventListener("input", renderProductList);
    document
      .getElementById("productCategoryFilter")
      ?.addEventListener("change", renderProductList);
    document
      .getElementById("productStockFilter")
      ?.addEventListener("change", renderProductList);

    // Products table actions (Stock stepper, Stock toggle, Edit & Delete)
    document
      .getElementById("productsTableBody")
      ?.addEventListener("click", async (event) => {
        const target = event.target.closest("button");
        if (!target) return;

        const action = target.dataset.action;
        const id = target.dataset.id;
        let products = getProducts();

        if (action === "step-stock") {
          const step = parseInt(target.dataset.step, 10) || 0;
          products = products.map((p) => {
            if (p.id === id) {
              const nextStock = Math.max(0, (p.stock || 0) + step);
              const nextStatus = nextStock > 0 ? "in-stock" : "out-of-stock";
              return { ...p, stock: nextStock, status: nextStatus };
            }
            return p;
          });
          if (!await saveProducts(products)) return;
          renderProductList();
          showToast(
            isArabic() ? "تم تحديث كمية المخزون" : "Stock quantity updated",
          );
        }

        if (action === "edit") {
          const prod = products.find((p) => p.id === id);
          if (prod) openEditProductModal(prod);
        }

        if (action === "toggle-stock") {
          products = products.map((p) => {
            if (p.id === id) {
              const nextStatus =
                p.status === "out-of-stock" ? "in-stock" : "out-of-stock";
              return { ...p, status: nextStatus, stock: nextStatus === "in-stock" ? Math.max(1,p.stock) : p.stock };
            }
            return p;
          });
          if (!await saveProducts(products)) return;
          renderProductList();
          showToast(
            isArabic()
              ? "تم تحديث حالة توفر المنتج"
              : "Product availability updated",
          );
        }

        if (action === "delete") {
          if (
            confirm(
              isArabic()
                ? "هل أنت متأكد من حذف هذا المنتج؟"
                : "Are you sure you want to delete this plant?",
            )
          ) {
            products = products.filter((p) => p.id !== id);
            if (!await saveProducts(products)) return;
            renderProductList();
            showToast(
              isArabic()
                ? "تم حذف المنتج من قائمتك"
                : "Product removed from your list",
            );
          }
        }
      });



    // ── Modal: Edit Existing Plant / Product ──
    const editModal = document.getElementById("editProductModal");
    const closeEditBtn = document.getElementById("closeEditProductBtn");
    const cancelEditBtn = document.getElementById("cancelEditProductBtn");
    const editForm = document.getElementById("editProductForm");

    function openEditProductModal(product) {
      if (!editModal) return;
      document.getElementById("editProductId").value = product.id;
      document.getElementById("editProductName").value = product.name || "";
      document.getElementById("editProductNameAr").value = product.nameAr || "";
      document.getElementById("editProductBotanical").value =
        product.botanical || "";
      document.getElementById("editProductCategory").value =
        product.category || "indoor";
      document.getElementById("editProductStock").value = product.stock || 0;
      document.getElementById("editProductPrice").value = product.price || 0;
      document.getElementById("editProductSalePrice").value =
        product.salePrice || "";
      document.getElementById("editProductWholesale").value =
        product.wholesalePrice || product.price * 0.75;
      document.getElementById("editProductTraits").value = product.traits || "";
      document.getElementById("editProductImage").value = product.image || "";

      editModal.classList.add("is-open");
    }

    function closeEditModal() {
      if (editModal) editModal.classList.remove("is-open");
    }

    closeEditBtn?.addEventListener("click", closeEditModal);
    cancelEditBtn?.addEventListener("click", closeEditModal);

    editForm?.addEventListener("submit", async (event) => {
      event.preventDefault();
      const id = document.getElementById("editProductId").value;
      const name = document.getElementById("editProductName").value.trim();
      const nameAr = document.getElementById("editProductNameAr").value.trim();
      const botanical = document
        .getElementById("editProductBotanical")
        .value.trim();
      const category = document.getElementById("editProductCategory").value;
      const stock =
        parseInt(document.getElementById("editProductStock").value, 10) || 0;
      const price =
        parseFloat(document.getElementById("editProductPrice").value) || 0;
      const saleVal = document
        .getElementById("editProductSalePrice")
        .value.trim();
      const salePrice = saleVal ? parseFloat(saleVal) : null;
      const wholesalePrice =
        parseFloat(document.getElementById("editProductWholesale").value) ||
        price * 0.75;
      const traits = document.getElementById("editProductTraits").value.trim();
      const image = document.getElementById("editProductImage").value.trim();

      let products = getProducts();
      products = products.map((p) => {
        if (p.id === id) {
          return {
            ...p,
            name,
            nameAr: nameAr || p.nameAr,
            botanical,
            category,
            stock,
            price,
            salePrice,
            wholesalePrice,
            traits,
            image,
            status: stock > 0 ? "in-stock" : "out-of-stock",
          };
        }
        return p;
      });

      if (!await saveProducts(products)) return;
      renderProductList();
      closeEditModal();
      showToast(
        isArabic()
          ? `تم تعديل بيانات ${name} بنجاح!`
          : `✓ ${name} updated successfully!`,
      );
    });



    // ── Modal: Interactive B2B Wholesale Sourcing ──
    const wsModal = document.getElementById("wholesaleOrderModal");
    const closeWsBtn = document.getElementById("closeWholesaleBtn");
    const cancelWsBtn = document.getElementById("cancelWholesaleBtn");
    const wsForm = document.getElementById("wholesaleOrderForm");
    const wsQtyInput = document.getElementById("wsOrderQuantity");
    const wsTotalCost = document.getElementById("wsTotalCostDisplay");

    function updateWholesaleTotal() {
      const unit =
        parseFloat(document.getElementById("wsUnitPrice").value) || 0;
      const qty = parseInt(wsQtyInput.value, 10) || 1;
      const total = unit * qty;
      if (wsTotalCost) wsTotalCost.textContent = `$${total.toFixed(2)}`;
    }

    wsQtyInput?.addEventListener("input", updateWholesaleTotal);

    function openWholesaleModal(title, price, img, moq) {
      if (!wsModal) return;
      document.getElementById("wsItemTitle").value = title;
      document.getElementById("wsUnitPrice").value = price;
      document.getElementById("wsItemName").textContent = title;
      document.getElementById("wsPriceDisplay").textContent =
        `$${price.toFixed(2)}`;
      document.getElementById("wsMoqText").textContent = moq || "";
      document.getElementById("wsItemImg").src =
        img ||
        "https://images.unsplash.com/photo-1585320806297-9794b3e4eeae?w=500&auto=format&fit=crop&q=80";
      if (wsQtyInput) wsQtyInput.value = 2;
      updateWholesaleTotal();
      wsModal.classList.add("is-open");
    }

    function closeWholesaleModal() {
      if (wsModal) wsModal.classList.remove("is-open");
    }

    closeWsBtn?.addEventListener("click", closeWholesaleModal);
    cancelWsBtn?.addEventListener("click", closeWholesaleModal);

    wsForm?.addEventListener("submit", (event) => {
      event.preventDefault();
      const title = document.getElementById("wsItemTitle").value;
      const unit =
        parseFloat(document.getElementById("wsUnitPrice").value) || 0;
      const qty = parseInt(wsQtyInput.value, 10) || 2;
      const dest = document.getElementById("wsDeliveryAddress").value;
      const method = document.getElementById("wsPaymentMethod").value;
      const total = unit * qty;

      const wsOrders = JSON.parse(
        localStorage.getItem("agrismartWholesaleOrders") || "[]",
      );
      wsOrders.unshift({
        id: `WS-${Date.now().toString(36).toUpperCase()}`,
        item: title,
        qty,
        total,
        dest,
        method,
        date: new Date().toLocaleDateString(),
      });
      localStorage.setItem(
        "agrismartWholesaleOrders",
        JSON.stringify(wsOrders),
      );

      closeWholesaleModal();
      showToast(
        isArabic()
          ? `🚜 تم تأكيد طلب الجملة لـ ${qty}× ${title} بقيمة $${total.toFixed(2)}!`
          : `🚜 B2B Wholesale batch for ${qty}× ${title} confirmed ($${total.toFixed(2)})!`,
      );
    });

    // Wire click on wholesale cards
    document.querySelectorAll(".wholesale-card").forEach((card) => {
      const btn = card.querySelector(".btn-order-wholesale");
      if (!btn) return;
      btn.addEventListener("click", () => {
        const title =
          card.querySelector(".wholesale-card__title")?.textContent ||
          btn.dataset.item;
        const priceText =
          card.querySelector(".wholesale-price")?.textContent || "$34.00";
        const price = parseFloat(priceText.replace(/[^0-9.]/g, "")) || 34.0;
        const img = card.querySelector(".wholesale-card__img")?.src;
        const moq = card.querySelector(".wholesale-moq")?.textContent;
        openWholesaleModal(title, price, img, moq);
      });
    });

    // ── Add Product Modal ──
    const modal = document.getElementById("addProductModal");
    const openModalBtn = document.getElementById("openAddProductBtn");
    const closeModalBtn = document.getElementById("closeAddProductBtn");
    const cancelModalBtn = document.getElementById("cancelAddProductBtn");
    const addProductForm = document.getElementById("addProductForm");

    function openModal() {
      if (modal) modal.classList.add("is-open");
    }
    function closeModal() {
      if (modal) modal.classList.remove("is-open");
    }

    openModalBtn?.addEventListener("click", openModal);
    closeModalBtn?.addEventListener("click", closeModal);
    cancelModalBtn?.addEventListener("click", closeModal);

    // Preset Image selection in modal
    const presetImages = document.querySelectorAll(".preset-thumb");
    const imageUrlInput = document.getElementById("newProductImage");

    presetImages.forEach((img) => {
      img.addEventListener("click", () => {
        presetImages.forEach((i) => i.classList.remove("is-selected"));
        img.classList.add("is-selected");
        if (imageUrlInput) imageUrlInput.value = img.src;
      });
    });
    addProductForm?.addEventListener("submit", async (event) => {
      event.preventDefault();
      const name = document.getElementById("newProductName").value.trim();
      const botanical =
        document.getElementById("newProductBotanical").value.trim() ||
        "Botanical Specimen";
      const category = document.getElementById("newProductCategory").value;
      const price =
        parseFloat(document.getElementById("newProductPrice").value) || 25.0;
      const wholesalePrice =
        parseFloat(document.getElementById("newProductWholesale").value) ||
        price * 0.75;
      const stock =
        parseInt(document.getElementById("newProductStock").value, 10) || 0;
      const image =
        document.getElementById("newProductImage").value.trim() ||
        "https://images.unsplash.com/photo-1545241047-6083a3684587?w=500&auto=format&fit=crop&q=80";
      const traits =
        document.getElementById("newProductTraits").value.trim() ||
        "Indoor Friendly · Moderate Light";

      const newProduct = {
        id: "merch_" + Date.now(),
        name,
        botanical,
        category,
        price,
        wholesalePrice,
        stock,
        status: stock > 0 ? "in-stock" : "out-of-stock",
        image,
        traits,
        sold: 0,
      };

      if (!await saveProducts([newProduct, ...catalog])) return;

      addProductForm.reset();
      closeModal();
      renderProductList();
      showToast(
        isArabic()
          ? `تمت إضافة ${name} إلى متجرك بنجاح!`
          : `🌿 ${name} added to your catalog!`,
      );
    });

    // ── Bi-directional Language Switcher Listener ──
    const handleLanguageChange = () => {
      updateHeroInfo();
      for (const select of [filterCategory,addCategory,editCategory]) {
        for (const option of select.options) {
          const label = categoryLabels[option.value];
          if (label) option.textContent = isArabic() ? label.ar : label.en;
        }
      }
      renderProductList();

    };
    window.addEventListener("agrismart:languagechange", handleLanguageChange);
    document.addEventListener("agrismart:languagechange", handleLanguageChange);
  // ══════════════════════════════════════════════════════════
  // ── MERCHANT CUSTOMER COUPONS MODULE ──
  // ══════════════════════════════════════════════════════════
  const merchantCouponsTableBody = document.getElementById("merchantCouponsTableBody");
  const merchantCouponModal = document.getElementById("merchantCouponModal");
  const merchantCouponRedemptionsModal = document.getElementById("merchantCouponRedemptionsModal");
  const merchantCouponRedemptionsBody = document.getElementById("merchantCouponRedemptionsBody");
  const merchantCouponRedemptionsCode = document.getElementById("merchantCouponRedemptionsCode");
  const merchantCouponRedemptionsEmpty = document.getElementById("merchantCouponRedemptionsEmpty");
  const merchantCouponRedemptionsTableWrap = document.getElementById("merchantCouponRedemptionsTableWrap");
  const merchantCouponForm = document.getElementById("merchantCouponForm");
  const merchantCouponSearchInput = document.getElementById("merchantCouponSearchInput");
  const merchantCouponStatusFilter = document.getElementById("merchantCouponStatusFilter");
  const merchantCouponUserSelect = document.getElementById("merchantCouponUserSelect");
  const merchantCouponTargetType = document.getElementById("merchantCouponTargetType");
  const merchantCouponUserSelectGroup = document.getElementById("merchantCouponUserSelectGroup");
  const merchantCustomEmailWrap = document.getElementById("merchantCustomEmailWrap");
  const merchantCouponCustomEmail = document.getElementById("merchantCouponCustomEmail");
  const merchantCouponCode = document.getElementById("merchantCouponCode");
  const merchantCouponType = document.getElementById("merchantCouponType");
  const merchantCouponValue = document.getElementById("merchantCouponValue");
  const merchantCouponValueLabel = document.getElementById("merchantCouponValueLabel");
  const merchantCouponExpiry = document.getElementById("merchantCouponExpiry");
  const btnMerchantGenCode = document.getElementById("btnMerchantGenCode");

  const escapeCouponHtml = (value) => String(value ?? "").replace(/[&<>"']/g, (char) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
  })[char]);

  function getMerchantStoreName() {
    let session = null;
    try { session = JSON.parse(localStorage.getItem("agrismartSession") || "null"); } catch { /* ignore */ }
    const businessName = String(session?.businessName || "").trim();
    if (businessName && businessName !== "مشتل الروابي النباتي" && businessName !== "Al-Rawabi Botanical Nursery") return businessName;
    return "Al-Rawabi Botanical Nursery";
  }

  function getMerchantOwnerId() {
    try { return String(JSON.parse(localStorage.getItem("agrismartSession") || "null")?.email || "").trim().toLowerCase(); }
    catch { return ""; }
  }

  const badgeCouponsCount = document.getElementById("badgeCouponsCount");
  const merchantKpiActiveCoupons = document.getElementById("merchantKpiActiveCoupons");
  const merchantKpiTargetedCoupons = document.getElementById("merchantKpiTargetedCoupons");
  const merchantKpiDiscountGiven = document.getElementById("merchantKpiDiscountGiven");

  // Populate Customer List for Merchant
  function populateMerchantCustomerOptions(selectedEmail = "") {
    if (!merchantCouponUserSelect) return;
    merchantCouponUserSelect.innerHTML = "";

    const userList = [];

    try {
      const stored = JSON.parse(localStorage.getItem("agrismartUsers") || "[]");
      if (Array.isArray(stored)) {
        stored.forEach((u) => {
          const accountType = String(u.accountType || "personal").toLowerCase();
          if (u.email && accountType === "personal" && !userList.some((x) => x.email.toLowerCase() === u.email.toLowerCase())) {
            userList.push({ name: u.name || u.email, email: u.email });
          }
        });
      }
    } catch { /* ignore */ }

    try {
      const orders = JSON.parse(localStorage.getItem("agrismartMerchantOrders") || "[]");
      if (Array.isArray(orders)) orders.forEach((order) => {
        const email = String(order.customerEmail || "").trim().toLowerCase();
        if (email && !userList.some((user) => user.email.toLowerCase() === email)) {
          userList.push({ name: order.customer || email, email });
        }
      });
    } catch { /* ignore */ }

    userList.sort((a, b) => a.name.localeCompare(b.name));
    const placeholder = document.createElement("option");
    placeholder.value = "";
    placeholder.textContent = "Choose a customer";
    placeholder.disabled = true;
    placeholder.selected = !selectedEmail;
    merchantCouponUserSelect.appendChild(placeholder);

    userList.forEach((u) => {
      const opt = document.createElement("option");
      opt.value = u.email;
      opt.textContent = `${u.name} (${u.email})`;
      opt.dataset.name = u.name;
      if (selectedEmail && u.email.toLowerCase() === selectedEmail.toLowerCase()) {
        opt.selected = true;
      }
      merchantCouponUserSelect.appendChild(opt);
    });

    const customOpt = document.createElement("option");
    customOpt.value = "__custom__";
    customOpt.textContent = "➕ Enter Other Customer Email...";
    merchantCouponUserSelect.appendChild(customOpt);
  }

  function generateMerchantCouponCode(customerName = "") {
    const storePrefix = getMerchantStoreName().split(/\s+/).slice(0, 2).join("").toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 8) || "STORE";
    let prefix = `${storePrefix}-`;
    if (customerName) {
      const first = customerName.split(" ")[0].toUpperCase().replace(/[^A-Z]/g, "");
      if (first.length >= 3) prefix = `${storePrefix}-${first}`;
    }
    const val = merchantCouponValue ? merchantCouponValue.value : "15";
    const rand = Math.random().toString(36).substring(2, 5).toUpperCase();
    return `${prefix}${val}-${rand}`;
  }

  function renderMerchantCoupons() {
    if (!merchantCouponsTableBody || !window.AgrismartCoupons) return;
    const all = window.AgrismartCoupons.getAll();
    const ownerId = getMerchantOwnerId();
    const storeCoupons = all.filter((coupon) => coupon.createdBy === "merchant" && (coupon.creatorId
      ? coupon.creatorId === ownerId
      : coupon.creatorName === getMerchantStoreName()));
    const query = merchantCouponSearchInput ? merchantCouponSearchInput.value.trim().toLowerCase() : "";
    const statusFilter = merchantCouponStatusFilter ? merchantCouponStatusFilter.value : "all";

    // Filter coupons relevant to merchant or store
    let filtered = storeCoupons.filter((c) => {
      if (statusFilter !== "all" && c.status !== statusFilter) return false;
      if (query) {
        const str = `${c.code} ${c.targetEmail || ""} ${c.targetName || ""} ${c.note || ""}`.toLowerCase();
        if (!str.includes(query)) return false;
      }
      return true;
    });

    const activeList = storeCoupons.filter((c) => c.status === "active");
    const targetedList = storeCoupons.filter((c) => c.targetType === "user");
    const discountGiven = storeCoupons.reduce((total, coupon) => total + (Array.isArray(coupon.redemptions)
      ? coupon.redemptions.reduce((sum, redemption) => sum + (Number(redemption.discountAmount) || 0), 0)
      : 0), 0);

    if (badgeCouponsCount) badgeCouponsCount.textContent = String(activeList.length);
    if (merchantKpiActiveCoupons) merchantKpiActiveCoupons.textContent = String(activeList.length);
    if (merchantKpiTargetedCoupons) merchantKpiTargetedCoupons.textContent = String(targetedList.length);
    if (merchantKpiDiscountGiven) merchantKpiDiscountGiven.textContent = `$${discountGiven.toFixed(2)}`;

    if (!filtered.length) {
      merchantCouponsTableBody.innerHTML = `<tr><td colspan="8" style="text-align:center; padding: 2.5rem 1rem; color: var(--m-text-muted);">No coupons yet. Create a coupon for one customer or all customers.</td></tr>`;
      return;
    }

    merchantCouponsTableBody.innerHTML = filtered
      .map((c) => {
        const isUser = c.targetType === "user" && c.targetEmail;
        const targetHtml = isUser
          ? `<div><strong>${escapeCouponHtml(c.targetName || c.targetEmail)}</strong><br><small style="color:var(--m-text-muted);">${escapeCouponHtml(c.targetEmail)}</small></div>`
          : `<span class="category-tag">🌐 All Store Patrons</span>`;

        const discountHtml = c.discountType === "fixed"
          ? `<strong style="color: #b45309;">$${Number(c.discountValue).toFixed(2)} OFF</strong>`
          : `<strong style="color: #00873a;">${c.discountValue}% OFF</strong>`;

        const minSpendText = c.minSpend > 0 ? `$${Number(c.minSpend).toFixed(2)}` : "None ($0)";
        const statusHtml = c.status === "active"
          ? `<span class="stock-badge in-stock">● Active</span>`
          : `<span class="stock-badge low-stock">⏸ Paused</span>`;

        return `
          <tr data-coupon-code="${escapeCouponHtml(c.code)}">
            <td>
              <div style="display:inline-flex; align-items:center; gap:6px;">
                <code style="padding: 3px 8px; border-radius: 6px; background: #f0fdf4; color: #166534; font-weight: 700; border: 1px dashed #86efac;">${escapeCouponHtml(c.code)}</code>
                <button type="button" class="btn-copy-merchant-coupon" data-code="${escapeCouponHtml(c.code)}" title="Copy code" style="border:1px solid #d1d5db; background:#fff; border-radius:4px; padding:2px 6px; cursor:pointer;">📋</button>
              </div>
            </td>
            <td>${discountHtml}</td>
            <td>${targetHtml}</td>
            <td><button type="button" class="btn-view-merchant-coupon-redemptions" data-code="${escapeCouponHtml(c.code)}" style="border:1px solid #d1e7d5;background:#f0fdf4;color:#166534;border-radius:8px;padding:6px 10px;cursor:pointer;" aria-label="View ${Array.isArray(c.redemptions) ? c.redemptions.length : 0} beneficiaries">${Array.isArray(c.redemptions) ? c.redemptions.length : 0} <span>view</span></button></td>
            <td><small>${minSpendText}</small></td>
            <td><small>${c.expiryDate || "No Expiry"}</small></td>
            <td>${statusHtml}</td>
            <td>
              <div style="display:flex; align-items:center; gap:6px;">
                <button type="button" class="btn-toggle-merchant-coupon" data-code="${escapeCouponHtml(c.code)}" title="${c.status === "active" ? "Pause coupon" : "Activate coupon"}" aria-label="${c.status === "active" ? "Pause coupon" : "Activate coupon"}">
                  ${c.status === "active" ? '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5v14M15 5v14"/></svg>' : '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m9 5 10 7-10 7V5Z"/></svg>'}
                </button>
                <button type="button" class="btn-delete-merchant-coupon" data-code="${escapeCouponHtml(c.code)}" title="Delete coupon" aria-label="Delete coupon">
                  <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M10 11v6m4-6v6M6 7l1 13h10l1-13M9 7V4h6v3"/></svg>
                </button>
              </div>
            </td>
          </tr>
        `;
      })
      .join("");
  }

  function openMerchantModal(prefillEmail = "", prefillName = "") {
    if (!merchantCouponModal) return;
    if (merchantCouponForm) merchantCouponForm.reset();
    populateMerchantCustomerOptions(prefillEmail);
    if (merchantCouponTargetType) merchantCouponTargetType.value = prefillEmail ? "user" : "all";
    const usageLimit = document.getElementById("merchantCouponUsageLimit");
    if (usageLimit && prefillEmail) usageLimit.value = "1";
    if (prefillEmail && merchantCouponUserSelect && !Array.from(merchantCouponUserSelect.options).some((option) => option.value.toLowerCase() === prefillEmail.toLowerCase())) {
      const option = document.createElement("option");
      option.value = prefillEmail;
      option.textContent = `${prefillName || prefillEmail} (${prefillEmail})`;
      option.dataset.name = prefillName || prefillEmail;
      merchantCouponUserSelect.insertBefore(option, merchantCouponUserSelect.querySelector('option[value="__custom__"]'));
      option.selected = true;
    }
    syncCouponRecipientControls();

    if (merchantCouponExpiry && !merchantCouponExpiry.value) {
      const exp = new Date(Date.now() + 30 * 86400000);
      merchantCouponExpiry.value = exp.toISOString().slice(0, 10);
    }

    if (merchantCouponCode) {
      merchantCouponCode.value = generateMerchantCouponCode(prefillName);
    }

    merchantCouponModal.classList.add("is-open");
  }

  function closeMerchantModal() {
    if (merchantCouponModal) merchantCouponModal.classList.remove("is-open");
  }

  function syncCouponRecipientControls() {
    const isUser = merchantCouponTargetType?.value === "user";
    const isCustom = isUser && merchantCouponUserSelect?.value === "__custom__";
    if (merchantCouponUserSelectGroup) merchantCouponUserSelectGroup.style.display = isUser ? "block" : "none";
    if (merchantCouponUserSelect) {
      merchantCouponUserSelect.disabled = !isUser;
      merchantCouponUserSelect.required = isUser;
    }
    if (merchantCustomEmailWrap) merchantCustomEmailWrap.style.display = isCustom ? "block" : "none";
    if (merchantCouponCustomEmail) {
      merchantCouponCustomEmail.disabled = !isCustom;
      merchantCouponCustomEmail.required = isCustom;
    }
  }

  function openCouponRedemptions(code) {
    const coupon = window.AgrismartCoupons?.get(code);
    if (!coupon || !merchantCouponRedemptionsModal) return;
    const redemptions = Array.isArray(coupon.redemptions) ? coupon.redemptions : [];
    if (merchantCouponRedemptionsCode) merchantCouponRedemptionsCode.textContent = coupon.code;
    if (merchantCouponRedemptionsBody) merchantCouponRedemptionsBody.innerHTML = redemptions.map((entry) => {
      const redeemedAt = entry.redeemedAt ? new Date(entry.redeemedAt).toLocaleString() : "—";
      return `<tr><td><strong>${escapeCouponHtml(entry.customerName || "Customer")}</strong><br><small>${escapeCouponHtml(entry.customerEmail || "Email unavailable")}</small></td><td>${escapeCouponHtml(entry.orderId || "—")}</td><td>$${(Number(entry.discountAmount) || 0).toFixed(2)}</td><td>${escapeCouponHtml(redeemedAt)}</td></tr>`;
    }).join("");
    const hasRedemptions = redemptions.length > 0;
    if (merchantCouponRedemptionsEmpty) merchantCouponRedemptionsEmpty.style.display = hasRedemptions ? "none" : "block";
    if (merchantCouponRedemptionsTableWrap) merchantCouponRedemptionsTableWrap.style.display = hasRedemptions ? "block" : "none";
    merchantCouponRedemptionsModal.classList.add("is-open");
  }

  syncCouponRecipientControls();

  // Bind Buttons
  const openMerchantCouponTopBtn = document.getElementById("openMerchantCouponTopBtn");
  if (openMerchantCouponTopBtn) {
    openMerchantCouponTopBtn.addEventListener("click", () => openMerchantModal());
  }

  const openMerchantAddCouponBtn = document.getElementById("openMerchantAddCouponBtn");
  if (openMerchantAddCouponBtn) {
    openMerchantAddCouponBtn.addEventListener("click", () => openMerchantModal());
  }

  const closeMerchantCouponBtn = document.getElementById("closeMerchantCouponBtn");
  if (closeMerchantCouponBtn) {
    closeMerchantCouponBtn.addEventListener("click", closeMerchantModal);
  }

  const cancelMerchantCouponBtn = document.getElementById("cancelMerchantCouponBtn");
  if (cancelMerchantCouponBtn) {
    cancelMerchantCouponBtn.addEventListener("click", closeMerchantModal);
  }

  if (merchantCouponModal) {
    merchantCouponModal.addEventListener("click", (e) => {
      if (e.target === merchantCouponModal) closeMerchantModal();
    });
  }

  if (merchantCouponTargetType) {
    merchantCouponTargetType.addEventListener("change", () => {
      const usageLimit = document.getElementById("merchantCouponUsageLimit");
      if (usageLimit) usageLimit.value = merchantCouponTargetType.value === "user" ? "1" : "0";
      syncCouponRecipientControls();
    });
  }

  if (merchantCouponUserSelect) {
    merchantCouponUserSelect.addEventListener("change", () => {
      syncCouponRecipientControls();
      const selOpt = merchantCouponUserSelect.selectedOptions[0];
      const custName = selOpt ? (selOpt.dataset.name || "") : "";
      if (merchantCouponCode) merchantCouponCode.value = generateMerchantCouponCode(custName);
    });
  }

  if (btnMerchantGenCode) {
    btnMerchantGenCode.addEventListener("click", () => {
      const selOpt = merchantCouponUserSelect ? merchantCouponUserSelect.selectedOptions[0] : null;
      const custName = selOpt ? (selOpt.dataset.name || "") : "";
      if (merchantCouponCode) merchantCouponCode.value = generateMerchantCouponCode(custName);
    });
  }

  if (merchantCouponType) {
    merchantCouponType.addEventListener("change", () => {
      const isFixed = merchantCouponType.value === "fixed";
      if (merchantCouponValueLabel) {
        merchantCouponValueLabel.textContent = isFixed ? "Cash Discount Amount ($)" : "Discount Rate (%)";
      }
      if (merchantCouponValue) {
        merchantCouponValue.max = isFixed ? "500" : "100";
        merchantCouponValue.value = isFixed ? "10" : "15";
      }
    });
  }

  // Form Submit
  if (merchantCouponForm) {
    merchantCouponForm.addEventListener("submit", (e) => {
      e.preventDefault();
      if (!window.AgrismartCoupons) return;

      const code = merchantCouponCode.value.trim().toUpperCase();
      const targetType = merchantCouponTargetType.value;
      let targetEmail = "";
      let targetName = "All Store Patrons";

      if (targetType === "user") {
        if (merchantCouponUserSelect.value === "__custom__") {
          targetEmail = merchantCouponCustomEmail.value.trim();
          targetName = targetEmail;
        } else {
          targetEmail = merchantCouponUserSelect.value;
          const opt = merchantCouponUserSelect.selectedOptions[0];
          targetName = opt ? (opt.dataset.name || targetEmail) : targetEmail;
        }
        if (!targetEmail) {
          showToast("Please enter a valid customer email.", true);
          return;
        }
      }

      const discountType = merchantCouponType.value;
      const discountValue = Number(merchantCouponValue.value) || 15;
      const minSpend = Number(document.getElementById("merchantCouponMinSpend").value) || 0;
      const expiryDate = merchantCouponExpiry.value;
      const usageLimit = Number.parseInt(document.getElementById("merchantCouponUsageLimit").value, 10);
      const note = document.getElementById("merchantCouponNote").value.trim();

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
        createdBy: "merchant",
        creatorId: getMerchantOwnerId(),
        creatorName: getMerchantStoreName(),
        note,
      });

      if (result.success) {
        closeMerchantModal();
        renderMerchantCoupons();
        const discDesc = discountType === "fixed" ? `$${discountValue} OFF` : `${discountValue}% OFF`;
        showToast(`🎉 Coupon "${code}" (${discDesc}) successfully issued for ${targetName}!`);
        merchantCouponForm.reset();
        if (merchantCouponTargetType) merchantCouponTargetType.value = "all";
        syncCouponRecipientControls();
      } else {
        showToast(`⚠️ ${result.error}`, true);
      }
    });
  }

  // Table Actions
  if (merchantCouponsTableBody) {
    merchantCouponsTableBody.addEventListener("click", (e) => {
      const beneficiariesBtn = e.target.closest(".btn-view-merchant-coupon-redemptions");
      if (beneficiariesBtn) {
        openCouponRedemptions(beneficiariesBtn.dataset.code);
        return;
      }
      const copyBtn = e.target.closest(".btn-copy-merchant-coupon");
      if (copyBtn) {
        const code = copyBtn.dataset.code;
        if (navigator.clipboard) navigator.clipboard.writeText(code);
        showToast(`📋 Coupon code "${code}" copied!`);
        return;
      }

      const toggleBtn = e.target.closest(".btn-toggle-merchant-coupon");
      if (toggleBtn) {
        const code = toggleBtn.dataset.code;
        const newStatus = window.AgrismartCoupons.toggleStatus(code);
        renderMerchantCoupons();
        showToast(`Coupon "${code}" is now ${newStatus === "active" ? "Active ●" : "Paused ⏸"}.`);
        return;
      }

      const delBtn = e.target.closest(".btn-delete-merchant-coupon");
      if (delBtn) {
        const code = delBtn.dataset.code;
        if (confirm(`Are you sure you want to delete coupon "${code}"?`)) {
          window.AgrismartCoupons.delete(code);
          renderMerchantCoupons();
          showToast(`Coupon "${code}" deleted.`);
        }
        return;
      }
    });
  }

  const closeRedemptionsBtn = document.getElementById("closeMerchantCouponRedemptionsBtn");
  if (closeRedemptionsBtn) closeRedemptionsBtn.addEventListener("click", () => merchantCouponRedemptionsModal?.classList.remove("is-open"));
  if (merchantCouponRedemptionsModal) merchantCouponRedemptionsModal.addEventListener("click", (event) => {
    if (event.target === merchantCouponRedemptionsModal) merchantCouponRedemptionsModal.classList.remove("is-open");
  });

  if (merchantCouponSearchInput) {
    merchantCouponSearchInput.addEventListener("input", renderMerchantCoupons);
  }
  if (merchantCouponStatusFilter) {
    merchantCouponStatusFilter.addEventListener("change", renderMerchantCoupons);
  }

  window.addEventListener("agrismart:couponschange", renderMerchantCoupons);

  // Initial render
  renderMerchantCoupons();
  });
})();
