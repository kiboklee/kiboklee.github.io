/* 이기복 · 단축 URL & QR 스튜디오 — 공용 인코더
   링크 정보를 URL 조각(fragment) 안에 담아 서버 없이 동작하게 합니다. */
(function (global) {
  'use strict';

  var SALT = 'igb-qr-studio:v1:';

  function bytesToB64Url(bytes) {
    var bin = '';
    for (var i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
    return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  }

  function b64UrlToBytes(str) {
    var s = String(str).replace(/-/g, '+').replace(/_/g, '/');
    while (s.length % 4) s += '=';
    var bin = atob(s);
    var out = new Uint8Array(bin.length);
    for (var i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
    return out;
  }

  function encode(obj) {
    return bytesToB64Url(new TextEncoder().encode(JSON.stringify(obj)));
  }

  function decode(str) {
    return JSON.parse(new TextDecoder().decode(b64UrlToBytes(str)));
  }

  async function hashPassword(pw) {
    if (!global.crypto || !global.crypto.subtle) {
      throw new Error('이 브라우저에서는 비밀번호 잠금을 지원하지 않습니다.');
    }
    var buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(SALT + pw));
    var hex = '';
    var view = new Uint8Array(buf);
    for (var i = 0; i < 8; i++) hex += ('0' + view[i].toString(16)).slice(-2);
    return hex;
  }

  /* 'YYYY-MM-DD' → 그날 23:59:59 (한국 시간 기준 로컬) */
  function expiryEnd(dateStr) {
    if (!dateStr) return null;
    var p = String(dateStr).split('-');
    if (p.length !== 3) return null;
    var d = new Date(Number(p[0]), Number(p[1]) - 1, Number(p[2]), 23, 59, 59, 999);
    return isNaN(d.getTime()) ? null : d;
  }

  function isExpired(exp) {
    var end = expiryEnd(exp);
    return !!(end && Date.now() > end.getTime());
  }

  function normalizeUrl(raw) {
    var s = String(raw || '').trim();
    if (!s) return null;
    if (!/^[a-zA-Z][a-zA-Z0-9+.-]*:/.test(s)) s = 'https://' + s.replace(/^\/+/, '');
    var u;
    try { u = new URL(s); } catch (e) { return null; }
    if (u.protocol !== 'http:' && u.protocol !== 'https:') return null;
    if (!u.hostname || u.hostname.indexOf('.') === -1) return null;
    return u.href;
  }

  function prettyHost(url) {
    try {
      var u = new URL(url);
      return u.hostname.replace(/^www\./, '');
    } catch (e) { return ''; }
  }

  function siteBase() {
    var path = global.location.pathname.replace(/[^/]*$/, '');
    return global.location.origin + path;
  }

  global.IGB = {
    encode: encode,
    decode: decode,
    hashPassword: hashPassword,
    expiryEnd: expiryEnd,
    isExpired: isExpired,
    normalizeUrl: normalizeUrl,
    prettyHost: prettyHost,
    siteBase: siteBase
  };
})(window);
