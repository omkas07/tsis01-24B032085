/*
 * Behaviour for the personal site, in three small modules:
 *   i18n  — choose, apply and remember the language (text from window.I18N)
 *   menu  — the section menu on narrow screens
 *   form  — validate the contact form and open a mailto: link
 * Vanilla JS, no dependencies, no data leaves the browser.
 */
(function () {
  'use strict';

  document.documentElement.classList.remove('no-js');

  /* ======================= i18n ======================= */

  var i18n = (function () {
    var LANGS = ['kk', 'ru', 'en'];
    var DEFAULT_LANG = 'en';
    var STORAGE_KEY = 'lang';
    var current = DEFAULT_LANG;

    function isLang(value) {
      return LANGS.indexOf(value) !== -1;
    }

    // Look a key up in the current language, falling back to English.
    function t(key) {
      var dict = window.I18N || {};
      var value = dict[current] && dict[current][key];
      return value !== undefined ? value : dict[DEFAULT_LANG] && dict[DEFAULT_LANG][key];
    }

    // Apply data-i18n (text) and data-i18n-attr ("attr:key;attr:key") to one element.
    function translate(el) {
      var textKey = el.getAttribute('data-i18n');
      if (textKey && t(textKey) !== undefined) {
        el.textContent = t(textKey);
      }
      var attrs = el.getAttribute('data-i18n-attr');
      if (attrs) {
        attrs.split(';').forEach(function (pair) {
          var parts = pair.split(':');
          if (t(parts[1]) !== undefined) {
            el.setAttribute(parts[0], t(parts[1]));
          }
        });
      }
    }

    function apply(lang) {
      current = lang;
      document.documentElement.lang = lang;
      document.querySelectorAll('[data-i18n], [data-i18n-attr]').forEach(translate);
      document.querySelectorAll('[data-lang]').forEach(function (btn) {
        btn.setAttribute('aria-pressed', String(btn.getAttribute('data-lang') === lang));
      });
    }

    function stored() {
      try {
        return window.localStorage.getItem(STORAGE_KEY);
      } catch (e) {
        return null; // storage blocked (private mode, file://)
      }
    }

    function store(lang) {
      try {
        window.localStorage.setItem(STORAGE_KEY, lang);
      } catch (e) {
        // The site works without remembering the choice.
      }
    }

    function fromQuery() {
      var match = /[?&]lang=([a-z]{2})/.exec(window.location.search);
      return match && isLang(match[1]) ? match[1] : null;
    }

    // Keep an existing ?lang= in step with the choice, so a reload keeps it.
    function syncQuery(lang) {
      if (!fromQuery() || !window.history.replaceState) {
        return;
      }
      var search = window.location.search.replace(/([?&]lang=)[a-z]{2}/, '$1' + lang);
      try {
        window.history.replaceState(null, '', search + window.location.hash);
      } catch (e) {
        // Some browsers refuse replaceState on file://.
      }
    }

    function set(lang) {
      if (isLang(lang)) {
        apply(lang);
        store(lang);
        syncQuery(lang);
      }
    }

    function init() {
      document.querySelectorAll('[data-lang]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          set(btn.getAttribute('data-lang'));
        });
      });
      var initial = fromQuery() || stored();
      apply(isLang(initial) ? initial : DEFAULT_LANG);
    }

    return { init: init, t: t, translate: translate };
  })();

  /* ======================= menu ======================= */

  function initMenu() {
    var button = document.querySelector('[data-testid="menu"]');
    var nav = document.getElementById('site-nav');
    if (!button || !nav) {
      return;
    }

    function setOpen(open) {
      nav.classList.toggle('is-open', open);
      button.setAttribute('aria-expanded', String(open));
      button.setAttribute('data-i18n-attr', 'aria-label:' + (open ? 'menu.close' : 'menu.open'));
      i18n.translate(button);
    }

    button.addEventListener('click', function () {
      setOpen(!nav.classList.contains('is-open'));
    });
    nav.addEventListener('click', function (event) {
      if (event.target.closest('a')) {
        setOpen(false);
      }
    });
    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape' && nav.classList.contains('is-open')) {
        setOpen(false);
        button.focus();
      }
    });
  }

  /* ======================= contact form ======================= */

  function initContactForm() {
    var form = document.getElementById('contact-form');
    if (!form) {
      return;
    }
    var RECIPIENT = 'o_umirzakov@kbtu.kz';
    var EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
    var MIN_MESSAGE = 10;
    var fields = Array.prototype.slice.call(form.querySelectorAll('.field__input'));
    var status = document.getElementById('cf-status');

    // A message element keeps its i18n key, so switching language re-translates it.
    function showMessage(el, key) {
      if (key) {
        el.setAttribute('data-i18n', key);
        i18n.translate(el);
      } else {
        el.removeAttribute('data-i18n');
        el.textContent = '';
      }
    }

    function errorFor(input) {
      var value = input.value.trim();
      if (input.name === 'email') {
        return EMAIL_RE.test(value) ? null : 'form.error.email';
      }
      if (input.name === 'message') {
        return value.length >= MIN_MESSAGE ? null : 'form.error.message';
      }
      return value ? null : 'form.error.' + input.name;
    }

    function check(input) {
      var error = errorFor(input);
      input.setAttribute('aria-invalid', String(Boolean(error)));
      showMessage(document.getElementById(input.id + '-error'), error);
      return !error;
    }

    function mailtoUrl() {
      var data = {};
      fields.forEach(function (input) {
        data[input.name] = input.value.trim();
      });
      var body = i18n.t('form.mail.name') + ': ' + data.name + '\n' +
        i18n.t('form.mail.email') + ': ' + data.email + '\n\n' + data.message;
      return 'mailto:' + RECIPIENT +
        '?subject=' + encodeURIComponent(data.subject) +
        '&body=' + encodeURIComponent(body);
    }

    fields.forEach(function (input) {
      // Clear an error while typing, not on blur: clearing it on blur moved
      // the Send button away from under the mouse and the click was lost.
      input.addEventListener('input', function () {
        if (input.getAttribute('aria-invalid') === 'true') {
          check(input);
        }
      });
      input.addEventListener('blur', function () {
        if (input.value) {
          check(input);
        }
      });
    });

    form.addEventListener('submit', function (event) {
      event.preventDefault();
      var invalid = fields.filter(function (input) {
        return !check(input);
      });
      if (invalid.length) {
        showMessage(status, 'form.status.invalid');
        invalid[0].focus();
        return;
      }
      showMessage(status, 'form.status.ok');
      window.location.href = mailtoUrl();
    });
  }

  /* ======================= start ======================= */

  i18n.init();
  initMenu();
  initContactForm();
})();
