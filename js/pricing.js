/* ==========================================================================
   RASWEB pricing: independent View Detail panels, shared terms,
   package order links that open WhatsApp with a prefilled message.
   ========================================================================== */
(function () {
  'use strict';

  var wrap = document.querySelector('[data-packages]');
  if (!wrap) return;

  var NS = window.RASWEB;
  var t = NS.i18n.t;
  var template = document.getElementById('terms-template');

  var NAMES = { starter: 'Starter', business: 'Business', premium: 'Premium' };

  wrap.querySelectorAll('.package').forEach(function (pkg) {
    var id = pkg.getAttribute('data-package');
    var toggle = pkg.querySelector('[data-detail-toggle]');
    var label = toggle.querySelector('span');

    /* General terms are written once (template) and cloned into every package */
    var termsBox = pkg.querySelector('[data-terms]');
    if (template && termsBox) {
      termsBox.appendChild(template.content.cloneNode(true));
      termsBox.querySelectorAll('.term').forEach(function (term, i) {
        var btn = term.querySelector('.term-btn');
        var panel = term.querySelector('.disclosure-panel');
        panel.id = 'term-' + id + '-' + (i + 1);
        btn.setAttribute('aria-controls', panel.id);
        btn.addEventListener('click', function () {
          NS.setOpen(term, btn, !term.classList.contains('is-open'));
        });
      });
      NS.i18n.apply(termsBox);
    }

    /* Each package opens and closes on its own */
    toggle.addEventListener('click', function () {
      var open = !pkg.classList.contains('is-open');
      NS.setOpen(pkg, toggle, open);
      label.setAttribute('data-i18n', open ? 'pkg.hide' : 'pkg.view');
      label.textContent = t(open ? 'pkg.hide' : 'pkg.view');
    });
  });

  /* WhatsApp order links: message matches the package and the active language */
  function updateOrderLinks() {
    wrap.querySelectorAll('[data-wa-package]').forEach(function (a) {
      var id = a.getAttribute('data-wa-package');
      var message = t('wa.package', { package: NAMES[id], price: t('price.' + id) });
      a.setAttribute('href', NS.waLink(message));
    });
  }
  NS.i18n.onChange(updateOrderLinks);
})();
