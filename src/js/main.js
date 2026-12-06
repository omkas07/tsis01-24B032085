/*
 * Behaviour for the personal site: language switching, mobile menu and the
 * contact form. Vanilla JS, no dependencies. Text comes from window.I18N.
 */
(function () {
  'use strict';

  var LANGS = ['kk', 'ru', 'en'];
  var DEFAULT_LANG = 'en';
  var STORAGE_KEY = 'lang';
  var currentLang = DEFAULT_LANG;

  document.documentElement.classList.remove('no-js');

  /* ---------- Language ---------- */

  function isLang(value) {
    return LANGS.indexOf(value) !== -1;
  }

  function t(key) {
    var dict = window.I18N || {};
    var value = dict[currentLang] && dict[currentLang][key];
    if (value === undefined) {
      value = dict[DEFAULT_LANG] && dict[DEFAULT_LANG][key];
    }
    return value;
  }

  function readStoredLang() {
    try {
      return window.localStorage.getItem(STORAGE_KEY);
    } catch (e) {
      return null;
    }
  }

  function storeLang(lang) {
    try {
      window.localStorage.setItem(STORAGE_KEY, lang);
    } catch (e) {
      // Storage can be blocked (private mode, file://); the site still works.
    }
  }

  function queryLang() {
    var match = /[?&]lang=([a-z]{2})/.exec(window.location.search);
    return match && isLang(match[1]) ? match[1] : null;
  }

  function syncQuery(lang) {
    if (!queryLang() || !window.history.replaceState) {
      return;
    }
    var search = window.location.search.replace(/([?&]lang=)[a-z]{2}/, '$1' + lang);
    try {
      window.history.replaceState(null, '', search + window.location.hash);
    } catch (e) {
      // Some browsers refuse replaceState on file://; the language still changes.
    }
  }

  function applyLanguage(lang) {
    currentLang = lang;
    document.documentElement.lang = lang;

    document.querySelectorAll('[data-i18n]').forEach(function (el) {
      var value = t(el.getAttribute('data-i18n'));
      if (value !== undefined) {
        el.textContent = value;
      }
    });

    document.querySelectorAll('[data-i18n-attr]').forEach(function (el) {
      el.getAttribute('data-i18n-attr').split(';').forEach(function (pair) {
        var parts = pair.split(':');
        var value = t(parts[1]);
        if (value !== undefined) {
          el.setAttribute(parts[0], value);
        }
      });
    });

    document.querySelectorAll('[data-lang]').forEach(function (btn) {
      btn.setAttribute('aria-pressed', String(btn.getAttribute('data-lang') === lang));
    });
  }

  function setLanguage(lang) {
    if (!isLang(lang)) {
      return;
    }
    applyLanguage(lang);
    storeLang(lang);
    syncQuery(lang);
  }

  document.querySelectorAll('[data-lang]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      setLanguage(btn.getAttribute('data-lang'));
    });
  });

  /* ---------- Mobile menu ---------- */

  var menuBtn = document.querySelector('[data-testid="menu"]');
  var nav = document.getElementById('site-nav');

  function setMenu(open) {
    nav.classList.toggle('is-open', open);
    menuBtn.setAttribute('aria-expanded', String(open));
    menuBtn.setAttribute('data-i18n-attr', 'aria-label:' + (open ? 'menu.close' : 'menu.open'));
    menuBtn.setAttribute('aria-label', t(open ? 'menu.close' : 'menu.open'));
  }

  if (menuBtn && nav) {
    menuBtn.addEventListener('click', function () {
      setMenu(!nav.classList.contains('is-open'));
    });
    nav.addEventListener('click', function (event) {
      if (event.target.closest('a')) {
        setMenu(false);
      }
    });
    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape' && nav.classList.contains('is-open')) {
        setMenu(false);
        menuBtn.focus();
      }
    });
  }

  /* ---------- Contact form ---------- */

  var form = document.getElementById('contact-form');
  var EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  var RECIPIENT = 'o_umirzakov@kbtu.kz';

  function showMessage(el, key) {
    // The message element carries its i18n key, so a language switch re-translates it.
    if (key) {
      el.setAttribute('data-i18n', key);
      el.textContent = t(key);
    } else {
      el.removeAttribute('data-i18n');
      el.textContent = '';
    }
  }

  function checkField(input) {
    var value = input.value.trim();
    var error = null;
    if (input.name === 'email') {
      error = EMAIL_RE.test(value) ? null : 'form.error.email';
    } else if (input.name === 'message') {
      error = value.length >= 10 ? null : 'form.error.message';
    } else if (!value) {
      error = 'form.error.' + input.name;
    }
    input.setAttribute('aria-invalid', String(Boolean(error)));
    showMessage(document.getElementById(input.id + '-error'), error);
    return !error;
  }

  if (form) {
    var fields = Array.prototype.slice.call(form.querySelectorAll('.field__input'));
    var status = document.getElementById('cf-status');

    fields.forEach(function (input) {
      // Re-check an invalid field while typing, so its error clears before the
      // visitor reaches the button; clearing it on blur moved the button away
      // from under the mouse and the click on Send was lost.
      input.addEventListener('input', function () {
        if (input.getAttribute('aria-invalid') === 'true') {
          checkField(input);
        }
      });
      input.addEventListener('blur', function () {
        if (input.value) {
          checkField(input);
        }
      });
    });

    form.addEventListener('submit', function (event) {
      event.preventDefault();
      var firstInvalid = null;
      fields.forEach(function (input) {
        if (!checkField(input) && !firstInvalid) {
          firstInvalid = input;
        }
      });
      if (firstInvalid) {
        showMessage(status, 'form.status.invalid');
        firstInvalid.focus();
        return;
      }
      var data = {};
      fields.forEach(function (input) {
        data[input.name] = input.value.trim();
      });
      var body = t('form.mail.name') + ': ' + data.name + '\n' +
        t('form.mail.email') + ': ' + data.email + '\n\n' + data.message;
      showMessage(status, 'form.status.ok');
      window.location.href = 'mailto:' + RECIPIENT +
        '?subject=' + encodeURIComponent(data.subject) +
        '&body=' + encodeURIComponent(body);
    });
  }

  /* ---------- Start ---------- */

  var initial = queryLang() || readStoredLang();
  applyLanguage(isLang(initial) ? initial : DEFAULT_LANG);
})();
