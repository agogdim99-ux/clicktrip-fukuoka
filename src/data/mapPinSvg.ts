export type PinDef = { category: string; label: string; bg: string; svg: string };

function pin(icon: string, bg: string, highlight: string): string {
  return `<svg viewBox="0 0 48 62" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <filter id="ds"><feDropShadow dx="0" dy="2" stdDeviation="2.5" flood-color="#000" flood-opacity="0.12"/></filter>
      <linearGradient id="g" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="${highlight}" stop-opacity="0.6"/>
        <stop offset="100%" stop-color="${bg}"/>
      </linearGradient>
      <radialGradient id="sh" cx="0.3" cy="0.3" r="0.7">
        <stop offset="0%" stop-color="white" stop-opacity="0.5"/>
        <stop offset="100%" stop-color="white" stop-opacity="0"/>
      </radialGradient>
    </defs>
    <path d="M24 58 C24 58 4 36 4 20 A20 20 0 1 1 44 20 C44 36 24 58 24 58Z" fill="url(#g)" filter="url(#ds)"/>
    <path d="M24 58 C24 58 4 36 4 20 A20 20 0 1 1 44 20 C44 36 24 58 24 58Z" fill="url(#sh)"/>
    <circle cx="24" cy="20" r="15" fill="white" opacity="0.92"/>
    <circle cx="24" cy="20" r="15" fill="none" stroke="${bg}" stroke-width="0.5" opacity="0.4"/>
    <g transform="translate(24,20)">${icon}</g>
  </svg>`;
}

// 맛집 - 라멘 그릇
const foodIcon = `<g transform="translate(-11,-11) scale(1)">
  <ellipse cx="11" cy="15" rx="10" ry="6.5" fill="#FFF3E0" stroke="#E65100" stroke-width="1"/>
  <ellipse cx="11" cy="13" rx="8" ry="2" fill="#FFCC80" opacity="0.5"/>
  <path d="M4 12 Q11 7 18 12" fill="none" stroke="#BF360C" stroke-width="0.8" opacity="0.6"/>
  <ellipse cx="8" cy="11.5" rx="1.5" ry="1" fill="#F57C00"/>
  <ellipse cx="14" cy="11.5" rx="1.5" ry="1" fill="#43A047"/>
  <ellipse cx="11" cy="10" rx="2.5" ry="1.2" fill="#FFF176" opacity="0.8"/>
  <line x1="4" y1="5" x2="6" y2="9" stroke="#795548" stroke-width="1.2" stroke-linecap="round"/>
  <line x1="18" y1="5" x2="16" y2="9" stroke="#795548" stroke-width="1.2" stroke-linecap="round"/>
  <path d="M5 3 Q6 1 7 3" stroke="#BDBDBD" stroke-width="0.6" fill="none" opacity="0.5"/>
  <path d="M10 2 Q11 0 12 2" stroke="#BDBDBD" stroke-width="0.6" fill="none" opacity="0.5"/>
</g>`;

// 디저트 - 딸기 케이크
const dessertIcon = `<g transform="translate(-10,-11) scale(1)">
  <rect x="3" y="10" width="14" height="8" rx="2" fill="#FFF8E1" stroke="#D84315" stroke-width="0.8"/>
  <rect x="3" y="10" width="14" height="3" rx="1" fill="#FFFFFF" stroke="#D84315" stroke-width="0.6"/>
  <ellipse cx="10" cy="10" rx="8" ry="2" fill="#FFFFFF" stroke="#E0E0E0" stroke-width="0.5"/>
  <circle cx="8" cy="5" r="3" fill="#E53935"/>
  <circle cx="8" cy="4" r="1" fill="#EF9A9A" opacity="0.6"/>
  <path d="M8 2 L8 0" stroke="#43A047" stroke-width="1" stroke-linecap="round"/>
  <path d="M7 1 L9 1" stroke="#66BB6A" stroke-width="0.8" stroke-linecap="round"/>
  <circle cx="13" cy="8" r="2" fill="#E53935"/>
  <circle cx="13" cy="7.5" r="0.7" fill="#EF9A9A" opacity="0.6"/>
</g>`;

