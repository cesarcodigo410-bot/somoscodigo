/* =====================================================================
   CÓDIGO — Consentimiento de cookies + Google Analytics 4 (Consent Mode v2)
   ---------------------------------------------------------------------
   ÚNICO LUGAR A EDITAR:  GA4_ID
   1) Entra a https://analytics.google.com → Administrar → Flujos de datos → tu flujo web.
   2) Copia el "ID de medición" (formato G-XXXXXXXXXX) y pégalo abajo.
   Mientras GA4_ID esté vacío, NO se carga ningún script de Google.
   GA4 solo se carga si la persona acepta las cookies analíticas.
   ===================================================================== */
(function () {
  'use strict';

  var CONFIG = {
    GA4_ID: 'G-GP8ECMQRHF',                    // ← pega aquí tu ID de medición, p. ej. 'G-ABC123DEF4'
    STORAGE_KEY: 'codigo_consent',
    MAX_AGE_DAYS: 365,             // se vuelve a preguntar después de 12 meses
    COOKIES_URL: { es: 'cookies.html', en: 'cookies-en.html' },
    PRIVACY_URL: { es: 'privacidad.html', en: 'privacy-en.html' }
  };

  /* ---------- Consent Mode v2: todo denegado por defecto ---------- */
  window.dataLayer = window.dataLayer || [];
  function gtag() { window.dataLayer.push(arguments); }
  window.gtag = gtag;
  gtag('consent', 'default', {
    ad_storage: 'denied',
    ad_user_data: 'denied',
    ad_personalization: 'denied',
    analytics_storage: 'denied'
  });

  /* ---------- Textos ---------- */
  var TXT = {
    es: {
      eyebrow: 'COOKIES',
      title: 'Tu privacidad importa',
      text: 'Usamos almacenamiento necesario para que el sitio funcione y, solo si lo aceptas, cookies analíticas (Google Analytics) para saber, de forma agregada, desde dónde nos visitan.',
      more: 'Política de cookies',
      accept: 'Aceptar', reject: 'Rechazar', config: 'Configurar preferencias',
      ptitle: 'Preferencias de cookies',
      pintro: 'Elige qué tecnologías permites. Puedes cambiar tu decisión en cualquier momento desde el pie de página.',
      necTitle: 'Necesarias', necDesc: 'Guardan tu decisión sobre cookies y tu idioma si lo cambias. No se pueden desactivar.', always: 'Siempre activas',
      anTitle: 'Analíticas', anDesc: 'Google Analytics 4: páginas vistas, país aproximado, dispositivo y origen de la visita. Sin publicidad ni perfiles.',
      save: 'Guardar selección', all: 'Aceptar todas', none: 'Rechazar no esenciales',
      privacy: 'Política de privacidad', close: 'Cerrar'
    },
    en: {
      eyebrow: 'COOKIES',
      title: 'Your privacy matters',
      text: 'We use storage that is strictly necessary for the site to work and, only if you agree, analytics cookies (Google Analytics) to understand, in aggregate, where visitors come from.',
      more: 'Cookie policy',
      accept: 'Accept', reject: 'Reject', config: 'Manage preferences',
      ptitle: 'Cookie preferences',
      pintro: 'Choose which technologies you allow. You can change your decision at any time from the footer.',
      necTitle: 'Necessary', necDesc: 'They store your cookie choice and your language if you change it. They cannot be turned off.', always: 'Always on',
      anTitle: 'Analytics', anDesc: 'Google Analytics 4: page views, approximate country, device and traffic source. No advertising or profiling.',
      save: 'Save selection', all: 'Accept all', none: 'Reject non-essential',
      privacy: 'Privacy policy', close: 'Close'
    }
  };
  function lang() {
    try { if (typeof window.getLang === 'function') return window.getLang() === 'en' ? 'en' : 'es'; } catch (e) {}
    return ((document.documentElement.lang || 'es').toLowerCase().indexOf('en') === 0) ? 'en' : 'es';
  }
  function T(k) { return (TXT[lang()] || TXT.es)[k] || TXT.es[k] || ''; }

  function updateLegalLinks() {
    var L = lang();
    document.querySelectorAll('a[data-legal]').forEach(function (a) {
      var m = a.getAttribute('data-legal') === 'privacy' ? CONFIG.PRIVACY_URL : CONFIG.COOKIES_URL;
      a.setAttribute('href', m[L]);
    });
  }
  document.addEventListener('languagechange', updateLegalLinks);

  /* ---------- Estado guardado ---------- */
  var state = null;
  function readState() {
    try {
      var raw = localStorage.getItem(CONFIG.STORAGE_KEY);
      if (!raw) return null;
      var s = JSON.parse(raw);
      if (!s || s.v !== 1 || typeof s.analytics !== 'boolean') return null;
      var age = (Date.now() - new Date(s.t).getTime()) / 864e5;
      return (age >= 0 && age <= CONFIG.MAX_AGE_DAYS) ? s : null;
    } catch (e) { return null; }
  }
  function writeState(analytics) {
    var s = { v: 1, analytics: !!analytics, t: new Date().toISOString() };
    try { localStorage.setItem(CONFIG.STORAGE_KEY, JSON.stringify(s)); } catch (e) {}
    return s;
  }

  /* ---------- Google Analytics 4 ---------- */
  var gaLoaded = false;
  function validId() { return /^G-[A-Z0-9]{4,}$/.test(CONFIG.GA4_ID); }

  function removeGaCookies() {
    var names = document.cookie.split(';').map(function (c) { return c.split('=')[0].trim(); })
      .filter(function (n) { return /^(_ga|_gid|_gat)/.test(n); });
    var host = location.hostname, parts = host.split('.');
    var domains = [host, '.' + host];
    if (parts.length > 2) domains.push('.' + parts.slice(-2).join('.'));
    names.forEach(function (n) {
      var past = n + '=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/';
      document.cookie = past;
      domains.forEach(function (d) { document.cookie = past + '; domain=' + d; });
    });
  }

  function applyConsent(analytics) {
    if (analytics) {
      if (!validId()) return;
      window['ga-disable-' + CONFIG.GA4_ID] = false;
      gtag('consent', 'update', { analytics_storage: 'granted' });
      if (!gaLoaded) {
        gaLoaded = true;
        var s = document.createElement('script');
        s.async = true;
        s.src = 'https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(CONFIG.GA4_ID);
        document.head.appendChild(s);
        gtag('js', new Date());
        gtag('config', CONFIG.GA4_ID, { allow_google_signals: false, allow_ad_personalization_signals: false });
      }
    } else {
      gtag('consent', 'update', { analytics_storage: 'denied' });
      if (validId()) window['ga-disable-' + CONFIG.GA4_ID] = true;
      removeGaCookies();
    }
  }

  /* Eventos de conversión (solo se envían si hay consentimiento analítico y GA4 cargado) */
  window.siteTrack = function (name, params) {
    if (state && state.analytics && gaLoaded) gtag('event', name, params || {});
  };

  /* ---------- Interfaz ---------- */
  var banner, panel, dialog, anInput, lastFocus = null, built = false;

  function el(html) { var d = document.createElement('div'); d.innerHTML = html.trim(); return d.firstChild; }

  function build() {
    if (built) return; built = true;
    banner = el(
      '<div id="cc-banner" class="cc cc-banner" role="region" hidden>' +
        '<p class="cc-eyebrow" data-k="eyebrow"></p>' +
        '<p class="cc-text"><span data-k="text"></span> <a href="' + CONFIG.COOKIES_URL[lang()] + '" data-legal="cookies" data-k="more"></a></p>' +
        '<div class="cc-actions">' +
          '<button type="button" class="cc-btn cc-btn--primary" data-act="accept" data-k="accept"></button>' +
          '<button type="button" class="cc-btn cc-btn--outline" data-act="reject" data-k="reject"></button>' +
          '<button type="button" class="cc-link" data-act="config" data-k="config"></button>' +
        '</div>' +
      '</div>');
    panel = el(
      '<div id="cc-panel" class="cc cc-overlay" hidden>' +
        '<div class="cc-backdrop" data-act="close"></div>' +
        '<div class="cc-dialog" data-lenis-prevent role="dialog" aria-modal="true" aria-labelledby="cc-ptitle" tabindex="-1">' +
          '<button type="button" class="cc-x" data-act="close" data-aria="close"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg></button>' +
          '<p class="cc-eyebrow" data-k="eyebrow"></p>' +
          '<h2 id="cc-ptitle" data-k="ptitle"></h2>' +
          '<p data-k="pintro"></p>' +
          '<div class="cc-cat"><div><h3 data-k="necTitle"></h3><p data-k="necDesc"></p></div><span class="cc-always" data-k="always"></span></div>' +
          '<div class="cc-cat"><div><h3 data-k="anTitle"></h3><p data-k="anDesc"></p></div>' +
            '<label class="cc-switch"><input type="checkbox" id="cc-an" role="switch" data-aria="anTitle"><span class="cc-slider"></span></label></div>' +
          '<div class="cc-actions">' +
            '<button type="button" class="cc-btn cc-btn--primary" data-act="save" data-k="save"></button>' +
            '<button type="button" class="cc-btn cc-btn--outline" data-act="accept" data-k="all"></button>' +
            '<button type="button" class="cc-btn cc-btn--outline" data-act="reject" data-k="none"></button>' +
          '</div>' +
          '<p class="cc-foot"><a href="' + CONFIG.COOKIES_URL[lang()] + '" data-legal="cookies" data-k="more"></a><a href="' + CONFIG.PRIVACY_URL[lang()] + '" data-legal="privacy" data-k="privacy"></a></p>' +
        '</div>' +
      '</div>');
    document.body.appendChild(banner);
    document.body.appendChild(panel);
    dialog = panel.querySelector('.cc-dialog');
    anInput = panel.querySelector('#cc-an');
    fillTexts();

    document.addEventListener('click', function (e) {
      var opener = e.target.closest && e.target.closest('[data-cookie-prefs]');
      if (opener) { e.preventDefault(); openPanel(opener); return; }
      var b = e.target.closest && e.target.closest('[data-act]');
      if (!b || !(banner.contains(b) || panel.contains(b))) return;
      var act = b.getAttribute('data-act');
      if (act === 'accept') decide(true);
      else if (act === 'reject') decide(false);
      else if (act === 'save') decide(anInput.checked);
      else if (act === 'config') openPanel(b);
      else if (act === 'close') closePanel();
    });
    document.addEventListener('keydown', function (e) {
      if (panel.hidden) return;
      if (e.key === 'Escape') { closePanel(); return; }
      if (e.key !== 'Tab') return;
      var f = dialog.querySelectorAll('button, a[href], input');
      if (!f.length) return;
      var first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    });
    document.addEventListener('languagechange', fillTexts);
  }

  function fillTexts() {
    if (!built) return;
    [banner, panel].forEach(function (root) {
      root.querySelectorAll('[data-k]').forEach(function (n) { n.textContent = T(n.getAttribute('data-k')); });
      root.querySelectorAll('[data-aria]').forEach(function (n) { n.setAttribute('aria-label', T(n.getAttribute('data-aria'))); });
    });
    banner.setAttribute('aria-label', T('title'));
  }

  function showBanner() { build(); banner.hidden = false; }
  function hideBanner() { if (banner) banner.hidden = true; }

  function openPanel(from) {
    build();
    lastFocus = from || document.activeElement;
    anInput.checked = !!(state && state.analytics);
    panel.hidden = false;
    dialog.focus();
  }
  function closePanel() {
    if (!panel || panel.hidden) return;
    panel.hidden = true;
    if (lastFocus && lastFocus.focus && document.contains(lastFocus)) lastFocus.focus();
  }

  function decide(analytics) {
    state = writeState(analytics);
    applyConsent(state.analytics);
    hideBanner();
    if (panel) { panel.hidden = true; }
    if (lastFocus && lastFocus.focus && document.contains(lastFocus)) { try { lastFocus.focus(); } catch (e) {} }
  }

  /* API pública */
  window.openCookiePreferences = function () { openPanel(document.activeElement); };

  /* ---------- Seguimiento de contacto (solo con consentimiento) ---------- */
  document.addEventListener('click', function (e) {
    var t = e.target.closest && e.target.closest('a, button');
    if (!t) return;
    if (t.id === 'sendWhatsApp') {
      var f = document.getElementById('contactForm');
      if (f && f.checkValidity()) window.siteTrack('generate_lead', { method: 'whatsapp' });
    } else if (t.id === 'waFloat') {
      window.siteTrack('contact_click', { method: 'whatsapp_float' });
    } else if (t.tagName === 'A') {
      var h = t.getAttribute('href') || '';
      if (h.indexOf('mailto:') === 0) window.siteTrack('contact_click', { method: 'email' });
      else if (h.indexOf('tel:') === 0) window.siteTrack('contact_click', { method: 'phone' });
    }
  });

  /* ---------- Arranque ---------- */
  function init() {
    updateLegalLinks();
    state = readState();
    if (state) applyConsent(state.analytics);
    else showBanner();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
