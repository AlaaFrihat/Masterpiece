document.addEventListener("DOMContentLoaded", async () => {
  const F = window.AgrismartFigures;
  const { t, money, esc, set } = F;
  const body = document.getElementById("walletTransactionsBody");
  const message = (text) => { body.innerHTML = `<tr><td colspan="5">${text}</td></tr>`; };
  let data;

  function draw() {
    const net = money(data.sales - data.fees);
    set("walletNetEarnings", net);
    set("walletNetTotal", net);
    set("walletPendingBalance", money(data.pending));
    set("walletGrossSales", money(data.sales));
    set("walletPlatformFee", (data.fees ? "-" : "") + money(data.fees));
    set("walletRate", data.commission + "%");
    if (!data.rows.length) return message(t("No delivered orders yet", "لا توجد طلبات مسلّمة بعد"));
    body.innerHTML = data.rows.map((r) =>
      `<tr><td><strong dir="ltr">${esc(r.id)}</strong></td><td>${F.dateTime(r.delivered)}</td><td>${money(r.sales)}</td><td>${r.fee ? "-" : ""}${money(r.fee)}</td><td><strong>${money(r.sales - r.fee)}</strong></td></tr>`).join("");
  }

  document.getElementById("exportWalletCsvBtn")?.addEventListener("click", () => data && F.csv("agrismart-wallet.csv", [
    [t("Order", "الطلب"), t("Delivered on", "تاريخ التسليم"), t("Sales", "المبيعات"), t("Commission", "العمولة"), t("Net", "الصافي")],
    ...data.rows.map((r) => [r.id, r.delivered.slice(0, 10), r.sales, r.fee, Number((r.sales - r.fee).toFixed(2))]),
  ]));
  try {
    data = await F.load("wallet");
    draw();
    F.onLanguage(draw);
  } catch {
    message(t("Could not load your earnings. Reload the page.", "تعذّر تحميل أرباحك. أعد تحميل الصفحة."));
  }
});
