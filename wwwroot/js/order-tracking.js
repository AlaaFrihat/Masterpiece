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

  document.addEventListener("DOMContentLoaded", () => {
    const demoOrders = {
      "AGR-76190": {
        id: "AGR-76190",
        customerEmail: "user@agrismart.local",
        createdAt: new Date(Date.now() - 86400000 * 14).toISOString(),
        deliveryEnd: new Date(Date.now() - 86400000 * 11).toISOString(),
        deliveredAt: new Date(Date.now() - 86400000 * 11).toISOString(),
        status: "delivered",
        paymentMethod: "card",
        paymentReference: "TXN-81092-VISA",
        total: 24.0,
        items: [
          {
            name: "Fiddle Leaf Fig (Ficus Lyrata)",
            category: "Indoor Plant",
            price: 24.0,
            qty: 1,
            image:
              "https://images.unsplash.com/photo-1545241047-6083a3684587?auto=format&fit=crop&w=400&q=80",
          },
        ],
      },
      "AGR-84021": {
        id: "AGR-84021",
        customerEmail: "user@agrismart.local",
        createdAt: new Date(Date.now() - 86400000 * 3).toISOString(),
        deliveryEnd: new Date(Date.now() + 86400000 * 2).toISOString(),
        status: "accepted",
        paymentMethod: "card",
        paymentReference: "TXN-64821-VISA",
        total: 61.49,
        items: [
          {
            name: "Monstera Deliciosa (Swiss Cheese Plant)",
            category: "Indoor Plant",
            price: 34.99,
            qty: 1,
            image:
              "https://images.unsplash.com/photo-1614594975525-e45190c55d0b?auto=format&fit=crop&w=400&q=80",
          },
          {
            name: "Terracotta Cylinder Pot (Medium)",
            category: "Pots & Accessories",
            price: 26.5,
            qty: 1,
            image:
              "https://images.unsplash.com/photo-1485955900006-10f4d324d411?auto=format&fit=crop&w=400&q=80",
          },
        ],
      },
    };

    const cleanId = (id) => String(id || "").replace(/^#/, "").trim().toLowerCase();

    let ordersValue =
      window.AgrismartAuth?.readUserData("agrismartOrders", []) || [];
    if ((!ordersValue || !ordersValue.length) && !window.AgrismartAuth?.currentUser?.()) {
      try {
        ordersValue = JSON.parse(localStorage.getItem("agrismartOrders") || "[]");
      } catch {}
    }
    const orders = Array.isArray(ordersValue) ? [...ordersValue] : [];
    const latest = window.AgrismartAuth?.readUserData(
      "agrismartLastOrder",
      null,
    ) || (window.AgrismartAuth?.currentUser?.() ? null : (() => {
      try {
        return JSON.parse(localStorage.getItem("agrismartLastOrder") || "null");
      } catch {
        return null;
      }
    })());
    if (latest && !orders.some((order) => cleanId(order.id) === cleanId(latest.id)))
      orders.unshift(latest);

    let merchantOrders = [];
    try {
      merchantOrders = JSON.parse(localStorage.getItem("agrismartMerchantOrders") || "[]");
    } catch {}

    const queryId = new URLSearchParams(location.search).get("id");
    let order = null;
    if (queryId) {
      const qClean = cleanId(queryId);
      order = orders.find((item) => cleanId(item.id) === qClean) || demoOrders[queryId] || demoOrders[qClean.toUpperCase()];
      if (!order && Array.isArray(merchantOrders)) {
        const mOrder = merchantOrders.find((item) => cleanId(item.id) === qClean);
        if (mOrder) {
          order = {
            id: mOrder.id,
            customerEmail: mOrder.customerEmail || window.AgrismartAuth?.currentUser()?.email || "",
            createdAt: mOrder.createdAt || mOrder.date || new Date().toISOString(),
            deliveryEnd: mOrder.deliveryEnd || new Date(Date.now() + 86400000 * 3).toISOString(),
            deliveredAt: mOrder.deliveredAt || (mOrder.status === "delivered" ? new Date().toISOString() : null),
            status: mOrder.status,
            paymentMethod: (() => {
              const p = String(mOrder.payment || "").toLowerCase();
              if (p.includes("paypal")) return "paypal";
              if (p.includes("google")) return "googlepay";
              if (p.includes("cash")) return "cod";
              return "card";
            })(),
            paymentReference: mOrder.paymentReference || "TXN-" + mOrder.id,
            total: mOrder.amount || mOrder.total || 0,
            items: Array.isArray(mOrder.lineItems) ? mOrder.lineItems : []
          };
        }
      }
    } else {
      order = latest || orders[0] || demoOrders["AGR-76190"];
    }

    // Always merge latest status and deliveredAt from merchantOrders if present
    if (order && Array.isArray(merchantOrders)) {
      const oClean = cleanId(order.id);
      const mMatch = merchantOrders.find((m) => cleanId(m.id) === oClean);
      if (mMatch && mMatch.status) {
        order.status = mMatch.status;
        if (mMatch.status === "delivered") {
          order.deliveredAt = mMatch.deliveredAt || order.deliveredAt || new Date().toISOString();
        }
      }
    }

    const notice = document.getElementById("trackingNotice");
    const timelineCard = document.querySelector(".tracking-timeline-card");
    const productsCard = document.querySelector(".tracking-products-card");
    if (!order) {
      document.getElementById("trackingOrderId").textContent = "Not found";
      notice.textContent =
        "No matching order is saved to this account in this browser. Use the lookup form with your order ID and billing email.";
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
          ? date(deliveredAtVal || order.deliveredAt || new Date().toISOString())
          : order.deliveryEnd
            ? date(order.deliveryEnd)
            : "To be confirmed";
      document.getElementById("placedDate").textContent = date(order.createdAt);
      document.getElementById("acceptedDate").textContent = date(order.createdAt);
      document.getElementById("deliveredDate").textContent =
        state === "delivered"
          ? date(deliveredAtVal || order.deliveredAt || new Date().toISOString())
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

    renderTimeline(order.status, order.deliveredAt);

    async function syncStatusFromDatabase() {
      if (!order) return;
      // 1. Check merchant orders in localStorage
      try {
        const mStored = JSON.parse(localStorage.getItem("agrismartMerchantOrders") || "[]");
        if (Array.isArray(mStored)) {
          const match = mStored.find((m) => cleanId(m.id) === cleanId(order.id));
          if (match && match.status && match.status !== order.status) {
            order.status = match.status;
            if (match.status === "delivered") {
              order.deliveredAt = match.deliveredAt || new Date().toISOString();
            }
            renderTimeline(order.status, order.deliveredAt);
          }
        }
      } catch (_) {}

      // 2. Check SQL Server Database API (own order only; uses the fulfillment status)
      try {
        const res = await fetch("/api/database/orders/" + encodeURIComponent(cleanId(order.id)));
        if (res.ok) {
          const match = await res.json();
          const dbStatus = String(match.fulfillmentStatus || "").toLowerCase().replace(/_/g, "-");
          if (dbStatus && dbStatus !== order.status) {
            order.status = dbStatus;
            if (dbStatus === "delivered") {
              order.deliveredAt = order.deliveredAt || new Date().toISOString();
            }
            renderTimeline(order.status, order.deliveredAt);
          }
        }
      } catch (_) {}
    }

    syncStatusFromDatabase();
    setInterval(syncStatusFromDatabase, 2500);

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
      image.src = item.image || "/assets/logo.svg";
      image.onerror = () => {
        image.onerror = null;
        image.src = "/assets/logo.svg";
      };
      image.alt = item.name || "Product";
      image.loading = "lazy";
      const copy = document.createElement("div");
      copy.className = "tracking-product-copy";
      text(copy, "small", "", item.category || "Agrismart product");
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

    // ── Review Handling for Delivered Orders ──
    const reviewForm = document.getElementById("orderReviewForm");
    const reviewDisplay = document.getElementById("reviewDisplayCard");
    const reviewStatusPill = document.getElementById("reviewStatusPill");
    const starBtns = document.querySelectorAll("#reviewStars .star-btn");
    const starRatingText = document.getElementById("starRatingText");
    const selectedStarInput = document.getElementById("selectedStarRating");
    const reviewTags = document.querySelectorAll("#reviewTags .review-tag");
    const reviewComment = document.getElementById("reviewComment");
    const reviewNotice = document.getElementById("reviewSaveNotice");
    const editReviewBtn = document.getElementById("editReviewBtn");

    const isDeliveredNow = ["delivered", "completed"].includes(
      String(order.status || "").toLowerCase().trim(),
    );
    if (reviewCard) {
      if (isDeliveredNow) {
        reviewCard.hidden = false;
        let reviewsStore = {};
        try {
          reviewsStore = JSON.parse(localStorage.getItem("agrismartOrderReviews") || "{}");
        } catch {}
        const existingReview = reviewsStore[order.id];

        const starLabels = {
          1: "1 Star - Poor",
          2: "2 Stars - Fair",
          3: "3 Stars - Good",
          4: "4 Stars - Very Good",
          5: "5 Stars - Excellent",
        };

        const updateStars = (val) => {
          if (selectedStarInput) selectedStarInput.value = val;
          starBtns.forEach((btn) => {
            const starNum = Number(btn.dataset.star);
            btn.classList.toggle("is-active", starNum <= val);
          });
          if (starRatingText) {
            starRatingText.textContent = starLabels[val] || `${val} Stars`;
          }
        };

        starBtns.forEach((btn) => {
          btn.addEventListener("click", () => updateStars(Number(btn.dataset.star)));
          btn.addEventListener("mouseenter", () => {
            const hoverVal = Number(btn.dataset.star);
            starBtns.forEach((b) => b.classList.toggle("is-hover", Number(b.dataset.star) <= hoverVal));
          });
          btn.addEventListener("mouseleave", () => {
            starBtns.forEach((b) => b.classList.remove("is-hover"));
          });
        });

        reviewTags.forEach((tag) => {
          tag.addEventListener("click", () => tag.classList.toggle("is-selected"));
        });

        const showReviewDisplay = (rev) => {
          if (reviewForm) reviewForm.hidden = true;
          if (reviewDisplay) reviewDisplay.hidden = false;
          if (reviewStatusPill) reviewStatusPill.hidden = false;
          const starsEl = document.getElementById("displayStars");
          if (starsEl) starsEl.textContent = "★".repeat(rev.rating) + "☆".repeat(Math.max(0, 5 - rev.rating));
          const dateEl = document.getElementById("displayDate");
          if (dateEl) dateEl.textContent = rev.date || "Recently";
          const commEl = document.getElementById("displayComment");
          if (commEl) commEl.textContent = rev.comment || "No written review provided.";
          const tagsWrap = document.getElementById("displayTags");
          if (tagsWrap) {
            tagsWrap.innerHTML = "";
            (rev.tags || []).forEach((t) => {
              const span = document.createElement("span");
              span.className = "review-display-tag";
              span.textContent = t;
              tagsWrap.appendChild(span);
            });
          }
        };

        if (existingReview) {
          showReviewDisplay(existingReview);
        } else {
          if (reviewForm) reviewForm.hidden = false;
          if (reviewDisplay) reviewDisplay.hidden = true;
          updateStars(5);
        }

        if (editReviewBtn) {
          editReviewBtn.addEventListener("click", () => {
            if (reviewDisplay) reviewDisplay.hidden = true;
            if (reviewForm) reviewForm.hidden = false;
            let currentReviews = {};
            try {
              currentReviews = JSON.parse(localStorage.getItem("agrismartOrderReviews") || "{}");
            } catch {}
            const rev = currentReviews[order.id] || {};
            if (rev.rating) updateStars(rev.rating);
            if (rev.comment && reviewComment) reviewComment.value = rev.comment;
            if (rev.tags) {
              reviewTags.forEach((t) => t.classList.toggle("is-selected", rev.tags.includes(t.dataset.tag)));
            }
          });
        }

        if (reviewForm) {
          reviewForm.addEventListener("submit", (e) => {
            e.preventDefault();
            const rating = Number(selectedStarInput?.value) || 5;
            const selectedTags = Array.from(reviewTags)
              .filter((t) => t.classList.contains("is-selected"))
              .map((t) => t.dataset.tag);
            const comment = (reviewComment?.value || "").trim();
            const reviewData = {
              orderId: order.id,
              rating,
              tags: selectedTags,
              comment,
              date: new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", year: "numeric" }).format(new Date()),
              reviewer: window.AgrismartAuth?.getSession()?.name || "Customer",
            };

            let allReviews = {};
            try {
              allReviews = JSON.parse(localStorage.getItem("agrismartOrderReviews") || "{}");
            } catch {}
            allReviews[order.id] = reviewData;
            localStorage.setItem("agrismartOrderReviews", JSON.stringify(allReviews));

            if (reviewNotice) {
              reviewNotice.hidden = false;
              reviewNotice.textContent = "✓ Review saved successfully!";
            }
            setTimeout(() => {
              if (reviewNotice) reviewNotice.hidden = true;
              showReviewDisplay(reviewData);
            }, 600);
          });
        }

        // Auto-scroll to review section if requested
        const searchParams = new URLSearchParams(location.search);
        if (searchParams.get("action") === "review" || searchParams.get("review") === "1") {
          setTimeout(() => {
            reviewCard.scrollIntoView({ behavior: "smooth", block: "center" });
            reviewCard.style.outline = "2px solid #10b951";
            setTimeout(() => (reviewCard.style.outline = ""), 2500);
          }, 350);
        }
      } else {
        reviewCard.hidden = true;
      }
    }

    // Auto update if changed in another window/tab
    window.addEventListener("storage", (e) => {
      if (
        e.key === "agrismartMerchantOrders" ||
        e.key === "agrismartOrders" ||
        e.key === "agrismartLastOrder"
      ) {
        location.reload();
      }
    });
    window.addEventListener("agrismart:orderstatuschange", () => {
      location.reload();
    });
  });
})();
