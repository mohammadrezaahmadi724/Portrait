import Script from "next/script";

const SCRIPTS = [
  "/assets/js/jquery-3.7.1.min.js",
  "/assets/js/bootstrap.bundle.min.js",
  "/assets/js/imagesloaded.pkgd.min.js",
  "/assets/js/isotope.pkgd.min.js",
  "/assets/js/easing.min.js",
  "/assets/js/scrollspy.js",
  "/assets/js/wow.min.js",
  "/assets/js/appear.js",
  "/assets/js/parallaxie.js",
  "/assets/js/parallax-scroll.js",
  "/assets/js/imageRevealHover.js",
  "/assets/js/jquery.marquee.min.js",
  "/assets/js/jquery.magnific-popup.min.js",
  "/assets/js/jquery.nice-select.min.js",
  "/assets/js/odometer.min.js",
  "/assets/js/swiper.min.js",
  "/assets/js/plugin.js",
  "/assets/js/lenis.js",
  "/assets/js/magiccursor.js",
  "/assets/js/main.js",
  "/assets/js/portrait-next-legacy-bridge.js",
] as const;

export function PortraitTemplateScripts({ rtlExtra }: { rtlExtra?: "index" | "pages" }) {
  const extra =
    rtlExtra === "index"
      ? "/assets/js/portrait-index-rtl.js"
      : rtlExtra === "pages"
        ? "/assets/js/portrait-pages-rtl.js"
        : null;
  return (
    <>
      {SCRIPTS.map((src) => (
        <Script key={src} src={src} strategy="afterInteractive" />
      ))}
      {extra ? <Script key={extra} src={extra} strategy="afterInteractive" /> : null}
    </>
  );
}