(() => {
  const STORAGE_KEY = "agrismartNurseriesData_v1";

  // Default Mock Datasets
  const DEFAULT_DATA = {
    pending: [
      {
        id: "n-p-1",
        nameEn: "Petra Heritage Wild Flora",
        nameAr: "مشتل البتراء للنباتات البرية والأشجار التراثية",
        ownerEn: "Eng. Zaid Al-Omari",
        ownerAr: "م. زيد العمري",
        cityEn: "Amman",
        cityAr: "عمان (سحاب)",
        phone: "+962 7 9811 2345",
        email: "zaid@petraflora.jo",
        permit: "MOA-JO-2026-9041",
        specializationEn: "Native & Wild Flora",
        specializationAr: "نباتات برية نادرة وأشجار تراثية",
        capacityEn: "22,000 specimens",
        capacityAr: "22,000 شتلة",
        facilitiesEn: "4 Automated Greenhouses",
        facilitiesAr: "4 بيوت محمية مؤتمتة",
        appliedDateEn: "Today 08:30 AM",
        appliedDateAr: "اليوم 08:30 صباحاً",
        status: "pending",
        docsVerified: true,
        inspectionStatusEn: "Inspection Passed",
        inspectionStatusAr: "اجتاز المعاينة الميدانية",
      },
      {
        id: "n-p-2",
        nameEn: "Rawabi Jerash Greenhouses",
        nameAr: "مشتل روابي جرش للأشجار المثمرة والزيتون",
        ownerEn: "Ahmad Al-Otoum",
        ownerAr: "أحمد العتوم",
        cityEn: "Jerash",
        cityAr: "جرش (سوف)",
        phone: "+962 7 7722 9901",
        email: "contact@jerashgreen.com",
        permit: "MOA-JO-2026-7712",
        specializationEn: "Fruit & Olive",
        specializationAr: "أشجار مثمرة وزيتون رومي معمر",
        capacityEn: "15,000 specimens",
        capacityAr: "15,000 شتلة",
        facilitiesEn: "Open Terrace + 2 Tunnels",
        facilitiesAr: "مساحات مفتوحة وبيتان بلاستيكيان",
        appliedDateEn: "Today 10:15 AM",
        appliedDateAr: "اليوم 10:15 صباحاً",
        status: "pending",
        docsVerified: true,
        inspectionStatusEn: "Pending Documents",
        inspectionStatusAr: "مراجعة الشهادة الصحية",
      },
      {
        id: "n-p-3",
        nameEn: "Black Iris Succulent Lab",
        nameAr: "مختبر السوسنة للصباريات والعصاريات النادرة",
        ownerEn: "Dr. Deena Al-Hadidi",
        ownerAr: "د. دينا الحديدي",
        cityEn: "Balqa",
        cityAr: "البلقاء (السلط)",
        phone: "+962 7 8844 5512",
        email: "info@blackiris-lab.jo",
        permit: "MOA-JO-2026-5541",
        specializationEn: "Succulents & Cacti",
        specializationAr: "عصاريات وصباريات نادرة وأصص حجرية",
        capacityEn: "30,000 specimens",
        capacityAr: "30,000 نبتة وعصارية",
        facilitiesEn: "Tissue Culture Lab + 5 Glasshouses",
        facilitiesAr: "مختبر تكاثر نسيجي + 5 بيوت زجاجية",
        appliedDateEn: "Yesterday 04:00 PM",
        appliedDateAr: "أمس 04:00 مساءً",
        status: "pending",
        docsVerified: true,
        inspectionStatusEn: "Inspection Passed",
        inspectionStatusAr: "اعتماد الصحة النباتية كامل",
      },
      {
        id: "n-p-4",
        nameEn: "Pharaoh Exotic Orchids",
        nameAr: "مشتل فيرو للأزهار الاستوائية والأوركيد",
        ownerEn: "Samer Qasim",
        ownerAr: "سامر قاسم",
        cityEn: "Amman",
        cityAr: "عمان (طريق المطار)",
        phone: "+962 7 9555 1289",
        email: "samer@pharaohflora.com",
        permit: "MOA-JO-2026-6189",
        specializationEn: "Flowering & Orchids",
        specializationAr: "أزهار نادرة وأوركيد استوائي معلق",
        capacityEn: "8,500 specimens",
        capacityAr: "8,500 شتلة مزهرة",
        facilitiesEn: "High-Humid Chamber + 2 Hubs",
        facilitiesAr: "حجرات رطوبة عالية ومحطتا توزيع",
        appliedDateEn: "2 days ago",
        appliedDateAr: "قبل يومين",
        status: "pending",
        docsVerified: true,
        inspectionStatusEn: "Site Audit Pending",
        inspectionStatusAr: "بانتظار تدقيق التبريد",
      },
      {
        id: "n-p-5",
        nameEn: "North Clean-Air Botanical Center",
        nameAr: "مشتل الشمال للنباتات المورقة المنقية للهواء",
        ownerEn: "Layla Al-Shboul",
        ownerAr: "ليلى الشبول",
        cityEn: "Irbid",
        cityAr: "إربد (الحصن)",
        phone: "+962 7 7633 8810",
        email: "layla@northair.jo",
        permit: "MOA-JO-2026-4402",
        specializationEn: "Indoor Foliage",
        specializationAr: "نباتات داخلية مورقة ومنقية للسموم",
        capacityEn: "19,000 specimens",
        capacityAr: "19,000 شتلة",
        facilitiesEn: "3 Climate Shelters",
        facilitiesAr: "3 بيوت محمية بمستشعرات مناخ",
        appliedDateEn: "3 days ago",
        appliedDateAr: "قبل 3 أيام",
        status: "pending",
        docsVerified: true,
        inspectionStatusEn: "Inspection Passed",
        inspectionStatusAr: "مطابق لمعايير الشحن الفوري",
      },
    ],
    active: [
      {
        id: "n-a-1",
        nameEn: "Amman Central Greenhouse Hub",
        nameAr: "مجمع مشاتل عمان المركزي",
        cityEn: "Amman",
        cityAr: "عمان",
        specializationEn: "Indoor Foliage",
        specializationAr: "نباتات زينة داخلية",
        facilitiesEn: "8 Smart Greenhouses",
        facilitiesAr: "8 بيوت ذكية",
        skus: 48,
        rating: "4.9 ★",
        ordersMonth: 520,
        commission: "12%",
        status: "active",
      },
      {
        id: "n-a-2",
        nameEn: "Al-Salt Evergreen Nursery",
        nameAr: "مشتل السلط الدائم الخضرة",
        cityEn: "Balqa",
        cityAr: "البلقاء / السلط",
        specializationEn: "Fruit & Olive",
        specializationAr: "أشجار مثمرة وزيتون",
        facilitiesEn: "Valley Terraces",
        facilitiesAr: "مدرجات الوادي",
        skus: 34,
        rating: "4.8 ★",
        ordersMonth: 380,
        commission: "10%",
        status: "active",
      },
      {
        id: "n-a-3",
        nameEn: "Jordan Valley Tropicals",
        nameAr: "مزارع وادي الأردن الاستوائية",
        cityEn: "Balqa",
        cityAr: "الأغوار الوسطى",
        specializationEn: "Flowering & Orchids",
        specializationAr: "نباتات استوائية ومزهرة",
        facilitiesEn: "6 Subtropical Hubs",
        facilitiesAr: "6 منشآت شبه استوائية",
        skus: 52,
        rating: "4.9 ★",
        ordersMonth: 610,
        commission: "14%",
        status: "active",
      },
      {
        id: "n-a-4",
        nameEn: "Irbid Regional Flora Center",
        nameAr: "مركز عروس الشمال للنباتات",
        cityEn: "Irbid",
        cityAr: "إربد",
        specializationEn: "Indoor Foliage",
        specializationAr: "نباتات زينة وشتلات",
        facilitiesEn: "4 Automated Tunnels",
        facilitiesAr: "4 أنفاق زراعية مؤتمتة",
        skus: 29,
        rating: "4.7 ★",
        ordersMonth: 290,
        commission: "11%",
        status: "active",
      },
      {
        id: "n-a-5",
        nameEn: "Aqaba Desert Botanics",
        nameAr: "مشتل واحة العقبة للصباريات",
        cityEn: "Aqaba",
        cityAr: "العقبة",
        specializationEn: "Succulents & Cacti",
        specializationAr: "صباريات وعصاريات صحراوية",
        facilitiesEn: "Desert Flora Reserve",
        facilitiesAr: "محمية نباتات صحراوية",
        skus: 41,
        rating: "4.9 ★",
        ordersMonth: 340,
        commission: "12%",
        status: "active",
      },
      {
        id: "n-a-6",
        nameEn: "Zarqa Eco-Nursery Hub",
        nameAr: "مشتل الزرقاء البيئي للغراس",
        cityEn: "Zarqa",
        cityAr: "الزرقاء",
        specializationEn: "Native & Wild Flora",
        specializationAr: "غراس حرجية ونباتات برية",
        facilitiesEn: "3 Large Greenhouses",
        facilitiesAr: "3 بيوت بلاستيكية كبرى",
        skus: 22,
        rating: "4.6 ★",
        ordersMonth: 180,
        commission: "10%",
        status: "on-hold",
      },
    ],
    rejected: [
      {
        id: "n-r-1",
        nameEn: "Al-Safa Commercial Nursery",
        nameAr: "مشتل الصفا للتوريد الزراعي",
        cityEn: "Amman",
        cityAr: "عمان",
        permit: "MOA-JO-2025-1029",
        appliedDateEn: "12 Oct 2026",
        appliedDateAr: "12 أكتوبر 2026",
        reasonEn: "Inadequate phytosanitary standards & soil hygiene",
        reasonAr: "عدم استيفاء اشتراطات السلامة والتربة النباتية",
        decidedBy: "Sarah Alaa (Lead)",
      },
      {
        id: "n-r-2",
        nameEn: "Green Fields Agro Co.",
        nameAr: "شركة جرين فيلدز الزراعية",
        cityEn: "Mafraq",
        cityAr: "المفرق",
        permit: "MOA-JO-2024-3310",
        appliedDateEn: "04 Oct 2026",
        appliedDateAr: "04 أكتوبر 2026",
        reasonEn: "Expired or unverified Ministry of Agriculture license",
        reasonAr: "انتهاء صلاحية رخصة وزارة الزراعة والسجل التجاري",
        decidedBy: "Alaa Frihat (Operations)",
      },
      {
        id: "n-r-3",
        nameEn: "Eastern Hills Nursery",
        nameAr: "مشتل التلال الشرقية",
        cityEn: "Zarqa",
        cityAr: "الزرقاء",
        permit: "MOA-JO-2026-0091",
        appliedDateEn: "28 Sept 2026",
        appliedDateAr: "28 سبتمبر 2026",
        reasonEn: "Location outside active Agrismart cold-chain routes",
        reasonAr: "موقع المشتل خارج نطاق التغطية اللوجستية المعتمدة",
        decidedBy: "Sarah Alaa (Lead)",
      },
    ],
  };

  // State Management
  const loadData = () => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) return JSON.parse(stored);
    } catch {}
    saveData(DEFAULT_DATA);
    return DEFAULT_DATA;
  };

  const saveData = (data) => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch {}
  };

  let state = loadData();

  // Helper: Detect Active Language
  const isArabic = () => {
    const lang =
      localStorage.getItem("agrismartLanguage") ||
      localStorage.getItem("agrismartAdminLang") ||
      document.documentElement.getAttribute("lang") ||
      "en";
    return lang === "ar";
  };

  // Toast Functionality
  const showToast = (message, type = "success") => {
    const container = document.getElementById("adminToastContainer");
    if (!container) return;
    const toast = document.createElement("div");
    toast.className = `admin-toast ${type}`;
    const icon = type === "danger" ? "⛔" : type === "info" ? "ℹ️" : "✓";
    toast.innerHTML = `<span style="font-size:16px">${icon}</span> <span>${message}</span>`;
    container.appendChild(toast);
    setTimeout(() => {
      toast.style.opacity = "0";
      toast.style.transform = "translateY(10px)";
      toast.style.transition = "all 0.25s ease";
      setTimeout(() => toast.remove(), 250);
    }, 3500);
  };

  // Filters State
  let currentSearch = "";
  let currentCity = "all";
  let currentType = "all";
  let currentFocus = "all";

  // Elements
  const pendingGrid = document.getElementById("pendingGrid");
  const activeTableBody = document.getElementById("activeTableBody");
  const rejectedTableBody = document.getElementById("rejectedTableBody");
  const metricActiveCount = document.getElementById("metricActiveCount");
  const metricPendingCount = document.getElementById("metricPendingCount");
  const metricRejectedCount = document.getElementById("metricRejectedCount");
  const tabPendingBadge = document.getElementById("tabPendingBadge");
  const tabActiveBadge = document.getElementById("tabActiveBadge");
  const tabRejectedBadge = document.getElementById("tabRejectedBadge");
  const navPendingBadge = document.getElementById("navPendingBadge");
  const pendingSummaryText = document.getElementById("pendingSummaryText");

  // Update Counters & Badges
  const updateMetrics = () => {
    const activeCount = state.active.length;
    const pendingCount = state.pending.length;
    const rejectedCount = state.rejected.length;

    if (metricActiveCount) metricActiveCount.textContent = activeCount;
    if (metricPendingCount) metricPendingCount.textContent = pendingCount;
    if (metricRejectedCount) metricRejectedCount.textContent = rejectedCount;

    if (tabPendingBadge) tabPendingBadge.textContent = pendingCount;
    if (tabActiveBadge) tabActiveBadge.textContent = activeCount;
    if (tabRejectedBadge) tabRejectedBadge.textContent = rejectedCount;
    if (navPendingBadge) navPendingBadge.textContent = pendingCount;

    const isAr = isArabic();
    if (pendingSummaryText) {
      pendingSummaryText.textContent = isAr
        ? `${pendingCount} طلبات بانتظار اتخاذ القرار الإداري`
        : `${pendingCount} applications pending formal review`;
    }

    const searchEl = document.getElementById("nurserySearchInput");
    if (searchEl) {
      searchEl.placeholder = isAr
        ? "ابحث باسم المشتل، المالك، المدينة، أو رقم الترخيص..."
        : "Search by nursery name, owner, city, or license #...";
    }
  };

  // Render Pending Applications Cards
  const renderPending = () => {
    if (!pendingGrid) return;
    const isAr = isArabic();

    const filtered = state.pending.filter((item) => {
      const matchSearch =
        !currentSearch ||
        (item.nameEn + " " + item.nameAr + " " + item.ownerEn + " " + item.ownerAr + " " + item.permit)
          .toLowerCase()
          .includes(currentSearch);
      const matchCity = currentCity === "all" || item.cityEn === currentCity;
      const matchType = currentType === "all" || item.specializationEn === currentType;
      const matchFocus =
        currentFocus === "all" ||
        (currentFocus === "Amman" && item.cityEn === "Amman") ||
        (currentFocus === "Irbid" && item.cityEn === "Irbid") ||
        (currentFocus === "Balqa" && item.cityEn === "Balqa") ||
        (currentFocus === "high-capacity" && item.capacityEn.includes("2") || item.capacityEn.includes("3"));

      return matchSearch && matchCity && matchType && matchFocus;
    });

    if (filtered.length === 0) {
      pendingGrid.innerHTML = `
        <div style="grid-column: 1/-1; text-align: center; padding: 48px; background: #fff; border-radius: 12px; border: 1.5px dashed #cbd5e1; color: #64748b;">
          <span style="font-size: 38px; display: block; margin-bottom: 8px;">🌱</span>
          <strong style="font-size: 16px; color: #1e293b;">${
            isAr ? "لا توجد طلبات تسجيل مطابقة للفلاتر النشطة" : "No pending registration applications match active filters"
          }</strong>
          <p style="margin: 6px 0 0; font-size: 13px;">${
            isAr ? "تمت معالجة كافة طلبات المشاتل أو جرب إعادة ضبط خيارات البحث." : "All nursery applications have been processed or try resetting search filters."
          }</p>
        </div>
      `;
      return;
    }

    pendingGrid.innerHTML = filtered
      .map((n) => {
        const name = isAr ? n.nameAr : n.nameEn;
        const owner = isAr ? n.ownerAr : n.ownerEn;
        const city = isAr ? n.cityAr : n.cityEn;
        const spec = isAr ? n.specializationAr : n.specializationEn;
        const cap = isAr ? n.capacityAr : n.capacityEn;
        const fac = isAr ? n.facilitiesAr : n.facilitiesEn;
        const applied = isAr ? n.appliedDateAr : n.appliedDateEn;
        const audit = isAr ? n.inspectionStatusAr : n.inspectionStatusEn;

        return `
        <article class="application-card" data-id="${n.id}">
          <div>
            <div class="app-card-head">
              <div class="nursery-avatar">🪴</div>
              <div class="app-card-title">
                <h3>${name}</h3>
                <p>👤 <strong>${owner}</strong> · 📍 ${city}</p>
                <span class="app-tag">${spec}</span>
              </div>
            </div>

            <div class="app-card-details" style="margin-top: 14px;">
              <div class="detail-item">
                <span>${isAr ? "الترخيص الزراعي" : "Agricultural Permit"}</span>
                <strong>${n.permit}</strong>
              </div>
              <div class="detail-item">
                <span>${isAr ? "السعة والإنتاج" : "Production Capacity"}</span>
                <strong>${cap}</strong>
              </div>
              <div class="detail-item">
                <span>${isAr ? "المنشآت" : "Facilities"}</span>
                <strong>${fac}</strong>
              </div>
              <div class="detail-item">
                <span>${isAr ? "تاريخ التقديم" : "Application Date"}</span>
                <strong>${applied}</strong>
              </div>
            </div>

            <div class="app-docs-row" style="margin-top: 12px;">
              <span class="doc-badge">✓ ${isAr ? "سجل تجاري موثق" : "Commercial License"}</span>
              <span class="doc-badge">✓ ${isAr ? "شهادة صحة نباتية" : "Phytosanitary Cert"}</span>
              <span class="doc-badge ${audit.includes("اجتاز") || audit.includes("Passed") ? "" : "pending"}">
                ● ${audit}
              </span>
            </div>
          </div>

          <div class="app-card-actions">
            <button type="button" class="btn-approve" onclick="window.AgrismartNurseries.approve('${n.id}')">
              ${isAr ? "✓ قبول واعتماد المشتل" : "✓ Approve & Onboard"}
            </button>
            <button type="button" class="btn-reject" onclick="window.AgrismartNurseries.openRejectModal('${n.id}')">
              ${isAr ? "✖ رفض الطلب" : "✖ Decline"}
            </button>
            <button type="button" class="btn-dossier" onclick="window.AgrismartNurseries.viewDossier('${n.id}')" title="${
          isAr ? "معاينة الوثائق" : "View Dossier"
        }">
              👁 ${isAr ? "الملف" : "Dossier"}
            </button>
          </div>
        </article>
      `;
      })
      .join("");
  };

  // Render Active Nurseries Directory Table
  const renderActive = () => {
    if (!activeTableBody) return;
    const isAr = isArabic();

    const filtered = state.active.filter((item) => {
      const matchSearch =
        !currentSearch ||
        (item.nameEn + " " + item.nameAr + " " + item.cityEn + " " + item.cityAr)
          .toLowerCase()
          .includes(currentSearch);
      const matchCity = currentCity === "all" || item.cityEn === currentCity;
      const matchType = currentType === "all" || item.specializationEn === currentType;
      const matchFocus =
        currentFocus === "all" ||
        (currentFocus === "Amman" && item.cityEn === "Amman") ||
        (currentFocus === "Irbid" && item.cityEn === "Irbid") ||
        (currentFocus === "Balqa" && item.cityEn === "Balqa");

      return matchSearch && matchCity && matchType && matchFocus;
    });

    if (filtered.length === 0) {
      activeTableBody.innerHTML = `
        <tr>
          <td colspan="9" style="text-align: center; padding: 36px; color: #64748b;">
            ${isAr ? "لا توجد مشاتل نشطة تطابق البحث." : "No active nurseries match the selected filters."}
          </td>
        </tr>
      `;
      return;
    }

    activeTableBody.innerHTML = filtered
      .map((n) => {
        const name = isAr ? n.nameAr : n.nameEn;
        const city = isAr ? n.cityAr : n.cityEn;
        const spec = isAr ? n.specializationAr : n.specializationEn;
        const fac = isAr ? n.facilitiesAr : n.facilitiesEn;
        const isHold = n.status === "on-hold";

        return `
        <tr data-id="${n.id}">
          <td><input type="checkbox" class="nursery-check" aria-label="Select ${name}" /></td>
          <td>
            <div class="nursery-cell">
              <span class="table-avatar">🌿</span>
              <div>
                <strong>${name}</strong>
                <small style="display:block;color:#718276;">ID: ${n.id.toUpperCase()}</small>
              </div>
            </div>
          </td>
          <td><strong>${city}</strong></td>
          <td>
            <span>${spec}</span>
            <small style="display:block;color:#718276;">${fac}</small>
          </td>
          <td><strong>${n.skus} SKUs</strong></td>
          <td>
            <strong style="color:#15803d;">${n.rating}</strong>
            <small style="display:block;color:#718276;">${n.ordersMonth} ${isAr ? "طلب/شهر" : "orders/mo"}</small>
          </td>
          <td><span class="app-tag" style="margin:0;">${n.commission}</span></td>
          <td>
            <span class="status-badge ${isHold ? "on-hold" : "active"}">
              ${isHold ? (isAr ? "موقوف مؤقتاً" : "On Hold") : (isAr ? "معتمد ونشط" : "Active & Verified")}
            </span>
          </td>
          <td>
            <div class="action-buttons">
              <button type="button" class="btn-icon" onclick="window.AgrismartNurseries.toggleHold('${n.id}')" title="${
          isHold ? (isAr ? "تفعيل" : "Resume") : (isAr ? "إيقاف مؤقت" : "Suspend")
        }">
                ${isHold ? '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m9 5 10 7-10 7V5Z"/></svg>' : '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5v14M15 5v14"/></svg>'}
              </button>
              <button type="button" class="btn-icon delete" onclick="window.AgrismartNurseries.deleteNursery('${n.id}')" title="${
          isAr ? "حذف المشتل" : "Delete Nursery"
        }">
                <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M10 11v6m4-6v6M6 7l1 13h10l1-13M9 7V4h6v3"/></svg>
              </button>
            </div>
          </td>
        </tr>
      `;
      })
      .join("");
  };

  // Render Rejected & Archived Table
  const renderRejected = () => {
    if (!rejectedTableBody) return;
    const isAr = isArabic();

    const filtered = state.rejected.filter((item) => {
      const matchSearch =
        !currentSearch ||
        (item.nameEn + " " + item.nameAr + " " + item.permit + " " + item.reasonEn + " " + item.reasonAr)
          .toLowerCase()
          .includes(currentSearch);
      return matchSearch;
    });

    if (filtered.length === 0) {
      rejectedTableBody.innerHTML = `
        <tr>
          <td colspan="7" style="text-align: center; padding: 36px; color: #64748b;">
            ${isAr ? "لا توجد طلبات مرفوضة أو مؤرشفة." : "No rejected or archived applications."}
          </td>
        </tr>
      `;
      return;
    }

    rejectedTableBody.innerHTML = filtered
      .map((n) => {
        const name = isAr ? n.nameAr : n.nameEn;
        const city = isAr ? n.cityAr : n.cityEn;
        const reason = isAr ? n.reasonAr : n.reasonEn;
        const applied = isAr ? n.appliedDateAr : n.appliedDateEn;

        return `
        <tr data-id="${n.id}">
          <td>
            <div class="nursery-cell">
              <span class="table-avatar" style="background:#fee2e2;color:#b91c1c;">⛔</span>
              <strong>${name}</strong>
            </div>
          </td>
          <td>${city}</td>
          <td><code>${n.permit}</code></td>
          <td>${applied}</td>
          <td><span style="color:#b91c1c;font-weight:600;">${reason}</span></td>
          <td><small>${n.decidedBy || "Admin Operations"}</small></td>
          <td style="text-align: center;">
            <div class="action-buttons">
              <button type="button" class="btn-icon" onclick="window.AgrismartNurseries.reopen('${n.id}')" title="${
          isAr ? "إعادة فتح الطلب والمراجعة" : "Re-evaluate Application"
        }">
                <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 7v5h-5M4 17v-5h5"/><path d="M6.2 9a7 7 0 0 1 11.4-2L20 12M4 12l2.4 5a7 7 0 0 0 11.4-2"/></svg>
              </button>
              <button type="button" class="btn-icon delete" onclick="window.AgrismartNurseries.permanentDelete('${n.id}')" title="${
          isAr ? "حذف نهائي" : "Delete Permanently"
        }">
                <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M10 11v6m4-6v6M6 7l1 13h10l1-13M9 7V4h6v3"/></svg>
              </button>
            </div>
          </td>
        </tr>
      `;
      })
      .join("");
  };

  // =========================================================================
  // Merchant Support Tickets Management
  // =========================================================================
  const MERCHANT_TICKETS_KEY = "agrismartMerchantTickets";

  const getMerchantTickets = () => {
    try {
      const raw = localStorage.getItem(MERCHANT_TICKETS_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {}

    const seed = [
      {
        id: "TKT-2026-3237",
        subject: "dsasd",
        message: "asds",
        department: "Courier & Driver Dispatch",
        departmentAr: "مندوبو التوصيل واستلام الشتلات",
        priority: "normal",
        status: "open",
        date: "Today, 03:31 PM",
        dateAr: "اليوم، 03:31 PM",
        merchantName: "Rawabi Jerash Greenhouses",
        merchantNameAr: "مشتل روابي جرش",
      },
      {
        id: "TKT-2026-8239",
        subject: "saasd",
        message: "dasdd",
        department: "Courier & Driver Dispatch",
        departmentAr: "مندوبو التوصيل واستلام الشتلات",
        priority: "normal",
        status: "open",
        date: "Today, 03:31 PM",
        dateAr: "اليوم، 03:31 PM",
        merchantName: "Rawabi Jerash Greenhouses",
        merchantNameAr: "مشتل روابي جرش",
      },
      {
        id: "TKT-2026-0849",
        subject: "Driver Crate Exchange at Greenhouse Gate",
        department: "Courier & Driver Dispatch",
        departmentAr: "مندوبو التوصيل واستلام الشتلات",
        priority: "high",
        status: "open",
        date: "Today, 10:15 AM",
        dateAr: "اليوم، ١٠:١٥ ص",
        orderId: "#AG-M804",
        message:
          "Driver arrived without insulated horticultural carriers for delicate orchids. Requested dispatch support.",
        merchantName: "Petra Heritage Wild Flora",
        merchantNameAr: "مشتل البتراء للنباتات البرية",
      },
      {
        id: "TKT-2026-0812",
        subject: "CliQ Payout Settlement Verification",
        department: "CliQ Payouts & Finance",
        departmentAr: "أرباح كليك والتحويلات المالية",
        priority: "normal",
        status: "resolved",
        date: "Yesterday, 04:30 PM",
        dateAr: "أمس، ٠٤:٣٠ م",
        orderId: "#AG-M801",
        message:
          "Settlement of 145 JOD transferred successfully to RAWABI-PLANTS CliQ alias.",
        merchantName: "Rawabi Jerash Greenhouses",
        merchantNameAr: "مشتل روابي جرش",
      },
    ];
    localStorage.setItem(MERCHANT_TICKETS_KEY, JSON.stringify(seed));
    return seed;
  };

  let currentTicketFilter = "all";
  let currentTicketPriority = "all";

  const renderMerchantTickets = () => {
    const container = document.getElementById("merchantTicketsAdminContainer");
    if (!container) return;

    const tickets = getMerchantTickets();
    const isAr = isArabic();

    // Update counts
    const openCount = tickets.filter((t) => t.status === "open" || t.status === "new").length;
    const resolvedCount = tickets.filter((t) => t.status === "resolved").length;

    const badgeEl = document.getElementById("tabTicketsBadge");
    if (badgeEl) badgeEl.textContent = tickets.length;

    const openBadgeEl = document.getElementById("merchantTicketsOpenBadge");
    if (openBadgeEl) {
      openBadgeEl.textContent = isAr ? `● ${openCount} تذاكر مفتوحة` : `● ${openCount} Open Tickets`;
    }

    const countAllEl = document.getElementById("countAllTickets");
    if (countAllEl) countAllEl.textContent = tickets.length;
    const countOpenEl = document.getElementById("countOpenTickets");
    if (countOpenEl) countOpenEl.textContent = openCount;
    const countResEl = document.getElementById("countResolvedTickets");
    if (countResEl) countResEl.textContent = resolvedCount;

    // Filter list
    const filtered = tickets.filter((t) => {
      const isOpen = t.status === "open" || t.status === "new";
      if (currentTicketFilter === "open" && !isOpen) return false;
      if (currentTicketFilter === "resolved" && isOpen) return false;

      if (currentTicketPriority === "high" && t.priority !== "high" && t.priority !== "urgent") return false;
      if (currentTicketPriority === "normal" && (t.priority === "high" || t.priority === "urgent")) return false;

      if (currentSearch) {
        const text = `${t.id} ${t.subject} ${t.message} ${t.department || ""} ${t.merchantName || ""} ${t.orderId || ""}`.toLowerCase();
        if (!text.includes(currentSearch)) return false;
      }
      return true;
    });

    if (filtered.length === 0) {
      container.innerHTML = `
        <div style="text-align: center; padding: 40px 20px; background: #fff; border: 1px dashed #d1d5db; border-radius: 12px; color: #6b7280;">
          <p style="font-size: 15px; margin: 0;">📋 ${isAr ? "لا توجد تذاكر دعم مطابقة للشروط المحددة." : "No nursery support tickets match the selected filters."}</p>
        </div>
      `;
      return;
    }

    container.innerHTML = filtered
      .map((t) => {
        const isOpen = t.status === "open" || t.status === "new";
        const priorityLabel =
          t.priority === "high" || t.priority === "urgent"
            ? `<span class="m-ticket-pill high">${isAr ? "⚠️ عالي" : "⚠️ High"}</span>`
            : `<span class="m-ticket-pill normal">${isAr ? "عادي" : "Normal"}</span>`;

        const statusLabel = isOpen
          ? `<span class="m-ticket-pill status-open">⏳ ${isAr ? "قيد المتابعة" : "In Progress"}</span>`
          : `<span class="m-ticket-pill status-resolved">✓ ${isAr ? "تم الحل" : "Resolved"}</span>`;

        const dept = isAr && t.departmentAr ? t.departmentAr : t.department || (isAr ? "عام" : "General");
        const merchant = isAr && t.merchantNameAr ? t.merchantNameAr : t.merchantName || (isAr ? "مشتل شريك" : "Partner Nursery");
        const dateStr = isAr && t.dateAr ? t.dateAr : t.date || (isAr ? "اليوم" : "Today");

        return `
          <article class="merchant-ticket-admin-card ${isOpen ? "is-open" : "is-resolved"}" data-ticket-id="${t.id}">
            <div class="m-ticket-top">
              <div class="m-ticket-sender">
                <span class="m-ticket-icon">🏪</span>
                <div>
                  <h4>${merchant} <code style="font-size: 12px; font-weight: normal; color: #15803d; background: #dcfce7; padding: 2px 6px; border-radius: 4px;">${t.id}</code></h4>
                  <small>🏬 ${isAr ? "شريك مرخص في شبكة أجريسمارت" : "Verified Agrismart Network Partner"}</small>
                </div>
              </div>
              <div class="m-ticket-badges">
                ${priorityLabel}
                ${statusLabel}
              </div>
            </div>

            <div class="m-ticket-content">
              <h5>${t.subject || (isAr ? "بدون عنوان" : "No Subject")}</h5>
              <p>${t.message || ""}</p>
              <div class="m-ticket-meta">
                <span>🏷 <strong>${dept}</strong></span>
                ${t.orderId ? `<span class="m-ticket-order-ref">📦 ${isAr ? "رقم الطلب:" : "Order:"} ${t.orderId}</span>` : ""}
              </div>
            </div>

            <div class="m-ticket-actions">
              <span class="m-ticket-date">🕒 ${dateStr}</span>
              <div class="m-ticket-btn-group">
                <a
                  class="m-ticket-btn btn-reply"
                  href="mailto:partner-support@agrismart.jo?subject=Re: [${t.id}] ${encodeURIComponent(t.subject || "Support Ticket")}&body=${encodeURIComponent(
                    `Hello,\n\nRegarding nursery ticket ${t.id} ("${t.subject}"):\n\n[Write resolution notes here]\n\nBest regards,\nAgrismart Botanical Operations Team`
                  )}"
                  target="_blank"
                  rel="noopener"
                >
                  ✉ ${isAr ? "رد ومتابعة" : "Reply via Email"}
                </a>
                <button
                  type="button"
                  class="m-ticket-btn btn-toggle"
                  onclick="window.AgrismartNurseries.toggleTicketStatus('${t.id}')"
                >
                  ${isOpen ? (isAr ? "✓ تحديد كمحلول" : "✓ Mark as Resolved") : isAr ? "↺ إعادة فتح التذكرة" : "↺ Reopen Ticket"}
                </button>
                <button
                  type="button"
                  class="m-ticket-btn btn-delete"
                  onclick="window.AgrismartNurseries.deleteTicket('${t.id}')"
                  title="${isAr ? "حذف التذكرة" : "Delete Ticket"}"
                >
                  <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M10 11v6m4-6v6M6 7l1 13h10l1-13M9 7V4h6v3"/></svg> ${isAr ? "حذف" : "Delete"}
                </button>
              </div>
            </div>
          </article>
        `;
      })
      .join("");
  };

  const toggleTicketStatus = (id) => {
    const tickets = getMerchantTickets();
    const idx = tickets.findIndex((t) => t.id === id);
    if (idx === -1) return;

    const current = tickets[idx].status;
    const newStatus = current === "resolved" ? "open" : "resolved";
    tickets[idx].status = newStatus;
    localStorage.setItem(MERCHANT_TICKETS_KEY, JSON.stringify(tickets));

    renderMerchantTickets();

    try {
      window.dispatchEvent(new Event("storage"));
    } catch {}
  };

  const deleteTicket = (id) => {
    const isAr = isArabic();
    if (!confirm(isAr ? "هل أنت متأكد من حذف هذه التذكرة نهائياً؟" : "Are you sure you want to permanently delete this ticket?")) return;

    let tickets = getMerchantTickets();
    tickets = tickets.filter((t) => t.id !== id);
    localStorage.setItem(MERCHANT_TICKETS_KEY, JSON.stringify(tickets));

    renderMerchantTickets();
    try {
      window.dispatchEvent(new Event("storage"));
    } catch {}
  };

  // Render All
  const renderAll = () => {
    renderPending();
    renderActive();
    renderRejected();
    renderMerchantTickets();
    updateMetrics();
  };

  // Actions
  const approveNursery = (id) => {
    const isAr = isArabic();
    const idx = state.pending.findIndex((p) => p.id === id);
    if (idx === -1) return;

    const nursery = state.pending[idx];
    state.pending.splice(idx, 1);

    // Transform into active partner
    const newActive = {
      id: "n-a-" + Date.now().toString().slice(-4),
      nameEn: nursery.nameEn,
      nameAr: nursery.nameAr,
      cityEn: nursery.cityEn,
      cityAr: nursery.cityAr,
      specializationEn: nursery.specializationEn,
      specializationAr: nursery.specializationAr,
      facilitiesEn: nursery.facilitiesEn,
      facilitiesAr: nursery.facilitiesAr,
      skus: Math.floor(Math.random() * 20) + 15,
      rating: "5.0 ★",
      ordersMonth: 0,
      commission: "12%",
      status: "active",
    };

    state.active.unshift(newActive);
    saveData(state);
    renderAll();

    const name = isAr ? nursery.nameAr : nursery.nameEn;
    showToast(
      isAr
        ? `تم قبول واعتماد "${name}" بنجاح وتفعيل رخصة التوريد للمتجر!`
        : `Approved & onboarded "${name}" successfully as an active supplier!`,
      "success"
    );
  };

  // Open Rejection Modal
  const openRejectModal = (id) => {
    const isAr = isArabic();
    const nursery = state.pending.find((p) => p.id === id);
    if (!nursery) return;

    const modal = document.getElementById("rejectModal");
    const idInput = document.getElementById("rejectNurseryId");
    const notice = document.getElementById("rejectNurseryNotice");

    if (idInput) idInput.value = id;
    if (notice) {
      const name = isAr ? nursery.nameAr : nursery.nameEn;
      notice.innerHTML = isAr
        ? `أنت على وشك رفض طلب التسجيل لـ: <strong>${name}</strong>`
        : `You are declining registration application for: <strong>${name}</strong>`;
    }

    if (modal) modal.classList.add("open");
  };

  // Confirm Rejection
  const confirmReject = (e) => {
    if (e && e.preventDefault) e.preventDefault();
    const isAr = isArabic();
    const idInput = document.getElementById("rejectNurseryId");
    const reasonSelect = document.getElementById("rejectReasonSelect");
    const notesInput = document.getElementById("rejectNotes");

    const id = idInput?.value;
    const reason = reasonSelect?.value || "عدم استيفاء اشتراطات السلامة والتربة النباتية";
    const modal = document.getElementById("rejectModal");

    const idx = state.pending.findIndex((p) => p.id === id);
    if (idx === -1) return;

    const nursery = state.pending[idx];
    state.pending.splice(idx, 1);

    const rejectedEntry = {
      id: "n-r-" + Date.now().toString().slice(-4),
      nameEn: nursery.nameEn,
      nameAr: nursery.nameAr,
      cityEn: nursery.cityEn,
      cityAr: nursery.cityAr,
      permit: nursery.permit,
      appliedDateEn: nursery.appliedDateEn,
      appliedDateAr: nursery.appliedDateAr,
      reasonEn: reason,
      reasonAr: reason,
      decidedBy: "Sarah Alaa (Operations Lead)",
    };

    state.rejected.unshift(rejectedEntry);
    saveData(state);
    renderAll();

    if (modal) modal.classList.remove("open");
    if (notesInput) notesInput.value = "";

    const name = isAr ? nursery.nameAr : nursery.nameEn;
    showToast(
      isAr
        ? `تم رفض طلب "${name}" وإرسال إشعار رسمي بالأسباب.`
        : `Declined application for "${name}". Notice logged in audit record.`,
      "danger"
    );
  };

  // View Dossier Modal
  const viewDossier = (id) => {
    const isAr = isArabic();
    const nursery = state.pending.find((p) => p.id === id);
    if (!nursery) return;

    const modal = document.getElementById("dossierModal");
    const content = document.getElementById("dossierContent");
    const footer = document.getElementById("dossierFooter");
    if (!modal || !content) return;

    const name = isAr ? nursery.nameAr : nursery.nameEn;
    const owner = isAr ? nursery.ownerAr : nursery.ownerEn;
    const city = isAr ? nursery.cityAr : nursery.cityEn;
    const spec = isAr ? nursery.specializationAr : nursery.specializationEn;
    const cap = isAr ? nursery.capacityAr : nursery.capacityEn;
    const fac = isAr ? nursery.facilitiesAr : nursery.facilitiesEn;

    content.innerHTML = `
      <div class="dossier-grid">
        <div><span style="color:#6b7280;display:block;font-size:11px;">${isAr ? "اسم المنشأة" : "Commercial Entity"}</span><strong>${name}</strong></div>
        <div><span style="color:#6b7280;display:block;font-size:11px;">${isAr ? "المدير المسؤول" : "Managing Lead"}</span><strong>${owner}</strong></div>
        <div><span style="color:#6b7280;display:block;font-size:11px;">${isAr ? "المدينة والمحافظة" : "Hub City"}</span><strong>${city}</strong></div>
        <div><span style="color:#6b7280;display:block;font-size:11px;">${isAr ? "رقم الهاتف" : "Direct Phone"}</span><strong>${nursery.phone}</strong></div>
        <div><span style="color:#6b7280;display:block;font-size:11px;">${isAr ? "الترخيص الزراعي الرسمي" : "Ministry Permit"}</span><strong>${nursery.permit}</strong></div>
        <div><span style="color:#6b7280;display:block;font-size:11px;">${isAr ? "التخصص النباتي" : "Specialization"}</span><strong>${spec}</strong></div>
        <div><span style="color:#6b7280;display:block;font-size:11px;">${isAr ? "السعة والإنتاج" : "Capacity"}</span><strong>${cap}</strong></div>
        <div><span style="color:#6b7280;display:block;font-size:11px;">${isAr ? "البيوت المحمية" : "Greenhouses"}</span><strong>${fac}</strong></div>
      </div>

      <div>
        <h4 style="margin: 0 0 8px; font-size: 13px; color: #15803d;">${isAr ? "معاينة المنشأة والشهادات المرفقة" : "Attached Regulatory Credentials & Site Photos"}</h4>
        <div class="dossier-photos">
          <div class="nursery-photo-thumb" title="Greenhouse Sector">🏡</div>
          <div class="nursery-photo-thumb" title="Irrigation Control System">💧</div>
          <div class="nursery-photo-thumb" title="Phytosanitary Health Permit">📜</div>
        </div>
      </div>
    `;

    footer.innerHTML = `
      <button type="button" class="btn-cancel" onclick="document.getElementById('dossierModal').classList.remove('open')">${
        isAr ? "إغلاق" : "Close"
      }</button>
      <button type="button" class="btn-reject" onclick="document.getElementById('dossierModal').classList.remove('open'); window.AgrismartNurseries.openRejectModal('${nursery.id}')">${
        isAr ? "✖ رفض الطلب" : "Decline"
      }</button>
      <button type="button" class="btn-approve" onclick="document.getElementById('dossierModal').classList.remove('open'); window.AgrismartNurseries.approve('${nursery.id}')">${
        isAr ? "✓ قبول واعتماد المشتل" : "Approve & Onboard"
      }</button>
    `;

    modal.classList.add("open");
  };

  // Toggle Suspend / Active for Existing Partner
  const toggleHold = (id) => {
    const isAr = isArabic();
    const nursery = state.active.find((n) => n.id === id);
    if (!nursery) return;

    nursery.status = nursery.status === "active" ? "on-hold" : "active";
    saveData(state);
    renderActive();

    const name = isAr ? nursery.nameAr : nursery.nameEn;
    showToast(
      nursery.status === "active"
        ? (isAr ? `تمت إعادة تفعيل مشتل "${name}" بنجاح.` : `Resumed dispatch license for "${name}".`)
        : (isAr ? `تم إيقاف مشتل "${name}" مؤقتاً عن التوريد.` : `Suspended dispatch license for "${name}".`),
      "info"
    );
  };

  // Delete Nursery from Active List
  const deleteNursery = (id) => {
    const isAr = isArabic();
    const idx = state.active.findIndex((n) => n.id === id);
    if (idx === -1) return;

    const nursery = state.active[idx];
    const name = isAr ? nursery.nameAr : nursery.nameEn;

    const confirmMsg = isAr
      ? `هل أنت متأكد من حذف المشتل "${name}" نهائياً من دليل الشركاء؟`
      : `Are you sure you want to delete nursery "${name}" from the supplier registry?`;

    if (!confirm(confirmMsg)) return;

    state.active.splice(idx, 1);
    saveData(state);
    renderAll();

    showToast(
      isAr ? `تم حذف مشتل "${name}" من المنظومة.` : `Removed nursery "${name}" from registry.`,
      "danger"
    );
  };

  // Reopen Rejected Application
  const reopen = (id) => {
    const isAr = isArabic();
    const idx = state.rejected.findIndex((r) => r.id === id);
    if (idx === -1) return;

    const rejected = state.rejected[idx];
    state.rejected.splice(idx, 1);

    const pendingItem = {
      id: "n-p-" + Date.now().toString().slice(-4),
      nameEn: rejected.nameEn,
      nameAr: rejected.nameAr,
      ownerEn: "Pending Re-assessment",
      ownerAr: "إعادة تقييم إداري",
      cityEn: rejected.cityEn,
      cityAr: rejected.cityAr,
      phone: "+962 7 9000 0000",
      email: "reopen@nursery.jo",
      permit: rejected.permit,
      specializationEn: "Botanical Nursery",
      specializationAr: "مشتل نباتي عام",
      capacityEn: "10,000 plants",
      capacityAr: "10,000 شتلة",
      facilitiesEn: "Re-inspection Staging",
      facilitiesAr: "منشأة قيد إعادة التدقيق",
      appliedDateEn: "Reopened Today",
      appliedDateAr: "أعيد فتحه اليوم",
      status: "pending",
      docsVerified: true,
      inspectionStatusEn: "Re-audit In Progress",
      inspectionStatusAr: "قيد التدقيق مجدداً",
    };

    state.pending.unshift(pendingItem);
    saveData(state);
    renderAll();

    const name = isAr ? rejected.nameAr : rejected.nameEn;
    showToast(
      isAr ? `تمت إعادة فتح ملف "${name}" وإعادته لقائمة المراجعة.` : `Reopened application for "${name}" for reconsideration.`,
      "info"
    );
  };

  // Permanent Delete from Rejected
  const permanentDelete = (id) => {
    const isAr = isArabic();
    const idx = state.rejected.findIndex((r) => r.id === id);
    if (idx === -1) return;
    const item = state.rejected[idx];
    state.rejected.splice(idx, 1);
    saveData(state);
    renderRejected();
    updateMetrics();
    showToast(isAr ? "تم حذف السجل المؤرشف نهائياً." : "Permanently purged rejected record.", "danger");
  };

  // Handle Add New Nursery Form Submission
  const handleAddFormSubmit = (e) => {
    e.preventDefault();
    const isAr = isArabic();
    const form = e.target;
    const formData = new FormData(form);

    const name = formData.get("name")?.trim();
    const owner = formData.get("owner")?.trim();
    const city = formData.get("city");
    const phone = formData.get("phone")?.trim();
    const email = formData.get("email")?.trim();
    const permit = formData.get("permit")?.trim();
    const spec = formData.get("specialization");
    const capacity = formData.get("capacity")?.trim() || "10,000 plants";
    const facilities = formData.get("facilities")?.trim() || "Climate Greenhouse";
    const initialStatus = formData.get("status") || "active";

    if (!name || !owner || !permit) {
      alert(isAr ? "يرجى تعبئة كافة الحقول الإلزامية." : "Please fill in all required fields.");
      return;
    }

    if (initialStatus === "active") {
      const newActive = {
        id: "n-a-" + Date.now().toString().slice(-4),
        nameEn: name,
        nameAr: name,
        cityEn: city,
        cityAr: city === "Amman" ? "عمان" : city === "Irbid" ? "إربد" : city === "Balqa" ? "البلقاء / السلط" : city,
        specializationEn: spec,
        specializationAr: spec,
        facilitiesEn: facilities,
        facilitiesAr: facilities,
        skus: 12,
        rating: "5.0 ★",
        ordersMonth: 0,
        commission: "12%",
        status: "active",
      };
      state.active.unshift(newActive);
      showToast(
        isAr ? `تمت إضافة واعتماد المشتل "${name}" بنجاح!` : `Successfully onboarded and verified "${name}"!`,
        "success"
      );
    } else {
      const newPending = {
        id: "n-p-" + Date.now().toString().slice(-4),
        nameEn: name,
        nameAr: name,
        ownerEn: owner,
        ownerAr: owner,
        cityEn: city,
        cityAr: city,
        phone: phone,
        email: email,
        permit: permit,
        specializationEn: spec,
        specializationAr: spec,
        capacityEn: capacity,
        capacityAr: capacity,
        facilitiesEn: facilities,
        facilitiesAr: facilities,
        appliedDateEn: "Added Today",
        appliedDateAr: "أضيف اليوم",
        status: "pending",
        docsVerified: true,
        inspectionStatusEn: "Added Manually",
        inspectionStatusAr: "مدخل يدوياً",
      };
      state.pending.unshift(newPending);
      showToast(
        isAr ? `تمت إضافة المشتل "${name}" بانتظار استكمال الاعتماد.` : `Added nursery "${name}" as pending application.`,
        "info"
      );
    }

    saveData(state);
    renderAll();
    form.reset();

    const modal = document.getElementById("addNurseryModal");
    if (modal) modal.classList.remove("open");
  };

  // Export CSV
  const exportRegistryCSV = () => {
    const isAr = isArabic();
    const rows = [
      ["Nursery Name", "Hub / City", "Specialization", "SKUs", "Rating", "Commission", "Status"],
      ...state.active.map((n) => [
        `"${n.nameEn}"`,
        `"${n.cityEn}"`,
        `"${n.specializationEn}"`,
        n.skus,
        `"${n.rating}"`,
        `"${n.commission}"`,
        `"${n.status}"`,
      ]),
      ...state.pending.map((n) => [
        `"${n.nameEn}"`,
        `"${n.cityEn}"`,
        `"${n.specializationEn}"`,
        0,
        "N/A",
        "N/A",
        "Pending Review",
      ]),
    ];

    const csvContent = "data:text/csv;charset=utf-8," + rows.map((e) => e.join(",")).join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `agrismart-nurseries-registry-${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    link.remove();

    showToast(isAr ? "تم تصدير سجل المشاتل بنجاح بصيغة CSV." : "Nurseries registry exported to CSV.", "success");
  };

  // Attach DOM Listeners on Load
  window.addEventListener("DOMContentLoaded", () => {
    renderAll();

    // Tabs Switcher
    const tabs = document.querySelectorAll(".nursery-nav-tabs .tab-btn");
    const panes = {
      pending: document.getElementById("panePending"),
      active: document.getElementById("paneActive"),
      rejected: document.getElementById("paneRejected"),
      tickets: document.getElementById("paneTickets"),
    };

    tabs.forEach((tab) => {
      tab.addEventListener("click", () => {
        tabs.forEach((t) => t.classList.remove("active"));
        tab.classList.add("active");

        const target = tab.dataset.tab;
        Object.keys(panes).forEach((key) => {
          if (panes[key]) {
            panes[key].classList.toggle("active", key === target);
          }
        });
      });
    });

    // Check URL parameters or hash to activate specific tab on load
    const urlParams = new URLSearchParams(window.location.search);
    const targetTab = urlParams.get("tab") || (window.location.hash ? window.location.hash.replace("#tab-", "").replace("#", "") : null);
    if (targetTab && panes[targetTab]) {
      const matchingBtn = document.querySelector(`.nursery-nav-tabs .tab-btn[data-tab="${targetTab}"]`);
      if (matchingBtn) {
        matchingBtn.click();
      }
    }

    // Merchant Ticket Filter Tabs
    const ticketFilterButtons = document.querySelectorAll("#merchantTicketFilterTabs .ticket-tab-btn");
    ticketFilterButtons.forEach((btn) => {
      btn.addEventListener("click", () => {
        ticketFilterButtons.forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        currentTicketFilter = btn.dataset.filter || "all";
        renderMerchantTickets();
      });
    });

    // Merchant Ticket Priority Filter
    const ticketPrioritySelect = document.getElementById("merchantTicketPriorityFilter");
    if (ticketPrioritySelect) {
      ticketPrioritySelect.addEventListener("change", (e) => {
        currentTicketPriority = e.target.value;
        renderMerchantTickets();
      });
    }

    // Search Input Listener
    const searchInput = document.getElementById("nurserySearchInput");
    if (searchInput) {
      searchInput.addEventListener("input", (e) => {
        currentSearch = e.target.value.toLowerCase().trim();
        renderAll();
      });
    }

    // City Filter
    const cityFilter = document.getElementById("cityFilter");
    if (cityFilter) {
      cityFilter.addEventListener("change", (e) => {
        currentCity = e.target.value;
        renderAll();
      });
    }

    // Specialization Filter
    const typeFilter = document.getElementById("typeFilter");
    if (typeFilter) {
      typeFilter.addEventListener("change", (e) => {
        currentType = e.target.value;
        renderAll();
      });
    }

    // Reset Filters Button
    const resetBtn = document.getElementById("resetFiltersBtn");
    if (resetBtn) {
      resetBtn.addEventListener("click", () => {
        currentSearch = "";
        currentCity = "all";
        currentType = "all";
        currentFocus = "all";
        if (searchInput) searchInput.value = "";
        if (cityFilter) cityFilter.value = "all";
        if (typeFilter) typeFilter.value = "all";
        document.querySelectorAll(".focus-row .pill-btn").forEach((p) => {
          p.classList.toggle("active", p.dataset.focus === "all");
        });
        renderAll();
      });
    }

    // Fast Focus Pills
    document.querySelectorAll(".focus-row .pill-btn").forEach((pill) => {
      pill.addEventListener("click", () => {
        document.querySelectorAll(".focus-row .pill-btn").forEach((p) => p.classList.remove("active"));
        pill.classList.add("active");
        currentFocus = pill.dataset.focus;
        renderAll();
      });
    });

    // Add Nursery Modal Triggers
    const openAddBtn = document.getElementById("openAddNurseryBtn");
    const addModal = document.getElementById("addNurseryModal");
    const closeAddBtn = document.getElementById("closeAddModalBtn");
    const cancelAddBtn = document.getElementById("cancelAddModalBtn");
    const addForm = document.getElementById("addNurseryForm");

    if (openAddBtn && addModal) {
      openAddBtn.addEventListener("click", () => addModal.classList.add("open"));
    }
    if (closeAddBtn && addModal) {
      closeAddBtn.addEventListener("click", () => addModal.classList.remove("open"));
    }
    if (cancelAddBtn && addModal) {
      cancelAddBtn.addEventListener("click", () => addModal.classList.remove("open"));
    }
    if (addForm) {
      addForm.addEventListener("submit", handleAddFormSubmit);
    }

    // Reject Modal Handlers
    const closeRejectBtn = document.getElementById("closeRejectModalBtn");
    const cancelRejectBtn = document.getElementById("cancelRejectBtn");
    const rejectModal = document.getElementById("rejectModal");
    const rejectForm = document.getElementById("rejectForm");

    if (closeRejectBtn && rejectModal) {
      closeRejectBtn.addEventListener("click", () => rejectModal.classList.remove("open"));
    }
    if (cancelRejectBtn && rejectModal) {
      cancelRejectBtn.addEventListener("click", () => rejectModal.classList.remove("open"));
    }
    if (rejectForm) {
      rejectForm.addEventListener("submit", confirmReject);
    }

    // Dossier Modal Close Handlers
    const closeDossierBtn = document.getElementById("closeDossierModalBtn");
    const dossierModal = document.getElementById("dossierModal");
    if (closeDossierBtn && dossierModal) {
      closeDossierBtn.addEventListener("click", () => dossierModal.classList.remove("open"));
    }

    // Export Button
    const exportBtn = document.getElementById("exportNurseriesBtn");
    if (exportBtn) {
      exportBtn.addEventListener("click", exportRegistryCSV);
    }

    // Select All Checkbox
    const selectAll = document.getElementById("selectAllNurseries");
    if (selectAll) {
      selectAll.addEventListener("change", (e) => {
        document.querySelectorAll(".nursery-check").forEach((ch) => (ch.checked = e.target.checked));
      });
    }

    // Re-render when language changes
    window.addEventListener("agrismart:languagechange", () => {
      renderAll();
    });

    // Real-time synchronization across admin and merchant tabs
    window.addEventListener("storage", (e) => {
      if (e.key === MERCHANT_TICKETS_KEY || !e.key) {
        renderMerchantTickets();
      }
    });
  });

  // Global API
  window.AgrismartNurseries = {
    approve: approveNursery,
    openRejectModal,
    confirmReject,
    viewDossier,
    toggleHold,
    deleteNursery,
    reopen,
    permanentDelete,
    renderMerchantTickets,
    toggleTicketStatus,
    deleteTicket,
    renderAll,
  };
})();
