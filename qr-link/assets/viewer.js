/* 이기복 · 단축 URL & QR 스튜디오 — 열람 화면 (r.html / b.html) */
(function () {
  'use strict';

  var view = document.getElementById('view');
  var mode = document.body.getAttribute('data-view');
  var key = mode === 'bundle' ? 'b' : 'r';
  var IGB = window.IGB;

  var ICON = {
    lock: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="4.5" y="10.5" width="15" height="10" rx="2.2"/><path d="M8 10.5V7.6a4 4 0 0 1 8 0v2.9"/><circle cx="12" cy="15.5" r="1.1" fill="currentColor" stroke="none"/></svg>',
    clock: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="8.2"/><path d="M12 7.6V12l3 1.9"/></svg>',
    warn: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M12 4.8 3.6 19.2h16.8z"/><path d="M12 10v4"/><circle cx="12" cy="16.6" r=".9" fill="currentColor" stroke="none"/></svg>',
    arrow: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 5.5 15.5 12 9 18.5"/></svg>',
    move: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 4h6v6"/><path d="M20 4 11 13"/><path d="M19 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1h5"/></svg>'
  };

  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }

  function dateLabel(exp) {
    var p = String(exp).split('-');
    return Number(p[0]) + '년 ' + Number(p[1]) + '월 ' + Number(p[2]) + '일';
  }

  function showError(title, sub) {
    document.title = title + ' · 이기복';
    view.innerHTML =
      '<div class="redirect-body">' +
        '<div class="state-icon warn">' + ICON.warn + '</div>' +
        '<h1 class="redirect-title">' + esc(title) + '</h1>' +
        '<p class="redirect-sub">' + sub + '</p>' +
      '</div>';
  }

  var params = new URLSearchParams(window.location.hash.replace(/^#/, ''));
  var rawPayload = params.get(key);

  if (!rawPayload) {
    showError('링크 정보가 없습니다', '주소가 일부 잘렸을 수 있습니다.<br>보내 주신 분께 링크를 다시 받아 주세요.');
    return;
  }

  var data;
  try {
    data = IGB.decode(rawPayload);
  } catch (e) {
    showError('링크를 열 수 없습니다', '주소가 일부 잘렸거나 형식이 맞지 않습니다.<br>보내 주신 분께 링크를 다시 받아 주세요.');
    return;
  }

  /* 만료 확인 */
  if (data.e && IGB.isExpired(data.e)) {
    document.title = '공개 기간이 끝난 링크 · 이기복';
    view.innerHTML =
      '<div class="redirect-body">' +
        '<div class="state-icon warn">' + ICON.clock + '</div>' +
        '<h1 class="redirect-title">공개 기간이 끝났습니다</h1>' +
        '<p class="redirect-sub">이 링크는 <b>' + esc(dateLabel(data.e)) + '</b>까지 열 수 있었습니다.<br>필요하시면 보내 주신 분께 새 링크를 요청해 주세요.</p>' +
      '</div>';
    return;
  }

  var sessionKey = 'igb:unlocked:' + key + ':' + (data.p || '');
  function alreadyUnlocked() {
    try { return data.p && sessionStorage.getItem(sessionKey) === '1'; } catch (e) { return false; }
  }
  function markUnlocked() {
    try { sessionStorage.setItem(sessionKey, '1'); } catch (e) { /* 무시 */ }
  }

  function askPassword() {
    document.title = '비밀번호 확인 · 이기복';
    view.innerHTML =
      '<div class="redirect-body">' +
        '<div class="state-icon">' + ICON.lock + '</div>' +
        '<h1 class="redirect-title">비밀번호가 필요합니다</h1>' +
        '<p class="redirect-sub">' + (mode === 'bundle' ? '보내 주신 비밀번호를 입력하면 링크 모음이 열립니다.' : '보내 주신 비밀번호를 입력하면 연결됩니다.') + '</p>' +
        '<form class="pw-form" id="pw-form" novalidate>' +
          '<input class="input" id="pw-input" type="password" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="비밀번호" aria-label="비밀번호">' +
          '<button class="btn-block" type="submit">열기</button>' +
          '<p class="pw-error" id="pw-error">비밀번호가 맞지 않습니다. 다시 확인해 주세요.</p>' +
        '</form>' +
      '</div>';

    var form = document.getElementById('pw-form');
    var input = document.getElementById('pw-input');
    input.focus();
    form.addEventListener('submit', async function (ev) {
      ev.preventDefault();
      var val = input.value;
      if (!val) { input.focus(); return; }
      var err = document.getElementById('pw-error');
      err.classList.remove('show');
      try {
        var h = await IGB.hashPassword(val);
        if (h === data.p) {
          markUnlocked();
          proceed();
        } else {
          err.classList.add('show');
          input.value = '';
          input.focus();
        }
      } catch (e) {
        err.textContent = '이 브라우저에서는 잠금을 확인할 수 없습니다. 다른 브라우저로 열어 주세요.';
        err.classList.add('show');
      }
    });
  }

  function proceed() {
    if (mode === 'bundle') renderBundle();
    else redirect();
  }

  function redirect() {
    var target = data.t;
    if (!target) {
      showError('링크를 열 수 없습니다', '연결할 주소가 비어 있습니다.');
      return;
    }
    var host = IGB.prettyHost(target);
    view.innerHTML =
      '<div class="redirect-body">' +
        '<div class="ring" aria-hidden="true"></div>' +
        '<h1 class="redirect-title">이동하고 있습니다</h1>' +
        '<p class="redirect-sub">잠시만 기다려 주세요.</p>' +
        '<div class="redirect-host">' + esc(host) + '</div>' +
        '<button class="btn-block" type="button" id="go-now">' + ICON.move + ' 바로 이동</button>' +
      '</div>';

    var go = function () { window.location.replace(target); };
    document.getElementById('go-now').addEventListener('click', go);
    setTimeout(go, 650);
  }

  function renderBundle() {
    var links = Array.isArray(data.l) ? data.l.filter(function (x) { return x && x.u; }) : [];
    if (!links.length) {
      showError('링크가 없습니다', '이 페이지에 담긴 링크가 없습니다.<br>보내 주신 분께 다시 확인해 주세요.');
      return;
    }
    document.title = (data.n || '링크 모음') + ' · 이기복';

    view.innerHTML =
      '<div class="bundle-hero">' +
        '<p class="bundle-eyebrow">Link Bundle</p>' +
        '<h1 class="bundle-title">' + esc(data.n || '링크 모음') + '</h1>' +
        (data.d ? '<p class="bundle-desc">' + esc(data.d) + '</p>' : '') +
      '</div>' +
      '<div class="bundle-links">' +
        links.map(function (l, i) {
          return '<a class="bundle-link" href="' + esc(l.u) + '" target="_blank" rel="noopener noreferrer">' +
            '<span class="bl-num">' + (i + 1) + '</span>' +
            '<span class="bl-body">' +
              '<span class="bl-label">' + esc(l.n || l.u) + '</span>' +
              '<span class="bl-host">' + esc(IGB.prettyHost(l.u)) + '</span>' +
            '</span>' +
            '<span class="bl-arrow">' + ICON.arrow + '</span>' +
          '</a>';
        }).join('') +
      '</div>' +
      '<p class="bundle-foot">링크 ' + links.length + '개' +
        (data.e ? ' · ' + esc(dateLabel(data.e)) + '까지 열람' : '') +
        ' · © 2026 이기복</p>';
  }

  if (data.p && !alreadyUnlocked()) {
    askPassword();
  } else {
    proceed();
  }
})();
