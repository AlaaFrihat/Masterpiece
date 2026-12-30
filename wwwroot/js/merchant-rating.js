// Store rating, delivered orders and product count on the merchant dashboard and store profile.
document.addEventListener("DOMContentLoaded", async () => {
  const F = window.AgrismartFigures;
  let data;
  const draw = () => {
    const { rating, orders } = data.report;
    const stars = rating.count ? F.number(rating.average, 1) + " ★" : "—";
    F.set("kpiRating", stars);
    F.set("kpiRatingNote", rating.count
      ? F.t(`Reviews: ${rating.count} · Satisfied: ${rating.satisfied}%`, `التقييمات: ${rating.count} · الراضون: ${rating.satisfied}%`)
      : F.t("No reviews yet", "لا توجد تقييمات بعد"));
    F.set("previewStatRating", stars);
    F.set("previewStatOrders", F.number(orders));
    F.set("previewStatProducts", F.number(data.products));
  };
  try {
    data = await F.load("merchant?period=all");
    draw();
    F.onLanguage(draw);
  } catch { /* the dashes stay */ }
});
