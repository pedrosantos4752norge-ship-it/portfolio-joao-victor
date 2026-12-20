(()=>{const bar=document.createElement("div");bar.className="scroll-progress";bar.setAttribute("aria-hidden","true");document.body.appendChild(bar);let raf=false;const update=()=>{if(raf)return;raf=true;requestAnimationFrame(()=>{const h=document.documentElement.scrollHeight-innerHeight;bar.style.transform="scaleX("+ (h>0?scrollY/h:0)+")";raf=false})};addEventListener("scroll",update,{passive:true});update();const links=[...document.querySelectorAll(".nav a[href^='#']")];const sections=links.map(a=>document.querySelector(a.getAttribute("href"))).filter(Boolean);if("IntersectionObserver"in window){const io=new IntersectionObserver(entries=>entries.forEach(e=>{if(e.isIntersecting){links.forEach(a=>a.classList.toggle("active",a.getAttribute("href")==="#"+e.target.id))}}),{rootMargin:"-30% 0px -60% 0px"});sections.forEach(s=>io.observe(s));}const prefersReduced=matchMedia("(prefers-reduced-motion: reduce)").matches;if(!prefersReduced){document.querySelectorAll(".showcase-card,.service-card,.price-card").forEach(card=>{card.addEventListener("pointermove",e=>{if(e.pointerType==="touch")return;const r=card.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;card.style.transform="perspective(900px) rotateX("+(-y*3)+"deg) rotateY("+(x*3)+"deg) translateY(-3px)"});card.addEventListener("pointerleave",()=>card.style.transform="")})}})()

/* Studio Digital: interação de ambiente e microanimações */
(()=>{
 const reduce=window.matchMedia("(prefers-reduced-motion: reduce)").matches;
 const canvas=document.createElement("canvas");
 canvas.className="click-fireworks";
 canvas.setAttribute("aria-hidden","true");
 Object.assign(canvas.style,{position:"fixed",inset:"0",width:"100%",height:"100%",pointerEvents:"none",zIndex:"30"});
 document.body.appendChild(canvas);
 const ctx=canvas.getContext("2d");
 let w=0,h=0,dpr=1,particles=[],raf=0;
 const resize=()=>{dpr=Math.min(devicePixelRatio||1,2);w=innerWidth;h=innerHeight;canvas.width=w*dpr;canvas.height=h*dpr;ctx.setTransform(dpr,0,0,dpr,0,0)};
 addEventListener("resize",resize,{passive:true});resize();
 const colors=["#b99aff","#72d9ff","#ffca83","#8ce8c2","#f4a8dc"];
 const draw=()=>{
   ctx.clearRect(0,0,w,h);
   particles=particles.filter(p=>p.life>0);
   for(const p of particles){p.x+=p.vx;p.y+=p.vy;p.vy+=.055;p.vx*=.985;p.life-=1;ctx.globalAlpha=Math.max(0,p.life/p.max);ctx.fillStyle=p.color;ctx.beginPath();ctx.arc(p.x,p.y,p.size,0,Math.PI*2);ctx.fill()}
   ctx.globalAlpha=1;
   if(particles.length){raf=requestAnimationFrame(draw)}else{raf=0;ctx.clearRect(0,0,w,h)}
 };
 document.addEventListener("click",e=>{
   if(reduce||e.defaultPrevented)return;
   if(e.target.closest("a,button,input,textarea,select,label,[role='button'],summary,[contenteditable='true']"))return;
   if(window.getSelection&&String(getSelection()))return;
   const x=e.clientX,y=e.clientY;
   for(let i=0;i<30;i++){const angle=Math.PI*2*i/30+(Math.random()-.5)*.18,speed=1.2+Math.random()*3.1;particles.push({x,y,vx:Math.cos(angle)*speed,vy:Math.sin(angle)*speed,life:34+Math.random()*18,max:52,size:1.2+Math.random()*2,color:colors[i%colors.length]})}
   if(!raf)draw();
 },{passive:true});
 if(!reduce){
   document.querySelectorAll("h1,h2,.section-head h2,.academy-intro h2").forEach(el=>el.classList.add("type-glow"));
   const targets=document.querySelectorAll(".hero-copy,.hero-art,.section-head,.about-copy,.credential-panel,.showcase-card,.class-card,.price-card,.service-card,.course-item,.plan-card,.contact-links");
   if("IntersectionObserver"in window){
     const io=new IntersectionObserver(entries=>entries.forEach(entry=>{if(entry.isIntersecting){entry.target.classList.add("motion-in");io.unobserve(entry.target)}}),{threshold:.12});
     targets.forEach((el,i)=>{el.style.setProperty("--motion-delay",(i%4)*75+"ms");io.observe(el)});
   }else targets.forEach(el=>el.classList.add("motion-in"));
 }
 document.querySelectorAll("a[href^='#']").forEach(a=>a.addEventListener("click",e=>{
   const target=document.querySelector(a.getAttribute("href"));
   if(!target)return;
   e.preventDefault();target.scrollIntoView({behavior:reduce?"auto":"smooth",block:"start"});
   if(history.replaceState)history.replaceState(null,"",a.getAttribute("href"));
 }));
})();
