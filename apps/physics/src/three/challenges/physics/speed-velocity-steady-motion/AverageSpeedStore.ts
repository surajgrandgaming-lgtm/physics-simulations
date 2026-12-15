"use client";

import { create } from "zustand";

export interface AverageSpeedStageConfig {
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
}

export const AVERAGE_SPEED_STAGES: AverageSpeedStageConfig[] = [
  {
    id: 1,
    title: "Expressway Unit Conversion",
    fixedLabel: "300m Road",
    targetLabel: "Time = 15s",
    askLabel: "Car Speed",
    unit: "km/h",
    sliderMin: 36,
    sliderMax: 108,
    sliderStep: 6,
    defaultValue: 54,
    correctValue: 72,
  },
  {
    id: 2,
    title: "Uphill & Downhill Trap",
    fixedLabel: "120m Up @20 • 120m Down @60",
    targetLabel: "Find Avg Speed",
    askLabel: "Avg Speed",
    unit: "km/h",
    sliderMin: 20,
    sliderMax: 50,
    sliderStep: 5,
    defaultValue: 40,
    correctValue: 30,
  },
  {
    id: 3,
    title: "Road Trip with Tea Break",
    fixedLabel: "180m @15m/s + 6s Stop + 180m @10m/s",
    targetLabel: "Find Overall Avg",
    askLabel: "Avg Speed",
    unit: "m/s",
    sliderMin: 8.0,
    sliderMax: 15.0,
    sliderStep: 0.5,
    defaultValue: 12.5,
    correctValue: 10.0,
  },
];

export interface AverageSpeedMetrics {
  totalDistance: number;
  totalTime: number;
  actualAvgSpeedLabel: string;
  userGuessLabel: string;
  isCorrect: boolean;
}

export function computeAverageSpeedMetrics(
  stageIdx: number,
  selectedValue: number
): AverageSpeedMetrics {
  if (stageIdx === 0) {
    // Stage 1: 300m road, target time 15s -> v = 20 m/s = 72 km/h
    const speedMs = (selectedValue * 5) / 18;
    const travelTime = 300 / speedMs;
    return {
      totalDistance: 300,
      totalTime: travelTime,
      actualAvgSpeedLabel: `${selectedValue} km/h (${speedMs.toFixed(1)} m/s)`,
      userGuessLabel: `${travelTime.toFixed(1)} s`,
      isCorrect: Math.abs(selectedValue - 72) < 0.1,
    };
  }
  if (stageIdx === 1) {
    // Stage 2: 120m @ 20 km/h (21.6s) + 120m @ 60 km/h (7.2s) -> 240m in 28.8s = 30 km/h
    return {
      totalDistance: 240,
      totalTime: 28.8,
      actualAvgSpeedLabel: "30 km/h",
      userGuessLabel: `${selectedValue} km/h`,
      isCorrect: Math.abs(selectedValue - 30) < 0.1,
    };
  }
  // Stage 3: 180m @ 15 m/s (12s) + 6s break + 180m @ 10 m/s (18s) -> 360m in 36s = 10.0 m/s
  return {
    totalDistance: 360,
    totalTime: 36.0,
    actualAvgSpeedLabel: "10.0 m/s",
    userGuessLabel: `${selectedValue.toFixed(1)} m/s`,
    isCorrect: Math.abs(selectedValue - 10.0) < 0.1,
  };
}

interface AverageSpeedState {
  introStep: "mission" | "instructions" | "playing";
  currentStageIdx: number;
  selectedValue: number;
  simTime: number; // elapsed animation seconds (0..simDuration)
  isAnimating: boolean;
  hasSubmitted: boolean;
  finishWaitTime: number; // counts up to 1.5s after car reaches Finish
  showVictoryModal: boolean;
  showFailedModal: boolean;
  showExplanationModal: boolean;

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

export const useAverageSpeedStore = create<AverageSpeedState>((set, get) => ({
  introStep: "mission",
  currentStageIdx: 0,
  selectedValue: AVERAGE_SPEED_STAGES[0].defaultValue,
  simTime: 0,
  isAnimating: false,
  hasSubmitted: false,
  finishWaitTime: 0,
  showVictoryModal: false,
  showFailedModal: false,
  showExplanationModal: false,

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

  submitAnswer: () => {
    set({
      simTime: 0,
      finishWaitTime: 0,
      hasSubmitted: true,
      isAnimating: true,
      showVictoryModal: false,
      showFailedModal: false,
    });
  },

  completeRunWithModal: () => {
    const { currentStageIdx, selectedValue } = get();
    const metrics = computeAverageSpeedMetrics(currentStageIdx, selectedValue);
    set({
      isAnimating: false,
      hasSubmitted: false,
      finishWaitTime: 0,
      showVictoryModal: metrics.isCorrect,
      showFailedModal: !metrics.isCorrect,
    });
  },

  nextStage: () => {
    const nextIdx = Math.min(AVERAGE_SPEED_STAGES.length - 1, get().currentStageIdx + 1);
    set({
      currentStageIdx: nextIdx,
      selectedValue: AVERAGE_SPEED_STAGES[nextIdx].defaultValue,
      simTime: 0,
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
      selectedValue: AVERAGE_SPEED_STAGES[idx].defaultValue,
      simTime: 0,
      finishWaitTime: 0,
      hasSubmitted: false,
      isAnimating: false,
      showFailedModal: false,
    });
  },

  replayLab: () =>
    set({
      currentStageIdx: 0,
      selectedValue: AVERAGE_SPEED_STAGES[0].defaultValue,
      simTime: 0,
      finishWaitTime: 0,
      hasSubmitted: false,
      isAnimating: false,
      showVictoryModal: false,
      showFailedModal: false,
    }),

  setShowExplanationModal: (open) => set({ showExplanationModal: open }),
}));
