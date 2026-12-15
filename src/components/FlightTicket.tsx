"use client";

import { useState, useRef, useCallback } from "react";

type FlightInfo = {
  airline: string;
  flightNo: string;
  departure: string;
  arrival: string;
  depTime: string;
  arrTime: string;
  depAirport: string;
  arrAirport: string;
  date: string;
  terminal?: string;
  gate?: string;
};

const P = {
  bg: "#F7F4EE",
  surface: "#FFFEFC",
  ink: "#252723",
  sub: "#656962",
  mute: "#9A9890",
  border: "#E4E1D9",
  btn: "#303C35",
  white: "#ffffff",
  blue: "#2563EB",
} as const;

const DEFAULT_FLIGHTS: FlightInfo[] = [
  {
    airline: "",
    flightNo: "",
    departure: "ICN",
    arrival: "FUK",
    depTime: "",
    arrTime: "",
    depAirport: "인천국제공항",
    arrAirport: "후쿠오카공항",
    date: "",
  },
  {
    airline: "",
    flightNo: "",
    departure: "FUK",
    arrival: "ICN",
    depTime: "",
    arrTime: "",
    depAirport: "후쿠오카공항",
    arrAirport: "인천국제공항",
    date: "",
  },
];

type Props = {
  open: boolean;
  onClose: () => void;
};

