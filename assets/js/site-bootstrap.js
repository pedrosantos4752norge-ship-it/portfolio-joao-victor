import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.5/firebase-app.js";
import { getFirestore, doc, getDoc } from "https://www.gstatic.com/firebasejs/10.12.5/firebase-firestore.js";
import { firebaseConfig, isFirebaseConfigured } from "./firebase-config.js";

async function start(){
  if(isFirebaseConfigured){
    try{
      const app=initializeApp(firebaseConfig);
      const db=getFirestore(app);
      const snap=await getDoc(doc(db,"siteContent","main"));
      if(snap.exists()){
        const remote=snap.data();
        if(remote.catalog) window.SITE_DATA={...window.SITE_DATA,...remote.catalog};
        if(remote.profile){
          const p=remote.profile;
          const lead=document.querySelector(".hero .lead"); if(lead&&p.heroDescription) lead.textContent=p.heroDescription;
          const slogan=document.querySelector(".brand-slogan"); if(slogan&&p.slogan) slogan.textContent=p.slogan;
          if(p.email){document.querySelectorAll('a[href^="mailto:"]').forEach(a=>{a.href="mailto:"+p.email});document.querySelectorAll(".contact-note").forEach(el=>el.textContent="✦ Atendimento pelo WhatsApp • E-mail: "+p.email)}
          if(p.whatsapp){const digits=p.whatsapp.replace(/\\D/g,"");document.querySelectorAll('a[href*="wa.me/"]').forEach(a=>a.href="https://wa.me/"+digits)}
          if(p.brandName){document.title=p.brandName+" | Tecnologia, criatividade e evolução";document.querySelectorAll(".brand > span:last-child").forEach(el=>{el.childNodes[0].textContent=p.brandName.toUpperCase()+" "})}
        }
      }
    }catch(err){console.warn("Firebase indisponível; usando conteúdo local.",err)}
  }
  const script=document.createElement("script");script.src="assets/js/main.js";document.body.appendChild(script);
}
start();
