"use client";

import React from "react";
import { useRouter } from "next/navigation";
import {
  ChevronLeft,
  ChevronRight,
  BookOpen,
  Play,
  RotateCcw,
  CheckCircle2,
  X,
  Sparkles,
  Car as CarIcon,
} from "lucide-react";
import {
  useGraphToRoadStore,
  GRAPH_TO_ROAD_STAGES,
  getGraphStageDuration,
  computeGraphToRoadMetrics,
} from "@/three/challenges/physics/reading-drawing-motion-graphs/GraphToRoadStore";
import { challengeAudio } from "@/lib/audio/challengeAudio";
import { exitSimulation } from "@/lib/mobileBridge";

function LiveMotionGraphCard({
  stageIdx,
  simTime,
  carAVel,
  carAPos,
  carBVel,
  hasSubmitted,
}: {
  stageIdx: number;
  simTime: number;
  carAVel: number;
  carAPos: number;
  carBVel: number;
  hasSubmitted: boolean;
}) {
  if (stageIdx === 0) {
    // x-t graph: target (0,0) -> (4s, 60m) at y=38, leaving room above for v > 15 m/s (up to 100m)
    const t = hasSubmitted ? Math.min(4, simTime) : 0;
    const dotX = 28 + (t / 4) * 140;
    const dotY = Math.max(10, 82 - (carAPos / 60) * 44);
    return (
      <div className="pointer-events-auto w-44 sm:w-52 rounded-2xl bg-white/95 backdrop-blur-md border border-slate-200/90 shadow-md p-2">
        <div className="text-[9px] font-mono font-bold text-slate-600 uppercase tracking-wider mb-1">
          Position-Time (x-t)
        </div>
        <svg viewBox="0 0 185 100" className="w-full bg-slate-50 rounded-lg border border-slate-200/80">
          <line x1="28" y1="10" x2="28" y2="82" stroke="#64748B" strokeWidth="1.5" />
          <line x1="28" y1="82" x2="174" y2="82" stroke="#64748B" strokeWidth="1.5" />
          {/* Target Slope Line (0,0) -> (4s, 60m) */}
          <line x1="28" y1="82" x2="168" y2="38" stroke="#0284C7" strokeWidth="2.5" strokeDasharray="4 3" />
          {hasSubmitted && (
            <>
              <line x1="28" y1="82" x2={dotX} y2={dotY} stroke="#10B981" strokeWidth="2.5" />
              <circle cx={dotX} cy={dotY} r="4" fill="#10B981" stroke="#FFFFFF" strokeWidth="1.5" />
            </>
          )}
          <text x="23" y="41" fontSize="8" fontWeight="bold" fill="#0284C7" textAnchor="end">60m</text>
          <text x="23" y="85" fontSize="8" fill="#64748B" textAnchor="end">0</text>
          <text x="166" y="94" fontSize="8" fontWeight="bold" fill="#0284C7" textAnchor="middle">4s</text>
          <text x="98" y="94" fontSize="7.5" fill="#64748B" textAnchor="middle">t (s)</text>
        </svg>
      </div>
    );
  }

  if (stageIdx === 1) {
    // v-t trapezoid: (0,0)->(2,20)->(5,20)->(7,0)
    const t = hasSubmitted ? Math.min(7, simTime) : 0;
    const dotX = 28 + (t / 7) * 140;
    const dotY = 82 - (carAVel / 20) * 62;
    return (
      <div className="pointer-events-auto w-44 sm:w-52 rounded-2xl bg-white/95 backdrop-blur-md border border-slate-200/90 shadow-md p-2">
        <div className="text-[9px] font-mono font-bold text-slate-600 uppercase tracking-wider mb-1">
          Velocity-Time (v-t)
        </div>
        <svg viewBox="0 0 185 100" className="w-full bg-slate-50 rounded-lg border border-slate-200/80">
          <polygon points="28,82 68,20 128,20 168,82" fill="#0284C7" opacity="0.16" />
          <polyline points="28,82 68,20 128,20 168,82" fill="none" stroke="#0284C7" strokeWidth="2.5" />
          <line x1="28" y1="12" x2="28" y2="82" stroke="#64748B" strokeWidth="1.5" />
          <line x1="28" y1="82" x2="174" y2="82" stroke="#64748B" strokeWidth="1.5" />
          {hasSubmitted && (
            <circle cx={dotX} cy={dotY} r="4" fill="#F59E0B" stroke="#FFFFFF" strokeWidth="1.5" />
          )}
          <text x="23" y="23" fontSize="8" fontWeight="bold" fill="#0284C7" textAnchor="end">20</text>
          <text x="68" y="94" fontSize="7.5" fill="#64748B" textAnchor="middle">2s</text>
          <text x="128" y="94" fontSize="7.5" fill="#64748B" textAnchor="middle">5s</text>
          <text x="168" y="94" fontSize="7.5" fontWeight="bold" fill="#0284C7" textAnchor="middle">7s</text>
        </svg>
      </div>
    );
  }

  // Stage 3: Two cars v-t: Car A = 10 m/s flat, Car B = 4t
  const tMax = 6;
  const t = hasSubmitted ? Math.min(tMax, simTime) : 0;
  const dotX = 28 + (t / tMax) * 140;
  const dotYA = 82 - (10 / 24) * 64;
  const dotYB = 82 - Math.min(64, (carBVel / 24) * 64);
  return (
    <div className="pointer-events-auto w-44 sm:w-52 rounded-2xl bg-white/95 backdrop-blur-md border border-slate-200/90 shadow-md p-2">
      <div className="text-[9px] font-mono font-bold text-slate-600 uppercase tracking-wider mb-1">
        Two-Car v-t Graph
      </div>
      <svg viewBox="0 0 185 100" className="w-full bg-slate-50 rounded-lg border border-slate-200/80">
        <line x1="28" y1="12" x2="28" y2="82" stroke="#64748B" strokeWidth="1.5" />
        <line x1="28" y1="82" x2="174" y2="82" stroke="#64748B" strokeWidth="1.5" />
        {/* Car A steady 10 m/s */}
        <line x1="28" y1={82 - (10 / 24) * 64} x2="168" y2={82 - (10 / 24) * 64} stroke="#EAB308" strokeWidth="2.5" />
        {/* Car B accelerating 4t */}
        <line x1="28" y1="82" x2="168" y2={82 - (24 / 24) * 64} stroke="#0284C7" strokeWidth="2.5" />
        {hasSubmitted && (
          <>
            <circle cx={dotX} cy={dotYA} r="3.5" fill="#EAB308" stroke="#FFFFFF" strokeWidth="1.2" />
            <circle cx={dotX} cy={dotYB} r="3.5" fill="#0284C7" stroke="#FFFFFF" strokeWidth="1.2" />
          </>
        )}
        <text x="23" y={85 - (10 / 24) * 64} fontSize="8" fontWeight="bold" fill="#CA8A04" textAnchor="end">10</text>
        <text x="86" y="94" fontSize="7.5" fill="#64748B" textAnchor="middle">2.5s (cross)</text>
        <text x="150" y="94" fontSize="7.5" fontWeight="bold" fill="#0284C7" textAnchor="middle">5s</text>
      </svg>
    </div>
  );
}

