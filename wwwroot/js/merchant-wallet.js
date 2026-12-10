document.addEventListener("DOMContentLoaded", () => {
  // Presentation data for the merchant demo. This page does not initiate bank transfers.
  let availableBalance = 1240;
  const pendingBalance = 320;
  const allTimeDispatched = 6890;
  const transactions = [
    { id: "#PO-7182", date: "Today, 10:45 AM", type: "Direct CliQ Withdrawal", gross: 450, fee: 0, net: 450, status: "Completed" },
    { id: "#ORD-9024", date: "Yesterday, 04:12 PM", type: "Customer Order Fulfillment (#AG-9024)", gross: 86.5, fee: 6.92, net: 79.58, status: "Cleared" },
    { id: "#ORD-9025", date: "2 days ago", type: "Customer Order Fulfillment (#AG-9025)", gross: 45, fee: 3.6, net: 41.4, status: "Cleared" },
    { id: "#PO-7180", date: "Last Week", type: "Weekly Automatic Settlement", gross: 890, fee: 0, net: 890, status: "Completed" },
  ];
  const money = (value) => `$${Number(value).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  const escapeHtml = (value) => String(value ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  const setText = (id, value) => { const node = document.getElementById(id); if (node) node.textContent = value; };
  const tbody = document.getElementById("walletTransactionsBody");
  const balanceHint = document.getElementById("withdrawBalanceHint");
  const amountInput = document.getElementById("withdrawAmount");
  const modal = document.getElementById("withdrawModal");
  const notice = document.getElementById("withdrawNotice");

  function render() {
    setText("walletAvailableBalance", money(availableBalance));
    setText("walletPendingBalance", money(pendingBalance));
    setText("walletLifetimeSales", money(allTimeDispatched));
    setText("walletGrossFulfilledSales", money(1240));
    setText("walletPlatformFee", `-${money(62)}`);
    setText("walletNetAvailable", money(1178));
    setText("walletNetDestination", document.documentElement.lang === "ar" ? "التحويل مباشرة إلى RAWABI-PLANTS CliQ" : "Direct to RAWABI-PLANTS CliQ");
    setText("walletPayoutMethod", "CliQ Instant Transfer (Jordan)");
    setText("walletCliqAlias", "RAWABI-PLANTS");
    setText("walletBankName", "Arab Bank · Amman Gardens Branch");
    setText("walletIban", "JO89 ARAB 0000 0000 1234 5678 9012");
    if (balanceHint) balanceHint.textContent = document.documentElement.lang === "ar"
      ? `الرصيد المتاح: ${money(availableBalance)} (الحد الأدنى للسحب: $20.00)`
      : `Available balance: ${money(availableBalance)} (Minimum withdrawal: $20.00)`;
    if (amountInput) amountInput.max = availableBalance.toFixed(2);
    const openButton = document.getElementById("openWithdrawModalBtn");
    if (openButton) openButton.disabled = availableBalance < 20;
    if (tbody) tbody.innerHTML = transactions.map((row) => `<tr><td><strong>${escapeHtml(row.id)}</strong></td><td>${escapeHtml(row.date)}</td><td>${escapeHtml(row.type)}</td><td>${money(row.gross)}</td><td>${row.fee ? `-${money(row.fee)}` : money(0)}</td><td><strong>${money(row.net)}</strong></td><td><span class="stock-badge is-instock">${escapeHtml(row.status)}</span></td></tr>`).join("");
  }

  const closeModal = () => modal?.classList.remove("is-open");
  document.getElementById("openWithdrawModalBtn")?.addEventListener("click", () => { if (amountInput) amountInput.value = "300"; if (notice) notice.hidden = true; modal?.classList.add("is-open"); });
  document.getElementById("closeWithdrawModalBtn")?.addEventListener("click", closeModal);
  document.getElementById("cancelWithdrawBtn")?.addEventListener("click", closeModal);
  modal?.addEventListener("click", (event) => { if (event.target === modal) closeModal(); });

  document.getElementById("withdrawForm")?.addEventListener("submit", (event) => {
    event.preventDefault();
    const isAr = document.documentElement.lang === "ar";
    const amount = Number(amountInput?.value) || 0;
    if (amount < 20 || amount > availableBalance) {
      if (notice) { notice.textContent = isAr ? "أدخل مبلغًا بين 20 دولارًا والرصيد المتاح." : "Enter an amount from $20 up to your available balance."; notice.hidden = false; notice.classList.add("is-error"); }
      return;
    }
    availableBalance -= amount;
    transactions.unshift({ id: `#PO-${Math.floor(7200 + Math.random() * 50)}`, date: isAr ? "الآن" : "Just now", type: isAr ? "طلب سحب تجريبي" : "Demo CliQ payout request", gross: amount, fee: 0, net: amount, status: isAr ? "تجريبي" : "Demo" });
    render();
    closeModal();
    const message = isAr ? `تم تسجيل طلب تجريبي بقيمة ${money(amount)}. لم يتم إرسال أي تحويل.` : `Demo payout request for ${money(amount)} recorded. No transfer was sent.`;
    let toast = document.getElementById("walletDemoToast");
    if (!toast) { toast = document.createElement("p"); toast.id = "walletDemoToast"; toast.className = "merchant-wallet-notice"; toast.setAttribute("role", "status"); document.querySelector(".merchant-container")?.prepend(toast); }
    if (toast) toast.textContent = message;
  });

  document.getElementById("openTaxStatementModalBtn")?.addEventListener("click", () => document.getElementById("taxStatementModal")?.classList.add("is-open"));
  document.getElementById("closeTaxStatementModalBtn")?.addEventListener("click", () => document.getElementById("taxStatementModal")?.classList.remove("is-open"));
  document.getElementById("closeTaxModalFooterBtn")?.addEventListener("click", () => document.getElementById("taxStatementModal")?.classList.remove("is-open"));
  document.getElementById("printTaxStatementBtn")?.addEventListener("click", () => window.print());
  document.getElementById("exportWalletCsvBtn")?.addEventListener("click", () => {
    const csvCell = (value) => `"${String(value ?? "").replace(/"/g, '""')}"`;
    const csv = [["Reference", "Date", "Type", "Gross", "Fee", "Net", "Status"], ...transactions.map((row) => [row.id, row.date, row.type, row.gross.toFixed(2), row.fee.toFixed(2), row.net.toFixed(2), row.status])].map((row) => row.map(csvCell).join(",")).join("\r\n");
    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
    const link = document.createElement("a"); link.href = url; link.download = "agrismart-demo-wallet-statement.csv"; link.click(); URL.revokeObjectURL(url);
  });
  window.addEventListener("agrismart:languagechange", render);
  render();
});
