/* =====================================================================
   CONFIGURACIÓN — edita aquí
   portada: ruta a tu imagen (ya vienen en assets/portadas/). Cámbiala por la tuya
            cuando quieras. Si pones null, se usa la 1ª página del PDF.
   c1 / c2: colores de respaldo mientras carga la portada.
   ===================================================================== */
const LIBROS = [
  { id:'v1', titulo:'Volumen 1', pdf:'libros/vol1.pdf', portada:'assets/portadas/vol1.jpg', c1:'#6e6135', c2:'#14122a' },
  { id:'v2', titulo:'Volumen 2', pdf:'libros/vol2.pdf', portada:'assets/portadas/vol2.jpg', c1:'#4d6e35', c2:'#14122a' },
  { id:'v3', titulo:'Volumen 3', pdf:'libros/vol3.pdf', portada:'assets/portadas/vol3.jpg', c1:'#356e49', c2:'#14122a' },
  { id:'v4', titulo:'Volumen 4', pdf:'libros/vol4.pdf', portada:'assets/portadas/vol4.jpg', c1:'#35666e', c2:'#14122a' },
  { id:'v5', titulo:'Volumen 5', pdf:'libros/vol5.pdf', portada:'assets/portadas/vol5.jpg', c1:'#35396e', c2:'#14122a' },
  { id:'v6', titulo:'Volumen 6', pdf:'libros/vol6.pdf', portada:'assets/portadas/vol6.jpg', c1:'#5d356e', c2:'#14122a' },
  { id:'v7', titulo:'Volumen 7', pdf:'libros/vol7.pdf', portada:'assets/portadas/vol7.jpg', c1:'#6e3552', c2:'#14122a' },
  { id:'v8', titulo:'Volumen 8', pdf:'libros/vol8.pdf', portada:'assets/portadas/vol8.jpg', c1:'#6e4435', c2:'#14122a' },
  { id:'v9', titulo:'Volumen 9', pdf:'libros/vol9.pdf', portada:'assets/portadas/vol9.jpg', c1:'#6b6e35', c2:'#14122a' },
  { id:'v10', titulo:'Volumen 10', pdf:'libros/vol10.pdf', portada:'assets/portadas/vol10.jpg', c1:'#3e6e35', c2:'#14122a' },
  { id:'v11', titulo:'Volumen 11', pdf:'libros/vol11.pdf', portada:'assets/portadas/vol11.jpg', c1:'#356e58', c2:'#14122a' },
  { id:'v12', titulo:'Volumen 12', pdf:'libros/vol12.pdf', portada:'assets/portadas/vol12.jpg', c1:'#35576e', c2:'#14122a' },
  { id:'v13', titulo:'Volumen 13', pdf:'libros/vol13.pdf', portada:'assets/portadas/vol13.jpg', c1:'#3f356e', c2:'#14122a' },
  { id:'v14', titulo:'Volumen 14', pdf:'libros/vol14.pdf', portada:'assets/portadas/vol14.jpg', c1:'#6c356e', c2:'#14122a' },
  { id:'esp', titulo:'Cuento corto especial', pdf:'libros/especial.pdf', portada:'assets/portadas/especial.jpg', c1:'#5a4a3a', c2:'#14122a' },
];
const LECTOR = { portadaEsPagina1:true };   // true: la página 1 del PDF es la portada, y al abrir el libro se ve desde la página 2. Ponlo en false si tu PDF no trae portada.
const FONDO = { blurInicial:4, blurMaximo:18, oscuridad:.35 };   // blur en px, oscuridad 0–1
/* ===================================================================== */

pdfjsLib.GlobalWorkerOptions.workerSrc='https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';
const $=s=>document.querySelector(s), docs={};
const guardar=(id,d)=>{try{localStorage.setItem('86:'+id,JSON.stringify(d))}catch(e){}};
const leer=id=>{try{return JSON.parse(localStorage.getItem('86:'+id))||{}}catch(e){return{}}};
const abrirPdf=b=>docs[b.id]??=pdfjsLib.getDocument({url:b.pdf,disableRange:true}).promise.catch(e=>{delete docs[b.id];throw e});

