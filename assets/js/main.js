(()=> {
const d=window.SITE_DATA;
const money=n=>n.toLocaleString("pt-BR",{style:"currency",currency:"BRL"});
const services=document.querySelector("#service-grid");
services.innerHTML=d.services.map(s=>`<article class="service-card"><span class="card-icon">${s.icon}</span><h3>${s.name}</h3><p>${s.desc}</p><ul>${s.items.map(x=>`<li>${x}</li>`).join("")}</ul><a class="mini-link" href="#orcamento">Solicitar orçamento ↗</a></article>`).join("");
document.querySelector("#price-grid").innerHTML=d.prices.map(([n,p])=>`<article class="price-card"><h3>${n}</h3><span class="old">${money(p)}</span><div class="new">${money(p*.85)} <small>com 15% OFF</small></div><p>Preço inicial • prazo definido após análise.</p><a href="#orcamento" data-service="${n}">Solicitar este serviço ↗</a></article>`).join("");
document.querySelectorAll("[data-service]").forEach(a=>a.addEventListener("click",()=>{setTimeout(()=>{const sel=document.querySelector('[name="type"]');if(sel)sel.value=a.dataset.service},80)}));
const courseList=document.querySelector("#course-list");
courseList.innerHTML=d.courses.map((c,i)=>`<article class="course-item"><span class="course-no">${String(i+1).padStart(2,"0")}</span><div><h3>${c[0]}</h3><p>${c[1]}</p><small>${c[2]} • ${c[3]} • ${c[4]} com desconto</small><button type="button" class="course-select" data-course="${c[0]}">Escolher este curso ↗</button></div></article>`).join("");
const plans=document.querySelector("#course-plans");
plans.innerHTML=d.plans.map((p,i)=>`<article class="plan-card ${i===1?"plan-featured":""}"><span class="plan-label">${i===1?"MAIS ESCOLHIDO":"PLANO DE AULAS"}</span><h3>${p[0]}</h3><strong>${p[2]}</strong><p>${p[1]}</p><small>${p[3]}</small><button type="button" class="btn ghost plan-select" data-plan="${p[0]}">Escolher plano</button></article>`).join("");
const courseSelect=document.querySelector("#booking-course");
courseSelect.innerHTML='<option value="">Selecione o curso</option>'+d.courses.map(c=>`<option>${c[0]}</option>`).join("");
document.querySelector("#booking-plan").innerHTML='<option value="">Selecione o plano</option>'+d.plans.map(p=>`<option>${p[0]} • ${p[2]}</option>`).join("");
document.querySelectorAll(".course-select").forEach(b=>b.addEventListener("click",()=>{courseSelect.value=b.dataset.course;document.querySelector("#booking").scrollIntoView({behavior:"smooth",block:"center"});document.querySelector("#booking-plan").focus()}));
document.querySelectorAll(".plan-select").forEach(b=>b.addEventListener("click",()=>{document.querySelector("#booking-plan").value=d.plans.find(p=>p[0]===b.dataset.plan).slice(0,1).concat(d.plans.find(p=>p[0]===b.dataset.plan)[2]).join(" • ");document.querySelector("#booking").scrollIntoView({behavior:"smooth",block:"center"})}));
const dateInput=document.querySelector('[name="class-date"]');
if(dateInput){const today=new Date();dateInput.min=new Date(today.getTime()-today.getTimezoneOffset()*60000).toISOString().slice(0,10);}
document.querySelector("#booking").addEventListener("submit",e=>{
 e.preventDefault();const f=new FormData(e.currentTarget);
 const msg=["Olá! Gostaria de solicitar uma aula/inscrição na Academia DEV.","","Nome: "+f.get("student"),"Curso: "+f.get("course"),"Plano: "+f.get("plan"),"Modalidade: "+f.get("mode"),"Data desejada: "+f.get("class-date"),"Horário desejado: "+f.get("class-time"),"Contato: "+f.get("contact"),"Observações: "+(f.get("notes")||"Nenhuma"),"","Se houver disponibilidade, por favor confirme a reserva."].join("\n");
 window.open("https://wa.me/5566992663303?text="+encodeURIComponent(msg),"_blank","noopener");
});
document.querySelector("#year").textContent=new Date().getFullYear();
document.documentElement.classList.add("reveal-ready");
const revealTargets=document.querySelectorAll("main > section:not(.hero),.trust-strip,.section-head,.service-card,.price-card,.course-item,.class-card,.plan-card,.showcase-card,.steps > div,.quote-form,.robot-message,.contact-links,.footer-main > *, .footer-bottom > *");
revealTargets.forEach((el,i)=>{el.classList.add("reveal");el.dataset.revealDelay=String(i%5)});
if("IntersectionObserver" in window){const observer=new IntersectionObserver(entries=>entries.forEach(entry=>{if(entry.isIntersecting){entry.target.classList.add("is-visible");observer.unobserve(entry.target)}}),{threshold:.1,rootMargin:"0px 0px -35px 0px"});revealTargets.forEach(el=>observer.observe(el))}else revealTargets.forEach(el=>el.classList.add("is-visible"));
const toggle=document.querySelector(".menu-toggle"),nav=document.querySelector(".nav");
toggle.addEventListener("click",()=>{const open=nav.classList.toggle("open");toggle.setAttribute("aria-expanded",String(open))});
nav.querySelectorAll("a").forEach(a=>a.addEventListener("click",()=>nav.classList.remove("open")));
document.querySelector("#quote-form").addEventListener("submit",e=>{e.preventDefault();const f=new FormData(e.currentTarget);const body=["Olá, João Victor! Gostaria de solicitar um orçamento.","","Nome: "+f.get("name"),"E-mail: "+f.get("email"),"WhatsApp: "+(f.get("phone")||"Não informado"),"Tipo de projeto: "+f.get("type"),"Orçamento: "+f.get("budget"),"Prazo: "+(f.get("deadline")||"A combinar"),"","Descrição:",f.get("description")].join("\n");window.location.href="mailto:joaovictornorge@gmail.com?subject="+encodeURIComponent("Solicitação de orçamento - "+f.get("type"))+"&body="+encodeURIComponent(body)});
})();