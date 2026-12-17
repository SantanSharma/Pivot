// Pivot — Phase 1 design prototype shared behaviour.
// Fictional, local-only interactivity. Not production logic.

// Icon registry: inner SVG markup (paths only) from Lucide (ISC-licensed, free), inlined
// so the prototype works fully offline and colours follow currentColor like the real
// Lucide Angular icons will in the production app (README §9.1).
const ICONS = {
  house: '<path d="M15 21v-8a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v8"/><path d="M3 10a2 2 0 0 1 .709-1.528l7-6a2 2 0 0 1 2.582 0l7 6A2 2 0 0 1 21 10v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>',
  "file-text": '<path d="M6 22a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h8a2.4 2.4 0 0 1 1.704.706l3.588 3.588A2.4 2.4 0 0 1 20 8v12a2 2 0 0 1-2 2z"/><path d="M14 2v5a1 1 0 0 0 1 1h5"/><path d="M10 9H8"/><path d="M16 13H8"/><path d="M16 17H8"/>',
  "notebook-pen": '<path d="M13.4 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-7.4"/><path d="M2 6h4"/><path d="M2 10h4"/><path d="M2 14h4"/><path d="M2 18h4"/><path d="M21.378 5.626a1 1 0 1 0-3.004-3.004l-5.01 5.012a2 2 0 0 0-.506.854l-.837 2.87a.5.5 0 0 0 .62.62l2.87-.837a2 2 0 0 0 .854-.506z"/>',
  "square-check-big": '<path d="M21 10.656V19a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h12.344"/><path d="m9 11 3 3L22 4"/>',
  "circle-user-round": '<path d="M17.925 20.056a6 6 0 0 0-11.851.001"/><circle cx="12" cy="11" r="4"/><circle cx="12" cy="12" r="10"/>',
  waves: '<path d="M2 12q2.5 2 5 0t5 0 5 0 5 0"/><path d="M2 19q2.5 2 5 0t5 0 5 0 5 0"/><path d="M2 5q2.5 2 5 0t5 0 5 0 5 0"/>',
  x: '<path d="M18 6 6 18"/><path d="m6 6 12 12"/>',
  plus: '<path d="M5 12h14"/><path d="M12 5v14"/>',
  search: '<path d="m21 21-4.34-4.34"/><circle cx="11" cy="11" r="8"/>',
  "chevron-down": '<path d="m6 9 6 6 6-6"/>',
  calendar: '<path d="M8 2v3"/><path d="M16 2v3"/><rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 9h18"/>',
  link: '<path d="m11 6 1.5-1.5a5 5 0 0 1 8.415 3.51A5 5 0 0 1 19.5 11.5L18 13"/><path d="m13 18-1.5 1.5a5 5 0 0 1-8.415-3.51A5 5 0 0 1 4.5 12.5L6 11"/><path d="m9 15 6-6"/>',
  sparkles: '<path d="M11.017 2.814a1 1 0 0 1 1.966 0l1.051 5.558a2 2 0 0 0 1.594 1.594l5.558 1.051a1 1 0 0 1 0 1.966l-5.558 1.051a2 2 0 0 0-1.594 1.594l-1.051 5.558a1 1 0 0 1-1.966 0l-1.051-5.558a2 2 0 0 0-1.594-1.594l-5.558-1.051a1 1 0 0 1 0-1.966l5.558-1.051a2 2 0 0 0 1.594-1.594z"/><path d="M20 2v4"/><path d="M22 4h-4"/><circle cx="4" cy="20" r="2"/>',
  pencil: '<path d="M21.174 6.812a1 1 0 0 0-3.986-3.987L3.842 16.174a2 2 0 0 0-.5.83l-1.321 4.352a.5.5 0 0 0 .623.622l4.353-1.32a2 2 0 0 0 .83-.497z"/><path d="m15 5 4 4"/>',
  archive: '<rect width="20" height="5" x="2" y="3" rx="1"/><path d="M4 8v11a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8"/><path d="M10 12h4"/>',
  moon: '<path d="M20.985 12.486a9 9 0 1 1-9.473-9.472c.405-.022.617.46.402.803a6 6 0 0 0 8.268 8.268c.344-.215.825-.004.803.401"/>',
  "sliders-horizontal": '<path d="M10 5H3"/><path d="M12 19H3"/><path d="M14 3v4"/><path d="M16 17v4"/><path d="M21 12h-9"/><path d="M21 19h-5"/><path d="M21 5h-7"/><path d="M8 10v4"/><path d="M8 12H3"/>',
  target: '<circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2"/>',
  "log-out": '<path d="m16 17 5-5-5-5"/><path d="M21 12H9"/><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/>',
  clock: '<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>',
  "trending-up": '<path d="M16 7h6v6"/><path d="m22 7-8.5 8.5-5-5L2 17"/>',
};

