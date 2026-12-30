/* Merchant preview of the public nursery page: same data the customer page reads. */
document.addEventListener("DOMContentLoaded", async () => {
  const byId = (id) => document.getElementById(id);
  const escapeHtml = (value) => String(value ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  let store,products;
  try{
    const [directory,items]=await Promise.all(["/api/database/nurseries","/api/merchant/products"].map(async url=>{
      const r=await fetch(url,{cache:"no-store"});if(!r.ok)throw Error();return r.json();
    }));
    store=directory.find(s=>s.owned);
    if(!store)throw Error();
    products=items.slice(0,4);
  }catch{
    byId("storefrontUrl").textContent="Store unavailable · المشتل غير متاح";
    byId("openStorefrontPage").removeAttribute("href");byId("copyStorefrontLink").disabled=true;
    return;
  }
  const storeId=store.id;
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
    const name=(ar && store.nameAr)||store.name;
    const city=store.city;

    const cover = byId("storefrontCover");
    if (store.cover) cover.src = store.cover;
    const avatar = byId("storefrontAvatar");
    avatar.textContent = store.avatar || name.charAt(0).toUpperCase();
    if (store.avatarColor) avatar.style.background = store.avatarColor;
    byId("storefrontName").textContent = name;
    byId("storefrontMeta").textContent = city;


    byId("storefrontProducts").innerHTML = products.length
      ? products.map((item) => `<article class="ag-box ag-product"><img src="${escapeHtml(item.image)}" alt="" loading="lazy" /><div><strong>${escapeHtml((ar && item.nameAr) || item.name)}</strong><b dir="ltr">$${Number(item.price).toFixed(2)}</b></div></article>`).join("")
      : `<p class="ag-empty">${ar ? "ما في نباتات معروضة بعد." : "No plants listed yet."}</p>`;

    window.publishedReviews(byId("storefrontReviews"),null,{storeId:store.storeId});
  }

  window.addEventListener("agrismart:languagechange", render);
  window.addEventListener("storage", render);
  render();
});
