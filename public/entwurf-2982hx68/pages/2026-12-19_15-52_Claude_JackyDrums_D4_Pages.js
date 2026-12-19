/* Jacky Drums — D4 page mockups: the theme menu and a demo of the contact form.
   Prototype code: nothing is sent anywhere. The build (B2, B6) makes the real form.
   Mockup only: ?form=empty|error|sending|sent|failed shows one state of the form (for reviews). */
(function () {
  'use strict';
  var root = document.documentElement;

  /* ---------- Theme menu (as in prototype B). A choice is saved only when the visitor picks one. ---------- */
  document.querySelectorAll('#theme-menu input[name="theme"]').forEach(function (r) {
    r.checked = r.value === root.dataset.theme;
    r.addEventListener('change', function () {
      root.dataset.theme = r.value;
      try { localStorage.setItem('jd-theme', r.value); } catch (e) {}
    });
  });

  var $ = function (id) { return document.getElementById(id); };
  var params = new URLSearchParams(location.search);

  /* Mockup only: ?at=<id> scrolls this page (only this page, also inside a frame) to that element. */
  var at = params.get('at');
  if (at && $(at)) {
    window.addEventListener('load', function () {
      window.scrollTo({ top: $(at).getBoundingClientRect().top + window.scrollY - 16, behavior: 'instant' });
    });
  }

  /* ---------- Video box (owner decision V1). The build loads the player from youtube-nocookie.com only
     after the click and moves the focus to it. Mockup only: NOTHING loads from YouTube; after a short
     wait a stand-in box shows where the player would be. ---------- */
  document.querySelectorAll('.video-play').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var fig = btn.closest('.video'), circle = btn.querySelector('.video-btn');
      if (fig.classList.contains('is-loading')) return;
      fig.classList.add('is-loading');
      circle.querySelector('.ic').setAttribute('hidden', '');
      circle.insertAdjacentHTML('beforeend', '<span class="spinner" aria-hidden="true"></span>');
      setTimeout(function () {
        var box = document.createElement('div');
        box.className = 'video-standin';
        box.tabIndex = -1;
        box.textContent = btn.dataset.standin;
        btn.replaceWith(box);
        fig.classList.remove('is-loading');
        box.focus();
      }, 1200);
    });
  });

  /* ---------- Contact form demo ---------- */
  var form = $('anfrage-form');
  if (!form) return;
  var summary = $('form-summary'), failed = $('form-failed'), sent = $('form-sent');
  var submit = $('f-submit'), status = $('f-status'), turnstile = $('f-turnstile');
  var label = submit.querySelector('.btn-label'), sendText = label.textContent;
  var EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

  function showTurnstile() { turnstile.hidden = false; }
  /* Turnstile loads when a FIELD gets the focus first (report E.9), never the button: the new box
     would push the button down during the click, and the click would be lost (found in D4). */
  form.addEventListener('focusin', function onFirstField(ev) {
    if (!ev.target.matches('input, textarea, select')) return;
    showTurnstile();
    form.removeEventListener('focusin', onFirstField);
  });

  function setError(id, msg) {
    var box = $(id + '-error');
    box.querySelector('span').textContent = msg;
    box.hidden = false;
    if (id === 'f-who') {
      $('f-who').classList.add('is-invalid');
      form.querySelectorAll('input[name="who"]').forEach(function (r) { r.setAttribute('aria-invalid', 'true'); });
    } else {
      $(id).setAttribute('aria-invalid', 'true');
    }
  }

  function clearErrors() {
    summary.hidden = true;
    form.querySelectorAll('.field-error').forEach(function (e) { e.hidden = true; e.querySelector('span').textContent = ''; });
    form.querySelectorAll('[aria-invalid]').forEach(function (e) { e.removeAttribute('aria-invalid'); });
    $('f-who').classList.remove('is-invalid');
  }

  function validate() {
    var errors = [];
    var email = $('f-email').value.trim();
    if (!$('f-name').value.trim()) errors.push(['f-name', $('f-name-error').dataset.msg, 'f-name']);
    if (!email) errors.push(['f-email', $('f-email-error').dataset.empty, 'f-email']);
    else if (!EMAIL.test(email)) errors.push(['f-email', $('f-email-error').dataset.bad, 'f-email']);
    if (!form.querySelector('input[name="who"]:checked')) errors.push(['f-who', $('f-who-error').dataset.msg, 'f-who-me']);
    if (!$('f-message').value.trim()) errors.push(['f-message', $('f-message-error').dataset.msg, 'f-message']);
    return errors;
  }

  function showErrors(errors, quiet) {
    clearErrors();
    var list = summary.querySelector('ul');
    list.textContent = '';
    errors.forEach(function (e) {
      setError(e[0], e[1]);
      var li = document.createElement('li'), a = document.createElement('a');
      a.href = '#' + e[2];
      a.textContent = e[1];
      a.addEventListener('click', function (ev) {
        ev.preventDefault();
        var target = $(e[2]);
        target.focus({ preventScroll: true });
        target.scrollIntoView({ block: 'center' });
      });
      li.appendChild(a);
      list.appendChild(li);
    });
    summary.hidden = false;
    if (!quiet) summary.focus();   /* a review state on load must not take the focus */
  }

  function setSending(on) {
    submit.setAttribute('aria-disabled', on ? 'true' : 'false');
    /* An <svg> has no .hidden property: set the attribute (CSS [hidden] hides it) */
    if (on) {
      label.textContent = submit.dataset.sending;
      submit.querySelector('.ic').setAttribute('hidden', '');
      if (!submit.querySelector('.spinner')) submit.insertAdjacentHTML('beforeend', '<span class="spinner" aria-hidden="true"></span>');
      status.textContent = form.dataset.statusSending;
    } else {
      label.textContent = sendText;
      submit.querySelector('.ic').removeAttribute('hidden');
      var s = submit.querySelector('.spinner'); if (s) s.remove();
    }
  }

  function showSent(quiet) {
    form.hidden = true;
    sent.hidden = false;
    status.textContent = '';
    if (!quiet) sent.focus();
  }

  function fillExample() {
    $('f-name').value = form.dataset.exName;
    $('f-email').value = form.dataset.exEmail;
    $('f-who-child').checked = true;
    $('f-message').value = form.dataset.exMessage;
  }

  form.addEventListener('submit', function (ev) {
    ev.preventDefault();
    if (submit.getAttribute('aria-disabled') === 'true') return;
    failed.hidden = true;
    var errors = validate();
    if (errors.length) { showErrors(errors); return; }
    clearErrors();
    setSending(true);
    setTimeout(function () { setSending(false); showSent(); }, 1500);
  });

  /* Review states from the address (mockup only) */
  var demo = params.get('form');
  if (demo === 'error') {
    showTurnstile();
    $('f-name').value = form.dataset.exName;
    $('f-email').value = form.dataset.exBadEmail;
    showErrors(validate(), true);
  } else if (demo === 'sending') {
    showTurnstile(); fillExample(); setSending(true);
  } else if (demo === 'sent') {
    showSent(true);
  } else if (demo === 'failed') {
    showTurnstile(); fillExample(); failed.hidden = false;
  }
})();
