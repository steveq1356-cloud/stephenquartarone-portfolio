/* Stephen Quartarone — portfolio interactions (shared by every page) */
(function () {
  var root = document.documentElement;
  root.classList.add('js');

  /* ---- mobile nav ---- */
  var toggle = document.querySelector('.nav-toggle');
  if (toggle) {
    toggle.addEventListener('click', function () {
      var open = document.body.classList.toggle('nav-open');
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    document.querySelectorAll('.nav-links a').forEach(function (a) {
      a.addEventListener('click', function () {
        document.body.classList.remove('nav-open');
        toggle.setAttribute('aria-expanded', 'false');
      });
    });
  }

  /* ---- reading progress (header underline) ---- */
  var bar = document.querySelector('.progress');
  if (bar) {
    var onScroll = function () {
      var max = document.documentElement.scrollHeight - window.innerHeight;
      bar.style.setProperty('--p', max > 0 ? Math.min(window.scrollY / max, 1) : 0);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  /* ---- cursor coordinate readout (desktop only, via CSS) ---- */
  var coords = document.querySelector('.coords');
  if (coords && window.matchMedia('(pointer:fine)').matches) {
    var cx = coords.querySelector('[data-x]');
    var cy = coords.querySelector('[data-y]');
    var pad = function (n) { return String(Math.max(0, Math.round(n))).padStart(4, '0'); };
    window.addEventListener('mousemove', function (e) {
      cx.textContent = pad(e.clientX);
      cy.textContent = pad(e.clientY + window.scrollY);
    }, { passive: true });
  }

  /* ---- reveal on scroll ---- */
  var reveals = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && reveals.length) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.06 });
    reveals.forEach(function (el) { io.observe(el); });
  } else {
    reveals.forEach(function (el) { el.classList.add('in'); });
  }

  /* ---- image lightbox for figures ---- */
  var plates = document.querySelectorAll('.fig-plate');
  if (plates.length) {
    var box = document.createElement('div');
    box.className = 'lightbox';
    box.setAttribute('role', 'dialog');
    box.setAttribute('aria-modal', 'true');
    box.setAttribute('aria-label', 'Enlarged image');
    box.innerHTML = '<button class="lightbox-close" type="button">Close ✕</button><figure><img alt=""><figcaption></figcaption></figure>';
    document.body.appendChild(box);
    var bImg = box.querySelector('img');
    var bCap = box.querySelector('figcaption');
    var closeBtn = box.querySelector('.lightbox-close');
    var lastFocus = null;

    var close = function () {
      box.classList.remove('open');
      document.body.style.overflow = '';
      if (lastFocus) lastFocus.focus();
    };
    plates.forEach(function (plate) {
      var img = plate.querySelector('img');
      if (!img) return;
      // photo figures use a blurred copy of the image to fill the frame
      if (plate.parentElement.classList.contains('photo')) {
        plate.style.setProperty('--img', 'url("' + img.getAttribute('src') + '")');
      }
      plate.setAttribute('tabindex', '0');
      plate.setAttribute('role', 'button');
      plate.setAttribute('aria-label', 'Enlarge image: ' + (img.alt || 'figure'));
      var open = function () {
        lastFocus = plate;
        bImg.src = img.currentSrc || img.src;
        bImg.alt = img.alt;
        var cap = plate.parentElement.querySelector('figcaption');
        bCap.textContent = cap ? cap.textContent : img.alt;
        box.classList.add('open');
        document.body.style.overflow = 'hidden';
        closeBtn.focus();
      };
      plate.addEventListener('click', open);
      plate.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(); }
      });
    });
    box.addEventListener('click', function (e) { if (e.target !== bImg) close(); });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && box.classList.contains('open')) close();
    });
  }

  /* ---- copy email ---- */
  document.querySelectorAll('[data-copy]').forEach(function (btn) {
    btn.addEventListener('click', function (e) {
      e.preventDefault();
      e.stopPropagation();
      var text = btn.getAttribute('data-copy');
      var done = function () {
        var prev = btn.textContent;
        btn.textContent = 'Copied';
        btn.classList.add('done');
        setTimeout(function () { btn.textContent = prev; btn.classList.remove('done'); }, 1600);
      };
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(done, function () {});
      }
    });
  });

  /* ---- carousel (certifications) ---- */
  document.querySelectorAll('.carousel').forEach(function (track) {
    var block = track.closest('.certs-block') || track.parentElement;
    var slides = Array.prototype.slice.call(track.children);
    var dotsBox = block.querySelector('.car-dots');
    var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var dots = slides.map(function (_, i) {
      var d = document.createElement('button');
      d.type = 'button'; d.className = 'car-dot'; d.setAttribute('aria-label', 'Go to certificate ' + (i + 1));
      d.addEventListener('click', function () { go(i); });
      if (dotsBox) { dotsBox.appendChild(d); dotsBox.removeAttribute('aria-hidden'); }
      return d;
    });
    function current() {
      var best = 0, dist = Infinity;
      slides.forEach(function (sl, i) {
        var dd = Math.abs(sl.offsetLeft - track.offsetLeft - track.scrollLeft);
        if (dd < dist) { dist = dd; best = i; }
      });
      if (track.scrollLeft + track.clientWidth >= track.scrollWidth - 4) best = slides.length - 1;
      return best;
    }
    function go(i) {
      i = (i + slides.length) % slides.length;
      track.scrollTo({ left: slides[i].offsetLeft - track.offsetLeft, behavior: reduce ? 'auto' : 'smooth' });
    }
    function mark() { var c = current(); dots.forEach(function (d, i) { d.classList.toggle('on', i === c); }); }
    track.addEventListener('scroll', function () { window.requestAnimationFrame(mark); }, { passive: true });
    block.querySelectorAll('.car-btn').forEach(function (b) {
      b.addEventListener('click', function () { go(current() + parseInt(b.getAttribute('data-dir'), 10)); });
    });
    track.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowRight') { e.preventDefault(); go(current() + 1); }
      if (e.key === 'ArrowLeft') { e.preventDefault(); go(current() - 1); }
    });
    var paused = false, timer = null;
    ['mouseenter', 'focusin', 'touchstart'].forEach(function (ev) { block.addEventListener(ev, function () { paused = true; }, { passive: true }); });
    ['mouseleave', 'focusout'].forEach(function (ev) { block.addEventListener(ev, function () { paused = false; }); });
    if (!reduce) timer = setInterval(function () { if (!paused && !document.hidden) go(current() + 1); }, 4500);
    mark();
  });
})();
