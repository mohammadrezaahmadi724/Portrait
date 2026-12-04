export function PortraitTemplateAssets() {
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
    "/assets/css/portrait-index-rtl.css",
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