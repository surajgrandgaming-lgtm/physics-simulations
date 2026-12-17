"use client";

import { create } from "zustand";

export interface ThreeAcceleratorsStageConfig {
  id: number;
  title: string;
  fixedLabel: string;
  targetLabel: string;
  askLabel: string;
  unit: string;
  sliderMin: number;
  sliderMax: number;
  sliderStep: number;
  defaultValue: number;
  correctValue: number;
  durationSec: number;
}

export const THREE_ACCELERATORS_STAGES: ThreeAcceleratorsStageConfig[] = [
  {
    id: 1,
    title: "Gas Pedal: Highway Merge",
    fixedLabel: "u = 5 m/s • Δt = 5 s",
    targetLabel: "v = 20 m/s",
    askLabel: "Acceleration (a)",
    unit: "m/s²",
    sliderMin: 1.0,
    sliderMax: 6.0,
    sliderStep: 0.5,
    defaultValue: 2.0,
    correctValue: 3.0,
    durationSec: 5.0,
  },
  {
    id: 2,
    title: "Negative Acceleration Trap",
    fixedLabel: "v₁ = -4 m/s • Δt = 4 s",
    targetLabel: "v₂ = -16 m/s",
    askLabel: "Acceleration (a)",
    unit: "m/s²",
    sliderMin: -5.0,
    sliderMax: 2.0,
    sliderStep: 0.5,
    defaultValue: -1.0,
    correctValue: -3.0,
    durationSec: 4.0,
  },
  {
    id: 3,
    title: "Steering Wheel: Exit Ramp",
    fixedLabel: "Curve Radius R = 40 m",
    targetLabel: "a_c = 2.5 m/s²",
    askLabel: "Car Speed (v)",
    unit: "m/s",
    sliderMin: 4,
    sliderMax: 16,
    sliderStep: 1,
    defaultValue: 6,
    correctValue: 10,
    durationSec: 5.0,
  },
];

export interface ThreeAcceleratorsMetrics {
  initialVel: number;
  finalVel: number;
  accel: number;
  centripetalAccel: number;
  displacement: number;
  isSpeedingUp: boolean;
  isCorrect: boolean;
  summaryLabel: string;
}

export function computeThreeAcceleratorsMetrics(
  stageIdx: number,
  selectedValue: number,
  tFrac: number = 1
): ThreeAcceleratorsMetrics {
  const stage = THREE_ACCELERATORS_STAGES[stageIdx] ?? THREE_ACCELERATORS_STAGES[0];
  const t = Math.max(0, Math.min(1, tFrac)) * stage.durationSec;

  if (stageIdx === 0) {
    // Stage 1: u = 5 m/s, Δt = 5 s, target v = 20 m/s -> a = 3.0 m/s²
    const u = 5;
    const a = selectedValue;
    const v = u + a * t;
    const s = u * t + 0.5 * a * t * t;
    const vFinal = u + a * stage.durationSec;
    return {
      initialVel: u,
      finalVel: v,
      accel: a,
      centripetalAccel: 0,
      displacement: s,
      isSpeedingUp: v * a > 0,
      isCorrect: Math.abs(selectedValue - stage.correctValue) < 0.05,
      summaryLabel: `v(5s) = ${vFinal.toFixed(1)} m/s`,
    };
  }

  if (stageIdx === 1) {
    // Stage 2: v1 = -4 m/s, Δt = 4 s, target v2 = -16 m/s -> a = -3.0 m/s²
    const u = -4;
    const a = selectedValue;
    const v = u + a * t;
    const s = u * t + 0.5 * a * t * t;
    const vFinal = u + a * stage.durationSec;
    return {
      initialVel: u,
      finalVel: v,
      accel: a,
      centripetalAccel: 0,
      displacement: s,
      isSpeedingUp: v * a > 0,
      isCorrect: Math.abs(selectedValue - stage.correctValue) < 0.05,
      summaryLabel: `v(4s) = ${vFinal.toFixed(1)} m/s`,
    };
  }

  // Stage 3: R = 40 m, target a_c = 2.5 m/s² -> v = 10 m/s
  const R = 40;
  const v = selectedValue;
  const ac = (v * v) / R;
  return {
    initialVel: v,
    finalVel: v,
    accel: ac,
    centripetalAccel: ac,
    displacement: v * t,
    isSpeedingUp: false,
    isCorrect: Math.abs(selectedValue - stage.correctValue) < 0.05,
    summaryLabel: `a_c = ${ac.toFixed(2)} m/s²`,
  };
}

