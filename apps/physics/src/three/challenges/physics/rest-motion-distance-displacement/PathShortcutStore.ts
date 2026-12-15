"use client";

import { create } from "zustand";

export interface PathStageConfig {
  id: number;
  title: string;
  fixedLabel: string;
  targetLabel: string;
  askLabel: string;
  unit: string;
  sliderMin: number;
  sliderMax: number;
  sliderStep: number;
  targetDistance: number;
  targetDisplacement: number;
  defaultValue: number;
  correctValue: number;
}

export const PATH_SHORTCUT_STAGES: PathStageConfig[] = [
  {
    id: 1,
    title: "1D U-Turn",
    fixedLabel: "40m E → W",
    targetLabel: "Disp = 25m E",
    askLabel: "Total Distance",
    unit: "m",
    sliderMin: 40,
    sliderMax: 80,
    sliderStep: 1,
    targetDistance: 55,
    targetDisplacement: 25,
    defaultValue: 50,
    correctValue: 55,
  },
  {
    id: 2,
    title: "2D Right-Angle Shortcut",
    fixedLabel: "30m E → N",
    targetLabel: "Disp = 50m",
    askLabel: "Total Distance",
    unit: "m",
    sliderMin: 40,
    sliderMax: 100,
    sliderStep: 5,
    targetDistance: 70,
    targetDisplacement: 50,
    defaultValue: 50,
    correctValue: 70,
  },
  {
    id: 3,
    title: "Circular Track (R = 70 m)",
    fixedLabel: "R = 70m",
    targetLabel: "Dist 220m • Disp 140m",
    askLabel: "Total Distance",
    unit: "m",
    sliderMin: 110,
    sliderMax: 660,
    sliderStep: 110,
    targetDistance: 220,
    targetDisplacement: 140,
    defaultValue: 440,
    correctValue: 220,
  },
];

export interface PathShortcutMetrics {
  distance: number;
  displacement: number;
  endX: number;
  endZ: number;
}

export function computePathMetrics(stageIdx: number, totalDistanceInput: number): PathShortcutMetrics {
  if (stageIdx === 0) {
    // Stage 1: 40m East (+x), then (totalDistanceInput - 40) West (-x)
    const dWest = Math.max(0, totalDistanceInput - 40);
    const endX = 40 - dWest;
    return {
      distance: totalDistanceInput,
      displacement: Math.abs(endX),
      endX,
      endZ: 0,
    };
  }
  if (stageIdx === 1) {
    // Stage 2: 30m East (+x), then (totalDistanceInput - 30) North (-z)
    const dNorth = Math.max(0, totalDistanceInput - 30);
    const displacement = Math.sqrt(30 * 30 + dNorth * dNorth);
    return {
      distance: totalDistanceInput,
      displacement,
      endX: 30,
      endZ: -dNorth,
    };
  }
  // Stage 3: Circular track of radius 70 m (circumference = 440 m)
  const laps = totalDistanceInput / 440;
  const theta = laps * Math.PI * 2;
  const endX = 70 * Math.cos(theta);
  const endZ = -70 * Math.sin(theta);
  const displacement = Math.sqrt((endX - 70) ** 2 + endZ ** 2);
  return {
    distance: totalDistanceInput,
    displacement,
    endX,
    endZ,
  };
}

interface PathShortcutState {
  introStep: "mission" | "instructions" | "playing";
  currentStageIdx: number;
  selectedValue: number;
  progress: number; // 0..1 animation progress along current path
  isAnimating: boolean;
  hasSubmitted: boolean;
  finishWaitTime: number;
  showVictoryModal: boolean;
  showFailedModal: boolean;
  showExplanationModal: boolean;

  setIntroStep: (step: "mission" | "instructions" | "playing") => void;
  selectOption: (value: number) => void;
  setProgress: (p: number) => void;
  setFinishWaitTime: (t: number) => void;
  completeRunWithModal: () => void;
  setIsAnimating: (anim: boolean) => void;
  submitAnswer: () => void;
  nextStage: () => void;
  retryStage: () => void;
  replayLab: () => void;
  setShowExplanationModal: (open: boolean) => void;
}

export const usePathShortcutStore = create<PathShortcutState>((set, get) => ({
  introStep: "mission",
  currentStageIdx: 0,
  selectedValue: PATH_SHORTCUT_STAGES[0].defaultValue,
  progress: 0,
  isAnimating: false,
  hasSubmitted: false,
  finishWaitTime: 0,
  showVictoryModal: false,
  showFailedModal: false,
  showExplanationModal: false,

  setIntroStep: (step) =>
    set({
      introStep: step,
      progress: 0,
      isAnimating: false,
      hasSubmitted: false,
      finishWaitTime: 0,
    }),

  selectOption: (value) =>
    set({
      selectedValue: value,
      progress: 0,
      isAnimating: false,
      hasSubmitted: false,
      finishWaitTime: 0,
      showVictoryModal: false,
      showFailedModal: false,
    }),

  setProgress: (p) => set({ progress: p }),
  setFinishWaitTime: (t) => set({ finishWaitTime: t }),
  setIsAnimating: (anim) => set({ isAnimating: anim }),

  submitAnswer: () => {
    set({
      progress: 0,
      finishWaitTime: 0,
      hasSubmitted: true,
      isAnimating: true,
      showVictoryModal: false,
      showFailedModal: false,
    });
  },

  completeRunWithModal: () => {
    const { currentStageIdx, selectedValue } = get();
    const stage = PATH_SHORTCUT_STAGES[currentStageIdx];
    const metrics = computePathMetrics(currentStageIdx, selectedValue);
    const isCorrect =
      Math.abs(metrics.displacement - stage.targetDisplacement) < 0.5 &&
      Math.abs(metrics.distance - stage.targetDistance) < 0.5;

    set({
      progress: 1,
      isAnimating: false,
      hasSubmitted: false,
      finishWaitTime: 0,
      showVictoryModal: isCorrect,
      showFailedModal: !isCorrect,
    });
  },

  nextStage: () => {
    const nextIdx = Math.min(PATH_SHORTCUT_STAGES.length - 1, get().currentStageIdx + 1);
    set({
      currentStageIdx: nextIdx,
      selectedValue: PATH_SHORTCUT_STAGES[nextIdx].defaultValue,
      progress: 0,
      finishWaitTime: 0,
      hasSubmitted: false,
      isAnimating: false,
      showVictoryModal: false,
      showFailedModal: false,
    });
  },

  retryStage: () => {
    const idx = get().currentStageIdx;
    set({
      selectedValue: PATH_SHORTCUT_STAGES[idx].defaultValue,
      progress: 0,
      finishWaitTime: 0,
      hasSubmitted: false,
      isAnimating: false,
      showFailedModal: false,
    });
  },

  replayLab: () =>
    set({
      currentStageIdx: 0,
      selectedValue: PATH_SHORTCUT_STAGES[0].defaultValue,
      progress: 0,
      finishWaitTime: 0,
      hasSubmitted: false,
      isAnimating: false,
      showVictoryModal: false,
      showFailedModal: false,
    }),

  setShowExplanationModal: (open) => set({ showExplanationModal: open }),
}));
