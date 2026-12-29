/*
 * "Why Q-Guard" dashboard screenshot: fills itself in once when it scrolls into view
 * (KPI figures count up, chart lines draw, coverage rows appear), then hands back to the plain <img>.
 * Coordinates are in the screenshot's own pixels; without JS or with reduced motion the image stays as is.
 */
(function () {
  "use strict";

  const shot = document.querySelector("img[data-qg-dashshot]");
  if (!shot || !("IntersectionObserver" in window)) return;
  /* Without clip-path insets every layer would show the whole capture; without container units the counters lose their size. */
  if (!window.CSS || !CSS.supports("clip-path", "inset(1% 2% 3% 4%)") || !CSS.supports("font-size", "1cqw")) return;
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  if (reducedMotion.matches) return;

  const imageWidth = 1600;
  const imageHeight = 819;
  const countDuration = 1100;
  const rowStartDelay = 1150;
  const rowStagger = 110;
  const handBackDelay = 2700;

  /* KPI figures: value, box of the printed figure, text colour sampled from the capture. */
  const figures = [
    { value: 352, box: [31, 148, 140, 187], textBox: [37, 156], color: "#fff" },
    { value: 33, box: [432, 148, 520, 187], textBox: [438, 156], color: "#fff" },
    { value: 98, box: [834, 148, 922, 187], textBox: [840, 156], color: "#0d1837" },
    { value: 387, box: [1235, 148, 1342, 187], textBox: [1241, 156], color: "#fff" }
  ];
  const chartBox = [80, 398, 840, 742];
  const coverageRows = [[340, 372], [382, 413], [424, 455], [466, 497], [508, 539], [550, 582]];
  const coverageLeft = 965;
  const coverageRight = 1560;

  const percentX = (x) => (x / imageWidth) * 100 + "%";
  const percentY = (y) => (y / imageHeight) * 100 + "%";
  /* clip-path inset() for a box [left, top, right, bottom] in image pixels. */
  const insetFor = ([left, top, right, bottom]) =>
    `inset(${percentY(top)} ${(1 - right / imageWidth) * 100}% ${(1 - bottom / imageHeight) * 100}% ${percentX(left)})`;

  function layer(className, box) {
    const element = document.createElement("div");
    element.className = "qg-dashshot-layer " + className;
    element.style.clipPath = insetFor(box);
    return element;
  }

  function build() {
    const effects = document.createElement("div");
    effects.className = "qg-dashshot-fx";
    effects.setAttribute("aria-hidden", "true");

    const counters = figures.map((figure) => {
      effects.appendChild(layer("qg-dashshot-figure", figure.box));
      const counter = document.createElement("p");
      counter.className = "qg-dashshot-count";
      counter.style.left = percentX(figure.textBox[0] - 2);
      counter.style.top = percentY(figure.textBox[1] - 0.5);
      counter.style.color = figure.color;
      counter.textContent = "0";
      effects.appendChild(counter);
      return counter;
    });

    const chart = layer("qg-dashshot-chart", chartBox);
    chart.style.clipPath = insetFor([chartBox[0], chartBox[1], chartBox[0], chartBox[3]]);
    effects.appendChild(chart);

    coverageRows.forEach(([top, bottom], index) => {
      const row = layer("qg-dashshot-row", [coverageLeft, top, coverageRight, bottom]);
      row.style.transitionDelay = rowStartDelay + index * rowStagger + "ms";
      effects.appendChild(row);
    });

    return { effects, counters, chart };
  }

  function play({ effects, counters, chart }) {
    effects.getBoundingClientRect(); // commit the start state before transitions begin
    effects.classList.add("is-playing");
    chart.style.clipPath = insetFor(chartBox);

    const start = performance.now();
    function tick(now) {
      const progress = Math.min((now - start) / countDuration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      counters.forEach((counter, index) => {
        counter.textContent = String(Math.round(figures[index].value * eased));
      });
      if (progress < 1) requestAnimationFrame(tick);
      else effects.classList.add("is-counted");
    }
    requestAnimationFrame(tick);

    const handBack = () => effects.remove(); // the untouched <img> underneath is the final picture
    window.setTimeout(handBack, handBackDelay);
    reducedMotion.addEventListener("change", handBack, { once: true });
  }

  function mount() {
    const wrapper = document.createElement("div");
    wrapper.className = "qg-dashshot";
    shot.replaceWith(wrapper);
    wrapper.appendChild(shot);
    const parts = build();
    wrapper.appendChild(parts.effects);
    return parts;
  }

  /* Both pictures must be decoded before the start state shows, or the data would flash in and out. */
  const emptyPicture = new Image();
  emptyPicture.src = new URL("shot-dashboard-empty.webp", new URL(shot.getAttribute("src"), document.baseURI)).href;
  const ready = Promise.all([emptyPicture.decode(), shot.decode ? shot.decode() : Promise.resolve()]);

  const observer = new IntersectionObserver((entries) => {
    if (!entries.some((entry) => entry.isIntersecting)) return;
    observer.disconnect();
    ready.then(() => play(mount())).catch(() => {});
  }, { threshold: 0.45 });
  observer.observe(shot);
})();
