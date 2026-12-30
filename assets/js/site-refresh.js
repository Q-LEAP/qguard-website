/*
 * Prototype "refonte" behaviour shared by every page:
 * the "Who it's for" menu and the role picker on the home page.
 * The sticky header is a clone of the original one, so events are delegated from document.
 */
(function () {
  "use strict";

  const desktopQuery = window.matchMedia("(min-width: 768px)");
  const closeDelay = 180;
  let closeTimer = null;

  /* ---------- "Who it's for" menu ---------- */

  function setOpen(item, open) {
    item.classList.toggle("is-open", open);
    const toggle = item.querySelector(".qg-roles-toggle");
    if (toggle) toggle.setAttribute("aria-expanded", open ? "true" : "false");
  }

  function closeAll(except) {
    document.querySelectorAll(".qg-roles-item.is-open").forEach((item) => { if (item !== except) setOpen(item, false); });
  }

  // Capture phase: main.js collapses the mobile menu and scrolls to anchors on any menu link click,
  // which would close the burger before the roles could be seen.
  window.addEventListener("click", (event) => {
    const toggle = event.target.closest(".qg-roles-toggle");
    if (!toggle) return;
    event.preventDefault();
    event.stopPropagation();
    const item = toggle.closest(".qg-roles-item");
    const open = !item.classList.contains("is-open");
    closeAll(item);
    setOpen(item, open);
  }, true);

  document.addEventListener("click", (event) => {
    if (!event.target.closest(".qg-roles-panel")) closeAll();
  });

  document.addEventListener("keydown", (event) => {
    if (event.key !== "Escape") return;
    const open = document.querySelector(".qg-roles-item.is-open");
    if (!open) return;
    setOpen(open, false);
    open.querySelector(".qg-roles-toggle").focus();
  });

  // Hover intent on desktop: open on enter, close a moment after leaving.
  document.addEventListener("mouseover", (event) => {
    if (!desktopQuery.matches) return;
    const item = event.target.closest(".qg-roles-item");
    if (!item) return;
    clearTimeout(closeTimer);
    closeAll(item);
    setOpen(item, true);
  });
  document.addEventListener("mouseout", (event) => {
    if (!desktopQuery.matches) return;
    const item = event.target.closest(".qg-roles-item");
    if (!item || item.contains(event.relatedTarget)) return;
    closeTimer = setTimeout(() => setOpen(item, false), closeDelay);
  });

  /* ---------- Role picker (home) ---------- */

  const picker = document.querySelector("[data-qg-roles]");
  if (!picker) return;

  const tabs = picker.querySelectorAll("[role=tab]");
  const panels = picker.querySelectorAll(".qg-role-panel");
  const visuals = picker.querySelectorAll("[data-role-visual]");

  function selectRole(role, moveFocus) {
    const known = Array.from(tabs).some((tab) => tab.dataset.role === role);
    if (!known) return false;
    tabs.forEach((tab) => {
      const selected = tab.dataset.role === role;
      tab.setAttribute("aria-selected", selected ? "true" : "false");
      tab.tabIndex = selected ? 0 : -1;
      if (selected && moveFocus) tab.focus();
    });
    panels.forEach((panel) => { panel.hidden = panel.dataset.role !== role; });
    const visualName = picker.querySelector(".qg-role-panel[data-role=\"" + role + "\"]").dataset.visual;
    visuals.forEach((image) => { image.hidden = image.dataset.roleVisual !== visualName; });
    return true;
  }

  tabs.forEach((tab, index) => {
    tab.addEventListener("click", () => selectRole(tab.dataset.role));
    tab.addEventListener("keydown", (event) => {
      const step = event.key === "ArrowRight" ? 1 : event.key === "ArrowLeft" ? -1 : 0;
      if (!step) return;
      event.preventDefault();
      selectRole(tabs[(index + step + tabs.length) % tabs.length].dataset.role, true);
    });
  });

  // Menu links point to "?role=<id>#for-you": on the home page, switch the role in place.
  // main.js then runs its usual anchor scroll and closes the mobile menu, like any other menu link.
  window.addEventListener("click", (event) => {
    const link = event.target.closest("a[data-role]");
    if (!link || !selectRole(link.dataset.role)) return;
    event.preventDefault();
    closeAll();
    history.replaceState(null, "", "?role=" + link.dataset.role + "#for-you");
  }, true);

  const requested = new URLSearchParams(window.location.search).get("role");
  if (!requested || !selectRole(requested)) selectRole(tabs[0].dataset.role);
})();

/* Footer: on phones each link column folds behind its title (one button per column); on wider screens
 * the titles are plain headings again and every list is shown. Without JS nothing is folded. */
(function () {
  "use strict";

  const columns = [...document.querySelectorAll(".qg-footer-col")];
  if (!columns.length) return;
  const phoneQuery = window.matchMedia("(max-width: 767px)");

  function fold(column) {
    const title = column.querySelector(".qg-footer-title");
    const list = column.querySelector(".qg-footer-list");
    if (title.querySelector(".qg-footer-toggle")) return;
    const toggle = document.createElement("button");
    toggle.type = "button";
    toggle.className = "qg-footer-toggle";
    toggle.setAttribute("aria-expanded", "false");
    toggle.setAttribute("aria-controls", list.id || (list.id = title.id + "-list"));
    toggle.textContent = title.textContent;
    title.textContent = "";
    title.appendChild(toggle);
    list.hidden = true;
    toggle.addEventListener("click", () => {
      const open = toggle.getAttribute("aria-expanded") !== "true";
      toggle.setAttribute("aria-expanded", String(open));
      list.hidden = !open;
    });
  }

  function unfold(column) {
    const title = column.querySelector(".qg-footer-title");
    const toggle = title.querySelector(".qg-footer-toggle");
    if (!toggle) return;
    const hadFocus = document.activeElement === toggle;
    const list = column.querySelector(".qg-footer-list");
    title.textContent = toggle.textContent;
    list.hidden = false;
    if (hadFocus) list.querySelector("a").focus(); // the focused button is gone: keep the keyboard in this column
  }

  const apply = () => columns.forEach(phoneQuery.matches ? fold : unfold);
  apply();
  phoneQuery.addEventListener("change", apply);
})();

/* KPI « In practice » (30/12) : les barres se remplissent quand la section arrive à l'écran */
(() => {
  const section = document.querySelector(".qg-trust.is-white");
  if (!section || !section.querySelector(".qg-bars") || !("IntersectionObserver" in window)) return;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  section.classList.add("qg-bars-anim");
  const observer = new IntersectionObserver((entries) => {
    if (!entries.some((entry) => entry.isIntersecting)) return;
    section.classList.add("is-in");
    observer.disconnect();
  }, { threshold: 0.35 });
  observer.observe(section);
})();
