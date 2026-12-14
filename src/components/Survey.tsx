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

const BUDGET_OPTIONS = [
  { value: "50만 원 이하", label: "50만 원 이하", desc: "저가항공 + 게스트하우스" },
  { value: "50~80만 원", label: "50~80만 원", desc: "합리적 호텔 + 맛집 위주" },
  { value: "80~120만 원", label: "80~120만 원", desc: "유후인 료칸 1박 가능" },
  { value: "상관없음", label: "상관없음", desc: "예산별 안을 비교해서 보여줌" },
];

const INTEREST_OPTIONS = [
  { value: "맛집", emoji: "🍜", label: "맛집" },
  { value: "쇼핑", emoji: "🛍️", label: "쇼핑" },
  { value: "관광명소", emoji: "⛩️", label: "관광명소" },
  { value: "야경", emoji: "🌃", label: "야경" },
  { value: "전시·미디어아트", emoji: "🖼️", label: "전시·미디어아트" },
  { value: "온천·휴식", emoji: "♨️", label: "온천·휴식" },
  { value: "자연·공원", emoji: "🌿", label: "자연·공원" },
  { value: "야시장·축제", emoji: "🏮", label: "야시장·축제" },
];

const FOOD_OPTIONS = [
  { value: "라멘", emoji: "🍜", label: "라멘" },
  { value: "스시", emoji: "🍣", label: "스시" },
  { value: "야키토리", emoji: "🍗", label: "야키토리" },
  { value: "디저트", emoji: "🍰", label: "디저트" },
  { value: "이자카야", emoji: "🍶", label: "이자카야" },
  { value: "편의점·마트", emoji: "🏪", label: "편의점·마트" },
  { value: "모츠나베", emoji: "🍲", label: "모츠나베" },
  { value: "야타이", emoji: "🏮", label: "야타이" },
];

type Step = 1 | 2 | 3 | 4;

