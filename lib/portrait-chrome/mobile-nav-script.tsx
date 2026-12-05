export function PortraitMobileNavScript() {
  const code = `
(function(){
  function closeMenu(){
    document.querySelectorAll('.xb-nav-mobile').forEach(function(b){ b.classList.remove('active'); });
    document.querySelectorAll('.xb-header-menu').forEach(function(m){ m.classList.remove('active'); });
  }
  document.querySelectorAll('.xb-nav-mobile, .side-menu .xb-nav-mobile').forEach(function(btn){
    btn.addEventListener('click', function(e){
      e.preventDefault();
      btn.classList.toggle('active');
      document.querySelectorAll('.xb-header-menu').forEach(function(m){ m.classList.toggle('active'); });
    });
  });
  document.querySelectorAll('.xb-menu-close, .xb-header-menu-backdrop').forEach(function(btn){
    btn.addEventListener('click', function(e){
      e.preventDefault();
      closeMenu();
    });
  });
})();`;
  return (
    <script
      dangerouslySetInnerHTML={{ __html: code }}
      suppressHydrationWarning
    />
  );
}