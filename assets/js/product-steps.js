/*
 * "Easy to use" section: three tabs (Record, Detect, Run), one screenshot at a time.
 * No auto-advance: the visitor chooses. Arrow keys, Home and End move between tabs (WAI-ARIA tabs pattern).
 * Without JS only the first step shows, with its screenshot.
 */
(function () {
  "use strict";

  const steps = document.querySelector("[data-qg-steps]");
  if (!steps) return;

  const tabs = [...steps.querySelectorAll('[role="tab"]')];
  const panels = tabs.map((tab) => document.getElementById(tab.getAttribute("aria-controls")));

  function select(index, moveFocus) {
    tabs.forEach((tab, position) => {
      const active = position === index;
      tab.setAttribute("aria-selected", String(active));
      tab.tabIndex = active ? 0 : -1;
      panels[position].hidden = !active;
    });
    panels[index].dispatchEvent(new CustomEvent("qg-steps:show", { bubbles: true }));
    if (moveFocus) tabs[index].focus();
  }

  tabs.forEach((tab, index) => {
    tab.addEventListener("click", () => select(index, false));
    tab.addEventListener("keydown", (event) => {
      const last = tabs.length - 1;
      const target = {
        ArrowRight: index === last ? 0 : index + 1,
        ArrowLeft: index === 0 ? last : index - 1,
        Home: 0,
        End: last
      }[event.key];
      if (target === undefined) return;
      event.preventDefault();
      select(target, true);
    });
  });
})();
