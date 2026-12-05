/** Hero LCP: background + title visible before jQuery/WOW load (SiteLayout). */
export function PortraitCriticalHeroStyle() {
  return (
    <style
      dangerouslySetInnerHTML={{
        __html: `html[dir="rtl"] .hero-content .scale-animation{opacity:1!important;transform:rotateX(0) translate3d(0,0,0) scaleZ(1)!important}`,
      }}
    />
  );
}