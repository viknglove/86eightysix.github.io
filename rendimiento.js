/* =====================================================================
   RENDIMIENTO + TRANSICIONES GLITCH
   - Detecta si el equipo va justo (ahorro de datos, poca RAM, movimiento
     reducido o FPS bajos) y activa el "modo ligero": los libros pierden sus
     animaciones y se apagan efectos pesados.
   - Transiciones tipo computadora/glitch para todo MENOS los libros.
   - Botón en el pie para forzar: Automático / Ligero / Completo.
   Se carga ANTES de app.js para que el modo ligero ya esté puesto cuando
   los libros "caen" en la biblioteca.
   ===================================================================== */
(() => {
  'use strict';
  const D = document, R = D.documentElement, KEY = 'rend86', KAUTO = 'rend86auto';
  const $1 = s => D.querySelector(s);
  const guardado = k => { try { return localStorage.getItem(k) } catch (e) { return null } };
  const guarda = (k, v) => { try { v == null ? localStorage.removeItem(k) : localStorage.setItem(k, v) } catch (e) {} };

  R.classList.add('js');

  const MODOS = ['auto', 'ligero', 'completo'];
  const ETQ = { auto: 'Automático', ligero: 'Ligero', completo: 'Completo' };
  let pref = MODOS.includes(guardado(KEY)) ? guardado(KEY) : 'auto';
  let lite = false;

  const nav = navigator, con = nav.connection || {};
  const movReducido = () => matchMedia('(prefers-reduced-motion:reduce)').matches;
  const pistas = () => con.saveData === true || (nav.deviceMemory && nav.deviceMemory <= 2) || movReducido();

  /* ---------- aviso corto estilo terminal ---------- */
  let avisoT = 0;
  function aviso(txt) {
    let a = $1('#aviso');
    if (!a) { a = D.createElement('div'); a.id = 'aviso'; a.setAttribute('role', 'status'); D.body.append(a) }
    a.textContent = txt; a.classList.remove('on'); void a.offsetWidth; a.classList.add('on');
    clearTimeout(avisoT); avisoT = setTimeout(() => a.classList.remove('on'), 4200);
  }

  /* ---------- botón del pie ---------- */
  function pintaBoton() {
    const b = $1('#rend'); if (!b) return;
    b.textContent = `> Rendimiento: ${ETQ[pref]}${pref === 'auto' && lite ? ' (ligero)' : ''}`;
  }

  /* ---------- modo ligero ---------- */
  function poner(v, motivo) {
    if (lite !== v) {
      lite = v; R.classList.toggle('lite', v);
      const vf = $1('#vfondo'); if (v && vf) { try { vf.pause() } catch (e) {} }
      if (v && motivo) aviso(motivo);
    }
    pintaBoton();
  }
  // si app.js intenta reproducir el vídeo de fondo en modo ligero, se vuelve a pausar
  const vf0 = $1('#vfondo'); if (vf0) vf0.addEventListener('play', () => { if (lite) { try { vf0.pause() } catch (e) {} } });

  /* ---------- medidor de FPS ---------- */
  let raf = 0, vigilaHasta = 0;
  function vigilar(ms) {
    if (pref !== 'auto' || lite) return;
    vigilaHasta = Math.max(vigilaHasta, performance.now() + ms);
    if (raf) return;
    let t0 = 0, n = 0, malas = 0, calentando = true;
    const paso = t => {
      if (pref !== 'auto' || lite || t > vigilaHasta) { raf = 0; return }
      raf = requestAnimationFrame(paso);
      if (!t0) { t0 = t; n = 0; return }
      n++;
      if (t - t0 >= 2000) {
        const fps = n * 1000 / (t - t0); t0 = t; n = 0;
        if (calentando) { calentando = false; return }   // la primera ventana es la carga de la página
        malas = fps < 40 ? malas + 1 : 0;
        if (malas >= 2) {                                 // 4 s seguidos por debajo de 40 FPS
          guarda(KAUTO, '1');
          poner(true, '> Rendimiento bajo detectado · modo ligero activado');
          raf = 0;
        }
      }
    };
    raf = requestAnimationFrame(paso);
  }
  D.addEventListener('visibilitychange', () => { if (!D.hidden) { cancelAnimationFrame(raf); raf = 0; vigilar(8000) } });

  function aplicarPref() {
    cancelAnimationFrame(raf); raf = 0;
    if (pref === 'ligero') poner(true);
    else if (pref === 'completo') poner(false);
    else { poner(pistas() || guardado(KAUTO) === '1'); vigilar(30000) }
  }
  aplicarPref();

  /* ---------- destello glitch entre pantallas (nunca sobre el libro abriéndose) ---------- */
  let glx = null;
  function flash() {
    if (lite || movReducido()) return;
    if (!glx) { glx = D.createElement('div'); glx.id = 'glx'; glx.setAttribute('aria-hidden', 'true'); D.body.append(glx);
      glx.addEventListener('animationend', e => { if (e.target === glx) glx.classList.remove('on') }) }
    glx.classList.remove('on'); void glx.offsetWidth; glx.classList.add('on');
  }

  /* ---------- revelado glitch al hacer scroll (títulos, textos, pie) ---------- */
  const GL = '▒░▓<>/\\|01#';
  function descifrar(el) {
    if (lite || movReducido()) return;
    const fin = el.textContent, L = fin.length; let k = 0;
    const id = setInterval(() => {
      k += Math.max(1, Math.ceil(L / 14));
      el.textContent = fin.slice(0, k) + [...fin.slice(k)].map(c => c === ' ' ? ' ' : GL[Math.random() * GL.length | 0]).join('');
      if (k >= L) { clearInterval(id); el.textContent = fin }
    }, 38);
  }
  function revelados() {
    // nunca se tocan los libros (.libro / .portada)
    const els = [...D.querySelectorAll('.biblio h2, .biblio .sub, .pie-txt, .pie-nota, .pie #rend')].filter(e => !e.closest('.libro'));
    els.forEach(e => e.classList.add('gl'));
    if (!('IntersectionObserver' in window)) { els.forEach(e => e.classList.add('vis')); return }
    const io = new IntersectionObserver(es => es.forEach(x => {
      if (!x.isIntersecting) return;
      io.unobserve(x.target); x.target.classList.add('vis');
      if (x.target.matches('h2,.pie-txt')) descifrar(x.target);
    }), { threshold: .25 });
    els.forEach(e => io.observe(e));
  }

  /* ---------- observadores de pantallas ---------- */
  function cuando(id, attr, fn) {
    const e = D.getElementById(id); if (!e) return;
    let antes = null;
    new MutationObserver(() => { const ahora = attr === 'hidden' ? e.hidden : e.classList.contains('on'); if (antes !== null && ahora !== antes) fn(ahora); antes = ahora })
      .observe(e, { attributes: true, attributeFilter: [attr === 'hidden' ? 'hidden' : 'class'] });
    antes = attr === 'hidden' ? e.hidden : e.classList.contains('on');
  }

  function iniciar() {
    revelados();
    const b = $1('#rend');
    if (b) b.onclick = () => {
      pref = MODOS[(MODOS.indexOf(pref) + 1) % MODOS.length];
      guarda(KEY, pref); if (pref !== 'auto') guarda(KAUTO, null);
      aplicarPref();
      aviso(pref === 'ligero' ? '> Modo ligero: libros sin animaciones' : pref === 'completo' ? '> Modo completo: todos los efectos' : '> Modo automático: se adapta a tu equipo');
    };
    pintaBoton();
    cuando('carga', 'class', on => { if (on) { flash(); vigilar(10000) } });
    cuando('lector', 'class', on => { if (on) vigilar(12000); else flash() });
    cuando('audio', 'hidden', oculto => { flash(); if (!oculto) vigilar(12000) });
  }
  D.readyState === 'loading' ? D.addEventListener('DOMContentLoaded', iniciar) : iniciar();
})();