// 카페 - 커피잔
const cafeIcon = `<g transform="translate(-10,-10) scale(1)">
  <ellipse cx="8" cy="16" rx="6" ry="1.5" fill="#D7CCC8" opacity="0.4"/>
  <rect x="3" y="6" width="11" height="10" rx="2.5" fill="#FFF8E1" stroke="#5D4037" stroke-width="1"/>
  <path d="M14 8 Q18 8 18 11 Q18 14 14 14" fill="none" stroke="#5D4037" stroke-width="1"/>
  <ellipse cx="8.5" cy="6" rx="4.5" ry="1.5" fill="#6D4C41" opacity="0.3"/>
  <path d="M6 3 Q7 1 8 3" stroke="#8D6E63" stroke-width="0.7" fill="none" opacity="0.6"/>
  <path d="M9 2 Q10 0 11 2" stroke="#8D6E63" stroke-width="0.7" fill="none" opacity="0.6"/>
</g>`;

// 쇼핑 - 쇼핑백
const shoppingIcon = `<g transform="translate(-9,-11) scale(1)">
  <rect x="2" y="7" width="14" height="12" rx="2.5" fill="#FFF3E0" stroke="#E65100" stroke-width="1"/>
  <path d="M5.5 7 Q5.5 2 9 2 Q12.5 2 12.5 7" fill="none" stroke="#BF360C" stroke-width="1.2" stroke-linecap="round"/>
  <rect x="4" y="10" width="10" height="1" rx="0.5" fill="#FFCC80" opacity="0.5"/>
</g>`;

// 마사지 - 얼굴
const massageIcon = `<g transform="translate(-10,-10) scale(1)">
  <circle cx="10" cy="11" r="8" fill="#FFF3E0" stroke="#8D6E63" stroke-width="0.8"/>
  <path d="M2 7 Q10 2 18 7" fill="white" stroke="#E0E0E0" stroke-width="0.8"/>
  <ellipse cx="2" cy="7" rx="1" ry="2" fill="white" stroke="#E0E0E0" stroke-width="0.5"/>
  <circle cx="7" cy="11" r="1" fill="#5D4037"/>
  <circle cx="13" cy="11" r="1" fill="#5D4037"/>
  <path d="M8 14 Q10 16 12 14" stroke="#5D4037" stroke-width="0.8" fill="none" stroke-linecap="round"/>
  <circle cx="4.5" cy="13" r="2" fill="#FDDEDE" opacity="0.4"/>
  <circle cx="15.5" cy="13" r="2" fill="#FDDEDE" opacity="0.4"/>
</g>`;

// 관광 - 카메라
const tourismIcon = `<g transform="translate(-10,-9) scale(1)">
  <rect x="2" y="5" width="16" height="11" rx="2.5" fill="#E3F2FD" stroke="#1565C0" stroke-width="1"/>
  <circle cx="10" cy="10.5" r="4" fill="none" stroke="#1565C0" stroke-width="1.2"/>
  <circle cx="10" cy="10.5" r="2" fill="#BBDEFB"/>
  <circle cx="10" cy="10" r="0.8" fill="#1565C0"/>
  <rect x="7" y="3" width="6" height="2.5" rx="1" fill="#BBDEFB" stroke="#1565C0" stroke-width="0.7"/>
  <circle cx="16" cy="7" r="1" fill="#FFC107"/>
</g>`;

// 숙소 - 호텔
const lodgingIcon = `<g transform="translate(-10,-11) scale(1)">
  <rect x="3" y="8" width="14" height="10" rx="1.5" fill="#FFF8E1" stroke="#1565C0" stroke-width="1"/>
  <path d="M1 8 L10 2 L19 8" fill="none" stroke="#E53935" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
  <rect x="7.5" y="12" width="5" height="6" rx="0.5" fill="#BBDEFB" stroke="#1565C0" stroke-width="0.7"/>
  <rect x="4.5" y="9.5" width="3" height="2.5" rx="0.5" fill="#BBDEFB" stroke="#1565C0" stroke-width="0.5"/>
  <rect x="12.5" y="9.5" width="3" height="2.5" rx="0.5" fill="#BBDEFB" stroke="#1565C0" stroke-width="0.5"/>
  <text x="8.5" y="11" font-size="4.5" fill="#1565C0" font-weight="bold" font-family="sans-serif">H</text>
</g>`;

