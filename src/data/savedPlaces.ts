export type Category = "food" | "dessert" | "izakaya";

export type SavedPlace = {
  name: string;
  category: Category;
  kind: string;
  videoPrice?: string;
  memo?: string;
  placeId: string | null;
  priceWarning?: string;
  lat: number;
  lng: number;
};

export const savedPlaces: SavedPlace[] = [
  { name: "멘야 카네토라", category: "food", kind: "츠케멘", videoPrice: "약 1,700엔", memo: "간이 강하지만 맛있음", placeId: null, lat: 33.5897, lng: 130.3987 },
  { name: "효고토리", category: "food", kind: "닭구이", videoPrice: "1인 약 5,700엔", placeId: null, lat: 33.5885, lng: 130.4012 },
  { name: "쿠시아게 하야시", category: "food", kind: "꼬치튀김 코스", videoPrice: "1인 약 11,000엔", memo: "재료 좋고 튀김 잘함", placeId: null, lat: 33.5910, lng: 130.3950 },
  {
    name: "스시 사카이",
    category: "food",
    kind: "스시 오마카세",
    videoPrice: "1인 약 44,000엔",
    placeId: null,
    priceWarning: "경험 소비 후보 · 예산 영향 큼 · 2~3개월 전 예약 필요 (2026-12-14 확인)",
    lat: 33.5862, lng: 130.4005,
  },
  { name: "스시 사카바", category: "food", kind: "스시 (삼치 김초밥)", videoPrice: "2인 약 8,000엔", placeId: null, lat: 33.5920, lng: 130.4030 },
  { name: "나가라쿠", category: "izakaya", kind: "이자카야 (숯불)", placeId: null, lat: 33.5905, lng: 130.3975 },
  { name: "야키토리 마코", category: "izakaya", kind: "닭구이", videoPrice: "1인 약 7,700엔", placeId: null, lat: 33.5878, lng: 130.4045 },
  { name: "조스이안 하카타", category: "dessert", kind: "딸기모치", videoPrice: "1개 약 692엔", placeId: null, lat: 33.5893, lng: 130.4108 },
];

export const categoryStyle: Record<Category, { label: string; emoji: string }> = {
  food: { label: "맛집", emoji: "🍜" },
  dessert: { label: "디저트", emoji: "🍰" },
  izakaya: { label: "이자카야", emoji: "🍶" },
};

// 에이전트가 돌려주는 카테고리 → 이모지 (지도 핀 · 목록 썸네일)
export const CATEGORY_EMOJI: Record<string, string> = {
  food: "🍜",
  restaurant: "🍜",
  dessert: "🍰",
  cafe: "☕",
  izakaya: "🍶",
  shopping: "🛍️",
  tourism: "⛩️",
  temple: "⛩️",
  museum: "🖼️",
  nature: "🌿",
  onsen: "♨️",
  lodging: "🛏️",
};

export const CATEGORY_LABEL: Record<string, string> = {
  food: "맛집",
  restaurant: "맛집",
  dessert: "디저트",
  cafe: "카페",
  izakaya: "이자카야",
  shopping: "쇼핑",
  tourism: "관광",
  temple: "신사",
  museum: "전시",
  nature: "자연",
  onsen: "온천",
  lodging: "숙소",
};

const KO_TO_EN: Record<string, string> = {
  "맛집": "food", "음식": "food", "라멘": "food", "식당": "food",
  "디저트": "dessert", "카페": "cafe", "이자카야": "izakaya",
  "쇼핑": "shopping", "관광": "tourism", "관광명소": "tourism",
  "신사": "temple", "전시": "museum", "자연": "nature",
  "온천": "onsen", "숙소": "lodging",
};

export const catEmoji = (cat: string) => CATEGORY_EMOJI[KO_TO_EN[cat] ?? cat] ?? "📍";
export const catLabel = (cat: string) => CATEGORY_LABEL[KO_TO_EN[cat] ?? cat] ?? cat;

export const CATEGORY_TAG_STYLE: Record<string, { bg: string; color: string; emoji: string }> = {
  food:       { bg: "#FEE2E2", color: "#B91C1C", emoji: "🍴" },
  restaurant: { bg: "#FEE2E2", color: "#B91C1C", emoji: "🍴" },
  dessert:    { bg: "#FFEDD5", color: "#C2410C", emoji: "🍰" },
  cafe:       { bg: "#FEF3C7", color: "#92400E", emoji: "☕" },
  izakaya:    { bg: "#FEF9C3", color: "#854D0E", emoji: "🍶" },
  shopping:   { bg: "#DCFCE7", color: "#166534", emoji: "🛍️" },
  tourism:    { bg: "#DBEAFE", color: "#1E40AF", emoji: "📸" },
  temple:     { bg: "#E0E7FF", color: "#3730A3", emoji: "⛩️" },
  museum:     { bg: "#F3E8FF", color: "#7E22CE", emoji: "🖼️" },
  nature:     { bg: "#D1FAE5", color: "#065F46", emoji: "🌿" },
  onsen:      { bg: "#FCE7F3", color: "#BE185D", emoji: "♨️" },
  lodging:    { bg: "#EDE9FE", color: "#6D28D9", emoji: "🏨" },
};

export const catTagStyle = (cat: string) => {
  const key = KO_TO_EN[cat] ?? cat;
  return CATEGORY_TAG_STYLE[key] ?? { bg: "#E5E7EB", color: "#4B5563", emoji: "📍" };
};
