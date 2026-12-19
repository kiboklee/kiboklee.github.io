/* 내가 주인공인 카페 스튜디오 — app.js
   수채화 일러스트 스티커 + 배경별 추천 구도 + 고급 프레임·타이포그래피 */
'use strict';
(function () {
  /* 저장 모양이 바뀌면 문서 크기도 바뀐다 — 기본 그림·예쁜 엽서 1080×1440(3:4), 카톡 짤 1080×1080(1:1) */
  let DOC_W = 1080, DOC_H = 1440;
  const cv = document.getElementById('stage');
  const ctx = cv.getContext('2d');
  const $ = (s, r) => (r || document).querySelector(s);
  const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
  const mcv = document.createElement('canvas');
  const mctx = mcv.getContext('2d');

  /* ══════════════════════ 색 ══════════════════════ */
  const C = {
    ink: '#3A2719', inkDeep: '#171310', cream: '#FFF8EC', paper: '#FFFDF8',
    gold: '#C9A25A', goldL: '#F3DCA6', goldD: '#9A7434', goldInk: '#E9C785',
    espresso: '#3A2416', espressoD: '#22140C', espressoL: '#4E3320',
    rose: '#C9576F', sage: '#7E9C79'
  };

  /* ══════════════════════ 상태 ══════════════════════ */
  const state = {
    bg: 'sunlit',
    mode: 'color',
    phrase: '사랑하는 당신과 커피 한 잔',
    font: 'brush',
    banner: 'band',
    tagStyle: 'ribbon',
    format: 'card',       /* card: 기본 그림 | postcard: 예쁜 엽서 | emoji: 카톡 짤 */
    pcTo: '',
    pcFrom: '',
    pcDate: '',
    items: [],
    sel: null,
    pendingFrame: 'gold',
    cat: 'xmas',
    preset: '',
    theme: 'cafe',
    myBg: ''
  };

  /* 저장 모양 3가지 */
  const FORMATS = [
    { id: 'card', emoji: '🖼️', name: '기본 그림', sub: '3:4 · 그림 그대로' },
    { id: 'postcard', emoji: '💌', name: '예쁜 엽서', sub: '3:4 · 금테·우표·날짜' },
    { id: 'emoji', emoji: '😊', name: '카톡 짤', sub: '1:1 · 큰 인사말' }
  ];
  const FORMAT_HINTS = {
    card: '지금 그린 그림을 3:4 그대로 저장해요.',
    postcard: '금테 액자와 우표, 소인을 얹은 예쁜 엽서예요. 날짜·보낸이·받는 분을 적어 보세요.',
    emoji: '1:1 정사각형 카톡 짤이에요. 3단계의 한마디가 큰 글씨로 강조돼요.'
  };
  function todayDot() {
    const d = new Date(), p = (n) => String(n).padStart(2, '0');
    return d.getFullYear() + '. ' + p(d.getMonth() + 1) + '. ' + p(d.getDate()) + '.';
  }

  /* 배경 주제 탭 — 기존 책 그림 + 기존 컬러링 도안·수채화 자산만 모았다 (새 그림 생성 없음) */
  const BG_THEMES = [
    { id: 'cafe', name: '따뜻한 카페', emoji: '☕' },
    { id: 'garden', name: '꽃·비밀 정원', emoji: '🌷' },
    { id: 'winter', name: '크리스마스·겨울', emoji: '🎄' },
    { id: 'village', name: '동네·안부 풍경', emoji: '🏘️' }
  ];

  /* 배경 목록 — line:true 는 흑백 색칠 도안(선화)이라 색칠 모드에서도 그대로 선만 쓴다 */
  const BGS = [
    /* ① 따뜻한 카페 */
    { id: 'sunlit', theme: 'cafe', name: '햇살 아치창', sub: '수채화 · 표지 1번', file: 'bg_sunlit.jpg' },
    { id: 'terrace', theme: 'cafe', name: '파리 꽃 테라스', sub: '수채화 · 표지 2번', file: 'bg_terrace.jpg' },
    { id: 'evening', theme: 'cafe', name: '겨울 샹들리에', sub: '수채화 · 표지 3번', file: 'bg_evening.jpg' },
    { id: 'cover', theme: 'cafe', name: '눈 오는 창가 고양이', sub: '수채화 · 표지그림', file: 'bg_cover.webp' },
    { id: 'snow', theme: 'cafe', name: '눈 내리는 창가', sub: '색칠 도안', file: 'bg_snow.jpg', line: true },
    { id: 'hanok', theme: 'cafe', name: '한옥 카페', sub: '색칠 도안', file: 'bg_hanok.jpg', line: true },
    { id: 'reading', theme: 'cafe', name: '책 읽는 자리', sub: '색칠 도안', file: 'bg_reading.jpg', line: true },
    { id: 'vienna', theme: 'cafe', name: '비엔나 커피하우스', sub: '색칠 도안', file: 'bg_vienna.webp', line: true },
    /* ② 꽃·비밀 정원 */
    { id: 'glasshouse', theme: 'garden', name: '유리온실 정원 카페', sub: '색칠 도안', file: 'bg_glasshouse.webp', line: true },
    { id: 'garden_spring', theme: 'garden', name: '봄이 먼저 온 정원', sub: '색칠 도안', file: 'bg_garden_spring.webp', line: true },
    { id: 'peony', theme: 'garden', name: '모란 한 송이', sub: '색칠 도안', file: 'bg_peony.webp', line: true },
    { id: 'trumpet', theme: 'garden', name: '능소화 담장', sub: '색칠 도안', file: 'bg_trumpet.webp', line: true },
    { id: 'lotus', theme: 'garden', name: '연못과 연꽃', sub: '색칠 도안', file: 'bg_lotus.webp', line: true },
    { id: 'camellia', theme: 'garden', name: '눈 위의 동백', sub: '색칠 도안', file: 'bg_camellia.webp', line: true },
    { id: 'garden_again', theme: 'garden', name: '다시 봄', sub: '색칠 도안', file: 'bg_garden_again.webp', line: true },
    /* ③ 크리스마스·겨울 */
    { id: 'snowlatte', theme: 'winter', name: '눈 내리는 창가 라떼', sub: '색칠 도안', file: 'bg_snowlatte.webp', line: true },
    { id: 'snowglobe', theme: 'winter', name: '스노 글로브 테이블', sub: '색칠 도안', file: 'bg_snowglobe.webp', line: true },
    { id: 'xmas_globe', theme: 'winter', name: '스노우 볼 하우스', sub: '색칠 도안', file: 'bg_xmas_globe.webp', line: true },
    { id: 'xmas_ginger', theme: 'winter', name: '진저브레드 하우스', sub: '색칠 도안', file: 'bg_xmas_ginger.webp', line: true },
    { id: 'xmas_fire', theme: 'winter', name: '산타 양말 벽난로', sub: '색칠 도안', file: 'bg_xmas_fire.webp', line: true },
    { id: 'snowlane', theme: 'winter', name: '눈 내리는 골목', sub: '수채화 · 동화', file: 'bg_snowlane.webp' },
    { id: 'snowgate', theme: 'winter', name: '눈 덮인 한옥 대문', sub: '수채화 · 동화', file: 'bg_snowgate.webp' },
    /* ④ 동네·안부 풍경 */
    { id: 'bundori', theme: 'village', name: '보따리 싸는 할머니', sub: '수채화 · 동화', file: 'bg_bundori.webp' },
    { id: 'tangerine', theme: 'village', name: '귤 건네는 할머니', sub: '수채화 · 동화', file: 'bg_tangerine.webp' },
    { id: 'greeting', theme: 'village', name: '어깨동무 두 할머니', sub: '수채화 · 동화', file: 'bg_greeting.webp' },
    { id: 'winterman', theme: 'village', name: '저녁 골목의 할머니', sub: '수채화 · 동화', file: 'bg_winterman.webp' },
    { id: 'grandkid', theme: 'village', name: '손주와 함께', sub: '수채화 · 동화', file: 'bg_grandkid.webp' },
    { id: 'letter', theme: 'village', name: '편지 읽는 할머니', sub: '수채화 · 동화', file: 'bg_letter.webp' },
    { id: 'familydinner', theme: 'village', name: '가족 저녁 식사', sub: '수채화 · 동화', file: 'bg_familydinner.webp' },
    { id: 'bundleaway', theme: 'village', name: '보따리 들고 가는 길', sub: '수채화 · 동화', file: 'bg_bundleaway.webp' }
  ];

  /* ══════════════════════ VIP 잠금 ══════════════════════
     무료 체험 4장(대표 표지 그림) + 빈 도화지 + 내가 칠한 책 사진은 누구나 무료.
     나머지 26종은 《세상에서 제일 예쁜 카페》 구매자 전용 비밀코드로 연다.
     한 번 넣으면 이 기기(localStorage cs.vip='1')에 계속 남는다. */
  const VIP_CODE = 'CAFE2026';
  const FREE_BGS = ['sunlit', 'terrace', 'evening', 'hanok'];
  let vip = false;
  let vipPendingBg = '';
  let vipReturnFocus = null;
  function isBgLocked(id) { return id !== 'mine' && id !== 'blank' && FREE_BGS.indexOf(id) < 0; }
  function vipBgCount() { return BGS.filter((b) => isBgLocked(b.id)).length; }

  const FONTS = {
    brush: { name: '붓글씨', css: '"Nanum Brush Script", "Nanum Pen", cursive', weight: 400 },
    pen: { name: '손글씨', css: '"Nanum Pen", "Gaegu", cursive', weight: 400 },
    hahmlet: { name: '명조', css: '"Hahmlet", serif', weight: 600 },
    jua: { name: '동글', css: '"Jua", sans-serif', weight: 400 },
    gaegu: { name: '연필', css: '"Gaegu", cursive', weight: 400 }
  };
  const BANNERS = [
    { id: 'band', name: '엽서 하단 띠' },
    { id: 'ribbon', name: '리본 띠' },
    { id: 'script', name: '글씨만' }
  ];
  const TAG_STYLES = [
    { id: 'ribbon', name: '리본' },
    { id: 'script', name: '캘리그라피' },
    { id: 'magazine', name: '매거진' }
  ];
  const FRAMES = [
    { id: 'gold', name: '금테 액자' },
    { id: 'polaroid', name: '빈티지 폴라로이드' },
    { id: 'postcard', name: '엽서 클립' },
    { id: 'heart', name: '하트 록킷' }
  ];
  const PHRASES = ['사랑하는 당신과 커피 한 잔', '오늘도 고마워요', '우리, 여기서 만나', '엄마 사랑해요', '행복을 담아', '우리 가족의 카페',
    '감사해요', '사랑해', '좋은 아침', '건강하세요', '커피 한 잔', '행복하세요']; 
  const TAG_PRESETS = [
    '사랑하는 우리 엄마', '든든한 우리 아빠', '사랑하는 남편', '사랑스러운 아내',
    '소중한 딸', '자랑스러운 아들', '우리 할머니', '우리 할아버지',
    '귀여운 손주', '평생 친구', '사랑하는 당신', '우리 가족', '소중한 사람', '함께한 40년'
  ];

  /* 스티커 목록 — dh: 처음 놓을 때의 세로 길이(캔버스 픽셀)
     기존 수채화 스티커 18종(컬러·선화 36개 파일) + 책 부록 스티커 도안 선화 10종을 주제별 탭으로 정리 */
  const STICKERS = {
    /* 사람·가족 */
    grandma: { cat: 'people', name: '할머니', dh: 520 },
    grandpa: { cat: 'people', name: '할아버지', dh: 520 },
    mom: { cat: 'people', name: '엄마', dh: 500 },
    dad: { cat: 'people', name: '아빠', dh: 500 },
    daughter: { cat: 'people', name: '딸', dh: 380 },
    son: { cat: 'people', name: '아들', dh: 380 },
    couple: { cat: 'people', name: '부부·커플', dh: 500 },
    friends: { cat: 'people', name: '친구 둘', dh: 480 },
    family: { cat: 'people', name: '우리 가족', dh: 470 },
    /* 카페·디저트 */
    latte: { cat: 'cafe', name: '라떼', dh: 250 },
    cake: { cat: 'cafe', name: '케이크', dh: 260 },
    croissant: { cat: 'cafe', name: '크루아상', dh: 240 },
    sushi: { cat: 'cafe', name: '초밥 세트', dh: 300 },
    macaron: { cat: 'cafe', name: '마카롱', dh: 250 },
    /* 꽃·식물 */
    bouquet: { cat: 'flower', name: '꽃다발', dh: 340 },
    flowerpot: { shared: true, cat: 'flower', name: '꽃 화분', dh: 300 },
    plant: { shared: true, cat: 'flower', name: '초록 화분', dh: 300 },
    tulip: { shared: true, cat: 'flower', name: '튤립', dh: 330 },
    sunflower: { shared: true, cat: 'flower', name: '해바라기', dh: 320 },
    rose: { shared: true, cat: 'flower', name: '장미', dh: 330 },
    butterfly: { shared: true, cat: 'flower', name: '나비', dh: 230 },
    cactus: { shared: true, cat: 'flower', name: '선인장', dh: 300 },
    /* 감성 소품 */
    heart: { cat: 'item', name: '하트', dh: 150 },
    cat: { cat: 'item', name: '치즈 고양이', dh: 300 },
    dog: { cat: 'item', name: '강아지', dh: 310 },
    bow: { shared: true, cat: 'item', name: '리본', dh: 220 },
    garland: { shared: true, cat: 'item', name: '가랜드', dh: 170 },
    wreath: { shared: true, cat: 'item', name: '리스', dh: 250 },
    /* ── 말풍선·도장 — 그림 파일 없이 캔버스로 그리는 내장 스티커(파일 수 늘지 않음) ── */
    bub_thanks: { cat: 'bubble', name: '말풍선 · 감사해요', dh: 330, builtin: 'bubble', cr: 0.60, text: '감사해요', fill: '#FFE1D2', edge: '#D9694A', ink: '#8A3A22' },
    bub_love: { cat: 'bubble', name: '말풍선 · 사랑해', dh: 300, builtin: 'bubble', cr: 0.60, text: '사랑해', fill: '#FFD6E0', edge: '#D4577E', ink: '#8C2444' },
    bub_morning: { cat: 'bubble', name: '말풍선 · 좋은 아침', dh: 330, builtin: 'bubble', cr: 0.60, text: '좋은 아침', fill: '#FFF0BF', edge: '#D49A2E', ink: '#7A5308' },
    bub_health: { cat: 'bubble', name: '말풍선 · 건강하세요', dh: 330, builtin: 'bubble', cr: 0.60, text: '건강하세요', fill: '#D6F0D9', edge: '#4F9A6C', ink: '#1F5738' },
    bub_coffee: { cat: 'bubble', name: '말풍선 · 커피 한 잔', dh: 330, builtin: 'bubble', cr: 0.60, text: '커피 한 잔', fill: '#F0DCC2', edge: '#A9743D', ink: '#5A3A18' },
    bub_happy: { cat: 'bubble', name: '말풍선 · 행복하세요', dh: 330, builtin: 'bubble', cr: 0.60, text: '행복하세요', fill: '#DCE8FF', edge: '#5A82C8', ink: '#26406F' },
    bub_miss: { cat: 'bubble', name: '말풍선 · 보고 싶어요', dh: 330, builtin: 'bubble', cr: 0.60, text: '보고 싶어요', fill: '#E8DDFF', edge: '#8666C6', ink: '#41296E' },
    bub_bday: { cat: 'bubble', name: '말풍선 · 생일 축하해', dh: 330, builtin: 'bubble', cr: 0.60, text: '생일 축하해', fill: '#FFE0EC', edge: '#D0528C', ink: '#7E2250' },
    seal_love: { cat: 'bubble', name: '낙관 · 사랑', dh: 240, builtin: 'seal', cr: 1, text: '사랑' },
    seal_happy: { cat: 'bubble', name: '낙관 · 행복', dh: 240, builtin: 'seal', cr: 1, text: '행복' },
    seal_thanks: { cat: 'bubble', name: '낙관 · 감사', dh: 240, builtin: 'seal', cr: 1, text: '감사' },
    seal_health: { cat: 'bubble', name: '낙관 · 건강', dh: 240, builtin: 'seal', cr: 1, text: '건강' },
    seal_bok: { cat: 'bubble', name: '둥근 낙관 · 복', dh: 240, builtin: 'roundSeal', cr: 1, text: '복' },
    stamp_heart: { cat: 'bubble', name: '하트 도장', dh: 250, builtin: 'heartStamp', cr: 1 },
    stamp_post: { cat: 'bubble', name: '우표', dh: 300, builtin: 'postStamp', cr: 1.22 },
    /* ── 🎄 크리스마스·2027 새해 연하장 스티커 — 파일 없이 캔버스로 그리는 내장 스티커 ── */
    xmas_santa: { cat: 'xmas', name: '산타 모자', dh: 300, builtin: 'santaHat', cr: 0.82 },
    xmas_tree: { cat: 'xmas', name: '크리스마스 트리', dh: 430, builtin: 'xmasTree', cr: 1.15 },
    xmas_flake: { cat: 'xmas', name: '눈꽃', dh: 270, builtin: 'snowflake', cr: 1 },
    xmas_ribbon: { cat: 'xmas', name: '빨간 리본', dh: 280, builtin: 'ribbonBow', cr: 0.72 },
    xmas_bok: { cat: 'xmas', name: '복주머니', dh: 330, builtin: 'bokPouch', cr: 1 },
    xmas_sheep: { cat: 'xmas', name: '2027 정미년 뱃지', dh: 310, builtin: 'sheepBadge', cr: 1 },
    xmas_bell: { cat: 'xmas', name: '금빛 종', dh: 310, builtin: 'bell', cr: 0.95 },
    xmas_stocking: { cat: 'xmas', name: '산타 양말', dh: 350, builtin: 'stocking', cr: 1.10 },
    xmas_snowman: { cat: 'xmas', name: '눈사람', dh: 390, builtin: 'snowman', cr: 1.2 },
    xmas_gift: { cat: 'xmas', name: '선물 상자', dh: 300, builtin: 'giftBox', cr: 1 },
    xmas_candy: { cat: 'xmas', name: '캔디 케인', dh: 330, builtin: 'candyCane', cr: 1.25 },
    xmas_star: { cat: 'xmas', name: '황금 별', dh: 260, builtin: 'goldStar', cr: 1 },
    bub_merry: { cat: 'xmas', name: '말풍선 · 메리 크리스마스', dh: 340, builtin: 'bubble', cr: 0.60, lines: ['메리', '크리스마스'], text: '메리 크리스마스', fill: '#FFE3D6', edge: '#B23A2E', ink: '#8A1F18' },
    bub_newyear: { cat: 'xmas', name: '말풍선 · 새해 복 많이 받으세요', dh: 360, builtin: 'bubble', cr: 0.60, lines: ['새해 복', '많이 받으세요'], text: '새해 복 많이 받으세요', fill: '#FFF1C9', edge: '#C08A25', ink: '#7A4A08' },
    seal_newyear: { cat: 'xmas', name: '낙관 · 새해', dh: 250, builtin: 'seal', cr: 1, text: '새해' }
  };
  const CATS = [
    { id: 'xmas', name: '🎄 크리스마스·새해' },
    { id: 'bubble', name: '말풍선·도장' },
    { id: 'people', name: '사람·가족' },
    { id: 'cafe', name: '카페·디저트' },
    { id: 'flower', name: '꽃·식물' },
    { id: 'item', name: '감성 소품' }
  ];

  /* ══════════════════════ 추천 구도 ══════════════════════
     x, cy(중심 높이) 또는 feet(발끝 높이) 는 캔버스 비율(0~1), h·w 는 캔버스 픽셀. */
  const PRESETS = {
    sunlit: [
      {
        id: 'sunlit-mom', name: '창가의 주인공', phrase: '오늘도 고마워요', font: 'brush', banner: 'band',
        items: [
          { kind: 'sticker', type: 'mom', x: 0.795, feet: 0.871, h: 760 },
          { kind: 'tag', text: '사랑하는 우리 엄마', style: 'ribbon', fs: 46, x: 0.795, cy: 0.315, rot: -0.02 },
          { kind: 'sticker', type: 'heart', x: 0.655, cy: 0.44, h: 105, rot: -0.12 }
        ]
      },
      {
        id: 'sunlit-table', name: '기념일 액자', phrase: '행복을 담아', font: 'brush', banner: 'band',
        items: [
          { kind: 'photoSlot', frame: 'gold', x: 0.305, cy: 0.725, w: 300, rot: -0.02 },
          { kind: 'sticker', type: 'bouquet', x: 0.565, cy: 0.775, h: 250, rot: 0.08 },
          { kind: 'tag', text: '우리 가족의 오후', style: 'ribbon', fs: 44, x: 0.50, cy: 0.335, rot: 0.015 },
          { kind: 'sticker', type: 'heart', x: 0.70, cy: 0.47, h: 100, rot: 0.12 }
        ]
      }
    ],
    terrace: [
      {
        id: 'terrace-couple', name: '테라스 자리', phrase: '우리, 여기서 만나', font: 'brush', banner: 'band',
        items: [
          { kind: 'sticker', type: 'couple', x: 0.775, feet: 0.871, h: 720 },
          { kind: 'tag', text: '함께한 40년', style: 'ribbon', fs: 46, x: 0.775, cy: 0.325, rot: -0.02 },
          { kind: 'sticker', type: 'heart', x: 0.625, cy: 0.47, h: 105, rot: -0.1 }
        ]
      },
      {
        id: 'terrace-mom', name: '꽃과 커피 한 잔', phrase: '사랑하는 당신과 커피 한 잔', font: 'brush', banner: 'band',
        items: [
          { kind: 'sticker', type: 'mom', x: 0.80, feet: 0.871, h: 740 },
          { kind: 'tag', text: '사랑하는 우리 엄마', style: 'ribbon', fs: 46, x: 0.80, cy: 0.31, rot: -0.02 },
          { kind: 'sticker', type: 'bouquet', x: 0.155, cy: 0.775, h: 320, rot: -0.06 }
        ]
      }
    ],
    evening: [
      {
        id: 'evening-frame', name: '겨울밤의 기념사진', phrase: '행복을 담아', font: 'brush', banner: 'band',
        items: [
          { kind: 'photoSlot', frame: 'gold', x: 0.50, cy: 0.768, w: 224, rot: 0 },
          { kind: 'sticker', type: 'bouquet', x: 0.145, cy: 0.775, h: 260, rot: -0.06 },
          { kind: 'tag', text: '우리 가족의 겨울', style: 'ribbon', fs: 42, x: 0.50, cy: 0.63, rot: 0 }
        ]
      },
      {
        id: 'evening-family', name: '산타의 창가', phrase: '우리 가족의 카페', font: 'brush', banner: 'band',
        items: [
          { kind: 'sticker', type: 'family', x: 0.50, feet: 0.871, h: 520 },
          { kind: 'tag', text: '우리 가족', style: 'ribbon', fs: 46, x: 0.50, cy: 0.45, rot: 0 },
          { kind: 'sticker', type: 'heart', x: 0.285, cy: 0.675, h: 95, rot: -0.12 }
        ]
      }
    ],
    snow: [
      {
        id: 'snow-tea', name: '눈 오는 날의 차 한 잔', phrase: '눈 오는 날의 차 한 잔', font: 'brush', banner: 'band',
        items: [
          { kind: 'sticker', type: 'grandma', x: 0.30, feet: 0.871, h: 740 },
          { kind: 'sticker', type: 'daughter', x: 0.495, feet: 0.871, h: 540 },
          { kind: 'tag', text: '우리 할머니', style: 'ribbon', fs: 46, x: 0.30, cy: 0.30, rot: -0.02 },
          { kind: 'sticker', type: 'heart', x: 0.615, cy: 0.475, h: 100, rot: 0.1 }
        ]
      },
      {
        id: 'snow-frame', name: '겨울 창가 액자', phrase: '오늘도 고마워요', font: 'brush', banner: 'band',
        items: [
          { kind: 'photoSlot', frame: 'polaroid', x: 0.30, cy: 0.70, w: 270, rot: -0.03 },
          { kind: 'sticker', type: 'bouquet', x: 0.70, cy: 0.775, h: 290, rot: 0.05 },
          { kind: 'tag', text: '눈 오는 날의 추억', style: 'ribbon', fs: 42, x: 0.30, cy: 0.48, rot: -0.02 },
          { kind: 'sticker', type: 'heart', x: 0.51, cy: 0.66, h: 90, rot: -0.1 }
        ]
      }
    ],
    hanok: [
      {
        id: 'hanok-grandma', name: '한옥 마당의 할머니', phrase: '고즈넉한 차 한 잔', font: 'brush', banner: 'band',
        items: [
          { kind: 'sticker', type: 'grandma', x: 0.48, feet: 0.871, h: 740 },
          { kind: 'sticker', type: 'daughter', x: 0.675, feet: 0.871, h: 520 },
          { kind: 'tag', text: '우리 할머니', style: 'ribbon', fs: 46, x: 0.48, cy: 0.295, rot: -0.02 },
          { kind: 'sticker', type: 'heart', x: 0.305, cy: 0.55, h: 100, rot: -0.12 }
        ]
      },
      {
        id: 'hanok-couple', name: '고즈넉한 차 한 잔', phrase: '우리, 여기서 만나', font: 'brush', banner: 'band',
        items: [
          { kind: 'sticker', type: 'couple', x: 0.50, feet: 0.871, h: 720 },
          { kind: 'tag', text: '함께한 40년', style: 'ribbon', fs: 46, x: 0.50, cy: 0.325, rot: 0 },
          { kind: 'sticker', type: 'bouquet', x: 0.815, cy: 0.765, h: 285, rot: 0.06 }
        ]
      }
    ],
    reading: [
      {
        id: 'reading-grandpa', name: '서재의 주인공', phrase: '책 읽는 자리', font: 'brush', banner: 'band',
        items: [
          { kind: 'sticker', type: 'grandpa', x: 0.165, feet: 0.871, h: 720 },
          { kind: 'sticker', type: 'cat', x: 0.425, feet: 0.871, h: 250 },
          { kind: 'tag', text: '책 읽는 우리 아빠', style: 'ribbon', fs: 40, x: 0.235, cy: 0.305, rot: -0.015 },
          { kind: 'sticker', type: 'heart', x: 0.29, cy: 0.535, h: 92, rot: 0.1 }
        ]
      },
      {
        id: 'reading-polaroid', name: '서재의 추억', phrase: '행복을 담아', font: 'brush', banner: 'band',
        items: [
          { kind: 'photoSlot', frame: 'polaroid', x: 0.335, cy: 0.735, w: 245, rot: -0.04 },
          { kind: 'tag', text: '우리 가족의 오후', style: 'ribbon', fs: 42, x: 0.40, cy: 0.545, rot: -0.015 },
          { kind: 'sticker', type: 'heart', x: 0.545, cy: 0.70, h: 88, rot: -0.1 }
        ]
      }
    ]
  };

  /* ══════════════════════ 그리기 도구 ══════════════════════ */
  function rr(c, x, y, w, h, r) {
    r = Math.min(r, w / 2, h / 2);
    c.beginPath();
    c.moveTo(x + r, y);
    c.arcTo(x + w, y, x + w, y + h, r);
    c.arcTo(x + w, y + h, x, y + h, r);
    c.arcTo(x, y + h, x, y, r);
    c.arcTo(x, y, x + w, y, r);
    c.closePath();
  }
  function heartPath(c, x, y, s) {
    c.beginPath();
    c.moveTo(x, y + s * 0.78);
    c.bezierCurveTo(x - s * 1.3, y - s * 0.22, x - s * 0.64, y - s * 1.06, x, y - s * 0.34);
    c.bezierCurveTo(x + s * 0.64, y - s * 1.06, x + s * 1.3, y - s * 0.22, x, y + s * 0.78);
    c.closePath();
  }
  function diamond(c, x, y, r) {
    c.beginPath(); c.moveTo(x, y - r); c.lineTo(x + r, y); c.lineTo(x, y + r); c.lineTo(x - r, y); c.closePath();
  }
  function setLS(c, px) { try { c.letterSpacing = px + 'px'; } catch (e) { } }

  /* ══════════════════════ 그림 불러오기 ══════════════════════ */
  function loadImg(src) {
    return new Promise((res) => {
      const im = new Image();
      im.onload = () => res(im);
      im.onerror = () => res(null);
      im.src = src;
    });
  }
  function coverRect(iw, ih, W, H) {
    const s = Math.max(W / iw, H / ih);
    const w = iw * s, h = ih * s;
    return { x: (W - w) / 2, y: (H - h) / 2, w, h };
  }

  const imgs = {};          /* bg images */
  const bgLoading = {};     /* 배경별 불러오는 중인 약속 */
  const STK = {};           /* sticker assets: {c, l, cr, lr, backed} */

  /* 배경 그림은 한 번에 다 받지 않고, 보이는 것부터 차례로 불러온다 */
  function ensureBgImage(def) {
    if (!def || !def.file) return Promise.resolve(null);
    if (imgs[def.id]) return Promise.resolve(imgs[def.id]);
    if (bgLoading[def.id]) return bgLoading[def.id];
    bgLoading[def.id] = loadImg(def.file).then((im) => {
      delete bgLoading[def.id];
      if (im) {
        imgs[def.id] = im;
        if (monoCache.has(def.id)) monoCache.delete(def.id);
        if (state.bg === def.id) {
          if (state.mode === 'mono') monoBg(def);
          schedule();
        }
      }
      return im;
    });
    return bgLoading[def.id];
  }

  function makeBacked(im) {
    /* 크림색 스티커 재단 테두리 + 그림 — 그림자와 함께 그리면 엽서 위 스티커처럼 보인다 */
    const pad = Math.max(5, Math.round(im.height * 0.016));
    const out = document.createElement('canvas');
    out.width = im.width + pad * 2; out.height = im.height + pad * 2;
    const x = out.getContext('2d');
    const sil = document.createElement('canvas');
    sil.width = im.width; sil.height = im.height;
    const sx = sil.getContext('2d');
    sx.drawImage(im, 0, 0);
    sx.globalCompositeOperation = 'source-in';
    sx.fillStyle = '#FFF9EC';
    sx.fillRect(0, 0, im.width, im.height);
    const steps = 24, rad = pad * 0.86;
    for (let i = 0; i < steps; i++) {
      const a = (i / steps) * Math.PI * 2;
      x.drawImage(sil, pad + Math.cos(a) * rad, pad + Math.sin(a) * rad);
    }
    x.drawImage(im, pad, pad);
    return out;
  }

  async function loadStickers() {
    const types = Object.keys(STICKERS);
    await Promise.all(types.map(async (t) => {
      const def = STICKERS[t];
      if (def.builtin) {
        /* 캔버스로 그리는 내장 스티커 — 파일을 받지 않는다 */
        STK[t] = { builtin: true, cr: def.cr || 1, lr: def.cr || 1 };
        return;
      }
      const c = await loadImg('assets/stickers/' + t + '.webp');
      /* 책 부록 선화 스티커(shared)는 한 파일을 컬러 모드와 흑백 모드가 함께 쓴다 */
      const l = def.shared ? c : await loadImg('assets/stickers-line/' + t + '.webp');
      const item = { c, l, cr: (c && c.width) ? c.height / c.width : 1.3, lr: (l && l.width) ? l.height / l.width : 1.3 };
      if (c) item.backed = makeBacked(c);
      STK[t] = item;
    }));
  }

  /* ══════════════════════ 내장(캔버스) 스티커 그림 ══════════════════════
     말풍선·낙관·하트 도장·우표 — 파일을 하나도 늘리지 않고 여기서 그린다. */
  const builtinCache = new Map();
  function builtinCanvas(type, mono) {
    const key = type + (mono ? '|m' : '|c');
    if (builtinCache.has(key)) return builtinCache.get(key);
    const def = STICKERS[type];
    if (!def || !def.builtin) return null;
    const W = def.builtin === 'bubble' ? 720 : 420;
    const H = Math.round(W * (def.cr || 1));
    const cnv = document.createElement('canvas');
    cnv.width = W; cnv.height = H;
    const x = cnv.getContext('2d');
    x.save();
    x.translate(W / 2, H / 2);
    drawBuiltinArt(x, type, W, H, mono);
    x.restore();
    builtinCache.set(key, cnv);
    return cnv;
  }

  function star4(c, x, y, r, col) {
    c.save();
    c.translate(x, y);
    c.beginPath();
    c.moveTo(0, -r);
    c.quadraticCurveTo(r * 0.18, -r * 0.18, r, 0);
    c.quadraticCurveTo(r * 0.18, r * 0.18, 0, r);
    c.quadraticCurveTo(-r * 0.18, r * 0.18, -r, 0);
    c.quadraticCurveTo(-r * 0.18, -r * 0.18, 0, -r);
    c.closePath();
    c.fillStyle = col; c.fill();
    c.restore();
  }

  function drawBuiltinArt(c, type, W, H, mono) {
    const def = STICKERS[type];
    if (def.builtin === 'bubble') return drawBubbleArt(c, def, W, H, mono);
    if (def.builtin === 'seal') return drawSealArt(c, def, W, H, mono);
    if (def.builtin === 'roundSeal') return drawRoundSealArt(c, def, W, H, mono);
    if (def.builtin === 'heartStamp') return drawHeartStampArt(c, def, W, H, mono);
    if (def.builtin === 'postStamp') return drawPostStampArt(c, def, W, H, mono);
    if (def.builtin === 'santaHat') return drawSantaHatArt(c, def, W, H, mono);
    if (def.builtin === 'xmasTree') return drawXmasTreeArt(c, def, W, H, mono);
    if (def.builtin === 'snowflake') return drawSnowflakeArt(c, def, W, H, mono);
    if (def.builtin === 'ribbonBow') return drawRibbonBowArt(c, def, W, H, mono);
    if (def.builtin === 'bokPouch') return drawBokPouchArt(c, def, W, H, mono);
    if (def.builtin === 'sheepBadge') return drawSheepBadgeArt(c, def, W, H, mono);
    if (def.builtin === 'bell') return drawBellArt(c, def, W, H, mono);
    if (def.builtin === 'stocking') return drawStockingArt(c, def, W, H, mono);
    if (def.builtin === 'snowman') return drawSnowmanArt(c, def, W, H, mono);
    if (def.builtin === 'giftBox') return drawGiftBoxArt(c, def, W, H, mono);
    if (def.builtin === 'candyCane') return drawCandyCaneArt(c, def, W, H, mono);
    if (def.builtin === 'goldStar') return drawGoldStarArt(c, def, W, H, mono);
  }

  /* 예쁜 말풍선 — 꼬리가 달린 몽글몽글 풍선 안에 큰 인사말 */
  function drawBubbleArt(c, def, W, H, mono) {
    const bw = W, bh = H * 0.80;
    const y0 = -H / 2;
    const r = Math.min(bh * 0.44, bw * 0.22);
    const tx = -bw * 0.13, tw = bw * 0.11, th = H * 0.25;
    const path = () => {
      c.beginPath();
      c.moveTo(-bw / 2 + r, y0);
      c.lineTo(bw / 2 - r, y0);
      c.arcTo(bw / 2, y0, bw / 2, y0 + r, r);
      c.lineTo(bw / 2, y0 + bh - r);
      c.arcTo(bw / 2, y0 + bh, bw / 2 - r, y0 + bh, r);
      c.lineTo(tx + tw, y0 + bh);
      c.quadraticCurveTo(tx + tw * 0.5, y0 + bh + th * 0.45, tx, y0 + bh + th);
      c.quadraticCurveTo(tx - tw * 0.3, y0 + bh + th * 0.32, tx - tw, y0 + bh);
      c.lineTo(-bw / 2 + r, y0 + bh);
      c.arcTo(-bw / 2, y0 + bh, -bw / 2, y0 + bh - r, r);
      c.lineTo(-bw / 2, y0 + r);
      c.arcTo(-bw / 2, y0, -bw / 2 + r, y0, r);
      c.closePath();
    };
    if (mono) {
      path(); c.fillStyle = '#FFFFFF'; c.fill();
      c.strokeStyle = C.inkDeep; c.lineWidth = W * 0.026; c.lineJoin = 'round'; c.stroke();
      c.save(); c.globalAlpha = 0.5; path(); c.lineWidth = W * 0.010; c.stroke(); c.restore();
    } else {
      path(); c.fillStyle = def.fill; c.fill();
      path();
      const g = c.createLinearGradient(0, y0, 0, y0 + bh);
      g.addColorStop(0, 'rgba(255,255,255,.55)'); g.addColorStop(0.45, 'rgba(255,255,255,0)');
      g.addColorStop(1, 'rgba(90,40,20,.10)');
      c.fillStyle = g; c.fill();
      c.strokeStyle = def.edge; c.lineWidth = W * 0.022; c.lineJoin = 'round'; c.stroke();
      /* 윤곽 안쪽 흰 하이라이트 */
      c.save(); c.globalAlpha = 0.55; path();
      c.strokeStyle = '#FFFFFF'; c.lineWidth = W * 0.010; c.stroke(); c.restore();
      /* 작은 반짝이 */
      star4(c, -bw * 0.335, y0 + bh * 0.30, W * 0.034, 'rgba(255,255,255,.90)');
      star4(c, bw * 0.355, y0 + bh * 0.76, W * 0.026, 'rgba(255,255,255,.80)');
      c.fillStyle = 'rgba(255,255,255,.75)';
      c.beginPath(); c.arc(bw * 0.30, y0 + bh * 0.24, W * 0.012, 0, Math.PI * 2); c.fill();
      c.beginPath(); c.arc(-bw * 0.30, y0 + bh * 0.74, W * 0.010, 0, Math.PI * 2); c.fill();
    }
    /* 글씨 — 풍선 안에 꽉 차게 (lines 가 있으면 두 줄 이상으로 나눠 쓴다) */
    const lines = (def.lines && def.lines.length) ? def.lines : [def.text || ''];
    const fam = '"Jua", "Pretendard", sans-serif';
    const maxTW = bw * 0.78;
    let fs = Math.round(bh * (lines.length > 1 ? 0.40 : 0.56));
    c.font = '400 ' + fs + 'px ' + fam;
    let twd = 0;
    lines.forEach((t) => { twd = Math.max(twd, c.measureText(t).width); });
    if (twd > maxTW) { fs = Math.floor(fs * maxTW / twd); c.font = '400 ' + fs + 'px ' + fam; }
    const lineH = fs * 1.04;
    const maxH = bh * 0.80;
    if (lineH * lines.length > maxH) {
      fs = Math.floor(fs * maxH / (lineH * lines.length));
      c.font = '400 ' + fs + 'px ' + fam;
    }
    c.textAlign = 'center'; c.textBaseline = 'middle';
    c.lineJoin = 'round';
    const lh = fs * 1.04;
    const midY = y0 + bh * 0.50 + fs * 0.04;
    lines.forEach((text, i) => {
      const ty = midY + (i - (lines.length - 1) / 2) * lh;
      if (mono) {
        c.fillStyle = C.inkDeep; c.fillText(text, 0, ty);
      } else {
        c.strokeStyle = 'rgba(255,253,246,.92)'; c.lineWidth = fs * 0.26;
        c.strokeText(text, 0, ty);
        c.fillStyle = def.ink; c.fillText(text, 0, ty);
      }
    });
  }

  /* 붉은 낙관(도장) — 네모 도장에 두 글자 */
  function drawSealArt(c, def, W, H, mono) {
    const s = Math.min(W, H) * 0.92;
    const x = -s / 2, y = -s / 2, rad = s * 0.15;
    const chars = Array.from(def.text || '');
    if (mono) {
      rr(c, x, y, s, s, rad); c.fillStyle = '#FFFFFF'; c.fill();
      c.strokeStyle = C.inkDeep; c.lineWidth = s * 0.05; c.stroke();
      rr(c, x + s * 0.09, y + s * 0.09, s * 0.82, s * 0.82, rad * 0.55); c.lineWidth = s * 0.018; c.stroke();
      c.fillStyle = C.inkDeep;
      c.font = '700 ' + Math.round(s * 0.32) + 'px "Hahmlet", "Jua", serif';
      c.textAlign = 'center'; c.textBaseline = 'middle';
      if (chars.length === 1) c.fillText(chars[0], 0, s * 0.01);
      else { c.fillText(chars[0], 0, -s * 0.18); c.fillText(chars[1], 0, s * 0.20); }
      return;
    }
    rr(c, x, y, s, s, rad);
    const g = c.createLinearGradient(x, y, x + s, y + s);
    g.addColorStop(0, '#D44B3D'); g.addColorStop(0.55, '#BE3227'); g.addColorStop(1, '#9C241C');
    c.fillStyle = g; c.fill();
    /* 안쪽 테 */
    rr(c, x + s * 0.085, y + s * 0.085, s * 0.83, s * 0.83, rad * 0.55);
    c.strokeStyle = 'rgba(255,240,224,.88)'; c.lineWidth = s * 0.028; c.stroke();
    /* 글자 */
    c.fillStyle = 'rgba(255,244,232,.97)';
    c.font = '700 ' + Math.round(s * 0.32) + 'px "Hahmlet", "Jua", serif';
    c.textAlign = 'center'; c.textBaseline = 'middle';
    if (chars.length === 1) c.fillText(chars[0], 0, s * 0.01);
    else { c.fillText(chars[0], 0, -s * 0.18); c.fillText(chars[1], 0, s * 0.20); }
    /* 도장 잉크가 조금 빠진 듯한 작은 결 */
    const specks = [[-0.33, -0.33, 0.014], [0.31, 0.34, 0.012], [0.36, -0.14, 0.010], [-0.36, 0.24, 0.011], [0.14, -0.37, 0.010], [-0.10, 0.36, 0.009]];
    c.fillStyle = 'rgba(255,236,218,.55)';
    specks.forEach(([px, py, pr]) => { c.beginPath(); c.arc(px * s, py * s, pr * s, 0, Math.PI * 2); c.fill(); });
  }

  /* 둥근 낙관 — 동그란 도장에 한 글자 */
  function drawRoundSealArt(c, def, W, H, mono) {
    const s = Math.min(W, H) * 0.92;
    const R = s * 0.46;
    if (mono) {
      c.beginPath(); c.arc(0, 0, R, 0, Math.PI * 2); c.fillStyle = '#FFFFFF'; c.fill();
      c.strokeStyle = C.inkDeep; c.lineWidth = s * 0.05; c.stroke();
      c.beginPath(); c.arc(0, 0, R * 0.80, 0, Math.PI * 2); c.lineWidth = s * 0.018; c.stroke();
      c.fillStyle = C.inkDeep;
      c.font = '700 ' + Math.round(s * 0.42) + 'px "Hahmlet", "Jua", serif';
      c.textAlign = 'center'; c.textBaseline = 'middle';
      c.fillText(def.text || '', 0, s * 0.02);
      return;
    }
    c.beginPath(); c.arc(0, 0, R, 0, Math.PI * 2);
    const g = c.createRadialGradient(-R * 0.3, -R * 0.3, R * 0.1, 0, 0, R);
    g.addColorStop(0, '#D84F40'); g.addColorStop(0.6, '#BE3227'); g.addColorStop(1, '#9C241C');
    c.fillStyle = g; c.fill();
    c.beginPath(); c.arc(0, 0, R * 0.84, 0, Math.PI * 2);
    c.strokeStyle = 'rgba(255,240,224,.88)'; c.lineWidth = s * 0.028; c.stroke();
    c.fillStyle = 'rgba(255,244,232,.97)';
    c.font = '700 ' + Math.round(s * 0.40) + 'px "Hahmlet", "Jua", serif';
    c.textAlign = 'center'; c.textBaseline = 'middle';
    c.fillText(def.text || '', 0, s * 0.02);
    const specks = [[-0.30, 0.22, 0.014], [0.30, -0.25, 0.011], [0.14, 0.34, 0.010]];
    c.fillStyle = 'rgba(255,236,218,.5)';
    specks.forEach(([px, py, pr]) => { c.beginPath(); c.arc(px * s, py * s, pr * s, 0, Math.PI * 2); c.fill(); });
  }

  /* 하트 도장 — 우표 소인처럼 동그란 장미빛 도장 안에 하트 */
  function drawHeartStampArt(c, def, W, H, mono) {
    const s = Math.min(W, H);
    const R = s * 0.43;
    c.save();
    c.rotate(-0.10);
    if (mono) {
      c.strokeStyle = C.inkDeep;
      c.lineWidth = s * 0.035; c.beginPath(); c.arc(0, 0, R, 0, Math.PI * 2); c.stroke();
      c.lineWidth = s * 0.014; c.beginPath(); c.arc(0, 0, R * 0.82, 0, Math.PI * 2); c.stroke();
      heartPath(c, 0, -R * 0.06, R * 0.42); c.lineWidth = s * 0.03; c.stroke();
      c.fillStyle = C.inkDeep;
      c.font = '700 ' + Math.round(s * 0.085) + 'px "Jua", sans-serif';
      c.textAlign = 'center'; c.textBaseline = 'middle';
      c.fillText('WITH LOVE', 0, R * 0.52);
    } else {
      const rose = '#C24A67', roseD = '#9E3350';
      c.strokeStyle = rose; c.lineWidth = s * 0.034;
      c.beginPath(); c.arc(0, 0, R, 0, Math.PI * 2); c.stroke();
      c.strokeStyle = 'rgba(194,74,103,.75)'; c.lineWidth = s * 0.013;
      c.beginPath(); c.arc(0, 0, R * 0.82, 0, Math.PI * 2); c.stroke();
      /* 작은 별 장식 */
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2 - Math.PI / 2;
        star4(c, Math.cos(a) * R * 0.91, Math.sin(a) * R * 0.91, s * 0.022, 'rgba(194,74,103,.65)');
      }
      heartPath(c, 0, -R * 0.08, R * 0.44);
      const g = c.createLinearGradient(0, -R * 0.6, 0, R * 0.5);
      g.addColorStop(0, '#EE7C9B'); g.addColorStop(1, roseD);
      c.fillStyle = g; c.fill();
      c.strokeStyle = 'rgba(255,240,245,.75)'; c.lineWidth = s * 0.012; c.stroke();
      /* 하트 하이라이트 */
      c.save(); c.globalAlpha = 0.55; c.fillStyle = '#FFFFFF';
      c.beginPath(); c.ellipse(-R * 0.20, -R * 0.24, R * 0.10, R * 0.055, -0.6, 0, Math.PI * 2); c.fill(); c.restore();
      c.fillStyle = rose; c.font = '700 ' + Math.round(s * 0.085) + 'px "Jua", sans-serif';
      c.textAlign = 'center'; c.textBaseline = 'middle';
      c.fillText('WITH LOVE', 0, R * 0.50);
    }
    c.restore();
  }

  /* 우표 — 톱니 구멍이 뚫린 우표 안에 따뜻한 커피 한 잔 */
  function drawPostStampArt(c, def, W, H, mono) {
    const w = W * 0.94, h = H * 0.94;
    const x = -w / 2, y = -h / 2;
    /* 종이 바탕 */
    rr(c, x, y, w, h, w * 0.03);
    if (mono) c.fillStyle = '#FFFFFF';
    else { const g = c.createLinearGradient(x, y, x + w, y + h); g.addColorStop(0, '#FFFDF4'); g.addColorStop(1, '#F4E6CC'); c.fillStyle = g; }
    c.fill();
    c.strokeStyle = mono ? C.inkDeep : 'rgba(150,112,54,.65)';
    c.lineWidth = w * 0.012; c.stroke();
    /* 톱니 구멍 — 오프스크린 캔버스라 투명하게 뚫을 수 있다 */
    c.save(); c.globalCompositeOperation = 'destination-out';
    const nH = 9, nV = 11, pr = w * 0.045;
    for (let i = 0; i < nH; i++) {
      const px = x + (i + 0.5) * w / nH;
      c.beginPath(); c.arc(px, y, pr, 0, Math.PI * 2); c.fill();
      c.beginPath(); c.arc(px, y + h, pr, 0, Math.PI * 2); c.fill();
    }
    for (let i = 0; i < nV; i++) {
      const py = y + (i + 0.5) * h / nV;
      c.beginPath(); c.arc(x, py, pr, 0, Math.PI * 2); c.fill();
      c.beginPath(); c.arc(x + w, py, pr, 0, Math.PI * 2); c.fill();
    }
    c.restore();
    /* 안쪽 그림 틀 */
    const m = w * 0.11;
    const ix = x + m, iy = y + m, iw = w - 2 * m, ih = h - 2 * m;
    rr(c, ix, iy, iw, ih, w * 0.02);
    if (mono) { c.fillStyle = '#FFFFFF'; c.fill(); c.strokeStyle = C.inkDeep; c.lineWidth = w * 0.016; c.stroke(); }
    else {
      const g = c.createLinearGradient(0, iy, 0, iy + ih);
      g.addColorStop(0, '#FFEBD6'); g.addColorStop(1, '#FFD3BC');
      c.fillStyle = g; c.fill(); c.strokeStyle = 'rgba(201,87,111,.55)'; c.lineWidth = w * 0.014; c.stroke();
    }
    /* 위 글씨 */
    c.textAlign = 'center'; c.textBaseline = 'middle';
    c.fillStyle = mono ? C.inkDeep : '#8A4A34';
    c.font = '500 ' + Math.round(iw * 0.20) + 'px "Bodoni Moda", "Hahmlet", serif';
    setLS(c, iw * 0.04);
    c.fillText('CAFÉ', 0, iy + ih * 0.16);
    setLS(c, 0);
    /* 커피 잔 */
    const cx = 0, cy = iy + ih * 0.56;
    const cw = iw * 0.50, chh = ih * 0.22;
    if (!mono) {
      c.fillStyle = 'rgba(255,255,255,.75)';
      c.beginPath(); c.ellipse(cx, cy + chh * 0.78, cw * 0.62, chh * 0.16, 0, 0, Math.PI * 2); c.fill();
    }
    /* 접시 */
    c.beginPath(); c.ellipse(cx, cy + chh * 0.62, cw * 0.62, chh * 0.16, 0, 0, Math.PI * 2);
    c.fillStyle = mono ? '#FFFFFF' : '#FFF7EA'; c.fill();
    c.strokeStyle = mono ? C.inkDeep : '#B98A54'; c.lineWidth = w * 0.014; c.stroke();
    /* 잔 몸통 */
    c.beginPath();
    c.moveTo(cx - cw * 0.5, cy - chh * 0.5);
    c.quadraticCurveTo(cx - cw * 0.48, cy + chh * 0.62, cx, cy + chh * 0.62);
    c.quadraticCurveTo(cx + cw * 0.48, cy + chh * 0.62, cx + cw * 0.5, cy - chh * 0.5);
    c.closePath();
    c.fillStyle = mono ? '#FFFFFF' : '#FFFDF6'; c.fill();
    c.strokeStyle = mono ? C.inkDeep : '#B98A54'; c.lineWidth = w * 0.016; c.stroke();
    /* 손잡이 */
    c.beginPath(); c.arc(cx + cw * 0.5, cy - chh * 0.06, chh * 0.26, -1.1, 1.4);
    c.strokeStyle = mono ? C.inkDeep : '#B98A54'; c.lineWidth = w * 0.022; c.stroke();
    /* 커피 */
    c.beginPath(); c.ellipse(cx, cy - chh * 0.5, cw * 0.46, chh * 0.14, 0, 0, Math.PI * 2);
    c.fillStyle = mono ? '#FFFFFF' : '#7A4A28'; c.fill();
    if (!mono) { c.strokeStyle = 'rgba(255,225,190,.9)'; c.lineWidth = w * 0.012; c.stroke(); }
    /* 김 */
    c.strokeStyle = mono ? C.inkDeep : 'rgba(160,110,70,.75)'; c.lineWidth = w * 0.014; c.lineCap = 'round';
    [-0.18, 0.02, 0.2].forEach((dx, i) => {
      const sx = cx + dx * cw, sy = cy - chh * 0.85 - i * chh * 0.04;
      c.beginPath(); c.moveTo(sx, sy);
      c.bezierCurveTo(sx - cw * 0.08, sy - chh * 0.20, sx + cw * 0.08, sy - chh * 0.36, sx, sy - chh * 0.52);
      c.stroke();
    });
    /* 아래 숫자 */
    c.fillStyle = mono ? C.inkDeep : '#8A4A34';
    c.font = '400 ' + Math.round(iw * 0.20) + 'px "Jua", sans-serif';
    c.fillText('50', 0, iy + ih * 0.90);
    /* 작은 하트 */
    heartPath(c, iw * 0.30, iy + ih * 0.86, iw * 0.075);
    c.fillStyle = mono ? '#FFFFFF' : '#D9664F'; c.fill();
    c.strokeStyle = mono ? C.inkDeep : 'rgba(160,60,40,.65)'; c.lineWidth = w * 0.010; c.stroke();
  }
  /* ══════════════════════ 🎄 크리스마스·2027 새해 연하장 스티커 그림 ══════════════════════ */
  const XC = {
    red: '#C8392E', redD: '#8E1E18', redL: '#E4604F', green: '#2F7A4F', greenD: '#1B5133', greenL: '#63A97A',
    gold: '#D9A441', goldL: '#F8E09A', goldD: '#9A6C1E', cream: '#FFF6E4',
    ice: '#5E9CCB', iceL: '#D8ECF9', brown: '#8A5A34', brownD: '#5E3B1E', orange: '#E88A3A',
    pink: '#F4B3AA', slate: '#2E2A33'
  };
  function xStar5(c, cx, cy, R, r) {
    c.beginPath();
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + i * Math.PI / 5;
      const rad = i % 2 === 0 ? R : r;
      const px = cx + Math.cos(a) * rad, py = cy + Math.sin(a) * rad;
      if (i === 0) c.moveTo(px, py); else c.lineTo(px, py);
    }
    c.closePath();
  }
  /* 몽글몽글 구름/폼폼 — 테두리는 뒤에 큰 원을 깔아 바깥 윤곽만 남긴다 */
  function xFluff(c, cx, cy, r, n, fill, stroke, lw) {
    const pos = [[cx, cy, r * 0.92]];
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2 + 0.2;
      pos.push([cx + Math.cos(a) * r * 0.72, cy + Math.sin(a) * r * 0.72, r * 0.56]);
    }
    if (stroke) {
      c.fillStyle = stroke;
      pos.forEach(([px, py, pr]) => { c.beginPath(); c.arc(px, py, pr + lw, 0, Math.PI * 2); c.fill(); });
    }
    c.fillStyle = fill;
    pos.forEach(([px, py, pr]) => { c.beginPath(); c.arc(px, py, pr, 0, Math.PI * 2); c.fill(); });
  }

  /* 산타 모자 */
  function drawSantaHatArt(c, def, W, H, mono) {
    const ink = C.inkDeep;
    const hat = () => {
      c.beginPath();
      c.moveTo(-140, 76);
      c.bezierCurveTo(-156, -8, -112, -84, -32, -120);
      c.bezierCurveTo(24, -144, 86, -136, 122, -98);
      c.bezierCurveTo(140, -78, 152, -64, 176, -54);
      c.bezierCurveTo(132, -62, 118, -20, 130, 76);
      c.closePath();
    };
    hat();
    if (mono) { c.fillStyle = '#FFFFFF'; c.fill(); c.strokeStyle = ink; c.lineWidth = 10; c.lineJoin = 'round'; c.stroke(); }
    else {
      const g = c.createLinearGradient(-140, -130, 150, 90);
      g.addColorStop(0, XC.redL); g.addColorStop(0.45, XC.red); g.addColorStop(1, XC.redD);
      c.fillStyle = g; c.fill();
      c.strokeStyle = XC.redD; c.lineWidth = 9; c.lineJoin = 'round'; c.stroke();
      c.save(); hat(); c.clip();
      c.strokeStyle = 'rgba(90,16,12,.28)'; c.lineWidth = 16; c.lineCap = 'round';
      c.beginPath(); c.moveTo(66, -128); c.quadraticCurveTo(96, -30, 96, 78); c.stroke();
      c.strokeStyle = 'rgba(255,255,255,.30)'; c.lineWidth = 12;
      c.beginPath(); c.moveTo(-118, 6); c.quadraticCurveTo(-94, -74, -26, -108); c.stroke();
      c.restore();
    }
    xFluff(c, 186, -46, 40, 9, mono ? '#FFFFFF' : '#FFF8EC', mono ? ink : '#C6D3DF', 8);
    rr(c, -176, 60, 344, 68, 34);
    if (mono) { c.fillStyle = '#FFFFFF'; c.fill(); c.strokeStyle = ink; c.lineWidth = 10; c.stroke(); }
    else {
      const g2 = c.createLinearGradient(0, 60, 0, 128);
      g2.addColorStop(0, '#FFFFFF'); g2.addColorStop(1, '#EDF1F5');
      c.fillStyle = g2; c.fill(); c.strokeStyle = '#C6D3DF'; c.lineWidth = 8; c.stroke();
    }
    c.strokeStyle = mono ? 'rgba(23,19,16,.45)' : 'rgba(150,170,190,.55)';
    c.lineWidth = 5; c.lineCap = 'round';
    for (let i = -3; i <= 3; i++) {
      c.beginPath(); c.moveTo(i * 42, 72); c.quadraticCurveTo(i * 42 + 6, 94, i * 42, 116); c.stroke();
    }
  }

  /* 크리스마스 트리 */
  function drawXmasTreeArt(c, def, W, H, mono) {
    const ink = C.inkDeep;
    const treePath = () => {
      c.beginPath();
      c.moveTo(0, -206);
      c.lineTo(88, -64); c.lineTo(56, -64);
      c.lineTo(122, 18); c.lineTo(84, 18);
      c.lineTo(160, 112); c.lineTo(-160, 112);
      c.lineTo(-84, 18); c.lineTo(-122, 18);
      c.lineTo(-56, -64); c.lineTo(-88, -64);
      c.closePath();
    };
    rr(c, -26, 106, 52, 56, 8);
    if (mono) { c.fillStyle = '#FFFFFF'; c.fill(); c.strokeStyle = ink; c.lineWidth = 9; c.stroke(); }
    else { c.fillStyle = XC.brown; c.fill(); c.strokeStyle = XC.brownD; c.lineWidth = 9; c.stroke(); }
    treePath();
    if (mono) { c.fillStyle = '#FFFFFF'; c.fill(); c.strokeStyle = ink; c.lineWidth = 10; c.lineJoin = 'round'; c.stroke(); }
    else {
      const g = c.createLinearGradient(0, -206, 0, 112);
      g.addColorStop(0, XC.greenL); g.addColorStop(0.5, XC.green); g.addColorStop(1, XC.greenD);
      c.fillStyle = g; c.fill(); c.strokeStyle = XC.greenD; c.lineWidth = 10; c.lineJoin = 'round'; c.stroke();
      c.save(); treePath(); c.clip();
      c.strokeStyle = 'rgba(255,255,255,.22)'; c.lineWidth = 10; c.lineCap = 'round';
      [[-40, -100, 20, 70], [50, -90, -10, 60], [-70, 10, 10, 50], [40, 20, 90, 50], [0, 60, -40, 110], [80, 70, 110, 100]].forEach(([x0, y0, x1, y1]) => {
        c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.stroke();
      });
      c.restore();
    }
    const orn = [[-56, -74, 17, 'red'], [52, -66, 15, 'gold'], [-18, -24, 16, 'ice'], [50, -10, 15, 'gold'], [-84, 44, 16, 'red'], [6, 34, 15, 'red'], [84, 58, 16, 'gold'], [-30, 74, 15, 'ice'], [40, 88, 14, 'red']];
    orn.forEach(([x, y, r, k]) => {
      c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2);
      if (mono) { c.fillStyle = '#FFFFFF'; c.fill(); c.strokeStyle = ink; c.lineWidth = 6; c.stroke(); return; }
      const col = k === 'red' ? [XC.redL, XC.red, XC.redD] : k === 'gold' ? ['#FFF0B8', XC.gold, XC.goldD] : ['#DFF1FD', '#7FB6E0', '#3F7BA8'];
      const gg = c.createRadialGradient(x - r * 0.35, y - r * 0.4, r * 0.15, x, y, r);
      gg.addColorStop(0, col[0]); gg.addColorStop(0.55, col[1]); gg.addColorStop(1, col[2]);
      c.fillStyle = gg; c.fill(); c.strokeStyle = 'rgba(50,30,14,.45)'; c.lineWidth = 3; c.stroke();
      c.fillStyle = 'rgba(255,255,255,.75)';
      c.beginPath(); c.arc(x - r * 0.32, y - r * 0.34, r * 0.22, 0, Math.PI * 2); c.fill();
    });
    xStar5(c, 0, -214, 46, 20);
    if (mono) { c.fillStyle = '#FFFFFF'; c.fill(); c.strokeStyle = ink; c.lineWidth = 8; c.lineJoin = 'round'; c.stroke(); }
    else {
      const gs = c.createLinearGradient(0, -260, 0, -170);
      gs.addColorStop(0, '#FFF3BE'); gs.addColorStop(0.5, XC.gold); gs.addColorStop(1, XC.goldD);
      c.fillStyle = gs; c.fill(); c.strokeStyle = XC.goldD; c.lineWidth = 8; c.lineJoin = 'round'; c.stroke();
    }
    star4(c, -128, -200, 16, mono ? ink : '#F3D27A');
    star4(c, 132, -172, 12, mono ? ink : '#F3D27A');
  }

  /* 눈꽃 */
  function drawSnowflakeArt(c, def, W, H, mono) {
    const ink = C.inkDeep;
    const col = mono ? ink : XC.ice;
    c.lineCap = 'round'; c.lineJoin = 'round';
    for (let i = 0; i < 6; i++) {
      c.save();
      c.rotate(i * Math.PI / 3);
      c.strokeStyle = col; c.lineWidth = mono ? 11 : 15;
      c.beginPath(); c.moveTo(0, 22); c.lineTo(0, -168); c.stroke();
      c.lineWidth = mono ? 9 : 12;
      [[-92, 40, -128], [-132, 26, -158]].forEach(([y, dx, ty]) => {
        c.beginPath(); c.moveTo(0, y); c.lineTo(dx, ty); c.stroke();
        c.beginPath(); c.moveTo(0, y); c.lineTo(-dx, ty); c.stroke();
      });
      c.beginPath(); c.arc(0, -168, 8, 0, Math.PI * 2); c.fillStyle = col; c.fill();
      if (!mono) {
        c.strokeStyle = 'rgba(255,255,255,.55)'; c.lineWidth = 5;
        c.beginPath(); c.moveTo(0, 6); c.lineTo(0, -150); c.stroke();
      }
      c.restore();
    }
    c.beginPath(); c.arc(0, 0, 24, 0, Math.PI * 2);
    c.fillStyle = mono ? '#FFFFFF' : '#EAF6FE'; c.fill();
    c.strokeStyle = col; c.lineWidth = mono ? 9 : 11; c.stroke();
    c.beginPath(); c.arc(0, 0, 8, 0, Math.PI * 2); c.fillStyle = col; c.fill();
    star4(c, -150, -128, 15, mono ? ink : '#9CCBE8');
    star4(c, 154, -112, 11, mono ? ink : '#9CCBE8');
  }

  /* 빨간 리본 나비 */
  function drawRibbonBowArt(c, def, W, H, mono) {
    const ink = C.inkDeep;
    const fill = () => {
      if (mono) return '#FFFFFF';
      const g = c.createLinearGradient(0, -110, 0, 150);
      g.addColorStop(0, XC.redL); g.addColorStop(0.45, XC.red); g.addColorStop(1, XC.redD);
      return g;
    };
    const stroke = mono ? ink : '#7C1B16';
    const lw = mono ? 10 : 8;
    const tail = (dir) => {
      c.beginPath();
      c.moveTo(dir * 6, 2);
      c.bezierCurveTo(dir * 26, 56, dir * 58, 104, dir * 110, 140);
      c.lineTo(dir * 66, 156);
      c.bezierCurveTo(dir * 36, 120, dir * 12, 78, -dir * 2, 28);
      c.closePath();
    };
    const loop = (dir) => {
      c.beginPath();
      c.moveTo(dir * 4, -6);
      c.bezierCurveTo(dir * 34, -88, dir * 162, -112, dir * 184, -40);
      c.bezierCurveTo(dir * 196, 22, dir * 98, 48, dir * 4, 4);
      c.closePath();
    };
    [-1, 1].forEach((d) => {
      tail(d); c.fillStyle = fill(); c.fill(); c.strokeStyle = stroke; c.lineWidth = lw; c.lineJoin = 'round'; c.stroke();
      if (!mono) {
        c.save(); tail(d); c.clip();
        c.strokeStyle = 'rgba(255,255,255,.28)'; c.lineWidth = 10; c.lineCap = 'round';
        c.beginPath(); c.moveTo(d * 16, 18); c.quadraticCurveTo(d * 44, 84, d * 88, 128); c.stroke();
        c.restore();
      }
    });
    [-1, 1].forEach((d) => {
      loop(d); c.fillStyle = fill(); c.fill(); c.strokeStyle = stroke; c.lineWidth = lw; c.lineJoin = 'round'; c.stroke();
      c.save(); loop(d); c.clip();
      if (!mono) {
        c.strokeStyle = 'rgba(255,255,255,.34)'; c.lineWidth = 14; c.lineCap = 'round';
        c.beginPath(); c.moveTo(d * 26, -18); c.quadraticCurveTo(d * 86, -76, d * 142, -62); c.stroke();
        c.strokeStyle = 'rgba(90,16,12,.30)'; c.lineWidth = 16;
        c.beginPath(); c.moveTo(d * 30, 10); c.quadraticCurveTo(d * 84, -8, d * 128, -26); c.stroke();
      } else {
        c.strokeStyle = ink; c.lineWidth = 6;
        c.beginPath(); c.moveTo(d * 60, -34); c.quadraticCurveTo(d * 110, -56, d * 156, -38); c.stroke();
      }
      c.restore();
    });
    rr(c, -32, -36, 64, 62, 21);
    c.fillStyle = fill(); c.fill(); c.strokeStyle = stroke; c.lineWidth = lw; c.stroke();
    if (!mono) {
      c.strokeStyle = 'rgba(255,255,255,.4)'; c.lineWidth = 8; c.lineCap = 'round';
      c.beginPath(); c.moveTo(-14, -22); c.quadraticCurveTo(0, -28, 14, -22); c.stroke();
    }
  }

  /* 복주머니 */
  function drawBokPouchArt(c, def, W, H, mono) {
    const ink = C.inkDeep;
    const body = () => {
      c.beginPath();
      c.moveTo(-50, -58);
      c.bezierCurveTo(-122, -30, -166, 40, -158, 104);
      c.bezierCurveTo(-150, 170, -82, 200, 0, 200);
      c.bezierCurveTo(82, 200, 150, 170, 158, 104);
      c.bezierCurveTo(166, 40, 122, -30, 50, -58);
      c.closePath();
    };
    body();
    if (mono) { c.fillStyle = '#FFFFFF'; c.fill(); c.strokeStyle = ink; c.lineWidth = 10; c.stroke(); }
    else {
      const g = c.createRadialGradient(-50, 20, 30, 0, 70, 230);
      g.addColorStop(0, XC.redL); g.addColorStop(0.55, XC.red); g.addColorStop(1, XC.redD);
      c.fillStyle = g; c.fill(); c.strokeStyle = '#7C1B16'; c.lineWidth = 9; c.stroke();
      c.save(); body(); c.clip();
      c.strokeStyle = 'rgba(255,255,255,.26)'; c.lineWidth = 16; c.lineCap = 'round';
      c.beginPath(); c.moveTo(-128, 78); c.quadraticCurveTo(-112, 12, -62, -24); c.stroke();
      c.strokeStyle = 'rgba(90,16,12,.26)'; c.lineWidth = 18;
      c.beginPath(); c.moveTo(126, 96); c.quadraticCurveTo(120, 160, 60, 182); c.stroke();
      c.restore();
    }
    for (let k = -2; k <= 2; k++) {
      c.beginPath();
      c.moveTo(k * 26 - 15, -82);
      c.quadraticCurveTo(k * 26, -118, k * 26 + 15, -82);
      c.closePath();
      c.fillStyle = mono ? '#FFFFFF' : XC.redL; c.fill();
      c.strokeStyle = mono ? ink : '#7C1B16'; c.lineWidth = 7; c.lineJoin = 'round'; c.stroke();
    }
    rr(c, -76, -96, 152, 46, 18);
    if (mono) { c.fillStyle = '#FFFFFF'; c.fill(); c.strokeStyle = ink; c.lineWidth = 8; c.stroke(); }
    else {
      const gb = c.createLinearGradient(-76, 0, 76, 0);
      gb.addColorStop(0, XC.goldD); gb.addColorStop(0.35, XC.goldL); gb.addColorStop(0.65, XC.gold); gb.addColorStop(1, XC.goldD);
      c.fillStyle = gb; c.fill(); c.strokeStyle = XC.goldD; c.lineWidth = 7; c.stroke();
      c.fillStyle = 'rgba(140,90,20,.55)';
      for (let k = -2; k <= 2; k++) { c.beginPath(); c.arc(k * 26, -73, 5, 0, Math.PI * 2); c.fill(); }
    }
    const cord = mono ? ink : XC.goldD;
    c.strokeStyle = cord; c.lineWidth = 11; c.lineCap = 'round';
    c.beginPath(); c.moveTo(52, -52); c.quadraticCurveTo(92, -44, 96, -6); c.stroke();
    c.beginPath(); c.moveTo(82, -4); c.quadraticCurveTo(84, 22, 88, 40); c.stroke();
    c.lineWidth = 8;
    for (let k = -2; k <= 2; k++) { c.beginPath(); c.moveTo(88, 38); c.lineTo(88 + k * 9, 72); c.stroke(); }
    c.save();
    c.font = '700 150px "Hahmlet", "Jua", serif';
    c.textAlign = 'center'; c.textBaseline = 'middle';
    if (mono) { c.fillStyle = ink; c.fillText('복', 0, 66); }
    else {
      const gt = c.createLinearGradient(0, -10, 0, 150);
      gt.addColorStop(0, '#FFF4C4'); gt.addColorStop(0.5, '#F5D27A'); gt.addColorStop(1, '#D9A441');
      c.lineJoin = 'round';
      c.strokeStyle = 'rgba(110,64,10,.85)'; c.lineWidth = 12; c.strokeText('복', 0, 66);
      c.fillStyle = gt; c.fillText('복', 0, 66);
    }
    c.restore();
    star4(c, -98, 140, 15, mono ? ink : '#F8E09A');
    star4(c, 104, 164, 11, mono ? ink : '#F8E09A');
  }

  /* 2027 정미년(붉은 양) 뱃지 */
  function drawSheepBadgeArt(c, def, W, H, mono) {
    const ink = C.inkDeep;
    c.beginPath(); c.arc(0, 0, 196, 0, Math.PI * 2);
    if (mono) { c.fillStyle = '#FFFFFF'; c.fill(); c.strokeStyle = ink; c.lineWidth = 10; c.stroke(); }
    else {
      const go = c.createLinearGradient(-140, -180, 140, 180);
      go.addColorStop(0, '#E4604F'); go.addColorStop(0.5, XC.red); go.addColorStop(1, XC.redD);
      c.fillStyle = go; c.fill(); c.strokeStyle = '#7C1B16'; c.lineWidth = 8; c.stroke();
    }
    c.beginPath(); c.arc(0, 0, 174, 0, Math.PI * 2);
    if (mono) { c.fillStyle = '#FFFFFF'; c.fill(); c.strokeStyle = ink; c.lineWidth = 6; c.stroke(); }
    else {
      const gi = c.createRadialGradient(0, -40, 20, 0, 0, 180);
      gi.addColorStop(0, '#FFFDF4'); gi.addColorStop(1, '#F7E3BD');
      c.fillStyle = gi; c.fill(); c.strokeStyle = XC.gold; c.lineWidth = 7; c.stroke();
    }
    c.beginPath(); c.arc(0, 0, 158, 0, Math.PI * 2);
    c.setLineDash([3, 12]); c.strokeStyle = mono ? ink : 'rgba(195,154,78,.85)'; c.lineWidth = 4; c.stroke(); c.setLineDash([]);
    c.textAlign = 'center'; c.textBaseline = 'middle';
    c.fillStyle = mono ? ink : '#8A5A1A';
    c.font = '700 36px "Hahmlet", "Jua", serif';
    setLS(c, 4); c.fillText('정미년', 0, -122); setLS(c, 0);
    xFluff(c, 0, -34, 52, 9, '#FFFFFF', mono ? ink : '#B79876', 6);
    c.save();
    c.translate(0, -2);
    [-1, 1].forEach((d) => {
      c.beginPath(); c.ellipse(d * 44, -2, 18, 10, d * 0.35, 0, Math.PI * 2);
      c.fillStyle = mono ? '#FFFFFF' : '#F3CBB0'; c.fill(); c.strokeStyle = mono ? ink : '#A97A58'; c.lineWidth = 5; c.stroke();
    });
    c.beginPath(); c.ellipse(0, 2, 35, 31, 0, 0, Math.PI * 2);
    if (mono) { c.fillStyle = '#FFFFFF'; c.fill(); c.strokeStyle = ink; c.lineWidth = 6; c.stroke(); }
    else { c.fillStyle = '#F9DEC8'; c.fill(); c.strokeStyle = '#A97A58'; c.lineWidth = 5; c.stroke(); }
    xFluff(c, 0, -24, 17, 5, '#FFFFFF', mono ? ink : '#B79876', 4);
    c.fillStyle = mono ? ink : '#3A2719';
    c.beginPath(); c.arc(-13, 4, 4.5, 0, Math.PI * 2); c.fill();
    c.beginPath(); c.arc(13, 4, 4.5, 0, Math.PI * 2); c.fill();
    if (!mono) {
      c.fillStyle = 'rgba(240,140,130,.55)';
      c.beginPath(); c.ellipse(-22, 15, 7, 4, 0, 0, Math.PI * 2); c.fill();
      c.beginPath(); c.ellipse(22, 15, 7, 4, 0, 0, Math.PI * 2); c.fill();
      c.fillStyle = '#C56B5E';
      c.beginPath(); c.ellipse(0, 15, 5, 3.5, 0, 0, Math.PI * 2); c.fill();
      c.strokeStyle = '#8A5A48'; c.lineWidth = 2.6; c.lineCap = 'round';
      c.beginPath(); c.moveTo(0, 18); c.quadraticCurveTo(-4, 24, -9, 21); c.stroke();
      c.beginPath(); c.moveTo(0, 18); c.quadraticCurveTo(4, 24, 9, 21); c.stroke();
    }
    c.restore();
    c.fillStyle = mono ? ink : XC.redD;
    c.font = '400 66px "Jua", "Hahmlet", sans-serif';
    setLS(c, 2); c.fillText('2027', 0, 96); setLS(c, 0);
    c.fillStyle = mono ? ink : '#8A5A1A';
    c.font = '600 20px "Hahmlet", "Jua", serif';
    c.fillText('붉은 양의 해', 0, 143);
    star4(c, -100, -92, 11, mono ? ink : XC.gold);
    star4(c, 100, -92, 11, mono ? ink : XC.gold);
  }

  /* 금빛 종 */
  function drawBellArt(c, def, W, H, mono) {
    const ink = C.inkDeep;
    c.beginPath(); c.arc(0, -136, 18, 0, Math.PI * 2);
    c.strokeStyle = mono ? ink : XC.goldD; c.lineWidth = 12; c.stroke();
    const bell = () => {
      c.beginPath();
      c.moveTo(-38, -108);
      c.quadraticCurveTo(0, -130, 38, -108);
      c.bezierCurveTo(112, -90, 138, -12, 148, 62);
      c.quadraticCurveTo(158, 86, 188, 100);
      c.lineTo(-188, 100);
      c.quadraticCurveTo(-158, 86, -148, 62);
      c.bezierCurveTo(-138, -12, -112, -90, -38, -108);
      c.closePath();
    };
    bell();
    if (mono) { c.fillStyle = '#FFFFFF'; c.fill(); c.strokeStyle = ink; c.lineWidth = 10; c.stroke(); }
    else {
      const g = c.createLinearGradient(-170, 0, 170, 0);
      g.addColorStop(0, '#B27E24'); g.addColorStop(0.28, '#F7DE96'); g.addColorStop(0.5, '#FFF2C4'); g.addColorStop(0.72, '#E3B44B'); g.addColorStop(1, '#A3721F');
      c.fillStyle = g; c.fill(); c.strokeStyle = '#8A6018'; c.lineWidth = 9; c.stroke();
      c.save(); bell(); c.clip();
      c.strokeStyle = 'rgba(255,255,255,.5)'; c.lineWidth = 18; c.lineCap = 'round';
      c.beginPath(); c.moveTo(-96, 40); c.quadraticCurveTo(-86, -64, -30, -96); c.stroke();
      c.strokeStyle = 'rgba(120,76,14,.25)'; c.lineWidth = 20;
      c.beginPath(); c.moveTo(104, 74); c.quadraticCurveTo(110, -20, 62, -84); c.stroke();
      c.restore();
    }
    rr(c, -196, 94, 392, 42, 21);
    if (mono) { c.fillStyle = '#FFFFFF'; c.fill(); c.strokeStyle = ink; c.lineWidth = 9; c.stroke(); }
    else {
      const g2 = c.createLinearGradient(-190, 0, 190, 0);
      g2.addColorStop(0, '#A3721F'); g2.addColorStop(0.3, '#F0CE7E'); g2.addColorStop(0.6, '#D9A441'); g2.addColorStop(1, '#96681A');
      c.fillStyle = g2; c.fill(); c.strokeStyle = '#8A6018'; c.lineWidth = 8; c.stroke();
    }
    c.beginPath(); c.arc(0, 150, 32, 0, Math.PI * 2);
    if (mono) { c.fillStyle = '#FFFFFF'; c.fill(); c.strokeStyle = ink; c.lineWidth = 9; c.stroke(); }
    else {
      const g3 = c.createRadialGradient(-10, 140, 4, 0, 150, 34);
      g3.addColorStop(0, '#F7DE96'); g3.addColorStop(1, XC.goldD);
      c.fillStyle = g3; c.fill(); c.strokeStyle = '#8A6018'; c.lineWidth = 7; c.stroke();
    }
    [-1, 1].forEach((d) => {
      c.save(); c.translate(d * 30, -136); c.rotate(d * 0.55);
      c.beginPath(); c.ellipse(0, 0, 34, 17, 0, 0, Math.PI * 2);
      c.fillStyle = mono ? '#FFFFFF' : XC.red; c.fill(); c.strokeStyle = mono ? ink : '#7C1B16'; c.lineWidth = 7; c.stroke();
      c.restore();
    });
    c.beginPath(); c.arc(0, -128, 14, 0, Math.PI * 2);
    c.fillStyle = mono ? '#FFFFFF' : XC.redL; c.fill(); c.strokeStyle = mono ? ink : '#7C1B16'; c.lineWidth = 7; c.stroke();
    const holly = (rot, x, y) => {
      c.save(); c.translate(x, y); c.rotate(rot);
      c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(34, -26, 78, 0); c.quadraticCurveTo(34, 26, 0, 0); c.closePath();
      c.fillStyle = mono ? '#FFFFFF' : XC.green; c.fill(); c.strokeStyle = mono ? ink : XC.greenD; c.lineWidth = 6; c.stroke();
      c.restore();
    };
    holly(-0.55, -176, 92); holly(-0.15, -176, 118);
    [[-166, 142], [-146, 152], [-172, 160]].forEach(([x, y]) => {
      c.beginPath(); c.arc(x, y, 12, 0, Math.PI * 2);
      c.fillStyle = mono ? '#FFFFFF' : XC.red; c.fill(); c.strokeStyle = mono ? ink : '#7C1B16'; c.lineWidth = 5; c.stroke();
    });
    star4(c, 150, -110, 14, mono ? ink : '#F8E09A');
    star4(c, -156, -60, 10, mono ? ink : '#F8E09A');
  }

  /* 산타 양말 */
  function drawStockingArt(c, def, W, H, mono) {
    const ink = C.inkDeep;
    const body = () => {
      c.beginPath();
      c.moveTo(-72, -140);
      c.lineTo(74, -140);
      c.lineTo(74, 24);
      c.bezierCurveTo(128, 2, 190, 44, 184, 100);
      c.bezierCurveTo(176, 154, 96, 168, 34, 160);
      c.bezierCurveTo(-34, 152, -76, 122, -72, 68);
      c.closePath();
    };
    body();
    if (mono) { c.fillStyle = '#FFFFFF'; c.fill(); c.strokeStyle = ink; c.lineWidth = 10; c.lineJoin = 'round'; c.stroke(); }
    else {
      const g = c.createLinearGradient(-80, -140, 160, 160);
      g.addColorStop(0, XC.redL); g.addColorStop(0.5, XC.red); g.addColorStop(1, XC.redD);
      c.fillStyle = g; c.fill(); c.strokeStyle = '#7C1B16'; c.lineWidth = 9; c.lineJoin = 'round'; c.stroke();
      c.save(); body(); c.clip();
      c.fillStyle = 'rgba(90,16,12,.22)';
      c.beginPath(); c.ellipse(-50, 132, 90, 44, -0.35, 0, Math.PI * 2); c.fill();
      c.fillStyle = '#FFF8EC';
      c.beginPath(); c.moveTo(98, 26); c.bezierCurveTo(126, 66, 130, 122, 112, 170); c.lineTo(210, 170); c.lineTo(210, 16); c.closePath(); c.fill();
      c.strokeStyle = 'rgba(200,57,46,.35)'; c.lineWidth = 5; c.restore();
    }
    if (!mono) {
      c.save(); body(); c.clip();
      c.fillStyle = 'rgba(255,255,255,.16)'; c.fillRect(-72, -140, 26, 260);
      c.restore();
    }
    rr(c, -88, -196, 176, 64, 28);
    if (mono) { c.fillStyle = '#FFFFFF'; c.fill(); c.strokeStyle = ink; c.lineWidth = 10; c.stroke(); }
    else {
      const gc = c.createLinearGradient(0, -196, 0, -132);
      gc.addColorStop(0, '#FFFFFF'); gc.addColorStop(1, '#ECF1F6');
      c.fillStyle = gc; c.fill(); c.strokeStyle = '#C3D0DC'; c.lineWidth = 8; c.stroke();
    }
    c.strokeStyle = mono ? 'rgba(23,19,16,.4)' : 'rgba(150,170,190,.6)'; c.lineWidth = 5; c.lineCap = 'round';
    for (let i = -2; i <= 2; i++) { c.beginPath(); c.moveTo(i * 30, -186); c.quadraticCurveTo(i * 30 + 5, -164, i * 30, -142); c.stroke(); }
    c.beginPath(); c.arc(0, -210, 13, 0, Math.PI * 2);
    c.strokeStyle = mono ? ink : XC.goldD; c.lineWidth = 9; c.stroke();
    xStar5(c, 2, -18, 30, 13);
    c.fillStyle = mono ? '#FFFFFF' : XC.goldL; c.fill(); c.strokeStyle = mono ? ink : XC.goldD; c.lineWidth = 6; c.lineJoin = 'round'; c.stroke();
    if (!mono) {
      c.fillStyle = 'rgba(255,255,255,.85)';
      [[-36, -100, 6], [32, -106, 5], [-18, 52, 5], [34, 96, 4], [-42, 50, 4]].forEach(([x, y, r]) => { c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.fill(); });
    }
  }

  /* 눈사람 */
  function drawSnowmanArt(c, def, W, H, mono) {
    const ink = C.inkDeep;
    const ball = (cx, cy, r) => {
      c.beginPath(); c.arc(cx, cy, r, 0, Math.PI * 2);
      if (mono) { c.fillStyle = '#FFFFFF'; c.fill(); c.strokeStyle = ink; c.lineWidth = 9; c.stroke(); return; }
      const g = c.createRadialGradient(cx - r * 0.35, cy - r * 0.4, r * 0.15, cx, cy, r);
      g.addColorStop(0, '#FFFFFF'); g.addColorStop(0.72, '#F4F9FD'); g.addColorStop(1, '#CFE0EE');
      c.fillStyle = g; c.fill(); c.strokeStyle = '#8FA7BD'; c.lineWidth = 8; c.stroke();
    };
    c.strokeStyle = mono ? ink : XC.brown; c.lineWidth = 10; c.lineCap = 'round'; c.lineJoin = 'round';
    [-1, 1].forEach((d) => {
      c.beginPath(); c.moveTo(d * 60, -44); c.lineTo(d * 140, -96); c.stroke();
      c.beginPath(); c.moveTo(d * 118, -82); c.lineTo(d * 138, -126); c.stroke();
      c.beginPath(); c.moveTo(d * 114, -80); c.lineTo(d * 156, -72); c.stroke();
    });
    ball(0, 92, 100);
    ball(0, -30, 76);
    rr(c, -70, -98, 140, 34, 16);
    c.fillStyle = mono ? '#FFFFFF' : XC.red; c.fill(); c.strokeStyle = mono ? ink : '#7C1B16'; c.lineWidth = 7; c.stroke();
    if (!mono) { c.fillStyle = 'rgba(255,240,190,.85)'; [-46, -14, 18, 46].forEach((x) => c.fillRect(x, -93, 8, 24)); }
    else { c.strokeStyle = ink; c.lineWidth = 4; [-30, 0, 30].forEach((x) => { c.beginPath(); c.moveTo(x, -96); c.lineTo(x, -66); c.stroke(); }); }
    c.save(); c.translate(-52, -68); c.rotate(0.16);
    rr(c, -18, 0, 36, 92, 12);
    c.fillStyle = mono ? '#FFFFFF' : XC.redD; c.fill(); c.strokeStyle = mono ? ink : '#7C1B16'; c.lineWidth = 7; c.stroke();
    if (!mono) { c.fillStyle = 'rgba(255,240,190,.8)'; c.fillRect(-16, 70, 32, 8); }
    c.restore();
    ball(0, -136, 56);
    [0, 1, 2].forEach((i) => {
      c.beginPath(); c.arc(0, 6 + i * 28, 9, 0, Math.PI * 2);
      c.fillStyle = mono ? ink : '#33303A'; c.fill();
      if (!mono) { c.fillStyle = 'rgba(255,255,255,.5)'; c.beginPath(); c.arc(-3, 3 + i * 28, 3, 0, Math.PI * 2); c.fill(); }
    });
    c.fillStyle = mono ? ink : '#2B2730';
    [[-20, -148], [20, -148]].forEach(([x, y]) => { c.beginPath(); c.arc(x, y, 6.5, 0, Math.PI * 2); c.fill(); });
    if (!mono) { c.fillStyle = 'rgba(255,255,255,.85)'; c.beginPath(); c.arc(-22, -150, 2.2, 0, Math.PI * 2); c.fill(); c.beginPath(); c.arc(18, -150, 2.2, 0, Math.PI * 2); c.fill(); }
    c.beginPath(); c.moveTo(2, -140); c.lineTo(56, -128); c.lineTo(4, -122); c.closePath();
    c.fillStyle = mono ? '#FFFFFF' : XC.orange; c.fill(); c.strokeStyle = mono ? ink : '#B65E1C'; c.lineWidth = 5; c.lineJoin = 'round'; c.stroke();
    [[-22, -112], [-10, -105], [2, -103], [14, -105], [26, -112]].forEach(([x, y]) => {
      c.beginPath(); c.arc(x, y, 3, 0, Math.PI * 2); c.fillStyle = mono ? ink : '#3A3540'; c.fill();
    });
    if (!mono) {
      c.fillStyle = 'rgba(240,150,140,.5)';
      c.beginPath(); c.ellipse(-32, -126, 9, 5, 0, 0, Math.PI * 2); c.fill();
      c.beginPath(); c.ellipse(34, -126, 9, 5, 0, 0, Math.PI * 2); c.fill();
    }
    rr(c, -50, -244, 100, 50, 8);
    c.fillStyle = mono ? '#FFFFFF' : XC.slate; c.fill(); c.strokeStyle = mono ? ink : '#15131A'; c.lineWidth = 8; c.stroke();
    rr(c, -78, -202, 156, 18, 9);
    c.fillStyle = mono ? '#FFFFFF' : XC.slate; c.fill(); c.strokeStyle = mono ? ink : '#15131A'; c.lineWidth = 8; c.stroke();
    rr(c, -50, -210, 100, 16, 4);
    c.fillStyle = mono ? '#FFFFFF' : XC.red; c.fill(); c.strokeStyle = mono ? ink : '#7C1B16'; c.lineWidth = 5; c.stroke();
    star4(c, -150, -160, 14, mono ? ink : '#9CCBE8');
    star4(c, 156, -36, 12, mono ? ink : '#9CCBE8');
    star4(c, -120, 150, 10, mono ? ink : '#9CCBE8');
  }

  /* 선물 상자 */
  function drawGiftBoxArt(c, def, W, H, mono) {
    const ink = C.inkDeep;
    const sc = mono ? ink : '#7C1B16';
    const boxFill = () => {
      if (mono) return '#FFFFFF';
      const g = c.createLinearGradient(-130, 0, 130, 0);
      g.addColorStop(0, XC.redD); g.addColorStop(0.35, XC.red); g.addColorStop(0.7, XC.redL); g.addColorStop(1, XC.red);
      return g;
    };
    const gf = (x0, y0, x1, y1) => {
      if (mono) return '#FFFFFF';
      const g = c.createLinearGradient(x0, y0, x1, y1);
      g.addColorStop(0, XC.goldD); g.addColorStop(0.4, XC.goldL); g.addColorStop(0.7, XC.gold); g.addColorStop(1, XC.goldD);
      return g;
    };
    rr(c, -128, -8, 256, 180, 16); c.fillStyle = boxFill(); c.fill(); c.strokeStyle = sc; c.lineWidth = 9; c.stroke();
    rr(c, -146, -58, 292, 58, 14); c.fillStyle = mono ? '#FFFFFF' : XC.redD; c.fill(); c.strokeStyle = sc; c.lineWidth = 9; c.stroke();
    if (!mono) {
      c.save(); rr(c, -128, -8, 256, 180, 16); c.clip();
      c.fillStyle = 'rgba(255,255,255,.16)'; c.fillRect(-128, -8, 34, 180);
      c.restore();
    }
    rr(c, -24, -58, 48, 230, 4); c.fillStyle = gf(-24, 0, 24, 0); c.fill(); c.strokeStyle = mono ? ink : XC.goldD; c.lineWidth = 6; c.stroke();
    rr(c, -146, 16, 292, 34, 4); c.fillStyle = gf(0, 16, 0, 50); c.fill(); c.strokeStyle = mono ? ink : XC.goldD; c.lineWidth = 6; c.stroke();
    [-1, 1].forEach((d) => {
      c.save(); c.translate(d * 44, -86); c.rotate(d * 0.42);
      c.beginPath(); c.ellipse(0, 0, 52, 26, 0, 0, Math.PI * 2);
      c.fillStyle = gf(-50, -26, 50, 26); c.fill(); c.strokeStyle = mono ? ink : XC.goldD; c.lineWidth = 7; c.stroke();
      c.restore();
    });
    c.beginPath(); c.arc(0, -84, 20, 0, Math.PI * 2);
    c.fillStyle = gf(-20, -104, 20, -64); c.fill(); c.strokeStyle = mono ? ink : XC.goldD; c.lineWidth = 7; c.stroke();
    star4(c, -100, -120, 14, mono ? ink : '#F8E09A');
    star4(c, 110, -128, 10, mono ? ink : '#F8E09A');
    star4(c, 98, 140, 12, mono ? ink : '#F8E09A');
  }

  /* 캔디 케인 */
  function drawCandyCaneArt(c, def, W, H, mono) {
    const ink = C.inkDeep;
    const pts = [];
    const oy = -56;
    for (let y = 216; y >= -40; y -= 4) pts.push([-62, y + oy]);
    for (let a = Math.PI; a >= 0; a -= 0.05) pts.push([Math.cos(a) * 62, -40 + oy - Math.sin(a) * 62]);
    for (let y = -36; y <= 14; y += 4) pts.push([62, y + oy]);
    const path = () => {
      c.beginPath();
      c.moveTo(pts[0][0], pts[0][1]);
      for (let i = 1; i < pts.length; i++) c.lineTo(pts[i][0], pts[i][1]);
    };
    c.lineCap = 'round'; c.lineJoin = 'round';
    path(); c.strokeStyle = mono ? ink : '#8E211C'; c.lineWidth = mono ? 54 : 58; c.stroke();
    path(); c.strokeStyle = '#FFFDF6'; c.lineWidth = mono ? 40 : 44; c.stroke();
    const cum = [0];
    for (let i = 1; i < pts.length; i++) cum.push(cum[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
    const total = cum[cum.length - 1];
    const ptAt = (s) => {
      let i = 1;
      while (i < pts.length - 1 && cum[i] < s) i++;
      const a = pts[i - 1], b = pts[i];
      const d = cum[i] - cum[i - 1] || 1;
      const t = Math.max(0, Math.min(1, (s - cum[i - 1]) / d));
      return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
    };
    const seg = (s0, s1) => {
      c.beginPath();
      const p0 = ptAt(s0); c.moveTo(p0[0], p0[1]);
      for (let i = 0; i < pts.length; i++) { if (cum[i] > s0 && cum[i] < s1) c.lineTo(pts[i][0], pts[i][1]); }
      const p1 = ptAt(s1); c.lineTo(p1[0], p1[1]);
      c.stroke();
    };
    c.strokeStyle = mono ? ink : XC.red; c.lineWidth = mono ? 40 : 44; c.lineCap = 'butt';
    for (let s0 = 26; s0 < total - 28; s0 += 72) seg(s0, Math.min(total - 26, s0 + 34));
    if (!mono) {
      c.strokeStyle = 'rgba(255,255,255,.65)'; c.lineWidth = 8; c.lineCap = 'round';
      c.beginPath(); c.moveTo(-74, 150); c.lineTo(-74, -22); c.stroke();
    }
    star4(c, 128, -140, 14, mono ? ink : '#F3D27A');
    star4(c, -126, 140, 10, mono ? ink : '#F3D27A');
  }

  /* 황금 별 */
  function drawGoldStarArt(c, def, W, H, mono) {
    const ink = C.inkDeep;
    xStar5(c, 0, 4, 172, 74);
    if (mono) { c.fillStyle = '#FFFFFF'; c.fill(); c.strokeStyle = ink; c.lineWidth = 11; c.lineJoin = 'round'; c.stroke(); }
    else {
      const g = c.createLinearGradient(-120, -170, 120, 170);
      g.addColorStop(0, '#FFF3BE'); g.addColorStop(0.45, XC.gold); g.addColorStop(1, XC.goldD);
      c.fillStyle = g; c.fill(); c.strokeStyle = XC.goldD; c.lineWidth = 10; c.lineJoin = 'round'; c.stroke();
      xStar5(c, 0, 4, 116, 50); c.strokeStyle = 'rgba(255,255,255,.55)'; c.lineWidth = 7; c.stroke();
      c.fillStyle = 'rgba(255,255,255,.6)';
      c.beginPath(); c.ellipse(-30, -50, 26, 14, -0.5, 0, Math.PI * 2); c.fill();
    }
    star4(c, -156, -126, 26, mono ? ink : '#F8E09A');
    star4(c, 150, -104, 19, mono ? ink : '#F8E09A');
    star4(c, 136, 146, 15, mono ? ink : '#F8E09A');
    star4(c, -146, 132, 12, mono ? ink : '#F8E09A');
    [[-170, 30, 6], [168, 40, 5], [40, -176, 5]].forEach(([x, y, r]) => {
      c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.fillStyle = mono ? ink : '#F8E09A'; c.fill();
    });
  }

  function stkRatio(type) {
    const s = STK[type];
    if (!s) return 1.3;
    return state.mode === 'mono' ? s.lr : s.cr;
  }

  /* ══════════════════════ 흑백 색칠 도안 변환 ══════════════════════ */
  function boxBlur(src, w, h, r) {
    const tmp = new Float32Array(w * h);
    const out = new Float32Array(w * h);
    const win = r * 2 + 1;
    for (let y = 0; y < h; y++) {
      const o = y * w;
      let sum = 0;
      for (let k = -r; k <= r; k++) sum += src[o + Math.min(w - 1, Math.max(0, k))];
      for (let x = 0; x < w; x++) {
        tmp[o + x] = sum / win;
        const add = o + Math.min(w - 1, x + r + 1);
        const sub = o + Math.max(0, x - r);
        sum += src[add] - src[sub];
      }
    }
    for (let x = 0; x < w; x++) {
      let sum = 0;
      for (let k = -r; k <= r; k++) sum += tmp[Math.min(h - 1, Math.max(0, k)) * w + x];
      for (let y = 0; y < h; y++) {
        out[y * w + x] = sum / win;
        const add = Math.min(h - 1, y + r + 1) * w + x;
        const sub = Math.max(0, y - r) * w + x;
        sum += tmp[add] - tmp[sub];
      }
    }
    return out;
  }

  function toLineArt(c, w, h, lineMode) {
    let data;
    try { data = c.getImageData(0, 0, w, h); } catch (e) { return false; }
    const px = data.data, n = w * h;
    const g = new Float32Array(n);
    for (let i = 0, j = 0; i < n; i++, j += 4) {
      g[i] = 0.299 * px[j] + 0.587 * px[j + 1] + 0.114 * px[j + 2];
    }
    if (lineMode) {
      for (let i = 0, j = 0; i < n; i++, j += 4) {
        let a = g[i] * 1.05;
        if (a > 240) a = 255;
        px[j] = a; px[j + 1] = a * 0.998; px[j + 2] = a * 0.982;
      }
    } else {
      const b = boxBlur(g, w, h, 6);
      for (let i = 0, j = 0; i < n; i++, j += 4) {
        let a = (g[i] * 255) / Math.max(b[i], 14);
        if (a > 255) a = 255;
        a = (a - 34) * 1.18 + 34;
        if (a < 0) a = 0; else if (a > 255) a = 255;
        /* 옅은 수채화에서도 선이 또렷하게 보이도록 어둡게 기울기 */
        a = 255 * Math.pow(a / 255, 1.9);
        a = (a - 20) * 1.25;
        if (a < 0) a = 0; else if (a > 238) a = 255;
        px[j] = a; px[j + 1] = a * 0.997; px[j + 2] = a * 0.976;
      }
    }
    c.putImageData(data, 0, 0);
    return true;
  }

  const monoCache = new Map();
  function monoBg(def) {
    if (monoCache.has(def.id)) return monoCache.get(def.id);
    const im = imgs[def.id];
    const c = document.createElement('canvas');
    c.width = DOC_W; c.height = DOC_H;
    const x = c.getContext('2d');
    x.fillStyle = '#FFFDF8'; x.fillRect(0, 0, DOC_W, DOC_H);
    const r = im ? coverRect(im.width, im.height, DOC_W, DOC_H) : null;
    if (im) x.drawImage(im, r.x, r.y, r.w, r.h);
    const ok = !im || toLineArt(x, DOC_W, DOC_H, !!def.line);
    if (!ok) {
      x.clearRect(0, 0, DOC_W, DOC_H);
      x.fillStyle = '#FFFDF8'; x.fillRect(0, 0, DOC_W, DOC_H);
      try {
        x.filter = def.line ? 'grayscale(1) contrast(1.06)' : 'grayscale(1) contrast(1.85) brightness(1.05)';
        x.drawImage(im, r.x, r.y, r.w, r.h);
        x.filter = 'none';
      } catch (e) { }
    }
    monoCache.set(def.id, c);
    return c;
  }

  const photoMonoCache = new Map();
  const photoStore = new Map();
  function photoImg(it) {
    if (photoStore.has(it.id)) return photoStore.get(it.id);
    if (!it.src) return null;
    const im = new Image();
    im.onload = () => schedule();
    im.src = it.src;
    photoStore.set(it.id, im);
    return im;
  }
  function photoMono(it) {
    if (photoMonoCache.has(it.id)) return photoMonoCache.get(it.id);
    const im = photoImg(it);
    if (!im || !im.width) return null;
    const S = 560;
    const c = document.createElement('canvas');
    c.width = S; c.height = S;
    const x = c.getContext('2d');
    x.fillStyle = '#FFFDF8'; x.fillRect(0, 0, S, S);
    const r = coverRect(im.width, im.height, S, S);
    x.drawImage(im, r.x, r.y, r.w, r.h);
    if (!toLineArt(x, S, S, false)) {
      x.clearRect(0, 0, S, S);
      x.fillStyle = '#FFFDF8'; x.fillRect(0, 0, S, S);
      try {
        x.filter = 'grayscale(1) contrast(1.85) brightness(1.05)';
        x.drawImage(im, r.x, r.y, r.w, r.h);
        x.filter = 'none';
      } catch (e) { }
    }
    photoMonoCache.set(it.id, c);
    return c;
  }

  /* ══════════════════════ 항목 레이아웃 ══════════════════════ */
  let uid = 1;
  function newId() { return 'i' + (uid++) + Date.now().toString(36).slice(-3); }

  function frameAspect(f) {
    if (f === 'gold') return 1.24;
    if (f === 'polaroid') return 1.25;
    if (f === 'postcard') return 1.12;
    if (f === 'heart') return 0.68;
    return 1.24;
  }

  function tagFont(style, fs) {
    if (style === 'script') return { css: '"Nanum Brush Script", "Nanum Pen", cursive', weight: 400, size: fs * 1.34, ls: fs * 0.01 };
    if (style === 'magazine') return { css: '"Pretendard", "Hahmlet", sans-serif', weight: 700, size: fs * 0.82, ls: fs * 0.09 };
    return { css: '"Hahmlet", serif', weight: 600, size: fs, ls: fs * 0.02 };
  }

  function tagLayout(it) {
    const fs = it.fs || 44;
    const style = it.style || 'ribbon';
    const f = tagFont(style, fs);
    mctx.save();
    mctx.font = f.weight + ' ' + f.size + 'px ' + f.css;
    setLS(mctx, f.ls);
    const tw = Math.max(mctx.measureText(it.text || '').width, 8);
    mctx.restore();
    if (style === 'script') {
      return { fs, style, font: f, tw, w: tw + fs * 0.7, h: fs * 1.72, notch: 0, padX: 0 };
    }
    if (style === 'magazine') {
      const padX = fs * 0.62, lead = fs * 0.52;
      return { fs, style, font: f, tw, w: tw + padX * 2 + lead, h: fs * 1.72, notch: 0, padX, lead };
    }
    const notch = fs * 0.52, padX = fs * 0.92;
    return { fs, style, font: f, tw, w: tw + padX * 2 + notch * 2, h: fs * 1.7, notch, padX };
  }

  function itemBox(it) {
    if (it.kind === 'tag') { const m = tagLayout(it); return { w: m.w, h: m.h }; }
    if (it.kind === 'photo') return { w: it.w, h: it.w * frameAspect(it.frame) };
    if (it.kind === 'sticker') return { w: it.w, h: it.w * stkRatio(it.type) };
    return { w: it.w, h: it.w };
  }

  /* ══════════════════════ 항목 그리기 ══════════════════════ */
  function drawItem(c, it) {
    c.save();
    c.translate(it.x * DOC_W, it.y * DOC_H);
    c.rotate(it.rot || 0);
    if (it.kind === 'sticker') drawSticker(c, it);
    else if (it.kind === 'photo') drawPhoto(c, it);
    else if (it.kind === 'tag') drawTag(c, it);
    c.restore();
  }

  function drawSticker(c, it) {
    const s = STK[it.type];
    if (!s) return;
    const mono = state.mode === 'mono';
    if (s.builtin) {
      const bc = builtinCanvas(it.type, mono);
      if (!bc) return;
      const h = it.w * (s.cr || 1);
      if (!mono) {
        c.save();
        c.shadowColor = 'rgba(48,28,12,.36)';
        c.shadowBlur = Math.max(10, it.w * 0.075);
        c.shadowOffsetY = Math.max(5, it.w * 0.04);
        c.drawImage(bc, -it.w / 2, -h / 2, it.w, h);
        c.restore();
      } else {
        c.drawImage(bc, -it.w / 2, -h / 2, it.w, h);
      }
      return;
    }
    if (mono) {
      const im = s.l;
      if (!im) return;
      const h = it.w * s.lr;
      c.drawImage(im, -it.w / 2, -h / 2, it.w, h);
      return;
    }
    const im = s.backed || s.c;
    if (!im) return;
    const h = it.w * s.cr;
    c.save();
    c.shadowColor = 'rgba(48,28,12,.40)';
    c.shadowBlur = Math.max(10, it.w * 0.085);
    c.shadowOffsetY = Math.max(5, it.w * 0.045);
    c.drawImage(im, -it.w / 2, -h / 2, it.w, h);
    c.restore();
  }

  /* ── 사진 ── */
  function drawPhoto(c, it) {
    const src = state.mode === 'mono' ? photoMono(it) : photoImg(it);
    const w = it.w;
    const has = !!(src && src.width);
    if (it.frame === 'polaroid') return drawPolaroid(c, it, has ? src : null, w);
    if (it.frame === 'postcard') return drawPostcard(c, it, has ? src : null, w);
    if (it.frame === 'heart') return drawHeartFrame(c, it, has ? src : null, w);
    return drawGoldFrame(c, it, has ? src : null, w);
  }
  function drawPhotoCover(c, src, x, y, pw, ph) {
    if (!src || !src.width) return;
    c.save();
    c.beginPath(); c.rect(x, y, pw, ph); c.clip();
    const r = coverRect(src.width, src.height, pw, ph);
    c.drawImage(src, x + r.x, y + r.y, r.w, r.h);
    c.restore();
  }
  /* 빈 액자 자리 — 사진을 올리면 그 자리에 들어간다 */
  function drawPhotoPlaceholder(c, x, y, pw, ph, mono) {
    c.save();
    if (!mono) {
      const g = c.createLinearGradient(x, y, x + pw, y + ph);
      g.addColorStop(0, '#FFF9EC'); g.addColorStop(1, '#F1E2C8');
      c.fillStyle = g; c.fillRect(x, y, pw, ph);
      c.strokeStyle = 'rgba(178,138,78,.7)'; c.lineWidth = Math.max(1.6, pw * 0.009);
      c.setLineDash([pw * 0.055, pw * 0.04]);
      c.strokeRect(x + pw * 0.05, y + pw * 0.05, pw * 0.90, ph - pw * 0.10);
      c.setLineDash([]);
      const s = Math.min(pw, ph) * 0.11;
      heartPath(c, x + pw / 2, y + ph * 0.40, s);
      c.strokeStyle = 'rgba(190,148,74,.9)'; c.lineWidth = Math.max(2, pw * 0.014); c.stroke();
      c.fillStyle = 'rgba(120,88,52,.78)';
      c.font = '400 ' + (Math.min(pw, ph) * 0.155) + 'px "Nanum Pen", "Gaegu", cursive';
      c.textAlign = 'center'; c.textBaseline = 'middle';
      c.fillText('사진 넣기', x + pw / 2, y + ph * 0.64);
    } else {
      c.fillStyle = '#FFFFFF'; c.fillRect(x, y, pw, ph);
      c.strokeStyle = C.inkDeep; c.lineWidth = 2.4;
      c.setLineDash([pw * 0.05, pw * 0.04]);
      c.strokeRect(x + pw * 0.05, y + pw * 0.05, pw * 0.90, ph - pw * 0.10);
      c.setLineDash([]);
      const s = Math.min(pw, ph) * 0.11;
      heartPath(c, x + pw / 2, y + ph * 0.40, s);
      c.lineWidth = 2.6; c.stroke();
      c.fillStyle = C.inkDeep;
      c.font = '400 ' + (Math.min(pw, ph) * 0.155) + 'px "Nanum Pen", "Gaegu", cursive';
      c.textAlign = 'center'; c.textBaseline = 'middle';
      c.fillText('사진 넣기', x + pw / 2, y + ph * 0.64);
    }
    c.restore();
  }
  function goldGrad(c, x0, y0, x1, y1) {
    const g = c.createLinearGradient(x0, y0, x1, y1);
    g.addColorStop(0, '#F8E3AC');
    g.addColorStop(0.22, '#D6AC60');
    g.addColorStop(0.45, '#F2D797');
    g.addColorStop(0.7, '#B0823A');
    g.addColorStop(0.88, '#E2BE76');
    g.addColorStop(1, '#9C7430');
    return g;
  }

  function drawGoldFrame(c, it, src, w) {
    const mono = state.mode === 'mono';
    const h = w * 1.24;
    const t = w * 0.078, mat = w * 0.055;
    const x = -w / 2, y = -h / 2;

    if (!mono) {
      c.save();
      c.shadowColor = 'rgba(40,24,10,.42)'; c.shadowBlur = w * 0.10; c.shadowOffsetY = w * 0.045;
      rr(c, x, y, w, h, w * 0.018);
      c.fillStyle = '#C9A25A'; c.fill();
      c.restore();
      rr(c, x, y, w, h, w * 0.018);
      c.fillStyle = goldGrad(c, x, y, x + w, y + h); c.fill();
      /* 베벨 하이라이트 · 바깥 테 */
      rr(c, x + w * 0.012, y + w * 0.012, w - w * 0.024, h - w * 0.024, w * 0.014);
      c.strokeStyle = 'rgba(255,246,219,.85)'; c.lineWidth = w * 0.010; c.stroke();
      rr(c, x, y, w, h, w * 0.018);
      c.strokeStyle = 'rgba(104,70,24,.9)'; c.lineWidth = w * 0.008; c.stroke();
      /* 안쪽 홈 */
      rr(c, x + t, y + t, w - 2 * t, h - 2 * t, w * 0.008);
      c.strokeStyle = 'rgba(96,64,22,.75)'; c.lineWidth = w * 0.008; c.stroke();
    } else {
      rr(c, x, y, w, h, w * 0.018);
      c.fillStyle = '#FFFFFF'; c.fill();
      c.strokeStyle = C.inkDeep; c.lineWidth = 3.4; c.stroke();
      rr(c, x + t, y + t, w - 2 * t, h - 2 * t, w * 0.008);
      c.lineWidth = 2.4; c.stroke();
    }
    /* 매트 */
    rr(c, x + t, y + t, w - 2 * t, h - 2 * t, w * 0.008);
    if (mono) { c.fillStyle = '#FFFFFF'; c.fill(); c.strokeStyle = C.inkDeep; c.lineWidth = 2.2; c.stroke(); }
    else { c.fillStyle = '#FFFBF1'; c.fill(); c.strokeStyle = 'rgba(150,112,54,.55)'; c.lineWidth = Math.max(1.4, w * 0.004); c.stroke(); }

    /* 사진 */
    const px = x + t + mat, py = y + t + mat, pw = w - 2 * (t + mat), ph = h - 2 * (t + mat);
    if (src) drawPhotoCover(c, src, px, py, pw, ph);
    else drawPhotoPlaceholder(c, px, py, pw, ph, mono);
    if (mono) { c.strokeStyle = C.inkDeep; c.lineWidth = 2; c.strokeRect(px, py, pw, ph); }
    else {
      c.save(); c.strokeStyle = 'rgba(60,40,20,.30)'; c.lineWidth = Math.max(2, w * 0.008);
      c.strokeRect(px + 1, py + 1, pw - 2, ph - 2); c.restore();
      /* 네 귀 장식 */
      c.fillStyle = 'rgba(255,242,206,.9)';
      [[x + t * 0.5, y + t * 0.5], [x + w - t * 0.5, y + t * 0.5], [x + t * 0.5, y + h - t * 0.5], [x + w - t * 0.5, y + h - t * 0.5]].forEach(([cx, cy]) => {
        diamond(c, cx, cy, w * 0.022); c.fill();
      });
      /* 윗면 장식 */
      diamond(c, 0, y + t * 0.5, w * 0.034);
      c.fillStyle = '#FFF3D0'; c.fill();
      c.strokeStyle = 'rgba(120,84,30,.75)'; c.lineWidth = Math.max(1.2, w * 0.004); c.stroke();
    }
  }

  function drawPolaroid(c, it, src, w) {
    const mono = state.mode === 'mono';
    const h = w * 1.25;
    const m = w * 0.07, ph = w * 0.92;
    const x = -w / 2, y = -h / 2;
    if (!mono) {
      c.save();
      c.shadowColor = 'rgba(40,24,10,.42)'; c.shadowBlur = w * 0.11; c.shadowOffsetY = w * 0.05;
      rr(c, x, y, w, h, w * 0.022); c.fillStyle = '#FBF1DE'; c.fill();
      c.restore();
      rr(c, x, y, w, h, w * 0.022);
      const g = c.createLinearGradient(x, y, x + w, y + h);
      g.addColorStop(0, '#FFFDF6'); g.addColorStop(0.6, '#FBF2E1'); g.addColorStop(1, '#F2E4CC');
      c.fillStyle = g; c.fill();
      c.strokeStyle = 'rgba(120,90,55,.35)'; c.lineWidth = Math.max(1.4, w * 0.005); c.stroke();
    } else {
      rr(c, x, y, w, h, w * 0.022); c.fillStyle = '#FFFFFF'; c.fill();
      c.strokeStyle = C.inkDeep; c.lineWidth = 3.2; c.stroke();
    }
    /* 사진창 */
    const px = x + m, py = y + m, pw = w - 2 * m;
    if (src) drawPhotoCover(c, src, px, py, pw, ph);
    else drawPhotoPlaceholder(c, px, py, pw, ph, mono);
    if (mono) { c.strokeStyle = C.inkDeep; c.lineWidth = 2; c.strokeRect(px, py, pw, ph); }
    else {
      c.save(); c.strokeStyle = 'rgba(60,40,20,.34)'; c.lineWidth = Math.max(1.6, w * 0.006);
      c.strokeRect(px + 0.5, py + 0.5, pw - 1, ph - 1); c.restore();
    }
    /* 손글씨 한 줄 */
    const cap = it.caption || 'with love';
    c.font = '400 ' + (w * 0.105) + 'px "Nanum Pen", "Gaegu", cursive';
    c.textAlign = 'center'; c.textBaseline = 'middle';
    c.fillStyle = mono ? C.inkDeep : '#5B4130';
    c.fillText(mono ? 'with love' : cap, 0, y + m + ph + (h - m - ph) / 2 + w * 0.005);
    /* 마스킹 테이프 */
    const tw = w * 0.40, th = w * 0.115;
    c.save();
    c.translate(-w * 0.10, y + w * 0.012);
    c.rotate(-0.14);
    if (!mono) {
      c.save(); c.shadowColor = 'rgba(40,24,10,.28)'; c.shadowBlur = w * 0.03; c.shadowOffsetY = w * 0.012;
      c.fillStyle = 'rgba(156,182,152,.90)'; c.fillRect(-tw / 2, -th / 2, tw, th); c.restore();
      c.fillStyle = 'rgba(156,182,152,.90)'; c.fillRect(-tw / 2, -th / 2, tw, th);
      c.save(); c.beginPath(); c.rect(-tw / 2, -th / 2, tw, th); c.clip();
      c.strokeStyle = 'rgba(255,255,255,.42)'; c.lineWidth = th * 0.17;
      for (let i = -3; i < 8; i++) {
        c.beginPath(); c.moveTo(-tw / 2 + i * th * 0.62, -th); c.lineTo(-tw / 2 + i * th * 0.62 + th, th); c.stroke();
      }
      c.restore();
      c.strokeStyle = 'rgba(96,124,92,.55)'; c.lineWidth = Math.max(1.2, w * 0.004); c.strokeRect(-tw / 2, -th / 2, tw, th);
    } else {
      c.fillStyle = '#FFFFFF'; c.fillRect(-tw / 2, -th / 2, tw, th);
      c.strokeStyle = C.inkDeep; c.lineWidth = 2.4; c.strokeRect(-tw / 2, -th / 2, tw, th);
      c.strokeStyle = C.inkDeep; c.lineWidth = 1.6;
      for (let i = -1; i < 4; i++) {
        c.beginPath(); c.moveTo(-tw / 2 + i * th * 0.7, -th / 2); c.lineTo(-tw / 2 + i * th * 0.7 + th * 0.4, th / 2); c.stroke();
      }
    }
    c.restore();
  }

  function drawPostcard(c, it, src, w) {
    const mono = state.mode === 'mono';
    const h = w * 1.12;
    const m = w * 0.06;
    const x = -w / 2, y = -h / 2;
    const ph = h - 2 * m - w * 0.17;
    if (!mono) {
      c.save();
      c.shadowColor = 'rgba(40,24,10,.42)'; c.shadowBlur = w * 0.11; c.shadowOffsetY = w * 0.05;
      rr(c, x, y, w, h, w * 0.015); c.fillStyle = '#FFFDF8'; c.fill();
      c.restore();
      rr(c, x, y, w, h, w * 0.015);
      c.fillStyle = '#FFFDF8'; c.fill();
      c.strokeStyle = 'rgba(150,112,54,.5)'; c.lineWidth = Math.max(1.4, w * 0.005); c.stroke();
    } else {
      rr(c, x, y, w, h, w * 0.015); c.fillStyle = '#FFFFFF'; c.fill();
      c.strokeStyle = C.inkDeep; c.lineWidth = 3.2; c.stroke();
    }
    const px = x + m, py = y + m, pw = w - 2 * m;
    if (src) drawPhotoCover(c, src, px, py, pw, ph);
    else drawPhotoPlaceholder(c, px, py, pw, ph, mono);
    if (mono) { c.strokeStyle = C.inkDeep; c.lineWidth = 2; c.strokeRect(px, py, pw, ph); }
    else { c.strokeStyle = 'rgba(60,40,20,.30)'; c.lineWidth = Math.max(1.4, w * 0.005); c.strokeRect(px, py, pw, ph); }
    c.font = '400 ' + (w * 0.082) + 'px "Nanum Pen", "Gaegu", cursive';
    c.textAlign = 'left'; c.textBaseline = 'middle';
    c.fillStyle = mono ? C.inkDeep : '#5B4130';
    c.fillText(mono ? 'with love' : (it.caption || 'with love'), px + w * 0.005, py + ph + w * 0.075);
    /* 우표 도장 (소인) */
    const sx = px + pw - w * 0.135, sy = py + ph - w * 0.115, sr = w * 0.092;
    c.save();
    c.translate(sx, sy); c.rotate(-0.18);
    c.strokeStyle = mono ? C.inkDeep : 'rgba(122,86,54,.62)';
    c.lineWidth = mono ? 2 : Math.max(1.4, w * 0.006);
    c.beginPath(); c.arc(0, 0, sr, 0, Math.PI * 2); c.stroke();
    c.beginPath(); c.arc(0, 0, sr * 0.74, 0, Math.PI * 2); c.stroke();
    c.font = '600 ' + (sr * 0.42) + 'px "Bodoni Moda", "Hahmlet", serif';
    c.textAlign = 'center'; c.textBaseline = 'middle';
    c.fillStyle = mono ? C.inkDeep : 'rgba(122,86,54,.62)';
    c.fillText('CAFÉ', 0, sr * 0.02);
    c.lineWidth = mono ? 1.8 : Math.max(1.2, w * 0.005);
    for (let i = 0; i < 4; i++) {
      const lx = -sr * 3.15 + i * sr * 0.52;
      c.beginPath(); c.moveTo(lx, -sr * 0.50); c.quadraticCurveTo(lx + sr * 0.26, -sr * 0.12, lx, sr * 0.30); c.stroke();
    }
    c.restore();
    /* 놋쇠 클립 */
    const cw = w * 0.17, ch = w * 0.10;
    c.save();
    c.translate(0, y + w * 0.012);
    if (!mono) {
      c.shadowColor = 'rgba(30,20,10,.45)'; c.shadowBlur = w * 0.05; c.shadowOffsetY = w * 0.025;
      rr(c, -cw / 2, -ch * 0.15, cw, ch, w * 0.022);
      c.fillStyle = goldGrad(c, -cw / 2, -ch, cw / 2, ch); c.fill();
      c.shadowColor = 'transparent';
      rr(c, -cw / 2, -ch * 0.15, cw, ch, w * 0.022);
      c.strokeStyle = 'rgba(90,62,22,.8)'; c.lineWidth = Math.max(1.2, w * 0.004); c.stroke();
      /* 클립 손잡이 구멍 */
      rr(c, -cw * 0.26, ch * 0.10, cw * 0.52, ch * 0.34, ch * 0.16);
      c.fillStyle = 'rgba(70,45,18,.55)'; c.fill();
      c.strokeStyle = 'rgba(255,244,214,.7)'; c.lineWidth = Math.max(1, w * 0.003); c.stroke();
    } else {
      rr(c, -cw / 2, -ch * 0.15, cw, ch, w * 0.022);
      c.fillStyle = '#FFFFFF'; c.fill(); c.strokeStyle = C.inkDeep; c.lineWidth = 2.4; c.stroke();
      rr(c, -cw * 0.26, ch * 0.10, cw * 0.52, ch * 0.34, ch * 0.16);
      c.lineWidth = 1.8; c.stroke();
    }
    c.restore();
  }

  function drawHeartFrame(c, it, src, w) {
    const mono = state.mode === 'mono';
    const s = (w * 0.86) / 2.6;
    const cy = s * 0.14;
    if (!mono) {
      c.save();
      c.shadowColor = 'rgba(40,24,10,.42)'; c.shadowBlur = w * 0.10; c.shadowOffsetY = w * 0.045;
      c.fillStyle = '#C9A25A';
      heartPath(c, 0, cy, s);
      c.fill();
      c.restore();
      /* 금테 */
      c.save();
      heartPath(c, 0, cy, s);
      c.lineJoin = 'round';
      c.strokeStyle = goldGrad(c, -w / 2, -w * 0.34, w / 2, w * 0.34);
      c.lineWidth = w * 0.10; c.stroke();
      heartPath(c, 0, cy, s);
      c.strokeStyle = 'rgba(96,64,22,.75)'; c.lineWidth = Math.max(1.6, w * 0.008); c.stroke();
      c.restore();
    } else {
      heartPath(c, 0, cy, s);
      c.fillStyle = '#FFFFFF'; c.fill();
      c.strokeStyle = C.inkDeep; c.lineWidth = 3.4; c.lineJoin = 'round'; c.stroke();
    }
    /* 사진 */
    c.save();
    heartPath(c, 0, cy, s * 0.86);
    c.clip();
    if (src && src.width) {
      const bw = s * 1.72, bh = s * 1.72;
      const r = coverRect(src.width, src.height, bw, bh);
      c.drawImage(src, -bw / 2 + r.x, cy - bh / 2 + r.y, r.w, r.h);
    } else {
      if (!mono) {
        const g = c.createLinearGradient(0, cy - s, 0, cy + s);
        g.addColorStop(0, '#FFF9EC'); g.addColorStop(1, '#F1E2C8');
        c.fillStyle = g; c.fillRect(-s * 1.2, cy - s * 0.8, s * 2.4, s * 1.8);
      } else { c.fillStyle = '#FFFFFF'; c.fillRect(-s * 1.2, cy - s * 0.8, s * 2.4, s * 1.8); }
      const hs = s * 0.26;
      heartPath(c, 0, cy - s * 0.34, hs);
      c.strokeStyle = mono ? C.inkDeep : 'rgba(190,148,74,.9)'; c.lineWidth = Math.max(2, w * 0.016); c.stroke();
      c.fillStyle = mono ? C.inkDeep : 'rgba(120,88,52,.8)';
      c.font = '400 ' + (w * 0.105) + 'px "Nanum Pen", "Gaegu", cursive';
      c.textAlign = 'center'; c.textBaseline = 'middle';
      c.fillText('사진 넣기', 0, cy + s * 0.12);
    }
    c.restore();
    /* 고리 */
    if (!mono) {
      c.beginPath(); c.arc(0, cy - s * 1.06, w * 0.036, 0, Math.PI * 2);
      c.strokeStyle = goldGrad(c, -w * 0.04, -w * 0.36, w * 0.04, -w * 0.26);
      c.lineWidth = w * 0.03; c.stroke();
    } else {
      c.beginPath(); c.arc(0, cy - s * 1.06, w * 0.036, 0, Math.PI * 2);
      c.strokeStyle = C.inkDeep; c.lineWidth = 2.6; c.stroke();
    }
  }

  /* ── 이름표 ── */
  function drawTag(c, it) {
    const mono = state.mode === 'mono';
    const L = tagLayout(it);
    const x = -L.w / 2, y = -L.h / 2;
    const style = L.style;
    const fontStr = L.font.weight + ' ' + L.font.size + 'px ' + L.font.css;

    if (style === 'ribbon') {
      const notch = L.notch;
      const path = () => {
        c.beginPath();
        c.moveTo(x, y); c.lineTo(x + L.w, y);
        c.lineTo(x + L.w - notch, 0); c.lineTo(x + L.w, y + L.h);
        c.lineTo(x, y + L.h); c.lineTo(x + notch, 0);
        c.closePath();
      };
      if (!mono) {
        c.save();
        c.shadowColor = 'rgba(34,20,9,.42)'; c.shadowBlur = 16; c.shadowOffsetY = 7;
        path();
        const g = c.createLinearGradient(0, y, 0, y + L.h);
        g.addColorStop(0, '#523622'); g.addColorStop(0.5, '#3B2517'); g.addColorStop(1, '#2A190F');
        c.fillStyle = g; c.fill();
        c.restore();
        path();
        const g2 = c.createLinearGradient(0, y, 0, y + L.h);
        g2.addColorStop(0, '#523622'); g2.addColorStop(0.5, '#3B2517'); g2.addColorStop(1, '#2A190F');
        c.fillStyle = g2; c.fill();
        c.strokeStyle = 'rgba(233,199,133,.85)'; c.lineWidth = 2; c.lineJoin = 'round'; c.stroke();
        /* 금실 두 줄 */
        c.strokeStyle = 'rgba(233,199,133,.55)'; c.lineWidth = 1.6;
        c.beginPath(); c.moveTo(x + notch * 0.55, y + L.h * 0.16); c.lineTo(x + L.w - notch * 0.55, y + L.h * 0.16); c.stroke();
        c.beginPath(); c.moveTo(x + notch * 0.55, y + L.h * 0.84); c.lineTo(x + L.w - notch * 0.55, y + L.h * 0.84); c.stroke();
      } else {
        path(); c.fillStyle = '#FFFFFF'; c.fill();
        c.strokeStyle = C.inkDeep; c.lineWidth = 3; c.lineJoin = 'round'; c.stroke();
        c.strokeStyle = C.inkDeep; c.lineWidth = 1.5;
        c.beginPath(); c.moveTo(x + notch * 0.55, y + L.h * 0.18); c.lineTo(x + L.w - notch * 0.55, y + L.h * 0.18); c.stroke();
        c.beginPath(); c.moveTo(x + notch * 0.55, y + L.h * 0.82); c.lineTo(x + L.w - notch * 0.55, y + L.h * 0.82); c.stroke();
      }
      c.font = fontStr; setLS(c, L.font.ls);
      c.textAlign = 'center'; c.textBaseline = 'middle';
      c.fillStyle = mono ? C.inkDeep : '#F8E6BC';
      c.fillText(it.text || '', 0, L.h * 0.02);
      setLS(c, 0);
      return;
    }

    if (style === 'magazine') {
      const lead = L.lead;
      if (!mono) {
        c.save();
        c.shadowColor = 'rgba(34,20,9,.30)'; c.shadowBlur = 12; c.shadowOffsetY = 5;
        c.fillStyle = 'rgba(255,250,241,.94)';
        c.fillRect(x, y, L.w, L.h);
        c.restore();
      }
      c.fillStyle = mono ? '#FFFFFF' : 'rgba(255,250,241,.94)';
      c.fillRect(x, y, L.w, L.h);
      c.strokeStyle = mono ? C.inkDeep : 'rgba(190,148,74,.95)';
      c.lineWidth = mono ? 2.6 : 2.2;
      c.beginPath(); c.moveTo(x, y + 1); c.lineTo(x + L.w, y + 1); c.stroke();
      c.beginPath(); c.moveTo(x, y + L.h - 1); c.lineTo(x + L.w, y + L.h - 1); c.stroke();
      if (mono) {
        c.lineWidth = 1.4;
        c.beginPath(); c.moveTo(x, y + 6); c.lineTo(x + L.w, y + 6); c.stroke();
        c.beginPath(); c.moveTo(x, y + L.h - 6); c.lineTo(x + L.w, y + L.h - 6); c.stroke();
      }
      /* 작은 금빛 다이아몬드 */
      c.fillStyle = mono ? C.inkDeep : 'rgba(190,148,74,.95)';
      diamond(c, x + L.padX * 0.55, 0, L.fs * 0.14); c.fill();
      c.font = fontStr; setLS(c, L.font.ls);
      c.textAlign = 'left'; c.textBaseline = 'middle';
      c.fillStyle = mono ? C.inkDeep : '#3A2719';
      c.fillText(it.text || '', x + L.padX + lead * 0.45, L.h * 0.03);
      setLS(c, 0);
      return;
    }

    /* 캘리그라피 — 상자 없이 손맛 나는 글씨 */
    c.font = fontStr; setLS(c, L.font.ls);
    c.textAlign = 'center'; c.textBaseline = 'middle';
    if (!mono) {
      c.save();
      c.shadowColor = 'rgba(30,18,8,.35)'; c.shadowBlur = 10; c.shadowOffsetY = 3;
      c.lineJoin = 'round';
      c.strokeStyle = 'rgba(255,250,240,.92)';
      c.lineWidth = L.fs * 0.30;
      c.strokeText(it.text || '', 0, 0);
      c.restore();
      c.lineJoin = 'round';
      c.strokeStyle = 'rgba(255,250,240,.92)';
      c.lineWidth = L.fs * 0.30;
      c.strokeText(it.text || '', 0, 0);
      c.fillStyle = '#3A2416';
      c.fillText(it.text || '', 0, 0);
    } else {
      c.fillStyle = C.inkDeep;
      c.fillText(it.text || '', 0, 0);
    }
    setLS(c, 0);
  }

  /* ══════════════════════ 배경 ══════════════════════ */
  function bgDef() {
    if (state.bg === 'mine') return { id: 'mine', name: '내가 칠한 책 사진', sub: '내 사진', file: '', line: false };
    if (state.bg === 'blank') return { id: 'blank', name: '빈 도화지', sub: '무료 · 빈 종이', file: '', line: false };
    return BGS.find((b) => b.id === state.bg) || BGS[0];
  }
  function drawBlankPaper(c) {
    /* 빈 도화지 — 점 모눈 종이 위에 금빛 두 줄 테두리만 둔 빈 종이 */
    c.fillStyle = '#FFFCF4'; c.fillRect(0, 0, DOC_W, DOC_H);
    c.save();
    c.fillStyle = 'rgba(195,154,78,.22)';
    for (let y = 60; y < DOC_H; y += 60) {
      for (let x = 60; x < DOC_W; x += 60) {
        c.beginPath(); c.arc(x, y, 2.2, 0, Math.PI * 2); c.fill();
      }
    }
    c.strokeStyle = 'rgba(195,154,78,.60)'; c.lineWidth = 4; c.strokeRect(26, 26, DOC_W - 52, DOC_H - 52);
    c.strokeStyle = 'rgba(195,154,78,.32)'; c.lineWidth = 2; c.strokeRect(38, 38, DOC_W - 76, DOC_H - 76);
    c.restore();
  }
  function drawBg(c) {
    const def = bgDef();
    if (state.mode === 'mono') {
      c.drawImage(monoBg(def), 0, 0, DOC_W, DOC_H);
      return;
    }
    if (def.id === 'blank') { drawBlankPaper(c); return; }
    const im = imgs[def.id];
    if (im) {
      const r = coverRect(im.width, im.height, DOC_W, DOC_H);
      c.drawImage(im, r.x, r.y, r.w, r.h);
    } else {
      c.fillStyle = '#F3E3CC'; c.fillRect(0, 0, DOC_W, DOC_H);
    }
    /* 따뜻한 빛 · 아래 은은한 그늘 */
    let g = c.createLinearGradient(0, 0, 0, DOC_H * 0.42);
    g.addColorStop(0, 'rgba(255,242,214,.16)');
    g.addColorStop(1, 'rgba(255,242,214,0)');
    c.fillStyle = g; c.fillRect(0, 0, DOC_W, DOC_H * 0.42);
    g = c.createLinearGradient(0, DOC_H * 0.55, 0, DOC_H);
    g.addColorStop(0, 'rgba(46,28,14,0)');
    g.addColorStop(1, 'rgba(46,28,14,.26)');
    c.fillStyle = g; c.fillRect(0, DOC_H * 0.55, DOC_W, DOC_H * 0.45);
  }

  /* ══════════════════════ 문구(배너) ══════════════════════ */
  function bannerLayout() {
    const text = (state.phrase || '').trim();
    if (!text) return null;
    const f = FONTS[state.font] || FONTS.brush;
    const maxW = DOC_W * 0.80;
    const meas = (t, fs) => {
      mctx.save();
      mctx.font = f.weight + ' ' + fs + 'px ' + f.css;
      const w = mctx.measureText(t).width;
      mctx.restore();
      return w;
    };
    let fs = 68, lines = [text];
    while (fs > 42 && meas(text, fs) > maxW) fs -= 2;
    if (meas(text, fs) > maxW) {
      const words = text.split(/\s+/);
      let a = '', b = '', best = 1e9;
      for (let i = 1; i < words.length; i++) {
        const A = words.slice(0, i).join(' '), B = words.slice(i).join(' ');
        const d = Math.abs(meas(A, 56) - meas(B, 56));
        if (d < best) { best = d; a = A; b = B; }
      }
      if (a && b) {
        lines = [a, b];
        fs = 58;
        while (fs > 32 && Math.max(meas(a, fs), meas(b, fs)) > maxW) fs -= 2;
      }
    }
    const tw = Math.max.apply(null, lines.map((l) => meas(l, fs)));
    const lh = fs * 1.18;
    return { f, fs, lines, tw, lh };
  }

  function drawBanner(c, forExport) {
    /* 카톡 짤(1:1)에서는 한마디를 큰 글씨로 강조한다 */
    if (state.format === 'emoji') { drawEmojiText(c); return; }
    const L = bannerLayout();
    if (!L) return;
    const mono = state.mode === 'mono';
    const style = state.banner || 'band';
    const fontStr = L.f.weight + ' ' + L.fs + 'px ' + L.f.css;
    const textH = L.lh * L.lines.length;

    if (style === 'band') {
      const top = DOC_H - (78 + textH + 34);
      if (!mono) {
        const g = c.createLinearGradient(0, top - 30, 0, DOC_H);
        g.addColorStop(0, 'rgba(28,16,9,0)');
        g.addColorStop(0.18, 'rgba(28,16,9,.86)');
        g.addColorStop(1, 'rgba(20,11,6,.95)');
        c.fillStyle = g; c.fillRect(0, top - 30, DOC_W, DOC_H - top + 30);
        const g2 = c.createLinearGradient(0, top, 0, DOC_H);
        g2.addColorStop(0, 'rgba(58,36,22,.96)'); g2.addColorStop(1, 'rgba(26,15,9,.97)');
        c.fillStyle = g2; c.fillRect(0, top, DOC_W, DOC_H - top);
        /* 금빛 실선 */
        c.strokeStyle = 'rgba(233,199,133,.9)'; c.lineWidth = 2.4;
        c.beginPath(); c.moveTo(0, top + 1.5); c.lineTo(DOC_W, top + 1.5); c.stroke();
        c.fillStyle = 'rgba(233,199,133,.95)';
        diamond(c, DOC_W / 2, top + 30, 7); c.fill();
      } else {
        /* 색칠 도안에서는 아래 띠를 하얀 종이 캡션 칸으로 비운다 */
        c.fillStyle = '#FFFDF8'; c.fillRect(0, top, DOC_W, DOC_H - top);
        c.strokeStyle = C.inkDeep; c.lineWidth = 3;
        c.beginPath(); c.moveTo(0, top + 1.5); c.lineTo(DOC_W, top + 1.5); c.stroke();
        c.lineWidth = 1.4;
        c.beginPath(); c.moveTo(0, top + 11); c.lineTo(DOC_W, top + 11); c.stroke();
      }
      /* 작은 라틴 문구 */
      if (!mono) {
        c.font = '500 23px "Bodoni Moda", "Hahmlet", serif';
        setLS(c, 10);
        c.textAlign = 'center'; c.textBaseline = 'middle';
        c.fillStyle = 'rgba(233,199,133,.9)';
        c.fillText('CAFÉ SOUVENIR', DOC_W / 2 + 5, top + 42);
        setLS(c, 0);
      }
      /* 한마디 */
      c.font = fontStr;
      c.textAlign = 'center'; c.textBaseline = 'middle';
      const cy = top + 66 + textH / 2;
      const startY = cy - (L.lines.length - 1) * L.lh / 2;
      if (!mono) {
        c.save();
        c.shadowColor = 'rgba(0,0,0,.55)'; c.shadowBlur = 14; c.shadowOffsetY = 3;
        c.fillStyle = '#FFF6E2';
        L.lines.forEach((line, i) => c.fillText(line, DOC_W / 2, startY + i * L.lh + 2));
        c.restore();
        c.fillStyle = '#FFF6E2';
        L.lines.forEach((line, i) => c.fillText(line, DOC_W / 2, startY + i * L.lh + 2));
      } else {
        c.fillStyle = C.inkDeep;
        L.lines.forEach((line, i) => c.fillText(line, DOC_W / 2, startY + i * L.lh + 2));
      }
      return;
    }

    if (style === 'ribbon') {
      const fs = L.fs;
      const padX = fs * 0.95, padY = fs * 0.42, notch = fs * 0.55;
      const bw = L.tw + padX * 2 + notch * 2, bh = textH + padY * 2 + fs * 0.12;
      const cy = DOC_H - 52 - bh / 2;
      const x = DOC_W / 2 - bw / 2, y = cy - bh / 2;
      const path = () => {
        c.beginPath();
        c.moveTo(x, y); c.lineTo(x + bw, y);
        c.lineTo(x + bw - notch, cy); c.lineTo(x + bw, y + bh);
        c.lineTo(x, y + bh); c.lineTo(x + notch, cy);
        c.closePath();
      };
      if (!mono) {
        c.save();
        c.shadowColor = 'rgba(20,12,6,.5)'; c.shadowBlur = 24; c.shadowOffsetY = 9;
        path();
        const g = c.createLinearGradient(0, y, 0, y + bh);
        g.addColorStop(0, '#523622'); g.addColorStop(0.5, '#3B2517'); g.addColorStop(1, '#2A190F');
        c.fillStyle = g; c.fill();
        c.restore();
        path();
        const g2 = c.createLinearGradient(0, y, 0, y + bh);
        g2.addColorStop(0, '#523622'); g2.addColorStop(0.5, '#3B2517'); g2.addColorStop(1, '#2A190F');
        c.fillStyle = g2; c.fill();
        c.strokeStyle = 'rgba(233,199,133,.88)'; c.lineWidth = 2.6; c.lineJoin = 'round'; c.stroke();
        c.strokeStyle = 'rgba(233,199,133,.5)'; c.lineWidth = 1.8;
        c.beginPath(); c.moveTo(x + notch * 0.6, y + bh * 0.14); c.lineTo(x + bw - notch * 0.6, y + bh * 0.14); c.stroke();
        c.beginPath(); c.moveTo(x + notch * 0.6, y + bh * 0.86); c.lineTo(x + bw - notch * 0.6, y + bh * 0.86); c.stroke();
      } else {
        path(); c.fillStyle = '#FFFFFF'; c.fill(); c.strokeStyle = C.inkDeep; c.lineWidth = 3.2; c.lineJoin = 'round'; c.stroke();
        c.lineWidth = 1.6;
        c.beginPath(); c.moveTo(x + notch * 0.6, y + bh * 0.15); c.lineTo(x + bw - notch * 0.6, y + bh * 0.15); c.stroke();
        c.beginPath(); c.moveTo(x + notch * 0.6, y + bh * 0.85); c.lineTo(x + bw - notch * 0.6, y + bh * 0.85); c.stroke();
      }
      c.font = fontStr; c.textAlign = 'center'; c.textBaseline = 'middle';
      c.fillStyle = mono ? C.inkDeep : '#F8E6BC';
      const startY = cy - (L.lines.length - 1) * L.lh / 2 + fs * 0.03;
      L.lines.forEach((line, i) => c.fillText(line, DOC_W / 2, startY + i * L.lh));
      return;
    }

    /* 글씨만 — 캘리그라피 */
    const cy = DOC_H - 62 - textH / 2;
    const startY = cy - (L.lines.length - 1) * L.lh / 2;
    c.font = fontStr; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.lineJoin = 'round';
    if (!mono) {
      c.save();
      c.shadowColor = 'rgba(20,12,6,.5)'; c.shadowBlur = 14; c.shadowOffsetY = 4;
      c.strokeStyle = 'rgba(255,250,240,.94)'; c.lineWidth = L.fs * 0.24;
      L.lines.forEach((line, i) => c.strokeText(line, DOC_W / 2, startY + i * L.lh + 3));
      c.restore();
      c.strokeStyle = 'rgba(255,250,240,.94)'; c.lineWidth = L.fs * 0.24;
      L.lines.forEach((line, i) => c.strokeText(line, DOC_W / 2, startY + i * L.lh + 3));
      c.fillStyle = '#3A2416';
      L.lines.forEach((line, i) => c.fillText(line, DOC_W / 2, startY + i * L.lh + 3));
    } else {
      c.fillStyle = C.inkDeep;
      L.lines.forEach((line, i) => c.fillText(line, DOC_W / 2, startY + i * L.lh + 3));
    }
  }

  /* ══════════════════════ 카톡 짤 — 큰 글씨 인사말 ══════════════════════ */
  function emojiLayout() {
    const text = (state.phrase || '').trim();
    if (!text) return null;
    const f = FONTS[state.font] || FONTS.brush;
    const maxW = DOC_W * 0.86;
    const meas = (t, fs) => {
      mctx.save();
      mctx.font = f.weight + ' ' + fs + 'px ' + f.css;
      const w = mctx.measureText(t).width;
      mctx.restore();
      return w;
    };
    let fs = 220, lines = [text];
    while (fs > 150 && meas(text, fs) > maxW) fs -= 6;
    if (meas(text, fs) > maxW) {
      const words = text.split(/\s+/);
      if (words.length > 1) {
        let a = '', b = '', best = 1e9;
        for (let i = 1; i < words.length; i++) {
          const A = words.slice(0, i).join(' '), B = words.slice(i).join(' ');
          const d = Math.abs(meas(A, 170) - meas(B, 170));
          if (d < best) { best = d; a = A; b = B; }
        }
        if (a && b) {
          lines = [a, b];
          fs = 176;
          while (fs > 72 && Math.max(meas(a, fs), meas(b, fs)) > maxW) fs -= 6;
        }
      } else {
        fs = Math.max(72, Math.floor(fs * maxW / Math.max(1, meas(text, fs))));
      }
    }
    const tw = Math.max.apply(null, lines.map((l) => meas(l, fs)));
    return { f, fs, lines, tw, lh: fs * 1.06 };
  }

  function drawEmojiText(c) {
    const L = emojiLayout();
    if (!L) return;
    const mono = state.mode === 'mono';
    const fontStr = L.f.weight + ' ' + L.fs + 'px ' + L.f.css;
    const textH = L.lh * L.lines.length;
    const cy = DOC_H - 46 - textH / 2;
    const startY = cy - (L.lines.length - 1) * L.lh / 2;
    c.save();
    c.font = fontStr; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.lineJoin = 'round'; c.lineCap = 'round';
    L.lines.forEach((line, i) => {
      const y = startY + i * L.lh;
      if (!mono) {
        c.save();
        c.shadowColor = 'rgba(28,15,8,.50)'; c.shadowBlur = L.fs * 0.10; c.shadowOffsetY = L.fs * 0.05;
        c.strokeStyle = '#3A2316'; c.lineWidth = L.fs * 0.13;
        c.strokeText(line, DOC_W / 2, y);
        c.restore();
        c.strokeStyle = '#3A2316'; c.lineWidth = L.fs * 0.13;
        c.strokeText(line, DOC_W / 2, y);
        c.fillStyle = '#FFF8E8';
        c.fillText(line, DOC_W / 2, y);
      } else {
        c.fillStyle = C.inkDeep;
        c.fillText(line, DOC_W / 2, y);
      }
    });
    c.restore();
  }

  /* ══════════════════════ 선택 표시 · 장면 ══════════════════════ */
  function drawSelection(c) {
    const it = state.items.find((i) => i.id === state.sel);
    if (!it) return;
    const b = itemBox(it);
    const pad = 12;
    c.save();
    c.translate(it.x * DOC_W, it.y * DOC_H);
    c.rotate(it.rot || 0);
    rr(c, -b.w / 2 - pad, -b.h / 2 - pad, b.w + pad * 2, b.h + pad * 2, 16);
    c.setLineDash([16, 10]);
    c.lineWidth = 4;
    c.strokeStyle = 'rgba(255,255,255,.9)';
    c.stroke();
    c.setLineDash([16, 10]);
    c.strokeStyle = '#C39A4E';
    c.lineWidth = 2.4;
    c.stroke();
    c.setLineDash([]);
    c.fillStyle = '#C39A4E';
    [[-b.w / 2 - pad, -b.h / 2 - pad], [b.w / 2 + pad, -b.h / 2 - pad], [-b.w / 2 - pad, b.h / 2 + pad], [b.w / 2 + pad, b.h / 2 + pad]].forEach(([x, y]) => {
      c.beginPath(); c.arc(x, y, 6, 0, Math.PI * 2); c.fill();
    });
    c.restore();
  }

  /* ── 예쁜 엽서 — 금테 액자 · 우표 · 소인 · 날짜 · 보낸이 ── */
  function pcLayout() {
    /* 3:4 종이 위에 3:4 그림 창을 얹고, 아래에 보낸이·받는 분·날짜 띠를 둔다 */
    return { wx: 84, wy: 52, ww: 912, wh: 1216 };
  }
  function pcDateText() {
    const d = (state.pcDate || '').trim();
    return d || todayDot();
  }
  function drawPcLabelValue(c, label, value, x, y) {
    c.textAlign = 'left'; c.textBaseline = 'middle';
    c.font = '700 21px "Pretendard", "Jua", sans-serif';
    c.fillStyle = '#A07E52';
    c.fillText(label, x, y);
    c.font = '400 44px "Nanum Pen", "Gaegu", cursive';
    c.fillStyle = '#3B2A20';
    const vx = x + 96;
    if (value) c.fillText(value, vx, y - 2);
    else {
      c.save(); c.strokeStyle = 'rgba(150,120,86,.55)'; c.lineWidth = 2;
      c.beginPath(); c.moveTo(vx, y + 22); c.lineTo(vx + 300, y + 22); c.stroke(); c.restore();
    }
  }
  function drawPcStamp(c) {
    const sw = 118, sh = Math.round(sw * 1.22);
    const sx = DOC_W - 84 - sw + 14, sy = 30;
    const bc = builtinCanvas('stamp_post', false);
    if (bc) {
      c.save();
      c.shadowColor = 'rgba(60,36,14,.35)'; c.shadowBlur = 12; c.shadowOffsetY = 5;
      c.drawImage(bc, sx, sy, sw, sh);
      c.restore();
    }
    return { sx, sy, sw, sh };
  }
  function drawPcPostmark(c, st) {
    const ink = 'rgba(96,64,42,.62)';
    const cx = st.sx - 40, cy = st.sy + st.sh * 0.60, r = 54;
    c.save();
    c.strokeStyle = ink; c.lineWidth = 2.6; c.lineCap = 'round';
    /* 물결 소인선 */
    for (let k = 0; k < 3; k++) {
      const y = cy - 17 + k * 17;
      c.beginPath();
      for (let i = 0; i <= 70; i++) {
        const x = cx - r + 6 - i * 2.9;
        const yy = y + Math.sin(i * 0.46) * 5.5;
        if (i === 0) c.moveTo(x, yy); else c.lineTo(x, yy);
      }
      c.stroke();
    }
    /* 동그란 날짜 소인 */
    c.beginPath(); c.arc(cx, cy, r, 0, Math.PI * 2); c.stroke();
    c.beginPath(); c.arc(cx, cy, r - 8, 0, Math.PI * 2); c.stroke();
    c.textAlign = 'center'; c.textBaseline = 'middle';
    c.fillStyle = ink;
    c.font = '600 17px "Bodoni Moda", "Hahmlet", serif';
    setLS(c, 2);
    c.fillText('CAFÉ POST', cx, cy - 16);
    setLS(c, 0);
    const dd = pcDateText().replace(/\s/g, '');
    c.font = '600 15px "Bodoni Moda", "Hahmlet", serif';
    c.fillText(dd.slice(0, 12), cx, cy + 12);
    c.fillStyle = ink;
    star4(c, cx - r + 18, cy + 4, 5, ink);
    star4(c, cx + r - 18, cy + 4, 5, ink);
    c.restore();
  }
  function drawPostcardComposition(c, opts) {
    const L = pcLayout();
    const y0 = L.wy + L.wh;   /* 사진 창 아래 끝 = 1268 */
    /* 1) 종이 바탕 */
    const g = c.createLinearGradient(0, 0, DOC_W, DOC_H);
    g.addColorStop(0, '#FFFDF7'); g.addColorStop(0.5, '#FBF3E5'); g.addColorStop(1, '#F5E9D4');
    c.fillStyle = g; c.fillRect(0, 0, DOC_W, DOC_H);
    c.save(); c.globalAlpha = 0.045; c.strokeStyle = '#8A6A44'; c.lineWidth = 2;
    for (let i = -DOC_H; i < DOC_W; i += 28) { c.beginPath(); c.moveTo(i, 0); c.lineTo(i + DOC_H, DOC_H); c.stroke(); }
    c.restore();
    /* 2) 바깥 금테 두 줄 + 모서리 장식 */
    c.strokeStyle = 'rgba(195,154,78,.95)'; c.lineWidth = 4; c.strokeRect(16, 16, DOC_W - 32, DOC_H - 32);
    c.strokeStyle = 'rgba(195,154,78,.50)'; c.lineWidth = 2; c.strokeRect(28, 28, DOC_W - 56, DOC_H - 56);
    c.fillStyle = 'rgba(195,154,78,.95)';
    [[44, 44], [DOC_W - 44, 44], [44, DOC_H - 44], [DOC_W - 44, DOC_H - 44]].forEach(([dx, dy]) => { diamond(c, dx, dy, 9); c.fill(); });
    /* 3) 사진 창 — 그림자, 그림(눈금 비율로 축소), 금테 */
    c.save();
    c.shadowColor = 'rgba(80,50,22,.28)'; c.shadowBlur = 26; c.shadowOffsetY = 10;
    rr(c, L.wx, L.wy, L.ww, L.wh, 12); c.fillStyle = '#FFFDF8'; c.fill();
    c.restore();
    c.save();
    rr(c, L.wx, L.wy, L.ww, L.wh, 12); c.clip();
    const s = L.ww / DOC_W;
    c.translate(L.wx, L.wy); c.scale(s, s);
    drawBg(c);
    state.items.forEach((it) => drawItem(c, it));
    drawBanner(c, opts && opts.export);
    if (!(opts && opts.export)) drawSelection(c);
    c.restore();
    rr(c, L.wx, L.wy, L.ww, L.wh, 12); c.strokeStyle = 'rgba(168,126,60,.95)'; c.lineWidth = 5; c.stroke();
    rr(c, L.wx + 9, L.wy + 9, L.ww - 18, L.wh - 18, 7); c.strokeStyle = 'rgba(255,255,255,.55)'; c.lineWidth = 2; c.stroke();
    /* 4) 우표와 소인 */
    const st = drawPcStamp(c);
    drawPcPostmark(c, st);
    /* 5) 아래 글씨 — 보낸이 · 날짜 · 받는 분 */
    c.strokeStyle = 'rgba(195,154,78,.75)'; c.lineWidth = 2;
    c.beginPath(); c.moveTo(L.wx, y0 + 14); c.lineTo(DOC_W - L.wx, y0 + 14); c.stroke();
    drawPcLabelValue(c, '보낸이', (state.pcFrom || '').trim(), L.wx + 2, y0 + 54);
    c.textAlign = 'right'; c.textBaseline = 'middle';
    c.font = '600 30px "Hahmlet", serif'; c.fillStyle = '#6B5340';
    c.fillText(pcDateText(), DOC_W - L.wx - 2, y0 + 54);
    drawPcLabelValue(c, '받는 분', (state.pcTo || '').trim(), L.wx + 2, y0 + 112);
  }

  function drawScene(c, opts) {
    opts = opts || {};
    c.save();
    c.fillStyle = '#FFFDF8';
    c.fillRect(0, 0, DOC_W, DOC_H);
    if (state.format === 'postcard') {
      drawPostcardComposition(c, opts);
    } else {
      drawBg(c);
      state.items.forEach((it) => drawItem(c, it));
      drawBanner(c, opts.export);
      if (!opts.export) drawSelection(c);
    }
    c.restore();
  }

  let rafPending = false;
  function schedule() {
    if (rafPending) return;
    rafPending = true;
    requestAnimationFrame(() => {
      rafPending = false;
      drawScene(ctx);
    });
  }

  /* ══════════════════════ 추천 구도 적용 ══════════════════════ */
  function makePresetItems(preset, photoSrc) {
    const out = [];
    (preset.items || []).forEach((t) => {
      if (t.kind === 'photoSlot') {
        out.push({
          id: newId(), kind: 'photo', frame: t.frame || 'gold', src: photoSrc || '',
          x: t.x, y: t.cy != null ? t.cy : t.y, w: t.w, rot: t.rot || 0, caption: ''
        });
        return;
      }
      if (t.kind === 'sticker') {
        const r = (STK[t.type] && STK[t.type].cr) || 1.3;
        const w = t.w ? t.w : (t.h || 300) / r;
        const y = t.cy != null ? t.cy : (t.feet - (w * r) / 2 / DOC_H);
        out.push({ id: newId(), kind: 'sticker', type: t.type, x: t.x, y: y, w: w, rot: t.rot || 0 });
        return;
      }
      if (t.kind === 'tag') {
        out.push({
          id: newId(), kind: 'tag', text: t.text, style: t.style || 'ribbon',
          fs: t.fs || 44, x: t.x, y: t.cy != null ? t.cy : t.y, rot: t.rot || 0, w: 300
        });
      }
    });
    return out;
  }

  let undoSnap = null;
  function setUndoUI() {
    const b = $('#undoBtn');
    if (b) b.hidden = !undoSnap;
  }

  function applyPreset(p) {
    if (p.bg && isBgLocked(p.bg) && !vip) { openVipModal(p.bg); return; }
    const photos = state.items.filter((i) => i.kind === 'photo');
    const photoSrc = photos.length ? photos[photos.length - 1].src : '';
    const hadSlot = (p.items || []).some((t) => t.kind === 'photoSlot');
    undoSnap = JSON.stringify({
      bg: state.bg, items: state.items, phrase: state.phrase,
      font: state.font, banner: state.banner, preset: state.preset
    });
    state.bg = p.bg || state.bg;
    state.items = makePresetItems(p, photoSrc);
    state.sel = null;
    state.preset = p.id;
    if (p.phrase != null) state.phrase = p.phrase;
    if (p.font) state.font = p.font;
    if (p.banner) state.banner = p.banner;
    syncAllUI();
    schedule(); persist();
    toast(hadSlot && !photoSrc
      ? '‘' + p.name + '’ 구도를 놓았어요 · 사진을 올리면 액자 자리에 들어가요'
      : '‘' + p.name + '’ 구도를 놓았어요');
  }

  function undoPreset() {
    if (!undoSnap) return;
    try {
      const s = JSON.parse(undoSnap);
      state.bg = s.bg; state.items = s.items || []; state.phrase = s.phrase;
      state.font = s.font; state.banner = s.banner; state.preset = s.preset || '';
      state.sel = null;
    } catch (e) { }
    undoSnap = null;
    syncAllUI();
    schedule(); persist();
    toast('방금 전으로 되돌렸어요');
  }

  /* 모두 지우기(처음으로) — 올린 스티커·사진·문구를 한 번에 비운다. 직전 상태는 ‘↩ 되돌리기’로 되살릴 수 있다 */
  function clearAll() {
    const isEmpty = !state.items.length && !(state.phrase || '').trim() && !state.preset;
    if (isEmpty) { toast('이미 깨끗한 처음 상태예요'); return; }
    undoSnap = JSON.stringify({
      bg: state.bg, items: state.items, phrase: state.phrase,
      font: state.font, banner: state.banner, preset: state.preset
    });
    state.items = [];
    state.sel = null;
    state.preset = '';
    state.phrase = '';
    syncAllUI();
    schedule(); persist();
    toast('올린 스티커·사진·문구를 모두 지웠어요 · ‘↩ 되돌리기’로 되살릴 수 있어요');
  }

  function drawPresetThumb(p, canvas) {
    const keep = {
      bg: state.bg, mode: state.mode, phrase: state.phrase, font: state.font,
      banner: state.banner, format: state.format, items: state.items, sel: state.sel
    };
    state.bg = p.bg || keep.bg;
    state.mode = 'color';
    state.phrase = p.phrase != null ? p.phrase : '';
    state.font = p.font || 'brush';
    state.banner = p.banner || 'band';
    /* 추천 구도 셈은 언제나 3:4 기본 그림 크기로 그린다 */
    state.format = 'card';
    setDocDims('card');
    state.sel = null;
    state.items = makePresetItems(p, '');
    const x = canvas.getContext('2d');
    x.save();
    x.clearRect(0, 0, canvas.width, canvas.height);
    x.scale(canvas.width / DOC_W, canvas.height / DOC_H);
    drawScene(x, { export: true });
    x.restore();
    Object.assign(state, keep);
    setDocDims(state.format);
  }

  /* ══════════════════════ 저장 ══════════════════════ */
  let saveTimer = null;
  function persist() {
    clearTimeout(saveTimer);
    saveTimer = setTimeout(() => {
      try {
        localStorage.setItem('cs.bg', state.bg);
        if (state.myBg) localStorage.setItem('cs.myBg', state.myBg);
        else localStorage.removeItem('cs.myBg');
        localStorage.setItem('cs.mode', state.mode);
        localStorage.setItem('cs.phrase', state.phrase);
        localStorage.setItem('cs.font', state.font);
        localStorage.setItem('cs.banner', state.banner);
        localStorage.setItem('cs.tagStyle', state.tagStyle);
        localStorage.setItem('cs.format', state.format);
        localStorage.setItem('cs.pcTo', state.pcTo || '');
        localStorage.setItem('cs.pcFrom', state.pcFrom || '');
        localStorage.setItem('cs.pcDate', state.pcDate || '');
        localStorage.setItem('cs.preset', state.preset || '');
        localStorage.setItem('cs.items', JSON.stringify(state.items.map((it) => ({
          id: it.id, kind: it.kind, type: it.type, frame: it.frame, style: it.style,
          x: +it.x.toFixed(4), y: +it.y.toFixed(4), w: Math.round(it.w), fs: Math.round(it.fs || 0),
          rot: +(it.rot || 0).toFixed(4), text: it.text || '', caption: it.caption || '', src: it.src || ''
        }))));
      } catch (e) {
        toast('사진이 많아 저장 공간이 부족해요. 사진 몇 장을 빼고 다시 해 보세요.');
      }
    }, 350);
  }

  const OLD_TYPES = { husband: 'dad', wife: 'mom', grandchild: 'son', grandmaGirl: 'grandma' };
  function restore() {
    try {
      try { vip = localStorage.getItem('cs.vip') === '1'; } catch (e) { vip = false; }
      const my = localStorage.getItem('cs.myBg');
      if (my && my.indexOf('data:image/') === 0) state.myBg = my;
      const bg = localStorage.getItem('cs.bg');
      let lockedTheme = '';
      if (bg === 'mine' && state.myBg) state.bg = 'mine';
      else if (bg === 'blank') state.bg = 'blank';
      else if (bg && BGS.some((b) => b.id === bg)) {
        const cdef = BGS.find((b) => b.id === bg);
        if (isBgLocked(bg) && !vip) {
          /* 잠긴 배경은 비밀코드를 넣기 전에는 열리지 않는다 — 무료 대표 배경으로 시작 */
          state.bg = 'sunlit';
          lockedTheme = cdef.theme;
        } else state.bg = bg;
      }
      if (state.bg !== 'mine' && state.bg !== 'blank') {
        const cdef = BGS.find((b) => b.id === state.bg) || BGS[0];
        state.theme = lockedTheme || cdef.theme;
      } else {
        try {
          const t = sessionStorage.getItem('cs.theme');
          if (BG_THEMES.some((x) => x.id === t)) state.theme = t;
        } catch (e) { }
      }
      const mode = localStorage.getItem('cs.mode');
      if (mode === 'mono' || mode === 'color') state.mode = mode;
      const ph = localStorage.getItem('cs.phrase');
      if (ph !== null) state.phrase = ph;
      const fo = localStorage.getItem('cs.font');
      if (fo && FONTS[fo]) state.font = fo;
      const bn = localStorage.getItem('cs.banner');
      if (bn && BANNERS.some((b) => b.id === bn)) state.banner = bn;
      const ts = localStorage.getItem('cs.tagStyle');
      if (ts && TAG_STYLES.some((t) => t.id === ts)) state.tagStyle = ts;
      const wasPostcard = localStorage.getItem('cs.postcard') === '1';
      const fm = localStorage.getItem('cs.format');
      if (fm && FORMATS.some((f) => f.id === fm)) state.format = fm;
      else if (wasPostcard) state.format = 'postcard';   /* 예전 ‘엽서 여백’ 저장값 이어받기 */
      const pto = localStorage.getItem('cs.pcTo'); if (pto !== null) state.pcTo = pto;
      const pfr = localStorage.getItem('cs.pcFrom'); if (pfr !== null) state.pcFrom = pfr;
      const pdt = localStorage.getItem('cs.pcDate'); if (pdt !== null) state.pcDate = pdt;
      state.preset = localStorage.getItem('cs.preset') || '';
      const raw = localStorage.getItem('cs.items');
      if (raw) {
        const arr = JSON.parse(raw);
        if (Array.isArray(arr)) {
          state.items = arr.filter((it) => it && it.kind).map((it) => {
            let type = it.type;
            if (OLD_TYPES[type]) type = OLD_TYPES[type];
            if (it.kind === 'sticker' && !STICKERS[type]) return null;
            let frame = it.frame || 'gold';
            if (frame === 'circle') frame = 'gold';
            if (!FRAMES.some((f) => f.id === frame)) frame = 'gold';
            return {
              id: it.id || newId(), kind: it.kind, type: type, frame: frame,
              style: TAG_STYLES.some((s) => s.id === it.style) ? it.style : 'ribbon',
              x: +it.x || 0.5, y: +it.y || 0.5, w: +it.w || 300, fs: +it.fs || 0,
              rot: +it.rot || 0, text: it.text || '', caption: it.caption || '', src: it.src || ''
            };
          }).filter(Boolean);
          state.items.forEach((it) => {
            if (it.kind === 'tag' && !it.fs) it.fs = Math.max(28, Math.min(80, Math.round((it.w || 300) * 0.16)));
            if (it.kind === 'sticker' && it.w > 520) it.w = 520;
          });
        }
      }
    } catch (e) { }
  }

  /* ══════════════════════ 알림 ══════════════════════ */
  let toastTimer = null;
  function toast(msg) {
    const t = $('#toast');
    t.textContent = msg;
    t.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { t.hidden = true; }, 2800);
  }

  /* ══════════════════════ 화면 만들기 ══════════════════════ */
  /* 저장 모양에 따른 문서 크기 — 카톡 짤은 1:1(1080×1080) */
  function docDims(format) {
    return { w: 1080, h: format === 'emoji' ? 1080 : 1440 };
  }
  function setDocDims(format) {
    const d = docDims(format);
    DOC_W = d.w; DOC_H = d.h;
  }
  /* 무대 캔버스·몸통 클래스를 저장 모양에 맞춘다 */
  function applyFormat() {
    setDocDims(state.format);
    cv.width = DOC_W; cv.height = DOC_H;
    cv.style.aspectRatio = DOC_W + ' / ' + DOC_H;
    const sq = state.format === 'emoji';
    cv.classList.toggle('is-square', sq);
    document.body.classList.toggle('fmt-postcard', state.format === 'postcard');
    document.body.classList.toggle('fmt-emoji', sq);
  }
  function buildFormatRow() {
    const row = $('#formatRow');
    if (!row) return;
    row.innerHTML = '';
    FORMATS.forEach((f) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'fmt' + (state.format === f.id ? ' is-on' : '');
      b.dataset.format = f.id;
      b.setAttribute('aria-pressed', state.format === f.id ? 'true' : 'false');
      b.innerHTML = '<span class="fmt-emoji" aria-hidden="true">' + f.emoji + '</span>' +
        '<b>' + f.name + '</b><span>' + f.sub + '</span>';
      b.addEventListener('click', () => setFormat(f.id));
      row.appendChild(b);
    });
  }
  function syncFormatUI() {
    $$('#formatRow .fmt').forEach((el) => {
      const on = el.dataset.format === state.format;
      el.classList.toggle('is-on', on);
      el.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
    const hint = $('#formatHint');
    if (hint) hint.textContent = FORMAT_HINTS[state.format] || '';
    const pf = $('#postcardFields');
    if (pf) pf.hidden = state.format !== 'postcard';
    const en = $('#emojiNote');
    if (en) en.hidden = state.format !== 'emoji';
    const rng = $('#sizeRange');
    if (rng) { /* 도구 막대 크기 범위는 그대로 */ }
  }
  function setFormat(id) {
    if (!FORMATS.some((f) => f.id === id)) return;
    if (state.format === id) return;
    state.format = id;
    applyFormat();
    syncFormatUI();
    schedule(); persist();
    toast(id === 'postcard' ? '💌 예쁜 엽서로 바꿨어요' : id === 'emoji' ? '😊 카톡 짤(1:1)로 바꿨어요' : '🖼️ 기본 그림(3:4)으로 바꿨어요');
  }

  /* ══════════════════════ VIP 비밀코드 모달 ══════════════════════ */
  function saveVip() { try { localStorage.setItem('cs.vip', '1'); } catch (e) { } }
  function openVipModal(pendingBg) {
    if (vip) return;
    const sheet = $('#vipSheet');
    if (!sheet) return;
    vipPendingBg = pendingBg || '';
    vipReturnFocus = document.activeElement;
    const msg = $('#vipMsg'), inp = $('#vipCode');
    if (msg) { msg.hidden = true; msg.textContent = ''; }
    if (inp) {
      inp.value = '';
      inp.classList.remove('is-err');
      inp.removeAttribute('aria-invalid');
    }
    sheet.hidden = false;
    document.body.classList.add('vip-open');
    setTimeout(() => { try { if (inp) inp.focus(); } catch (e) { } }, 60);
  }
  function closeVipModal(keepFocus) {
    const sheet = $('#vipSheet');
    if (!sheet || sheet.hidden) return;
    sheet.hidden = true;
    document.body.classList.remove('vip-open');
    vipPendingBg = '';
    const f = vipReturnFocus;
    vipReturnFocus = null;
    if (!keepFocus && f && f.focus) { try { f.focus(); } catch (e) { } }
  }
  function vipFail(text) {
    const msg = $('#vipMsg'), inp = $('#vipCode');
    if (msg) { msg.textContent = text; msg.hidden = false; }
    if (inp) {
      inp.classList.remove('is-err');
      inp.classList.add('is-err');
      inp.setAttribute('aria-invalid', 'true');
      try { inp.focus(); inp.select(); } catch (e) { }
    }
  }
  function vipUnlock(pendingBg) {
    vip = true;
    saveVip();
    applyVipUI();
    if (pendingBg && isBgLocked(pendingBg)) selectBg(pendingBg);
    toast('🔓 VIP 열림! 배경 ' + vipBgCount() + '종과 연하장 프롬프트 50선이 모두 열렸어요');
  }
  function applyVipCode() {
    if (vip) { closeVipModal(); return; }
    const inp = $('#vipCode');
    const raw = inp ? (inp.value || '').trim() : '';   /* 앞뒤 공백은 무시 */
    if (!raw) { vipFail('비밀코드를 입력해 주세요.'); return; }
    if (raw.toUpperCase() === VIP_CODE) {              /* 대소문자는 가리지 않는다 */
      const target = vipPendingBg;
      closeVipModal(true);
      vipUnlock(target);
      return;
    }
    vipFail('비밀코드가 맞지 않아요. 책 · PDF 첫 장의 코드를 다시 확인해 주세요.');
  }
  function applyVipUI() {
    const n = vipBgCount();
    const block = $('#vipBlock');
    if (block) block.classList.toggle('is-open', vip);
    const head = $('#vipHead');
    if (head) head.innerHTML = (vip
      ? '🔓 VIP 배경 <span class="vip-count" id="vipCount">' + n + '종</span>'
      : '🔒 VIP 구매자 전용 배경 <span class="vip-count" id="vipCount">' + n + '종</span>');
    const btn = $('#vipOpenBtn');
    if (btn) {
      btn.textContent = vip ? '🔓 VIP 열림 · 모두 사용 가능' : '🔑 VIP 코드로 전체 열기';
      btn.classList.toggle('is-open', vip);
    }
    const sub = $('#vipSub');
    if (sub) sub.textContent = vip
      ? '비밀코드로 열렸어요 · 주제별 ' + n + '종 배경을 모두 자유롭게 쓸 수 있어요'
      : '《세상에서 제일 예쁜 카페》 구매자 전용 배경 · 비밀코드 하나로 ' + n + '종이 열려요';
    buildThemeTabs();
    buildBgRow();
    buildXmasTabs();
    buildXmasList();
  }

  /* ══════════════════════ 🎄 크리스마스·2027 연하장 50선 ══════════════════════
     xmas-data.js의 XMAS_CARDS — 주제 5개 × 10개 = 50개.
     주제마다 앞 2개(모두 10개)는 무료 맛보기, 나머지 40개는 VIP 비밀코드(CAFE2026)로 연다. */
  const XMAS = window.XMAS_CARDS || { groups: [], links: {}, title: '' };
  const XMAS_FREE_PER_GROUP = 2;
  let xmasGroup = (XMAS.groups && XMAS.groups[0] && XMAS.groups[0].id) || 'parents';

  function xmasGroups() { return XMAS.groups || []; }
  function isXmasFree(item, idx) { return idx < XMAS_FREE_PER_GROUP; }
  function xmasItemUnlocked(item, idx) { return vip || isXmasFree(item, idx); }
  function xmasFreeCount() {
    return xmasGroups().reduce((n, g) => n + Math.min(XMAS_FREE_PER_GROUP, g.items.length), 0);
  }
  function xmasTotalCount() {
    return xmasGroups().reduce((n, g) => n + g.items.length, 0);
  }
  function xmasEsc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
  }
  function xmasTagClass(tag) {
    if (/크리스마스/.test(tag)) return 't-xmas';
    if (/새해/.test(tag)) return 't-ny';
    return 't-end';
  }
  function xmasGroupOf(id) { return xmasGroups().find((g) => g.id === id) || xmasGroups()[0]; }

  function buildXmasTabs() {
    const row = $('#xmasTabs');
    if (!row) return;
    row.innerHTML = '';
    xmasGroups().forEach((g) => {
      const free = Math.min(XMAS_FREE_PER_GROUP, g.items.length);
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'xtab' + (xmasGroup === g.id ? ' is-on' : '');
      b.dataset.xgroup = g.id;
      b.setAttribute('role', 'tab');
      b.setAttribute('aria-selected', xmasGroup === g.id ? 'true' : 'false');
      b.innerHTML = '<span aria-hidden="true">' + g.emoji + '</span>' +
        '<span>' + xmasEsc(g.name) + '</span>' +
        '<span class="xcnt">' + (vip ? g.items.length + '선' : free + '/' + g.items.length) + '</span>';
      b.addEventListener('click', () => {
        xmasGroup = g.id;
        buildXmasTabs();
        buildXmasList();
      });
      row.appendChild(b);
    });
  }

  function xmasCardHTML(it, idx) {
    const open = xmasItemUnlocked(it, idx);
    const no = String(it.no).padStart(2, '0');
    const freeRibbon = open && !vip && isXmasFree(it, idx) ? '무료 맛보기' : '';
    const head = '<div class="xc-head">' +
      '<span class="xc-no">' + no + '</span>' +
      '<span class="xc-tag ' + xmasTagClass(it.tag) + '">' + xmasEsc(it.tag) + '</span>' +
      (freeRibbon ? '<span class="xc-free">' + freeRibbon + '</span>' : '') +
      '<span class="xc-ratio">추천 비율 ' + xmasEsc(it.ratio || '3:4') + '</span>' +
      '</div>';
    if (!open) {
      return '<article class="xcard is-locked" data-no="' + it.no + '">' + head +
        '<h3 class="xc-title">' + xmasEsc(it.title) + '</h3>' +
        '<div class="xc-lock">🔒 이 인사말과 프롬프트는 <b>전체 50선</b>에 들어 있어요.</div>' +
        '<div class="xc-lock-actions">' +
          '<button class="xc-copy" type="button" data-xvip="1">🔑 비밀코드로 열기</button>' +
          '<a class="xc-copy" href="' + xmasEsc((XMAS.links && XMAS.links.littly) || 'https://litt.ly/_leki97') + '" target="_blank" rel="noopener">🛒 PDF 구매</a>' +
        '</div></article>';
    }
    return '<article class="xcard is-open" data-no="' + it.no + '">' + head +
      '<h3 class="xc-title">' + xmasEsc(it.title) + '</h3>' +
      '<div class="xc-sec greet"><div class="xc-lbl">💌 완성 인사말</div>' +
        '<p class="xc-greet">' + xmasEsc(it.greeting) + '</p>' +
        '<button class="xc-copy greet" type="button" data-xcopy="greeting" data-no="' + it.no + '">📋 인사말 복사</button></div>' +
      '<div class="xc-sec prompt"><div class="xc-lbl">🎨 AI 그림 프롬프트</div>' +
        '<p class="xc-prompt">' + xmasEsc(it.prompt) + '</p>' +
        '<button class="xc-copy prompt" type="button" data-xcopy="prompt" data-no="' + it.no + '">🎨 프롬프트 복사</button></div>' +
      '</article>';
  }

  function buildXmasList() {
    const list = $('#xmasList');
    if (!list) return;
    const g = xmasGroupOf(xmasGroup);
    if (!g) { list.innerHTML = ''; return; }
    list.innerHTML = g.items.map((it, i) => xmasCardHTML(it, i)).join('');
    const cnt = $('#xmasCount');
    if (cnt) cnt.innerHTML = vip
      ? '🔓 전체 <b>' + xmasTotalCount() + '</b>선 모두 열림'
      : '🎁 무료 맛보기 <b>' + xmasFreeCount() + '</b> / 전체 <b>' + xmasTotalCount() + '</b>선';
    const ob = $('#xmasOpenBtn');
    if (ob) {
      ob.textContent = vip ? '🔓 비밀코드 열림 · 전체 사용 가능' : '🔑 비밀코드로 전체 열기';
      ob.classList.toggle('is-open', vip);
    }
  }

  function findXmasItem(no) {
    const gs = xmasGroups();
    for (let gi = 0; gi < gs.length; gi++) {
      const g = gs[gi];
      const idx = g.items.findIndex((it) => String(it.no) === String(no));
      if (idx >= 0) return { g: g, it: g.items[idx], idx: idx };
    }
    return null;
  }
  function xmasLegacyCopy(text) {
    try {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.setAttribute('readonly', '');
      ta.style.position = 'fixed'; ta.style.left = '-9999px'; ta.style.top = '0';
      document.body.appendChild(ta);
      ta.focus(); ta.select();
      ta.setSelectionRange(0, text.length);
      const ok = document.execCommand('copy');
      ta.remove();
      return ok;
    } catch (e) { return false; }
  }
  function copyToClipboard(text, done) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(() => done(true)).catch(() => done(xmasLegacyCopy(text)));
      return;
    }
    done(xmasLegacyCopy(text));
  }
  function xmasFlash(btn, ok) {
    if (!btn) return;
    const old = btn.dataset.label || btn.textContent;
    btn.dataset.label = old;
    btn.textContent = ok ? '✅ 복사했어요!' : '복사가 막혔어요 · 다시 눌러 주세요';
    btn.classList.add('is-done');
    clearTimeout(btn._t);
    btn._t = setTimeout(() => { btn.textContent = btn.dataset.label; btn.classList.remove('is-done'); }, 1600);
  }
  function handleXmasCopy(btn) {
    const kind = btn.dataset.xcopy;
    const found = findXmasItem(btn.dataset.no);
    if (!found) return;
    const text = kind === 'prompt' ? found.it.prompt : found.it.greeting;
    copyToClipboard(text, (ok) => {
      xmasFlash(btn, ok);
      toast(ok
        ? (kind === 'prompt' ? '🎨 프롬프트를 복사했어요 · AI 그림 앱에 붙여넣어 보세요' : '📋 인사말을 복사했어요 · 그림이나 카톡에 붙여넣어 보세요')
        : '복사가 막혔어요. 잠시 뒤 다시 눌러 주세요');
    });
  }
  function gotoStep(n) {
    const b = $('.step[data-step="' + n + '"]');
    if (b) b.click();
  }

  function selectBg(id) {
    if (isBgLocked(id) && !vip) { openVipModal(id); return; }
    state.bg = id;
    state.preset = '';
    if (id !== 'mine' && id !== 'blank') {
      const def = BGS.find((x) => x.id === id);
      if (def) ensureBgImage(def);
    }
    $$('.bg-card').forEach((el) => el.classList.toggle('is-on', el.dataset.bg === id));
    buildPresetRow();
    schedule(); persist();
    if (state.mode === 'mono') monoBg(bgDef());
  }

  function buildThemeTabs() {
    const row = $('#themeTabs');
    if (!row) return;
    row.innerHTML = '';
    BG_THEMES.forEach((t) => {
      const n = BGS.filter((b) => b.theme === t.id && isBgLocked(b.id)).length;
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'theme-tab' + (state.theme === t.id ? ' is-on' : '');
      b.dataset.theme = t.id;
      b.setAttribute('role', 'tab');
      b.setAttribute('aria-selected', state.theme === t.id ? 'true' : 'false');
      b.innerHTML = '<span class="tt-emoji" aria-hidden="true">' + t.emoji + '</span>' +
        '<span class="tt-name">' + t.name + '</span>' +
        '<span class="tt-count">' + n + '</span>';
      b.addEventListener('click', () => {
        state.theme = t.id;
        try { sessionStorage.setItem('cs.theme', t.id); } catch (e) { }
        $$('.theme-tab').forEach((el) => {
          const on = el.dataset.theme === t.id;
          el.classList.toggle('is-on', on);
          el.setAttribute('aria-selected', on ? 'true' : 'false');
        });
        buildBgRow();
        BGS.filter((x) => x.theme === t.id).forEach((x) => ensureBgImage(x));
      });
      row.appendChild(b);
    });
  }

  /* VIP 배경 줄 — 무료 4장을 뺀 26종. 비밀코드 전에는 🔒 배지와 흐림 표시, 누르면 모달 */
  function buildBgRow() {
    const row = $('#bgRow');
    if (!row) return;
    row.innerHTML = '';
    const locked = !vip;
    BGS.filter((b) => b.theme === state.theme && isBgLocked(b.id)).forEach((b) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'bg-card' + (state.bg === b.id ? ' is-on' : '') + (locked ? ' is-locked' : '');
      btn.dataset.bg = b.id;
      if (locked) btn.setAttribute('aria-label', '잠긴 배경 · VIP 비밀코드 필요: ' + b.name);
      btn.innerHTML =
        '<span class="thumb"><img src="' + b.file + '" alt="' + b.name + '">' +
        (locked ? '<span class="lock-badge" aria-hidden="true">🔒</span>' : '') +
        '<span class="tick">✓</span></span>' +
        '<span class="name">' + b.name + '</span>' +
        '<span class="sub">' + (locked ? 'VIP 전용' : b.sub) + '</span>';
      btn.addEventListener('click', () => selectBg(b.id));
      row.appendChild(btn);
      ensureBgImage(b);
    });
  }

  /* 무료 체험 배경 줄 — 내 책 사진 · 대표 4장 · 빈 도화지 */
  function buildFreeRow() {
    const row = $('#freeRow');
    if (!row) return;
    row.innerHTML = '';

    if (state.myBg) {
      const mine = document.createElement('button');
      mine.type = 'button';
      mine.className = 'bg-card mybg-pick' + (state.bg === 'mine' ? ' is-on' : '');
      mine.dataset.bg = 'mine';
      mine.innerHTML =
        '<span class="thumb"><img src="' + state.myBg + '" alt="내가 칠한 책 사진">' +
        '<span class="free-ribbon">무료</span><span class="tick">✓</span></span>' +
        '<span class="name">내가 칠한 책 사진</span>' +
        '<span class="sub">내 사진 배경</span>';
      mine.addEventListener('click', () => selectBg('mine'));
      row.appendChild(mine);
    } else {
      const empty = document.createElement('button');
      empty.type = 'button';
      empty.className = 'bg-card mybg-empty';
      empty.id = 'mineEmptyBtn';
      empty.innerHTML =
        '<span class="thumb"><span class="mybg-plus" aria-hidden="true">📷</span>' +
        '<span class="free-ribbon">무료</span></span>' +
        '<span class="name">내가 칠한 책 사진</span>' +
        '<span class="sub">눌러서 사진 고르기</span>';
      empty.addEventListener('click', () => { const inp = $('#bookPhotoInput'); if (inp) inp.click(); });
      row.appendChild(empty);
    }

    FREE_BGS.forEach((id) => {
      const b = BGS.find((x) => x.id === id);
      if (!b) return;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'bg-card free-card' + (state.bg === b.id ? ' is-on' : '');
      btn.dataset.bg = b.id;
      btn.innerHTML =
        '<span class="thumb"><img src="' + b.file + '" alt="' + b.name + '">' +
        '<span class="free-ribbon">무료</span><span class="tick">✓</span></span>' +
        '<span class="name">' + b.name + '</span>' +
        '<span class="sub">' + b.sub + '</span>';
      btn.addEventListener('click', () => selectBg(b.id));
      row.appendChild(btn);
      ensureBgImage(b);
    });

    const blank = document.createElement('button');
    blank.type = 'button';
    blank.id = 'blankBtn';
    blank.className = 'bg-card blank-pick' + (state.bg === 'blank' ? ' is-on' : '');
    blank.dataset.bg = 'blank';
    blank.innerHTML =
      '<span class="thumb"><span class="blank-ico" aria-hidden="true">🎨</span>' +
      '<span class="free-ribbon">무료</span><span class="tick">✓</span></span>' +
      '<span class="name">빈 도화지</span>' +
      '<span class="sub">빈 종이에 내 마음대로</span>';
    blank.addEventListener('click', () => selectBg('blank'));
    row.appendChild(blank);
  }

  function buildPresetRow() {
    const row = $('#presetRow');
    row.innerHTML = '';
    const list = PRESETS[state.bg] || [];
    const sub = $('#presetSub');
    if (sub) sub.textContent = list.length
      ? '누르면 그림·스티커·문구가 알맞은 자리에 한 번에 놓여요'
      : (state.bg === 'mine'
        ? '내 사진 배경은 스티커를 자유롭게 놓아 꾸밀 수 있어요'
        : state.bg === 'blank'
          ? '빈 도화지에는 스티커를 자유롭게 놓아 꾸밀 수 있어요'
          : '이 그림은 추천 구도 없이 스티커를 자유롭게 놓아 꾸밀 수 있어요');
    row.hidden = list.length === 0;
    list.forEach((p) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'preset-card' + (state.preset === p.id ? ' is-on' : '');
      const c = document.createElement('canvas');
      c.width = 224; c.height = 298;
      c.className = 'preset-thumb';
      try { drawPresetThumb(p, c); } catch (e) { }
      const nm = document.createElement('span');
      nm.className = 'preset-name';
      nm.textContent = p.name;
      b.appendChild(c); b.appendChild(nm);
      b.addEventListener('click', () => applyPreset(p));
      row.appendChild(b);
    });
  }

  function buildCatRow() {
    const row = $('#catRow');
    row.innerHTML = '';
    CATS.forEach((k) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'cat' + (state.cat === k.id ? ' is-on' : '');
      b.textContent = k.name;
      b.addEventListener('click', () => {
        state.cat = k.id;
        $$('.cat').forEach((el) => el.classList.toggle('is-on', el.textContent === k.name));
        buildStickerGrid();
      });
      row.appendChild(b);
    });
  }

  function buildStickerGrid() {
    const grid = $('#stickerGrid');
    grid.innerHTML = '';
    Object.keys(STICKERS).filter((k) => STICKERS[k].cat === state.cat).forEach((type) => {
      const def = STICKERS[type];
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'sticker-btn';
      if (def.builtin) {
        /* 내장 스티커는 그림 파일 대신 캔버스로 그려 견본을 만든다 */
        const tc = document.createElement('canvas');
        tc.width = 132; tc.height = 132;
        tc.setAttribute('aria-hidden', 'true');
        const tx = tc.getContext('2d');
        const bc = builtinCanvas(type, false);
        if (bc) {
          const ar = def.cr || 1;
          let dw = 120, dh = dw * ar;
          if (dh > 120) { dh = 120; dw = dh / ar; }
          tx.drawImage(bc, (132 - dw) / 2, (132 - dh) / 2, dw, dh);
        }
        b.appendChild(tc);
      } else {
        const im = document.createElement('img');
        im.src = 'assets/stickers/' + type + '.webp';
        im.alt = '';
        im.loading = 'lazy';
        b.appendChild(im);
      }
      const sp = document.createElement('span');
      sp.textContent = def.name;
      b.appendChild(sp);
      b.addEventListener('click', () => addSticker(type));
      grid.appendChild(b);
    });
  }

  function buildTagStyleChips() {
    const box = $('#tagStyleChips');
    box.innerHTML = '';
    TAG_STYLES.forEach((s) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'chip xs' + (state.tagStyle === s.id ? ' is-on' : '');
      b.dataset.tstyle = s.id;
      b.textContent = s.name;
      b.addEventListener('click', () => {
        state.tagStyle = s.id;
        $$('#tagStyleChips .chip').forEach((el) => el.classList.toggle('is-on', el.dataset.tstyle === s.id));
        const it = currentItem();
        if (it && it.kind === 'tag') {
          it.style = s.id;
          syncTools(); schedule(); persist();
        }
      });
      box.appendChild(b);
    });
  }

  function buildTagChips() {
    const box = $('#tagChips');
    box.innerHTML = '';
    TAG_PRESETS.forEach((t) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'tag-chip';
      b.textContent = t;
      b.addEventListener('click', () => addTag(t));
      box.appendChild(b);
    });
  }

  function buildPhraseChips() {
    const box = $('#phraseChips');
    box.innerHTML = '';
    PHRASES.forEach((t) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'chip xs';
      b.textContent = t;
      b.addEventListener('click', () => {
        state.phrase = t;
        $('#phrase').value = t;
        schedule(); persist();
      });
      box.appendChild(b);
    });
  }

  function buildFontChips() {
    const box = $('#fontChips');
    box.innerHTML = '';
    Object.keys(FONTS).forEach((k) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'chip xs' + (state.font === k ? ' is-on' : '');
      b.style.fontFamily = FONTS[k].css;
      b.style.fontSize = '15px';
      b.textContent = FONTS[k].name;
      b.addEventListener('click', () => {
        state.font = k;
        $$('#fontChips .chip').forEach((el) => el.classList.toggle('is-on', el === b));
        schedule(); persist();
      });
      box.appendChild(b);
    });
  }

  function buildBannerChips() {
    const box = $('#bannerChips');
    box.innerHTML = '';
    BANNERS.forEach((s) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'chip xs' + (state.banner === s.id ? ' is-on' : '');
      b.textContent = s.name;
      b.addEventListener('click', () => {
        state.banner = s.id;
        $$('#bannerChips .chip').forEach((el) => el.classList.toggle('is-on', el === b));
        schedule(); persist();
      });
      box.appendChild(b);
    });
  }

  function syncAllUI() {
    $$('.bg-card').forEach((el) => el.classList.toggle('is-on', el.dataset.bg === state.bg));
    $$('.mode').forEach((el) => el.classList.toggle('is-on', el.dataset.mode === state.mode));
    $$('#fontChips .chip').forEach((el) => el.classList.toggle('is-on', el.textContent === (FONTS[state.font] || FONTS.brush).name));
    const bn = BANNERS.find((b) => b.id === state.banner) || BANNERS[0];
    $$('#bannerChips .chip').forEach((el) => el.classList.toggle('is-on', el.textContent === bn.name));
    $$('#tagStyleChips .chip').forEach((el) => el.classList.toggle('is-on', el.dataset.tstyle === state.tagStyle));
    $$('#framePick .chip').forEach((el) => el.classList.toggle('is-on', el.dataset.frame === state.pendingFrame));
    const ph = $('#phrase');
    if (document.activeElement !== ph) ph.value = state.phrase;
    syncFormatUI();
    buildPresetRow();
    syncTools();
    setUndoUI();
  }

  /* ══════════════════════ 항목 추가 ══════════════════════ */
  function addSticker(type) {
    const def = STICKERS[type];
    const r = (STK[type] && STK[type].cr) || 1.3;
    let w = (def.dh || 420) / r;
    if (w > 520) w = 520;
    const bandTop = (DOC_H - 182) / DOC_H;
    const it = {
      id: newId(), kind: 'sticker', type,
      x: 0.5 + (Math.random() - 0.5) * 0.16,
      y: 0.5 + (Math.random() - 0.5) * 0.10,
      w: w, rot: 0
    };
    if (def.cat === 'people') it.y = Math.min(it.y, bandTop - (w * r) / 2 / DOC_H - 0.02);
    state.items.push(it);
    state.sel = it.id;
    syncTools();
    schedule(); persist();
    toast(def.name + ' 스티커를 올렸어요');
  }

  function addTag(text) {
    if (!text) return;
    const it = {
      id: newId(), kind: 'tag', text, style: state.tagStyle, fs: 46,
      x: 0.5, y: 0.42, rot: -0.02, w: 300
    };
    state.items.push(it);
    state.sel = it.id;
    syncTools();
    schedule(); persist();
  }

  function addPhoto(src) {
    const photos = state.items.filter((i) => i.kind === 'photo');
    /* 비어 있는 액자 자리(사진 넣기)가 있으면 그곳에 바로 넣는다 */
    const empty = photos.find((p) => !p.src);
    if (empty) {
      empty.src = src;
      state.sel = empty.id;
      syncTools();
      schedule(); persist();
      toast('액자 자리에 사진을 넣었어요. 손가락으로 끌어 옮겨 보세요');
      return;
    }
    if (photos.length >= 8) { toast('사진은 8장까지 넣을 수 있어요'); return; }
    /* 지금 배경 추천 구도의 액자 자리에 놓는다 */
    let spot = null;
    (PRESETS[state.bg] || []).some((p) => {
      const s = (p.items || []).find((t) => t.kind === 'photoSlot');
      if (s) { spot = s; return true; }
      return false;
    });
    const it = {
      id: newId(), kind: 'photo', frame: (spot && spot.frame) || state.pendingFrame, src,
      x: spot ? spot.x : 0.5, y: spot ? spot.cy : 0.5, w: spot ? spot.w : 320,
      rot: spot ? (spot.rot || 0) : (Math.random() - 0.5) * 0.05, caption: ''
    };
    state.pendingFrame = it.frame;
    state.items.push(it);
    state.sel = it.id;
    syncTools();
    schedule(); persist();
    toast('사진을 얹었어요. 손가락으로 끌어 옮겨 보세요');
  }

  function select(id) {
    state.sel = id;
    syncTools();
    schedule();
  }
  function currentItem() {
    return state.items.find((i) => i.id === state.sel) || null;
  }

  function syncTools() {
    const it = currentItem();
    const tools = $('#tools');
    $('#stageHint').classList.toggle('is-off', !!it);
    document.body.classList.toggle('has-tools', !!it);
    if (!it) { tools.hidden = true; return; }
    tools.hidden = false;
    const rng = $('#sizeRange');
    if (it.kind === 'tag') {
      rng.min = 26; rng.max = 92; rng.value = Math.round(it.fs || 46);
    } else if (it.kind === 'photo') {
      rng.min = 140; rng.max = 520; rng.value = Math.round(it.w);
    } else {
      rng.min = 70; rng.max = 760; rng.value = Math.round(it.w);
    }
    $('#frameRow').hidden = it.kind !== 'photo';
    $('#tagStyleRow').hidden = it.kind !== 'tag';
    $('#tagEditRow').hidden = it.kind !== 'tag';
    if (it.kind === 'photo') {
      $$('#frameEdit .chip').forEach((el) => el.classList.toggle('is-on', el.dataset.frame === it.frame));
    }
    if (it.kind === 'tag') {
      $$('#tagStyleEdit .chip').forEach((el) => el.classList.toggle('is-on', el.dataset.tstyle === it.style));
      const inp = $('#tagText');
      if (document.activeElement !== inp) inp.value = it.text || '';
    }
  }

  /* ══════════════════════ 캔버스 조작 ══════════════════════
     화면 좌표 → 그림 좌표. 예쁜 엽서에서는 그림이 종이 안의 작은 사진창 안에
     축소돼 들어 있으므로 그 창을 거슬러 올라가 자리를 계산한다. */
  function clientToDoc(cx, cy) {
    const r = cv.getBoundingClientRect();
    let x = (cx - r.left) / r.width * DOC_W;
    let y = (cy - r.top) / r.height * DOC_H;
    if (state.format === 'postcard') {
      const L = pcLayout(), s = L.ww / DOC_W;
      x = (x - L.wx) / s; y = (y - L.wy) / s;
    }
    return { x: x, y: y };
  }
  function toDoc(ev) { return clientToDoc(ev.clientX, ev.clientY); }
  function pick(pt) {
    for (let i = state.items.length - 1; i >= 0; i--) {
      const it = state.items[i];
      const b = itemBox(it);
      const dx = pt.x - it.x * DOC_W, dy = pt.y - it.y * DOC_H;
      const cos = Math.cos(-(it.rot || 0)), sin = Math.sin(-(it.rot || 0));
      const lx = dx * cos - dy * sin, ly = dx * sin + dy * cos;
      const pad = 10;
      if (Math.abs(lx) <= b.w / 2 + pad && Math.abs(ly) <= b.h / 2 + pad) return it;
    }
    return null;
  }

  /* ★ 터치 스크롤 수정 — 그림 빈 곳을 손가락으로 밀면 페이지가 그대로 내려가고,
     스티커를 잡았을 때만(그때만) 스크롤을 막고 스티커를 움직인다. */
  let drag = null;
  let blankTap = null;

  cv.addEventListener('pointerdown', (ev) => {
    const pt = toDoc(ev);
    const hit = pick(pt);
    if (hit) {
      select(hit.id);
      drag = { id: hit.id, pid: ev.pointerId, dx: pt.x - hit.x * DOC_W, dy: pt.y - hit.y * DOC_H, moved: false };
      blankTap = null;
      if (cv.setPointerCapture) { try { cv.setPointerCapture(ev.pointerId); } catch (e) { } }
      if (ev.pointerType === 'mouse') ev.preventDefault();
    } else {
      drag = null;
      /* 빈 곳을 살짝 놀리면 선택 해제, 밀어서 스크롤하면 그대로 둔다 */
      blankTap = { pid: ev.pointerId, x: ev.clientX, y: ev.clientY };
    }
  });
  cv.addEventListener('pointermove', (ev) => {
    if (blankTap && blankTap.pid === ev.pointerId) {
      if (Math.abs(ev.clientX - blankTap.x) + Math.abs(ev.clientY - blankTap.y) > 10) blankTap = null;
    }
    if (!drag || drag.pid !== ev.pointerId) return;
    const it = state.items.find((i) => i.id === drag.id);
    if (!it) return;
    const pt = toDoc(ev);
    it.x = Math.min(1.2, Math.max(-0.2, (pt.x - drag.dx) / DOC_W));
    it.y = Math.min(1.2, Math.max(-0.2, (pt.y - drag.dy) / DOC_H));
    drag.moved = true;
    state.preset = '';
    schedule();
    if (ev.pointerType === 'mouse') ev.preventDefault();
  });
  cv.addEventListener('pointerup', (ev) => {
    if (drag && drag.pid === ev.pointerId) {
      if (drag.moved) persist();
      drag = null;
    }
    if (blankTap && blankTap.pid === ev.pointerId) {
      const moved = Math.abs(ev.clientX - blankTap.x) + Math.abs(ev.clientY - blankTap.y);
      if (moved <= 10) select(null);
      blankTap = null;
    }
  });
  cv.addEventListener('pointercancel', (ev) => {
    if (drag && drag.pid === ev.pointerId) drag = null;
    blankTap = null;
  });
  /* 스티커를 잡은 터치일 때만 브라우저 스크롤을 막는다 (빈 곳 터치는 그대로 스크롤) */
  cv.addEventListener('touchstart', (ev) => {
    if (drag && ev.touches.length === 1) ev.preventDefault();
  }, { passive: false });
  cv.addEventListener('touchmove', (ev) => {
    if (drag) ev.preventDefault();
  }, { passive: false });

  /* 도구 버튼 */
  document.addEventListener('click', (ev) => {
    const btn = ev.target.closest('[data-act]');
    if (!btn) return;
    const it = currentItem();
    if (!it) return;
    const act = btn.dataset.act;
    if (act === 'smaller') {
      if (it.kind === 'tag') it.fs = Math.max(26, (it.fs || 46) * 0.88);
      else it.w = Math.max(60, it.w * 0.88);
    }
    if (act === 'bigger') {
      if (it.kind === 'tag') it.fs = Math.min(92, (it.fs || 46) * 1.12);
      else it.w = Math.min(760, it.w * 1.12);
    }
    if (act === 'rotL') it.rot = (it.rot || 0) - 0.14;
    if (act === 'rotR') it.rot = (it.rot || 0) + 0.14;
    if (act === 'front') {
      const i = state.items.indexOf(it);
      state.items.splice(i, 1);
      state.items.push(it);
    }
    if (act === 'del') {
      const i = state.items.indexOf(it);
      state.items.splice(i, 1);
      state.sel = null;
      syncTools();
      persist();
      toast('뺐어요');
    }
    state.preset = '';
    syncTools();
    schedule();
    if (act !== 'del') persist();
  });

  $('#sizeRange').addEventListener('input', (ev) => {
    const it = currentItem();
    if (!it) return;
    if (it.kind === 'tag') it.fs = +ev.target.value; else it.w = +ev.target.value;
    schedule();
  });
  $('#sizeRange').addEventListener('change', () => { if (currentItem()) persist(); });

  $('#tagText').addEventListener('input', (ev) => {
    const it = currentItem();
    if (!it || it.kind !== 'tag') return;
    it.text = ev.target.value;
    schedule(); persist();
  });

  $('#frameEdit').addEventListener('click', (ev) => {
    const b = ev.target.closest('[data-frame]');
    if (!b) return;
    const it = currentItem();
    if (!it || it.kind !== 'photo') return;
    it.frame = b.dataset.frame;
    state.pendingFrame = b.dataset.frame;
    syncTools(); schedule(); persist();
  });

  $('#tagStyleEdit').addEventListener('click', (ev) => {
    const b = ev.target.closest('[data-tstyle]');
    if (!b) return;
    const it = currentItem();
    if (!it || it.kind !== 'tag') return;
    it.style = b.dataset.tstyle;
    state.tagStyle = b.dataset.tstyle;
    syncTools(); schedule(); persist();
  });

  $('#framePick').addEventListener('click', (ev) => {
    const b = ev.target.closest('[data-frame]');
    if (!b) return;
    state.pendingFrame = b.dataset.frame;
    $$('#framePick .chip').forEach((el) => el.classList.toggle('is-on', el.dataset.frame === state.pendingFrame));
    const it = currentItem();
    if (it && it.kind === 'photo') {
      it.frame = state.pendingFrame;
      syncTools(); schedule(); persist();
    }
  });

  /* 사진 올리기 */
  function downscale(file) {
    return new Promise((res) => {
      const url = URL.createObjectURL(file);
      const im = new Image();
      im.onload = () => {
        const MAX = 760;
        const s = Math.min(1, MAX / Math.max(im.width, im.height));
        const c = document.createElement('canvas');
        c.width = Math.round(im.width * s);
        c.height = Math.round(im.height * s);
        const x = c.getContext('2d');
        x.drawImage(im, 0, 0, c.width, c.height);
        URL.revokeObjectURL(url);
        try { res(c.toDataURL('image/jpeg', 0.82)); }
        catch (e) { res(null); }
      };
      im.onerror = () => { URL.revokeObjectURL(url); res(null); };
      im.src = url;
    });
  }

  /* 연하장 4단계 가이드의 ‘📸 저장한 그림 불러오기’로 열었는지 기억 */
  let photoFromGuide = false;
  $('#photoInput').addEventListener('cancel', () => { photoFromGuide = false; });
  $('#photoInput').addEventListener('change', async (ev) => {
    const f = ev.target.files && ev.target.files[0];
    ev.target.value = '';
    const fromGuide = photoFromGuide;
    photoFromGuide = false;
    if (!f) return;
    toast('사진을 준비하고 있어요');
    const src = await downscale(f);
    if (!src) { toast('이 사진은 열 수 없어요. 다른 사진으로 해 보세요'); return; }
    addPhoto(src);
    if (fromGuide) {
      /* 그림을 올리면 스튜디오 캔버스(스티커 단계)로 자동 이동 */
      gotoStep('2');
      toast('저장한 그림을 불러왔어요 · 산타모자·복주머니·말풍선을 붙여 보세요');
    }
  });

  /* 📸 내가 칠한 책 사진 → 배경 캔버스 (기기 안에서만 처리, 서버 업로드 없음, 3:4 비율에 자동으로 맞춤) */
  function downscaleBg(file) {
    return new Promise((res) => {
      const url = URL.createObjectURL(file);
      const im = new Image();
      im.onload = () => {
        const MAX = 1280;
        const s = Math.min(1, MAX / Math.max(im.width, im.height));
        const c = document.createElement('canvas');
        c.width = Math.max(1, Math.round(im.width * s));
        c.height = Math.max(1, Math.round(im.height * s));
        const x = c.getContext('2d');
        x.fillStyle = '#FFFDF8'; x.fillRect(0, 0, c.width, c.height);
        x.drawImage(im, 0, 0, c.width, c.height);
        URL.revokeObjectURL(url);
        try { res(c.toDataURL('image/jpeg', 0.82)); }
        catch (e) { res(null); }
      };
      im.onerror = () => { URL.revokeObjectURL(url); res(null); };
      im.src = url;
    });
  }

  async function setMyBg(src) {
    state.myBg = src;
    state.bg = 'mine';
    state.preset = '';
    delete imgs.mine;
    monoCache.delete('mine');
    imgs.mine = await loadImg(src);
    buildFreeRow();
    syncAllUI();
    schedule(); persist();
    toast('내가 칠한 책 사진을 배경으로 넣었어요 · 스티커를 올려 꾸며 보세요');
  }

  $('#bookPhotoInput').addEventListener('change', async (ev) => {
    const f = ev.target.files && ev.target.files[0];
    ev.target.value = '';
    if (!f) return;
    if (f.type && f.type.indexOf('image/') !== 0) { toast('사진 파일만 넣을 수 있어요'); return; }
    toast('사진을 배경으로 준비하고 있어요');
    const src = await downscaleBg(f);
    if (!src) { toast('이 사진은 열 수 없어요. 다른 사진으로 해 보세요'); return; }
    await setMyBg(src);
  });

  $('#addTagBtn').addEventListener('click', () => {
    const inp = $('#customTag');
    const v = inp.value.trim();
    if (!v) { inp.focus(); return; }
    addTag(v);
    inp.value = '';
  });

  /* ══ 그림판(무대) 접기·자동 축소 ══
     · 🎄 연하장 탭에서는 그림판을 완전히 접어 가이드·50선·주문서가 화면 전체를 쓴다.
     · 배경·스티커·문구·저장 탭에서 폰으로 아래로 스크롤하면 그림판이 절반 높이로 쏙 작아지고,
       맨 위로 올리면 다시 커진다(작아진 그림판 옆 ‘⤢ 펼치기’ 버튼으로 잠시 크게 볼 수도 있다). */
  const stageWrapEl = $('#stageWrap');
  const stagePeekBtn = $('#stagePeekBtn');
  const stageReturnBtn = $('#stageReturnBtn');
  let lastCanvasStep = '1';
  let stagePinned = false;
  let stageCompactRaf = 0;
  let stageCompactTimer = 0;

  function isWideView() { return window.matchMedia('(min-width:760px)').matches; }
  function activeStepNo() { const on = $('.step.is-on'); return on ? on.dataset.step : '1'; }
  function compactTriggerY() {
    /* 그림판 윗변이 화면 맨 위에 붙는 스크롤 위치 */
    return Math.max(48, (stageWrapEl ? stageWrapEl.offsetTop : 120) - 6);
  }
  function syncStageCompact() {
    if (!stageWrapEl) return;
    const inXmas = activeStepNo() === '5';
    document.body.classList.toggle('is-xmas-step', inXmas);
    if (isWideView() || inXmas) {
      stageWrapEl.classList.remove('is-compact', 'is-pinned');
      stagePinned = false;
      if (stagePeekBtn) {
        stagePeekBtn.setAttribute('aria-pressed', 'false');
        stagePeekBtn.setAttribute('aria-label', '그림판 펼치기');
        stagePeekBtn.textContent = '⤢ 펼치기';
      }
      return;
    }
    if (drag) return; /* 스티커를 끄는 중에는 모양을 바꾸지 않는다 */
    const y = window.scrollY || window.pageYOffset || 0;
    const trigger = compactTriggerY();
    let compact = stageWrapEl.classList.contains('is-compact');
    if (!compact && y > trigger) compact = true;
    else if (compact && y < trigger - 36) { compact = false; stagePinned = false; }
    stageWrapEl.classList.toggle('is-compact', compact);
    stageWrapEl.classList.toggle('is-pinned', compact && stagePinned);
    if (stagePeekBtn) {
      stagePeekBtn.setAttribute('aria-pressed', stagePinned ? 'true' : 'false');
      stagePeekBtn.setAttribute('aria-label', stagePinned ? '그림판 접기' : '그림판 펼치기');
      stagePeekBtn.textContent = stagePinned ? '⤡ 접기' : '⤢ 펼치기';
    }
  }
  function onStageScroll() {
    if (stageCompactRaf) return;
    stageCompactRaf = requestAnimationFrame(() => { stageCompactRaf = 0; syncStageCompact(); });
  }
  window.addEventListener('scroll', onStageScroll, { passive: true });
  window.addEventListener('resize', () => {
    clearTimeout(stageCompactTimer);
    stageCompactTimer = setTimeout(syncStageCompact, 80);
  });
  if (stagePeekBtn) stagePeekBtn.addEventListener('click', () => {
    if (!stageWrapEl.classList.contains('is-compact')) return;
    stagePinned = !stagePinned;
    syncStageCompact();
  });
  if (stageReturnBtn) stageReturnBtn.addEventListener('click', () => {
    gotoStep(lastCanvasStep || '2');
  });

  /* 단계 */
  $('#steps').addEventListener('click', (ev) => {
    const b = ev.target.closest('.step');
    if (!b) return;
    const n = b.dataset.step;
    if (n !== '5') lastCanvasStep = n;
    $$('.step').forEach((el) => el.classList.toggle('is-on', el.dataset.step === n));
    $$('.pane').forEach((p) => { p.hidden = p.dataset.pane !== n; });
    const panel = $('#panel');
    const wide = isWideView();
    document.body.classList.toggle('is-xmas-step', n === '5');
    if (n === '5') {
      syncStageCompact();
      try { window.scrollTo({ top: 0, behavior: 'smooth' }); }
      catch (e) { window.scrollTo(0, 0); }
      return;
    }
    /* 폰에서는 이 탭을 누르면 아래로 내려가며 그림판이 절반 높이로 작아지므로 그 높이에 맞춰 자리를 잡는다 */
    const stageH = wide ? 8 : (Math.min(window.innerHeight * 0.25, 280) + 12);
    const y = panel.getBoundingClientRect().top + window.scrollY - stageH;
    try { window.scrollTo({ top: Math.max(0, y), behavior: 'smooth' }); }
    catch (e) { window.scrollTo(0, Math.max(0, y)); }
    syncStageCompact();
  });

  /* 문구 */
  $('#phrase').addEventListener('input', (ev) => {
    state.phrase = ev.target.value;
    state.preset = '';
    schedule(); persist();
  });

  /* 모드 */
  $('#modeRow').addEventListener('click', (ev) => {
    const b = ev.target.closest('.mode');
    if (!b) return;
    state.mode = b.dataset.mode;
    $$('.mode').forEach((el) => el.classList.toggle('is-on', el === b));
    schedule(); persist();
  });

  /* 엽서 글씨 입력 */
  [['#pcTo', 'pcTo'], ['#pcFrom', 'pcFrom'], ['#pcDate', 'pcDate']].forEach(([sel, key]) => {
    const inp = $(sel);
    if (!inp) return;
    inp.addEventListener('input', (ev) => {
      state[key] = ev.target.value;
      schedule(); persist();
    });
  });

  /* 저장 */
  function makeExport() {
    const out = document.createElement('canvas');
    out.width = DOC_W; out.height = DOC_H;
    drawScene(out.getContext('2d'), { export: true });
    return out;
  }
  function stamp() {
    const d = new Date();
    const p = (n) => String(n).padStart(2, '0');
    return d.getFullYear() + p(d.getMonth() + 1) + p(d.getDate()) + '_' + p(d.getHours()) + p(d.getMinutes());
  }

  $('#saveBtn').addEventListener('click', () => {
    const btn = $('#saveBtn');
    btn.disabled = true;
    btn.textContent = '그림을 만드는 중…';
    setTimeout(() => {
      try {
        const out = makeExport();
        const url = out.toDataURL('image/png');
        const a = document.createElement('a');
        a.href = url;
        a.download = (state.format === 'postcard' ? '내카페엽서_' : state.format === 'emoji' ? '내카페짤_' : '내카페스티커_') + stamp() + '.png';
        document.body.appendChild(a);
        a.click();
        a.remove();
        $('#savedImg').src = url;
        $('#savedBox').hidden = false;
        toast(state.format === 'postcard' ? '💌 예쁜 엽서로 저장했어요' : state.format === 'emoji' ? '😊 카톡 짤로 저장했어요' : '이미지로 저장했어요');
      } catch (e) {
        toast('저장하지 못했어요. 다시 한 번 눌러 주세요');
      }
      btn.disabled = false;
      btn.textContent = '📸 이미지로 저장하기';
    }, 40);
  });

  /* 크게 보기 */
  $('#peekBtn').addEventListener('click', () => {
    try {
      const out = makeExport();
      $('#peekImg').src = out.toDataURL('image/png');
      $('#peekSheet').hidden = false;
    } catch (e) { toast('크게 보기를 열 수 없어요'); }
  });
  $('#peekClose').addEventListener('click', () => { $('#peekSheet').hidden = true; });
  $('#undoBtn').addEventListener('click', undoPreset);
  $('#clearAllBtn').addEventListener('click', clearAll);
  $('#peekSheet').addEventListener('click', (ev) => {
    if (ev.target.id === 'peekSheet') $('#peekSheet').hidden = true;
  });

  /* VIP 비밀코드 모달 */
  $('#vipOpenBtn').addEventListener('click', () => {
    if (vip) { toast('이미 VIP 코드로 열려 있어요 · 30종 배경을 모두 쓸 수 있어요'); return; }
    openVipModal('');
  });
  $('#vipClose').addEventListener('click', () => closeVipModal());
  $('#vipApply').addEventListener('click', applyVipCode);
  $('#vipCode').addEventListener('keydown', (ev) => {
    if (ev.key === 'Enter') { ev.preventDefault(); applyVipCode(); }
  });
  $('#vipCode').addEventListener('input', () => {
    const inp = $('#vipCode');
    if (inp.classList.contains('is-err')) {
      inp.classList.remove('is-err');
      inp.removeAttribute('aria-invalid');
      const msg = $('#vipMsg');
      if (msg) msg.hidden = true;
    }
  });
  $('#vipSheet').addEventListener('click', (ev) => {
    if (ev.target.id === 'vipSheet') closeVipModal();
  });
  document.addEventListener('keydown', (ev) => {
    const sheet = $('#vipSheet');
    if (ev.key === 'Escape' && sheet && !sheet.hidden) closeVipModal();
  });

  /* 🎄 크리스마스·2027 연하장 탭 */
  const xmasGoBtn = $('#xmasGoBtn');
  if (xmasGoBtn) xmasGoBtn.addEventListener('click', () => gotoStep('5'));
  const xmasListEl = $('#xmasList');
  if (xmasListEl) xmasListEl.addEventListener('click', (ev) => {
    const b = ev.target.closest('[data-xcopy]');
    if (b) { handleXmasCopy(b); return; }
    if (ev.target.closest('[data-xvip]')) openVipModal('');
  });
  const xmasOpenBtn = $('#xmasOpenBtn');
  if (xmasOpenBtn) xmasOpenBtn.addEventListener('click', () => {
    if (vip) { toast('이미 비밀코드로 열려 있어요 · 연하장 50선을 모두 쓸 수 있어요'); return; }
    openVipModal('');
  });
  /* 4단계 가이드 ③ — 기존 내 사진 업로드 input을 그대로 실행하고, 올리면 스티커 단계로 이동 */
  const xmasUploadBtn = $('#xmasUploadBtn');
  if (xmasUploadBtn) xmasUploadBtn.addEventListener('click', () => {
    const pin = $('#photoInput');
    if (!pin) return;
    photoFromGuide = true;
    pin.click();
  });

  /* ══════════════════════ 🛒 맞춤 제작 주문받기 (1~10번 번호별 주문) ══════════════════════
     카드의 [○번 주문하기]를 누르면 주문서에 번호·상품명·가격이 자동으로 적히고,
     [📋 주문서 복사 + 카톡 1:1로 보내기]를 누르면 주문서가 클립보드에 복사되며 카톡 1:1 창이 새 탭으로 열린다. */
  const XO_MENUS = [
    { no: 1, name: '부모님 효도 엽서', desc: '사진·인사말', price: 5000 },
    { no: 2, name: '시니어·친구 안부 엽서', desc: '큰 글씨', price: 5000 },
    { no: 3, name: '아이·조카 크리스마스 엽서', desc: '귀여운 동화풍', price: 5000 },
    { no: 4, name: '눈꽃 내리는 크리스마스 움직이는 카드', desc: 'GIF/영상', price: 10000 },
    { no: 5, name: '반짝이 2027 정미년(붉은 양) 새해 카드', desc: 'GIF/영상', price: 10000 },
    { no: 6, name: '설날 복주머니·떡국 움직이는 카드', desc: 'GIF/영상', price: 10000 },
    { no: 7, name: '부모님 감동 3D AI 영상 연하장', desc: '5~10초', price: 19900 },
    { no: 8, name: '아이·가족 이름 넣은 산타 3D 영상', desc: '5~10초', price: 19900 },
    { no: 9, name: '우리 가게 단골용 설·새해 로고 카드 3장', desc: '이미지 3장', price: 29000 },
    { no: 10, name: '소상공인·거래처 풀 패키지', desc: '이미지 3장 + 영상 1편', price: 39000 }
  ];
  const XO_MOODS = ['따뜻한 수채화', '화려한 골드', '전통 한옥', '귀여운 동화풍', '깔끔한 로고'];
  let xoNo = 0;   /* 고른 번호 (0 = 아직 안 고름) */

  function xoItem(no) { return XO_MENUS.find((m) => m.no === Number(no)) || null; }
  function xoPrice(n) { return Number(n).toLocaleString('ko-KR') + '원'; }

  function buildXorder() {
    const menu = $('#xoMenu');
    if (menu) {
      menu.innerHTML = XO_MENUS.map((m) =>
        '<div class="xo-card" data-xo="' + m.no + '">' +
          '<div class="xo-card-top">' +
            '<span class="xo-no" aria-hidden="true">' + m.no + '</span>' +
            '<span class="xo-name">' + xmasEsc(m.name) + '</span>' +
          '</div>' +
          '<div class="xo-card-bot">' +
            '<span class="xo-desc">' + xmasEsc(m.desc) + '</span>' +
            '<span class="xo-price">' + xoPrice(m.price) + '</span>' +
          '</div>' +
          '<button class="xo-pick" type="button" data-xo-pick="' + m.no + '" aria-pressed="false">' + m.no + '번 주문하기</button>' +
        '</div>'
      ).join('');
    }
    const sel = $('#xoSelect');
    if (sel) {
      sel.innerHTML = '<option value="0">— 위 1~10번 카드에서 골라 주세요 —</option>' +
        XO_MENUS.map((m) => '<option value="' + m.no + '">' + m.no + '번 · ' + xmasEsc(m.name) + ' — ' + xoPrice(m.price) + '</option>').join('');
    }
    const chips = $('#xoMoodChips');
    if (chips) {
      chips.innerHTML = XO_MOODS.map((t) =>
        '<button class="xo-chip" type="button" data-xo-mood="' + xmasEsc(t) + '">' + xmasEsc(t) + '</button>'
      ).join('');
    }
    syncXorder(false);
  }

  function syncXorder(scroll) {
    const m = xoItem(xoNo);
    $$('#xoMenu .xo-card').forEach((el) => el.classList.toggle('is-on', Number(el.dataset.xo) === xoNo));
    $$('#xoMenu .xo-pick').forEach((b) => b.setAttribute('aria-pressed', Number(b.dataset.xoPick) === xoNo ? 'true' : 'false'));
    const sel = $('#xoSelect');
    if (sel && Number(sel.value) !== xoNo) sel.value = String(xoNo || 0);
    const picked = $('#xoPicked');
    if (picked) {
      picked.innerHTML = m
        ? '✅ 선택한 메뉴: <b>' + m.no + '번 · ' + xmasEsc(m.name) + '</b> (' + xmasEsc(m.desc) + ') · <b>' + xoPrice(m.price) + '</b>'
        : '아직 고른 메뉴가 없어요. 위에서 번호를 눌러 주세요.';
    }
    if (scroll) {
      const form = $('#xoForm');
      if (form) {
        form.classList.remove('is-flash');
        void form.offsetWidth;
        form.classList.add('is-flash');
        /* 폰에서는 그림(무대)이 위에 붙어 있으므로, 주문서 첫 칸이 무대(또는 연하장 탭의 ‘돌아가기’ 바) 바로 아래에 오도록 내린다 */
        const wide = window.matchMedia('(min-width:760px)').matches;
        let offset = 12;
        if (!wide) {
          const sr = $('#stageReturnBtn');
          const sw = $('#stageWrap');
          if (sw && sw.offsetHeight) offset = sw.getBoundingClientRect().bottom + 10;
          else if (sr) offset = sr.getBoundingClientRect().bottom + 10;
        }
        const y = form.getBoundingClientRect().top + window.scrollY - offset;
        try { window.scrollTo({ top: Math.max(0, y), behavior: 'smooth' }); }
        catch (e) { window.scrollTo(0, Math.max(0, y)); }
      }
    }
  }

  function xoOrderText() {
    const m = xoItem(xoNo);
    const to = (($('#xoTo') && $('#xoTo').value) || '').trim();
    const msg = (($('#xoMsg') && $('#xoMsg').value) || '').trim();
    const mood = (($('#xoMood') && $('#xoMood').value) || '').trim();
    const head = m
      ? '[보따리 아뜨리에 맞춤 주문 #' + m.no + '번]'
      : '[보따리 아뜨리에 맞춤 연하장 주문]';
    return [
      head,
      '· 메뉴: ' + (m ? m.no + '번 · ' + m.name + ' (' + m.desc + ') — ' + xoPrice(m.price) : '상담 후 결정'),
      '· 받는 분: ' + (to || '미정'),
      '· 인사말·이름/상호: ' + (msg || '미정'),
      '· 원하는 느낌: ' + (mood || '미정')
    ].join('\n');
  }

  const xoMenuEl = $('#xoMenu');
  if (xoMenuEl) xoMenuEl.addEventListener('click', (ev) => {
    const card = ev.target.closest('.xo-card');
    if (!card) return;
    xoNo = Number(card.dataset.xo) || 0;
    syncXorder(true);
  });
  const xoSelectEl = $('#xoSelect');
  if (xoSelectEl) xoSelectEl.addEventListener('change', () => {
    xoNo = Number(xoSelectEl.value) || 0;
    syncXorder(false);
  });
  const xoMoodChips = $('#xoMoodChips');
  if (xoMoodChips) xoMoodChips.addEventListener('click', (ev) => {
    const b = ev.target.closest('[data-xo-mood]');
    if (!b) return;
    const inp = $('#xoMood');
    if (inp) inp.value = b.dataset.xoMood;
    $$('#xoMoodChips .xo-chip').forEach((el) => el.classList.toggle('is-on', el === b));
  });
  const xoMoodEl = $('#xoMood');
  if (xoMoodEl) xoMoodEl.addEventListener('input', () => {
    $$('#xoMoodChips .xo-chip').forEach((el) => el.classList.toggle('is-on', el.dataset.xoMood === xoMoodEl.value.trim()));
  });
  const xoSubmitEl = $('#xoSubmit');
  if (xoSubmitEl) xoSubmitEl.addEventListener('click', () => {
    /* 앵커 기본 동작이 카톡 1:1 채팅방을 새 탭으로 연다 — 클립보드 복사는 그 자리에서 함께 실행 */
    const text = xoOrderText();
    copyToClipboard(text, (ok) => {
      toast(ok
        ? '복사됐어요! 열린 카톡방에 붙여넣기 해서 보내 주세요.'
        : '복사가 막혔어요 · 열린 카톡방에 주문 내용을 직접 적어 보내 주세요');
    });
  });

  /* ══════════════════════ 시작 ══════════════════════ */
  async function init() {
    restore();
    applyFormat();
    applyVipUI();
    buildFreeRow();
    buildFormatRow();
    buildCatRow();
    buildStickerGrid();
    buildXorder();
    buildTagStyleChips();
    buildTagChips();
    buildPhraseChips();
    buildFontChips();
    buildBannerChips();

    $('#phrase').value = state.phrase;
    if ($('#pcTo')) $('#pcTo').value = state.pcTo || '';
    if ($('#pcFrom')) $('#pcFrom').value = state.pcFrom || '';
    if ($('#pcDate')) $('#pcDate').value = state.pcDate || '';
    $$('.mode').forEach((el) => el.classList.toggle('is-on', el.dataset.mode === state.mode));
    $$('#framePick .chip').forEach((el) => el.classList.toggle('is-on', el.dataset.frame === state.pendingFrame));
    syncAllUI();

    if (state.myBg) imgs.mine = await loadImg(state.myBg);
    const curBg = bgDef();
    if (curBg.file) await ensureBgImage(curBg);
    await loadStickers();
    buildPresetRow();
    schedule();
    /* 나머지 배경은 화면이 뜬 뒤에 차례로 미리 불러 둔다 */
    (async () => {
      for (const b of BGS) {
        if (imgs[b.id]) continue;
        await ensureBgImage(b);
        await new Promise((r) => setTimeout(r, 30));
      }
    })();
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(() => {
        monoCache.clear(); photoMonoCache.clear();
        builtinCache.clear();
        if (state.cat === 'bubble' || state.cat === 'xmas') buildStickerGrid();
        buildPresetRow(); schedule();
      });
    }
  }

  init();
})();
