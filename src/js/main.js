/*
 * Behaviour for the personal site: language switching and the mobile menu.
 * Vanilla JS, no dependencies. Text comes from window.I18N (js/i18n.js).
 */
(function () {
  'use strict';

  var LANGS = ['kk', 'ru', 'en'];
  var DEFAULT_LANG = 'en';
  var currentLang = DEFAULT_LANG;

  document.documentElement.classList.remove('no-js');

  function t(key) {
    var dict = window.I18N || {};
    var value = dict[currentLang] && dict[currentLang][key];
    if (value === undefined) {
      value = dict[DEFAULT_LANG] && dict[DEFAULT_LANG][key];
    }
    return value;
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

  document.querySelectorAll('[data-lang]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var lang = btn.getAttribute('data-lang');
      if (LANGS.indexOf(lang) !== -1) {
        applyLanguage(lang);
      }
    });
  });

  // Mobile menu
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

  applyLanguage(DEFAULT_LANG);
})();