function iconSvg(name, extraClass) {
  const inner = ICONS[name] || "";
  return `<svg class="ic-svg ${extraClass || ""}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${inner}</svg>`;
}

function renderIcons() {
  document.querySelectorAll("[data-icon]").forEach((el) => {
    const name = el.getAttribute("data-icon");
    el.innerHTML = iconSvg(name);
  });
}

(function () {
  // Theme: default to system preference, remember manual override in localStorage (prototype-only key).
  const THEME_KEY = "pivot_proto_theme";
  function applyTheme(theme) {
    if (theme === "system") {
      document.documentElement.removeAttribute("data-theme");
    } else {
      document.documentElement.setAttribute("data-theme", theme);
    }
  }
  function initTheme() {
    const saved = localStorage.getItem(THEME_KEY) || "system";
    applyTheme(saved);
    document.querySelectorAll("[data-theme-toggle]").forEach((el) => {
      el.checked = saved === "dark";
      el.addEventListener("change", () => {
        const next = el.checked ? "dark" : "light";
        localStorage.setItem(THEME_KEY, next);
        applyTheme(next);
      });
    });
  }

  // Generic open/close for drawers, bottom sheets and the Echo panel.
  function initOverlays() {
    document.querySelectorAll("[data-open]").forEach((trigger) => {
      trigger.addEventListener("click", () => {
        const id = trigger.getAttribute("data-open");
        document.getElementById(id)?.classList.add("open");
        document.getElementById("shared-overlay")?.classList.add("open");
      });
    });
    document.querySelectorAll("[data-close]").forEach((trigger) => {
      trigger.addEventListener("click", closeAllPanels);
    });
    document.getElementById("shared-overlay")?.addEventListener("click", closeAllPanels);
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") closeAllPanels();
    });
  }
  function closeAllPanels() {
    document.querySelectorAll(".drawer.open, .echo-panel.open").forEach((el) => el.classList.remove("open"));
    document.getElementById("shared-overlay")?.classList.remove("open");
  }

  // Tabs (Reflection, Tasks). Also updates a page's contextual "add" button, if present,
  // so the same control can add the right kind of item regardless of which tab is active.
  function initTabs() {
    document.querySelectorAll("[data-tabs]").forEach((group) => {
      const buttons = group.querySelectorAll("button[data-tab]");
      buttons.forEach((btn) => {
        btn.addEventListener("click", () => {
          buttons.forEach((b) => b.classList.remove("active"));
          btn.classList.add("active");
          const target = btn.getAttribute("data-tab");
          const panelGroup = document.querySelector(group.getAttribute("data-tabs"));
          panelGroup?.querySelectorAll(".tab-panel").forEach((p) => p.classList.remove("active"));
          const panel = document.getElementById(target);
          panel?.classList.add("active");
          animateEntrance(panel);
          updateContextualAddButton(btn);
        });
      });
    });
  }

  // The top "+ Entry"-style button adapts its label and the drawer "mode" to whichever
  // tab is active, so a new item can be added from any tab, not only the first one.
  function updateContextualAddButton(activeTabBtn) {
    const addBtn = document.querySelector("[data-contextual-add]");
    if (!addBtn) return;
    const mode = activeTabBtn.getAttribute("data-add-mode");
    const label = activeTabBtn.getAttribute("data-add-label");
    if (!mode) return;
    addBtn.setAttribute("data-mode", mode);
    addBtn.querySelector(".label").textContent = label || "+ Entry";
    const drawer = document.getElementById(addBtn.getAttribute("data-open"));
    if (drawer) drawer.setAttribute("data-mode", mode);
  }

  // Shows only the field group matching the drawer's current "data-mode" (journal /
  // weekly_review / strategy) — lets one drawer serve every Reflection tab.
  function initModeAwareDrawers() {
    document.querySelectorAll(".drawer[data-mode]").forEach((drawer) => {
      const sync = () => {
        const mode = drawer.getAttribute("data-mode");
        drawer.querySelectorAll("[data-mode-fields]").forEach((group) => {
          group.style.display = group.getAttribute("data-mode-fields") === mode ? "block" : "none";
        });
        const heading = drawer.querySelector("[data-mode-heading]");
        const titles = { journal: "New journal entry", weekly_review: "New weekly review", strategy: "New goal / strategy" };
        if (heading) heading.textContent = titles[mode] || "New entry";
      };
      new MutationObserver(sync).observe(drawer, { attributes: true, attributeFilter: ["data-mode"] });
      sync();
    });
  }

  // Fake "mark complete" toggle for task checkboxes — optimistic, no rollback needed in a static prototype.
  function initTaskToggles() {
    document.querySelectorAll("[data-task-check]").forEach((box) => {
      box.addEventListener("change", () => {
        const row = box.closest(".list-card");
        row?.classList.toggle("done", box.checked);
      });
    });
  }

  // Quick-add "More details" expander.
  function initExpanders() {
    document.querySelectorAll("[data-expand]").forEach((trigger) => {
      trigger.addEventListener("click", () => {
        const target = document.getElementById(trigger.getAttribute("data-expand"));
        target?.classList.toggle("open-fields");
        trigger.textContent = target?.classList.contains("open-fields") ? "Hide details ▴" : "More details ▾";
      });
    });
  }

  // Subtle ripple feedback on buttons/FAB/cards — purely decorative, respects reduced motion.
  function initRipple() {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    document.addEventListener("click", (e) => {
      const target = e.target.closest(".btn, .echo-fab, .list-card, .chip, .card.hoverable");
      if (!target) return;
      const circle = document.createElement("span");
      circle.className = "ripple";
      const rect = target.getBoundingClientRect();
      const size = Math.max(rect.width, rect.height);
      circle.style.width = circle.style.height = size + "px";
      circle.style.left = e.clientX - rect.left - size / 2 + "px";
      circle.style.top = e.clientY - rect.top - size / 2 + "px";
      target.appendChild(circle);
      circle.addEventListener("animationend", () => circle.remove());
    });
  }

  // Count-up animation for Dashboard-style big numbers marked with data-count-to.
  function initCountUp() {
    document.querySelectorAll("[data-count-to]").forEach((el) => {
      const to = parseFloat(el.getAttribute("data-count-to"));
      const suffix = el.getAttribute("data-count-suffix") || "";
      const duration = 900;
      const start = performance.now();
      function tick(now) {
        const progress = Math.min(1, (now - start) / duration);
        const eased = 1 - Math.pow(1 - progress, 3);
        el.textContent = Math.round(eased * to) + suffix;
        if (progress < 1) requestAnimationFrame(tick);
      }
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        el.textContent = to + suffix;
      } else {
        requestAnimationFrame(tick);
      }
    });
  }

  // Staggered fade/slide-in for cards, list items and table rows whenever a page/tab
  // panel first becomes visible — this is the "moving" polish requested for the UI,
  // implemented with lightweight CSS animation delays rather than a video asset.
  function animateEntrance(scope) {
    const root = scope || document;
    const items = root.querySelectorAll(".card, .list-card, .app-table tbody tr");
    items.forEach((el, i) => {
      el.style.animationDelay = Math.min(i * 45, 400) + "ms";
      el.classList.remove("entrance");
      // force reflow so the animation re-triggers on tab switches
      void el.offsetWidth;
      el.classList.add("entrance");
    });
  }

  // "Prepare", "Ask Echo about…" etc. open Echo with a prefilled demo exchange instead
  // of doing nothing — makes clear the button works, Echo just has no live provider yet.
  function initEchoPrefill() {
    document.querySelectorAll("[data-echo-prompt]").forEach((trigger) => {
      trigger.addEventListener("click", () => {
        const panel = document.getElementById("echoPanel");
        const prompt = trigger.getAttribute("data-echo-prompt");
        const body = panel?.querySelector(".echo-body");
        if (body) {
          body.innerHTML = `
            <div class="echo-msg echo-msg-user">${prompt}</div>
            <div class="echo-msg echo-msg-assistant">
              <strong>Echo isn't connected yet</strong> — once a provider is approved (Phase 6)
              I'll answer this using your real Pivot data. For now you can export this context
              and paste it into your own AI chat.
              <div style="margin-top:10px;"><button class="btn btn-ghost btn-sm">Choose context & export</button></div>
            </div>`;
        }
        panel?.classList.add("open");
        document.getElementById("shared-overlay")?.classList.add("open");
      });
    });
  }



  document.addEventListener("DOMContentLoaded", () => {
    renderIcons();
    initTheme();
    initOverlays();
    initTabs();
    initModeAwareDrawers();
    initTaskToggles();
    initExpanders();
    initRipple();
    initCountUp();
    initEchoPrefill();
    animateEntrance();

    // Mark the current page's nav link/bottom-nav item active based on body[data-page].
    const page = document.body.getAttribute("data-page");
    if (page) {
      document.querySelectorAll(`[data-nav="${page}"]`).forEach((el) => el.classList.add("active"));
    }
  });
})();
