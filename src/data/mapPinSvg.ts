export type PinDef = { category: string; label: string; bg: string; svg: string };

function pin(icon: string, bg: string): string {
  return `<svg viewBox="0 0 44 56" xmlns="http://www.w3.org/2000/svg">
    <defs><filter id="s"><feDropShadow dx="0" dy="2" stdDeviation="2" flood-opacity="0.18"/></filter></defs>
    <path d="M22 54 C22 54 4 34 4 20 A18 18 0 1 1 40 20 C40 34 22 54 22 54Z" fill="${bg}" stroke="white" stroke-width="2" filter="url(#s)"/>
    <circle cx="22" cy="20" r="13" fill="white" opacity="0.9"/>
    <g transform="translate(22,20)">${icon}</g>
  </svg>`;
}

export const MAP_PINS: PinDef[] = [
  { category: "food", label: "맛집", bg: "#F8A5A5",
    svg: pin(`<g transform="translate(-10,-10) scale(0.9)"><ellipse cx="11" cy="14" rx="9" ry="6" fill="#FFF3E0" stroke="#E65100" stroke-width="1.2"/><path d="M5 12 Q11 8 17 12" fill="none" stroke="#E65100" stroke-width="1"/><circle cx="8" cy="11" r="1" fill="#F57C00"/><circle cx="14" cy="11" r="1" fill="#43A047"/><ellipse cx="11" cy="10" rx="2" ry="1" fill="#FFF176"/><line x1="4" y1="6" x2="6" y2="9" stroke="#795548" stroke-width="1" stroke-linecap="round"/><line x1="18" y1="6" x2="16" y2="9" stroke="#795548" stroke-width="1" stroke-linecap="round"/></g>`, "#F8A5A5") },
  { category: "dessert", label: "디저트", bg: "#F8C4D4",
    svg: pin(`<g transform="translate(-8,-10) scale(0.85)"><path d="M4 18 L8 6 L12 18Z" fill="#FFF8E1" stroke="#D84315" stroke-width="1"/><ellipse cx="8" cy="6" rx="5" ry="3" fill="#FFFFFF" stroke="#D84315" stroke-width="1"/><circle cx="6" cy="4" r="2" fill="#E53935"/><path d="M6 2 L6 0" stroke="#43A047" stroke-width="0.8"/></g>`, "#F8C4D4") },
  { category: "cafe", label: "카페", bg: "#B3D9F2",
    svg: pin(`<g transform="translate(-8,-8) scale(0.85)"><rect x="3" y="4" width="10" height="10" rx="2" fill="#FFF8E1" stroke="#5D4037" stroke-width="1.2"/><path d="M13 6 Q17 6 17 10 Q17 14 13 14" fill="none" stroke="#5D4037" stroke-width="1.2"/><ellipse cx="8" cy="4" rx="4" ry="1.5" fill="none" stroke="#8D6E63" stroke-width="0.8" opacity="0.5"/><line x1="6" y1="14" x2="4" y2="17" stroke="#5D4037" stroke-width="1"/><line x1="10" y1="14" x2="12" y2="17" stroke="#5D4037" stroke-width="1"/></g>`, "#B3D9F2") },
  { category: "shopping", label: "쇼핑", bg: "#A5D6F5",
    svg: pin(`<g transform="translate(-7,-9) scale(0.85)"><rect x="2" y="6" width="12" height="10" rx="2" fill="#FFF3E0" stroke="#E65100" stroke-width="1.2"/><path d="M5 6 Q5 2 8 2 Q11 2 11 6" fill="none" stroke="#E65100" stroke-width="1.2"/></g>`, "#A5D6F5") },
  { category: "massage", label: "마사지", bg: "#D1C4E9",
    svg: pin(`<g transform="translate(-8,-8) scale(0.8)"><circle cx="8" cy="8" r="6" fill="#FFF3E0" stroke="#5D4037" stroke-width="1.2"/><path d="M2 4 Q8 0 14 4" fill="white" stroke="#BDBDBD" stroke-width="1"/><circle cx="6" cy="8" r="0.8" fill="#5D4037"/><circle cx="10" cy="8" r="0.8" fill="#5D4037"/><path d="M6 11 Q8 13 10 11" stroke="#5D4037" stroke-width="0.8" fill="none" stroke-linecap="round"/><circle cx="4" cy="10" r="1.5" fill="#FDDEDE" opacity="0.5"/><circle cx="12" cy="10" r="1.5" fill="#FDDEDE" opacity="0.5"/></g>`, "#D1C4E9") },
  { category: "tourism", label: "관광", bg: "#F8A5A5",
    svg: pin(`<g transform="translate(-8,-8) scale(0.8)"><rect x="3" y="5" width="12" height="8" rx="2" fill="#E3F2FD" stroke="#1565C0" stroke-width="1.2"/><circle cx="9" cy="9" r="3" fill="none" stroke="#1565C0" stroke-width="1.2"/><circle cx="9" cy="9" r="1" fill="#1565C0"/><rect x="7" y="3" width="4" height="2" rx="1" fill="#BBDEFB" stroke="#1565C0" stroke-width="0.8"/></g>`, "#F8A5A5") },
  { category: "lodging", label: "숙소", bg: "#A5D6F5",
    svg: pin(`<g transform="translate(-9,-9) scale(0.85)"><rect x="3" y="8" width="12" height="8" rx="1" fill="#FFF8E1" stroke="#1565C0" stroke-width="1.2"/><path d="M2 8 L9 3 L16 8" fill="none" stroke="#E53935" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/><rect x="7" y="11" width="4" height="5" fill="#BBDEFB" stroke="#1565C0" stroke-width="0.8"/><text x="7" y="10" font-size="4" fill="#1565C0" font-weight="bold">H</text></g>`, "#A5D6F5") },
  { category: "station", label: "역", bg: "#B3D9F2",
    svg: pin(`<g transform="translate(-8,-7) scale(0.8)"><rect x="2" y="4" width="14" height="8" rx="3" fill="#E3F2FD" stroke="#1565C0" stroke-width="1.2"/><rect x="4" y="6" width="3" height="3" rx="0.5" fill="#BBDEFB" stroke="#1565C0" stroke-width="0.8"/><rect x="9" y="6" width="3" height="3" rx="0.5" fill="#BBDEFB" stroke="#1565C0" stroke-width="0.8"/><line x1="0" y1="12" x2="18" y2="12" stroke="#90A4AE" stroke-width="1.5"/><circle cx="5" cy="13" r="1.5" fill="#90A4AE"/><circle cx="13" cy="13" r="1.5" fill="#90A4AE"/></g>`, "#B3D9F2") },
  { category: "busstop", label: "버스", bg: "#A5D6F5",
    svg: pin(`<g transform="translate(-7,-8) scale(0.8)"><rect x="2" y="4" width="11" height="10" rx="2" fill="#E3F2FD" stroke="#1565C0" stroke-width="1.2"/><rect x="3" y="5" width="4" height="3" rx="0.5" fill="#BBDEFB" stroke="#1565C0" stroke-width="0.6"/><rect x="8" y="5" width="4" height="3" rx="0.5" fill="#BBDEFB" stroke="#1565C0" stroke-width="0.6"/><circle cx="5" cy="15" r="1.5" fill="#455A64"/><circle cx="10" cy="15" r="1.5" fill="#455A64"/></g>`, "#A5D6F5") },
  { category: "airport", label: "공항", bg: "#B3E5FC",
    svg: pin(`<g transform="translate(-8,-6) scale(0.8)"><path d="M8 2 L10 8 L16 10 L10 11 L10 16 L8 14 L6 16 L6 11 L0 10 L6 8Z" fill="#E3F2FD" stroke="#1565C0" stroke-width="1.2" stroke-linejoin="round"/></g>`, "#B3E5FC") },
];

export function getPinSvg(category: string): PinDef {
  return MAP_PINS.find((p) => p.category === category) ?? MAP_PINS[0];
}

export function getPinDataUri(category: string): string {
  const p = getPinSvg(category);
  return `data:image/svg+xml,${encodeURIComponent(p.svg)}`;
}
