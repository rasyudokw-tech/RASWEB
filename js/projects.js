/* ==========================================================================
   RASWEB project showcase: carousel + project modal (project.html)
   Order is manual: RASDEV, RASGARAGE, RASBARBER, RASCAFE (markup order).
   ========================================================================== */
(function () {
  'use strict';

  var root = document.querySelector('[data-carousel]');
  if (!root) return;

  var NS = window.RASWEB;
  var t = NS.i18n.t;
  var AUTOPLAY_MS = 7000; // slower than the old 4.5 s implementation
  var SWIPE_PX = 45;

  var slides = Array.prototype.slice.call(root.querySelectorAll('.slide'));
  var stage = root.querySelector('[data-stage]');
  var dotsBox = root.querySelector('[data-dots]');
  var countEl = root.querySelector('[data-count]');
  var total = slides.length;
  var active = 0;
  var timer = null;
  var stopped = false;   // set after the first user interaction
  var hovering = false;
  var focusInside = false;
  var swiped = false;

  /* ---------- rendering ---------- */

  var dots = slides.map(function (slide, i) {
    var dot = document.createElement('button');
    dot.type = 'button';
    dot.className = 'dot';
    dot.addEventListener('click', function () { go(i, true); });
    dotsBox.appendChild(dot);
    return dot;
  });

  function offset(i) {
    var d = ((i - active) % total + total) % total;
    if (d > total / 2) d -= total;
    return d;
  }

  function fitStage() {
    var h = slides[active].offsetHeight;
    if (h) stage.style.height = (h + 36) + "px";
  }
  if ("ResizeObserver" in window) new ResizeObserver(fitStage).observe(slides[0]);
  window.addEventListener("resize", fitStage);

  function pad(n) { return (n < 10 ? '0' : '') + n; }

  function labelDots() {
    dots.forEach(function (dot, i) {
      var name = slides[i].querySelector('.slide-name').textContent;
      dot.setAttribute('aria-label', t('project.dotLabel', { n: i + 1, name: name }));
    });
  }

  function render() {
    slides.forEach(function (slide, i) {
      var d = offset(i);
      var pos = Math.abs(d) > 1 ? 2 : d;
      slide.setAttribute('data-pos', String(pos));
      slide.setAttribute('role', 'group');
      slide.setAttribute('aria-roledescription', 'slide');
      slide.setAttribute('aria-label', (i + 1) + ' / ' + total);
      slide.setAttribute('aria-hidden', String(pos === 2));
      slide.querySelector('[data-slide-btn]').tabIndex = pos === 0 ? 0 : -1;
    });
    dots.forEach(function (dot, i) {
      if (i === active) dot.setAttribute('aria-current', 'true');
      else dot.removeAttribute('aria-current');
    });
    countEl.textContent = pad(active + 1) + ' / ' + pad(total);
    countEl.setAttribute('aria-live', stopped ? 'polite' : 'off');
    fitStage();
  }

  /* ---------- navigation + autoplay ---------- */

  function stopAutoplay() {
    if (timer) window.clearTimeout(timer);
    timer = null;
  }

  function schedule() {
    stopAutoplay();
    if (stopped || hovering || focusInside || document.hidden || NS.reducedMotion() || modalIsOpen()) return;
    timer = window.setTimeout(function () {
      active = (active + 1) % total;
      render();
      schedule();
    }, AUTOPLAY_MS);
  }

  function interact() {
    stopped = true;
    stopAutoplay();
  }

  function go(index, byUser) {
    if (byUser) interact();
    active = ((index % total) + total) % total;
    render();
    if (!byUser) schedule();
  }

  root.querySelector('[data-prev]').addEventListener('click', function () { go(active - 1, true); });
  root.querySelector('[data-next]').addEventListener('click', function () { go(active + 1, true); });

  root.addEventListener('pointerenter', function (e) {
    if (e.pointerType === 'mouse') { hovering = true; stopAutoplay(); }
  });
  root.addEventListener('pointerleave', function (e) {
    if (e.pointerType === 'mouse') { hovering = false; schedule(); }
  });
  root.addEventListener('focusin', function () { focusInside = true; stopAutoplay(); });
  root.addEventListener('focusout', function () { focusInside = false; schedule(); });
  document.addEventListener('visibilitychange', schedule);

  root.addEventListener('keydown', function (e) {
    if (e.key === 'ArrowLeft') { go(active - 1, true); e.preventDefault(); }
    if (e.key === 'ArrowRight') { go(active + 1, true); e.preventDefault(); }
  });

  /* ---------- swipe ---------- */

  var startX = null;
  var startY = null;
  stage.addEventListener('pointerdown', function (e) {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    startX = e.clientX;
    startY = e.clientY;
    swiped = false;
  });
  window.addEventListener('pointerup', function (e) {
    if (startX === null) return;
    var dx = e.clientX - startX;
    var dy = e.clientY - startY;
    startX = null;
    if (Math.abs(dx) > SWIPE_PX && Math.abs(dx) > Math.abs(dy)) {
      swiped = true;
      go(active + (dx < 0 ? 1 : -1), true);
    }
  });
  window.addEventListener('pointercancel', function () { startX = null; });

  /* ---------- slide click: neighbours navigate, active opens modal ---------- */

  slides.forEach(function (slide, i) {
    slide.querySelector('[data-slide-btn]').addEventListener('click', function () {
      if (swiped) { swiped = false; return; }
      if (offset(i) === 0) openModal(slide, this);
      else go(i, true);
    });
  });

  /* ---------- modal ---------- */

  var modal = document.getElementById('project-modal');
  var mImg = document.getElementById('modal-img');
  var mCat = document.getElementById('modal-cat');
  var mTitle = document.getElementById('modal-title');
  var mDesc = document.getElementById('modal-desc');
  var mTech = document.getElementById('modal-tech');
  var mLink = document.getElementById('modal-link');
  var closeBtn = modal.querySelector('[data-modal-close]');
  var currentSlide = null;
  var lastFocus = null;

  function modalIsOpen() { return modal.classList.contains('is-open'); }

  function fillModal() {
    if (!currentSlide) return;
    var id = currentSlide.getAttribute('data-project');
    mImg.src = 'assets/images/' + id + '-1300.webp';
    mImg.alt = t('proj.' + id + '.alt');
    mCat.textContent = t('proj.' + id + '.cat');
    mTitle.textContent = currentSlide.querySelector('.slide-name').textContent;
    mDesc.textContent = t('proj.' + id + '.desc');
    mLink.href = currentSlide.getAttribute('data-url');
    mTech.innerHTML = '';
    currentSlide.getAttribute('data-tech').split(',').forEach(function (name) {
      var li = document.createElement('li');
      li.className = 'chip';
      li.textContent = name.trim();
      mTech.appendChild(li);
    });
  }

  function openModal(slide, trigger) {
    interact();
    currentSlide = slide;
    lastFocus = trigger;
    fillModal();
    modal.setAttribute('aria-hidden', 'false');
    document.body.classList.add('modal-open');
    // next frame so the CSS transition runs from the closed state
    window.requestAnimationFrame(function () {
      modal.classList.add('is-open');
      window.setTimeout(function () { closeBtn.focus(); }, 60);
    });
  }

  function closeModal() {
    if (!modalIsOpen()) return;
    modal.classList.remove('is-open');
    modal.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('modal-open');
    if (lastFocus) lastFocus.focus();
  }

  closeBtn.addEventListener('click', closeModal);
  modal.addEventListener('click', function (e) { if (e.target === modal) closeModal(); });
  document.addEventListener('keydown', function (e) {
    if (!modalIsOpen()) return;
    if (e.key === 'Escape') { e.preventDefault(); closeModal(); return; }
    if (e.key === 'Tab') {
      var focusables = modal.querySelectorAll('button, a[href]');
      var first = focusables[0];
      var last = focusables[focusables.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  });

  NS.i18n.onChange(function () {
    labelDots();
    fillModal();
  });

  render();
  labelDots();
  schedule();
})();
