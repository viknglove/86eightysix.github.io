/* 86 · funciona sin internet
   1) Al instalar guarda lo esencial (si un archivo falla, los demás se guardan igual).
   2) Todo lo que pides después (libros, ilustraciones, textos, fuentes, pdf.js, modelo de voz…)
      se guarda solo la primera vez y la siguiente ya sale del caché.
   3) Música y vídeo (peticiones por rangos) se sirven desde el caché.
   4) Código (html/js/css) usa "red primero": si hay internet se actualiza, si no, usa lo guardado. */
const C = '86-v12-offline';
const LOCAL = ['./', 'index.html', 'estilos.css', 'app.js', 'extra.js', 'rendimiento.js', 'neural.js', 'ilus.js',
  'manifest.json', 'assets/logo-blanco.svg', 'assets/fondo.webp', 'assets/favicon.png', 'assets/icon-192.png',
  'assets/intro-poster.jpg', 'assets/intro.mp4', 'assets/musica.mp3',
  'textos/v1.txt','textos/v2.txt','textos/v3.txt','textos/v4.txt','textos/v5.txt','textos/v6.txt','textos/v7.txt','textos/v8.txt','textos/v9.txt','textos/v10.txt','textos/v11.txt','textos/v12.txt','textos/v13.txt','textos/v14.txt','textos/esp.txt',
  'assets/portadas/vol1.jpg','assets/portadas/vol2.jpg','assets/portadas/vol3.jpg','assets/portadas/vol4.jpg','assets/portadas/vol5.jpg','assets/portadas/vol6.jpg','assets/portadas/vol7.jpg','assets/portadas/vol8.jpg','assets/portadas/vol9.jpg','assets/portadas/vol10.jpg','assets/portadas/vol11.jpg','assets/portadas/vol12.jpg','assets/portadas/vol13.jpg','assets/portadas/vol14.jpg','assets/portadas/especial.jpg'];
const REMOTO = [
  'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js',
  'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js',
  'https://fonts.googleapis.com/css2?family=Chakra+Petch:wght@400;600&family=Outfit:wght@300;400;500&display=swap'
];

self.addEventListener('install', e => e.waitUntil((async () => {
  const c = await caches.open(C);
  await Promise.allSettled([
    ...LOCAL.map(u => c.add(new Request(u, { cache: 'reload' }))),
    ...REMOTO.map(u => fetch(u, { mode: 'no-cors' }).then(r => c.put(u, r)))
  ]);
  // las hojas de fuentes apuntan a archivos de gstatic: se guardan también
  try {
    const css = await (await fetch(REMOTO[2])).text();
    const urls = [...css.matchAll(/url\((https:[^)]+)\)/g)].map(m => m[1]);
    await Promise.allSettled(urls.map(u => fetch(u).then(r => c.put(u, r))));
  } catch (_) {}
  await self.skipWaiting();
})()));

self.addEventListener('activate', e => e.waitUntil(
  caches.keys().then(ks => Promise.all(ks.filter(k => k !== C).map(k => caches.delete(k)))).then(() => clients.claim())));

// responde un rango (206) a partir de un archivo completo guardado
async function desdeCache(req, c) {
  const full = await c.match(req.url, { ignoreVary: true });
  if (!full) return null;
  const h = req.headers.get('range');
  if (!h) return full;
  const buf = await full.arrayBuffer(), tam = buf.byteLength;
  const m = /bytes=(\d*)-(\d*)/.exec(h) || [];
  let ini = m[1] === '' ? tam - +m[2] : +m[1] || 0;
  let fin = m[1] === '' || m[2] === '' || m[2] === undefined ? tam - 1 : Math.min(+m[2], tam - 1);
  if (ini > fin || ini >= tam) return new Response(null, { status: 416, headers: { 'Content-Range': `bytes */${tam}` } });
  return new Response(buf.slice(ini, fin + 1), { status: 206, headers: {
    'Content-Type': full.headers.get('Content-Type') || 'application/octet-stream',
    'Content-Range': `bytes ${ini}-${fin}/${tam}`, 'Content-Length': fin - ini + 1, 'Accept-Ranges': 'bytes' } });
}

const ESTATICO = /\.(pdf|jpe?g|png|webp|svg|gif|woff2?|ttf|mp3|mp4|wasm|onnx|bin)(\?|$)|gstatic\.com|cdnjs\.cloudflare\.com/i;
const CODIGO = /\.(html|js|css|json|txt)(\?|$)|\/$/i;   // los textos del audiolibro también: red primero

self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET') return;
  const u = new URL(r.url), mismo = u.origin === location.origin;
  // solo se intercepta lo propio, las fuentes y pdf.js; el modelo de voz y demás descargas externas NO se tocan
  if (!mismo && !/(^|\.)(fonts\.googleapis\.com|fonts\.gstatic\.com|cdnjs\.cloudflare\.com)$/.test(u.hostname)) return;
  e.respondWith((async () => {
    const c = await caches.open(C);

    // música / vídeo por rangos
    if (r.headers.has('range')) {
      const hit = await desdeCache(r, c);
      if (hit) return hit;
      if (mismo) fetch(r.url).then(n => n.status === 200 && c.put(r.url, n)).catch(() => {});  // lo baja completo en segundo plano
      return fetch(r).catch(() => Response.error());
    }

    const bajar = () => fetch(r).then(n => { if (n.status === 200 || n.type === 'opaque') c.put(r, n.clone()).catch(() => {}); return n; });

    // código: red primero, caché de respaldo (y página principal si abres sin red)
    if (mismo && (r.mode === 'navigate' || CODIGO.test(r.url))) {
      try { return await bajar(); }
      catch (_) { return (await c.match(r, { ignoreSearch: true })) || (r.mode === 'navigate' && (await c.match('index.html'))) || Response.error(); }
    }
    // archivos pesados / externos: caché primero
    const g = await c.match(r, { ignoreSearch: false });
    if (g) return g;
    try { return await bajar(); } catch (_) { return Response.error(); }
  })());
});
