"use client";

import { useState, useMemo, useCallback, useEffect } from "react";
import dynamic from "next/dynamic";
import { savedPlaces, categoryStyle, catEmoji, catLabel } from "@/data/savedPlaces";
import type { AgentResult, AgentLog, DayPlan } from "@/lib/agent";
import type { SurveyData } from "@/components/Survey";
import { exportItineraryPdf } from "@/lib/exportPdf";
import { startBgm, stopBgm } from "@/lib/sound";
import { FlightTicket } from "@/components/FlightTicket";

const FukuokaMap = dynamic(
  () => import("@/components/FukuokaMap").then((m) => m.FukuokaMap),
  {
    ssr: false,
    loading: () => (
      <div className="grid h-full w-full place-items-center" style={{ background: "#F7F4EE" }}>
        <span className="text-[14px] font-medium" style={{ color: "#656962" }}>지도 불러오는 중</span>
      </div>
    ),
  }
);

const MAX_DAYS = 5;

const P = {
  bg: "#F7F4EE",
  surface: "#FFFEFC",
  ink: "#252723",
  sub: "#656962",
  mute: "#9A9890",
  border: "#E4E1D9",
  btn: "#303C35",
  btnHover: "#1F2A23",
  selected: "#E8EEE7",
  apricot: "#F3E0D4",
  white: "#ffffff",
} as const;

type PlannerProps = {
  survey: SurveyData;
  onResetSurvey: () => void;
};