function StageDiagramSVG({ stageId }: { stageId: number }) {
  if (stageId === 1) {
    return (
      <svg viewBox="0 0 400 135" className="w-full bg-white rounded-xl border border-slate-200 p-2 shadow-xs">
        <line x1="55" y1="108" x2="215" y2="108" stroke="#475569" strokeWidth="2" />
        <line x1="55" y1="18" x2="55" y2="108" stroke="#475569" strokeWidth="2" />
        <line x1="55" y1="108" x2="195" y2="28" stroke="#0284C7" strokeWidth="3.5" strokeLinecap="round" />
        <line x1="55" y1="108" x2="195" y2="108" stroke="#10B981" strokeWidth="2" strokeDasharray="4 3" />
        <line x1="195" y1="108" x2="195" y2="28" stroke="#F97316" strokeWidth="2" strokeDasharray="4 3" />
        <text x="48" y="32" fontSize="9.5" fontWeight="bold" fill="#0284C7" textAnchor="end">60 m</text>
        <text x="195" y="122" fontSize="9.5" fontWeight="bold" fill="#059669" textAnchor="middle">4.0 s</text>
        <text x="295" y="48" fontSize="10" fontWeight="bold" fill="#0284C7" textAnchor="middle">
          Slope = Rise / Run
        </text>
        <text x="295" y="68" fontSize="10" fontWeight="bold" fill="#059669" textAnchor="middle">
          v = 60 m / 4 s = 15 m/s
        </text>
      </svg>
    );
  }

  if (stageId === 2) {
    return (
      <svg viewBox="0 0 400 135" className="w-full bg-white rounded-xl border border-slate-200 p-2 shadow-xs">
        <line x1="45" y1="106" x2="235" y2="106" stroke="#475569" strokeWidth="2" />
        <line x1="45" y1="20" x2="45" y2="106" stroke="#475569" strokeWidth="2" />
        <polygon points="45,106 95,30 170,30 220,106" fill="#0284C7" opacity="0.2" />
        <polyline points="45,106 95,30 170,30 220,106" fill="none" stroke="#0284C7" strokeWidth="3" />
        <text x="40" y="34" fontSize="9" fontWeight="bold" fill="#0284C7" textAnchor="end">20</text>
        <text x="95" y="120" fontSize="8.5" fill="#64748B" textAnchor="middle">2s</text>
        <text x="170" y="120" fontSize="8.5" fill="#64748B" textAnchor="middle">5s</text>
        <text x="220" y="120" fontSize="8.5" fontWeight="bold" fill="#0284C7" textAnchor="middle">7s</text>
        <text x="315" y="48" fontSize="10" fontWeight="bold" fill="#0284C7" textAnchor="middle">
          Area = ½ (a + b) h
        </text>
        <text x="315" y="68" fontSize="10" fontWeight="bold" fill="#059669" textAnchor="middle">
          = ½ (3 + 7)(20) = 100 m
        </text>
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 400 135" className="w-full bg-white rounded-xl border border-slate-200 p-2 shadow-xs">
      <line x1="45" y1="106" x2="230" y2="106" stroke="#475569" strokeWidth="2" />
      <line x1="45" y1="18" x2="45" y2="106" stroke="#475569" strokeWidth="2" />
      <line x1="45" y1="68" x2="215" y2="68" stroke="#EAB308" strokeWidth="3" />
      <line x1="45" y1="106" x2="215" y2="26" stroke="#0284C7" strokeWidth="3" />
      <circle cx="126" cy="68" r="4" fill="#EF4444" />
      <text x="126" y="120" fontSize="8.5" fill="#DC2626" textAnchor="middle">2.5s (same v)</text>
      <text x="198" y="120" fontSize="8.5" fontWeight="bold" fill="#059669" textAnchor="middle">5.0s (meet)</text>
      <text x="312" y="48" fontSize="9.5" fontWeight="bold" fill="#0284C7" textAnchor="middle">
        Equal Areas: 10t = 2t²
      </text>
      <text x="312" y="68" fontSize="9.5" fontWeight="bold" fill="#059669" textAnchor="middle">
        Catch-up at t = 5.0 s!
      </text>
    </svg>
  );
}

export function GraphToRoadControls() {
  const router = useRouter();
  const {
    introStep,
    currentStageIdx,
    selectedValue,
    simTime,
    isAnimating,
    hasSubmitted,
    showVictoryModal,
    showFailedModal,
    showExplanationModal,
    setIntroStep,
    selectValue,
    submitAnswer,
    nextStage,
    retryStage,
    replayLab,
    setShowExplanationModal,
  } = useGraphToRoadStore();

  const stage = GRAPH_TO_ROAD_STAGES[currentStageIdx] ?? GRAPH_TO_ROAD_STAGES[0];
  const duration = getGraphStageDuration(currentStageIdx, selectedValue);
  const metrics = computeGraphToRoadMetrics(currentStageIdx, selectedValue, duration);
  const liveMetrics = computeGraphToRoadMetrics(currentStageIdx, selectedValue, simTime);
  const tFrac = duration > 0 ? Math.min(1, Math.max(0, simTime / duration)) : 0;
  const progressPct = Math.round(tFrac * 100);
  const speedGaugeMax = 26;
  const speedRatio = Math.min(1, Math.abs(liveMetrics.carAVel) / speedGaugeMax);
  const ringCircumference = 2 * Math.PI * 17;

  const handleExit = () => {
    challengeAudio.playClick();
    if (!exitSimulation()) {
      router.push("/physics/kinematics/reading-drawing-motion-graphs");
    }
  };

  const handleStep = (dir: -1 | 1) => {
    if (isAnimating) return;
    challengeAudio.playClick();
    const raw = selectedValue + dir * stage.sliderStep;
    const clamped = Math.max(stage.sliderMin, Math.min(stage.sliderMax, Number(raw.toFixed(2))));
    selectValue(clamped);
  };

  const handleSubmit = () => {
    if (isAnimating) return;
    challengeAudio.playClick();
    submitAnswer();
  };

  return (
    <div className="pointer-events-none fixed inset-0 z-20 flex flex-col justify-between p-3 sm:p-4 font-sans select-none">
      {/* Top Bar + Floating Motion Graph Card */}
      <div className="flex flex-col gap-2">
        <div className="flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={handleExit}
            className="pointer-events-auto flex items-center gap-1.5 px-4 py-1.5 rounded-full font-extrabold text-xs uppercase tracking-wider bg-white/95 hover:bg-slate-100 text-slate-800 border border-slate-200 shadow-sm transition-all cursor-pointer active:scale-95"
          >
            <ChevronLeft className="w-4 h-4 text-slate-500 shrink-0" />
            <span>EXIT</span>
          </button>

          {introStep === "playing" && (
            <div className="px-2.5 py-1 rounded-full bg-white/95 backdrop-blur-md border border-slate-200/90 shadow-sm font-mono text-[10px] select-none pointer-events-auto flex items-center gap-1.5 whitespace-nowrap">
              <span className="font-bold text-sky-700 bg-sky-50 px-2 py-0.5 rounded-full border border-sky-200/80">
                STAGE {stage.id}/3
              </span>
              <span className="text-slate-600 font-bold hidden sm:inline">
                {stage.fixedLabel}
              </span>
              <span className="text-slate-300 hidden sm:inline">&bull;</span>
              <span className="text-slate-600">
                Target:{" "}
                <span className="font-bold text-emerald-700">{stage.targetLabel}</span>
              </span>
            </div>
          )}

          {introStep === "playing" ? (
            <button
              type="button"
              onClick={() => {
                challengeAudio.playClick();
                setShowExplanationModal(true);
              }}
              className="pointer-events-auto flex items-center gap-1.5 px-4 py-1.5 rounded-full font-extrabold text-xs uppercase tracking-wider bg-[#0284C7] hover:bg-[#0369A1] text-white shadow-md shadow-sky-600/30 transition-all cursor-pointer active:scale-95"
            >
              <BookOpen className="w-3.5 h-3.5 text-white shrink-0" />
              <span>EXPLANATION</span>
            </button>
          ) : (
            <div className="w-20" />
          )}
        </div>

        {introStep === "playing" && (
          <div className="flex justify-start">
            <LiveMotionGraphCard
              stageIdx={currentStageIdx}
              simTime={simTime}
              carAVel={liveMetrics.carAVel}
              carAPos={liveMetrics.carAPos}
              carBVel={liveMetrics.carBVel}
              hasSubmitted={hasSubmitted}
            />
          </div>
        )}
      </div>

      {/* Bottom Single-Slider Control Bar / Minimalistic Live Speedometer & Progress during Run */}
      {introStep === "playing" && (
        <div className="flex justify-center pb-1">
          {isAnimating || hasSubmitted ? (
            <div className="pointer-events-auto flex items-center gap-3.5 rounded-full bg-white/95 backdrop-blur-md border border-slate-200 shadow-xl pl-2 pr-5 py-1.5 w-full max-w-md">
              <div className="relative w-12 h-12 shrink-0 flex items-center justify-center rounded-full bg-sky-50/70">
                <svg viewBox="0 0 42 42" className="w-12 h-12 -rotate-90">
                  <circle cx="21" cy="21" r="17" fill="none" stroke="#E2E8F0" strokeWidth="3.5" />
                  <circle
                    cx="21"
                    cy="21"
                    r="17"
                    fill="none"
                    stroke="#0284C7"
                    strokeWidth="3.5"
                    strokeLinecap="round"
                    strokeDasharray={ringCircumference}
                    strokeDashoffset={ringCircumference * (1 - speedRatio)}
                    className="transition-all duration-75"
                  />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center leading-none">
                  <span className="text-[11px] font-mono font-black text-slate-900 tabular-nums">
                    {liveMetrics.carAVel.toFixed(1)}
                  </span>
                  <span className="text-[7px] font-bold text-slate-500">m/s</span>
                </div>
              </div>

              <div className="flex-1 relative h-5 flex items-center">
                <div className="w-full h-2 rounded-full bg-slate-200 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-[#0284C7] transition-all duration-75"
                    style={{ width: `${progressPct}%` }}
                  />
                </div>
                <div className="absolute left-0 w-3 h-3 rounded-full bg-emerald-500 border-2 border-white shadow-xs" />
                <div className="absolute right-0 w-3 h-3 rounded-full bg-[#0284C7] border-2 border-white shadow-xs" />
                <div
                  className="absolute -translate-x-1/2 w-6 h-6 rounded-full bg-[#0284C7] text-white border-2 border-white shadow-md flex items-center justify-center transition-all duration-75"
                  style={{ left: `${progressPct}%` }}
                >
                  <CarIcon className="w-3.5 h-3.5" />
                </div>
              </div>
            </div>
          ) : (
            <div className="pointer-events-auto w-[92%] max-w-lg bg-white/95 backdrop-blur-md border border-slate-200/90 shadow-lg rounded-full px-3 sm:px-4 py-1.5 flex flex-row items-center justify-between gap-2.5 sm:gap-3.5 select-none">
              <div className="flex items-center gap-1.5 shrink-0">
                <span className="text-[11px] sm:text-xs font-extrabold text-slate-700 whitespace-nowrap">
                  {stage.askLabel}:
                </span>
                <span className="font-mono text-xs sm:text-sm font-black text-[#0284C7] min-w-[3.8rem]">
                  {selectedValue} {stage.unit}
                </span>
              </div>

              <div className="flex items-center gap-1.5 flex-1 min-w-[110px]">
                <button
                  type="button"
                  onClick={() => handleStep(-1)}
                  disabled={isAnimating || selectedValue <= stage.sliderMin}
                  className="w-6 h-6 rounded-full bg-slate-100 hover:bg-slate-200 disabled:opacity-40 text-slate-700 font-black text-xs flex items-center justify-center cursor-pointer shrink-0"
                  aria-label="Decrease value"
                >
                  &minus;
                </button>

                <input
                  type="range"
                  min={stage.sliderMin}
                  max={stage.sliderMax}
                  step={stage.sliderStep}
                  value={selectedValue}
                  disabled={isAnimating}
                  onChange={(e) => selectValue(parseFloat(e.target.value))}
                  className="w-full h-1.5 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-[#0284C7]"
                />

                <button
                  type="button"
                  onClick={() => handleStep(1)}
                  disabled={isAnimating || selectedValue >= stage.sliderMax}
                  className="w-6 h-6 rounded-full bg-slate-100 hover:bg-slate-200 disabled:opacity-40 text-slate-700 font-black text-xs flex items-center justify-center cursor-pointer shrink-0"
                  aria-label="Increase value"
                >
                  +
                </button>
              </div>

              <button
                type="button"
                onClick={handleSubmit}
                disabled={isAnimating}
                className="px-4 sm:px-5 py-1.5 rounded-full font-extrabold text-xs uppercase tracking-wider bg-[#0284C7] hover:bg-[#0369A1] disabled:opacity-60 text-white shadow-md shadow-sky-600/25 transition-all cursor-pointer active:scale-95 whitespace-nowrap shrink-0"
              >
                SUBMIT
              </button>
            </div>
          )}
        </div>
      )}

      {/* ── SCREEN 0: MISSION PAGE (Light-theme GameHUDContainer layout) ──── */}
      {introStep === "mission" && (
        <div className="fixed inset-0 z-40 flex flex-col items-center justify-center gap-2.5 sm:gap-5 max-lg:landscape:gap-1.5 pointer-events-auto p-2 sm:p-4 max-lg:landscape:p-2 overflow-y-auto">
          <div className="absolute inset-0 backdrop-blur-md bg-white/70" />

          <div className="absolute top-2.5 sm:top-4 left-2.5 sm:left-4 z-20">
            <button
              type="button"
              onClick={handleExit}
              className="flex items-center gap-1.5 px-4 py-2 rounded-full bg-white/95 hover:bg-slate-100 text-slate-800 border border-slate-200 font-mono font-black text-xs uppercase tracking-wider shadow-sm transition-all active:scale-95 cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4 text-slate-500 shrink-0" />
              <span>EXIT</span>
            </button>
          </div>

          <div className="relative z-10 flex flex-col items-center gap-3 sm:gap-6 max-lg:landscape:gap-1.5 text-center px-4 sm:px-8 max-w-4xl w-full my-auto">
            <p className="text-xs sm:text-lg md:text-xl max-lg:landscape:text-xs font-mono tracking-[0.2em] sm:tracking-[0.35em] max-lg:landscape:tracking-[0.2em] uppercase text-[#0284C7] font-extrabold">
              Graph-to-Road Lab: Slope, Area &amp; Catch-Up
            </p>
            <p className="text-2xl xs:text-3xl sm:text-5xl max-lg:landscape:text-xl font-black text-slate-900 leading-snug max-lg:landscape:leading-tight max-w-4xl px-2">
              <span className="text-[#0284C7] mr-2 sm:mr-3 inline text-base xs:text-xl sm:text-3xl max-lg:landscape:text-base font-black">
                MISSION:
              </span>
              Read the x-t slope, v-t area, and two-car catch-up graph to control the cars on the road!
            </p>

            <button
              type="button"
              onClick={() => {
                challengeAudio.playClick();
                setIntroStep("instructions");
              }}
              className="mt-2.5 sm:mt-4 max-lg:landscape:mt-1.5 px-8 sm:px-14 max-lg:landscape:px-8 py-2.5 sm:py-4 max-lg:landscape:py-2 rounded-full bg-[#0284C7] hover:bg-[#0369A1] text-white font-mono font-bold text-xs sm:text-base max-lg:landscape:text-sm uppercase tracking-widest transition-all active:scale-95 shadow-lg shadow-sky-600/30 flex items-center gap-2 cursor-pointer"
            >
              <span>NEXT</span>
              <ChevronRight className="w-4 h-4 sm:w-5 sm:h-5 text-sky-200" />
            </button>
          </div>
        </div>
      )}

      {/* ── SCREEN 1: INSTRUCTIONS PAGE ───────────────────────────────────── */}
      {introStep === "instructions" && (
        <div className="fixed inset-0 z-40 pointer-events-auto flex flex-col justify-between p-3 sm:p-5 bg-white/70 backdrop-blur-sm overflow-y-auto">
          <div className="w-full flex items-center justify-between shrink-0">
            <button
              type="button"
              onClick={handleExit}
              className="flex items-center gap-1.5 h-7 sm:h-8 px-3.5 rounded-full font-bold text-[11px] sm:text-xs uppercase tracking-wider bg-white/95 hover:bg-slate-100 text-slate-800 border border-slate-200 shadow-sm transition-all cursor-pointer active:scale-95"
            >
              <ChevronLeft className="w-3.5 h-3.5 text-slate-500 shrink-0" />
              <span>EXIT</span>
            </button>
          </div>

          <div className="max-w-5xl mx-auto my-auto w-full space-y-3 sm:space-y-4 px-1">
            <div className="text-center space-y-0.5">
              <h2 className="text-lg sm:text-2xl font-black text-slate-900">How to Play</h2>
              <p className="text-xs sm:text-sm text-slate-600 font-medium">
                Use Slope and Area on the motion graph card to predict the car&apos;s motion.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4">
              <div className="bg-white/95 rounded-2xl p-3.5 sm:p-4 shadow-sm border border-slate-200 flex flex-col justify-between gap-2.5">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <div className="w-6 h-6 rounded-md bg-[#0284C7] text-white flex items-center justify-center font-black text-xs shrink-0">
                      1
                    </div>
                    <h3 className="font-extrabold text-sm text-slate-900">Check Given &amp; Target</h3>
                  </div>
                  <p className="text-xs text-slate-600 leading-snug">
                    Read the graph axes, values, and target in the top bar.
                  </p>
                </div>
                <div className="w-full h-11 rounded-xl bg-sky-50/80 border border-sky-200/80 flex items-center justify-center px-2.5">
                  <span className="font-mono text-[11px] font-bold text-sky-800 whitespace-nowrap">
                    STAGE 1/3 &bull; x-t Slope
                  </span>
                </div>
              </div>

              <div className="bg-white/95 rounded-2xl p-3.5 sm:p-4 shadow-sm border border-slate-200 flex flex-col justify-between gap-2.5">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <div className="w-6 h-6 rounded-md bg-[#0284C7] text-white flex items-center justify-center font-black text-xs shrink-0">
                      2
                    </div>
                    <h3 className="font-extrabold text-sm text-slate-900">Set the Answer</h3>
                  </div>
                  <p className="text-xs text-slate-600 leading-snug">
                    Slide to set speed, finish distance, or catch-up time.
                  </p>
                </div>
                <div className="w-full h-11 rounded-xl bg-sky-50/80 border border-sky-200/80 flex flex-col justify-center px-3 gap-1.5">
                  <div className="flex justify-between text-[10px] font-mono font-bold text-sky-800">
                    <span>Car Speed</span>
                    <span>15 m/s</span>
                  </div>
                  <div className="w-full h-2 bg-sky-200 rounded-full overflow-hidden">
                    <div className="h-full bg-[#0284C7] w-1/2 rounded-full" />
                  </div>
                </div>
              </div>

              <div className="bg-white/95 rounded-2xl p-3.5 sm:p-4 shadow-sm border border-slate-200 flex flex-col justify-between gap-2.5">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <div className="w-6 h-6 rounded-md bg-[#0284C7] text-white flex items-center justify-center font-black text-xs shrink-0">
                      3
                    </div>
                    <h3 className="font-extrabold text-sm text-slate-900">Click Submit</h3>
                  </div>
                  <p className="text-xs text-slate-600 leading-snug">
                    Watch the dot trace the graph as the cars drive down the road.
                  </p>
                </div>
                <div className="w-full h-11 rounded-xl bg-slate-50 border border-slate-200/80 flex items-center justify-center px-3">
                  <div className="w-full py-1.5 rounded-full bg-[#0284C7] text-white font-extrabold text-[11px] text-center uppercase tracking-wider">
                    Submit
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-amber-50/95 border border-amber-200 rounded-xl px-4 py-2 text-center text-xs text-amber-950 font-medium">
              <strong>Tip:</strong> Slope of <strong>x-t</strong> = Velocity &bull; Area under <strong>v-t</strong> = Displacement!
            </div>
          </div>

          <div className="flex items-center justify-center gap-3 pt-1 pb-0.5 shrink-0">
            <button
              type="button"
              onClick={() => {
                challengeAudio.playClick();
                setIntroStep("mission");
              }}
              className="px-6 sm:px-7 py-2 rounded-full font-extrabold text-xs uppercase tracking-wider bg-white/95 hover:bg-slate-100 text-slate-800 border border-slate-200 shadow-sm flex items-center gap-1.5 cursor-pointer active:scale-95"
            >
              <ChevronLeft className="w-3.5 h-3.5 text-slate-500" />
              <span>BACK</span>
            </button>
            <button
              type="button"
              onClick={() => {
                challengeAudio.playClick();
                setIntroStep("playing");
              }}
              className="px-8 sm:px-9 py-2 rounded-full font-extrabold text-xs uppercase tracking-wider bg-[#0284C7] hover:bg-[#0369A1] text-white shadow-lg shadow-sky-600/30 flex items-center gap-1.5 cursor-pointer hover:scale-105 active:scale-95"
            >
              <Play className="w-3.5 h-3.5 fill-current" />
              <span>PLAY</span>
            </button>
          </div>
        </div>
      )}

      {/* ── EXPLANATION MODAL ─────────────────────────────────────────────── */}
      {showExplanationModal && (
        <div className="fixed inset-0 z-50 pointer-events-auto flex flex-col justify-between bg-white overflow-hidden">
          <div className="flex items-center justify-between px-4 py-2 border-b border-slate-200 bg-white shrink-0">
            <div>
              <h2 className="text-sm sm:text-base font-black text-slate-900 leading-tight">
                Stage {stage.id}: {stage.title} — Guide
              </h2>
              <p className="text-[10px] text-slate-500 font-medium">
                {stage.fixedLabel} &bull; Target: {stage.targetLabel}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setShowExplanationModal(false)}
              className="flex items-center gap-1 px-2.5 py-1 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-800 font-extrabold text-[11px] border border-slate-300 cursor-pointer"
            >
              <X className="w-3.5 h-3.5 text-slate-600" />
              <span>Close</span>
            </button>
          </div>

          <div className="flex-1 overflow-y-auto px-4 sm:px-6 py-4 space-y-4 text-slate-700 text-xs leading-relaxed max-w-3xl mx-auto w-full text-left bg-slate-50/60">
            {stage.id === 1 && (
              <>
                <div className="flex flex-col gap-2">
                  <div className="flex items-center gap-2 text-xs font-mono font-bold text-cyan-800 uppercase tracking-wider">
                    <Sparkles className="w-4 h-4 text-cyan-600" />
                    <span>CHALLENGE OBJECTIVE</span>
                  </div>
                  <div className="rounded-xl bg-white border border-slate-200 p-3.5 sm:p-4 shadow-sm space-y-1.5">
                    <div className="text-sm font-bold text-slate-900 leading-snug">
                      🎯 <span className="text-cyan-800 font-mono">Target:</span> Match the car&apos;s steady speed to the x-t graph
                    </div>
                    <p className="text-xs text-slate-600">
                      The x-t graph rises steadily from (0 s, 0 m) to (4 s, 60 m). Find the speed from its slope.
                    </p>
                  </div>
                </div>

                <div className="flex flex-col gap-2">
                  <div className="flex items-center gap-2 text-xs font-mono font-bold text-cyan-800 uppercase tracking-wider">
                    <BookOpen className="w-4 h-4 text-cyan-600" />
                    <span>GOVERNING PHYSICS FORMULAS</span>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div className="rounded-xl bg-white border border-slate-200 p-3.5 flex flex-col gap-1.5 shadow-sm">
                      <div className="text-[11px] font-bold uppercase text-cyan-800 font-mono">Slope of x-t</div>
                      <div className="font-mono text-xs font-black text-slate-900 bg-slate-50 px-2.5 py-1.5 rounded-lg border border-slate-200">
                        v = &Delta;x / &Delta;t = Rise / Run
                      </div>
                      <p className="text-[11px] text-slate-600">Steepness of position-time graph gives velocity.</p>
                    </div>
                    <div className="rounded-xl bg-white border border-slate-200 p-3.5 flex flex-col gap-1.5 shadow-sm">
                      <div className="text-[11px] font-bold uppercase text-cyan-800 font-mono">Straight Line</div>
                      <div className="font-mono text-xs font-black text-slate-900 bg-slate-50 px-2.5 py-1.5 rounded-lg border border-slate-200">
                        Constant Slope &rArr; Steady v
                      </div>
                      <p className="text-[11px] text-slate-600">Zero acceleration on a straight x-t line.</p>
                    </div>
                  </div>
                </div>

                <div className="flex flex-col gap-2">
                  <div className="text-xs font-mono font-bold text-slate-600 uppercase tracking-wider">
                    VISUAL DIAGRAM
                  </div>
                  <StageDiagramSVG stageId={1} />
                </div>

                <div className="flex flex-col gap-2.5">
                  <div className="text-xs font-mono font-bold text-emerald-800 uppercase tracking-wider">
                    STEP-BY-STEP MATHEMATICAL DERIVATION
                  </div>
                  <div className="rounded-xl bg-white border border-slate-200 p-3.5 shadow-sm space-y-1.5">
                    <div className="flex items-center gap-2">
                      <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 font-mono font-bold text-[10px]">STEP 1</span>
                      <span className="font-bold text-slate-900 text-xs">Divide Rise (&Delta;x) by Run (&Delta;t)</span>
                    </div>
                    <div className="font-mono text-xs font-bold text-slate-900 bg-slate-50 px-3 py-1.5 rounded-lg border border-slate-200">
                      v = (60 m - 0 m) / (4 s - 0 s) = 15 m/s
                    </div>
                  </div>
                </div>

                <div className="rounded-xl bg-emerald-50/90 border border-emerald-200 p-3.5 text-xs text-emerald-950 font-medium">
                  <div className="text-[11px] font-mono font-bold uppercase tracking-wider text-emerald-800 mb-1">
                    PHYSICS TAKEAWAY
                  </div>
                  An x-t graph is not a hill—it is a movie over time! Its slope tells you velocity.
                </div>
              </>
            )}

            {stage.id === 2 && (
              <>
                <div className="flex flex-col gap-2">
                  <div className="flex items-center gap-2 text-xs font-mono font-bold text-cyan-800 uppercase tracking-wider">
                    <Sparkles className="w-4 h-4 text-cyan-600" />
                    <span>CHALLENGE OBJECTIVE</span>
                  </div>
                  <div className="rounded-xl bg-white border border-slate-200 p-3.5 sm:p-4 shadow-sm space-y-1.5">
                    <div className="text-sm font-bold text-slate-900 leading-snug">
                      🎯 <span className="text-cyan-800 font-mono">Target:</span> Place the Finish Gate at total distance covered in 7 s
                    </div>
                    <p className="text-xs text-slate-600">
                      The car accelerates 0&rarr;20 m/s (2s), cruises at 20 m/s (3s), and brakes 20&rarr;0 m/s (2s).
                    </p>
                  </div>
                </div>

                <div className="flex flex-col gap-2">
                  <div className="flex items-center gap-2 text-xs font-mono font-bold text-cyan-800 uppercase tracking-wider">
                    <BookOpen className="w-4 h-4 text-cyan-600" />
                    <span>GOVERNING PHYSICS FORMULAS</span>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div className="rounded-xl bg-white border border-slate-200 p-3.5 flex flex-col gap-1.5 shadow-sm">
                      <div className="text-[11px] font-bold uppercase text-cyan-800 font-mono">Area under v-t</div>
                      <div className="font-mono text-xs font-black text-slate-900 bg-slate-50 px-2.5 py-1.5 rounded-lg border border-slate-200">
                        &Delta;x = Area under v-t curve
                      </div>
                      <p className="text-[11px] text-slate-600">Units check: (m/s) &times; s = m.</p>
                    </div>
                    <div className="rounded-xl bg-white border border-slate-200 p-3.5 flex flex-col gap-1.5 shadow-sm">
                      <div className="text-[11px] font-bold uppercase text-cyan-800 font-mono">Trapezoid Area</div>
                      <div className="font-mono text-xs font-black text-slate-900 bg-slate-50 px-2.5 py-1.5 rounded-lg border border-slate-200">
                        Area = &frac12;&middot;(top + base)&middot;height
                      </div>
                      <p className="text-[11px] text-slate-600">Top width = 3 s, base width = 7 s, height = 20 m/s.</p>
                    </div>
                  </div>
                </div>

                <div className="flex flex-col gap-2">
                  <div className="text-xs font-mono font-bold text-slate-600 uppercase tracking-wider">
                    VISUAL DIAGRAM
                  </div>
                  <StageDiagramSVG stageId={2} />
                </div>

                <div className="flex flex-col gap-2.5">
                  <div className="text-xs font-mono font-bold text-emerald-800 uppercase tracking-wider">
                    STEP-BY-STEP MATHEMATICAL DERIVATION
                  </div>
                  <div className="rounded-xl bg-white border border-slate-200 p-3.5 shadow-sm space-y-1.5">
                    <div className="flex items-center gap-2">
                      <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 font-mono font-bold text-[10px]">STEP 1</span>
                      <span className="font-bold text-slate-900 text-xs">Compute Trapezoid Area</span>
                    </div>
                    <div className="font-mono text-xs font-bold text-slate-900 bg-slate-50 px-3 py-1.5 rounded-lg border border-slate-200">
                      x = &frac12; &times; (3 + 7) &times; 20 = 5 &times; 20 = 100 m
                    </div>
                  </div>
                </div>

                <div className="rounded-xl bg-emerald-50/90 border border-emerald-200 p-3.5 text-xs text-emerald-950 font-medium">
                  <div className="text-[11px] font-mono font-bold uppercase tracking-wider text-emerald-800 mb-1">
                    PHYSICS TAKEAWAY
                  </div>
                  Whenever a velocity-time graph forms a clean shape (triangle, rectangle, trapezoid), finding distance is pure geometry!
                </div>
              </>
            )}

            {stage.id === 3 && (
              <>
                <div className="flex flex-col gap-2">
                  <div className="flex items-center gap-2 text-xs font-mono font-bold text-cyan-800 uppercase tracking-wider">
                    <Sparkles className="w-4 h-4 text-cyan-600" />
                    <span>CHALLENGE OBJECTIVE</span>
                  </div>
                  <div className="rounded-xl bg-white border border-slate-200 p-3.5 sm:p-4 shadow-sm space-y-1.5">
                    <div className="text-sm font-bold text-slate-900 leading-snug">
                      🎯 <span className="text-cyan-800 font-mono">Target:</span> Find the exact time when Car B catches up to Car A
                    </div>
                    <p className="text-xs text-slate-600">
                      Car A cruises at 10 m/s while Car B accelerates from rest at 4 m/s² (v = 4t).
                    </p>
                  </div>
                </div>

                <div className="flex flex-col gap-2">
                  <div className="flex items-center gap-2 text-xs font-mono font-bold text-cyan-800 uppercase tracking-wider">
                    <BookOpen className="w-4 h-4 text-cyan-600" />
                    <span>GOVERNING PHYSICS FORMULAS</span>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div className="rounded-xl bg-white border border-slate-200 p-3.5 flex flex-col gap-1.5 shadow-sm">
                      <div className="text-[11px] font-bold uppercase text-cyan-800 font-mono">Crossing Lines</div>
                      <div className="font-mono text-xs font-black text-slate-900 bg-slate-50 px-2.5 py-1.5 rounded-lg border border-slate-200">
                        v_A = v_B &rArr; 10 = 4t (t = 2.5 s)
                      </div>
                      <p className="text-[11px] text-slate-600">Only means same speed (maximum gap), NOT catch-up!</p>
                    </div>
                    <div className="rounded-xl bg-white border border-slate-200 p-3.5 flex flex-col gap-1.5 shadow-sm">
                      <div className="text-[11px] font-bold uppercase text-cyan-800 font-mono">Equal Areas</div>
                      <div className="font-mono text-xs font-black text-slate-900 bg-slate-50 px-2.5 py-1.5 rounded-lg border border-slate-200">
                        Area_A = Area_B &rArr; 10t = 2t&sup2;
                      </div>
                      <p className="text-[11px] text-slate-600">Equal distances covered means Car B catches Car A.</p>
                    </div>
                  </div>
                </div>

                <div className="flex flex-col gap-2">
                  <div className="text-xs font-mono font-bold text-slate-600 uppercase tracking-wider">
                    VISUAL DIAGRAM
                  </div>
                  <StageDiagramSVG stageId={3} />
                </div>

                <div className="flex flex-col gap-2.5">
                  <div className="text-xs font-mono font-bold text-emerald-800 uppercase tracking-wider">
                    STEP-BY-STEP MATHEMATICAL DERIVATION
                  </div>
                  <div className="rounded-xl bg-white border border-slate-200 p-3.5 shadow-sm space-y-1.5">
                    <div className="flex items-center gap-2">
                      <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 font-mono font-bold text-[10px]">STEP 1</span>
                      <span className="font-bold text-slate-900 text-xs">Set Area_A = Area_B</span>
                    </div>
                    <div className="font-mono text-xs font-bold text-slate-900 bg-slate-50 px-3 py-1.5 rounded-lg border border-slate-200">
                      10t = &frac12;&middot;t&middot;(4t) = 2t&sup2; &rArr; t = 5.0 s (at x = 50 m)
                    </div>
                  </div>
                </div>

                <div className="rounded-xl bg-emerald-50/90 border border-emerald-200 p-3.5 text-xs text-emerald-950 font-medium">
                  <div className="text-[11px] font-mono font-bold uppercase tracking-wider text-emerald-800 mb-1">
                    PHYSICS TAKEAWAY
                  </div>
                  On a v-t graph, crossing lines show when two cars have the <strong>same speed</strong>—they only catch up later when their <strong>shaded areas</strong> match!
                </div>
              </>
            )}
          </div>

          <div className="px-4 py-2 border-t border-slate-200 bg-white flex items-center justify-center shrink-0">
            <button
              type="button"
              onClick={() => setShowExplanationModal(false)}
              className="px-6 py-1.5 rounded-full font-black text-[11px] uppercase tracking-wider bg-[#0284C7] hover:bg-[#0369A1] text-white shadow-sm cursor-pointer active:scale-95"
            >
              RESUME CHALLENGE
            </button>
          </div>
        </div>
      )}

      {/* VICTORY MODAL */}
      {showVictoryModal && (
        <div className="pointer-events-auto fixed inset-0 z-40 flex items-center justify-center bg-slate-900/30 backdrop-blur-xs p-3">
          <div className="w-full max-w-md rounded-3xl bg-white border border-emerald-200 shadow-2xl p-5 text-center">
            <div className="w-12 h-12 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto mb-2.5">
              <CheckCircle2 className="w-7 h-7" />
            </div>
            <h3 className="text-xl font-black text-slate-900 mb-1">
              {currentStageIdx < GRAPH_TO_ROAD_STAGES.length - 1 ? "Stage Cleared!" : "All 3 Stages Cleared!"}
            </h3>
            <p className="text-xs text-slate-600 mb-3">
              Spot on! Result: <strong className="text-emerald-700 font-mono">{metrics.summaryLabel}</strong>
            </p>
            <div className="flex flex-wrap items-center justify-center gap-2.5">
              <button
                onClick={() => {
                  challengeAudio.playClick();
                  retryStage();
                }}
                className="rounded-full bg-slate-100 hover:bg-slate-200 text-slate-800 px-4 py-2 text-xs font-extrabold cursor-pointer"
              >
                RETRY
              </button>
              <button
                onClick={() => {
                  challengeAudio.playClick();
                  setShowExplanationModal(true);
                }}
                className="rounded-full bg-slate-100 hover:bg-slate-200 text-slate-800 px-4 py-2 text-xs font-extrabold cursor-pointer"
              >
                EXPLANATION
              </button>
              {currentStageIdx < GRAPH_TO_ROAD_STAGES.length - 1 ? (
                <button
                  onClick={() => {
                    challengeAudio.playClick();
                    nextStage();
                  }}
                  className="rounded-full bg-emerald-600 hover:bg-emerald-700 text-white px-5 py-2 text-xs font-extrabold shadow-md cursor-pointer"
                >
                  NEXT STAGE
                </button>
              ) : (
                <button
                  onClick={() => {
                    challengeAudio.playClick();
                    replayLab();
                  }}
                  className="rounded-full bg-[#0284C7] hover:bg-[#0369A1] text-white px-5 py-2 text-xs font-extrabold shadow-md cursor-pointer"
                >
                  REPLAY LAB
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* FAILURE / RETRY MODAL */}
      {showFailedModal && (
        <div className="pointer-events-auto fixed inset-0 z-40 flex items-center justify-center bg-slate-900/30 backdrop-blur-xs p-3">
          <div className="w-full max-w-md rounded-3xl bg-white border border-rose-200 shadow-2xl p-5 text-center">
            <div className="w-12 h-12 rounded-full bg-rose-100 text-rose-600 flex items-center justify-center mx-auto mb-2.5">
              <RotateCcw className="w-6 h-6" />
            </div>
            <h3 className="text-xl font-black text-slate-900 mb-1">Mission Failed</h3>
            <p className="text-xs text-slate-600 mb-3">
              Your run gave <strong className="text-rose-600 font-mono">{metrics.summaryLabel}</strong>, instead of target:{" "}
              <strong className="text-slate-800">{stage.targetLabel}</strong>.
            </p>
            <div className="flex items-center justify-center gap-2.5">
              <button
                onClick={() => {
                  challengeAudio.playClick();
                  setShowExplanationModal(true);
                }}
                className="rounded-full bg-slate-100 hover:bg-slate-200 text-slate-800 px-4 py-2 text-xs font-extrabold cursor-pointer"
              >
                EXPLANATION
              </button>
              <button
                onClick={() => {
                  challengeAudio.playClick();
                  retryStage();
                }}
                className="rounded-full bg-rose-600 hover:bg-rose-700 text-white px-5 py-2 text-xs font-extrabold shadow-md cursor-pointer"
              >
                RETRY
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
