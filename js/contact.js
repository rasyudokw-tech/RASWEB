/* ==========================================================================
   RASWEB contact form (contact.html)
   No backend: the form validates, shows a confirmation, then lets the
   visitor open WhatsApp with a prefilled message. Nothing is sent automatically.
   ========================================================================== */
(function () {
  'use strict';

  var form = document.getElementById('contact-form');
  if (!form) return;

  var NS = window.RASWEB;
  var t = NS.i18n.t;

  var dialog = document.getElementById('confirm-dialog');
  var preview = document.getElementById('confirm-preview');
  var openLink = document.getElementById('confirm-open');
  var editBtn = document.getElementById('confirm-edit');
  var counter = document.getElementById('desc-count');

  var NAME_MIN = 2;
  var DESC_MIN = 10;
  var DESC_MAX = 1000;

  var el = {
    name: form.elements.name,
    whatsapp: form.elements.whatsapp,
    email: form.elements.email,
    type: form.elements.type,
    pkg: form.elements.package,
    desc: form.elements.description
  };
  var errorKeys = {}; // field id -> i18n key, so messages follow the language

  function normalizePhone(raw) {
    var v = String(raw).replace(/[\s\-().]/g, '');
    if (!/^\+?\d{9,15}$/.test(v)) return null;
    if (v.charAt(0) === '+') return v.slice(1);
    if (v.charAt(0) === '0') return '62' + v.slice(1);
    if (v.indexOf('62') === 0) return v;
    return null;
  }

  function fieldOf(name) {
    var map = { name: 'f-name', whatsapp: 'f-wa', email: 'f-email', type: 'f-type', desc: 'f-desc' };
    return map[name] ? document.getElementById(map[name]) : null;
  }

  function showError(name, key, controlId) {
    var control = controlId ? document.getElementById(controlId) : fieldOf(name);
    var errId = { name: 'e-name', whatsapp: 'e-wa', email: 'e-email', type: 'e-type', desc: 'e-desc', purpose: 'e-purpose' }[name];
    var box = document.getElementById(errId);
    var wrapper = box.closest('.field');
    if (key) {
      errorKeys[name] = key;
      box.textContent = t(key);
      wrapper.classList.add('has-error');
      if (control && name !== 'purpose') control.setAttribute('aria-invalid', 'true');
    } else {
      delete errorKeys[name];
      box.textContent = '';
      wrapper.classList.remove('has-error');
      if (control) control.removeAttribute('aria-invalid');
    }
  }

  function validate() {
    var firstBad = null;
    function check(name, ok, key, focusEl) {
      showError(name, ok ? null : key, focusEl && focusEl.id);
      if (!ok && !firstBad) firstBad = focusEl || fieldOf(name);
    }

    var name = el.name.value.trim();
    check('name', name.length >= NAME_MIN && name.length <= 60, 'err.name', el.name);

    check('whatsapp', normalizePhone(el.whatsapp.value) !== null, 'err.whatsapp', el.whatsapp);

    var email = el.email.value.trim();
    check('email', email === '' || /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email), 'err.email', el.email);

    check('type', el.type.value !== '', 'err.type', el.type);

    var desc = el.desc.value.trim();
    check('desc', desc.length >= DESC_MIN && desc.length <= DESC_MAX,
      desc.length < DESC_MIN ? 'err.descShort' : 'err.descLong', el.desc);

    var purpose = form.querySelector('input[name="purpose"]:checked');
    check('purpose', !!purpose, 'err.purpose', form.querySelector('input[name="purpose"]'));

    if (firstBad) firstBad.focus();
    return !firstBad;
  }

  function optionLabel(select) {
    return select.options[select.selectedIndex].textContent;
  }

  function buildMessage() {
    var purpose = form.querySelector('input[name="purpose"]:checked').value;
    var lines = [
      t('wa.form.hello.' + purpose),
      '',
      t('wa.form.name', { v: el.name.value.trim() }),
      t('wa.form.whatsapp', { v: '+' + normalizePhone(el.whatsapp.value) })
    ];
    if (el.email.value.trim()) lines.push(t('wa.form.email', { v: el.email.value.trim() }));
    lines.push(t('wa.form.type', { v: optionLabel(el.type) }));
    if (el.pkg.value) lines.push(t('wa.form.package', { v: optionLabel(el.pkg) }));
    lines.push('', t('wa.form.desc'), el.desc.value.trim());
    return lines.join('\n');
  }

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    if (!validate()) return;
    var message = buildMessage();
    preview.textContent = message;
    openLink.setAttribute('href', NS.waLink(message));
    if (typeof dialog.showModal === 'function') dialog.showModal();
    else dialog.setAttribute('open', '');
  });

  /* Clear an error as soon as the visitor fixes the field */
  Array.prototype.forEach.call(form.elements, function (control) {
    var handler = function () {
      var map = { name: 'name', whatsapp: 'whatsapp', email: 'email', type: 'type', description: 'desc', purpose: 'purpose' };
      var key = map[control.name];
      if (key && errorKeys[key]) showError(key, null, control.id || null);
    };
    control.addEventListener('input', handler);
    control.addEventListener('change', handler);
  });

  el.desc.addEventListener('input', function () {
    counter.textContent = el.desc.value.length + '/' + DESC_MAX;
  });

  function closeDialog() {
    if (typeof dialog.close === 'function') dialog.close();
    else dialog.removeAttribute('open');
  }
  editBtn.addEventListener('click', closeDialog);
  openLink.addEventListener('click', function () { window.setTimeout(closeDialog, 0); });
  dialog.addEventListener('click', function (e) { if (e.target === dialog) closeDialog(); });

  NS.i18n.onChange(function () {
    Object.keys(errorKeys).forEach(function (name) {
      var errId = { name: 'e-name', whatsapp: 'e-wa', email: 'e-email', type: 'e-type', desc: 'e-desc', purpose: 'e-purpose' }[name];
      document.getElementById(errId).textContent = t(errorKeys[name]);
    });
  });
})();