/* --- fondo: blur crece al bajar; logo según luminosidad del fondo --- */
const root=document.documentElement.style;
root.setProperty('--ov',FONDO.oscuridad);
const alScroll=()=>{const t=Math.min(scrollY/innerHeight,1);root.setProperty('--b',FONDO.blurInicial+(FONDO.blurMaximo-FONDO.blurInicial)*t+'px');root.setProperty('--ov',FONDO.oscuridad+.3*t)};
addEventListener('scroll',alScroll,{passive:true});alScroll();
(()=>{const i=new Image();i.src='assets/fondo.webp';i.onload=()=>{try{const c=document.createElement('canvas');c.width=c.height=32;const x=c.getContext('2d');x.drawImage(i,0,0,32,32);const d=x.getImageData(0,0,32,32).data;let s=0;for(let k=0;k<d.length;k+=4)s+=.299*d[k]+.587*d[k+1]+.114*d[k+2];const lum=s/1024/255*(1-FONDO.oscuridad)+.08*FONDO.oscuridad;$('#logo').src=$('#logoC').src=lum>.55?'assets/logo-negro.svg':'assets/logo-blanco.svg'}catch(e){}}})();

/* --- fondo: portada del último libro terminado --- */
function ponerFondo(b){if(!b?.portada)return;guardar('fondo',{src:b.portada});$('#fondo').style.backgroundImage=`url("${b.portada}")`}
{const f=leer('fondo').src;if(f)$('#fondo').style.backgroundImage=`url("${f}")`}

/* --- pétalos --- */
for(let i=0;i<14;i++){const s=document.createElement('span');s.style.cssText=`left:${Math.random()*110}vw;animation-duration:${9+Math.random()*9}s;animation-delay:${Math.random()*12}s;transform:scale(${.6+Math.random()})`;$('#petalos').append(s)}

/* --- estante --- */
const estante=$('#estante');
LIBROS.forEach((b,i)=>{
  const el=document.createElement('div');el.className='libro';el.tabIndex=0;el.setAttribute('role','button');el.onkeydown=e=>{if(e.target===el&&(e.key==='Enter'||e.key===' ')){e.preventDefault();abrirAnim(b)}};
  el.style.cssText=`--i:${i};--r:${(i%2?1:-1)*(8+Math.random()*14)}deg;--c1:${b.c1};--c2:${b.c2}`;
  el.innerHTML=`<div class="portada"></div><h3>${b.titulo}</h3><small></small><div class="avance"><i></i></div>`;
  el.onclick=()=>abrirAnim(b);estante.append(el);b.el=el;
  const p=el.querySelector('.portada');
  if(b.portada){const im=new Image();im.loading='lazy';im.decoding='async';im.src=b.portada;im.alt=b.titulo;p.append(im)}
  else abrirPdf(b).then(async d=>{const pg=await d.getPage(1),v=pg.getViewport({scale:.9}),c=document.createElement('canvas');c.width=v.width;c.height=v.height;await pg.render({canvasContext:c.getContext('2d'),viewport:v}).promise;p.append(c)}).catch(()=>{});
  marcar(b);
});
async function marcar(b){const g=leer(b.id);if(!g.page)return;const d=g.total?{numPages:g.total}:await abrirPdf(b).catch(()=>null);if(!d)return;
  b.el.querySelector('small').textContent=`Página ${g.page} de ${d.numPages}`;b.el.querySelector('.avance i').style.width=g.page/d.numPages*100+'%'}
const io=new IntersectionObserver((es,o)=>{let i=0;es.forEach(e=>{if(e.isIntersecting){e.target.style.setProperty('--d',i++*.16+'s');e.target.classList.add('in');o.unobserve(e.target)}})},{threshold:.2});
LIBROS.forEach(b=>io.observe(b.el));

/* --- lector tipo libro --- */
const prep={},caches={};
let VISTA=(()=>{try{return localStorage.getItem('86:vista')}catch(e){}})()||((innerWidth>=900&&innerWidth>innerHeight)?'doble':'simple');
const S={b:null,pdf:null,n:0,P0:2,m:0,w:0,h:0,single:false,spine:0,f:0,busy:0,anim:0,cont:false,page:1,sheets:new Map(),cache:null,obs:null,libro:null};
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const D=ms=>matchMedia('(prefers-reduced-motion:reduce)').matches?1:ms;
const fMax=()=>S.single?S.m:Math.ceil(S.m/2), kMax=()=>S.single?S.m:Math.floor(S.m/2);
const pdfDe=j=>j>=1&&j<=S.m?j+S.P0-1:null;
const frontJ=k=>S.single?k:2*k, backJ=k=>S.single?null:2*k+1;
const vis=f=>f<1?[]:(S.single?[pdfDe(f)]:[pdfDe(2*f-1),pdfDe(2*f)]).filter(Boolean);
const fDe=p=>{const j=Math.max(1,p-S.P0+1),f=S.single?j:Math.ceil(j/2);return Math.max(1,Math.min(fMax(),f))};
const tf=(k,f)=>k<f?`translateZ(${(k-f+4)*.6}px) rotateY(-180deg)`:`translateZ(${-(k-f)*.6}px) rotateY(0deg)`;
const shift=f=>!S.single&&f===0?`translateX(${-S.w/2}px)`:'translateX(0px)';

