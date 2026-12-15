"use client";

import { useState } from "react";

export type SurveyData = {
  days: number;
  travelers: number;
  budget: string;
  interests: string[];
  foodStyle: string[];
  onsenIncluded: boolean;
  customRequest: string;
};

const T = {
  bg: "#F5F2EC",
  surface: "#FFFFFF",
  ink: "#252A2D",
  sub: "#676B6D",
  mute: "#9A9C9E",
  border: "#DED9D1",
  navy: "#243746",
  navyHover: "#1B2B37",
  selected: "#E9EEF1",
  white: "#FFFFFF",
} as const;

const BUDGET_OPTIONS = [
  { value: "50만 원 이하", label: "50만 원 이하", desc: "저가항공 + 게스트하우스" },
  { value: "50~80만 원", label: "50~80만 원", desc: "합리적 호텔 + 맛집 위주" },
  { value: "80~120만 원", label: "80~120만 원", desc: "유후인 료칸 1박 가능" },
  { value: "상관없음", label: "상관없음", desc: "예산별 안을 비교해서 보여줌" },
];

const INTEREST_OPTIONS = [
  { value: "맛집", label: "맛집", img: "https://images.unsplash.com/photo-1569718212165-3a8278d5f624?w=400&h=300&fit=crop", alt: "일본 라멘" },
  { value: "쇼핑", label: "쇼핑", img: "https://images.unsplash.com/photo-1555529669-e69e7aa0ba9a?w=400&h=300&fit=crop", alt: "쇼핑 거리" },
  { value: "관광명소", label: "관광명소", img: "https://images.unsplash.com/photo-1545569341-9eb8b30979d9?w=400&h=300&fit=crop", alt: "일본 신사" },
  { value: "야경", label: "야경", img: "https://images.unsplash.com/photo-1540959733332-eab4deabeeaf?w=400&h=300&fit=crop", alt: "도시 야경" },
  { value: "전시·미디어아트", label: "전시·미디어아트", img: "https://images.unsplash.com/photo-1518998053901-5348d3961a04?w=400&h=300&fit=crop", alt: "미디어아트" },
  { value: "온천·휴식", label: "온천·휴식", img: "https://images.unsplash.com/photo-1545569341-9eb8b30979d9?w=400&h=260&fit=crop&crop=bottom", alt: "온천" },
  { value: "자연·공원", label: "자연·공원", img: "https://images.unsplash.com/photo-1480796927426-f609979314bd?w=400&h=300&fit=crop", alt: "후쿠오카 자연 풍경" },
  { value: "야시장·축제", label: "야시장·축제", img: "https://images.unsplash.com/photo-1551632436-cbf8dd35adfa?w=400&h=300&fit=crop", alt: "야시장 풍경" },
];

const FOOD_OPTIONS = [
  { value: "라멘", label: "라멘", img: "https://images.unsplash.com/photo-1569718212165-3a8278d5f624?w=400&h=300&fit=crop", alt: "하카타 돈코츠 라멘" },
  { value: "스시", label: "스시", img: "https://images.unsplash.com/photo-1579871494447-9811cf80d66c?w=400&h=300&fit=crop", alt: "신선한 스시" },
  { value: "야키토리", label: "야키토리", img: "https://images.unsplash.com/photo-1529692236671-f1f6cf9683ba?w=400&h=300&fit=crop", alt: "숯불 야키토리 꼬치" },
  { value: "디저트", label: "디저트", img: "https://images.unsplash.com/photo-1563805042-7684c019e1cb?w=400&h=300&fit=crop", alt: "일본 디저트" },
  { value: "이자카야", label: "이자카야", img: "https://images.unsplash.com/photo-1554797589-7241bb691973?w=400&h=300&fit=crop", alt: "이자카야 술집" },
  { value: "편의점·마트", label: "편의점·마트", img: "https://images.unsplash.com/photo-1604719312566-8912e9227c6a?w=400&h=300&fit=crop", alt: "일본 편의점·마트" },
  { value: "모츠나베", label: "모츠나베", img: "https://images.unsplash.com/photo-1534422298391-e4f8c172dddb?w=400&h=300&fit=crop", alt: "뜨끈한 모츠나베" },
  { value: "야타이", label: "야타이", img: "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=400&h=300&fit=crop", alt: "야타이 포장마차 거리" },
];

