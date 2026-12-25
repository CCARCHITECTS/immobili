// Fa parlare le pagine dell'app con l'archivio comune: stesse chiamate db/user che l'app usa dentro Claude.
{const ver={},code={};let ora=null,pend=0;
const div=p=>{const i=p.lastIndexOf("/");return[p.slice(0,i),p.slice(i+1)]};
// 24/12/2026: per valutare gli acquisti Daniele ha scelto 800 €/m² di lavori (erano 600); nelle Occasioni 1.050 tutto compreso (erano 780). Si fa una volta sola e solo sui valori rimasti quelli vecchi.
async function lavori800(){const U="data/users/comune",L=U+"/lists/",le=r=>rp("leggi",{p_raccolta:r}),sc=async(r,d,x)=>{const e=await rp("scrivi",{p_raccolta:r,p_id:d.id,p_dati:x,p_v:d.v});if(e.conflitto)throw new Error("conflitto")};
 if((await le(L+"passaggi")).some(d=>d.id==="lavori800"))return;
 for(const d of await le(L+"scenari"))if(d.id==="mombasiglio60"&&d.dati.s?.costoMq===600)await sc(L+"scenari",d,{...d.dati,s:{...d.dati.s,costoMq:800}});
 for(const d of await le(U))if(d.id==="mombasiglio60"){const p=d.dati,v=(p.voci||[]).filter(x=>x.cat==="ristrutt"&&!x.sid&&Math.abs(x.importo-61195.68)<.02);if(v.length===1){const n=81594.24;p.ristrutt=Math.round((p.ristrutt-v[0].importo+n)*100)/100;v[0].importo=n;p.t=Date.now();await sc(U,d,p)}}
 for(const d of await le(L+"criteri"))if(d.id==="occasioni"&&d.dati.ipotesi){const i={...d.dati.ipotesi};let c=false;for(const k of["lavori","lavAff"])if(i[k]===780){i[k]=1050;c=true}if(c)await sc(L+"criteri",d,{...d.dati,ipotesi:i,t:Date.now()})}
 await rp("scrivi",{p_raccolta:L+"passaggi",p_id:"lavori800",p_dati:{fatto:new Date().toISOString()},p_v:null})}
// 24/12/2026, revisione dei calcoli: tasse della società da 24% a 27,9% (IRES più IRAP) solo dove c'era il vecchio valore proposto; le imposte del rogito già calcolate tornano a seguire il prezzo offerto. Una volta sola.
async function irap279(){const U="data/users/comune",L=U+"/lists/",le=r=>rp("leggi",{p_raccolta:r}),sc=async(r,d,x)=>{const e=await rp("scrivi",{p_raccolta:r,p_id:d.id,p_dati:x,p_v:d.v});if(e.conflitto)throw new Error("conflitto")};
 if((await le(L+"passaggi")).some(d=>d.id==="irap279"))return;
 for(const d of await le(L+"scenari"))if(d.dati.s?.acq==="societa"&&d.dati.s.aliq===24)await sc(L+"scenari",d,{...d.dati,s:{...d.dati.s,aliq:27.9}});
 for(const d of await le(U)){const p=d.dati,so=p.chi==="societa"||!p.chi&&/s\.?\s?r\.?\s?l/i.test(p.acquirente||"");if(!so)continue;let c=false;if(p.tasseV===24){p.tasseV=27.9;c=true}
  const v=(p.voci||[]).filter(x=>x.cat==="imposte"),z=(p.voci||[]).filter(x=>x.cat==="prezzo"),P=z.length===1&&!z[0].gid?+z[0].importo||0:0;
  if(["valutazione","offerta"].includes(p.stato)&&p.vend!=="impresa"&&P&&v.length===1&&!v[0].auto&&!v[0].gid&&!v[0].sid&&Math.abs(v[0].importo-Math.max(1000,P*.09)-100)<1){v[0].auto="imposte";p.chi="societa";c=true}
  if(c){p.t=Date.now();await sc(U,d,p)}}
 for(const d of await le(L+"criteri"))if(d.id==="occasioni"&&d.dati.ipotesi&&!d.dati.ipotesi.tasse)await sc(L+"criteri",d,{...d.dati,ipotesi:{...d.dati.ipotesi,tasse:27.9},t:Date.now()});
 await rp("scrivi",{p_raccolta:L+"passaggi",p_id:"irap279",p_dati:{fatto:new Date().toISOString()},p_v:null})}
// 25/12/2026: una scheda da segnare inagibile (riconosciuta dall'impronta del suo id), con il promemoria. Una volta sola.
async function inag1(){const U="data/users/comune",P=U+"/lists/passaggi",le=r=>rp("leggi",{p_raccolta:r}),im=async t=>[...new Uint8Array(await crypto.subtle.digest("SHA-256",new TextEncoder().encode(t)))].map(b=>b.toString(16).padStart(2,"0")).join("");
 if((await le(P)).some(d=>d.id==="inag1"))return;
 for(const d of await le(U)){if(await im(d.id)!=="1d727c633a0aa714268124f7dce566d80bad378ea435eacb952a8a973dc05c9d")continue;const p=d.dati;p.inag=true;(p.scad=p.scad||[]).push({id:"inag1",t:"Commercialista: la riduzione IMU per inagibilità è stata comunicata al Comune a nome della società? Vale anche per la TARI",d:"2027-01-29"});p.t=Date.now();
  const e=await rp("scrivi",{p_raccolta:U,p_id:d.id,p_dati:p,p_v:d.v});if(e.conflitto)throw new Error("conflitto")}
 await rp("scrivi",{p_raccolta:P,p_id:"inag1",p_dati:{fatto:new Date().toISOString()},p_v:null})}
const pronto=(async()=>{if(!token()){location.replace("index.html");return new Promise(()=>{})}
 const io=await rp("io");if(io.ruolo!=="socio"){location.replace("index.html");return new Promise(()=>{})}
 try{await lavori800()}catch(e){console.warn("lavori800",e.message)}
 try{await irap279()}catch(e){console.warn("irap279",e.message)}
 try{await inag1()}catch(e){console.warn("inag1",e.message)}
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
const mem={},BOZZA="invest-immo-corrente-v1";try{const b=localStorage.getItem(BOZZA);if(b){const j=JSON.parse(b);if(j.costoMq===600&&!localStorage.getItem("lavori800")){j.costoMq=800;localStorage.setItem(BOZZA,JSON.stringify(j))}localStorage.setItem("lavori800","1");mem[BOZZA]=JSON.stringify(j)}}catch(e){}
window.__mem={getItem:k=>k in mem?mem[k]:null,setItem:(k,v)=>{mem[k]=String(v);if(k===BOZZA)try{localStorage.setItem(k,mem[k])}catch(e){}},removeItem:k=>{delete mem[k]}};}
