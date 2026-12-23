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
  Rocket,
} from "lucide-react";
import {
  useVariableForceStore,
  VARIABLE_FORCE_STAGES,
  computeVariableForceMetrics,
} from "@/three/challenges/physics/when-acceleration-keeps-changing/VariableForceStore";
import { challengeAudio } from "@/lib/audio/challengeAudio";
import { exitSimulation } from "@/lib/mobileBridge";

function StageDiagramSVG({ stageId }: { stageId: number }) {
  if (stageId === 1) {
    return (
      <svg viewBox="0 0 400 135" className="w-full bg-white rounded-xl border border-slate-200 p-2 shadow-xs">
        <line x1="40" y1="114" x2="360" y2="114" stroke="#334155" strokeWidth="4" strokeLinecap="round" />
        {/* Rocket */}
        <rect x="116" y="72" width="16" height="32" rx="3" fill="#F8FAFC" stroke="#334155" strokeWidth="1.5" />
        <polygon points="124,56 115,72 133,72" fill="#EF4444" />
        <polygon points="118,104 130,104 124,114" fill="#F97316" />
        {/* Target Ring */}
        <ellipse cx="124" cy="28" rx="22" ry="6" fill="none" stroke="#0284C7" strokeWidth="3" />
        <line x1="124" y1="52" x2="124" y2="36" stroke="#0284C7" strokeWidth="2.5" strokeDasharray="4 3" />
        <text x="175" y="32" fontSize="10" fontWeight="bold" fill="#0284C7">
          y(2s) = ∫₀² 3t² dt = [t³]₀² = 8 m
        </text>
        <text x="175" y="54" fontSize="9.5" fontWeight="bold" fill="#059669">
          v(t) = ∫ 6t dt = 3t² (at 2s: 12 m/s)
        </text>
        <text x="175" y="76" fontSize="9.5" fontWeight="bold" fill="#DC2626">
          Trap: ½at² gives 24 m (WRONG!)
        </text>
      </svg>
    );
  }

  if (stageId === 2) {
    return (
      <svg viewBox="0 0 400 135" className="w-full bg-white rounded-xl border border-slate-200 p-2 shadow-xs">
        <rect x="30" y="92" width="340" height="16" rx="4" fill="#38BDF8" opacity="0.45" />
        {/* Boat */}
        <rect x="54" y="74" width="44" height="14" rx="4" fill="#0284C7" />
        <rect x="66" y="66" width="18" height="8" rx="2" fill="#1E293B" />
        {/* Dock */}
        <rect x="320" y="68" width="14" height="40" rx="2" fill="#1E293B" />
        <line x1="106" y1="81" x2="310" y2="81" stroke="#0284C7" strokeWidth="3" strokeDasharray="5 3" />
        <polygon points="316,81 306,76 306,86" fill="#0284C7" />
        <text x="200" y="28" fontSize="10" fontWeight="bold" fill="#0284C7" textAnchor="middle">
          v(dv/dx) = -0.5v ⇒ dv/dx = -0.5
        </text>
        <text x="200" y="48" fontSize="10" fontWeight="bold" fill="#059669" textAnchor="middle">
          x_stop = v₀ / 0.5 = 20 / 0.5 = 40 m
        </text>
        <text x="76" y="124" fontSize="9.5" fontWeight="bold" fill="#0369A1" textAnchor="middle">
          v₀ = 20 m/s
        </text>
        <text x="326" y="124" fontSize="9.5" fontWeight="bold" fill="#0F172A" textAnchor="middle">
          Dock (40 m)
        </text>
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 400 135" className="w-full bg-white rounded-xl border border-slate-200 p-2 shadow-xs">
      <line x1="34" y1="102" x2="366" y2="102" stroke="#334155" strokeWidth="5" strokeLinecap="round" />
      {/* Sled */}
      <rect x="64" y="82" width="44" height="16" rx="3" fill="#F97316" />
      {/* Spring Zig-Zag */}
      <polyline
        points="110,90 135,80 155,100 175,80 195,100 215,80 235,100 255,80 275,90"
        fill="none"
        stroke="#F59E0B"
        strokeWidth="3"
        strokeLinejoin="round"
      />
      {/* Bumper Wall */}
      <rect x="275" y="64" width="14" height="38" rx="2" fill="#0284C7" />
      <text x="200" y="26" fontSize="10" fontWeight="bold" fill="#0284C7" textAnchor="middle">
        ∫₀⁶ (-x) dx = (0² - 6²)/2 = -18
      </text>
      <text x="200" y="46" fontSize="10" fontWeight="bold" fill="#059669" textAnchor="middle">
        -x_max² / 2 = -18 ⇒ x_max = 6 m
      </text>
      <text x="86" y="122" fontSize="9.5" fontWeight="bold" fill="#EA580C" textAnchor="middle">
        v₀ = 6 m/s
      </text>
      <text x="282" y="122" fontSize="9.5" fontWeight="bold" fill="#0369A1" textAnchor="middle">
        Bumper (6 m)
      </text>
    </svg>
  );
}

export function VariableForceControls() {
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
  } = useVariableForceStore();

  const stage = VARIABLE_FORCE_STAGES[currentStageIdx] ?? VARIABLE_FORCE_STAGES[0];
  const duration = stage.durationSec;
  const metrics = computeVariableForceMetrics(currentStageIdx, selectedValue, duration);
  const liveMetrics = computeVariableForceMetrics(currentStageIdx, selectedValue, simTime);
  const tFrac = duration > 0 ? Math.min(1, Math.max(0, simTime / duration)) : 0;
  const progressPct = Math.round(tFrac * 100);
  const speedGaugeMax = 22;
  const speedRatio = Math.min(1, Math.abs(liveMetrics.vel) / speedGaugeMax);
  const ringCircumference = 2 * Math.PI * 17;

  const handleExit = () => {
    challengeAudio.playClick();
    if (!exitSimulation()) {
      router.push("/physics/kinematics/when-acceleration-keeps-changing-calculus");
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
                    {liveMetrics.vel.toFixed(1)}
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
                  <Rocket className="w-3.5 h-3.5" />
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
              Variable-Force Lab: Rocket, Drag Boat &amp; Spring
            </p>
            <p className="text-2xl xs:text-3xl sm:text-5xl max-lg:landscape:text-xl font-black text-slate-900 leading-snug max-lg:landscape:leading-tight max-w-4xl px-2">
              <span className="text-[#0284C7] mr-2 sm:mr-3 inline text-base xs:text-xl sm:text-3xl max-lg:landscape:text-base font-black">
                MISSION:
              </span>
              Use calculus integration to predict the rocket altitude, boat stopping dock, and spring compression!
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
                Integrate a(t), a(v), and a(x) to place each target in the exact spot.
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
                    Read the variable acceleration rule and target in the top bar.
                  </p>
                </div>
                <div className="w-full h-11 rounded-xl bg-sky-50/80 border border-sky-200/80 flex items-center justify-center px-2.5">
                  <span className="font-mono text-[11px] font-bold text-sky-800 whitespace-nowrap">
                    STAGE 1/3 &bull; a(t) = 6t
                  </span>
                </div>
              </div>

              <div className="bg-white/95 rounded-2xl p-3.5 sm:p-4 shadow-sm border border-slate-200 flex flex-col justify-between gap-2.5">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <div className="w-6 h-6 rounded-md bg-[#0284C7] text-white flex items-center justify-center font-black text-xs shrink-0">
                      2
                    </div>
                    <h3 className="font-extrabold text-sm text-slate-900">Set Target Position</h3>
                  </div>
                  <p className="text-xs text-slate-600 leading-snug">
                    Slide to place the ring, dock, or bumper at your integrated answer.
                  </p>
                </div>
                <div className="w-full h-11 rounded-xl bg-sky-50/80 border border-sky-200/80 flex flex-col justify-center px-3 gap-1.5">
                  <div className="flex justify-between text-[10px] font-mono font-bold text-sky-800">
                    <span>Target Altitude</span>
                    <span>8 m</span>
                  </div>
                  <div className="w-full h-2 bg-sky-200 rounded-full overflow-hidden">
                    <div className="h-full bg-[#0284C7] w-1/3 rounded-full" />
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
                    Launch the run and watch the live velocity change in real time.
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
              <strong>Tip:</strong> When acceleration changes, skip <strong>v = u + at</strong>! Use <strong>dv/dt = a(t)</strong> or <strong>v(dv/dx) = a(x)</strong>.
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
                      🎯 <span className="text-cyan-800 font-mono">Target:</span> Place the target ring at the exact rocket altitude at t = 2.0 s
                    </div>
                    <p className="text-xs text-slate-600">
                      The rocket starts from rest (v₀ = 0) with growing thrust acceleration <strong>a(t) = 6t</strong> m/s².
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
                      <div className="text-[11px] font-bold uppercase text-cyan-800 font-mono">Integrate a(t) to v(t)</div>
                      <div className="font-mono text-xs font-black text-slate-900 bg-slate-50 px-2.5 py-1.5 rounded-lg border border-slate-200">
                        v(t) = v₀ + &int;₀ᵗ a(t) dt
                      </div>
                      <p className="text-[11px] text-slate-600">Integrate acceleration once to get velocity.</p>
                    </div>
                    <div className="rounded-xl bg-white border border-slate-200 p-3.5 flex flex-col gap-1.5 shadow-sm">
                      <div className="text-[11px] font-bold uppercase text-cyan-800 font-mono">Integrate v(t) to y(t)</div>
                      <div className="font-mono text-xs font-black text-slate-900 bg-slate-50 px-2.5 py-1.5 rounded-lg border border-slate-200">
                        y(t) = y₀ + &int;₀ᵗ v(t) dt
                      </div>
                      <p className="text-[11px] text-slate-600">Integrate velocity to get displacement.</p>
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
                      <span className="font-bold text-slate-900 text-xs">Find Velocity v(t) = &int; 6t dt</span>
                    </div>
                    <div className="font-mono text-xs font-bold text-slate-900 bg-slate-50 px-3 py-1.5 rounded-lg border border-slate-200">
                      v(t) = 3t&sup2; m/s
                    </div>
                  </div>
                  <div className="rounded-xl bg-white border border-slate-200 p-3.5 shadow-sm space-y-1.5">
                    <div className="flex items-center gap-2">
                      <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 font-mono font-bold text-[10px]">STEP 2</span>
                      <span className="font-bold text-slate-900 text-xs">Find Altitude y(2s) = &int;₀&sup2; 3t&sup2; dt</span>
                    </div>
                    <div className="font-mono text-xs font-bold text-slate-900 bg-slate-50 px-3 py-1.5 rounded-lg border border-slate-200">
                      y(2) = [t&sup3;]₀&sup2; = 2&sup3; = 8 m
                    </div>
                  </div>
                </div>

                <div className="rounded-xl bg-emerald-50/90 border border-emerald-200 p-3.5 text-xs text-emerald-950 font-medium">
                  <div className="text-[11px] font-mono font-bold uppercase tracking-wider text-emerald-800 mb-1">
                    PHYSICS TAKEAWAY
                  </div>
                  Plugging a(2) = 12 m/s&sup2; into &frac12;at&sup2; wrongly gives 24 m! Always integrate when acceleration varies with time.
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
                      🎯 <span className="text-cyan-800 font-mono">Target:</span> Place the dock where the motorboat comes to rest
                    </div>
                    <p className="text-xs text-slate-600">
                      With engine off at v₀ = 20 m/s, water drag creates velocity-dependent deceleration <strong>a(v) = -0.5v</strong>.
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
                      <div className="text-[11px] font-bold uppercase text-cyan-800 font-mono">Chain-Rule Form</div>
                      <div className="font-mono text-xs font-black text-slate-900 bg-slate-50 px-2.5 py-1.5 rounded-lg border border-slate-200">
                        v&middot;(dv/dx) = a(v)
                      </div>
                      <p className="text-[11px] text-slate-600">Links velocity directly to distance x.</p>
                    </div>
                    <div className="rounded-xl bg-white border border-slate-200 p-3.5 flex flex-col gap-1.5 shadow-sm">
                      <div className="text-[11px] font-bold uppercase text-cyan-800 font-mono">Cancel v Cleanly</div>
                      <div className="font-mono text-xs font-black text-slate-900 bg-slate-50 px-2.5 py-1.5 rounded-lg border border-slate-200">
                        dv/dx = -0.5
                      </div>
                      <p className="text-[11px] text-slate-600">Speed drops linearly with distance traveled.</p>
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
                      <span className="font-bold text-slate-900 text-xs">Integrate &int;₂₀⁰ dv = &int;₀ˣ (-0.5) dx</span>
                    </div>
                    <div className="font-mono text-xs font-bold text-slate-900 bg-slate-50 px-3 py-1.5 rounded-lg border border-slate-200">
                      0 - 20 = -0.5 x_stop &rArr; x_stop = 20 / 0.5 = 40 m
                    </div>
                  </div>
                </div>

                <div className="rounded-xl bg-emerald-50/90 border border-emerald-200 p-3.5 text-xs text-emerald-950 font-medium">
                  <div className="text-[11px] font-mono font-bold uppercase tracking-wider text-emerald-800 mb-1">
                    PHYSICS TAKEAWAY
                  </div>
                  Using <strong>a = v(dv/dx)</strong> lets you cancel <strong>v</strong> on both sides and find stopping distance in one line!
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
                      🎯 <span className="text-cyan-800 font-mono">Target:</span> Place the bumper barrier at maximum spring compression
                    </div>
                    <p className="text-xs text-slate-600">
                      The sled enters at v₀ = 6 m/s (x₀ = 0) against position-dependent spring deceleration <strong>a(x) = -x</strong>.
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
                      <div className="text-[11px] font-bold uppercase text-cyan-800 font-mono">Position-Dependent Form</div>
                      <div className="font-mono text-xs font-black text-slate-900 bg-slate-50 px-2.5 py-1.5 rounded-lg border border-slate-200">
                        v&middot;(dv/dx) = a(x)
                      </div>
                      <p className="text-[11px] text-slate-600">Use whenever acceleration is given as a(x).</p>
                    </div>
                    <div className="rounded-xl bg-white border border-slate-200 p-3.5 flex flex-col gap-1.5 shadow-sm">
                      <div className="text-[11px] font-bold uppercase text-cyan-800 font-mono">Integral Identity</div>
                      <div className="font-mono text-xs font-black text-slate-900 bg-slate-50 px-2.5 py-1.5 rounded-lg border border-slate-200">
                        (v&sup2; - v₀&sup2;)/2 = &int;₀ˣ a(x) dx
                      </div>
                      <p className="text-[11px] text-slate-600">Set v = 0 at maximum compression.</p>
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
                      <span className="font-bold text-slate-900 text-xs">Integrate both sides</span>
                    </div>
                    <div className="font-mono text-xs font-bold text-slate-900 bg-slate-50 px-3 py-1.5 rounded-lg border border-slate-200">
                      (0 - 6&sup2;)/2 = &int;₀ˣ (-x) dx = -x&sup2;/2 &rArr; -18 = -x&sup2;/2 &rArr; x_max = 6 m
                    </div>
                  </div>
                </div>

                <div className="rounded-xl bg-emerald-50/90 border border-emerald-200 p-3.5 text-xs text-emerald-950 font-medium">
                  <div className="text-[11px] font-mono font-bold uppercase tracking-wider text-emerald-800 mb-1">
                    PHYSICS TAKEAWAY
                  </div>
                  When time t is missing and acceleration depends on x, <strong>(v&sup2; - v₀&sup2;)/2 = &int; a(x) dx</strong> replaces v&sup2; = u&sup2; + 2as!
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
              {currentStageIdx < VARIABLE_FORCE_STAGES.length - 1 ? "Stage Cleared!" : "All 3 Stages Cleared!"}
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
              {currentStageIdx < VARIABLE_FORCE_STAGES.length - 1 ? (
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
              Actual physics result: <strong className="text-rose-600 font-mono">{metrics.summaryLabel}</strong>, instead of your guess{" "}
              <strong className="text-slate-800">{selectedValue} {stage.unit}</strong>.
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
