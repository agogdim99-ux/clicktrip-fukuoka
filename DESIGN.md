---
name: ClickTrip Fukuoka
description: 웜 페이퍼 에디토리얼 + 항공 캐빈 톤의 여행 플래너
format: VoltAgent/awesome-design-md 의 DESIGN.md 섹션 구성을 따름
updated: 2026-12-15
---

# DESIGN.md — 클릭트립 후쿠오카

> UI를 만들거나 고칠 때 이 파일을 먼저 따른다. 새 색·간격·모션을 즉흥적으로 추가하지 않는다.
> 참고한 레퍼런스: `VoltAgent/awesome-design-md` 의 **Oura**(웜 페이퍼, 얇은 세리프 활자, 어스 톤) · **Airbnb**(사진 우선 카드, 알약 버튼) · **항공기 캐빈**(창문 프레임, 브라스 메탈, 다크 에스프레소).

## 1. Visual Theme & Atmosphere

- **한 줄:** 여행 잡지의 표지처럼. 종이 질감의 바탕 위에 얇은 세리프 제목, 사진은 크게, UI는 조용하게.
- **금지:** 보라색 그라데이션, 글래스모피즘 카드 남발, 이모지 아이콘을 주역으로 쓰는 것(지도 핀·목록 썸네일은 예외), 균등 3열 카드 그리드.
- **허용된 장식:** 1px 헤어라인, 모노스페이스 대문자 라벨(`eyebrow`), 브라스 언더라인, 창문 프레임 사진.
- **핵심 디테일:** 공항 코드 `ICN → FUK`, 일차 탭의 `GATE A~E` 캡션, 좌표 표기 `33.5902° N · 130.4017° E`.

## 2. Color Palette & Roles

`src/app/globals.css` 의 `@theme` 토큰과 1:1로 일치한다.

| 토큰 | 값 | 역할 |
|---|---|---|
| `canvas` | `#f7f1e8` | 페이지 바탕 |
| `shell` | `#efe7db` | 보조 면, 지도 로딩 |
| `surface` | `#ffffff` | 카드·패널 |
| `ink` | `#1c1b1a` | 본문 최상위 텍스트, 선택 상태 채움 |
| `stone` | `#4a4741` | 본문 |
| `ash` | `#838280` | 보조 설명 |
| `mute` | `#a8a5a0` | 라벨·비활성 |
| `hairline` | `#e1dcd3` | 1px 경계 |
| `espresso` | `#2a211c` | 주 버튼·핀 배지 |
| `clay` | `#6b443d` | 경로선, 지역 라벨 |
| `clay-soft` | `#f0e2da` | 오류/주의 배경 |
| `brass` | `#af751b` | 키커, 진행선, 강조 |
| `brass-soft` | `#e8d3ae` | 선택 하이라이트 |
| `sage` | `#7b886d` | 확인됨 상태 |
| `error` | `#b4432e` | 경고 |

규칙: 한 화면에 강조색은 **브라스 하나**만. 채움색은 `ink`/`espresso`, 나머지는 텍스트와 헤어라인으로 위계를 만든다.

## 3. Typography

| 역할 | 폰트 | 사용처 |
|---|---|---|
| Display | `Fraunces` → `Noto Serif KR` (300) | 랜딩 h1, 섹션 제목, 카드 제목 |
| Body | `Pretendard Variable` | 모든 본문·버튼 |
| Mono | `JetBrains Mono` (via next/font) | 공항코드, 단계 번호, 좌표, 로그 |

- `.display` = 세리프 + `font-weight:300` + `letter-spacing:-0.015em`. **굵게 쓰지 않는다.**
- `.eyebrow` = 모노 11px, 대문자, `letter-spacing:0.22em`. 라벨은 항상 이 클래스.
- 본문 크기: 13px(보조) / 15px(본문) / 12.5px(리스트). 행간 1.6~1.75.

## 4. Layout & Spacing

- 랜딩은 **창문 사진 풀블리드** 한 장. 글자·로고·내비게이션 없음(사진에 이미 레터링이 있을 수 있으므로 텍스트를 얹지 않는다). 하단 중앙의 `travel go` 알약 버튼 하나만 둔다.
- 플래너는 `지도(flex-1) + 패널(440px)`, 모바일에서는 지도 `46vh` 위·패널 아래.
- 간격 스케일: 6 / 10 / 14 / 20 / 28 / 40. 카드 내부는 24~32px.
- 라운드: 알약 `9999px`, 카드 `14~16px`, 큰 면 `20~26px`. 그림자보다 헤어라인을 먼저 쓴다.
- 그림자: `--shadow-card` (기본), `--shadow-lift` (모달·드롭다운만).

## 5. Components

- **버튼** — 주: `bg-espresso` 알약, 텍스트 `canvas`, hover `bg-ink`. 보조: `border-hairline` 알약. 텍스트형: 밑줄 `decoration-hairline` → hover `decoration-ink`.
- **카드** — `bg-surface` + `border-hairline` + `rounded-[26px]`. 내부는 라벨→제목→설명 순서 고정.
- **선택 상태** — 테두리 대신 **`bg-ink` 채움 + `text-canvas`**. 켜짐/꺼짐이 한눈에 보여야 한다.
- **지도 핀** — 흰 원 40px + 카테고리 이모지 18px + 우상단 순번 배지(espresso). 점(dot) 금지.
- **목록 썸네일** — `rounded-[10px] bg-canvas` 위 이모지, 텍스트는 이름 · 종류 · 가격.
- **경고** — `text-error` + `⚠`, 배경은 `clay-soft`.
- **모달** — `bg-espresso/45` + `backdrop-blur`, 카드 `shadow-lift`, 우상단 닫기 36px 원형.

