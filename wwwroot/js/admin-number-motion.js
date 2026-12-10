(() => {
  const selectors = [
    ".metric-grid .metric > div:first-child > strong",
    ".live-metrics > article > strong",
    ".inventory-metrics > article > strong",
    ".customer-metrics > article > strong",
    ".category-metrics > article > strong",
    ".nursery-metrics > article > strong",
    ".analytics-metrics > article > strong",
  ].join(",");
  const reducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)",
  ).matches;
  const lastValues = new WeakMap();
  const runningNodes = new WeakSet();

  if (reducedMotion) return;

  function formatLike(value, template) {
    const decimals = (template.split(".")[1] || "").length;
    const fixed = Math.abs(value).toFixed(decimals);
    let [integer, fraction] = fixed.split(".");
    if (template.includes(","))
      integer = integer.replace(/\B(?=(\d{3})+(?!\d))/g, ",");
    return `${value < 0 ? "-" : ""}${integer}${fraction ? `.${fraction}` : ""}`;
  }

  function firstNumericTextNode(element) {
    const walker = document.createTreeWalker(element, NodeFilter.SHOW_TEXT);
    let node;
    while ((node = walker.nextNode())) {
      if (/[+-]?\d[\d,]*(?:\.\d+)?/.test(node.nodeValue || "")) return node;
    }
    return null;
  }

  function animateValue(element, index) {
    const textNode = firstNumericTextNode(element);
    if (!textNode || runningNodes.has(textNode)) return;

    const originalText = textNode.nodeValue || "";
    const match = originalText.match(/[+-]?\d[\d,]*(?:\.\d+)?/);
    if (!match) return;

    const target = Number(match[0].replace(/,/g, ""));
    if (!Number.isFinite(target)) return;
    const previous = lastValues.has(element) ? lastValues.get(element) : 0;
    lastValues.set(element, target);
    if (Math.abs(target - previous) < 0.000001) return;

    const prefix = originalText.slice(0, match.index);
    const suffix = originalText.slice(match.index + match[0].length);
    const duration = 1250;
    const delay = Math.min(index * 95, 380);
    element.style.setProperty("--metric-delay", `${delay}ms`);
    const startTime = performance.now() + delay;
    runningNodes.add(textNode);
    element.classList.remove("metric-counting");
    void element.offsetWidth;
    element.classList.add("metric-counting");

    function frame(now) {
      if (now < startTime) {
        requestAnimationFrame(frame);
        return;
      }
      const progress = Math.min((now - startTime) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 4);
      const value = previous + (target - previous) * eased;
      textNode.nodeValue = `${prefix}${progress === 1 ? match[0] : formatLike(value, match[0])}${suffix}`;

      if (progress < 1) {
        requestAnimationFrame(frame);
      } else {
        runningNodes.delete(textNode);
        element.classList.remove("metric-counting");
        requestAnimationFrame(updateMetrics);
      }
    }

    requestAnimationFrame(frame);
  }

  function updateMetrics() {
    document.querySelectorAll(selectors).forEach((metric, index) =>
      animateValue(metric, index),
    );
  }

  const observer = new MutationObserver((records) => {
    if (records.some((record) => !runningNodes.has(record.target)))
      requestAnimationFrame(updateMetrics);
  });

  const content = document.querySelector(".admin-content");
  if (!content) return;
  observer.observe(content, { subtree: true, childList: true, characterData: true });
  requestAnimationFrame(updateMetrics);
})();
