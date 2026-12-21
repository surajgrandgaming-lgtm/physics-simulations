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
  ArrowDown,
} from "lucide-react";
import {
  useGravityLaunchStore,
  GRAVITY_LAUNCH_STAGES,
  getStageDuration,
  computeGravityLaunchMetrics,
} from "@/three/challenges/physics/falling-throwing-gravity/GravityLaunchStore";
import { challengeAudio } from "@/lib/audio/challengeAudio";
import { exitSimulation } from "@/lib/mobileBridge";

function StageDiagramSVG({ stageId }: { stageId: number }) {
  if (stageId === 1) {
    return (
      <svg viewBox="0 0 400 140" className="w-full bg-white rounded-xl border border-slate-200 p-2 shadow-xs">
        {/* Ground Pad */}
        <rect x="110" y="114" width="180" height="10" rx="4" fill="#0284C7" opacity="0.65" />
        {/* Tower Crane */}
        <rect x="86" y="104" width="24" height="14" rx="2" fill="#475569" />
        <rect x="93" y="22" width="10" height="84" fill="#F59E0B" />
        <rect x="74" y="20" width="146" height="8" rx="3" fill="#FBBF24" />
        <rect x="66" y="24" width="16" height="12" rx="2" fill="#334155" />
        {/* Crate */}
        <rect x="191" y="34" width="18" height="18" rx="3" fill="#FACC15" stroke="#854D0E" strokeWidth="1" />
        {/* Downward g arrow */}
        <line x1="200" y1="56" x2="200" y2="104" stroke="#0284C7" strokeWidth="3" strokeDasharray="4 3" />
        <polygon points="200,112 195,102 205,102" fill="#0284C7" />
        <text x="220" y="74" fontSize="10" fontWeight="bold" fill="#0284C7">
          u = 0, g = 10 m/s²
        </text>
        <text x="220" y="90" fontSize="10" fontWeight="bold" fill="#059669">
          h = ½ g t² = 80 m
        </text>
        <text x="200" y="136" fontSize="9.5" fontWeight="bold" fill="#0369A1" textAnchor="middle">
          Hits landing pad at t = 4.0 s
        </text>
      </svg>
    );
  }

  if (stageId === 2) {
    return (
      <svg viewBox="0 0 400 140" className="w-full bg-white rounded-xl border border-slate-200 p-2 shadow-xs">
        <line x1="40" y1="118" x2="360" y2="118" stroke="#334155" strokeWidth="4" strokeLinecap="round" />
        {/* Launch Pad & Ball */}
        <rect x="180" y="110" width="40" height="8" rx="3" fill="#1E293B" />
        <circle cx="200" cy="100" r="8" fill="#F97316" />
        {/* Target Ring at Peak */}
        <ellipse cx="200" cy="28" rx="22" ry="6" fill="none" stroke="#0284C7" strokeWidth="3" />
        <circle cx="200" cy="28" r="7" fill="#F97316" opacity="0.45" />
        {/* Upward Path */}
        <line x1="200" y1="88" x2="200" y2="40" stroke="#0284C7" strokeWidth="2.8" strokeDasharray="4 3" />
        <polygon points="200,34 195,43 205,43" fill="#0284C7" />
        <text x="235" y="32" fontSize="10" fontWeight="bold" fill="#0284C7">
          Peak: v = 0, H = 45 m
        </text>
        <text x="235" y="74" fontSize="10" fontWeight="bold" fill="#EA580C">
          u = √(2gH) = 30 m/s
        </text>
        <text x="235" y="92" fontSize="9.5" fontWeight="bold" fill="#64748B">
          a = -10 m/s² (downward)
        </text>
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 400 140" className="w-full bg-white rounded-xl border border-slate-200 p-2 shadow-xs">
      <line x1="40" y1="120" x2="360" y2="120" stroke="#334155" strokeWidth="4" strokeLinecap="round" />
      {/* Balloon */}
      <circle cx="140" cy="36" r="18" fill="#F97316" />
      <rect x="133" y="57" width="14" height="10" rx="2" fill="#92400E" />
      <text x="140" y="13" fontSize="9" fontWeight="bold" fill="#EA580C" textAnchor="middle">
        Balloon: +10 m/s ↑
      </text>
      {/* Packet Trajectory: rises slightly to 80m then falls to 0 */}
      <path
        d="M 165 62 Q 195 24 235 114"
        fill="none"
        stroke="#0284C7"
        strokeWidth="2.8"
        strokeDasharray="5 3"
      />
      <rect x="160" y="57" width="12" height="12" rx="2" fill="#FACC15" stroke="#854D0E" strokeWidth="1" />
      <polygon points="235,118 229,108 239,108" fill="#0284C7" />
      <text x="255" y="46" fontSize="9.5" fontWeight="bold" fill="#0284C7">
        Rises first (u = +10 m/s)
      </text>
      <text x="255" y="64" fontSize="9.5" fontWeight="bold" fill="#059669">
        Δy = -75 m = 10t - 5t²
      </text>
      <text x="255" y="82" fontSize="9.5" fontWeight="bold" fill="#0F172A">
        Hits ground at t = 5.0 s
      </text>
    </svg>
  );
}

export function GravityLaunchControls() {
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
  } = useGravityLaunchStore();

  const stage = GRAVITY_LAUNCH_STAGES[currentStageIdx] ?? GRAVITY_LAUNCH_STAGES[0];
  const duration = getStageDuration(currentStageIdx, selectedValue);
  const metrics = computeGravityLaunchMetrics(currentStageIdx, selectedValue, duration);
  const liveMetrics = computeGravityLaunchMetrics(currentStageIdx, selectedValue, simTime);
  const tFrac = duration > 0 ? Math.min(1, Math.max(0, simTime / duration)) : 0;
  const progressPct = Math.round(tFrac * 100);
  const speedGaugeMax = 45;
  const speedRatio = Math.min(1, Math.abs(liveMetrics.velocityY) / speedGaugeMax);
  const ringCircumference = 2 * Math.PI * 17;

  const handleExit = () => {
    challengeAudio.playClick();
    if (!exitSimulation()) {
      router.push("/physics/kinematics/falling-throwing-straight-up-gravity");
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

      {/* Bottom Single-Slider Control Bar / Minimalistic Live Speedometer & Progress during Run */}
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
                    {liveMetrics.velocityY.toFixed(1)}
                  </span>
                  <span className="text-[7px] font-bold text-slate-500">m/s</span>
                </div>
              </div>

              {/* Minimal Start -> Finish Track */}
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
                  <ArrowDown className="w-3.5 h-3.5" />
                </div>
              </div>
            </div>
          ) : (
            <div className="pointer-events-auto w-[92%] max-w-lg bg-white/95 backdrop-blur-md border border-slate-200/90 shadow-lg rounded-full px-3 sm:px-4 py-1.5 flex flex-row items-center justify-between gap-2.5 sm:gap-3.5 select-none">
              <div className="flex items-center gap-1.5 shrink-0">
                <span className="text-[11px] sm:text-xs font-extrabold text-slate-700 whitespace-nowrap">
                  {stage.askLabel}:
                </span>
                <span className="font-mono text-xs sm:text-sm font-black text-[#0284C7] min-w-[4.2rem]">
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
              Gravity Launch: Drop, Toss &amp; Balloon Release
            </p>
            <p className="text-2xl xs:text-3xl sm:text-5xl max-lg:landscape:text-xl font-black text-slate-900 leading-snug max-lg:landscape:leading-tight max-w-4xl px-2">
              <span className="text-[#0284C7] mr-2 sm:mr-3 inline text-base xs:text-xl sm:text-3xl max-lg:landscape:text-base font-black">
                MISSION:
              </span>
              Find the crane drop height, upward launch speed, and balloon fall time to hit every target under gravity!
            </p>

            <div className="my-1 sm:my-2 max-lg:landscape:my-1 max-w-sm sm:max-w-md w-full flex items-center justify-center">
              <img
                src="https://topcoaching.b-cdn.net/Physics/Kinematics/Falling%20%26%20Throwing%20Straight%20Up%20(Gravity)/simulations/simulation%201/mission.webp"
                alt="Gravity Launch Mission"
                className="max-h-40 sm:max-h-52 max-lg:landscape:max-h-36 object-contain rounded-2xl max-lg:landscape:rounded-xl shadow-md border border-sky-200/80 bg-white/90 p-1.5"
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
                Use g = 10 m/s² to predict heights, launch speeds, and fall times.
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
                    Read the initial conditions and target in the top bar.
                  </p>
                </div>
                <div className="w-full h-11 rounded-xl bg-sky-50/80 border border-sky-200/80 flex items-center justify-center px-2.5">
                  <span className="font-mono text-[11px] font-bold text-sky-800 whitespace-nowrap">
                    STAGE 1/3 &bull; t = 4.0 s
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
                    Slide to set the exact height, launch speed, or time.
                  </p>
                </div>
                <div className="w-full h-11 rounded-xl bg-sky-50/80 border border-sky-200/80 flex flex-col justify-center px-3 gap-1.5">
                  <div className="flex justify-between text-[10px] font-mono font-bold text-sky-800">
                    <span>Drop Height</span>
                    <span>80 m</span>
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
                    Watch the drop or launch and check the live speed.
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
              <strong>Tip:</strong> Gravity pulls down at <strong>10 m/s²</strong>—even at the peak where <strong>v = 0</strong>, or right after leaving a rising balloon!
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
                      🎯 <span className="text-cyan-800 font-mono">Target:</span> Drop the crate from the crane so it hits the pad in exactly 4.0 s
                    </div>
                    <p className="text-xs text-slate-600">
                      Released from rest (u = 0) under g = 10 m/s², find the exact crane drop height <strong>h</strong>.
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
                      <div className="text-[11px] font-bold uppercase text-cyan-800 font-mono">Free-Fall Height</div>
                      <div className="font-mono text-xs font-black text-slate-900 bg-slate-50 px-2.5 py-1.5 rounded-lg border border-slate-200">
                        h = &frac12;&middot;g&middot;t&sup2;
                      </div>
                      <p className="text-[11px] text-slate-600">With u = 0, distance grows with t².</p>
                    </div>
                    <div className="rounded-xl bg-white border border-slate-200 p-3.5 flex flex-col gap-1.5 shadow-sm">
                      <div className="text-[11px] font-bold uppercase text-cyan-800 font-mono">Impact Speed</div>
                      <div className="font-mono text-xs font-black text-slate-900 bg-slate-50 px-2.5 py-1.5 rounded-lg border border-slate-200">
                        v = g&middot;t = &radic;(2gh)
                      </div>
                      <p className="text-[11px] text-slate-600">Speed increases by 10 m/s every second.</p>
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
                      <span className="font-bold text-slate-900 text-xs">Substitute g = 10 m/s&sup2; and t = 4.0 s</span>
                    </div>
                    <div className="font-mono text-xs font-bold text-slate-900 bg-slate-50 px-3 py-1.5 rounded-lg border border-slate-200">
                      h = &frac12; &times; 10 &times; (4)&sup2; = 5 &times; 16 = 80 m
                    </div>
                    <p className="text-[11px] text-slate-600">
                      Your current slider ({selectedValue} m) takes {metrics.summaryLabel} to hit the pad.
                    </p>
                  </div>
                </div>

                <div className="rounded-xl bg-emerald-50/90 border border-emerald-200 p-3.5 text-xs text-emerald-950 font-medium">
                  <div className="text-[11px] font-mono font-bold uppercase tracking-wider text-emerald-800 mb-1">
                    PHYSICS TAKEAWAY
                  </div>
                  With g = 10 m/s&sup2;, free fall from rest follows <strong>5t&sup2;</strong>: 1s &rarr; 5 m, 2s &rarr; 20 m, 3s &rarr; 45 m, 4s &rarr; <strong>80 m</strong>!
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
                      🎯 <span className="text-cyan-800 font-mono">Target:</span> Launch straight up so peak height is H_max = 45 m
                    </div>
                    <p className="text-xs text-slate-600">
                      At the very top of its flight, the ball pauses (v = 0) right inside the 45 m target ring before falling back down.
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
                      <div className="text-[11px] font-bold uppercase text-cyan-800 font-mono">Peak Height</div>
                      <div className="font-mono text-xs font-black text-slate-900 bg-slate-50 px-2.5 py-1.5 rounded-lg border border-slate-200">
                        H_max = u&sup2; / (2g)
                      </div>
                      <p className="text-[11px] text-slate-600">Derived from v&sup2; = u&sup2; - 2gH with v = 0.</p>
                    </div>
                    <div className="rounded-xl bg-white border border-slate-200 p-3.5 flex flex-col gap-1.5 shadow-sm">
                      <div className="text-[11px] font-bold uppercase text-cyan-800 font-mono">Solve for Launch Speed</div>
                      <div className="font-mono text-xs font-black text-slate-900 bg-slate-50 px-2.5 py-1.5 rounded-lg border border-slate-200">
                        u = &radic;(2&middot;g&middot;H_max)
                      </div>
                      <p className="text-[11px] text-slate-600">Time to peak is t_up = u / g = 3.0 s.</p>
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
                      <span className="font-bold text-slate-900 text-xs">Compute u&sup2; = 2gH</span>
                    </div>
                    <div className="font-mono text-xs font-bold text-slate-900 bg-slate-50 px-3 py-1.5 rounded-lg border border-slate-200">
                      u&sup2; = 2 &times; 10 &times; 45 = 900 m&sup2;/s&sup2; &rArr; u = 30 m/s
                    </div>
                    <p className="text-[11px] text-slate-600">
                      Your current slider ({selectedValue} m/s) reaches {metrics.summaryLabel}.
                    </p>
                  </div>
                </div>

                <div className="rounded-xl bg-emerald-50/90 border border-emerald-200 p-3.5 text-xs text-emerald-950 font-medium">
                  <div className="text-[11px] font-mono font-bold uppercase tracking-wider text-emerald-800 mb-1">
                    PHYSICS TAKEAWAY
                  </div>
                  At the peak, velocity is <strong>0</strong> for a split second, but gravity is <strong>still</strong> pulling downward at <strong>10 m/s&sup2;</strong>!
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
                      🎯 <span className="text-cyan-800 font-mono">Target:</span> Find how long the packet takes to hit the ground after release
                    </div>
                    <p className="text-xs text-slate-600">
                      The hot-air balloon is rising at +10 m/s when it releases the packet at height h₀ = 75 m.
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
                      <div className="text-[11px] font-bold uppercase text-cyan-800 font-mono">Inherited Velocity</div>
                      <div className="font-mono text-xs font-black text-slate-900 bg-slate-50 px-2.5 py-1.5 rounded-lg border border-slate-200">
                        u = +10 m/s (upward)
                      </div>
                      <p className="text-[11px] text-slate-600">Packet keeps the balloon&apos;s upward speed on release.</p>
                    </div>
                    <div className="rounded-xl bg-white border border-slate-200 p-3.5 flex flex-col gap-1.5 shadow-sm">
                      <div className="text-[11px] font-bold uppercase text-cyan-800 font-mono">Signed Displacement</div>
                      <div className="font-mono text-xs font-black text-slate-900 bg-slate-50 px-2.5 py-1.5 rounded-lg border border-slate-200">
                        &Delta;y = u&middot;t - &frac12;&middot;g&middot;t&sup2;
                      </div>
                      <p className="text-[11px] text-slate-600">Take Up = +, so &Delta;y = -75 m and a = -10 m/s&sup2;.</p>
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
                      <span className="font-bold text-slate-900 text-xs">Solve -75 = 10t - 5t&sup2;</span>
                    </div>
                    <div className="font-mono text-xs font-bold text-slate-900 bg-slate-50 px-3 py-1.5 rounded-lg border border-slate-200">
                      5t&sup2; - 10t - 75 = 0 &rArr; t&sup2; - 2t - 15 = 0 &rArr; (t - 5)(t + 3) = 0
                    </div>
                    <p className="text-[11px] text-slate-600">
                      Positive time root: <strong>t = 5.0 s</strong>. (Your slider: {selectedValue} s)
                    </p>
                  </div>
                </div>

                <div className="rounded-xl bg-emerald-50/90 border border-emerald-200 p-3.5 text-xs text-emerald-950 font-medium">
                  <div className="text-[11px] font-mono font-bold uppercase tracking-wider text-emerald-800 mb-1">
                    PHYSICS TAKEAWAY
                  </div>
                  An object dropped from a rising balloon <strong>rises first</strong> for 1 s (to 80 m) before falling, and one signed equation solves the entire trip in one shot!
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
              {currentStageIdx < GRAVITY_LAUNCH_STAGES.length - 1 ? "Stage Cleared!" : "All 3 Stages Cleared!"}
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
              {currentStageIdx < GRAVITY_LAUNCH_STAGES.length - 1 ? (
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
