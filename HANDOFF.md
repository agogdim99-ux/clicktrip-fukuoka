# HANDOFF — ClickTrip 후쿠오카

> Claude 에게 이어서 작업을 맡길 때 이 파일을 먼저 읽게 한다.
> 최종 수정: 2026-12-15 (OpenCode 세션에서 진행한 내용)

---

## 0. 한 줄 요약

친구와 함께 클릭 몇 번으로 후쿠오카 여행 일정을 짜는 웹앱.
첫 화면은 **비행기 창문 사진 한 장 + `TRAVEL GO` 버튼**, 누르면 **CSS 3D 이륙 장면**을 거쳐 4단계 설문 → 지도·일정 플래너로 이어진다.

- 로컬 경로: `C:\dev\clicktrip-fukuoka`
- 실행: `npm run dev -- --port 3210` → http://localhost:3210
- 빌드: `npm run build` (현재 통과)
- **주의:** 원래 Claude 스크래치 폴더에서 복사해온 프로젝트다. 원본은 그대로 두었고, 이 폴더가 최신이다.

## 1. 스택

| 항목 | 버전/비고 |
|---|---|
| Next.js | 16.5.1 (App Router, Turbopack) |
| React | 19.3.1 |
| Tailwind | 4.3.3 (`@theme inline` 토큰 방식) |
| 지도 | `maplibre-gl` ^6.22.0 + OpenFreeMap (무료·API 키 없음) |
| 폰트 | Fraunces + Noto Serif KR(제목), Pretendard(본문), JetBrains Mono(라벨) — CDN/next-font |
| LLM | `/api/agent` → Gemini (`GEMINI_API_KEY`, `.env.local`에 있음. 절대 커밋/공유 금지) |

## 2. 화면 흐름 (`src/app/page.tsx`)

`phase: "landing" | "flight" | "survey" | "planner"`

1. **landing** — `Landing.tsx`. 창문 사진(`/hero.jpg`) 1장, 글자 없음. 사진 위 하단에 `TRAVEL GO` 알약 버튼 + 우상단 사운드 토글.
2. **flight** — `FlightScene.tsx`. 2.9초. 클릭하면 스킵. 끝나면 `onDone` → survey.
   - 배경에는 `FukuokaMap variant="backdrop"` (저줌·조작 불가) 가 깔려 있고 크림색 오버레이가 덮인다.
3. **survey** — `Survey.tsx`. 4단계(기간·인원·예산 / 관심사 / 음식 / 요청사항).
4. **planner** — `Planner.tsx`. 좌측 지도 + 우측 440px 패널. 진입 시 `TaxFreePopup` 1회 표시.

## 3. 파일 지도

| 파일 | 역할 |
|---|---|
| `src/app/layout.tsx` | 폰트 로드, `html lang="ko"`, `LayoutProps<"/">` 사용 |
| `src/app/page.tsx` | phase 오케스트레이션, 설문 데이터 보관 |
| `src/app/globals.css` | **모든 디자인 토큰·지도 핀·3D 키프레임** (아래 6장) |
| `src/components/Landing.tsx` | 첫 화면 (사진 + TRAVEL GO + 사운드 토글) |
| `src/components/FlightScene.tsx` | 3D 이륙 (창문 줌아웃 → 구름 → 비행기 → 지면 → 베일) |
| `src/components/Survey.tsx` | 4단계 설문 |
| `src/components/Planner.tsx` | 지도 + 일정 패널 + 저장한 맛집 + 에이전트 로그 |
| `src/components/FukuokaMap.tsx` | MapLibre 지도 (한글 라벨, 이모지 핀, 고정 랜드마크) |
| `src/components/TaxFreePopup.tsx` | 일본 면세 제도 변경 안내 모달 |
| `src/data/savedPlaces.ts` | 저장 장소 8곳 + 카테고리 이모지/라벨 매핑 |
| `src/lib/sound.ts` | Web Audio 합성 앰비언트/이륙음 (오디오 파일 없음) |
| `src/lib/agent.ts`, `src/lib/tools/*` | Gemini 에이전트 + 날씨·환율·장소 도구 |
| `src/app/api/agent/route.ts` | 에이전트 API |
| `DESIGN.md` | 디자인 시스템 (색·타이포·컴포넌트·모션 규칙) |
| `public/hero.jpg` | **첫 화면 창문 사진** (사용자가 준 이미지, 156KB) |
| `public/window.webp` | 예전 사진 (Travel 레터링 박혀 있음). `hero.jpg` 로드 실패 시 폴백으로만 사용 |
| `public/maplibre-gl-worker.mjs` | Turbopack 워커 이슈 회피용. 지도에 필수 |
| `src/components/Intro.tsx` | **레거시·미사용**. 지워도 됨 |

## 4. 지도 구현 — 손대기 전에 꼭 읽기

`FukuokaMap.tsx` 는 세 가지 함정을 우회한 코드다.

1. **워커**
   - Turbopack이 maplibre 워커를 `text/html` MIME으로 내려서 지도가 백지가 된다.
   - 해결: `node_modules/maplibre-gl/dist/maplibre-gl-worker.mjs` 를 `public/` 에 복사하고
     `setWorkerUrl("/maplibre-gl-worker.mjs")` 를 모듈 스코프에서 호출.
2. **import**
   - maplibre-gl v6은 default export가 없다. named import만 사용:
     `import { Map as MapLibreMap, Marker, Popup, LngLatBounds, setWorkerUrl, type StyleSpecification } from "maplibre-gl"`
