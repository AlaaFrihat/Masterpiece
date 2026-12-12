/* Merchant preview of the public nursery page: same data the customer page reads. */
document.addEventListener("DOMContentLoaded", () => {
  const byId = (id) => document.getElementById(id);
  const read = (key, fallback) => {
    try { return JSON.parse(localStorage.getItem(key)) || fallback; } catch { return fallback; }
  };
  const escapeHtml = (value) => String(value ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  const account = read("agrismartMerchantProfile", {});
  const storeId = account.id || "rawabi";
  const url = `${location.origin}/Merchant/Store?id=${encodeURIComponent(storeId)}`;

  byId("storefrontUrl").textContent = url.replace(/^https?:\/\//, "");
  byId("openStorefrontPage").href = url;
  byId("copyStorefrontLink").addEventListener("click", async (event) => {
    const label = event.currentTarget.querySelector("span");
    const ar = document.documentElement.lang === "ar";
    try {
      await navigator.clipboard.writeText(url);
    } catch {
      prompt(ar ? "انسخ رابط المتجر:" : "Copy the store link:", url);
      return;
    }
    label.textContent = ar ? "تم النسخ ✓" : "Copied ✓";
    setTimeout(() => { label.textContent = document.documentElement.lang === "ar" ? "نسخ رابط الزبائن" : "Copy customer link"; }, 2000);
  });

  function render() {
    const ar = document.documentElement.lang === "ar";
    const store = window.AgrismartStores.getStoreById(storeId);
    const name = account.storeName || (ar && store.nameAr) || store.name;
    const city = account.city || (ar && store.cityAr) || store.city || "";

    const cover = byId("storefrontCover");
    if (store.cover) cover.src = store.cover;
    const avatar = byId("storefrontAvatar");
    avatar.textContent = store.avatar || name.charAt(0).toUpperCase();
    if (store.avatarColor) avatar.style.background = store.avatarColor;
    byId("storefrontName").textContent = name;
    byId("storefrontMeta").textContent = [city, ar ? "شريك موثّق" : "Verified partner", store.rating ? `${store.rating}★` : ""].filter(Boolean).join(" · ");

    const products = window.AgrismartStores.getStoreProducts(storeId).slice(0, 4);
    byId("storefrontProducts").innerHTML = products.length
      ? products.map((item) => `<article class="ag-box ag-product"><img src="${escapeHtml(item.image)}" alt="" loading="lazy" /><div><strong>${escapeHtml((ar && item.nameAr) || item.name)}</strong><b dir="ltr">$${Number(item.price).toFixed(2)}</b></div></article>`).join("")
      : `<p class="ag-empty">${ar ? "ما في نباتات معروضة بعد." : "No plants listed yet."}</p>`;

    const reviews = Object.values(read("agrismartOrderReviews", {}))
      .filter((review) => review && review.rating)
      .reverse()
      .slice(0, 3);
    byId("storefrontReviews").innerHTML = reviews.length
      ? reviews.map((review) => {
          const stars = Math.max(1, Math.min(5, Math.round(Number(review.rating))));
          return `<article class="ag-review"><span class="ag-stars" aria-label="${stars}/5">${"★".repeat(stars)}${"☆".repeat(5 - stars)}</span>${review.comment ? `<p dir="auto">${escapeHtml(review.comment)}</p>` : ""}<small>${escapeHtml([review.reviewer, review.date].filter(Boolean).join(" · "))}</small></article>`;
        }).join("")
      : `<p class="ag-empty">${ar ? "ما في تقييمات بعد." : "No reviews yet."}</p>`;
  }

  window.addEventListener("agrismart:languagechange", render);
  window.addEventListener("storage", render);
  render();
});
