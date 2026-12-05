/**
 * data-background + WOW after template scripts. Hero scale entrance runs in PortraitAfterHydration.
 */
(function () {
  "use strict";

  function applyDataBackgrounds() {
    if (typeof jQuery === "undefined") return;
    jQuery("[data-background]").each(function () {
      var $el = jQuery(this);
      $el.css("background-image", "url(" + $el.attr("data-background") + ")");
    });
  }

  function initWow() {
    if (typeof WOW === "undefined") return;
    try {
      new WOW({
        boxClass: "wow",
        animateClass: "animated",
        offset: 0,
        mobile: true,
        live: true,
      }).init();
    } catch (_e) {}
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

  function boot() {
    applyDataBackgrounds();
    initWow();
  }

  if (document.readyState === "complete") {
    setTimeout(boot, 0);
  } else {
    window.addEventListener("load", function () {
      setTimeout(boot, 50);
    });
  }

  window.setTimeout(function () {
    if (typeof jQuery !== "undefined") boot();
  }, 400);
})();