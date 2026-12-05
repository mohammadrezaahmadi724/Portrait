export function PortraitMobileNavScript() {
  const code = `
(function(){
  document.querySelectorAll('.xb-nav-mobile, .side-menu .xb-nav-mobile').forEach(function(btn){
    btn.addEventListener('click', function(e){
      e.preventDefault();
      var wrap = document.querySelector('.xb-header-wrap');
      if(wrap) wrap.classList.toggle('active');
    });
  });
  document.querySelectorAll('.xb-menu-close, .xb-close').forEach(function(btn){
    btn.addEventListener('click', function(){
      var wrap = document.querySelector('.xb-header-wrap');
      if(wrap) wrap.classList.remove('active');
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