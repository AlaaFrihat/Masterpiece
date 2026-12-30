(() => {
  const CART_KEY = "agrismartCart";
  const DISCOUNT_KEY = "agrismartCouponDiscount";
  const ORDER_KEY = "agrismartLastOrder";
  const ORDERS_KEY = "agrismartOrders";
  const cart = readCart();
  const form = document.getElementById("paymentForm");
  const notice = document.getElementById("paymentNotice");
  const placeOrderButton = document.getElementById("placeOrderButton");
  const cardEntry = document.getElementById("paymentCardEntry");
  const cardStatus = document.getElementById("paymentCardStatus");
  let stripeEnabled = false;
  let paypalEnabled = false;
  const PENDING_PREFIX = "agrismartPendingStripe:";
  const PAYMENT_NAMES = {
    card: "Credit / Debit Card",
    paypal: "PayPal",
    googlepay: "Google Pay",
    cod: "Cash on Delivery",
  };
  function readCart() {
    const user = window.AgrismartAuth?.currentUser?.();
    try {
      if (user) return window.AgrismartAuth.readUserData(CART_KEY, {}) || {};
      return JSON.parse(localStorage.getItem(CART_KEY)) || {};
    } catch {
      return {};
    }
  }

  function money(value) {
    return "$" + Number(value || 0).toFixed(2);
  }
  function getItems() {
    return Object.entries(cart)
      .filter(([, item]) => item && Number(item.qty) > 0)
      .map(([id, item]) => ({
        id,
        name: String(item.name || "Plant"),
        category: String(item.category || ""),
        image: String(item.img || item.image || ""),
        price: Number(item.price) || 0,
        qty: Number(item.qty) || 0,
        stock: item.stock,
      }));
  }

  async function createOrder(method, { provider = "" } = {}) {
    if (placeOrderButton.disabled) return;
    const online = Boolean(provider);
    placeOrderButton.disabled = true; // prevent double submission while the order is being saved
    const aborted = (message) => {
      placeOrderButton.disabled = getItems().length === 0;
      showNotice(message);
      return false;
    };
    const items = getItems();
    const subtotal = items.reduce(
      (sum, item) => sum + item.price * item.qty,
      0,
    );
    const appliedCoupon = safeJson(localStorage.getItem("agrismartAppliedCoupon"));
    let discount = 0;
    if (appliedCoupon && appliedCoupon.code) {
      if (appliedCoupon.discountType === "fixed") {
        discount = Math.min(subtotal, Number(appliedCoupon.discountValue) || 0);
      } else {
        const rate = appliedCoupon.discountRate !== undefined ? Number(appliedCoupon.discountRate) : (window.AgrismartAuth ? Number(window.AgrismartAuth.readUserData(DISCOUNT_KEY, 0)) || 0 : Number(localStorage.getItem(DISCOUNT_KEY)) || 0);
        discount = subtotal * rate;
      }
    } else {
      const discountRate = window.AgrismartAuth
        ? Number(window.AgrismartAuth.readUserData(DISCOUNT_KEY, 0)) || 0
        : Number(localStorage.getItem(DISCOUNT_KEY)) || 0;
      discount = subtotal * discountRate;
    }
    const today = new Date();
    const deliveryStart = new Date(today);
    const deliveryEnd = new Date(today);
    deliveryStart.setDate(today.getDate() + 5);
    deliveryEnd.setDate(today.getDate() + 7);
    const reference = `AGR-${Date.now().toString(36).toUpperCase()}`;
    let id = `AG-${today.toISOString().slice(0, 10).replace(/-/g, "")}-${reference.slice(-6)}`;
    const activeAccount = safeJson(localStorage.getItem("agrismartSession"));
    const billingDetails = safeJson(
      sessionStorage.getItem("agrismartCheckoutDetails"),
    );
    const customerName = `${billingDetails?.firstName || activeAccount?.name || "Customer"} ${billingDetails?.lastName || ""}`.trim();
    const customerEmail = String(
      activeAccount?.email ||
        billingDetails?.emailAddress ||
        billingDetails?.email ||
        "",
    )
      .trim()
      .toLowerCase();
    const attemptKey = "agriOrderAttempt:" + customerEmail;
    const signature = JSON.stringify([window.agriQuote?.current?.region,items.map(i => [i.id,i.qty,i.price]),method,provider,billingDetails,discount]);
    const previous = safeJson(sessionStorage.getItem(attemptKey));
    id = previous?.signature === signature ? previous.id : "AG-" + crypto.randomUUID().replaceAll("-", "");
    sessionStorage.setItem(attemptKey, JSON.stringify({id,signature}));
    const customerPhone = billingDetails?.phoneNumber || activeAccount?.phone || "+962 7 9000 0000";
    const countryNames = { JO: "Jordan", AE: "United Arab Emirates", SA: "Saudi Arabia", QA: "Qatar" };
    const stateNames = { AMM: "Amman", ZAR: "Zarqa", IRB: "Irbid", AQB: "Aqaba" };
    const useDifferentAddress = billingDetails?.deliveryAddress === "different";
    const shippingAddress =
      String(
        (useDifferentAddress ? billingDetails?.shippingAddress : billingDetails?.address) || "",
      ).trim() || "Storefront / Delivery";
    const city =
      String(
        (useDifferentAddress ? billingDetails?.shippingCity : billingDetails?.city) ||
          stateNames[billingDetails?.state] ||
          "",
      ).trim() || "Amman";
    const rawCountry = useDifferentAddress ? billingDetails?.shippingCountry : billingDetails?.country;
    const country = countryNames[rawCountry] || rawCountry || "Jordan";

    // Persist order directly into SQL Server database
    let serverTotals = null;
    let savedToDb = false;
    try {
      if (window.location.protocol !== "file:") {
        // The server identifies the customer from the auth cookie and computes prices, discount and total.
        const dbOrderPayload = {
          orderNumber: id,
          region: window.agriQuote?.current?.region,
          expectedTotal: window.agriQuote?.current?.total,
          policyRevision: window.agriQuote?.current?.revision,
          customerName: customerName,
          customerPhone: customerPhone,
          shippingAddress: shippingAddress,
          city: city,
          country: country,
          paymentMethod: provider === "stripe" ? "Stripe" : provider === "paypal" ? "PayPalOnline" : PAYMENT_NAMES[method] || "Cash on Delivery",
          couponCode: discount > 0 ? String(appliedCoupon?.code || "").trim().toUpperCase() : "",
          items: items.map((i) => ({
            productId: Number(String(i.id || "").replace(/[^\d]/g, "")) || 0,
            id: String(i.id || ""),
            name: i.name,
            price: Number(i.price) || 0,
            qty: Number(i.qty) || 1,
          })),
        };

        const response = await fetch("/api/database/orders", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(dbOrderPayload),
        });

        if (response.ok) {

          const resData = await response.json();
          if (resData?.success && resData.orderNumber === id && typeof resData.total === "number") {
            savedToDb = true;
            id = resData.orderNumber;
          }
          if (resData && typeof resData.total === "number") {
            serverTotals = {
              shipping: Number(resData.shipping)||0, tax:Number(resData.tax)||0,
              subtotal: Number(resData.subtotal) || 0,
              discount: Number(resData.discount) || 0,
              total: Number(resData.total) || 0,
            };
          }
        } else if (response.status === 401) {
          localStorage.removeItem("agrismartSession");
          window.AgrismartAuth?.requireLogin("placing an order");
          return aborted("Your session expired. Please sign in again to place your order.");
        } else if (response.status >= 400 && response.status < 500) {
          // Rejected by the server (out of stock, invalid coupon, ...): do not pretend the order succeeded.
          let message = "The order could not be placed. Please review your cart.";
          try {
            const err = await response.json();
            if (err && err.message) message = err.message;
          } catch {}
          return aborted(message);
        }
      }
    } catch (dbErr) {
      console.warn("Failed to persist order to database, preserving cart:", dbErr);
    }

    if(!savedToDb && !online && location.protocol!=="file:"){
      showNotice(document.documentElement.lang==="ar"?"جارٍ التحقق من الطلب":"Checking order status…");
      try{
        const check=await fetch("/api/database/orders/"+encodeURIComponent(id),{cache:"no-store"});
        const found=check.ok && await check.json();
        if(found?.id===id && ["PAID","PARTIALLY_FULFILLED","COMPLETED"].includes(found.status) && typeof found.total==="number"){
          savedToDb=true;
          serverTotals={shipping:found.shipping,tax:found.tax,subtotal:found.subtotal,discount:found.discount,total:found.total};
        }
      }catch{}
    }

    // A real card payment must never fall back to a locally recorded "paid" order.
    if (!savedToDb) {
      return aborted(document.documentElement.lang === "ar" ? "تعذر تأكيد حفظ الطلب. تحقق من طلباتك قبل إعادة المحاولة. بقيت السلة محفوظة." : "Order not confirmed. Check My Orders before retrying. Your cart is saved.");
    }

    const ctx = {
      id,
      customerEmail,
      customerName,
      reference,
      method,
      cardLastFour: "",
      items,
      serverTotals,
      subtotal,
      discount,
      couponCode: discount > 0 ? String(appliedCoupon?.code || "").trim().toUpperCase() : "",
      billingDetails,
      createdAt: today.toISOString(),
      deliveryStart: deliveryStart.toISOString(),
      deliveryEnd: deliveryEnd.toISOString(),
    };
    if (online) return startOnlineCheckout(ctx, aborted, provider);
    finishOrder(ctx);
  }

  // Records the finished order in this browser (history, stock, cart) and opens the thank-you page.
  function finishOrder(ctx) {
    const { id, customerEmail, customerName, reference, method, cardLastFour, items, serverTotals, subtotal, discount, billingDetails } = ctx;
    const today = new Date(ctx.createdAt);
    const deliveryStart = new Date(ctx.deliveryStart);
    const deliveryEnd = new Date(ctx.deliveryEnd);
    const order = {
      id,
      customerEmail: customerEmail,
      paymentReference: reference,
      paymentMethod: method,
      cardLastFour,
      createdAt: today.toISOString(),
      deliveryStart: deliveryStart.toISOString(),
      deliveryEnd: deliveryEnd.toISOString(),
      items,
      subtotal: serverTotals ? serverTotals.subtotal : subtotal,
      shipping: serverTotals?.shipping||0,
      taxes: serverTotals?.tax||0,
      discount: serverTotals ? serverTotals.discount : discount,
      couponCode: ctx.couponCode,
      total: serverTotals ? serverTotals.total : Math.max(0, subtotal - discount),
      status: "demo-recorded",
    };
    if (ctx.paidOnline) order.paidOnline = true;
    if (window.AgrismartAuth)
      window.AgrismartAuth.writeUserData(ORDER_KEY, order);
    else localStorage.setItem(ORDER_KEY, JSON.stringify(order));
    const history = window.AgrismartAuth?.readUserData(ORDERS_KEY, []) || [];
    const orders = Array.isArray(history) ? history : [];
    orders.unshift(order);
    if (window.AgrismartAuth)
      window.AgrismartAuth.writeUserData(ORDERS_KEY, orders);
    else localStorage.setItem(ORDERS_KEY, JSON.stringify(orders));

    sessionStorage.removeItem("agriOrderAttempt:" + customerEmail);
    items.forEach((item) => {
      if(String(item.id).startsWith("db_"))return;
      if (
        window.AgrismartStock &&
        typeof window.AgrismartStock.deductStock === "function"
      ) {
        window.AgrismartStock.deductStock(item.id, item.name, item.qty);
      } else {
        try {
          const catalog = JSON.parse(
            localStorage.getItem("agrismartStockCatalog") || "{}",
          );
          const key = String(item.name || item.id).toLowerCase().trim();
          if (catalog[key] !== undefined) {
            catalog[key] = Math.max(0, Number(catalog[key]) - Number(item.qty));
            localStorage.setItem(
              "agrismartStockCatalog",
              JSON.stringify(catalog),
            );
          }
        } catch (_) {}
      }
    });

    if (window.AgrismartAuth) window.AgrismartAuth.writeUserData(CART_KEY, {});
    else localStorage.setItem(CART_KEY, JSON.stringify({}));
    if (window.AgrismartAuth)
      window.AgrismartAuth.writeUserData(DISCOUNT_KEY, 0);
    else localStorage.removeItem(DISCOUNT_KEY);
    sessionStorage.removeItem("agrismartCheckoutDetails");
    window.location.href = window.location.protocol === "file:" ? "order-complete.html" : "/Cart/OrderComplete";
  }

  async function startOnlineCheckout(ctx, aborted, provider) {
    const pendingKey = PENDING_PREFIX + ctx.id;
    const abandon = async (message) => {
      localStorage.removeItem(pendingKey);
      sessionStorage.removeItem("agriOrderAttempt:"+ctx.customerEmail);
      try {
        await fetch("/api/payments/stripe/cancel", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ orderNumber: ctx.id }),
        });
      } catch {}
      return aborted(message);
    };
    showNotice(provider === "paypal" ? "Redirecting to PayPal…" : "Redirecting to secure payment…");
    try {
      localStorage.setItem(pendingKey, JSON.stringify(ctx));
      const response = await fetch(`/api/payments/${provider}/checkout`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ orderNumber: ctx.id }),
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok || !data.url)
        return abandon(data.message || "We couldn't start the payment. Please try again.");
      window.location.href = data.url;
      return true;
    } catch {
      return abandon("We couldn't reach the payment service. Please try again.");
    }
  }

  async function handlePayPalReturn(params) {
    const result = params.get("paypal_return");
    const orderNumber = params.get("order") || "";
    history.replaceState(null, "", window.location.pathname);
    placeOrderButton.disabled = true;

    if (result === "cancel") {
      try {
        await fetch("/api/payments/stripe/cancel", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ orderNumber }),
        });
      } catch {}
      const pending=safeJson(localStorage.getItem(PENDING_PREFIX+orderNumber));
      if(pending)sessionStorage.removeItem("agriOrderAttempt:"+pending.customerEmail);
      localStorage.removeItem(PENDING_PREFIX + orderNumber);
      placeOrderButton.disabled = getItems().length === 0;
      showNotice("Payment cancelled. Your cart is still here whenever you're ready.");
      return;
    }

    showNotice("Confirming your payment…");
    try {
      const response = await fetch("/api/payments/paypal/capture", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ orderNumber }),
      });
      const data = await response.json().catch(() => ({}));
      if (response.ok && data.paid) {
        if (paidTooLate(data)) return;
        const ctx = safeJson(localStorage.getItem(PENDING_PREFIX + orderNumber));
        localStorage.removeItem(PENDING_PREFIX + orderNumber);
        if (ctx) {
          ctx.paidOnline = true;
          finishOrder(ctx);
          return;
        }
        showNotice("Your payment was received. You can follow order " + orderNumber + " from My Orders.");
        return;
      }
    } catch {}
    placeOrderButton.disabled = getItems().length === 0;
    showNotice("We couldn't confirm your payment yet. If you were charged, your order will appear in My Orders shortly.");
  }

  // The payment arrived after the order was cancelled: the cart stays, and the money goes back.
  function paidTooLate(data) {
    if (data.status !== "CANCELLED") return false;
    localStorage.removeItem(PENDING_PREFIX + data.orderNumber);
    placeOrderButton.disabled = getItems().length === 0;
    showNotice("Your payment arrived after this order was cancelled. We will refund it; please don't pay again for the same order.");
    return true;
  }

  async function handleStripeReturn() {
    const params = new URLSearchParams(window.location.search);
    if (params.get("paypal_return")) return handlePayPalReturn(params);
    const result = params.get("stripe_return");
    if (!result) return;
    history.replaceState(null, "", window.location.pathname);
    placeOrderButton.disabled = true;

    if (result === "cancel") {
      const orderNumber = params.get("order") || "";
      try {
        await fetch("/api/payments/stripe/cancel", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ orderNumber }),
        });
      } catch {}
      const pending=safeJson(localStorage.getItem(PENDING_PREFIX+orderNumber));
      if(pending)sessionStorage.removeItem("agriOrderAttempt:"+pending.customerEmail);
      localStorage.removeItem(PENDING_PREFIX + orderNumber);
      placeOrderButton.disabled = getItems().length === 0;
      showNotice("Payment cancelled. Your cart is still here whenever you're ready.");
      return;
    }

    const sessionId = params.get("session_id") || "";
    showNotice("Confirming your payment…");
    for (let attempt = 0; attempt < 6; attempt++) {
      try {
        const response = await fetch("/api/payments/stripe/confirm?session_id=" + encodeURIComponent(sessionId));
        const data = await response.json().catch(() => ({}));
        if (response.ok && data.paid) {
          if (paidTooLate(data)) return;
          const raw = localStorage.getItem(PENDING_PREFIX + data.orderNumber);
          localStorage.removeItem(PENDING_PREFIX + data.orderNumber);
          const ctx = safeJson(raw);
          if (ctx) {
            ctx.paidOnline = true;
            finishOrder(ctx);
            return;
          }
          showNotice("Your payment was received. You can follow order " + data.orderNumber + " from My Orders.");
          return;
        }
        if (response.status === 401) break;
      } catch {}
      await new Promise((resolve) => setTimeout(resolve, 2000));
    }
    placeOrderButton.disabled = getItems().length === 0;
    showNotice("We couldn't confirm your payment yet. If you were charged, your order will appear in My Orders shortly.");
  }

  function safeJson(value) {
    try {
      return JSON.parse(value || "null");
    } catch {
      return null;
    }
  }

  function renderSummary() {
    const items = getItems();
    const count = items.reduce((sum, item) => sum + Number(item.qty), 0);
    const subtotal = items.reduce(
      (sum, item) => sum + Number(item.price) * Number(item.qty),
      0,
    );
    const appliedCoupon = safeJson(localStorage.getItem("agrismartAppliedCoupon"));
    let discount = 0;
    if (appliedCoupon && appliedCoupon.code) {
      if (appliedCoupon.discountType === "fixed") {
        discount = Math.min(subtotal, Number(appliedCoupon.discountValue) || 0);
      } else {
        const rate = appliedCoupon.discountRate !== undefined ? Number(appliedCoupon.discountRate) : (window.AgrismartAuth ? Number(window.AgrismartAuth.readUserData(DISCOUNT_KEY, 0)) || 0 : Number(localStorage.getItem(DISCOUNT_KEY)) || 0);
        discount = subtotal * rate;
      }
    } else {
      const discountRate = window.AgrismartAuth
        ? Number(window.AgrismartAuth.readUserData(DISCOUNT_KEY, 0)) || 0
        : Number(localStorage.getItem(DISCOUNT_KEY)) || 0;
      discount = subtotal * discountRate;
    }
    document.getElementById("paymentItemCount").textContent = count;
    document.getElementById("paymentSubtotal").textContent = money(subtotal);
    document.getElementById("paymentDiscount").textContent =
      "-" + money(discount);
    document.getElementById("paymentTotal").textContent = money(
      Math.max(0, subtotal - discount),
    );
    if(window.agriQuote)window.agriQuote.render("payment",items,appliedCoupon,placeOrderButton);
    else placeOrderButton.disabled = items.length === 0;
    if (!items.length)
      showNotice(
        "Your cart is empty. Return to the store and add products before continuing.",
      );
  }

  function showNotice(message) {
    notice.textContent = message;
    notice.hidden = false;
    // The notice sits under the Place Order button; bring it into view so it isn't missed after a redirect.
    notice.scrollIntoView?.({ block: "center", behavior: "smooth" });
  }

  function updateMethodSelection() {
    const selected = form.querySelector('input[name="paymentMethod"]:checked');
    document.querySelectorAll(".payment-method-card").forEach((card) => {
      const radio = card.querySelector('input[type="radio"]');
      card.classList.toggle("is-selected", Boolean(radio?.checked));
    });
    // With Stripe switched on the card details are typed on Stripe's own page, never here.
    cardEntry.hidden=true;
    cardStatus.hidden=true;
    cardEntry.querySelectorAll("input").forEach(input=>{input.disabled=true;input.required=false;});
    if (notice && !notice.hidden) notice.hidden = true;
  }

  form.addEventListener("change", (event) => {
    if (event.target.name === "paymentMethod") updateMethodSelection();
  });

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    if (
      window.AgrismartAuth &&
      !window.AgrismartAuth.requireLogin("placing an order")
    )
      return;
    if (!getItems().length) {
      showNotice(
        "Your cart is empty. Return to the store and add products before continuing.",
      );
      return;
    }
    const method = form.querySelector(
      'input[name="paymentMethod"]:checked',
    )?.value;
    const provider = method==="paypal" && paypalEnabled ? "paypal" :
      ["card","googlepay"].includes(method) && stripeEnabled ? "stripe" : "";
    if(!provider && method!=="cod") {
      showNotice(document.documentElement.lang==="ar"?"طريقة الدفع غير متاحة. اختر الدفع عند الاستلام.":"Payment method unavailable. Choose cash on delivery.");
      return;
    }
    createOrder(method, {provider});
  });

  document
    .getElementById("checkoutNewsletterForm")
    ?.addEventListener("submit", (event) => {
      event.preventDefault();
      const input = event.currentTarget.querySelector('input[type="email"]');
      if (input?.checkValidity()) {
        input.value = "";
        input.placeholder = "Thank you for subscribing!";
      }
    });

  renderSummary();
  updateMethodSelection();

  let codEnabled=true;
  function applyProviders(){
    for(const method of ["card","googlepay","paypal"]){
      const radio=form.querySelector('input[value="'+method+'"]');
      if(!radio)continue;
      radio.disabled=method==="paypal"?!paypalEnabled:!stripeEnabled;
      if(radio.disabled && radio.checked)form.querySelector('input[value="cod"]').checked=true;
    }
    const cod=form.querySelector('input[value="cod"]');
    if(cod) {
      cod.disabled=!codEnabled;
      if(!codEnabled && cod.checked){
        cod.checked=false;
        const first=form.querySelector('input[name="paymentMethod"]:not(:disabled)');
        if(first)first.checked=true;
      }
    }
    updateMethodSelection();
  }
  applyProviders();
  fetch("/api/payments/config")
    .then((response) => (response.ok ? response.json() : null))
    .then((config) => {
      codEnabled=config?.cod!==false;
      stripeEnabled = Boolean(config?.stripe);
      paypalEnabled = Boolean(config?.paypal);
      applyProviders();
      if (stripeEnabled) {
        const hint = form.querySelector('input[value="card"]')?.closest("label")?.querySelector(".payment-method-card__hint");
        if (hint) hint.textContent = "Visa, Mastercard and Google Pay. Secure payment by Stripe.";
        updateMethodSelection();
      }
      if (paypalEnabled) {
        const ppHint = form.querySelector('input[value="paypal"]')?.closest("label")?.querySelector(".payment-method-card__hint");
        if (ppHint) ppHint.textContent = "You'll approve the payment on PayPal's secure page.";
      }
    })
    .catch(() => {})
    .finally(handleStripeReturn);
})();
