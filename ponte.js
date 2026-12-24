// Fa parlare le pagine dell'app con l'archivio comune: stesse chiamate db/user che l'app usa dentro Claude.
{const ver={},code={};let ora=null,pend=0;
const div=p=>{const i=p.lastIndexOf("/");return[p.slice(0,i),p.slice(i+1)]};
const pronto=(async()=>{if(!token()){location.replace("index.html");return new Promise(()=>{})}
 const io=await rp("io");if(io.ruolo!=="socio"){location.replace("index.html");return new Promise(()=>{})}
 ora=(await rp("novita",{p_dopo:"infinity"})).ora;document.getElementById("chiSono").textContent=io.nome;return io})();
pronto.catch(e=>avviso(e.message+" ","Ricarica"));
function avviso(t,b){const e=document.getElementById("novita");e.innerHTML=`<span>${escH(t)}</span> <button type="button">${b}</button>`;e.hidden=false;e.querySelector("button").onclick=()=>location.reload()}
// una scrittura alla volta per documento, così la versione è sempre quella giusta
const inCoda=(k,f)=>{pend++;const p=(code[k]||Promise.resolve()).catch(()=>{}).then(f);code[k]=p;p.catch(()=>{}).then(()=>pend--);return p};
function doc(p){const [r,id]=div(p);return{
 async get(){const s=await collection(r).get();const d=s.docs.find(x=>x.id===id);if(!d&&!(p in ver))ver[p]=0;return{id,exists:!!d,data:()=>d&&d.data()}},
 set:o=>{const dati=JSON.parse(JSON.stringify(o));return inCoda(p,async()=>{await pronto;const x=await rp("scrivi",{p_raccolta:r,p_id:id,p_dati:dati,p_v:p in ver?ver[p]:null});
  if(x.conflitto){avviso(`${x.da||"Qualcun altro"} ha appena modificato gli stessi dati: la tua ultima modifica non è stata salvata.`,"Vedi la versione aggiornata");throw new Error("conflitto")}ver[p]=x.v})},
 delete:()=>inCoda(p,async()=>{await pronto;await rp("cancella",{p_raccolta:r,p_id:id});ver[p]=0})}}
function collection(r){return{doc:id=>doc(r+"/"+id),async get(){await pronto;const l=await rp("leggi",{p_raccolta:r});for(const d of l)ver[r+"/"+d.id]=d.v;
 return{docs:l.map(d=>({id:d.id,data:()=>d.dati})),metadata:{}}}}}
const db={doc,collection},user={id:async()=>{await pronto;return"comune"}};
window.claude={use:async n=>n==="db"?db:n==="user"?user:null};
async function novita(){if(!ora||document.hidden)return;try{const n=await rp("novita",{p_dopo:ora});if(n.nuovo)avviso(`${n.da||"Il controllo automatico"} ha aggiornato i dati.`,"Mostra le novità")}catch(e){}}
setInterval(novita,60000);document.addEventListener("visibilitychange",novita);
addEventListener("beforeunload",e=>{if(pend)e.preventDefault()});
// memoria del dispositivo: dentro l'archivio comune vale solo quello che c'è online
const mem={},BOZZA="invest-immo-corrente-v1";try{const b=localStorage.getItem(BOZZA);if(b)mem[BOZZA]=b}catch(e){}
window.__mem={getItem:k=>k in mem?mem[k]:null,setItem:(k,v)=>{mem[k]=String(v);if(k===BOZZA)try{localStorage.setItem(k,mem[k])}catch(e){}},removeItem:k=>{delete mem[k]}};}
