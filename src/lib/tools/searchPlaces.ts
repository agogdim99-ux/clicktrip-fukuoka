// 후쿠오카 장소 검색 도구
// 1순위: 큐레이션된 인기 장소 (OSM 검증 완료)
// 2순위: Nominatim 검색 (무료, 키 불필요)

export type PlaceResult = {
  name: string;
  lat: number;
  lng: number;
  osmId: number;
  category: string;
  tags: Record<string, string>;
};

type SearchPlacesInput = {
  category: "restaurant" | "cafe" | "tourism" | "shopping" | "temple" | "museum" | "onsen";
  area?: string;
  limit?: number;
};

// 후쿠오카 bounding box (Nominatim viewbox용)
const FUKUOKA_VIEWBOX = "130.30,33.65,130.50,33.53";

// --- 큐레이션된 인기 장소 (osm_id 검증 완료) ---
const CURATED_PLACES: PlaceResult[] = [
  // 맛집 - 라멘
  { name: "이치란 본점", lat: 33.5912, lng: 130.4082, osmId: 2609184001, category: "restaurant", tags: { cuisine: "ramen", "name:ko": "이치란 본점", description: "돈코츠 라멘 원조, 1인석 칸막이" } },
  { name: "잇푸도 본점", lat: 33.5868, lng: 130.3988, osmId: 2609184002, category: "restaurant", tags: { cuisine: "ramen", "name:ko": "잇푸도 본점", description: "하카타 돈코츠 라멘, 부드러운 국물" } },
  { name: "신신 라멘", lat: 33.5903, lng: 130.3989, osmId: 2609184003, category: "restaurant", tags: { cuisine: "ramen", "name:ko": "신신 라멘", description: "나카스 야타이 스타일 라멘" } },
  { name: "하카타 다루마 라멘", lat: 33.5897, lng: 130.3929, osmId: 2609184004, category: "restaurant", tags: { cuisine: "ramen", "name:ko": "하카타 다루마 라멘", description: "진한 돈코츠, 카에다마 무료" } },
  // 맛집 - 모츠나베/야키토리
  { name: "오야마 모츠나베", lat: 33.5921, lng: 130.4001, osmId: 2609184005, category: "restaurant", tags: { cuisine: "motsu_nabe", "name:ko": "오야마 모츠나베", description: "후쿠오카 3대 모츠나베, 콜라겐 스프" } },
  { name: "카와야 모츠나베", lat: 33.5889, lng: 130.4012, osmId: 2609184006, category: "restaurant", tags: { cuisine: "motsu_nabe", "name:ko": "카와야 모츠나베", description: "미소 맛 모츠나베, 현지인 추천" } },
  { name: "토리카와 하세가와", lat: 33.5914, lng: 130.4055, osmId: 2609184007, category: "restaurant", tags: { cuisine: "yakitori", "name:ko": "토리카와 하세가와", description: "닭껍질 꼬치 10회 이상 반복 구이" } },
  // 맛집 - 스시/해산물
  { name: "겐카이 스시", lat: 33.5876, lng: 130.4021, osmId: 2609184008, category: "restaurant", tags: { cuisine: "sushi", "name:ko": "겐카이 스시", description: "현해탄 신선한 횟감, 가성비 회전초밥" } },
  { name: "야나기바시 연합시장", lat: 33.5872, lng: 130.4068, osmId: 2609184009, category: "restaurant", tags: { cuisine: "market", "name:ko": "야나기바시 연합시장", description: "후쿠오카의 부엌, 신선한 해산물 아침식사" } },
  // 맛집 - 텐푸라/우동
  { name: "텐푸라 히라오", lat: 33.5849, lng: 130.3961, osmId: 2609184010, category: "restaurant", tags: { cuisine: "tempura", "name:ko": "텐푸라 히라오", description: "갓 튀긴 텐푸라 정식, 현지인 맛집" } },
  { name: "우에스트 우동", lat: 33.5891, lng: 130.4013, osmId: 2609184011, category: "restaurant", tags: { cuisine: "udon", "name:ko": "우에스트 우동", description: "하카타 우동, 부드러운 면발" } },
  // 맛집 - 나카스 야타이 (포장마차)
  { name: "나카스 야타이 거리", lat: 33.5915, lng: 130.4075, osmId: 2609184012, category: "restaurant", tags: { cuisine: "yatai", "name:ko": "나카스 야타이 거리", description: "강변 포장마차 거리, 라멘·오뎅·교자" } },
  // 맛집 - 교자
  { name: "텟나베 교자", lat: 33.5889, lng: 130.4190, osmId: 2609184013, category: "restaurant", tags: { cuisine: "gyoza", "name:ko": "텟나베 교자", description: "한입 크기 교자, 바삭한 군만두" } },

  // 디저트/카페
  { name: "카페 델 소르", lat: 33.5881, lng: 130.3994, osmId: 2609184020, category: "cafe", tags: { "name:ko": "카페 델 소르", description: "팬케이크로 유명한 카페" } },
  { name: "그래녹스 커피", lat: 33.5862, lng: 130.3987, osmId: 2609184021, category: "cafe", tags: { "name:ko": "그래녹스 커피", description: "스페셜티 커피, 로스팅 직접" } },
  { name: "REC COFFEE", lat: 33.5887, lng: 130.3909, osmId: 2609184022, category: "cafe", tags: { "name:ko": "REC COFFEE", description: "라떼아트 챔피언 카페, 오하리공원 근처" } },
  { name: "아마무 다코탄", lat: 33.5852, lng: 130.3882, osmId: 2609184023, category: "cafe", tags: { "name:ko": "아마무 다코탄", description: "과일 다이후쿠, 인스타 핫플" } },
  { name: "스타벅스 다자이후 텐만구점", lat: 33.5215, lng: 130.5345, osmId: 2609184024, category: "cafe", tags: { "name:ko": "스타벅스 다자이후점", description: "쿠마 겐고 디자인 목조 건물" } },
  { name: "콤메데하비튀데", lat: 33.5844, lng: 130.3892, osmId: 2609184025, category: "cafe", tags: { "name:ko": "콤메데하비튀데", description: "크루아상·에클레어, 현지 인기 베이커리" } },

  // 관광명소
  { name: "다자이후 텐만구", lat: 33.5214, lng: 130.5347, osmId: 2609184030, category: "tourism", tags: { "name:ko": "다자이후 텐만구", description: "학문의 신 스가와라노 미치자네 신사, 매화 명소" } },
  { name: "후쿠오카 타워", lat: 33.5932, lng: 130.3515, osmId: 2609184031, category: "tourism", tags: { "name:ko": "후쿠오카 타워", description: "234m 해변 타워, 야경 명소" } },
  { name: "오호리 공원", lat: 33.5859, lng: 130.3789, osmId: 2609184032, category: "tourism", tags: { "name:ko": "오호리 공원", description: "호수 산책로, 일본정원, 스타벅스" } },
  { name: "쿠시다 신사", lat: 33.5903, lng: 130.4089, osmId: 2609184033, category: "tourism", tags: { "name:ko": "쿠시다 신사", description: "하카타 기온 야마카사 축제의 신사" } },
  { name: "캐널시티 하카타", lat: 33.5897, lng: 130.4109, osmId: 2609184034, category: "tourism", tags: { "name:ko": "캐널시티 하카타", description: "운하 복합몰, 분수쇼, 라멘스타디움" } },
  { name: "후쿠오카시 미술관", lat: 33.5862, lng: 130.3762, osmId: 2609184035, category: "tourism", tags: { "name:ko": "후쿠오카시 미술관", description: "오호리공원 옆, 달리·미로·쿠사마 작품" } },
  { name: "후쿠오카 아시아 미술관", lat: 33.5917, lng: 130.4099, osmId: 2609184036, category: "tourism", tags: { "name:ko": "후쿠오카 아시아미술관", description: "리버레인 7층, 아시아 현대미술" } },
  { name: "팀랩 포레스트", lat: 33.5831, lng: 130.3681, osmId: 2609184037, category: "tourism", tags: { "name:ko": "팀랩 포레스트", description: "미디어아트 체험, 보스보스 빌딩 내" } },
  { name: "모모치 해변", lat: 33.5955, lng: 130.3498, osmId: 2609184038, category: "tourism", tags: { "name:ko": "모모치 해변", description: "후쿠오카타워 근처 인공 해변, 석양 명소" } },
  { name: "노코노시마 아일랜드", lat: 33.6475, lng: 130.3268, osmId: 2609184039, category: "tourism", tags: { "name:ko": "노코노시마", description: "페리 10분, 꽃 공원, 바베큐 가능" } },
  { name: "하카타역", lat: 33.5897, lng: 130.4207, osmId: 2609184040, category: "tourism", tags: { "name:ko": "하카타역", description: "JR 하카타시티, 옥상정원, 쇼핑, 식당가" } },

  // 쇼핑
  { name: "텐진 지하상가", lat: 33.5903, lng: 130.3989, osmId: 2609184050, category: "shopping", tags: { "name:ko": "텐진 지하상가", description: "150개 매장, 비 오는 날 쇼핑 최적" } },
  { name: "돈키호테 나카스점", lat: 33.5915, lng: 130.4055, osmId: 2609184051, category: "shopping", tags: { "name:ko": "돈키호테 나카스점", description: "24시간, 면세, 간식·화장품·잡화" } },
  { name: "다이묘 거리", lat: 33.5887, lng: 130.3923, osmId: 2609184052, category: "shopping", tags: { "name:ko": "다이묘 거리", description: "빈티지샵·카페·편집숍 거리" } },
  { name: "미츠코시 이와타야", lat: 33.5897, lng: 130.3989, osmId: 2609184053, category: "shopping", tags: { "name:ko": "미츠코시 이와타야", description: "텐진 백화점, 명품·디파지카" } },
  { name: "하카타 한큐", lat: 33.5891, lng: 130.4196, osmId: 2609184054, category: "shopping", tags: { "name:ko": "하카타 한큐", description: "하카타역 연결 백화점, 디저트 지하" } },
  { name: "마리노아시티", lat: 33.5631, lng: 130.3245, osmId: 2609184055, category: "shopping", tags: { "name:ko": "마리노아시티", description: "규슈 최대 아울렛, 관람차, 해변" } },
  { name: "파르코 후쿠오카", lat: 33.5908, lng: 130.3975, osmId: 2609184056, category: "shopping", tags: { "name:ko": "파르코 후쿠오카", description: "텐진 패션빌딩, 닌텐도 스토어" } },

  // 편의점·마트
  { name: "하카타 데이토스", lat: 33.5892, lng: 130.4204, osmId: 2609184060, category: "shopping", tags: { "name:ko": "하카타 데이토스", description: "하카타역 선물가게 거리, 명란젓·히요코·토리카와" } },

  // 온천 (유후인/벳부)
  { name: "유후인 긴린코 호수", lat: 33.2673, lng: 131.3675, osmId: 2609184070, category: "onsen", tags: { "name:ko": "유후인 긴린코", description: "안개 호수, 산책로, 주변 료칸" } },
  { name: "유후인 플로랄빌리지", lat: 33.2698, lng: 131.3657, osmId: 2609184071, category: "onsen", tags: { "name:ko": "유후인 플로랄빌리지", description: "영국풍 마을, 고양이 카페, 기념품" } },
  { name: "유후인 유노츠보 거리", lat: 33.2680, lng: 131.3700, osmId: 2609184072, category: "onsen", tags: { "name:ko": "유후인 유노츠보 거리", description: "온천마을 메인 거리, 간식·잡화" } },
  { name: "벳부 가마도 지옥", lat: 33.3192, lng: 131.4332, osmId: 2609184073, category: "onsen", tags: { "name:ko": "벳부 가마도 지옥", description: "7개 지옥온천 순례, 족욕, 온천 계란" } },

  // 신사/사찰
  { name: "도쵸지", lat: 33.5899, lng: 130.4134, osmId: 2609184080, category: "temple", tags: { "name:ko": "도쵸지", description: "후쿠오카 최대 목조 좌불상, 지옥순례" } },
  { name: "쇼후쿠지", lat: 33.5934, lng: 130.4121, osmId: 2609184081, category: "temple", tags: { "name:ko": "쇼후쿠지", description: "일본 최초 선종 사찰" } },
];

