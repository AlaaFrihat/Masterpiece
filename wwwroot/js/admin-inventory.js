document.addEventListener("DOMContentLoaded", () => {
  const toast = (msg) => {
    const el = document.getElementById("inventoryToast");
    if (!el) return;
    el.textContent = msg;
    el.classList.add("show");
    clearTimeout(el._timer);
    el._timer = setTimeout(() => el.classList.remove("show"), 2400);
  };

  const getLang = () =>
    localStorage.getItem("agrismartLanguage") ||
    localStorage.getItem("agrismartAdminLang") ||
    "en";

  // The starting list lives in admin-plants-seed.js so other admin pages can count the same plants.
  const initialPlants = window.AGRISMART_ADMIN_PLANTS_SEED || [];

  const STANDARD_BASE_PRICES = {
    "Fiddle Leaf Fig": 28.99,
    "Snake Plant": 19.99,
    "ZZ Plant": 24.00,
    "Peace Lily": 24.99,
    "Monstera Deliciosa": 34.99,
    "Phalaenopsis Orchid": 27.00,
    "Lucky Bamboo": 22.00,
    "French Lavender": 15.00,
    "Aloe Vera Medicinal": 14.50,
    "Bird of Paradise": 45.00,
    "Golden Pothos Devil’s Ivy": 16.00,
    "Jade Plant Money Tree": 19.00,
  };

  const savedPlantsStr = localStorage.getItem("agrismartAdminPlants");
  let plants = savedPlantsStr
    ? JSON.parse(savedPlantsStr)
    : initialPlants.map((p) => [...p]);

  // Ensure p[11] preserves the original standard un-discounted price
  plants.forEach((p) => {
    if (typeof p[11] === "undefined" || p[11] === null) {
      p[11] = STANDARD_BASE_PRICES[p[0]] || parseFloat(p[6].replace("$", "")) || 25;
    }
  });

  // Re-sync with AgrismartDiscounts if discounts were set
  if (window.AgrismartDiscounts && typeof window.AgrismartDiscounts.getAll === "function") {
    plants.forEach((p) => {
      const disc = window.AgrismartDiscounts.get(p[0]);
      if (disc && disc.percent > 0) {
        p[6] = `$${disc.discountPrice.toFixed(2)}`;
        p[8] = `${disc.percent}% OFF`;
      }
    });
  }

  // Filters State
  let searchQuery = "";
  let fastFocus = "all";
  let categoryFilter = "all";
  let roomFilter = "all";
  let stockFilter = "all";

  const rowsContainer = document.getElementById("inventoryRows");
  const selectedCountEl = document.getElementById("selectedCount");
  const selectAllEl = document.getElementById("selectAllCheckbox");
  const metricActiveEl = document.getElementById("metricActiveCount");
  const paginationInfo = document.getElementById("inventoryPaginationInfo");

  const updateSelectedCount = () => {
    const selected = plants.filter((p) => p[10]).length;
    const isAr = getLang() === "ar";
    if (selectedCountEl) {
      selectedCountEl.textContent = isAr
        ? `${selected} عناصر محددة`
        : `${selected} items selected`;
    }
  };

  const getFilteredPlants = () => {
    return plants.filter((p) => {
      const [name, genus, room, category, , , , stock, badge] = p;
      const fullText = `${name} ${genus} ${room} ${category}`.toLowerCase();

      // Search term
      if (searchQuery && !fullText.includes(searchQuery)) return false;

      // Fast Focus
      if (
        fastFocus === "foliage" &&
        !category.toLowerCase().includes("foliage")
      )
        return false;
      if (
        fastFocus === "succulents" &&
        !category.toLowerCase().includes("succulent") &&
        !category.toLowerCase().includes("cacti")
      )
        return false;
      if (
        fastFocus === "flowering" &&
        !category.toLowerCase().includes("flowering")
      )
        return false;
      if (
        fastFocus === "pots" &&
        !category.toLowerCase().includes("pot") &&
        !room.toLowerCase().includes("pot")
      )
        return false;
      if (
        fastFocus === "deals" &&
        !badge.includes("50%") &&
        !badge.includes("OFF")
      )
        return false;

      // Dropdown Category
      if (
        categoryFilter !== "all" &&
        !category.toLowerCase().includes(categoryFilter.toLowerCase())
      )
        return false;

      // Dropdown Room
      if (
        roomFilter !== "all" &&
        !room.toLowerCase().includes(roomFilter.toLowerCase())
      )
        return false;

      // Dropdown Stock
      if (
        stockFilter === "in-stock" &&
        (stock.includes("0 units") || stock.includes("left"))
      )
        return false;
      if (
        stockFilter === "low" &&
        !stock.includes("left") &&
        !stock.includes("Low")
      )
        return false;
      if (
        stockFilter === "depleted" &&
        !stock.includes("0 units") &&
        badge !== "DEPLETED"
      )
        return false;

      return true;
    });
  };

  // Database results are read-only here. Local bulk actions only apply to the legacy list.
  let inventory = [];
  function renderCatalog() {
    const matches = inventory.filter(p =>
      (categoryFilter === "db-all" || categoryFilter === "db-" + p.categoryId) &&
      [p.name,p.store,p.category].join(" ").toLowerCase().includes(searchQuery) &&
      (stockFilter === "all" || (stockFilter === "low" ? p.stock > 0 && p.stock <= 5 :
        stockFilter === "depleted" ? !p.stock : p.stock > 5)));
    rowsContainer.replaceChildren();
    for (const p of matches) {
      const row = document.createElement("tr");
      for (const value of ["",p.name,p.category,p.store,"$" + p.price.toFixed(2),p.stock,p.status]) {
        const cell = document.createElement("td");
        cell.textContent = value;
        row.append(cell);
      }
      rowsContainer.append(row);
    }
    if (paginationInfo) paginationInfo.textContent = matches.length + " catalog products";
    if (!matches.length) {
      const cell = rowsContainer.insertRow().insertCell();
      cell.colSpan = 7;
      cell.textContent = "No matching products.";
    }
  }

  const headers = [...document.querySelectorAll(".inventory-table thead th")].slice(1);
  const originalTitles = headers.map(el => el.textContent);
  const liveTitles = ["Product","Category","Store","Price","Stock","Status"];
  const render = () => {
    const live = categoryFilter.startsWith("db-");
    headers.forEach((el,i) => el.textContent = (live ? liveTitles : originalTitles)[i]);
    document.querySelectorAll(".bulk-bar,.focus-row,#roomFilter").forEach(el => el.style.display = live ? "none" : "");
    if (selectAllEl) selectAllEl.disabled = live;
    if (live) return renderCatalog();
    const filtered = getFilteredPlants();
    if (!rowsContainer) return;

    if (filtered.length === 0) {
      const isAr = getLang() === "ar";
      rowsContainer.innerHTML = `<tr><td colspan="7" style="text-align:center;padding:36px;color:#7a867f;font-size:13px;">${isAr ? "لم يتم العثور على نباتات مطابقة لخيارات التصفية." : "No botanical specimens match the active filters."}</td></tr>`;
      if (selectAllEl) selectAllEl.checked = false;
      if (paginationInfo)
        paginationInfo.textContent = isAr
          ? "عرض 0 من 0 شتلة"
          : "Showing 0 of 0 specimens";
      updateSelectedCount();
      return;
    }

    rowsContainer.innerHTML = filtered
      .map((p, i) => {
        const realCount =
          window.AgrismartStock && typeof window.AgrismartStock.getStock === "function"
            ? window.AgrismartStock.getStock("", p[0])
            : parseInt(p[7], 10) || 0;
        const isDepleted = realCount === 0;
        const isLow = realCount > 0 && realCount <= 5;
        const displayStock = isDepleted
          ? (getLang() === "ar" ? "0 شتلات (نفدت الكمية)" : "0 units (Sold Out)")
          : isLow
            ? (getLang() === "ar" ? `${realCount} متبقية (مخزون منخفض)` : `${realCount} left (Low Stock)`)
            : (getLang() === "ar" ? `${realCount} متوفرة بالمخزون` : `${realCount} in stock`);

        const stockWidth = isDepleted
          ? 0
          : isLow
            ? 18
            : Math.min(100, Math.max(25, realCount * 1.6));
        const isChecked = Boolean(p[10]);

        return `
        <tr data-index="${i}">
          <td><input type="checkbox" class="plant-check" data-name="${p[0]}" ${isChecked ? "checked" : ""} aria-label="Select ${p[0]}"></td>
          <td>
            <div class="inventory-specimen">
              <span class="inventory-thumb">♧</span>
              <span>
                <strong>${p[0]}</strong>${p[8] ? `<em>${p[8]}</em>` : ""}
                <small>${p[1]} · SKU-${String.fromCharCode(65 + (i % 26))}L-${String(i + 1).padStart(2, "0")}</small>
              </span>
            </div>
          </td>
          <td><strong>${p[2]}</strong><small>${p[3]}</small></td>
          <td><span class="soft-tag">☼ ${p[4]}</span><span class="soft-tag">♧ ${p[5]}</span></td>
          <td><strong>${p[6]}</strong><small>${p[8] === "50% OFF" ? "50% Special Deal" : "Standard Rate"}</small></td>
          <td>
            <strong class="stock ${isDepleted ? "empty" : ""}">${displayStock}</strong>
            <i class="stock-bar"><em style="width:${stockWidth}%"></em></i>
          </td>
          <td>♧ ${p[9]}</td>
        </tr>
      `;
      })
      .join("");

    // Update select-all state
    if (selectAllEl) {
      const allChecked = filtered.every((p) => p[10]);
      selectAllEl.checked = allChecked;
    }

    // Bind row checkbox clicks
    rowsContainer.querySelectorAll(".plant-check").forEach((input) => {
      input.addEventListener("change", (e) => {
        const name = e.target.dataset.name;
        const targetPlant = plants.find((p) => p[0] === name);
        if (targetPlant) {
          targetPlant[10] = e.target.checked;
        }
        updateSelectedCount();
        if (selectAllEl) {
          const allChecked = getFilteredPlants().every((p) => p[10]);
          selectAllEl.checked = allChecked;
        }
      });
    });

    updateSelectedCount();

    if (metricActiveEl) {
      metricActiveEl.innerHTML = `${plants.length} <em>SKUs total</em>`;
    }

    // Sale and low-stock cards are counted from the same list and stock numbers as the table above.
    if (window.AgrismartAdminStats) {
      const s = window.AgrismartAdminStats.summary(plants);
      const isAr = getLang() === "ar";
      const saleCount = document.getElementById("metricSaleCount");
      const saleNote = document.getElementById("metricSaleNote");
      const critCount = document.getElementById("metricCriticalCount");
      const critNote = document.getElementById("metricCriticalNote");
      if (saleCount) saleCount.textContent = s.onSale;
      if (saleNote) {
        saleNote.textContent = isAr
          ? `${s.onSale} من ${s.skus} أصناف`
          : `${s.onSale} of ${s.skus} SKUs discounted`;
      }
      if (critCount) {
        critCount.innerHTML = `${s.critical.length} <em>${isAr ? "منخفض أو نافد" : "Low or sold out"}</em>`;
      }
      if (critNote) {
        const names = s.critical.slice(0, 2).map((r) => r.name).join(", ");
        critNote.textContent = s.critical.length
          ? (isAr ? `! إعادة تخزين: ${names}` : `! Restock: ${names}`)
          : (isAr ? "المخزون بحالة جيدة" : "Stock levels are healthy");
      }
    }

    // "Fast focus" chips: counts come from the plant list, using the same tests the filters use.
    const focusTests = {
      all: () => true,
      foliage: (p) => p[3].toLowerCase().includes("foliage"),
      succulents: (p) => /succulent|cacti/i.test(p[3]),
      flowering: (p) => p[3].toLowerCase().includes("flowering"),
      pots: (p) => p[3].toLowerCase().includes("pot") || p[2].toLowerCase().includes("pot"),
      deals: (p) => (p[8] || "").includes("50%") || (p[8] || "").includes("OFF"),
    };
    const focusLabels = {
      all: ["All Stock", "كل المخزون", ""],
      foliage: ["Foliage", "نباتات مورقة", "♧ "],
      succulents: ["Succulents & Cacti", "عصاريات وصبار", "♧ "],
      flowering: ["Flowering Tropics", "مزهرة استوائية", "✿ "],
      pots: ["Pots & Vessels", "أصص ومراكن", "♧ "],
      deals: ["Active 50% Deals", "عروض 50% النشطة", "◉ "],
    };
    document.querySelectorAll(".focus-row button[data-focus]").forEach((btn) => {
      const key = btn.dataset.focus;
      if (!focusTests[key] || !focusLabels[key]) return;
      const [en, ar, icon] = focusLabels[key];
      btn.textContent = `${icon}${getLang() === "ar" ? ar : en} (${plants.filter(focusTests[key]).length})`;
    });

    if (paginationInfo) {
      const isAr = getLang() === "ar";
      paginationInfo.textContent = isAr
        ? `عرض 1 إلى ${filtered.length} من أصل ${plants.length} شتلة`
        : `Showing 1 to ${filtered.length} of ${plants.length} specimens`;
    }
  };

  // Select all toggle
  if (selectAllEl) {
    selectAllEl.addEventListener("change", (e) => {
      const checked = e.target.checked;
      const filtered = getFilteredPlants();
      filtered.forEach((p) => {
        p[10] = checked;
      });
      render();
    });
  }

  // Fast focus filters
  document.querySelectorAll(".focus-row button[data-focus]").forEach((btn) => {
    btn.addEventListener("click", () => {
      document
        .querySelectorAll(".focus-row button")
        .forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      fastFocus = btn.dataset.focus || "all";
      render();
    });
  });

  // Dropdown Category Filter
  const catFilterEl = document.getElementById("catFilter");
  if (catFilterEl) {
    Promise.all(["admin","inventory"].map(async path => {
      const response = await fetch("/api/categories/" + path);
      if (!response.ok) throw Error();
      return response.json();
    })).then(([groups,products]) => {
      inventory = products;
      const options = document.createElement("optgroup");
      options.label = "Store catalog";
      options.append(new Option("All database products","db-all"));
      for (const c of groups)
        options.append(new Option(getLang() === "ar" && c.nameAr ? c.nameAr : c.name, "db-" + c.id));
      catFilterEl.prepend(options);
    }).catch(() => toast("Could not load database inventory."));
    catFilterEl.addEventListener("change", (e) => {
      categoryFilter = e.target.value;
      render();
    });
  }

  // Dropdown Room Filter
  const roomFilterEl = document.getElementById("roomFilter");
  if (roomFilterEl) {
    roomFilterEl.addEventListener("change", (e) => {
      roomFilter = e.target.value;
      render();
    });
  }

  // Dropdown Stock Filter
  const stockFilterEl = document.getElementById("stockFilter");
  if (stockFilterEl) {
    stockFilterEl.addEventListener("change", (e) => {
      stockFilter = e.target.value;
      render();
    });
  }

  // Reset Filters
  const resetBtn = document.getElementById("resetFiltersBtn");
  if (resetBtn) {
    resetBtn.addEventListener("click", () => {
      searchQuery = "";
      fastFocus = "all";
      categoryFilter = "all";
      roomFilter = "all";
      stockFilter = "all";

      const plantSearch = document.getElementById("plantSearch");
      if (plantSearch) plantSearch.value = "";
      const invSearch = document.getElementById("inventorySearch");
      if (invSearch) invSearch.value = "";

      if (catFilterEl) catFilterEl.value = "all";
      if (roomFilterEl) roomFilterEl.value = "all";
      if (stockFilterEl) stockFilterEl.value = "all";

      document.querySelectorAll(".focus-row button").forEach((b) => {
        b.classList.toggle("active", b.dataset.focus === "all");
      });

      render();
      toast(
        getLang() === "ar"
          ? "تمت إعادة ضبط فلاتر البحث"
          : "Filters reset to default",
      );
    });
  }

  // Search Inputs
  const handleSearch = (val) => {
    searchQuery = val.trim().toLowerCase();
    render();
  };

  const plantSearchInput = document.getElementById("plantSearch");
  if (plantSearchInput) {
    plantSearchInput.addEventListener("input", (e) =>
      handleSearch(e.target.value),
    );
  }

  const topSearchInput = document.getElementById("inventorySearch");
  if (topSearchInput) {
    topSearchInput.addEventListener("input", (e) => {
      if (plantSearchInput) plantSearchInput.value = e.target.value;
      handleSearch(e.target.value);
    });
  }

  // Bulk Actions & Custom Discount Modal
  const discountModal = document.getElementById("discountModal");
  const closeDiscountModal = document.getElementById("closeDiscountModal");
  const cancelDiscountBtn = document.getElementById("cancelDiscountBtn");
  const applyDiscountBtn = document.getElementById("applyDiscountBtn");
  const customDiscountPercent = document.getElementById("customDiscountPercent");
  const discountPreviewList = document.getElementById("discountPreviewList");
  const discountPresetBtns = document.querySelectorAll(".preset-btn");

  const updateDiscountPreview = (percent) => {
    if (!discountPreviewList) return;
    const isAr = getLang() === "ar";
    const selected = plants.filter((p) => p[10]);
    const pct = Math.max(0, Math.min(95, parseInt(percent, 10) || 0));

    if (!selected.length) {
      discountPreviewList.innerHTML = `<div style="color: #94a3b8; text-align: center; padding: 12px;">${
        isAr ? "لم يتم تحديد أي نباتات" : "No botanical items selected"
      }</div>`;
      return;
    }

    discountPreviewList.innerHTML = selected
      .map((p) => {
        const orig =
          p[11] ||
          STANDARD_BASE_PRICES[p[0]] ||
          parseFloat(p[6].replace("$", "")) ||
          25;

        if (pct === 0) {
          return `
          <div data-preview-row style="display: flex; justify-content: space-between; align-items: center; padding: 8px 10px; background: #fff; border: 1px solid #e2e8f0; border-radius: 6px;">
            <div>
              <strong style="color: #1e293b;">${p[0]}</strong>
            </div>
            <div style="text-align: right;">
              <span style="font-weight: 700; color: #334155;">$${orig.toFixed(2)}</span>
              <span style="font-size: 11px; color: #64748b; margin-left: 6px;">(${isAr ? "السعر القياسي" : "Standard Rate"})</span>
            </div>
          </div>`;
        }

        const discounted = Number((orig * (1 - pct / 100)).toFixed(2));
        const saving = Number((orig - discounted).toFixed(2));

        return `
        <div data-preview-row style="display: flex; justify-content: space-between; align-items: center; padding: 8px 10px; background: #fff; border: 1px solid #e2e8f0; border-radius: 6px;">
          <div>
            <strong style="color: #1e293b;">${p[0]}</strong>
            <span style="font-size: 11px; color: #64748b; margin-left: 6px;">(${isAr ? "السابق" : "Orig"}: <del>$${orig.toFixed(2)}</del>)</span>
          </div>
          <div style="text-align: right;">
            <span style="font-weight: 800; color: #15803d; font-size: 13px;">$${discounted.toFixed(2)}</span>
            <span style="font-size: 11px; color: #dc2626; margin-left: 6px; font-weight: 600;">(-$${saving.toFixed(2)} | ${pct}%)</span>
          </div>
        </div>`;
      })
      .join("");
  };

  const syncPresetButtons = (val) => {
    discountPresetBtns.forEach((btn) => {
      const p = parseInt(btn.dataset.percent, 10);
      if (p === val) {
        btn.classList.add("is-active");
      } else {
        btn.classList.remove("is-active");
      }
    });
  };

  const openDiscountModal = () => {
    const selected = plants.filter((p) => p[10]);
    const isAr = getLang() === "ar";
    if (!selected.length) {
      toast(isAr ? "يرجى تحديد شتلات أولاً" : "Select botanical items first");
      return;
    }

    if (discountModal) {
      discountModal.hidden = false;
      const title = document.getElementById("discountModalTitle");
      const sub = document.getElementById("discountModalSubtitle");
      if (title) {
        title.textContent = isAr
          ? "تحديد نسبة الخصم المخصصة"
          : "Set Custom Discount";
      }
      if (sub) {
        sub.textContent = isAr
          ? `حدد نسبة الخصم المراد تطبيقها على (${selected.length}) نباتات محددة وتحديث المتجر المباشر فوراً.`
          : `Specify discount percentage to apply across ${selected.length} selected items and synchronize directly with the live storefront.`;
      }
      if (cancelDiscountBtn) {
        cancelDiscountBtn.textContent = isAr ? "إلغاء" : "Cancel";
      }
      if (applyDiscountBtn) {
        applyDiscountBtn.textContent = isAr
          ? "✓ تطبيق على المتجر والمخزون"
          : "✓ Apply to Store & Inventory";
      }

      const initialVal = customDiscountPercent
        ? parseInt(customDiscountPercent.value, 10) || 15
        : 15;
      syncPresetButtons(initialVal);
      updateDiscountPreview(initialVal);
    }
  };

  const closeDiscountModalFunc = () => {
    if (discountModal) discountModal.hidden = true;
  };

  const bulkDiscountBtn = document.getElementById("bulkDiscountBtn");
  if (bulkDiscountBtn) {
    bulkDiscountBtn.addEventListener("click", openDiscountModal);
  }
  if (closeDiscountModal) {
    closeDiscountModal.addEventListener("click", closeDiscountModalFunc);
  }
  if (cancelDiscountBtn) {
    cancelDiscountBtn.addEventListener("click", closeDiscountModalFunc);
  }
  if (discountModal) {
    discountModal.addEventListener("click", (e) => {
      if (e.target === discountModal) closeDiscountModalFunc();
    });
  }

  discountPresetBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      const val = parseInt(btn.dataset.percent, 10) || 0;
      if (customDiscountPercent) customDiscountPercent.value = val;
      syncPresetButtons(val);
      updateDiscountPreview(val);
    });
  });

  if (customDiscountPercent) {
    customDiscountPercent.addEventListener("input", (e) => {
      const val = Math.max(0, Math.min(95, parseInt(e.target.value, 10) || 0));
      syncPresetButtons(val);
      updateDiscountPreview(val);
    });
  }

  if (applyDiscountBtn) {
    applyDiscountBtn.addEventListener("click", () => {
      const isAr = getLang() === "ar";
      const selected = plants.filter((p) => p[10]);
      if (!selected.length) {
        toast(isAr ? "يرجى تحديد شتلات أولاً" : "Select botanical items first");
        closeDiscountModalFunc();
        return;
      }

      const pct = customDiscountPercent
        ? Math.max(
            0,
            Math.min(95, parseInt(customDiscountPercent.value, 10) || 0),
          )
        : 15;

      selected.forEach((p) => {
        const orig =
          p[11] ||
          STANDARD_BASE_PRICES[p[0]] ||
          parseFloat(p[6].replace("$", "")) ||
          25;
        p[11] = orig;

        if (pct === 0) {
          p[6] = `$${orig.toFixed(2)}`;
          if (p[8] && p[8].includes("% OFF")) p[8] = "";
          if (
            window.AgrismartDiscounts &&
            typeof window.AgrismartDiscounts.remove === "function"
          ) {
            window.AgrismartDiscounts.remove(p[0]);
          }
        } else {
          const discounted = Number((orig * (1 - pct / 100)).toFixed(2));
          p[6] = `$${discounted.toFixed(2)}`;
          p[8] = `${pct}% OFF`;
          if (
            window.AgrismartDiscounts &&
            typeof window.AgrismartDiscounts.set === "function"
          ) {
            window.AgrismartDiscounts.set(p[0], pct, orig);
          }
        }
      });

      // Persist to localStorage
      try {
        localStorage.setItem("agrismartAdminPlants", JSON.stringify(plants));
      } catch (_) {}

      render();
      closeDiscountModalFunc();

      if (pct === 0) {
        toast(
          isAr
            ? `تمت إزالة الخصم واستعادة الأسعار الأصلية لـ ${selected.length} نبتة`
            : `Removed discount and restored standard prices for ${selected.length} items`,
        );
      } else {
        toast(
          isAr
            ? `تم تطبيق خصم ${pct}% على ${selected.length} نبتة وتحديث المتجر مباشرة`
            : `Applied ${pct}% discount to ${selected.length} items & updated live store`,
        );
      }
    });
  }

  const bulkCareTagBtn = document.getElementById("bulkCareTagBtn");
  if (bulkCareTagBtn) {
    bulkCareTagBtn.addEventListener("click", () => {
      const selected = plants.filter((p) => p[10]);
      if (!selected.length) {
        toast(
          getLang() === "ar"
            ? "يرجى تحديد شتلات أولاً"
            : "Select botanical items first",
        );
        return;
      }
      selected.forEach((p) => {
        p[8] = "VERIFIED CARE";
      });
      render();
      toast(
        getLang() === "ar"
          ? `تم تحديث بطاقات الرعاية لـ ${selected.length} نبتة`
          : `Care tags updated for ${selected.length} items`,
      );
    });
  }

  const bulkAssignRoomBtn = document.getElementById("bulkAssignRoomBtn");
  if (bulkAssignRoomBtn) {
    bulkAssignRoomBtn.addEventListener("click", () => {
      const selected = plants.filter((p) => p[10]);
      if (!selected.length) {
        toast(
          getLang() === "ar"
            ? "يرجى تحديد شتلات أولاً"
            : "Select botanical items first",
        );
        return;
      }
      selected.forEach((p) => {
        p[2] = "Indoor Room";
      });
      render();
      toast(
        getLang() === "ar"
          ? `تم تعيين الغرفة كـ (غرفة معيشة) لـ ${selected.length} نبتة`
          : `Assigned to Indoor Living for ${selected.length} items`,
      );
    });
  }

  const bulkArchiveBtn = document.getElementById("bulkArchiveBtn");
  if (bulkArchiveBtn) {
    bulkArchiveBtn.addEventListener("click", () => {
      const selectedCount = plants.filter((p) => p[10]).length;
      if (!selectedCount) {
        toast(
          getLang() === "ar"
            ? "يرجى تحديد شتلات أولاً للأرشفة"
            : "Select botanical items to archive",
        );
        return;
      }
      plants = plants.filter((p) => !p[10]);
      try { localStorage.setItem("agrismartAdminPlants", JSON.stringify(plants)); } catch (_) {}
      render();
      toast(
        getLang() === "ar"
          ? `تمت أرشفة ${selectedCount} نبتة من الكتالوج`
          : `Archived ${selectedCount} items from live catalog`,
      );
    });
  }

  // Header Export Buttons
  const exportTagsBtn = document.getElementById("exportTagsBtn");
  if (exportTagsBtn) {
    exportTagsBtn.addEventListener("click", () => {
      const csv = [
        [
          "Common Name",
          "Latin Genus",
          "Placement Room",
          "Category",
          "Light",
          "Watering",
          "Price",
          "Stock",
          "Badge",
          "Sales Volume",
        ],
        ...plants.map((p) => [
          p[0],
          p[1],
          p[2],
          p[3],
          p[4],
          p[5],
          p[6],
          p[7],
          p[8],
          p[9],
        ]),
      ]
        .map((r) =>
          r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(","),
        )
        .join("\n");

      const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
      const link = document.createElement("a");
      link.href = URL.createObjectURL(blob);
      link.download = "agrismart-botanicals-inventory.csv";
      link.click();
      URL.revokeObjectURL(link.href);
      toast(
        getLang() === "ar"
          ? "تم تصدير ملف الباركود والمخزون بنجاح"
          : "Botanical tags exported as CSV",
      );
    });
  }

  const bulkPriceBtn = document.getElementById("bulkPriceBtn");
  if (bulkPriceBtn) {
    bulkPriceBtn.addEventListener("click", () => {
      plants.forEach((p) => {
        const val = parseFloat(p[6].replace("$", "")) || 20;
        p[6] = `$${(val * 1.05).toFixed(2)}`;
      });
      try { localStorage.setItem("agrismartAdminPlants", JSON.stringify(plants)); } catch (_) {}
      render();
      toast(
        getLang() === "ar"
          ? "تم تحديث أسعار الكتالوج (+5% تعديل موسمي)"
          : "Prices updated across catalog (+5% seasonal adjustment)",
      );
    });
  }

  const printBtn = document.getElementById("printTagsBtn");
  if (printBtn) {
    printBtn.addEventListener("click", () => {
      toast(
        getLang() === "ar"
          ? "تم إرسال بطاقات النباتات للطباعة"
          : "Botanical tags queued for printing",
      );
    });
  }

  // Modal: Add New Botanical
  const modal = document.getElementById("botanicalModal");
  const addBtn = document.getElementById("addBotanicalBtn");
  const closeBtn = document.getElementById("closeBotanicalModal");
  const form = document.getElementById("botanicalForm");

  if (addBtn && modal) {
    addBtn.addEventListener("click", () => {
      modal.hidden = false;
      document.getElementById("botanicalName")?.focus();
    });
  }

  if (closeBtn && modal) {
    closeBtn.addEventListener("click", () => {
      modal.hidden = true;
    });
  }

  if (modal) {
    modal.addEventListener("click", (e) => {
      if (e.target === modal) modal.hidden = true;
    });
  }

  if (form) {
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const name = document.getElementById("botanicalName").value.trim();
      const genus = document.getElementById("botanicalGenus").value.trim();
      const room = document.getElementById("botanicalRoom").value;
      const category = document.getElementById("botanicalCategory").value;
      const sun =
        document.getElementById("botanicalSun").value.trim() ||
        "Bright Indirect";
      const water =
        document.getElementById("botanicalWater").value.trim() || "1x/wk";
      const price = `$${parseFloat(document.getElementById("botanicalPrice").value || 25).toFixed(2)}`;
      const stockNum = parseInt(
        document.getElementById("botanicalStock").value || 30,
        10,
      );
      const stock = `${stockNum} in stock`;
      const badge = document.getElementById("botanicalBadge").value || "NEW";

      if (!name || !genus) return;

      plants.unshift([
        name,
        genus,
        room,
        category,
        sun,
        water,
        price,
        stock,
        badge,
        0,
        false,
        parseFloat(document.getElementById("botanicalPrice").value || 25),
      ]);
      try { localStorage.setItem("agrismartAdminPlants", JSON.stringify(plants)); } catch (_) {}
      form.reset();
      modal.hidden = true;
      render();
      toast(
        getLang() === "ar"
          ? `تمت إضافة ${name} إلى الكتالوج بنجاح`
          : `Added ${name} to live catalog`,
      );
    });
  }

  // Range switch listener
  window.addEventListener("agrismart:rangechange", (e) => {
    toast(
      `${getLang() === "ar" ? "الفترة المحددة:" : "Range switched:"} ${e.detail.range}`,
    );
  });

  // Language change listener
  window.addEventListener("agrismart:languagechange", () => {
    updateSelectedCount();
    render();
  });

  // Automated test query parameters
  if (location.search.includes("apply_discount_20=1")) {
    const selected = plants.filter((p) => p[10]);
    if (selected.length) {
      selected.forEach((p) => {
        const orig =
          p[11] ||
          STANDARD_BASE_PRICES[p[0]] ||
          parseFloat(p[6].replace("$", "")) ||
          25;
        p[11] = orig;
        const discounted = Number((orig * 0.8).toFixed(2));
        p[6] = `$${discounted.toFixed(2)}`;
        p[8] = "20% OFF";
        if (
          window.AgrismartDiscounts &&
          typeof window.AgrismartDiscounts.set === "function"
        ) {
          window.AgrismartDiscounts.set(p[0], 20, orig);
        }
      });
      try {
        localStorage.setItem("agrismartAdminPlants", JSON.stringify(plants));
      } catch (_) {}
    }
  }

  // Initial render
  render();

  if (location.search.includes("open_discount=1")) {
    openDiscountModal();
  }
});
