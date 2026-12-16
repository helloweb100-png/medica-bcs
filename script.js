/* =========================================================
   MÉDICA BCS · «Una clínica con pulso»
   Vanilla JS, sin librerías. Todo es mejora progresiva:
   si algo falla, el contenido queda visible.
   ========================================================= */

/* Único lugar donde vive el número de WhatsApp (formato internacional sin +) */
const WHATSAPP_NUMBER = "525523006607";
/* Correo al que llegan las cotizaciones y las consultas de Soluciones empresariales */
const EMAIL_EMPRESAS = "administracion_general@medicabcs.net";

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
    updPers();
    updContact();
    revealVisible();
  }
  function onScroll() {
    if (!ticking) { ticking = true; requestAnimationFrame(update); }
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll);
  window.addEventListener('load', update);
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
     9 · Soluciones empresariales: consultas y cotizaciones -> correo
     --------------------------------------------------------- */
  $$('.mail-form').forEach((f) => {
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
      const nombre = val('nombre');
      const empresa = val('empresa');
      const msg = val('mensaje');
      const serv = val('servicio');
      const colab = val('colaboradores');
      const L = [];
      let asunto;
      if (kind === 'cotizacion') {
        asunto = 'Cotización de soluciones empresariales' + (empresa ? ' – ' + empresa : '');
        L.push('Hola, soy ' + nombre + ' de la empresa ' + empresa + '. Quiero una cotización.', '');
        L.push('Servicio: ' + (serv || 'Aún no lo sé'));
        L.push('Colaboradores: ' + (colab || 'Prefiero decirlo después'));
        if (msg) L.push('', msg);
      } else {
        asunto = 'Consulta sobre soluciones empresariales' + (empresa ? ' – ' + empresa : '');
        L.push('Hola, soy ' + nombre + (empresa ? ' de la empresa ' + empresa : '') + '. Tengo una consulta sobre las soluciones empresariales (medicina laboral):', '', msg);
      }
      L.push('', '(Enviado desde la página de Médica BCS)');
      window.location.href = 'mailto:' + EMAIL_EMPRESAS + '?subject=' + encodeURIComponent(asunto) + '&body=' + encodeURIComponent(L.join('\n'));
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
      foto('dr-jaime', 'Presentación del Dr. Jaime Y. Rangel Reyes, médico general de Médica BCS', 'Dr. Jaime Y. Rangel Reyes'),
      foto('dr-joab', 'Presentación del Dr. Joab Josué Rangel Reyes, médico cirujano de Médica BCS, especialista en pie diabético', 'Dr. Joab Josué Rangel Reyes'),
      foto('consultorio', 'Consultorio de Médica BCS con escritorio, camilla de exploración y sillas', 'Nuestro consultorio')] },
    farmacia: { t: 'Farmacia', cta: 'Consultar', wa: 'Hola, quiero información de Farmacia en Médica BCS.', fotos: [
      foto('farmacia-entrada', 'Entrada de la farmacia de Médica BCS con su letrero', 'Entrada'),
      foto('farmacia-mostrador', 'Interior de la farmacia con mostrador, mobiliario y estantes', 'Nuestra farmacia'),
      foto('farmacia-anaqueles', 'Anaqueles de la farmacia con cajas de medicamentos', 'Anaqueles'),
      foto('farmacia-medicamentos', 'Repisas de la farmacia con medicamentos ordenados', 'Medicamentos')] },
    laboratorio: { t: 'Laboratorio', wa: wa1('Laboratorio'), fotos: [
      foto('lab-flyer', 'Cartel del laboratorio clínico de Médica BCS: estudios clínicos y análisis de confianza', 'Laboratorio clínico'),
      foto('lab-toma-muestras', 'Área de toma de muestras del laboratorio, con silla de extracción y mesa de material', 'Toma de muestras'),
      foto('lab-equipo', 'Laboratorio con mesas de trabajo, equipo y repisas de material', 'Nuestro laboratorio')] },
    heridas: { t: 'Clínica de heridas', wa: wa1('Clínica de heridas'), fotos: [
      foto('heridas-1', 'Consultorio de curaciones con camilla y mobiliario', 'Consultorio de curaciones'),
      foto('heridas-2', 'Consultorio de curaciones visto desde otro ángulo', 'Consultorio de curaciones'),
      foto('heridas-3', 'Instrumental de curación sobre un campo azul', 'Instrumental de curación'),
      foto('heridas-4', 'Cartel «Transformamos tus heridas» con fotografías de antes y después', 'Resultados reales'),
      foto('heridas-5', 'Fotografía clínica de una herida en seguimiento: día 1', 'Día 1'),
      foto('heridas-6', 'Fotografía clínica de una herida en seguimiento: día 30', 'Día 30'),
      foto('heridas-7', 'Fotografía clínica de una herida en seguimiento: día 75', 'Día 75')] },
    laboral: { t: 'Medicina laboral', cta: 'Ver soluciones empresariales', href: '#empresas', fotos: [
      foto('signos-vitales', 'Médica tomando signos vitales a un trabajador con chaleco reflectante', 'Valoración médica a trabajadores'),
      foto('medica-casco', 'Integrante del equipo de Médica BCS con casco y credencial en una planta industrial', 'En tu centro de trabajo'),
      foto('unidad-movil', 'Unidad móvil de Médica BCS con trabajadores esperando atención', 'Unidad móvil'),
      foto('espirometria-2', 'Médico realizando una espirometría a una paciente dentro de la unidad móvil', 'Espirometría'),
      foto('vacunacion', 'Aplicación de una vacuna a un trabajador con casco durante una campaña de salud', 'Campañas de salud'),
      foto('laboral-orientacion', 'Médica con bata de Médica BCS revisando formatos con un paciente en una mesa de atención', 'Atención médica laboral'),
      foto('laboral-planta', 'Trabajadores con casco y chaleco reflectante conversando con personal de salud frente a una planta industrial', 'Jornada de salud en planta'),
      foto('laboral-rayosx', 'Integrante del equipo con casco y lentes de seguridad junto a una unidad móvil con un letrero de rayos X', 'Estudios de rayos X en planta'),
      foto('laboral-unidad', 'Unidad móvil verde de Médica BCS con personal médico en la puerta y trabajadores afuera', 'Unidad móvil en planta'),
      foto('laboral-ejercicio', 'Trabajadores con casco y overol azul, y una persona sobre un tapete azul, realizando un ejercicio al aire libre en una planta industrial', 'Actividad con trabajadores'),
      foto('laboral-mesa', 'Mesa de atención bajo una carpa con folletos de Médica BCS, donde el personal de salud atiende a trabajadores', 'Mesa de atención en jornada de salud')] },
    paquetes: { t: 'Paquetes empresariales', cta: 'Ver soluciones empresariales', href: '#empresas', fotos: [
      foto('equipo-feria-salud', 'Equipo de Médica BCS en una feria de salud, frente a la lona de servicios', 'Nuestro equipo en una feria de salud'),
      foto('carpa-ambulancia', 'Carpa y ambulancia de Médica BCS en una jornada de salud en una planta', 'Jornada de salud en planta'),
      foto('paquetes-folleto', 'Mano sosteniendo un folleto de Médica BCS de la temporada invernal 2026-2027', 'Temporada invernal'),
      foto('paquetes-detalle', 'Mano sosteniendo calcetines navideños en una bolsa con etiqueta de Médica BCS', 'Un detalle de Médica BCS'),
      foto('paquetes-carpa', 'Dos personas con casco sentadas ante una mesa azul bajo una carpa, en un jardín', 'Atención en tu empresa'),
      foto('paquetes-planta', 'Persona con casco, cubrebocas y credencial caminando sobre el pasto en una planta industrial', 'En planta industrial'),
      foto('paquetes-ehs-day', 'Cuatro integrantes del equipo de Médica BCS con bata, junto a la lona de servicios y un banner del EHS Day 2026', 'Nuestro equipo en el EHS Day 2026')] },
    odonto: { t: 'Odontología', wa: wa1('Odontología'), fotos: [
      foto('stock-odonto-1', 'Consultorio dental', 'Consultorio dental'),
      foto('stock-odonto-2', 'Revisión dental a una paciente', 'Revisión y limpieza'),
      foto('stock-odonto-3', 'Consultorio dental con sillón', 'Tratamientos')] },
    estetica: { t: 'Medicina estética', wa: wa1('Medicina estética'),
      d: 'Retiro de lunares y verrugas con técnica de plasma de última generación, en un procedimiento ambulatorio de aproximadamente 1 hora. También rinomodelación con hilos tensores, tratamiento de bolsas en los ojos y aplicación de botox. Escríbenos para valorar tu caso. Las fotos de antes y después son de pacientes de Médica BCS; los resultados pueden variar en cada persona.',
      fotos: [
      foto('estetica-lunares', 'Cartel de retiro de lunares y verrugas con técnica de plasma, con fotografías de antes y después', 'Retiro de lunares y verrugas'),
      foto('estetica-2', 'Cartel «Adiós lunares indeseados» con fotografías de antes y después', 'Antes y después: lunares'),
      foto('estetica-3', 'Fotografías de antes, tratamiento y después de un tratamiento facial', 'Antes y después: tratamiento facial'),
      foto('estetica-4', 'Contorno de ojos antes y después del tratamiento de bolsas en los ojos', 'Antes y después: bolsas en los ojos'),
      foto('estetica-5', 'Cartel de rinomodelación con hilos tensores con fotografías de antes y después', 'Rinomodelación con hilos tensores'),
      foto('estetica-7', 'Rostro con una jeringa cerca de la ceja: aplicación de botox', 'Aplicación de botox')] },
    ultrasonido: { t: 'Ultrasonido', wa: wa1('Ultrasonido'), fotos: [
      foto('us-flyer-ultrasonidos', 'Cartel «Ya contamos con ultrasonidos» con los estudios disponibles', 'Estudios que realizamos'),
      foto('us-flyer-obstetrico', 'Cartel de ultrasonido obstétrico con los servicios disponibles', 'Ultrasonido obstétrico'),
      foto('us-sala', 'Sala de ultrasonido diagnóstico de Médica BCS con camilla y el logotipo en la pared', 'Sala de ultrasonido'),
      foto('us-equipo-sala', 'Equipo de ultrasonido con transductor en la sala de estudios', 'Equipo de ultrasonido'),
      foto('us-equipo-1', 'Equipo de ultrasonido portátil con teclado y pantalla', 'Equipo de ultrasonido'),
      foto('us-equipo-2', 'Equipo de ultrasonido con una imagen en pantalla', 'Imagen de ultrasonido'),
      foto('us-placa', 'Placa de reconocimiento con el nombre del Dr. Jaime Yahel Rangel Reyes')] },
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
      foto('equipo-feria-salud', 'Equipo de Médica BCS en una feria de salud, frente a la lona de servicios', 'Nuestro equipo')] },
    'e-brigadas': { t: 'Entrenamiento e instalación de brigadas', cta: 'Pedir cotización', href: '#emp-cotizaciones', fotos: [
      foto('brigadas-rcp', 'Personas con chaleco reflectante practicando reanimación cardiopulmonar (RCP) sobre un maniquí, bajo una carpa', 'Práctica de RCP')] }
  };

  const gal = $('#gal');
  if (gal) {
    const gImg = $('#galImg'), gCap = $('#galCap'), gThumbs = $('#galThumbs'), gCount = $('#galCount');
    const gCta = $('#galCta'), gTitle = $('#gal-t'), gPrev = $('#galPrev'), gNext = $('#galNext'), gDesc = $('#galDesc');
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
      gDesc.textContent = g.d || '';
      gDesc.hidden = !g.d;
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
