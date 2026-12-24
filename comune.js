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
async function apriAllegato(id,tipo){const scarica=/xml|pkcs7/.test(tipo||""),w=scarica?null:window.open("","_blank");try{const a=await rp("allegato",{p_id:id});const b=Uint8Array.from(atob(a.b64),c=>c.charCodeAt(0));
 const u=URL.createObjectURL(new Blob([b],{type:/xml|pkcs7/.test(a.tipo)?"application/octet-stream":a.tipo}));if(w&&!/xml|pkcs7/.test(a.tipo))w.location=u;else{if(w)w.close();const l=document.createElement("a");l.href=u;l.download=a.nome;l.click()}}catch(e){if(w)w.close();alert(e.message)}}
// foto ridotte prima dell'invio: restano leggibili e pesano poco. PDF e XML passano come sono.
const b64=b=>new Promise((s,n)=>{const r=new FileReader();r.onload=()=>s(r.result.split(",")[1]);r.onerror=n;r.readAsDataURL(b)});
async function prepara(f){const est=/\.p7m$/i.test(f.name)?"application/pkcs7-mime":/\.xml$/i.test(f.name)?"application/xml":/\.pdf$/i.test(f.name)||f.type==="application/pdf"?"application/pdf":"";
 if(est){if(!f.size)throw new Error("«"+f.name+"» è vuoto.");if(f.size>7900000)throw new Error("«"+f.name+"» supera 7,9 MB.");return{nome:f.name,tipo:est,b64:await b64(f)}}
 let im;try{im=await createImageBitmap(f,{imageOrientation:"from-image"})}catch(e){throw new Error("Non riesco a leggere «"+f.name+"»: usa una foto JPG o PNG, un PDF o l'XML della fattura.")}
 const k=Math.min(1,2000/Math.max(im.width,im.height)),c=document.createElement("canvas");c.width=Math.round(im.width*k);c.height=Math.round(im.height*k);const x=c.getContext("2d");x.fillStyle="#fff";x.fillRect(0,0,c.width,c.height);x.drawImage(im,0,0,c.width,c.height);
 const b=await new Promise(s=>c.toBlob(s,"image/jpeg",.75));return{nome:f.name.replace(/\.\w+$/,"")+".jpg",tipo:"image/jpeg",b64:await b64(b)}}
const ACCETTA="image/*,application/pdf,.pdf,.xml,.p7m";
