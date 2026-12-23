"use client";

import { create } from "zustand";

export interface VariableForceStageConfig {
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

export const VARIABLE_FORCE_STAGES: VariableForceStageConfig[] = [
  {
    id: 1,
    title: "Variable-Thrust Rocket",
    fixedLabel: "v₀ = 0 • a(t) = 6t • t = 2.0 s",
    targetLabel: "Predict Altitude h",
    askLabel: "Target Altitude (h)",
    unit: "m",
    sliderMin: 4,
    sliderMax: 24,
    sliderStep: 2,
    defaultValue: 12,
    correctValue: 8,
    durationSec: 2.0,
  },
  {
    id: 2,
    title: "Motorboat Water Drag",
    fixedLabel: "v₀ = 20 m/s • a(v) = -0.5v",
    targetLabel: "Place Dock at Stop",
    askLabel: "Dock Distance (x)",
    unit: "m",
    sliderMin: 20,
    sliderMax: 60,
    sliderStep: 5,
    defaultValue: 25,
    correctValue: 40,
    durationSec: 6.0,
  },
  {
    id: 3,
    title: "Spring Bumper Compression",
    fixedLabel: "v₀ = 6 m/s • a(x) = -x",
    targetLabel: "Place Bumper at Stop",
    askLabel: "Max Compression (x)",
    unit: "m",
    sliderMin: 3,
    sliderMax: 10,
    sliderStep: 1,
    defaultValue: 4,
    correctValue: 6,
    durationSec: 2.2,
  },
];

export interface VariableForceMetrics {
  pos: number;
  vel: number;
  accel: number;
  isCorrect: boolean;
  summaryLabel: string;
}

export function computeVariableForceMetrics(
  stageIdx: number,
  selectedValue: number,
  simTime: number
): VariableForceMetrics {
  const stage = VARIABLE_FORCE_STAGES[stageIdx] ?? VARIABLE_FORCE_STAGES[0];
  const t = Math.max(0, Math.min(stage.durationSec, simTime));

  if (stageIdx === 0) {
    // Stage 1: a(t) = 6t -> v(t) = 3t^2, y(t) = t^3. At t=2s: y=8m, v=12m/s
    const a = 6 * t;
    const v = 3 * t * t;
    const y = t * t * t;
    return {
      pos: y,
      vel: v,
      accel: a,
      isCorrect: Math.abs(selectedValue - 8) < 0.1,
      summaryLabel: "y(2s) = 8.0 m",
    };
  }

  if (stageIdx === 1) {
    // Stage 2: a(v) = -0.5v, v0 = 20 -> v(t) = 20 e^(-0.5t), x(t) = 40 (1 - e^(-0.5t))
    const v = 20 * Math.exp(-0.5 * t);
    const x = 40 * (1 - Math.exp(-0.5 * t));
    const a = -0.5 * v;
    return {
      pos: x,
      vel: v,
      accel: a,
      isCorrect: Math.abs(selectedValue - 40) < 0.1,
      summaryLabel: "x_stop = 40.0 m",
    };
  }

  // Stage 3: a(x) = -x, v0 = 6 -> x(t) = 6 sin(t), v(t) = 6 cos(t) up to t = pi/2
  const tStop = Math.PI / 2;
  const tc = Math.min(t, tStop);
  const rawX = 6 * Math.sin(tc);
  const x = selectedValue < 6 ? Math.min(rawX, selectedValue) : rawX;
  const hitEarly = selectedValue < 6 && rawX >= selectedValue;
  const v = hitEarly || t >= tStop ? 0 : 6 * Math.cos(tc);
  const a = -x;
  return {
    pos: x,
    vel: v,
    accel: a,
    isCorrect: Math.abs(selectedValue - 6) < 0.1,
    summaryLabel: "x_max = 6.0 m",
  };
}

interface VariableForceState {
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
  submitAnswer: () => void;
  nextStage: () => void;
  retryStage: () => void;
  replayLab: () => void;
  setShowExplanationModal: (open: boolean) => void;
}

export const useVariableForceStore = create<VariableForceState>((set, get) => ({
  introStep: "mission",
  currentStageIdx: 0,
  selectedValue: VARIABLE_FORCE_STAGES[0].defaultValue,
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

  completeRunWithModal: () => {
    const { currentStageIdx, selectedValue } = get();
    const stage = VARIABLE_FORCE_STAGES[currentStageIdx] ?? VARIABLE_FORCE_STAGES[0];
    const metrics = computeVariableForceMetrics(currentStageIdx, selectedValue, stage.durationSec);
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
    const nextIdx = Math.min(VARIABLE_FORCE_STAGES.length - 1, get().currentStageIdx + 1);
    set({
      currentStageIdx: nextIdx,
      selectedValue: VARIABLE_FORCE_STAGES[nextIdx].defaultValue,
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
      selectedValue: VARIABLE_FORCE_STAGES[0].defaultValue,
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