async function prepararDoc(b){
  const P=prep[b.id]??={};
  if(!P.pdf){P.pdf=await abrirPdf(b);P.n=P.pdf.numPages;const v=(await P.pdf.getPage(1)).getViewport({scale:1});P.ratio=v.width/v.height}
  S.pdf=P.pdf;S.n=P.n;S.P0=LECTOR.portadaEsPagina1?2:1;S.m=Math.max(0,S.n-S.P0+1);
  if(b.portada)await new Promise(r=>{const i=new Image();i.onload=i.onerror=r;i.src=b.portada});
}
function medir(){
  const P=prep[S.b.id];
  const aW=innerWidth-(S.single?12:56),aH=innerHeight-($('.barra').offsetHeight||50)-56;
  S.h=Math.floor(Math.min(aH,aW/((S.single?1:2)*P.ratio)));S.w=Math.floor(S.h*P.ratio);S.spine=S.single?0:S.w;
  const key=S.w+'x'+S.h,C=caches[S.b.id];
  if(!C||C.key!==key)caches[S.b.id]={key,map:new Map()};S.cache=caches[S.b.id].map;
  const W=S.single?S.w:2*S.w;$('#flyer').style.cssText=`width:${W}px;height:${S.h}px;margin:${-S.h/2}px 0 0 ${-W/2}px`;
}
function renderPage(p){
  let c=S.cache.get(p);if(c)return c;
  c=(async()=>{const pg=await S.pdf.getPage(p),dpr=Math.min(devicePixelRatio||1,2),v1=pg.getViewport({scale:1}),k=Math.min(Math.min(S.w/v1.width,S.h/v1.height)*dpr,1500/Math.max(v1.width,v1.height)),v=pg.getViewport({scale:k}),cv=document.createElement('canvas');
    cv.width=Math.round(v.width);cv.height=Math.round(v.height);await pg.render({canvasContext:cv.getContext('2d',{alpha:false}),viewport:v}).promise;return cv})();
  S.cache.set(p,c);c.catch(()=>S.cache.delete(p));return c;
}
function llenar(f,p){f._p=p;if(p)renderPage(p).then(c=>{if(f._p===p&&f.isConnected)f.prepend(c)}).catch(()=>{})}
function cara(k,front){
  const f=document.createElement('div');f.className='f '+(front||S.single?'R':'L')+(front?'':' b');f.innerHTML='<i class="sh"></i>';
  if(k===0&&front){
    f.classList.add('cov');const b=S.b,p=document.createElement('div');p.className='portada';p.style.cssText=`--c1:${b.c1};--c2:${b.c2};width:100%;height:100%`;f.prepend(p);
    if(b.portada){const i=new Image();i.src=b.portada;p.append(i)}else renderPage(1).then(c=>{const k=document.createElement('canvas');k.width=c.width;k.height=c.height;k.getContext('2d').drawImage(c,0,0);p.append(k)});
  }else llenar(f,pdfDe(front?frontJ(k):backJ(k)));
  return f;
}
function crearHoja(k,fRef){
  const el=document.createElement('div');el.className='hj';el.style.cssText=`left:${S.spine}px;width:${S.w}px;height:${S.h}px;transform:${tf(k,fRef)}`;
  el.append(cara(k,true),cara(k,false));S.sheets.set(k,el);S.libro.append(el);
}
function construir(){
  const l=S.libro=$('#libro');l.className='';S.sheets.clear();
  l.innerHTML=`<div class="suelo"></div><div class="pila" style="left:${S.spine}px;width:${S.w}px;height:${S.h}px"></div>`+(S.single?'':`<div class="pila l" style="left:0;width:${S.w}px;height:${S.h}px"></div><div class="lomo" style="left:${S.w-26}px;height:${S.h}px"></div>`);
}
function asegurar(f,fRef){
  const lo=S.single?Math.max(0,f-2):Math.max(0,f-3),hi=Math.min(kMax(),f+3);
  for(const[k,el]of S.sheets)if(k<lo||k>hi){el.remove();S.sheets.delete(k)}
  for(let k=lo;k<=hi;k++)if(!S.sheets.has(k))crearHoja(k,fRef);
}
function montar(){
  asegurar(S.f,S.f);
  S.sheets.forEach((el,k)=>{el.style.transform=tf(k,S.f);el.style.display=S.single&&k<S.f?'none':''});
  S.libro.style.transform=shift(S.f);S.libro.classList.toggle('abierto',S.f>0);
}
function progreso(){
  S.page=S.f===0?1:pdfDe(S.single?S.f:2*S.f-1)||S.n;
  guardar(S.b.id,{page:S.page,total:S.n});guardar('ultimo',{id:S.b.id,modo:'leer'});if(S.f>0&&S.f===fMax())ponerFondo(S.b);marcar(S.b);
}
async function girar(dir){
  if(S.busy||S.cont)return;const fo=S.f,fn=fo+dir;if(fn<0||fn>fMax())return;
  S.busy=1;indicar(fn);
  asegurar(fn,fo);const k=dir>0?fo:fo-1,el=S.sheets.get(k);
  await Promise.race([Promise.all(vis(fn).map(renderPage)),sleep(800)]).catch(()=>{});
  const dur=D(1050),ease='cubic-bezier(.5,.05,.2,1)',to=tf(k,fn);
  el.style.display='';el.style.transform=to;S.libro.classList.toggle('abierto',fn>0);
  const run=[el.animate([{transform:tf(k,fo)},{transform:'translateZ(7px) rotateY(-90deg)',offset:.5},{transform:to}],{duration:dur,easing:ease})];
  el.querySelectorAll('.sh').forEach(s=>s.animate([{opacity:0},{opacity:.45,offset:.5},{opacity:0}],{duration:dur,easing:'ease-in-out'}));
  if(!S.single&&(fo===0||fn===0)){S.libro.style.transform=shift(fn);run.push(S.libro.animate([{transform:shift(fo)},{transform:shift(fn)}],{duration:dur,easing:'ease-in-out'}))}
  await Promise.all(run.map(a=>a.finished));
  S.f=fn;montar();progreso();S.busy=0;precarga();
}
async function saltar(fn){
  if(S.busy)return;fn=Math.max(1,Math.min(fMax(),fn));if(fn===S.f)return;S.busy=1;
  await Promise.race([Promise.all(vis(fn).map(renderPage)),sleep(900)]).catch(()=>{});
  const a=S.libro.animate([{opacity:1},{opacity:0}],{duration:D(200),fill:'forwards'});await a.finished;
  S.f=fn;montar();progreso();indicar(fn);a.cancel();
  await S.libro.animate([{opacity:0},{opacity:1}],{duration:D(300)}).finished;S.busy=0;precarga();
}
let pre=0;
async function precarga(){
  const id=++pre,f=S.f,ps=[];
  for(let d=1;d<=4;d++)ps.push(...vis(f+d));ps.push(...vis(f-1),...vis(f-2),...vis(f));
  for(const p of ps){if(id!==pre||!$('#lector').classList.contains('on'))return;await renderPage(p).catch(()=>{});await sleep(40)}
  for(const p of [...S.cache.keys()])if(p>8&&Math.abs(p-S.page)>7)S.cache.delete(p);
}
function paso(d){if(S.anim||S.busy||S.cont)return;if(d<0&&S.f===0)return cerrar();girar(d)}

