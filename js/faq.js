/* ==========================================================================
   RASWEB FAQ accordion (pricing.html). One answer open at a time.
   ========================================================================== */
(function () {
  'use strict';

  var list = document.querySelector('[data-faq]');
  if (!list) return;

  var NS = window.RASWEB;
  var items = Array.prototype.slice.call(list.querySelectorAll('.faq-item'));

  items.forEach(function (item) {
    var button = item.querySelector('.faq-question');
    button.addEventListener('click', function () {
      var willOpen = !item.classList.contains('is-open');
      items.forEach(function (other) {
        NS.setOpen(other, other.querySelector('.faq-question'), other === item && willOpen);
      });
    });
  });

  /* Arrow keys move between questions */
  list.addEventListener('keydown', function (e) {
    var buttons = items.map(function (i) { return i.querySelector('.faq-question'); });
    var index = buttons.indexOf(document.activeElement);
    if (index < 0) return;
    var next = null;
    if (e.key === 'ArrowDown') next = buttons[(index + 1) % buttons.length];
    if (e.key === 'ArrowUp') next = buttons[(index - 1 + buttons.length) % buttons.length];
    if (e.key === 'Home') next = buttons[0];
    if (e.key === 'End') next = buttons[buttons.length - 1];
    if (next) { e.preventDefault(); next.focus(); }
  });
})();