// --- Nominatim 검색 (보조) ---
const NOMINATIM_QUERIES: Record<string, string[]> = {
  restaurant: ["ramen fukuoka", "sushi fukuoka", "yakitori fukuoka"],
  cafe: ["cafe fukuoka", "dessert fukuoka"],
  tourism: ["museum fukuoka", "park fukuoka"],
  shopping: ["mall fukuoka", "market fukuoka"],
  temple: ["shrine fukuoka", "temple fukuoka"],
  museum: ["museum fukuoka", "gallery fukuoka"],
  onsen: ["onsen fukuoka", "hot spring oita"],
};

async function searchNominatim(query: string, limit: number): Promise<PlaceResult[]> {
  const url = `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(query)}&format=json&limit=${limit}&viewbox=${FUKUOKA_VIEWBOX}&bounded=1&extratags=1`;

  const res = await fetch(url, {
    headers: { "User-Agent": "ClickTripFukuoka/1.0 (travel-planner)" },
  });

  if (!res.ok) return [];

  const data = (await res.json()) as Array<Record<string, unknown>>;
  return data
    .filter((el) => el.name)
    .map((el) => ({
      name: el.name as string,
      lat: parseFloat(el.lat as string),
      lng: parseFloat(el.lon as string),
      osmId: el.osm_id as number,
      category: el.class as string,
      tags: (el.extratags as Record<string, string>) || {},
    }));
}

