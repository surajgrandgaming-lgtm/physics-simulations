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
} from "lucide-react";
import {
  useAverageSpeedStore,
  AVERAGE_SPEED_STAGES,
  computeAverageSpeedMetrics,
} from "@/three/challenges/physics/speed-velocity-steady-motion/AverageSpeedStore";
import { challengeAudio } from "@/lib/audio/challengeAudio";
import { exitSimulation } from "@/lib/mobileBridge";

function StageDiagramSVG({ stageId }: { stageId: number }) {
  if (stageId === 1) {
    return (
      <svg viewBox="0 0 360 105" className="w-full max-w-md mx-auto bg-white rounded-xl border border-slate-200 p-2">
        <line x1="40" y1="60" x2="320" y2="60" stroke="#334155" strokeWidth="6" strokeLinecap="round" />
        <line x1="40" y1="60" x2="320" y2="60" stroke="#F8FAFC" strokeWidth="1.5" strokeDasharray="8 6" />
        <circle cx="40" cy="60" r="6" fill="#10B981" />
        <circle cx="320" cy="60" r="6" fill="#0284C7" />
        <line x1="120" y1="30" x2="235" y2="30" stroke="#0284C7" strokeWidth="3.5" strokeLinecap="round" />
        <polygon points="242,30 232,24 232,36" fill="#0284C7" />
        <text x="180" y="20" fontSize="10" fontWeight="bold" fill="#0284C7" textAnchor="middle">
          v = 300 m / 15 s = 20 m/s = 72 km/h
        </text>
        <text x="40" y="84" fontSize="10" fontWeight="bold" fill="#065F46" textAnchor="middle">0 m</text>
        <text x="320" y="84" fontSize="10" fontWeight="bold" fill="#0369A1" textAnchor="middle">300 m (15s)</text>
      </svg>
    );
  }
  if (stageId === 2) {
    return (
      <svg viewBox="0 0 360 125" className="w-full max-w-md mx-auto bg-white rounded-xl border border-slate-200 p-2">
        <polyline points="40,95 180,25 320,95" fill="none" stroke="#334155" strokeWidth="5" strokeLinejoin="round" />
        <circle cx="40" cy="95" r="5" fill="#10B981" />
        <circle cx="180" cy="25" r="5" fill="#F97316" />
        <circle cx="320" cy="95" r="5" fill="#0284C7" />
        <text x="95" y="48" fontSize="9.5" fontWeight="bold" fill="#C2410C" textAnchor="middle" transform="rotate(-26 95 48)">
          120m @ 20 km/h (21.6s)
        </text>
        <text x="265" y="48" fontSize="9.5" fontWeight="bold" fill="#0284C7" textAnchor="middle" transform="rotate(26 265 48)">
          120m @ 60 km/h (7.2s)
        </text>
        <text x="180" y="114" fontSize="10" fontWeight="bold" fill="#0F172A" textAnchor="middle">
          Uphill takes 3× longer! Avg Speed = 2(20)(60)/(20+60) = 30 km/h
        </text>
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 360 110" className="w-full max-w-md mx-auto bg-white rounded-xl border border-slate-200 p-2">
      <line x1="35" y1="60" x2="170" y2="60" stroke="#0284C7" strokeWidth="5" strokeLinecap="round" />
      <rect x="170" y="46" width="24" height="28" rx="4" fill="#F59E0B" />
      <line x1="194" y1="60" x2="325" y2="60" stroke="#F97316" strokeWidth="5" strokeLinecap="round" />
      <text x="102" y="46" fontSize="9.5" fontWeight="bold" fill="#0369A1" textAnchor="middle">180m @ 15m/s (12s)</text>
      <text x="182" y="34" fontSize="9.5" fontWeight="bold" fill="#B45309" textAnchor="middle">6s Stop</text>
      <text x="260" y="46" fontSize="9.5" fontWeight="bold" fill="#C2410C" textAnchor="middle">180m @ 10m/s (18s)</text>
      <text x="180" y="96" fontSize="10" fontWeight="bold" fill="#0F172A" textAnchor="middle">
        Total = 360m / (12 + 6 + 18)s = 10.0 m/s
      </text>
    </svg>
  );
}

export function AverageSpeedControls({ config: _config }: { config?: any }) {
  const router = useRouter();
  const introStep = useAverageSpeedStore((s) => s.introStep);
  const currentStageIdx = useAverageSpeedStore((s) => s.currentStageIdx);
  const selectedValue = useAverageSpeedStore((s) => s.selectedValue);
  const isAnimating = useAverageSpeedStore((s) => s.isAnimating);
  const showVictoryModal = useAverageSpeedStore((s) => s.showVictoryModal);
  const showFailedModal = useAverageSpeedStore((s) => s.showFailedModal);
  const showExplanationModal = useAverageSpeedStore((s) => s.showExplanationModal);

  const setIntroStep = useAverageSpeedStore((s) => s.setIntroStep);
  const selectValue = useAverageSpeedStore((s) => s.selectValue);
  const submitAnswer = useAverageSpeedStore((s) => s.submitAnswer);
  const nextStage = useAverageSpeedStore((s) => s.nextStage);
  const retryStage = useAverageSpeedStore((s) => s.retryStage);
  const replayLab = useAverageSpeedStore((s) => s.replayLab);
  const setShowExplanationModal = useAverageSpeedStore((s) => s.setShowExplanationModal);

  const currentStage = AVERAGE_SPEED_STAGES[currentStageIdx];
  const metrics = computeAverageSpeedMetrics(currentStageIdx, selectedValue);

  const handleExit = () => {
    if (!exitSimulation()) {
      router.push("/physics/kinematics/speed-velocity-steady-motion");
    }
  };

  return (
    <div className="w-full h-full pointer-events-none relative font-sans select-none">
      {/* ── SCREEN 0: MISSION PAGE (Light-theme GameHUDContainer layout) ──── */}
      {introStep === "mission" && (
        <div className="absolute inset-0 z-40 flex flex-col items-center justify-center gap-2.5 sm:gap-5 max-lg:landscape:gap-1.5 pointer-events-auto p-2 sm:p-4 max-lg:landscape:p-2 overflow-y-auto">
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
              Average Speed &amp; Velocity Lab
            </p>
            <p className="text-2xl xs:text-3xl sm:text-5xl max-lg:landscape:text-xl font-black text-slate-900 leading-snug max-lg:landscape:leading-tight max-w-4xl px-2">
              <span className="text-[#0284C7] mr-2 sm:mr-3 inline text-base xs:text-xl sm:text-3xl max-lg:landscape:text-base font-black">
                MISSION:
              </span>
              Cross the finish line in the exact target time by mastering unit conversion and true average speed!
            </p>

            <div className="my-1 sm:my-2 max-lg:landscape:my-0.5 max-w-xs sm:max-w-sm w-full flex items-center justify-center">
              <img
                src="https://topcoaching.b-cdn.net/Physics/Kinematics/Speed%2C%20Velocity%20%26%20Steady%20Motion/simulations/simulation%201/mission.webp"
                alt="Average Speed Mission"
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

      {/* ── SCREEN 1: INSTRUCTIONS PAGE ───────────────────────────────────── */}
      {introStep === "instructions" && (
        <div className="absolute inset-0 z-40 pointer-events-auto flex flex-col justify-between p-3 sm:p-5 bg-white/70 backdrop-blur-sm overflow-y-auto">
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
                Watch how speed, hill time, and rest stops change your true average speed.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4">
              <div className="bg-white/95 rounded-2xl p-3.5 sm:p-4 shadow-sm border border-slate-200 flex flex-col justify-between gap-2.5">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <div className="w-6 h-6 rounded-md bg-[#0284C7] text-white flex items-center justify-center font-black text-xs shrink-0">
                      1
                    </div>
                    <h3 className="font-extrabold text-sm text-slate-900">Check the Trip</h3>
                  </div>
                  <p className="text-xs text-slate-600 leading-snug">
                    Read the road segments and target in the top bar.
                  </p>
                </div>
                <div className="w-full h-11 rounded-xl bg-sky-50/80 border border-sky-200/80 flex items-center justify-center px-2.5">
                  <span className="font-mono text-[11px] font-bold text-sky-800 whitespace-nowrap">
                    STAGE 1/3 &bull; Time = 15s
                  </span>
                </div>
              </div>

              <div className="bg-white/95 rounded-2xl p-3.5 sm:p-4 shadow-sm border border-slate-200 flex flex-col justify-between gap-2.5">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <div className="w-6 h-6 rounded-md bg-[#0284C7] text-white flex items-center justify-center font-black text-xs shrink-0">
                      2
                    </div>
                    <h3 className="font-extrabold text-sm text-slate-900">Set Speed</h3>
                  </div>
                  <p className="text-xs text-slate-600 leading-snug">
                    Slide to match the cars and hit the target.
                  </p>
                </div>
                <div className="w-full h-11 rounded-xl bg-sky-50/80 border border-sky-200/80 flex flex-col justify-center px-3 gap-1.5">
                  <div className="flex justify-between text-[10px] font-mono font-bold text-sky-800">
                    <span>Car Speed</span>
                    <span>72 km/h</span>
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
                    Verify your answer and check the guide anytime.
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
              <strong>Tip:</strong> Avg Speed = <strong>Total Distance &divide; Total Time</strong> (including stops!).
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

      {/* ── MAIN GAMEPLAY HUD ─────────────────────────────────────────────── */}
      {introStep === "playing" && (
        <>
          <header className="absolute top-0 left-0 right-0 p-3 sm:p-4 z-20 flex items-center justify-between pointer-events-none gap-2">
            <button
              type="button"
              onClick={handleExit}
              className="pointer-events-auto flex items-center gap-1.5 px-4 py-1.5 rounded-full font-extrabold text-xs uppercase tracking-wider bg-white/95 hover:bg-slate-100 text-slate-800 border border-slate-200 shadow-sm transition-all cursor-pointer active:scale-95"
            >
              <ChevronLeft className="w-4 h-4 text-slate-500 shrink-0" />
              <span>EXIT</span>
            </button>

            <div className="px-2.5 py-1 rounded-full bg-white/95 backdrop-blur-md border border-slate-200/90 shadow-sm font-mono text-[10px] select-none pointer-events-auto flex items-center gap-1.5 whitespace-nowrap">
              <span className="font-bold text-sky-700 bg-sky-50 px-2 py-0.5 rounded-full border border-sky-200/80">
                STAGE {currentStage.id}/3
              </span>
              <span className="text-slate-600 font-bold hidden sm:inline">
                {currentStage.fixedLabel}
              </span>
              <span className="text-slate-300 hidden sm:inline">&bull;</span>
              <span className="text-slate-600">
                Target:{" "}
                <span className="font-bold text-emerald-700">{currentStage.targetLabel}</span>
              </span>
            </div>

            <button
              type="button"
              onClick={() => setShowExplanationModal(true)}
              className="pointer-events-auto flex items-center gap-1.5 px-4 py-1.5 rounded-full font-extrabold text-xs uppercase tracking-wider bg-[#0284C7] hover:bg-[#0369A1] text-white shadow-md shadow-sky-600/30 transition-all cursor-pointer active:scale-95"
            >
              <BookOpen className="w-3.5 h-3.5 text-white shrink-0" />
              <span>EXPLANATION</span>
            </button>
          </header>

          {/* Minimalist Bottom Slider Dock */}
          <footer className="absolute bottom-2 sm:bottom-3 left-1/2 -translate-x-1/2 z-20 pointer-events-auto w-[92%] max-w-lg flex flex-col items-center">
            <div className="w-full bg-white/95 backdrop-blur-md border border-slate-200/90 shadow-lg rounded-full px-3 sm:px-4 py-1.5 flex flex-row items-center justify-between gap-2.5 sm:gap-3.5 select-none">
              <div className="flex items-center gap-1.5 shrink-0">
                <span className="text-[11px] sm:text-xs font-extrabold text-slate-700 whitespace-nowrap">
                  {currentStage.askLabel}:
                </span>
                <span className="font-mono text-xs sm:text-sm font-black text-[#0284C7] min-w-[4.5rem]">
                  {currentStage.id === 3
                    ? `${selectedValue.toFixed(1)} ${currentStage.unit}`
                    : `${selectedValue} ${currentStage.unit}`}
                </span>
              </div>

              <div className="flex items-center gap-1.5 flex-1 min-w-[110px]">
                <button
                  type="button"
                  onClick={() => {
                    challengeAudio.playClick();
                    const next = Math.max(
                      currentStage.sliderMin,
                      Number((selectedValue - currentStage.sliderStep).toFixed(1))
                    );
                    selectValue(next);
                  }}
                  className="w-6 h-6 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-700 font-black text-xs flex items-center justify-center cursor-pointer shrink-0"
                >
                  &minus;
                </button>
                <input
                  type="range"
                  min={currentStage.sliderMin}
                  max={currentStage.sliderMax}
                  step={currentStage.sliderStep}
                  value={selectedValue}
                  onChange={(e) => selectValue(parseFloat(e.target.value))}
                  className="w-full h-1.5 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-[#0284C7]"
                />
                <button
                  type="button"
                  onClick={() => {
                    challengeAudio.playClick();
                    const next = Math.min(
                      currentStage.sliderMax,
                      Number((selectedValue + currentStage.sliderStep).toFixed(1))
                    );
                    selectValue(next);
                  }}
                  className="w-6 h-6 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-700 font-black text-xs flex items-center justify-center cursor-pointer shrink-0"
                >
                  +
                </button>
              </div>

              <button
                type="button"
                disabled={isAnimating}
                onClick={() => {
                  challengeAudio.playClick();
                  submitAnswer();
                }}
                className="px-4 sm:px-5 py-1.5 rounded-full font-extrabold text-xs uppercase tracking-wider bg-[#0284C7] hover:bg-[#0369A1] disabled:opacity-60 text-white shadow-md shadow-sky-600/25 transition-all cursor-pointer active:scale-95 whitespace-nowrap shrink-0"
              >
                {isAnimating ? "RUNNING..." : "SUBMIT"}
              </button>
            </div>
          </footer>
        </>
      )}

      {/* ── MISSION FAILED MODAL ──────────────────────────────────────────── */}
      {showFailedModal && (
        <div className="absolute inset-0 z-50 pointer-events-auto flex items-center justify-center p-3 bg-slate-950/60 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-white rounded-3xl p-4 sm:p-6 shadow-2xl border border-rose-200 max-w-md w-full max-h-[92dvh] overflow-y-auto text-center space-y-3 sm:space-y-4">
            <div className="w-12 h-12 rounded-full bg-rose-100 text-rose-600 flex items-center justify-center mx-auto shadow-inner">
              <X className="w-7 h-7 stroke-[2.5]" />
            </div>

            <div className="space-y-1">
              <h2 className="text-lg sm:text-xl font-black text-slate-900">MISSION FAILED!</h2>
              <p className="text-xs text-slate-600 font-medium">
                {currentStage.id === 1
                  ? `At ${selectedValue} km/h, the car takes ${metrics.totalTime.toFixed(1)} s instead of 15.0 s.`
                  : `Your guess (${metrics.userGuessLabel}) did not match the true average speed.`}
              </p>
            </div>

            <div className="flex items-center justify-center gap-3 pt-1">
              <button
                type="button"
                onClick={retryStage}
                className="flex items-center gap-1.5 px-5 py-2 rounded-full font-extrabold text-xs uppercase tracking-wider bg-rose-600 hover:bg-rose-700 text-white shadow-md transition-all cursor-pointer active:scale-95"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Retry</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  useAverageSpeedStore.setState({ showFailedModal: false });
                  setShowExplanationModal(true);
                }}
                className="flex items-center gap-1.5 px-5 py-2 rounded-full font-extrabold text-xs uppercase tracking-wider bg-[#0284C7] hover:bg-[#0369A1] text-white shadow-md transition-all cursor-pointer active:scale-95"
              >
                <BookOpen className="w-3.5 h-3.5" />
                <span>Explanation</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── VICTORY MODAL ─────────────────────────────────────────────────── */}
      {showVictoryModal && (
        <div className="absolute inset-0 z-50 pointer-events-auto flex items-center justify-center p-3 bg-slate-950/60 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-white rounded-3xl p-4 sm:p-6 shadow-2xl border border-emerald-200 max-w-md w-full max-h-[92dvh] overflow-y-auto text-center space-y-3 sm:space-y-4">
            <div className="w-12 h-12 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto shadow-inner">
              <CheckCircle2 className="w-7 h-7" />
            </div>

            <div className="space-y-1">
              <h2 className="text-lg sm:text-xl font-black text-slate-900 flex items-center justify-center gap-1.5">
                <span>TARGET ACHIEVED!</span>
                <Sparkles className="w-5 h-5 text-amber-500 fill-amber-400" />
              </h2>
              <p className="text-xs text-slate-600 font-medium">
                Stage {currentStage.id}: {currentStage.title} completed!
              </p>
            </div>

            <div className="bg-slate-50 border border-slate-200 rounded-2xl p-3 text-xs space-y-1 text-left font-mono">
              <div className="flex items-center justify-between text-slate-700">
                <span className="font-bold font-sans">Total Distance / Time:</span>
                <span className="font-black text-slate-900">
                  {metrics.totalDistance} m / {metrics.totalTime.toFixed(1)} s
                </span>
              </div>
              <div className="flex items-center justify-between text-slate-700">
                <span className="font-bold font-sans">Result:</span>
                <span className="font-black text-emerald-700">{metrics.actualAvgSpeedLabel}</span>
              </div>
            </div>

            <div className="flex items-center justify-center gap-3 pt-1">
              {currentStageIdx < AVERAGE_SPEED_STAGES.length - 1 ? (
                <button
                  type="button"
                  onClick={nextStage}
                  className="px-6 py-2 rounded-full font-extrabold text-xs uppercase tracking-wider bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700 text-white shadow-md transition-all cursor-pointer active:scale-95"
                >
                  Next Stage &gt;
                </button>
              ) : (
                <button
                  type="button"
                  onClick={replayLab}
                  className="px-6 py-2 rounded-full font-extrabold text-xs uppercase tracking-wider bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700 text-white shadow-md transition-all cursor-pointer active:scale-95"
                >
                  Replay Lab &#8634;
                </button>
              )}

              <button
                type="button"
                onClick={() => {
                  useAverageSpeedStore.setState({ showVictoryModal: false });
                  setShowExplanationModal(true);
                }}
                className="flex items-center gap-1.5 px-5 py-2 rounded-full font-extrabold text-xs uppercase tracking-wider bg-[#0284C7] hover:bg-[#0369A1] text-white shadow-md transition-all cursor-pointer active:scale-95"
              >
                <BookOpen className="w-3.5 h-3.5" />
                <span>Explanation</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── EXPLANATION MODAL ─────────────────────────────────────────────── */}
      {showExplanationModal && (
        <div className="absolute inset-0 z-50 pointer-events-auto flex flex-col justify-between bg-white overflow-hidden">
          <div className="flex items-center justify-between px-4 py-2 border-b border-slate-200 bg-white shrink-0">
            <div>
              <h2 className="text-sm sm:text-base font-black text-slate-900 leading-tight">
                Stage {currentStage.id}: {currentStage.title} — Guide
              </h2>
              <p className="text-[10px] text-slate-500 font-medium">
                {currentStage.fixedLabel} &bull; Target: {currentStage.targetLabel}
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
            {currentStage.id === 1 && (
              <>
                {/* 1. Challenge Objective */}
                <div className="flex flex-col gap-2">
                  <div className="flex items-center gap-2 text-xs font-mono font-bold text-cyan-800 uppercase tracking-wider">
                    <Sparkles className="w-4 h-4 text-cyan-600" />
                    <span>CHALLENGE OBJECTIVE</span>
                  </div>
                  <div className="rounded-xl bg-white border border-slate-200 p-3.5 sm:p-4 shadow-sm space-y-1.5">
                    <div className="text-sm font-bold text-slate-900 leading-snug">
                      🎯 <span className="text-cyan-800 font-mono">Target:</span> Cross the 300 m finish gate in 15.0 s
                    </div>
                    <p className="text-xs text-slate-600">
                      Convert the required physics speed (m/s) into dashboard units (km/h) so the yellow car finishes in exactly 15.0 seconds.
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
                      <div className="text-[11px] font-bold uppercase text-cyan-800 font-mono">Steady Speed</div>
                      <div className="font-mono text-xs font-black text-slate-900 bg-slate-50 px-2.5 py-1.5 rounded-lg border border-slate-200">
                        v = Distance / Time
                      </div>
                      <p className="text-[11px] text-slate-600">Finds speed in m/s from distance and target time.</p>
                    </div>
                    <div className="rounded-xl bg-white border border-slate-200 p-3.5 flex flex-col gap-1.5 shadow-sm">
                      <div className="text-[11px] font-bold uppercase text-cyan-800 font-mono">Unit Conversion</div>
                      <div className="font-mono text-xs font-black text-slate-900 bg-slate-50 px-2.5 py-1.5 rounded-lg border border-slate-200">
                        v (km/h) = v (m/s) &times; 18/5
                      </div>
                      <p className="text-[11px] text-slate-600">Converts m/s into km/h (use 5/18 for km/h &rarr; m/s).</p>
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
                      <span className="font-bold text-slate-900 text-xs">Find Required Speed in m/s</span>
                    </div>
                    <div className="font-mono text-xs font-bold text-slate-900 bg-slate-50 px-3 py-1.5 rounded-lg border border-slate-200">
                      v = 300 m / 15 s = 20 m/s
                    </div>
                  </div>
                  <div className="rounded-xl bg-white border border-slate-200 p-3.5 shadow-sm space-y-1.5">
                    <div className="flex items-center gap-2">
                      <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 font-mono font-bold text-[10px]">STEP 2</span>
                      <span className="font-bold text-slate-900 text-xs">Convert m/s to km/h</span>
                    </div>
                    <div className="font-mono text-xs font-bold text-slate-900 bg-slate-50 px-3 py-1.5 rounded-lg border border-slate-200">
                      v = 20 &times; (18 / 5) = 72 km/h
                    </div>
                    <p className="text-[11px] text-slate-600">
                      Your current slider ({selectedValue} km/h = {((selectedValue * 5) / 18).toFixed(1)} m/s) takes {metrics.totalTime.toFixed(1)} s.
                    </p>
                  </div>
                </div>

                {/* 5. Physics Takeaway */}
                <div className="rounded-xl bg-emerald-50/90 border border-emerald-200 p-3.5 text-xs text-emerald-950 font-medium">
                  <div className="text-[11px] font-mono font-bold uppercase tracking-wider text-emerald-800 mb-1">
                    PHYSICS TAKEAWAY
                  </div>
                  Every <strong>5 m/s</strong> equals <strong>18 km/h</strong> (so 20 m/s = <strong>72 km/h</strong>). Always convert units before plugging numbers into kinematics equations!
                </div>
              </>
            )}

            {currentStage.id === 2 && (
              <>
                <div className="flex flex-col gap-2">
                  <div className="flex items-center gap-2 text-xs font-mono font-bold text-cyan-800 uppercase tracking-wider">
                    <Sparkles className="w-4 h-4 text-cyan-600" />
                    <span>CHALLENGE OBJECTIVE</span>
                  </div>
                  <div className="rounded-xl bg-white border border-slate-200 p-3.5 sm:p-4 shadow-sm space-y-1.5">
                    <div className="text-sm font-bold text-slate-900 leading-snug">
                      🎯 <span className="text-cyan-800 font-mono">Target:</span> Match the hill-climb car&apos;s true average speed
                    </div>
                    <p className="text-xs text-slate-600">
                      The yellow car climbs 120 m at 20 km/h and descends 120 m at 60 km/h. Set the orange car&apos;s steady speed so both tie at the 240 m finish gate.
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
                      <div className="text-[11px] font-bold uppercase text-cyan-800 font-mono">Definition</div>
                      <div className="font-mono text-xs font-black text-slate-900 bg-slate-50 px-2.5 py-1.5 rounded-lg border border-slate-200">
                        v_avg = Total Dist / Total Time
                      </div>
                      <p className="text-[11px] text-slate-600">Never average two speeds directly when leg durations differ.</p>
                    </div>
                    <div className="rounded-xl bg-white border border-slate-200 p-3.5 flex flex-col gap-1.5 shadow-sm">
                      <div className="text-[11px] font-bold uppercase text-cyan-800 font-mono">Equal-Distance Shortcut</div>
                      <div className="font-mono text-xs font-black text-slate-900 bg-slate-50 px-2.5 py-1.5 rounded-lg border border-slate-200">
                        v_avg = 2&middot;v₁&middot;v₂ / (v₁ + v₂)
                      </div>
                      <p className="text-[11px] text-slate-600">Harmonic mean applies whenever both legs cover equal distances.</p>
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
                      <span className="font-bold text-slate-900 text-xs">Compare Uphill vs. Downhill Time</span>
                    </div>
                    <div className="font-mono text-xs font-bold text-slate-900 bg-slate-50 px-3 py-1.5 rounded-lg border border-slate-200">
                      t_up = 21.6 s &nbsp;|&nbsp; t_down = 7.2 s &nbsp;|&nbsp; t_total = 28.8 s
                    </div>
                  </div>
                  <div className="rounded-xl bg-white border border-slate-200 p-3.5 shadow-sm space-y-1.5">
                    <div className="flex items-center gap-2">
                      <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 font-mono font-bold text-[10px]">STEP 2</span>
                      <span className="font-bold text-slate-900 text-xs">Apply Harmonic Mean</span>
                    </div>
                    <div className="font-mono text-xs font-bold text-slate-900 bg-slate-50 px-3 py-1.5 rounded-lg border border-slate-200">
                      v_avg = (2 &times; 20 &times; 60) / (20 + 60) = 2400 / 80 = 30 km/h
                    </div>
                    <p className="text-[11px] text-slate-600">Your current guess is {selectedValue} km/h.</p>
                  </div>
                </div>

                <div className="rounded-xl bg-emerald-50/90 border border-emerald-200 p-3.5 text-xs text-emerald-950 font-medium">
                  <div className="text-[11px] font-mono font-bold uppercase tracking-wider text-emerald-800 mb-1">
                    PHYSICS TAKEAWAY
                  </div>
                  Because you spend <strong>3&times; longer</strong> climbing slowly at 20 km/h than descending at 60 km/h, the true average speed is <strong>30 km/h</strong> (lower than 40 km/h!).
                </div>
              </>
            )}

            {currentStage.id === 3 && (
              <>
                <div className="flex flex-col gap-2">
                  <div className="flex items-center gap-2 text-xs font-mono font-bold text-cyan-800 uppercase tracking-wider">
                    <Sparkles className="w-4 h-4 text-cyan-600" />
                    <span>CHALLENGE OBJECTIVE</span>
                  </div>
                  <div className="rounded-xl bg-white border border-slate-200 p-3.5 sm:p-4 shadow-sm space-y-1.5">
                    <div className="text-sm font-bold text-slate-900 leading-snug">
                      🎯 <span className="text-cyan-800 font-mono">Target:</span> Find overall average speed including the 6 s tea break
                    </div>
                    <p className="text-xs text-slate-600">
                      Drive 180 m at 15 m/s, pause 6 s at the tea stall, then drive 180 m at 10 m/s. Set the orange car&apos;s steady speed to tie at 360 m.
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
                      <div className="text-[11px] font-bold uppercase text-cyan-800 font-mono">Overall Average Speed</div>
                      <div className="font-mono text-xs font-black text-slate-900 bg-slate-50 px-2.5 py-1.5 rounded-lg border border-slate-200">
                        v_avg = (d₁ + d₂) / (t₁ + t_stop + t₂)
                      </div>
                      <p className="text-[11px] text-slate-600">Rest stops always count inside Total Time.</p>
                    </div>
                    <div className="rounded-xl bg-white border border-slate-200 p-3.5 flex flex-col gap-1.5 shadow-sm">
                      <div className="text-[11px] font-bold uppercase text-cyan-800 font-mono">Leg Time</div>
                      <div className="font-mono text-xs font-black text-slate-900 bg-slate-50 px-2.5 py-1.5 rounded-lg border border-slate-200">
                        t = Distance / Speed
                      </div>
                      <p className="text-[11px] text-slate-600">Compute each driving leg&apos;s time separately.</p>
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
                      <span className="font-bold text-slate-900 text-xs">Find Total Distance &amp; Total Time</span>
                    </div>
                    <div className="font-mono text-xs font-bold text-slate-900 bg-slate-50 px-3 py-1.5 rounded-lg border border-slate-200">
                      d_total = 180 + 180 = 360 m &nbsp;|&nbsp; t_total = 12 + 6 + 18 = 36 s
                    </div>
                  </div>
                  <div className="rounded-xl bg-white border border-slate-200 p-3.5 shadow-sm space-y-1.5">
                    <div className="flex items-center gap-2">
                      <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 font-mono font-bold text-[10px]">STEP 2</span>
                      <span className="font-bold text-slate-900 text-xs">Divide Total Distance by Total Time</span>
                    </div>
                    <div className="font-mono text-xs font-bold text-slate-900 bg-slate-50 px-3 py-1.5 rounded-lg border border-slate-200">
                      v_avg = 360 m / 36 s = 10.0 m/s
                    </div>
                    <p className="text-[11px] text-slate-600">Your current guess is {selectedValue.toFixed(1)} m/s.</p>
                  </div>
                </div>

                <div className="rounded-xl bg-emerald-50/90 border border-emerald-200 p-3.5 text-xs text-emerald-950 font-medium">
                  <div className="text-[11px] font-mono font-bold uppercase tracking-wider text-emerald-800 mb-1">
                    PHYSICS TAKEAWAY
                  </div>
                  Even when parked at the tea stall (0 m covered), the clock keeps running — pulling the overall average speed down to <strong>10.0 m/s</strong>.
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
    </div>
  );
}
