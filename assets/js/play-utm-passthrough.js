(function () {
  var UTM_KEYS = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term'];
  var STORAGE_KEY = 'flarehabit_landing_utms';
  var APP_ID = 'com.flarehabit.app';

  function utmsFromParams(params) {
    var utms = {};
    var found = false;
    for (var i = 0; i < UTM_KEYS.length; i++) {
      var key = UTM_KEYS[i];
      var value = params.get(key);
      if (value !== null && value !== '') {
        utms[key] = value;
        found = true;
      }
    }
    return found ? utms : null;
  }

  function referrerValueFromUtms(utms) {
    var parts = [];
    for (var i = 0; i < UTM_KEYS.length; i++) {
      var key = UTM_KEYS[i];
      if (Object.prototype.hasOwnProperty.call(utms, key)) {
        parts.push(key + '=' + utms[key]);
      }
    }
    return parts.join('&');
  }

  function readStoredUtms() {
    try {
      var raw = sessionStorage.getItem(STORAGE_KEY);
      if (!raw) return null;
      var parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== 'object') return null;
      var utms = {};
      var found = false;
      for (var i = 0; i < UTM_KEYS.length; i++) {
        var key = UTM_KEYS[i];
        if (Object.prototype.hasOwnProperty.call(parsed, key) && parsed[key] !== '') {
          utms[key] = String(parsed[key]);
          found = true;
        }
      }
      return found ? utms : null;
    } catch (e) {
      return null;
    }
  }

  function storeUtms(utms) {
    try {
      sessionStorage.setItem(STORAGE_KEY, JSON.stringify(utms));
    } catch (e) { /* ignore */ }
  }

  function activeUtms() {
    var fromUrl = utmsFromParams(new URLSearchParams(window.location.search));
    if (fromUrl) {
      storeUtms(fromUrl);
      return fromUrl;
    }
    return readStoredUtms();
  }

  function isFlarehabitPlayLink(href) {
    if (!href) return false;
    try {
      var url = new URL(href, window.location.href);
      return (
        url.hostname === 'play.google.com' &&
        url.pathname === '/store/apps/details' &&
        url.searchParams.get('id') === APP_ID
      );
    } catch (e) {
      return false;
    }
  }

  function playUrlWithUtms(utms) {
    var url = new URL('https://play.google.com/store/apps/details');
    url.searchParams.set('id', APP_ID);
    url.searchParams.set('referrer', referrerValueFromUtms(utms));
    return url.toString();
  }

  function applyPlayUtmPassthrough() {
    var utms = activeUtms();
    if (!utms) return;

    var targetHref = playUrlWithUtms(utms);
    var links = document.querySelectorAll('a[href]');
    for (var i = 0; i < links.length; i++) {
      var link = links[i];
      if (isFlarehabitPlayLink(link.getAttribute('href'))) {
        link.href = targetHref;
      }
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', applyPlayUtmPassthrough);
  } else {
    applyPlayUtmPassthrough();
  }
})();