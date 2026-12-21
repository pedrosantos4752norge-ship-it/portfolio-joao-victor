/* Conteúdo sempre disponível: animações nunca podem ocultar a página. */
(function(){
  function showContent(){
    var selectors=[
      '.hero-copy','.hero-art','.section-head',
      '.service-card','.price-card','.course-item','.plan-card',
      '.class-card','.showcase-card','.process-card','.about-mini',
      '.certificate-card','.faq-item','.faq-intro',
      '.booking-heading','.booking-cta','.contact-bar>div',
      '.contact-links a','.robot-message','.robot-stage'
    ].join(',');
    document.querySelectorAll(selectors).forEach(function(el){
      el.classList.add('reveal','is-visible');
      el.style.opacity='1';
      el.style.visibility='visible';
      el.style.transform='none';
    });
    document.documentElement.classList.remove('reveal-ready');
  }
  if(document.readyState==='loading'){
    document.addEventListener('DOMContentLoaded',showContent,{once:true});
  }else{
    showContent();
  }
})();
