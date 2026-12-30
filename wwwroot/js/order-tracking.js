(() => {
  const money = (amount) =>
    new Intl.NumberFormat(
      document.documentElement.lang === "ar" ? "ar-JO" : "en-JO",
      { style: "currency", currency: "USD" },
    ).format(Number(amount) || 0);
  const date = (value) => {
    if (!value) return "—";
    const parsed = new Date(value);
    if (Number.isNaN(parsed.getTime())) return "—";
    return new Intl.DateTimeFormat(
      document.documentElement.lang === "ar" ? "ar-JO" : "en-JO",
      { day: "numeric", month: "short", year: "numeric" },
    ).format(parsed);
  };
  const payment = (order) =>
    order.paymentMethod === "card"
      ? `Credit or Debit Card${order.cardLastFour ? ` •••• ${order.cardLastFour}` : ""}`
      : order.paymentMethod === "paypal"
        ? "PayPal"
        : order.paymentMethod === "googlepay"
          ? "Google Pay"
          : "Cash on Delivery";
  const text = (parent, tag, className, value) => {
    const el = document.createElement(tag);
    el.className = className;
    el.textContent = value;
    parent.append(el);
    return el;
  };

  document.addEventListener("DOMContentLoaded", async () => {
    const query = new URLSearchParams(location.search);
    const id = query.get("id")?.replace(/^#/, "");
    async function load(){
      const res = await fetch("/api/orderdesk/mine", {cache:"no-store"});
      if (!res.ok) throw Error();
      const orders = await res.json();
      return id ? orders.find(o=>o.id===id) : orders[0];
    }
    const notice = document.getElementById("trackingNotice");
    document.getElementById("trackingOrderId").parentNode.after(notice);
    let order;
    try { order=await load(); }
    catch { document.getElementById("trackingNotice").textContent="Cannot load order · تعذر تحميل الطلب"; return; }
    const timelineCard = document.querySelector(".tracking-timeline-card");
    const productsCard = document.querySelector(".tracking-products-card");
    if (!order) {
      document.getElementById("trackingOrderId").textContent = "Not found";
      notice.textContent="Order unavailable · الطلب غير متاح";
      notice.classList.add("is-cancelled");
      return;
    }

    timelineCard.hidden = false;
    productsCard.hidden = false;
    document.getElementById("trackingOrderId").textContent = order.id;

    const reviewCard = document.getElementById("trackingReviewCard");
    const statusPill = document.getElementById("trackingStatusPill");

    function renderTimeline(statusVal, deliveredAtVal) {
      const rawState = String(statusVal || "new").toLowerCase().trim();
      let stage = 1;
      let state = "accepted";
      if (rawState === "delivered" || rawState === "completed") {
        stage = 4;
        state = "delivered";
      } else if (rawState === "transit" || rawState === "in-transit" || rawState === "shipped") {
        stage = 3;
        state = "transit";
      } else if (rawState === "packing" || rawState === "packaging" || rawState === "processing") {
        stage = 2;
        state = "processing";
      } else if (rawState === "cancelled") {
        stage = -1;
        state = "cancelled";
      } else {
        stage = 1;
        state = "accepted";
      }

      if (statusPill) {
        const pillText = {
          delivered: "Delivered",
          transit: "On the way",
          processing: "Packing",
          cancelled: "Cancelled",
          accepted: "Accepted",
        };
        statusPill.textContent = pillText[state] || "Accepted";
        statusPill.className = "tracking-pill is-" + state;
      }
      document.getElementById("trackingDelivery").textContent =
        state === "delivered"
          ? "Delivered"
          : order.deliveryEnd
            ? date(order.deliveryEnd)
            : "To be confirmed";
      document.getElementById("placedDate").textContent = date(order.createdAt);
      document.getElementById("acceptedDate").textContent = date(order.createdAt);
      document.getElementById("deliveredDate").textContent =
        state === "delivered"
          ? "Delivered"
          : "Expected";

      document.querySelectorAll("#trackingTimeline li").forEach((item, index) => {
        item.classList.remove("is-complete", "is-current");
        if (stage >= 0 && index <= stage) item.classList.add("is-complete");
        if (stage >= 0 && index === stage && state !== "delivered")
          item.classList.add("is-current");
      });
      const progress = stage === 4 ? "100%" : `${Math.max(0, stage) * 25}%`;
      document
        .getElementById("trackingTimeline")
        .style.setProperty("--progress", progress);
      if (state === "cancelled") {
        notice.textContent =
          "This order was cancelled. If you have questions, contact Agrismart support.";
        notice.classList.add("is-cancelled");
      } else if (state === "delivered") {
        notice.textContent =
          "Your order has been delivered successfully. Thank you for shopping with Agrismart!";
        notice.classList.remove("is-cancelled");
        if (reviewCard) reviewCard.hidden = false;
      } else {
        const label =
          state === "transit"
            ? "On the way"
            : state === "processing"
              ? "In progress (Packing)"
              : "Accepted";
        notice.textContent = `Current update: ${label}. The delivery estimate may change as the order progresses.`;
        notice.classList.remove("is-cancelled");
      }
    }

    const labels={new:["New","جديد"],packing:["Packing","قيد التجهيز"],ready:["Ready for pickup","جاهز للاستلام"],transit:["In transit","قيد التوصيل"],failed:["Delivery failed","تعذّر التسليم"],returned:["Returned","مرتجع"],delivered:["Delivered","تم التسليم"],cancelled:["Cancelled","ملغي"]};
    const label=state=>labels[state]?.[document.documentElement.lang==="ar"?1:0]||state;
    renderTimeline(order.status==="ready"?"packing":order.status,order.deliveredAt);
    if(["ready","failed","returned"].includes(order.status)){
      statusPill.textContent=notice.textContent=label(order.status);
      if(order.status!=="ready")timelineCard.hidden=true;
    }

    if (order.status==="pending_payment" || order.status==="refunded"){
      timelineCard.hidden=true;
      statusPill.textContent=notice.textContent=order.status==="refunded"?"Refunded · مسترد":"Awaiting payment · بانتظار الدفع";
    }
    setInterval(async()=>{
      if(document.hidden || ["delivered","cancelled","refunded"].includes(order.status)) return;
      try {
        const latest=await load();
        if(!latest || (latest.status===order.status && !latest.items.some((i,k)=>i.state!==order.items[k]?.state || i.tracking!==order.items[k]?.tracking)))return;
        if(!order.canReview)return location.reload();
        if(!document.getElementById("refreshTracking")){
          const refresh=document.createElement("button");
          refresh.type="button";refresh.id="refreshTracking";refresh.className="track-primary-button";
          refresh.textContent=document.documentElement.lang==="ar"?"تغيّرت حالة الطلب. احفظ تقييمك ثم حدّث الصفحة":"Order updated. Save your review, then refresh";
          refresh.onclick=()=>location.reload();notice.after(refresh);
        }
      } catch { /* keep the last confirmed status */ }
    },15000);

    const items = Array.isArray(order.items) ? order.items : [];
    document.getElementById("trackingItemCount").textContent =
      `${items.reduce((sum, item) => sum + (Number(item.qty) || 0), 0)} items`;
    const root = document.getElementById("trackingItems");
    items.forEach((item) => {
      const row = document.createElement("article");
      row.className = "tracking-product-row";
      const info = document.createElement("div");
      info.className = "tracking-product-info";
      const image = document.createElement("img");
      image.src = item.image || "/assets/logo-clean.png";
      image.onerror = () => {
        image.onerror = null;
        image.src = "/assets/logo-clean.png";
      };
      image.alt = item.name || "Product";
      image.loading = "lazy";
      const copy = document.createElement("div");
      copy.className = "tracking-product-copy";
      text(copy, "small", "", [item.storeName,label(item.state),item.refund && (document.documentElement.lang==="ar"?{due:"سيُعاد المبلغ",done:"أُعيد المبلغ"}:{due:"Refund pending",done:"Refunded"})[item.refund],item.carrier,item.tracking,item.due && !["delivered","cancelled","returned"].includes(item.state)?date(item.due):""].filter(Boolean).join(" · "));
      text(copy, "strong", "", item.name || "Product");
      text(copy, "span", "", `Quantity: ${Number(item.qty) || 0}`);
      info.append(image, copy);
      text(
        row,
        "strong",
        "tracking-product-price",
        money((Number(item.price) || 0) * (Number(item.qty) || 0)),
      );
      row.prepend(info);
      root.append(row);
    });
    if (!items.length) {
      text(
        root,
        "p",
        "tracking-empty",
        "Item details aren't available for this order.",
      );
      document.getElementById("trackingItemCount").textContent = "";
    }
    const hasPayment = Boolean(order.paymentMethod);
    const hasTotal = Number(order.total) > 0;
    document.getElementById("trackingPayment").textContent = payment(order);
    document.getElementById("trackingTotal").textContent = money(order.total);
    document.getElementById("trackingPaymentBox").hidden = !hasPayment;
    document.getElementById("trackingTotalBox").hidden = !hasTotal;
    document.querySelector(".tracking-summary").hidden = !hasPayment && !hasTotal;

    if(order.canReview) {
      reviewCard.hidden=false;
      await window.setupRatings(order);
      if(query.get("action")==="review") reviewCard.scrollIntoView();
    }
  });
})();
