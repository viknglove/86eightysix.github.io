/* ---------- inicio y bienvenida ---------- */
let instalar=null;
addEventListener('beforeinstallprompt',e=>{e.preventDefault();instalar=e;botonInstalar()});
const I=$('#inicio');
const boton=(texto,fn,clase='',en=I)=>{const b=document.createElement('button');b.type='button';b.textContent=texto;b.className=clase;b.onclick=fn;en.append(b);return b};
function botonInstalar(){if(!instalar||I.hidden||$('#bInst')||!$('#extra'))return;boton('Descargar como aplicación',()=>{instalar.prompt();instalar=null;$('#bInst').remove()},'',$('#extra')).id='bInst'}
let reloj=0,sesion=0;
function salir(){
  clearTimeout(reloj);['pointerdown','pointermove','keydown'].forEach(n=>removeEventListener(n,esperar));
  const s=++sesion;I.classList.add('fuera');
  setTimeout(()=>{if(s!==sesion)return;I.hidden=true;I.innerHTML='';I.classList.remove('fuera');document.body.classList.remove('lock')},700);
}
const esperar=()=>{clearTimeout(reloj);reloj=setTimeout(salir,30000)};
const vista=html=>{I.innerHTML=`<div class="paso">${html}</div>`;return I.firstChild};
const letras=(el,t)=>{el.setAttribute('aria-label',t);let n=0;el.replaceChildren(...t.split(' ').map(pal=>{const w=document.createElement('span');w.className='pal';w.setAttribute('aria-hidden','true');[...pal].forEach(c=>{const s=document.createElement('i');s.textContent=c;s.style.animationDelay=n++*.05+'s';w.append(s)});return w}))};
function registro(){
  const p=vista('<h1 class="pum">Dime tu nombre</h1><input id="nom" maxlength="30" autocomplete="off" aria-label="Tu nombre"><div id="eco" class="letras" aria-hidden="true"></div>');
  const n=$('#nom'),sigue=()=>{const v=n.value.trim();if(!v)return n.focus();p.classList.add('sale');setTimeout(()=>elegir(v),450)};
  n.oninput=()=>{const eco=$('#eco'),antes=eco.children.length;
    eco.replaceChildren(...[...n.value].map((c,i)=>{const s=document.createElement('i');s.textContent=c===' '?'\u00a0':c;if(i<antes)s.style.animation='none';return s}))};
  n.onkeydown=e=>{if(e.key==='Enter')sigue()};
  boton('Continuar',sigue,'p',p);n.focus();
}
const SIMBOLO={m:'<circle cx="10" cy="14" r="6"/><path d="M14.5 9.500 21 3M15 3h6v6"/>',f:'<circle cx="12" cy="9" r="6"/><path d="M12 15v7M8.500 19h7"/>'};
function elegir(nombre){
  const p=vista('<h1 class="pum">¿Hombre o mujer?</h1><div class="sexos"></div>');
  for(const[sexo,t]of[['m','Hombre'],['f','Mujer']]){
    const b=boton('',()=>{guardar('user',{nombre,sexo});saludo()},'sexo',p.querySelector('.sexos'));
    b.innerHTML=`<svg viewBox="0 0 24 24" aria-hidden="true">${SIMBOLO[sexo]}</svg>${t}`;
  }
}
const titulo=u=>`${u.sexo==='f'?'Bienvenida':u.sexo==='m'?'Bienvenido':'Bienvenid@'}, ${u.nombre}`;
function saludo(){
  const p=vista('<img class="pum" src="assets/logo-blanco.svg" alt="86"><h1 class="letras grande"></h1>');
  letras(p.querySelector('h1'),titulo(leer('user')));
  const s=++sesion;setTimeout(()=>{if(s===sesion)salir()},4000);
}
function bienvenida(){
  const ult=leer('ultimo'),b=LIBROS.find(x=>x.id===ult.id),audio=ult.modo==='audio';
  const p=vista('<img class="pum" src="assets/logo-blanco.svg" alt="86"><h1 class="letras grande"></h1><div id="extra"></div>');
  letras(p.querySelector('h1'),titulo(leer('user')));
  if(b){const c=boton('Continuar por donde lo dejaste',()=>{salir();audio?abrirAudio(b):abrirAnim(b)},'linea',p);
    const d=document.createElement('small');d.textContent=b.titulo+(audio?' (audiolibro)':', página '+(leer(b.id).page||1));p.append(c,d,$('#extra'))}
  boton('✕',salir,'equis',p).setAttribute('aria-label','Cerrar');
  botonInstalar();esperar();
  ['pointerdown','pointermove','keydown'].forEach(n=>addEventListener(n,esperar));
}
document.body.classList.add('lock');
leer('user').nombre?bienvenida():registro();

