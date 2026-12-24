"use client";

import { create } from "zustand";

export interface GraphToRoadStageConfig {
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

export const GRAPH_TO_ROAD_STAGES: GraphToRoadStageConfig[] = [
  {
    id: 1,
    title: "Slope of x-t Graph",
    fixedLabel: "x-t: (0s, 0m) → (4s, 60m)",
    targetLabel: "Match Graph Slope",
    askLabel: "Car Speed (v)",
    unit: "m/s",
    sliderMin: 5,
    sliderMax: 25,
    sliderStep: 2.5,
    defaultValue: 10,
    correctValue: 15,
  },
  {
    id: 2,
    title: "Area of v-t Graph",
    fixedLabel: "Trapezoid v-t: 0→20→0 m/s (7s)",
    targetLabel: "Place Finish Gate",
    askLabel: "Finish Distance (x)",
    unit: "m",
    sliderMin: 60,
    sliderMax: 140,
    sliderStep: 10,
    defaultValue: 80,
    correctValue: 100,
  },
  {
    id: 3,
    title: "Two Cars Catch-Up (v-t)",
    fixedLabel: "Car A: 10 m/s • Car B: 4t m/s",
    targetLabel: "Find Catch-Up Time",
    askLabel: "Catch-Up Time (t)",
    unit: "s",
    sliderMin: 2.0,
    sliderMax: 7.0,
    sliderStep: 0.5,
    defaultValue: 2.5,
    correctValue: 5.0,
  },
];

export interface GraphToRoadMetrics {
  durationSec: number;
  carAPos: number;
  carAVel: number;
  carBPos: number;
  carBVel: number;
  isCorrect: boolean;
  summaryLabel: string;
}

export function getGraphStageDuration(stageIdx: number, selectedValue: number): number {
  if (stageIdx === 0) return 4.0;
  if (stageIdx === 1) return 7.0;
  return selectedValue;
}

export function computeGraphToRoadMetrics(
  stageIdx: number,
  selectedValue: number,
  simTime: number
): GraphToRoadMetrics {
  const durationSec = getGraphStageDuration(stageIdx, selectedValue);
  const t = Math.max(0, Math.min(durationSec, simTime));

  if (stageIdx === 0) {
    // Stage 1: x-t slope = 60m / 4s = 15 m/s
    const v = selectedValue;
    const x = v * t;
    return {
      durationSec,
      carAPos: x,
      carAVel: v,
      carBPos: 0,
      carBVel: 0,
      isCorrect: Math.abs(selectedValue - 15) < 0.1,
      summaryLabel: `x(4s) = ${(v * 4).toFixed(0)} m`,
    };
  }

  if (stageIdx === 1) {
    // Stage 2: Trapezoid v-t: 0..2s (a=10), 2..5s (v=20), 5..7s (a=-10) -> total area = 100 m
    let x = 0;
    let v = 0;
    if (t <= 2) {
      v = 10 * t;
      x = 5 * t * t;
    } else if (t <= 5) {
      v = 20;
      x = 20 + 20 * (t - 2);
    } else {
      const dt = t - 5;
      v = Math.max(0, 20 - 10 * dt);
      x = 80 + 20 * dt - 5 * dt * dt;
    }
    return {
      durationSec,
      carAPos: x,
      carAVel: v,
      carBPos: 0,
      carBVel: 0,
      isCorrect: Math.abs(selectedValue - 100) < 0.1,
      summaryLabel: "Total Area = 100 m",
    };
  }

  // Stage 3: Car A steady 10 m/s, Car B a = 4 m/s^2 -> xA = 10t, xB = 2t^2. Equal at t = 5.0 s (50 m)
  const xA = 10 * t;
  const vA = 10;
  const xB = 2 * t * t;
  const vB = 4 * t;
  const finalXA = 10 * durationSec;
  const finalXB = 2 * durationSec * durationSec;
  return {
    durationSec,
    carAPos: xA,
    carAVel: vA,
    carBPos: xB,
    carBVel: vB,
    isCorrect: Math.abs(selectedValue - 5.0) < 0.05,
    summaryLabel:
      Math.abs(selectedValue - 5.0) < 0.05
        ? "Met at t = 5.0 s (50 m)"
        : `Car A: ${finalXA.toFixed(0)} m • Car B: ${finalXB.toFixed(1)} m`,
  };
}

interface GraphToRoadState {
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

export const useGraphToRoadStore = create<GraphToRoadState>((set, get) => ({
  introStep: "mission",
  currentStageIdx: 0,
  selectedValue: GRAPH_TO_ROAD_STAGES[0].defaultValue,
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
    const duration = getGraphStageDuration(currentStageIdx, selectedValue);
    const metrics = computeGraphToRoadMetrics(currentStageIdx, selectedValue, duration);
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
    const nextIdx = Math.min(GRAPH_TO_ROAD_STAGES.length - 1, get().currentStageIdx + 1);
    set({
      currentStageIdx: nextIdx,
      selectedValue: GRAPH_TO_ROAD_STAGES[nextIdx].defaultValue,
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
      selectedValue: GRAPH_TO_ROAD_STAGES[0].defaultValue,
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
