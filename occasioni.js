// Sezione «Occasioni sotto mercato»: disegna dentro <div class="view" data-view="occasioni" id="vOcc">.
// Dati: db occasioni/<id> e occasioni_stato/ultima (ricerca automatica), data/users/<id>/lists/annunci e /scelte (utente).
document.getElementById("vOcc").innerHTML=`<style>
#vOcc [hidden]{display:none!important}
#vOcc .oc-top{display:grid;align-items:end;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:12px 16px;margin:16px 0}
#vOcc .oc-list{display:grid;gap:14px;margin-top:16px}
#vOcc .oc{border:1px solid var(--line);border-radius:14px;padding:16px;display:grid;grid-template-columns:minmax(0,1fr) minmax(0,340px);gap:14px 24px;background:var(--bg)}
#vOcc .oc h3{margin:0 0 4px;font:600 19px/1.25 "Space Grotesk",Inter,sans-serif}
#vOcc .oc p{margin:4px 0;font-size:15px}
#vOcc .oc .tags{display:flex;flex-wrap:wrap;gap:6px;margin:8px 0}
#vOcc .tag{border-radius:999px;padding:3px 10px;font-size:13px;background:var(--mist)}
#vOcc .tag.w{background:light-dark(#fff4e0,#2a1d06);color:light-dark(#7a4a00,#ffc46b)}
#vOcc .oc dl{display:grid;grid-template-columns:1fr auto;gap:4px 12px;margin:0;font-size:14px}
#vOcc .oc dt{color:var(--mute)}#vOcc .oc dd{margin:0;text-align:right;font-variant-numeric:tabular-nums;white-space:nowrap}
#vOcc .oc .hero{font:600 34px/1 "Space Grotesk",Inter,sans-serif;color:var(--gd);white-space:nowrap}
#vOcc .oc .hero.no{color:var(--red)}#vOcc .oc .hero.nd{color:var(--mute);font-size:20px}
#vOcc .ver{font:600 24px/1.15 "Space Grotesk",Inter,sans-serif}#vOcc .ver.ok{color:var(--gd)}#vOcc .ver.no{color:var(--red)}#vOcc .ver.nd{color:var(--mute)}#vOcc .oc dt.gr{color:var(--ink);font-weight:600;margin-top:8px}
#vOcc .oc.via{opacity:.55}
#vOcc .oc a{color:var(--gd)}
#vOcc select,#vOcc .oc-in{width:100%;min-height:44px;border:1px solid var(--line);border-radius:10px;background:var(--field);color:var(--ink);font:500 16px Inter,sans-serif;padding:8px 12px;margin-top:4px}
#vOcc select:focus-visible,#vOcc .oc-in:focus-visible{outline:3px solid var(--g);outline-offset:2px}
@media(max-width:700px){#vOcc .oc{grid-template-columns:minmax(0,1fr)}}
</style>
<section class="band"><div class="wrap">
 <h2 style="font-size:28px;margin-bottom:6px">Occasioni sotto mercato</h2>
 <p class="sub">Immobili in vendita nei comuni che hai scelto: per ognuno ti dico se conviene rivenderlo com'è, ristrutturarlo e venderlo, affittarlo o lasciarlo stare, e il prezzo da non superare. In cima quelli con più margine. «Da guardare» mostra quelli che rispettano i tuoi criteri e possono essere un affare.</p>
 <p class="note" id="ocStato">Caricamento…</p>
 <div class="bar" id="ocFiltri" role="toolbar" aria-label="Filtra le occasioni"></div>
 <label for="ocCom" id="ocComL" style="display:block;max-width:280px;margin-top:10px">Comune<select id="ocCom"></select></label>
 <p class="note" style="margin-top:10px"><button class="btn" type="button" id="ocVai">Modifica i criteri di ricerca</button></p>
 <div class="oc-list" id="ocList"></div>
</div></section>
<section class="band" style="padding-top:0"><div class="wrap">
 <h2 id="ocCritT" tabindex="-1">Criteri di ricerca</h2>
 <p class="note">Dimmi qui cosa cercare. L'elenco si aggiorna subito e i controlli automatici, cinque al giorno, usano questi criteri.</p>
 <form id="ocCrit" autocomplete="off"><div style="margin-top:16px"><label for="cr_com">Comuni in cui cercare</label>
  <div class="bar" id="cr_coms" role="group" aria-label="Comuni scelti" style="margin:6px 0"></div>
  <div class="bar"><input class="oc-in" id="cr_com" list="cr_coml" maxlength="60" placeholder="Per esempio: Moncalieri" style="flex:1;max-width:320px;margin-top:0"><button class="btn" type="button" id="cr_comAdd">Aggiungi comune</button></div><datalist id="cr_coml"></datalist>
  <p class="note" id="cr_comMsg" role="status"></p></div><div class="oc-top">
  <label for="cr_budget">Prezzo massimo (€)<input class="oc-in" id="cr_budget" data-c="budget" inputmode="decimal" placeholder="Nessun limite"></label>
  <label for="cr_mqMin">Metri quadri, minimo<input class="oc-in" id="cr_mqMin" data-c="mqMin" inputmode="decimal" placeholder="Nessun limite"></label>
  <label for="cr_mqMax">Metri quadri, massimo<input class="oc-in" id="cr_mqMax" data-c="mqMax" inputmode="decimal" placeholder="Nessun limite"></label>
  <label for="cr_fonti">Cosa cercare<select id="cr_fonti" data-c="fonti"><option value="tutto">Aste e annunci</option><option value="asta">Solo aste</option><option value="annuncio">Solo annunci</option></select></label>
  <label for="cr_stato">Stato dell'immobile<select id="cr_stato" data-c="stato"><option value="">Qualsiasi</option><option value="da ristrutturare">Da ristrutturare</option><option value="abitabile">Abitabile</option></select></label>
 </div>
 <label class="chk" for="cr_liberi"><input type="checkbox" id="cr_liberi" data-c="soloLiberi"> Escludi gli immobili occupati</label>
 <p class="note" id="cr_soglie"></p><details id="cr_zd"><summary id="cr_zt">Zone: tutta Torino</summary><div class="bar" id="cr_zone" role="group" aria-label="Zone di Torino" style="margin-top:8px"></div></details>
 <label for="cr_testo" style="margin-top:14px">Altre istruzioni a parole<textarea class="oc-in" id="cr_testo" data-c="testo" rows="3" maxlength="1500" placeholder="Per esempio: solo con ascensore, niente piani terra"></textarea></label></form>
 <p class="note" id="cr_msg" role="status"></p><p class="note" id="cr_risp"></p>
</div></section>
<section class="band" style="background:var(--mist)"><div class="wrap">
 <h2>Le tue ipotesi</h2>
 <p class="note">Cambia questi numeri e il consiglio si ricalcola per tutti gli immobili. Le due soglie, resa minima dell'affitto e guadagno minimo della vendita, stanno in <a href="#impostazioni">Impostazioni</a>.</p>
 <div class="oc-top" id="ocPar"></div>
 <h2 style="margin-top:28px">Valuta un annuncio</h2>
 <p class="note">Vale per qualsiasi offerta: portale, agenzia, asta o passaparola. Copia il testo dell'annuncio e incollalo qui: riempio io i campi, tu controlli.</p>
 <label for="ocTesto">Testo dell'annuncio<textarea class="oc-in" id="ocTesto" rows="4" maxlength="6000" placeholder="Per esempio: Trilocale via Nizza 200, 75 m², terzo piano senza ascensore, da ristrutturare, 98.000 €"></textarea></label>
 <p class="note" id="ocLetto" role="status"></p>
 <form id="ocForm" autocomplete="off"><div class="oc-top">
  <label for="ocInd">Indirizzo<input class="oc-in" id="ocInd" maxlength="120" required></label>
  <label for="ocComune">Comune<select id="ocComune"></select></label>
  <label for="ocZona" id="ocZonaL">Zona di Torino<select id="ocZona"></select></label>
  <label for="ocMq">Metri quadri<input class="oc-in" id="ocMq" inputmode="decimal" required></label>
  <label for="ocPrezzo">Prezzo richiesto (€)<input class="oc-in" id="ocPrezzo" inputmode="decimal" required></label>
  <label for="ocStatoI">Com'è adesso<select id="ocStatoI"><option value="">Non so</option><option value="da ristrutturare">Da ristrutturare</option><option value="stato discreto">Discreto</option><option value="abitabile">Buono, abitabile</option></select></label>
  <label for="ocOcc">Occupato?<select id="ocOcc"><option value="">Non so</option><option>Libero</option><option>Occupato</option></select></label>
  <label for="ocLink">Link (facoltativo)<input class="oc-in" id="ocLink" inputmode="url" maxlength="500"></label>
 </div><div id="ocEsito" aria-live="polite"></div><button class="btn" type="submit">Aggiungi all'elenco</button> <span class="note" id="ocMsg" role="status"></span></form>
 <details><summary>Come sono fatti i calcoli</summary>
  <p><b>Valore di rivendita</b> = prezzo al m² di un ristrutturato nella zona × metri quadri: «prudente» usa il minimo della forbice, «centrale» il valore di mezzo.<br>
  <b>Sotto mercato</b> = quanto il prezzo è più basso del valore di mezzo di una casa da ristrutturare nella stessa zona.<br>
  <b>Costo totale</b> = prezzo + imposta di registro + spese fisse + lavori + arretrati condominiali noti.<br>
  <b>Guadagno</b> = valore di rivendita − spese di vendita − costo totale, meno le tasse della società (IRES 24% più IRAP 3,9%, stima da confermare con il commercialista).<br>
  <b>Rivenderlo com'è</b> = prezzo più basso di una casa da ristrutturare nella zona, tolti i difetti scritti nella scheda (cattivo stato 15%, senza ascensore 8 o 15%, piano basso 10%, infiltrazioni 5%), 900 € di documenti e 180 € al mese. Sono riduzioni scelte da noi.<br>
  <b>Lavori per affittare</b> = 150 € al m² se la fonte dice che è in buono stato, l'ipotesi «stato discreto» se dice discreto, altrimenti tutto da rifare.<br>
  <b>Quanto è affidabile</b>: a Torino servono in media 103 giorni per vendere (Tecnocasa, gennaio 2026); in Italia si chiude all'8% in meno del prezzo richiesto e in circa 5 mesi (Banca d'Italia, terzo trimestre 2026). I prezzi di Torino sono saliti dell'8,5% in un anno (secondo trimestre 2026): qui non conto altri aumenti.<br>
  <b>Affitto stimato</b> = canone medio richiesto nella zona (per Torino: Immobiliare.it, novembre 2026, e 1.600 annunci di caasa.it, 27/12/2026) × metri quadri, corretto per la grandezza della casa, tolto lo sconto. Altre fonti danno canoni molto più bassi: verifica sempre con annunci simili.<br>
  <b>Resa dell'affitto</b> = (affitto incassato − tasse − costi annui a tuo carico) ÷ investimento (prezzo, registro, spese fisse, arretrati, lavori per affittare).<br>
  <b>Compralo solo sotto</b> = il prezzo più alto che ti lascia il guadagno o la resa che vuoi, con la strada migliore delle tre.<br>
  Nelle aste il prezzo mostrato è l'<b>offerta minima</b>: quasi sempre si aggiudica a di più, quindi guarda il prezzo massimo. I prezzi di zona sono gli stessi delle altre sezioni dell'app. Prima di comprare servono sopralluogo e lettura della perizia.</p>
  <p id="ocValori"></p><p id="ocFonte"></p></details>
</div></section>`;
{const localStorage=window.__mem;
const $=i=>document.getElementById(i),esc=s=>String(s??"").replace(/[&<>"']/g,c=>"&#"+c.charCodeAt(0)+";");
const num=s=>{s=String(s).replace(/[€%\s]/g,"");if(s.includes(","))s=s.replace(/\./g,"").replace(",",".");else if(/^\d{1,3}(\.\d{3})+$/.test(s))s=s.replace(/\./g,"");const n=parseFloat(s);return isFinite(n)&&n>=0?n:0};
const eur=n=>Math.round(n).toLocaleString("it-IT",{useGrouping:"always"})+" €",pc=n=>Math.round(n)+"%",pc1=n=>n.toLocaleString("it-IT",{minimumFractionDigits:1,maximumFractionDigits:1})+"%";
const oggi=()=>{const d=new Date();return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0")};
const giorno=s=>/^\d{4}-\d\d-\d\d/.test(s||"")?s.slice(8,10)+"/"+s.slice(5,7)+"/"+s.slice(0,4):"";
// stessi prezzi di zona delle altre sezioni: nome, ristrutturato min-max, da ristrutturare min-max (€/m²)
const Z=[["Centro storico (Quadrilatero, via Roma, piazza Castello)",3800,4420,2800,3300],["Cittadella e Centro ovest",3600,4300,3100,3400],["Crocetta",3120,3770,2500,2800],["Cit Turin",3060,3350,2400,2800],["Borgo Po, Gran Madre, Crimea, Cavoretto",3200,4200,2500,3000],["Precollina, Madonna del Pilone, Sassi",2600,3050,2000,2400],["San Salvario",2350,3200,2000,2200],["Vanchiglia, Vanchiglietta",2500,3120,1800,2200],["San Donato",2200,2500,1500,1800],["Campidoglio",2100,3100,1500,2200],["Borgo San Paolo, Cenisia",2000,2600,1500,1800],["Pozzo Strada, Parella",2000,2400,1600,1850],["Santa Rita, Mirafiori Nord",2000,2460,1500,1800],["Lingotto, Nizza Millefonti",2070,2270,1500,1900],["Mirafiori Sud",1500,1810,1100,1400],["Aurora",1700,2200,1100,1500],["Barriera di Milano, Regio Parco, Rebaudengo",1400,1730,900,1200],["Borgo Vittoria, Madonna di Campagna, Lucento, Vallette",1400,1800,1000,1300],["Falchera, Barca, Bertolla",1200,1500,800,1100]];
// valori degli altri comuni, letti da occasioni_stato/ultima.comuni: {nome:{ris:[min,max],dar:[min,max],can,fonte,data}}
const COM={},nc=x=>String(x||"Torino").trim().toLowerCase(),valC=n=>{const k=Object.keys(COM).find(k=>nc(k)===nc(n)),v=k&&COM[k];return v&&[v.ris?.[0],v.ris?.[1],v.dar?.[0],v.dar?.[1],v.can].every(x=>typeof x==="number"&&x>0)&&v.fonte&&v.data?v:null};
// canoni richiesti, €/m² al mese: il più basso fra Immobiliare.it (nov. 2026) e la metà degli annunci di caasa.it (27/12/2026), nello stesso ordine di Z
const CAN=[16.7,16.91,13.71,12.45,13.6,11.98,14.35,12.5,12.45,12.2,11.97,10.5,10.5,11.02,10.03,11.39,10.4,9.5,8.89];
// soglie comuni a tutta l'app, dalla sezione Impostazioni
const SO={sogliaA:5,sogliaV:20},leggiSO=v=>{for(const k in SO)if(typeof v?.[k]==="number")SO[k]=v[k]};
const soLocali=()=>{try{leggiSO(JSON.parse(localStorage.getItem("immobili-impostazioni-v1")||"null"))}catch(e){}};soLocali();
const PAR=[["lavori","Lavori, tutto compreso (€ al m²)",1050],["registro","Imposta di registro (%)",9],["fisse","Spese fisse di acquisto (€)",4000],["vendita","Spese di vendita (%)",4],["lavAff","Lavori per affittare, da rifare (€ al m²)",1050],["lavL","Lavori per affittare, stato discreto (€ al m²)",590],["mesiO","Mesi per rivenderlo com'è",6],["scCan","Sconto sul canone richiesto (%)",15],["sfitto","Mesi senza inquilino all'anno",1],["gest","Costi annui a tuo carico (€ al m²)",25],["tasse","Tasse della società (%), 0 = prima delle tasse",27.9]];
const K="occasioni-ipotesi-v1";let par={};try{par=JSON.parse(localStorage.getItem(K)||"{}")||{}}catch(e){}
for(const [k,,v] of PAR)if(typeof par[k]!=="number")par[k]=v;
if(par.riv!=="centrale")par.riv="prudente";
const C0={budget:0,mqMin:0,mqMax:0,fonti:"tutto",stato:"",soloLiberi:false,zone:[],testo:"",comuni:["Torino"]};let crit={...C0},vistaCom="",critT=0,critPronti=false,critTimer=0;
let auto=[],miei=[],scelte={},mqMio={},stato=null,filtro="buone",db=null,me=null,errore="";
$("ocPar").innerHTML=PAR.map(([k,l])=>`<label for="oc_${k}">${l}<input class="oc-in" id="oc_${k}" data-p="${k}" inputmode="decimal" value="${String(par[k]).replace(".",",")}"></label>`).join("")+`<label for="oc_riv">Prezzo di rivendita<select id="oc_riv"><option value="prudente">Prudente</option><option value="centrale">Centrale</option></select></label>`;
$("oc_riv").value=par.riv;$("oc_riv").onchange=e=>{par.riv=e.target.value;salvaCrit()};
mostraCrit();
const VIC="Torino,Alpignano,Beinasco,Borgaro Torinese,Cambiano,Carignano,Carmagnola,Caselle Torinese,Chieri,Chivasso,Ciriè,Collegno,Cuorgnè,Druento,Gassino Torinese,Giaveno,Grugliasco,Ivrea,La Loggia,Leini,Moncalieri,Nichelino,Orbassano,Pianezza,Pinerolo,Pino Torinese,Piossasco,Poirino,Rivalta di Torino,Rivarolo Canavese,Rivoli,San Mauro Torinese,Santena,Settimo Torinese,Susa,Trofarello,Venaria Reale,Vinovo,Volpiano".split(",");
$("cr_coml").innerHTML=VIC.map(c=>`<option value="${c}">`).join("");
$("ocZona").innerHTML=Z.map(z=>`<option>${z[0]}</option>`).join("");
$("ocPar").addEventListener("input",e=>{const k=e.target.dataset.p;if(!k)return;par[k]=num(e.target.value);salvaCrit()});
function mostraCom(){const haT=crit.comuni.some(c=>nc(c)==="torino");
 $("cr_coms").innerHTML=crit.comuni.map((c,i)=>`<button class="chip" type="button" data-cx="${i}" aria-label="Togli ${esc(c)}">${esc(c)} ✕</button>`).join("");
 $("cr_zd").hidden=!haT;
 const man=crit.comuni.filter(c=>nc(c)!=="torino"&&!valC(c));
 $("cr_comMsg").textContent=man.length?`Per ${man.join(", ")} mancano ancora i prezzi e i canoni: finché il controllo non trova valori con fonte e data, il consiglio resta «non si può ancora dire».`:"";
 $("cr_soglie").innerHTML=`Guadagno minimo se vendi: <b>${pc(SO.sogliaV)}</b>. Resa minima se affitti: <b>${pc1(SO.sogliaA)}</b>. <a href="#impostazioni">Cambia le soglie</a>`;
 const v=$("ocComune").value;$("ocComune").innerHTML=crit.comuni.map(c=>`<option>${esc(c)}</option>`).join("");if(crit.comuni.includes(v))$("ocComune").value=v;
 $("ocZonaL").hidden=nc($("ocComune").value)!=="torino";
 $("ocValori").textContent=Object.keys(COM).filter(valC).map(k=>`${k}: ristrutturato ${COM[k].ris[0]}–${COM[k].ris[1]} €/m², da ristrutturare ${COM[k].dar[0]}–${COM[k].dar[1]} €/m², affitto ${String(COM[k].can).replace(".",",")} €/m² al mese (${COM[k].fonte}, ${COM[k].data}).`).join(" ")}
function aggCom(){let n=$("cr_com").value.replace(/\s+/g," ").trim();if(!n)return;n=VIC.find(c=>nc(c)===nc(n))||n.replace(/(^|[\s'’-])(\p{L})/gu,(m,a,b)=>a+b.toUpperCase());
 if(!/^[\p{L}\s'’.-]{2,60}$/u.test(n)){$("cr_comMsg").textContent="Scrivi il nome di un comune.";return}
 $("cr_com").value="";if(!crit.comuni.some(c=>nc(c)===nc(n))){crit.comuni=[...crit.comuni,n];mostraCrit();salvaCrit()}}
$("cr_comAdd").onclick=aggCom;$("cr_com").onkeydown=e=>{if(e.key==="Enter"){e.preventDefault();aggCom()}};
$("cr_coms").onclick=e=>{const b=e.target.closest("[data-cx]");if(!b)return;if(crit.comuni.length<2){$("cr_comMsg").textContent="Serve almeno un comune: aggiungine un altro prima di togliere questo.";return}
 crit.comuni=crit.comuni.filter((c,i)=>i!==+b.dataset.cx);mostraCrit();salvaCrit()};
$("ocComune").onchange=()=>{$("ocZonaL").hidden=nc($("ocComune").value)!=="torino"};
$("ocCom").onchange=e=>{vistaCom=e.target.value;draw()};
$("ocVai").onclick=()=>{$("ocCritT").scrollIntoView({behavior:"smooth"});$("ocCritT").focus({preventScroll:true})};
function mostraCrit(){mostraCom();for(const e of $("ocCrit").querySelectorAll("[data-c]")){const v=crit[e.dataset.c];if(e===document.activeElement)continue;if(e.type==="checkbox")e.checked=!!v;else e.value=v?(typeof v==="number"?v.toLocaleString("it-IT",{useGrouping:"always"}):v):e.tagName==="SELECT"?(v||""):""}
 $("cr_zone").innerHTML=Z.map((z,i)=>`<button class="chip" type="button" data-z="${i}" aria-pressed="${crit.zone.includes(z[0])}">${z[0]}</button>`).join("");
 $("cr_zt").textContent="Zone: "+(crit.zone.length?crit.zone.length===1?crit.zone[0]:crit.zone.length+" scelte":"tutta Torino");
 for(const [k] of PAR){const e=$("oc_"+k);if(e!==document.activeElement)e.value=String(par[k]).replace(".",",")}$("oc_riv").value=par.riv}
function salvaCrit(){draw();try{localStorage.setItem(K,JSON.stringify(par))}catch(x){}
 if(!db||!me||!critPronti){$("cr_msg").textContent="Collegamento non disponibile: il controllo automatico non vede ancora questa modifica.";return}
 $("cr_msg").textContent="Salvataggio…";clearTimeout(critTimer);critTimer=setTimeout(async()=>{const t=Date.now();
 try{await db.doc("data/users/"+me+"/lists/criteri/occasioni").set({...crit,citta:crit.comuni.join(", "),ipotesi:{...par},t});critT=t;msgCrit()}catch(x){$("cr_msg").textContent="Non salvato: riprova."}},800)}
function msgCrit(){$("cr_msg").textContent=!critT?"Nessun criterio salvato: cerco a Torino senza limiti.":stato?.criteriT===critT?"Salvato. L'ultimo controllo ha già usato questi criteri.":"Salvato. Il prossimo controllo userà questi criteri.";$("cr_risp").textContent=stato?.risposta&&stato?.criteriT===critT?"Come ho applicato le istruzioni: "+stato.risposta:""}
function passa(o){if(!crit.comuni.some(c=>nc(c)===nc(o.comune)))return false;const mq=o.mq||mqMio[o.id];if(crit.budget&&o.prezzo>crit.budget)return false;if(mq&&crit.mqMin&&mq<crit.mqMin)return false;if(mq&&crit.mqMax&&mq>crit.mqMax)return false;
 if(crit.fonti!=="tutto"&&o.fonte!==crit.fonti)return false;if(crit.stato&&o.stato&&o.stato!==crit.stato)return false;if(crit.soloLiberi&&/^occupato/i.test(o.occupazione||""))return false;
 return !(nc(o.comune)==="torino"&&crit.zone.length&&!crit.zone.includes(o.zona))&&o.escluso!==true}
$("ocCrit").addEventListener("submit",e=>e.preventDefault());
$("ocCrit").addEventListener("input",e=>{const k=e.target.dataset.c;if(!k)return;const el=e.target;crit[k]=el.type==="checkbox"?el.checked:["budget","mqMin","mqMax"].includes(k)?num(el.value):el.value;salvaCrit()});
$("cr_zone").onclick=e=>{const b=e.target.closest("[data-z]");if(!b)return;const n=Z[b.dataset.z][0],i=crit.zone.indexOf(n);if(i<0)crit.zone=[...crit.zone,n];else crit.zone=crit.zone.filter(x=>x!==n);mostraCrit();salvaCrit()};
function conti(o){const fMq=m=>m<40?1.2:m<50?1.09:m<65?1.04:m<80?.95:m<100?.92:m<130?.9:.83;const z=zonaDi(o),mq=o.mq||mqMio[o.id];if(!(mq>0)||!z||!(o.prezzo>0))return null;
 const val=mq*(par.riv==="centrale"?(z[1]+z[2])/2:z[1]),oggiV=mq*(z[3]+z[4])/2,netta=val*(1-par.vendita/100),lav=mq*par.lavori,fissi=par.fisse+lav+(o.arretrati||0),reg=1+par.registro/100;
 const costo=o.prezzo*reg+fissi,gl=netta-costo,g=gl-Math.max(0,gl)*par.tasse/100;
 const st=statoDi(o),D=difetti(o),lA=st==="buono"?LAVB:st==="discreto"?par.lavL:par.lavAff,base=o.prezzo*reg+par.fisse+(o.arretrati||0),invA=base+mq*lA,can=mq*z[5]*fMq(mq)*(1-par.scCan/100),mesi=Math.max(0,12-par.sfitto),nt=1-par.tasse/100,cg=mq*par.gest;
 const netA=can*mesi*nt-cg,resa=netA/invA*100,canMin=mesi*nt>0?(invA*SO.sogliaA/100+cg)/(mesi*nt):Infinity,m20=1+SO.sogliaV/100/Math.max(.01,1-par.tasse/100);
 // rivenderlo com'è: minimo della zona per una casa da ristrutturare, meno i difetti noti; 900 € di documenti e 180 € al mese di spese
 const valO=mq*z[3]*D.k,mO=par.mesiO+D.mesi,nO=valO*(1-par.vendita/100)-900-180*mO,glO=nO-base,gO=glO-Math.max(0,glO)*par.tasse/100,roiO=gO/base*100;
 const max=(netta/m20-fissi)/reg,maxO=(nO/m20-par.fisse-(o.arretrati||0))/reg,maxA=SO.sogliaA>0?(netA/(SO.sogliaA/100)-par.fisse-(o.arretrati||0)-mq*lA)/reg:0;
 const okV=g/costo*100>=SO.sogliaV,okA=resa>=SO.sogliaA,okO=roiO>=SO.sogliaV,S=[["com'è",maxO],["ristrutturato",max],["affitto",maxA]].sort((x,y)=>y[1]-x[1]);
 return{val,lav,costo,g,invA,can,resa,canMin,okV,okA,okO,ok:okV||okA||okO,roi:g/costo*100,sotto:(1-o.prezzo/oggiV)*100,max,maxO,maxA,maxT:S[0][1],perche:S[0][0],valO,gO,roiO,mO,costoO:base,dif:D.t,stop:D.stop,st,lA}}
// stato e difetti si leggono solo da quello che scrive la fonte
const LAVB=150,testoDi=o=>[o.stato,o.note,...(Array.isArray(o.avvisi)?o.avvisi:[])].filter(Boolean).join(". ").toLowerCase();
function statoDi(o){const t=testoDi(o);if(/pessimo|cattivo stato|ristrutturazione completa|da ristrutturare|lavori fermi|lavori non finiti|non a norma|stato originale|finiture vecchie|ripristino/.test(t))return"rifare";return /ristrutturato|buono stato|condizioni (generali )?buone|abitabile\.|^abitabile/.test(t)?"buono":/stato discreto/.test(t)?"discreto":""}
function difetti(o){const t=testoDi(o),p=(o.piano||"").toLowerCase(),n=+(/\d+/.exec(p)||[0])[0],T=[],stop=[];let k=1,mesi=0;const d=(x,q)=>{k*=1-q/100;T.push(`${x} (−${q}%)`)};
 if(/pessimo|cattivo stato|ristrutturazione completa|lavori fermi|lavori non finiti/.test(t))d("in cattivo stato",15);
 if(/senza ascensore/.test(t)&&n>=2)d("senza ascensore",n>=3?17:8);if(/terra|rialzat|seminterr/.test(p))d("piano basso",10);if(/infiltrazion/.test(t))d("infiltrazioni",5);
 if(/^occupato|liberazione/i.test(o.occupazione||"")){mesi=6;T.push("6 mesi in più per liberarlo");if(!/senza titolo|liberazione/i.test(o.occupazione))stop.push("chi lo occupa: con un contratto valido può restare")}
 if(/sottotetto non|mansarda|soffitta non abitabile/.test(t))stop.push("una parte non è abitabile: i metri quadri veri sono meno");if(/superficie minima|20 m² netti/.test(t))stop.push("può essere troppo piccolo per essere un alloggio");if(/serve la superficie commerciale/.test(t))stop.push("manca la superficie commerciale");if(/discordanti/.test(t))stop.push("metri quadri da verificare");if(/due unità separate/.test(t))stop.push("sono due unità separate");if(/destinazione d'uso/.test(t))stop.push("va verificato se è una casa o un ufficio");if(/non autorizzat/.test(t))stop.push("ci sono lavori non autorizzati");if(/zona incerta/.test(t))stop.push("zona incerta: i prezzi possono essere altri");if(/nuda propriet/.test(t))stop.push("è una nuda proprietà");if(/gabinetto in comune/.test(t))stop.push("il gabinetto è in comune");
 return{k,mesi,t:T,stop}}
// valori al m²: zona per Torino, comune intero altrove; ultimo numero = canone
function zonaDi(o){if(nc(o.comune)==="torino"){const i=Z.findIndex(z=>z[0]===o.zona);return i<0?null:[...Z[i],CAN[i]]}const v=valC(o.comune);return v?[o.comune,...v.ris,...v.dar,v.can]:null}
const FIL=[["buone","Da guardare"],["asta","Tutte le aste"],["annuncio","Annunci"],["si","Mi interessano"],["no","Scartati"]];
$("ocFiltri").innerHTML=FIL.map(([k,l])=>`<button class="chip" type="button" data-f="${k}">${l}</button>`).join("");
$("ocFiltri").onclick=e=>{const b=e.target.closest("[data-f]");if(b){filtro=b.dataset.f;draw()}};
// superficie minima perché il guadagno voluto sia raggiunto (quando i m² non sono indicati)
function minimo(o){const z=zonaDi(o);if(!z||!(o.prezzo>0))return 0;const m=1+SO.sogliaV/100/Math.max(.01,1-par.tasse/100),
 u=(par.riv==="centrale"?(z[1]+z[2])/2:z[1])*(1-par.vendita/100)-par.lavori*m;return u>0?Math.ceil((o.prezzo*(1+par.registro/100)+par.fisse+(o.arretrati||0))*m/u):Infinity}
// superficie minima perché l'affitto raggiunga la soglia
function minimoA(o){const fMq=m=>m<40?1.2:m<50?1.09:m<65?1.04:m<80?.95:m<100?.92:m<130?.9:.83;const z=zonaDi(o);if(!z||!(o.prezzo>0))return 0;const s=SO.sogliaA/100,F=s*(o.prezzo*(1+par.registro/100)+par.fisse+(o.arretrati||0));
 for(let m=20;m<=300;m++)if(m*(z[5]*fMq(m)*(1-par.scCan/100)*Math.max(0,12-par.sfitto)*(1-par.tasse/100)-par.gest-s*par.lavAff)>=F)return m;return Infinity}
// superficie minima per rivenderlo com'è
function minimoO(o){const z=zonaDi(o);if(!z||!(o.prezzo>0))return 0;const D=difetti(o),m=1+SO.sogliaV/100/Math.max(.01,1-par.tasse/100);return Math.ceil(((o.prezzo*(1+par.registro/100)+par.fisse+(o.arretrati||0))*m+900+180*(par.mesiO+D.mesi))/(z[3]*D.k*(1-par.vendita/100)))}
const forse=o=>{if(!zonaDi(o))return false;const a=minimo(o),b=minimoA(o),c=minimoO(o);return(a>0&&a<=120)||(b>0&&b<=120)||(c>0&&c<=120)};
function verdetto(o,c){if(!c)return["Non si può ancora dire","nd",zonaDi(o)&&!o.mq?`Mancano i metri quadri. Per rivenderlo com'è servono almeno ${minimoO(o)} m². Per ristrutturare e vendere ${isFinite(minimo(o))?`servono almeno ${minimo(o)} m²`:"non conviene a nessuna superficie"}, per l'affitto ${isFinite(minimoA(o))?`almeno ${minimoA(o)} m²`:"non conviene a nessuna superficie"}.`:nc(o.comune)==="torino"?"Manca la zona.":"Mancano prezzi e canoni di "+esc(o.comune)+", con fonte e data."];
 const gp=x=>`${x<0?"perdita":"guadagno"} del ${pc1(Math.abs(x))}`,v=`Rivenderlo com'è: ${gp(c.roiO)}. Ristrutturare e vendere: ${gp(c.roi)}. Soglia ${pc(SO.sogliaV)}. `,a=`Affitto: resa del ${pc1(c.resa)} all'anno, soglia ${pc1(SO.sogliaA)}. ${par.tasse?`Dopo le tasse, stimate al ${String(par.tasse).replace(".",",")}%.`:"Prima delle tasse."}`,occ=/^occupato|liberazione/i.test(o.occupazione||"")?" Va prima liberato: ho contato 6 mesi in più.":"";
 const q=[c.okO&&"da rivendere com'è",c.okV&&"da ristrutturare e vendere",c.okA&&"da affittare"].filter(Boolean),pr=c.stop.length?` Prima di offrire verifica: ${c.stop.join("; ")}.`:o.fonte==="asta"&&c.ok?" Prima di offrire leggi la perizia: qui non è compresa.":"";
 if(!c.ok)return["Non conviene a questo prezzo","no",v+a+occ+(c.maxT>0?` Conviene solo sotto ${eur(giu(c.maxT))}.`:"")+pr];
 return[(c.stop.length?"Solo dopo le verifiche: ":"Conviene: ")+q.join(", ")+(occ?", se si libera":""),c.stop.length?"nd":"ok",v+a+occ+pr]}
const giu=x=>Math.floor(x/500)*500;
function draw(){
 for(const b of $("ocFiltri").children)b.setAttribute("aria-pressed",b.dataset.f===filtro);
 const tutti=[...auto,...miei],nomi=[...new Map([...crit.comuni,...tutti.map(o=>o.comune||"Torino")].map(c=>[nc(c),c])).values()];
 if(vistaCom&&!nomi.some(c=>nc(c)===nc(vistaCom)))vistaCom="";$("ocCom").innerHTML='<option value="">Tutti i comuni</option>'+nomi.map(c=>`<option${nc(c)===nc(vistaCom)&&vistaCom?" selected":""}>${esc(c)}</option>`).join("");
 const t=oggi();let l=tutti.filter(o=>!vistaCom||nc(o.comune)===nc(vistaCom)).filter(o=>o.attivo!==false&&!(o.scadenza&&o.scadenza.slice(0,10)<t)).map(o=>({o,c:conti(o),s:scelte[o.id]}));
 l=l.filter(x=>filtro==="no"?x.s==="no":filtro==="si"?x.s==="si":x.s!=="no"&&(filtro==="buone"?passa(x.o)&&(x.c?x.c.ok:forse(x.o)):x.o.fonte===filtro));
 const peso=x=>{if(!x.c)return-Math.min(minimoO(x.o)||9e4,minimo(x.o)||9e4,minimoA(x.o)||9e4,9e4);const q=x.c.maxT/(x.o.base||x.o.prezzo);return(x.c.ok?x.c.stop.length?5e5:1e6:-1e6)+q};l.sort((a,b)=>peso(b)-peso(a));
 $("ocList").innerHTML=l.length?l.map(({o,c,s})=>{const link=/^https:\/\//.test(o.link||"")?o.link:"";
  const tg=[`<span class="tag">${o.fonte==="asta"?"Asta giudiziaria":"Annuncio"}</span>`];
  if(o.trovato===t)tg.push('<span class="tag">Nuovo oggi</span>');
  if(o.mq||mqMio[o.id])tg.push(`<span class="tag">${esc(o.mq||mqMio[o.id])} m²${o.mq?"":" (tuoi)"}</span>`);
  if(o.piano)tg.push(`<span class="tag">${esc(o.piano)}</span>`);
  if(o.occupazione)tg.push(`<span class="tag ${/^libero/i.test(o.occupazione)?"":"w"}">${esc(o.occupazione)}</span>`);
  for(const a of Array.isArray(o.avvisi)?o.avvisi:[])tg.push(`<span class="tag w">${esc(a)}</span>`);
  return `<article class="oc ${s==="no"?"via":""}"><div><h3>${esc(o.indirizzo)}</h3><p class="note">${esc(o.comune||"Torino")}${o.zona?" · "+esc(o.zona):nc(o.comune)==="torino"?" · zona da definire":""}</p><div class="tags">${tg.join("")}</div>
  ${o.note?`<p>${esc(o.note)}</p>`:""}${o.scadenza?`<p><b>Offerte entro il ${giorno(o.scadenza)}</b>${o.data?`, vendita il ${giorno(o.data)}`:""}</p>`:""}
  ${link?`<p><a href="${esc(link)}" target="_blank" rel="noopener">Apri la scheda originale</a></p>`:""}
  <div class="bar"><button class="btn" type="button" data-s="${s==="si"?"":"si"}" data-id="${esc(o.id)}">${s==="si"?"Togli dagli interessanti":"Mi interessa"}</button><button class="btn" type="button" data-s="${s==="no"?"":"no"}" data-id="${esc(o.id)}">${s==="no"?"Ripristina":"Scarta"}</button></div></div>
  <div>${(([n,k,m])=>`<div class="ver ${k}">${n}</div><p class="note">${m}</p>`)(verdetto(o,c))}${!c&&!o.mq?`<div class="bar"><label for="mq_${esc(o.id)}" style="flex:1">Metri quadri, dalla perizia<input class="oc-in" id="mq_${esc(o.id)}" inputmode="decimal"></label><button class="btn" type="button" data-mq="${esc(o.id)}">Calcola</button></div>`:""}
  <dl><dt>${o.fonte==="asta"?"Offerta minima":"Prezzo richiesto"}</dt><dd>${eur(o.prezzo)}</dd>${o.base?`<dt>Prezzo base</dt><dd>${eur(o.base)}</dd>`:""}
  ${c?`<dt>${c.sotto>=0?"Sotto mercato":"Sopra mercato"}</dt><dd><b>${pc(Math.abs(c.sotto))}</b></dd><dt class="gr">${c.stop.length?"Al massimo, se le verifiche vanno bene":"Compralo solo sotto"}</dt><dd><b>${c.maxT>0?eur(giu(c.maxT)):"non conviene"}</b></dd>${o.fonte==="asta"&&c.ok?`<dt>${c.maxT>=(o.base||o.prezzo)?"C'è spazio anche al prezzo base":"Solo se nessuno rilancia molto"}</dt><dd></dd>`:""}<dt class="gr">Se lo rivendi com'è</dt><dd></dd><dt>Guadagno in circa ${c.mO} mesi</dt><dd><b>${c.gO<0?"":"+"}${eur(c.gO)}</b></dd><dt>Valore com'è, prudente</dt><dd>${eur(c.valO)}</dd><dt>Costo totale</dt><dd>${eur(c.costoO)}</dd><dt class="gr">Se lo ristrutturi e vendi</dt><dd></dd><dt>Guadagno</dt><dd><b>${c.g<0?"":"+"}${eur(c.g)}</b></dd><dt>Valore di rivendita</dt><dd>${eur(c.val)}</dd><dt>Lavori stimati</dt><dd>${eur(c.lav)}</dd><dt>Costo totale</dt><dd>${eur(c.costo)}</dd><dt>Prezzo massimo</dt><dd>${c.max>0?eur(giu(c.max)):"non conviene"}</dd><dt class="gr">Se lo affitti</dt><dd></dd><dt>Resa all'anno</dt><dd><b>${pc1(c.resa)}</b></dd><dt>Affitto stimato al mese</dt><dd>${eur(c.can)}</dd><dt>Affitto minimo per la soglia</dt><dd>${isFinite(c.canMin)?eur(c.canMin):"–"}</dd><dt>Investimento, con lavori a ${eur(c.lA)} al m²</dt><dd>${eur(c.invA)}</dd><dt>Prezzo massimo</dt><dd>${c.maxA>0?eur(giu(c.maxA)):"non conviene"}</dd>`:""}
  ${o.perizia?`<dt>Valore in perizia</dt><dd>${eur(o.perizia)}</dd>`:""}</dl>${c&&c.dif.length?`<p class="note">Tolto dal valore com'è: ${esc(c.dif.join(", "))}.</p>`:""}</div></article>`}).join(""):`<p class="sub">${errore||(filtro==="annuncio"?"Nessun annuncio ancora: aggiungine uno qui sotto.":"Niente in questo elenco per ora.")}</p>`;
 $("ocStato").textContent=stato?`Ultimo controllo: ${stato.quando}. ${stato.nota||""}`:errore||"Nessun controllo ancora eseguito.";
 $("ocFonte").textContent=stato?.fonti||"";
}
async function salva(id){if(!db||!me)throw 0;const d=db.collection("data/users/"+me+"/lists/scelte").doc(id),v={t:Date.now()};if(scelte[id])v.s=scelte[id];if(mqMio[id])v.mq=mqMio[id];
 if(v.s||v.mq)await d.set(v);else await d.delete()}
$("ocList").onclick=async e=>{const b=e.target.closest("[data-s],[data-mq]");if(!b)return;const id=b.dataset.mq||b.dataset.id,p1=scelte[id],p2=mqMio[id];
 if(b.dataset.mq){const n=num($("mq_"+id).value);if(!n)return;mqMio[id]=n}else if(b.dataset.s)scelte[id]=b.dataset.s;else delete scelte[id];
 draw();try{await salva(id)}catch(x){if(p1)scelte[id]=p1;else delete scelte[id];if(p2)mqMio[id]=p2;else delete mqMio[id];draw();$("ocStato").textContent="Non salvato: riprova."}};
// legge il testo di un annuncio: solo quello che c'è scritto
function leggiAnn(t){const R={},nu=x=>num(x.replace(/\s/g,"")),l=/https:\/\/[^\s<>"]+/.exec(t);if(l)R.link=l[0].replace(/[).,;]+$/,"");const u=t.replace(/https?:\/\/\S+/g," ").replace(/\u00a0/g," ");
 const P=[...u.matchAll(/(?:€|euro)\s*(\d{1,3}(?:[. ]\d{3})+|\d{4,7})(?!\d)|(\d{1,3}(?:[. ]\d{3})+|\d{4,7})(?:,\d{1,2})?\s*(?:€|euro)(?!\s*(?:\/|al)\s*m)/gi)].map(m=>({v:nu(m[1]||m[2]),b:u.slice(Math.max(0,m.index-45),m.index).toLowerCase()})).filter(x=>x.v>=5000&&!/spese|condomin|rendita|cauzione|mutuo|rata|arretrat|valore di/.test(x.b.split(/[.,;\n](?!\d)/).pop()));
 const pr=P.find(x=>/offerta minima/.test(x.b))||P.find(x=>/prezzo|richiesta|vendita/.test(x.b))||P[0];if(pr)R.prezzo=pr.v;
 const m=[...u.matchAll(/(\d{2,4})(?:,\d+)?\s*(?:m²|m2|mq\b|metri quadr)|(?:\bmq\.?|m²|superficie:?)\s*(\d{2,4})/gi)].map(m=>({v:+(m[1]||m[2]),b:u.slice(Math.max(0,m.index-30),m.index).toLowerCase()})).filter(x=>x.v>=15&&x.v<=1000&&!/terrazz|giardin|cantina|box|balcon|garage|cortile/.test(x.b.split(/[.,;\n]/).pop()));if(m[0])R.mq=(m.find(x=>/commercial|superficie/.test(x.b))||m[0]).v;
 const v=/\b(via|viale|corso|c\.so|piazza|p\.zza|piazzale|largo|strada|lungo ?dora|lungo ?po|vicolo)\s+((?:[A-ZÀ-Ý0-9][\p{L}.'’-]*|d[aei]l?l?[aeo']?|di|e|san|santa)(?:\s+(?:[A-ZÀ-Ý][\p{L}.'’-]*|d[aei]l?l?[aeo']?|di|e|san|santa))*)(?:\s*,?\s*(?:n\.?\s*)?(\d{1,3}(?:\/?[a-z])?)\b(?!\s*(?:m²|m2|mq|metri|€|euro|local|[.]\d)))?/iu.exec(u);
 if(v)R.indirizzo=(v[1][0].toUpperCase()+v[1].slice(1).toLowerCase()+" "+v[2].trim().replace(/[.,-]+$/,"").replace(/\s+(a|in|di|e|Torino)$/i,"")+(v[3]?" "+v[3]:"")).replace(/\s+/g," ");
 const c=VIC.find(c=>c!=="Torino"&&new RegExp("(^|[^\\p{L}])"+c.replace(/ /g,"\\s")+"([^\\p{L}]|$)","iu").test(u.replace(v?v[0]:"\u0000"," ")));if(c&&!/\btorino\b(?!\s*(provincia|\())/i.test(u.replace(new RegExp(c,"i"),"")))R.comune=c;
 R.stato=/da ristrutturare|da rimodernare|stato originale|da rifare|da rivedere/i.test(u)?"da ristrutturare":/ristrutturat|ottimo stato|buono stato|ottime condizioni|buone condizioni|abitabile/i.test(u)?"abitabile":/discret/i.test(u)?"stato discreto":"";
 R.occ=/\bnon\s+(?:è\s+)?(?:occupat|locat|affittat)|\bliber[oa]\b/i.test(u)&&!/libero dal|libero (?:su|da) \w+ lati/i.test(u)?"Libero":/occupat|locat[oa]\b|affittat[oa]|inquilin|a reddito|libero dal/i.test(u)?"Occupato":"";
 const pi=/\b(\d{1,2})[°º]\s*piano|piano\s*:?\s*(\d{1,2}|terra|rialzato|seminterrato)|(primo|secondo|terzo|quarto|quinto|sesto|settimo|ottavo|nono) piano/i.exec(u);if(pi)R.piano="Piano "+(pi[1]||pi[2]||{primo:1,secondo:2,terzo:3,quarto:4,quinto:5,sesto:6,settimo:7,ottavo:8,nono:9}[pi[3].toLowerCase()]);
 R.avvisi=[/senza ascensore|no ascensore/i.test(u)&&"Senza ascensore",/mansard/i.test(u)&&"Mansarda da verificare",/nuda propriet/i.test(u)&&"Nuda proprietà",/infiltrazion/i.test(u)&&"Infiltrazioni"].filter(Boolean);
 if(/all'asta|asta giudiziaria|offerta minima|tribunale/i.test(u))R.fonte="asta";return R}
let ann={avvisi:[]};
const annO=()=>({fonte:ann.fonte||"annuncio",indirizzo:$("ocInd").value.trim(),comune:$("ocComune").value,...(nc($("ocComune").value)==="torino"?{zona:$("ocZona").value}:{}),mq:num($("ocMq").value),prezzo:num($("ocPrezzo").value),...($("ocStatoI").value?{stato:$("ocStatoI").value}:{}),...($("ocOcc").value?{occupazione:$("ocOcc").value}:{}),...(ann.piano?{piano:ann.piano}:{}),...(ann.avvisi.length?{avvisi:ann.avvisi}:{}),link:$("ocLink").value.trim()});
const zonaV=()=>{const r=typeof zonaDaVia==="function"&&nc($("ocComune").value)==="torino"?zonaDaVia($("ocInd").value):null;if(r&&Z[r.z]){$("ocZona").value=Z[r.z][0];return r.sicura?"si":"dubbio"}return""};
function esito(){const o=annO();if(!o.mq||!o.prezzo){$("ocEsito").innerHTML="";return}const c=conti(o),[n,k,m]=verdetto(o,c);$("ocEsito").innerHTML=`<div class="ver ${k}" style="margin-top:6px">${n}</div>${c?`<p style="margin:6px 0"><b>${c.maxT>0?`${c.stop.length?"Se le verifiche vanno bene, non":"Non"} pagarlo più di ${eur(giu(c.maxT))}`:"Non conviene a nessun prezzo"}</b>${c.maxT>0?` (${c.perche==="com'è"?"per rivenderlo com'è":c.perche==="affitto"?"per affittarlo":"per ristrutturarlo e venderlo"})`:""}</p>`:""}<p class="note">${m}</p>`}
$("ocTesto").addEventListener("input",()=>{const t=$("ocTesto").value;if(t.trim().length<8){ann={avvisi:[]};$("ocLetto").textContent="";return}ann=leggiAnn(t);const it=n=>n.toLocaleString("it-IT",{useGrouping:"always"});
 if(ann.comune&&!crit.comuni.some(c=>nc(c)===nc(ann.comune))){$("ocLetto").textContent=`È a ${ann.comune}: aggiungi prima questo comune nei criteri di ricerca, i prezzi di Torino non valgono.`;$("ocEsito").innerHTML="";for(const i of ["ocInd","ocMq","ocPrezzo"])$(i).value="";return}
 $("ocComune").value=crit.comuni.find(c=>nc(c)===nc(ann.comune))||$("ocComune").value;$("ocZonaL").hidden=nc($("ocComune").value)!=="torino";
 $("ocInd").value=ann.indirizzo||"";$("ocMq").value=ann.mq?it(ann.mq):"";$("ocPrezzo").value=ann.prezzo?it(ann.prezzo):"";$("ocLink").value=ann.link||"";$("ocStatoI").value=ann.stato;$("ocOcc").value=ann.occ;const z=zonaV();
 const man=[!ann.prezzo&&"il prezzo",!ann.mq&&"i metri quadri",!ann.indirizzo&&"l'indirizzo"].filter(Boolean);$("ocLetto").textContent=(man.length?`Non ho trovato ${man.join(", ")}: scrivilo qui sotto. `:"Ho riempito i campi, controllali. ")+(z==="si"||nc($("ocComune").value)!=="torino"?"":"Controlla la zona: non sono sicuro.");esito()});
for(const i of ["ocInd","ocMq","ocPrezzo","ocZona","ocComune","ocStatoI","ocOcc"])$(i).addEventListener("input",()=>{if(i==="ocInd")zonaV();esito()});
$("ocForm").addEventListener("submit",async e=>{e.preventDefault();const mq=num($("ocMq").value),prezzo=num($("ocPrezzo").value);
 if(!mq||!prezzo){$("ocMsg").textContent="Scrivi metri quadri e prezzo.";return}
 if(!db||!me){$("ocMsg").textContent="Collegamento non disponibile: riprova tra poco.";return}
 const o={id:"m"+Date.now().toString(36),...annO(),trovato:oggi(),attivo:true};
 try{await db.collection("data/users/"+me+"/lists/annunci").doc(o.id).set(o);miei.push(o);e.target.reset();ann={avvisi:[]};$("ocTesto").value=$("ocLetto").textContent=$("ocEsito").innerHTML="";mostraCom();$("ocMsg").textContent="Aggiunto.";draw()}catch(x){$("ocMsg").textContent="Non salvato: riprova."}});
addEventListener("hashchange",()=>{if(location.hash==="#occasioni"){soLocali();mostraCom();draw()}});
draw();
(async()=>{const to=setTimeout(()=>{if(!stato){errore="Collegamento lento: attendi o riapri la pagina.";draw()}},10000);
 try{const [d,u]=await Promise.all([window.claude?.use?.("db"),window.claude?.use?.("user")]);if(!d||!u)throw 0;me=await u.id();if(!me)throw 0;db=d;
 const rd=c=>d.collection(c).get().then(s=>s.docs.map(x=>({...x.data(),id:x.id})));
 const [a,s,m,sc]=await Promise.all([rd("occasioni"),d.doc("occasioni_stato/ultima").get(),rd("data/users/"+me+"/lists/annunci"),rd("data/users/"+me+"/lists/scelte")]);
 const cs=await d.doc("data/users/"+me+"/lists/criteri/occasioni").get();if(cs.exists){const v=cs.data();for(const k in C0)if(v[k]!==undefined)crit[k]=v[k];crit.zone=Array.isArray(v.zone)?[...v.zone]:[];crit.comuni=Array.isArray(v.comuni)&&v.comuni.length?v.comuni.filter(x=>typeof x==="string"&&x.trim()):["Torino"];if(!crit.comuni.length)crit.comuni=["Torino"];critT=v.t||0;if(v.ipotesi)par={...par,...v.ipotesi}}critPronti=true;const im=await d.doc("data/users/"+me+"/lists/impostazioni/generali").get();if(im.exists)leggiSO(im.data());
 auto=a;miei=m;for(const x of sc){if(x.s)scelte[x.id]=x.s;if(x.mq)mqMio[x.id]=x.mq}stato=s.exists?s.data():null;if(stato?.comuni)Object.assign(COM,stato.comuni);errore="";mostraCrit();msgCrit();
 }catch(e){errore="Non riesco a leggere le occasioni: riapri la pagina."}clearTimeout(to);draw()})();
}
