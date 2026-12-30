/**
 * Agrismart - Merchant Public Storefront Controller
 */
document.addEventListener("DOMContentLoaded", async () => {
  const isArabic = () =>
    document.documentElement.lang === "ar" ||
    document.documentElement.getAttribute("dir") === "rtl";

  const params=new URLSearchParams(location.search);
  const main=document.querySelector(".merchant-main");
  main.hidden=true;
  let store, products;
  try{
    const get=async path=>{
      const res=await fetch("/api/database/"+path,{cache:"no-store"});
      if(!res.ok)throw Error();
      return res.json();
    };
    const [stores,items,scores]=await Promise.all([get("nurseries"),get("products"),
      fetch("/api/reviews/summary").then(r=>r.ok?r.json():[]).catch(()=>[])]);
    const id=params.get("id");
    const old=id && !id.startsWith("store-") ? window.AgrismartStores.getStores().find(s=>s.id===id) : null;
    store=id ? stores.find(s=>s.id===id || s.name===old?.name) : stores.find(s=>s.owned)||stores[0];
    if(!store)throw Error();
    products=items.filter(p=>p.storeId===store.storeId).map(p=>{
      const ratings=scores.filter(r=>r.productId===p.id);
      const count=ratings.reduce((a,r)=>a+r.count,0);
      return {...p,botanical:p.botanicalName,score:count?"★ "+(ratings.reduce((a,r)=>a+r.total,0)/count).toFixed(1)+" ("+count+")":null};
    });
    const category=document.getElementById("nurseryCategoryFilter");
    category.replaceChildren(new Option(isArabic()?"الكل":"All categories","all"));
    for(const name of new Set(products.map(p=>p.category)))category.add(new Option(name,name));
  }catch{
    main.textContent=isArabic()?"المشتل غير متاح":"Nursery unavailable";
    main.hidden=false;return;
  }
  main.hidden=false;
  const storeId=store.id;
  store.whatsapp=store.phone;
  store.cover ||= "/assets/hero-plants.jpg";
  store.tagline ||= "";
  if(store.owned){
    for(const id of ["merchantPreviewBanner","ownerPreviewStrip"]){
      const el=document.getElementById(id);if(el)el.style.display="block";
    }
  }

  // Top Strip Store Name
  const topStripStoreName = document.getElementById("topStripStoreName");
  if (topStripStoreName) {
    topStripStoreName.textContent =
      isArabic() && store.nameAr ? store.nameAr : store.name;
  }

  // 2. Populate store header & meta
  function updateStoreHeader() {
    const isAr = isArabic();
    const storeName = isAr && store.nameAr ? store.nameAr : store.name;
    const storeCity =
      isAr && store.cityAr ? store.cityAr : store.address || store.city;
    const storeTagline =
      isAr && store.taglineAr ? store.taglineAr : store.tagline;

    document.title = `${storeName} | Agrismart Merchant Hub`;

    const breadcrumbEl = document.getElementById("breadcrumbStoreName");
    if (breadcrumbEl) breadcrumbEl.textContent = storeName;

    const coverEl = document.getElementById("storeCoverImg");
    if (coverEl && store.cover) {
      coverEl.src = store.cover;
      coverEl.alt = storeName;
    }

    const logoEl = document.getElementById("storeLogoBadge");
    if (logoEl) {
      logoEl.textContent = store.avatar || storeName.charAt(0).toUpperCase();
      if (store.avatarColor) logoEl.style.background = store.avatarColor;
    }

    const titleEl = document.getElementById("storeHeaderTitle");
    if (titleEl) titleEl.textContent = storeName;

    const taglineEl = document.getElementById("storeHeaderTagline");
    if (taglineEl) taglineEl.textContent = storeTagline;

    const locEl = document.getElementById("chipStoreLocation");
    if (locEl) locEl.textContent = `📍 ${storeCity}`;

    const phoneEl = document.getElementById("chipStorePhone");
    if (phoneEl) phoneEl.textContent = `📞 ${store.phone}`;

    const ratingEl = document.getElementById("chipStoreRating");
    window.publishedReviews(document.getElementById("storeReviews"),ratingEl,{storeId:store.storeId});

    const waLink = document.getElementById("storeWhatsAppLink");
    if(waLink && !store.whatsapp)waLink.hidden=true;
    if (waLink && store.whatsapp) {
      waLink.href = `https://wa.me/${store.whatsapp.replace(/[^0-9]/g, "")}`;
    }

    const followersEl = document.getElementById("followersCount");
    if (followersEl)
      followersEl.textContent = (store.followers || 0).toLocaleString();

    // Vacation Mode Banner
    const vacBanner = document.getElementById("storeVacationBanner");
    if (vacBanner) {
      if (store.vacationMode) {
        vacBanner.style.display = "flex";
        const vacTitleEl = document.getElementById("storeVacationTitle");
        const vacDescEl = document.getElementById("storeVacationDesc");
        if (vacTitleEl) {
          vacTitleEl.textContent = isAr
            ? store.vacationReturn
              ? `المشتل في إجازة / صيانة حتى ${store.vacationReturn}`
              : "المشتل في فترة صيانة زراعية مؤقتة"
            : store.vacationReturn
              ? `Nursery on Vacation / Maintenance until ${store.vacationReturn}`
              : "Nursery is currently in Maintenance / Vacation Mode";
        }
        if (vacDescEl) {
          vacDescEl.textContent = isAr
            ? store.vacationNoteAr ||
              store.vacationNote ||
              "المشتل في فترة جرد زراعي وتحديث الشتلات. تصفح النباتات متاح وسيتم استئناف تسليم الطلبات قريباً."
            : store.vacationNote ||
              "Our greenhouse staff is currently attending to botanical propagation. Specimen browsing is open; regular order fulfillment will resume shortly.";
        }
      } else {
        vacBanner.style.display = "none";
      }
    }

    // Promotional Announcement Banner
    const annBanner = document.getElementById("storeAnnouncementBanner");
    if (annBanner) {
      const annText =
        isAr && store.announcementAr
          ? store.announcementAr
          : store.announcement;
      if (store.announcementActive !== false && annText) {
        annBanner.style.display = "flex";
        const annTextEl = document.getElementById("storeAnnouncementText");
        if (annTextEl) annTextEl.textContent = annText;
      } else {
        annBanner.style.display = "none";
      }
    }

    // Pickup Note
    const pickupEl = document.getElementById("pickupNoteText");
    if (pickupEl) {
      pickupEl.textContent =
        isAr && store.pickupNoteAr
          ? store.pickupNoteAr
          : store.pickupNote ||
            "Prefer selecting your plant in person? Pick up at our Amman greenhouse anytime during opening hours.";
    }

    const expertTitle = document.getElementById("expertModalTitle");
    if (expertTitle) {
      expertTitle.textContent = isAr
        ? `🌿 استشارة الخبير الزراعي في ${storeName}`
        : `🌿 Ask the Nursery Horticulturist at ${storeName}`;
    }
  }

  // 3. Render Catalog
  function renderCatalog() {
    const grid = document.getElementById("storefrontCatalogGrid");
    if (!grid || !window.AgrismartStores) return;

    const isAr = isArabic();
    const search = (document.getElementById("nurserySearchInput")?.value || "")
      .toLowerCase()
      .trim();
    const cat =
      document.getElementById("nurseryCategoryFilter")?.value || "all";


    const filtered = products.filter((p) => {
      const matchSearch =
        !search ||
        p.name.toLowerCase().includes(search) ||
        (p.nameAr && p.nameAr.includes(search)) ||
        (p.botanical && p.botanical.toLowerCase().includes(search));
      const matchCat = cat === "all" || p.category === cat;
      return matchSearch && matchCat;
    });

    const countEl = document.getElementById("catalogResultCount");
    if (countEl) {
      countEl.textContent = isAr
        ? `عرض ${filtered.length} من نباتات ومستلزمات هذا المشتل`
        : `Showing ${filtered.length} nursery specimens`;
    }

    if (!filtered.length) {
      grid.innerHTML = `
        <div style="grid-column:1/-1; padding:3.5rem; text-align:center; color:var(--m-text-muted); background:var(--m-surface); border-radius:var(--m-radius); border:1px solid var(--m-border);">
          <span style="font-size:2.5rem; display:block; margin-bottom:0.5rem;">🌱</span>
          <p style="margin:0;">${isAr ? "لا توجد نباتات تطابق البحث في هذا المشتل حالياً." : "No specimens found matching your search in this nursery."}</p>
        </div>`;
      return;
    }

    grid.replaceChildren();
    for(const item of filtered){
      const card=document.createElement("article");card.className="storefront-card";
      const name=isAr && item.nameAr?item.nameAr:item.name;
      const img=new Image();img.className="storefront-card__img";img.alt=name;img.src=item.image||"/assets/hero-plants.jpg";
      const body=document.createElement("div");body.className="storefront-card__body";
      const link=document.createElement("a");link.href="/Shop/Details?id=db_"+item.id;link.textContent=name;
      const meta=document.createElement("small");meta.textContent=[item.category,item.score||(isAr?"لا توجد تقييمات بعد":"No reviews yet")].join(" · ");
      const price=document.createElement("strong");price.textContent="$"+item.price.toFixed(2);
      const btn=document.createElement("button");btn.className="btn-merchant btn-merchant--primary";btn.type="button";
      btn.textContent=store.owned?(isAr?"إدارة المخزون":"Inventory"):item.stock>0?(isAr?"أضف للسلة":"Add to Cart"):(isAr?"نفد المخزون":"Sold out");
      btn.disabled=!store.owned && item.stock<=0;
      btn.onclick=()=>{if(store.owned)location.href="/Merchant/Dashboard";else window.addToCart("db_"+item.id,item.name,item.price,img.src,1,item.category,item);};
      body.append(link,meta,price,btn);card.append(img,body);grid.append(card);
    }
  }


  updateStoreHeader();
  renderCatalog();

  document
    .getElementById("nurserySearchInput")
    ?.addEventListener("input", renderCatalog);
  document
    .getElementById("nurseryCategoryFilter")
    ?.addEventListener("change", renderCatalog);

  // 4. Copy Public Store Link Button
  const shareBtn = document.getElementById("shareStoreBtn");
  const copyPublicLinkBtn = document.getElementById("copyPublicLinkBtn");

  const handleCopyLink = () => {
    const isAr = isArabic();
      const publicUrl=location.origin+"/Merchant/Store?id="+encodeURIComponent(storeId);
    if (navigator.clipboard) {
      navigator.clipboard.writeText(publicUrl);
      alert(
        isAr
          ? "🔗 تم نسخ رابط المتجر العام للزبائن إلى الحافظة!"
          : "🔗 Public store URL copied to clipboard!",
      );
    } else {
      prompt(
        isAr ? "انسخ رابط المتجر العام:" : "Copy public store URL:",
        publicUrl,
      );
    }
  };

  shareBtn?.addEventListener("click", handleCopyLink);
  copyPublicLinkBtn?.addEventListener("click", handleCopyLink);

  // 5. Follow Nursery Button
  const followBtn = document.getElementById("followStoreBtn");
  const followersEl = document.getElementById("followersCount");
  let isFollowing = false;
  let count = store.followers || 0;

  followBtn?.addEventListener("click", () => {
    isFollowing = !isFollowing;
    count = isFollowing ? count + 1 : count - 1;
    if (followersEl) followersEl.textContent = count.toLocaleString();
    const isAr = isArabic();
    followBtn.innerHTML = isFollowing
      ? isAr
        ? `✓ تتم متابعة المشتل (${count.toLocaleString()})`
        : `✓ Following Nursery (${count.toLocaleString()})`
      : isAr
        ? `❤️ متابعة المشتل (${count.toLocaleString()})`
        : `❤️ Follow Nursery (${count.toLocaleString()})`;
  });

  // 6. Ask Expert Modal
  const modal = document.getElementById("expertModal");
  const openBtn = document.getElementById("askExpertBtn");
  const closeBtn = document.getElementById("closeExpertModalBtn");
  const cancelBtn = document.getElementById("cancelExpertModalBtn");
  const form = document.getElementById("expertForm");

  const closeModal = () => modal?.classList.remove("is-open");
  openBtn?.addEventListener("click", () => modal?.classList.add("is-open"));
  closeBtn?.addEventListener("click", closeModal);
  cancelBtn?.addEventListener("click", closeModal);

  form?.addEventListener("submit", (e) => {
    e.preventDefault();
    const plant = document.getElementById("inquiryPlant").value;
    const storeName =
      isArabic() && store && store.nameAr
        ? store.nameAr
        : store
          ? store.name
          : "Nursery";
    closeModal();
    form.reset();
    alert(
      isArabic()
        ? `🌿 شكراً لك! استلم الفريق الزراعي في ${storeName} سؤالك حول "${plant}" وسيتواصلون معك عبر واتساب قريباً.`
        : `🌿 Thank you! The greenhouse team at ${storeName} received your question about "${plant}" and will WhatsApp you shortly.`,
    );
  });

  // 7. Re-render on language change
  const handleLanguageChange = () => {
    updateStoreHeader();
    renderCatalog();
  };
  window.addEventListener("agrismart:languagechange", handleLanguageChange);
  document.addEventListener("agrismart:languagechange", handleLanguageChange);
  window.addEventListener("languagechange", handleLanguageChange);
});