// 역 - 전철
const stationIcon = `<g transform="translate(-10,-9) scale(1)">
  <rect x="2" y="3" width="16" height="10" rx="4" fill="#E3F2FD" stroke="#1565C0" stroke-width="1"/>
  <rect x="4.5" y="5" width="4" height="3.5" rx="1" fill="#BBDEFB" stroke="#1565C0" stroke-width="0.6"/>
  <rect x="11" y="5" width="4" height="3.5" rx="1" fill="#BBDEFB" stroke="#1565C0" stroke-width="0.6"/>
  <line x1="1" y1="13" x2="19" y2="13" stroke="#78909C" stroke-width="1.5"/>
  <circle cx="6" cy="14.5" r="1.8" fill="#78909C" stroke="#546E7A" stroke-width="0.5"/>
  <circle cx="14" cy="14.5" r="1.8" fill="#78909C" stroke="#546E7A" stroke-width="0.5"/>
  <circle cx="10" cy="10" r="1" fill="#FFC107"/>
</g>`;

// 버스정류장 - 버스
const busstopIcon = `<g transform="translate(-9,-9) scale(1)">
  <rect x="2" y="3" width="14" height="12" rx="3" fill="#E3F2FD" stroke="#1565C0" stroke-width="1"/>
  <rect x="3.5" y="5" width="5" height="4" rx="1" fill="#BBDEFB" stroke="#1565C0" stroke-width="0.5"/>
  <rect x="9.5" y="5" width="5" height="4" rx="1" fill="#BBDEFB" stroke="#1565C0" stroke-width="0.5"/>
  <circle cx="6" cy="16" r="1.8" fill="#455A64" stroke="#37474F" stroke-width="0.5"/>
  <circle cx="12" cy="16" r="1.8" fill="#455A64" stroke="#37474F" stroke-width="0.5"/>
  <line x1="15" y1="2" x2="15" y2="-1" stroke="#1565C0" stroke-width="1" stroke-linecap="round"/>
  <circle cx="15" cy="-2" r="1.5" fill="#1565C0"/>
</g>`;

// 공항 - 비행기
const airportIcon = `<g transform="translate(-10,-8) scale(1)">
  <path d="M10 1 L12 7 L19 9.5 L12 11 L12 16 L10 14 L8 16 L8 11 L1 9.5 L8 7Z" fill="#E3F2FD" stroke="#1565C0" stroke-width="1" stroke-linejoin="round"/>
  <path d="M10 1 L12 7 L19 9.5" fill="none" stroke="#BBDEFB" stroke-width="2" opacity="0.3"/>
</g>`;

export const MAP_PINS: PinDef[] = [
  { category: "food",     label: "맛집",     bg: "#F8A5A5", svg: pin(foodIcon,     "#F8A5A5", "#FFE0E0") },
  { category: "dessert",  label: "디저트",   bg: "#F8C4D4", svg: pin(dessertIcon,  "#F8C4D4", "#FFE4EE") },
  { category: "cafe",     label: "카페",     bg: "#B3D9F2", svg: pin(cafeIcon,     "#C8A882", "#E8D5C0") },
  { category: "shopping", label: "쇼핑",     bg: "#A5D6F5", svg: pin(shoppingIcon, "#A5D6F5", "#D4ECFF") },
  { category: "massage",  label: "마사지",   bg: "#D1C4E9", svg: pin(massageIcon,  "#D1C4E9", "#EDE7F6") },
  { category: "tourism",  label: "관광",     bg: "#F8A5A5", svg: pin(tourismIcon,  "#F8A5A5", "#FFE0E0") },
  { category: "lodging",  label: "숙소",     bg: "#A5D6F5", svg: pin(lodgingIcon,  "#A5D6F5", "#D4ECFF") },
  { category: "station",  label: "역",       bg: "#B3D9F2", svg: pin(stationIcon,  "#B3D9F2", "#D6EAFF") },
  { category: "busstop",  label: "버스정류장", bg: "#A5D6F5", svg: pin(busstopIcon,  "#A5D6F5", "#D4ECFF") },
  { category: "airport",  label: "공항",     bg: "#B3E5FC", svg: pin(airportIcon,  "#B3E5FC", "#D8F2FF") },
];

export function getPinSvg(category: string): PinDef {
  return MAP_PINS.find((p) => p.category === category) ?? MAP_PINS[0];
}

export function getPinDataUri(category: string): string {
  const p = getPinSvg(category);
  return `data:image/svg+xml,${encodeURIComponent(p.svg)}`;
}
