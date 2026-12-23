(()=>{"use strict";
const KEY="devitFarseCartV2",OLD_KEY="devitFarseCartV1",RETURN_REFRESH_KEY="devitFarseRefreshAfterWhatsApp";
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
// A limpeza do carrinho acontece somente quando a pessoa toca no link para abrir o WhatsApp.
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
const form=root.querySelector("[data-order-form]");
form.addEventListener("submit",event=>{
  event.preventDefault();
  if(!form.reportValidity())return;
  const a=read();
  if(!a.length){draw();return;}
  const f=new FormData(form);
  const sum=a.reduce((s,x)=>s+x.price*x.qty,0);
  const lines=a.map(x=>x.qty+"x "+x.name+" - "+money(x.price*x.qty)).join("\n");
  const msg=["Olá! Vim pelo site Devit Farse e gostaria de conversar sobre esta solicitação de serviços.","","Nome: "+f.get("nome"),"E-mail: "+f.get("email"),"WhatsApp: "+f.get("telefone"),"Itens selecionados:",lines,"Total estimado: "+money(sum),"Detalhes: "+(f.get("detalhes")||"A combinar"),"","Entendo que este é um pedido de orçamento/contato, não um pagamento ou compra confirmada. Gostaria de alinhar escopo, prazo e condições diretamente com o desenvolvedor."].join("\n");
  const url="https://wa.me/5566992663303?text="+encodeURIComponent(msg);
  let panel=root.querySelector("[data-whatsapp-ready]");
  if(!panel){
    panel=document.createElement("div");
    panel.dataset.whatsappReady="";
    panel.style.cssText="display:grid;gap:12px;margin-top:18px;padding:18px;border:1px solid #9872e766;border-radius:14px;background:#171525";
    const title=document.createElement("strong");
    title.textContent="Sua solicitação está pronta.";
    const info=document.createElement("p");
    info.textContent="Toque no botão abaixo para abrir o WhatsApp. Esta página ficará aberta para você voltar sem perder a tela.";
    info.style.margin="0";
    const link=document.createElement("a");
    link.href=url;
    link.target="_blank";
    link.rel="noopener noreferrer";
    link.className="btn primary";
    link.textContent="Abrir WhatsApp para enviar ↗";
    link.addEventListener("click",()=>{
      try{sessionStorage.setItem(RETURN_REFRESH_KEY,"1")}catch(error){}
      write([]);
      draw();
      panel.querySelector("p").textContent="O carrinho foi esvaziado. Se o WhatsApp abrir, volte para esta aba do site.";
    });
    const copy=document.createElement("button");
    copy.type="button";
    copy.className="btn ghost";
    copy.textContent="Copiar mensagem";
    copy.addEventListener("click",async()=>{
      try{await navigator.clipboard.writeText(msg);copy.textContent="Mensagem copiada ✓";}
      catch(error){
        const area=document.createElement("textarea");
        area.value=msg;area.readOnly=true;area.style.cssText="position:fixed;left:-9999px;top:0";
        document.body.appendChild(area);area.select();
        try{document.execCommand("copy");copy.textContent="Mensagem copiada ✓";}
        catch(e){copy.textContent="Não foi possível copiar automaticamente";}
        area.remove();
      }
    });
    panel.append(title,info,link,copy);
    root.querySelector("[data-checkout-step]").appendChild(panel);
  }
  panel.hidden=false;
  panel.scrollIntoView({behavior:"smooth",block:"center"});
});
const refreshAfterWhatsApp=()=>{
  try{
    if(sessionStorage.getItem(RETURN_REFRESH_KEY)==="1"){
      sessionStorage.removeItem(RETURN_REFRESH_KEY);
      window.location.reload();
      return true;
    }
  }catch(error){}
  return false;
};
window.addEventListener("pageshow",()=>{
  // Ao voltar do WhatsApp, recarrega uma única vez para recuperar a página.
  if(!refreshAfterWhatsApp())draw();
});
document.addEventListener("visibilitychange",()=>{
  if(!document.hidden)refreshAfterWhatsApp();
});
draw();
})();