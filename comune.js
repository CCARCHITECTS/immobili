// Collegamento all'archivio comune: solo indirizzo e chiave pubblica. I permessi li controlla l'archivio.
const ARCH=window.__ARCH||{url:"https://tlrkrigowgoqbdwgbqav.supabase.co",chiave:"sb_publishable_CWqL2sevmnqoeOuJuM-N4g_N6fma86e"};
const TK="immobili-accesso";
const token=()=>{try{return localStorage.getItem(TK)||""}catch(e){return""}};
const setToken=t=>{try{t?localStorage.setItem(TK,t):localStorage.removeItem(TK)}catch(e){}};
const ERR={ACCESSO:"Accesso scaduto: rientra con email e password.",NON_PERMESSO:"Non hai il permesso per questa operazione.",IMMOBILE_NON_TROVATO:"Questo immobile non è più nell'elenco.",DATA_NON_VALIDA:"La data non è valida.",TROPPI_FILE:"Puoi allegare al massimo 4 file."};
async function rpc(nome,dati={}){
 let r;const ab=new AbortController(),to=setTimeout(()=>ab.abort(),60000);
 try{r=await fetch(ARCH.url+"/rest/v1/rpc/immobili_"+nome,{method:"POST",signal:ab.signal,headers:{apikey:ARCH.chiave,"Content-Type":"application/json"},body:JSON.stringify(dati)})}
 catch(e){throw Object.assign(new Error("Connessione assente: controlla internet e riprova."),{rete:true})}finally{clearTimeout(to)}
 const t=await r.text();let j=null;try{j=t?JSON.parse(t):null}catch(e){}
 if(!r.ok){const c=j&&j.message;if(c==="ACCESSO"&&token()){setToken("");if(!/index\.html$|\/$/.test(location.pathname))location.replace("index.html")}
  throw Object.assign(new Error(ERR[c]||"Operazione non riuscita: riprova."),{codice:c})}
 return j}
