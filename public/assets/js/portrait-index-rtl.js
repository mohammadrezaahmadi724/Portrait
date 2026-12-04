(function () {
  if (document.documentElement.getAttribute("dir") !== "rtl") {
    return;
  }

  if (typeof Swiper !== "undefined") {
    document.querySelectorAll(".swiper-container, .swiper").forEach(function (el) {
      var instance = el.swiper;
      if (!instance) {
        return;
      }
      instance.params.rtl = true;
      if (typeof instance.rtl !== "undefined") {
        instance.rtl = true;
      }
      if (typeof instance.rtlTranslate !== "undefined") {
        instance.rtlTranslate = true;
      }
      instance.update();
    });
  }

  if (typeof jQuery !== "undefined" && jQuery.fn.marquee) {
    var left = jQuery(".marquee-left");
    var right = jQuery(".marquee-right");
    if (left.length) {
      left.marquee("destroy");
      left.marquee({
        speed: 20,
        gap: 0,
        delayBeforeStart: 0,
        direction: "right",
        duplicated: true,
        pauseOnHover: false,
        startVisible: true,
      });
    }
    if (right.length) {
      right.marquee("destroy");
      right.marquee({
        speed: 20,
        gap: 0,
        delayBeforeStart: 0,
        direction: "left",
        duplicated: true,
        pauseOnHover: false,
        startVisible: true,
      });
    }
  }
})();