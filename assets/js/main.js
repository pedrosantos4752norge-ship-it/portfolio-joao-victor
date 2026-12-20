(()=> {
"use strict";
const d=window.SITE_DATA||{};
const money=n=>Number(n).toLocaleString("pt-BR",{style:"currency",currency:"BRL"});
const request=(type,item)=>"solicitar.html?tipo="+encodeURIComponent(type)+"&item="+encodeURIComponent(item);
const byId=id=>document.getElementById(id);
const safeText=value=>String(value??"");
const services=Array.isArray(d.services)?d.services:[];
const serviceGrid=byId("service-grid");
if(serviceGrid){
 const search=byId("service-search"),count=byId("service-count"),pager=byId("service-pagination");
 let page=1,query="",pageSize=12;
 const render=()=>{
  const filtered=services.filter(s=>[s.name,s.desc,...(Array.isArray(s.items)?s.items:[])].join(" ").toLocaleLowerCase("pt-BR").includes(query));
  const pages=Math.max(1,Math.ceil(filtered.length/pageSize));page=Math.min(page,pages);
  const shown=filtered.slice((page-1)*pageSize,page*pageSize);
  serviceGrid.innerHTML=shown.map(s=>`<article class="service-card"><span class="card-icon">${safeText(s.icon||"✦")}</span><h3>${safeText(s.name||"Serviço digital")}</h3><p>${safeText(s.desc||"Escopo e entrega definidos antes do início.")}</p><ul>${(Array.isArray(s.items)?s.items:[]).slice(0,4).map(x=>`<li>${safeText(x)}</li>`).join("")}</ul><div class="service-price">${safeText(s.price||"Sob consulta")}</div><a class="mini-link" href="${request("servico",s.name||"Serviço digital")}">Ver detalhes e solicitar ↗</a></article>`).join("");
  if(count)count.textContent=filtered.length?`Exibindo ${(page-1)*pageSize+1} a ${Math.min(page*pageSize,filtered.length)} de ${filtered.length} serviços`:"Nenhum serviço encontrado. Tente outro termo.";
  if(pager)pager.innerHTML=pages>1?`<button type="button" data-page="prev" ${page===1?"disabled":""}>← Anterior</button><span>Página ${page} de ${pages}</span><button type="button" data-page="next" ${page===pages?"disabled":""}>Próxima →</button>`:"";
 };
 if(search)search.addEventListener("input",()=>{query=search.value.trim().toLocaleLowerCase("pt-BR");page=1;render()});
 if(pager)pager.addEventListener("click",e=>{const b=e.target.closest("button[data-page]");if(!b)return;page+=b.dataset.page==="next"?1:-1;render();serviceGrid.scrollIntoView({behavior:"smooth",block:"start"})});
 render();
}
const priceGrid=byId("price-grid");
if(priceGrid)priceGrid.innerHTML=(Array.isArray(d.prices)?d.prices:[]).map(([n,p,detail])=>`<article class="price-card"><h3>${safeText(n)}</h3><div class="new">${money(p)} <small>a partir de</small></div><p>${safeText(detail)}</p><a href="${request("projeto",n)}">Solicitar este serviço ↗</a></article>`).join("");
const courseList=byId("course-list");
if(courseList)courseList.innerHTML=(Array.isArray(d.courses)?d.courses:[]).map((c,i)=>`<article class="course-item"><span class="course-no">${String(i+1).padStart(2,"0")}</span><div><h3>${safeText(c[0])}</h3><p>${safeText(c[1])}</p><small>${safeText(c[2])} • ${safeText(c[3])}</small><strong class="course-price">${safeText(c[4])}</strong><a class="course-select" href="${request("curso",c[0])}">Ver curso e solicitar vaga ↗</a></div></article>`).join("");
const plans=byId("course-plans");
if(plans)plans.innerHTML=(Array.isArray(d.plans)?d.plans:[]).map((p,i)=>`<article class="plan-card ${i===1?"plan-featured":""}"><span class="plan-label">${i===1?"MAIS AULAS":"PLANO DE AULAS"}</span><h3>${safeText(p[0])}</h3><strong>${safeText(p[2])}</strong><p>${safeText(p[1])}</p><small>${safeText(p[3])}</small><a class="btn ghost plan-select" href="${request("plano",p[0])}">Consultar este plano</a></article>`).join("");
const year=byId("year");if(year)year.textContent=new Date().getFullYear();
document.documentElement.classList.remove("reveal-ready");
const revealTargets=document.querySelectorAll("main > section:not(.hero),.trust-strip,.section-head,.service-card,.price-card,.course-item,.class-card,.plan-card,.showcase-card,.steps > div,.robot-message,.contact-links,.footer-main > *, .footer-bottom > *");
revealTargets.forEach((el,i)=>{el.classList.add("reveal");el.dataset.revealDelay=String(i%5)});
if("IntersectionObserver"in window){const observer=new IntersectionObserver(entries=>entries.forEach(entry=>{if(entry.isIntersecting){entry.target.classList.add("is-visible");observer.unobserve(entry.target)}}),{threshold:.08,rootMargin:"0px 0px -25px 0px"});revealTargets.forEach(el=>observer.observe(el))}else revealTargets.forEach(el=>el.classList.add("is-visible"));
const toggle=document.querySelector(".menu-toggle"),nav=document.querySelector(".nav");
if(toggle&&nav){toggle.addEventListener("click",()=>{const open=nav.classList.toggle("open");toggle.setAttribute("aria-expanded",String(open));toggle.textContent=open?"×":"☰"});nav.querySelectorAll("a").forEach(a=>a.addEventListener("click",()=>{nav.classList.remove("open");toggle.setAttribute("aria-expanded","false");toggle.textContent="☰"}))}
})();