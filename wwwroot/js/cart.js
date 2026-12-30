// Global Cart State
let cart = {};
window.cart = cart;

function readCartForCurrentUser() {
  const signedIn = Boolean(window.AgrismartAuth?.currentUser?.());
  let userCart = {};
  if (window.AgrismartAuth) {
    userCart = window.AgrismartAuth.readUserData("agrismartCart", {});
  }
  if (!signedIn && (!userCart || !Object.keys(userCart).length)) {
    try {
      userCart = JSON.parse(localStorage.getItem("agrismartCart")) || {};
    } catch {
      userCart = {};
    }
  }
  if (!signedIn && (!userCart || !Object.keys(userCart).length)) {
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (k && k.startsWith("agrismartCart:")) {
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
  return userCart || {};
}

function saveCart() {
  window.cart = cart;
  if (window.AgrismartAuth) {
    window.AgrismartAuth.writeUserData("agrismartCart", cart);
  } else {
    try {
      localStorage.setItem("agrismartCart", JSON.stringify(cart));
    } catch {}
  }
  window.dispatchEvent(new Event("agrismart:cartchange"));

  // Asynchronously persist cart to SQL Server database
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

function addToCart(id, name, price, img, qty = 1, category = "Plant", product=null) {
  if(product?.store && Number.isInteger(product.id))id="db_"+product.id;
  if (
    window.AgrismartAuth &&
    !window.AgrismartAuth.requireLogin("the shopping cart")
  )
    return false;

  // Always merge with latest storage first so existing items are never lost
  const stored = readCartForCurrentUser();
  cart = Object.assign({}, stored, cart || {});
  window.cart = cart;

  const isAr = (localStorage.getItem("agrismartLanguage") || "en") === "ar";
  const maxStock = Number.isFinite(product?.stock)?product.stock:
    window.AgrismartStock && typeof window.AgrismartStock.getStock === "function"
      ? window.AgrismartStock.getStock(id, name)
      : (cart[id] && cart[id].stock) || 10;
  const currentQty = cart[id] && cart[id].qty ? Number(cart[id].qty) : 0;

  if (currentQty >= maxStock) {
    const errorMsg = isAr
      ? `⚠️ لا يمكن إضافة المزيد من "${name}". تم الوصول للحد الأقصى المتوفر بالمخزون (${maxStock} فقط).`
      : `⚠️ Cannot add more "${name}". Maximum stock limit reached (${maxStock} units available).`;
    if (typeof showToast === "function") showToast(errorMsg, "error");
    else alert(errorMsg);
    return false;
  }

  const requested = Number(qty) || 1;
  const allowed = Math.min(requested, maxStock - currentQty);

  let finalPrice = Number(price) || 0;
  if (
    window.AgrismartDiscounts &&
    typeof window.AgrismartDiscounts.get === "function"
  ) {
    const disc = window.AgrismartDiscounts.get(name || id);
    if (disc && disc.discountPrice) {
      finalPrice = disc.discountPrice;
    }
  }

  if (!cart[id]) {
    cart[id] = { name, price: finalPrice, img, qty: 0, category, stock: maxStock };
  } else {
    cart[id].name = name;
    cart[id].price = finalPrice;
    cart[id].img = img;
    cart[id].category = category;
    cart[id].stock = maxStock;
  }
  if(product?.store){
    cart[id].store=product.store;
    cart[id].price=product.price;
    cart[id].warehouse=!!product.warehouse;
  }
  cart[id].qty += allowed;
  saveCart();
  updateCartUI();
  triggerCartAnimation();

  if (allowed < requested) {
    const partialMsg = isAr
      ? `تمت إضافة ${allowed} قطعة فقط من "${name}" لبلوغ الحد الأقصى للمخزون (${maxStock} قطع).`
      : `Added ${allowed} of "${name}" due to stock limit (${maxStock} max).`;
    showToast(partialMsg, "warning");
  } else {
    showToast(`🌿 ${name} added to cart!`, "success");
  }
  openCart();
  return true;
}

function triggerCartAnimation() {
  const icons = document.querySelectorAll(
    '.lucide-cart-animated, [data-floating-action="cart"] svg, .site-nav__cart svg',
  );
  icons.forEach((icon) => {
    icon.classList.remove("is-animating");
    // Trigger reflow to restart CSS animation
    void icon.offsetWidth;
    icon.classList.add("is-animating");
    setTimeout(() => icon.classList.remove("is-animating"), 600);
  });
}

function updateCartUI() {
  const esc=value=>String(value??"").replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll('"',"&quot;");
  const keys = Object.keys(cart);
  const total = keys.reduce((s, k) => s + cart[k].price * cart[k].qty, 0);
  const count = keys.reduce((s, k) => s + cart[k].qty, 0);

  const isDedicatedCartPage = Boolean(document.querySelector(".cart-table-head"));

  const cartCountEl = document.getElementById("cartCount");
  if (cartCountEl) cartCountEl.textContent = count;

  const cartEmpty = document.getElementById("cartEmpty");
  if (cartEmpty && !isDedicatedCartPage) cartEmpty.style.display = keys.length ? "none" : "block";

  const cartFooter = document.getElementById("cartFooter");
  if (cartFooter && !isDedicatedCartPage) cartFooter.style.display = keys.length ? "block" : "none";

  const cartTotal = document.getElementById("cartTotal");
  if (cartTotal && !isDedicatedCartPage) cartTotal.textContent = "$" + total.toFixed(2);

  const cartItems = document.getElementById("cartItems");
  if (cartItems && !isDedicatedCartPage) {
    cartItems.innerHTML = keys
      .map((k) => {
        const item = cart[k];
        const maxStock = item.store?item.stock:
          (window.AgrismartStock &&
            typeof window.AgrismartStock.getStock === "function" &&
            window.AgrismartStock.getStock(k, item.name)) ||
          Number(item.stock) ||
          10;
        const atLimit = Number(item.qty) >= maxStock;
        return `
        <div class="cart-item">
          <div class="cart-item__img"><img src="${esc(item.img)}" style="width:100%;height:100%;object-fit:cover;border-radius:8px;"></div>
          <div class="cart-item__info">
            <div class="cart-item__name">${esc(item.name)}</div><small>${esc(item.store)}</small>
            <div class="cart-item__price">$${Number(item.price).toFixed(2)}</div>
            <div class="cart-item__qty">
              <button onclick="changeQty('${k}',-1)">−</button>
              <span>${item.qty}</span>
              <button onclick="changeQty('${k}',1)" ${atLimit ? 'disabled style="opacity:0.35;cursor:not-allowed;"' : ""}>+</button>
              <span class="cart-item__remove" onclick="removeItem('${k}')" title="Remove" role="button" aria-label="Remove item"><i class="ag-ico ag-ico--trash" aria-hidden="true"></i></span>
            </div>
            <div style="font-size:14px;margin-top:2px;font-weight:600;color:${atLimit ? "#dc2626" : "#64748b"};">
              ${atLimit ? `Limit reached (${maxStock} max)` : `Stock: ${maxStock}`}
            </div>
          </div>
        </div>`;
      })
      .join("");
  }
}

function changeQty(id, delta) {
  if (
    window.AgrismartAuth &&
    !window.AgrismartAuth.requireLogin("the shopping cart")
  )
    return;
  if (!cart[id]) return;

  const isAr = (localStorage.getItem("agrismartLanguage") || "en") === "ar";
  const maxStock = cart[id].store?cart[id].stock:
    (window.AgrismartStock &&
      typeof window.AgrismartStock.getStock === "function" &&
      window.AgrismartStock.getStock(id, cart[id].name)) ||
    Number(cart[id].stock) ||
    10;

  if (delta > 0 && Number(cart[id].qty) >= maxStock) {
    const msg = isAr
      ? `⚠️ لا يمكن إضافة المزيد من "${cart[id].name}". الكمية المتوفرة بالمخزون هي ${maxStock} فقط.`
      : `⚠️ Cannot add more "${cart[id].name}". Only ${maxStock} units available in stock.`;
    if (typeof showToast === "function") showToast(msg, "error");
    else alert(msg);
    return;
  }

  cart[id].qty = Number(cart[id].qty) + delta;
  if (cart[id].qty <= 0) {
    delete cart[id];
  } else if (cart[id].qty > maxStock) {
    cart[id].qty = maxStock;
  }
  saveCart();
  updateCartUI();
}

function removeItem(id) {
  if (
    window.AgrismartAuth &&
    !window.AgrismartAuth.requireLogin("the shopping cart")
  )
    return;
  delete cart[id];
  saveCart();
  updateCartUI();
  showToast("Item removed.");
}

function openCart() {
  if (
    window.AgrismartAuth &&
    !window.AgrismartAuth.requireLogin("the shopping cart", "cart.html")
  )
    return;
  const sidebar = document.getElementById("cartSidebar");
  const overlay = document.getElementById("cartOverlay");
  if (sidebar) sidebar.classList.add("open");
  if (overlay) overlay.classList.add("open");
}

function closeCart() {
  const sidebar = document.getElementById("cartSidebar");
  const overlay = document.getElementById("cartOverlay");
  if (sidebar) sidebar.classList.remove("open");
  if (overlay) overlay.classList.remove("open");
}

window.openCart = openCart;
window.closeCart = closeCart;
window.updateCartUI = updateCartUI;

function checkout() {
  if (window.AgrismartAuth && !window.AgrismartAuth.requireLogin("checkout"))
    return;
  if (!Object.keys(cart).length) return;
  showToast("🎉 Order placed! Thank you for shopping at Agrismart!", "success");
  Object.keys(cart).forEach((k) => delete cart[k]);
  saveCart();
  updateCartUI();
  closeCart();
}

// Simple Toast function if not defined
function showToast(msg, type = "info") {
  if (typeof window.showToastFunc === "function") {
    window.showToastFunc(msg, type);
    return;
  }
  let toastContainer = document.getElementById("toast-container");
  if (!toastContainer) {
    toastContainer = document.createElement("div");
    toastContainer.id = "toast-container";
    toastContainer.style.cssText =
      "position:fixed;bottom:20px;right:20px;z-index:99999;display:flex;flex-direction:column;gap:10px;";
    document.body.appendChild(toastContainer);
  }
  const activeModal = document.querySelector("dialog[open]");
  if (activeModal && toastContainer.parentElement !== activeModal) {
    activeModal.appendChild(toastContainer);
  } else if (!activeModal && toastContainer.parentElement !== document.body) {
    document.body.appendChild(toastContainer);
  }
  const toast = document.createElement("div");
  toast.textContent = msg;
  toast.style.cssText = `background: ${type === "success" ? "#1aa349" : "#333"}; color: #fff; padding: 12px 24px; border-radius: 8px; box-shadow: 0 4px 12px rgba(0,0,0,0.15); font-family: sans-serif; font-size: 15px; opacity: 0; transform: translateY(20px); transition: all 0.3s ease;`;
  toastContainer.appendChild(toast);

  setTimeout(() => {
    toast.style.opacity = "1";
    toast.style.transform = "translateY(0)";
  }, 10);
  setTimeout(() => {
    toast.style.opacity = "0";
    toast.style.transform = "translateY(20px)";
    setTimeout(() => toast.remove(), 300);
  }, 3000);
}

// Inject HTML if missing
function initCart() {
  cart = readCartForCurrentUser();
  window.cart = cart;

  // Attach event listeners to all cart toggles (shopping cart icons)
  const cartToggles = document.querySelectorAll(
    '.fa-cart-shopping, [aria-label="Shopping Cart"], [aria-label="Cart"], #cartToggle',
  );
  cartToggles.forEach((toggle) => {
    // Find closest parent a or button tag if it exists
    const clickable = toggle.closest("a") || toggle.closest("button") || toggle;
    clickable.addEventListener("click", (e) => {
      if (document.getElementById("cartSidebar")) {
        e.preventDefault();
        openCart();
      }
    });
  });

  updateCartUI();

  // Navigate to Shopping Cart page first when clicking Proceed to Checkout from the cart sidebar
  document.addEventListener("click", (e) => {
    const btn = e.target.closest("#cartSidebar .checkout-btn, .cart-sidebar .checkout-btn");
    if (!btn) return;
    e.preventDefault();
    closeCart();
    const isLocal = window.location.protocol === "file:";
    const isCustomerFolder = window.location.pathname.includes("/customer/");
    if (isLocal) {
      window.location.href = isCustomerFolder ? "cart.html" : "customer/cart.html";
    } else {
      window.location.href = "/Cart";
    }
  });
}

window.addToCart = addToCart;
window.readCartForCurrentUser = readCartForCurrentUser;

document.addEventListener("DOMContentLoaded", initCart, { once: true });
