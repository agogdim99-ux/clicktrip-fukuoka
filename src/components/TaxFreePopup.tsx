"use client";

import { useState } from "react";

// 면세 안내 팝업 (PRD 3장 ②). 출처와 확인 날짜를 함께 표시한다.
export function TaxFreePopup() {
  const [open, setOpen] = useState(true);
  const [guide, setGuide] = useState(false);
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-espresso/45 p-4 backdrop-blur-[3px]" role="dialog" aria-modal>
      <div className="relative w-full max-w-[520px] overflow-hidden rounded-[24px] border border-hairline bg-surface shadow-[var(--shadow-lift)]">
        <button
          onClick={() => setOpen(false)}
          aria-label="닫기"
          className="absolute right-4 top-4 grid h-9 w-9 place-items-center rounded-full text-[15px] text-ash transition hover:bg-canvas hover:text-ink"
        >
          ✕
        </button>

        <div className="px-7 pb-5 pt-7">
          <p className="eyebrow text-brass">Tax-free · 2026.11.01</p>
          <h2 className="display mt-3 text-[26px] leading-snug">
            일본 면세 방식이
            <br />
            바뀌었습니다
          </h2>

          <dl className="mt-6 space-y-3.5 text-[13px] leading-relaxed">
            <div className="flex gap-3">
              <dt className="w-10 shrink-0 font-mono text-[10px] tracking-wider text-mute">BEFORE</dt>
              <dd className="text-stone">면세점에서 계산할 때 소비세를 빼고 결제</dd>
            </div>
            <div className="flex gap-3">
              <dt className="w-10 shrink-0 font-mono text-[10px] tracking-wider text-mute">NOW</dt>
              <dd className="text-stone">
                일단 <b className="text-ink">세금 포함 가격으로 결제</b> → 출국할 때 공항 세관에서 환급
              </dd>
            </div>
            <div className="flex gap-3">
              <dt className="w-10 shrink-0 font-mono text-[10px] tracking-wider text-error">SO</dt>
              <dd className="text-error">
                출국일엔 공항에 일찍. <b>체크인 전에</b> 세관에서 산 물건을 보여주고 환급받으세요.
              </dd>
            </div>
          </dl>

          {guide && (
            <ul className="mt-5 space-y-1.5 rounded-[14px] bg-canvas p-4 text-[12.5px] leading-relaxed text-stone">
              <li>· 명품 등 큰 쇼핑은 영수증과 물건을 따로 챙겨두기</li>
              <li>· 입국 때 자동 게이트를 썼다면 여권에 입국 도장 받아두기</li>
              <li>· 매장에서 해외로 바로 배송하는 방식은 계속 이용 가능</li>
              <li>· 제도 초기라 세관 줄이 길 수 있어요</li>
            </ul>
          )}
        </div>

        <div className="flex items-center justify-between gap-3 border-t border-hairline px-7 py-4">
          <p className="text-[10px] leading-relaxed text-mute">
            출처{" "}
            <a
              className="underline decoration-hairline underline-offset-2 hover:text-stone"
              href="https://www.mlit.go.jp/kankocho/tax-free/page01_000001_00028.html"
              target="_blank"
              rel="noreferrer"
            >
              일본 관광청
            </a>
            {" · "}
            <a
              className="underline decoration-hairline underline-offset-2 hover:text-stone"
              href="https://www.japan-guide.com/news/tax-free-shopping.html"
              target="_blank"
              rel="noreferrer"
            >
              japan-guide
            </a>
            <br />
            2026-12-14 확인
          </p>
          <div className="flex shrink-0 items-center gap-2">
            <button
              onClick={() => setGuide((g) => !g)}
              className="h-10 rounded-full border border-hairline px-3.5 text-[12px] font-medium text-stone transition hover:border-stone/50"
            >
              {guide ? "간단히" : "가이드"}
            </button>
            <button
              onClick={() => setOpen(false)}
              className="h-10 rounded-full bg-espresso px-4 text-[12px] font-semibold text-canvas transition hover:bg-ink"
            >
              지도 보기
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
