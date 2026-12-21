(() => {
  const grid = document.getElementById("productGrid");
  if (!grid) return;

  const fertilizerProducts = [
    {
      id: "fertilizer-organic-plant-food",
      name: "Organic Plant Food Concentrate",
      price: 10.5,
      pack: "250 ML",
      quality: "organic beginner",
      description: "Gentle liquid feed for indoor and outdoor plants.",
      image: "assets/fertilizers/organic-plant-food.svg",
      rank: 13,
      newest: 15,
    },
    {
      id: "fertilizer-balanced-indoor-feed",
      name: "Balanced Indoor Plant Fertilizer",
      price: 8.75,
      pack: "250 ML",
      quality: "beginner",
      description: "Everyday nutrition for leafy houseplants.",
      image: "assets/fertilizers/indoor-balanced-feed.svg",
      rank: 14,
      newest: 14,
    },
    {
      id: "fertilizer-seaweed-extract",
      name: "Seaweed Plant Tonic",
      price: 12.5,
      pack: "250 ML",
      quality: "organic",
      description: "Seaweed-based tonic for a thriving garden.",
      image: "assets/fertilizers/seaweed-tonic.svg",
      rank: 15,
      newest: 16,
    },
    {
      id: "fertilizer-cactus-succulent-feed",
      name: "Cactus & Succulent Feed",
      price: 7.5,
      pack: "200 ML",
      quality: "beginner",
      description: "A measured feed made for succulents and cacti.",
      image: "assets/fertilizers/cactus-feed.svg",
      rank: 16,
      newest: 13,
    },
    {
      id: "fertilizer-slow-release-pellets",
      name: "Slow-Release Plant Food Pellets",
      price: 9.25,
      pack: "250 G",
      quality: "beginner",
      description: "Easy-to-measure pellets for steady, long-lasting feeding.",
      image: "assets/fertilizers/slow-release-pellets.svg",
      rank: 17,
      newest: 17,
    },
    {
      id: "fertilizer-orchid-bloom-feed",
      name: "Orchid Bloom Fertilizer",
      price: 8.5,
      pack: "200 ML",
      quality: "beginner",
      description: "A gentle liquid feed formulated for healthy orchid blooms.",
      image: "assets/fertilizers/orchid-bloom-feed.svg",
      rank: 18,
      newest: 18,
    },
    {
      id: "fertilizer-tomato-vegetable-feed",
      name: "Tomato & Vegetable Fertilizer",
      price: 11.75,
      pack: "500 ML",
      quality: "organic",
      description: "Garden nutrition for productive tomatoes and vegetables.",
      image: "assets/fertilizers/tomato-vegetable-feed.svg",
      rank: 19,
      newest: 19,
    },
    {
      id: "fertilizer-root-growth-starter",
      name: "Root Growth Starter",
      price: 9.75,
      pack: "250 G",
      quality: "beginner",
      description: "A planting-time starter to support strong new roots.",
      image: "assets/fertilizers/root-growth-starter.svg",
      rank: 20,
      newest: 20,
    },
    {
      id: "fertilizer-premium-worm-castings",
      name: "Premium Worm Castings",
      price: 13.5,
      pack: "1 KG",
      quality: "organic",
      description: "A rich, natural soil amendment for garden beds and pots.",
      image: "assets/fertilizers/worm-castings.svg",
      rank: 21,
      newest: 21,
    },
    {
      id: "fertilizer-citrus-plant-feed",
      name: "Citrus Plant Fertilizer",
      price: 10.25,
      pack: "500 ML",
      quality: "organic beginner",
      description:
        "Balanced liquid nutrition for lemon and other citrus trees.",
      image: "assets/fertilizers/citrus-plant-feed.svg",
      rank: 22,
      newest: 22,
    },
  ];

  // Pest & disease control items (category "protection").
  const protectionProducts = [
    {
      id: "protection-neem-oil-spray",
      name: "Neem Oil Spray",
      price: 9.5,
      pack: "250 ML",
      quality: "organic beginner",
      description: "Plant-based spray for aphids, mites and whiteflies on leaves.",
      image: "assets/protection/neem-oil-spray.svg",
      rank: 23,
      newest: 23,
    },
    {
      id: "protection-insecticidal-soap",
      name: "Insecticidal Soap Spray",
      price: 8.25,
      pack: "500 ML",
      quality: "beginner",
      description: "Gentle contact spray for aphids, mealybugs and spider mites.",
      image: "assets/protection/insecticidal-soap.svg",
      rank: 24,
      newest: 24,
    },
    {
      id: "protection-copper-fungicide",
      name: "Copper Fungicide Spray",
      price: 11,
      pack: "250 ML",
      quality: "",
      description: "Helps control leaf spot, rust and blight on garden plants.",
      image: "assets/protection/copper-fungicide.svg",
      rank: 25,
      newest: 25,
    },
    {
      id: "protection-powdery-mildew-treatment",
      name: "Powdery Mildew Treatment",
      price: 10,
      pack: "500 ML",
      quality: "",
      description: "Ready-to-use spray for the white powdery coating on leaves.",
      image: "assets/protection/powdery-mildew-treatment.svg",
      rank: 26,
      newest: 26,
    },
    {
      id: "protection-yellow-sticky-traps",
      name: "Yellow Sticky Traps",
      price: 5.5,
      pack: "10 PACK",
      quality: "beginner",
      description: "Catches fungus gnats, whiteflies and other flying pests.",
      image: "assets/protection/yellow-sticky-traps.svg",
      rank: 27,
      newest: 27,
    },
    {
      id: "protection-gnat-control-granules",
      name: "Fungus Gnat Control Granules",
      price: 7.75,
      pack: "200 G",
      quality: "organic",
      description: "Soil granules that target fungus gnat larvae in potted plants.",
      image: "assets/protection/gnat-control-granules.svg",
      rank: 28,
      newest: 28,
    },
    {
      id: "protection-diatomaceous-earth",
      name: "Diatomaceous Earth Powder",
      price: 8,
      pack: "400 G",
      quality: "organic",
      description: "Natural powder barrier for ants, slugs and crawling insects.",
      image: "assets/protection/diatomaceous-earth.svg",
      rank: 29,
      newest: 29,
    },
    {
      id: "protection-tool-disinfectant",
      name: "Pruning Tool Disinfectant",
      price: 6.75,
      pack: "250 ML",
      quality: "beginner",
      description: "Cleans blades between plants to help stop diseases spreading.",
      image: "assets/protection/tool-disinfectant.svg",
      rank: 30,
      newest: 30,
    },
  ];

  [
    ...fertilizerProducts.map((product) => ({ ...product, image: "/" + product.image.replace(/^\//, ""), type: "fertilizers", label: "Fertilizers", badge: "Plant care" })),
    ...protectionProducts.map((product) => ({ ...product, image: "/" + product.image.replace(/^\//, ""), type: "protection", label: "Plant Protection", badge: "Protection" })),
  ].forEach((product) => {
    const column = document.createElement("div");
    column.className = "col product-column";
    Object.assign(column.dataset, {
      category: product.type,
      quality: product.quality,
      price: String(product.price),
      productImage: product.image,
      rank: String(product.rank),
      newest: String(product.newest),
      productId: product.id,
    });
    column.innerHTML = `<article class="product-card h-100"><div class="product-image-wrap fertilizer-image-wrap"><span class="product-badge">${product.badge}</span><button class="wishlist-button" type="button" aria-label="Add ${product.name} to wishlist" aria-pressed="false"><i class="ag-ico ag-ico--heart" aria-hidden="true"></i></button><img class="fertilizer-product-image" src="${product.image}" alt="${product.name}, ${product.pack}" loading="lazy"></div><div class="product-info"><p class="product-category">${product.label}</p><h3>${product.name}</h3><p class="fertilizer-description">${product.description}</p><div class="product-price"><span>$${product.price.toFixed(2)}</span></div><button class="btn add-cart-button" type="button" data-product-name="${product.name}">Add to Cart</button></div></article>`;
    grid.append(column);
  });

  const cards = [...grid.querySelectorAll(".product-column")];
  const count = document.getElementById("resultCount");
  const emptyState = document.getElementById("emptyState");
  const sortSelect = document.getElementById("sortProducts");
  const minPrice = document.getElementById("minPrice");
  const maxPrice = document.getElementById("maxPrice");
  const selected = (selector) =>
    [...document.querySelectorAll(`${selector}:checked`)].map(
      (input) => input.value,
    );

  function updateProducts() {
    const categories = selected(".category-filter");
    const qualities = selected(".quality-filter");
    const low = Number(minPrice.value || 0);
    const high = Number(maxPrice.value || Infinity);
    let visible = 0;

    cards.forEach((card) => {
      const cardQualities = (card.dataset.quality || "").split(" ");
      const cardCategory = card.dataset.category || "";
      const isFertilizer = cardCategory === "fertilizers" || cardCategory === "protection";

      let categoryMatch = false;
      if (!categories.length) {
        categoryMatch = true;
      } else {
        const hasSeeds = categories.includes("seeds");
        const hasFertilizers = categories.includes("fertilizers");
        const specificSeedCats = categories.filter(
          (c) => c !== "seeds" && c !== "fertilizers" && c !== "protection",
        );

        if (isFertilizer) {
          categoryMatch = categories.includes(cardCategory);
        } else {
          // Card is a seed product (vegetables, herbs, flowers, fruits)
          if (specificSeedCats.length > 0) {
            categoryMatch = specificSeedCats.includes(cardCategory);
          } else if (hasSeeds) {
            categoryMatch = true;
          }
        }
      }

      const qualityMatch = qualities.every((quality) =>
        cardQualities.includes(quality),
      );
      const priceVal = Number(card.dataset.price);
      const priceMatch = priceVal >= low && priceVal <= high;

      const matches = categoryMatch && qualityMatch && priceMatch;
      card.classList.toggle("d-none", !matches);
      if (matches) visible += 1;
    });

    const order = sortSelect.value;
    cards
      .sort((a, b) => {
        if (order === "price-asc")
          return Number(a.dataset.price) - Number(b.dataset.price);
        if (order === "newest")
          return Number(b.dataset.newest) - Number(a.dataset.newest);
        return Number(a.dataset.rank) - Number(b.dataset.rank);
      })
      .forEach((card) => grid.append(card));

    count.textContent = visible;
    emptyState.classList.toggle("d-none", visible > 0);
  }

  document
    .querySelectorAll(".category-filter, .quality-filter")
    .forEach((input) => input.addEventListener("change", updateProducts));
  [minPrice, maxPrice].forEach((input) =>
    input.addEventListener("input", updateProducts),
  );
  sortSelect.addEventListener("change", updateProducts);
  document.getElementById("clearFilters").addEventListener("click", () => {
    document
      .querySelectorAll(".category-filter, .quality-filter")
      .forEach((input) => {
        input.checked = false;
      });
    minPrice.value = "0";
    maxPrice.value = "30";
    sortSelect.value = "featured";
    updateProducts();
  });

  document.querySelectorAll(".add-cart-button").forEach((button) => {
    button.addEventListener("click", () => {
      if (
        window.AgrismartAuth &&
        !window.AgrismartAuth.requireLogin("the shopping cart")
      )
        return;
      const name = button.dataset.productName;
      const card = button.closest(".product-column");
      const priceText = card.querySelector(
        ".sale-price, .product-price > span",
      ).textContent;
      const price = Number(priceText.replace(/[^\d.]/g, ""));
      const id =
        card.dataset.productId ||
        `seed-${name.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`;
      const isFertilizer = ["fertilizers", "protection"].includes(card.dataset.category);
      const image = isFertilizer
        ? card.dataset.productImage
        : typeof window.createSeedThumbnail === "function"
          ? window.createSeedThumbnail(name)
          : "assets/logo.svg";
      if (typeof window.addToCart === "function")
        window.addToCart(
          id,
          name,
          price,
          image,
          1,
          card.dataset.category === "protection" ? "Plant Protection" : isFertilizer ? "Fertilizers" : "Seeds",
        );
      const original = button.textContent;
      button.textContent = "Added ✓";
      button.classList.add("added");
      window.setTimeout(() => {
        button.textContent = original;
        button.classList.remove("added");
      }, 1200);
    });
  });

  const getWishlist = () => {
    if (window.AgrismartAuth) return window.AgrismartAuth.readUserData("agrismartWishlist", {});
    try { return JSON.parse(localStorage.getItem("agrismartWishlist")) || {}; } catch { return {}; }
  };
  const saveWishlist = (w) => {
    if (window.AgrismartAuth) window.AgrismartAuth.writeUserData("agrismartWishlist", w);
    else localStorage.setItem("agrismartWishlist", JSON.stringify(w));
    window.dispatchEvent(new Event("agrismart:wishlistchange"));
  };

  const syncWishlistButtons = () => {
    const w = getWishlist();
    document.querySelectorAll(".wishlist-button").forEach((button) => {
      const col = button.closest(".product-column");
      const name = col?.querySelector("h3")?.textContent?.trim() || "";
      const id = col?.dataset?.productId || "seed_" + name.toLowerCase().replace(/\s+/g, "_");
      const inWish = Boolean(w[id] || (name && Object.values(w).some((item) => item.name === name)));
      button.setAttribute("aria-pressed", String(inWish));
      button.innerHTML = '<i class="ag-ico ag-ico--heart" aria-hidden="true"></i>';
      button.style.color = inWish ? "#f84141" : "";
    });
  };

  document.querySelectorAll(".wishlist-button").forEach((button) => {
    button.addEventListener("click", () => {
      if (
        window.AgrismartAuth &&
        !window.AgrismartAuth.requireLogin("your wishlist")
      )
        return;
      const col = button.closest(".product-column");
      const name = col?.querySelector("h3")?.textContent?.trim() || "Item";
      const priceText = col?.querySelector(".product-price")?.textContent?.replace(/[^\d.-]/g, "") || "0";
      const price = parseFloat(priceText) || 0;
      const img = col?.querySelector("img")?.src || "";
      const id = col?.dataset?.productId || "seed_" + name.toLowerCase().replace(/\s+/g, "_");
      const w = getWishlist();
      if (w[id]) {
        delete w[id];
        button.setAttribute("aria-pressed", "false");
        button.innerHTML = '<i class="ag-ico ag-ico--heart" aria-hidden="true"></i>';
        button.style.color = "";
        if (typeof showToast === "function") showToast("Item removed from wishlist.");
      } else {
        w[id] = { name, price, img };
        button.setAttribute("aria-pressed", "true");
        button.innerHTML = '<i class="ag-ico ag-ico--heart" aria-hidden="true"></i>';
        button.style.color = "#f84141";
        if (typeof showToast === "function") showToast("Added to wishlist!", "success");
      }
      saveWishlist(w);
    });
  });
  syncWishlistButtons();
  window.addEventListener("agrismart:wishlistchange", syncWishlistButtons);

  // Check URL parameters for direct category filtering (e.g. ?category=flowers or ?cat=seeds)
  const params = new URLSearchParams(window.location.search);
  const paramCat = params.get("category") || params.get("cat");
  if (paramCat) {
    const matchingCb = document.querySelector(
      `.category-filter[value="${paramCat.toLowerCase()}"]`,
    );
    if (matchingCb) {
      matchingCb.checked = true;
    }
  }

  updateProducts();
})();
