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
  usePathShortcutStore,
  PATH_SHORTCUT_STAGES,
  computePathMetrics,
} from "@/three/challenges/physics/rest-motion-distance-displacement/PathShortcutStore";
import { challengeAudio } from "@/lib/audio/challengeAudio";
import { exitSimulation } from "@/lib/mobileBridge";

function StageDiagramSVG({ stageId }: { stageId: number }) {
  if (stageId === 1) {
    return (
      <svg viewBox="0 0 360 110" className="w-full max-w-md mx-auto bg-white rounded-xl border border-slate-200 p-2">
        <line x1="30" y1="75" x2="330" y2="75" stroke="#E2E8F0" strokeWidth="2" />
        {/* Forward 40m East */}
        <line x1="40" y1="62" x2="300" y2="62" stroke="#F97316" strokeWidth="3.5" strokeLinecap="round" />
        {/* Turn & Return 15m West */}
        <line x1="300" y1="75" x2="202" y2="75" stroke="#F97316" strokeWidth="3.5" strokeLinecap="round" />
        {/* Cyan Displacement Arrow */}
        <line x1="40" y1="36" x2="196" y2="36" stroke="#0284C7" strokeWidth="4" strokeLinecap="round" />
        <polygon points="202,36 192,30 192,42" fill="#0284C7" />
        {/* Markers */}
        <circle cx="40" cy="68" r="5" fill="#10B981" />
        <circle cx="300" cy="68" r="4" fill="#F97316" />
        <circle cx="202" cy="75" r="5" fill="#0284C7" />
        <text x="40" y="96" fontSize="10" fontWeight="bold" fill="#065F46" textAnchor="middle">Start (0m)</text>
        <text x="300" y="96" fontSize="10" fontWeight="bold" fill="#C2410C" textAnchor="middle">40m Turn</text>
        <text x="202" y="96" fontSize="10" fontWeight="bold" fill="#0369A1" textAnchor="middle">Finish (25m)</text>
        <text x="121" y="25" fontSize="10" fontWeight="bold" fill="#0284C7" textAnchor="middle">Displacement = 25m East</text>
      </svg>
    );
  }
  if (stageId === 2) {
    return (
      <svg viewBox="0 0 320 150" className="w-full max-w-sm mx-auto bg-white rounded-xl border border-slate-200 p-2">
        {/* Right-angle legs */}
        <line x1="60" y1="120" x2="200" y2="120" stroke="#F97316" strokeWidth="3.5" strokeLinecap="round" />
        <line x1="200" y1="120" x2="200" y2="30" stroke="#F97316" strokeWidth="3.5" strokeLinecap="round" />
        {/* 90 deg marker */}
        <polyline points="188,120 188,108 200,108" fill="none" stroke="#94A3B8" strokeWidth="1.5" />
        {/* Hypotenuse Displacement */}
        <line x1="60" y1="120" x2="195" y2="34" stroke="#0284C7" strokeWidth="4" strokeLinecap="round" />
        <polygon points="200,30 189,31 196,41" fill="#0284C7" />
        <circle cx="60" cy="120" r="5" fill="#10B981" />
        <circle cx="200" cy="30" r="5" fill="#0284C7" />
        <text x="130" y="138" fontSize="10" fontWeight="bold" fill="#C2410C" textAnchor="middle">30 m East</text>
        <text x="242" y="78" fontSize="10" fontWeight="bold" fill="#C2410C" textAnchor="middle">40 m North</text>
        <text x="108" y="64" fontSize="10" fontWeight="bold" fill="#0284C7" textAnchor="middle" transform="rotate(-33 108 64)">Disp = 50 m</text>
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 320 140" className="w-full max-w-sm mx-auto bg-white rounded-xl border border-slate-200 p-2">
      <circle cx="160" cy="70" r="48" fill="none" stroke="#E2E8F0" strokeWidth="3" />
      {/* Top half arc (0.5 lap = 220m) */}
      <path d="M 208 70 A 48 48 0 0 0 112 70" fill="none" stroke="#F97316" strokeWidth="4" strokeLinecap="round" />
      {/* Diameter Displacement */}
      <line x1="208" y1="70" x2="118" y2="70" stroke="#0284C7" strokeWidth="4" strokeLinecap="round" />
      <polygon points="112,70 122,64 122,76" fill="#0284C7" />
      <circle cx="208" cy="70" r="5" fill="#10B981" />
      <circle cx="112" cy="70" r="5" fill="#0284C7" />
      <text x="160" y="14" fontSize="10" fontWeight="bold" fill="#C2410C" textAnchor="middle">Half Lap Arc = 220 m</text>
      <text x="160" y="90" fontSize="10" fontWeight="bold" fill="#0284C7" textAnchor="middle">Diameter = 2R = 140 m</text>
      <text x="234" y="74" fontSize="10" fontWeight="bold" fill="#065F46">Start</text>
      <text x="82" y="74" fontSize="10" fontWeight="bold" fill="#0369A1" textAnchor="end">Finish</text>
    </svg>
  );
}

export function PathShortcutControls({ config: _config }: { config?: any }) {
  const router = useRouter();
  const introStep = usePathShortcutStore((s) => s.introStep);
  const currentStageIdx = usePathShortcutStore((s) => s.currentStageIdx);
  const selectedValue = usePathShortcutStore((s) => s.selectedValue);
  const isAnimating = usePathShortcutStore((s) => s.isAnimating);
  const showVictoryModal = usePathShortcutStore((s) => s.showVictoryModal);
  const showFailedModal = usePathShortcutStore((s) => s.showFailedModal);
  const showExplanationModal = usePathShortcutStore((s) => s.showExplanationModal);

  const setIntroStep = usePathShortcutStore((s) => s.setIntroStep);
  const selectOption = usePathShortcutStore((s) => s.selectOption);
  const submitAnswer = usePathShortcutStore((s) => s.submitAnswer);
  const nextStage = usePathShortcutStore((s) => s.nextStage);
  const retryStage = usePathShortcutStore((s) => s.retryStage);
  const replayLab = usePathShortcutStore((s) => s.replayLab);
  const setShowExplanationModal = usePathShortcutStore((s) => s.setShowExplanationModal);

  const currentStage = PATH_SHORTCUT_STAGES[currentStageIdx];
  const metrics = computePathMetrics(currentStageIdx, selectedValue);

  const handleExit = () => {
    if (!exitSimulation()) {
      router.push("/physics/kinematics/rest-motion-distance-displacement");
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
              Path vs. Shortcut
            </p>
            <p className="text-2xl xs:text-3xl sm:text-5xl max-lg:landscape:text-xl font-black text-slate-900 leading-snug max-lg:landscape:leading-tight max-w-4xl px-2">
              <span className="text-[#0284C7] mr-2 sm:mr-3 inline text-base xs:text-xl sm:text-3xl max-lg:landscape:text-base font-black">
                MISSION:
              </span>
              Set the Total Distance so the rover reaches the exact target Displacement!
            </p>

            <div className="my-1 sm:my-2 max-lg:landscape:my-0.5 max-w-xs sm:max-w-sm w-full flex items-center justify-center">
              <img
                src="https://topcoaching.b-cdn.net/Physics/Kinematics/Rest%2C%20Motion%2C%20Distance%20%26%20Displacement/simulations/simulation%201/mission.webp"
                alt="Path vs Shortcut Mission"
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
                Compare the orange path trail with the cyan straight shortcut arrow.
              </p>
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
                    Read the turn path and target Displacement.
                  </p>
                </div>
                <div className="w-full h-11 rounded-xl bg-sky-50/80 border border-sky-200/80 flex items-center justify-center px-2.5">
                  <span className="font-mono text-[11px] font-bold text-sky-800 whitespace-nowrap">
                    STAGE 1/3 &bull; Disp = 25m
                  </span>
                </div>
              </div>

              <div className="bg-white/95 rounded-2xl p-3.5 sm:p-4 shadow-sm border border-slate-200 flex flex-col justify-between gap-2.5">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <div className="w-6 h-6 rounded-md bg-[#0284C7] text-white flex items-center justify-center font-black text-xs shrink-0">
                      2
                    </div>
                    <h3 className="font-extrabold text-sm text-slate-900">Set Total Distance</h3>
                  </div>
                  <p className="text-xs text-slate-600 leading-snug">
                    Slide to set the full distance traveled.
                  </p>
                </div>
                <div className="w-full h-11 rounded-xl bg-sky-50/80 border border-sky-200/80 flex flex-col justify-center px-3 gap-1.5">
                  <div className="flex justify-between text-[10px] font-mono font-bold text-sky-800">
                    <span>Total Dist</span>
                    <span>55 m</span>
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
                    Compare both lines and hit Submit.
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
              <strong>Tip:</strong> Orange = full path (<strong>Distance</strong>) &bull; Cyan = straight shortcut (<strong>Displacement</strong>).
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
              <span className="text-slate-300 hidden sm:inline">•</span>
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

          {/* Minimalist Bottom Slider Input Dock */}
          <footer className="absolute bottom-2 sm:bottom-3 left-1/2 -translate-x-1/2 z-20 pointer-events-auto w-[92%] max-w-lg flex flex-col items-center">
            <div className="w-full bg-white/95 backdrop-blur-md border border-slate-200/90 shadow-lg rounded-full px-3 sm:px-4 py-1.5 flex flex-row items-center justify-between gap-2.5 sm:gap-3.5 select-none">
              <div className="flex items-center gap-1.5 shrink-0">
                <span className="text-[11px] sm:text-xs font-extrabold text-slate-700 whitespace-nowrap">
                  {currentStage.askLabel}:
                </span>
                <span className="font-mono text-xs sm:text-sm font-black text-[#0284C7] min-w-[3.5rem]">
                  {currentStage.id === 3
                    ? `${selectedValue.toFixed(2)} ${currentStage.unit}`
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
                      Number((selectedValue - currentStage.sliderStep).toFixed(2))
                    );
                    selectOption(next);
                  }}
                  className="w-6 h-6 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-700 font-black text-xs flex items-center justify-center cursor-pointer shrink-0"
                >
                  −
                </button>
                <input
                  type="range"
                  min={currentStage.sliderMin}
                  max={currentStage.sliderMax}
                  step={currentStage.sliderStep}
                  value={selectedValue}
                  onChange={(e) => selectOption(parseFloat(e.target.value))}
                  className="w-full h-1.5 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-[#0284C7]"
                />
                <button
                  type="button"
                  onClick={() => {
                    challengeAudio.playClick();
                    const next = Math.min(
                      currentStage.sliderMax,
                      Number((selectedValue + currentStage.sliderStep).toFixed(2))
                    );
                    selectOption(next);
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
            <div className="w-14 h-14 rounded-full bg-rose-100 text-rose-600 flex items-center justify-center mx-auto shadow-inner">
              <X className="w-8 h-8 stroke-[2.5]" />
            </div>

            <div className="space-y-1">
              <h2 className="text-xl sm:text-2xl font-black text-slate-900">MISSION FAILED!</h2>
              <p className="text-xs sm:text-sm text-slate-600 font-medium">
                Your path did not match the stage target.
              </p>
            </div>

            <div className="bg-slate-50 border border-slate-200 rounded-2xl p-3 text-xs space-y-1.5 text-left font-mono">
              <div className="flex items-center justify-between text-slate-700">
                <span className="font-bold font-sans">Your Distance / Disp:</span>
                <span className="font-black text-rose-600">
                  {metrics.distance.toFixed(1)} m / {metrics.displacement.toFixed(1)} m
                </span>
              </div>
              <div className="flex items-center justify-between text-slate-700">
                <span className="font-bold font-sans">Target Distance / Disp:</span>
                <span className="font-black text-emerald-600">
                  {currentStage.targetDistance.toFixed(1)} m / {currentStage.targetDisplacement.toFixed(1)} m
                </span>
              </div>
            </div>

            <div className="flex items-center justify-center gap-3 pt-2">
              <button
                type="button"
                onClick={retryStage}
                className="flex items-center gap-1.5 px-6 py-2.5 rounded-full font-extrabold text-xs uppercase tracking-wider bg-rose-600 hover:bg-rose-700 text-white shadow-md transition-all cursor-pointer active:scale-95"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Retry</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  usePathShortcutStore.setState({ showFailedModal: false });
                  setShowExplanationModal(true);
                }}
                className="flex items-center gap-1.5 px-5 py-2.5 rounded-full font-extrabold text-xs uppercase tracking-wider bg-[#0284C7] hover:bg-[#0369A1] text-white shadow-md transition-all cursor-pointer active:scale-95"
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
            <div className="w-14 h-14 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto shadow-inner">
              <CheckCircle2 className="w-8 h-8" />
            </div>

            <div className="space-y-1">
              <h2 className="text-xl sm:text-2xl font-black text-slate-900 flex items-center justify-center gap-1.5">
                <span>TARGET ACHIEVED!</span>
                <Sparkles className="w-5 h-5 text-amber-500 fill-amber-400" />
              </h2>
              <p className="text-xs sm:text-sm text-slate-600 font-medium">
                Stage {currentStage.id}: {currentStage.title} completed!
              </p>
            </div>

            <div className="bg-slate-50 border border-slate-200 rounded-2xl p-3 text-xs space-y-1.5 text-left font-mono">
              <div className="flex items-center justify-between text-slate-700">
                <span className="font-bold font-sans">Total Distance (Orange):</span>
                <span className="font-black text-orange-600">{metrics.distance.toFixed(1)} m</span>
              </div>
              <div className="flex items-center justify-between text-slate-700">
                <span className="font-bold font-sans">Displacement (Cyan):</span>
                <span className="font-black text-sky-700">{metrics.displacement.toFixed(1)} m</span>
              </div>
            </div>

            <div className="flex items-center justify-center gap-3 pt-2">
              {currentStageIdx < PATH_SHORTCUT_STAGES.length - 1 ? (
                <button
                  type="button"
                  onClick={nextStage}
                  className="px-6 py-2.5 rounded-full font-extrabold text-xs uppercase tracking-wider bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700 text-white shadow-md transition-all cursor-pointer active:scale-95"
                >
                  Next Stage &gt;
                </button>
              ) : (
                <button
                  type="button"
                  onClick={replayLab}
                  className="px-6 py-2.5 rounded-full font-extrabold text-xs uppercase tracking-wider bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700 text-white shadow-md transition-all cursor-pointer active:scale-95"
                >
                  Replay Lab ↺
                </button>
              )}

              <button
                type="button"
                onClick={() => {
                  usePathShortcutStore.setState({ showVictoryModal: false });
                  setShowExplanationModal(true);
                }}
                className="flex items-center gap-1.5 px-5 py-2.5 rounded-full font-extrabold text-xs uppercase tracking-wider bg-[#0284C7] hover:bg-[#0369A1] text-white shadow-md transition-all cursor-pointer active:scale-95"
              >
                <BookOpen className="w-3.5 h-3.5" />
                <span>Explanation</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── FULL-SCREEN EXPLANATION MODAL ─────────────────────────────────── */}
      {showExplanationModal && (
        <div className="absolute inset-0 z-50 pointer-events-auto flex flex-col justify-between bg-white overflow-hidden">
          <div className="flex items-center justify-between px-4 py-2 border-b border-slate-200 bg-white shrink-0">
            <div>
              <h2 className="text-sm sm:text-base font-black text-slate-900 leading-tight">
                Stage {currentStage.id}: {currentStage.title} — Guide
              </h2>
              <p className="text-[10px] text-slate-500 font-medium">
                {currentStage.fixedLabel} • Target: {currentStage.targetLabel}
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
                      🎯 <span className="text-cyan-800 font-mono">Target:</span> End at Displacement = 25 m East
                    </div>
                    <p className="text-xs text-slate-600">
                      Drive 40 m East, then turn West. Set the Total Distance (including the 40 m East leg) so the car finishes 25 m East of Start.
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
                      <div className="text-[11px] font-bold uppercase text-cyan-800 font-mono">Total Distance (Scalar)</div>
                      <div className="font-mono text-xs font-black text-slate-900 bg-slate-50 px-2.5 py-1.5 rounded-lg border border-slate-200">
                        Distance = d_east + d_west
                      </div>
                      <p className="text-[11px] text-slate-600">Every step adds up regardless of direction.</p>
                    </div>
                    <div className="rounded-xl bg-white border border-slate-200 p-3.5 flex flex-col gap-1.5 shadow-sm">
                      <div className="text-[11px] font-bold uppercase text-cyan-800 font-mono">Net Displacement (Vector)</div>
                      <div className="font-mono text-xs font-black text-slate-900 bg-slate-50 px-2.5 py-1.5 rounded-lg border border-slate-200">
                        &Delta;x = (+d_east) &minus; d_west
                      </div>
                      <p className="text-[11px] text-slate-600">Opposite directions cancel out from Start.</p>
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
                      <span className="font-bold text-slate-900 text-xs">Find the Westward Return Leg</span>
                    </div>
                    <div className="font-mono text-xs font-bold text-slate-900 bg-slate-50 px-3 py-1.5 rounded-lg border border-slate-200">
                      40 &minus; d_west = 25 &nbsp;&rArr;&nbsp; d_west = 15 m West
                    </div>
                  </div>
                  <div className="rounded-xl bg-white border border-slate-200 p-3.5 shadow-sm space-y-1.5">
                    <div className="flex items-center gap-2">
                      <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 font-mono font-bold text-[10px]">STEP 2</span>
                      <span className="font-bold text-slate-900 text-xs">Add Both Legs for Total Distance</span>
                    </div>
                    <div className="font-mono text-xs font-bold text-slate-900 bg-slate-50 px-3 py-1.5 rounded-lg border border-slate-200">
                      Total Distance = 40 m + 15 m = 55 m
                    </div>
                  </div>
                </div>

                {/* 5. Physics Takeaway */}
                <div className="rounded-xl bg-emerald-50/90 border border-emerald-200 p-3.5 text-xs text-emerald-950 font-medium">
                  <div className="text-[11px] font-mono font-bold uppercase tracking-wider text-emerald-800 mb-1">
                    PHYSICS TAKEAWAY
                  </div>
                  Set Total Distance to <strong>55 m</strong>. Whenever an object reverses direction, <strong>Distance &gt; |Displacement|</strong>.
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
                      🎯 <span className="text-cyan-800 font-mono">Target:</span> Achieve straight Displacement = 50 m
                    </div>
                    <p className="text-xs text-slate-600">
                      Drive 30 m East, then turn North. Set the Total Distance so the straight-line shortcut from Start is 50 m.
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
                      <div className="text-[11px] font-bold uppercase text-cyan-800 font-mono">Total Distance</div>
                      <div className="font-mono text-xs font-black text-slate-900 bg-slate-50 px-2.5 py-1.5 rounded-lg border border-slate-200">
                        Distance = d_east + d_north
                      </div>
                      <p className="text-[11px] text-slate-600">Sum of both perpendicular road legs.</p>
                    </div>
                    <div className="rounded-xl bg-white border border-slate-200 p-3.5 flex flex-col gap-1.5 shadow-sm">
                      <div className="text-[11px] font-bold uppercase text-cyan-800 font-mono">2D Displacement (Pythagoras)</div>
                      <div className="font-mono text-xs font-black text-slate-900 bg-slate-50 px-2.5 py-1.5 rounded-lg border border-slate-200">
                        Disp = &radic;(d_east&sup2; + d_north&sup2;)
                      </div>
                      <p className="text-[11px] text-slate-600">Straight hypotenuse between Start and Finish.</p>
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
                      <span className="font-bold text-slate-900 text-xs">Solve for North Leg via Pythagoras</span>
                    </div>
                    <div className="font-mono text-xs font-bold text-slate-900 bg-slate-50 px-3 py-1.5 rounded-lg border border-slate-200">
                      30&sup2; + d_north&sup2; = 50&sup2; &nbsp;&rArr;&nbsp; d_north = &radic;(2500 &minus; 900) = 40 m
                    </div>
                  </div>
                  <div className="rounded-xl bg-white border border-slate-200 p-3.5 shadow-sm space-y-1.5">
                    <div className="flex items-center gap-2">
                      <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 font-mono font-bold text-[10px]">STEP 2</span>
                      <span className="font-bold text-slate-900 text-xs">Calculate Total Distance</span>
                    </div>
                    <div className="font-mono text-xs font-bold text-slate-900 bg-slate-50 px-3 py-1.5 rounded-lg border border-slate-200">
                      Total Distance = 30 m + 40 m = 70 m
                    </div>
                  </div>
                </div>

                <div className="rounded-xl bg-emerald-50/90 border border-emerald-200 p-3.5 text-xs text-emerald-950 font-medium">
                  <div className="text-[11px] font-mono font-bold uppercase tracking-wider text-emerald-800 mb-1">
                    PHYSICS TAKEAWAY
                  </div>
                  Set Total Distance to <strong>70 m</strong> (classic 3-4-5 right triangle: 30 m East + 40 m North = 50 m shortcut).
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
                      🎯 <span className="text-cyan-800 font-mono">Target:</span> Distance = 220 m &amp; Displacement = 140 m
                    </div>
                    <p className="text-xs text-slate-600">
                      On a circular track of radius R = 70 m, set the Total Distance to reach directly across the circle from Start.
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
                      <div className="text-[11px] font-bold uppercase text-cyan-800 font-mono">Circumference</div>
                      <div className="font-mono text-xs font-black text-slate-900 bg-slate-50 px-2.5 py-1.5 rounded-lg border border-slate-200">
                        C = 2&pi;R = 440 m
                      </div>
                      <p className="text-[11px] text-slate-600">Full loop distance using &pi; = 22/7 and R = 70 m.</p>
                    </div>
                    <div className="rounded-xl bg-white border border-slate-200 p-3.5 flex flex-col gap-1.5 shadow-sm">
                      <div className="text-[11px] font-bold uppercase text-cyan-800 font-mono">Half-Lap Displacement</div>
                      <div className="font-mono text-xs font-black text-slate-900 bg-slate-50 px-2.5 py-1.5 rounded-lg border border-slate-200">
                        Diameter = 2R = 140 m
                      </div>
                      <p className="text-[11px] text-slate-600">Maximum straight-line separation across the circle.</p>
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
                      <span className="font-bold text-slate-900 text-xs">Half-Circle Arc Distance</span>
                    </div>
                    <div className="font-mono text-xs font-bold text-slate-900 bg-slate-50 px-3 py-1.5 rounded-lg border border-slate-200">
                      Distance = &pi;R = (22/7) &times; 70 = 220 m
                    </div>
                  </div>
                  <div className="rounded-xl bg-white border border-slate-200 p-3.5 shadow-sm space-y-1.5">
                    <div className="flex items-center gap-2">
                      <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 font-mono font-bold text-[10px]">STEP 2</span>
                      <span className="font-bold text-slate-900 text-xs">Verify Straight Diameter</span>
                    </div>
                    <div className="font-mono text-xs font-bold text-slate-900 bg-slate-50 px-3 py-1.5 rounded-lg border border-slate-200">
                      Displacement = 2R = 2 &times; 70 = 140 m
                    </div>
                  </div>
                </div>

                <div className="rounded-xl bg-emerald-50/90 border border-emerald-200 p-3.5 text-xs text-emerald-950 font-medium">
                  <div className="text-[11px] font-mono font-bold uppercase tracking-wider text-emerald-800 mb-1">
                    PHYSICS TAKEAWAY
                  </div>
                  Set Total Distance to <strong>220 m</strong> (0.5 lap). A full lap (440 m) returns to Start and makes Displacement = <strong>0 m</strong>!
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
