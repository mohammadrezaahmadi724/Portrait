/** Legacy hero title/button entrance (main.css .scale-animation → .animated). */
const STAGGER_MS = 100;

export function runHeroScaleEntrance() {
  const els = Array.from(
    document.querySelectorAll<HTMLElement>(".hero .hero-content .scale-animation"),
  );
  if (!els.length) return;

  for (const el of els) {
    el.classList.remove("animated");
  }

  requestAnimationFrame(() => {
    requestAnimationFrame(() => {
      els.forEach((el, index) => {
        window.setTimeout(() => {
          el.classList.add("animated");
        }, index * STAGGER_MS);
      });
    });
  });
}

export function pinScaleAnimationOnAnimationEnd() {
  document.addEventListener(
    "animationend",
    (ev) => {
      const t = ev.target;
      if (t instanceof HTMLElement && t.classList.contains("scale-animation")) {
        t.classList.add("animated");
      }
    },
    true,
  );
}