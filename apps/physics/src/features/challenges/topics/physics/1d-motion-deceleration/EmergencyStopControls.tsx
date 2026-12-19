"use client";

import React, { useState, useMemo, useEffect } from "react";
import {
  useEmergencyStopStore,
  type CameraMode,
} from "@/three/challenges/physics/1d-motion-deceleration/EmergencyStopStore";
import {
  GameHUDContainer,
  MobileActionTrigger,
} from "@/features/challenges/hud";
import {
  Play,
  RotateCcw,
  Gauge,
  Trophy,
  ShieldAlert,
  Flame,
  ChevronRight,
  Sparkles,
  ArrowLeft,
  ArrowRight,
  Plus,
  Minus,
  AlertTriangle,
  CheckCircle2,
  Disc,
} from "lucide-react";
import { challengeAudio } from "@/lib/audio/challengeAudio";

interface Props {
  config?: any;
}

const surfaceConfig = {
  dry: {
    color: "text-emerald-400",
    border: "border-emerald-500/40",
    bg: "bg-emerald-500/15",
    mu: 0.8,
    label: "Dry Asphalt",
    hint: "High road grip (μ = 0.8) gives strong deceleration (~7.85 m/s²).",
  },
  wet: {
    color: "text-blue-400",
    border: "border-blue-500/40",
    bg: "bg-blue-500/15",
    mu: 0.4,
    label: "Wet Road",
    hint: "Reduced grip (μ = 0.4) cuts deceleration in half (~3.92 m/s²), doubling stopping distance!",
  },
  ice: {
    color: "text-cyan-300",
    border: "border-cyan-500/40",
    bg: "bg-cyan-500/15",
    mu: 0.1,
    label: "Black Ice",
    hint: "Extremely slippery (μ = 0.1, a ≈ 0.98 m/s²). Reduce initial speed to halt before 60m!",
  },
} as const;

