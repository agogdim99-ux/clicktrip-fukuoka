"use client";

import { useState } from "react";
import { startAmbient, stopAmbient, whoosh, startBgm, stopBgm } from "@/lib/sound";

/**
 * 첫 화면 — 비행기 창문 사진 한 장. 글자 없음.
 * 사진 위의 "travel go" 를 누르면 사운드와 함께 3D 이륙 장면으로 넘어간다.
 */
export function Landing({ onStart }: { onStart: () => void }) {
  const [src, setSrc] = useState("/hero.jpg");
  const [sound, setSound] = useState(true);

  const go = () => {
    if (sound) {
      startAmbient();
      whoosh();
      startBgm();
    }
    onStart();
  };

  return (
    <div
      className="relative flex h-[100dvh] w-full flex-col items-center justify-center overflow-hidden px-4"
      style={{
        background:
          "radial-gradient(120% 100% at 50% 20%, #faf1e6 0%, #eeddcb 55%, #dcc6b1 100%)",
      }}
    >
      {/* 창문에서 들어오는 빛 */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "linear-gradient(118deg, rgba(255,255,255,.55) 0%, rgba(255,255,255,0) 42%)",
        }}
      />

      {/* 사운드 토글 */}
      <button
        onClick={() => {
          if (sound) {
            stopAmbient();
            stopBgm();
            setSound(false);
          } else {
            setSound(true);
            startAmbient();
            startBgm();
          }
        }}
        aria-label={sound ? "소리 끄기" : "소리 켜기"}
        className="absolute right-5 top-5 z-20 inline-flex items-center gap-2 rounded-full border border-[#c9b39c]/60 bg-white/45 px-3.5 py-2 backdrop-blur-md transition hover:bg-white/70"
      >
        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="#4a4741" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
          <path d="M11 5 6 9H3v6h3l5 4V5Z" />
          {sound ? <path d="M15.5 8.5a5 5 0 0 1 0 7M18.5 6a9 9 0 0 1 0 12" /> : <path d="M17 9l5 6M22 9l-5 6" />}
        </svg>
        <span className="font-mono text-[9px] font-bold tracking-[0.22em] text-stone uppercase">
          {sound ? "sound on" : "muted"}
        </span>
      </button>

      <div className="relative z-[1]">
        {/* 창문: 화면에 꽉 채우지 않고, 앉아서 바라보는 크기로 */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={src}
          onError={() => setSrc("/window.webp")}
          alt=""
          className="block h-auto max-h-[80vh] w-auto max-w-[92vw] rounded-[26px] object-contain"
          style={{ boxShadow: "0 40px 90px -40px rgba(74,52,38,.55), 0 2px 6px rgba(74,52,38,.12)" }}
        />

        {/* 사진 위에 얹히는 버튼 */}
        <button
          onClick={go}
          aria-label="여행 계획 시작하기"
          className="group absolute bottom-6 left-1/2 inline-flex -translate-x-1/2 items-center gap-3 rounded-full bg-espresso/88 py-2.5 pl-7 pr-2.5 backdrop-blur-md transition hover:bg-espresso"
          style={{ boxShadow: "0 16px 40px -14px rgba(42,33,28,.7)" }}
        >
          <span className="font-mono text-[11px] font-bold tracking-[0.34em] text-canvas uppercase">
            travel go
          </span>
          <span className="grid h-8 w-8 place-items-center rounded-full bg-canvas text-espresso transition-transform group-hover:translate-x-0.5">
            <svg
              width="13"
              height="13"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.3"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M5 12h13M13 6l6 6-6 6" />
            </svg>
          </span>
        </button>
      </div>
    </div>
  );
}
