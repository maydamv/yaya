/* Idioma de la interfaz (español, inglés o ruso), compartido por todas las páginas.
   Cada página registra sus textos con YayaI18n.register({ es: {...}, en: {...}, ru: {...} })
   y marca el HTML con data-i18n, data-i18n-html, data-i18n-aria, data-i18n-placeholder o data-i18n-title. */
(function () {
  'use strict';

  const LANGS = ['es', 'en', 'ru'];
  const LABELS = { es: 'ES', en: 'EN', ru: 'RU' };
  const NAMES = { es: 'Español', en: 'English', ru: 'Русский' };
  const LOCALES = { es: 'es-ES', en: 'en-GB', ru: 'ru-RU' };
  const STORE = 'yaya-web-lang';
  const TEXTS = { es: {}, en: {}, ru: {} };

  register({
    es: { langAria: 'Idioma de la web' },
    en: { langAria: 'Website language' },
    ru: { langAria: 'Язык сайта' }
  });

  function initial() {
    const q = new URLSearchParams(location.search).get('lang');
    if (LANGS.includes(q)) {
      try { localStorage.setItem(STORE, q); } catch (e) { /* sin almacenamiento */ }
      return q;
    }
    try {
      const saved = localStorage.getItem(STORE);
      if (LANGS.includes(saved)) return saved;
    } catch (e) { /* sin almacenamiento */ }
    const nav = (navigator.languages || [navigator.language || 'es']).map((l) => String(l).slice(0, 2).toLowerCase());
    return nav.find((l) => LANGS.includes(l)) || 'es';
  }

  let lang = initial();
  const listeners = [];

  function register(dict) {
    LANGS.forEach((l) => Object.assign(TEXTS[l], dict[l] || {}));
  }

  /* Busca la clave en el idioma actual y, si falta, en español. Si es una función, la llama con args. */
  function t(key, ...args) {
    let v = key in TEXTS[lang] ? TEXTS[lang][key] : TEXTS.es[key];
    if (v === undefined) { console.warn('[i18n] falta', key); return key; }
    return typeof v === 'function' ? v(...args) : v;
  }

  function apply(root) {
    const r = root || document;
    if (!root) {
      document.documentElement.lang = lang;
      if (TEXTS[lang].title || TEXTS.es.title) document.title = t('title');
      const meta = document.querySelector('meta[name=description]');
      if (meta && (TEXTS[lang].metaDesc || TEXTS.es.metaDesc)) meta.content = t('metaDesc');
    }
    r.querySelectorAll('[data-i18n]').forEach((el) => { el.textContent = t(el.dataset.i18n); });
    r.querySelectorAll('[data-i18n-html]').forEach((el) => { el.innerHTML = t(el.dataset.i18nHtml); });
    r.querySelectorAll('[data-i18n-aria]').forEach((el) => { el.setAttribute('aria-label', t(el.dataset.i18nAria)); });
    r.querySelectorAll('[data-i18n-placeholder]').forEach((el) => { el.setAttribute('placeholder', t(el.dataset.i18nPlaceholder)); });
    r.querySelectorAll('[data-i18n-title]').forEach((el) => { el.setAttribute('title', t(el.dataset.i18nTitle)); });
    document.querySelectorAll('[data-site-lang]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.siteLang === lang)));
  }

  function set(next) {
    if (!LANGS.includes(next) || next === lang) return;
    lang = next;
    try { localStorage.setItem(STORE, lang); } catch (e) { /* sin almacenamiento */ }
    const url = new URL(location.href);
    url.searchParams.set('lang', lang);
    history.replaceState(history.state, '', url);
    apply();
    listeners.forEach((fn) => fn(lang));
  }

  /* Pinta el selector ES · EN · RU en cada elemento con data-langsel. */
  function mountSelectors() {
    document.querySelectorAll('[data-langsel]').forEach((el) => {
      if (el.dataset.mounted) return;
      el.dataset.mounted = '1';
      el.classList.add('langsel');
      el.setAttribute('role', 'group');
      el.setAttribute('aria-label', t('langAria'));
      el.dataset.i18nAria = 'langAria';
      el.innerHTML = LANGS.map((k) =>
        `<button type="button" data-site-lang="${k}" lang="${k}" title="${NAMES[k]}" aria-pressed="${k === lang}">${LABELS[k]}</button>`).join('');
      el.addEventListener('click', (e) => {
        const b = e.target.closest('[data-site-lang]');
        if (b) set(b.dataset.siteLang);
      });
    });
  }

  /* Los enlaces a otras páginas de Yaya llevan el idioma (?lang=), para que se mantenga
     aunque el navegador no guarde nada (modo privado, otro dispositivo). */
  function withLang(href) {
    const url = new URL(href, location.href);
    if (url.origin !== location.origin || !/\.html$|\/$/.test(url.pathname)) return href;
    url.searchParams.set('lang', lang);
    return url.href;
  }
  document.addEventListener('click', (e) => {
    const a = e.target.closest && e.target.closest('a[href]');
    if (!a || a.target === '_blank' || a.hasAttribute('download') || a.getAttribute('href').startsWith('#')) return;
    const next = withLang(a.href);
    if (next !== a.href) a.href = next;
  }, true);

  window.YayaI18n = {
    LANGS,
    get lang() { return lang; },
    get locale() { return LOCALES[lang]; },
    t, register, apply, set, mountSelectors, withLang,
    onChange: (fn) => listeners.push(fn)
  };
})();