3. **스타일 + 한글 라벨**
   - `https://tiles.openfreemap.org/styles/liberty` (무료, 키 없음, 컬러 스타일) fetch → 런타임에 JSON 수정 → 캐시(`styleCache`).
   - `source-layer === "transportation_name"` 심볼 레이어는 `visibility: "none"` (도로명이 일본어로만 있는 경우가 많음).
   - 나머지 심볼은 `text-field = ["coalesce", ["get","name:ko"], ["get","name_en"]]`
     → **일본어(name)로는 절대 폴백하지 않는다.** 이 규칙을 깨면 지도에 일본어가 다시 나온다.
   - 절대 하지 말 것: 심볼 레이어 전체 숨기기(지도가 단조로워짐), 캔버스 sepia 필터(색이 죽음).
4. **마커 타이밍**
   - 지도 생성이 async(스타일 fetch)라서, 핀 그리기 effect는 `ready` state가 true가 된 뒤에만 실행된다.
     `mapRef.current` 만 보고 early-return 하면 핀이 영영 안 그려진다.
5. **고정 랜드마크**
   - `LANDMARKS` 배열: ✈️ 후쿠오카 공항, 🚉 하카타역, 🚉 텐진역, 🚇 나카스 카와바타, ⛴️ 하카타 포트, 🛍️ 캐널시티.
   - `ct-place` 알약 칩으로 항상 표시. `fitBounds` 에 **공항 + 하카타역**을 포함시켜 항상 화면 안에 들어오게 함.
6. **기타 CSS 클래스**: `.ct-pin`(이모지 핀 34px + 순번 배지), `.ct-place`(랜드마크 칩), `.maplibregl-*` 오버라이드.

## 5. 사운드 (`src/lib/sound.ts`)

- 외부 음원 파일 없음. Web Audio로 합성 → 저작권 이슈 없음.
- `startAmbient()`: A2·E3·A3·E4 사인/트라이앵글 패드 + lowpass + 0.055Hz LFO + 기내 노이즈(밴드패스). 4초 페이드인, gain 0.14.
- `whoosh()`: 노이즈 + 밴드패스 240→1500Hz 스윕 (TRAVEL GO 클릭 시).
- `stopAmbient()`: 1.2초 페이드아웃. **FlightScene 언마운트 시 호출** → 현재 BGM은 이륙 장면에서 끝난다.
- 브라우저 정책상 첫 사용자 제스처 이후에만 재생된다. 현재는 설문·플래너에서 무음.

## 6. 디자인 시스템 요약 (자세한 건 `DESIGN.md`)

- 토큰: `canvas #f7f1e8`, `surface #fff`, `ink #1c1b1a`, `stone #4a4741`, `ash #838280`, `hairline #e1dcd3`, `espresso #2a211c`, `clay #6b443d`, `brass #af751b`, `sage #7b886d`, `error #b4432e`.
- `.display` = Fraunces + Noto Serif KR, weight 300. `.eyebrow` = 모노 11px 대문자, 자간 0.22em.
- 채움 상태는 `bg-ink` + `text-canvas`. 알약 버튼, 1px 헤어라인, 그림자는 `--shadow-card` / `--shadow-lift`.
- 첫 화면 원칙: **사진 위에 텍스트를 얹지 않는다** (예외: `TRAVEL GO` 버튼 하나).

## 7. 지금 상태 / 남은 일

**된 것**
- 빌드 통과, 랜딩 → 이륙 → 설문 → 플래너 전체 플로우 동작
- 지도 컬러 복원(liberty), 일본어 라벨 제거, 한글 우선 라벨, 공항·역 고정 표시
- 사운드 합성 + 토글
- `DESIGN.md` 갱신

**알려진 이슈 / 개선 후보**
1. 저장 장소 8곳이 전부 텐진·하카타에 몰려 있어 지도 핀이 겹친다. → 클러스터링 or 공항은 가장자리 표시 + 핀 기준 확대.
2. 이륙 장면의 지면이 단순한 띠 형태(수평선 안개로 완화). → `rotateX` 로 지면 원근을 주면 더 3D.
3. 강·일부 지명은 OSM에 한글명이 없어 영문으로 나온다. 원하면 해당 레이어를 숨기면 됨.
4. BGM이 이륙 장면에서 끝난다. 플래너까지 깔려면 `stopAmbient()` 호출 위치만 옮기면 됨(플래너 헤더에 토글 추가 권장).
5. `Intro.tsx`, `window.webp` 는 레거시. 정리 가능.
6. 테스트 없음.

## 8. 작업 규칙 (지켜야 사고가 안 남)

- **PowerShell `Set-Content` / `Substring` 로 소스 파일을 자르지 말 것.** 한 번 `globals.css` 가 3바이트로 날아갔다. 파일 수정은 편집 도구로만.
- 콘솔이 CP949라 한글 리터럴이 PowerShell에서 깨진다. 파일 입출력은 편집 도구를 쓰고, 스크립트가 필요하면 `.cjs` 파일로 작성.
- `.env.local` 의 `GEMINI_API_KEY` 는 절대 출력/커밋하지 않는다.
- `LayoutProps<"/">` 는 `next build` 로 생성되는 타입이라 단독 `tsc --noEmit` 은 실패한다(정상).
- 디자인 변경 시 `DESIGN.md` 를 먼저 확인한다.
