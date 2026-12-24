// Documenti di un immobile (solo soci): caricati da computer o telefono, tenuti nell'archivio privato.
// rif = "doc:<tipo>:<immobile>[,<immobile>…]": un documento può valere per più immobili senza essere caricato due volte.
{const $=i=>document.getElementById(i);
const TIPI=[["visura","Visura catastale"],["planimetria","Planimetria"],["rogito","Rogito"],["compromesso","Compromesso o proposta"],["contratto","Contratto di affitto"],["fattura","Fattura o ricevuta"],["condominio","Condominio"],["pratica","Pratica edilizia"],["ape","Certificato energetico"],["perizia","Perizia o stima"],["foto","Foto"],["altro","Altro"]];
const RIC=[["visura",/visura/],["planimetria",/planim|\bpln|piantin/],["compromesso",/compromess|preliminar|propost/],["rogito",/rogito|\batto\b|vendita/],["contratto",/locazion|contratt|affitt/],["fattura",/fattur|ricevut|scontrin|bonific/],["condominio",/condomin|millesim/],["pratica",/cila|scia|\bdia\b|permess|pratica|concession/],["ape",/\bape\b|energetic/],["perizia",/perizia|stima/]];
const indovina=f=>{const n=f.name.toLowerCase().replace(/[_.-]+/g," ");return(RIC.find(([,x])=>x.test(n))||[/\.(jpe?g|png|webp|heic|heif|gif|tiff?)$/i.test(f.name)?"foto":"altro"])[0]};
const leggiRif=r=>{const m=/^doc:(\w+):(.+)$/.exec(r);return m&&{tipo:m[1],ids:m[2].split(",")}};
let imm=null,lavoro="",occ=false;
$("docBox").innerHTML=`<p class="hint" style="margin:0 0 12px">Visure, planimetrie, contratti, foto: tutto quello che riguarda questo immobile. Li vedono solo i soci.</p>
<div class="dz" id="dz"><label class="btn pri2 dfile">Carica documenti<input type="file" id="dFile" multiple></label><label class="btn dfile" id="dFotoL">Scatta una foto<input type="file" id="dFoto" accept="image/*" capture="environment"></label><span class="note" id="dzT">oppure trascinali qui, anche più insieme</span></div>
<label class="chk" id="dInsL"><input type="checkbox" id="dIns"> <span></span></label>
<p class="note" id="dMsg" role="status"></p><div id="dLista"></div>`;
const parenti=()=>imm?imm.fratelli:[];
function disegna(){if(!imm)return;const g=parenti();$("dInsL").hidden=!g.length;$("dInsL").querySelector("span").textContent="Valgono anche per "+g.map(x=>x.nome).join(", ");
 const l=window.__file().map(f=>({...f,d:leggiRif(f.rif)})).filter(f=>f.d&&f.d.ids.some(i=>imm.ids.includes(i)));
 $("dMsg").textContent=lavoro;
 $("dLista").innerHTML=l.length?TIPI.map(([k,n])=>{const x=l.filter(f=>f.d.tipo===k||(k==="altro"&&!TIPI.some(t=>t[0]===f.d.tipo)));return x.length?`<h4 class="dg">${n}</h4>`+x.map(f=>{const al=f.d.ids.filter(i=>!imm.ids.includes(i)).map(i=>imm.nomi[i]).filter(Boolean);return `<div class="doc"><button type="button" class="dn" data-fa="${f.id}" data-t="${escH(f.tipo)}">${escH(f.nome)}</button><small>${[f.quando?new Date(f.quando).toLocaleDateString("it-IT",{timeZone:"Europe/Rome"}):"",f.peso?peso(f.peso):"",al.length?"anche per "+al.map(escH).join(", "):""].filter(Boolean).join(" · ")}</small><span class="da"><select class="sel" data-dt="${f.id}" aria-label="Tipo di ${escH(f.nome)}">${TIPI.map(t=>`<option value="${t[0]}"${t[0]===k?" selected":""}>${t[1]}</option>`).join("")}</select><button type="button" class="btn" data-ds="${f.id}">Scarica</button><button type="button" class="btn" data-dx="${f.id}">Elimina</button></span></div>`}).join(""):""}).join(""):'<p class="note">Nessun documento caricato.</p>'}
const peso=n=>n<1e6?Math.max(1,Math.round(n/1e3))+" KB":(n/1e6).toLocaleString("it-IT",{maximumFractionDigits:1})+" MB";
window.__documenti=()=>{imm=window.__docCtx||null;disegna()};window.__documenti();window.__docRidisegna=disegna;
async function carica(l){if(!l.length||occ||!imm)return;occ=true;const ids=[imm.id,...($("dIns").checked?parenti().map(x=>x.id):[])],err=[];let n=0;
 for(const [i,f] of l.entries()){try{const dove=l.length>1?` (${i+1} di ${l.length})`:"";await inviaFile(f,`doc:${indovina(f)}:${ids.join(",")}`,p=>{lavoro=`Carico «${f.name}»${dove}: ${p}%`;$("dMsg").textContent=lavoro});n++}catch(e){err.push(`«${f.name}»: ${e.message}`)}}
 lavoro=(n?n===1?"Documento salvato. Se il tipo non è giusto, cambialo qui sotto.":n+" documenti salvati. Se un tipo non è giusto, cambialo qui sotto.":"")+(err.length?" Non caricati: "+err.join(" "):"");occ=false;$("dIns").checked=false;await window.__fattCarica();disegna()}
for(const i of ["dFile","dFoto"])$(i).onchange=e=>{e.stopPropagation();const l=[...e.target.files];e.target.value="";carica(l)};
const box=$("docBox"),dz=$("dz");let dentro=0;const conFile=e=>[...(e.dataTransfer?.types||[])].includes("Files");
box.addEventListener("dragenter",e=>{if(conFile(e)){e.preventDefault();dentro++;dz.classList.add("su")}});box.addEventListener("dragleave",()=>{if(--dentro<=0){dentro=0;dz.classList.remove("su")}});
box.addEventListener("dragover",e=>{if(conFile(e))e.preventDefault()});box.addEventListener("drop",e=>{if(!conFile(e))return;e.preventDefault();dentro=0;dz.classList.remove("su");carica([...e.dataTransfer.files])});
for(const t of ["dragover","drop"])addEventListener(t,e=>{if(conFile(e))e.preventDefault()});
box.addEventListener("change",async e=>{const k=e.target.dataset.dt;if(!k)return;e.stopPropagation();const f=window.__file().find(x=>x.id===k),d=leggiRif(f.rif);try{await rp("documento_tipo",{p_id:k,p_rif:`doc:${e.target.value}:${d.ids.join(",")}`});lavoro="Tipo cambiato."}catch(x){lavoro=x.message}await window.__fattCarica();disegna()});
box.addEventListener("input",e=>{if(e.target.dataset.dt||e.target.id==="dIns"||e.target.type==="file")e.stopPropagation()});
box.addEventListener("click",async e=>{const s=e.target.closest("[data-ds]"),x=e.target.closest("[data-dx]");if(s)apriAllegato(s.dataset.ds,"",true);
 if(x){const f=window.__file().find(y=>y.id===x.dataset.dx),d=leggiRif(f.rif),al=d.ids.filter(i=>!imm.ids.includes(i)).map(i=>imm.nomi[i]).filter(Boolean);if(!confirm(`Elimino «${f.nome}»?${al.length?" Sparisce anche da "+al.join(", ")+".":""} Non si può recuperare.`))return;try{await rp("fattura_elimina",{p_id:f.id});lavoro="Documento eliminato."}catch(y){lavoro=y.message}await window.__fattCarica();disegna()}});}
