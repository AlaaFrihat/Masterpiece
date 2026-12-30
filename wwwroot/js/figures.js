// Shared by the screens that show figures from /api/stats (admin dashboard, analytics, customers, merchant).
window.AgrismartFigures = (() => {
  const ar = () => document.documentElement.lang === "ar";
  const t = (en, arabic) => (ar() ? arabic : en);
  const number = (value, digits = 0) =>
    Number(value || 0).toLocaleString("en-US", { minimumFractionDigits: digits, maximumFractionDigits: digits });
  // In Arabic text the sign would move to the other side of the number, so keep them together.
  const ltr = (text) => (ar() ? "\u2066" + text + "\u2069" : text);
  const money = (value) => ltr("$" + number(value, 2));
  const esc = (value) =>
    String(value ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  const name = (row) => (ar() && row.nameAr) || row.name || t("Other", "أخرى");
  const set = (id, value) => {
    const el = document.getElementById(id);
    if (el) el.textContent = value;
  };

  async function load(path) {
    const res = await fetch("/api/stats/" + path, { cache: "no-store" });
    if (!res.ok) throw Error(res.status);
    return res.json();
  }

  // Change against the previous period. There is no percentage when nothing was sold before.
  function change(now, before) {
    if (before == null) return "—";
    if (!before) return now ? t("New", "جديد") : "0%";
    const percent = ((now - before) / before) * 100;
    return ltr(`${percent < 0 ? "↘ −" : "↗ +"}${number(Math.abs(percent), 1)}%`);
  }

  const locale = () => (ar() ? "ar-JO-u-nu-latn" : "en-GB");
  // Days come as 2026-12-30 in Amman time. Read them as UTC so that no time zone moves them.
  const day = (value, options = { day: "2-digit", month: "short" }) =>
    new Date(value + "T00:00:00Z").toLocaleDateString(locale(), { ...options, timeZone: "UTC" });
  const dateTime = (value) =>
    value ? new Date(value).toLocaleDateString(locale(), { day: "2-digit", month: "short", year: "numeric", timeZone: "Asia/Amman" }) : "—";
  const bucket = (value, series) => {
    const gap = series.length > 1 ? (new Date(series[1].day) - new Date(series[0].day)) / 86400000 : 1;
    return day(value, gap > 20 ? { month: "short", year: "numeric" } : undefined);
  };

  function points(values, max, width, height) {
    const step = values.length > 1 ? width / (values.length - 1) : 0;
    const top = height * 0.12;
    const list = values.length === 1 ? [values[0], values[0]] : values;
    return list
      .map((v, i) => `${values.length === 1 ? i * width : Math.round(i * step)},${Math.round(height - 4 - (max ? v / max : 0) * (height - 4 - top))}`)
      .join(" ");
  }
  const labels = (series, wanted) => {
    const count = Math.min(wanted, series.length);
    return Array.from({ length: count }, (_, i) => series[count === 1 ? 0 : Math.round((i * (series.length - 1)) / (count - 1))])
      .map((row) => `<span dir="auto">${esc(bucket(row.day, series))}</span>`)
      .join("");
  };

  function csv(file, rows) {
    // A leading = + - @ would run as a formula in a spreadsheet, and customers type some of these texts.
    const cell = (value) => {
      let text = String(value ?? "");
      if (typeof value === "string" && /^[=+\-@\t\r]/.test(text)) text = "'" + text;
      return `"${text.replace(/"/g, '""')}"`;
    };
    const link = document.createElement("a");
    link.href = URL.createObjectURL(new Blob(["\ufeff" + rows.map((row) => row.map(cell).join(",")).join("\r\n")], { type: "text/csv;charset=utf-8" }));
    link.download = file;
    link.click();
    URL.revokeObjectURL(link.href);
  }

  // language.js announces the change before it finishes the page, so draw a moment later.
  const onLanguage = (draw) => window.addEventListener("agrismart:languagechange", () => setTimeout(draw, 60));

  return { t, number, money, esc, name, set, load, change, day, dateTime, bucket, points, labels, csv, onLanguage };
})();
