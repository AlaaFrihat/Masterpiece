(() => {
  const CART_KEY = "agrismartCart";
  const products = [
    {
      id: "shop_0",
      name: "Fiddle Leaf Fig",
      category: "Indoor",
      price: 28.99,
      oldPrice: 35.99,
      discount: "20%",
      rating: "4.9",
      reviews: "(155)",
      image:
        "https://lh3.googleusercontent.com/aida-public/AB6AXuA_L4cTO3ar9Qc7G98PzFmzbuGdY6qTgulnq3k7CDjmFsmgD_DaJIe6dNINqe8vDZ-G0qfc0pJdxNny4bkz0E4HaF7lk5yIdZQs9NojIEQ9swpJF6dzpp5ctCQmpO6CkByYxiThWF_1BBnXFAtayAh4RS9y5v5QF3pJkrZ7uZSHmm_nBUUrGUT96GCSh58kqHau4NJZlxoiZrCkQHvh28Kas-_XPbfJLAiglezWvBU",
    },
    {
      id: "shop_3",
      name: "Snake Plant",
      category: "Indoor",
      price: 19.99,
      oldPrice: 27,
      discount: "26%",
      rating: "4.8",
      reviews: "(92)",
      image:
        "https://lh3.googleusercontent.com/aida-public/AB6AXuCKXARjf0gVPNC3kU-dNNyitZsSwFE7cRhw9nNsf6oYq4zRl76DCai_5R86v_aQqsNBN3hrYMVt66QFzoAEBuaEWJP-QVXHPTAItuuk-GInXfIcVZL_UwbAi7djHZKLB4_MMmEgzCf-CTGzXrSDGbv8HUbzamORDbTueRoXuZZqOi8GYQcLJN_1vRRVh_d_go-ZBjP4lB0WzV6dLea0LPjqEFiCh5VK_qWiR1cKgkE",
    },
    {
      id: "shop_7",
      name: "Lavender",
      category: "Outdoor",
      price: 15.0,
      oldPrice: 28.0,
      discount: "50%",
      rating: "4.8",
      reviews: "(105)",
      image:
        "https://lh3.googleusercontent.com/aida-public/AB6AXuBJ-ntAOudQrJAEeTVCsla1Z7ZvGZoeVZzrC2Kkm_phLJ1WPW5_OuFllEaV1vY0QjDQJrkUH50566jgsbkvwsV8zZEMpgL6BFxzfDU3M7Hh1TQyjveluReiBhAw1bW4WEcdejnbnDfPA5kleCodNWPTvNZPhJN6DJqoNCoxugSL5GATMdmiKs3ga5XzrBHlThWCg-uazVFGIxSglfGj29Ye3DG-mfmDzsChVI78TQs",
    },
    {
      id: "shop_4",
      name: "ZZ Plant",
      category: "Indoor",
      price: 24.0,
      oldPrice: null,
      discount: "",
      rating: "4.7",
      reviews: "(95)",
      image:
        "https://lh3.googleusercontent.com/aida-public/AB6AXuDQO_VZuU8JeP2Bt1xnA4bChtzC7yJFh8-g_cK0cVQDv3-H7QefXz9cCfwX2gvehi_4N1C5eYlYVvjq9IsQsBWJeV2UsM15Im_LZLtZ1ylYGRD1fUGjS5DWtWRpW8pCHveLVayVWgI5K8K8QlbgEuXGiTQtpEb8sLqfIajY_eaxccJd2bCUTwRUgwhV9zHGdVMmUij5axqj-sVbff2qS-W5PBb_U_nHTES_5wpWHVg",
    },
    {
      id: "shop_2",
      name: "Monstera Deliciosa",
      category: "Indoor",
      price: 34.99,
      oldPrice: 49.99,
      discount: "30%",
      rating: "4.9",
      reviews: "(275)",
      image:
        "https://lh3.googleusercontent.com/aida-public/AB6AXuAPrqRJnPE-vWiyezGmEus-FJNFeh_i3YPmHkJyLgFe_JdatXW4ZVJQqIoXblsfSxx6PlDpQGmVZqQkPtES8nAUHNaMCRaDfxPjucvWW5pvcp8WaMPneTFUH66M9LuaGdsRrInbMS3ZwPOK_weL2S57aiAEy7hhrBkK7d0UM512QQ2xoMSnqoj4H_gaAU0NWzXYv3EVqtw77x6mB4a0U3aCCbvpTwRFp9jaMP4bOwI",
    },
  ];

  let cart = readCart();
  let discountRate = window.AgrismartAuth
    ? Number(window.AgrismartAuth.readUserData("agrismartCouponDiscount", 0)) ||
      0
    : Number(localStorage.getItem("agrismartCouponDiscount")) || 0;
  let toastTimer;

  function getItems() {
    return Object.values(cart || {}).filter((item) => item && typeof item === "object" && Number(item.qty) > 0);
  }

  function readCart() {
    const signedIn = Boolean(window.AgrismartAuth?.currentUser?.());
    let userCart = {};
    if (window.AgrismartAuth && typeof window.AgrismartAuth.readUserData === "function") {
      try {
        userCart = window.AgrismartAuth.readUserData(CART_KEY, {});
      } catch (_) {
        userCart = {};
      }
    }
    if (!signedIn && (!userCart || !Object.keys(userCart).length)) {
      try {
        userCart = JSON.parse(localStorage.getItem(CART_KEY) || "{}") || {};
      } catch {
        userCart = {};
      }
    }
    if (!signedIn && (!userCart || !Object.keys(userCart).length)) {
      if (window.cart && typeof window.cart === "object" && Object.keys(window.cart).length > 0) {
        userCart = window.cart;
      }
    }
    if (!signedIn && (!userCart || !Object.keys(userCart).length)) {
      for (let i = 0; i < localStorage.length; i++) {
        const k = localStorage.key(i);
        if (k && k.startsWith("agrismartCart")) {
          try {
            const parsed = JSON.parse(localStorage.getItem(k) || "{}");
            if (parsed && typeof parsed === "object" && Object.keys(parsed).length > 0) {
              userCart = parsed;
              break;
            }
          } catch {}
        }
      }
    }
    if (Array.isArray(userCart)) {
      const obj = {};
      userCart.forEach((it, idx) => {
        if (it) {
          const key = it.id || String(idx);
          obj[key] = it;
        }
      });
      userCart = obj;
    }
    return userCart || {};
  }

  function saveCart() {
    if (window.AgrismartAuth) {
      window.AgrismartAuth.writeUserData(CART_KEY, cart);
    } else {
      try {
        localStorage.setItem(CART_KEY, JSON.stringify(cart));
      } catch {}
    }
    if (typeof window.cart === "object") {
      try {
        Object.keys(window.cart).forEach(k => delete window.cart[k]);
        Object.assign(window.cart, cart);
      } catch {}
    }
    window.dispatchEvent(new Event("agrismart:cartchange"));

    // Sync with SQL Server database
    try {
      if (window.AgrismartAuth?.currentUser()) {
        fetch("/api/database/cart/sync", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ items: cart }),
        }).catch(() => {});
      }
    } catch (_) {}
  }

  async function syncFromDatabase() {
    try {
      if (!window.AgrismartAuth?.currentUser()) return;
      const res = await fetch("/api/database/cart");
      if (res.ok) {
        const data = await res.json();
        if (data && data.success && data.items && Object.keys(data.items).length > 0) {
          if (!cart || Object.keys(cart).length === 0) {
            cart = data.items;
            saveCart();
            render();
          }
        }
      }
    } catch (_) {}
  }

  function money(value) {
    return "$" + Number(value || 0).toFixed(2);
  }

  function safeText(value) {
    const node = document.createElement("span");
    node.textContent = value == null ? "" : String(value);
    return node.innerHTML;
  }

  function render() {
    try {
      cart = readCart();
      const isAr = (localStorage.getItem("agrismartLanguage") || "en") === "ar";
      const items = Object.entries(cart || {}).filter(
        ([, item]) => item && typeof item === "object" && Number(item.qty) > 0,
      );
      const count = items.reduce((sum, [, item]) => sum + Number(item.qty), 0);
      const subtotal = items.reduce(
        (sum, [, item]) => sum + Number(item.price) * Number(item.qty),
        0,
      );
      let appliedCpn = null;
      try {
        const rawCpn = localStorage.getItem("agrismartAppliedCoupon");
        if (rawCpn && typeof rawCpn === "string" && rawCpn.trim() !== "[object Object]") {
          appliedCpn = JSON.parse(rawCpn);
        }
      } catch (_) {
        appliedCpn = null;
      }
      let discount = 0;
      if (appliedCpn && appliedCpn.code) {
        if (appliedCpn.discountType === "fixed") {
          discount = Math.min(subtotal, Number(appliedCpn.discountValue) || 0);
        } else {
          const rate = appliedCpn.discountRate !== undefined ? Number(appliedCpn.discountRate) : discountRate;
          discount = subtotal * rate;
        }
      } else {
        discount = subtotal * discountRate;
      }
      const total = Math.max(0, subtotal - discount);
      const cartItems = document.getElementById("cartItems");
      const empty = document.getElementById("cartEmpty");

      if (cartItems) {
        cartItems.innerHTML = items
          .map(([id, item]) => {
            const idStr = String(id || "");
            const isSeed =
              idStr.startsWith("seed-") || /\bseeds?\b/i.test(item.name || "");
            const category = item.category || (isSeed ? "Seeds" : "Plant");
            const image =
              isSeed &&
              (!item.img || item.img === "assets/logo.svg") &&
              typeof window.createSeedThumbnail === "function"
                ? window.createSeedThumbnail(item.name)
                : (item.img || "assets/logo.svg");

            // Resolve real stock count from AgrismartStock catalog or item metadata
            const rawStock = item.store?item.stock:
              window.AgrismartStock &&
              typeof window.AgrismartStock.getStock === "function"
                ? window.AgrismartStock.getStock(id, item.name)
                : Number(item.stock) || 10;
            const stock = Math.max(1, Number(rawStock) || 10);

            let qty = Math.max(1, Number(item.qty) || 1);
            // Hard limit check: ensure quantity never exceeds available stock
            if (qty > stock) {
              qty = stock;
              item.qty = stock;
            }

            const atLimit = qty >= stock;
            const isLowStock = stock <= 5;

            let stockBadgeHtml = "";
            if (atLimit) {
              stockBadgeHtml = `
                <span class="cart-stock-badge cart-stock-badge--limit" title="${isAr ? "تم الوصول للحد الأقصى المتوفر بالمخزون" : "Maximum available stock limit reached"}">
                  <span class="inline-block h-1.5 w-1.5 rounded-full bg-rose-500"></span>
                  <span>${isAr ? `تم بلوغ الحد الأقصى (${stock} قطع)` : `Stock Limit Reached (${stock} max)`}</span>
                </span>`;
            } else if (isLowStock) {
              stockBadgeHtml = `
                <span class="cart-stock-badge cart-stock-badge--low" title="${isAr ? "كمية محدودة متبقية بالمخزون" : "Low stock warning"}">
                  <span class="inline-block h-1.5 w-1.5 rounded-full bg-amber-500"></span>
                  <span>${isAr ? `بقي ${stock} قطع فقط في المخزون!` : `Only ${stock} left in stock!`}</span>
                </span>`;
            } else {
              stockBadgeHtml = `
                <span class="cart-stock-badge cart-stock-badge--instock" title="${isAr ? "متوفر بالمخزون" : "In stock"}">
                  <span class="inline-block h-1.5 w-1.5 rounded-full bg-emerald-500"></span>
                  <span>${isAr ? `متوفر: ${stock} قطع في المخزون` : `In Stock: ${stock} available`}</span>
                </span>`;
            }

            const limitLabel = atLimit
              ? `<span class="font-bold text-rose-600">${isAr ? `الحد: ${stock} (مكتمل)` : `Limit: ${stock} max`}</span>`
              : `<span class="font-medium text-slate-400">${isAr ? `الحد الأقصى: ${stock}` : `Max: ${stock}`}</span>`;

            return `
          <article class="cart-row grid grid-cols-12 items-center gap-2 px-3 py-3 text-xs sm:px-6 sm:py-4" data-cart-id="${safeText(id)}" data-stock="${stock}">
            <div class="col-span-6 flex min-w-0 items-center gap-2 sm:col-span-5 sm:gap-3">
              <button class="cart-remove" type="button" data-action="remove" aria-label="Remove ${safeText(item.name)}">×</button>
              <img class="cart-product-image" src="${safeText(image)}" alt="${safeText(item.name)}" style="width:58px;height:58px;min-width:58px;max-width:58px;border-radius:10px;object-fit:cover;" loading="lazy">
              <div class="min-w-0">
                <p class="text-[10px] font-medium text-slate-400">${safeText(category)}</p>
                <h3 class="truncate text-xs font-semibold text-slate-900 sm:text-sm">${safeText(item.name)}</h3><small>${safeText(item.store||"")}</small>
                <div class="mt-1 flex flex-wrap items-center gap-1">
                  ${stockBadgeHtml}
                </div>
              </div>
            </div>
            <span class="hidden text-center font-medium text-slate-700 sm:col-span-2 sm:block">${money(item.price)}</span>
            <div class="col-span-3 flex flex-col items-center justify-center sm:col-span-3">
              <div class="cart-qty-control">
                <button class="cart-qty-button" type="button" data-action="decrease" aria-label="Decrease quantity">−</button>
                <span class="min-w-5 text-center text-sm font-bold text-slate-800">${qty}</span>
                <button class="cart-qty-button ${atLimit ? "is-disabled" : ""}" 
                        type="button" 
                        data-action="increase" 
                        ${atLimit ? 'disabled aria-disabled="true"' : ""}
                        title="${atLimit ? (isAr ? `الحد الأقصى المتوفر هو ${stock}` : `Maximum available stock is ${stock}`) : (isAr ? "إضافة قطعة" : "Add one more")}" 
                        aria-label="Increase quantity">+</button>
              </div>
              <div class="mt-1 text-center text-[10px] leading-tight">
                ${limitLabel}
              </div>
            </div>
            <span class="col-span-3 text-right font-semibold text-slate-900 sm:col-span-2">${money(Number(item.price) * qty)}</span>
          </article>`;
          })
          .join("");
      }

      if (empty) {
        if (items.length > 0) {
          empty.classList.add("hidden");
          empty.style.display = "none";
        } else {
          empty.classList.remove("hidden");
          empty.style.display = "block";
        }
      }

      let wishNotice = document.getElementById("wishlistCartNotice");
      if (items.length === 0) {
        let wl = {};
        try {
          wl = (window.AgrismartAuth && typeof window.AgrismartAuth.readUserData === "function")
            ? window.AgrismartAuth.readUserData("agrismartWishlist", {})
            : JSON.parse(localStorage.getItem("agrismartWishlist") || "{}") || {};
        } catch (_) { wl = {}; }
        const wishEntries = Object.entries(wl || {}).filter(([, it]) => it && (it.name || it.title));
        if (wishEntries.length > 0) {
          if (!wishNotice) {
            wishNotice = document.createElement("div");
            wishNotice.id = "wishlistCartNotice";
            wishNotice.className = "mb-4 rounded-xl border border-amber-200 bg-amber-50 p-4 text-xs text-amber-900";
            const tableHead = document.querySelector(".cart-table-head");
            if (tableHead && tableHead.parentElement) {
              tableHead.parentElement.before(wishNotice);
            }
          }
          if (wishNotice) {
            wishNotice.style.display = "block";
            wishNotice.innerHTML = `
              <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                <div class="flex items-center gap-2">
                  <span class="ag-ibtn ag-ibtn--danger" aria-hidden="true"><i class="ag-ico ag-ico--heart-fill"></i></span>
                  <div>
                    <p class="font-bold text-sm text-amber-900">${isAr ? `لديك ${wishEntries.length} منتج محفوظ في قائمة المفضلة` : `You have ${wishEntries.length} item(s) in your wishlist!`}</p>
                    <p class="text-[11px] text-amber-700">${isAr ? "هل ترغب في نقلها إلى سلة الشراء لإتمام الطلب الآن؟" : "Would you like to move these saved items to your cart to checkout now?"}</p>
                  </div>
                </div>
                <button type="button" id="moveWishlistToCartBtn" class="shrink-0 rounded-lg bg-[#00873a] px-4 py-2 font-bold text-xs text-white hover:bg-green-800 transition shadow-sm">
                  ${isAr ? "إضافة الكل إلى السلة للشراء" : "Move All to Cart"}
                </button>
              </div>
            `;
            const moveBtn = document.getElementById("moveWishlistToCartBtn");
            if (moveBtn) {
              moveBtn.onclick = () => {
                wishEntries.forEach(([wId, wItem]) => {
                  const safePrice = Number(wItem.price) || 0;
                  const safeImg = wItem.img || wItem.image || "/assets/logo.svg";
                  const safeName = wItem.name || wItem.title || "Plant";
                  if (!cart[wId]) {
                    cart[wId] = { name: safeName, price: safePrice, img: safeImg, qty: 1, category: "Plant" };
                  } else {
                    cart[wId].qty = (Number(cart[wId].qty) || 0) + 1;
                  }
                });
                saveCart();
                render();
                toast(isAr ? "تم نقل المنتجات إلى السلة بنجاح!" : "All wishlist items added to cart!");
              };
            }
          }
        } else if (wishNotice) {
          wishNotice.style.display = "none";
        }
      } else if (wishNotice) {
        wishNotice.style.display = "none";
      }

      const summaryCountEl = document.getElementById("summaryCount");
      if (summaryCountEl) summaryCountEl.textContent = count;
      const summarySubtotalEl = document.getElementById("summarySubtotal");
      if (summarySubtotalEl) summarySubtotalEl.textContent = money(subtotal);
      const summaryDiscountEl = document.getElementById("summaryDiscount");
      if (summaryDiscountEl) summaryDiscountEl.textContent = "−" + money(discount);
      const summaryTotalEl = document.getElementById("summaryTotal");
      if (summaryTotalEl) summaryTotalEl.textContent = money(total);

      const discountRowEl = document.getElementById("discountRow");
      if (discountRowEl) {
        discountRowEl.classList.toggle("hidden", discount === 0);
        discountRowEl.classList.toggle("flex", discount > 0);
      }

      const discountLabelEl = document.querySelector("#discountRow dt");
      if (discountLabelEl) {
        if (appliedCpn && appliedCpn.code && discount > 0) {
          discountLabelEl.innerHTML = `<span>${isAr ? "خصم الكوبون" : "Coupon discount"} (<b>${appliedCpn.code}</b>):</span> <button type="button" id="removeCouponBtn" class="text-[10px] text-red-500 hover:underline" title="Remove coupon" aria-label="Remove coupon"><i class="ag-ico ag-ico--x" aria-hidden="true"></i></button>`;
          const remBtn = document.getElementById("removeCouponBtn");
          if (remBtn) {
            remBtn.onclick = () => {
              discountRate = 0;
              if (window.AgrismartAuth) window.AgrismartAuth.writeUserData("agrismartCouponDiscount", 0);
              else localStorage.removeItem("agrismartCouponDiscount");
              localStorage.removeItem("agrismartAppliedCoupon");
              const cInp = document.getElementById("couponCode");
              if (cInp) cInp.value = "";
              showMessage(isAr ? "تمت إزالة الكوبون." : "Coupon removed.");
              render();
            };
          }
        } else {
          discountLabelEl.textContent = isAr ? "خصم الكوبون:" : "Coupon discount:";
        }
      }

      if (typeof renderAvailableCoupons === "function") {
        renderAvailableCoupons();
      }
      const chkBtn = document.getElementById("checkoutButton");
      if (chkBtn) window.agriQuote.render("summary",items.map(([id,item])=>({...item,id:item.id||id})),appliedCpn,chkBtn);
      const countBadge = document.getElementById("cartCount");
      if (countBadge) countBadge.textContent = count;
    } catch (err) {
      console.error("Cart render error:", err);
    }
  }

  // Early initial render
  try { render(); } catch (_) {}

  function showMessage(message, isError = false) {
    const messageEl = document.getElementById("cartMessage");
    if (!messageEl) return;
    messageEl.textContent = message;
    messageEl.className = `mt-2 min-h-5 text-xs ${isError ? "text-red-600" : "text-green-700"}`;
  }

  function toast(message) {
    const el = document.getElementById("cartToast");
    if (!el) return;
    el.textContent = message;
    el.classList.add("is-visible");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove("is-visible"), 2400);
  }

  document.getElementById("cartItems")?.addEventListener("click", (event) => {
    const button = event.target.closest("button[data-action]");
    if (!button) return;
    if (
      window.AgrismartAuth &&
      !window.AgrismartAuth.requireLogin("the shopping cart")
    )
      return;
    const row = button.closest("[data-cart-id]");
    const id = row.dataset.cartId;
    const action = button.dataset.action;
    if (!cart[id]) return;

    const isAr = (localStorage.getItem("agrismartLanguage") || "en") === "ar";
    const itemName = cart[id].name || "Item";
    const stock =
      Number(row.dataset.stock) ||
      (window.AgrismartStock && typeof window.AgrismartStock.getStock === "function"
        ? window.AgrismartStock.getStock(id, itemName)
        : Number(cart[id].stock) || 10);

    if (action === "remove") {
      delete cart[id];
      saveCart();
      render();
      toast(isAr ? `تمت إزالة ${itemName} من السلة.` : `Removed ${itemName} from cart.`);
      return;
    }

    if (action === "increase") {
      const currentQty = Number(cart[id].qty);
      if (currentQty >= stock) {
        const warn = isAr
          ? `⚠️ لا يمكن إضافة المزيد من "${itemName}". الكمية المتوفرة بالمخزون هي ${stock} فقط.`
          : `⚠️ Cannot add more "${itemName}". Only ${stock} units available in stock.`;
        toast(warn);
        showMessage(warn, true);
        return;
      }
      cart[id].qty = currentQty + 1;
      saveCart();
      render();

      if (cart[id].qty >= stock) {
        const atMaxMsg = isAr
          ? `تم الوصول إلى الحد الأقصى المتوفر بالمخزون من "${itemName}" (${stock} قطع).`
          : `Reached maximum available stock for "${itemName}" (${stock} units).`;
        showMessage(atMaxMsg, true);
      }
    }

    if (action === "decrease") {
      const currentQty = Number(cart[id].qty);
      if (currentQty <= 1) {
        delete cart[id];
        toast(isAr ? `تمت إزالة ${itemName} من السلة.` : `Removed ${itemName} from cart.`);
      } else {
        cart[id].qty = currentQty - 1;
      }
      saveCart();
      render();
    }
  });

  document.getElementById("clearCart")?.addEventListener("click", () => {
    if (
      window.AgrismartAuth &&
      !window.AgrismartAuth.requireLogin("the shopping cart")
    )
      return;
    cart = {};
    discountRate = 0;
    if (window.AgrismartAuth)
      window.AgrismartAuth.writeUserData("agrismartCouponDiscount", 0);
    else localStorage.removeItem("agrismartCouponDiscount");
    saveCart();
    const cInput = document.getElementById("couponCode");
    if (cInput) cInput.value = "";
    showMessage("Your cart has been cleared.");
    render();
  });

  function renderAvailableCoupons() {
    const container = document.getElementById("userAvailableCoupons");
    if (!container || !window.AgrismartCoupons) return;
    const user = window.AgrismartAuth ? window.AgrismartAuth.currentUser() : null;
    const userEmail = user?.email || "";
    const available = window.AgrismartCoupons.getForUser(userEmail);
    if (!available.length) {
      container.style.display = "none";
      return;
    }
    const isAr = (localStorage.getItem("agrismartLanguage") || "en") === "ar";
    container.style.display = "flex";
    container.innerHTML = `
      <span class="text-xs text-slate-500 font-medium">${isAr ? "\u0643\u0648\u0628\u0648\u0646\u0627\u062a \u0645\u062a\u0627\u062d\u0629 \u0644\u062d\u0633\u0627\u0628\u0643:" : "Available coupons for you:"}</span>
      ${available.map((c) => `
        <button type="button" class="btn-quick-apply-coupon rounded-full px-2.5 py-1 text-[11px] font-bold border transition ${c.targetType === "user" ? "bg-amber-50 text-amber-800 border-amber-200 hover:bg-amber-100" : "bg-emerald-50 text-emerald-800 border-emerald-200 hover:bg-emerald-100"}" data-coupon="${c.code}" title="${c.note || (isAr ? "\u0627\u0646\u0642\u0631 \u0644\u062a\u0637\u0628\u064a\u0642 \u0627\u0644\u0643\u0648\u0628\u0648\u0646" : "Click to apply coupon")}">
          \uD83C\uDFF7\uFE0F ${c.code} (${c.discountType === "fixed" ? "$" + c.discountValue + " OFF" : c.discountValue + "% OFF"})
        </button>
      `).join("")}
    `;
  }

  const userAvailContainer = document.getElementById("userAvailableCoupons");
  if (userAvailContainer) {
    userAvailContainer.addEventListener("click", (e) => {
      const btn = e.target.closest(".btn-quick-apply-coupon");
      if (!btn) return;
      const codeInput = document.getElementById("couponCode");
      if (codeInput) {
        codeInput.value = btn.dataset.coupon;
        document.getElementById("couponForm").dispatchEvent(new Event("submit", { cancelable: true, bubbles: true }));
      }
    });
  }

  document.getElementById("couponForm")?.addEventListener("submit", (event) => {
    event.preventDefault();
    if (
      window.AgrismartAuth &&
      !window.AgrismartAuth.requireLogin("cart coupons")
    )
      return;
    const code = document
      .getElementById("couponCode")
      .value.trim()
      .toUpperCase();
    if (!code) {
      showMessage("Enter a coupon code first.", true);
      return;
    }

    const isAr = (localStorage.getItem("agrismartLanguage") || "en") === "ar";
    const user = window.AgrismartAuth ? window.AgrismartAuth.currentUser() : null;
    const userEmail = user?.email || "";
    const items = getItems();
    const currentSubtotal = items.reduce(
      (sum, item) => sum + Number(item.price) * Number(item.qty),
      0,
    );

    let result = null;
    if (window.AgrismartCoupons) {
      result = window.AgrismartCoupons.validate(code, userEmail, currentSubtotal);
    } else if (code === "GREEN10") {
      result = { valid: true, discountRate: 0.1, message: "GREEN10 applied: 10% off your subtotal." };
    } else {
      result = { valid: false, error: "That coupon code is not available." };
    }

    if (result.valid) {
      discountRate = result.discountRate;
      if (window.AgrismartAuth)
        window.AgrismartAuth.writeUserData(
          "agrismartCouponDiscount",
          discountRate,
        );
      else
        localStorage.setItem("agrismartCouponDiscount", String(discountRate));
      
      localStorage.setItem("agrismartAppliedCoupon", JSON.stringify({
        code,
        discountRate: result.discountRate,
        discountType: result.discountType,
        discountValue: result.discountValue
      }));

      const msg = isAr && result.messageAr ? result.messageAr : result.message;
      showMessage(msg);
      toast(msg);
    } else {
      discountRate = 0;
      if (window.AgrismartAuth)
        window.AgrismartAuth.writeUserData("agrismartCouponDiscount", 0);
      else localStorage.removeItem("agrismartCouponDiscount");
      localStorage.removeItem("agrismartAppliedCoupon");
      
      const errMsg = isAr && result.errorAr ? result.errorAr : (result.error || "That coupon code is not available.");
      showMessage(errMsg, true);
      toast(errMsg);
    }
    render();
  });

  document.getElementById("checkoutButton")?.addEventListener("click", () => {
    if (window.AgrismartAuth && !window.AgrismartAuth.requireLogin("checkout"))
      return;
    const hasItems = Object.values(cart).some(
      (item) => item && Number(item.qty) > 0,
    );
    if (!hasItems) return;
    // Always navigate to MVC Checkout route when served via HTTP/HTTPS
    window.location.href = window.location.protocol === "file:" ? "checkout.html" : "/Cart/Checkout";
  });

  document
    .getElementById("newsletterForm")
    ?.addEventListener("submit", (event) => {
      event.preventDefault();
      toast("Newsletter sign-up is not connected yet.");
    });
  const recommendations = document.getElementById("recommendedProducts");
  if (recommendations) {
    recommendations.innerHTML = products
      .map((product) => {
        let pPrice = product.price;
        let pOld = product.oldPrice;
        let pDisc = product.discount;
        if (
          window.AgrismartDiscounts &&
          typeof window.AgrismartDiscounts.get === "function"
        ) {
          const d = window.AgrismartDiscounts.get(product.name);
          if (d && d.percent > 0) {
            pPrice = d.discountPrice;
            pOld = d.originalPrice;
            pDisc = `${d.percent}%`;
          }
        }
        return `
      <article class="product-card">
        <a href="product.html" class="block" aria-label="View ${safeText(product.name)}">
          <img class="product-card__image" src="${safeText(product.image)}" alt="${safeText(product.name)}" loading="lazy">
        </a>
        <div class="mt-2 flex items-center justify-between gap-2"><span class="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-medium text-slate-600">${safeText(product.category)}</span><span class="text-slate-400" aria-hidden="true">♡</span></div>
        <h3 class="mt-2 min-h-9 text-xs font-semibold text-slate-900">${safeText(product.name)}</h3>
        <div class="mb-2 flex items-center gap-1 text-[10px] text-slate-400"><span class="text-amber-500">★</span><span class="font-medium text-slate-600">${safeText(product.rating)}</span><span>${safeText(product.reviews)}</span></div>
        <div class="flex items-center justify-between gap-2">
          <span class="flex min-w-0 items-center gap-1.5">${pDisc ? `<span class="rounded bg-red-50 px-1 text-[10px] font-bold text-red-500">${safeText(pDisc)}</span>` : ""}<span class="text-xs font-bold text-slate-900">${money(pPrice)}</span>${pOld ? `<span class="truncate text-[10px] text-slate-400 line-through">${money(pOld)}</span>` : ""}</span>
          <button class="rounded-full border border-green-200 px-2.5 py-1 text-[10px] font-semibold text-green-700 transition hover:bg-green-50" type="button" data-add-product="${safeText(product.id)}">Add</button>
        </div>
      </article>`;
      })
      .join("");
    recommendations.addEventListener("click", (event) => {
    const button = event.target.closest("[data-add-product]");
    if (!button) return;
    if (
      window.AgrismartAuth &&
      !window.AgrismartAuth.requireLogin("the shopping cart")
    )
      return;
    const product = products.find(
      (item) => item.id === button.dataset.addProduct,
    );
    if (!product) return;
    const id = product.id;
    let finalPrice = product.price;
    if (
      window.AgrismartDiscounts &&
      typeof window.AgrismartDiscounts.get === "function"
    ) {
      const d = window.AgrismartDiscounts.get(product.name);
      if (d && d.discountPrice) finalPrice = d.discountPrice;
    }
    if (!cart[id])
      cart[id] = {
        name: product.name,
        price: finalPrice,
        img: product.image,
        qty: 0,
      };
    cart[id].qty = Number(cart[id].qty) + 1;
    saveCart();
    render();
    toast(`${product.name} added to your cart.`);
  });
  }

  window.AgrismartCartPage = {
    render,
    readCart,
    getCart: () => cart
  };

  render();
  syncFromDatabase();

  window.addEventListener("agrismart:cartchange", () => render());
  window.addEventListener("storage", () => { render(); syncFromDatabase(); });
  document.addEventListener("DOMContentLoaded", () => { render(); syncFromDatabase(); });
  window.addEventListener("load", () => { render(); syncFromDatabase(); });
  document.addEventListener("agrismart:sessionchange", () => { render(); syncFromDatabase(); });
  document.addEventListener("agrismart:languagechange", () => render());
  setTimeout(render, 50);
  setTimeout(render, 250);
  setTimeout(() => { render(); syncFromDatabase(); }, 700);
})();
