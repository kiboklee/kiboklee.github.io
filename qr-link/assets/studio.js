/* 이기복 · 단축 URL & QR 스튜디오 — 화면 동작 */
(function () {
  'use strict';

  var $ = function (sel, root) { return (root || document).querySelector(sel); };
  var $$ = function (sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); };

  /* ── QR 라이브러리 (UTF-8 문자열 지원) ───────────────────── */
  if (window.qrcode && window.qrcode.stringToBytesFuncs && window.qrcode.stringToBytesFuncs['UTF-8']) {
    window.qrcode.stringToBytes = window.qrcode.stringToBytesFuncs['UTF-8'];
  }

  var MAX_LINKS = 10;
  var STORE_KEY = 'igb_qr_studio_records_v1';

  /* ── 공통 유틸 ─────────────────────────────────────────── */
  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }

  var toastTimer = null;
  function toast(msg, ok) {
    var el = $('#toast');
    el.innerHTML = (ok === false ? '' : '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M4 12.5 9.5 18 20 6.5"/></svg>') + '<span>' + esc(msg) + '</span>';
    el.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { el.classList.remove('show'); }, 2600);
  }

  async function copyText(text) {
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(text);
        return true;
      }
    } catch (e) { /* fall through */ }
    try {
      var ta = document.createElement('textarea');
      ta.value = text;
      ta.setAttribute('readonly', '');
      ta.style.position = 'fixed';
      ta.style.top = '-1000px';
      document.body.appendChild(ta);
      ta.select();
      var ok = document.execCommand('copy');
      document.body.removeChild(ta);
      return ok;
    } catch (e) { return false; }
  }

  function todayInput() {
    var d = new Date();
    return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2);
  }

  function addDays(n) {
    var d = new Date();
    d.setDate(d.getDate() + n);
    return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2);
  }

  function dateLabel(exp) {
    if (!exp) return '';
    var p = exp.split('-');
    return Number(p[0]) + '년 ' + Number(p[1]) + '월 ' + Number(p[2]) + '일까지';
  }

  /* ── QR 그리기 ─────────────────────────────────────────── */
  function qrMatrix(text) {
    var levels = ['H', 'Q', 'M', 'L'];
    for (var i = 0; i < levels.length; i++) {
      try {
        var q = window.qrcode(0, levels[i]);
        q.addData(text);
        q.make();
        return { q: q, ecc: levels[i], n: q.getModuleCount() };
      } catch (e) { /* 다음 오류정정 수준으로 */ }
    }
    return null;
  }

  function drawQR(canvas, text, size, opts) {
    opts = opts || {};
    var margin = opts.margin == null ? 4 : opts.margin;
    var res = qrMatrix(text);
    if (!res) return null;
    var n = res.n;
    var total = n + margin * 2;
    var scale = Math.floor(size / total);
    if (scale < 1) scale = 1;
    var side = total * scale;
    var off = Math.round((size - side) / 2);

    canvas.width = size;
    canvas.height = size;
    var ctx = canvas.getContext('2d');
    ctx.imageSmoothingEnabled = false;
    ctx.fillStyle = opts.bg || '#FFFFFF';
    ctx.fillRect(0, 0, size, size);
    ctx.fillStyle = opts.fg || '#0E1F1A';
    for (var r = 0; r < n; r++) {
      for (var c = 0; c < n; c++) {
        if (res.q.isDark(r, c)) {
          ctx.fillRect(off + (c + margin) * scale, off + (r + margin) * scale, scale, scale);
        }
      }
    }
    return res;
  }

  function downloadQR(text, size, name) {
    var c = document.createElement('canvas');
    var res = drawQR(c, text, size, { margin: 4 });
    if (!res) { toast('QR을 만들 수 없습니다. 주소가 너무 깁니다.', false); return; }
    var url = c.toDataURL('image/png');
    var a = document.createElement('a');
    a.href = url;
    a.download = name;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    toast(size + 'px QR을 내려받았습니다');
  }

  /* ── 단축 URL 서비스 ───────────────────────────────────── */
  async function fetchJSON(url) {
    var ctrl = new AbortController();
    var timer = setTimeout(function () { ctrl.abort(); }, 9000);
    try {
      var res = await fetch(url, { signal: ctrl.signal, headers: { 'Accept': 'application/json' } });
      if (!res.ok) throw new Error('HTTP ' + res.status);
      return await res.json();
    } finally {
      clearTimeout(timer);
    }
  }

  async function shorten(longUrl) {
    var services = [
      { name: 'is.gd', url: 'https://is.gd/create.php?format=json&url=' + encodeURIComponent(longUrl) },
      { name: 'v.gd', url: 'https://v.gd/create.php?format=json&url=' + encodeURIComponent(longUrl) }
    ];
    for (var i = 0; i < services.length; i++) {
      try {
        var data = await fetchJSON(services[i].url);
        if (data && data.shorturl) return { url: data.shorturl, provider: services[i].name };
      } catch (e) { /* 다음 서비스 */ }
    }
    return { url: longUrl, provider: null };
  }

  /* ── 생성 기록 ─────────────────────────────────────────── */
  function loadRecords() {
    try {
      var raw = localStorage.getItem(STORE_KEY);
      var arr = raw ? JSON.parse(raw) : [];
      return Array.isArray(arr) ? arr : [];
    } catch (e) { return []; }
  }
  function saveRecords(arr) {
    try { localStorage.setItem(STORE_KEY, JSON.stringify(arr.slice(0, 100))); }
    catch (e) { /* 저장 공간 없음 */ }
  }
  var records = loadRecords();

  var KIND_LABEL = { s: '단축', b: '묶음' };

  function renderRecords() {
    var body = $('#rec-body');
    var count = $('#rec-count');
    count.textContent = records.length;
    var clearBtn = $('#rec-clear');
    if (clearBtn) clearBtn.style.display = records.length ? '' : 'none';

    if (!records.length) {
      body.innerHTML = '<div class="rec-empty"><b>아직 만든 링크가 없습니다</b>왼쪽(휴대폰은 위쪽)에서 첫 링크를 만들어 보세요. 만든 링크는 여기에 차곡차곡 쌓입니다.</div>';
      return;
    }

    body.innerHTML = '<div class="rec-list">' + records.map(function (r) {
      var when = new Date(r.at);
      var dateStr = when.getFullYear() + '.' + ('0' + (when.getMonth() + 1)).slice(-2) + '.' + ('0' + when.getDate()).slice(-2);
      var pills = [];
      if (r.exp) pills.push('<span>' + esc(dateLabel(r.exp)) + '</span>');
      else pills.push('<span>무기한</span>');
      if (r.pw) pills.push('<span>비밀번호</span>');
      if (r.provider) pills.push('<span>' + esc(r.provider) + '</span>');
      return '' +
        '<div class="rec-item" data-id="' + esc(r.id) + '">' +
          '<div class="rec-main">' +
            '<div class="rec-top">' +
              '<span class="rec-kind ' + (r.kind === 'b' ? 'b' : 's') + '">' + KIND_LABEL[r.kind] + '</span>' +
              '<span class="rec-title">' + esc(r.title || '(제목 없음)') + '</span>' +
            '</div>' +
            '<a class="rec-url" href="' + esc(r.short) + '" target="_blank" rel="noopener">' + esc(r.short) + '</a>' +
            '<div class="rec-sub"><span>' + dateStr + '</span><span>' + pills.join('') + '</span></div>' +
          '</div>' +
          '<div class="rec-actions">' +
            '<button class="mini" type="button" data-act="copy" title="복사" aria-label="복사"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="9" width="12" height="12" rx="2"/><path d="M5 15V5a2 2 0 0 1 2-2h10"/></svg></button>' +
            '<button class="mini" type="button" data-act="qr" title="QR 보기" aria-label="QR 보기"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><path d="M14 14h3v3h-3zM20 14v1M14 20h6"/></svg></button>' +
            '<button class="mini" type="button" data-act="open" title="열기" aria-label="열기"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 4h6v6"/><path d="M20 4 11 13"/><path d="M19 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1h5"/></svg></button>' +
            '<button class="mini danger" type="button" data-act="del" title="삭제" aria-label="삭제"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 7h16M9 7V5h6v2M6 7l1 13h10l1-13"/></svg></button>' +
          '</div>' +
        '</div>';
    }).join('') + '</div>';
  }

  /* ── 모달 ─────────────────────────────────────────────── */
  var modalTarget = null;
  function openQRModal(text, title) {
    modalTarget = text;
    drawQR($('#qr-modal-canvas'), text, 512, { margin: 4 });
    $('#qr-modal-title').textContent = title || 'QR 코드';
    $('#qr-modal-sub').textContent = text;
    $('#qr-modal').classList.add('open');
  }
  function closeModal() { $('#qr-modal').classList.remove('open'); modalTarget = null; }

  /* ── 탭 / 고급 설정 ────────────────────────────────────── */
  $$('.tab').forEach(function (tab) {
    tab.addEventListener('click', function () {
      $$('.tab').forEach(function (t) { t.setAttribute('aria-selected', String(t === tab)); });
      $$('form.pane').forEach(function (p) { p.classList.remove('active'); });
      var pane = document.getElementById('pane-' + tab.dataset.pane);
      if (pane) pane.classList.add('active');
      $('#result').classList.remove('show');
    });
  });

  $$('.adv-toggle').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var open = btn.getAttribute('aria-expanded') === 'true';
      btn.setAttribute('aria-expanded', String(!open));
      var body = document.getElementById(btn.getAttribute('aria-controls'));
      if (body) body.classList.toggle('open', !open);
    });
  });

  function bindExpiry(selectId, wrapId, dateId) {
    var sel = document.getElementById(selectId);
    var wrap = document.getElementById(wrapId);
    var date = document.getElementById(dateId);
    date.min = todayInput();
    sel.addEventListener('change', function () {
      var v = sel.value;
      if (v === 'custom') {
        wrap.hidden = false;
        if (!date.value) date.value = addDays(14);
      } else {
        wrap.hidden = true;
      }
    });
  }
  bindExpiry('s-exp', 's-date-wrap', 's-date');
  bindExpiry('b-exp', 'b-date-wrap', 'b-date');

  function resolveExpiry(selectId, dateId) {
    var v = document.getElementById(selectId).value;
    if (v === 'none') return '';
    if (v === 'custom') {
      var d = document.getElementById(dateId).value;
      return d || '';
    }
    return addDays(Number(v));
  }

  /* ── 묶음 링크 편집기 ──────────────────────────────────── */
  var linksWrap = $('#b-links');

  function renumberLinks() {
    $$('.link-row', linksWrap).forEach(function (row, i) {
      row.querySelector('.idx').textContent = String(i + 1);
      row.querySelector('.del').style.visibility = i < 1 ? 'hidden' : 'visible';
    });
  }

  function addLinkRow(label, url) {
    if ($$('.link-row', linksWrap).length >= MAX_LINKS) {
      toast('링크는 최대 ' + MAX_LINKS + '개까지 넣을 수 있습니다.', false);
      return;
    }
    var row = document.createElement('div');
    row.className = 'link-row';
    row.innerHTML =
      '<span class="idx"></span>' +
      '<input class="input lr-label" type="text" maxlength="24" placeholder="라벨" value="' + esc(label || '') + '">' +
      '<input class="input lr-url" type="url" inputmode="url" autocomplete="off" spellcheck="false" placeholder="https://..." value="' + esc(url || '') + '">' +
      '<button class="del" type="button" aria-label="이 링크 삭제">×</button>';
    row.querySelector('.del').addEventListener('click', function () {
      if ($$('.link-row', linksWrap).length <= 1) { toast('링크는 최소 1개 필요합니다.', false); return; }
      row.remove();
      renumberLinks();
    });
    linksWrap.appendChild(row);
    renumberLinks();
  }

  addLinkRow('', '');
  addLinkRow('', '');
  $('#b-add').addEventListener('click', function () { addLinkRow('', ''); });

  /* ── 결과 표시 ─────────────────────────────────────────── */
  function showResult(rec) {
    var box = $('#result');
    var qrCanvas = '<canvas id="res-qr" width="420" height="420"></canvas>';
    var meta = [];
    meta.push('<span class="pill green">' + (rec.kind === 'b' ? '묶음 페이지' : '단축 링크') + '</span>');
    if (rec.exp) meta.push('<span class="pill">' + esc(dateLabel(rec.exp)) + '</span>');
    else meta.push('<span class="pill">무기한</span>');
    if (rec.pw) meta.push('<span class="pill">🔒 비밀번호</span>');
    if (rec.provider) meta.push('<span class="pill">' + esc(rec.provider) + ' 단축</span>');
    else meta.push('<span class="pill warn">단축 서비스 연결 실패 · 자체 주소</span>');

    box.innerHTML =
      '<div class="result-head"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M4 12.5 9.5 18 20 6.5"/></svg>생성 완료</div>' +
      '<div class="result-grid">' +
        '<div class="qr-frame">' + qrCanvas + '</div>' +
        '<div>' +
          '<div class="url-box"><code id="res-url">' + esc(rec.short) + '</code>' +
            '<button class="icon-btn" type="button" id="res-copy">복사</button></div>' +
          '<div class="result-meta">' + meta.join('') + '</div>' +
          '<div class="result-actions">' +
            '<button class="btn-ghost solid" type="button" id="res-dl1024"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 4v11M7.5 11 12 15.5 16.5 11"/><path d="M4.5 19h15"/></svg>PNG 1024</button>' +
            '<button class="btn-ghost" type="button" id="res-dl2048">PNG 2048</button>' +
          '</div>' +
          '<button class="btn-ghost wide" type="button" id="res-open"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 4h6v6"/><path d="M20 4 11 13"/><path d="M19 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1h5"/></svg>열어 보기</button>' +
          '</div>' +
        '</div>' +
      '</div>' +
      (rec.provider ? '' : '<p class="form-note" style="text-align:left;margin-top:12px">짧은 주소 서비스에 잠시 연결되지 않아 <b>자체 주소</b>로 만들었습니다. 그대로 동작하며 QR도 정상입니다.</p>');

    drawQR(document.getElementById('res-qr'), rec.short, 420, { margin: 4 });
    box.classList.add('show');

    var safeName = (rec.kind === 'b' ? '이기복_묶음QR_' : '이기복_QR_');
    document.getElementById('res-copy').addEventListener('click', async function () {
      var ok = await copyText(rec.short);
      toast(ok ? '주소를 복사했습니다' : '복사가 차단되었습니다. 주소를 길게 눌러 복사하세요.', ok);
    });
    document.getElementById('res-dl1024').addEventListener('click', function () {
      downloadQR(rec.short, 1024, safeName + '1024.png');
    });
    document.getElementById('res-dl2048').addEventListener('click', function () {
      downloadQR(rec.short, 2048, safeName + '2048.png');
    });
    document.getElementById('res-open').addEventListener('click', function () {
      window.open(rec.short, '_blank', 'noopener');
    });

    if (window.innerWidth < 900) {
      setTimeout(function () {
        var y = box.getBoundingClientRect().top + window.pageYOffset - 12;
        window.scrollTo({ top: y, behavior: 'smooth' });
      }, 60);
    }
  }

  /* ── 생성 처리 ─────────────────────────────────────────── */
  function pushRecord(rec) {
    records.unshift(rec);
    saveRecords(records);
    renderRecords();
  }

  function newId() {
    return 'r' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  }

  function setBusy(form, busy, label) {
    var btn = form.querySelector('.btn-primary');
    if (busy) {
      btn.dataset.html = btn.innerHTML;
      btn.disabled = true;
      btn.innerHTML = label || '만드는 중…';
    } else {
      btn.disabled = false;
      if (btn.dataset.html) btn.innerHTML = btn.dataset.html;
    }
  }

  $('#pane-single').addEventListener('submit', async function (ev) {
    ev.preventDefault();
    var form = ev.currentTarget;
    var target = window.IGB.normalizeUrl($('#s-url').value);
    if (!target) { toast('올바른 주소를 넣어 주세요. (예: https://example.com)', false); $('#s-url').focus(); return; }

    var exp = resolveExpiry('s-exp', 's-date');
    if ($('#s-exp').value === 'custom' && !exp) { toast('만료 날짜를 골라 주세요.', false); return; }

    var pw = $('#s-pw').value.trim();
    if (pw && pw.length < 4) { toast('비밀번호는 4자 이상으로 정해 주세요.', false); $('#s-pw').focus(); return; }

    setBusy(form, true);
    try {
      var payload = { v: 1, t: target };
      var memo = $('#s-memo').value.trim();
      if (memo) payload.m = memo;
      if (exp) payload.e = exp;
      if (pw) payload.p = await window.IGB.hashPassword(pw);

      var full = window.IGB.siteBase() + 'r.html#r=' + window.IGB.encode(payload);
      var short = await shorten(full);

      var rec = {
        id: newId(), kind: 's',
        title: memo || window.IGB.prettyHost(target),
        short: short.url, full: full,
        memo: memo, exp: exp || '', pw: !!pw,
        provider: short.provider || '', at: Date.now()
      };
      pushRecord(rec);
      showResult(rec);
    } catch (err) {
      toast('만들지 못했습니다: ' + (err && err.message ? err.message : '알 수 없는 오류'), false);
    } finally {
      setBusy(form, false);
    }
  });

  $('#pane-bundle').addEventListener('submit', async function (ev) {
    ev.preventDefault();
    var form = ev.currentTarget;
    var title = $('#b-title').value.trim();
    if (!title) { toast('페이지 제목을 넣어 주세요.', false); $('#b-title').focus(); return; }

    var items = [];
    var bad = null;
    $$('.link-row', linksWrap).forEach(function (row) {
      var urlRaw = row.querySelector('.lr-url').value.trim();
      var labelRaw = row.querySelector('.lr-label').value.trim();
      if (!urlRaw && !labelRaw) return;
      var u = window.IGB.normalizeUrl(urlRaw);
      if (!u) { bad = urlRaw || '(빈 칸)'; return; }
      items.push({ n: labelRaw || window.IGB.prettyHost(u), u: u });
    });
    if (bad) { toast('주소 형식을 확인해 주세요: ' + bad, false); return; }
    if (!items.length) { toast('링크를 하나 이상 넣어 주세요.', false); return; }

    var exp = resolveExpiry('b-exp', 'b-date');
    if ($('#b-exp').value === 'custom' && !exp) { toast('만료 날짜를 골라 주세요.', false); return; }

    var pw = $('#b-pw').value.trim();
    if (pw && pw.length < 4) { toast('비밀번호는 4자 이상으로 정해 주세요.', false); $('#b-pw').focus(); return; }

    setBusy(form, true);
    try {
      var payload = { v: 1, k: 'b', n: title, l: items };
      var desc = $('#b-desc').value.trim();
      if (desc) payload.d = desc;
      if (exp) payload.e = exp;
      if (pw) payload.p = await window.IGB.hashPassword(pw);

      var full = window.IGB.siteBase() + 'b.html#b=' + window.IGB.encode(payload);
      var short = await shorten(full);

      var rec = {
        id: newId(), kind: 'b',
        title: title,
        short: short.url, full: full,
        memo: desc, exp: exp || '', pw: !!pw,
        provider: short.provider || '', at: Date.now()
      };
      pushRecord(rec);
      showResult(rec);
    } catch (err) {
      toast('만들지 못했습니다: ' + (err && err.message ? err.message : '알 수 없는 오류'), false);
    } finally {
      setBusy(form, false);
    }
  });

  /* ── 기록 조작 ─────────────────────────────────────────── */
  $('#rec-body').addEventListener('click', async function (ev) {
    var btn = ev.target.closest('button[data-act]');
    if (!btn) return;
    var item = btn.closest('.rec-item');
    var id = item.getAttribute('data-id');
    var rec = records.filter(function (r) { return r.id === id; })[0];
    if (!rec) return;
    var act = btn.getAttribute('data-act');

    if (act === 'copy') {
      var ok = await copyText(rec.short);
      toast(ok ? '주소를 복사했습니다' : '복사가 차단되었습니다.', ok);
    } else if (act === 'qr') {
      openQRModal(rec.short, rec.title || 'QR 코드');
    } else if (act === 'open') {
      window.open(rec.short, '_blank', 'noopener');
    } else if (act === 'del') {
      if (!window.confirm('이 기록을 지울까요?\n\n' + rec.short + '\n\n(이미 만든 링크 자체는 그대로 열립니다)')) return;
      records = records.filter(function (r) { return r.id !== id; });
      saveRecords(records);
      renderRecords();
      toast('기록을 지웠습니다');
    }
  });

  $('#rec-clear').addEventListener('click', function () {
    if (!records.length) return;
    if (!window.confirm('기록 ' + records.length + '개를 모두 지울까요?\n(이미 만든 링크 자체는 그대로 열립니다)')) return;
    records = [];
    saveRecords(records);
    renderRecords();
    toast('기록을 모두 지웠습니다');
  });

  $('#qr-modal-1024').addEventListener('click', function () {
    if (modalTarget) downloadQR(modalTarget, 1024, '이기복_QR_1024.png');
  });
  $('#qr-modal-2048').addEventListener('click', function () {
    if (modalTarget) downloadQR(modalTarget, 2048, '이기복_QR_2048.png');
  });
  $('#qr-modal-close').addEventListener('click', closeModal);
  $('#qr-modal').addEventListener('click', function (ev) {
    if (ev.target === $('#qr-modal')) closeModal();
  });
  document.addEventListener('keydown', function (ev) {
    if (ev.key === 'Escape') closeModal();
  });

  renderRecords();
})();
