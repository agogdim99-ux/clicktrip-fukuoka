@AGENTS.md

# 클릭트립 후쿠오카: 작업 규칙

- 기획 기준: `PRD.md` / 화면 기준: `DESIGN.md`. 둘과 다르게 만들 때는 먼저 사용자에게 묻는다
- 사용자는 코딩 초보다. 설명은 쉬운 한국어로, 전문 용어는 풀어서 쓴다

## 코딩 원칙
(깃허브 andrej-karpathy-skills, ponytail 저장소의 아이디어를 우리 말로 정리)

1. **먼저 생각하기:** 요구가 애매하면 추측해서 만들지 말고 먼저 묻는다
2. **단순하게:** 지금 필요한 것만 만든다. 쓸 일 없는 설정·추상화는 넣지 않는다
3. **필요한 곳만 고치기:** 요청과 관계없는 코드는 건드리지 않는다
4. **확인 가능한 목표:** "다 됐다"고 말하기 전에 실제로 돌려서 확인한다

## 안전 규칙
- API 키는 `.env.local`에만 둔다. 코드·깃허브에 절대 올리지 않는다
- 예약·결제 기능은 만들지 않는다. 링크까지만 제공한다
- 일정 데이터는 자기 여행 방(trip_id)만 수정할 수 있다
- 장소는 OpenStreetMap/Nominatim으로 확인된 것(osm_id 있음)만 일정에 넣는다

## 기술 스택 (전부 무료)
- AI: Google Gemini 2.0 Flash (무료 티어, GEMINI_API_KEY)
- 지도: Leaflet + OpenStreetMap (키 불필요)
- 장소 검색: Overpass API + Nominatim (키 불필요)
- 날씨: Open-Meteo (키 불필요)
- 환율: exchangerate-api.com (키 불필요)
- PDF: jspdf + 한글 폰트 임베드