const STEP_LABELS = ["여행의 시작", "좋아하는 순간", "먹고 싶은 맛", "나만의 바람"];

const STEP_TITLES: Record<number, { title: string; desc: string }> = {
  1: { title: "후쿠오카, 어떻게 떠나볼까요?", desc: "여행 기간과 함께할 인원, 생각해둔 예산을 알려주세요." },
  2: { title: "어떤 순간으로 여행을 채울까요?", desc: "마음이 가는 장면을 골라주세요. 여러 개 선택해도 좋아요." },
  3: { title: "후쿠오카에서 어떤 맛을 만나볼까요?", desc: "먹고 싶은 메뉴를 골라주세요. 일정에 취향을 담아볼게요." },
  4: { title: "이번 여행에서 하고 싶은 것들", desc: "아직 담지 못한 장소나 경험이 있나요? 자유롭게 알려주세요." },
};

const NEXT_LABELS: Record<number, string> = {
  1: "여행 취향 고르기 →",
  2: "먹고 싶은 것 고르기 →",
  3: "나만의 바람 더하기 →",
  4: "나만의 후쿠오카 일정 만들기 →",
};

const EXAMPLE_CHIPS = [
  { label: "빈티지 숍 둘러보기", text: "빈티지 숍을 둘러보고 싶어요." },
  { label: "바다 보이는 카페", text: "바다가 보이는 카페에 가고 싶어요." },
  { label: "마지막 날 쇼핑", text: "마지막 날은 쇼핑할 시간을 남겨주세요." },
  { label: "많이 걷지 않기", text: "많이 걷지 않는 일정으로 짜주세요." },
];

type Step = 1 | 2 | 3 | 4;

