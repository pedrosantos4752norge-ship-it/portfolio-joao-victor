/* Revelação progressiva ao rolar a página. Se o recurso falhar, o conteúdo continua visível. */
(function(){
  function start(){
    var reduce=window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if(reduce||!('IntersectionObserver' in window)) return;
    var selectors=[
      '.hero-copy','.hero-art','.section-head',
      '.service-card','.price-card','.course-item','.plan-card',
      '.class-card','.showcase-card','.process-card','.about-mini',
      '.certificate-card','.faq-item','.faq-intro',
      '.booking-heading','.booking-cta','.contact-bar>div',
      '.contact-links a','.robot-message','.robot-stage'
    ].join(',');
    var nodes=Array.prototype.slice.call(document.querySelectorAll(selectors));
    if(!nodes.length) return;
    var pending=[];
    nodes.forEach(function(el,index){
      if(el.classList.contains('reveal')) return;
      el.classList.add('reveal');
      el.setAttribute('data-reveal-delay',String(index%4+1));
      var rect=el.getBoundingClientRect();
      if(rect.top < window.innerHeight && rect.bottom > 0){
        el.classList.add('is-visible');
      }else{
        pending.push(el);
      }
    });
    /* Só ativa o estado oculto depois de marcar o que já está na tela. */
    document.documentElement.classList.add('reveal-ready');
    if(!pending.length) return;
    var io=new IntersectionObserver(function(entries){
      entries.forEach(function(entry){
        if(entry.isIntersecting){
          entry.target.classList.add('is-visible');
          io.unobserve(entry.target);
        }
      });
    },{threshold:0.01,rootMargin:'0px 0px 60px 0px'});
    pending.forEach(function(el){io.observe(el);});
  }
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',start,{once:true});
  else start();
})();