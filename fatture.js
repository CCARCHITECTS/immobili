// Fatture allegate a ogni voce di costo (.fatt[data-rif]) e a ogni operazione salvata (.fscen[data-scen]).
{let file=[],spazio=0;const aperti=new Set();
const CS=[["prezzo","Acquisto"],["notaio","Notaio"],["imposte","Imposte"],["agenzia","Agenzia"],["ristrutt","Lavori"],["altreAcq","Altre spese"]];
function disegna(){
 for(const e of document.querySelectorAll(".fscen[data-scen]")){const id=e.dataset.scen;e.hidden=!aperti.has(id);if(!e.hidden&&!e.innerHTML)e.innerHTML=CS.map(([k,l])=>`<div><b>${l}</b><div class="fatt" data-rif="scen:${escH(id)}:${k}"></div></div>`).join("")}
 for(const e of document.querySelectorAll(".fatt[data-rif]")){if(e.dataset.occ)continue;e.innerHTML=file.filter(f=>f.rif===e.dataset.rif).map(f=>`<span><button type="button" data-fa="${f.id}" data-t="${f.tipo}" title="${escH(f.nome)}">${escH(f.nome)}</button><button type="button" data-fx="${f.id}" aria-label="Elimina ${escH(f.nome)}">×</button></span>`).join("")+`<label>${e.dataset.n||"+ Fattura"}<input type="file" multiple accept="${ACCETTA}"></label>`}
 const s=document.getElementById("spazio");if(s)s.textContent=`Fatture e documenti occupano ${(spazio/1e6).toLocaleString("it-IT",{maximumFractionDigits:1})} MB.`+(spazio>2e9?" Lo spazio comincia a essere molto: conviene decidere come proseguire prima di superare gli 8 GB dell'archivio.":"")}
async function carica(){try{const r=await rp("fatture");file=r.file;spazio=r.spazio;disegna();window.__docRidisegna?.()}catch(e){}}
window.__file=()=>file;window.__fattCarica=carica;
window.__fatture=disegna;window.__fattScen=id=>{aperti.has(id)?aperti.delete(id):aperti.add(id);disegna()};
new MutationObserver(()=>disegna()).observe(document.getElementById("i_scen"),{childList:true});
document.addEventListener("change",async e=>{const b=e.target.closest?.(".fatt[data-rif]");if(!b||e.target.type!=="file")return;e.stopPropagation();const l=[...e.target.files],rif=b.dataset.rif,sp=rif.startsWith("spesa:")?rif.slice(6):null;
 b.dataset.occ="1";b.textContent="Caricamento…";const err=[];for(const f of l){try{const x=await prepara(f);await rp("fattura_aggiungi",{p_id:crypto.randomUUID(),p_spesa:sp,p_rif:sp?null:rif,p_nome:x.nome,p_tipo:x.tipo,p_b64:x.b64})}catch(y){err.push(f.name+": "+y.message)}}
 delete b.dataset.occ;await carica();disegna();if(err.length)alert("Non caricate:\n"+err.join("\n"))},true);
document.addEventListener("click",async e=>{const a=e.target.closest("[data-fa]"),x=e.target.closest("[data-fx]");if(a)apriAllegato(a.dataset.fa,a.dataset.t);
 if(x&&confirm("Elimino questo documento? Non si può recuperare.")){try{await rp("fattura_elimina",{p_id:x.dataset.fx})}catch(y){alert(y.message)}carica()}});
window.claude.use("user").then(u=>u.id()).then(carica);}
