/* cc-perf.js - regolatore di qualita' grafica adattivo.
 *
 * 1) All'avvio stima la potenza del dispositivo (touch, RAM, core, risparmio dati,
 *    reduced-motion) e sceglie un livello: low | mid | high.
 * 2) Poi misura gli fps reali: se la pagina scatta scende di livello (e, a
 *    crescere dei problemi, riduce ulteriormente la risoluzione con "extra");
 *    se torna fluida per diversi secondi risale, mai oltre il livello iniziale.
 * 3) Il livello imparato e' ricordato 12 ore, cosi' la pagina successiva parte
 *    gia' al livello giusto.
 *
 * Effetti: attributo <html data-perf="low|mid|high"> (usato dal CSS iniettato qui)
 * ed API window.CCPerf per gli script con canvas/WebGL.
 *
 * Forzare un livello: ?perf=low|mid|high (ricordato), ?perf=auto per tornare automatico.
 */
(function () {
  'use strict';
  if (window.CCPerf) return;

  var root = document.documentElement;
  var KEY = 'cc-perf-v1';
  var FORCE_KEY = 'cc-perf-force';
  var NAMES = ['low', 'mid', 'high'];
  var nav = navigator;
  var conn = nav.connection || nav.mozConnection || nav.webkitConnection || {};

  function mq(q) { try { return window.matchMedia(q).matches; } catch (_) { return false; } }
  function lsGet(k) { try { return localStorage.getItem(k); } catch (_) { return null; } }
  function lsSet(k, v) { try { localStorage.setItem(k, v); } catch (_) {} }

  // Parametri per livello. fps: 0 = nessun limite (segue il display).
  var PROFILES = [
    { dprCap: 0.65, fps: 30, octaves: 3, stars: 20, bits: 4,  sky: 0,    bgFps: 0,  lite: 1, mirror: true,  aa: false },
    { dprCap: 1,    fps: 45, octaves: 5, stars: 40, bits: 8,  sky: 0.5,  bgFps: 30, lite: 0, mirror: false, aa: false },
    { dprCap: 2,    fps: 0,  octaves: 7, stars: 72, bits: 16, sky: 1,    bgFps: 0,  lite: 0, mirror: false, aa: true }
  ];

  function detect() {
    var forced = new URLSearchParams(location.search).get('perf');
    if (forced === 'auto') { try { localStorage.removeItem(FORCE_KEY); } catch (_) {} forced = null; }
    if (forced && NAMES.indexOf(forced) >= 0) lsSet(FORCE_KEY, forced);
    forced = lsGet(FORCE_KEY);
    if (forced && NAMES.indexOf(forced) >= 0) return { level: NAMES.indexOf(forced), forced: true };

    if (mq('(prefers-reduced-motion: reduce)') || conn.saveData) {
      return { level: 0, forced: false };
    }
    var level = 2;
    var small = Math.min(screen.width || 9999, screen.height || 9999) <= 820;
    if (mq('(pointer: coarse)') || small) level -= 1;
    var mem = nav.deviceMemory || 8;          // Safari non lo espone: non penalizzare
    var cores = nav.hardwareConcurrency || 8;
    if (mem <= 4 || cores <= 4) level -= 1;
    return { level: Math.max(0, level), forced: false };
  }

  var initial = detect();
  var ceil = initial.level;
  var level = ceil;
  var extra = 0;
  var listeners = [];

  if (!initial.forced) {
    try {
      var saved = JSON.parse(lsGet(KEY) || 'null');
      if (saved && Date.now() - saved.t < 12 * 3600 * 1000) {
        level = Math.min(ceil, Math.max(0, saved.l | 0));
        extra = level === 0 ? Math.min(3, Math.max(0, saved.x | 0)) : 0;
      }
    } catch (_) {}
  }

  function persist() { if (!initial.forced) lsSet(KEY, JSON.stringify({ l: level, x: extra, t: Date.now() })); }

  function profile() {
    var p = PROFILES[level];
    var out = {};
    for (var k in p) out[k] = p[k];
    out.level = level; out.tier = NAMES[level]; out.extra = extra;
    out.scale = Math.max(0.4, Math.pow(0.8, extra));
    // Rapporto pixel effettivo per canvas/WebGL, dato il devicePixelRatio.
    out.pixelRatio = function (dpr) {
      return Math.max(0.4, Math.min(dpr || 1, p.dprCap) * out.scale);
    };
    return out;
  }

  function apply(reason) {
    root.setAttribute('data-perf', NAMES[level]);
    root.style.setProperty('--cc-perf-extra', String(extra));
    var p = profile();
    for (var i = 0; i < listeners.length; i += 1) {
      try { listeners[i](p, reason); } catch (_) {}
    }
  }

  // ── CSS adattivo (iniettato: nessun file in piu' da collegare alle pagine) ──
  // ":not(#ccp)" alza la specificita' per battere le regole esistenti con !important.
  var css = [
    'html[data-perf="low"] body *:not(#ccp),html[data-perf="low"] body *:not(#ccp)::before,html[data-perf="low"] body *:not(#ccp)::after,',
    'html[data-perf="mid"] body *:not(#ccp),html[data-perf="mid"] body *:not(#ccp)::before,html[data-perf="mid"] body *:not(#ccp)::after{backdrop-filter:none!important;-webkit-backdrop-filter:none!important}',
    // Barre fisse: nel livello mid un blur leggero resta, nel low lo sfondo diventa quasi opaco.
    'html[data-perf="mid"] body .cc-site-topbar:not(#ccp){backdrop-filter:blur(6px)!important;-webkit-backdrop-filter:blur(6px)!important}',
    'html[data-perf="low"] body .cc-site-topbar:not(#ccp){background-color:rgba(2,10,8,.94)!important}',
    // Aurora: i blob sono gia' gradienti sfumati, il blur(90px) e' costo puro.
    'html[data-perf="mid"] .v8-aurora i,html[data-perf="mid"] #v8-aurora i,html[data-perf="low"] .v8-aurora i,html[data-perf="low"] #v8-aurora i{filter:none!important}',
    'html[data-perf="mid"] .v8-aurora i,html[data-perf="mid"] #v8-aurora i{animation:none!important}',
    'html[data-perf="low"] .v8-aurora,html[data-perf="low"] #v8-aurora,html[data-perf="low"] #v8-sky,html[data-perf="low"] #cc-constellation{display:none!important}',
    // Decorazioni animate all\'infinito.
    'html[data-perf="low"] .v8chip,html[data-perf="low"] .o1,html[data-perf="low"] .o2,html[data-perf="low"] .o3{animation:none!important}',
    // Testo dell\'oracolo: particelle senza blur/blend, ombre ridotte.
    'html[data-perf="mid"] .oracle-wormhole__char-bit,html[data-perf="low"] .oracle-wormhole__char-bit{filter:none!important;mix-blend-mode:normal!important;will-change:auto!important}',
    'html[data-perf="low"] .oracle-wormhole__word{text-shadow:0 2px 0 rgba(123,100,79,.7),0 0 12px rgba(156,196,255,.28)!important}',
    'html[data-perf="low"] .oracle-wormhole__char-core{will-change:auto!important}'
  ].join('\n');
  var style = document.createElement('style');
  style.id = 'cc-perf-css';
  style.textContent = css;
  (document.head || root).appendChild(style);

  // ── Loop adattivo: tetto fps per livello, pausa se tab nascosta o elemento fuori schermo ──
  // opts: { el: elemento da osservare, fps: {0:n,1:n,2:n} oppure numero, bg: true per decorazioni }
  function loop(cb, opts) {
    opts = opts || {};
    var raf = 0, last = 0, wanted = false, inView = true, io = null;

    function capNow() {
      var f = opts.fps;
      if (f && typeof f === 'object') return f[level] || 0;
      if (typeof f === 'number') return f;
      var p = PROFILES[level];
      var c = opts.bg ? p.bgFps : p.fps;
      return c || 0;
    }
    function active() { return wanted && inView && !document.hidden; }
    function pump(now) {
      raf = 0;
      if (!active()) return;
      raf = requestAnimationFrame(pump);
      var cap = capNow();
      if (cap && last && now - last < 1000 / cap - 2) return;
      var dt = last ? now - last : 16;
      last = now;
      cb(now, dt);
    }
    function kick() {
      if (active()) { if (!raf) { last = 0; raf = requestAnimationFrame(pump); } }
      else if (raf) { cancelAnimationFrame(raf); raf = 0; }
    }
    document.addEventListener('visibilitychange', kick);
    if (opts.el && 'IntersectionObserver' in window) {
      inView = false;
      io = new IntersectionObserver(function (entries) {
        inView = entries[entries.length - 1].isIntersecting;
        kick();
      }, { rootMargin: '120px' });
      io.observe(opts.el);
    }
    return {
      start: function () { wanted = true; kick(); },
      stop: function () { wanted = false; kick(); },
      destroy: function () {
        wanted = false; kick();
        document.removeEventListener('visibilitychange', kick);
        if (io) io.disconnect();
      }
    };
  }

  // ── Monitor fps ──
  var WINDOW_MS = 2000;
  var winStart = 0, frames = 0, bad = 0, good = 0, settle = 2, lastDown = 0;
  var triedUp = {};
  var monitorRaf = 0, bornAt = performance.now();

  function evaluate(fps) {
    if (settle > 0) { settle -= 1; return; }          // ignora finestre subito dopo un cambio/avvio
    if (fps < 38) {
      good = 0; bad += 1;
      if (bad >= 2) {
        bad = 0;
        if (level > 0) level -= 1;
        else if (extra < 3) extra += 1;
        else return;
        lastDown = performance.now();
        settle = 1;
        persist(); apply('degrade');
      }
    } else if (fps >= 54) {
      bad = 0; good += 1;
      var canUp = (extra > 0 || level < ceil) && performance.now() - lastDown > 20000;
      if (canUp && good >= 5) {
        good = 0;
        if (extra > 0) extra -= 1;
        else {
          var next = level + 1;
          triedUp[next] = (triedUp[next] || 0) + 1;
          if (triedUp[next] > 2) return;               // niente altalena: dopo 2 tentativi falliti resta giu'
          level = next;
        }
        settle = 1;
        persist(); apply('upgrade');
      }
    } else {
      bad = 0; good = 0;
    }
  }

  function tick(t) {
    monitorRaf = requestAnimationFrame(tick);
    if (!winStart) { winStart = t; frames = 0; return; }
    frames += 1;
    var el = t - winStart;
    if (el >= WINDOW_MS) {
      var fps = frames * 1000 / el;
      winStart = t; frames = 0;
      if (el < WINDOW_MS * 1.6) evaluate(fps);        // finestre dilatate = tab throttled, non valide
    }
  }
  function monitorOn() { if (!monitorRaf && !document.hidden) { winStart = 0; monitorRaf = requestAnimationFrame(tick); } }
  function monitorOff() { if (monitorRaf) { cancelAnimationFrame(monitorRaf); monitorRaf = 0; } }
  document.addEventListener('visibilitychange', function () { if (document.hidden) monitorOff(); else monitorOn(); });

  window.CCPerf = {
    names: NAMES,
    state: function () { return { level: level, tier: NAMES[level], extra: extra, ceil: ceil, forced: initial.forced }; },
    profile: profile,
    on: function (fn) {
      listeners.push(fn);
      return function () { var i = listeners.indexOf(fn); if (i >= 0) listeners.splice(i, 1); };
    },
    loop: loop
  };

  apply('init');
  if (!initial.forced) {
    // Parte dopo il caricamento: compilazione shader e layout iniziali non devono falsare la misura.
    var startMonitor = function () { window.setTimeout(monitorOn, 1500); };
    if (document.readyState === 'complete') startMonitor();
    else window.addEventListener('load', startMonitor, { once: true });
  }
})();
