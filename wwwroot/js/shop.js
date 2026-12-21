/* ─── Shop Page Script ─────────────────────────────────── */

document.addEventListener("DOMContentLoaded", () => {
  // Initialize Lucide icons
  if (window.lucide) {
    window.lucide.createIcons();
  }

  // Prepend merchant listed products if available
  const merchantProducts = (() => {
    try {
      const list = JSON.parse(
        localStorage.getItem("agrismartMerchantProducts") || "[]",
      );
      let changed = false;
      list.forEach((p) => {
        if (p.id === "merch_4" && (p.image?.includes("photo-1592417817098") || !p.image)) {
          p.image = "https://images.unsplash.com/photo-1592841200221-a6898f307baa?w=500&auto=format&fit=crop&q=80";
          changed = true;
        }
      });
      if (changed) {
        try { localStorage.setItem("agrismartMerchantProducts", JSON.stringify(list)); } catch (_) {}
      }
      return list;
    } catch {
      return [];
    }
  })();

  const grid = document.querySelector(".product-grid");
  if (grid && merchantProducts.length) {
    merchantProducts.forEach((mp, i) => {
      const card = document.createElement("div");
      card.className = "shop-card is-merchant-product";
      card.style.cursor = "pointer";
      card.setAttribute(
        "onclick",
        `window.location.href = '/Shop/Details?id=${encodeURIComponent(mp.id)}&name=${encodeURIComponent(mp.name)}'`,
      );
      card.dataset.categories = mp.category || "indoor";
      card.dataset.price = String(mp.price);
      card.dataset.rating = "4.9";
      card.dataset.potSize = "medium";
      card.dataset.availability = mp.status || "in-stock";
      card.dataset.originalOrder = String(-10 - i);
      const imgSrc = (mp.id === "merch_4" && mp.image?.includes("photo-1592417817098"))
        ? "https://images.unsplash.com/photo-1592841200221-a6898f307baa?w=500&auto=format&fit=crop&q=80"
        : (mp.image || "https://images.unsplash.com/photo-1592841200221-a6898f307baa?w=500&auto=format&fit=crop&q=80");
      card.innerHTML = `
        <div class="shop-card__img-wrap">
          <a href="store.html" onclick="event.stopPropagation()" class="shop-card__tag" style="background:#10b951;color:#fff;text-decoration:none;z-index:2;" title="View Nursery Storefront">🏪 Al-Rawabi Nursery</a>
          <button class="shop-card__wish"><i data-lucide="heart"></i></button>
          <img class="shop-card__img" alt="${mp.name}" src="${imgSrc}" onerror="this.onerror=null;this.src='https://images.unsplash.com/photo-1592841200221-a6898f307baa?w=500&auto=format&fit=crop&q=80';" />
        </div>
        <div class="shop-card__header">
          <h4 class="shop-card__name">${mp.name}</h4>
          <small style="color:#627468;font-size:14px;display:block;">${mp.botanical || "Certified Nursery Specimen"}</small>
        </div>
        <div class="shop-card__meta">
          <i class="shop-card__star" data-lucide="star"></i>
          <span class="shop-card__rating">4.9</span><span>(24)</span><span>·</span><span>${mp.sold || 12} sold</span>
        </div>
        <div class="shop-card__footer">
          <span class="shop-card__price">$${Number(mp.price).toFixed(2)}</span>
        </div>
      `;
      grid.prepend(card);
    });
    if (window.lucide) window.lucide.createIcons();
  }

  // Hook up wishlist buttons for cards
  const cards = document.querySelectorAll(".shop-card");
  const roomCategories = [
    ["workspace"],
    ["bedroom", "bathroom"],
    ["bedroom", "workspace"],
    ["bedroom", "workspace"],
    ["workspace"],
    ["bedroom", "bathroom"],
    ["bedroom", "workspace"],
    ["bedroom"],
    ["outdoor"],
    ["bedroom", "workspace"],
    ["workspace"],
    ["workspace"],
  ];
  const potSizes = [
    "large",
    "medium",
    "large",
    "medium",
    "medium",
    "small",
    "medium",
    "small",
    "large",
    "small",
    "small",
    "medium",
  ];
  const outOfStock = new Set(["Hibiscus", "Ficus"]);
  const englishName = (card) => {
    const match = (card.getAttribute("onclick") || "").match(/[?&]name=([^'&]+)/);
    try { return match ? decodeURIComponent(match[1]).trim() : ""; } catch { return ""; }
  };
  cards.forEach((card, index) => {
    const nameEl = card.querySelector(".shop-card__name");
    const priceEl = card.querySelector(".shop-card__price");
    const imgEl = card.querySelector(".shop-card__img");
    const wishBtn = card.querySelector(".shop-card__wish");
    const price = priceEl
      ? parseFloat(priceEl.textContent.replace("$", ""))
      : NaN;
    const image = imgEl ? imgEl.src : "";
    const id = "shop_" + index;

    const tagText =
      card.querySelector(".shop-card__tag")?.textContent.trim().toLowerCase() ||
      "";
    const primaryCategory =
      tagText.includes("outdoor") || tagText.includes("خارج")
        ? "outdoor"
        : "indoor";
    card.dataset.categories = [
      ...new Set([primaryCategory, ...(roomCategories[index] || [])]),
    ].join(" ");
    card.dataset.price = String(price);
    card.dataset.rating =
      card.querySelector(".shop-card__rating")?.textContent.trim() || "0";
    card.dataset.potSize = potSizes[index] || "medium";
    card.dataset.availability = outOfStock.has(englishName(card) || nameEl?.textContent.trim())
      ? "out-of-stock"
      : "in-stock";
    card.dataset.originalOrder = String(index);
    if (card.dataset.availability === "out-of-stock") {
      const badge = document.createElement("span");
      badge.className = "shop-card__stock-badge";
      badge.textContent = "Out of Stock";
      card.querySelector(".shop-card__img-wrap")?.append(badge);
    }

    if (nameEl && priceEl && imgEl && !card.querySelector(".shop-card__add")) {
      const addButton = document.createElement("button");
      addButton.type = "button";
      addButton.className = "shop-card__add";
      addButton.textContent = "Add to Cart";
      addButton.setAttribute(
        "aria-label",
        `Add ${nameEl.textContent.trim()} to cart`,
      );
      if (card.dataset.availability === "out-of-stock") {
        addButton.disabled = true;
        addButton.textContent = "Out of Stock";
      }
      addButton.addEventListener("click", (event) => {
        event.preventDefault();
        event.stopPropagation();
        if (typeof addToCart === "function") {
          const currentPrice =
            parseFloat(card.dataset.price || priceEl.textContent.replace("$", "")) ||
            price;
          addToCart(id, nameEl.textContent.trim(), currentPrice, image);
        }
      });
      card.appendChild(addButton);
    }

    if (nameEl && priceEl && imgEl && wishBtn) {
      const name = nameEl.textContent;
      const price = parseFloat(priceEl.textContent.replace("$", ""));
      const img = imgEl.src;
      const id = "shop_card_" + index; // Generate ID for hardcoded card

      wishBtn.addEventListener("click", (e) => {
        e.stopPropagation(); // Prevent card click (navigation)
        e.preventDefault();
        if (
          window.AgrismartAuth &&
          !window.AgrismartAuth.requireLogin("your wishlist")
        )
          return;

        if (typeof wishlist !== "undefined") {
          const filled = wishlist[id] ? true : false;
          const svg = wishBtn.querySelector("svg");

          if (filled) {
            delete wishlist[id];
            if (svg) {
              svg.setAttribute("fill", "none");
              svg.setAttribute("stroke", "currentColor");
            }
            if (typeof showToast === "function")
              showToast("Item removed from wishlist.");
          } else {
            wishlist[id] = { name, price, img };
            if (svg) {
              svg.setAttribute("fill", "#f84141");
              svg.setAttribute("stroke", "#f84141");
            }
            if (typeof showToast === "function")
              showToast("Added to wishlist!", "success");
          }

          if (typeof saveWishlist === "function") saveWishlist();
          if (typeof updateWishUI === "function") updateWishUI();
        }
      });

      // Initialize state after Lucide renders SVGs
      setTimeout(() => {
        if (typeof wishlist !== "undefined" && wishlist[id]) {
          const svg = wishBtn.querySelector("svg");
          if (svg) {
            svg.setAttribute("fill", "#f84141");
            svg.setAttribute("stroke", "#f84141");
          }
        }
      }, 100);
    }
  });

  const isArabic = () => document.documentElement.lang === "ar";
  /* ─── Care facts per plant (light it copes with, watering rhythm, pets) ─── */
  const CARE = {
    "fiddle leaf fig": { light: "bright", fits: ["medium", "bright"], water: 7, easy: false, pets: false },
    "peace lily": { light: "low", fits: ["low", "medium"], water: 7, easy: true, pets: false },
    "monstera deliciosa": { light: "medium", fits: ["medium"], water: 7, easy: false, pets: false },
    "snake plant": { light: "low", fits: ["low", "medium", "bright"], water: 14, easy: true, pets: false },
    "zz plant": { light: "low", fits: ["low", "medium"], water: 14, easy: true, pets: false },
    "spider plant": { light: "medium", fits: ["medium", "bright"], water: 7, easy: true, pets: true },
    orchid: { light: "medium", fits: ["medium"], water: 7, easy: false, pets: true },
    lavender: { light: "sun", fits: ["bright"], water: 7, easy: false, pets: false },
    hibiscus: { light: "sun", fits: ["bright"], water: 3, easy: false, pets: true },
    bamboo: { light: "low", fits: ["low", "medium"], water: 7, easy: true, pets: null },
    succulent: { light: "bright", fits: ["bright"], water: 14, easy: true, pets: null },
    ficus: { light: "bright", fits: ["medium", "bright"], water: 7, easy: false, pets: false },
  };
  const careOf = (card) => CARE[englishName(card).toLowerCase()];
  cards.forEach((card) => {
    const care = careOf(card);
    if (!care) return;
    card.dataset.fits = care.fits.join(" ");
    card.dataset.light = care.light;
    card.dataset.easy = care.easy ? "1" : "";
    card.dataset.pets = care.pets === true ? "safe" : care.pets === false ? "toxic" : "";
  });
  const careChips = () => {
    const ar = isArabic();
    const light = { low: ["Low light OK", "تتحمل ضوءاً ضعيفاً"], medium: ["Medium light", "ضوء متوسط"], bright: ["Bright light", "ضوء قوي"], sun: ["Full sun", "شمس مباشرة"] };
    cards.forEach((card) => {
      const care = careOf(card);
      if (!care) return;
      let list = card.querySelector(".shop-care");
      if (!list) {
        list = document.createElement("ul");
        list.className = "shop-care";
        card.querySelector(".shop-card__header")?.after(list);
      }
      const days = care.water;
      const water = ar ? `سقاية كل ${days} ${days <= 10 ? "أيام" : "يوماً"}` : `Water every ${days} days`;
      const chips = [
        `<li class="shop-care__chip shop-care__chip--light"><i data-lucide="sun"></i>${light[care.light][ar ? 1 : 0]}</li>`,
        `<li class="shop-care__chip shop-care__chip--water"><i data-lucide="droplet"></i>${water}</li>`,
      ];
      if (care.pets === true) chips.push(`<li class="shop-care__chip shop-care__chip--safe"><i data-lucide="paw-print"></i>${ar ? "آمنة للحيوانات الأليفة" : "Pet-safe"}</li>`);
      if (care.pets === false) chips.push(`<li class="shop-care__chip shop-care__chip--toxic"><i data-lucide="paw-print"></i>${ar ? "سامة للحيوانات الأليفة" : "Toxic to pets"}</li>`);
      list.innerHTML = chips.join("");
    });
    if (window.lucide) window.lucide.createIcons();
  };

  const categoryFilters = [...document.querySelectorAll(".category-filter")];
  const ratingFilters = [
    ...document.querySelectorAll(".review-stars__checkbox"),
  ];
  const sizeFilters = [...document.querySelectorAll(".pot-size-filter")];
  const availabilityFilters = [
    ...document.querySelectorAll(".availability-filter"),
  ];
  const minRange = document.getElementById("shopMinPrice");
  const maxRange = document.getElementById("shopMaxPrice");
  const minLabel = document.getElementById("shopMinPriceLabel");
  const maxLabel = document.getElementById("shopMaxPriceLabel");
  const priceFill = document.getElementById("shopPriceFill");
  const resultLabel = document.getElementById("shopResultCount");
  const activeFilters = document.getElementById("shopActiveFilters");
  const emptyState = document.getElementById("shopEmptyState");
  const sort = document.getElementById("shopSort");
  const matchLight = [...document.querySelectorAll('input[name="matchLight"]')];
  const matchTime = [...document.querySelectorAll('input[name="matchTime"]')];
  const matchPets = document.getElementById("matchPets");
  const picked = (list) => list.find((input) => input.checked)?.value || "any";
  const money = (value) => `$${Number(value).toFixed(2)}`;

  function updatePriceLabels() {
    minLabel.value = money(minRange.value);
    maxLabel.value = money(maxRange.value);
    const lower = (Number(minRange.value) / Number(minRange.max)) * 100;
    const upper = (Number(maxRange.value) / Number(maxRange.max)) * 100;
    priceFill.style.left = `${lower}%`;
    priceFill.style.width = `${Math.max(0, upper - lower)}%`;
  }

  function renderActiveFilters() {
    activeFilters.innerHTML =
      '<span class="sort-bar__filter-label">Active Filter:</span>';
    const chips = [
      ...categoryFilters
        .filter((input) => input.checked)
        .map((input) => ({
          label: input.nextElementSibling?.textContent.trim() || input.value,
          input,
        })),
      ...ratingFilters
        .filter((input) => input.checked)
        .map((input) => ({
          label: isArabic() ? `${input.value}+ نجوم` : `${input.value}+ Stars`,
          input,
        })),
      ...sizeFilters
        .filter((input) => input.checked)
        .map((input) => ({
          label: isArabic()
            ? { small: "أصيص صغير", medium: "أصيص متوسط", large: "أصيص كبير" }[
                input.value
              ]
            : `${input.value[0].toUpperCase()}${input.value.slice(1)} pot`,
          input,
        })),
      ...availabilityFilters
        .filter((input) => input.checked)
        .map((input) => ({
          label: isArabic()
            ? input.value === "in-stock"
              ? "متوفر"
              : "غير متوفر"
            : input.value === "in-stock"
              ? "In Stock"
              : "Out of Stock",
          input,
        })),
    ];
    const lightName = { low: ["Low light", "ضوء ضعيف"], medium: ["Medium light", "ضوء متوسط"], bright: ["Bright light", "ضوء قوي"] }[picked(matchLight)];
    if (lightName) chips.push({ label: lightName[isArabic() ? 1 : 0], reset: () => (matchLight[0].checked = true) });
    if (picked(matchTime) === "little") chips.push({ label: isArabic() ? "عناية سهلة" : "Easy care", reset: () => (matchTime[0].checked = true) });
    if (matchPets.checked) chips.push({ label: isArabic() ? "آمنة للحيوانات الأليفة" : "Pet-safe", reset: () => (matchPets.checked = false) });
    if (
      Number(minRange.value) > Number(minRange.min) ||
      Number(maxRange.value) < Number(maxRange.max)
    ) {
      chips.push({
        label: `${money(minRange.value)}–${money(maxRange.value)}`,
        clearPrice: true,
      });
    }
    chips.forEach((chip) => {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "sort-bar__filter-chip";
      button.textContent = `${chip.label} ×`;
      button.setAttribute("aria-label", `Remove ${chip.label} filter`);
      button.addEventListener("click", () => {
        if (chip.clearPrice) {
          minRange.value = minRange.min;
          maxRange.value = maxRange.max;
          updatePriceLabels();
        } else if (chip.reset) chip.reset();
        else chip.input.checked = false;
        updateShopResults();
      });
      activeFilters.append(button);
    });
  }

  function updateShopResults() {
    const categories = categoryFilters
      .filter((input) => input.checked)
      .map((input) => input.value);
    const ratings = ratingFilters
      .filter((input) => input.checked)
      .map((input) => Number(input.value));
    const sizes = sizeFilters
      .filter((input) => input.checked)
      .map((input) => input.value);
    const availability = availabilityFilters
      .filter((input) => input.checked)
      .map((input) => input.value);
    const min = Number(minRange.value);
    const max = Number(maxRange.value);
    const wantLight = picked(matchLight);
    const wantEasy = picked(matchTime) === "little";
    const wantSafe = matchPets.checked;
    const matching = wantLight !== "any" || wantEasy || wantSafe;
    let visibleCount = 0;

    [...cards].forEach((card) => {
      const cardCategories = card.dataset.categories.split(" ");
      const matches =
        (!categories.length ||
          categories.some((category) => cardCategories.includes(category))) &&
        Number(card.dataset.price) >= min &&
        Number(card.dataset.price) <= max &&
        (!ratings.length ||
          ratings.some((rating) => Number(card.dataset.rating) >= rating)) &&
        (!sizes.length || sizes.includes(card.dataset.potSize)) &&
        (!availability.length ||
          availability.includes(card.dataset.availability)) &&
        (!matching ||
          (card.dataset.fits &&
            (wantLight === "any" || card.dataset.fits.split(" ").includes(wantLight)) &&
            (!wantEasy || card.dataset.easy === "1") &&
            (!wantSafe || card.dataset.pets === "safe")));
      card.classList.toggle("is-filtered-out", !matches);
      if (matches) visibleCount += 1;
    });

    const sortOrder = sort.value;
    [...cards]
      .sort((a, b) => {
        if (sortOrder === "price-asc")
          return Number(a.dataset.price) - Number(b.dataset.price);
        if (sortOrder === "price-desc")
          return Number(b.dataset.price) - Number(a.dataset.price);
        if (sortOrder === "rating")
          return Number(b.dataset.rating) - Number(a.dataset.rating);
        // With a space described, plants made for exactly that light come first.
        const score = (card) => (matching && card.dataset.light === wantLight ? 2 : 0) + (matching && card.dataset.easy === "1" ? 1 : 0);
        return (
          score(b) - score(a) ||
          Number(a.dataset.originalOrder) - Number(b.dataset.originalOrder)
        );
      })
      .forEach((card) => card.parentNode.append(card));

    // "Best match" goes to the first plant left, only while a space is described.
    cards.forEach((card) => card.querySelector(".shop-card__best")?.remove());
    if (matching) {
      const first = [...cards].find((card) => !card.classList.contains("is-filtered-out"));
      if (first) {
        const badge = document.createElement("span");
        badge.className = "shop-card__best";
        badge.textContent = isArabic() ? "الأنسب لمكانك" : "Best match";
        first.querySelector(".shop-card__img-wrap")?.append(badge);
      }
    }
    cards.forEach((card) => card.classList.toggle("is-best", Boolean(card.querySelector(".shop-card__best"))));

    resultLabel.textContent = isArabic()
      ? `عرض ${visibleCount} من أصل ${cards.length} نبتة`
      : `Showing ${visibleCount} of ${cards.length} plants`;
    emptyState.hidden = visibleCount !== 0;
    document.querySelector(".pagination").hidden = visibleCount === 0;
    categoryFilters.forEach((input) => {
      const label = input.closest(".filter-label");
      label
        ?.querySelector(".filter-label__text--active")
        ?.classList.remove("filter-label__text--active");
      const text = label?.querySelector("span:not(.filter-indicator)");
      if (input.checked) text?.classList.add("filter-label__text--active");
      const indicator = label?.querySelector(".filter-indicator");
      if (indicator) indicator.hidden = !input.checked;
    });
    updatePriceLabels();
    renderActiveFilters();
    // Number of narrowing choices, shown on the panel heading and the mobile button.
    const activeCount = activeFilters.querySelectorAll(".sort-bar__filter-chip").length;
    ["shopFilterCount", "shopFilterCountMobile"].forEach((id) => {
      const badge = document.getElementById(id);
      if (!badge) return;
      badge.textContent = String(activeCount);
      badge.hidden = activeCount === 0;
    });
    careChips();
  }

  [
    ...categoryFilters,
    ...ratingFilters,
    ...sizeFilters,
    ...availabilityFilters,
  ].forEach((input) => input.addEventListener("change", updateShopResults));
  [...matchLight, ...matchTime, matchPets].forEach((input) => input.addEventListener("change", updateShopResults));
  minRange.addEventListener("input", () => {
    if (Number(minRange.value) > Number(maxRange.value))
      minRange.value = maxRange.value;
    updateShopResults();
  });
  maxRange.addEventListener("input", () => {
    if (Number(maxRange.value) < Number(minRange.value))
      maxRange.value = minRange.value;
    updateShopResults();
  });
  sort.addEventListener("change", updateShopResults);
  document.addEventListener("agrismart:languagechange", updateShopResults);
  // The language script may flip <html lang> just after it announces the change, so redo the generated text once it has settled.
  document.addEventListener("agrismart:languagechange", () => setTimeout(updateShopResults, 60));
  document.getElementById("clearShopFilters").addEventListener("click", () => {
    [
      ...categoryFilters,
      ...ratingFilters,
      ...sizeFilters,
      ...availabilityFilters,
    ].forEach((input) => {
      input.checked = false;
    });
    minRange.value = minRange.min;
    maxRange.value = maxRange.max;
    sort.value = "default";
    matchLight[0].checked = true;
    matchTime[0].checked = true;
    matchPets.checked = false;
    updateShopResults();
  });

  // Small screens: the filters open from a button instead of stacking above the products.
  const filterToggle = document.getElementById("shopFiltersToggle");
  const filterPanel = document.getElementById("shopFilterPanel");
  filterToggle?.addEventListener("click", () => {
    const open = filterPanel.classList.toggle("is-open");
    filterToggle.setAttribute("aria-expanded", String(open));
  });

  function applyStorefrontDiscounts() {
    if (!window.AgrismartDiscounts) return;
    const isAr =
      document.documentElement.lang === "ar" ||
      localStorage.getItem("agrismartLanguage") === "ar";

    document.querySelectorAll(".shop-card").forEach((card) => {
      const nameEl = card.querySelector(".shop-card__name");
      if (!nameEl) return;
      const name = nameEl.textContent.trim();
      const disc = window.AgrismartDiscounts.get(name);
      const footer = card.querySelector(".shop-card__footer");
      if (!footer) return;

      let discountEl = footer.querySelector(".shop-card__discount");
      let priceEl = footer.querySelector(".shop-card__price");
      let oldPriceEl = footer.querySelector(".shop-card__old-price");

      if (!card.dataset.basePrice) {
        if (oldPriceEl && oldPriceEl.textContent.includes("$")) {
          card.dataset.basePrice = oldPriceEl.textContent
            .replace("$", "")
            .trim();
        } else if (priceEl) {
          card.dataset.basePrice = priceEl.textContent
            .replace("$", "")
            .trim();
        }
      }

      if (disc && disc.percent > 0) {
        const orig =
          Number(disc.originalPrice) ||
          parseFloat(card.dataset.basePrice) ||
          25;
        const discounted =
          Number(disc.discountPrice) ||
          Number((orig * (1 - disc.percent / 100)).toFixed(2));

        if (!discountEl) {
          discountEl = document.createElement("span");
          discountEl.className = "shop-card__discount";
          footer.prepend(discountEl);
        }
        discountEl.textContent = isAr
          ? `خصم ${disc.percent}%`
          : `${disc.percent}%`;
        discountEl.style.display = "";

        if (priceEl) {
          priceEl.textContent = `$${discounted.toFixed(2)}`;
        }

        if (!oldPriceEl) {
          oldPriceEl = document.createElement("span");
          oldPriceEl.className = "shop-card__old-price";
          footer.appendChild(oldPriceEl);
        }
        oldPriceEl.textContent = `$${orig.toFixed(2)}`;
        oldPriceEl.style.display = "";

        card.dataset.price = String(discounted);
        card.dataset.hasAdminDiscount = "true";
      } else if (card.dataset.hasAdminDiscount) {
        const orig = parseFloat(card.dataset.basePrice) || 25;
        if (discountEl) discountEl.style.display = "none";
        if (oldPriceEl) oldPriceEl.style.display = "none";
        if (priceEl) priceEl.textContent = `$${orig.toFixed(2)}`;
        card.dataset.price = String(orig);
        delete card.dataset.hasAdminDiscount;
      }
    });
  }

  applyStorefrontDiscounts();
  window.addEventListener("agrismart:discountchange", () => {
    applyStorefrontDiscounts();
    updateShopResults();
  });
  document.addEventListener("agrismart:languagechange", applyStorefrontDiscounts);

  // Links from the home page ("Low-light room", "I have a pet", "No time") open the shop already matched:
  // /Shop?light=low|medium|bright, /Shop?pets=safe, /Shop?easy=1. Anything else is ignored.
  (function presetMatchFromLink() {
    const params = new URLSearchParams(window.location.search);
    const light = matchLight.find((input) => input.value === params.get("light"));
    if (light) light.checked = true;
    if (params.get("easy") === "1") {
      const little = matchTime.find((input) => input.value === "little");
      if (little) little.checked = true;
    }
    if (["safe", "1"].includes(params.get("pets"))) matchPets.checked = true;
    // The page opens with "Indoor" ticked. A shortcut should show every plant that fits, so untick it.
    if (light || params.get("easy") === "1" || matchPets.checked) {
      categoryFilters.forEach((input) => {
        input.checked = false;
      });
    }
  })();

  updateShopResults();
});