const TITLES: Record<Step, { kicker: string; title: string; desc: string }> = {
  1: { kicker: "Step 01 — Basics", title: "언제, 몇 명이, 얼마로", desc: "일정의 뼈대가 되는 정보만 먼저 알려주세요." },
  2: { kicker: "Step 02 — Taste", title: "어떤 걸 좋아하세요", desc: "여러 개 골라도 됩니다. 고른 만큼 동선이 달라져요." },
  3: { kicker: "Step 03 — Table", title: "먹고 싶은 것", desc: "후쿠오카에서 빠질 수 없는 것들입니다." },
  4: { kicker: "Step 04 — Notes", title: "마지막으로 한마디", desc: "비워두셔도 괜찮습니다." },
};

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

  const pill = (selected: boolean) =>
    `rounded-[14px] border text-left transition ${
      selected
        ? "border-ink bg-ink text-canvas"
        : "border-hairline bg-surface text-ink hover:border-stone/45"
    }`;

  return (
    <div className="mx-auto flex w-full max-w-[680px] flex-col overflow-hidden rounded-[26px] border border-hairline bg-surface shadow-[var(--shadow-lift)]">
      {/* 헤더 */}
      <div className="px-8 pt-8">
        <div className="flex items-start justify-between gap-6">
          <div>
            <p className="eyebrow text-brass">{TITLES[step].kicker}</p>
            <h2 className="display mt-3 text-[30px] leading-tight">{TITLES[step].title}</h2>
            <p className="mt-2 text-[13px] text-ash">{TITLES[step].desc}</p>
          </div>
          <div className="shrink-0 text-right">
            <span className="font-mono text-[34px] font-bold leading-none">{step}</span>
            <span className="font-mono text-[13px] text-mute">/4</span>
          </div>
        </div>

        <div className="mt-6 flex gap-1.5">
          {[1, 2, 3, 4].map((s) => (
            <span
              key={s}
              className={`h-[3px] flex-1 rounded-full transition-colors duration-300 ${
                s <= step ? "bg-brass" : "bg-hairline"
              }`}
            />
          ))}
        </div>
      </div>

      {/* 본문 */}
      <div className="max-h-[46vh] overflow-y-auto px-8 py-7">
        {step === 1 && (
          <div className="space-y-7">
            <div>
              <label className="eyebrow text-[9px] text-mute">여행 기간</label>
              <div className="mt-2.5 flex gap-2">
                {[
                  { v: 1, label: "당일" },
                  { v: 2, label: "1박 2일" },
                  { v: 3, label: "2박 3일" },
                  { v: 4, label: "3박 4일" },
                  { v: 5, label: "4박 5일" },
                ].map((opt) => (
                  <button
                    key={opt.v}
                    onClick={() => setData((d) => ({ ...d, days: opt.v }))}
                    className={`flex-1 rounded-full px-2 py-2.5 text-[12px] font-semibold transition ${
                      data.days === opt.v
                        ? "bg-ink text-canvas"
                        : "border border-hairline bg-surface text-stone hover:border-stone/45"
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex items-center justify-between">
              <label className="eyebrow text-[9px] text-mute">인원</label>
              <div className="flex items-center gap-5">
                <button
                  onClick={() => setData((d) => ({ ...d, travelers: Math.max(1, d.travelers - 1) }))}
                  className="grid h-9 w-9 place-items-center rounded-full border border-hairline text-[16px] text-stone transition hover:border-ink hover:text-ink"
                  aria-label="인원 줄이기"
                >
                  −
                </button>
                <span className="w-12 text-center font-mono text-[20px] font-bold">{data.travelers}명</span>
                <button
                  onClick={() => setData((d) => ({ ...d, travelers: Math.min(10, d.travelers + 1) }))}
                  className="grid h-9 w-9 place-items-center rounded-full border border-hairline text-[16px] text-stone transition hover:border-ink hover:text-ink"
                  aria-label="인원 늘리기"
                >
                  +
                </button>
              </div>
            </div>

            <div>
              <label className="eyebrow text-[9px] text-mute">1인 예산 · 항공·숙소·식비·교통 포함</label>
              <div className="mt-2.5 grid grid-cols-2 gap-2">
                {BUDGET_OPTIONS.map((opt) => (
                  <button
                    key={opt.value}
                    onClick={() => setData((d) => ({ ...d, budget: opt.value }))}
                    className={`${pill(data.budget === opt.value)} px-4 py-3`}
                  >
                    <p className="text-[13px] font-semibold">{opt.label}</p>
                    <p className={`mt-0.5 text-[11px] ${data.budget === opt.value ? "text-canvas/60" : "text-ash"}`}>
                      {opt.desc}
                    </p>
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="grid grid-cols-2 gap-2">
            {INTEREST_OPTIONS.map((opt) => {
              const selected = data.interests.includes(opt.value);
              return (
                <button
                  key={opt.value}
                  onClick={() => toggleItem("interests", opt.value)}
                  className={`${pill(selected)} flex items-center gap-3 px-4 py-3`}
                >
                  <span className="text-[17px]">{opt.emoji}</span>
                  <span className="text-[13px] font-semibold">{opt.label}</span>
                </button>
              );
            })}
          </div>
        )}

        {step === 3 && (
          <div className="space-y-6">
            <div className="grid grid-cols-2 gap-2">
              {FOOD_OPTIONS.map((opt) => {
                const selected = data.foodStyle.includes(opt.value);
                return (
                  <button
                    key={opt.value}
                    onClick={() => toggleItem("foodStyle", opt.value)}
                    className={`${pill(selected)} flex items-center gap-3 px-4 py-3`}
                  >
                    <span className="text-[17px]">{opt.emoji}</span>
                    <span className="text-[13px] font-semibold">{opt.label}</span>
                  </button>
                );
              })}
            </div>

            <div className="flex items-center justify-between rounded-[14px] border border-hairline px-4 py-3.5">
              <div className="flex items-center gap-3">
                <span className="text-[17px]">♨️</span>
                <div>
                  <p className="text-[13px] font-semibold">온천 하루 넣을까요</p>
                  <p className="text-[11px] text-ash">유후인 · 벳부 근교</p>
                </div>
              </div>
              <button
                onClick={() => setData((d) => ({ ...d, onsenIncluded: !d.onsenIncluded }))}
                className={`relative h-6 w-11 shrink-0 rounded-full transition-colors ${
                  data.onsenIncluded ? "bg-ink" : "bg-hairline"
                }`}
                aria-pressed={data.onsenIncluded}
                aria-label="온천 포함"
              >
                <span
                  className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow-sm transition-transform ${
                    data.onsenIncluded ? "translate-x-[22px]" : "translate-x-0.5"
                  }`}
                />
              </button>
            </div>
          </div>
        )}

        {step === 4 && (
          <div className="space-y-5">
            <textarea
              value={data.customRequest}
              onChange={(e) => setData((d) => ({ ...d, customRequest: e.target.value }))}
              placeholder="예: 빈티지 쇼핑 좋아해요. 돈키호테는 꼭. 디저트 카페를 많이 넣어주세요."
              rows={4}
              className="w-full resize-none rounded-[14px] border border-hairline bg-surface p-4 text-[13px] leading-relaxed placeholder:text-mute focus:border-ink focus:outline-none"
            />

            <div className="rounded-[14px] bg-canvas p-4">
              <p className="eyebrow text-[9px] text-mute">Summary</p>
              <div className="mt-2.5 flex flex-wrap gap-1.5">
                <span className="rounded-full border border-hairline px-2.5 py-0.5 text-[11px] font-semibold text-stone">
                  {data.days === 1 ? "당일치기" : `${data.days - 1}박 ${data.days}일`}
                </span>
                <span className="rounded-full border border-hairline px-2.5 py-0.5 text-[11px] font-semibold text-stone">
                  {data.travelers}명
                </span>
                <span className="rounded-full border border-hairline px-2.5 py-0.5 text-[11px] font-semibold text-stone">
                  {data.budget}
                </span>
                {data.interests.map((v) => (
                  <span key={v} className="rounded-full bg-clay-soft px-2.5 py-0.5 text-[11px] font-semibold text-clay">
                    {v}
                  </span>
                ))}
                {data.foodStyle.map((v) => (
                  <span key={v} className="rounded-full bg-brass-soft/60 px-2.5 py-0.5 text-[11px] font-semibold text-espresso">
                    {v}
                  </span>
                ))}
                {data.onsenIncluded && (
                  <span className="rounded-full bg-shell px-2.5 py-0.5 text-[11px] font-semibold text-sage">
                    ♨️ 온천
                  </span>
                )}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* 푸터 */}
      <div className="flex items-center justify-between border-t border-hairline px-8 py-4">
        {step > 1 ? (
          <button
            onClick={() => setStep((s) => (s - 1) as Step)}
            className="text-[13px] font-medium text-ash transition hover:text-ink"
          >
            ← 이전
          </button>
        ) : (
          <span className="text-[11px] text-mute">1 / 4</span>
        )}

        <button
          onClick={handleNext}
          disabled={!canNext()}
          className="rounded-full bg-espresso px-6 py-2.5 text-[13px] font-semibold text-canvas transition hover:bg-ink disabled:cursor-not-allowed disabled:opacity-30"
        >
          {step === 4 ? "일정 짜러 가기" : "다음 →"}
        </button>
      </div>
    </div>
  );
}
