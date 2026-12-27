const DB_KEY="hiveforge40k_v01";
const DEFAULT={
  schemaVersion:1, edition:"11th", faction:"tyranids",
  ruleset:{factionPack:"Tyranids v1.4",validFrom:"2026-12-09",pointsManual:"2026-12-09",eventCompanion:"v1.4"},
  catalog:[], lists:[], current:{id:crypto.randomUUID(),name:"Essaim Alpha",faction:"tyranids",format:2000,detachment:"",style:"Équilibré",environment:"tournament",units:[],createdAt:new Date().toISOString(),updatedAt:new Date().toISOString()},
  game:{round:1,score:0,objectives:0,notes:""}
};
let state=loadState();
function loadState(){try{return {...structuredClone(DEFAULT),...JSON.parse(localStorage.getItem(DB_KEY)||"{}")}}catch(e){return structuredClone(DEFAULT)}}
function persist(){localStorage.setItem(DB_KEY,JSON.stringify(state));}
function maxPoints(){return state.current.format==="custom"?2000:Number(state.current.format)||2000}
function total(){return state.current.units.reduce((n,u)=>n+(Number(u.points)||0),0)}
function esc(s){return String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}
function notify(msg){const el=document.createElement("div");el.textContent=msg;Object.assign(el.style,{position:"fixed",bottom:"18px",left:"50%",transform:"translateX(-50%)",background:"#30452c",border:"1px solid #6f934d",padding:"11px 16px",borderRadius:"12px",zIndex:20,boxShadow:"0 8px 30px #0008"});document.body.append(el);setTimeout(()=>el.remove(),2300)}
function render(){
 document.getElementById("armyName").value=state.current.name;
 document.getElementById("format").value=String(state.current.format);
 document.getElementById("style").value=state.current.style;
 document.getElementById("environment").value=state.current.environment;
 document.getElementById("detachment").value=state.current.detachment;
 document.getElementById("totalPoints").textContent=total();
 document.getElementById("pointsUsed").textContent=total()+" pts utilisés";
 document.getElementById("pointsMax").textContent="/ "+maxPoints()+" pts";
 document.getElementById("pointsBar").style.width=Math.min(100,total()/maxPoints()*100)+"%";
 document.getElementById("unitCount").textContent=state.current.units.length+" unités";
 document.getElementById("summaryUnits").textContent=state.current.units.length;
 document.getElementById("armyUnits").innerHTML=state.current.units.length?state.current.units.map((u,i)=>`<div class="unit"><div><strong>${esc(u.name)}</strong><small>${esc(u.note||"Entrée personnalisée")} • ${u.points} pts • ${u.verified?"Validée":"Test / non validée"}</small></div><div class="actions"><button class="btn ghost" data-edit="${i}">Modifier</button><button class="btn danger" data-remove="${i}">×</button></div></div>`).join(""):'Le catalogue officiel Tyranides est en cours de structuration.<br>Les unités ne seront activées qu’après vérification de leurs profils, coûts et statut compétitif.';
 document.getElementById("validity").textContent=state.current.units.some(u=>!u.verified)||!state.current.units.length?"Non validée tournoi":"Contrôles structurels uniquement";
 document.getElementById("validity").className="pill amber";
 renderLibrary();renderCatalog();
}
function renderLibrary(){const el=document.getElementById("savedLists");el.innerHTML=state.lists.length?state.lists.map((l,i)=>`<div class="unit"><div><strong>${esc(l.name)}</strong><small>${l.units.length} entrées • ${l.units.reduce((s,u)=>s+u.points,0)} pts • ${new Date(l.updatedAt).toLocaleDateString("fr-FR")}</small></div><div class="actions"><button class="btn secondary" data-load="${i}">Ouvrir</button><button class="btn ghost" data-del="${i}">Supprimer</button></div></div>`).join(""):'Aucune liste sauvegardée pour le moment.'}
function renderCatalog(){const q=(document.getElementById("catalogSearch")?.value||"").toLowerCase();const units=state.catalog.filter(u=>(u.name+" "+(u.keywords||[]).join(" ")).toLowerCase().includes(q));const el=document.getElementById("catalogList");if(!units.length){el.textContent="Aucune fiche officielle importée ou correspondant à la recherche.";return}el.innerHTML=units.map(u=>`<div class="unit"><div><strong>${esc(u.name)}</strong><small>${u.points??"?"} pts • ${esc(u.status||"pending")} ${u.isLegend?"• LEGENDS":" "}</small></div><span class="pill ${u.status==="verified"&&!u.isLegend?"green":"amber"}">${u.isLegend?"Bloquée — Legends":u.status==="verified"?"Validée":"À vérifier"}</span></div>`).join("")}
function saveCurrent(){state.current.name=document.getElementById("armyName").value.trim()||"Sans nom";state.current.updatedAt=new Date().toISOString();const i=state.lists.findIndex(l=>l.id===state.current.id);if(i>=0)state.lists[i]=structuredClone(state.current);else state.lists.unshift(structuredClone(state.current));persist();render();notify("Liste sauvegardée sur cet appareil.");}
function exportCurrent(){saveCurrent();const blob=new Blob([JSON.stringify({app:"HiveForge40K",schemaVersion:1,edition:state.edition||"11th",ruleset:state.ruleset,list:state.current},null,2)],{type:"application/json"});download(blob,(state.current.name||"hiveforge-list").replace(/[^a-z0-9-_]/gi,"_")+".json")}
function download(blob,name){const a=document.createElement("a");a.href=URL.createObjectURL(blob);a.download=name;a.click();URL.revokeObjectURL(a.href)}
function addCustom(){const name=prompt("Nom de l'entrée de test (elle ne sera PAS légale en tournoi)");if(!name)return;const pts=Number(prompt("Coût en points (indicatif uniquement)", "0"));if(!Number.isFinite(pts)||pts<0)return notify("Coût invalide.");state.current.units.push({id:crypto.randomUUID(),name,points:pts,verified:false,isLegend:false,note:"Entrée personnalisée — test uniquement"});persist();render();notify("Entrée ajoutée en mode test, non compétitive.");}
function template(){return {schemaVersion:1,edition:"11th",faction:"tyranids",source:{name:"",url:"",version:"",validFrom:""},units:[{id:"tyr-unit-example",name:"NOM UNITÉ",points:null,status:"pending",isLegend:false,keywords:[],roleTags:[],profiles:[],weapons:[],abilities:[],options:[],restrictions:[],sourceRefs:[]}],detachments:[]}}
function importCatalog(obj){if(!obj||!Array.isArray(obj.units))throw Error("Le JSON doit contenir un tableau units.");const cleaned=obj.units.filter(u=>u&&u.name&&!u.isLegend&&u.status==="verified"&&Number.isFinite(Number(u.points))&&u.points>=0);state.catalog=cleaned.map(u=>({...u,isLegend:false}));state.ruleset={...state.ruleset,importedSource:obj.source||null};persist();render();notify(cleaned.length+" unité(s) validée(s) importée(s). Les Legends ont été écartées.");}
function importList(obj){const l=obj.list||obj;if(!l||!Array.isArray(l.units))throw Error("Format de liste non reconnu.");const units=l.units.filter(u=>!u.isLegend).map(u=>({...u,isLegend:false,verified:false}));state.current={...state.current,...l,units,id:crypto.randomUUID(),updatedAt:new Date().toISOString()};persist();render();notify("Liste importée. Validation compétitive à refaire.");}
document.querySelectorAll(".tab").forEach(b=>b.addEventListener("click",()=>{document.querySelectorAll(".tab").forEach(x=>x.classList.toggle("active",x===b));document.querySelectorAll(".view").forEach(x=>x.classList.add("hidden"));document.getElementById("view-"+b.dataset.tab).classList.remove("hidden")}));
["armyName","format","style","environment","detachment"].forEach(id=>document.getElementById(id).addEventListener("change",e=>{const key={armyName:"name",format:"format",style:"style",environment:"environment",detachment:"detachment"}[id];state.current[key]=id==="format"?(e.target.value==="custom"?"custom":Number(e.target.value)):e.target.value;persist();render()}));
document.getElementById("newListBtn").onclick=()=>{state.current={...structuredClone(DEFAULT.current),id:crypto.randomUUID(),name:"Nouvel essaim",units:[]};persist();render();notify("Nouvelle liste prête.")};
document.getElementById("saveListBtn").onclick=saveCurrent;
document.getElementById("exportBtn").onclick=exportCurrent;
document.getElementById("addCustomBtn").onclick=addCustom;
document.getElementById("armyUnits").addEventListener("click",e=>{const r=e.target.dataset.remove,ed=e.target.dataset.edit;if(r!==undefined){state.current.units.splice(Number(r),1);persist();render()}if(ed!==undefined){const u=state.current.units[Number(ed)];const name=prompt("Nom",u.name);if(name!==null)u.name=name;const p=prompt("Points",u.points);if(p!==null&&Number.isFinite(Number(p)))u.points=Number(p);persist();render()}});
document.getElementById("savedLists").addEventListener("click",e=>{if(e.target.dataset.load!==undefined){state.current=structuredClone(state.lists[Number(e.target.dataset.load)]);persist();render();document.querySelector('[data-tab="builder"]').click()}if(e.target.dataset.del!==undefined){state.lists.splice(Number(e.target.dataset.del),1);persist();render()}});
document.getElementById("catalogSearch").addEventListener("input",renderCatalog);
document.getElementById("catalogFile").addEventListener("change",e=>{document.getElementById("loadCatalogBtn").dataset.file=e.target.files[0]?"ready":""});
document.getElementById("loadCatalogBtn").onclick=async()=>{const f=document.getElementById("catalogFile").files[0];if(!f)return notify("Choisis un fichier JSON.");try{importCatalog(JSON.parse(await f.text()))}catch(e){alert("Import impossible : "+e.message)}};
document.getElementById("downloadTemplate").onclick=()=>download(new Blob([JSON.stringify(template(),null,2)],{type:"application/json"}),"hiveforge-catalog-template.json");
document.getElementById("exportBtn").onclick=exportCurrent;
document.getElementById("importBtn").onclick=()=>document.getElementById("listFile").click();
document.getElementById("listFile").onchange=async e=>{const f=e.target.files[0];if(!f)return;try{importList(JSON.parse(await f.text()))}catch(err){alert("Import impossible : "+err.message)}e.target.value=""};
document.getElementById("generatePlan").onclick=()=>{const m=document.getElementById("mission").value||"mission non renseignée",d=document.getElementById("deployment").value||"déploiement non renseigné",o=document.getElementById("opponent").value||"adversaire non renseigné";document.getElementById("planOutput").textContent=`Brief enregistré : ${m} • ${d} • ${o}. Le plan tactique personnalisé sera activé lorsque les règles de détachement, les fiches d'unités et le paquet de missions seront intégrés. Pour l'instant, aucun conseil spécifique n'est simulé.`};
document.getElementById("addObjective").onclick=()=>{state.game.objectives++;document.getElementById("objDone").textContent=state.game.objectives;persist()};
document.getElementById("round").onchange=e=>{state.game.round=Number(e.target.value);persist()};
document.getElementById("score").onchange=e=>{state.game.score=Number(e.target.value);persist()};
document.getElementById("gameNotes").onchange=e=>{state.game.notes=e.target.value;persist()};
document.getElementById("resetBtn").onclick=()=>{if(confirm("Effacer les listes et données locales de HiveForge sur cet appareil ?")){localStorage.removeItem(DB_KEY);state=structuredClone(DEFAULT);render();notify("Données locales réinitialisées.")}};
render();
if("serviceWorker" in navigator)window.addEventListener("load",()=>navigator.serviceWorker.register("./sw.js").catch(()=>{}));
let deferredPrompt;window.addEventListener("beforeinstallprompt",e=>{e.preventDefault();deferredPrompt=e;const b=document.getElementById("installBtn");b.hidden=false;b.onclick=async()=>{deferredPrompt.prompt();deferredPrompt=null;b.hidden=true}});