export function FlightTicket({ open, onClose }: Props) {
  const [flights, setFlights] = useState<FlightInfo[]>(() => {
    if (typeof window === "undefined") return DEFAULT_FLIGHTS;
    const saved = localStorage.getItem("ct-flights");
    return saved ? JSON.parse(saved) : DEFAULT_FLIGHTS;
  });
  const [editing, setEditing] = useState<number | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const save = useCallback((updated: FlightInfo[]) => {
    setFlights(updated);
    localStorage.setItem("ct-flights", JSON.stringify(updated));
  }, []);

  const updateField = useCallback((idx: number, field: keyof FlightInfo, value: string) => {
    const updated = [...flights];
    updated[idx] = { ...updated[idx], [field]: value };
    save(updated);
  }, [flights, save]);

  const handleImageUpload = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      setImagePreview(reader.result as string);
    };
    reader.readAsDataURL(file);
  }, []);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ background: "rgba(0,0,0,0.4)", backdropFilter: "blur(4px)" }}
      onClick={onClose}
    >
      <div
        className="w-full max-w-[480px] overflow-y-auto rounded-3xl p-0 shadow-2xl"
        style={{ background: P.surface, maxHeight: "90vh" }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* 헤더 */}
        <div className="flex items-center justify-between px-6 pt-6 pb-4">
          <div className="flex items-center gap-2">
            <span className="text-[24px]">✈️</span>
            <h2 className="text-[20px]" style={{ color: P.ink, fontWeight: 600 }}>내 항공편</h2>
          </div>
          <button
            onClick={onClose}
            className="flex h-8 w-8 items-center justify-center rounded-full text-[18px] transition hover:opacity-70"
            style={{ background: P.bg, color: P.sub }}
          >
            ✕
          </button>
        </div>

        {/* 항공편 카드 */}
        <div className="space-y-4 px-6 pb-4">
          {flights.map((f, idx) => (
            <div
              key={idx}
              className="rounded-2xl p-5"
              style={{ background: P.bg, border: `1px solid ${P.border}` }}
            >
              {/* 경로 헤더 */}
              <div className="flex items-center justify-between">
                <span className="text-[12px] font-semibold tracking-wide" style={{ color: P.mute }}>
                  {idx === 0 ? "가는 편" : "오는 편"}
                </span>
                <button
                  onClick={() => setEditing(editing === idx ? null : idx)}
                  className="rounded-lg px-2.5 py-1 text-[12px] font-semibold transition"
                  style={{ color: P.blue }}
                >
                  {editing === idx ? "완료" : "수정"}
                </button>
              </div>

              {/* 공항 코드 + 비행기 아이콘 */}
              <div className="mt-3 flex items-center justify-between">
                <div className="text-center">
                  <p className="text-[28px] font-bold tracking-tight" style={{ color: P.ink }}>{f.departure}</p>
                  <p className="text-[12px]" style={{ color: P.sub }}>{f.depAirport}</p>
                </div>
                <div className="flex flex-1 items-center justify-center px-4">
                  <div className="h-[1px] flex-1" style={{ background: P.border }} />
                  <span className="px-2 text-[18px]">✈️</span>
                  <div className="h-[1px] flex-1" style={{ background: P.border }} />
                </div>
                <div className="text-center">
                  <p className="text-[28px] font-bold tracking-tight" style={{ color: P.ink }}>{f.arrival}</p>
                  <p className="text-[12px]" style={{ color: P.sub }}>{f.arrAirport}</p>
                </div>
              </div>

              {/* 시간 정보 */}
              {(f.depTime || f.arrTime) && (
                <div className="mt-3 flex items-center justify-between">
                  <div>
                    <p className="text-[22px] font-bold" style={{ color: P.ink }}>{f.depTime || "—"}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-[22px] font-bold" style={{ color: P.ink }}>{f.arrTime || "—"}</p>
                  </div>
                </div>
              )}

              {/* 날짜 + 항공사 */}
              <div className="mt-2 flex items-center gap-3">
                {f.date && (
                  <span className="rounded-lg px-2 py-0.5 text-[13px] font-semibold" style={{ background: P.surface, color: P.sub }}>
                    {f.date}
                  </span>
                )}
                {f.airline && (
                  <span className="text-[13px]" style={{ color: P.sub }}>
                    {f.airline} {f.flightNo}
                  </span>
                )}
                {f.terminal && (
                  <span className="text-[12px]" style={{ color: P.blue }}>
                    Terminal {f.terminal}
                  </span>
                )}
              </div>

              {/* 수정 모드 */}
              {editing === idx && (
                <div className="mt-4 space-y-2 border-t pt-4" style={{ borderColor: P.border }}>
                  {([
                    ["airline", "항공사 (예: 에어부산)"],
                    ["flightNo", "편명 (예: BX123)"],
                    ["date", "날짜 (예: 2027-01-15)"],
                    ["depTime", "출발 시각 (예: 09:30)"],
                    ["arrTime", "도착 시각 (예: 11:00)"],
                    ["terminal", "터미널 (선택)"],
                    ["gate", "게이트 (선택)"],
                  ] as [keyof FlightInfo, string][]).map(([key, label]) => (
                    <input
                      key={key}
                      placeholder={label}
                      value={f[key] || ""}
                      onChange={(e) => updateField(idx, key, e.target.value)}
                      className="h-10 w-full rounded-xl border px-3 text-[14px] outline-none transition focus:ring-2"
                      style={{ borderColor: P.border, background: P.surface, color: P.ink }}
                    />
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>

        {/* 사진 업로드 */}
        <div className="px-6 pb-6">
          <button
            onClick={() => fileRef.current?.click()}
            className="flex h-[48px] w-full items-center justify-center gap-2 rounded-xl border-2 border-dashed text-[14px] font-semibold transition hover:opacity-80"
            style={{ borderColor: P.border, color: P.sub }}
          >
            📷 항공권 사진 올리기
          </button>
          <input
            ref={fileRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={handleImageUpload}
          />
          <p className="mt-2 text-center text-[12px]" style={{ color: P.mute }}>
            항공권 캡처나 사진을 올리면 여기에 보관돼요
          </p>

          {imagePreview && (
            <div className="mt-3 overflow-hidden rounded-xl" style={{ border: `1px solid ${P.border}` }}>
              <img src={imagePreview} alt="항공권 사진" className="w-full" />
              <button
                onClick={() => setImagePreview(null)}
                className="w-full py-2 text-[13px] font-semibold transition hover:opacity-70"
                style={{ color: "#B4432E", background: P.bg }}
              >
                사진 삭제
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
