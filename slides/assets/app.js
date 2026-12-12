/* 이기복 AI 37강 · 슬라이드 & 강사 컨트롤러 */
(function () {
  'use strict';

  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var LEC = (window.LECTURES || []).slice().sort(function (a, b) { return a.f - b.f || a.n - b.n; });
  var APPS = window.APPS || {};
  var AMAP = window.APP_MAP || {};

  var FIELDS = {
    1: { no: '1부', name: 'AI 활용', short: 'AI 활용', color: '#1E6B58' },
    2: { no: '2부', name: 'AI 에이전트', short: 'AI 에이전트', color: '#2E4B8E' },
    3: { no: '3부', name: 'AI 영상·유튜브', short: 'AI 영상', color: '#A5443B' }
  };
  var KIND = {
    cover:   { ey: '표지',        time: '2분' },
    goals:   { ey: '학습 목표',    time: '3분' },
    bullets: { ey: '핵심 개념',    time: '8분' },
    steps:   { ey: '실전 따라하기', time: '12분' },
    demo:    { ey: '시연 · 질문',  time: '12분' },
    pitfall: { ey: '주의',        time: '4분' },
    summary: { ey: '요약 · 미션',  time: '5분' }
  };

  var ROOM = 't' + Math.random().toString(36).slice(2, 8);
  var CH_NAME = 'kibok-slides-v1';
  var LS_KEY = 'kibokSlidesStateV1';
  var ch = null;
  try { ch = new BroadcastChannel(CH_NAME); } catch (e) { ch = null; }

  var state = { key: null, i: 0, black: false, fs: 1 };
  var L = null, SLIDES = [];
  var params = new URLSearchParams(location.search);
  var MODE = params.get('mode') || 'home';
  var STRICT = params.get('live') === '1';

  /* ───────── 공통 ───────── */
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c];
    });
  }
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function base() {
    return location.origin + location.pathname.replace(/index\.html$/, '');
  }
  function lectureURL(key, mode, live) {
    return base() + '?mode=' + mode + '&lec=' + key + (live ? '&live=1' : '');
  }
  function toast(msg) {
    var t = $('#toast');
    if (!t) return;
    t.textContent = msg;
    t.classList.add('on');
    clearTimeout(toast._t);
    toast._t = setTimeout(function () { t.classList.remove('on'); }, 2400);
  }
  function copyText(txt) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(txt).then(function () { toast('링크를 복사했습니다'); },
        function () { toast('복사가 안 되면 주소를 길게 눌러 복사하세요'); });
    } else {
      toast('주소를 길게 눌러 복사하세요: ' + txt);
    }
  }

  /* ───────── QR ───────── */
  function drawQR(canvas, text, size) {
    if (!canvas || !text || typeof window.qrcode !== 'function') return;
    var levels = ['M', 'L', 'Q', 'H'], q = null;
    for (var i = 0; i < levels.length; i++) {
      try {
        var t = window.qrcode(0, levels[i]);
        t.addData(text); t.make(); q = t; break;
      } catch (e) { q = null; }
    }
    if (!q) return;
    var n = q.getModuleCount(), margin = 4, total = n + margin * 2;
    var scale = Math.max(1, Math.floor(size / total));
    canvas.width = size; canvas.height = size;
    var ctx = canvas.getContext('2d');
    ctx.imageSmoothingEnabled = false;
    ctx.fillStyle = '#FFFFFF'; ctx.fillRect(0, 0, size, size);
    ctx.fillStyle = '#0F1A22';
    for (var r = 0; r < n; r++) {
      for (var c = 0; c < n; c++) {
        if (q.isDark(r, c)) {
          ctx.fillRect((c + margin) * scale, (r + margin) * scale, scale, scale);
        }
      }
    }
  }
  function paintQRs(root) {
    $$('canvas[data-qr]', root).forEach(function (cv) {
      drawQR(cv, cv.getAttribute('data-qr'), 640);
    });
  }
  /* 강사가 글자를 키워도 슬라이드 밖으로 넘치지 않게, 그 슬라이드만큼만 줄여 맞춥니다 */
  function fitText(root) {
    var body = $('.sbody', root), slideEl = $('.slide', root);
    if (!body || !slideEl) return;
    var fs = parseFloat(slideEl.style.getPropertyValue('--fs')) || 1;
    var pad = parseFloat(getComputedStyle(body).paddingBottom) || 0;
    var limit = body.clientHeight - pad;      // 글자가 들어가야 하는 마지막 선
    var nodes = body.querySelectorAll('*');
    function over() {
      var top = body.getBoundingClientRect().top;
      var line = top + limit;
      for (var i = 0; i < nodes.length; i++) {
        if (nodes[i].getBoundingClientRect().bottom > line + 1) return true;
      }
      return false;
    }
    var guard = 0;
    while (over() && fs > 0.8 && guard < 16) {
      fs = Math.round((fs - 0.03) * 100) / 100;
      slideEl.style.setProperty('--fs', fs);
      nodes = body.querySelectorAll('*');
      guard++;
    }
  }

  /* ───────── 슬라이드 데이터 ───────── */
  function appsOf(l) {
    var arr = AMAP[l.f + '-' + l.n] || [];
    return arr.map(function (a) {
      var meta = APPS[a.id];
      if (!meta) return null;
      return { id: a.id, t: meta.t, s: meta.s, tag: meta.tag, u: meta.u, task: a.task || '' };
    }).filter(Boolean);
  }
  function setLecture(key) {
    if (!key) return false;
    var f = Number(key.split('-')[0]), n = Number(key.split('-')[1]);
    var found = LEC.filter(function (x) { return x.f === f && x.n === n; })[0];
    if (!found) return false;
    L = found;
    SLIDES = L.slides.map(function (s, i) { return Object.assign({}, s, { idx: i }); });
    state.key = key;
    state.i = Math.min(state.i, SLIDES.length - 1);
    return true;
  }
  function appsForCurrent() { return L ? appsOf(L) : []; }

  /* ───────── 슬라이드 렌더 ───────── */
  function foot(page, total) {
    return '<div class="sfoot"><span>이기복 AI 37강 · ' + esc(FIELDS[L.f].no + ' ' + FIELDS[L.f].name) +
      ' · ' + L.n + '강</span><span class="pg">' + page + ' / ' + total + ' · © 2026 이기복</span></div>';
  }
  function head(s, extra) {
    return '<div class="shead"><div><span class="eyebrow">' + esc(KIND[s.k].ey) + '</span>' +
      '<h2>' + esc(s.h || '') + '</h2></div>' + (extra || '') + '</div>';
  }

  function renderSlide(s, page, total) {
    var fs = state.fs;
    var total2 = total, page2 = page;
    var html = '';

    if (s.k === 'cover') {
      var F = FIELDS[L.f];
      html = '<div class="slide" data-f="' + L.f + '" style="--fs:' + fs + '">' +
        '<div class="cv">' +
          '<div class="cv-left">' +
            '<div class="fld">' + esc(F.no + ' · ' + F.name) + '</div>' +
            '<div class="big">' + pad(L.n) + '</div>' +
            '<div class="kk">' + L.n + '강</div>' +
            '<div class="who">' + esc(L.who) + '</div>' +
          '</div>' +
          '<div class="cv-right">' +
            '<div class="kicker">2026 AI 강의 · 이기복 37강</div>' +
            '<h1>' + esc(L.t) + '</h1>' +
            '<div class="sub">' + esc(s.s || '') + '</div>' +
            '<div class="cv-meta">' +
              '<span class="ml">연계 <b>' + esc(L.link) + '</b></span>' +
              '<div class="mp">' +
                '<span>1:1 1시간 <b>' + L.p[0] + '만</b></span>' +
                '<span>단체 1인 <b>' + L.p[1] + '만</b></span>' +
                '<span>기관 2시간 <b>' + L.p[2] + '만</b></span>' +
              '</div>' +
            '</div>' +
            '<div class="cv-foot">© 2026 이기복 · AI 37강 슬라이드 ' + page2 + '/' + total2 + '</div>' +
          '</div>' +
        '</div>' +
      '</div>';
      return html;
    }

    var body = '';

    if (s.k === 'goals') {
      body = '<div class="glist">' + (s.items || []).map(function (it, i) {
        return '<div class="gitem"><span class="gn">' + (i + 1) + '</span><div class="gt">' +
          '<b>' + esc(it[0]) + '</b><p>' + esc(it[1]) + '</p></div></div>';
      }).join('') + '</div>';
    }

    if (s.k === 'bullets') {
      body = '<div class="blist">' + (s.items || []).map(function (it) {
        return '<div class="bitem"><b>' + esc(it[0]) + '</b><p>' + esc(it[1]) + '</p></div>';
      }).join('') + '</div>';
    }

    if (s.k === 'steps') {
      body = '<div class="steps">' + (s.steps || []).map(function (st, i) {
        return '<div class="stp"><span class="sn">' + (i + 1) + '</span><div class="st">' +
          '<b>' + esc(st[0]) + '</b><p>' + esc(st[1]) + '</p></div></div>';
      }).join('') + '</div>' +
      (s.tip ? '<div class="tipbar"><span class="ti">TIP</span><p>' + esc(s.tip) + '</p></div>' : '');
    }

    if (s.k === 'demo') {
      var apps = appsForCurrent();
      var main = apps[0];
      body = '<div class="demowrap' + (main ? '' : ' solo') + '">' +
        '<div class="demoleft">' +
          '<div class="asks">' + (s.asks || []).map(function (a, i) {
            return '<div class="ask"><i>' + (i + 1) + '</i><span>' + esc(a) + '</span></div>';
          }).join('') + '</div>' +
          (main && main.task ? '<div class="taskbar"><b>실습 미션</b><p>' + esc(main.task) + '</p></div>' : '') +
          (s.out ? '<div class="outbar"><b>함께</b><span>' + esc(s.out) + '</span></div>' : '') +
        '</div>' +
        (main ? '<aside class="appmini">' +
          '<div class="am-tag">' + esc(main.tag) + '</div>' +
          '<div class="am-qr"><canvas data-qr="' + esc(main.u) + '" width="640" height="640"></canvas></div>' +
          '<div class="am-name">' + esc(main.t) + '</div>' +
          '<div class="am-desc">' + esc(main.s) + '</div>' +
          '<a class="am-btn" href="' + esc(main.u) + '" target="_blank" rel="noopener">실습 앱 바로 열기 →</a>' +
          (apps.length > 1 ? '<div class="am-more">' + apps.slice(1).map(function (a) {
            return '<a href="' + esc(a.u) + '" target="_blank" rel="noopener">' + esc(a.t) + '</a>';
          }).join('') + '</div>' : '') +
        '</aside>' : '') +
      '</div>';
    }

    if (s.k === 'pitfall') {
      body = '<div class="warns">' + (s.items || []).map(function (it, i) {
        return '<div class="warn"><i>' + (i + 1) + '</i><span>' + esc(it) + '</span></div>';
      }).join('') + '</div>';
    }

    if (s.k === 'summary') {
      body = '<div class="pts">' + (s.points || []).map(function (p, i) {
        return '<div class="pt"><i>' + (i + 1) + '</i><span>' + esc(p) + '</span></div>';
      }).join('') + '</div>' +
      (s.mission ? '<div class="mission"><span class="ml">미션</span><p>' + esc(s.mission) + '</p></div>' : '');
    }

    return '<div class="slide" data-f="' + L.f + '" style="--fs:' + fs + '">' +
      '<div class="sbody">' + head(s, s.time ? '<span class="timechip">' + esc(s.time) + '</span>' : '') + body + '</div>' +
      foot(page2, total2) + '</div>';
  }

  /* ───────── 홈 ───────── */
  var hFilter = 'all';
  function slideCount(l) { return l.slides.length; }
  function totalSlides() { return LEC.reduce(function (a, l) { return a + l.slides.length; }, 0); }

  function renderHome() {
    var q = ($('#q').value || '').trim().toLowerCase();
    var out = [];
    LEC.forEach(function (l) {
      if (hFilter !== 'all' && String(l.f) !== hFilter) return;
      if (q) {
        var hay = (l.t + ' ' + l.who + ' ' + l.link + ' ' + l.slides.map(function (s) {
          return (s.h || '') + ' ' + (s.items || []).join(' ') + ' ' + (s.steps || []).map(function (x) { return x.join(' '); }).join(' ');
        }).join(' ')).toLowerCase();
        if (hay.indexOf(q) < 0) return;
      }
      out.push(l);
    });

    var apps = appsForCurrent;
    $('#hgrid').innerHTML = out.map(function (l) {
      var F = FIELDS[l.f];
      var key = l.f + '-' + l.n;
      var list = (AMAP[key] || []).map(function (a) { return APPS[a.id] ? APPS[a.id].t : ''; }).filter(Boolean);
      return '<article class="hcard" style="--acc:' + F.color + '">' +
        '<div class="f"><span class="n">' + pad(l.n) + '</span><span class="fld">' + esc(F.no + ' ' + F.short) + ' · ' + slideCount(l) + '장</span></div>' +
        '<h3>' + esc(l.t) + '</h3>' +
        '<p class="s">' + esc(l.slides[0].s || '') + '</p>' +
        '<div class="m"><span>대상 · ' + esc(l.who) + '</span><span>연계 · ' + esc(l.link) + '</span>' +
          (list.length ? '<span>실습 · ' + esc(list.join(' / ')) + '</span>' : '') + '</div>' +
        '<div class="acts">' +
          '<a class="p" href="?mode=teacher&lec=' + key + '">강사 모드</a>' +
          '<a href="?mode=student&lec=' + key + '" target="_blank" rel="noopener">수강생 화면</a>' +
        '</div>' +
      '</article>';
    }).join('');

    $('#empty').classList.toggle('hide', out.length > 0);
    $('#c-all').textContent = LEC.length;
    [1, 2, 3].forEach(function (f) {
      $('#c-' + f).textContent = LEC.filter(function (l) { return l.f === f; }).length;
    });
  }

  function initHome() {
    var heroN = $('#home .hstats .hstat b');
    if (heroN) heroN.textContent = LEC.length;
    var st = $('#home .hstats .hstat');
    if (st) st.innerHTML = '<b>' + LEC.length + '</b>강 · <b>' + totalSlides() + '</b>장 슬라이드';
    renderHome();
    $('#q').addEventListener('input', renderHome);
    $$('.fbtn').forEach(function (b) {
      b.addEventListener('click', function () {
        hFilter = b.dataset.f;
        $$('.fbtn').forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); });
        renderHome();
      });
    });
  }

  /* ───────── 동기화 ───────── */
  function pack(type) {
    return { type: type || 'state', lec: state.key, i: state.i, black: state.black, fs: state.fs, t: Date.now(), from: ROOM };
  }
  function broadcast() {
    var d = pack('state');
    if (ch) { try { ch.postMessage(d); } catch (e) {} }
    try { localStorage.setItem(LS_KEY, JSON.stringify(d)); } catch (e) {}
  }
  function lastState() {
    try {
      var raw = localStorage.getItem(LS_KEY);
      if (!raw) return null;
      var d = JSON.parse(raw);
      if (!d || !d.lec) return null;
      if (Date.now() - (d.t || 0) > 8 * 3600 * 1000) return null;
      return d;
    } catch (e) { return null; }
  }

  /* ───────── 강사 모드 ───────── */
  var timer = { running: true, base: 0, start: Date.now() };
  var fitRO = null;

  function timerText() {
    var ms = timer.base + (timer.running ? Date.now() - timer.start : 0);
    var s = Math.floor(ms / 1000);
    return pad(Math.floor(s / 60)) + ':' + pad(s % 60);
  }

  function renderCurrent() {
    var s = SLIDES[state.i];
    $('#t-current').innerHTML = renderSlide(s, state.i + 1, SLIDES.length);
    paintQRs($('#t-current'));
    fitText($('#t-current'));
    var slideEl = $('#t-current .slide');
    if (slideEl) slideEl.style.transform = 'scale(' + ($('#stagebox').clientWidth / 1600) + ')';

    // 다음 슬라이드
    var nIdx = state.i + 1;
    var box = $('#t-next');
    if (nIdx < SLIDES.length) {
      var ns = SLIDES[nIdx];
      box.innerHTML = renderSlide(ns, nIdx + 1, SLIDES.length);
      paintQRs(box);
      fitText(box);
      $('#next-label').textContent = (nIdx + 1) + ' · ' + KIND[ns.k].ey;
      box.style.opacity = '1';
    } else {
      box.innerHTML = '<div class="slide-end"><b>마지막 슬라이드입니다</b><span>강의를 마무리하세요 · © 2026 이기복</span></div>';
      $('#next-label').textContent = '끝';
    }
    var mini = box.querySelector('.slide');
    if (mini) mini.style.transform = 'scale(' + (box.clientWidth / 1600) + ')';

    // 대본
    var sc = $('#script');
    sc.innerHTML = '<span class="t">' + esc(KIND[s.k].ey + ' · ' + KIND[s.k].time) + '</span><p>' + esc(s.note || '이 슬라이드의 대본이 없습니다.') + '</p>';
    $('#script-time').textContent = KIND[s.k].time;

    // 위치
    $('#pos-i').textContent = state.i + 1;
    $('#pos-n').textContent = SLIDES.length;
    $('#pos-t').textContent = (KIND[s.k].ey + (s.h ? ' · ' + s.h : '')).slice(0, 26);

    // 점프
    $$('#jump button').forEach(function (b, i) {
      b.classList.toggle('cur', i === state.i);
      b.classList.toggle('seen', i < state.i);
    });

    // 블랙
    $('#stagebox').classList.toggle('black', state.black);
    $('#black').classList.toggle('on', state.black);
  }

  function renderJump() {
    $('#jump').innerHTML = SLIDES.map(function (s, i) {
      return '<button type="button" data-i="' + i + '" title="' + esc(KIND[s.k].ey + (s.h ? ' · ' + s.h : '')) + '">' + (i + 1) + '</button>';
    }).join('');
    $$('#jump button').forEach(function (b) {
      b.addEventListener('click', function () { go(Number(b.dataset.i)); });
    });
  }

  function renderAppPanel() {
    var apps = appsForCurrent();
    var panel = $('#tapp');
    if (!apps.length) { panel.classList.add('hide'); return; }
    panel.classList.remove('hide');
    var a = apps[0];
    $('#tapp-name').textContent = a.t;
    $('#tapp-desc').textContent = a.s;
    $('#tapp-open').href = a.u;
    drawQR($('#tapp-canvas'), a.u, 360);
    $('#tapp-copy').onclick = function () { copyText(a.u); };
  }

  function renderTeacherHeader() {
    $('#t-kicker').textContent = FIELDS[L.f].no + ' ' + FIELDS[L.f].short + ' · ' + L.n + '강 · ' + SLIDES.length + '장';
    $('#t-title').textContent = L.t;
    document.documentElement.style.setProperty('--acc', FIELDS[L.f].color);
    document.title = L.t + ' · 강사 모드 — 이기복 AI 37강';
  }

  function go(i) {
    if (!SLIDES.length) return;
    state.i = Math.max(0, Math.min(SLIDES.length - 1, i));
    renderCurrent();
    broadcast();
  }

  function initTeacher() {
    document.body.dataset.mode = 'teacher';
    $('#home').classList.add('hide');
    $('#student').classList.add('hide');
    $('#teacher').classList.remove('hide');

    renderTeacherHeader();
    renderJump();
    renderAppPanel();
    renderCurrent();
    broadcast();

    $('#prev').addEventListener('click', function () { go(state.i - 1); });
    $('#next').addEventListener('click', function () { go(state.i + 1); });

    $('#black').addEventListener('click', function () {
      state.black = !state.black;
      renderCurrent();
      broadcast();
    });

    function setFs(v) {
      state.fs = Math.max(0.86, Math.min(1.26, Math.round(v * 100) / 100));
      renderCurrent();
      broadcast();
    }
    $('#fs-plus').addEventListener('click', function () { setFs(state.fs + 0.06); });
    $('#fs-min').addEventListener('click', function () { setFs(state.fs - 0.06); });

    // 타이머
    var tEl = $('#timer');
    function tick() { $('#timer-v').textContent = timerText(); }
    tick();
    setInterval(tick, 500);
    tEl.addEventListener('click', function () {
      if (timer.running) { timer.base += Date.now() - timer.start; timer.running = false; }
      else { timer.start = Date.now(); timer.running = true; }
      tEl.classList.toggle('on', !timer.running);
    });
    $('#t-reset').addEventListener('click', function () {
      timer.base = 0; timer.start = Date.now(); timer.running = true;
      tEl.classList.remove('on');
      tick(); toast('타이머를 처음부터 다시 셉니다');
    });

    // 수강생 새 창
    $('#open-student').addEventListener('click', function () {
      var url = lectureURL(state.key, 'student', true);
      var w = window.open(url, 'kibok_student_' + state.key, 'width=1280,height=760,menubar=no,toolbar=no');
      if (!w) { toast('팝업이 막혔습니다. QR을 찍거나 링크를 복사해 주세요'); openQR(); }
      else { toast('수강생 화면을 열었습니다. 이 창에서 넘기면 함께 넘어갑니다'); }
    });

    // QR
    function openQR() {
      var url = lectureURL(state.key, 'student', false);
      $('#modal-title').textContent = L.n + '강 · ' + L.t;
      $('#modal-desc').textContent = '폰 카메라로 찍으면 이 강의 수강생 화면이 열립니다.';
      drawQR($('#modal-canvas'), url, 600);
      $('#modal-open').href = url;
      $('#modal-copy').onclick = function () { copyText(url); };
      $('#modal').classList.add('on');
    }
    $('#qrbtn').addEventListener('click', openQR);
    $('#modal-close').addEventListener('click', function () { $('#modal').classList.remove('on'); });
    $('#modal').addEventListener('click', function (e) { if (e.target === $('#modal')) $('#modal').classList.remove('on'); });

    // 키보드
    document.addEventListener('keydown', function (e) {
      if (/^(INPUT|TEXTAREA|SELECT)$/.test((e.target.tagName || ''))) return;
      var k = e.key;
      if (k === 'ArrowRight' || k === 'PageDown' || k === ' ' || k === 'Enter') { e.preventDefault(); go(state.i + 1); }
      else if (k === 'ArrowLeft' || k === 'PageUp' || k === 'Backspace') { e.preventDefault(); go(state.i - 1); }
      else if (k === 'Home') { e.preventDefault(); go(0); }
      else if (k === 'End') { e.preventDefault(); go(SLIDES.length - 1); }
      else if (k === 'b' || k === 'B') { state.black = !state.black; renderCurrent(); broadcast(); }
      else if (k === '+' || k === '=') { setFs(state.fs + 0.06); }
      else if (k === '-' || k === '_') { setFs(state.fs - 0.06); }
      else if (k === 'Escape') { $('#modal').classList.remove('on'); if (state.black) { state.black = false; renderCurrent(); broadcast(); } }
    });

    // 수강생 창에서 hello 오면 현재 상태 전송
    if (ch) {
      ch.onmessage = function (e) {
        var d = e.data;
        if (d && d.type === 'hello') broadcast();
      };
    }
    window.addEventListener('storage', function (e) {
      if (e.key === LS_KEY) { /* 다른 탭의 수정: 강사는 무시 */ }
    });

    // 화면 크기 변화
    var resize = function () {
      var box = $('#stagebox');
      var el = $('#t-current .slide');
      if (el) el.style.transform = 'scale(' + (box.clientWidth / 1600) + ')';
      var nb = $('#t-next');
      var mini = nb.querySelector('.slide');
      if (mini) mini.style.transform = 'scale(' + (nb.clientWidth / 1600) + ')';
    };
    if (window.ResizeObserver) {
      fitRO = new ResizeObserver(resize);
      fitRO.observe($('#stagebox'));
      fitRO.observe($('#t-next'));
    }
    window.addEventListener('resize', resize);
    window.addEventListener('orientationchange', function () { setTimeout(resize, 200); });
  }

  /* ───────── 수강생 모드 ───────── */
  var sFollow = STRICT, sLast = 0, sManualOn = false;

  function renderStudent() {
    var s = SLIDES[state.i];
    $('#s-current').innerHTML = renderSlide(s, state.i + 1, SLIDES.length);
    paintQRs($('#sstage'));
    fitText($('#s-current'));
    fitStudent();
    $('#sblack').classList.toggle('on', state.black);
    document.title = L.t + ' · ' + (state.i + 1) + '/' + SLIDES.length + ' — 이기복 AI 37강';
  }
  function fitStudent() {
    var el = $('#s-current .slide');
    if (!el) return;
    var vw = window.innerWidth, vh = window.innerHeight;
    var s = Math.min(vw / 1600, vh / 900);
    el.style.transform = 'translate(' + ((vw - 1600 * s) / 2) + 'px,' + ((vh - 900 * s) / 2) + 'px) scale(' + s + ')';
  }
  function showBadge(txt) {
    var b = $('#sbadge');
    b.lastChild.textContent = txt;
    b.classList.add('on');
    clearTimeout(showBadge._t);
    showBadge._t = setTimeout(function () { b.classList.remove('on'); }, 2200);
  }
  function showHint(txt, ms) {
    var h = $('#shint');
    h.textContent = txt;
    h.classList.add('on');
    clearTimeout(showHint._t);
    showHint._t = setTimeout(function () { h.classList.remove('on'); }, ms || 4200);
  }
  function setManual(on) {
    if (sManualOn === on) return;
    sManualOn = on;
    $('#snav').classList.toggle('on', on);
    if (on) showHint('← → 또는 화면 좌우를 눌러 넘겨 보세요 · F 전체화면', 5200);
  }
  function applyStudentState(d) {
    if (!d || !d.lec) return;
    if (d.lec !== state.key) {
      if (!sFollow) return;
      if (!setLecture(d.lec)) return;
      renderStudent();
    }
    sFollow = true;
    sLast = Date.now();
    var moved = d.i !== state.i || d.black !== state.black;
    state.i = Math.max(0, Math.min(SLIDES.length - 1, d.i | 0));
    state.black = !!d.black;
    state.fs = d.fs || 1;
    renderStudent();
    setManual(false);
    if (moved) showBadge('강사 화면과 연동 중');
  }

  function initStudent() {
    document.body.dataset.mode = 'student';
    $('#home').classList.add('hide');
    $('#teacher').classList.add('hide');
    $('#student').classList.remove('hide');

    renderStudent();

    $('#s-prev').addEventListener('click', function () { manualGo(-1); });
    $('#s-next').addEventListener('click', function () { manualGo(1); });
    function manualGo(d) {
      if (sFollow && Date.now() - sLast < 45000) {
        showHint('강사가 화면을 넘기고 있습니다', 2200);
        return;
      }
      sFollow = false;
      state.i = Math.max(0, Math.min(SLIDES.length - 1, state.i + d));
      renderStudent();
    }

    // 키보드
    document.addEventListener('keydown', function (e) {
      var k = e.key;
      if (k === 'ArrowRight' || k === 'PageDown' || k === ' ') {
        e.preventDefault();
        if (sFollow && Date.now() - sLast < 45000) { showHint('강사가 화면을 넘기고 있습니다', 1800); return; }
        sFollow = false; state.i = Math.min(SLIDES.length - 1, state.i + 1); renderStudent();
      } else if (k === 'ArrowLeft' || k === 'PageUp') {
        e.preventDefault();
        if (sFollow && Date.now() - sLast < 45000) { showHint('강사가 화면을 넘기고 있습니다', 1800); return; }
        sFollow = false; state.i = Math.max(0, state.i - 1); renderStudent();
      } else if (k === 'f' || k === 'F') {
        if (document.fullscreenElement) document.exitFullscreen();
        else if (document.documentElement.requestFullscreen) document.documentElement.requestFullscreen();
      }
    });
    document.addEventListener('dblclick', function () {
      if (document.fullscreenElement) document.exitFullscreen();
      else if (document.documentElement.requestFullscreen) document.documentElement.requestFullscreen();
    });

    window.addEventListener('resize', fitStudent);
    window.addEventListener('orientationchange', function () { setTimeout(fitStudent, 200); });

    // 처음 상태
    var d = lastState();
    if (d && (sFollow || d.lec === state.key)) {
      applyStudentState(d);
    } else {
      setManual(true);
      showHint('이 화면은 혼자 넘겨 볼 수 있습니다 · ← → · F 전체화면', 6000);
    }
    if (window.innerHeight > window.innerWidth && window.innerWidth < 760) {
      setTimeout(function () { showHint('폰을 가로로 돌리면 슬라이드가 두 배 크게 보입니다', 5200); }, 1200);
    }
    if (ch) {
      ch.onmessage = function (e) { applyStudentState(e.data); };
      try { ch.postMessage({ type: 'hello', lec: state.key, from: ROOM }); } catch (e) {}
    }
    window.addEventListener('storage', function (e) {
      if (e.key !== LS_KEY || !e.newValue) return;
      try { applyStudentState(JSON.parse(e.newValue)); } catch (err) {}
    });

    // 45초 넘게 소식이 없으면 자유 넘김
    setInterval(function () {
      if (sFollow && Date.now() - sLast > 45000) { sFollow = false; setManual(true); }
    }, 5000);
  }

  /* ───────── 시작 ───────── */
  var key = params.get('lec');
  if ((MODE === 'teacher' || MODE === 'student') && setLecture(key)) {
    if (MODE === 'teacher') initTeacher(); else initStudent();
  } else {
    document.body.dataset.mode = 'home';
    initHome();
  }
})();