## 6. Motion

- 기본 진입: `.animate-rise` (14px 상승 + 페이드, 0.6s, `cubic-bezier(.22,1,.36,1)`).
- 인터랙션은 150~300ms, `transform`/`opacity`만 사용.
- **3D 이륙 장면** (`FlightScene.tsx`, 총 2.9초, 클릭 시 즉시 스킵)
  1. `flap-through` 0~1.4s — 창문 프레임이 카메라 쪽으로 부풀며(`translateZ` + `scale`) 블러와 함께 빛으로 사라진다.
  2. `cloud-rush` 0~2.8s — 구름 5개가 `translateZ(-900px → 700px)`로 카메라를 스쳐 지나간다.
  3. `plane-cross` 0.15~2.75s — 흰 SVG 실루엣이 좌하단에서 우상단으로 대각선 통과.
  4. `land-rise` 0~2.8s — 바다·땅 판이 아래에서 밀려 올라와 화면을 채운다. 수평선에는 안개 그라데이션.
  5. `veil-out` — 크림색 베일이 덮였다가 사라지며 설문 화면으로 인계.
- `prefers-reduced-motion: reduce` 에서는 모든 장면 애니메이션을 0.01s로 단축.

## 7. Map

- MapLibre GL + **OpenFreeMap `positron`**(무료, API 키 없음). `FukuokaMap.tsx`.
- 스타일 JSON을 런타임에 받아 **모든 심볼 레이어를 끄고**(영문·일본어 라벨 제거) 한글 라벨만 커스텀 마커로 얹는다: 시내 10곳 / 광역 6곳.
- 워커는 Turbopack 번들 이슈 회피를 위해 `public/maplibre-gl-worker.mjs` 를 쓰고 `setWorkerUrl()` 로 지정.
- 지도 캔버스에는 `sepia(.16) saturate(.88)` 필터로 종이 톤을 입힌다. 로고는 숨기고 저작자 표기는 유지.

## 8. Copy

- 한국어 존댓말, 짧게. 숫자·단위는 붙여 쓴다(`1인 약 5,700엔`).
- 확인되지 않은 정보는 단정하지 않고 `확인 전` 배지 + 확인 날짜를 남긴다.
- 문장은 "무엇을 해준다"보다 "무엇이 보인다"로 쓴다: `아직 비어 있는 하루`.

## 9. 최종 일정 화면 (Planner)

> 이 섹션의 규칙은 Planner.tsx 에만 적용한다. 첫 화면(Landing), 비행 장면(FlightScene), 설문(Survey)은 건드리지 않는다.
> 공유 CSS(globals.css) 변경은 `.planner-*` 접두어 또는 `[data-screen="planner"]` 스코프 안에서만 한다.

### 9-1. 색상 오버라이드 (일정 화면 전용)

기존 토큰을 유지하되 일정 화면에서는 아래 값으로 대응한다.

| 용도 | 토큰/값 | 비고 |
|---|---|---|
| 페이지 배경 | `#F7F4EE` | canvas 대신 살짝 쿨 |
| 콘텐츠 표면 | `#FFFEFC` | surface 대신 더 순백 |
| 주요 글씨 | `#252723` | ink 대신, 약간 녹조 |
| 보조 글씨 | `#656962` | stone 대신 |
| 경계선 | `#E4E1D9` | hairline 대신 |
| 주요 버튼 | `#303C35`, 흰 글씨 | espresso 대신 녹조 다크 |
| 선택 배경 | `#E8EEE7` | 녹조 연한 |
| 살구색 포인트 | `#F3E0D4` | 작은 강조에만 |

### 9-2. 타이포그래피

한글은 Pretendard만 사용한다. 명조체 금지. 과도한 letter-spacing 금지.

| 역할 | 크기 | weight |
|---|---|---|
| 화면 제목 | 40px (모바일 30px) | 600 |
| 섹션 제목 | 24px | 600 |
| 장소 이름 | 20px | 600 |
| 본문 | 17px, line-height 1.6 | 400 |
| 버튼·날짜 탭 | 16px | 600 |
| 부가 정보 | 14px 이상 | 400 |

### 9-3. 레이아웃

- 왼쪽 일정 패널 약 55%, 오른쪽 지도 약 45%
- 바깥 여백 32px, 패널 사이 24px
- 지도는 sticky, 스크롤해도 보임
- 모바일: "일정 / 지도" 탭으로 전환

### 9-4. 날짜 탭

- GATE A, B 등 영문 장식 제거
- "1일차", "2일차" 직접 표기
- 선택: 짙은 글씨 + 얇은 밑줄, 거대한 알약 금지

### 9-5. 빈 상태

- 점선 상자 제거
- 제목: "어떤 하루를 보내고 싶나요?"
- 설명: "저장한 장소와 여행 취향을 바탕으로 동선을 정리해드릴게요."
- 주 버튼: "내 여행 일정 만들기"

### 9-6. 장소 카드

- 장소명 20px, 설명 16~17px, 비용 14~15px
- 카테고리 아이콘은 작고 절제
- 세로 타임라인으로 순서 표현
- 모서리 16~20px

### 9-7. 컴포넌트

- 카드 모서리 16~20px, 버튼 모서리 12px
- 주요 버튼 높이 48~52px
- hover/focus 전환 150~220ms
- prefers-reduced-motion 반영
- 키보드 포커스, 접근성 이름 제공

### 9-8. 모바일

- 768px 이하에서 일정/지도 전환 탭
- 본문 최소 16px, 터치 44px
- 가로 넘침 없음
