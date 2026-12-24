(() => {
  const root = document.documentElement;
  const storageKey = "agrismartTheme";

  function applyTheme(theme) {
    const dark = theme === "dark";
    root.dataset.theme = dark ? "dark" : "light";
    root.classList.toggle("dark", dark);
    root.classList.toggle("dark-mode", dark);
    document.body?.classList.toggle("dark", dark);
    document.body?.classList.toggle("dark-mode", dark);

    // Sync all Honeybee & Firefly toggle checkboxes
    document
      .querySelectorAll(".agri-toggle__checkbox, #bee-theme-checkbox")
      .forEach((checkbox) => {
        checkbox.checked = dark;
      });

    // Sync labels / accessibility
    document.querySelectorAll(".agri-toggle, #themeToggle").forEach((el) => {
      el.setAttribute("aria-pressed", String(dark));
      const labelText = dark ? "Switch to light mode" : "Switch to dark mode";
      el.setAttribute("aria-label", labelText);
      el.title = labelText;

      const sun = el.querySelector("#themeIconLight");
      const moon = el.querySelector("#themeIconDark");
      if (sun && moon) {
        sun.classList.toggle("hidden-icon", !dark);
        moon.classList.toggle("hidden-icon", dark);
      } else {
        const icon =
          el.querySelector("[data-theme-icon]") || el.querySelector("span");
        if (icon) icon.textContent = dark ? "☀" : "☾";
      }
    });
  }

  // Circle reveal from the toggle (View Transitions API). Falls back to an
  // instant switch when unsupported or when the user prefers reduced motion.
  const revealStyle = document.createElement("style");
  revealStyle.textContent =
    "::view-transition-old(root),::view-transition-new(root){animation:none;mix-blend-mode:normal}" +
    "::view-transition-old(root){z-index:1}::view-transition-new(root){z-index:2}";
  document.head.appendChild(revealStyle);

  function saveAndApplyTheme(nextTheme, originEl) {
    try {
      localStorage.setItem(storageKey, nextTheme);
      localStorage.setItem("theme", nextTheme);
    } catch (e) {}
    const reduce =
      window.matchMedia &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (typeof document.startViewTransition === "function" && !reduce) {
      try {
        const r = originEl && originEl.getBoundingClientRect
          ? originEl.getBoundingClientRect()
          : null;
        const x = r && r.width ? r.left + r.width / 2 : window.innerWidth - 40;
        const y = r && r.height ? r.top + r.height / 2 : 40;
        const radius = Math.hypot(
          Math.max(x, window.innerWidth - x),
          Math.max(y, window.innerHeight - y),
        );
        // Safety net: if the browser delays the transition callback (busy or
        // throttled tab), still apply the theme so the page never gets stuck.
        let applied = false;
        const applyOnce = () => {
          if (applied) return;
          applied = true;
          applyTheme(nextTheme);
        };
        const transition = document.startViewTransition(applyOnce);
        setTimeout(applyOnce, 600);
        transition.ready
          .then(() => {
            document.documentElement.animate(
              {
                clipPath: [
                  "circle(0px at " + x + "px " + y + "px)",
                  "circle(" + radius + "px at " + x + "px " + y + "px)",
                ],
              },
              {
                duration: 700,
                easing: "cubic-bezier(0.4, 0, 0.2, 1)",
                pseudoElement: "::view-transition-new(root)",
              },
            );
          })
          .catch(() => {});
        return;
      } catch (e) {}
    }
    applyTheme(nextTheme);
  }

  const savedTheme =
    localStorage.getItem(storageKey) || localStorage.getItem("theme");
  applyTheme(savedTheme === "dark" ? "dark" : "light");

  // Checkbox change listener
  document.addEventListener("change", (event) => {
    const checkbox = event.target.closest(
      ".agri-toggle__checkbox, #bee-theme-checkbox",
    );
    if (!checkbox) return;
    const nextTheme = checkbox.checked ? "dark" : "light";
    saveAndApplyTheme(nextTheme, checkbox.closest(".agri-toggle") || checkbox);
  });

  // Legacy button click listener (if button element)
  document.addEventListener("click", (event) => {
    const button = event.target.closest("button#themeToggle");
    if (!button) return;
    const nextTheme = root.dataset.theme === "dark" ? "light" : "dark";
    saveAndApplyTheme(nextTheme, button);
  });

  // Sync on DOMContentLoaded in case script ran before elements parsed
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", () => {
      const currentTheme =
        root.dataset.theme ||
        localStorage.getItem(storageKey) ||
        localStorage.getItem("theme") ||
        "light";
      applyTheme(currentTheme);
    });
  }
})();
