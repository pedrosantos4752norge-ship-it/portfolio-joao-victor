/* Scroll reveal leve e seguro: revela cada bloco uma vez ao entrar na tela. */
(function(){
  "use strict";
  function init(){
    var selectors=[
      "main > section:not(.hero) .section-head",
      ".service-card",".price-card",".course-item",".plan-card",
      ".class-card",".showcase-card",".process-card",".about-mini",
      ".faq-intro",".faq-item",".booking-heading",".booking-cta",
      ".contact-bar > div",".contact-links a",".robot-message",".robot-stage"
    ].join(",");
    var items=Array.prototype.slice.call(document.querySelectorAll(selectors));
    if(!items.length)return;
    var reduce=window.matchMedia&&window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if(reduce||!("IntersectionObserver" in window)){
      items.forEach(function(el){el.classList.add("reveal","is-visible");});
      return;
    }
    var counters=new WeakMap();
    items.forEach(function(el){
      var parent=el.parentElement;
      var n=counters.get(parent)||0;
      counters.set(parent,n+1);
      el.setAttribute("data-reveal-delay",String(Math.min(n,4)));
      el.classList.add("reveal");
    });
    try{
      var observer=new IntersectionObserver(function(entries){
        entries.forEach(function(entry){
          if(entry.isIntersecting){
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },{root:null,rootMargin:"0px 0px -7% 0px",threshold:0.08});
      items.forEach(function(el){observer.observe(el);});
      document.documentElement.classList.add("reveal-ready");
    }catch(error){
      document.documentElement.classList.remove("reveal-ready");
      items.forEach(function(el){el.classList.add("is-visible");});
    }
  }
  if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",init,{once:true});
  else init();
})();