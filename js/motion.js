/* KAIRO motion: calm, light, works on phones.
   - scroll-triggered reveals (IntersectionObserver, with a scroll fallback)
   - hero logo parallax: device tilt (Android Chrome), else finger-drag / mouse, plus scroll depth
   - shake the phone = gold pulse on the logo
   - tap feedback: pressed state, soft gold ripple, tiny vibration where the phone allows it
   Everything is transform/opacity only (GPU friendly) and paused when the tab is hidden. */
(function () {
  'use strict';
  const d = document, root = d.documentElement, app = d.getElementById('app');
  if (!app) return;
  root.classList.add('mo');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- scroll reveals ---------- */
  const SEL = '.card,.stile,.chips,.crumb,.promo,.story,.stats>div,h2.t,h1.pg,.line,.panel,.split>div,.steps,.bar,.form,.wacart';
  let io = null; const seen = new WeakSet();
  if ('IntersectionObserver' in window) io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: .08, rootMargin: '0px 0px -6% 0px' });
  function inView(el) { const r = el.getBoundingClientRect(); return r.top < innerHeight * .96 && r.bottom > 0; }
  let lastHash = null;
  function scan() {
    let i = 0; const fresh = location.hash !== lastHash; lastHash = location.hash;
    app.querySelectorAll(SEL).forEach(el => {
      if (seen.has(el)) return; seen.add(el);
      if (el.classList.contains('in')) return;
      if (!fresh) { el.classList.add('in'); return; } // same page re-render (e.g. cart +/-): no re-fade
      el.classList.add('rv'); el.style.transitionDelay = Math.min(i++ % 4, 3) * 70 + 'ms';
      if (io) io.observe(el);
    });
    fallbackCheck();
  }
  /* no IntersectionObserver, or a sandbox that never fires it: reveal on scroll */
  let fbT = 0;
  function fallbackCheck() { app.querySelectorAll('.rv:not(.in)').forEach(el => { if (inView(el)) el.classList.add('in'); }); }
  addEventListener('scroll', () => { if (!fbT) fbT = requestAnimationFrame(() => { fbT = 0; fallbackCheck(); scrollFx(); }); }, { passive: true });
  addEventListener('resize', fallbackCheck);
  setTimeout(fallbackCheck, 400); setTimeout(fallbackCheck, 1500);
  new MutationObserver(() => { clearTimeout(scan._t); scan._t = setTimeout(() => { scan(); bindLogo(); }, 30); }).observe(app, { childList: true });

  /* ---------- parallax ---------- */
  let lg = null, tx = 0, ty = 0, gx = 0, gy = 0, sy = 0, raf = 0, tilt = false, last = 0;
  function bindLogo() { lg = d.getElementById('lg'); if (lg) { lg.style.willChange = 'transform'; } paint(); }
  function paint() {
    if (!lg || reduce) return;
    // ease toward target for a smooth, calm feel
    gx += (tx - gx) * .12; gy += (ty - gy) * .12;
    lg.style.transform = 'translate3d(' + gx.toFixed(1) + 'px,' + (gy + sy).toFixed(1) + 'px,0) scale(' + (1 - Math.min(sy * -0.0006, .12)).toFixed(3) + ')';
    if (Math.abs(tx - gx) > .1 || Math.abs(ty - gy) > .1) raf = requestAnimationFrame(paint); else raf = 0;
  }
  const kick = () => { if (!raf && lg) raf = requestAnimationFrame(paint); };
  const clamp = (v, m) => Math.max(-m, Math.min(m, v));
  function scrollFx() {
    const y = scrollY; d.getElementById('nav') && d.getElementById('nav').classList.toggle('sc', y > 10);
    if (lg && y < innerHeight * 1.2) { sy = y * -0.12; kick(); }
  }
  // device tilt (Android Chrome needs no permission; iOS asks once)
  function onTilt(e) {
    if (e.gamma == null) return; tilt = true; last = Date.now();
    tx = clamp(e.gamma, 30) * 0.7; ty = clamp((e.beta || 0) - 45, 30) * 0.5; kick();
  }
  function startTilt() { addEventListener('deviceorientation', onTilt, { passive: true }); }
  startTilt();
  // shake
  let sx = 0, sy2 = 0, sz = 0, shakeAt = 0;
  addEventListener('devicemotion', e => {
    const a = e.accelerationIncludingGravity; if (!a) return; const dl = Math.abs(a.x - sx) + Math.abs(a.y - sy2) + Math.abs(a.z - sz); sx = a.x; sy2 = a.y; sz = a.z;
    if (dl > 28 && Date.now() - shakeAt > 1500) { shakeAt = Date.now(); const l = d.getElementById('lg'); if (l) { l.classList.remove('pulse'); void l.offsetWidth; l.classList.add('pulse'); } navigator.vibrate && navigator.vibrate(20); }
  }, { passive: true });
  // iOS only: one small opt-in button, shown on touch devices that require permission
  const IOS = /iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  if (IOS && typeof DeviceOrientationEvent !== 'undefined' && typeof DeviceOrientationEvent.requestPermission === 'function') {
    const b = d.createElement('button'); b.type = 'button'; b.className = 'tiltbtn'; b.textContent = 'Enable tilt'; b.setAttribute('aria-label', 'Enable motion on tilt');
    b.onclick = () => { DeviceOrientationEvent.requestPermission().then(r => { if (r === 'granted') { startTilt(); try { DeviceMotionEvent.requestPermission && DeviceMotionEvent.requestPermission(); } catch (e) { } } b.remove(); }).catch(() => b.remove()); };
    d.body.appendChild(b);
  }
  // fallback for no gyroscope / sandboxed frame: finger drag and mouse
  function pointer(e) {
    if (tilt && Date.now() - last < 2500) return; const t = e.touches ? e.touches[0] : e; if (!t) return;
    tx = clamp((t.clientX / innerWidth - .5) * 24, 14); ty = clamp((t.clientY / innerHeight - .5) * 24, 14); kick();
  }
  addEventListener('mousemove', pointer, { passive: true });
  addEventListener('touchmove', pointer, { passive: true });
  addEventListener('touchstart', pointer, { passive: true });
  addEventListener('touchend', () => { if (!tilt) { tx = 0; ty = 0; kick(); } }, { passive: true });
  d.addEventListener('visibilitychange', () => { if (d.hidden && raf) { cancelAnimationFrame(raf); raf = 0; } });

  /* ---------- tap feedback ---------- */
  const TAP = '.btn,.wab,.card,.heart,.sz button,.qty button,nav.top a,.wafloat,.tiltbtn,footer.f a';
  d.addEventListener('pointerdown', e => {
    const el = e.target.closest && e.target.closest(TAP); if (!el || el.disabled) return;
    el.classList.add('press');
    if (!reduce && !el.matches('.card,nav.top a,footer.f a')) {
      const r = el.getBoundingClientRect(), s = Math.max(r.width, r.height) * 1.6, rp = d.createElement('i');
      rp.className = 'rip'; rp.style.cssText = 'width:' + s + 'px;height:' + s + 'px;left:' + (e.clientX - r.left - s / 2) + 'px;top:' + (e.clientY - r.top - s / 2) + 'px';
      if (getComputedStyle(el).position === 'static') el.style.position = 'relative'; el.classList.add('rpl'); el.appendChild(rp); setTimeout(() => rp.remove(), 650);
    }
    if (e.pointerType === 'touch' && el.matches('.btn,.wab,.heart,.wafloat,.sz button,.qty button') && navigator.vibrate) navigator.vibrate(8);
    const off = () => { el.classList.remove('press'); };
    el.addEventListener('pointerup', off, { once: true }); el.addEventListener('pointercancel', off, { once: true }); el.addEventListener('pointerleave', off, { once: true }); setTimeout(off, 1200);
  }, { passive: true });

  scan(); bindLogo(); scrollFx();
})();
