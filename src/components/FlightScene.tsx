"use client";

import { useEffect, useState } from "react";
import { stopAmbient } from "@/lib/sound";

const CLOUDS = [
  { top: "52%", left: "8%", size: 260, dur: "2.3s", delay: "0s" },
  { top: "28%", left: "62%", size: 340, dur: "2.6s", delay: "0.25s" },
  { top: "70%", left: "46%", size: 200, dur: "2.1s", delay: "0.5s" },
  { top: "18%", left: "18%", size: 180, dur: "2.8s", delay: "0.15s" },
  { top: "62%", left: "82%", size: 300, dur: "2.5s", delay: "0.65s" },
];

/**
 * 3D 이륙 장면 — 비행기 창문을 뚫고 하늘로 나가 후쿠오카 상공에 착륙한다.
 * CSS 3D(perspective + translateZ)만 사용. 외부 라이브러리 없음.
 */
export function FlightScene({ onDone }: { onDone: () => void }) {
  const [heroSrc, setHeroSrc] = useState("/hero.jpg");
  useEffect(() => {
    const t = setTimeout(onDone, 2900);
    return () => {
      clearTimeout(t);
      stopAmbient();
    };
  }, [onDone]);

  return (
    <div
      className="fixed inset-0 z-[80] cursor-pointer overflow-hidden"
      onClick={onDone}
      role="presentation"
      aria-label="비행 장면 (클릭하면 건너뛰기)"
      style={{
        perspective: "1100px",
        background:
          "linear-gradient(180deg,#0e1822 0%,#27445c 14%,#5b7f9c 30%,#a3bccd 46%,#e2cdb4 62%,#f6e3ca 78%,#f7f1e8 100%)",
      }}
    >
      <div className="absolute inset-0" style={{ transformStyle: "preserve-3d" }}>
        {/* 해 */}
        <div
          className="absolute left-1/2 top-[58%] h-[70vh] w-[70vh] -translate-x-1/2 -translate-y-1/2 rounded-full"
          style={{
            background: "radial-gradient(circle,rgba(255,221,178,.9) 0%,rgba(255,205,150,.35) 35%,rgba(255,205,150,0) 68%)",
            filter: "blur(6px)",
          }}
        />

        {/* 지평선 · 땅 */}
        <div
          className="flight-land absolute bottom-0 left-[-50%] h-[38%] w-[200%]"
          style={{
            background: "linear-gradient(180deg,#c3cbb4 0%,#9aa88c 38%,#79886f 72%,#5f6f58 100%)",
            filter: "blur(2px)",
          }}
        />
        {/* 바다: 위쪽으로 자연스럽게 사라지게 */}
        <div
          className="flight-land absolute bottom-[36%] left-[-50%] h-[14%] w-[200%]"
          style={{
            background:
              "linear-gradient(180deg, rgba(154,184,199,0) 0%, rgba(154,184,199,.5) 62%, rgba(140,172,188,.85) 100%)",
            filter: "blur(3px)",
          }}
        />

        {/* 수평선 안개 */}
        <div
          className="pointer-events-none absolute inset-x-0 bottom-[34%] h-[20%]"
          style={{
            background:
              "linear-gradient(180deg, rgba(247,241,232,0) 0%, rgba(247,241,232,.6) 50%, rgba(247,241,232,0) 100%)",
            filter: "blur(8px)",
          }}
        />

        {/* 구름 */}
        {CLOUDS.map((c, i) => (
          <div
            key={i}
            className="flight-cloud absolute rounded-full"
            style={
              {
                top: c.top,
                left: c.left,
                width: c.size,
                height: c.size * 0.42,
                background: "radial-gradient(closest-side,rgba(255,255,255,.95),rgba(255,255,255,0))",
                filter: "blur(8px)",
                "--dur": c.dur,
                "--delay": c.delay,
              } as React.CSSProperties
            }
          />
        ))}

        {/* 비행기 실루엣 */}
        <div
          className="flight-plane absolute left-1/2 top-1/2 h-12 w-12 text-white"
          style={{ willChange: "transform", filter: "drop-shadow(0 6px 18px rgba(0,0,0,.35))" }}
        >
          <svg viewBox="0 0 24 24" fill="currentColor" className="h-full w-full">
            <path d="M21.5 11.2c.28.1.5.36.5.66v.4c0 .3-.24.55-.53.6l-7.2 1.3-4.3 7.9c-.1.2-.3.32-.52.32h-1.3c-.4 0-.68-.38-.56-.76l2.1-6.9-5.1.92-.9 2.2c-.08.2-.28.34-.5.34H2.4c-.37 0-.64-.36-.53-.71L3 12.4l-1.13-4.1c-.11-.35.16-.71.53-.71h1.7c.22 0 .42.14.5.34l.9 2.2 5.1.92-2.1-6.9c-.12-.38.16-.76.56-.76h1.3c.22 0 .42.12.52.32l4.3 7.9 7.2 1.3z" />
          </svg>
        </div>

        {/* 창문 — 카메라가 뚫고 나간다 */}
        <div
          className="flight-window absolute left-1/2 top-1/2 h-[78vh] aspect-[9/16] overflow-hidden rounded-[26px]"
          style={{ boxShadow: "0 30px 90px rgba(0,0,0,.45), inset 0 0 0 1px rgba(255,255,255,.14)" }}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={heroSrc}
            onError={() => setHeroSrc("/window.webp")}
            alt=""
            className="h-full w-full object-cover"
          />
        </div>
      </div>

      {/* 문구 — 창문이 지나간 뒤에 떠오른다 */}
      <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
        <p className="animate-rise eyebrow text-white/70" style={{ animationDelay: "1.5s" }}>
          ICN → FUK · 1h 35m
        </p>
        <p
          className="animate-rise display mt-3 text-[clamp(2.2rem,6vw,4rem)] leading-none text-white"
          style={{ animationDelay: "1.65s", textShadow: "0 4px 30px rgba(0,0,0,.35)" }}
        >
          후쿠오카로
        </p>
      </div>

      {/* 착륙: 크림색으로 덮였다가 걷힌다 */}
      <div className="flight-veil pointer-events-none absolute inset-0 bg-[#f7f1e8]" />

      <p className="absolute bottom-6 left-1/2 -translate-x-1/2 rounded-full bg-black/15 px-3 py-1 font-mono text-[10px] tracking-[0.28em] text-white/75 uppercase backdrop-blur-sm">
        click to skip
      </p>
    </div>
  );
}