export function Survey({ onComplete }: { onComplete: (data: SurveyData) => void }) {
  const [step, setStep] = useState<Step>(1);
  const [data, setData] = useState<SurveyData>({
    days: 5,
    travelers: 2,
    budget: "80~120만 원",
    interests: [],
    foodStyle: [],
    onsenIncluded: false,
    customRequest: "",
  });

  const toggleItem = (key: "interests" | "foodStyle", value: string) => {
    setData((prev) => {
      const arr = prev[key];
      return { ...prev, [key]: arr.includes(value) ? arr.filter((v) => v !== value) : [...arr, value] };
    });
  };

  const canNext = (): boolean => {
    if (step === 2) return data.interests.length > 0;
    if (step === 3) return data.foodStyle.length > 0;
    return true;
  };

  const handleNext = () => {
    if (step < 4) setStep((s) => (s + 1) as Step);
    else onComplete(data);
  };

  const addChip = (text: string) => {
    setData((d) => {
      if (d.customRequest.includes(text)) return d;
      const sep = d.customRequest.trim() ? " " : "";
      return { ...d, customRequest: d.customRequest.trim() + sep + text };
    });
  };

  return (
    <div className="mx-auto w-full max-w-[960px]" style={{ fontFamily: "'Pretendard Variable', Pretendard, 'Noto Sans KR', system-ui, sans-serif" }}>
      <div className="overflow-hidden rounded-[20px] lg:flex" style={{ background: T.surface, boxShadow: "0 2px 6px rgba(36,55,70,0.05), 0 32px 70px -24px rgba(36,55,70,0.18)" }}>

        {/* ── 왼쪽: 선택 영역 ── */}
        <div className="flex-1 lg:max-w-[560px]">
          {/* 진행 상태 */}
          <div className="flex items-center gap-6 px-6 pt-6 lg:px-8 lg:pt-8">
            {STEP_LABELS.map((label, i) => {
              const s = i + 1;
              const active = step === s;
              const done = step > s;
              return (
                <button
                  key={s}
                  onClick={() => { if (done) setStep(s as Step); }}
                  className="flex items-center gap-1.5 text-[12px] font-medium transition"
                  style={{ color: active ? T.navy : done ? T.sub : T.mute, cursor: done ? "pointer" : "default" }}
                  disabled={!done && !active}
                >
                  <span className="flex h-5 w-5 items-center justify-center rounded-full text-[10px] font-bold" style={{
                    background: active ? T.navy : done ? T.selected : "transparent",
                    color: active ? T.white : done ? T.navy : T.mute,
                    border: active || done ? "none" : `1px solid ${T.border}`,
                  }}>
                    {done ? "✓" : s}
                  </span>
                  <span className="hidden sm:inline">{label}</span>
                </button>
              );
            })}
          </div>

          {/* 제목 */}
          <div className="px-6 pt-5 lg:px-8">
            <h2 className="text-[24px] font-bold leading-tight lg:text-[28px]" style={{ color: T.ink }}>
              {STEP_TITLES[step].title}
            </h2>
            <p className="mt-1.5 text-[14px] leading-relaxed" style={{ color: T.sub }}>
              {STEP_TITLES[step].desc}
            </p>
          </div>

          {/* 본문 */}
          <div className="px-6 py-5 lg:px-8 lg:py-6">

            {/* 1단계: 기간 · 인원 · 예산 */}
            {step === 1 && (
              <div className="space-y-6">
                <div>
                  <label className="text-[12px] font-semibold tracking-wide" style={{ color: T.sub }}>여행 기간</label>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {[
                      { v: 1, label: "당일" },
                      { v: 2, label: "1박 2일" },
                      { v: 3, label: "2박 3일" },
                      { v: 4, label: "3박 4일" },
                      { v: 5, label: "4박 5일" },
                    ].map((opt) => {
                      const sel = data.days === opt.v;
                      return (
                        <button
                          key={opt.v}
                          onClick={() => setData((d) => ({ ...d, days: opt.v }))}
                          className="rounded-full px-4 py-2.5 text-[13px] font-semibold transition"
                          style={{
                            background: sel ? T.selected : T.surface,
                            color: sel ? T.navy : T.sub,
                            border: sel ? `2px solid ${T.navy}` : `1px solid ${T.border}`,
                          }}
                        >
                          {sel && <span className="mr-1">✓</span>}
                          {opt.label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="flex items-center justify-between">
                  <label className="text-[12px] font-semibold tracking-wide" style={{ color: T.sub }}>인원</label>
                  <div className="flex items-center gap-4">
                    <button
                      onClick={() => setData((d) => ({ ...d, travelers: Math.max(1, d.travelers - 1) }))}
                      className="flex h-9 w-9 items-center justify-center rounded-full text-[16px] transition"
                      style={{ border: `1px solid ${T.border}`, color: T.sub }}
                      aria-label="인원 줄이기"
                    >−</button>
                    <span className="w-10 text-center text-[18px] font-bold" style={{ color: T.ink }}>{data.travelers}명</span>
                    <button
                      onClick={() => setData((d) => ({ ...d, travelers: Math.min(10, d.travelers + 1) }))}
                      className="flex h-9 w-9 items-center justify-center rounded-full text-[16px] transition"
                      style={{ border: `1px solid ${T.border}`, color: T.sub }}
                      aria-label="인원 늘리기"
                    >+</button>
                  </div>
                </div>

                <div>
                  <label className="text-[12px] font-semibold tracking-wide" style={{ color: T.sub }}>1인 예산 · 항공·숙소·식비·교통 포함</label>
                  <div className="mt-2 grid grid-cols-2 gap-2">
                    {BUDGET_OPTIONS.map((opt) => {
                      const sel = data.budget === opt.value;
                      return (
                        <button
                          key={opt.value}
                          onClick={() => setData((d) => ({ ...d, budget: opt.value }))}
                          className="rounded-2xl p-4 text-left transition"
                          style={{
                            background: sel ? T.selected : T.surface,
                            border: sel ? `2px solid ${T.navy}` : `1px solid ${T.border}`,
                          }}
                        >
                          <p className="text-[14px] font-semibold" style={{ color: sel ? T.navy : T.ink }}>
                            {sel && <span className="mr-1">✓</span>}
                            {opt.label}
                          </p>
                          <p className="mt-0.5 text-[12px]" style={{ color: T.sub }}>{opt.desc}</p>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}

            {/* 2단계: 취향 — 사진 카드 */}
            {step === 2 && (
              <div>
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
                  {INTEREST_OPTIONS.map((opt) => {
                    const sel = data.interests.includes(opt.value);
                    return (
                      <button
                        key={opt.value}
                        onClick={() => toggleItem("interests", opt.value)}
                        className="group relative overflow-hidden rounded-2xl transition focus:outline-none"
                        style={{
                          border: sel ? `2.5px solid ${T.navy}` : `1px solid ${T.border}`,
                        }}
                        aria-pressed={sel}
                      >
                        <div className="aspect-[4/3] overflow-hidden">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img src={opt.img} alt={opt.alt} className="h-full w-full object-cover transition-transform group-hover:scale-105" loading="lazy"
                            onError={(e) => { (e.currentTarget as HTMLImageElement).style.display = "none"; }} />
                        </div>
                        <div className="flex items-center gap-2 px-3 py-2.5" style={{ background: T.surface }}>
                          {sel && (
                            <span className="flex h-4 w-4 items-center justify-center rounded-full text-[9px]" style={{ background: T.navy, color: T.white }}>✓</span>
                          )}
                          <span className="text-[13px] font-semibold" style={{ color: sel ? T.navy : T.ink }}>{opt.label}</span>
                        </div>
                      </button>
                    );
                  })}
                </div>

                {/* 온천 옵션 (3단계에서 이동) */}
                <div className="mt-5 flex items-center justify-between rounded-2xl p-4" style={{ border: `1px solid ${T.border}`, background: T.surface }}>
                  <div>
                    <p className="text-[14px] font-semibold" style={{ color: T.ink }}>♨️ 온천 하루 넣을까요?</p>
                    <p className="mt-0.5 text-[12px]" style={{ color: T.sub }}>유후인·벳부 근교 온천 1일 일정 포함</p>
                  </div>
                  <button
                    onClick={() => setData((d) => ({ ...d, onsenIncluded: !d.onsenIncluded }))}
                    className="relative h-7 w-12 shrink-0 rounded-full transition-colors"
                    style={{ background: data.onsenIncluded ? T.navy : T.border }}
                    aria-pressed={data.onsenIncluded}
                    aria-label="온천 포함"
                  >
                    <span className="absolute top-0.5 h-6 w-6 rounded-full bg-white shadow-sm transition-transform"
                      style={{ transform: data.onsenIncluded ? "translateX(22px)" : "translateX(2px)" }} />
                  </button>
                </div>
              </div>
            )}

            {/* 3단계: 먹거리 — 사진 카드 */}
            {step === 3 && (
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
                {FOOD_OPTIONS.map((opt) => {
                  const sel = data.foodStyle.includes(opt.value);
                  return (
                    <button
                      key={opt.value}
                      onClick={() => toggleItem("foodStyle", opt.value)}
                      className="group relative overflow-hidden rounded-2xl transition focus:outline-none"
                      style={{
                        border: sel ? `2.5px solid ${T.navy}` : `1px solid ${T.border}`,
                      }}
                      aria-pressed={sel}
                    >
                      <div className="aspect-[4/3] overflow-hidden">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={opt.img} alt={opt.alt} className="h-full w-full object-cover transition-transform group-hover:scale-105" loading="lazy"
                          onError={(e) => { (e.currentTarget as HTMLImageElement).style.display = "none"; }} />
                      </div>
                      <div className="flex items-center gap-2 px-3 py-2.5" style={{ background: T.surface }}>
                        {sel && (
                          <span className="flex h-4 w-4 items-center justify-center rounded-full text-[9px]" style={{ background: T.navy, color: T.white }}>✓</span>
                        )}
                        <span className="text-[13px] font-semibold" style={{ color: sel ? T.navy : T.ink }}>{opt.label}</span>
                      </div>
                    </button>
                  );
                })}
              </div>
            )}

            {/* 4단계: 자유 입력 + 요약 */}
            {step === 4 && (
              <div className="space-y-5">
                <div>
                  <textarea
                    value={data.customRequest}
                    onChange={(e) => setData((d) => ({ ...d, customRequest: e.target.value }))}
                    placeholder="예: 빈티지 숍을 둘러보고 싶어요. 바다가 보이는 카페에 가고 싶어요. 마지막 날은 쇼핑할 시간을 남겨주세요."
                    rows={4}
                    className="w-full resize-none rounded-2xl p-4 text-[14px] leading-relaxed transition focus:outline-none"
                    style={{
                      border: `1px solid ${T.border}`,
                      background: T.surface,
                      color: T.ink,
                    }}
                    onFocus={(e) => { e.currentTarget.style.borderColor = T.navy; }}
                    onBlur={(e) => { e.currentTarget.style.borderColor = T.border; }}
                  />
                  <p className="mt-1 text-[12px]" style={{ color: T.mute }}>선택 입력 · 비워두어도 괜찮아요</p>
                </div>

                {/* 예시 칩 */}
                <div className="flex flex-wrap gap-2">
                  {EXAMPLE_CHIPS.map((chip) => (
                    <button
                      key={chip.label}
                      onClick={() => addChip(chip.text)}
                      className="rounded-full px-3 py-1.5 text-[12px] font-medium transition hover:opacity-80"
                      style={{ background: T.selected, color: T.navy, border: `1px solid ${T.border}` }}
                    >
                      + {chip.label}
                    </button>
                  ))}
                </div>

                {/* 요약 */}
                <div className="rounded-2xl p-5" style={{ background: T.bg, border: `1px solid ${T.border}` }}>
                  <p className="text-[12px] font-semibold tracking-wide" style={{ color: T.sub }}>우리가 떠날 여행</p>
                  <div className="mt-3 space-y-2">
                    <div className="flex gap-3 text-[14px]" style={{ color: T.ink }}>
                      <span className="font-semibold">{data.days === 1 ? "당일치기" : `${data.days - 1}박 ${data.days}일`}</span>
                      <span style={{ color: T.border }}>·</span>
                      <span className="font-semibold">{data.travelers}명</span>
                      <span style={{ color: T.border }}>·</span>
                      <span className="font-semibold">{data.budget}</span>
                    </div>
                    {(data.interests.length > 0 || data.foodStyle.length > 0 || data.onsenIncluded) && (
                      <div className="flex flex-wrap gap-1.5 pt-1" style={{ borderTop: `1px solid ${T.border}` }}>
                        {data.interests.map((v) => (
                          <span key={v} className="rounded-full px-2.5 py-0.5 text-[12px] font-medium" style={{ background: T.selected, color: T.navy }}>{v}</span>
                        ))}
                        {data.foodStyle.map((v) => (
                          <span key={v} className="rounded-full px-2.5 py-0.5 text-[12px] font-medium" style={{ background: T.selected, color: T.navy }}>{v}</span>
                        ))}
                        {data.onsenIncluded && (
                          <span className="rounded-full px-2.5 py-0.5 text-[12px] font-medium" style={{ background: T.selected, color: T.navy }}>♨️ 온천</span>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* 하단 버튼 */}
          <div className="flex items-center justify-between px-6 py-4 lg:px-8" style={{ borderTop: `1px solid ${T.border}` }}>
            {step > 1 ? (
              <button
                onClick={() => setStep((s) => (s - 1) as Step)}
                className="text-[13px] font-medium transition hover:underline"
                style={{ color: T.sub }}
              >
                ← 이전
              </button>
            ) : (
              <span className="text-[12px]" style={{ color: T.mute }}>{step} / 4</span>
            )}
            <button
              onClick={handleNext}
              disabled={!canNext()}
              className="h-[48px] rounded-xl px-6 text-[14px] font-semibold transition disabled:cursor-not-allowed disabled:opacity-30"
              style={{ background: T.navy, color: T.white }}
              onMouseEnter={(e) => { if (canNext()) e.currentTarget.style.background = T.navyHover; }}
              onMouseLeave={(e) => { e.currentTarget.style.background = T.navy; }}
            >
              {NEXT_LABELS[step]}
            </button>
          </div>
        </div>

        {/* ── 오른쪽: 미리보기 (PC만) ── */}
        <div className="hidden w-[360px] shrink-0 flex-col lg:flex" style={{ background: T.bg, borderLeft: `1px solid ${T.border}` }}>
          {/* 여행 사진 */}
          <div className="relative overflow-hidden" style={{ height: 220, borderRadius: "0 20px 0 0" }}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="https://images.unsplash.com/photo-1590559899731-a382839e5549?w=600&h=400&fit=crop"
              alt="후쿠오카 풍경"
              className="h-full w-full object-cover"
              loading="lazy"
            />
            <div className="absolute inset-0" style={{ background: "linear-gradient(to top, rgba(36,55,70,0.5), transparent 60%)" }} />
            <p className="absolute bottom-4 left-5 text-[18px] font-bold text-white">후쿠오카</p>
          </div>

          {/* 나의 여행 미리보기 */}
          <div className="flex-1 p-5">
            <p className="text-[11px] font-semibold tracking-wider" style={{ color: T.sub }}>나의 여행 미리보기</p>
            <div className="mt-3 space-y-3">
              <div className="flex justify-between text-[13px]">
                <span style={{ color: T.sub }}>기간</span>
                <span className="font-semibold" style={{ color: T.ink }}>{data.days === 1 ? "당일치기" : `${data.days - 1}박 ${data.days}일`}</span>
              </div>
              <div className="h-px" style={{ background: T.border }} />
              <div className="flex justify-between text-[13px]">
                <span style={{ color: T.sub }}>인원</span>
                <span className="font-semibold" style={{ color: T.ink }}>{data.travelers}명</span>
              </div>
              <div className="h-px" style={{ background: T.border }} />
              <div className="flex justify-between text-[13px]">
                <span style={{ color: T.sub }}>예산</span>
                <span className="font-semibold" style={{ color: T.ink }}>{data.budget}</span>
              </div>
              {data.interests.length > 0 && (
                <>
                  <div className="h-px" style={{ background: T.border }} />
                  <div>
                    <span className="text-[12px]" style={{ color: T.sub }}>취향</span>
                    <div className="mt-1.5 flex flex-wrap gap-1.5">
                      {data.interests.map((v) => (
                        <span key={v} className="rounded-full px-2 py-0.5 text-[11px] font-medium" style={{ background: T.selected, color: T.navy }}>{v}</span>
                      ))}
                    </div>
                  </div>
                </>
              )}
              {data.foodStyle.length > 0 && (
                <>
                  <div className="h-px" style={{ background: T.border }} />
                  <div>
                    <span className="text-[12px]" style={{ color: T.sub }}>먹거리</span>
                    <div className="mt-1.5 flex flex-wrap gap-1.5">
                      {data.foodStyle.map((v) => (
                        <span key={v} className="rounded-full px-2 py-0.5 text-[11px] font-medium" style={{ background: T.selected, color: T.navy }}>{v}</span>
                      ))}
                    </div>
                  </div>
                </>
              )}
              {data.onsenIncluded && (
                <>
                  <div className="h-px" style={{ background: T.border }} />
                  <div className="text-[13px] font-semibold" style={{ color: T.navy }}>♨️ 온천 1일 포함</div>
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
