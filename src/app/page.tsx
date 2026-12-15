"use client";

import { useState, useEffect } from "react";
import dynamic from "next/dynamic";
import { Landing } from "@/components/Landing";
import { FlightScene } from "@/components/FlightScene";
import { TaxFreePopup } from "@/components/TaxFreePopup";
import { Survey, type SurveyData } from "@/components/Survey";
import { Planner } from "@/components/Planner";

const MapBackdrop = dynamic(
  () => import("@/components/FukuokaMap").then((m) => m.FukuokaMap),
  { ssr: false }
);

type Phase = "landing" | "flight" | "survey" | "planner";

const DEFAULT_SURVEY: SurveyData = {
  days: 5, travelers: 2, budget: "80-120",
  interests: ["맛집", "쇼핑", "관광명소"],
  foodStyle: ["라멘", "야키토리"],
  onsenIncluded: false, customRequest: "",
};

export default function Home() {
  const [phase, setPhase] = useState<Phase>("landing");
  const [surveyData, setSurveyData] = useState<SurveyData | null>(null);

  // 공유 링크로 접속 시 바로 플래너로 이동
  useEffect(() => {
    if (typeof window === "undefined") return;
    const params = new URLSearchParams(window.location.search);
    if (params.has("shared")) {
      setSurveyData(DEFAULT_SURVEY);
      setPhase("planner");
    }
  }, []);

  if (phase === "landing") {
    return <Landing onStart={() => setPhase("flight")} />;
  }

  return (
    <>
      {/* 착륙 지점: 후쿠오카 상공 지도 */}
      {phase !== "planner" && (
        <div className="fixed inset-0 -z-0">
          <MapBackdrop variant="backdrop" />
          <div className="absolute inset-0 bg-canvas/78 backdrop-blur-[2px]" />
        </div>
      )}

      {phase === "flight" && <FlightScene onDone={() => setPhase("survey")} />}

      {phase === "survey" && (
        <div className="relative z-10 flex min-h-screen items-center justify-center px-4 py-10">
          <div className="animate-rise w-full">
            <Survey
              onComplete={(data) => {
                setSurveyData(data);
                setPhase("planner");
              }}
            />
          </div>
        </div>
      )}

      {phase === "planner" && surveyData && (
        <>
          <TaxFreePopup />
          <Planner
            survey={surveyData}
            onResetSurvey={() => {
              setSurveyData(null);
              setPhase("survey");
            }}
          />
        </>
      )}
    </>
  );
}