export function Planner({ survey, onResetSurvey }: PlannerProps) {
  const [days, setDays] = useState(survey.days);
  const [day, setDay] = useState(1);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<AgentResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [showLogs, setShowLogs] = useState(false);
  const [bgmOn, setBgmOn] = useState(false);
  const [mobileView, setMobileView] = useState<"itinerary" | "map">("itinerary");
  const [shareMsg, setShareMsg] = useState<string | null>(null);
  const [showFlight, setShowFlight] = useState(false);
  const [selectedPlace, setSelectedPlace] = useState<number | null>(null);

  // URL에서 공유된 일정 데이터 불러오기
  useEffect(() => {
    if (typeof window === "undefined") return;
    const params = new URLSearchParams(window.location.search);
    const shared = params.get("shared");
    if (shared) {
      try {
        const data = JSON.parse(decodeURIComponent(atob(shared)));
        if (data?.itinerary?.length) {
          setResult(data);
          setDay(1);
          if (data.itinerary.length <= MAX_DAYS) setDays(data.itinerary.length);
        }
      } catch { /* 잘못된 공유 링크는 무시 */ }
    }
  }, []);

  const handleShare = useCallback(async () => {
    if (!result?.itinerary?.length) return;
    try {
      const payload = btoa(encodeURIComponent(JSON.stringify(result)));
      const url = `${window.location.origin}${window.location.pathname}?shared=${payload}`;
      try {
        await navigator.clipboard.writeText(url);
      } catch {
        const ta = document.createElement("textarea");
        ta.value = url;
        ta.style.cssText = "position:fixed;opacity:0";
        document.body.appendChild(ta);
        ta.select();
        document.execCommand("copy");
        document.body.removeChild(ta);
      }
      setShareMsg("링크 복사됨! 친구에게 보내세요 ✈");
      setTimeout(() => setShareMsg(null), 3000);
    } catch {
      setShareMsg("링크가 너무 길어요. PDF로 공유해주세요.");
      setTimeout(() => setShareMsg(null), 3000);
    }
  }, [result]);

  const toggleBgm = useCallback(() => {
    if (bgmOn) { stopBgm(); setBgmOn(false); }
    else { startBgm(); setBgmOn(true); }
  }, [bgmOn]);

  const pins = useMemo(() => {
    const dayPlan = result?.itinerary?.find((d: DayPlan) => d.day === day);
    if (dayPlan?.places?.length) {
      return dayPlan.places.map((p, i) => ({
        name: p.name, lat: p.lat, lng: p.lng,
        emoji: catEmoji(p.category),
        kind: p.description ?? catLabel(p.category),
        order: i + 1,
      }));
    }
    return savedPlaces.map((p, i) => ({
      name: p.name, lat: p.lat, lng: p.lng,
      emoji: categoryStyle[p.category].emoji,
      kind: p.kind, order: i + 1,
    }));
  }, [result, day]);

  const handleGenerate = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/agent", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          days, travelers: survey.travelers, budget: survey.budget,
          interests: survey.interests, foodStyle: survey.foodStyle,
          onsenIncluded: survey.onsenIncluded, customRequest: survey.customRequest,
          savedPlaces: savedPlaces.map((p) => ({
            name: p.name, lat: p.lat, lng: p.lng, category: p.category, kind: p.kind,
          })),
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "에이전트 오류");
      setResult(data);
      setDay(1);
    } catch (err) {
      setError(err instanceof Error ? err.message : "알 수 없는 오류");
    } finally {
      setLoading(false);
    }
  }, [days, survey]);

  const openGoogleMaps = useCallback((name: string, lat: number, lng: number) => {
    window.open(`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(name)}&query_place_id=&center=${lat},${lng}`, "_blank");
  }, []);

  const currentDayPlan = result?.itinerary?.find((d: DayPlan) => d.day === day);
  const rate = result?.exchangeRate?.krwPerJpy;

  const budgetLabel: Record<string, string> = {
    "under-50": "50만 원 이하", "50-80": "50~80만 원",
    "80-120": "80~120만 원", "unknown": "미정",
  };

  return (
    <div data-screen="planner" className="flex min-h-screen flex-col" style={{ background: P.bg, color: P.ink, fontFamily: "'Gowun Dodum', 'Pretendard Variable', Pretendard, 'Noto Sans KR', system-ui, sans-serif" }}>

      {/* ── 헤더 ── */}
      <header className="sticky top-0 z-30 backdrop-blur-md" style={{ background: `${P.surface}ee`, borderBottom: `1px solid ${P.border}` }}>
        <div className="mx-auto flex h-[60px] max-w-[1440px] items-center gap-4 px-6 lg:px-8">
          <span className="text-[17px] tracking-tight" style={{ color: P.ink, fontWeight: 400 }}>✈ ClickTrip</span>
          <span className="hidden text-[13px] sm:block" style={{ color: P.mute }}>·</span>
          <span className="hidden text-[13px] sm:block" style={{ color: P.sub }}>
            {days - 1}박 {days}일 · {survey.travelers}명 · {budgetLabel[survey.budget] || survey.budget}
          </span>

          <div className="ml-auto flex items-center gap-2.5">
            <select
              value={days}
              onChange={(e) => { const n = Number(e.target.value); setDays(n); setDay((d) => Math.min(d, n)); }}
              className="h-10 cursor-pointer rounded-xl border px-3 text-[14px] font-semibold transition focus:outline-none"
              style={{ borderColor: P.border, background: P.surface, color: P.ink }}
              aria-label="여행 일수"
            >
              {Array.from({ length: MAX_DAYS }, (_, i) => i + 1).map((n) => (
                <option key={n} value={n}>{n === 1 ? "당일치기" : `${n - 1}박 ${n}일`}</option>
              ))}
            </select>

            <button
              onClick={() => setShowFlight(true)}
              className="flex h-10 w-10 items-center justify-center rounded-xl border text-[16px] transition hover:shadow-sm"
              style={{ borderColor: P.border, background: P.surface }}
              aria-label="항공편 보기"
              title="내 항공편"
            >
              ✈️
            </button>

            <button
              onClick={toggleBgm}
              className="flex h-10 w-10 items-center justify-center rounded-xl border text-[16px] transition"
              style={{ borderColor: P.border, background: P.surface }}
              aria-label={bgmOn ? "BGM 끄기" : "BGM 켜기"}
            >
              {bgmOn ? "🔊" : "🔇"}
            </button>

            <button
              onClick={onResetSurvey}
              className="hidden text-[14px] transition hover:underline sm:block"
              style={{ color: P.sub }}
            >
              다시 고르기
            </button>

            <button
              onClick={handleGenerate}
              disabled={loading}
              className="inline-flex h-[48px] shrink-0 items-center gap-2 whitespace-nowrap rounded-xl px-4 text-[14px] font-semibold transition disabled:opacity-40 sm:gap-2.5 sm:px-6 sm:text-[16px]"
              style={{ background: P.btn, color: P.white }}
              onMouseEnter={(e) => { if (!loading) (e.currentTarget.style.background = P.btnHover); }}
              onMouseLeave={(e) => { (e.currentTarget.style.background = P.btn); }}
            >
              {loading ? (
                <>
                  <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />
                  <span className="hidden sm:inline">짜는 중…</span>
                  <span className="sm:hidden">…</span>
                </>
              ) : "일정 짜기"}
            </button>
          </div>
        </div>
      </header>

      {/* ── 에러 ── */}
      {error && (
        <div className="flex items-center gap-2 px-6 py-3 text-[14px] font-medium lg:px-8" style={{ background: "#FEF0EE", color: "#B4432E", borderBottom: `1px solid ${P.border}` }}>
          <span className="h-2 w-2 rounded-full" style={{ background: "#B4432E" }} />
          {error}
          <button onClick={handleGenerate} className="ml-auto rounded-lg px-3 py-1 text-[13px] font-semibold transition" style={{ background: "#B4432E", color: P.white }}>다시 시도</button>
        </div>
      )}

      {/* ── 소개 ── */}
      <div className="mx-auto w-full max-w-[1440px] px-6 pb-2 pt-8 lg:px-8">
        <h1 className="text-[28px] leading-tight lg:text-[36px]" style={{ color: P.ink, fontWeight: 400 }}>✈ 우리의 후쿠오카</h1>
        <p className="mt-1.5 text-[15px] leading-relaxed lg:text-[16px]" style={{ color: P.sub }}>
          {survey.interests.slice(0, 3).join(" · ") || "취향"} 위주로 {survey.travelers}명이서 {days - 1}박 {days}일
          {rate ? ` — ¥1 ≈ ₩${rate.toFixed(0)}` : ""}
        </p>
      </div>

      {/* ── 날짜 탭 ── */}
      <div className="mx-auto w-full max-w-[1440px] px-6 lg:px-8">
        <div className="flex gap-1 overflow-x-auto border-b py-1" style={{ borderColor: P.border }}>
          {Array.from({ length: days }, (_, i) => i + 1).map((n) => {
            const active = day === n;
            return (
              <button
                key={n}
                onClick={() => setDay(n)}
                className="relative shrink-0 px-4 py-2.5 text-[16px] font-semibold transition"
                style={{ color: active ? P.ink : P.mute }}
                aria-pressed={active}
              >
                {n}일차
                {active && <span className="absolute bottom-0 left-2 right-2 h-[2px] rounded-full" style={{ background: P.ink }} />}
              </button>
            );
          })}
        </div>
      </div>

      {/* ── 모바일 일정/지도 전환 ── */}
      <div className="mx-auto flex w-full max-w-[1440px] gap-1 px-6 pt-3 lg:hidden">
        {(["itinerary", "map"] as const).map((v) => (
          <button
            key={v}
            onClick={() => setMobileView(v)}
            className="flex-1 rounded-xl py-2.5 text-center text-[15px] font-semibold transition"
            style={{
              background: mobileView === v ? P.selected : "transparent",
              color: mobileView === v ? P.ink : P.mute,
            }}
          >
            {v === "itinerary" ? "일정" : "지도"}
          </button>
        ))}
      </div>

      {/* ── 메인 ── */}
      <main className="mx-auto flex w-full max-w-[1440px] flex-1 gap-6 px-6 py-6 lg:px-8" style={{ minHeight: 0 }}>

        {/* 왼쪽: 지도 */}
        <section
          className={`w-full lg:sticky lg:top-[68px] lg:h-[calc(100vh-68px-48px)] lg:w-[45%] ${mobileView === "itinerary" ? "hidden lg:block" : ""}`}
          style={{ minHeight: mobileView === "map" ? "60vh" : undefined }}
        >
          <div className="h-full min-h-[400px] overflow-hidden rounded-2xl" style={{ border: `1px solid ${P.border}` }}>
            <FukuokaMap pins={pins} day={day} />
          </div>
        </section>

        {/* 오른쪽: 일정 패널 */}
        <section
          className={`w-full flex-shrink-0 lg:w-[55%] ${mobileView === "map" ? "hidden lg:block" : ""}`}
          style={{ minWidth: 0 }}
        >
          {/* 로딩 */}
          {loading && (
            <div className="flex flex-col items-center gap-4 py-16">
              <div className="flex gap-2">
                {[0, 1, 2].map((i) => (
                  <span key={i} className="h-2 w-2 animate-pulse rounded-full" style={{ background: P.btn, animationDelay: `${i * 180}ms` }} />
                ))}
              </div>
              <p className="text-[16px]" style={{ color: P.sub }}>맛집 뒤지고 날씨 보는 중… 🍜🌤</p>
              <p className="text-[14px]" style={{ color: P.mute }}>한 10~30초 걸려요, 조금만!</p>
            </div>
          )}

          {/* 빈 상태 */}
          {!loading && !currentDayPlan && (
            <div className="py-8">
              <h2 className="text-[22px] leading-snug lg:text-[26px]" style={{ color: P.ink, fontWeight: 400 }}>아직 아무 데도 안 갔어!</h2>
              <p className="mt-2 text-[16px] leading-relaxed" style={{ color: P.sub }}>
                아래 저장한 곳들을 보고, 버튼을 눌러서 하루를 채워봐요 ☺
              </p>
              <button
                onClick={handleGenerate}
                disabled={loading}
                className="mt-5 inline-flex h-[48px] items-center gap-2 rounded-2xl px-6 text-[15px] transition disabled:opacity-40"
                style={{ background: P.btn, color: P.white }}
                onMouseEnter={(e) => { if (!loading) (e.currentTarget.style.background = P.btnHover); }}
                onMouseLeave={(e) => { (e.currentTarget.style.background = P.btn); }}
              >
                🗺 일정 만들기
              </button>

              {/* 저장한 장소 (빈 상태에서도 보임) */}
              {renderSavedPlaces()}
            </div>
          )}

          {/* 일정 카드 */}
          {!loading && currentDayPlan && (
            <div className="pb-8">
              <div className="flex items-baseline justify-between pb-3">
                <h2 className="text-[22px]" style={{ color: P.ink, fontWeight: 400 }}>
                  {day}일차
                  {currentDayPlan.weather && (
                    <span className="ml-2 text-[14px]" style={{ color: P.sub }}>
                      {currentDayPlan.weather.description} {currentDayPlan.weather.tempMin}~{currentDayPlan.weather.tempMax}°C
                    </span>
                  )}
                </h2>
                <span className="text-[13px]" style={{ color: P.mute }}>{currentDayPlan.places.length}곳</span>
              </div>

              {/* 타임라인 */}
              <div className="relative">
                {currentDayPlan.places.map((place, i) => {
                  const isSelected = selectedPlace === i;
                  const costJpy = (place as unknown as { costJpy?: number }).costJpy;
                  return (
                    <div key={i}>
                      {/* 장소 간 이동 표시 */}
                      {i > 0 && (
                        <div className="flex items-center gap-2 py-2 pl-4">
                          <div className="h-[20px] w-[1px]" style={{ background: P.border }} />
                          <span className="text-[12px]" style={{ color: P.mute }}>↓</span>
                        </div>
                      )}

                      {/* 카드 */}
                      <div
                        className="cursor-pointer rounded-2xl p-4 transition-all"
                        style={{
                          background: isSelected ? P.selected : P.surface,
                          border: `1.5px solid ${isSelected ? "#7A8F74" : P.border}`,
                          boxShadow: isSelected ? "0 2px 12px rgba(0,0,0,0.06)" : "none",
                        }}
                        onClick={() => setSelectedPlace(isSelected ? null : i)}
                      >
                        {/* 상단: 번호 + 카테고리 + 시간 */}
                        <div className="flex items-center gap-2">
                          <span
                            className="flex h-7 w-7 items-center justify-center rounded-full text-[13px] font-bold"
                            style={{ background: P.btn, color: P.white }}
                          >
                            {i + 1}
                          </span>
                          <span className="rounded-full px-2.5 py-0.5 text-[12px] font-semibold" style={{ background: P.apricot, color: "#8B5E3C" }}>
                            {catLabel(place.category)}
                          </span>
                          {place.timeSlot && (
                            <span className="ml-auto text-[13px] font-medium" style={{ color: P.sub }}>{place.timeSlot}</span>
                          )}
                        </div>

                        {/* 장소명 */}
                        <h3 className="mt-2 text-[18px] leading-snug" style={{ color: P.ink, fontWeight: 600 }}>
                          {catEmoji(place.category)} {place.name}
                        </h3>

                        {/* 설명 */}
                        <p className="mt-1.5 text-[14px] leading-relaxed" style={{ color: P.sub }}>{place.description}</p>

                        {/* 비용 + 구글맵 버튼 */}
                        <div className="mt-3 flex items-center justify-between">
                          <div className="flex flex-wrap items-center gap-2">
                            {costJpy && rate ? (
                              <span className="rounded-lg px-2 py-0.5 text-[13px] font-bold" style={{
                                background: costJpy >= 15000 ? "#FEF0EE" : P.bg,
                                color: costJpy >= 15000 ? "#B4432E" : P.ink,
                              }}>
                                ¥{costJpy.toLocaleString()} (₩{Math.round(costJpy * rate).toLocaleString()})
                              </span>
                            ) : place.estimatedCost ? (
                              <span className="text-[13px]" style={{ color: P.ink }}>{place.estimatedCost}</span>
                            ) : null}
                          </div>

                          <button
                            onClick={(e) => { e.stopPropagation(); openGoogleMaps(place.name, place.lat, place.lng); }}
                            className="flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-[12px] font-semibold transition hover:opacity-80"
                            style={{ background: "#E8F0FE", color: "#1A73E8" }}
                            title="구글 지도에서 보기"
                          >
                            📍 지도
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* 저장한 장소 */}
              {renderSavedPlaces()}

              {/* PDF + 공유 + 로그 */}
              <div className="mt-8 flex flex-col gap-4">
                {result?.itinerary && result.itinerary.length > 0 && (
                  <div className="flex gap-3">
                    <button
                      onClick={() => exportItineraryPdf(result, `${days - 1}박 ${days}일 후쿠오카 여행`)}
                      className="flex h-[48px] flex-1 items-center justify-center gap-2.5 rounded-xl border text-[15px] font-semibold transition"
                      style={{ borderColor: P.border, color: P.sub, background: P.surface }}
                    >
                      📄 PDF 다운로드
                    </button>
                    <button
                      onClick={handleShare}
                      className="flex h-[48px] flex-1 items-center justify-center gap-2.5 rounded-xl text-[15px] font-semibold transition"
                      style={{ background: P.btn, color: P.white }}
                      onMouseEnter={(e) => { e.currentTarget.style.background = P.btnHover; }}
                      onMouseLeave={(e) => { e.currentTarget.style.background = P.btn; }}
                    >
                      🔗 링크 공유
                    </button>
                  </div>
                )}

                {shareMsg && (
                  <div className="rounded-xl px-4 py-3 text-center text-[14px] font-semibold" style={{ background: P.selected, color: "#5A6B50" }}>
                    {shareMsg}
                  </div>
                )}

                {result?.logs && result.logs.length > 0 && (
                  <div className="rounded-2xl p-4" style={{ background: P.surface, border: `1px solid ${P.border}` }}>
                    <button onClick={() => setShowLogs((v) => !v)} className="flex w-full items-center justify-between">
                      <span className="text-[14px] font-semibold" style={{ color: P.sub }}>에이전트 로그</span>
                      <span className="text-[13px]" style={{ color: P.mute }}>
                        {result.logs.length}번 호출 · {(result.totalDurationMs / 1000).toFixed(1)}초
                        <span className="ml-1.5">{showLogs ? "−" : "+"}</span>
                      </span>
                    </button>
                    {showLogs && (
                      <ul className="mt-3 space-y-2">
                        {result.logs.map((log: AgentLog, i: number) => (
                          <li key={i} className="rounded-xl px-3.5 py-2.5" style={{ background: P.bg }}>
                            <div className="flex items-center justify-between">
                              <span className="text-[13px] font-bold" style={{ color: P.ink }}>{log.tool}</span>
                              <span className="text-[12px]" style={{ color: P.mute }}>{log.durationMs}ms</span>
                            </div>
                            <p className="mt-1 break-all text-[13px] leading-relaxed" style={{ color: P.sub }}>
                              {log.output.slice(0, 160)}{log.output.length > 160 ? "…" : ""}
                            </p>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                )}
              </div>
            </div>
          )}
        </section>

      </main>

      {/* 비행기표 모달 */}
      <FlightTicket open={showFlight} onClose={() => setShowFlight(false)} />
    </div>
  );

  function renderSavedPlaces() {
    return (
      <div className="mt-8">
        <div className="flex items-baseline justify-between pb-3" style={{ borderBottom: `1px solid ${P.border}` }}>
          <h3 className="text-[15px]" style={{ color: P.ink, fontWeight: 400 }}>📌 내가 저장한 곳</h3>
          <span className="text-[14px]" style={{ color: P.mute }}>{savedPlaces.length}곳</span>
        </div>
        <ul className="mt-1">
          {savedPlaces.map((p) => (
            <li key={p.name} className="flex items-start gap-3.5 py-4" style={{ borderBottom: `1px solid ${P.border}22` }}>
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-[18px]" style={{ background: P.selected }}>
                {categoryStyle[p.category].emoji}
              </span>
              <div className="min-w-0 flex-1">
                <p className="text-[16px] font-semibold" style={{ color: P.ink }}>
                  {p.name}
                  <span className="ml-2 font-normal" style={{ color: P.sub }}>· {p.kind}</span>
                </p>
                {p.videoPrice && (
                  <p className="mt-0.5 text-[14px]" style={{ color: P.sub }}>
                    {p.videoPrice}{p.memo ? ` · ${p.memo}` : ""}
                  </p>
                )}
                {p.priceWarning && (
                  <p className="mt-1 text-[14px] font-medium" style={{ color: "#B4432E" }}>⚠ {p.priceWarning}</p>
                )}
              </div>
              <span
                className="shrink-0 rounded-lg px-2.5 py-1 text-[12px] font-semibold"
                style={{
                  background: p.placeId ? "#E8EEE7" : P.bg,
                  color: p.placeId ? "#5A6B50" : P.mute,
                }}
              >
                {p.placeId ? "확인됨" : "확인 전"}
              </span>
            </li>
          ))}
        </ul>
      </div>
    );
  }
}
