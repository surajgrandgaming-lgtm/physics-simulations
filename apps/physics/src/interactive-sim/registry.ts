import type { ComponentType } from "react";
import MotionGraphExplorer from "./kinematics/reading-drawing-motion-graphs/MotionGraphExplorer";

export const INTERACTIVE_SIM_REGISTRY: Record<string, ComponentType> = {
  "motion-graph-explorer": MotionGraphExplorer,
};
