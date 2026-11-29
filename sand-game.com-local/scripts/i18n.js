(function () {
  'use strict';

  const translations = window.SAND_TRANSLATIONS || {};
  const supportedLanguages = ['en', 'uk', 'fr', 'pl', 'de', 'it', 'es', 'hu'];
  const fallbackLanguage = 'en';
  const storageKey = 'sand-language';

  function getTranslation(dictionary, path) {
    return path.split('.').reduce((value, key) => value && value[key], dictionary);
  }

  function readSavedLanguage() {
    try {
      return localStorage.getItem(storageKey);
    } catch (_) {
      return null;
    }
  }

  function saveLanguage(language) {
    try {
      localStorage.setItem(storageKey, language);
    } catch (_) {
      // Some browsers restrict localStorage for file:// pages. Switching still works for this session.
    }
  }

  function normalizeLanguage(language) {
    return supportedLanguages.includes(language) && translations[language]
      ? language
      : fallbackLanguage;
  }

  function applyTextTranslations(dictionary) {
    document.querySelectorAll('[data-i18n]').forEach((element) => {
      const value = getTranslation(dictionary, element.dataset.i18n);
      if (typeof value === 'string') {
        element.textContent = value;
      }
    });
  }

  function applyContentTranslations(dictionary) {
    document.querySelectorAll('[data-i18n-content]').forEach((element) => {
      const value = getTranslation(dictionary, element.dataset.i18nContent);
      if (typeof value === 'string') {
        element.setAttribute('content', value);
      }
    });
  }

  function applyAriaTranslations(dictionary) {
    document.querySelectorAll('[data-i18n-aria-label]').forEach((element) => {
      const value = getTranslation(dictionary, element.dataset.i18nAriaLabel);
      if (typeof value === 'string') {
        element.setAttribute('aria-label', value);
      }
    });
  }

  function updateLanguageButtons(language) {
    document.querySelectorAll('.lang-btn[data-lang]').forEach((button) => {
      const isActive = button.dataset.lang === language;
      button.classList.toggle('active', isActive);
      button.setAttribute('aria-pressed', String(isActive));
    });
  }

  function refreshScrollLayout() {
    requestAnimationFrame(() => {
      try {
        const globals = window.gsap?.core?.globals?.() || {};
        (window.ScrollTrigger || globals.ScrollTrigger)?.refresh?.();
      } catch (_) {
        // Translation must not fail if the animation library is unavailable.
      }
    });
  }

  function setLanguage(language, options = {}) {
    const normalized = normalizeLanguage(language);
    const dictionary = translations[normalized] || translations[fallbackLanguage];

    applyTextTranslations(dictionary);
    applyContentTranslations(dictionary);
    applyAriaTranslations(dictionary);
    updateLanguageButtons(normalized);

    document.documentElement.lang = normalized;
    document.documentElement.dataset.language = normalized;

    if (options.persist !== false) {
      saveLanguage(normalized);
    }

    refreshScrollLayout();
    window.dispatchEvent(new CustomEvent('sand:languagechange', {
      detail: { language: normalized }
    }));

    return normalized;
  }

  function getInitialLanguage() {
    const saved = readSavedLanguage();
    if (saved && supportedLanguages.includes(saved)) {
      return saved;
    }

    const browserLanguage = (navigator.language || '').toLowerCase().split('-')[0];
    return supportedLanguages.includes(browserLanguage) ? browserLanguage : fallbackLanguage;
  }

  function initializeLanguageSwitcher() {
    document.querySelector('.lang-wrap')?.addEventListener('click', (event) => {
      const button = event.target.closest('.lang-btn[data-lang]');
      if (!button) return;
      setLanguage(button.dataset.lang);
    });

    setLanguage(getInitialLanguage(), { persist: false });
  }

  window.SandI18n = {
    setLanguage,
    getLanguage: () => document.documentElement.dataset.language || fallbackLanguage,
    supportedLanguages: supportedLanguages.slice()
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initializeLanguageSwitcher, { once: true });
  } else {
    initializeLanguageSwitcher();
  }
})();
