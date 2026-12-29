/*
 * "Easy to use" steps: each screenshot fills itself in when its step is shown
 * (sessions arrive, the journey's screens light up, the test steps run, then the result ring closes).
 * The real capture is never altered: flat patches in the colour of the empty background sit over the parts
 * that appear, and are lifted one by one. Everything outside a patch is the original picture at all times.
 */
(function () {
  "use strict";

  const steps = document.querySelector("[data-qg-steps]");
  if (!steps) return;
  if (!window.CSS || !CSS.supports("clip-path", "inset(1% 2% 3% 4%)")) return;
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  const white = "#fff";
  const appBackground = "rgb(246, 246, 251)";
  const fadeDuration = 350;
  const bands = (edges, left, right) => edges.slice(0, -1).map((top, index) => [left, top, right, edges[index + 1]]);

  /* Boxes are [left, top, right, bottom] in image pixels; delays in ms from the moment the step shows. */
  const scenes = {
    "shot-sessions.webp": {
      size: [1600, 740],
      patches: bands([152, 203, 254, 305, 356, 408, 459, 509, 561, 612, 663], 32, 1569)
        .map((box, index) => ({ box, color: white, delay: 150 + index * 90 }))
    },
    "shot-pattern.webp": {
      size: [1600, 687],
      patches: [[46, 410, 213, 600], [230, 410, 398, 600], [398, 410, 564, 600], [564, 410, 730, 600], [730, 410, 896, 600],
        [896, 410, 1062, 600], [1062, 410, 1228, 600], [1228, 410, 1381, 600], [1388, 410, 1556, 600]]
        .map((box, index) => ({ box, color: white, delay: 150 + index * 130 }))
    },
    "shot-run.webp": {
      size: [1600, 839],
      patches: bands([400, 463, 525, 588, 650, 746, 836], 12, 1589)
        .map((box, index) => ({ box, color: white, delay: 150 + index * 220 }))
        .concat([
          /* The result is only shown once every step has run: ring, figures and both Passed badges. */
          { box: [1424, 156, 1564, 294], color: white, delay: 1500, ring: [1493.5, 224.5], duration: 700 },
          { box: [1100, 160, 1328, 272], color: white, delay: 2150 },
          { box: [0, 12, 56, 37], color: appBackground, delay: 2150 },
          { box: [709, 159, 769, 186], color: white, delay: 2150 }
        ])
    }
  };

  const fileOf = (img) => img.getAttribute("src").split("/").pop();
  const percent = (value, total) => (value / total) * 100 + "%";
  const insetFor = ([left, top, right, bottom], [width, height]) =>
    `inset(${percent(top, height)} ${percent(width - right, width)} ${percent(height - bottom, height)} ${percent(left, width)})`;

  let stopCurrent = () => {};

  function play(img) {
    if (img.closest(".qg-steps-panel").hidden) return; // a late load for a step the visitor already left
    stopCurrent();
    const scene = scenes[fileOf(img)];
    if (!scene || reducedMotion.matches || !img.complete || !img.naturalWidth) return;

    const effects = document.createElement("div");
    effects.className = "qg-reveal-fx";
    effects.setAttribute("aria-hidden", "true");
    const timers = [];
    let frame = 0;
    let end = 0;

    scene.patches.forEach((spec) => {
      const patch = document.createElement("div");
      patch.className = "qg-reveal-patch";
      patch.style.background = spec.color;
      patch.style.clipPath = insetFor(spec.box, scene.size);
      effects.appendChild(patch);
      const duration = spec.duration || fadeDuration;
      end = Math.max(end, spec.delay + duration);
      timers.push(window.setTimeout(() => {
        if (!spec.ring) { patch.classList.add("is-lifted"); return; }
        const at = `${percent(spec.ring[0], scene.size[0])} ${percent(spec.ring[1], scene.size[1])}`;
        const start = performance.now();
        const sweep = (now) => {
          const progress = Math.min((now - start) / duration, 1);
          const angle = (1 - Math.pow(1 - progress, 2)) * 360;
          const mask = `conic-gradient(from 0deg at ${at}, transparent ${angle}deg, #000 ${angle}deg)`;
          patch.style.webkitMaskImage = mask;
          patch.style.maskImage = mask;
          if (progress < 1) frame = requestAnimationFrame(sweep);
        };
        frame = requestAnimationFrame(sweep);
      }, spec.delay));
    });

    img.closest(".qg-steps-shot").appendChild(effects);
    const stop = () => {
      timers.forEach(window.clearTimeout);
      cancelAnimationFrame(frame);
      effects.remove();
      if (stopCurrent === stop) stopCurrent = () => {};
    };
    stopCurrent = stop;
    timers.push(window.setTimeout(stop, end + 100));
  }

  /* Starts as soon as the picture is there; a picture still loading plays when it arrives, if its step is still open. */
  function playWhenLoaded(img) {
    if (img.complete && img.naturalWidth) { play(img); return; }
    stopCurrent();
    img.addEventListener("load", () => play(img), { once: true });
  }

  reducedMotion.addEventListener("change", () => stopCurrent());

  const stage = steps.querySelector(".qg-steps-stage");
  if ("IntersectionObserver" in window) {
    /* Hidden steps are lazy images that would only start loading when opened: fetch them as the section nears. */
    new IntersectionObserver((entries, observer) => {
      if (!entries.some((entry) => entry.isIntersecting)) return;
      observer.disconnect();
      steps.querySelectorAll(".qg-steps-shot img").forEach((img) => { img.loading = "eager"; });
    }, { rootMargin: "600px 0px" }).observe(stage);

    new IntersectionObserver((entries, observer) => {
      if (!entries.some((entry) => entry.isIntersecting)) return;
      observer.disconnect();
      const visible = steps.querySelector(".qg-steps-panel:not([hidden]) .qg-steps-shot img");
      if (visible) playWhenLoaded(visible);
    }, { threshold: 0.45 }).observe(stage);
  }

  steps.addEventListener("qg-steps:show", (event) => {
    const img = event.target.querySelector(".qg-steps-shot img");
    if (img) playWhenLoaded(img);
    else stopCurrent();
  });
})();