/* --- abrir: pantalla de carga + animación del libro --- */
async function abrirAnim(b){
  const L=$('#lector');if(S.anim||L.classList.contains('on'))return;S.anim=1;
  const nuevo=!(caches[b.id]&&caches[b.id].ready),t0=performance.now();
  if(nuevo)$('#carga').classList.add('on');
  try{
    S.b=b;S.single=VISTA==='simple';marcarVista();L.classList.add('on','oculto');document.body.classList.add('lock');
    $('#tit').textContent=b.titulo;
    await prepararDoc(b);medir();construir();S.f=0;montar();
    await Promise.all([document.fonts.ready,...Array.from({length:Math.min(8,S.n)},(_,i)=>renderPage(i+1))]);
    caches[b.id].ready=1;
    if(nuevo)await sleep(Math.max(0,1200-(performance.now()-t0)));
  }catch(e){
    console.error(e);$('#carga').classList.remove('on');L.classList.remove('on','oculto');document.body.classList.remove('lock');S.anim=0;
    alert('No se pudo cargar el PDF. Abre la página con el servidor (iniciar.bat) o súbela a Netlify.');return;
  }
  $('#carga').classList.remove('on');if(nuevo)await sleep(550);
  // el libro vuela desde el estante hasta el centro
  const g=leer(b.id),por=b.el.querySelector('.portada'),r=por.getBoundingClientRect(),fl=$('#flyer');
  const fr=S.sheets.get(0).getBoundingClientRect(),flr=fl.getBoundingClientRect();
  const ox=fr.left+fr.width/2,oy=fr.top+fr.height/2;
  fl.style.transformOrigin=`${ox-flr.left}px ${oy-flr.top}px`;
  L.classList.remove('oculto');b.el.style.visibility='hidden';
  await fl.animate([{transform:`translate(${r.left+r.width/2-ox}px,${r.top+r.height/2-oy}px) scale(${r.width/fr.width})`},{transform:'none'}],{duration:D(1000),easing:'cubic-bezier(.2,.85,.25,1)'}).finished;
  await sleep(D(250));
  await girar(1);                                   // se abre la portada
  if(g.page>2){const fn=fDe(g.page);if(fn>1)await saltar(fn)}
  S.anim=0;precarga();
}
async function cerrar(){
  if(S.anim||S.busy)return;S.anim=1;pre++;
  const L=$('#lector'),a=L.animate([{opacity:1},{opacity:0}],{duration:D(450),fill:'forwards'});await a.finished;
  L.classList.remove('on');a.cancel();document.body.classList.remove('lock');
  $('#libro').replaceChildren();S.sheets.clear();
  for(const p of [...S.cache.keys()])if(p>8)S.cache.delete(p);
  S.b.el.style.visibility='';S.cont=false;S.anim=0;
}

