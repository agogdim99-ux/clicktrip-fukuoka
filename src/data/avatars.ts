export type AvatarDef = {
  id: string;
  name: string;
  color: string;
  svg: string;
};

// 귀여운 라인 드로잉 캐릭터 (이미지 참고 스타일)
export const AVATARS: AvatarDef[] = [
  {
    id: "glasses",
    name: "안경이",
    color: "#E74C3C",
    svg: `<svg viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg">
      <circle cx="24" cy="22" r="14" stroke="#E74C3C" stroke-width="2.5" fill="white"/>
      <circle cx="19" cy="20" r="4" stroke="#E74C3C" stroke-width="2"/>
      <circle cx="29" cy="20" r="4" stroke="#E74C3C" stroke-width="2"/>
      <line x1="23" y1="20" x2="25" y2="20" stroke="#E74C3C" stroke-width="2"/>
      <circle cx="19" cy="20" r="1" fill="#2C3E50"/>
      <circle cx="29" cy="20" r="1" fill="#2C3E50"/>
      <path d="M21 26 Q24 29 27 26" stroke="#2C3E50" stroke-width="1.5" fill="none" stroke-linecap="round"/>
      <circle cx="24" cy="9" r="3" fill="#E74C3C"/>
    </svg>`,
  },
  {
    id: "spiky",
    name: "뾰족이",
    color: "#2C3E50",
    svg: `<svg viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg">
      <circle cx="24" cy="24" r="13" stroke="#2C3E50" stroke-width="2.5" fill="white"/>
      <path d="M17 12 L20 6 L24 10 L28 5 L31 12" stroke="#2C3E50" stroke-width="2.5" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
      <circle cx="20" cy="22" r="1.5" fill="#2C3E50"/>
      <circle cx="28" cy="22" r="1.5" fill="#2C3E50"/>
      <ellipse cx="24" cy="27" rx="2" ry="1.5" fill="none" stroke="#2C3E50" stroke-width="1.5"/>
    </svg>`,
  },
  {
    id: "bow",
    name: "리본이",
    color: "#E74C3C",
    svg: `<svg viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg">
      <circle cx="24" cy="24" r="13" stroke="#2C3E50" stroke-width="2.5" fill="white"/>
      <path d="M20 10 Q16 6 14 10 Q16 12 20 10Z" fill="#E74C3C"/>
      <path d="M20 10 Q24 6 26 10 Q24 12 20 10Z" fill="#E74C3C"/>
      <circle cx="20" cy="10" r="1.5" fill="#E74C3C"/>
      <circle cx="20" cy="22" r="1.5" fill="#2C3E50"/>
      <circle cx="28" cy="22" r="1.5" fill="#2C3E50"/>
      <path d="M21 27 Q24 30 27 27" stroke="#2C3E50" stroke-width="1.5" fill="none" stroke-linecap="round"/>
      <circle cx="17" cy="26" r="2.5" fill="#FDDEDE" opacity="0.7"/>
      <circle cx="31" cy="26" r="2.5" fill="#FDDEDE" opacity="0.7"/>
    </svg>`,
  },
  {
    id: "sunny",
    name: "해님이",
    color: "#F1C40F",
    svg: `<svg viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg">
      <circle cx="24" cy="24" r="13" stroke="#F1C40F" stroke-width="2.5" fill="white"/>
      <line x1="24" y1="5" x2="24" y2="8" stroke="#F1C40F" stroke-width="2" stroke-linecap="round"/>
      <line x1="13" y1="11" x2="15" y2="13" stroke="#F1C40F" stroke-width="2" stroke-linecap="round"/>
      <line x1="35" y1="11" x2="33" y2="13" stroke="#F1C40F" stroke-width="2" stroke-linecap="round"/>
      <line x1="10" y1="22" x2="8" y2="22" stroke="#F1C40F" stroke-width="2" stroke-linecap="round"/>
      <line x1="38" y1="22" x2="40" y2="22" stroke="#F1C40F" stroke-width="2" stroke-linecap="round"/>
      <circle cx="20" cy="22" r="1.5" fill="#2C3E50"/>
      <circle cx="28" cy="22" r="1.5" fill="#2C3E50"/>
      <path d="M21 27 Q24 30 27 27" stroke="#2C3E50" stroke-width="1.5" fill="none" stroke-linecap="round"/>
    </svg>`,
  },
  {
    id: "bluehat",
    name: "파랑이",
    color: "#3498DB",
    svg: `<svg viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg">
      <circle cx="24" cy="26" r="13" stroke="#3498DB" stroke-width="2.5" fill="white"/>
      <path d="M11 22 Q12 8 24 8 Q36 8 37 22" fill="#3498DB" stroke="#3498DB" stroke-width="1"/>
      <circle cx="20" cy="24" r="1.5" fill="#2C3E50"/>
      <circle cx="28" cy="24" r="1.5" fill="#2C3E50"/>
      <path d="M22 29 Q24 31 26 29" stroke="#2C3E50" stroke-width="1.5" fill="none" stroke-linecap="round"/>
    </svg>`,
  },
  {
    id: "blonde",
    name: "노랑이",
    color: "#F39C12",
    svg: `<svg viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg">
      <circle cx="24" cy="24" r="13" stroke="#2C3E50" stroke-width="2.5" fill="white"/>
      <path d="M11 20 Q10 10 18 12" stroke="#F39C12" stroke-width="3" fill="none" stroke-linecap="round"/>
      <path d="M37 20 Q38 10 30 12" stroke="#F39C12" stroke-width="3" fill="none" stroke-linecap="round"/>
      <path d="M14 18 Q14 8 24 8 Q34 8 34 18" fill="none" stroke="#F39C12" stroke-width="3" stroke-linecap="round"/>
      <circle cx="20" cy="22" r="1.5" fill="#2C3E50"/>
      <circle cx="28" cy="22" r="1.5" fill="#2C3E50"/>
      <path d="M22 27 Q24 29 26 27" stroke="#2C3E50" stroke-width="1.5" fill="none" stroke-linecap="round"/>
    </svg>`,
  },
  {
    id: "cloud",
    name: "구름이",
    color: "#95A5A6",
    svg: `<svg viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg">
      <ellipse cx="24" cy="24" rx="16" ry="12" stroke="#2C3E50" stroke-width="2.5" fill="white"/>
      <circle cx="14" cy="18" r="5" fill="white" stroke="#2C3E50" stroke-width="2"/>
      <circle cx="34" cy="18" r="5" fill="white" stroke="#2C3E50" stroke-width="2"/>
      <circle cx="24" cy="14" r="6" fill="white" stroke="#2C3E50" stroke-width="2"/>
      <circle cx="20" cy="24" r="1.5" fill="#2C3E50"/>
      <circle cx="28" cy="24" r="1.5" fill="#2C3E50"/>
      <ellipse cx="24" cy="28" rx="2" ry="1.5" fill="none" stroke="#2C3E50" stroke-width="1.5"/>
    </svg>`,
  },
  {
    id: "redhood",
    name: "빨강이",
    color: "#E74C3C",
    svg: `<svg viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg">
      <circle cx="24" cy="26" r="12" stroke="#2C3E50" stroke-width="2.5" fill="white"/>
      <path d="M12 24 Q12 8 24 8 Q36 8 36 24" fill="#E74C3C" stroke="#E74C3C" stroke-width="1"/>
      <path d="M12 24 L10 38" stroke="#E74C3C" stroke-width="2.5" stroke-linecap="round"/>
      <path d="M36 24 L38 38" stroke="#E74C3C" stroke-width="2.5" stroke-linecap="round"/>
      <circle cx="20" cy="24" r="1.5" fill="#2C3E50"/>
      <circle cx="28" cy="24" r="1.5" fill="#2C3E50"/>
      <path d="M22 29 Q24 31 26 29" stroke="#2C3E50" stroke-width="1.5" fill="none" stroke-linecap="round"/>
      <circle cx="17" cy="28" r="2.5" fill="#FDDEDE" opacity="0.6"/>
      <circle cx="31" cy="28" r="2.5" fill="#FDDEDE" opacity="0.6"/>
    </svg>`,
  },
];

export function getAvatarById(id: string) {
  return AVATARS.find((a) => a.id === id) ?? AVATARS[0];
}

export function getAvatarSvgDataUri(avatar: AvatarDef) {
  return `data:image/svg+xml,${encodeURIComponent(avatar.svg)}`;
}