const rp=(n,d={})=>rpc(n,{p_token:token(),...d});
async function esci(){try{await rp("esci")}catch(e){}try{for(const k of Object.keys(localStorage))if(/^(immobili|invest-immo|rendimento|occasioni)/.test(k))localStorage.removeItem(k);sessionStorage.clear()}catch(e){}location.replace("index.html")}
const escH=s=>String(s??"").replace(/[&<>"']/g,c=>"&#"+c.charCodeAt(0)+";");
const euro=n=>Number(n).toLocaleString("it-IT",{style:"currency",currency:"EUR",useGrouping:"always"});
const dataIt=s=>s?s.slice(8,10)+"/"+s.slice(5,7)+"/"+s.slice(0,4):"";
const CATS=[["ristrutt","Lavori, materiali e arredo"],["altreAcq","Altre spese (condominio, utenze, pratiche)"]];
const CATS_SOCI=[...CATS,["prezzo","Prezzo di acquisto"],["notaio","Notaio"],["imposte","Imposte"],["agenzia","Agenzia"]];
// i file grandi viaggiano a pezzi; nel browser si aprono solo foto e PDF, tutto il resto si scarica
const APRIBILI=/^(image\/(jpeg|png|webp)|application\/pdf)$/,PEZZO=3000000;
async function scaricaFile(id){const pz=[];let da=0,a;do{a=await rp("allegato",{p_id:id,p_da:da});const b=Uint8Array.from(atob(a.b64),c=>c.charCodeAt(0));pz.push(b);da+=b.length;if(!b.length)break}while(da<a.tot);return{nome:a.nome,tipo:a.tipo,pz}}
async function apriAllegato(id,tipo,salva){const w=!salva&&APRIBILI.test(tipo||"")?window.open("","_blank"):null;try{const a=await scaricaFile(id),si=w&&APRIBILI.test(a.tipo);
 const u=URL.createObjectURL(new Blob(a.pz,{type:si?a.tipo:"application/octet-stream"}));if(si)w.location=u;else{if(w)w.close();const l=document.createElement("a");l.href=u;l.download=a.nome;l.click()}}catch(e){if(w)w.close();alert(e.message)}}
async function inviaFile(f,rif,passo=()=>{}){let b=f,nome=f.name,tipo=/^[a-z]+\/[\w.+-]+$/.test(f.type)?f.type:/\.pdf$/i.test(nome)?"application/pdf":"application/octet-stream";if(!f.size)throw new Error("il file è vuoto.");
 if(/^image\//.test(tipo)&&f.size>1500000)try{b=await riduci(f,3000,.85);tipo="image/jpeg";nome=nome.replace(/\.\w+$/,"")+".jpg"}catch(e){}
 if(b.size>40000000)throw new Error("supera 40 MB.");
 const id=crypto.randomUUID(),tot=Math.ceil(b.size/PEZZO);for(let n=0;n<tot;n++){passo(Math.round(n/tot*100));await rp("documento_carica",{p_id:id,p_rif:rif,p_nome:nome,p_tipo:tipo,p_n:n,p_tot:tot,p_b64:await b64(b.slice(n*PEZZO,(n+1)*PEZZO))})}passo(100);return id}
// foto ridotte prima dell'invio: restano leggibili e pesano poco. PDF e XML passano come sono.
const b64=b=>new Promise((s,n)=>{const r=new FileReader();r.onload=()=>s(r.result.split(",")[1]);r.onerror=n;r.readAsDataURL(b)});
async function prepara(f){const est=/\.p7m$/i.test(f.name)?"application/pkcs7-mime":/\.xml$/i.test(f.name)?"application/xml":/\.pdf$/i.test(f.name)||f.type==="application/pdf"?"application/pdf":"";
 if(est){if(!f.size)throw new Error("«"+f.name+"» è vuoto.");if(f.size>7900000)throw new Error("«"+f.name+"» supera 7,9 MB.");return{nome:f.name,tipo:est,b64:await b64(f)}}
 let b;try{b=await riduci(f,2000,.75)}catch(e){throw new Error("Non riesco a leggere «"+f.name+"»: usa una foto JPG o PNG, un PDF o l'XML della fattura.")}
 return{nome:f.name.replace(/\.\w+$/,"")+".jpg",tipo:"image/jpeg",b64:await b64(b)}}
async function riduci(f,lato,q){const im=await createImageBitmap(f,{imageOrientation:"from-image"}),k=Math.min(1,lato/Math.max(im.width,im.height)),c=document.createElement("canvas");c.width=Math.round(im.width*k);c.height=Math.round(im.height*k);const x=c.getContext("2d");x.fillStyle="#fff";x.fillRect(0,0,c.width,c.height);x.drawImage(im,0,0,c.width,c.height);return new Promise((s,n)=>c.toBlob(b=>b?s(b):n(),"image/jpeg",q))}
// icona del sito sulla schermata del telefono
let installa=null;addEventListener("beforeinstallprompt",e=>{e.preventDefault();installa=e;document.querySelectorAll("[data-app]").forEach(appTel)});
function appTel(e){e.dataset.app="1";const ios=/iphone|ipad|ipod/i.test(navigator.userAgent)||navigator.platform==="MacIntel"&&navigator.maxTouchPoints>1;
 if(matchMedia("(display-mode: standalone)").matches||navigator.standalone||!matchMedia("(pointer: coarse)").matches){e.innerHTML="";return}
 e.innerHTML=installa?'<button type="button" class="btn">Metti l\'icona sul telefono</button>':`<details><summary>Metti l'icona sul telefono</summary><p class="note">${ios?"In Safari tocca Condividi (il quadrato con la freccia), poi «Aggiungi alla schermata Home». La prima volta che apri l'icona rientra con email e password.":"In Chrome tocca i tre puntini in alto, poi «Aggiungi a schermata Home» o «Installa app»."}</p></details>`;
 const b=e.querySelector("button");if(b)b.onclick=async()=>{const x=installa;installa=null;try{await x.prompt()}catch(q){}appTel(e)}}
const ACCETTA="image/*,application/pdf,.pdf,.xml,.p7m";
