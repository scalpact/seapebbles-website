/* Seapebbles Design & Build — site interactions
   Works without the libraries too: GSAP and Lenis only add polish when present. */
(function () {
  'use strict';
  var doc = document.documentElement;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var hasGSAP = typeof window.gsap !== 'undefined';
  var hasST = hasGSAP && typeof window.ScrollTrigger !== 'undefined';
  if (hasST) gsap.registerPlugin(ScrollTrigger);

  function $(s, c) { return (c || document).querySelector(s); }
  function $$(s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); }

  /* ---------- Smooth scroll ---------- */
  var lenis = null;
  if (!reduce && typeof window.Lenis !== 'undefined') {
    try {
      lenis = new Lenis({ duration: 1.15, smoothWheel: true });
      if (hasST) {
        lenis.on('scroll', ScrollTrigger.update);
        gsap.ticker.add(function (t) { lenis.raf(t * 1000); });
        gsap.ticker.lagSmoothing(0);
      } else {
        (function raf(t) { lenis.raf(t); requestAnimationFrame(raf); })(0);
      }
    } catch (e) { lenis = null; }
  }
  function headerOffset() { var h = $('.header'); return h ? h.offsetHeight + 12 : 0; }
  function scrollToEl(el) {
    if (!el) return;
    if (lenis) lenis.scrollTo(el, { offset: -headerOffset() });
    else window.scrollTo({ top: el.getBoundingClientRect().top + window.pageYOffset - headerOffset(), behavior: reduce ? 'auto' : 'smooth' });
  }
  document.addEventListener('click', function (e) {
    var a = e.target.closest('a[href*="#"]');
    if (!a) return;
    var url = new URL(a.href, location.href);
    if (url.pathname !== location.pathname || !url.hash || url.hash === '#') return;
    var target = document.getElementById(decodeURIComponent(url.hash.slice(1)));
    if (!target) return;
    e.preventDefault();
    closeMenu();
    scrollToEl(target);
    history.replaceState(null, '', url.hash);
  });
  window.addEventListener('load', function () {
    if (location.hash) { var t = document.getElementById(location.hash.slice(1)); if (t) setTimeout(function () { scrollToEl(t); }, 60); }
  });

  /* ---------- Header: transparent on the hero, solid once you scroll ---------- */
  var header = $('.header');
  function onScroll() { if (header) header.classList.toggle('scrolled', window.pageYOffset > 24); }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---------- Mobile menu ---------- */
  var burger = $('.burger');
  function closeMenu() {
    if (!doc.classList.contains('menu-open')) return;
    doc.classList.remove('menu-open');
    if (burger) { burger.setAttribute('aria-expanded', 'false'); burger.setAttribute('aria-label', 'Open menu'); }
    if (lenis) lenis.start();
  }
  if (burger) {
    burger.addEventListener('click', function () {
      var open = !doc.classList.contains('menu-open');
      doc.classList.toggle('menu-open', open);
      burger.setAttribute('aria-expanded', String(open));
      burger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
      if (lenis) { open ? lenis.stop() : lenis.start(); }
    });
  }
  $$('.mobile-menu a').forEach(function (a) { a.addEventListener('click', closeMenu); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') { closeMenu(); closeModal(); } });

  /* ---------- Reveal on scroll ---------- */
  var rvEls = $$('.rv, .img-rv');
  if ('IntersectionObserver' in window && !reduce) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    rvEls.forEach(function (el) { io.observe(el); });
  } else {
    rvEls.forEach(function (el) { el.classList.add('in'); });
  }

  /* ---------- Hero intro ---------- */
  if (hasGSAP && !reduce && $('.hero')) {
    var tl = gsap.timeline({ defaults: { ease: 'expo.out' } });
    function step(sel, vars, at) { var els = $$(sel); if (els.length) tl.from(els, vars, at); }
    step('.hero-media video, .hero-media img', { scale: 1.2, duration: 2.4 }, 0);
    step('.hero h1 .line > span', { yPercent: 110, duration: 1.3, stagger: 0.12 }, 0.15);
    step('.hero .crumbs', { y: 16, opacity: 0, duration: 1 }, 0.25);
    step('.hero .lead', { y: 24, opacity: 0, duration: 1.1 }, 0.45);
    step('.hero-actions > *', { y: 24, opacity: 0, duration: 1, stagger: 0.08 }, 0.6);
    step('.rail a', { y: 30, opacity: 0, duration: 1, stagger: 0.07 }, 0.7);
    step('.hero-seal', { scale: 0.6, opacity: 0, rotate: -40, duration: 1.4 }, 0.5);
  }

  /* ---------- Parallax ---------- */
  if (hasST && !reduce) {
    $$('[data-parallax]').forEach(function (el) {
      var amt = parseFloat(el.getAttribute('data-parallax')) || 10;
      gsap.fromTo(el, { yPercent: -amt / 2 }, { yPercent: amt / 2, ease: 'none', scrollTrigger: { trigger: el.parentElement, start: 'top bottom', end: 'bottom top', scrub: true } });
    });
  }

  /* ---------- Service panels ---------- */
  var panels = $$('.panel');
  function activate(p) { panels.forEach(function (x) { x.classList.toggle('is-active', x === p); x.setAttribute('aria-expanded', String(x === p)); }); }
  panels.forEach(function (p) {
    p.addEventListener('mouseenter', function () { if (window.innerWidth > 1024) activate(p); });
    p.addEventListener('focus', function () { activate(p); });
    p.addEventListener('click', function (e) { if (!p.classList.contains('is-active')) { e.preventDefault(); activate(p); } });
  });

  /* ---------- Featured player ---------- */
  $$('.player').forEach(function (pl) {
    var v = $('video', pl), cover = $('.player-cover', pl);
    if (!v || !cover) return;
    cover.addEventListener('click', function () { pl.classList.add('playing'); v.controls = true; v.muted = false; v.play(); });
    v.addEventListener('ended', function () { pl.classList.remove('playing'); v.controls = false; });
  });

  /* ---------- Modal (reel + gallery) ---------- */
  var modal = $('#modal'), mBody = modal ? $('.modal-body', modal) : null, lastFocus = null;
  var gallery = [], gIndex = 0;
  function openModal() {
    if (!modal) return;
    lastFocus = document.activeElement;
    modal.classList.add('open');
    modal.setAttribute('aria-hidden', 'false');
    if (lenis) lenis.stop();
    setTimeout(function () { var c = $('.modal-close', modal); if (c) c.focus(); }, 50);
  }
  function closeModal() {
    if (!modal || !modal.classList.contains('open')) return;
    modal.classList.remove('open');
    modal.setAttribute('aria-hidden', 'true');
    var v = $('video', modal); if (v) v.pause();
    setTimeout(function () { if (mBody) mBody.innerHTML = ''; }, 400);
    if (lenis) lenis.start();
    if (lastFocus) lastFocus.focus();
  }
  if (modal) {
    $('.modal-close', modal).addEventListener('click', closeModal);
    modal.addEventListener('click', function (e) { if (e.target === modal) closeModal(); });
  }
  $$('[data-reel]').forEach(function (b) {
    b.addEventListener('click', function () {
      if (!mBody) return;
      mBody.innerHTML = '';
      var v = document.createElement('video');
      v.src = b.getAttribute('data-reel'); v.controls = true; v.autoplay = true; v.playsInline = true;
      v.setAttribute('poster', b.getAttribute('data-poster') || '');
      mBody.appendChild(v);
      openModal();
      var p = v.play(); if (p && p.catch) p.catch(function () {});
    });
  });
  function renderSlide() {
    var s = gallery[gIndex];
    mBody.innerHTML = '';
    var fig = document.createElement('figure'); fig.className = 'lb-figure';
    var img = document.createElement('img'); img.src = s.src; img.alt = s.alt;
    var prev = document.createElement('button'); prev.className = 'lb-nav lb-prev'; prev.type = 'button'; prev.setAttribute('aria-label', 'Previous photo'); prev.innerHTML = ICON_PREV;
    var next = document.createElement('button'); next.className = 'lb-nav lb-next'; next.type = 'button'; next.setAttribute('aria-label', 'Next photo'); next.innerHTML = ICON_NEXT;
    prev.addEventListener('click', function () { gIndex = (gIndex - 1 + gallery.length) % gallery.length; renderSlide(); });
    next.addEventListener('click', function () { gIndex = (gIndex + 1) % gallery.length; renderSlide(); });
    var cap = document.createElement('div'); cap.className = 'lb-cap';
    var t = document.createElement('b'); t.textContent = s.alt;
    var n = document.createElement('span'); n.textContent = (gIndex + 1) + ' / ' + gallery.length;
    cap.appendChild(t); cap.appendChild(n);
    fig.appendChild(img); fig.appendChild(prev); fig.appendChild(next);
    mBody.appendChild(fig); mBody.appendChild(cap);
  }
  var ICON_PREV = (document.getElementById('tpl-prev') || {}).innerHTML || '&#8249;';
  var ICON_NEXT = (document.getElementById('tpl-next') || {}).innerHTML || '&#8250;';
  $$('[data-gallery]').forEach(function (b) {
    b.addEventListener('click', function () {
      try { gallery = JSON.parse(b.getAttribute('data-gallery')); } catch (e) { return; }
      gIndex = 0; renderSlide(); openModal();
    });
  });
  document.addEventListener('keydown', function (e) {
    if (!modal || !modal.classList.contains('open') || !gallery.length || !$('.lb-figure', modal)) return;
    if (e.key === 'ArrowRight') { gIndex = (gIndex + 1) % gallery.length; renderSlide(); }
    if (e.key === 'ArrowLeft') { gIndex = (gIndex - 1 + gallery.length) % gallery.length; renderSlide(); }
  });
  if (modal) {
    var sx = null;
    modal.addEventListener('touchstart', function (e) { sx = e.touches[0].clientX; }, { passive: true });
    modal.addEventListener('touchend', function (e) {
      if (sx === null || !$('.lb-figure', modal)) return;
      var dx = e.changedTouches[0].clientX - sx; sx = null;
      if (Math.abs(dx) > 50) { gIndex = (gIndex + (dx < 0 ? 1 : -1) + gallery.length) % gallery.length; renderSlide(); }
    });
  }

  /* ---------- Process progress ---------- */
  $$('.process').forEach(function (proc) {
    var fill = $('.process-fill', proc), steps = $$('.step', proc);
    function setProgress(p) {
      var vertical = window.innerWidth <= 1180;
      if (fill) fill.style.transform = vertical ? 'scaleY(' + p + ')' : 'scaleX(' + p + ')';
      steps.forEach(function (s, i) { s.classList.toggle('is-on', p >= (i / Math.max(steps.length - 1, 1)) - 0.02); });
    }
    if (reduce) { setProgress(1); return; }
    if (hasST) {
      ScrollTrigger.create({ trigger: proc, start: 'top 75%', end: 'bottom 55%', scrub: 0.6, onUpdate: function (self) { setProgress(self.progress); } });
    } else if ('IntersectionObserver' in window) {
      var o = new IntersectionObserver(function (en) { if (en[0].isIntersecting) { setProgress(1); o.disconnect(); } }, { threshold: 0.4 });
      o.observe(proc);
    } else setProgress(1);
  });

  /* ---------- Service-area map ---------- */
  var map = $('.map');
  if (map) {
    var pins = $$('.pin', map), cityBtns = $$('.city-btn'), card = $('.map-card', map);
    var cardName = card ? $('b', card) : null, cardBtn = card ? $('.btn', card) : null;
    var current = null;
    function selectCity(name) {
      current = name;
      pins.forEach(function (p) { var on = p.getAttribute('data-city') === name; p.classList.toggle('is-active', on); p.classList.toggle('dim', !!name && !on && !p.classList.contains('hq')); });
      cityBtns.forEach(function (b) { b.classList.toggle('is-active', b.getAttribute('data-city') === name); b.setAttribute('aria-pressed', String(b.getAttribute('data-city') === name)); });
      if (card) {
        if (name) { cardName.textContent = 'We build in ' + name; card.classList.add('show'); if (cardBtn) cardBtn.setAttribute('data-city', name); }
        else card.classList.remove('show');
      }
    }
    pins.forEach(function (p) {
      p.addEventListener('click', function () { selectCity(current === p.getAttribute('data-city') ? null : p.getAttribute('data-city')); });
    });
    cityBtns.forEach(function (b) {
      b.addEventListener('click', function () { selectCity(current === b.getAttribute('data-city') ? null : b.getAttribute('data-city')); });
      b.addEventListener('mouseenter', function () { var p = map.querySelector('.pin[data-city="' + b.getAttribute('data-city') + '"]'); if (p) p.classList.add('is-active'); });
      b.addEventListener('mouseleave', function () { var p = map.querySelector('.pin[data-city="' + b.getAttribute('data-city') + '"]'); if (p && current !== b.getAttribute('data-city')) p.classList.remove('is-active'); });
    });
    var search = $('#city-search'), empty = $('.city-empty');
    if (search) {
      search.addEventListener('input', function () {
        var q = search.value.trim().toLowerCase(), shown = 0;
        cityBtns.forEach(function (b) { var m = b.getAttribute('data-city').toLowerCase().indexOf(q) !== -1; b.hidden = !m; if (m) shown++; });
        if (empty) empty.hidden = shown !== 0;
        if (shown === 1 && q.length > 2) { var only = cityBtns.filter(function (b) { return !b.hidden; })[0]; selectCity(only.getAttribute('data-city')); }
      });
    }
    if (cardBtn) cardBtn.addEventListener('click', function () {
      var sel = $('#f-city'); if (sel && cardBtn.getAttribute('data-city')) sel.value = cardBtn.getAttribute('data-city');
    });
    if (hasGSAP && !reduce && 'IntersectionObserver' in window) {
      gsap.set(pins, { y: -30, opacity: 0 });
      var mo = new IntersectionObserver(function (en) {
        if (en[0].isIntersecting) { gsap.to(pins, { y: 0, opacity: 1, duration: 0.9, ease: 'bounce.out', stagger: 0.05 }); mo.disconnect(); }
      }, { threshold: 0.3 });
      mo.observe(map);
    }
  }

  /* ---------- Project planner ---------- */
  var form = $('#planner');
  if (form) {
    var steps = $$('.fstep', form), idx = 0;
    var bar = $('.progress i', form), count = $('.form-top span', form);
    var back = $('.back', form), next = $('.next', form), nextLabel = next ? $('.label', next) : null;
    function show(i) {
      idx = i;
      steps.forEach(function (s, k) { s.classList.toggle('is-on', k === i); });
      if (bar) bar.style.width = ((i + 1) / steps.length * 100) + '%';
      if (count) count.textContent = 'Step ' + (i + 1) + ' of ' + steps.length;
      if (back) back.hidden = i === 0;
      if (nextLabel) nextLabel.textContent = i === steps.length - 1 ? 'Request my consultation' : 'Continue';
    }
    function valid(i) {
      var s = steps[i], ok = true;
      var needRadio = $$('input[type=radio][required]', s);
      var groups = {};
      needRadio.forEach(function (r) { groups[r.name] = groups[r.name] || $$('input[name="' + r.name + '"]', s).some(function (x) { return x.checked; }); });
      Object.keys(groups).forEach(function (g) {
        var msg = $('[data-err="' + g + '"]', s);
        if (!groups[g]) { ok = false; if (msg) msg.textContent = 'Pick one option to continue.'; }
        else if (msg) msg.textContent = '';
      });
      $$('input[required]:not([type=radio]), select[required]', s).forEach(function (f) {
        var wrap = f.closest('.field'), msg = wrap ? $('.ferr', wrap) : null;
        var good = f.value.trim() !== '' && (!f.checkValidity || f.checkValidity());
        if (wrap) wrap.classList.toggle('err', !good);
        if (msg) msg.textContent = good ? '' : (f.type === 'email' ? 'Enter an email like name@example.com.' : (f.type === 'tel' ? 'Enter a phone number we can call.' : 'This field is required.'));
        if (!good) ok = false;
      });
      return ok;
    }
    if (back) back.addEventListener('click', function () { if (idx > 0) show(idx - 1); });
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (!valid(idx)) return;
      if (idx < steps.length - 1) { show(idx + 1); return; }
      var data = {};
      new FormData(form).forEach(function (v, k) { data[k] = v; });
      var endpoint = form.getAttribute('data-endpoint');
      var done = $('.form-done', form.parentElement);
      function finish() {
        form.hidden = true;
        if (done) { $('.who', done).textContent = data.name ? data.name.split(' ')[0] : 'there'; done.hidden = false; }
      }
      if (endpoint) {
        next.disabled = true;
        fetch(endpoint, { method: 'POST', headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' }, body: JSON.stringify(data) })
          .then(function (r) { if (!r.ok) throw new Error(); finish(); })
          .catch(function () { next.disabled = false; var m = $('.send-err', form); if (m) m.textContent = 'We could not send your request. Please call +1 (416) 624-3026.'; });
      } else finish();
    });
    show(0);
  }

  /* ---------- Tabs (services page) ---------- */
  $$('[role="tablist"]').forEach(function (list) {
    var tabs = $$('[role="tab"]', list);
    tabs.forEach(function (t, i) {
      t.addEventListener('click', function () { select(t); });
      t.addEventListener('keydown', function (e) {
        var k = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
        if (k) { var n = tabs[(i + k + tabs.length) % tabs.length]; n.focus(); select(n); }
      });
    });
    function select(t) {
      tabs.forEach(function (x) {
        var on = x === t;
        x.setAttribute('aria-selected', String(on)); x.tabIndex = on ? 0 : -1;
        var p = document.getElementById(x.getAttribute('aria-controls')); if (p) p.hidden = !on;
      });
      if (hasST) ScrollTrigger.refresh();
    }
  });

  /* ---------- Sub-navigation highlight ---------- */
  var subLinks = $$('.subnav a');
  if (subLinks.length && 'IntersectionObserver' in window) {
    var so = new IntersectionObserver(function (en) {
      en.forEach(function (x) {
        if (x.isIntersecting) subLinks.forEach(function (a) { a.classList.toggle('is-on', a.getAttribute('href') === '#' + x.target.id); });
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    subLinks.forEach(function (a) { var t = document.getElementById(a.getAttribute('href').slice(1)); if (t) so.observe(t); });
  }

  /* ---------- Footer year ---------- */
  $$('[data-year]').forEach(function (el) { el.textContent = new Date().getFullYear(); });
})();
