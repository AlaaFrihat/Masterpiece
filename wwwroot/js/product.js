tailwind.config = {
  theme: {
    extend: {
      colors: {
        brand: {
          green: "#1da64a",
          darkgreen: "#10562e",
          topbar: "#1aa349",
          gold: "#eab308",
          amber: "#f59e0b",
          badge: "#eb5757",
          bglight: "#f9fbf9",
          softgray: "#f4f5f7",
        },
      },
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', "sans-serif"],
        serif: ['"Playfair Display"', "serif"],
      },
    },
  },
};

document.addEventListener("DOMContentLoaded", async () => {
  const urlParams = new URLSearchParams(window.location.search);
  const pathParts = window.location.pathname.split("/").filter(Boolean);
  const pathId = pathParts.length > 2 && pathParts[pathParts.length - 2].toLowerCase() === "details" ? pathParts[pathParts.length - 1] : "";
  const requestedId = (urlParams.get("id") || urlParams.get("product") || pathId || window.currentProductId || "").trim().toLowerCase();
  const requestedName = (urlParams.get("name") || "").trim();

  const PRODUCT_CATALOG = {
    "peace_lily": { id: "peace_lily", name: "Peace Lily", botanical: "Spathiphyllum wallisii", price: 24.99, stock: 8, img: "https://lh3.googleusercontent.com/aida-public/AB6AXuBiCLRIwpBaf_oISx8JvwjGS7rsX8bbq3oGKo8bdAVZ4HECVQtpqfyFy85E1C-HOSUoJYcuZZV5_dIH4TNjDapNax6yUsM5xsUqJRI0u1rIfK9yfveeA1ITl8_-RTq2OxQIvN2EXrkMpm-szPvji1eUfprAZ6mNbb7JJZo0d9u1ncJd3SXEYYOGeLNoS6U5GDcIxtEG59PZ5SdWH8njLIRcWLP0IRgR9SfBQ1Qpr4o" },
    "shop_1": { id: "shop_1", name: "Peace Lily", botanical: "Spathiphyllum wallisii", price: 24.99, stock: 8, img: "https://lh3.googleusercontent.com/aida-public/AB6AXuBiCLRIwpBaf_oISx8JvwjGS7rsX8bbq3oGKo8bdAVZ4HECVQtpqfyFy85E1C-HOSUoJYcuZZV5_dIH4TNjDapNax6yUsM5xsUqJRI0u1rIfK9yfveeA1ITl8_-RTq2OxQIvN2EXrkMpm-szPvji1eUfprAZ6mNbb7JJZo0d9u1ncJd3SXEYYOGeLNoS6U5GDcIxtEG59PZ5SdWH8njLIRcWLP0IRgR9SfBQ1Qpr4o" },
    "shop_0": { id: "shop_0", name: "Fiddle Leaf Fig", botanical: "Ficus lyrata", price: 28.99, stock: 48, img: "https://lh3.googleusercontent.com/aida-public/AB6AXuA_L4cTO3ar9Qc7G98PzFmzbuGdY6qTgulnq3k7CDjmFsmgD_DaJIe6dNINqe8vDZ-G0qfc0pJdxNny4bkz0E4HaF7lk5yIdZQs9NojIEQ9swpJF6dzpp5ctCQmpO6CkByYxiThWF_1BBnXFAtayAh4RS9y5v5QF3pJkrZ7uZSHmm_nBUUrGUT96GCSh58kqHau4NJZlxoiZrCkQHvh28Kas-_XPbfJLAiglezWvBU" },
    "plant_0": { id: "shop_0", name: "Fiddle Leaf Fig", botanical: "Ficus lyrata", price: 28.99, stock: 48, img: "https://lh3.googleusercontent.com/aida-public/AB6AXuA_L4cTO3ar9Qc7G98PzFmzbuGdY6qTgulnq3k7CDjmFsmgD_DaJIe6dNINqe8vDZ-G0qfc0pJdxNny4bkz0E4HaF7lk5yIdZQs9NojIEQ9swpJF6dzpp5ctCQmpO6CkByYxiThWF_1BBnXFAtayAh4RS9y5v5QF3pJkrZ7uZSHmm_nBUUrGUT96GCSh58kqHau4NJZlxoiZrCkQHvh28Kas-_XPbfJLAiglezWvBU" },
    "shop_2": { id: "shop_2", name: "Monstera Deliciosa", botanical: "Monstera deliciosa", price: 34.99, stock: 15, img: "https://lh3.googleusercontent.com/aida-public/AB6AXuAPrqRJnPE-vWiyezGmEus-FJNFeh_i3YPmHkJyLgFe_JdatXW4ZVJQqIoXblsfSxx6PlDpQGmVZqQkPtES8nAUHNaMCRaDfxPjucvWW5pvcp8WaMPneTFUH66M9LuaGdsRrInbMS3ZwPOK_weL2S57aiAEy7hhrBkK7d0UM512QQ2xoMSnqoj4H_gaAU0NWzXYv3EVqtw77x6mB4a0U3aCCbvpTwRFp9jaMP4bOwI" },
    "plant_1": { id: "shop_2", name: "Monstera Deliciosa", botanical: "Monstera deliciosa", price: 34.99, stock: 15, img: "https://lh3.googleusercontent.com/aida-public/AB6AXuAPrqRJnPE-vWiyezGmEus-FJNFeh_i3YPmHkJyLgFe_JdatXW4ZVJQqIoXblsfSxx6PlDpQGmVZqQkPtES8nAUHNaMCRaDfxPjucvWW5pvcp8WaMPneTFUH66M9LuaGdsRrInbMS3ZwPOK_weL2S57aiAEy7hhrBkK7d0UM512QQ2xoMSnqoj4H_gaAU0NWzXYv3EVqtw77x6mB4a0U3aCCbvpTwRFp9jaMP4bOwI" },
    "shop_3": { id: "shop_3", name: "Snake Plant", botanical: "Sansevieria trifasciata", price: 19.99, stock: 32, img: "https://lh3.googleusercontent.com/aida-public/AB6AXuCKXARjf0gVPNC3kU-dNNyitZsSwFE7cRhw9nNsf6oYq4zRl76DCai_5R86v_aQqsNBN3hrYMVt66QFzoAEBuaEWJP-QVXHPTAItuuk-GInXfIcVZL_UwbAi7djHZKLB4_MMmEgzCf-CTGzXrSDGbv8HUbzamORDbTueRoXuZZqOi8GYQcLJN_1vRRVh_d_go-ZBjP4lB0WzV6dLea0LPjqEFiCh5VK_qWiR1cKgkE" },
    "shop_4": { id: "shop_4", name: "ZZ Plant", botanical: "Zamioculcas zamiifolia", price: 24.00, stock: 26, img: "https://lh3.googleusercontent.com/aida-public/AB6AXuDQO_VZuU8JeP2Bt1xnA4bChtzC7yJFh8-g_cK0cVQDv3-H7QefXz9cCfwX2gvehi_4N1C5eYlYVvjq9IsQsBWJeV2UsM15Im_LZLtZ1ylYGRD1fUGjS5DWtWRpW8pCHveLVayVWgI5K8K8QlbgEuXGiTQtpEb8sLqfIajY_eaxccJd2bCUTwRUgwhV9zHGdVMmUij5axqj-sVbff2qS-W5PBb_U_nHTES_5wpWHVg" },
    "shop_7": { id: "shop_7", name: "Lavender", botanical: "Lavandula angustifolia", price: 15.00, stock: 35, img: "https://images.unsplash.com/photo-1499002238440-d264edd596ec?auto=format&fit=crop&w=720&q=85" },
    "areca_palm": { id: "areca_palm", name: "Areca Palm", botanical: "Dypsis lutescens", price: 32.00, stock: 5, img: "https://images.unsplash.com/photo-1592841200221-a6898f307baa?w=500&auto=format&fit=crop&q=80" },
    "spider_plant": { id: "spider_plant", name: "Spider Plant", botanical: "Chlorophytum comosum", price: 15.00, stock: 20, img: "https://lh3.googleusercontent.com/aida-public/AB6AXuBdSaXdq9RUMt9Hk-R16fHUq_JLYN8QpvLlAYubwD-1e65fJ8hhKNSHcaSndOGVv_C9flReALihHWmtFi8shg2G8fz7KDZh4NC--e23Bbd3C7Icl85TmTQKmZA5aZ6WCykwXvHdzmmloi_9jfCI9c3B5lxx8bOM8pNHd9F3K1M9dsrCAq5IysVNbV9tXpbAl07R30uGsL7T2_SueDnoSFjvvSVwzYGSTQl2L2qpdJQ" },
    "orchid": { id: "orchid", name: "Orchid", botanical: "Orchidaceae", price: 27.00, stock: 18, img: "https://lh3.googleusercontent.com/aida-public/AB6AXuBySK5Q-oF3az7zbKOctwBcqlHimnN7_aiejXbUSkvZH71RwyHr-iR1F0E61Ize1nZ5vuQHvaI67D1kNIXO22voRaJz9Vf5hDW_Q0bNwuaKCyQxs-9FjhlJoEa6oH1aAiePePDt3nqu9Vmm49QIn6k19QXJisUvlWpMU27_Xu4OZkeYSSJDMMKkuptUZoa3jLXsYOQQXrrHjJkoLlcIo9ZKLSnBFdXvLY2fqg75vhY" },
    "hibiscus": { id: "hibiscus", name: "Hibiscus", botanical: "Hibiscus rosa-sinensis", price: 35.00, stock: 12, img: "https://lh3.googleusercontent.com/aida-public/AB6AXuDt6Ds3hZS1nbn_CAeuo6HaVGhcvCN8NYxD5JczhpgkFQnuKLIf-supK78M-Kbx0wY7irtW0_Bx3EY16Hai9kDzuDzzwR_hHAsl8bPe53FFyuN3HdKfSMNPW7EbhJoXmzLvL79gFo51htpRshIEbLwM7O9rGIu2aAr3pKsmt9ybMU4lq4wggU2cn_Pi6a75SBhcRPWQQyUvjbJwX2EOUzkVvOAzVv_VtWn5qNMJjJ8" },
    "bamboo": { id: "bamboo", name: "Bamboo", botanical: "Bambusoideae", price: 22.00, stock: 25, img: "https://lh3.googleusercontent.com/aida-public/AB6AXuCnlJjXzGnyWV7y5yJpVvAZSJ4L61xIvEacM1kzT1V7i_3nyDERZqQHTTYzqt11w9XDr4TPZnif8TrHdISq6cFo6HFMmzv4g27XQPyut32kNHreAx5WZ290TsdazBBwet8MqxSDTbR1we84I7Gk-w7Z5-4a3fuACThpZOQAmWvi95L5cRjGrNYIACt7kq_s7_xXiO00r_qto6EIQ7JnOyyO0wKdadt-L4_hdmcveAk" },
    "succulent": { id: "succulent", name: "Succulent", botanical: "Crassulaceae", price: 12.00, stock: 40, img: "https://lh3.googleusercontent.com/aida-public/AB6AXuB4mzwnEvBxW3vyF1PqaAONl64aQcQ98wiUaQqC08u2QOyqzo9tAoX0oJqRAspXRxMIbURQ6CGrNS0d3RHp6qF6Jw3HqtxbMOdhS_t5QKrm4-oKF4w2wggkAXvO8SrNxEv3oC2wiv1jurdNqDrrIzdQxpZhxuYo4wuz0bTGoVk_ieV-d1UR-qtD_49kHtlX7bS2HatH5OpNgCKAs1KlDwVJOvoEb7kFyCC__HLeIyo" },
    "ficus": { id: "ficus", name: "Ficus", botanical: "Ficus elastica", price: 30.00, stock: 22, img: "https://lh3.googleusercontent.com/aida-public/AB6AXuBeLhNO2FVtqCFcAfWnakmoNM_QEZhXITZRiAbHoUYHT3LkCYsr5aUdO8-nqZ3VvnILKXxJmAADWxsl1i_-wdXXqC0tCr9shaSUt6xoAvKy-cTc6R51xG10azjyMmiEl4FKk9jI4XPX49WyMRt0e92puoE5bsETgJcAl_lspSAGWkYo22Bj_tB9hWd9d-WyN7LVqnto4SWJhgFG9U4GUimhyccxla5BXN5aSA3G2WQ" }
  };

  // Support numeric IDs matching database Products
  let activeProduct = PRODUCT_CATALOG[requestedId] ||
    Object.values(PRODUCT_CATALOG).find((p) =>
      (requestedName && p.name.toLowerCase() === requestedName.toLowerCase()) ||
      (requestedId && p.id.toLowerCase() === requestedId) ||
      (requestedId && requestedId.replace(/[^\d]/g, "") === p.id.replace(/[^\d]/g, "") && p.id.includes("shop_"))
    );

  // Products listed by a nursery live in localStorage (merchant dashboard), not in the plant catalog.
  let merchantProduct = (window.AgrismartProductContent
    ? window.AgrismartProductContent.readMerchantProducts()
    : []
  ).find((p) => String(p.id).toLowerCase() === requestedId);
  if (/^db_\d+$/.test(requestedId)) {
    const items = await fetch("/api/database/products").then(r => r.ok ? r.json() : []).catch(() => []);
    const item = items.find(p => "db_" + p.id === requestedId);
    if (!item) { location.replace("/Shop"); return; }
    merchantProduct = {...item, id:requestedId, botanical:item.botanicalName};
  }
  if (merchantProduct) {
    activeProduct = {
      id: merchantProduct.id,
      name: merchantProduct.name,
      botanical: merchantProduct.botanical,
      price: Number(merchantProduct.price) || 0,
      stock: Number(merchantProduct.stock) || 0,
      img: merchantProduct.image || "https://images.unsplash.com/photo-1592841200221-a6898f307baa?w=500&auto=format&fit=crop&q=80",
      merchant: merchantProduct,
    };
  }

  // Pots & Accessories and Seeds & Fertilizers cards send what the page needs in the link.
  const itemType = (urlParams.get("type") || "").toLowerCase();
  if ((itemType === "pots" || itemType === "seeds") && requestedName) {
    const kind = (urlParams.get("kind") || "").toLowerCase();
    // Only accept web or same-site image addresses from the link.
    const linkedImage = urlParams.get("img") || "";
    let image = /^(https?:\/\/|\/(?!\/))/i.test(linkedImage) ? linkedImage : "";
    if (!image && itemType === "seeds" && typeof window.createSeedThumbnail === "function") {
      image = window.createSeedThumbnail(requestedName);
    }
    const slug = requestedName.toLowerCase().replace(/[^a-z0-9]+/g, "-");
    activeProduct = {
      id: urlParams.get("id") || `${itemType === "pots" ? "pots" : "seed"}-${slug}`,
      name: requestedName,
      price: Number(urlParams.get("price")) || 0,
      old: Number(urlParams.get("old")) || 0,
      img: image || "/assets/logo.svg",
      cartCategory: kind === "fertilizers" ? "Fertilizers" : kind === "protection" ? "Plant Protection" : itemType === "seeds" ? "Seeds" : undefined,
      item: {
        type: itemType,
        kind,
        cat: urlParams.get("cat") || "",
        pack: urlParams.get("pack") || "",
        desc: urlParams.get("desc") || "",
        quality: urlParams.get("quality") || "",
      },
    };
  }

  if (!activeProduct) {
    activeProduct = PRODUCT_CATALOG["peace_lily"];
  }

  // If connected to server, asynchronously check database for live product info
  if (!merchantProduct && window.location.protocol !== "file:") {
    fetch("/api/database/products")
      .then((res) => res.ok ? res.json() : [])
      .then((dbProducts) => {
        if (!Array.isArray(dbProducts)) return;
        // Storefront ids (shop_3, peace_lily...) are not database ids, so match by name only.
        // The database is the source of truth for price and stock: it is what checkout charges.
        const wanted = [activeProduct.name, requestedName].filter(Boolean).map((n) => n.toLowerCase());
        const matched = dbProducts.find((p) =>
          wanted.includes(String(p.name || "").toLowerCase()) ||
          wanted.includes(String(p.nameAr || "").toLowerCase())
        );
        if (matched && !activeProduct.merchant) {
        activeProduct.seller=matched;
        sellerLabel.textContent=matched.store;
        activeProduct.databaseId=matched.id;
        displayReviews();
          if (Number(matched.price) > 0) activeProduct.price = Number(matched.price);
          if (Number.isFinite(Number(matched.stock))) activeProduct.stock = Number(matched.stock);
          if (botanicalSub && matched.botanicalName) botanicalSub.textContent = matched.botanicalName;
          syncProductDiscount();
          renderProductContent();
        }
      })
      .catch(() => {});
  }

  // Description, care, tags, rating and related plants for the plant that was opened.
  const renderProductContent = () => {
    if (window.AgrismartProductContent) window.AgrismartProductContent.render(activeProduct, PRODUCT_CATALOG);
  };
  renderProductContent();
  // language.js fires its event before it finishes switching, so re-render a moment later.
  document.addEventListener("agrismart:languagechange", () => setTimeout(renderProductContent, 60));

  // Populate dynamic product details
  const nameHeader = document.getElementById("pd-title");
  if (nameHeader && activeProduct.name) {
    nameHeader.textContent = activeProduct.name;
    if (!window.AgrismartProductContent) document.title = `Agrismart - ${activeProduct.name} Product Details`;
  }
  const sellerLabel=document.createElement("small");
  sellerLabel.textContent=merchantProduct?.store||"";
  nameHeader?.after(sellerLabel);
  const botanicalSub = document.querySelector(".botanical-subname, .text-gray-400.italic");
  if (botanicalSub && activeProduct.botanical) botanicalSub.textContent = activeProduct.botanical;

  const mainProductImg = document.getElementById("main-product-img");
  if (mainProductImg && activeProduct.img) {
    mainProductImg.src = activeProduct.img;
    mainProductImg.alt = activeProduct.name;
  }

  // The block above wrote the English name back; render again so the language is right.
  renderProductContent();

  // Hook up Add to Cart button
  const addToCartBtn = document.querySelector("button[onclick*='addToCart']");
  if (addToCartBtn) {
    addToCartBtn.removeAttribute("onclick");
    addToCartBtn.addEventListener("click", () => {
      const qty = parseInt(document.getElementById("qty-value")?.textContent, 10) || 1;
      const currentPriceEl = document.querySelector("#pd-price .text-2xl");
      const currentPrice = currentPriceEl ? parseFloat(currentPriceEl.textContent.replace(/[^\d.-]/g, "")) || activeProduct.price : activeProduct.price;
      if (typeof window.addToCart === "function") {
        window.addToCart(activeProduct.id, activeProduct.name, currentPrice, activeProduct.img, qty, activeProduct.cartCategory,activeProduct.seller||activeProduct.merchant);
      }
    });
  }

  // Hook up Buy Now button
  const buyNowBtn = document.getElementById("buyNowBtn");
  if (buyNowBtn) {
    buyNowBtn.addEventListener("click", () => {
      const qty = parseInt(document.getElementById("qty-value")?.textContent, 10) || 1;
      const currentPriceEl = document.querySelector("#pd-price .text-2xl");
      const currentPrice = currentPriceEl ? parseFloat(currentPriceEl.textContent.replace(/[^\d.-]/g, "")) || activeProduct.price : activeProduct.price;
      if (typeof window.addToCart === "function") {
        window.addToCart(activeProduct.id, activeProduct.name, currentPrice, activeProduct.img, qty, activeProduct.cartCategory,activeProduct.seller||activeProduct.merchant);
      }
      window.location.href = "/Cart/Checkout";
    });
  }

  // Hook up Details Wishlist button
  const detailsWishlistBtn = document.getElementById("detailsWishlistBtn");
  if (detailsWishlistBtn) {
    const updateWishlistBtnState = () => {
      let wl = {};
      try {
        wl = window.AgrismartAuth
          ? window.AgrismartAuth.readUserData("agrismartWishlist", {})
          : JSON.parse(localStorage.getItem("agrismartWishlist") || "{}") || {};
      } catch (_) {}
      const isWished = Boolean(wl[activeProduct.id]);
      const icon = detailsWishlistBtn.querySelector("i");
      if (isWished) {
        detailsWishlistBtn.classList.add("text-red-500", "border-red-400", "bg-red-50");
        detailsWishlistBtn.classList.remove("text-gray-500", "border-gray-300", "bg-white");
        if (icon) icon.className = "fa-solid fa-heart text-sm";
      } else {
        detailsWishlistBtn.classList.remove("text-red-500", "border-red-400", "bg-red-50");
        detailsWishlistBtn.classList.add("text-gray-500", "border-gray-300", "bg-white");
        if (icon) icon.className = "fa-regular fa-heart text-sm";
      }
    };
    updateWishlistBtnState();

    detailsWishlistBtn.addEventListener("click", () => {
      let wl = {};
      try {
        wl = window.AgrismartAuth
          ? window.AgrismartAuth.readUserData("agrismartWishlist", {})
          : JSON.parse(localStorage.getItem("agrismartWishlist") || "{}") || {};
      } catch (_) {}
      const currentPriceEl = document.querySelector("#pd-price .text-2xl");
      const currentPrice = currentPriceEl ? parseFloat(currentPriceEl.textContent.replace(/[^\d.-]/g, "")) || activeProduct.price : activeProduct.price;

      if (wl[activeProduct.id]) {
        delete wl[activeProduct.id];
      } else {
        wl[activeProduct.id] = {
          id: activeProduct.id,
          name: activeProduct.name,
          price: currentPrice,
          img: activeProduct.img
        };
      }
      if (window.AgrismartAuth) {
        window.AgrismartAuth.writeUserData("agrismartWishlist", wl);
      } else {
        localStorage.setItem("agrismartWishlist", JSON.stringify(wl));
      }
      updateWishlistBtnState();
      window.dispatchEvent(new CustomEvent("agrismart:wishlistchange", { detail: wl }));
    });
  }

  // Real-Time Product Discount Sync
  const syncProductDiscount = () => {
    const isAr = (localStorage.getItem("agrismartLanguage") || "en") === "ar";
    const disc = window.AgrismartDiscounts && typeof window.AgrismartDiscounts.get === "function" ? window.AgrismartDiscounts.get(activeProduct.name) : null;
    const priceBox = document.getElementById("pd-price");
    if (!priceBox) return;

    const badge = priceBox.querySelector("span:first-child");
    const currentPriceEl = priceBox.querySelector(".text-2xl");
    const oldPriceEl = priceBox.querySelector(".line-through");

    if (disc && disc.percent > 0) {
      if (badge) {
        badge.textContent = isAr ? `خصم ${disc.percent}%` : `${disc.percent}%`;
        badge.style.display = "";
      }
      if (currentPriceEl) {
        currentPriceEl.textContent = `$${disc.discountPrice.toFixed(2)}`;
      }
      if (oldPriceEl) {
        oldPriceEl.textContent = `$${disc.originalPrice.toFixed(2)}`;
        oldPriceEl.style.display = "";
      }
    } else {
      // No merchant discount: still show the list price the shop card shows, if the plant has one.
      const listPrice = activeProduct.old ||
        (window.AgrismartProductContent && window.AgrismartProductContent.oldPrice
          ? window.AgrismartProductContent.oldPrice(activeProduct.name)
          : null);
      const hasList = Boolean(listPrice) && listPrice > activeProduct.price;
      if (badge) {
        badge.style.display = hasList ? "" : "none";
        if (hasList) badge.textContent = `${Math.round((1 - activeProduct.price / listPrice) * 100)}%`;
      }
      if (oldPriceEl) {
        oldPriceEl.style.display = hasList ? "" : "none";
        if (hasList) oldPriceEl.textContent = `$${listPrice.toFixed(2)}`;
      }
      if (currentPriceEl) currentPriceEl.textContent = `$${Number(activeProduct.price).toFixed(2)}`;
    }
  };
  syncProductDiscount();
  window.addEventListener("agrismart:discountchange", syncProductDiscount);
  document.addEventListener("agrismart:languagechange", syncProductDiscount);

  // Delivery price for the chosen governorate and quantity
  const deliveryBox = document.getElementById("pd-delivery");
  const updateDelivery = deliveryBox && window.agriQuote ? window.agriQuote.product(deliveryBox, () => {
    const source = activeProduct.seller || activeProduct.merchant;
    const databaseId = activeProduct.databaseId || (Number.isInteger(source?.id) ? source.id : null);
    return {
      id: databaseId ? `db_${databaseId}` : activeProduct.id,
      name: activeProduct.name,
      qty: parseInt(document.getElementById("qty-value")?.textContent, 10) || 1,
      stock: activeProduct.merchant ? activeProduct.stock
        : window.AgrismartStock?.getStock(activeProduct.id, activeProduct.name) || activeProduct.stock || 10,
    };
  }) : () => {};

  // 1. Quantity Selector with Real Stock Limit
  const minusBtn = document.getElementById("qty-minus");
  const plusBtn = document.getElementById("qty-plus");
  const quantityValue = document.getElementById("qty-value");

  if (minusBtn && plusBtn && quantityValue) {
    const productStock = activeProduct.merchant
      ? activeProduct.stock
      : (window.AgrismartStock &&
          window.AgrismartStock.getStock(activeProduct.id, activeProduct.name)) ||
        activeProduct.stock ||
        10;

    const updateBtns = () => {
      let cur = parseInt(quantityValue.textContent, 10) || 1;
      if (cur >= productStock) {
        plusBtn.disabled = true;
        plusBtn.style.opacity = "0.4";
        plusBtn.style.cursor = "not-allowed";
      } else {
        plusBtn.disabled = false;
        plusBtn.style.opacity = "1";
        plusBtn.style.cursor = "pointer";
      }
    };
    updateBtns();

    plusBtn.addEventListener("click", () => {
      let current = parseInt(quantityValue.textContent, 10) || 1;
      if (current < productStock) {
        quantityValue.textContent = current + 1;
        updateBtns();
        updateDelivery();
      }
    });

    minusBtn.addEventListener("click", () => {
      let current = parseInt(quantityValue.textContent, 10) || 1;
      if (current > 1) {
        quantityValue.textContent = current - 1;
        updateBtns();
        updateDelivery();
      }
    });
  }

  // 2. Tabs logic
  const tabs = document.querySelectorAll(".tab-headers button");
  const tabContents = document.querySelectorAll(".tab-content");

  // Need to hide others since it was not properly setup in HTML
  const descContent = document.getElementById("desc");

  // Create additional content divs if they don't exist
  let addContent = document.getElementById("add");
  if (!addContent) {
    addContent = document.createElement("div");
    addContent.id = "add";
    addContent.className =
      "space-y-6 text-xs md:text-sm text-gray-600 leading-relaxed max-w-5xl mx-auto tab-content hidden";
    addContent.innerHTML =
      "<p>Additional information like weight, dimensions, and pot specifications will be listed here.</p>";
    descContent.parentNode.insertBefore(addContent, descContent.nextSibling);
  }

  let revContent = document.getElementById("rev");
  if (!revContent) {
    revContent = document.createElement("div");
    revContent.id = "rev";
    revContent.className =
      "space-y-6 text-xs md:text-sm text-gray-600 leading-relaxed max-w-5xl mx-auto tab-content hidden";
    revContent.innerHTML =
      "<p>Customer reviews and ratings for this product.</p>";
    descContent.parentNode.insertBefore(revContent, addContent.nextSibling);
  }

  function displayReviews(){
    const id=activeProduct.databaseId || (/^db_\d+$/.test(requestedId)?requestedId.slice(3):null);
    window.publishedReviews(revContent,document.getElementById("pd-rating"),id?{productId:id}:{label:activeProduct.name});
  }
  displayReviews();
  document.addEventListener("agrismart:languagechange",displayReviews);
  const allTabContents = [descContent, addContent, revContent];

  tabs.forEach((tab) => {
    tab.addEventListener("click", (e) => {
      // Remove active class from all tabs
      tabs.forEach((t) => {
        t.classList.remove("text-[#1aa349]", "border-b-2", "border-[#1aa349]");
        t.classList.add("text-gray-400");
      });
      // Add active class to clicked tab
      e.target.classList.remove("text-gray-400");
      e.target.classList.add(
        "text-[#1aa349]",
        "border-b-2",
        "border-[#1aa349]",
      );

      // Hide all contents
      allTabContents.forEach((content) => {
        if (content) content.classList.add("hidden");
      });

      // Show target content
      const targetId = e.target.getAttribute("data-target");
      const targetContent = document.getElementById(targetId);
      if (targetContent) {
        targetContent.classList.remove("hidden");
      }
    });
  });

  // 3. FAQ Accordion Logic
  const faqItems = document.querySelectorAll(".faq-item");
  faqItems.forEach((item) => {
    item.addEventListener("click", () => {
      const icon = item.querySelector("i");
      if (icon.classList.contains("fa-chevron-down")) {
        icon.classList.replace("fa-chevron-down", "fa-chevron-up");
      } else {
        icon.classList.replace("fa-chevron-up", "fa-chevron-down");
      }
    });
  });

  // 4. Image Gallery Logic
  const mainImg = document.getElementById("main-product-img");
  const thumbnails = document.querySelectorAll(".thumb-btn img");

  thumbnails.forEach((thumb) => {
    thumb.parentElement.addEventListener("click", () => {
      mainImg.src = thumb.src;
      // Update active state border
      thumbnails.forEach((t) => {
        t.parentElement.classList.remove("border-2", "border-green-500");
        t.parentElement.classList.add("border", "border-gray-200");
      });
      thumb.parentElement.classList.remove("border", "border-gray-200");
      thumb.parentElement.classList.add("border-2", "border-green-500");
    });
  });

  // 5. Option Selectors (Size, Material, Color)
  const optionGroups = document.querySelectorAll(".option-group");
  optionGroups.forEach((group) => {
    const buttons = group.querySelectorAll("button");
    buttons.forEach((btn) => {
      btn.addEventListener("click", () => {
        buttons.forEach((b) => {
          b.classList.remove("bg-[#f59e0b]", "text-white", "shadow-sm");
          b.classList.add(
            "border",
            "border-gray-300",
            "text-gray-700",
            "bg-white",
          );
        });
        btn.classList.remove(
          "border",
          "border-gray-300",
          "text-gray-700",
          "bg-white",
        );
        btn.classList.add("bg-[#f59e0b]", "text-white", "shadow-sm");
      });
    });
  });

  const colorGroups = document.querySelectorAll(".color-group span");
  colorGroups.forEach((color) => {
    color.addEventListener("click", () => {
      colorGroups.forEach((c) => {
        c.classList.remove("border-white", "ring-2", "ring-emerald-500");
        c.classList.add("border-transparent");
      });
      color.classList.remove("border-transparent");
      color.classList.add("border-white", "ring-2", "ring-emerald-500");
    });
  });
});
