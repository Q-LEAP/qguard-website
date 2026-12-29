/*
 * "Easy to use" steps: each screenshot fills itself in when its step is shown
 * (sessions arrive, the journey's screens light up, the test steps run and the result ring closes),
 * then hands back to the untouched <img>. Same principle as dashboard-shot.js: every layer is the capture
 * itself, or its "-empty" copy (tools/shot-empties.py), placed in the image's own pixel grid.
 */
(function () {
  "use strict";

  const steps = document.querySelector("[data-qg-steps]");
  if (!steps || !("IntersectionObserver" in window)) return;
  if (!window.CSS || !CSS.supports("clip-path", "inset(1% 2% 3% 4%)")) return;
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  const rowFade = 350;
  const bands = (edges, left, right) => edges.slice(0, -1).map((top, index) => [left, top, right, edges[index + 1]]);

  /* Boxes are [left, top, right, bottom] in image pixels; delays in ms from the start of the step. */
  const scenes = {
    "shot-sessions.webp": {
      size: [1600, 740],
      layers: bands([152, 203, 254, 305, 356, 408, 459, 509, 561, 612, 663], 32, 1569)
        .map((box, index) => ({ box, delay: 150 + index * 90, kind: "rise" }))
    },
    "shot-pattern.webp": {
      size: [1600, 687],
      layers: [[46, 410, 213, 600], [230, 410, 398, 600], [398, 410, 564, 600], [564, 410, 730, 600], [730, 410, 896, 600],
        [896, 410, 1062, 600], [1062, 410, 1228, 600], [1228, 410, 1381, 600], [1388, 410, 1556, 600]]
        .map((box, index) => ({ box, delay: 150 + index * 130, kind: "rise" }))
    },
    "shot-run.webp": {
      size: [1600, 839],
      layers: bands([400, 463, 525, 588, 650, 746, 839], 12, 1589)
        .map((box, index) => ({ box, delay: 150 + index * 220, kind: "rise" }))
        .concat([
          { box: [1424, 156, 1564, 294], delay: 1450, kind: "ring", center: [1493.5, 224.5], duration: 700 },
          { box: [0, 12, 56, 37], delay: 2150, kind: "fade" },
          { box: [709, 159, 769, 186], delay: 2150, kind: "fade" }
        ])
    }
  };

  const fileOf = (img) => img.getAttribute("src").split("/").pop();
  const emptyUrl = (img) => new URL(fileOf(img).replace(".webp", "-empty.webp"), new URL(img.getAttribute("src"), document.baseURI)).href;
  const shots = [...steps.querySelectorAll(".qg-steps-shot img")].filter((img) => scenes[fileOf(img)]);

  /* Both pictures of a step must be decoded before it can start empty, or the data would flash in and out. */
  const ready = new Map();
  function preload() {
    shots.forEach((img) => {
      const original = new Image();
      original.src = img.currentSrc || img.src;
      const empty = new Image();
      empty.src = emptyUrl(img);
      const both = Promise.all([original.decode(), empty.decode()]);
      both.then(() => ready.set(img, true), () => ready.set(img, false));
    });
  }

  const percent = (value, total) => (value / total) * 100 + "%";
  const insetFor = ([left, top, right, bottom], [width, height]) =>
    `inset(${percent(top, height)} ${percent(width - right, width)} ${percent(height - bottom, height)} ${percent(left, width)})`;

  const running = new Map(); // img -> stop()

  function play(img) {
    if (reducedMotion.matches || !ready.get(img)) return;
    if (running.has(img)) running.get(img)();
    const scene = scenes[fileOf(img)];
    const link = img.closest(".qg-steps-shot");

    const effects = document.createElement("div");
    effects.className = "qg-reveal-fx";
    effects.setAttribute("aria-hidden", "true");
    effects.style.backgroundImage = `url("${emptyUrl(img)}")`;
    const originalUrl = `url("${img.currentSrc || img.src}")`;

    const timers = [];
    let frame = 0;
    let end = 0;
    scene.layers.forEach((spec) => {
      const layer = document.createElement("div");
      layer.className = "qg-reveal-layer is-" + spec.kind;
      layer.style.backgroundImage = originalUrl;
      layer.style.clipPath = insetFor(spec.box, scene.size);
      effects.appendChild(layer);
      const duration = spec.duration || rowFade;
      end = Math.max(end, spec.delay + duration);
      timers.push(window.setTimeout(() => {
        if (spec.kind !== "ring") { layer.classList.add("is-shown"); return; }
        const at = `${percent(spec.center[0], scene.size[0])} ${percent(spec.center[1], scene.size[1])}`;
        const start = performance.now();
        const sweep = (now) => {
          const progress = Math.min((now - start) / duration, 1);
          const angle = (1 - Math.pow(1 - progress, 2)) * 360;
          const mask = `conic-gradient(from 0deg at ${at}, #000 ${angle}deg, transparent ${angle}deg)`;
          layer.style.maskImage = mask;
          layer.style.webkitMaskImage = mask;
          layer.style.opacity = "1";
          if (progress < 1) frame = requestAnimationFrame(sweep);
        };
        frame = requestAnimationFrame(sweep);
      }, spec.delay));
    });

    link.appendChild(effects);
    const stop = () => {
      timers.forEach(window.clearTimeout);
      cancelAnimationFrame(frame);
      effects.remove(); // the untouched <img> underneath is the final picture
      running.delete(img);
    };
    running.set(img, stop);
    timers.push(window.setTimeout(stop, end + 300));
  }

  reducedMotion.addEventListener("change", () => [...running.values()].forEach((stop) => stop()));

  /* Load ahead of arrival, play the first visible step once, then each step as the visitor opens it. */
  new IntersectionObserver((entries, observer) => {
    if (!entries.some((entry) => entry.isIntersecting)) return;
    observer.disconnect();
    preload();
  }, { rootMargin: "600px 0px" }).observe(steps);

  new IntersectionObserver((entries, observer) => {
    if (!entries.some((entry) => entry.isIntersecting)) return;
    observer.disconnect();
    const visible = steps.querySelector(".qg-steps-panel:not([hidden]) .qg-steps-shot img");
    if (!visible) return;
    Promise.resolve().then(() => (ready.has(visible) ? null : new Promise((resolve) => setTimeout(resolve, 400))))
      .then(() => play(visible));
  }, { threshold: 0.45 }).observe(steps.querySelector(".qg-steps-stage"));

  steps.addEventListener("qg-steps:show", (event) => {
    const img = event.target.querySelector(".qg-steps-shot img");
    if (img && scenes[fileOf(img)]) play(img);
  });
})();
