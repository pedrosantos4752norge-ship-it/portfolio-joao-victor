import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.5/firebase-app.js";
import { getAuth,onAuthStateChanged,signInWithEmailAndPassword,signOut } from "https://www.gstatic.com/firebasejs/10.12.5/firebase-auth.js";
import { getFirestore,doc,getDoc,setDoc } from "https://www.gstatic.com/firebasejs/10.12.5/firebase-firestore.js";
import { firebaseConfig,isFirebaseConfigured } from "./firebase-config.js";
const $=id=>document.getElementById(id);const loginMessage=$("login-message"),catalogMessage=$("catalog-message"),profileMessage=$("profile-message");
let auth,db,profile={},catalog={};
function message(el,text,error=false){el.textContent=text;el.classList.toggle("error",error)}
function parse(id){try{return JSON.parse($(id).value)}catch(e){throw new Error("JSON inválido no campo "+id+". Revise vírgulas, aspas e colchetes.")}}
function fillCatalog(){["services","prices","courses","plans"].forEach(k=>$(k+"-json").value=JSON.stringify(catalog[k]||[],null,2))}
function fillProfile(){ $("brand-name").value=profile.brandName||"Studio Digital";$("hero-description").value=profile.heroDescription||"";$("brand-slogan").value=profile.slogan||"";$("public-email").value=profile.email||"";$("public-whatsapp").value=profile.whatsapp||"" }
async function loadContent(){const snap=await getDoc(doc(db,"siteContent","main"));const value=snap.exists()?snap.data():{};catalog=value.catalog||window.SITE_DATA||{};profile=value.profile||{};fillCatalog();fillProfile()}
function showDashboard(user){$("login-panel").hidden=true;$("dashboard").hidden=false;$("admin-user").textContent=user.email||"Conta autenticada"}
function showLogin(){$("login-panel").hidden=false;$("dashboard").hidden=true}
if(!isFirebaseConfigured){message(loginMessage,"Configuração pendente: preencha assets/js/firebase-config.js com os dados do seu app Web Firebase.",true);$("login-form").addEventListener("submit",e=>{e.preventDefault();message(loginMessage,"Configure o Firebase antes de entrar.",true)})}
else{
 const app=initializeApp(firebaseConfig);auth=getAuth(app);db=getFirestore(app);
 $("login-form").addEventListener("submit",async e=>{e.preventDefault();message(loginMessage,"Autenticando...");try{await signInWithEmailAndPassword(auth,$("login-email").value.trim(),$("login-password").value);message(loginMessage,"")}catch(err){message(loginMessage,"Não foi possível entrar. Confira o e-mail, a senha e se o usuário existe no Firebase Authentication.",true)}});
 onAuthStateChanged(auth,async user=>{if(user){showDashboard(user);try{await loadContent()}catch(err){message(catalogMessage,"Falha ao carregar dados. Verifique as regras do Firestore e o UID administrador.",true)}}else showLogin()});
 $("logout-button").addEventListener("click",()=>signOut(auth));
 $("catalog-form").addEventListener("submit",async e=>{e.preventDefault();try{const next={services:parse("services-json"),prices:parse("prices-json"),courses:parse("courses-json"),plans:parse("plans-json")};await setDoc(doc(db,"siteContent","main"),{catalog:next,updatedAt:new Date().toISOString()},{merge:true});catalog=next;message(catalogMessage,"Catálogo salvo! Atualize a página inicial para conferir.")}catch(err){message(catalogMessage,err.message||"Não foi possível salvar. Verifique as regras do Firestore.",true)}});
 $("profile-form").addEventListener("submit",async e=>{e.preventDefault();const next={brandName:$("brand-name").value.trim(),heroDescription:$("hero-description").value.trim(),slogan:$("brand-slogan").value.trim(),email:$("public-email").value.trim(),whatsapp:$("public-whatsapp").value.trim()};try{await setDoc(doc(db,"siteContent","main"),{profile:next,updatedAt:new Date().toISOString()},{merge:true});profile=next;message(profileMessage,"Identidade salva com sucesso!")}catch(err){message(profileMessage,"Não foi possível salvar. Confira as regras do Firestore e a autorização do administrador.",true)}});
}
$("reload-catalog").addEventListener("click",()=>loadContent().then(()=>message(catalogMessage,"Alterações descartadas.")).catch(()=>message(catalogMessage,"Não foi possível recarregar os dados.",true)));
document.querySelectorAll("[data-tab]").forEach(btn=>btn.addEventListener("click",()=>{document.querySelectorAll("[data-tab]").forEach(b=>b.classList.toggle("active",b===btn));$("catalog-form").hidden=btn.dataset.tab!=="catalog";$("profile-form").hidden=btn.dataset.tab!=="profile"}))
