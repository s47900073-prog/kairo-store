/* KAIRO screen pinning (v13).
   In a normal phone browser a fixed element stays on screen by itself. The hosted preview runs the
   page inside a frame that is as tall as the whole page, so `position:fixed` pins to the bottom of
   the page instead of the bottom of the screen: the guide bubble, the WhatsApp button, the toast and
   the dialogs land off screen and the splash logo sits in the middle of a very tall page.
   This module finds the part of the page that is really on the visitor's screen and places those
   elements inside it:
     It measures the part of the page the visitor can see with an IntersectionObserver, and re-measures
     whenever the shell signals that the page around it moved.
   In a normal browser neither happens and the CSS position:fixed layout is left exactly as it is.
   Public: window.KAIRO_PIN = { band, on, sync, watch } */
(function (w, d) {
  'use strict';
  var root = d.documentElement;
  var band = null;              /* {top, height}: the slice of this page that is on screen */
  var source = '';              /* 'shell' | 'measured' */
  var subs = [];
  var ioSentinel = null, io = null, ioRemeasure = null;
  var rafPending = false, rafNudge = false;

  function css(el, prop, val) { if (el.style[prop] !== val) el.style[prop] = val; }
  function docHeight() { return Math.max(root.scrollHeight, d.body ? d.body.scrollHeight : 0); }
  function inFrame() { try { return w.parent && w.parent !== w; } catch (e) { return true; } }

  /* ---------- elements that must stay on screen ---------- */
  var TARGETS = [
    { sel: '.kg', gap: 16, gapWide: 20 },
    { sel: '.kg-peek', gap: 78, gapWide: 86 },
    { sel: '.kg-panel', gap: 78, gapWide: 86, cap: true },
    { sel: '.wafloat', gap: 16, gapWide: 20 },
    { sel: '.tiltbtn', gap: 16, gapWide: 16 },
    { sel: '#toast', gap: 26, gapWide: 26 }
  ];

  function sync() {
    rafPending = false;
    var on = !!band;
    root.classList.toggle('pin', on);
    if (on) {
      root.style.setProperty('--pin-top', band.top + 'px');
      root.style.setProperty('--pin-h', band.height + 'px');
    } else {
      root.style.removeProperty('--pin-top');
      root.style.removeProperty('--pin-h');
    }
    for (var i = 0; i < TARGETS.length; i++) {
      var t = TARGETS[i];
      var els = d.querySelectorAll(t.sel);
      var gap = w.innerWidth <= 600 ? t.gap : t.gapWide;
      for (var j = 0; j < els.length; j++) {
        var el = els[j];
        if (!on) { css(el, 'top', ''); css(el, 'bottom', ''); css(el, 'maxHeight', ''); continue; }
        var h = el.offsetHeight || 0;
        var top = band.top + band.height - gap - h;
        var floor = band.top + 8;
        if (top < floor) top = floor;
        css(el, 'top', Math.round(top) + 'px');
        css(el, 'bottom', 'auto');
        if (t.cap) css(el, 'maxHeight', Math.max(200, band.height - 92) + 'px');
        else css(el, 'maxHeight', '');
      }
    }
  }
  function schedule() { if (rafPending) return; rafPending = true; (w.requestAnimationFrame || setTimeout)(sync); }

  function setBand(b, from) {
    if (!b) return;
    var h = Number(b.height), top = Number(b.top);
    if (!(h > 60) || !isFinite(top)) return;
    /* a band as tall as the page means the page is not taller than the screen: fixed already works */
    var tall = h < docHeight() - 8;
    if (!tall) {
      if (!band) return;
      band = null; source = ''; schedule(); return;
    }
    if (band && Math.abs(band.top - top) < 1 && Math.abs(band.height - h) < 1) return;
    band = { top: Math.max(0, Math.round(top)), height: Math.round(h) };
    source = from;
    schedule();
    for (var i = 0; i < subs.length; i++) { try { subs[i](band); } catch (e) { } }
  }

  /* ---------- 1. ask the preview shell ---------- */
  function uuid() {
    var s = '', i, hex = '0123456789abcdef';
    for (i = 0; i < 36; i++) {
      if (i === 8 || i === 13 || i === 18 || i === 23) { s += '-'; continue; }
      if (i === 14) { s += '4'; continue; }
      s += hex.charAt(Math.floor(Math.random() * 16));
    }
    return s;
  }
  var channel = null;
  function post(msg) {
    if (!channel) return;
    msg.source = 'instinct-file'; msg.channel = channel;
    try { w.parent.postMessage(msg, '*'); } catch (e) { }
  }
  function hello() {
    if (!inFrame()) return;
    channel = uuid();
    post({ type: 'handshake', value: null });
    post({ type: 'modal-viewport', value: null });   /* "I understand the visible band" */
  }
  /* The shell tells the page about the screen whenever the page around it scrolls. Its numbers describe the
     modal case, so they are not used as a position; the message is the signal to measure again. */
  w.addEventListener('message', function (e) {
    var m = e.data;
    if (!m || typeof m !== 'object' || m.source !== 'instinct-shell') return;
    if (m.type === 'modal-viewport' || m.type === 'full-screen') nudge();
  }, false);
  function nudge() {
    if (rafNudge) return;
    rafNudge = true;
    (w.requestAnimationFrame || setTimeout)(function () {
      rafNudge = false;
      if (!ioSentinel || !io) return;
      try { io.unobserve(ioSentinel); io.observe(ioSentinel); } catch (e) { }
    });
  }

  /* ---------- 2. measure it ourselves ---------- */
  function stopMeasure() {
    if (ioRemeasure) { clearInterval(ioRemeasure); ioRemeasure = null; }
    if (io) { io.disconnect(); io = null; }
    if (ioSentinel && ioSentinel.parentNode) ioSentinel.parentNode.removeChild(ioSentinel);
    ioSentinel = null;
  }
  function measure() {
    if (io || !inFrame()) return;
    if (!('IntersectionObserver' in w)) return;
    /* a column as tall as the whole page: its intersection with the screen is exactly the part of the page
       the visitor can see, and it works inside the preview frame where the page itself never scrolls */
    ioSentinel = d.createElement('div');
    ioSentinel.setAttribute('aria-hidden', 'true');
    ioSentinel.style.cssText = 'position:fixed;top:0;left:0;width:1px;height:100%;pointer-events:none;opacity:0;z-index:-1';
    d.body.appendChild(ioSentinel);
    var th = [], i;
    for (i = 0; i <= 500; i++) th.push(i / 500);
    io = new IntersectionObserver(function (es) {
      var e = es[es.length - 1];
      if (!e || !e.isIntersecting) return;
      var b = e.boundingClientRect, r = e.intersectionRect;
      if (!(r.height > 60)) return;
      setBand({ top: r.top - b.top, height: r.height }, 'measured');
    }, { threshold: th });
    io.observe(ioSentinel);
    /* the frame is moved by the page around it, which does not fire scroll here: keep asking for a fresh read */
    ioRemeasure = setInterval(nudge, 200);
  }

  function boot() {
    /* inside the preview frame 100vh means the whole page, so the CSS sizes against --screen-h instead */
    if (inFrame()) root.classList.add('inframe');
    hello();
    if (inFrame()) { measure(); setTimeout(nudge, 300); }
    w.addEventListener('resize', function () { schedule(); setTimeout(schedule, 120); });
    w.addEventListener('orientationchange', function () { setTimeout(schedule, 200); });
    d.addEventListener('load', schedule);
    if (d.body) {
      /* a panel changes height after it is shown, so measure again once it has settled */
      var late = null;
      new MutationObserver(function () {
        schedule();
        clearTimeout(late);
        late = setTimeout(schedule, 150);
      }).observe(d.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['class', 'hidden', 'style'] });
    }
  }
  if (d.readyState === 'loading') d.addEventListener('DOMContentLoaded', boot); else boot();
  setTimeout(schedule, 60);

  w.KAIRO_PIN = {
    band: function () { return band; },
    source: function () { return source; },
    on: function () { return !!band; },
    sync: schedule,
    watch: function (fn) { subs.push(fn); if (band) { try { fn(band); } catch (e) { } } }
  };
})(window, document);
