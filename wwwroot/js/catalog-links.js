/*
 * Pots & Accessories and Seeds & Fertilizers cards: link each card to the product details page.
 * The cards are static HTML (or built by seeds.js), so the link carries the data the details page
 * needs (name, price, image, category, pack) in the query string. The title becomes a real link,
 * and clicking the image opens the same page. Buttons (wishlist, add to cart) keep their job.
 */
(function () {
  "use strict";
  const grid = document.getElementById("productGrid");
  if (!grid) return;

  const page = /\/shop\/seeds/i.test(location.pathname) ? "seeds" : "pots";

  // English category names. The card text can already be translated when this runs, so the
  // label comes from the card's data-category instead of its visible text.
  const CATEGORY_LABEL = {
    ceramic: "Ceramic Pots",
    plastic: "Plastic Pots",
    stands: "Plant Stands",
    care: "Care Tools",
    vegetables: "Vegetable Seeds",
    herbs: "Herb Seeds",
    flowers: "Flower Seeds",
    fruits: "Fruit Seeds",
    fertilizers: "Fertilizers",
    protection: "Plant Protection",
  };

  const slug = (text) => String(text).toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  const money = (node) => Number(String(node ? node.textContent : "").replace(/[^\d.]/g, "")) || 0;

  function detailsUrl(column) {
    const button = column.querySelector(".add-cart-button");
    const name = (button && button.dataset.productName) || "";
    if (!name) return "";
    const kind = column.dataset.category || "";
    const priceNode = column.querySelector(".sale-price, .product-price > span");
    const oldNode = column.querySelector(".product-price del");
    const image = column.querySelector(".product-image, .fertilizer-product-image");
    const imageSrc = image ? image.getAttribute("src") || "" : "";
    const packet = column.querySelector(".seed-packet small");
    const alt = image ? image.getAttribute("alt") || "" : "";
    // Fertilizer and protection cards keep their pack size at the end of the image text.
    const pack = packet ? packet.textContent.trim() : alt.includes(", ") ? alt.split(", ").pop() : "";
    const description = column.querySelector(".fertilizer-description");

    const params = new URLSearchParams({
      type: page,
      kind,
      id: column.dataset.productId || `${page === "pots" ? "pots" : "seed"}-${slug(name)}`,
      name,
      price: String(money(priceNode)),
      cat: CATEGORY_LABEL[kind] || "",
    });
    if (oldNode) params.set("old", String(money(oldNode)));
    if (imageSrc && !imageSrc.startsWith("data:")) params.set("img", imageSrc);
    if (pack) params.set("pack", pack);
    if (description) params.set("desc", description.textContent.trim());
    if (column.dataset.quality) params.set("quality", column.dataset.quality.trim());
    return `/Shop/Details?${params.toString()}`;
  }

  function link(column) {
    if (column.dataset.detailsLinked) return;
    const href = detailsUrl(column);
    const title = column.querySelector("h3");
    if (!href || !title) return;
    const anchor = document.createElement("a");
    anchor.className = "product-title-link";
    anchor.href = href;
    while (title.firstChild) anchor.appendChild(title.firstChild);
    title.appendChild(anchor);
    column.dataset.detailsLinked = "1";
  }

  grid.querySelectorAll(".product-column").forEach(link);

  grid.addEventListener("click", (event) => {
    const wrap = event.target.closest(".product-image-wrap");
    if (!wrap || event.target.closest("button, a")) return;
    const anchor = wrap.closest(".product-column")?.querySelector(".product-title-link");
    if (anchor) window.location.href = anchor.href;
  });
})();