/* ---------- audiolibro ---------- */
const voz=window.speechSynthesis,CPS=14,textos={};
const A={b:null,c:[],i:0,on:false,tok:0,total:0,img:null,ses:0};
const mmss=s=>{s=Math.round(s);const h=Math.floor(s/3600),m=Math.floor(s/60)%60,x=String(s%60).padStart(2,'0');return h?`${h}:${String(m).padStart(2,'0')}:${x}`:`${m}:${x}`};
[.75,1,1.25,1.5,1.75,2].forEach(v=>$('#aVel').add(new Option(v+'x',v,v===1,v===1)));
const estado=t=>$('#aEstado').textContent=t;


const FEM=/\b(Lena|Vladilena|Ann?ette|Frederica|Kurena|Anju|Grethe|Shiden|Zashya|Shana|Michihi|ella|chica|mujer|niña)\b/i,
 MAS=/\b(Shin|Shinei|Raiden|Theo|Theoto|Vika|Viktor|Ernst|Yuuto|Dustin|Rito|Marcel|Claude|Tohru|Richard|Willem|Lerche|él|chico|hombre|joven)\b/i;
function guion(t,p){
  let turno=0,ult=['m','f'];
  return t.split(/\n(?=\s*—)|(?<=[.!?…»"])[ \t]*\n/).flatMap(par=>{
    if(!par.trim().startsWith('—'))return trozos(par,p);
    const s=par.trim().split('—').slice(1),acot=s.filter((_,i)=>i%2).join(' ');
    const n=acot.match(FEM),m=acot.match(MAS),g=n&&(!m||n.index<m.index)?'f':m?'m':ult[turno%2];
    ult[turno++%2]=g;
    return s.flatMap((x,i)=>trozos(x,p).map(c=>i%2?c:{...c,g}));
  });
}
function trozos(t,p){return (t.replace(/\s+/g,' ').match(/[^.!?…]+[.!?…]*/g)||[]).flatMap(o=>o.match(/.{1,220}(\s|$)|.{1,220}/g)).map(x=>({t:x.trim(),p})).filter(x=>x.t)}
const ilusDe=id=>(typeof ILUS!=='undefined'&&ILUS[id])||{};   // si falta ilus.js o el libro no tiene ilustraciones, no se rompe el audiolibro
async function preparar(b){
  if(textos[b.id])return textos[b.id];
  let c=[];const vac=[];   // vac = páginas sin texto: suelen ser ilustraciones a página completa
  const r=await fetch(`textos/${b.id}.txt`).catch(()=>null),s=r&&r.ok?await r.text():'';
  if(s){const q=s.split(/^\[Página (\d+)\]$/m);
    if(q.length<3)c=guion(s,0);
    else for(let k=1;k<q.length;k+=2)if(+q[k]>1){c.push(...guion(q[k+1],+q[k]));if(!q[k+1].trim())vac.push(+q[k])}}
  else{let d;try{d=await abrirPdf(b)}catch(e){throw new Error(`no se pudo abrir textos/${b.id}.txt (${r?'HTTP '+r.status:'sin respuesta del servidor'}) ni leer ${b.pdf}`)}
    for(let p=2;p<=d.numPages;p++){const t=await(await d.getPage(p)).getTextContent(),tx=t.items.map(x=>x.str+(x.hasEOL?' ':'')).join('');if(!tx.trim())vac.push(p);c.push(...trozos(tx,p))}}
  for(const[p,d]of Object.entries(ilusDe(b.id)))c.push(...trozos(d,+p).map(t=>({...t,d:1})));
  c.sort((a,b)=>a.p-b.p||(b.d||0)-(a.d||0));
  let n=0;c.forEach(x=>{x.at=n;n+=x.t.length});c.total=n;c.vac=vac;return textos[b.id]=c;
}
async function abrirAudio(b){
  parar();estado('Motor neuronal local · pulsa reproducir para comenzar.');
  const ses=++A.ses;A.b=b;A.c=[];A.img=null;$('#audio').hidden=false;document.body.classList.add('lock');
  $('#aT').textContent=b.titulo;$('#aTxt').textContent='Preparando el audiolibro…';portada();
  try{const c=await preparar(b);if(ses!==A.ses)return;if(!c.length)throw new Error(`el texto textos/${b.id}.txt está vacío`);A.c=c}catch(e){console.error('Audiolibro:',e);if(ses===A.ses)$('#aTxt').textContent='No se pudo preparar el audio: '+(e&&e.message||'error desconocido')+(location.protocol==='file:'?' · abre la página con iniciar.sh o súbela a Netlify: con doble clic el navegador no deja leer los textos.':'');return}
  A.i=Math.min(leer('a:'+b.id).i||0,A.c.length-1);$('#aLinea').max=A.c.total;pintar();
}
function portada(){const i=new Image();i.src=A.b.portada;i.alt='Portada';i.onload=()=>encuadrar(i);$('#aImg').replaceChildren(i);A.img=0}
function encuadrar(i){const h=i.naturalHeight||i.height,w=i.naturalWidth||i.width;i.classList.toggle('pan',h>w&&$('#aImg').clientWidth>$('#aImg').clientHeight)}
/* Ilustraciones del audiolibro: salen de ilus.js si existe, y además se detectan solas.
   Una página sin texto en textos/vN.txt se mira en el PDF y, si tiene dibujo (no está en blanco), se muestra
   mientras suena el texto que viene después. Así no hace falta preparar imágenes aparte. */
let imgTk=0;const laminas=new Map(),lamCan=new Map();
const candidatas=()=>[...new Set([...Object.keys(ilusDe(A.b.id)).map(Number),...(A.c.vac||[])])].sort((a,b)=>a-b);
async function esLamina(b,p){                      // ¿la página tiene dibujo o está en blanco?
  const k=b.id+':'+p;if(laminas.has(k))return laminas.get(k);
  try{const d=await abrirPdf(b),pg=await d.getPage(p),v1=pg.getViewport({scale:1}),v=pg.getViewport({scale:200/Math.max(v1.width,v1.height)}),cv=document.createElement('canvas');
    cv.width=Math.round(v.width);cv.height=Math.round(v.height);const cx=cv.getContext('2d',{willReadFrequently:true,alpha:false});
    await pg.render({canvasContext:cx,viewport:v}).promise;
    const px=cx.getImageData(0,0,cv.width,cv.height).data;let n=0;for(let i=0;i<px.length;i+=4)if(px[i]+px[i+1]+px[i+2]<690)n++;
    const r=n/(px.length/4)>.04;laminas.set(k,r);return r}catch(e){return false}
}
async function dibujarLamina(b,p){
  const k=b.id+':'+p;if(lamCan.has(k))return lamCan.get(k);
  const d=await abrirPdf(b),pg=await d.getPage(p),v1=pg.getViewport({scale:1}),v=pg.getViewport({scale:Math.min(2200/Math.max(v1.width,v1.height),3)}),cv=document.createElement('canvas');
  cv.width=Math.round(v.width);cv.height=Math.round(v.height);
  await pg.render({canvasContext:cv.getContext('2d',{alpha:false}),viewport:v}).promise;
  cv.setAttribute('role','img');cv.setAttribute('aria-label','Ilustración, página '+p);
  lamCan.set(k,cv);if(lamCan.size>4)lamCan.delete(lamCan.keys().next().value);return cv;
}
async function imagen(){
  const tk=++imgTk,id=A.b.id,x=A.c[A.i],ilus=ilusDe(id);
  let p=0;
  for(const n of candidatas().filter(n=>n<=x.p).reverse()){if(ilus[n]!==undefined||await esLamina(A.b,n)){p=n;break}if(tk!==imgTk)return}
  if(tk!==imgTk||p===A.img)return;
  if(!p)return portada();
  let el=null;
  if(ilus[p]!==undefined)try{const i=new Image();i.alt=ilus[p]||'Ilustración';i.src=`assets/ilus/${id}-${p}.webp`;await i.decode();el=i}catch(e){}
  if(!el)el=await dibujarLamina(A.b,p).catch(()=>null);
  if(!el||tk!==imgTk)return;
  A.img=p;$('#aImg').replaceChildren(el);encuadrar(el);
}
function pintar(){
  const x=A.c[A.i],r=+$('#aVel').value;$('#aTxt').textContent=x.t;$('#aLinea').value=x.at;
  $('#aA').textContent=mmss(x.at/CPS/r);$('#aB').textContent=mmss(A.c.total/CPS/r);
  guardar('a:'+A.b.id,{i:A.i});guardar('ultimo',{id:A.b.id,modo:'audio'});imagen().catch(()=>{});
}
let audio86=null,url86=null;
function parar(){A.tok++;window.speechSynthesis?.cancel();A.on=false;if(audio86){audio86.pause();audio86.onended=null;audio86.onerror=null;audio86.removeAttribute('src');audio86.load();audio86=null}if(url86){URL.revokeObjectURL(url86);url86=null}$('#aPlay').textContent='▶';estado('En pausa');}
let sinIA=false;
function tocarDispositivo(){
  if(!window.speechSynthesis){parar();return estado('No hay voz disponible en este navegador.')}
  const tok=A.tok,u=new SpeechSynthesisUtterance(A.c[A.i].t);u.lang='es-MX';u.voice=speechSynthesis.getVoices().find(v=>v.lang.startsWith('es')&&/dalia|paulina|m[oó]nica|helena|sabina|elvira|paloma|female|google/i.test(v.name))||null;u.rate=+$('#aVel').value;
  u.onend=()=>{if(tok!==A.tok)return;if(A.i<A.c.length-1){A.i++;pintar();tocar()}else fin()};
  A.u=u;A.on=true;estado('La voz con IA no cargó: usando la voz del dispositivo.');speechSynthesis.speak(u);
}
const fin=()=>{parar();ponerFondo(A.b);estado('Fin del audiolibro')};
async function tocar(){
  parar();window.speechSynthesis?.cancel();if(sinIA&&A.c.length){A.on=true;$('#aPlay').textContent='❚❚';return tocarDispositivo()}if(!A.c.length)return;A.on=true;$('#aPlay').textContent='❚❚';
  const tok=A.tok,x=A.c[A.i];estado('Preparando voz neuronal… La primera carga descarga el modelo.');
  try{const blob=await Neural86.get(x.t,);if(tok!==A.tok)return;
    url86=URL.createObjectURL(blob);const audio=audio86=new Audio(url86);audio.playbackRate=+$('#aVel').value;
    audio.onended=()=>{if(tok!==A.tok)return;if(A.i<A.c.length-1){A.i++;pintar();tocar()}else fin()};
    audio.onerror=()=>{if(tok===A.tok){parar();estado('No se pudo reproducir el audio neuronal.')}};
    await audio.play();if(tok!==A.tok)return;estado('Voz: Dora');
    const next=A.c[A.i+1];if(next)Neural86.get(next.t,).catch(()=>{});
  }catch(e){if(tok!==A.tok)return;console.error(e);if(e.name==='NotAllowedError'){parar();return estado('Pulsa reproducir para escuchar.')}sinIA=true;tocarDispositivo()}
}
function irA(pos){if(!A.c.length)return;const s=A.on;parar();let i=A.c.findIndex(x=>x.at+x.t.length>pos);A.i=i<0?A.c.length-1:i;pintar();if(s)tocar()}
const salto=seg=>A.c.length&&irA(Math.max(0,A.c[A.i].at+seg*CPS*$('#aVel').value));
$('#aPlay').onclick=()=>A.on?parar():tocar();
$('#aMas').onclick=()=>salto(15);$('#aMenos').onclick=()=>salto(-15);
$('#aLinea').onchange=e=>irA(+e.target.value);
$('#aVel').onchange=()=>{if(!A.c.length)return;pintar();if(A.on)tocar()};

$('#aX').onclick=()=>{parar();A.ses++;$('#audio').hidden=true;document.body.classList.remove('lock')};
addEventListener('pagehide',parar);

const cx=$('#aBarras').getContext('2d');
(function barras(t){requestAnimationFrame(barras);if($('#audio').hidden)return;cx.clearRect(0,0,600,70);cx.fillStyle='#e0374a';
  for(let k=0;k<48;k++){const h=A.on?8+58*Math.abs(Math.sin(t/170+k*.7)*Math.sin(t/410+k*.23)):4;cx.fillRect(k*12.5+2,35-h/2,8,h)}})(0);

LIBROS.forEach(b=>{const x=document.createElement('button');x.className='voz';x.title='Escuchar audiolibro';x.setAttribute('aria-label','Escuchar '+b.titulo);
  x.innerHTML='<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2"><path d="M11 5 6 9H2v6h4l5 4zM16 9a4 4 0 0 1 0 6M19 6a8 8 0 0 1 0 12"/></svg>';
  x.onclick=e=>{e.stopPropagation();abrirAudio(b)};b.el.append(x)});

if('serviceWorker'in navigator)navigator.serviceWorker.register('sw.js').catch(()=>{});

/* tocar la imagen: solo imagen, pantalla completa y horizontal */
$('#aImg').onclick=async()=>{const solo=$('#audio').classList.toggle('solo');
  try{if(solo){await $('#audio').requestFullscreen();await screen.orientation.lock('landscape')}else await document.exitFullscreen()}catch(e){}
  const i=$('#aImg img');if(i)setTimeout(()=>encuadrar(i),400)};
addEventListener('fullscreenchange',()=>{if(!document.fullscreenElement)$('#audio').classList.remove('solo')});

/* ---------- video de fondo: bienvenida y pantalla de carga ---------- */
const VF=$('#vfondo'),CARGA=$('#carga');
// se baja una vez como archivo local del navegador: así se repite sin cortes aunque el servidor no soporte "range"
fetch('assets/intro.mp4').then(r=>{if(!r.ok)throw 0;return r.blob()}).then(b=>{VF.src=URL.createObjectURL(b)}).catch(()=>{VF.src='assets/intro.mp4'});
let pausaVF=0;
function pantallas(){
  const inicio=!I.hidden&&!I.classList.contains('fuera'),carga=CARGA.classList.contains('on');
  document.body.classList.toggle('vid',inicio||carga);   // video visible
  document.body.classList.toggle('crt',inicio);          // tele vieja solo en nombre/sexo/bienvenida
  clearTimeout(pausaVF);
  if(inicio||carga)VF.play().catch(()=>{});else pausaVF=setTimeout(()=>VF.pause(),900);
}
new MutationObserver(pantallas).observe(I,{attributes:true,attributeFilter:['class','hidden']});
new MutationObserver(pantallas).observe(CARGA,{attributes:true,attributeFilter:['class']});
VF.addEventListener('loadeddata',pantallas);
pantallas();

/* ---------- música de fondo (muy bajita) + botón de volumen ---------- */
const MUS=$('#musica'),VOLC=$('#vol'),VOLB=$('#volBtn'),VOLR=$('#volRango'),VOL_MIN=2;   // 2 % = lo más bajito que se escucha
const mus=leer('musica');
let volumen=Number.isFinite(mus.v)?mus.v:VOL_MIN,mudo=!!mus.m;
function aplicarVol(){
  MUS.volume=Math.min(1,volumen/100);MUS.muted=mudo||!volumen;
  VOLR.value=volumen;VOLR.style.setProperty('--p',volumen/30*100+'%');
  VOLC.classList.toggle('mudo',mudo||!volumen);
  VOLB.setAttribute('aria-label',mudo||!volumen?'Activar música':'Silenciar música');VOLB.setAttribute('aria-pressed',String(mudo||!volumen));
}
['play','playing'].forEach(n=>MUS.addEventListener(n,()=>VOLC.classList.add('on')));
['pause','ended'].forEach(n=>MUS.addEventListener(n,()=>VOLC.classList.remove('on')));
// el navegador no deja sonar nada hasta que la persona toca la página: arranca en el primer toque / tecla
const GESTOS=['pointerdown','pointerup','touchend','click','keydown'];
const quitarGestos=()=>GESTOS.forEach(g=>removeEventListener(g,arrancarMus,true));
function arrancarMus(){if(mudo||!volumen)return;MUS.play().then(quitarGestos).catch(()=>{})}
GESTOS.forEach(g=>addEventListener(g,arrancarMus,true));
VOLB.onclick=()=>{mudo=!mudo&&volumen>0;if(!mudo&&!volumen)volumen=VOL_MIN;aplicarVol();guardar('musica',{v:volumen,m:mudo});if(!mudo)MUS.play().catch(()=>{})};
VOLR.oninput=()=>{volumen=+VOLR.value;if(volumen>0)mudo=false;aplicarVol();guardar('musica',{v:volumen,m:mudo});if(!mudo&&volumen)MUS.play().catch(()=>{})};
aplicarVol();arrancarMus();
