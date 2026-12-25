"use client";

import { useMemo, useState } from "react";
import { RotateCcw } from "lucide-react";

type MotionType = "uniform" | "accelerating" | "slowing";
type GraphType = "distance" | "velocity";

const DURATION = 4;
const WIDTH = 680;
const HEIGHT = 260;

const PLOT = {
  left: 58,
  right: 658,
  top: 20,
  bottom: 212,
};

export default function MotionGraphExplorer() {
  const [motion, setMotion] = useState<MotionType>("uniform");
  const [graph, setGraph] = useState<GraphType>("distance");
  const [speed, setSpeed] = useState(4);
  const [time, setTime] = useState(2);

  // Calculate motion at any given time.
  const calculate = (t: number) => {
    let distance = 0;
    let velocity = 0;
    let acceleration = 0;

    if (motion === "uniform") {
      distance = speed * t;
      velocity = speed;
      acceleration = 0;
    }

    if (motion === "accelerating") {
      acceleration = speed / 2;
      velocity = acceleration * t;
      distance = 0.5 * acceleration * t * t;
    }

    if (motion === "slowing") {
      acceleration = -speed / DURATION;
      velocity = speed + acceleration * t;
      distance = speed * t + 0.5 * acceleration * t * t;
    }

    return { distance, velocity, acceleration };
  };

  // Generate points for drawing the graph.
  const points = useMemo(() => {
    return Array.from({ length: 101 }, (_, i) => {
      const t = (i / 100) * DURATION;
      const result = calculate(t);

      return {
        time: t,
        value:
          graph === "distance"
            ? result.distance
            : result.velocity,
      };
    });
  }, [motion, graph, speed]);

  // Fixed Y-axis maximum so the graph line visibly reacts when the slider changes.
  const maxValue =
    graph === "distance"
      ? motion === "slowing"
        ? 22
        : 44
      : motion === "accelerating"
        ? 22
        : 11;

  const xPosition = (t: number) =>
    PLOT.left + (t / DURATION) * (PLOT.right - PLOT.left);

  const yPosition = (value: number) =>
    PLOT.bottom -
    (value / maxValue) * (PLOT.bottom - PLOT.top);

  // Convert points into an SVG path.
  const graphPath = points
    .map((p, i) => {
      const x = xPosition(p.time);
      const y = yPosition(p.value);

      return `${i === 0 ? "M" : "L"} ${x} ${y}`;
    })
    .join(" ");

  const current = calculate(time);

  const currentValue =
    graph === "distance"
      ? current.distance
      : current.velocity;

  const motionLabel = {
    uniform: "Uniform speed",
    accelerating: "Accelerating motion",
    slowing: "Decelerating motion",
  }[motion];

  const handleReset = () => {
    setMotion("uniform");
    setGraph("distance");
    setSpeed(4);
    setTime(2);
  };

  return (
    <div className="w-full max-w-3xl mx-auto rounded-2xl border border-slate-200 bg-white p-3 sm:p-5 shadow-sm space-y-3 text-slate-900">
      {/* Compact Header with Reset */}
      <div className="flex items-start justify-between gap-2">
        <div>
          <h2 className="text-base sm:text-xl font-bold leading-tight">
            Motion Graph Explorer
          </h2>
          <p className="text-[11px] sm:text-xs text-slate-500 mt-0.5">
            Experiment with motion and understand graphs visually.
          </p>
        </div>
        <button
          type="button"
          onClick={handleReset}
          className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-[11px] font-semibold text-slate-600 hover:bg-slate-50 transition cursor-pointer shrink-0"
          title="Reset experiment"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Reset</span>
        </button>
      </div>

      {/* Motion selection (3-column compact row on mobile) */}
      <div className="grid grid-cols-3 gap-1.5">
        {(
          [
            ["uniform", "Uniform"],
            ["accelerating", "Accelerating"],
            ["slowing", "Slowing down"],
          ] as const
        ).map(([value, label]) => (
          <button
            key={value}
            type="button"
            onClick={() => setMotion(value)}
            className={`rounded-xl border px-2 py-2 text-[11px] sm:text-xs font-semibold transition cursor-pointer ${
              motion === value
                ? "bg-[#0284C7] text-white border-[#0284C7] shadow-xs"
                : "bg-white hover:bg-slate-50 border-slate-200 text-slate-700"
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {/* Graph type segmented toggle */}
      <div className="grid grid-cols-2 gap-1.5 bg-slate-100 p-1 rounded-xl">
        <button
          type="button"
          onClick={() => setGraph("distance")}
          className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition cursor-pointer ${
            graph === "distance"
              ? "bg-white text-sky-700 shadow-xs"
              : "text-slate-600 hover:text-slate-900"
          }`}
        >
          Distance – Time
        </button>

        <button
          type="button"
          onClick={() => setGraph("velocity")}
          className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition cursor-pointer ${
            graph === "velocity"
              ? "bg-white text-sky-700 shadow-xs"
              : "text-slate-600 hover:text-slate-900"
          }`}
        >
          Velocity – Time
        </button>
      </div>

      {/* Graph */}
      <div className="rounded-xl bg-slate-50 border border-slate-200/80 p-2 sm:p-3">
        <div className="flex justify-between items-center px-1 pb-1">
          <span className="font-semibold text-xs text-slate-800">
            {graph === "distance" ? "Distance vs Time" : "Velocity vs Time"}
          </span>
          <span className="text-[11px] text-sky-700 font-medium">
            {motionLabel}
          </span>
        </div>

        <svg
          viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
          className="w-full h-auto"
          role="img"
          aria-label={`${graph} time graph for ${motionLabel}`}
        >
          {/* Grid and Y-axis labels */}
          {[0, 1, 2, 3, 4].map((n) => {
            const value = (maxValue * n) / 4;
            const y = yPosition(value);

            return (
              <g key={n}>
                <line
                  x1={PLOT.left}
                  y1={y}
                  x2={PLOT.right}
                  y2={y}
                  stroke="#cbd5e1"
                  strokeDasharray="4 4"
                />
                <text
                  x={PLOT.left - 10}
                  y={y + 4}
                  textAnchor="end"
                  fontSize="12"
                  fill="#64748b"
                >
                  {value.toFixed(1)}
                </text>
              </g>
            );
          })}

          {/* X-axis grid */}
          {[0, 1, 2, 3, 4].map((n) => {
            const x = xPosition(n);

            return (
              <g key={n}>
                <line
                  x1={x}
                  y1={PLOT.top}
                  x2={x}
                  y2={PLOT.bottom}
                  stroke="#e2e8f0"
                />
                <text
                  x={x}
                  y={PLOT.bottom + 20}
                  textAnchor="middle"
                  fontSize="12"
                  fill="#64748b"
                >
                  {n}
                </text>
              </g>
            );
          })}

          {/* Axes */}
          <path
            d={`M ${PLOT.left} ${PLOT.top} V ${PLOT.bottom} H ${PLOT.right}`}
            stroke="#334155"
            strokeWidth="2"
            fill="none"
          />

          {/* Graph curve */}
          <path
            d={graphPath}
            fill="none"
            stroke="#0284C7"
            strokeWidth="3.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          {/* Current time indicator */}
          <line
            x1={xPosition(time)}
            y1={PLOT.top}
            x2={xPosition(time)}
            y2={PLOT.bottom}
            stroke="#f59e0b"
            strokeWidth="2"
            strokeDasharray="5 5"
          />

          {/* Current graph point */}
          <circle
            cx={xPosition(time)}
            cy={yPosition(currentValue)}
            r="6.5"
            fill="#f59e0b"
            stroke="white"
            strokeWidth="2.5"
          />

          {/* Axis titles */}
          <text
            x={(PLOT.left + PLOT.right) / 2}
            y={HEIGHT - 6}
            textAnchor="middle"
            fontSize="12"
            fill="#334155"
          >
            Time (seconds)
          </text>

          <text
            x="15"
            y={(PLOT.top + PLOT.bottom) / 2}
            textAnchor="middle"
            fontSize="12"
            fill="#334155"
            transform={`rotate(-90 15 ${(PLOT.top + PLOT.bottom) / 2})`}
          >
            {graph === "distance" ? "Distance (m)" : "Velocity (m/s)"}
          </text>
        </svg>
      </div>

      {/* Sliders */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div className="space-y-1">
          <div className="flex justify-between items-center text-xs">
            <label className="font-semibold text-slate-700">
              {motion === "accelerating"
                ? "Acceleration scale"
                : motion === "slowing"
                  ? "Initial velocity"
                  : "Speed"}
            </label>
            <span className="font-bold text-sky-700">{speed}</span>
          </div>
          <input
            type="range"
            min="1"
            max="10"
            step="1"
            value={speed}
            onChange={(e) => setSpeed(Number(e.target.value))}
            className="w-full accent-[#0284C7] cursor-pointer"
          />
        </div>

        <div className="space-y-1">
          <div className="flex justify-between items-center text-xs">
            <label className="font-semibold text-slate-700">Explore time</label>
            <span className="font-bold text-sky-700">{time.toFixed(1)} s</span>
          </div>
          <input
            type="range"
            min="0"
            max={DURATION}
            step="0.1"
            value={time}
            onChange={(e) => setTime(Number(e.target.value))}
            className="w-full accent-amber-500 cursor-pointer"
          />
        </div>
      </div>

      {/* Live values (3-column compact row on mobile) */}
      <div className="grid grid-cols-3 gap-2">
        {[
          {
            label: "Distance",
            value: `${current.distance.toFixed(2)} m`,
          },
          {
            label: "Velocity",
            value: `${current.velocity.toFixed(2)} m/s`,
          },
          {
            label: "Accel",
            value: `${current.acceleration.toFixed(2)} m/s²`,
          },
        ].map((item) => (
          <div
            key={item.label}
            className="rounded-xl bg-slate-50 border border-slate-200/80 p-2 text-center"
          >
            <p className="text-[10px] text-slate-500 uppercase font-semibold">
              {item.label}
            </p>
            <p className="text-xs sm:text-sm font-bold text-slate-900 mt-0.5 whitespace-nowrap">
              {item.value}
            </p>
          </div>
        ))}
      </div>

      {/* Explanation */}
      <div className="rounded-xl bg-sky-50 border border-sky-200/80 p-3">
        <h3 className="font-semibold text-xs text-sky-900">
          What is happening?
        </h3>
        <p className="text-xs text-sky-900/90 mt-1 leading-snug">
          {motion === "uniform" &&
            "The object moves at a constant speed. Its distance increases equally in every second, so the distance-time graph is a straight line."}

          {motion === "accelerating" &&
            "The object starts from rest and accelerates uniformly. Its velocity increases with time, and the distance-time graph becomes progressively steeper."}

          {motion === "slowing" &&
            "The object starts with an initial velocity and slows down uniformly until it stops. Its distance continues increasing, but the graph becomes less steep."}
        </p>
      </div>
    </div>
  );
}
