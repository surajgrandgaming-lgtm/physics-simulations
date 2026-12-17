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
  Car,
} from "lucide-react";
import {
  useThreeAcceleratorsStore,
  THREE_ACCELERATORS_STAGES,
  computeThreeAcceleratorsMetrics,
} from "@/three/challenges/physics/acceleration-speeding-up/ThreeAcceleratorsStore";
import { challengeAudio } from "@/lib/audio/challengeAudio";
import { exitSimulation } from "@/lib/mobileBridge";

function StageDiagramSVG({ stageId }: { stageId: number }) {
  if (stageId === 1) {
    return (
      <svg viewBox="0 0 400 135" className="w-full bg-white rounded-xl border border-slate-200 p-2 shadow-xs">
        {/* Road */}
        <rect x="24" y="82" width="352" height="16" rx="8" fill="#1E293B" />
        <line x1="34" y1="90" x2="366" y2="90" stroke="#F8FAFC" strokeWidth="1.5" strokeDasharray="8 6" />
        {/* Start Car (Yellow) */}
        <rect x="40" y="68" width="34" height="12" rx="3" fill="#FACC15" stroke="#854D0E" strokeWidth="1" />
        <rect x="46" y="61" width="18" height="7" rx="2" fill="#334155" />
        <circle cx="48" cy="81" r="4" fill="#0F172A" />
        <circle cx="66" cy="81" r="4" fill="#0F172A" />
        {/* Finish Car (Yellow) */}
        <rect x="318" y="68" width="34" height="12" rx="3" fill="#FACC15" stroke="#854D0E" strokeWidth="1" />
        <rect x="324" y="61" width="18" height="7" rx="2" fill="#334155" />
        <circle cx="326" cy="81" r="4" fill="#0F172A" />
        <circle cx="344" cy="81" r="4" fill="#0F172A" />
        {/* Velocity & Acceleration Vectors */}
        <line x1="95" y1="36" x2="255" y2="36" stroke="#0284C7" strokeWidth="3.5" strokeLinecap="round" />
        <polygon points="263,36 252,30 252,42" fill="#0284C7" />
        <text x="178" y="27" fontSize="10" fontWeight="bold" fill="#0284C7" textAnchor="middle">
          v increases: 5 m/s → 20 m/s
        </text>
        <line x1="115" y1="54" x2="225" y2="54" stroke="#10B981" strokeWidth="3" strokeLinecap="round" />
        <polygon points="233,54 222,49 222,59" fill="#10B981" />
        <text x="174" y="68" fontSize="9.5" fontWeight="bold" fill="#059669" textAnchor="middle">
          a = +3.0 m/s² (same direction)
        </text>
        {/* Bottom labels */}
        <text x="57" y="114" fontSize="9.5" fontWeight="bold" fill="#065F46" textAnchor="middle">
          t = 0s (u = 5 m/s)
        </text>
        <text x="198" y="114" fontSize="9.5" fontWeight="bold" fill="#64748B" textAnchor="middle">
          Δt = 5.0 s
        </text>
        <text x="335" y="114" fontSize="9.5" fontWeight="bold" fill="#0369A1" textAnchor="middle">
          t = 5s (v = 20 m/s)
        </text>
      </svg>
    );
  }

  if (stageId === 2) {
    return (
      <svg viewBox="0 0 400 135" className="w-full bg-white rounded-xl border border-slate-200 p-2 shadow-xs">
        {/* Road */}
        <rect x="24" y="82" width="352" height="16" rx="8" fill="#1E293B" />
        <line x1="34" y1="90" x2="366" y2="90" stroke="#F8FAFC" strokeWidth="1.5" strokeDasharray="8 6" />
        {/* Start Car (Right, facing left -x) */}
        <rect x="318" y="68" width="34" height="12" rx="3" fill="#38BDF8" stroke="#0369A1" strokeWidth="1" />
        <rect x="328" y="61" width="18" height="7" rx="2" fill="#334155" />
        <circle cx="326" cy="81" r="4" fill="#0F172A" />
        <circle cx="344" cy="81" r="4" fill="#0F172A" />
        {/* End Car (Left) */}
        <rect x="44" y="68" width="34" height="12" rx="3" fill="#38BDF8" stroke="#0369A1" strokeWidth="1" />
        <rect x="54" y="61" width="18" height="7" rx="2" fill="#334155" />
        <circle cx="52" cy="81" r="4" fill="#0F172A" />
        <circle cx="70" cy="81" r="4" fill="#0F172A" />
        {/* Velocity & Acceleration Vectors pointing Left (-x) */}
        <line x1="295" y1="36" x2="120" y2="36" stroke="#0284C7" strokeWidth="3.5" strokeLinecap="round" />
        <polygon points="112,36 123,30 123,42" fill="#0284C7" />
        <text x="206" y="27" fontSize="10" fontWeight="bold" fill="#0284C7" textAnchor="middle">
          v: -4 m/s → -16 m/s (moving left)
        </text>
        <line x1="275" y1="54" x2="160" y2="54" stroke="#10B981" strokeWidth="3" strokeLinecap="round" />
        <polygon points="152,54 163,49 163,59" fill="#10B981" />
        <text x="218" y="68" fontSize="9.5" fontWeight="bold" fill="#059669" textAnchor="middle">
          a = -3.0 m/s² (same way → Speeding Up!)
        </text>
        <text x="62" y="114" fontSize="9.5" fontWeight="bold" fill="#0369A1" textAnchor="middle">
          v₂ = -16 m/s (4s)
        </text>
        <text x="198" y="114" fontSize="9.5" fontWeight="bold" fill="#64748B" textAnchor="middle">
          ← -x Direction
        </text>
        <text x="335" y="114" fontSize="9.5" fontWeight="bold" fill="#065F46" textAnchor="middle">
          v₁ = -4 m/s (0s)
        </text>
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 400 140" className="w-full bg-white rounded-xl border border-slate-200 p-2 shadow-xs">
      {/* Circular Road */}
      <circle cx="195" cy="70" r="46" fill="none" stroke="#1E293B" strokeWidth="14" opacity="0.18" />
      <circle cx="195" cy="70" r="46" fill="none" stroke="#7C3AED" strokeWidth="1.8" strokeDasharray="5 4" />
      {/* Center & Radius */}
      <circle cx="195" cy="70" r="4.5" fill="#7C3AED" />
      <line x1="195" y1="70" x2="241" y2="70" stroke="#94A3B8" strokeWidth="1.5" strokeDasharray="3 3" />
      <text x="218" y="83" fontSize="9" fontWeight="bold" fill="#475569" textAnchor="middle">
        R = 40 m
      </text>
      {/* Car on right side of circle */}
      <rect x="234" y="61" width="14" height="18" rx="3" fill="#FB923C" stroke="#9A3412" strokeWidth="1" />
      {/* Tangent velocity arrow (upward) */}
      <line x1="241" y1="60" x2="241" y2="20" stroke="#0284C7" strokeWidth="3.2" strokeLinecap="round" />
      <polygon points="241,13 236,23 246,23" fill="#0284C7" />
      <text x="294" y="34" fontSize="10" fontWeight="bold" fill="#0284C7" textAnchor="middle">
        v = 10 m/s (tangent)
      </text>
      {/* Inward centripetal arrow */}
      <line x1="234" y1="70" x2="206" y2="70" stroke="#7C3AED" strokeWidth="3.2" strokeLinecap="round" />
      <polygon points="200,70 209,65 209,75" fill="#7C3AED" />
      <text x="128" y="66" fontSize="9.5" fontWeight="bold" fill="#6D28D9" textAnchor="end">
        a_c = 2.5 m/s²
      </text>
      <text x="128" y="78" fontSize="8.5" fontWeight="bold" fill="#7C3AED" textAnchor="end">
        (toward center)
      </text>
      <text x="195" y="132" fontSize="9.5" fontWeight="bold" fill="#334155" textAnchor="middle">
        v ⊥ a_c → Steady speed, continuously turning!
      </text>
    </svg>
  );
}

export function ThreeAcceleratorsControls() {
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
  } = useThreeAcceleratorsStore();

  const stage = THREE_ACCELERATORS_STAGES[currentStageIdx] ?? THREE_ACCELERATORS_STAGES[0];
  const metrics = computeThreeAcceleratorsMetrics(currentStageIdx, selectedValue, 1);
  const tFrac = Math.min(1, Math.max(0, simTime / stage.durationSec));
  const liveMetrics = computeThreeAcceleratorsMetrics(currentStageIdx, selectedValue, tFrac);
  const progressPct = Math.round(tFrac * 100);
  const speedGaugeMax = currentStageIdx === 2 ? 16 : 24;
  const speedRatio = Math.min(1, Math.abs(liveMetrics.finalVel) / speedGaugeMax);
  const ringCircumference = 2 * Math.PI * 17;

  const handleExit = () => {
    challengeAudio.playClick();
    if (!exitSimulation()) {
      router.push("/physics/kinematics/acceleration-speeding-up-slowing-down-turning");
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
      {/* Top Bar */}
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

      {/* Bottom Single-Slider Control Bar / Live Path & Speedometer during Run */}
      {introStep === "playing" && (
        <div className="flex justify-center pb-1">
          {isAnimating || hasSubmitted ? (
            <div className="pointer-events-auto flex items-center gap-3.5 rounded-full bg-white/95 backdrop-blur-md border border-slate-200 shadow-xl pl-2 pr-5 py-1.5 w-full max-w-md">
              {/* Circular Live Speedometer */}
              <div className="relative w-12 h-12 shrink-0 flex items-center justify-center rounded-full bg-sky-50/70">
                <svg viewBox="0 0 42 42" className="w-12 h-12 -rotate-90">
                  <circle
                    cx="21"
                    cy="21"
                    r="17"
                    fill="none"
                    stroke="#E2E8F0"
                    strokeWidth="3.5"
                  />
                  <circle
                    cx="21"
                    cy="21"
                    r="17"
                    fill="none"
                    stroke={currentStageIdx === 1 && !liveMetrics.isSpeedingUp ? "#F59E0B" : "#0284C7"}
                    strokeWidth="3.5"
                    strokeLinecap="round"
                    strokeDasharray={ringCircumference}
                    strokeDashoffset={ringCircumference * (1 - speedRatio)}
                    className="transition-all duration-75"
                  />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center leading-none">
                  <span className="text-[11px] font-mono font-black text-slate-900 tabular-nums">
                    {liveMetrics.finalVel.toFixed(1)}
                  </span>
                  <span className="text-[7px] font-bold text-slate-500">m/s</span>
                </div>
              </div>

              {/* Minimal Start -> Finish Track with Moving Car */}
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
                  <Car className="w-3.5 h-3.5" />
                </div>
              </div>
            </div>
          ) : (
            <div className="pointer-events-auto w-[92%] max-w-lg bg-white/95 backdrop-blur-md border border-slate-200/90 shadow-lg rounded-full px-3 sm:px-4 py-1.5 flex flex-row items-center justify-between gap-2.5 sm:gap-3.5 select-none">
              <div className="flex items-center gap-1.5 shrink-0">
                <span className="text-[11px] sm:text-xs font-extrabold text-slate-700 whitespace-nowrap">
                  {stage.askLabel}:
                </span>
                <span className="font-mono text-xs sm:text-sm font-black text-[#0284C7] min-w-[4.5rem]">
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
              Three Accelerators: Gas, Brake & Curve
            </p>
            <p className="text-2xl xs:text-3xl sm:text-5xl max-lg:landscape:text-xl font-black text-slate-900 leading-snug max-lg:landscape:leading-tight max-w-4xl px-2">
              <span className="text-[#0284C7] mr-2 sm:mr-3 inline text-base xs:text-xl sm:text-3xl max-lg:landscape:text-base font-black">
                MISSION:
              </span>
              Cross the finish line with the exact target velocity or acceleration!
            </p>

            <div className="my-1 sm:my-2 max-lg:landscape:my-0.5 max-w-xs sm:max-w-sm w-full flex items-center justify-center">
              <img
                src="https://topcoaching.b-cdn.net/Physics/Kinematics/Acceleration%20Speeding%20Up%2C%20Slowing%20Down%20%26%20Turning/simulations/simulation%201/mission.webp"
                alt="Three Accelerators Mission"
                className="max-h-32 sm:max-h-48 max-lg:landscape:max-h-24 object-contain rounded-2xl max-lg:landscape:rounded-xl shadow-md border border-sky-200/80 bg-white/90 p-1.5"
              />
            </div>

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

      {/* INSTRUCTIONS OVERLAY (Full-screen frosted studio layout matching Topic 1 & 2) */}
      {introStep === "instructions" && (
        <div className="pointer-events-auto fixed inset-0 z-30 flex flex-col justify-between bg-white/65 backdrop-blur-md p-3 sm:p-5 overflow-y-auto">
          <div className="flex items-center justify-between">
            <button
              onClick={handleExit}
              className="inline-flex items-center gap-1 rounded-full bg-white/95 hover:bg-white text-slate-800 border border-slate-200 shadow-md px-3.5 py-1.5 text-xs font-extrabold tracking-wide transition cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
              EXIT
            </button>
          </div>

          <div className="w-full max-w-3xl mx-auto my-auto py-3 space-y-4">
            <div className="text-center space-y-1">
              <h2 className="text-2xl sm:text-3xl font-black text-slate-900">How to Play</h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4">
              <div className="bg-white/95 rounded-2xl p-3.5 sm:p-4 shadow-sm border border-slate-200 flex flex-col justify-between gap-2.5">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <div className="w-6 h-6 rounded-md bg-[#0284C7] text-white flex items-center justify-center font-black text-xs shrink-0">
                      1
                    </div>
                    <h3 className="font-extrabold text-sm text-slate-900">Check the Target</h3>
                  </div>
                  <p className="text-xs text-slate-600 leading-snug">
                    Read the initial velocity and target in the top bar.
                  </p>
                </div>
                <div className="w-full h-11 rounded-xl bg-sky-50/80 border border-sky-200/80 flex items-center justify-center px-2.5">
                  <span className="font-mono text-[11px] font-bold text-sky-800 whitespace-nowrap">
                    STAGE 1/3 &bull; v = 20 m/s
                  </span>
                </div>
              </div>

              <div className="bg-white/95 rounded-2xl p-3.5 sm:p-4 shadow-sm border border-slate-200 flex flex-col justify-between gap-2.5">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <div className="w-6 h-6 rounded-md bg-[#0284C7] text-white flex items-center justify-center font-black text-xs shrink-0">
                      2
                    </div>
                    <h3 className="font-extrabold text-sm text-slate-900">Set the Value</h3>
                  </div>
                  <p className="text-xs text-slate-600 leading-snug">
                    Slide to pick the exact acceleration or speed.
                  </p>
                </div>
                <div className="w-full h-11 rounded-xl bg-sky-50/80 border border-sky-200/80 flex flex-col justify-center px-3 gap-1.5">
                  <div className="flex justify-between text-[10px] font-mono font-bold text-sky-800">
                    <span>Acceleration</span>
                    <span>3.0 m/s²</span>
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
                    Watch the car drive and compare the v & a arrows.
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
              <strong>Tip:</strong> Same direction of v & a = <strong>Speeding Up</strong> &bull; Opposite = <strong>Slowing Down</strong> &bull; Perpendicular = <strong>Turning</strong>!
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

      {/* ── EXPLANATION MODAL (Topic 2 full-screen structured Guide layout) ─ */}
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
                {/* 1. Challenge Objective */}
                <div className="flex flex-col gap-2">
                  <div className="flex items-center gap-2 text-xs font-mono font-bold text-cyan-800 uppercase tracking-wider">
                    <Sparkles className="w-4 h-4 text-cyan-600" />
                    <span>CHALLENGE OBJECTIVE</span>
                  </div>
                  <div className="rounded-xl bg-white border border-slate-200 p-3.5 sm:p-4 shadow-sm space-y-1.5">
                    <div className="text-sm font-bold text-slate-900 leading-snug">
                      🎯 <span className="text-cyan-800 font-mono">Target:</span> Accelerate from u = 5 m/s to v = 20 m/s in 5.0 s
                    </div>
                    <p className="text-xs text-slate-600">
                      Press the gas pedal at the exact steady acceleration <strong>a</strong> so the car reaches 20 m/s at the 5-second finish gate.
                    </p>
                  </div>
                </div>

                {/* 2. Governing Physics Formulas */}
                <div className="flex flex-col gap-2">
                  <div className="flex items-center gap-2 text-xs font-mono font-bold text-cyan-800 uppercase tracking-wider">
                    <BookOpen className="w-4 h-4 text-cyan-600" />
                    <span>GOVERNING PHYSICS FORMULAS</span>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div className="rounded-xl bg-white border border-slate-200 p-3.5 flex flex-col gap-1.5 shadow-sm">
                      <div className="text-[11px] font-bold uppercase text-cyan-800 font-mono">Average Acceleration</div>
                      <div className="font-mono text-xs font-black text-slate-900 bg-slate-50 px-2.5 py-1.5 rounded-lg border border-slate-200">
                        a = (v - u) / &Delta;t
                      </div>
                      <p className="text-[11px] text-slate-600">Rate at which velocity changes over the time interval.</p>
                    </div>
                    <div className="rounded-xl bg-white border border-slate-200 p-3.5 flex flex-col gap-1.5 shadow-sm">
                      <div className="text-[11px] font-bold uppercase text-cyan-800 font-mono">Velocity vs. Time</div>
                      <div className="font-mono text-xs font-black text-slate-900 bg-slate-50 px-2.5 py-1.5 rounded-lg border border-slate-200">
                        v(t) = u + a&middot;t
                      </div>
                      <p className="text-[11px] text-slate-600">When v and a have the same sign, speed increases.</p>
                    </div>
                  </div>
                </div>

                {/* 3. Visual Diagram */}
                <div className="flex flex-col gap-2">
                  <div className="text-xs font-mono font-bold text-slate-600 uppercase tracking-wider">
                    VISUAL DIAGRAM
                  </div>
                  <StageDiagramSVG stageId={1} />
                </div>

                {/* 4. Step-by-Step Mathematical Derivation */}
                <div className="flex flex-col gap-2.5">
                  <div className="text-xs font-mono font-bold text-emerald-800 uppercase tracking-wider">
                    STEP-BY-STEP MATHEMATICAL DERIVATION
                  </div>
                  <div className="rounded-xl bg-white border border-slate-200 p-3.5 shadow-sm space-y-1.5">
                    <div className="flex items-center gap-2">
                      <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 font-mono font-bold text-[10px]">STEP 1</span>
                      <span className="font-bold text-slate-900 text-xs">Find Change in Velocity (&Delta;v)</span>
                    </div>
                    <div className="font-mono text-xs font-bold text-slate-900 bg-slate-50 px-3 py-1.5 rounded-lg border border-slate-200">
                      &Delta;v = v - u = 20 m/s - 5 m/s = +15 m/s
                    </div>
                  </div>
                  <div className="rounded-xl bg-white border border-slate-200 p-3.5 shadow-sm space-y-1.5">
                    <div className="flex items-center gap-2">
                      <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 font-mono font-bold text-[10px]">STEP 2</span>
                      <span className="font-bold text-slate-900 text-xs">Divide by Time Interval (&Delta;t = 5 s)</span>
                    </div>
                    <div className="font-mono text-xs font-bold text-slate-900 bg-slate-50 px-3 py-1.5 rounded-lg border border-slate-200">
                      a = 15 m/s &divide; 5 s = +3.0 m/s&sup2;
                    </div>
                    <p className="text-[11px] text-slate-600">
                      Your current slider ({selectedValue} m/s&sup2;) gives {metrics.summaryLabel} at t = 5.0 s.
                    </p>
                  </div>
                </div>

                {/* 5. Physics Takeaway */}
                <div className="rounded-xl bg-emerald-50/90 border border-emerald-200 p-3.5 text-xs text-emerald-950 font-medium">
                  <div className="text-[11px] font-mono font-bold uppercase tracking-wider text-emerald-800 mb-1">
                    PHYSICS TAKEAWAY
                  </div>
                  An acceleration of <strong>+3.0 m/s&sup2;</strong> means the car&apos;s forward velocity increases by <strong>3.0 m/s every single second</strong>.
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
                      🎯 <span className="text-cyan-800 font-mono">Target:</span> Speed up in reverse from v₁ = -4 m/s to v₂ = -16 m/s in 4.0 s
                    </div>
                    <p className="text-xs text-slate-600">
                      Negative acceleration does not always mean slowing down! Choose <strong>a</strong> with the right sign so the car speeds up along the -x lane.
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
                      <div className="text-[11px] font-bold uppercase text-cyan-800 font-mono">Signed Acceleration</div>
                      <div className="font-mono text-xs font-black text-slate-900 bg-slate-50 px-2.5 py-1.5 rounded-lg border border-slate-200">
                        a = (v₂ - v₁) / &Delta;t
                      </div>
                      <p className="text-[11px] text-slate-600">Always keep the minus signs when motion is along -x.</p>
                    </div>
                    <div className="rounded-xl bg-white border border-slate-200 p-3.5 flex flex-col gap-1.5 shadow-sm">
                      <div className="text-[11px] font-bold uppercase text-cyan-800 font-mono">Speeding Up vs. Slowing Down</div>
                      <div className="font-mono text-xs font-black text-slate-900 bg-slate-50 px-2.5 py-1.5 rounded-lg border border-slate-200">
                        v&middot;a &gt; 0 &rArr; Speeding Up
                      </div>
                      <p className="text-[11px] text-slate-600">Same sign for v and a speeds the car up; opposite signs slow it down.</p>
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
                      <span className="font-bold text-slate-900 text-xs">Compute Signed &Delta;v</span>
                    </div>
                    <div className="font-mono text-xs font-bold text-slate-900 bg-slate-50 px-3 py-1.5 rounded-lg border border-slate-200">
                      &Delta;v = (-16) - (-4) = -12 m/s
                    </div>
                  </div>
                  <div className="rounded-xl bg-white border border-slate-200 p-3.5 shadow-sm space-y-1.5">
                    <div className="flex items-center gap-2">
                      <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 font-mono font-bold text-[10px]">STEP 2</span>
                      <span className="font-bold text-slate-900 text-xs">Divide by &Delta;t = 4 s</span>
                    </div>
                    <div className="font-mono text-xs font-bold text-slate-900 bg-slate-50 px-3 py-1.5 rounded-lg border border-slate-200">
                      a = -12 m/s &divide; 4 s = -3.0 m/s&sup2;
                    </div>
                    <p className="text-[11px] text-slate-600">
                      Your current slider ({selectedValue} m/s&sup2;) gives {metrics.summaryLabel} at t = 4.0 s.
                    </p>
                  </div>
                </div>

                <div className="rounded-xl bg-emerald-50/90 border border-emerald-200 p-3.5 text-xs text-emerald-950 font-medium">
                  <div className="text-[11px] font-mono font-bold uppercase tracking-wider text-emerald-800 mb-1">
                    PHYSICS TAKEAWAY
                  </div>
                  Never judge speeding up or slowing down from the sign of <strong>a</strong> alone! When both <strong>v</strong> and <strong>a</strong> are negative, they point the same way—so the car speeds up!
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
                      🎯 <span className="text-cyan-800 font-mono">Target:</span> Match centripetal acceleration a_c = 2.5 m/s&sup2; on a 40 m turn
                    </div>
                    <p className="text-xs text-slate-600">
                      Even at steady speed, steering around a curve changes your velocity direction—producing inward centripetal acceleration.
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
                      <div className="text-[11px] font-bold uppercase text-cyan-800 font-mono">Centripetal Acceleration</div>
                      <div className="font-mono text-xs font-black text-slate-900 bg-slate-50 px-2.5 py-1.5 rounded-lg border border-slate-200">
                        a_c = v&sup2; / R
                      </div>
                      <p className="text-[11px] text-slate-600">Points radially inward toward the center of the circle.</p>
                    </div>
                    <div className="rounded-xl bg-white border border-slate-200 p-3.5 flex flex-col gap-1.5 shadow-sm">
                      <div className="text-[11px] font-bold uppercase text-cyan-800 font-mono">Solve for Speed</div>
                      <div className="font-mono text-xs font-black text-slate-900 bg-slate-50 px-2.5 py-1.5 rounded-lg border border-slate-200">
                        v = &radic;(a_c &middot; R)
                      </div>
                      <p className="text-[11px] text-slate-600">Speed is tangent to the curve and perpendicular to a_c.</p>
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
                      <span className="font-bold text-slate-900 text-xs">Multiply Target a_c by Radius R</span>
                    </div>
                    <div className="font-mono text-xs font-bold text-slate-900 bg-slate-50 px-3 py-1.5 rounded-lg border border-slate-200">
                      v&sup2; = a_c &times; R = 2.5 &times; 40 = 100 m&sup2;/s&sup2;
                    </div>
                  </div>
                  <div className="rounded-xl bg-white border border-slate-200 p-3.5 shadow-sm space-y-1.5">
                    <div className="flex items-center gap-2">
                      <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 font-mono font-bold text-[10px]">STEP 2</span>
                      <span className="font-bold text-slate-900 text-xs">Take the Square Root</span>
                    </div>
                    <div className="font-mono text-xs font-bold text-slate-900 bg-slate-50 px-3 py-1.5 rounded-lg border border-slate-200">
                      v = &radic;100 = 10 m/s
                    </div>
                    <p className="text-[11px] text-slate-600">
                      Your current slider ({selectedValue} m/s) gives {metrics.summaryLabel}.
                    </p>
                  </div>
                </div>

                <div className="rounded-xl bg-emerald-50/90 border border-emerald-200 p-3.5 text-xs text-emerald-950 font-medium">
                  <div className="text-[11px] font-mono font-bold uppercase tracking-wider text-emerald-800 mb-1">
                    PHYSICS TAKEAWAY
                  </div>
                  The steering wheel is an accelerator! Even with cruise control locked at <strong>10 m/s</strong>, turning continuously changes velocity direction and creates <strong>a_c = 2.5 m/s&sup2;</strong>.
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
              {currentStageIdx < THREE_ACCELERATORS_STAGES.length - 1 ? "Stage Cleared!" : "All 3 Stages Cleared!"}
            </h3>
            <p className="text-xs text-slate-600 mb-3">
              Spot on! Result: <strong className="text-emerald-700 font-mono">{metrics.summaryLabel}</strong>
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
              {currentStageIdx < THREE_ACCELERATORS_STAGES.length - 1 ? (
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
