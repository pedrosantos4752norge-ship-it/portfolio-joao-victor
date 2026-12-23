(()=>{"use strict";
const KEY="devitFarseCartV2",OLD_KEY="devitFarseCartV1";
const money=n=>Number(n||0).toLocaleString("pt-BR",{style:"currency",currency:"BRL"});
const parsePrice=value=>{if(typeof value==="number")return Number.isFinite(value)?Math.max(0,value):0;let s=String(value??"").trim();if(!s)return 0;s=s.replace(/[^0-9,.-]/g,"");if(s.includes(","))s=s.replace(/\./g,"").replace(",",".");const n=Number(s);return Number.isFinite(n)?Math.max(0,n):0;};
const readRaw=key=>{try{const v=JSON.parse(sessionStorage.getItem(key)||"[]");return Array.isArray(v)?v:[]}catch{return[]}};
const catalog=()=>{const d=window.SITE_DATA||{},map=new Map();(d.services||[]).concat(d.extraServices||[]).forEach(x=>{if(x&&x.name)map.set(String(x.name),parsePrice(x.price))});(d.courses||[]).forEach(x=>{if(x&&x[0])map.set(String(x[0]),parsePrice(x[4]))});(d.plans||[]).forEach(x=>{if(x&&x[0])map.set(String(x[0]),parsePrice(x[2]))});(d.prices||[]).forEach(x=>{if(x&&x[0])map.set(String(x[0]),parsePrice(x[1]))});return map};
const normalize=items=>{const prices=catalog(),out=[];items.forEach(x=>{if(!x||typeof x!=="object")return;const name=String(x.name??x.title??"").trim();if(!name)return;let price=parsePrice(x.price);if(!price&&prices.has(name))price=prices.get(name);const qty=Math.max(1,Math.min(99,Math.floor(Number(x.qty)||1)));if(!price)return;const found=out.find(y=>y.name===name&&y.price===price);if(found)found.qty=Math.min(99,found.qty+qty);else out.push({name,price,qty})});return out};
const read=()=>{const current=readRaw(KEY);if(current.length)return normalize(current);const migrated=normalize(readRaw(OLD_KEY));if(migrated.length)try{sessionStorage.setItem(KEY,JSON.stringify(migrated))}catch{}return migrated};
const count=items=>items.reduce((sum,x)=>sum+x.qty,0);
const updateFloating=items=>{let el=document.getElementById("floating-cart-link");if(!el){el=document.createElement("a");el.id="floating-cart-link";el.href="carrinho.html";el.style.cssText="position:fixed;z-index:9998;right:19px;bottom:82px;padding:9px 13px;border-radius:999px;background:linear-gradient(120deg,#8b5cf6,#5b21b6);border:1px solid #c4a7ff;color:#fff;text-decoration:none;font:700 12px inherit;box-shadow:0 8px 24px #0008;display:none;line-height:1.25;max-width:calc(100vw - 38px);white-space:nowrap";document.body.appendChild(el)}const n=count(items);el.textContent="🛒 Ver carrinho ("+n+")";el.style.display=n?"block":"none"};
const syncCounters=(items=read())=>document.querySelectorAll(".cart-add").forEach(button=>{const name=button.dataset.name||button.textContent.trim(),price=parsePrice(button.dataset.price),qty=items.find(x=>x.name===name&&x.price===price)?.qty||0;let row=button.closest(".cart-action-row");if(!row){row=document.createElement("span");row.className="cart-action-row";button.parentNode.insertBefore(row,button);row.appendChild(button);const badge=document.createElement("span");badge.className="cart-product-qty";badge.setAttribute("aria-live","polite");row.appendChild(badge)}const badge=row.querySelector(".cart-product-qty");badge.textContent=qty?String(qty):"";badge.hidden=!qty;badge.setAttribute("aria-label",qty?qty+" no carrinho":"")});
const style=document.createElement("style");style.textContent=".cart-action-row{display:flex;align-items:center;gap:8px;width:100%;margin-top:12px}.cart-action-row>.cart-add{flex:1;min-width:0;width:auto;margin-top:0}.cart-product-qty{flex:0 0 auto;display:inline-grid;place-items:center;min-width:34px;height:34px;padding:0 9px;border:1px solid #8ee8c0;border-radius:10px;background:linear-gradient(145deg,#174a3d,#173044);color:#a7f3d0;font:800 13px/1 inherit}.cart-product-qty[hidden]{display:none}@media(max-width:420px){.cart-action-row{gap:6px}.cart-product-qty{min-width:30px;height:32px}}";document.head.appendChild(style);
// Limpa ao sair para outro domínio, mas preserva o carrinho ao navegar/voltar dentro do site.
const EXIT_KEY="devitFarseCartExitPending";
let leavingSite=false;
const clearCartStorage=()=>{try{sessionStorage.removeItem(KEY);sessionStorage.removeItem(OLD_KEY);sessionStorage.removeItem(EXIT_KEY);}catch{}};
try{
  if(sessionStorage.getItem(EXIT_KEY)==="1")clearCartStorage();
}catch{}
document.addEventListener("click",event=>{
  const link=event.target instanceof Element?event.target.closest("a[href]"):null;
  if(!link||link.target==="_blank"||event.defaultPrevented)return;
  try{
    const destination=new URL(link.href,location.href);
    if(destination.origin!==location.origin){
      leavingSite=true;
      sessionStorage.setItem(EXIT_KEY,"1");
    }
  }catch{}
},true);
window.addEventListener("pageshow",event=>{
  if(event.persisted&&leavingSite){
    clearCartStorage();
    write([]);
    const page=document.querySelector("[data-cart-page]");
    if(page){
      const step=page.querySelector("[data-checkout-step]");
      if(step)step.hidden=true;
      const form=page.querySelector("[data-order-form]");
      if(form)form.reset();
      const cartItems=page.querySelector("[data-cart-items]");
      if(cartItems)cartItems.replaceChildren();
      const cartTotal=page.querySelector("[data-cart-total]");
      if(cartTotal)cartTotal.textContent=money(0);
      const cartEmpty=page.querySelector("[data-cart-empty]");
      if(cartEmpty)cartEmpty.hidden=false;
      const checkout=page.querySelector("[data-cart-checkout]");
      if(checkout)checkout.disabled=true;
    }
  }
});
const write=items=>{const clean=normalize(items);try{sessionStorage.setItem(KEY,JSON.stringify(clean));sessionStorage.setItem(OLD_KEY,JSON.stringify(clean))}catch{}document.querySelectorAll("[data-cart-count]").forEach(el=>el.textContent=count(clean));updateFloating(clean);syncCounters(clean);return clean};
const toast=name=>{let el=document.getElementById("cart-toast");if(!el){el=document.createElement("div");el.id="cart-toast";el.setAttribute("role","status");el.style.cssText="position:fixed;z-index:99999;top:82px;right:16px;max-width:min(360px,calc(100vw - 32px));padding:14px 18px;border:1px solid #a98aff;border-radius:14px;background:#211a31;color:#fff;box-shadow:0 12px 40px #0008;font:600 14px/1.5 inherit";document.body.appendChild(el)}el.textContent="✓ "+name+" foi adicionado ao carrinho!"};
let items=write(read());// Sem MutationObserver: a sincronização é feita ao adicionar/remover itens, evitando ciclos de mutação no Safari.
document.addEventListener("click",event=>{const b=event.target instanceof Element?event.target.closest(".cart-add"):null;if(!b)return;event.preventDefault();const name=(b.dataset.name||b.textContent||"Serviço").trim(),price=parsePrice(b.dataset.price);if(!name||price<=0){toast("Não foi possível identificar o preço deste item. Atualize a página e tente novamente.");return}const current=read(),found=current.find(x=>x.name===name&&x.price===price);if(found)found.qty=Math.min(99,found.qty+1);else current.push({name,price,qty:1});write(current);toast(name);b.classList.add("added");const original=b.dataset.originalLabel||b.textContent;b.dataset.originalLabel=original;b.textContent="Adicionado ✓";setTimeout(()=>{b.classList.remove("added");b.textContent=original},1300)});
const root=document.querySelector("[data-cart-page]");if(!root)return;
const list=root.querySelector("[data-cart-items]"),total=root.querySelector("[data-cart-total]"),empty=root.querySelector("[data-cart-empty]"),checkout=root.querySelector("[data-cart-checkout]");
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const draw=()=>{const a=read();list.innerHTML=a.map((x,i)=>'<article class="cart-line"><div><b>'+esc(x.name)+'</b><small>'+money(x.price)+' por unidade</small></div><div class="cart-controls"><button type="button" data-minus="'+i+'" aria-label="Diminuir">−</button><span>'+x.qty+'</span><button type="button" data-plus="'+i+'" aria-label="Aumentar">+</button><button type="button" data-remove="'+i+'" class="remove">Remover</button></div><strong>'+money(x.price*x.qty)+'</strong></article>').join("");total.textContent=money(a.reduce((sum,x)=>sum+x.price*x.qty,0));empty.hidden=a.length>0;checkout.disabled=!a.length;root.querySelectorAll("[data-cart-count]").forEach(el=>el.textContent=count(a))};
list.addEventListener("click",event=>{const b=event.target.closest("button");if(!b)return;const a=read(),i=Number(b.dataset.plus??b.dataset.minus??b.dataset.remove);if(!Number.isInteger(i)||!a[i])return;if(b.dataset.plus!==undefined)a[i].qty=Math.min(99,a[i].qty+1);else if(b.dataset.minus!==undefined){a[i].qty--;if(a[i].qty<=0)a.splice(i,1)}else a.splice(i,1);write(a);draw()});
checkout.addEventListener("click",()=>{const a=read();if(!a.length)return;const sum=a.reduce((s,x)=>s+x.price*x.qty,0),summary=a.map(x=>x.qty+"x "+x.name+" ("+money(x.price*x.qty)+")").join("\n");root.querySelector("[data-order-summary]").value=summary+"\nTotal estimado: "+money(sum);root.querySelector("[data-checkout-step]").hidden=false;root.querySelector("[data-checkout-step]").scrollIntoView({behavior:"smooth",block:"start"})});
const form=root.querySelector("[data-order-form]");form.addEventListener("submit",async event=>{event.preventDefault();if(!form.reportValidity())return;const a=read(),f=new FormData(form),sum=a.reduce((s,x)=>s+x.price*x.qty,0),lines=a.map(x=>x.qty+"x "+x.name+" - "+money(x.price*x.qty)).join("\n");const msg=["Olá! Vim pelo site Devit Farse e gostaria de conversar sobre esta solicitação de serviços.","","Nome: "+f.get("nome"),"E-mail: "+f.get("email"),"WhatsApp: "+f.get("telefone"),"Itens selecionados:",lines,"Total estimado: "+money(sum),"Detalhes: "+(f.get("detalhes")||"A combinar"),"","Entendo que este é um pedido de orçamento/contato, não um pagamento ou compra confirmada. Gostaria de alinhar escopo, prazo e condições diretamente com o desenvolvedor."].join("\n");const shareText="Enviar para o desenvolvedor no WhatsApp: (66) 99266-3303"+String.fromCharCode(10,10)+msg;
const showShareFallback=()=>{
  const step=root.querySelector("[data-checkout-step]");
  let panel=root.querySelector("[data-share-fallback]");
  if(!panel){
    panel=document.createElement("div");
    panel.dataset.shareFallback="";
    panel.className="cart-note full";
    panel.style.cssText="display:grid;gap:12px;margin-top:16px;padding:16px;border:1px solid #9872e766;border-radius:14px";
    const info=document.createElement("p");
    info.textContent="Este navegador não permite abrir o compartilhamento diretamente. Copie a mensagem e envie pelo WhatsApp para (66) 99266-3303.";
    const copy=document.createElement("button");
    copy.type="button";copy.className="btn primary";copy.textContent="Copiar solicitação";
    copy.addEventListener("click",async()=>{try{await navigator.clipboard.writeText(shareText);copy.textContent="Mensagem copiada ✓";}catch(error){const area=document.createElement("textarea");area.value=shareText;area.style.position="fixed";area.style.opacity="0";document.body.appendChild(area);area.select();try{document.execCommand("copy");copy.textContent="Mensagem copiada ✓";}catch(e){copy.textContent="Selecione e copie a mensagem acima";}area.remove();}});
    const message=document.createElement("textarea");
    message.readOnly=true;message.value=shareText;message.rows=8;message.style.cssText="width:100%;box-sizing:border-box;background:#0b0a13;color:#fff;border:1px solid #ffffff24;border-radius:10px;padding:12px";
    panel.append(info,message,copy);step.appendChild(panel);
  }
  panel.hidden=false;
};
if(typeof navigator.share==="function"){
  try{
    await navigator.share({title:"Solicitação Devit Farse",text:shareText});
    write([]);draw();
    const note=root.querySelector("[data-checkout-step]");
    const status=document.createElement("p");status.setAttribute("role","status");status.textContent="Compartilhamento concluído. O carrinho foi esvaziado.";note.appendChild(status);
  }catch(error){
    if(error&&error.name!=="AbortError")showShareFallback();
  }
}else{
  showShareFallback();
}});
draw();
})();