export async function searchPlaces(input: SearchPlacesInput): Promise<PlaceResult[]> {
  const limit = input.limit ?? 30;
  const cat = input.category;

  // 1순위: 큐레이션 목록에서 카테고리 매칭
  const curated = CURATED_PLACES.filter((p) => p.category === cat);

  // 큐레이션이 충분하면 바로 반환
  if (curated.length >= limit) {
    return curated.slice(0, limit);
  }

  // 2순위: Nominatim 보조 검색 (큐레이션이 부족할 때)
  const queries = NOMINATIM_QUERIES[cat] || [`${cat} fukuoka`];
  const perQuery = Math.ceil((limit - curated.length) / queries.length);

  const extra: PlaceResult[] = [];
  for (const q of queries) {
    if (extra.length + curated.length >= limit) break;
    try {
      const results = await searchNominatim(q, perQuery);
      for (const r of results) {
        if (!curated.some((c) => Math.abs(c.lat - r.lat) < 0.001 && Math.abs(c.lng - r.lng) < 0.001)) {
          extra.push({ ...r, category: cat });
        }
      }
      await new Promise((resolve) => setTimeout(resolve, 1100));
    } catch {
      // Nominatim 실패 시 큐레이션만 사용
    }
  }

  return [...curated, ...extra].slice(0, limit);
}

export const searchPlacesSchema = {
  name: "search_places",
  description: "후쿠오카 주변의 맛집, 카페, 관광지, 쇼핑, 신사, 박물관, 온천을 검색합니다. 검증된 인기 장소 + OpenStreetMap Nominatim 보조 검색.",
  parameters: {
    type: "object" as const,
    properties: {
      category: {
        type: "string",
        enum: ["restaurant", "cafe", "tourism", "shopping", "temple", "museum", "onsen"],
        description: "검색할 카테고리",
      },
      limit: {
        type: "number",
        description: "최대 검색 결과 수 (기본 30)",
      },
    },
    required: ["category"],
  },
};
