# 이기복 AI 37강 · 강의 슬라이드 & 강사 컨트롤러

3개 분야 37강(263장)을 PPT처럼 띄우는 HTML 슬라이드입니다. 강사 화면에서 넘기면 수강생 화면이
실시간으로 함께 넘어가고, 슬라이드마다 그 강의와 짝이 맞는 실습 웹앱 QR이 붙어 있습니다.

- 주소: <https://kiboklee.github.io/slides/>
- © 2026 이기복

## 화면 세 가지

| 화면 | 주소 | 쓰임 |
|---|---|---|
| 강의 목록(홈) | `/slides/` | 37강 중 골라서 강사 모드·수강생 화면 열기 |
| 강사 컨트롤 | `/slides/?mode=teacher&lec=1-3` | 슬라이드 + 발표자 대본 + 타이머 + 넘기기 |
| 수강생 화면 | `/slides/?mode=student&lec=1-3` | 대본·버튼 없는 16:9 슬라이드만 |

`lec`은 `분야-강번호`입니다. 예) `1-1` AI 첫걸음, `2-3` 3D 가상 오피스, `3-8` 홍보 쇼츠.

## 실시간 연동

- 강사 화면 위쪽 **[수강생 화면 새 창]** → `&live=1`로 열린 창은 강사의 `이전/다음/블랙/글자 크기`를
  그대로 따라갑니다(`BroadcastChannel` + `localStorage` 보조).
- 같은 컴퓨터·같은 브라우저에서 연 창만 실시간입니다. **폰·태블릿은 자유 열람**이고, 강사가 말하는
  슬라이드 번호를 따라가면 됩니다. 이 구분은 QR 창과 홈 화면에 그대로 적어 두었습니다.

## 강사 화면 단축키

`→` `Space` `PageDown` 다음 · `←` `PageUp` 이전 · `B` 블랙 스크린 · `+` `-` 글자 크게/작게 ·
`Home` `End` 처음/끝 · `Esc` 블랙·모달 닫기
수강생 화면: `→` `←` 넘기기(연동 중이 아닐 때) · `F` 전체화면 · 더블클릭 전체화면

## 강의별 실습 앱

| 앱 | 주소 | 붙은 강의 |
|---|---|---|
| 딱콜 AI | `/iutcall-ai/` | 1-1, 1-2, 1-5, 2-7 |
| 사기 감별기 | `/scam-guard/` | 1-3 |
| 라이브핏 AI 코칭 | `/livefit-ai/` | 1-6, 1-7, 2-6, 3-4, 3-8 |
| 마음을 채우는 컬러링북 | `/coloring-book/` | 1-8, 3-1 |
| 공공조달관리사 | `/procurement-quiz/` | 1-13 |
| 이기복 통합 대문 | `/` | 1-4, 1-9, 1-10~12, 2-1~2, 2-4~5, 2-8~12, 3-2~3, 3-5~7, 3-9~12 |
| 3D 가상 오피스 | `/office/` | 2-3 (보조: 1-10, 2-5, 2-12) |

QR은 `qrcode-generator`(assets/qrcode.min.js)로 브라우저에서 바로 그립니다. 서버가 필요 없습니다.

## 파일

```
slides/
  index.html            화면 뼈대 + 홈
  assets/app.css        전체 스타일 (슬라이드는 1600×900 고정, 화면 크기에 맞춰 축소)
  assets/app.js         홈·강사·수강생 모드, 연동, QR, 타이머
  assets/data-f1a.js   1부 1~5강
  assets/data-f1b.js   1부 6~9강
  assets/data-f1c.js   1부 10~13강
  assets/data-f2a~c.js 2부 1~12강
  assets/data-f3a~c.js 3부 1~12강
  assets/data-apps.js   강의별 실습 앱 연결표 (APP_MAP)
  assets/qrcode.min.js  QR 생성
```

## 슬라이드 고치는 법

`assets/data-f1a.js` 같은 파일에서 강의 하나가 객체 하나입니다.

```js
{f:1, n:1, t:"강의 제목", who:"시니어 · 일반", link:"《책》", p:[9,5,40],
 slides:[
  {k:"cover", s:"표지 부제", note:"발표자 대본"},
  {k:"goals", h:"제목", items:[["소제목","설명"]], note:"대본"},
  {k:"bullets", h:"제목", items:[["개념","설명"]], note:"대본"},
  {k:"steps", h:"실전 1", time:"15분", steps:[["단계","설명"]], tip:"한 줄 조언", note:"대본"},
  {k:"demo", h:"시연", time:"12분", asks:["질문1","질문2"], out:"함께 할 일", note:"대본"},
  {k:"pitfall", h:"주의", items:["1","2"], note:"대본"},
  {k:"summary", h:"정리", points:["1","2"], mission:"숙제", note:"대본"}
 ]}
```

- `k`: `cover` `goals` `bullets` `steps` `demo` `pitfall` `summary`
- `note`는 강사 화면에만 나오는 발표자 대본입니다.
- 실습 앱을 바꾸려면 `assets/data-apps.js`의 `APP_MAP`에서 `"1-3":[{id:"scam", task:"..."}]`만 고치면
  시연 슬라이드의 QR·버튼·실습 미션이 함께 바뀝니다.
- 고친 뒤에는 `index.html`의 `?v=3` 숫자를 올려 브라우저 캐시를 피하세요.
