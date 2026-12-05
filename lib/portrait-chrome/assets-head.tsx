export function PortraitTemplateAssets({ variant = "index" }: { variant?: "index" | "pages" } = {}) {
  const links = [
    "/assets/css/bootstrap.min.css",
    "/assets/css/fontawesome.css",
    "/assets/css/animate.css",
    "/assets/css/swiper.min.css",
    "/assets/css/odometer.css",
    "/assets/css/mousecursor.css",
    "/assets/css/nice-select.css",
    "/assets/css/custom-fonts.css",
    "/assets/css/magnific-popup.css",
    "/assets/css/jquery-ui.css",
    "/assets/css/main.css",
    variant === "pages" ? "/assets/css/portrait-pages-rtl.css" : "/assets/css/portrait-index-rtl.css",
    "/site-font.css",
  ];
  return (
    <>
      {links.map((href) => (
        <link key={href} rel="stylesheet" href={href} />
      ))}
      <link rel="shortcut icon" href="/assets/img/favicon.svg" type="image/x-icon" />
    </>
  );
}