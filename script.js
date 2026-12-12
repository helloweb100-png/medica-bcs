/* =========================================================
   MÉDICA BCS · «Una clínica con pulso»
   Vanilla JS, sin librerías. Todo es mejora progresiva:
   si algo falla, el contenido queda visible.
   ========================================================= */

/* Único lugar donde vive el número de WhatsApp (formato internacional sin +) */
const WHATSAPP_NUMBER = "525523006607";

(function () {
  'use strict';

  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => Array.from(c.querySelectorAll(s));
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const root = document.documentElement;

  root.classList.remove('no-js');
  root.classList.add('js');

  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduced) root.classList.add('rm', 'pin-off');
  const pinOff = root.classList.contains('pin-off');
  const fine = window.matchMedia('(pointer: fine)').matches;
  const mqD = window.matchMedia('(min-width: 900px)');

  /* ---------------------------------------------------------
     0 · WhatsApp (todo se construye desde WHATSAPP_NUMBER)
     --------------------------------------------------------- */
  const hasWA = !!(WHATSAPP_NUMBER && String(WHATSAPP_NUMBER).trim());
  if (!hasWA) {
    root.classList.add('no-wa');
    const nw = $('.contact__nowa');
    if (nw) nw.hidden = false;
  }
  const waUrl = (text) => 'https://wa.me/' + WHATSAPP_NUMBER + '?text=' + encodeURIComponent(text);
  function wireWA(scope) {
    if (!hasWA) return;
    $$('[data-wa]', scope || document).forEach((a) => {
      a.href = waUrl(a.getAttribute('data-wa'));
      a.target = '_blank';
      a.rel = 'noopener noreferrer';
    });
  }
  wireWA();

  /* ---------------------------------------------------------
     1 · Cargador «Latido»
     --------------------------------------------------------- */
  const loader = $('#loader');
  const pct = $('#ldPct');
  const t0 = performance.now();
  const LD = reduced ? 400 : 1500;
  const easeIO = (t) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);
  function loaderTick(now) {
    const t = clamp((now - t0) / LD);
    if (pct) pct.textContent = Math.round(easeIO(t) * 100);
    if (t < 1) requestAnimationFrame(loaderTick);
  }
  requestAnimationFrame(loaderTick);

  let loaderDone = false;
  function finishLoader() {
    if (loaderDone) return;
    loaderDone = true;
    if (loader) {
      loader.classList.add('done');
      setTimeout(() => loader.classList.add('gone'), 800);
    }
    root.classList.remove('is-loading');
    setTimeout(() => root.classList.add('hero-in'), reduced ? 0 : 280);
    setTimeout(() => { revealVisible(); update(); }, 400);
  }
  setTimeout(finishLoader, reduced ? 450 : 1550);
  setTimeout(finishLoader, 2200);
  setTimeout(() => { root.classList.remove('is-loading'); root.classList.add('hero-in'); }, 2600);

  /* ---------------------------------------------------------
     2 · Revelado al scroll (IntersectionObserver + respaldo por geometría)
     --------------------------------------------------------- */
  const rvs = $$('.rv');
  let io = null;
  if ('IntersectionObserver' in window) {
    io = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -8% 0px' });
    rvs.forEach((el) => io.observe(el));
  }
  function revealVisible(all) {
    const lim = window.innerHeight * 0.95;
    rvs.forEach((el) => {
      if (el.classList.contains('in')) return;
      if (all || el.getBoundingClientRect().top < lim) el.classList.add('in');
    });
  }
  window.addEventListener('load', () => {
    setTimeout(() => revealVisible(), 2000);
    setTimeout(() => revealVisible(true), 4000);
  });
  setTimeout(() => revealVisible(), 2500);
  setTimeout(() => revealVisible(true), 6000);

  /* ---------------------------------------------------------
     3 · Hero: corazón 3D, partículas, parallax
     --------------------------------------------------------- */
  const heartBeat = $('#heartBeat');
  if (heartBeat) {
    const front = $('.heart3d__front', heartBeat);
    for (let i = 17; i >= 1; i--) {
      const l = new Image();
      l.src = 'assets/logo-icono.png';
      l.alt = '';
      l.setAttribute('aria-hidden', 'true');
      l.className = 'heart3d__layer';
      l.style.transform = 'translateZ(' + (-i * 5) + 'px)';
      heartBeat.insertBefore(l, front);
    }
    if (front) front.style.transform = 'translateZ(0)';
  }

  const hero = $('#inicio');
  const stage3d = $('#stage3d');
  const heartPtr = $('#heartPointer');
  const fcards = $$('.fcard');
  let heroVis = true;
  let mxn = 0, myn = 0, cxn = 0, cyn = 0, gx = 0, gy = 0;
  const mouse = { x: -999, y: -999 };

  if (hero && 'IntersectionObserver' in window) {
    new IntersectionObserver((es) => { heroVis = es[0].isIntersecting; }, { threshold: 0 }).observe(hero);
  }
  if (hero && fine && !reduced) {
    hero.addEventListener('pointermove', (e) => {
      if (stage3d) {
        const r = stage3d.getBoundingClientRect();
        mxn = clamp((e.clientX - r.left) / r.width - 0.5, -0.8, 0.8);
        myn = clamp((e.clientY - r.top) / r.height - 0.5, -0.8, 0.8);
      }
      const cr = cvs ? cvs.getBoundingClientRect() : { left: 0, top: 0 };
      mouse.x = e.clientX - cr.left;
      mouse.y = e.clientY - cr.top;
    });
    hero.addEventListener('pointerleave', () => { mxn = 0; myn = 0; mouse.x = -999; mouse.y = -999; });
  }
  if (!fine && !reduced && 'DeviceOrientationEvent' in window && typeof DeviceOrientationEvent.requestPermission !== 'function') {
    window.addEventListener('deviceorientation', (e) => {
      if (e.gamma == null || e.beta == null) return;
      gx = clamp(e.gamma / 35, -1, 1) * 0.5;
      gy = clamp((e.beta - 45) / 35, -1, 1) * 0.5;
    }, { passive: true });
  }

  /* Partículas «+» */
  const cvs = $('#particulas');
  const ctx = cvs && cvs.getContext ? cvs.getContext('2d') : null;
  let PW = 0, PH = 0, parts = [];
  function spawnParts() {
    if (!ctx) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    PW = cvs.clientWidth; PH = cvs.clientHeight;
    cvs.width = PW * dpr; cvs.height = PH * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const n = window.innerWidth < 700 ? 34 : 70;
    parts = [];
    for (let i = 0; i < n; i++) {
      const plus = Math.random() < 0.6;
      const red = Math.random() < 0.35;
      parts.push({
        x: Math.random() * PW, y: Math.random() * PH,
        s: 8 + Math.random() * 8,
        vy: 0.12 + Math.random() * 0.4,
        ph: Math.random() * 6.28,
        rot: Math.random() * 6.28,
        vr: (Math.random() - 0.5) * 0.012,
        a: 0.1 + Math.random() * 0.18,
        c: red ? '239,59,78' : '31,111,181',
        plus: plus
      });
    }
  }
  function drawParts(dt) {
    if (!ctx) return;
    ctx.clearRect(0, 0, PW, PH);
    parts.forEach((p) => {
      p.y -= p.vy * dt * 60;
      p.ph += 0.012 * dt * 60;
      p.x += Math.sin(p.ph) * 0.35 * dt * 60;
      p.rot += p.vr * dt * 60;
      const dx = p.x - mouse.x, dy = p.y - mouse.y;
      const d = Math.hypot(dx, dy);
      if (d < 120 && d > 0.01) {
        const f = (120 - d) / 120;
        p.x += (dx / d) * f * 3.2;
        p.y += (dy / d) * f * 3.2;
      }
      if (p.y < -20) { p.y = PH + 20; p.x = Math.random() * PW; }
      if (p.x < -30) p.x = PW + 20;
      if (p.x > PW + 30) p.x = -20;
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.globalAlpha = p.a;
      if (p.plus) {
        ctx.rotate(p.rot);
        ctx.strokeStyle = 'rgb(' + p.c + ')';
        ctx.lineWidth = p.s / 4.5;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(-p.s / 2, 0); ctx.lineTo(p.s / 2, 0);
        ctx.moveTo(0, -p.s / 2); ctx.lineTo(0, p.s / 2);
        ctx.stroke();
      } else {
        ctx.fillStyle = 'rgb(' + p.c + ')';
        ctx.beginPath();
        ctx.arc(0, 0, p.s / 5, 0, 6.283);
        ctx.fill();
      }
      ctx.restore();
    });
  }
  spawnParts();
  if (reduced) drawParts(0);

  let lastT = performance.now();
  function heroLoop(now) {
    const dt = Math.min(0.05, (now - lastT) / 1000);
    lastT = now;
    if (heroVis && !document.hidden) {
      if (!reduced) {
        drawParts(dt);
        cxn += ((mxn + gx) - cxn) * 0.08;
        cyn += ((myn + gy) - cyn) * 0.08;
        if (heartPtr) heartPtr.style.transform = 'rotateY(' + (cxn * 24).toFixed(2) + 'deg) rotateX(' + (-cyn * 24).toFixed(2) + 'deg)';
        fcards.forEach((c) => {
          const d = parseFloat(c.getAttribute('data-depth')) || 0;
          c.style.transform = 'translate3d(' + (cxn * d).toFixed(1) + 'px,' + (cyn * d).toFixed(1) + 'px,0)';
        });
      }
    }
    requestAnimationFrame(heroLoop);
  }
  requestAnimationFrame(heroLoop);

  /* ---------------------------------------------------------
     4 · Cinta de servicios (velocidad ligada al scroll)
     --------------------------------------------------------- */
  const strip = $('#cinta');
  const stripTrack = $('#stripTrack');
  let stripVel = 0; // px/s extra de scroll
  if (strip && stripTrack && !reduced) {
    const list = stripTrack.querySelector('.strip__list');
    let pos = 0, lw = 0, paused = false, stripVis = true, last = performance.now(), lastSY = window.scrollY, boost = 0;
    const measureStrip = () => { lw = list.getBoundingClientRect().width; };
    measureStrip();
    window.addEventListener('resize', measureStrip);
    window.addEventListener('load', measureStrip);
    strip.addEventListener('pointerenter', () => { paused = true; });
    strip.addEventListener('pointerleave', () => { paused = false; });
    if ('IntersectionObserver' in window) {
      new IntersectionObserver((es) => { stripVis = es[0].isIntersecting; }, { threshold: 0 }).observe(strip);
    }
    const loop = (now) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const sy = window.scrollY;
      const v = Math.abs(sy - lastSY) / Math.max(dt, 0.001);
      lastSY = sy;
      boost += (clamp(v / 1400) - boost) * 0.08;
      if (stripVis && lw > 0 && !document.hidden) {
        const base = lw / 38;
        const speed = paused ? 0 : base * (1 + 2 * boost);
        pos -= speed * dt;
        if (pos <= -lw) pos += lw;
        stripTrack.style.transform = 'translate3d(' + pos.toFixed(2) + 'px,0,0)';
      }
      requestAnimationFrame(loop);
    };
    requestAnimationFrame(loop);
  }

  /* ---------------------------------------------------------
     5 · Motor de progreso por scroll
     --------------------------------------------------------- */
  const vh = () => window.innerHeight;
  const pinP = (r) => clamp(-r.top / Math.max(1, r.height - vh()));
  const secP = (r) => clamp((vh() - r.top) / (vh() + r.height));
  const near = (r) => r.bottom > -vh() * 0.3 && r.top < vh() * 1.3;

  /* 5a · Manifiesto B·C·S */
  const mani = $('#nosotros');
  const maniStage = $('#maniStage');
  const mLetters = $$('.ml');
  const mPanels = $$('.mp');
  const mBar = $('.mani__bar');
  let maniStep = -1;
  function updMani() {
    if (!mani || pinOff) return;
    const r = mani.getBoundingClientRect();
    if (!near(r)) return;
    const p = pinP(r);
    const step = p < 0.33 ? 0 : p < 0.66 ? 1 : 2;
    const f = clamp((p - [0, 0.33, 0.66][step]) / 0.33);
    mLetters.forEach((l, i) => {
      l.classList.toggle('is-on', i === step);
      l.classList.toggle('is-past', i < step);
      l.style.setProperty('--fill', i < step ? 1 : i === step ? f.toFixed(3) : 0);
    });
    if (step !== maniStep) {
      mPanels.forEach((m, i) => m.classList.toggle('is-on', i === step));
      if (maniStage) maniStage.setAttribute('data-step', step);
      maniStep = step;
    }
    if (mBar) mBar.style.setProperty('--p', p.toFixed(3));
  }

  /* 5b · Imagen que se abre */
  const expSec = $('#experiencia');
  const expStage = $('#expStage');
  const expFrame = $('#expFrame');
  const expImg = $('#expImg');
  const expTitle = $('.exp__title');
  const expEcg = $('#expEcg');
  const easeOut = (t) => 1 - Math.pow(1 - t, 3);
  function updExp() {
    if (!expSec || pinOff) return;
    const r = expSec.getBoundingClientRect();
    if (!near(r)) return;
    const p = pinP(r);
    const e = easeOut(clamp(p / 0.7));
    const mob = window.innerWidth < 900;
    const st = mob ? { t: 42, b: 10, s: 14 } : { t: 36, b: 8, s: 30 };
    const k = 1 - e;
    expFrame.style.clipPath = 'inset(' + (st.t * k).toFixed(2) + '% ' + (st.s * k).toFixed(2) + '% ' + (st.b * k).toFixed(2) + '% ' + (st.s * k).toFixed(2) + '% round ' + (28 * k).toFixed(1) + 'px)';
    if (expImg) expImg.style.transform = 'scale(' + (1.25 - 0.25 * e).toFixed(3) + ')';
    const to = clamp(p / 0.28);
    if (expTitle) {
      expTitle.style.opacity = (1 - to).toFixed(3);
      expTitle.style.transform = 'translateY(' + (-24 * to).toFixed(1) + 'px) scale(' + (1 - 0.1 * to).toFixed(3) + ')';
    }
    if (expEcg) expEcg.style.strokeDashoffset = (100 * (1 - clamp(p / 0.9))).toFixed(2);
    expStage.classList.toggle('is-open', p > 0.7);
  }

  /* 5c · Texto que se llena */
  const pers = $('#persona');
  const persTxt = $('#persTxt');
  const persEcg = $('#persEcg');
  let pWords = [];
  if (persTxt && !pinOff) {
    const text = persTxt.textContent.trim();
    persTxt.textContent = '';
    pWords = text.split(/\s+/).map((w) => {
      const s = document.createElement('span');
      s.className = 'pw';
      const clean = w.toLowerCase().replace(/[^a-záéíóúñ]/g, '');
      if (clean === 'persona' || clean === 'familia') s.classList.add('k1');
      if (clean === 'bien') s.classList.add('k2');
      s.textContent = w;
      persTxt.appendChild(s);
      persTxt.appendChild(document.createTextNode(' '));
      return s;
    });
  }
  function updPers() {
    if (!pers || pinOff || !pWords.length) return;
    const r = pers.getBoundingClientRect();
    if (!near(r)) return;
    const p = pinP(r);
    const n = Math.round(pWords.length * clamp(p / 0.82));
    pWords.forEach((w, i) => w.classList.toggle('on', i < n));
    if (persEcg) persEcg.style.strokeDashoffset = (100 * (1 - clamp(p / 0.9))).toFixed(2);
  }

  /* 5d · Tu ruta */
  const rutaSec = $('#ruta');
  const rutaTrack = $('#rutaTrack');
  const rutaVp = $('#rutaVp');
  const rutaLine = $('#rutaLine');
  const rutaComet = $('#rutaComet');
  const rutaList = $('#rutaList');
  const rutaV = $('.ruta__vline');
  const rCards = $$('.rcard');
  let rutaLen = 0;
  try { rutaLen = rutaLine ? rutaLine.getTotalLength() : 0; } catch (e) { rutaLen = 0; }
  function updRuta() {
    if (!rutaSec) return;
    if (pinOff) {
      rCards.forEach((c) => c.classList.add('is-lit'));
      if (rutaV) rutaV.style.setProperty('--vp', 1);
      return;
    }
    const r = rutaSec.getBoundingClientRect();
    if (!near(r)) return;
    if (mqD.matches) {
      const p = pinP(r);
      const maxX = Math.max(0, rutaTrack.scrollWidth - rutaVp.clientWidth);
      rutaTrack.style.transform = 'translate3d(' + (-maxX * p).toFixed(1) + 'px,0,0)';
      const d = 0.1 + 0.9 * p;
      rutaLine.style.strokeDashoffset = (100 * (1 - d)).toFixed(2);
      if (rutaLen && rutaComet) {
        const pt = rutaLine.getPointAtLength(rutaLen * d);
        rutaComet.setAttribute('cx', pt.x.toFixed(1));
        rutaComet.setAttribute('cy', pt.y.toFixed(1));
      }
      const tr = rutaTrack.getBoundingClientRect();
      rCards.forEach((c) => {
        const cr = c.getBoundingClientRect();
        const frac = (cr.left - tr.left + cr.width / 2) / tr.width;
        c.classList.toggle('is-lit', d >= frac - 0.01);
      });
    } else {
      rutaTrack.style.transform = '';
      const lr = rutaList.getBoundingClientRect();
      const pr = clamp((vh() * 0.7 - lr.top) / lr.height);
      if (rutaV) rutaV.style.setProperty('--vp', pr.toFixed(3));
      rCards.forEach((c) => c.classList.toggle('is-lit', c.getBoundingClientRect().top < vh() * 0.68));
    }
  }

  /* 5f · Contacto */
  const contact = $('#contacto');
  const contactHeart = $('#contactHeart');
  function updContact() {
    if (!contact) return;
    const r = contact.getBoundingClientRect();
    if (!near(r)) return;
    const p = secP(r);
    if (contactHeart) contactHeart.style.setProperty('--hs', (0.6 + 0.4 * clamp(p * 2.2)).toFixed(3));
    contact.classList.toggle('is-hot', p > 0.25);
  }

  /* 5g · Encabezado, barra de progreso, puntos, etiqueta flotante */
  const hd = $('#hd');
  const progBar = $('#progBar');
  const dotLinks = $$('#dots a');
  const dotTargets = dotLinks.map((a) => $(a.getAttribute('href')));
  let dotActive = -1;
  const wafab = $('#wafab');
  let lastY = window.scrollY;
  function updChrome() {
    const y = window.scrollY;
    if (hd) hd.classList.toggle('is-solid', y > 24);
    const max = document.documentElement.scrollHeight - vh();
    if (progBar) progBar.style.transform = 'scaleX(' + (max > 0 ? clamp(y / max) : 0).toFixed(4) + ')';
    let act = 0;
    dotTargets.forEach((t, i) => { if (t && t.getBoundingClientRect().top <= vh() * 0.45) act = i; });
    if (act !== dotActive) {
      dotLinks.forEach((a, i) => {
        a.classList.toggle('is-on', i === act);
        if (i === act) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current');
      });
      dotActive = act;
    }
    if (Math.abs(y - lastY) > 70 && wafab) wafab.classList.remove('show-tip');
    lastY = y;
  }

  /* Un único bucle de scroll con rAF */
  let ticking = false;
  function update() {
    ticking = false;
    updChrome();
    updMani();
    updExp();
    updPers();
    updRuta();
    updContact();
    revealVisible();
  }
  function onScroll() {
    if (!ticking) { ticking = true; requestAnimationFrame(update); }
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll);
  window.addEventListener('load', () => { rutaLen = rutaLine ? rutaLine.getTotalLength() : 0; update(); });
  update();

  /* ---------------------------------------------------------
     6 · Bento: foco de luz + tilt 3D (solo puntero fino)
     --------------------------------------------------------- */
  if (fine && !reduced) {
    $$('[data-tilt]').forEach((el) => {
      el.addEventListener('pointermove', (e) => {
        const r = el.getBoundingClientRect();
        const x = e.clientX - r.left, y = e.clientY - r.top;
        el.style.setProperty('--mx', x + 'px');
        el.style.setProperty('--my', y + 'px');
        el.style.transform = 'perspective(900px) rotateX(' + (((y / r.height) - 0.5) * -12).toFixed(2) + 'deg) rotateY(' + (((x / r.width) - 0.5) * 12).toFixed(2) + 'deg)';
      });
      el.addEventListener('pointerleave', () => { el.style.transform = ''; });
    });
    /* Botones «imán» */
    $$('[data-magnet]').forEach((b) => {
      b.addEventListener('pointermove', (e) => {
        const r = b.getBoundingClientRect();
        const dx = (e.clientX - (r.left + r.width / 2)) / (r.width / 2);
        const dy = (e.clientY - (r.top + r.height / 2)) / (r.height / 2);
        b.style.setProperty('--tx', (clamp(dx, -1, 1) * 6).toFixed(1) + 'px');
        b.style.setProperty('--ty', (clamp(dy, -1, 1) * 6).toFixed(1) + 'px');
      });
      b.addEventListener('pointerleave', () => { b.style.setProperty('--tx', '0px'); b.style.setProperty('--ty', '0px'); });
    });
  }

  /* ---------------------------------------------------------
     7 · Orientador interactivo
     --------------------------------------------------------- */
  const OR = {
    consulta: { n: 'Consulta general', d: 'Valoración, diagnóstico y seguimiento para ti y los tuyos. Tu punto de partida.', ic: 'i-consulta', v: 'agendar' },
    laboral: { n: 'Soluciones empresariales', d: 'Medicina laboral, paquetes empresariales y programas bajo las NOM para cuidar a tu equipo.', ic: 'i-empresa', href: '#empresas', cta: 'Conocer las soluciones empresariales' },
    laboratorio: { n: 'Laboratorio', d: 'Estudios clínicos para detectar a tiempo y dar seguimiento.', ic: 'i-lab', v: 'agendar' },
    ultrasonido: { n: 'Ultrasonido', d: 'Imagen clara para decidir con certeza y calma.', ic: 'i-eco', v: 'agendar' },
    odonto: { n: 'Odontología', d: 'Sonrisas sanas: revisión, limpieza y tratamientos.', ic: 'i-diente', v: 'agendar' },
    estetica: { n: 'Medicina estética', d: 'Retiro de lunares, manchas en la piel y aplicación de ácido hialurónico.', ic: 'i-estetica', v: 'agendar' },
    heridas: { n: 'Clínica de heridas', d: 'Curaciones y seguimiento con técnica y cuidado.', ic: 'i-heridas', v: 'agendar' },
    farmacia: { n: 'Farmacia', d: 'Tus medicamentos a la mano al salir de consulta.', ic: 'i-farmacia', v: 'consultar' }
  };
  const orChips = $$('#orChips .opt');
  const orIdle = $('#orIdle');
  const orRes = $('#orRes');
  const orSec = $('#orientador');
  let orUser = false, orVis = false, orIdx = 0;
  function orSelect(key) {
    const s = OR[key];
    if (!s || !orRes) return;
    orChips.forEach((c) => c.setAttribute('aria-checked', c.dataset.key === key ? 'true' : 'false'));
    orIdle.hidden = true;
    orRes.hidden = false;
    orRes.innerHTML =
      '<span class="orcard__bigic"><svg class="ic" aria-hidden="true"><use href="#' + s.ic + '"/></svg></span>' +
      '<p class="orcard__small">Te recomendamos empezar por:</p>' +
      '<h3>' + s.n + '</h3>' +
      '<p>' + s.d + '</p>' +
      (s.href
        ? '<a class="btn btn--red" href="' + s.href + '">' + s.cta + '</a>'
        : '<a class="btn btn--red" href="#contacto" data-wa="Hola, quiero ' + s.v + ' ' + s.n + ' en Médica BCS.">Estoy listo, quiero ' + s.v + ' ' + s.n + '</a>');
    wireWA(orRes);
    orRes.classList.remove('show');
    void orRes.offsetWidth;
    orRes.classList.add('show');
  }
  orChips.forEach((c) => c.addEventListener('click', () => { orUser = true; orSelect(c.dataset.key); }));
  if (orSec && 'IntersectionObserver' in window) {
    new IntersectionObserver((es) => { orVis = es[0].isIntersecting; }, { threshold: 0.35 }).observe(orSec);
  }
  if (!reduced && orChips.length) {
    setInterval(() => {
      if (orUser || !orVis || document.hidden) return;
      orSelect(orChips[orIdx % orChips.length].dataset.key);
      orIdx++;
    }, 3500);
  }

  /* ---------------------------------------------------------
     8 · Paneles de etapas (auto-ciclo)
     --------------------------------------------------------- */
  const panelsEl = $('#panels');
  const pnls = $$('.pnl');
  let pIdx = 0, pFixed = false, pTimer = null;
  function pSet(i) {
    pIdx = i;
    pnls.forEach((p, k) => p.classList.toggle('is-on', k === i));
    if (panelsEl.classList.contains('is-run') && !pFixed) {
      /* reinicia la barra de progreso */
      const bar = $('.pnl.is-on .pnl__bar i', panelsEl);
      if (bar) { bar.style.animation = 'none'; void bar.offsetWidth; bar.style.animation = ''; }
    }
  }
  function pStartTimer() {
    clearInterval(pTimer);
    if (pFixed || reduced) return;
    pTimer = setInterval(() => { if (!document.hidden) pSet((pIdx + 1) % pnls.length); }, 5000);
  }
  function pFix(i) {
    pFixed = true;
    panelsEl.classList.add('is-fixed');
    clearInterval(pTimer);
    pSet(i);
  }
  if (panelsEl && pnls.length) {
    pnls.forEach((p, i) => {
      p.addEventListener('mouseenter', () => { if (fine) pFix(i); });
      p.addEventListener('focusin', () => pFix(i));
      p.addEventListener('click', () => pFix(i));
    });
    if ('IntersectionObserver' in window && !reduced) {
      new IntersectionObserver((es) => {
        const v = es[0].isIntersecting;
        panelsEl.classList.toggle('is-run', v);
        if (v) { pSet(pIdx); pStartTimer(); } else clearInterval(pTimer);
      }, { threshold: 0.4 }).observe(panelsEl);
    }
  }

  /* ---------------------------------------------------------
     9 · Formulario → WhatsApp
     --------------------------------------------------------- */
  const form = $('#waForm');
  if (form) {
    const nombre = $('#f-nombre');
    const err = $('#err-nombre');
    const fieldNombre = nombre.closest('.field');
    nombre.addEventListener('input', () => { err.hidden = true; fieldNombre.classList.remove('is-bad'); nombre.removeAttribute('aria-invalid'); });
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const n = nombre.value.trim();
      if (n.length < 2) {
        err.hidden = false;
        fieldNombre.classList.add('is-bad');
        nombre.setAttribute('aria-invalid', 'true');
        nombre.focus();
        return;
      }
      if (!hasWA) return;
      const quien = $('#f-quien').value;
      const serv = $('#f-serv').value;
      const msg = $('#f-msg').value.trim();
      const que = serv ? serv : 'una consulta (aún no sé qué servicio)';
      let text = 'Hola, soy ' + n + '. Quiero agendar ' + que + ' ' + quien + '.';
      if (msg) text += ' ' + msg.replace(/[.\s]+$/, '') + '.';
      text += ' (Vi la página de Médica BCS)';
      window.open(waUrl(text), '_blank', 'noopener');
    });
  }

  /* ---------------------------------------------------------
     9b · Soluciones empresariales: consultas y cotizaciones -> WhatsApp
     --------------------------------------------------------- */
  $$('.wa-form').forEach((f) => {
    const kind = f.dataset.kind;
    const val = (name) => (f.elements[name] ? f.elements[name].value.trim() : '');
    const clearBad = (el) => {
      const fld = el.closest('.field');
      const er = fld && fld.querySelector('.field__err');
      if (er) er.hidden = true;
      if (fld) fld.classList.remove('is-bad');
      el.removeAttribute('aria-invalid');
    };
    $$('[data-req]', f).forEach((el) => el.addEventListener('input', () => clearBad(el)));
    f.addEventListener('submit', (e) => {
      e.preventDefault();
      let first = null;
      $$('[data-req]', f).forEach((el) => {
        if (el.value.trim().length >= 2) return;
        const fld = el.closest('.field');
        const er = fld && fld.querySelector('.field__err');
        if (er) er.hidden = false;
        if (fld) fld.classList.add('is-bad');
        el.setAttribute('aria-invalid', 'true');
        if (!first) first = el;
      });
      if (first) { first.focus(); return; }
      if (!hasWA) return;
      const nombre = val('nombre');
      const empresa = val('empresa');
      const msg = val('mensaje').replace(/[.\s]+$/, '');
      const fin = (t) => (/[?!]$/.test(t) ? t : t + '.');
      let text;
      if (kind === 'cotizacion') {
        const serv = val('servicio');
        const colab = val('colaboradores');
        text = 'Hola, soy ' + nombre + ' de la empresa ' + empresa + '. Quiero una cotización' + (serv ? ' de ' + serv : ' de soluciones empresariales') + (colab ? ' para ' + colab + ' colaboradores' : '') + '.';
        if (msg) text += ' ' + fin(msg);
      } else {
        text = 'Hola, soy ' + nombre + (empresa ? ' de la empresa ' + empresa : '') + '. Tengo una consulta sobre las soluciones empresariales (medicina laboral): ' + fin(msg);
      }
      text += ' (Vi la página de Médica BCS)';
      window.open(waUrl(text), '_blank', 'noopener');
    });
  });

  /* ---------------------------------------------------------
     9c · Galería de fotos («Ver fotos»): ventana modal con 2 a 4 fotos
     --------------------------------------------------------- */
  const FD = 'assets/fotos/';
  const foto = (n, a, c) => ({ f: FD + n + '.jpg', s: FD + n + '-s.jpg', a: a, c: c || '' });
  const wa1 = (n) => 'Hola, quiero agendar ' + n + ' en Médica BCS.';
  const GAL = {
    consulta: { t: 'Consulta general', wa: wa1('Consulta general'), fotos: [
      foto('doctor-retrato', 'Doctor de Médica BCS con bata blanca', 'Nuestro equipo médico'),
      foto('doctor-consultorio', 'Doctor de Médica BCS en un consultorio', 'Nuestra confianza, tu bienestar'),
      foto('stock-consulta-3', 'Personal de salud revisando la presión arterial de una paciente', 'Valoración y seguimiento')] },
    farmacia: { t: 'Farmacia', cta: 'Consultar', wa: 'Hola, quiero información de Farmacia en Médica BCS.', fotos: [
      foto('stock-farmacia-1', 'Farmacia con estantes de medicamentos y productos', 'Tus medicamentos a la mano'),
      foto('stock-farmacia-2', 'Pastillero semanal con medicamentos', 'Tu tratamiento, bien organizado'),
      foto('stock-farmacia-3', 'Blísteres de medicamentos', 'Medicamentos para tu tratamiento')] },
    laboratorio: { t: 'Laboratorio', wa: wa1('Laboratorio'), fotos: [
      foto('toma-muestra', 'Toma de muestra de sangre a un trabajador', 'Toma de muestras'),
      foto('revision-feria', 'Médico revisando a un trabajador con casco, con tubos de muestra sobre la mesa', 'Estudios clínicos')] },
    heridas: { t: 'Clínica de heridas', wa: wa1('Clínica de heridas'), fotos: [
      foto('herida-1', 'Fotografía clínica de una herida en seguimiento'),
      foto('herida-2', 'Fotografía clínica de una herida en seguimiento'),
      foto('herida-3', 'Fotografía clínica de una herida en seguimiento')] },
    laboral: { t: 'Medicina laboral', cta: 'Ver soluciones empresariales', href: '#empresas', fotos: [
      foto('signos-vitales', 'Médica tomando signos vitales a un trabajador con chaleco reflectante', 'Valoración médica a trabajadores'),
      foto('medica-casco', 'Integrante del equipo de Médica BCS con casco y credencial en una planta industrial', 'En tu centro de trabajo'),
      foto('unidad-movil', 'Unidad móvil de Médica BCS con trabajadores esperando atención', 'Unidad móvil'),
      foto('espirometria-2', 'Médico realizando una espirometría a una paciente dentro de la unidad móvil', 'Espirometría')] },
    paquetes: { t: 'Paquetes empresariales', cta: 'Ver soluciones empresariales', href: '#empresas', fotos: [
      foto('equipo-feria-salud', 'Equipo de Médica BCS en una feria de salud, frente a la lona de servicios', 'Nuestro equipo en una feria de salud'),
      foto('carpa-ambulancia', 'Carpa y ambulancia de Médica BCS en una jornada de salud en una planta', 'Jornada de salud en planta'),
      foto('vacunacion', 'Aplicación de una vacuna a un trabajador con casco durante una campaña de salud', 'Campañas de salud')] },
    odonto: { t: 'Odontología', wa: wa1('Odontología'), fotos: [
      foto('stock-odonto-1', 'Consultorio dental', 'Consultorio dental'),
      foto('stock-odonto-2', 'Revisión dental a una paciente', 'Revisión y limpieza'),
      foto('stock-odonto-3', 'Consultorio dental con sillón', 'Tratamientos')] },
    estetica: { t: 'Medicina estética', wa: wa1('Medicina estética'), fotos: [
      foto('stock-estetica-1', 'Tratamiento facial en cabina', 'Cuidado de la piel'),
      foto('stock-estetica-2', 'Tratamiento facial con mascarilla', 'Tratamientos con enfoque médico'),
      foto('stock-estetica-3', 'Productos para el cuidado de la piel', 'Cuida tu piel y tu imagen')] },
    ultrasonido: { t: 'Ultrasonido', wa: wa1('Ultrasonido'), fotos: [
      foto('stock-ultrasonido-1', 'Médicos revisando una imagen de estudio en un monitor', 'Imagen clara para decidir'),
      foto('stock-consulta-2', 'Médica conversando con una paciente sobre sus resultados', 'Resultados explicados con claridad')] },
    'e-lab': { t: 'Laboratorio clínico para empresas', cta: 'Pedir cotización', href: '#emp-cotizaciones', fotos: [
      foto('toma-muestra', 'Toma de muestra de sangre a un trabajador durante una feria de salud', 'Toma de muestras'),
      foto('revision-feria', 'Médico revisando a un trabajador con casco, con tubos de muestra sobre la mesa', 'Revisión médica'),
      foto('signos-vitales', 'Médica tomando signos vitales a un trabajador con chaleco reflectante', 'Signos vitales')] },
    'e-gabinete': { t: 'Estudios de gabinete', cta: 'Pedir cotización', href: '#emp-cotizaciones', fotos: [
      foto('rayos-x-interior', 'Interior de la unidad móvil de rayos X con equipo de radiografía', 'Radiografías'),
      foto('rayos-x-exterior', 'Unidad móvil de rayos X de Médica BCS', 'Unidad móvil de rayos X'),
      foto('espirometria-1', 'Espirometría a un trabajador dentro de la unidad móvil', 'Espirometrías')] },
    'e-ferias': { t: 'Ferias de salud y campañas de salud', cta: 'Pedir cotización', href: '#emp-cotizaciones', fotos: [
      foto('carpa-planta', 'Carpa de Médica BCS con banderas y ambulancia en una planta industrial', 'Feria de salud en planta'),
      foto('vacunacion', 'Aplicación de una vacuna a un trabajador con casco durante una campaña de salud', 'Campaña de salud'),
      foto('equipo-feria-salud', 'Equipo de Médica BCS en una feria de salud, frente a la lona de servicios', 'Nuestro equipo')] }
  };

  const gal = $('#gal');
  if (gal) {
    const gImg = $('#galImg'), gCap = $('#galCap'), gThumbs = $('#galThumbs'), gCount = $('#galCount');
    const gCta = $('#galCta'), gTitle = $('#gal-t'), gPrev = $('#galPrev'), gNext = $('#galNext');
    let cur = null, idx = 0, opener = null;

    function galShow(i) {
      const fs = cur.fotos;
      idx = (i + fs.length) % fs.length;
      const p = fs[idx];
      gImg.src = p.f;
      gImg.alt = p.a;
      gCap.textContent = p.c;
      gCap.hidden = !p.c;
      gCount.textContent = (idx + 1) + ' / ' + fs.length;
      $$('.gal__th', gThumbs).forEach((b, k) => b.setAttribute('aria-current', k === idx ? 'true' : 'false'));
      new Image().src = fs[(idx + 1) % fs.length].f; /* precarga la siguiente */
    }
    function galOpen(key, from) {
      const g = GAL[key];
      if (!g) return;
      cur = g;
      opener = from || null;
      gTitle.textContent = g.t;
      gThumbs.textContent = '';
      g.fotos.forEach((p, k) => {
        const b = document.createElement('button');
        const im = document.createElement('img');
        b.type = 'button';
        b.className = 'gal__th';
        b.setAttribute('aria-label', 'Ver foto ' + (k + 1) + ' de ' + g.fotos.length);
        im.src = p.s; im.alt = ''; im.loading = 'lazy';
        b.appendChild(im);
        b.addEventListener('click', () => galShow(k));
        gThumbs.appendChild(b);
      });
      const varias = g.fotos.length > 1;
      gThumbs.hidden = !varias;
      gPrev.hidden = !varias;
      gNext.hidden = !varias;
      gCta.textContent = g.cta || 'Agendar';
      if (g.href) {
        gCta.href = g.href;
        gCta.removeAttribute('data-wa');
        gCta.removeAttribute('target');
        gCta.removeAttribute('rel');
      } else {
        gCta.setAttribute('data-wa', g.wa);
        wireWA(gal);
      }
      galShow(0);
      root.classList.add('gal-open');
      if (typeof gal.showModal === 'function') gal.showModal(); else gal.setAttribute('open', '');
    }
    function galClose() {
      if (typeof gal.close === 'function') gal.close(); else gal.removeAttribute('open');
      root.classList.remove('gal-open');
    }
    document.addEventListener('click', (e) => {
      const b = e.target.closest('[data-gal]');
      if (b) galOpen(b.dataset.gal, b);
    });
    gPrev.addEventListener('click', () => galShow(idx - 1));
    gNext.addEventListener('click', () => galShow(idx + 1));
    $('#galClose').addEventListener('click', galClose);
    gCta.addEventListener('click', () => { if (cur && cur.href) galClose(); });
    gal.addEventListener('click', (e) => { if (e.target === gal) galClose(); }); /* clic fuera de la caja */
    gal.addEventListener('close', () => {
      root.classList.remove('gal-open');
      if (opener && opener.isConnected) opener.focus({ preventScroll: true });
    });
    gal.addEventListener('keydown', (e) => {
      if (!cur || cur.fotos.length < 2) return;
      if (e.key === 'ArrowLeft') { e.preventDefault(); galShow(idx - 1); }
      if (e.key === 'ArrowRight') { e.preventDefault(); galShow(idx + 1); }
    });
    /* deslizar con el dedo */
    let sx = null;
    const stage = $('#galStage');
    stage.addEventListener('pointerdown', (e) => { if (e.pointerType === 'touch') sx = e.clientX; });
    stage.addEventListener('pointerup', (e) => {
      if (sx === null) return;
      const dx = e.clientX - sx;
      sx = null;
      if (Math.abs(dx) > 40 && cur && cur.fotos.length > 1) galShow(idx + (dx < 0 ? 1 : -1));
    });
  }

  /* ---------------------------------------------------------
     10 · Menú móvil
     --------------------------------------------------------- */
  const burger = $('#burger');
  const menu = $('#menu');
  function setMenu(open) {
    root.classList.toggle('menu-open', open);
    if (burger) { burger.setAttribute('aria-expanded', open ? 'true' : 'false'); burger.setAttribute('aria-label', open ? 'Cerrar menú' : 'Abrir menú'); }
    if (menu) { menu.setAttribute('aria-hidden', open ? 'false' : 'true'); menu.inert = !open; }
  }
  if (menu) menu.inert = true;
  if (burger) burger.addEventListener('click', () => setMenu(!root.classList.contains('menu-open')));
  if (menu) $$('a', menu).forEach((a) => a.addEventListener('click', () => setMenu(false)));
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && root.classList.contains('menu-open')) { setMenu(false); if (burger) burger.focus(); } });
  mqD.addEventListener && mqD.addEventListener('change', (e) => { if (e.matches) setMenu(false); onScroll(); });

  /* ---------------------------------------------------------
     11 · Botón flotante de WhatsApp: etiqueta «¿Agendamos?»
     --------------------------------------------------------- */
  if (wafab && hasWA) {
    setTimeout(() => {
      wafab.classList.add('show-tip');
      setTimeout(() => wafab.classList.remove('show-tip'), 8000);
    }, 4000);
  }
})();
