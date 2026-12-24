// Lettura di fatture e scontrini, tutta nel browser: i file non vanno a servizi esterni.
// XML e XML firmato si leggono con certezza; PDF con testo quasi sempre; foto e scansioni vanno controllate.
const LEGGI=(()=>{
const r2=n=>Math.round(n*100)/100,vic=(a,b,t=.021)=>Math.abs(a-b)<=t;
const N=s=>{s=String(s).replace(/[\s€']/g,"");if(/,\d{1,2}$/.test(s))s=s.replace(/\./g,"").replace(",",".");else if(/\.\d{3}$/.test(s))s=s.replace(/\./g,"");const n=parseFloat(s);return isFinite(n)?n:NaN};
const euroRe=/(?<![\d.,\/])-?\d{1,3}(?:[. ']\d{3})*[,.] ?\d{2}(?![\d%]|[.,\/]\d)|(?<![\d.,\/])-?\d{4,7}[,.]\d{2}(?![\d%]|[.,\/]\d)/g;
const importi=r=>[...r.matchAll(euroRe)].filter(m=>!/^\s*%/.test(r.slice(m.index+m[0].length))).map(m=>N(m[0])).filter(isFinite);
const MESI="gennaio febbraio marzo aprile maggio giugno luglio agosto settembre ottobre novembre dicembre".split(" ");
const oggi=()=>{const d=new Date();return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0")};
function date(r){const l=[];for(const m of r.matchAll(/(?<!\d)(\d{1,2})\s?[\/.\-]\s?(\d{1,2})\s?[\/.\-]\s?(\d{4}|\d{2})(?!\d)/g))l.push([+m[1],+m[2],+(m[3].length===2?"20"+m[3]:m[3])]);
 for(const m of r.matchAll(/(?<!\d)(\d{4})-(\d{2})-(\d{2})(?!\d)/g))l.push([+m[3],+m[2],+m[1]]);
 for(const m of r.toLowerCase().matchAll(/(?<!\d)(\d{1,2})[°º]?\s+([a-z]+)\s+(\d{4})/g)){const i=MESI.indexOf(m[2]);if(i>=0)l.push([+m[1],i+1,+m[3]])}
 return l.filter(([g,m,a])=>g>0&&g<32&&m>0&&m<13&&a>2009).map(([g,m,a])=>`${a}-${String(m).padStart(2,"0")}-${String(g).padStart(2,"0")}`).filter(x=>x<=oggi())}
function categoria(t){t=t.toLowerCase();
 if(/modello f24|agenzia delle entrate.*(tribut|versament)/.test(t))return"imposte";
 if(/notai[oa]|onorario (vendita|compravendita|mutuo)/.test(t))return"notaio";
 if(/provvigion|mediazione immobil|agenzia immobiliare|intermediazione immobil/.test(t))return"agenzia";
 if(/(spese|rate|quote) condominial|condominio .{0,40}(rata|gestione|esercizio)/.test(t))return"condo";
 if(/interessi (di mutuo|passivi|su mutuo)/.test(t))return"interessi";
 if(/energia elettrica|gas naturale|servizio idrico|bolletta|\bkwh\b|\bsmc\b|\btari\b|attestato di prestazione|\bape\b|visura|accatastamento|pratica edilizia|\bcila\b|\bscia\b/.test(t))return"altreAcq";
 return"ristrutt"}
const vuoto=()=>({data:"",fornitore:"",numero:"",desc:"",totale:0,righe:null,cat:"ristrutt",incerti:[],avvisi:[]});
// ---------- fattura elettronica ----------
function daXml(t,tutti=true){const d=new DOMParser().parseFromString(t.replace(/^\uFEFF/,"").replace(/&(?!(#\d+|#x[\da-f]+|\w+);)/gi,"&amp;"),"application/xml");
 const q=(e,n)=>e?[...e.getElementsByTagName("*")].filter(x=>x.localName===n):[],u=(e,n)=>q(e,n)[0]?.textContent.trim()||"";
 const corpi=q(d,"FatturaElettronicaBody");if(d.getElementsByTagName("parsererror").length||!corpi.length)throw new Error("non è una fattura elettronica leggibile.");
 const ced=q(d,"CedentePrestatore")[0],forn=u(ced,"Denominazione")||[u(ced,"Nome"),u(ced,"Cognome")].join(" ").trim();
 return corpi.map(b=>{const o=vuoto(),g=q(b,"DatiGeneraliDocumento")[0],nc=u(g,"TipoDocumento")==="TD04",s=nc?-1:1;o.fornitore=forn;o.numero=u(g,"Numero");o.data=u(g,"Data").slice(0,10);
  o.righe=q(b,"DatiRiepilogo").map(r=>({i:r2(s*N(u(r,"ImponibileImporto"))),a:+u(r,"AliquotaIVA")||0,v:r2(s*(N(u(r,"Imposta"))||0))})).filter(r=>r.i||r.v);
  const inv=q(b,"DatiRiepilogo").some(r=>/^N6/.test(u(r,"Natura"))),som=r2(o.righe.reduce((a,r)=>a+r.i+r.v,0)),dic=N(u(g,"ImportoTotaleDocumento"));o.totale=isFinite(dic)&&dic?r2(s*Math.abs(dic)):som;
  const diff=r2(o.totale-som);if(!vic(diff,0)){if(Math.abs(diff)<=2.5&&(q(g,"DatiBollo").length||q(g,"Arrotondamento").length))o.righe.push({i:diff,a:0,v:0});else{o.totale=som||o.totale;o.incerti.push("totale")}}
  const righe=q(b,"DettaglioLinee").map(r=>({d:u(r,"Descrizione").replace(/\s+/g," "),p:N(u(r,"PrezzoTotale"))}));o.desc=[u(g,"Causale").replace(/\s+/g," "),...righe.map(r=>r.d)].filter(Boolean)[0]?.slice(0,110)||"";
  o.cat=categoria(forn+" "+righe.map(r=>r.d).join(" "));o.rogito=r2(righe.filter(r=>ROG.test(r.d)).reduce((a,r)=>a+(r.p||0),0));
  if(nc)o.avvisi.push("È una nota di credito: l'importo è negativo e si toglie dai costi.");if(inv)o.avvisi.push("Fattura in reverse charge: l'IVA non è nel totale, chiedi al commercialista come trattarla.");return o})}
// XML firmato (.p7m): si toglie l'involucro della firma e si tiene il documento
function daP7m(b){let s=new TextDecoder("latin1").decode(b.slice(0,200));if(/^[A-Za-z0-9+\/\s=-]+$/.test(s.trim())&&b[0]!==0x30)b=Uint8Array.from(atob(new TextDecoder("latin1").decode(b).replace(/-----[^-]+-----|\s/g,"")),c=>c.charCodeAt(0));
 function tlv(p,fine){const tag=b[p];let q=p+1;if((tag&31)===31)while(b[q++]&128);let L=b[q++];if(L===128){let x=q;while(!(b[x]===0&&b[x+1]===0)){if(x>=fine)throw 0;x=tlv(x,fine).fine}return{tag,da:q,a:x,fine:x+2}}
  if(L&128){let k=L&127;L=0;while(k--)L=L*256+b[q++]}if(q+L>fine)throw 0;return{tag,da:q,a:q+L,fine:q+L}}
 const figli=n=>{const l=[];let p=n.da;while(p<n.a){const x=tlv(p,n.a);l.push(x);p=x.fine}return l};
 try{const root=tlv(0,b.length),sd=figli(figli(root)[1])[0],ec=figli(sd).find(n=>n.tag===0x30),cont=figli(ec).find(n=>n.tag===0xa0),pz=[];(function v(n){if(n.tag===4)pz.push(b.subarray(n.da,n.a));else if(n.tag&32)figli(n).forEach(v)})(cont);
  const tot=new Uint8Array(pz.reduce((a,x)=>a+x.length,0));let o=0;for(const x of pz){tot.set(x,o);o+=x.length}return tot}catch(e){throw new Error("la firma del file non si legge: usa l'XML o il PDF.")}}
const testoXml=b=>{const c=/encoding=["']([\w-]+)/i.exec(new TextDecoder("latin1").decode(b.slice(0,200)))?.[1]||"utf-8";try{return new TextDecoder(c).decode(b)}catch(e){return new TextDecoder().decode(b)}};
const ROG=/impost[ae]?\s+(di\s+)?(registro|ipotecari|catastal)|imposta sostitutiva|^\s*(registro|ipotecaria|catastale)\b/i;
// ---------- testo di PDF e foto ----------
function daTesto(t,ocr,noi=[]){const o=vuoto(),L=t.split("\n").map(x=>x.replace(/\s+$/,"")).filter(x=>x.trim()),inc=k=>{if(!o.incerti.includes(k))o.incerti.push(k)};
 const val=(i,lungo=3)=>{const a=importi(L[i]);if(a.length)return a[a.length-1];for(let k=i+1;k<=i+lungo&&k<L.length;k++){const b=importi(L[k]);if(b.length)return b[b.length-1]}return NaN};
 const NO=/imponibil|\biva\b|imposta|compens|scont|parzial|sub.?total|\bpezzi|articoli|onorar|ritenut|\brit\b|resto|punti/i;
 const cerca=(re,lungo)=>{for(let i=L.length-1;i>=0;i--)if(re.test(L[i])&&!(NO.test(L[i])&&!/iva (inclusa|compresa)|imposta di bollo/i.test(L[i]))){const v=val(i,lungo);if(isFinite(v)&&v)return v}return NaN};
 let tot=NaN,liv=9;[/tota[l1i]e\s+lordo/i,/tota[l1i]e\s+(?:della\s+)?(fattura|documento|complessivo|generale|ivato|iva)|importo\s+tota[l1i]e|tota[l1i]e\s+(?:da\s+pagare|a\s+pagare|dovuto|euro|eur\b|€)/i,/(^|\s{2,})t[o0]ta[l1i]e\b/i,/netto a pagare|da pagare|importo\s+pagato|pagamento|contant[ei]|bancomat|carta (di )?credito|elettronico/i].some((re,k)=>{const v=cerca(re,k===3?1:3);if(isFinite(v)&&v>0){tot=v;liv=k;return true}});
 // coppie imponibile e IVA che tornano con un'aliquota
 const righe=[],messa=(i,a,v)=>{if(i>0&&v>0&&!righe.some(r=>r.a===a&&vic(r.i,i)))righe.push({i:r2(i),a,v:r2(v)})};
 const al=[22,10,5,4];for(const r of L){const im=importi(r),ps=al.filter(a=>new RegExp(`(?<![\\d,.])${a}(?:[,.]0{1,2})?\\s?(%|\\s|$)`).test(r)&&(/%/.test(r)||/iva|aliq|imposta/i.test(r)||im.length>1));
  for(const a of ps)for(const i of im)for(const v of im)if(i>v&&i!==a&&vic(i*a/100,v)&&!(isFinite(tot)&&i>tot))messa(i,a,v)}
 if(!righe.length){const ii=L.flatMap((r,k)=>/imponibil|totale (compensi|merce|netto|lavori|servizi)/i.test(r)?[val(k,3),...importi(r)]:[]),vv=L.flatMap((r,k)=>/\biva\b|\bimposta\b|di cui iva/i.test(r)&&!ROG.test(r)?[val(k,3),...importi(r)]:[]).filter(isFinite);
  const tutti=[...new Set([...ii,...L.flatMap(importi)])].filter(x=>x>0);f:for(const v of vv)for(const a of al)for(const i of tutti)if(i>v&&vic(i*a/100,v)&&(!isFinite(tot)||i+v<=tot+.03)){messa(i,a,v);break f}
  if(!righe.length&&isFinite(tot))for(const v of vv){const a=al.find(a=>vic(tot*a/(100+a),v,.03));if(a){messa(tot-v,a,v);break}}}
 const rit=/ritenuta|rit\.?\s*(d.)?\s*acconto/i.test(t),som=r2(righe.reduce((a,r)=>a+r.i+r.v,0)),es=/esclus[ei]|esent[ei]|art\.?\s*15|fuori campo|non imponibil|\bN[1-4](\.\d)?\b|bollo|anticipat/i.test(t);
 if(isFinite(tot)&&righe.length){const d=r2(tot-som);if(d<-.03){if(rit||liv>1)tot=som;else{righe.length=0}inc("totale")}else if(d>.03){if(es||rit)righe.push({i:d,a:0,v:0});else inc("iva");if(!es)inc("iva")}}
 else if(!isFinite(tot)&&som){tot=som;inc("totale")}
 if(!isFinite(tot)){const m=L.flatMap(importi).filter(x=>x>0);tot=0;inc("totale");if(m.length&&!ocr)tot=Math.max(...m)}
 else{const volte=L.flatMap(importi).filter(x=>vic(x,tot,.001)).length,torna=righe.length&&vic(righe.reduce((a,r)=>a+r.i+r.v,0),tot,.03);if(liv>2||(ocr&&!torna&&volte<2)||(!ocr&&liv>1&&!torna&&volte<2))inc("totale")}
 o.totale=r2(tot);o.righe=righe.length&&vic(righe.reduce((a,r)=>a+r.i+r.v,0),tot,.03)?righe:null;if(!o.righe)inc("iva");
 // data: prima quella accanto a «fattura», «data», «documento»
 const dd=L.map((r,i)=>[date(r),r,i]).filter(x=>x[0].length&&!/scaden|nat[oa] |rep\.|pagamento entro/i.test(x[1])),pref=dd.find(x=>/fattura|data|document|ricevut|emess/i.test(x[1]))||dd.find(x=>/fattura|data doc|document/i.test(L[x[2]-1]||""))||dd[0];
 if(pref){o.data=pref[0][0];const altre=new Set(dd.flatMap(x=>x[0]));if(altre.size>1&&!(!ocr&&/fattura|data|document/i.test(pref[1]))&&!(!ocr&&pref===dd[0]))inc("data");if(ocr&&altre.size!==1)inc("data")}else inc("data");
 // numero
 const n=/(?:fattura|ft\.?|documento)\s*(?:commerciale|elettronica|immediata|accompagnatoria)?\s*(?:n[.°ºr]*|num(?:ero)?\.?)\s*[:.]?\s*([A-Z0-9]*[\/\-]?\d[A-Z0-9\/\-]*(?:\s?\/\s?(?:20)?\d\d\b)?)/i.exec(t);if(n)o.numero=n[1].replace(/\s/g,"");else{const i=L.findIndex(r=>/numero (documento|fattura)/i.test(r));if(i>=0){const m=(L[i+1]||"").match(/(?:^|\s)([A-Z]*\d[\w\/\-]{0,14})\s+\d{1,2}[\/\-.]\d{1,2}[\/\-.]\d{2,4}/i);if(m)o.numero=m[1]}}
 // fornitore
 const pul=s=>s.replace(/\s{3,}.*$/,"").replace(/^[^A-Za-zÀ-ù0-9]+|[^A-Za-zÀ-ù0-9.)]+$/g,"").trim(),norm=s=>s.toLowerCase().replace(/[^a-z0-9]/g,""),nostro=s=>noi.some(x=>{const a=norm(x),b=norm(s);return a.length>3&&(b.includes(a)||a.includes(b)&&b.length>5)});
 const SALTA=/^(spett|fattura|ricevuta|documento|cliente|destinatari|copia|pag(ina)?\b|data|numero|intestat|scontrino|via |corso |piazza |c\.?so |p\.?\s?iva|partita iva|tel|torino|codice|oggetto|cessionario|vendita|prestazione|bolletta|totale|di vendita|descrizione|prezzo|\d{5}\b|cedente|identificativo)/i;
 // chi riceve la fattura non è il fornitore
 noi=[...noi,...L.flatMap((x,i)=>{const m=/(spett\.?(?:\s?\.?le|abile)?|intestatario|intestat[oa] a|cliente|destinatario)\b\.?\s*:?\s*(.*)$/i.exec(x);if(!m||/cessionario/i.test(x))return[];const d=pul(m[2]);return d.length>4?[d]:[pul(L[i+1]||"")]})].filter(x=>x.length>4);
 const den=[...t.matchAll(/(?:denominazione|ragione sociale)\s*:?\s+(.+?)(?=\s{3,}|\n|\s+denominazione|$)/gi)].map(m=>pul(m[1])).find(x=>x&&!nostro(x));
 const ic=L.findIndex(r=>/documento\s+comm|vendita o prest|descrizione/i.test(r)),cand=L.slice(0,ic>=0?Math.min(ic,25):25).map(pul).filter(x=>(x.match(/[A-Za-zÀ-ù]/g)||[]).length>=4&&x.length<70&&!SALTA.test(x)&&!nostro(x)&&!date(x).length&&!importi(x).length),soc=cand.find(x=>/\b(s\.?\s?r\.?\s?l|s\.?\s?p\.?\s?a|s\.?\s?n\.?\s?c|s\.?\s?a\.?\s?s|soc\.? coop)\b/i.test(x));
 o.fornitore=(den||(cand.indexOf(soc)>=0&&cand.indexOf(soc)<6?soc:cand[0])||"").slice(0,120);if(!o.fornitore||ocr||(!den&&!soc&&cand.length&&!/notai|geom|arch|ing\.|studio/i.test(o.fornitore)))inc("fornitore");
 const og=L.findIndex(r=>/^\s*(oggetto|causale)\b/i.test(r));if(og>=0){o.desc=(pul(L[og].replace(/^\s*(oggetto|causale)\s*:?\s*/i,""))||pul(L[og+1]||"")).slice(0,110)}
 o.cat=categoria(t);if(o.cat==="ristrutt")inc("cat");o.scontrino=/documento commerciale|scontrino|di vendita o prestazione/i.test(t);
 o.rogito=r2(L.filter(r=>ROG.test(r)).reduce((a,r)=>{const x=importi(r);return a+(x.length?x[x.length-1]:0)},0));return o}
// ---------- motori caricati solo quando servono ----------
const base=new URL("lib/",(document.currentScript&&document.currentScript.src)||location.href).href;let _pdf,_ocr;
const pdfjs=()=>_pdf||(_pdf=import(base+"pdf.min.mjs").then(m=>{m.GlobalWorkerOptions.workerSrc=base+"pdf.worker.min.mjs";return m}).catch(e=>{_pdf=null;throw new Error("non riesco a preparare la lettura: controlla internet.")}));
const ocr=()=>_ocr||(_ocr=(async()=>{if(!window.Tesseract)await new Promise((s,n)=>{const e=document.createElement("script");e.src=base+"tesseract.min.js";e.onload=s;e.onerror=n;document.head.append(e)});
 const w=await Tesseract.createWorker("ita",1,{workerPath:base+"tesseract-worker.min.js",corePath:base+"tesseract-core-simd-lstm.wasm.js",langPath:base.replace(/\/$/,""),gzip:true,workerBlobURL:false});await w.setParameters({preserve_interword_spaces:"1"});return w})().catch(e=>{_ocr=null;throw new Error("non riesco a preparare la lettura delle foto: controlla internet.")}));
// foto: grigio, luce uniforme (via ombre e carta scura), misura adatta alla lettura
function pulisci(src,w,h){const k=Math.min(3,Math.max(.2,(w>h?2600:Math.min(2400,Math.max(1500,w)))/w)),W=Math.round(w*k),H=Math.round(h*k),m=W*H>9e6?Math.sqrt(9e6/(W*H)):1,c=document.createElement("canvas");c.width=Math.round(W*m);c.height=Math.round(H*m);
 const x=c.getContext("2d",{willReadFrequently:true});x.fillStyle="#fff";x.fillRect(0,0,c.width,c.height);x.imageSmoothingQuality="high";x.drawImage(src,0,0,c.width,c.height);const im=x.getImageData(0,0,c.width,c.height),d=im.data,q=24,w2=Math.ceil(c.width/q),h2=Math.ceil(c.height/q),mx=new Float32Array(w2*h2);
 for(let y=0,i=0;y<c.height;y++)for(let u=0;u<c.width;u++,i+=4){const g=.3*d[i]+.59*d[i+1]+.11*d[i+2];d[i]=g;const j=(y/q|0)*w2+(u/q|0);if(g>mx[j])mx[j]=g}
 const sf=new Float32Array(w2*h2);for(let y=0;y<h2;y++)for(let u=0;u<w2;u++){let s=0,n=0;for(let a=-2;a<=2;a++)for(let b=-2;b<=2;b++){const Y=y+a,X=u+b;if(Y>=0&&X>=0&&Y<h2&&X<w2){s+=mx[Y*w2+X];n++}}sf[y*w2+u]=s/n}
 for(let y=0,i=0;y<c.height;y++){const fy=Math.min(h2-1,Math.max(0,y/q-.5)),y0=fy|0,y1=Math.min(h2-1,y0+1),ty=fy-y0;for(let u=0;u<c.width;u++,i+=4){const fx=Math.min(w2-1,Math.max(0,u/q-.5)),x0=fx|0,x1=Math.min(w2-1,x0+1),tx=fx-x0;
  const f=(sf[y0*w2+x0]*(1-tx)+sf[y0*w2+x1]*tx)*(1-ty)+(sf[y1*w2+x0]*(1-tx)+sf[y1*w2+x1]*tx)*ty;let g=d[i]/(f||1);g=Math.max(0,Math.min(1,(g-.35)/.55))*255;d[i]=d[i+1]=d[i+2]=g;d[i+3]=255}}
 x.putImageData(im,0,0);return c}
async function testoFoto(canvas){const w=await ocr();const r=await w.recognize(canvas,{rotateAuto:true});return r.data.text}
async function foto(src,w,h,noi){const c=pulisci(src,w,h);let t=await testoFoto(c),o=daTesto(t,true,noi);
 if(o.incerti.includes("totale")){const wk=await ocr();await wk.setParameters({tessedit_pageseg_mode:"6"});const t2=(await wk.recognize(c)).data.text;await wk.setParameters({tessedit_pageseg_mode:"3"});const o2=daTesto(t2,true,noi);if(o2.incerti.length<o.incerti.length||(!o.totale&&o2.totale)){for(const k of ["data","fornitore"])if(!o2[k]&&o[k])o2[k]=o[k];o=o2;t=t2}}
 o.testo=t;return o}
async function testoPdf(b,max=5){const P=await pdfjs();let doc;try{doc=await P.getDocument({data:b}).promise}catch(e){throw new Error(/password/i.test(e.name+e.message)?"il PDF è protetto da password.":"il PDF non si apre.")}
 let t="";const np=Math.min(doc.numPages,max);for(let n=1;n<=np;n++){const it=(await(await doc.getPage(n)).getTextContent()).items.filter(i=>i.str.trim()).map(i=>({s:i.str,x:i.transform[4],y:i.transform[5],w:i.width,h:Math.abs(i.transform[3])||10}));it.sort((a,b)=>b.y-a.y||a.x-b.x);
  const R=[];for(const i of it){const r=R.find(r=>Math.abs(r.y-i.y)<Math.min(4,i.h*.45));r?r.l.push(i):R.push({y:i.y,l:[i]})}
  for(const r of R){r.l.sort((a,b)=>a.x-b.x);let s="",f=null;for(const i of r.l){if(f!==null){const g=i.x-f;s+=g>i.h*1.6?"    ":g>i.h*.12?" ":""}s+=i.s;f=i.x+i.w}t+=s+"\n"}}
 return{t,doc}}
const pagina=async doc=>{const pg=await doc.getPage(1),vp=pg.getViewport({scale:1}),v=pg.getViewport({scale:Math.min(4,2000/vp.width)}),c=document.createElement("canvas");c.width=v.width;c.height=v.height;await pg.render({canvasContext:c.getContext("2d"),canvas:c,viewport:v}).promise;return c};
async function pdf(b,noi){const{t,doc}=await testoPdf(b);if(t.replace(/\s/g,"").length>60){const o=daTesto(t,false,noi);o.tipo="pdf";o.testo=t;return o}
 const c=await pagina(doc);const o=await foto(c,c.width,c.height,noi);o.tipo="foto";if(doc.numPages>1)o.avvisi.push("È una scansione: ho letto solo la prima pagina.");return o}
async function file(f,noi=[]){const n=f.name.toLowerCase();if(!f.size)throw new Error("il file è vuoto.");let l;
 if(/\.p7m$/.test(n)){l=daXml(testoXml(daP7m(new Uint8Array(await f.arrayBuffer()))));l.forEach(o=>o.tipo="xml")}
 else if(/\.xml$/.test(n)||/xml/.test(f.type)){l=daXml(testoXml(new Uint8Array(await f.arrayBuffer())));l.forEach(o=>o.tipo="xml")}
 else if(/\.pdf$/.test(n)||f.type==="application/pdf")l=[await pdf(new Uint8Array(await f.arrayBuffer()),noi)];
 else{let im;try{im=await createImageBitmap(f,{imageOrientation:"from-image"})}catch(e){throw new Error("non riesco ad aprire questa foto: usa JPG o PNG.")}const o=await foto(im,im.width,im.height,noi);o.tipo="foto";l=[o]}
 // fattura del notaio: le imposte del rogito vanno in una voce a parte
 return l.flatMap(o=>{if(!o.desc)o.desc="";if(o.cat!=="notaio"||!(o.rogito>0)||o.rogito>=o.totale)return[o];const z=(o.righe||[]).find(r=>!r.a);const k={...o,incerti:[...o.incerti],avvisi:[...o.avvisi],totale:r2(o.totale-o.rogito),righe:o.righe&&z&&z.i>=o.rogito-.01?o.righe.map(r=>r===z?{...r,i:r2(r.i-o.rogito)}:r).filter(r=>r.i>.009):null};
  if(!k.righe&&!k.incerti.includes("iva"))k.incerti.push("iva");return[k,{...o,cat:"imposte",desc:"Imposte pagate con la fattura del notaio",incerti:o.incerti.filter(x=>x!=="iva"&&x!=="cat"),avvisi:[],totale:o.rogito,righe:[{i:o.rogito,a:0,v:0}]}]})}
// ---------- visura catastale ----------
function daVisura(t){if(!/visura|servizi catastali|catasto (dei )?fabbricati/i.test(t))return[];const L=t.split("\n"),U=[],nn=s=>+String(s).replace(/\./g,"").replace(",",".");
 const cap=s=>s.toLowerCase().replace(/(^|[\s'’.])([a-zà-ù])/g,(m,a,b)=>a+b.toUpperCase()).replace(/\b(Di|Del|Della|Dei|Delle|Da|E)\b/g,(m,a,o)=>o?m.toLowerCase():m),com=(/comune di:?\s+([A-ZÀ-Ù' ]{3,40}?)\s*(?:\(|$|\n|\s{3})/im.exec(t)||[])[1]||"";
 const testa=/Foglio:?\s*(\d+)\s+(?:Particella|Mappale|Numero|Num\.?):?\s*(\d+)(?:\s+Sub(?:alterno|\.)?:?\s*(\d+))?/i.exec(t);
 L.forEach((r,i)=>{const m=/(?<![\w\/])([A-F]\s?\/\s?\d{1,2})\s+(\d{1,2}|U)\s+([\d.,]+)\s*(vani|m[²2q]|mq)/i.exec(r);if(!m)return;const pre=(r.slice(0,m.index).match(/\d+/g)||[]).map(Number),u={categoria:m[1].replace(/\s/g,"").toUpperCase(),classe:m[2]};
  if(/vani/i.test(m[4]))u.vani=m[3].replace(".",",");else u.consistenza=nn(m[3]);
  // prima della categoria: [numero riga] foglio particella sub [zona censuaria] [microzona]
  if(testa&&!U.length&&pre.includes(+testa[1])){u.foglio=testa[1];u.particella=testa[2];if(testa[3])u.sub=testa[3]}else{const q=pre[0]<30&&pre.length>3?pre.slice(1):pre;if(q.length>=3){u.foglio=String(q[0]);u.particella=String(q[1]);u.sub=String(q[2])}else if(testa){u.foglio=testa[1];u.particella=testa[2];if(testa[3])u.sub=testa[3]}}
  const dopo=[r,...L.slice(i+1,i+6)].join("\n"),e=/(?:Euro|€)\s*([\d.]+,\d{2})/i.exec(dopo),s=/Total[ei]:?\s*(\d{1,4})(?:\s*m|\b)/i.exec(dopo);const s2=/scoperte[\s*:]*(?:[^\n]*\n)?\s*(\d{1,4})\s*m/i.exec(dopo.slice(0,dopo.search(/\n\s*(Indirizzo|Notifica)/i)+1||undefined));if(s2)u.mq2=s2[1];if(e)u.rendita=e[1];if(s)u.mq=s[1];else if(u.consistenza)u.mq=String(u.consistenza);
  for(let k=i+1;k<Math.min(L.length,i+16);k++){const a=/^\s*(?:Indirizzo|Ubicazione)\s*:?\s+(.{6,120})$/i.exec(L[k])||/^\s*((?:VIA|CORSO|PIAZZA|VIALE|LARGO|STRADA|VICOLO)\s+.{4,100}?\bn\.?\s*\d+.*)$/.exec(L[k]);if(a){const x=a[1].replace(/\s{3,}.*$/,"").trim(),v=/^(.*?)\s+n\.?\s*([\d\w\/]+)/i.exec(x),pn=/\bPiano\s+([\w\-\/]+)/i.exec(x),sc=/\bScala\s+(\w+)/i.exec(x),it=/\bInterno\s+(\w+)/i.exec(x);if(v)u.via=cap(v[1])+" "+v[2];if(pn)u.piano=pn[1].toUpperCase();if(sc)u.scala=sc[1].toUpperCase();if(it)u.interno=it[1].toUpperCase();break}}
  u.comune=cap(com.trim());const k=[u.foglio,u.particella,u.sub].join("/");if(!U.some(x=>[x.foglio,x.particella,x.sub].join("/")===k))U.push(u)});if(testa&&testa[3]){const x=U.filter(u=>u.foglio===testa[1]&&u.particella===testa[2]&&u.sub===testa[3]);if(x.length)return x}return U}
async function visura(f){const{t,doc}=await testoPdf(new Uint8Array(await f.arrayBuffer()),8);if(t.replace(/\s/g,"").length>60)return{U:daVisura(t),foto:false};const c=await pagina(doc);return{U:daVisura(await testoFoto(pulisci(c,c.width,c.height))),foto:true}}
// ---------- preventivo o computo: una riga vale solo se quantità × prezzo = importo ----------
function righePrev(t){const N='-?\\d{1,3}(?:[.\\s]\\d{3})*(?:,\\d{1,3})|-?\\d+(?:[.,]\\d{1,3})?',num=s=>{s=s.replace(/\s/g,"");if(s.includes(","))s=s.replace(/\./g,"").replace(",",".");else if(/^\d{1,3}(\.\d{3})+$/.test(s))s=s.replace(/\./g,"");return parseFloat(s)},UM=/^(mq|m2|m²|ml|mt|m|mc|m3|m³|cad\.?|cadauno|n\.?|nr\.?|n°|pz\.?|a corpo|corpo|ac|kw|h|ore|ton|t)$/i,R=[];let testo=[];
 for(const riga of t.split("\n")){const r=riga.replace(/€|EUR\b|Euro\b/gi," ").trim();if(!r){testo=[];continue}const f=[...r.matchAll(new RegExp("(?<![\\w,.\\/])("+N+")(?![\\w\\/%])","g"))].map(m=>({v:num(m[1]),i:m.index,e:m.index+m[0].length}));let ok=null;
  for(let k=f.length-1;k>=2&&!ok;k--)for(let b=k-1;b>=1&&!ok;b--)for(let a=b-1;a>=0&&!ok;a--){const q=f[a].v,p=f[b].v,x=f[k].v;if(q>0&&p>0&&x>0&&Math.abs(q*p-x)<=Math.max(.06,x*.002)&&!(q===1&&p===1))ok={q,pu:p,i:f[a].i}}
  if(!ok&&f.length>=2){const[a,b]=f.slice(-2);if(a.v>0&&a.v===b.v&&/a corpo|corpo/i.test(r))ok={q:1,pu:a.v,i:a.i,um:"a corpo"}}
  if(ok){let d=r.slice(0,ok.i).trim(),um=ok.um||"";const w=/(?:^|\s)(a corpo|\S+)$/i.exec(d);if(w&&UM.test(w[1])){um=w[1];d=d.slice(0,w.index).trim()}else{const z=/^\s*(mq|m2|m²|ml|mc|cad\.?|n\.?|nr\.?|pz\.?|a corpo|corpo)\b/i.exec(r.slice(ok.i).replace(/^[\d.,\s]+/,""));if(z)um=z[1]}
   d=d.replace(/^(\d{1,3}(\.\d{1,3})*[.)]?|[A-Z]{1,3}[.\-]?\d{1,3}(\.\d+)*)\s+/,"");if(testo.length&&d.length<60)d=[...testo.slice(-3),d].join(" ").trim();R.push({d:d.replace(/\s+/g," ").slice(0,400),um,q:ok.q,pu:ok.pu});testo=[]}
  else if(!f.length&&/[a-zà-ù]{4}/i.test(r)&&!/descrizione|quantit|importo|prezzo|totale|preventivo|spett|p\.? ?iva|tel|e-?mail|pagina/i.test(r))testo.push(r.replace(/\s+/g," "));else if(/totale|descrizione|quantit/i.test(r))testo=[]}
 return R}
async function preventivo(f,noi){let t="",foto=false;if(/^image\//.test(f.type)){const im=await createImageBitmap(f,{imageOrientation:"from-image"});t=await testoFoto(pulisci(im,im.width,im.height));foto=true}else{const r=await testoPdf(new Uint8Array(await f.arrayBuffer()),15);t=r.t;if(t.replace(/\s/g,"").length<60){const c=await pagina(r.doc);t=await testoFoto(pulisci(c,c.width,c.height));foto=true}}
 const o=daTesto(t,foto,noi),righe=righePrev(t),s=righe.reduce((a,r)=>a+r.q*r.pu,0),al=/IVA[^\n%]{0,25}?\b(10|22|4)\s?%|\b(10|22|4)\s?%\s*(?:di\s*)?IVA/i.exec(t),A=al?+(al[1]||al[2]):undefined;
 const imp=/(?:totale\s+(?:imponibile|lavori|netto|preventivo)|imponibile|totale\s+(?:IVA esclusa|senza IVA|complessivo))[^\d\n]{0,30}([\d.]+,\d{2})/i.exec(t),T=imp?parseFloat(imp[1].replace(/\./g,"").replace(",",".")):0;
 return{ditta:o.fornitore||"",data:o.data||"",al:A,righe,totale:T||(o.totale&&A?Math.round(o.totale/(1+A/100)*100)/100:o.totale||0),manca:righe.length&&T&&Math.abs(T-s)>1?`Nel documento il totale è ${T.toLocaleString("it-IT",{minimumFractionDigits:2,useGrouping:"always"})} €, le voci lette fanno ${s.toLocaleString("it-IT",{minimumFractionDigits:2,maximumFractionDigits:2,useGrouping:"always"})} €: ne manca qualcuna.`:foto?"È una foto o una scansione: guarda bene i numeri.":""}}
return{preventivo,righePrev,visura,daVisura,file,daXml,daTesto,daP7m}})();
// aliquota unica, più aliquote o da indicare
const ALIQ=[["","IVA da indicare"],["22","22%"],["10","10%"],["5","5%"],["4","4%"],["0","Senza IVA"],["m","Più aliquote"]];
const alDi=(righe,tot)=>{const l=(righe||[]).filter(r=>r.i||r.v);if(!l.length)return{al:""};if(l.length===1&&Math.abs(l[0].i*l[0].a/100-l[0].v)<.03)return{al:String(l[0].a)};return{al:"m",righe:l}};
// imponibile, IVA e parte senza IVA di una voce; null se non si sa
function ivaDi(v){const t=Number(v.importo)||0,a=v.al;if(a===undefined||a===null||a==="")return null;const c=n=>Math.round(n*100)/100;if(a==="0")return{imp:0,iva:0,es:t};
 if(a==="m"){const l=v.righe||[],s=l.reduce((x,r)=>x+r.i+r.v,0),k=s?t/s:0,iva=c(l.reduce((x,r)=>x+r.v,0)*k),es=c(l.reduce((x,r)=>x+(r.a?0:r.i),0)*k);return{imp:c(t-iva-es),iva,es}}
 const imp=c(t/(1+a/100));return{imp,iva:c(t-imp),es:0}}
const testoIva=v=>{const x=ivaDi(v);return!x?"IVA da indicare":x.iva?`Imponibile ${euro(x.imp)} · IVA ${euro(x.iva)}${x.es?` · senza IVA ${euro(x.es)}`:""}`:"Senza IVA"};
// riquadro per scegliere l'IVA: usato nella conferma e nelle voci già scritte
function boxIva(e,v,cambia=()=>{}){const num=s=>{s=String(s).replace(/[€\s]/g,"");if(s.includes(","))s=s.replace(/\./g,"").replace(",",".");return parseFloat(s)||0},tx=n=>n?n.toLocaleString("it-IT",{minimumFractionDigits:2,maximumFractionDigits:2,useGrouping:"always"}):"";
 const dis=()=>{e.innerHTML=`<label class="lgC">IVA<select data-i="al">${ALIQ.map(([k,l])=>`<option value="${k}"${k===(v.al??"")?" selected":""}>${l}</option>`).join("")}</select></label>`+(v.al==="m"?`<div class="lgR"><b>Imponibile</b><b>Aliquota</b><b>IVA</b><b></b>${(v.righe||[]).map((r,i)=>`<input inputmode="decimal" data-r="${i}" data-c="i" value="${tx(r.i)}" aria-label="Imponibile"><select data-r="${i}" data-c="a" aria-label="Aliquota">${[22,10,5,4,0].map(a=>`<option value="${a}"${a===r.a?" selected":""}>${a?a+"%":"Senza"}</option>`).join("")}</select><input inputmode="decimal" data-r="${i}" data-c="v" value="${tx(r.v)}" aria-label="IVA"><button type="button" data-t="${i}" aria-label="Togli la riga">×</button>`).join("")}</div><button type="button" class="btn" data-piu>+ Riga</button>`:"")+`<p class="note" data-o></p>`;out()};
 const out=()=>{const o=e.querySelector("[data-o]"),s=(v.righe||[]).reduce((a,r)=>a+r.i+r.v,0),d=v.al==="m"?Math.round(((Number(v.importo)||0)-s)*100)/100:0;o.textContent=v.al?testoIva(v)+(Math.abs(d)>.03?`. Le righe fanno ${euro(s)}: ${d>0?"mancano":"sono di troppo"} ${euro(Math.abs(d))}.`:""):""};
 e.onchange=x=>{const t=x.target;if(t.dataset.i){v.al=t.value;if(v.al==="m"){if(!v.righe?.length)v.righe=[{i:0,a:22,v:0}]}else delete v.righe;dis()}else if(t.dataset.c){const r=v.righe[t.dataset.r];r[t.dataset.c]=num(t.value.replace(/%/,""));if(t.dataset.c!=="v")r.v=Math.round(r.i*r.a)/100;dis()}cambia()};
 e.onclick=x=>{if(x.target.dataset.t!==undefined){v.righe.splice(+x.target.dataset.t,1);dis();cambia()}if(x.target.dataset.piu!==undefined){v.righe.push({i:0,a:0,v:0});dis()}};dis();return out}
// ---------- finestra «Carica fattura o scontrino» ----------
// opt: imm [[id,nome]], qui, cats, noi [nomi], iva, paga(id), doppione(x), salva(x,file)
async function caricaDocumenti(files,opt){files=[...files];if(!files.length)return;let d=document.getElementById("dLg");if(!d){d=document.createElement("dialog");d.id="dLg";document.body.append(d)}
 const voci=[],err=[];let chiusa=false;d.onclose=()=>chiusa=true;d.oncancel=e=>{if(voci.some(v=>v.inviando))e.preventDefault()};d.innerHTML=`<h3>Carica fattura o scontrino</h3><p id="lgP" role="status">Leggo il documento…</p><div class="bar"><button type="button" class="btn" id="lgS">Annulla</button></div>`;d.querySelector("#lgS").onclick=()=>d.close();if(!d.open)d.showModal();
 for(const [k,f] of files.entries()){if(chiusa)return;d.querySelector("#lgP").textContent=`Leggo ${files.length>1?`${k+1} di ${files.length}: `:""}${f.name}…${/^image/.test(f.type)?" Le foto richiedono qualche secondo.":""}`;
  let l;try{l=await LEGGI.file(f,opt.noi||[])}catch(x){l=[{data:"",fornitore:"",numero:"",desc:"",totale:0,righe:null,cat:"ristrutt",tipo:"no",incerti:["totale","data","fornitore","iva","cat"],avvisi:["Non l'ho letto: "+(/[a-zà]/.test(x.message||"")&&!/undefined|Error|null/.test(x.message)?x.message:"formato non riconosciuto.")+" Scrivi i dati a mano: il file viene comunque allegato."]}]}
  for(const o of l){const v={f,tipo:o.tipo,data:o.data,forn:o.fornitore,desc:[o.numero?(o.scontrino?"Scontrino n. ":"Fattura n. ")+o.numero:o.scontrino?"Scontrino":"",o.desc].filter(Boolean).join(" · ").slice(0,190),importo:o.totale,cat:opt.cats.some(c=>c[0]===o.cat)?o.cat:opt.cats.some(c=>c[0]==="altreAcq")&&o.cat!=="ristrutt"?"altreAcq":"ristrutt",imm:opt.qui||"",inc:new Set(o.incerti),avvisi:o.avvisi,...alDi(o.righe,o.totale),pagata:true,si:true};if(v.al==="")delete v.righe;if(!v.data)v.inc.add("data");const dp=opt.doppione?.(v);if(dp){v.avvisi=[...v.avvisi,dp];v.si=false}voci.push(v)}}
 if(chiusa)return;
 const DA={xml:"Letta dalla fattura elettronica",pdf:"Letta dal PDF",foto:"Letta dalla foto: controlla bene",no:"Da scrivere a mano"},g=k=>v=>v.inc.has(k)?" lgG":"",tx=n=>n?n.toLocaleString("it-IT",{minimumFractionDigits:2,maximumFractionDigits:2,useGrouping:"always"}):"";
 d.innerHTML=`<h3>${voci.length>1?`Controlla ${voci.length} spese`:"Controlla la spesa"}</h3>${voci.some(v=>v.inc.size)?'<p class="note">In giallo quello di cui non sono sicuro.</p>':""}<form method="dialog"><div id="lgL">${voci.map((v,n)=>`<fieldset class="lgV" data-n="${n}"><legend>${escH(v.f.name)}</legend>${v.avvisi.map(a=>`<p class="lgA">${escH(a)}</p>`).join("")}<p class="note">${DA[v.tipo]||""}</p>${voci.length>1||v.avvisi.length?`<label class="lgK"><input type="checkbox" data-k="si"${v.si?" checked":""}> Aggiungi questa spesa</label>`:""}
 <div class="lgF"><label class="${g("totale")(v)}">Totale pagato, IVA compresa (€)<input data-k="importo" inputmode="decimal" value="${tx(v.importo)}"></label><label class="${g("data")(v)}">Data<input type="date" data-k="data" value="${v.data}"></label><label class="${g("fornitore")(v)}">Fornitore<input data-k="forn" maxlength="120" value="${escH(v.forn)}"></label><label>Descrizione<input data-k="desc" maxlength="190" value="${escH(v.desc)}" placeholder="Che cosa hai pagato"></label><label class="${g("cat")(v)}">Categoria<select data-k="cat">${opt.cats.map(c=>`<option value="${c[0]}"${c[0]===v.cat?" selected":""}>${escH(c[1])}</option>`).join("")}</select></label><label>Immobile<select data-k="imm">${v.imm?"":'<option value="">Scegli…</option>'}${opt.imm.map(i=>`<option value="${escH(i[0])}"${i[0]===v.imm?" selected":""}>${escH(i[1])}</option>`).join("")}</select></label></div>${opt.iva?`<div class="lgI${g("iva")(v)}"></div>`:""}${opt.paga?`<label class="lgK lgP"><input type="checkbox" data-k="pagata" checked> Già pagata</label>`:""}<p class="todo lgE" role="alert"></p></fieldset>`).join("")}</div><div class="bar" style="margin-top:14px"><button class="btn pri2 pri" id="lgO"></button><button type="button" class="btn" id="lgN">Annulla</button></div></form>`;
 const num=s=>{s=String(s).replace(/[€\s]/g,"");const seg=/^-/.test(s)?-1:1;s=s.replace("-","");if(s.includes(","))s=s.replace(/\./g,"").replace(",",".");else if(/^\d{1,3}(\.\d{3})+$/.test(s))s=s.replace(/\./g,"");return/^\d+(\.\d+)?$/.test(s)?seg*s:NaN};
 const conta=()=>{const n=voci.filter(v=>v.si&&!v.fatta).length;d.querySelector("#lgO").textContent=n===1?"Conferma e aggiungi":`Conferma e aggiungi ${n} spese`;d.querySelector("#lgO").disabled=!n;d.querySelectorAll(".lgV").forEach((e,i)=>{const v=voci[i];e.classList.toggle("lgNo",!v.si);const p=e.querySelector(".lgP");if(p)p.hidden=!opt.paga(v.imm)})};
 d.querySelectorAll(".lgV").forEach((e,i)=>{const v=voci[i],b=e.querySelector(".lgI"),out=b&&boxIva(b,v,()=>b.classList.remove("lgG"));e.addEventListener("input",x=>{const k=x.target.dataset.k;if(!k)return;v[k]=x.target.type==="checkbox"?x.target.checked:k==="importo"?num(x.target.value):x.target.value;x.target.closest("label").classList.remove("lgG");e.querySelector(".lgE").textContent="";if(k==="importo"&&out)out();conta()})});
 conta();d.querySelector("#lgN").onclick=()=>d.close();
 d.querySelector("form").onsubmit=async e=>{e.preventDefault();const E=[...d.querySelectorAll(".lgV")];let ko=null;voci.forEach((v,i)=>{if(!v.si||v.fatta)return;const m=!v.importo||!isFinite(v.importo)?"Scrivi il totale, per esempio 125,50.":!v.data?"Scrivi la data.":!v.imm?"Scegli l'immobile.":!v.desc.trim()&&!v.forn.trim()?"Scrivi il fornitore o la descrizione.":"";E[i].querySelector(".lgE").textContent=m;if(m&&!ko)ko=E[i]});if(ko){ko.scrollIntoView({block:"center"});return}
  const b=d.querySelector("#lgO");b.disabled=true;d.querySelector("#lgN").disabled=true;let n=0,k=0;const nok=[];for(const [i,v] of voci.entries()){if(!v.si||v.fatta)continue;b.textContent=`Salvo ${++k}…`;v.inviando=true;try{const w=await opt.salva(v,v.f);v.fatta=true;n++;if(w)nok.push(v.f.name+": "+w)}catch(x){E[i].querySelector(".lgE").textContent="Non salvata: "+x.message;ko=E[i]}v.inviando=false;if(v.fatta)E[i].hidden=true}
  d.querySelector("#lgN").disabled=false;if(ko){conta();return}d.close();opt.fine?.(n,nok)}}
document.head.insertAdjacentHTML("beforeend",`<style>
#dLg,#dIva{border:1px solid var(--line);border-radius:16px;background:var(--bg);color:var(--ink);padding:22px;width:min(720px,calc(100vw - 20px));max-height:calc(100dvh - 20px);overflow:auto}#dLg::backdrop,#dIva::backdrop{background:#0008}
#dLg h3,#dIva h3{margin:0 0 8px;font-size:22px}#dLg .bar,#dIva .bar{display:flex;flex-wrap:wrap;gap:8px}#dLg .bar .pri{width:auto;margin:0}
.lgV{border:1px solid var(--line);border-radius:12px;padding:6px 14px 14px;margin:12px 0 0;min-width:0}.lgV legend{font-weight:600;font-size:15px;padding:0 6px;overflow-wrap:anywhere;max-width:100%}.lgV[hidden]{display:none}
.lgF{display:grid;grid-template-columns:repeat(auto-fit,minmax(210px,1fr));gap:12px;margin-top:8px}.lgF label,.lgC{display:block;margin:0;font-size:14px;color:var(--mute)}
.lgF input,.lgF select,.lgC select,.lgR input,.lgR select{display:block;width:100%;min-height:46px;margin:4px 0 0;box-sizing:border-box;border:1px solid var(--line);border-radius:9px;background:var(--field);color:var(--ink);font:500 16px Inter,system-ui,sans-serif;padding:9px 11px}
.lgG input,.lgG select{border-color:light-dark(#d08a00,#e0a030);background:light-dark(#fff6d9,#33280a)}.lgI{margin-top:12px}.lgC{max-width:230px}
.lgR{display:grid;grid-template-columns:minmax(0,1fr) 6.5em minmax(0,1fr) 40px;gap:6px;margin:8px 0;align-items:center}.lgR b{font-size:13px;font-weight:500;color:var(--mute)}.lgR button{border:0;background:none;color:var(--mute);font-size:20px;min-height:44px;padding:0;cursor:pointer}
.lgK{display:flex;align-items:center;gap:8px;margin-top:10px;font-size:15px;color:var(--ink);min-height:40px}.lgK[hidden]{display:none}.lgK input{width:20px;height:20px;min-height:0;margin:0;flex:none}
.lgA{background:light-dark(#fff4e0,#2a1d06);color:light-dark(#7a4a00,#ffc46b);border-radius:8px;padding:8px 10px;margin:6px 0;font-size:14px}.lgNo .lgF,.lgNo .lgI,.lgNo .lgP{opacity:.45}.lgE{color:var(--red);font-weight:600;margin:8px 0 0}.lgE:empty{display:none}
.carica{position:relative;cursor:pointer;display:inline-flex;align-items:center}.carica input{position:absolute;opacity:0;width:1px;height:1px;min-height:0}.carica:focus-within{outline:3px solid var(--gd);outline-offset:2px}
</style>`);
