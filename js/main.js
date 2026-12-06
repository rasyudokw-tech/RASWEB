/* ==========================================================================
   RASWEB shared behaviour: scroll reveal, disclosure helper, tech tiles,
   WhatsApp links. Page-specific features live in their own files.
   ========================================================================== */
(function () {
  'use strict';

  var NS = window.RASWEB;
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

  NS.reducedMotion = function () { return reduceMotion.matches; };

  /* Shared open/close helper used by FAQ, package details, terms and tiles */
  NS.setOpen = function (wrapper, button, open) {
    wrapper.classList.toggle('is-open', open);
    button.setAttribute('aria-expanded', String(open));
  };

  document.documentElement.classList.add('js-ready');

  /* Scroll reveal */
  var items = document.querySelectorAll('.reveal');
  if (!('IntersectionObserver' in window) || reduceMotion.matches) {
    items.forEach(function (el) { el.classList.add('is-visible'); });
  } else {
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
    items.forEach(function (el) { observer.observe(el); });
  }

  /* Technology tiles: add a tile by copying one <article data-tile> in about.html */
  document.querySelectorAll('[data-tile]').forEach(function (tile) {
    var button = tile.querySelector('.tile-head');
    if (!button) return;
    button.addEventListener('click', function () {
      NS.setOpen(tile, button, !tile.classList.contains('is-open'));
    });
  });

  /* General WhatsApp links (message follows the active language) */
  var generalLinks = document.querySelectorAll('[data-wa-general]');
  function updateGeneral() {
    var href = NS.waLink(NS.i18n.t('wa.general'));
    generalLinks.forEach(function (a) { a.setAttribute('href', href); });
  }
  if (generalLinks.length) NS.i18n.onChange(updateGeneral);
})();
