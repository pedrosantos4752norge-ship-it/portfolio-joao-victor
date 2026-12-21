/* Animações de entrada seguras: o conteúdo permanece visível mesmo se o navegador não suportar observadores. */
(function(){
  function start(){
    var reduce=window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if(reduce) return;
    var selectors='main>section,.hero-copy,.hero-art,.section-head,.service-card,.price-card,.course-item,.plan-card,.class-card,.showcase-card,.about-panel,.code-explainer,.steps>div,.robot-message,.robot-stage';
    var nodes=Array.prototype.slice.call(document.querySelectorAll(selectors));
    if(!nodes.length) return;
    if(!('IntersectionObserver' in window)) return;
    nodes.forEach(function(el){el.classList.add('reveal');});
    var io=new IntersectionObserver(function(entries){
      entries.forEach(function(entry){
        if(entry.isIntersecting){
          entry.target.classList.add('is-visible');
          io.unobserve(entry.target);
        }
      });
    },{threshold:0,rootMargin:'0px 0px 40px 0px'});
    nodes.forEach(function(el){io.observe(el);});
    nodes.forEach(function(el){
      var r=el.getBoundingClientRect();
      if(r.top < window.innerHeight && r.bottom > 0){
        el.classList.add('is-visible');
        io.unobserve(el);
      }
    });
  }
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',start,{once:true});
  else start();
})();