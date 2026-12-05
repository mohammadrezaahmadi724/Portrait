/**
 * Next.js hydrates after main.js window.load + WOW.init().
 * Re-apply legacy DOM effects and keep hero .scale-animation visible
 * (WOW removes .animated on animationend but scale-animation needs it for opacity).
 */
(function () {
  "use strict";

  function applyDataBackgrounds() {
    if (typeof jQuery === "undefined") {
      return;
    }
    jQuery("[data-background]").each(function () {
      var $el = jQuery(this);
      $el.css("background-image", "url(" + $el.attr("data-background") + ")");
    });
  }

  function initWow() {
    if (typeof WOW === "undefined") {
      return;
    }
    try {
      new WOW({
        boxClass: "wow",
        animateClass: "animated",
        offset: 0,
        mobile: true,
        live: true,
      }).init();
    } catch (_e) {
      /* duplicate init — ok */
    }
  }

  function showHeroScaleAnimations() {
    document.querySelectorAll(".hero .scale-animation").forEach(function (el) {
      el.classList.add("animated");
    });
  }

  function boot() {
    applyDataBackgrounds();
    initWow();
    showHeroScaleAnimations();
  }

  document.addEventListener(
    "animationend",
    function (ev) {
      var t = ev.target;
      if (t && t.classList && t.classList.contains("scale-animation")) {
        t.classList.add("animated");
      }
    },
    true,
  );

  if (document.readyState === "complete") {
    setTimeout(boot, 0);
  } else {
    window.addEventListener("load", function () {
      setTimeout(boot, 50);
    });
  }

  /* One late retry after template scripts (avoid 5s poll re-init flicker) */
  window.setTimeout(function () {
    if (typeof jQuery !== "undefined") {
      boot();
    }
  }, 400);
})();