export function EmergencyStopControls({ config }: Props) {
  const currentRound = useEmergencyStopStore((s) => s.currentRound);
  const roadSurface = useEmergencyStopStore((s) => s.roadSurface);
  const initialSpeed = useEmergencyStopStore((s) => s.initialSpeed);
  const brakeMarkerX = useEmergencyStopStore((s) => s.brakeMarkerX);
  const stoppedPos = useEmergencyStopStore((s) => s.stoppedPosition);
  const hitIntersection = useEmergencyStopStore((s) => s.hitIntersection);
  const isRunning = useEmergencyStopStore((s) => s.isRunning);
  const isBrakingActive = useEmergencyStopStore((s) => s.isBrakingActive);
  const failedAttempts = useEmergencyStopStore((s) => s.failedAttempts);
  const totalScore = useEmergencyStopStore((s) => s.totalScore);
  const streak = useEmergencyStopStore((s) => s.streak);

  const setBrakeMarkerX = useEmergencyStopStore((s) => s.setBrakeMarkerX);
  const setInitialSpeed = useEmergencyStopStore((s) => s.setInitialSpeed);
  const autoCalibrate = useEmergencyStopStore((s) => s.autoCalibrate);
  const startMission = useEmergencyStopStore((s) => s.startMission);
  const startSimulation = useEmergencyStopStore((s) => s.startSimulation);
  const applyBrakes = useEmergencyStopStore((s) => s.applyBrakes);
  const nextRound = useEmergencyStopStore((s) => s.nextRound);
  const reset = useEmergencyStopStore((s) => s.reset);
  const getLiveSpeed = useEmergencyStopStore((s) => s.getLiveSpeed);
  const getLiveCarPos = useEmergencyStopStore((s) => s.getLiveCarPos);

  const [liveSpeed, setLiveSpeed] = useState(initialSpeed);
  const [liveCarX, setLiveCarX] = useState(0);

  useEffect(() => {
    let animId: number;
    const update = () => {
      setLiveSpeed(getLiveSpeed());
      setLiveCarX(getLiveCarPos());
      animId = requestAnimationFrame(update);
    };
    animId = requestAnimationFrame(update);
    return () => cancelAnimationFrame(animId);
  }, [getLiveSpeed, getLiveCarPos, initialSpeed]);

  const sc = surfaceConfig[roadSurface as keyof typeof surfaceConfig] ?? surfaceConfig.dry;
  const isDone = stoppedPos !== null && !isRunning;
  const isWonRound = isDone && !hitIntersection && stoppedPos >= 55.0 && stoppedPos <= 59.8;
  const isCrashedRound = isDone && (hitIntersection || stoppedPos > 59.8);
  const isStoppedShort = isDone && !hitIntersection && stoppedPos < 55.0;

  // Theoretical physics
  const g = 9.81;
  const theoreticalDecel = sc.mu * g;
  const theoreticalStoppingDist = (initialSpeed * initialSpeed) / (2 * theoreticalDecel);
  const predictedStopX = brakeMarkerX + theoreticalStoppingDist;
  const liveGap = Math.max(0, 60 - liveCarX);
  const actualOrPredictedStopX = stoppedPos !== null ? stoppedPos : predictedStopX;
  const optimalGate = Math.max(0, Math.min(55, Math.round((57.5 - theoreticalStoppingDist) * 10) / 10));
  const maxSafeVelocityForGate = Math.max(
    0,
    Math.round(Math.sqrt(Math.max(0, 2 * theoreticalDecel * (59.8 - brakeMarkerX))) * 10) / 10
  );

  // Global Keyboard Shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;

      if (e.code === "Space") {
        e.preventDefault();
        if (isRunning && !isBrakingActive) {
          applyBrakes();
        } else if (!isRunning && stoppedPos === null) {
          startSimulation();
        } else if (isDone && isWonRound && currentRound < 3) {
          nextRound();
        } else if (isDone) {
          reset();
        }
      } else if (e.code === "ArrowLeft" && !isRunning && stoppedPos === null) {
        setBrakeMarkerX(Math.max(0, brakeMarkerX - 2));
      } else if (e.code === "ArrowRight" && !isRunning && stoppedPos === null) {
        setBrakeMarkerX(Math.min(55, brakeMarkerX + 2));
      } else if (e.code === "ArrowUp" && !isRunning && stoppedPos === null) {
        setInitialSpeed(Math.min(25, initialSpeed + 1));
      } else if (e.code === "ArrowDown" && !isRunning && stoppedPos === null) {
        setInitialSpeed(Math.max(5, initialSpeed - 1));
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [
    isRunning,
    isBrakingActive,
    stoppedPos,
    isDone,
    isWonRound,
    currentRound,
    brakeMarkerX,
    initialSpeed,
    applyBrakes,
    startSimulation,
    nextRound,
    reset,
    setBrakeMarkerX,
    setInitialSpeed,
  ]);

  return (
    <GameHUDContainer
      title="Emergency Stop & Road Grip"
      topicName="1D Motion & Deceleration"
      difficulty="easy"
      xpReward={100}
      onReset={reset}
      onMissionStart={startMission}
      hideEyeButton={true}
      hideRestartButton={true}
      hideTopBar={true}
      isLight={true}
      instructionsOverlay={{
        title: "INSTRUCTIONS TO PLAY",
        instructions: [
          {
            title: "Set Initial Velocity",
            description: "Use the + and - buttons to adjust vehicle speed.",
            visual: (
              <div className="w-full px-3 py-2.5 rounded-xl bg-white border border-sky-200/80 flex items-center justify-center gap-3 font-mono text-xs font-bold text-sky-900">
                <span className="w-6 h-6 rounded-full bg-sky-50 border border-sky-200 flex items-center justify-center text-sky-700">-</span>
                <span>u = 10 m/s</span>
                <span className="w-6 h-6 rounded-full bg-sky-50 border border-sky-200 flex items-center justify-center text-sky-700">+</span>
              </div>
            ),
          },
          {
            title: "Set Braking Area",
            description: "Set the distance marker where the car slams brakes.",
            visual: (
              <div className="w-full px-3 py-2 rounded-xl bg-white border border-sky-200/80 flex flex-col gap-1.5">
                <div className="flex items-center justify-between font-mono text-[11px] font-bold text-sky-900">
                  <span>Brake Gate</span>
                  <span>25.0 m</span>
                </div>
                <div className="w-full h-2 rounded-full bg-sky-100 overflow-hidden">
                  <div className="w-2/5 h-full rounded-full bg-[#0284C7]" />
                </div>
              </div>
            ),
          },
          {
            title: "Halt in Target Area",
            description: "Stop safely inside the green zone before the barrier.",
            visual: (
              <div className="w-full py-2 px-3 rounded-full bg-[#0284C7] text-white font-mono text-xs font-bold uppercase tracking-wider text-center shadow-sm">
                DRIVE
              </div>
            ),
          },
        ],
        tip: "Lower your initial speed on slippery surfaces like ice to prevent barrier collisions.",
      }}
      topCenterHUD={
        <div className="flex items-center gap-3 bg-white/95 backdrop-blur-md border border-slate-200 px-3.5 py-1.5 rounded-2xl shadow-sm">
          <div className="flex items-center gap-1.5 font-mono text-xs font-bold text-amber-600">
            <Trophy className="w-3.5 h-3.5" />
            <span>{totalScore} PTS</span>
          </div>
          <span className="text-slate-300">|</span>
          <div className="flex items-center gap-1 font-mono text-xs text-slate-600">
            <span>STAGE</span>
            <span className="text-cyan-700 font-bold">{currentRound} / 3</span>
            <span className={`ml-1 text-[10px] font-bold uppercase px-1.5 py-0.5 rounded ${sc.bg} ${sc.color}`}>
              {sc.label}
            </span>
          </div>
        </div>
      }
      briefing={{
        target: "Stop the car inside the target zone without crashing",
        targetImageUrl: "https://topcoaching.b-cdn.net/Module%201/Topic%201/easy/target.png",
        steps: [
          {
            step: 1,
            title: "Check Surface Grip (μ)",
            description: "Read road friction coefficient μ. On slippery surfaces like ice, reduce vehicle speed to prevent overshooting!",
            keys: ["Read Telemetry"],
          },
          {
            step: 2,
            title: "Tune Launch Speed & Brake Point",
            description: "Set initial speed u and either calibrate the laser gate (x_gate) or prepare to manual-slam brakes.",
            keys: ["Speed + / -", "Gate Marker"],
          },
          {
            step: 3,
            title: "Drive & Slam Brakes",
            description: "Tap DRIVE to roll out. Hit SLAM BRAKES in real-time or let the laser gate trip the brakes to stop in 55-59.8m!",
            keys: ["Drive", "Slam Brake", "Space"],
          },
        ],
        formulas: [
          {
            label: "Stopping Distance",
            formula: "s = \\frac{u^2}{2 \\cdot \\mu \\cdot g}",
            explanation: "Required braking distance based on initial velocity u and surface friction μ.",
          },
          {
            label: "Vehicle Stop Position",
            formula: "x_{\\mathrm{stop}} = x_{\\mathrm{gate}} + s",
            explanation: "Final car stop point equals braking gate position x_gate plus stopping distance s.",
          },
          {
            label: "Optimal Gate Calibration",
            formula: "x_{\\mathrm{gate}} = 57.5 - \\frac{u^2}{2 \\cdot \\mu \\cdot g}",
            explanation: "Position the braking gate so that x_gate + s lands the vehicle inside the 55–59.8m emerald safety zone.",
          },
        ],
      }}
      result={{
        isWon: isWonRound,
        isGameOver: isCrashedRound || isStoppedShort,
        onNextTier: currentRound < 3 ? nextRound : undefined,
        nextTierUrl: currentRound === 3 ? "/physics/kinematics/1d-motion-deceleration/challenge/medium" : undefined,
        nextTierLabel: currentRound < 3 ? `STAGE ${currentRound + 1}` : "NEXT TIER",
        failureReason: isCrashedRound
          ? `Barrier Breach! At velocity u = ${initialSpeed} m/s and braking gate x_gate = ${brakeMarkerX}m, stopping distance on ${sc.label} (μ = ${sc.mu}) is ${theoreticalStoppingDist.toFixed(1)}m. Total stopping point was ${actualOrPredictedStopX.toFixed(1)}m, smashing through the 60m barrier by ${Math.max(0.1, actualOrPredictedStopX - 60).toFixed(1)}m!`
          : `Stopped short! At velocity u = ${initialSpeed} m/s and braking gate x_gate = ${brakeMarkerX}m, stopping distance is only ${theoreticalStoppingDist.toFixed(1)}m. The vehicle came to a complete halt at ${actualOrPredictedStopX.toFixed(1)}m (${Math.max(0.1, 55.0 - actualOrPredictedStopX).toFixed(1)}m before the 55m emerald zone).`,
        tip: isCrashedRound
          ? (sc.mu === 0.1 && initialSpeed > 10)
            ? `On Black Ice (μ=0.1), stopping from ${initialSpeed} m/s requires ${theoreticalStoppingDist.toFixed(0)}m (> road length)! Reduce velocity to 7–9 m/s to stop before the 60m barrier.`
            : `At velocity u = ${initialSpeed} m/s (needs ${theoreticalStoppingDist.toFixed(1)}m to stop), shift braking gate back to x_gate ≈ ${optimalGate.toFixed(1)}m (or keep gate at ${brakeMarkerX}m and lower velocity below ${maxSafeVelocityForGate} m/s).`
          : `At velocity u = ${initialSpeed} m/s, the car only needs ${theoreticalStoppingDist.toFixed(1)}m to stop. Shift braking gate forward to x_gate ≈ ${optimalGate.toFixed(1)}m (advance by ${Math.max(0, optimalGate - brakeMarkerX).toFixed(1)}m) so it reaches the green zone.`,
        stats: [
          { label: "Velocity (u)", value: initialSpeed, unit: "m/s" },
          { label: "Brake Gate (x)", value: brakeMarkerX, unit: "m" },
          { label: "Stop Dist (s)", value: theoreticalStoppingDist.toFixed(1), unit: "m" },
          { label: "Halted At", value: actualOrPredictedStopX.toFixed(1), unit: "m" },
          { label: "Target Zone", value: "55.0 - 59.8", unit: "m" },
          { label: "Road Grip (μ)", value: `${sc.label} (${sc.mu})` },
        ],
        calculation: {
          title: `Kinematic Breakdown (u = ${initialSpeed} m/s, x_gate = ${brakeMarkerX}m)`,
          concept: "1D Deceleration Kinematics: v² = u² - 2as & x_stop = x_gate + s",
          diagram: (() => {
            const toX = (m: number) => 40 + Math.max(0, Math.min(68, m)) * (520 / 65);
            const gateX = toX(brakeMarkerX);
            const stopX = toX(actualOrPredictedStopX);
            const zoneStartX = toX(55);
            const zoneEndX = toX(59.8);
            const barrierX = toX(60);
            const inZone = actualOrPredictedStopX >= 55.0 && actualOrPredictedStopX <= 59.8;
            const overshot = actualOrPredictedStopX > 59.8;
            const stopColor = inZone ? "#10b981" : overshot ? "#ef4444" : "#f59e0b";

            return (
              <svg
                viewBox="0 0 600 155"
                className="w-full bg-white rounded-xl border border-slate-200 p-2 shadow-xs"
                role="img"
                aria-label="Emergency stop kinematic diagram showing braking gate, stopping distance, and target zone"
              >
                  <defs>
                    <marker id="arrow-cyan" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                      <path d="M 0 1 L 10 5 L 0 9 z" fill="#0891b2" />
                    </marker>
                    <marker id="arrow-stop" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                      <path d="M 0 1 L 10 5 L 0 9 z" fill={stopColor} />
                    </marker>
                  </defs>

                  {/* Road surface */}
                  <rect x="40" y="88" width="520" height="14" rx="3" fill="#cbd5e1" />
                  {/* Target emerald safety zone (55 - 59.8m) */}
                  <rect x={zoneStartX} y="88" width={Math.max(4, zoneEndX - zoneStartX)} height="14" fill="#10b981" opacity="0.85" />
                  {/* 60m Barrier */}
                  <line x1={barrierX} y1="68" x2={barrierX} y2="108" stroke="#ef4444" strokeWidth="3" />
                  <text x={barrierX} y="62" textAnchor="middle" fontSize="10" fontWeight="700" fill="#dc2626" fontFamily="monospace">
                    60m Barrier
                  </text>

                  {/* 0m Start */}
                  <line x1="40" y1="84" x2="40" y2="108" stroke="#475569" strokeWidth="1.5" />
                  <text x="40" y="122" textAnchor="middle" fontSize="10" fill="#475569" fontFamily="monospace">
                    0m
                  </text>

                  {/* Car at start */}
                  <rect x="44" y="74" width="24" height="12" rx="3" fill="#0f172a" />
                  <text x="56" y="66" textAnchor="middle" fontSize="10" fontWeight="700" fill="#0891b2" fontFamily="monospace">
                    u = {initialSpeed} m/s
                  </text>

                  {/* Coasting arrow: 0 to x_gate */}
                  {gateX > 52 && (
                    <line
                      x1="44"
                      y1="44"
                      x2={gateX - 2}
                      y2="44"
                      stroke="#0891b2"
                      strokeWidth="1.5"
                      strokeDasharray="4 3"
                      markerEnd="url(#arrow-cyan)"
                    />
                  )}

                  {/* Braking Gate */}
                  <line x1={gateX} y1="36" x2={gateX} y2="108" stroke="#0891b2" strokeWidth="2" strokeDasharray="3 2" />
                  <text x={gateX} y="122" textAnchor="middle" fontSize="10" fontWeight="700" fill="#0891b2" fontFamily="monospace">
                    x_gate={brakeMarkerX}m
                  </text>

                  {/* Stopping distance s arrow: x_gate to x_stop */}
                  {stopX > gateX + 6 && (
                    <>
                      <line
                        x1={gateX + 2}
                        y1="44"
                        x2={stopX - 2}
                        y2="44"
                        stroke={stopColor}
                        strokeWidth="2"
                        markerEnd="url(#arrow-stop)"
                      />
                      <text
                        x={(gateX + stopX) / 2}
                        y="36"
                        textAnchor="middle"
                        fontSize="10"
                        fontWeight="700"
                        fill={stopColor}
                        fontFamily="monospace"
                      >
                        s = {theoreticalStoppingDist.toFixed(1)}m
                      </text>
                    </>
                  )}

                  {/* Stop position marker */}
                  <circle cx={stopX} cy="95" r="5" fill={stopColor} stroke="#ffffff" strokeWidth="1.5" />
                  <text x={stopX} y="138" textAnchor="middle" fontSize="10" fontWeight="700" fill={stopColor} fontFamily="monospace">
                    x_stop={actualOrPredictedStopX.toFixed(1)}m
                  </text>

                  {/* Target Zone Label */}
                  <text x={(zoneStartX + zoneEndX) / 2} y="122" textAnchor="middle" fontSize="9" fontWeight="600" fill="#059669" fontFamily="monospace">
                    55–59.8m
                  </text>
                </svg>
            );
          })(),
          steps: [
            {
              step: 1,
              title: "Tire Friction Deceleration Rate",
              math: "a = \\mu \\cdot g = " + sc.mu + " \\times 9.81 = " + theoreticalDecel.toFixed(2) + "\\text{ m/s}^2",
              calculation: `On ${sc.label} with coefficient of friction μ = ${sc.mu}, maximum braking deceleration is a = ${theoreticalDecel.toFixed(2)} m/s².`,
              explanation: "Deceleration a = μg is determined by tire-road friction and gravity, independent of vehicle mass.",
            },
            {
              step: 2,
              title: "Braking Distance for Velocity u = " + initialSpeed + " m/s",
              math: "s = \\frac{u^2}{2a} = \\frac{" + initialSpeed + "^2}{2 \\times " + theoreticalDecel.toFixed(2) + "} = " + theoreticalStoppingDist.toFixed(2) + "\\text{ m}",
              calculation: `From v² = u² - 2as (v = 0), stopping from initial velocity u = ${initialSpeed} m/s requires exactly s = ${theoreticalStoppingDist.toFixed(1)}m.`,
              explanation: `Stopping distance scales quadratically (u²). At ${initialSpeed} m/s, the car requires ${theoreticalStoppingDist.toFixed(1)}m of road once brakes are applied.`,
            },
            {
              step: 3,
              title: "Vehicle Stopping Point for Gate x_gate = " + brakeMarkerX + "m",
              math: "x_{\\mathrm{stop}} = x_{\\mathrm{gate}} + s = " + brakeMarkerX + " + " + theoreticalStoppingDist.toFixed(1) + " = " + (brakeMarkerX + theoreticalStoppingDist).toFixed(1) + "\\text{ m}",
              calculation: `Brakes engage at x_gate = ${brakeMarkerX}m. Adding the ${theoreticalStoppingDist.toFixed(1)}m stopping distance brings the vehicle to x = ${(brakeMarkerX + theoreticalStoppingDist).toFixed(1)}m.`,
              explanation: (brakeMarkerX + theoreticalStoppingDist) >= 55.0 && (brakeMarkerX + theoreticalStoppingDist) <= 59.8
                ? "This stops the car safely inside the emerald safety zone (55.0m – 59.8m)!"
                : (brakeMarkerX + theoreticalStoppingDist) < 55.0
                  ? `The car halts ${(55.0 - (brakeMarkerX + theoreticalStoppingDist)).toFixed(1)}m short of the green target zone.`
                  : `The car overshoots the 60.0m barrier by ${((brakeMarkerX + theoreticalStoppingDist) - 60.0).toFixed(1)}m!`,
            },
            {
              step: 4,
              title: "Optimal Gate Position for u = " + initialSpeed + " m/s",
              math: "x_{\\mathrm{gate, opt}} = 57.5 - s = 57.5 - " + theoreticalStoppingDist.toFixed(1) + " = " + (57.5 - theoreticalStoppingDist).toFixed(1) + "\\text{ m}",
              calculation: `To hit the 57.5m center of the emerald zone at ${initialSpeed} m/s, set the braking gate to x_gate = ${optimalGate.toFixed(1)}m.`,
              explanation: `Setting the braking gate to ${optimalGate.toFixed(1)}m with velocity ${initialSpeed} m/s guarantees a clean target stop.`,
            },
          ],
          conclusion:
            `Stopping position combines both initial speed u (which determines braking distance s = u²/2μg) and the braking gate position x_gate (x_stop = x_gate + s). On ${sc.label} (μ = ${sc.mu}), u = ${initialSpeed} m/s and x_gate = ${optimalGate.toFixed(1)}m produce a perfect landing at 57.5m.`,
        },
      }}
      bottomDock={
        <div className="flex flex-col items-center gap-2 pointer-events-auto select-none pb-2 sm:pb-3 max-w-xl mx-auto w-full px-3">
          {/* Interactive Controls Switcher based on State */}
          {/* ========================================================================= */}
          {/* STATE 1: IDLE - VELOCITY SETTER (LEFT), START (CENTER), BRAKING DIST (RIGHT) */}
          {/* ========================================================================= */}
          {!isRunning && stoppedPos === null && (
            <div className="flex flex-wrap sm:flex-nowrap items-center justify-center gap-2 sm:gap-4 w-full max-w-xl px-1">
              {/* LEFT: Initial Velocity Setter Bar with + and - */}
              <div className="order-1 flex-1 sm:flex-none flex items-center justify-between sm:justify-center gap-1.5 sm:gap-2 px-2.5 sm:px-3 py-1.5 sm:py-2 rounded-2xl bg-white/95 backdrop-blur-md border border-slate-200 shadow-sm">
                <button
                  type="button"
                  onClick={() => setInitialSpeed(Math.max(5, initialSpeed - 1))}
                  className="w-7 h-7 sm:w-8 sm:h-8 shrink-0 rounded-xl bg-slate-100 hover:bg-slate-200 border border-slate-200 flex items-center justify-center text-cyan-700 active:scale-90 transition-all cursor-pointer"
                  title="Decrease initial velocity"
                >
                  <Minus className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                </button>

                <div className="flex flex-col items-center px-0.5 sm:px-1 min-w-[56px] sm:min-w-[76px]">
                  <span className="text-[8px] sm:text-[9px] font-mono uppercase tracking-wider text-slate-500">
                    Velocity
                  </span>
                  <span className="font-mono text-[11px] sm:text-sm font-extrabold text-cyan-700 whitespace-nowrap">
                    {initialSpeed} m/s
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() => setInitialSpeed(Math.min(25, initialSpeed + 1))}
                  className="w-7 h-7 sm:w-8 sm:h-8 shrink-0 rounded-xl bg-slate-100 hover:bg-slate-200 border border-slate-200 flex items-center justify-center text-cyan-700 active:scale-90 transition-all cursor-pointer"
                  title="Increase initial velocity"
                >
                  <Plus className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                </button>
              </div>

              {/* CENTER: START Button */}
              <button
                type="button"
                onClick={startSimulation}
                className="order-3 sm:order-2 w-full sm:w-auto h-11 sm:h-12 px-6 sm:px-10 rounded-2xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 border border-cyan-300/60 hover:border-white text-white font-mono font-black text-xs sm:text-sm uppercase tracking-widest transition-all active:scale-95 shadow-[0_0_25px_rgba(6,182,212,0.4)] flex items-center justify-center gap-2 cursor-pointer shrink-0 mt-1 sm:mt-0"
                title="Start car run"
              >
                <Play className="w-4 h-4 fill-white shrink-0" />
                <span>START</span>
              </button>

              {/* RIGHT: Breaking Distance Button (Gate) with + and - */}
              <div className="order-2 sm:order-3 flex-1 sm:flex-none flex items-center justify-between sm:justify-center gap-1.5 sm:gap-2 px-2.5 sm:px-3 py-1.5 sm:py-2 rounded-2xl bg-white/95 backdrop-blur-md border border-slate-200 shadow-sm">
                <button
                  type="button"
                  onClick={() => setBrakeMarkerX(Math.max(0, brakeMarkerX - 2))}
                  className="w-7 h-7 sm:w-8 sm:h-8 shrink-0 rounded-xl bg-slate-100 hover:bg-slate-200 border border-slate-200 flex items-center justify-center text-amber-600 active:scale-90 transition-all cursor-pointer"
                  title="Decrease braking distance"
                >
                  <Minus className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                </button>

                <div className="flex flex-col items-center px-0.5 sm:px-1 min-w-[56px] sm:min-w-[76px]">
                  <span className="text-[8px] sm:text-[9px] font-mono uppercase tracking-wider text-slate-500">
                    Brake At
                  </span>
                  <span className="font-mono text-[11px] sm:text-sm font-extrabold text-amber-600 whitespace-nowrap">
                    {brakeMarkerX} m
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() => setBrakeMarkerX(Math.min(55, brakeMarkerX + 2))}
                  className="w-7 h-7 sm:w-8 sm:h-8 shrink-0 rounded-xl bg-slate-100 hover:bg-slate-200 border border-slate-200 flex items-center justify-center text-amber-600 active:scale-90 transition-all cursor-pointer"
                  title="Increase braking distance"
                >
                  <Plus className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                </button>
              </div>
            </div>
          )}

          {/* ========================================================================= */}
          {/* STATE 2: RUNNING - ACTIVE DRIVING & LIVE SLAM BRAKE TRIGGER                 */}
          {/* ========================================================================= */}
          {isRunning && (
            <div className="flex items-center justify-center gap-3 sm:gap-4 w-full">
              {/* Left: Driving Status Display */}
              <div className="flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-slate-950/60 backdrop-blur-xl border border-white/15">
                <div className="w-2.5 h-2.5 rounded-full bg-cyan-400 animate-ping" />
                <span className="font-mono text-xs font-bold text-cyan-200">
                  {liveSpeed.toFixed(1)} M/S
                </span>
              </div>

              {/* Right: THE BIG GLOWING SLAM BRAKE TRIGGER */}
              <MobileActionTrigger
                onClick={applyBrakes}
                disabled={isBrakingActive}
                icon={ShieldAlert}
                label={isBrakingActive ? "BRAKING..." : "🛑 SLAM BRAKES!"}
                sublabel={isBrakingActive ? `-a = ${theoreticalDecel.toFixed(1)} m/s²` : "SPACEBAR OR TAP"}
                variant={isBrakingActive ? "secondary" : "danger"}
                isPulsing={!isBrakingActive}
                hotkey="SPACE"
                className="px-6 py-2 sm:px-8 sm:py-3 shadow-[0_0_30px_rgba(244,63,94,0.6)]"
              />
            </div>
          )}
        </div>
      } />
  );
}
