"use client";

import { create } from "zustand";

export interface GravityLaunchStageConfig {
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

export const GRAVITY_LAUNCH_STAGES: GravityLaunchStageConfig[] = [
  {
    id: 1,
    title: "Crane Drop (Free Fall)",
    fixedLabel: "u = 0 m/s • g = 10 m/s²",
    targetLabel: "t = 4.0 s",
    askLabel: "Drop Height (h)",
    unit: "m",
    sliderMin: 20,
    sliderMax: 125,
    sliderStep: 5,
    defaultValue: 45,
    correctValue: 80,
  },
  {
    id: 2,
    title: "Vertical Toss (Peak Height)",
    fixedLabel: "g = 10 m/s² • v_top = 0",
    targetLabel: "H_max = 45 m",
    askLabel: "Launch Speed (u)",
    unit: "m/s",
    sliderMin: 10,
    sliderMax: 45,
    sliderStep: 5,
    defaultValue: 20,
    correctValue: 30,
  },
  {
    id: 3,
    title: "Rising Balloon Release",
    fixedLabel: "u = +10 m/s • h₀ = 75 m",
    targetLabel: "Hit Ground",
    askLabel: "Flight Time (t)",
    unit: "s",
    sliderMin: 2.0,
    sliderMax: 7.0,
    sliderStep: 0.5,
    defaultValue: 3.5,
    correctValue: 5.0,
  },
];

export interface GravityLaunchMetrics {
  durationSec: number;
  heightY: number;
  velocityY: number;
  maxHeight: number;
  balloonY: number;
  isCorrect: boolean;
  summaryLabel: string;
}

export function getStageDuration(stageIdx: number, selectedValue: number): number {
  if (stageIdx === 0) return Math.sqrt((2 * selectedValue) / 10);
  if (stageIdx === 1) return (2 * selectedValue) / 10;
  return selectedValue;
}

export function computeGravityLaunchMetrics(
  stageIdx: number,
  selectedValue: number,
  simTime: number
): GravityLaunchMetrics {
  const g = 10;
  const durationSec = getStageDuration(stageIdx, selectedValue);
  const t = Math.max(0, Math.min(durationSec, simTime));

  if (stageIdx === 0) {
    // Stage 1: Drop from height h (u = 0). Correct h = 80m -> t = 4.0s
    const h = selectedValue;
    const y = Math.max(0, h - 0.5 * g * t * t);
    const v = -g * t;
    return {
      durationSec,
      heightY: y,
      velocityY: v,
      maxHeight: h,
      balloonY: 0,
      isCorrect: Math.abs(selectedValue - 80) < 0.1,
      summaryLabel: `t = ${durationSec.toFixed(1)} s`,
    };
  }

  if (stageIdx === 1) {
    // Stage 2: Throw straight up with u. Correct u = 30 m/s -> H_max = 45m
    const u = selectedValue;
    const y = Math.max(0, u * t - 0.5 * g * t * t);
    const v = u - g * t;
    const maxH = (u * u) / (2 * g);
    return {
      durationSec,
      heightY: y,
      velocityY: v,
      maxHeight: maxH,
      balloonY: 0,
      isCorrect: Math.abs(selectedValue - 30) < 0.1,
      summaryLabel: `H_max = ${maxH.toFixed(1)} m`,
    };
  }

  // Stage 3: Rising balloon at +10 m/s releases packet at h0 = 75m. Correct t = 5.0s
  const h0 = 75;
  const u = 10;
  const rawY = h0 + u * t - 0.5 * g * t * t;
  const y = Math.max(0, rawY);
  const v = rawY <= 0 ? 0 : u - g * t;
  const finalY = Math.max(0, h0 + u * durationSec - 0.5 * g * durationSec * durationSec);
  return {
    durationSec,
    heightY: y,
    velocityY: v,
    maxHeight: 80,
    balloonY: h0 + u * t,
    isCorrect: Math.abs(selectedValue - 5.0) < 0.05,
    summaryLabel:
      Math.abs(selectedValue - 5.0) < 0.05
        ? "Landed at t = 5.0 s"
        : finalY > 0
        ? `Still at y = ${finalY.toFixed(1)} m`
        : "Already hit ground earlier",
  };
}

interface GravityLaunchState {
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

export const useGravityLaunchStore = create<GravityLaunchState>((set, get) => ({
  introStep: "mission",
  currentStageIdx: 0,
  selectedValue: GRAVITY_LAUNCH_STAGES[0].defaultValue,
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
    const duration = getStageDuration(currentStageIdx, selectedValue);
    const metrics = computeGravityLaunchMetrics(currentStageIdx, selectedValue, duration);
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
    const nextIdx = Math.min(GRAVITY_LAUNCH_STAGES.length - 1, get().currentStageIdx + 1);
    set({
      currentStageIdx: nextIdx,
      selectedValue: GRAVITY_LAUNCH_STAGES[nextIdx].defaultValue,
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
      selectedValue: GRAVITY_LAUNCH_STAGES[0].defaultValue,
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
