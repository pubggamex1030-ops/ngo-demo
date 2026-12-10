/* Public-site animations. Tags elements for scroll reveal automatically, so new pages
   get the effect without editing their views. Pair: assets/css/animations.css */
(function () {
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var doc = document.documentElement;

  function ready(fn) { if (document.readyState !== 'loading') fn(); else document.addEventListener('DOMContentLoaded', fn); }

  ready(function () {
    // hero: move the photo into its own layer so it can zoom slowly
    document.querySelectorAll('.rt-hero').forEach(function (h) {
      var bg = h.style.backgroundImage;
      if (!bg || reduce) return;
      var layer = document.createElement('div');
      layer.className = 'rt-hero-bg';
      layer.style.backgroundImage = bg;
      h.style.backgroundImage = 'none';
      h.insertBefore(layer, h.firstChild);
    });

    // scroll progress bar + header shadow + back-to-top
    var bar = document.createElement('div'); bar.className = 'rt-progress'; document.body.appendChild(bar);
    var top = document.createElement('button'); top.type = 'button'; top.className = 'rt-top'; top.setAttribute('aria-label', 'Back to top');
    top.innerHTML = '<i class="fas fa-arrow-up"></i>';
    top.addEventListener('click', function () { window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' }); });
    document.body.appendChild(top);
    var hdr = document.querySelector('.rt-hdr');
    var ticking = false;
    function onScroll() {
      ticking = false;
      var y = window.scrollY || doc.scrollTop, max = doc.scrollHeight - window.innerHeight;
      bar.style.transform = 'scaleX(' + (max > 0 ? Math.min(1, y / max) : 0) + ')';
      if (hdr) hdr.classList.toggle('rt-scrolled', y > 10);
      top.classList.toggle('show', y > 600);
    }
    window.addEventListener('scroll', function () { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
    onScroll();

    if (reduce || !('IntersectionObserver' in window)) return;

    // what to reveal (anything inside the page body, not header/footer chrome)
    var groups = [
      // [selector, extra class]; grid children get a stagger delay
      ['.rt-eyebrow, .rt-sec h2, .rt-lead', ''],
      ['.rt-about-img', 'rv-left'],
      ['.rt-about > div:not(.rt-about-img)', 'rv-right'],
      ['.rt-impact .rt-wrap > div', ''],
      ['.rt-programs > *, .rt-plans > *, .rt-news-list > *, .rt-mv > *, .rt-certs > *', ''],
      ['.rt-notices, .rt-join, .rt-form, .rt-info > div', '']
    ];
    var seen = new Set();
    groups.forEach(function (g) {
      document.querySelectorAll(g[0]).forEach(function (el) {
        if (seen.has(el) || el.closest('.rt-hdr, .rt-topbar, .rt-footer, .rt-hero, .modal')) return;
        // skip children of something that is already animated, to avoid double motion
        var p = el.parentElement, nested = false;
        while (p) { if (seen.has(p)) { nested = true; break; } p = p.parentElement; }
        if (nested) return;
        seen.add(el);
        el.classList.add('rv');
        if (g[1]) el.classList.add(g[1]);
      });
    });
    // generic pass for every other page: first block after the header = page banner (entrance),
    // then each section's content blocks reveal on scroll; rows/grids reveal item by item
    var blocks = Array.prototype.filter.call(document.body.children, function (el) {
      if (!/^(SECTION|MAIN|DIV)$/.test(el.tagName) || el.classList.contains('rt-hero')) return false;
      if (el.matches('.rt-topbar, .rt-hdr, .rt-footer, .modal, .rt-progress, .rt-top, [class*="navbar"], [class*="topbar"], [class*="top-bar"], [class*="whatsapp"]')) return false;
      if (el.querySelector('nav, .navbar') && el.offsetHeight < 200) return false;
      var pos = getComputedStyle(el).position;
      return pos !== 'fixed' && pos !== 'sticky';
    });
    var banner = blocks[0];
    if (banner && !document.querySelector('.rt-hero') && banner.offsetHeight < 520 && banner.querySelector('h1')) {
      banner.classList.add('rt-banner');
      var bgi = getComputedStyle(banner).backgroundImage;
      if (bgi.indexOf('gradient') !== -1 && bgi.indexOf('url(') === -1) banner.classList.add('rt-banner-grad');
      blocks = blocks.slice(1);
    }
    function isGrid(el) {
      if (el.children.length < 2) return false;
      if (el.matches('.row, .rt-grid, [class*="row-cols"]')) return true;
      var d = getComputedStyle(el).display;
      return (d === 'grid' || d === 'inline-grid');
    }
    function tag(el, depth) {
      if (seen.has(el) || depth > 9 || el.matches('script, style, input, br, hr, .modal, [hidden]')) return;
      var p = el.parentElement, nested = false;
      while (p) { if (seen.has(p)) { nested = true; break; } p = p.parentElement; }
      if (nested) return;
      if (el.querySelector('.rv')) { Array.prototype.forEach.call(el.children, function (c) { tag(c, depth + 1); }); return; }
      if (isGrid(el)) { Array.prototype.forEach.call(el.children, function (c) { tag(c, depth + 1); }); return; }
      // wrappers: go one level deeper so their blocks animate separately
      if (el.matches('section, main, .container, .container-fluid, .rt-wrap, [class*="col-"]') && el.children.length) {
        Array.prototype.forEach.call(el.children, function (c) { tag(c, depth + 1); });
        return;
      }
      if (el.offsetHeight === 0) return;
      // tall single blocks (long forms, policy text): animate their parts instead
      if (el.offsetHeight > 700 && el.children.length && depth < 8 && !el.matches('table, ul, ol, img, svg, p')) {
        Array.prototype.forEach.call(el.children, function (c) { tag(c, depth + 1); });
        return;
      }
      // very tall blocks (long forms) would stay hidden too long - reveal them as soon as they start
      seen.add(el);
      el.classList.add('rv');
    }
    blocks.forEach(function (b) { tag(b, 0); });

    // stagger siblings
    seen.forEach(function (el) {
      var sibs = Array.prototype.filter.call(el.parentElement.children, function (c) { return seen.has(c); });
      var i = sibs.indexOf(el);
      if (sibs.length > 1 && i > 0) el.style.setProperty('--rv-d', Math.min(i, 6) * 0.09 + 's');
    });

    doc.classList.add('rv-on');
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('rv-in'); io.unobserve(e.target); }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    seen.forEach(function (el) { io.observe(el); });
    // fast scrolling / anchor jumps can skip small items: show everything already above the fold line
    var sweepT = null;
    window.addEventListener('scroll', function () {
      clearTimeout(sweepT);
      sweepT = setTimeout(function () {
        seen.forEach(function (el) { if (!el.classList.contains('rv-in') && el.getBoundingClientRect().top < window.innerHeight) { el.classList.add('rv-in'); io.unobserve(el); } });
      }, 150);
    }, { passive: true });
    // safety: never leave content hidden (e.g. print, odd browsers)
    setTimeout(function () { seen.forEach(function (el) { if (el.getBoundingClientRect().top < window.innerHeight) el.classList.add('rv-in'); }); }, 1500);
    window.addEventListener('beforeprint', function () { seen.forEach(function (el) { el.classList.add('rv-in'); }); });

    // count up plain numbers in the impact strip / stat blocks
    var counters = document.querySelectorAll('.rt-impact b, [data-count]');
    var cio = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        cio.unobserve(e.target);
        var el = e.target, txt = el.getAttribute('data-count') || el.textContent.trim();
        var m = txt.match(/^(\d{1,4})(\+?)$/);
        if (!m) return;
        var end = parseInt(m[1], 10), start = end >= 1900 && end <= 2100 ? end - 25 : 0, t0 = null, dur = 1400;
        function step(ts) {
          if (!t0) t0 = ts;
          var k = Math.min(1, (ts - t0) / dur), v = Math.round(start + (end - start) * (1 - Math.pow(1 - k, 3)));
          el.textContent = v + m[2];
          if (k < 1) requestAnimationFrame(step);
        }
        requestAnimationFrame(step);
      });
    }, { threshold: 0.5 });
    counters.forEach(function (c) { cio.observe(c); });
  });
})();
