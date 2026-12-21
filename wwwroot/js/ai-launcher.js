/* Floating AI assistant button for customer pages. The cart button sits bottom-right, so this sits bottom-left. */
(() => {
  const path = location.pathname.toLowerCase();
  if (/^\/(admin|merchant)|aiassistant/.test(path) || document.getElementById("aiLauncher")) return;

  const style = document.createElement("style");
  style.textContent = `
#aiLauncher{position:fixed;left:22px;bottom:22px;z-index:1045;display:flex;flex-direction:column;align-items:flex-start;gap:12px;font-family:"Plus Jakarta Sans",Cairo,sans-serif}
#aiLauncher button{min-height:54px;padding:0 22px;border:0;border-radius:27px;background:#0b3b2c;color:#fff;font:700 15px inherit;font-family:inherit;display:flex;align-items:center;gap:8px;cursor:pointer;box-shadow:0 8px 24px rgba(11,59,44,.25)}
#aiLauncher svg{width:22px;height:22px;flex:none;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}
#aiLauncher .ail-menu{width:290px;max-width:calc(100vw - 44px);box-sizing:border-box;background:var(--ag-surface,#fff);border:1px solid var(--ag-border-strong,#d5e3d3);border-radius:22px;padding:14px;display:flex;flex-direction:column;gap:8px;box-shadow:0 18px 48px rgba(11,59,44,.18)}
#aiLauncher .ail-menu[hidden]{display:none}
#aiLauncher a{display:flex;align-items:center;gap:12px;min-height:52px;padding:6px 12px;border-radius:14px;background:var(--ag-tint-2,#f0f8ef);color:var(--ag-ink,#0b3b2c);font-weight:700;text-decoration:none}
@media (max-width:700px){#aiLauncher{left:13px;bottom:14px}#aiLauncher button{padding:0 16px}}
#aiLauncher.is-compact button span{display:none}
#aiLauncher.is-compact button{width:54px;padding:0;justify-content:center}
@media print{#aiLauncher{display:none}}`;
  document.head.appendChild(style);

  const icon = (d) => `<svg viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;
  const items = [
    ["diagnose", '<path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/>', "My plant looks unwell", "نبتتي متعبة"],
    ["recommend", '<path d="M4 11l8-7 8 7v9H4z"/>', "A plant for my space", "نبتة تناسب مكاني"],
    ["plants", '<path d="M12 3c4 5 6 8 6 11a6 6 0 0 1-12 0c0-3 2-6 6-11z"/>', "My plants", "نباتاتي"],
  ];
  const root = document.createElement("div");
  root.id = "aiLauncher";
  document.body.appendChild(root);

  let open = false;
  function render() {
    const ar = document.documentElement.lang === "ar";
    root.dir = ar ? "rtl" : "ltr";
    root.style.alignItems = ar ? "flex-end" : "flex-start";
    root.innerHTML =
      `<div class="ail-menu" ${open ? "" : "hidden"}>${items.map(([id, d, en, arabic]) => `<a href="/Home/AiAssistant#${id}">${icon(d)}${ar ? arabic : en}</a>`).join("")}</div>` +
      `<button type="button" aria-expanded="${open}" aria-label="${ar ? "المساعد الذكي" : "AI assistant"}">${icon('<path d="M5 19c0-9 5-14 15-14 0 10-5 15-14 14"/><path d="M5 19c3-5 6-7 10-9"/>')}<span>${ar ? "المساعد الذكي" : "AI assistant"}</span></button>`;
  }
  root.addEventListener("click", (e) => {
    if (e.target.closest("button")) { open = !open; render(); }
  });
  document.addEventListener("click", (e) => {
    if (open && !e.composedPath().includes(root)) { open = false; render(); }
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && open) { open = false; render(); }
  });
  document.addEventListener("agrismart:languagechange", render);
  // Once the page is scrolled, keep only the icon so it covers less content.
  const compact = () => root.classList.toggle("is-compact", scrollY > 200);
  window.addEventListener("scroll", compact, { passive: true });
  render();
  compact();
})();