/* --- indicador de página: sube con rebote y se desvanece --- */
function indicar(f){
  if(f<1)return;const el=$('#nums'),a=pdfDe(S.single?f:2*f-1),b=S.single?null:pdfDe(2*f);
  el.textContent=b?`Páginas ${a} – ${b} de ${S.n}`:`Página ${a} de ${S.n}`;
  S.ind&&S.ind.cancel();
  const t=y=>`translate(-50%,${y}px)`;
  S.ind=el.animate([{opacity:0,transform:t(44),offset:0,easing:'ease-out'},{opacity:1,transform:t(-12),offset:.1},{transform:t(5),offset:.16},{transform:t(-3),offset:.21},{opacity:1,transform:t(0),offset:.26},{opacity:1,transform:t(0),offset:.78},{opacity:0,transform:t(-6),offset:1}],{duration:3200});
}

/* --- vista: 2 páginas / 1 página --- */
function marcarVista(){$('#v2').classList.toggle('on',VISTA==='doble');$('#v1').classList.toggle('on',VISTA==='simple')}
async function cambiarVista(sg){
  if(S.anim||S.busy||!S.b||S.single===sg)return;S.busy=1;
  VISTA=sg?'simple':'doble';try{localStorage.setItem('86:vista',VISTA)}catch(e){}marcarVista();
  const ab=S.f>0,p=S.page,a=S.libro.animate([{opacity:1},{opacity:0}],{duration:D(180),fill:'forwards'});await a.finished;
  S.single=sg;medir();construir();S.f=ab?fDe(p):0;montar();
  await Promise.race([Promise.all(vis(S.f).map(renderPage)),sleep(900)]).catch(()=>{});
  progreso();indicar(S.f);a.cancel();
  await S.libro.animate([{opacity:0},{opacity:1}],{duration:D(300)}).finished;S.busy=0;precarga();
}
$('#v2').onclick=()=>cambiarVista(false);$('#v1').onclick=()=>cambiarVista(true);

/* --- controles --- */
$('#sig').onclick=()=>paso(1);$('#ant').onclick=()=>paso(-1);
$('#cerrar').onclick=cerrar;
$('#libro').addEventListener('click',e=>{if(S.cont)return;const r=$('#flyer').getBoundingClientRect(),x=(e.clientX-r.left)/r.width;paso(S.f===0?1:(x<(S.single?.35:.5)?-1:1))});
addEventListener('keydown',e=>{if(!$('#lector').classList.contains('on')||e.target.tagName==='INPUT')return;
  if(e.key==='Escape')cerrar();
  if(['ArrowRight','PageDown',' '].includes(e.key)){e.preventDefault();paso(1)}if(['ArrowLeft','PageUp'].includes(e.key))paso(-1)});
let x0,y0;const V=$('#vista');
V.addEventListener('touchstart',e=>{x0=e.touches[0].clientX;y0=e.touches[0].clientY},{passive:true});
V.addEventListener('touchend',e=>{if(S.cont)return;const dx=e.changedTouches[0].clientX-x0,dy=e.changedTouches[0].clientY-y0;if(Math.abs(dx)>50&&Math.abs(dx)>Math.abs(dy)*1.5)paso(dx<0?1:-1)});
let rz;addEventListener('resize',()=>{clearTimeout(rz);rz=setTimeout(()=>{
  if(!$('#lector').classList.contains('on')||S.anim||S.busy)return;
  const abierto=S.f>0,p=S.page;medir();construir();S.f=abierto?fDe(p):0;montar();precarga()},250)});
