/* Scroll reveal independente: não depende do código principal do site. */
(function(){
  function start(){
    var reduce=window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var selectors='main>section,.hero-copy,.hero-art,.section-head,.service-card,.price-card,.course-item,.plan-card,.class-card,.showcase-card,.about-panel,.code-explainer,.steps>div,.robot-message,.robot-stage';
    var nodes=Array.prototype.slice.call(document.querySelectorAll(selectors));
    nodes.forEach(function(el){el.classList.add('reveal');});
    if(reduce){nodes.forEach(function(el){el.classList.add('is-visible');});return;}
    document.documentElement.classList.add('reveal-ready');
    function showVisible(){
      nodes.forEach(function(el){
        if(el.classList.contains('is-visible')) return;
        var r=el.getBoundingClientRect();
        if(r.top < window.innerHeight * .94 && r.bottom > 0) el.classList.add('is-visible');
      });
    }
    if('IntersectionObserver' in window){
      var io=new IntersectionObserver(function(entries){
        entries.forEach(function(entry){if(entry.isIntersecting){entry.target.classList.add('is-visible');io.unobserve(entry.target);}});
      },{threshold:0,rootMargin:'0px 0px 40px 0px'});
      nodes.forEach(function(el){io.observe(el);});
    }
    showVisible();
    window.addEventListener('scroll',showVisible,{passive:true});
    window.addEventListener('resize',showVisible,{passive:true});
    window.addEventListener('pageshow',showVisible);
    setTimeout(showVisible,250);
    setTimeout(showVisible,900);
  }
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',start,{once:true});
  else start();
})();