interface ThreeAcceleratorsState {
  introStep: "mission" | "instructions" | "playing";
  currentStageIdx: number;
  selectedValue: number;
  simTime: number;
  isAnimating: boolean;
  hasSubmitted: boolean;
  finishWaitTime: number;
  showVictoryModal: boolean;
  showFailedModal: boolean;
  showExplanationModal: boolean;
  retryCount: number;

  setIntroStep: (step: "mission" | "instructions" | "playing") => void;
  selectValue: (val: number) => void;
  setSimTime: (t: number) => void;
  setFinishWaitTime: (t: number) => void;
  completeRunWithModal: () => void;
  setIsAnimating: (anim: boolean) => void;
  submitAnswer: () => void;
  nextStage: () => void;
  retryStage: () => void;
  replayLab: () => void;
  setShowExplanationModal: (open: boolean) => void;
}

export const useThreeAcceleratorsStore = create<ThreeAcceleratorsState>((set, get) => ({
  introStep: "mission",
  currentStageIdx: 0,
  selectedValue: THREE_ACCELERATORS_STAGES[0].defaultValue,
  simTime: 0,
  isAnimating: false,
  hasSubmitted: false,
  finishWaitTime: 0,
  showVictoryModal: false,
  showFailedModal: false,
  showExplanationModal: false,
  retryCount: 0,

  setIntroStep: (step) =>
    set({
      introStep: step,
      simTime: 0,
      isAnimating: false,
      hasSubmitted: false,
      finishWaitTime: 0,
    }),

  selectValue: (val) =>
    set({
      selectedValue: val,
      simTime: 0,
      isAnimating: false,
      hasSubmitted: false,
      finishWaitTime: 0,
      showVictoryModal: false,
      showFailedModal: false,
    }),

  setSimTime: (t) => set({ simTime: t }),
  setFinishWaitTime: (t) => set({ finishWaitTime: t }),
  setIsAnimating: (anim) => set({ isAnimating: anim }),

  completeRunWithModal: () => {
    const { currentStageIdx, selectedValue } = get();
    const metrics = computeThreeAcceleratorsMetrics(currentStageIdx, selectedValue, 1);
    set({
      isAnimating: false,
      showVictoryModal: metrics.isCorrect,
      showFailedModal: !metrics.isCorrect,
    });
  },

  submitAnswer: () => {
    set({
      simTime: 0,
      finishWaitTime: 0,
      isAnimating: true,
      hasSubmitted: true,
      showVictoryModal: false,
      showFailedModal: false,
    });
  },

  nextStage: () => {
    const nextIdx = Math.min(THREE_ACCELERATORS_STAGES.length - 1, get().currentStageIdx + 1);
    set({
      currentStageIdx: nextIdx,
      selectedValue: THREE_ACCELERATORS_STAGES[nextIdx].defaultValue,
      simTime: 0,
      finishWaitTime: 0,
      isAnimating: false,
      hasSubmitted: false,
      showVictoryModal: false,
      showFailedModal: false,
      showExplanationModal: false,
    });
  },

  retryStage: () => {
    set((s) => ({
      simTime: 0,
      finishWaitTime: 0,
      isAnimating: false,
      hasSubmitted: false,
      showVictoryModal: false,
      showFailedModal: false,
      showExplanationModal: false,
      retryCount: s.retryCount + 1,
    }));
  },

  replayLab: () => {
    set({
      currentStageIdx: 0,
      selectedValue: THREE_ACCELERATORS_STAGES[0].defaultValue,
      simTime: 0,
      finishWaitTime: 0,
      isAnimating: false,
      hasSubmitted: false,
      showVictoryModal: false,
      showFailedModal: false,
      showExplanationModal: false,
    });
  },

  setShowExplanationModal: (open) => set({ showExplanationModal: open }),
}));
