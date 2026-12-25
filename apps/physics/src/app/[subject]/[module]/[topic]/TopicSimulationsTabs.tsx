"use client";

import { useState } from "react";
import Link from "next/link";
import { Gamepad2, HelpCircle, Play } from "lucide-react";

export interface TopicSimulationItem {
  id: string;
  name: string;
  slug: string;
  title: string;
  description: string;
  sceneType?: string;
  category?: "interactive" | "question";
}

interface TopicSimulationsTabsProps {
  simulations: TopicSimulationItem[];
  base: string;
}

export function TopicSimulationsTabs({ simulations, base }: TopicSimulationsTabsProps) {
  const regularSims = simulations.filter((s) => s.category !== "interactive");
  const interactiveSims = simulations.filter((s) => s.category === "interactive");

  const [activeTab, setActiveTab] = useState<"simulations" | "interactive">("simulations");

  const visibleSims = activeTab === "simulations" ? regularSims : interactiveSims;

  return (
    <div>
      {/* Two-Tab Switcher */}
      <div className="flex flex-wrap items-center gap-2 mb-6 sm:mb-8">
        <button
          type="button"
          onClick={() => setActiveTab("simulations")}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl border text-xs sm:text-sm font-bold uppercase tracking-wider transition-all cursor-pointer ${
            activeTab === "simulations"
              ? "bg-cyan-500/20 border-cyan-400/60 text-cyan-300 shadow-[0_0_20px_rgba(6,182,212,0.2)]"
              : "glass-panel border-white/10 text-slate-400 hover:text-white hover:border-white/20"
          }`}
        >
          <Gamepad2 className="w-4 h-4" />
          <span>Simulations</span>
          <span className="px-2 py-0.5 rounded-full text-[10px] bg-white/10 text-slate-200">
            {regularSims.length}
          </span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab("interactive")}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl border text-xs sm:text-sm font-bold uppercase tracking-wider transition-all cursor-pointer ${
            activeTab === "interactive"
              ? "bg-cyan-500/20 border-cyan-400/60 text-cyan-300 shadow-[0_0_20px_rgba(6,182,212,0.2)]"
              : "glass-panel border-white/10 text-slate-400 hover:text-white hover:border-white/20"
          }`}
        >
          <Gamepad2 className="w-4 h-4" />
          <span>Interactive Simulation</span>
          <span className="px-2 py-0.5 rounded-full text-[10px] bg-white/10 text-slate-200">
            {interactiveSims.length}
          </span>
        </button>
      </div>

      {/* Cards Grid */}
      {visibleSims.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 sm:gap-6 lg:gap-8 mb-6 sm:mb-12">
          {visibleSims.map((sim) => (
            <div
              key={sim.id}
              className="glass-card glass-card-glow-cyan rounded-3xl p-6 sm:p-8 border border-cyan-500/30 flex flex-col justify-between group transition-all duration-300 hover:-translate-y-1"
            >
              <div>
                <div className="flex items-center justify-between mb-4">
                  <span className="px-3 py-1 rounded-full text-[11px] font-bold uppercase tracking-wider border bg-cyan-500/10 border-cyan-500/30 text-cyan-400">
                    {sim.name}
                  </span>
                  <div className="p-2 rounded-xl bg-white/5 border border-white/10 text-cyan-400">
                    <Gamepad2 className="w-5 h-5" />
                  </div>
                </div>

                <h3 className="text-xl sm:text-2xl font-bold text-white mb-2 group-hover:text-cyan-300 transition-colors">
                  {sim.title}
                </h3>
                <p className="text-slate-400 text-xs sm:text-sm leading-relaxed mb-6">
                  {sim.description}
                </p>
              </div>

              <div className="pt-4 border-t border-white/5">
                <Link
                  href={activeTab === "interactive" ? `${base}/interactive/${sim.slug}` : `${base}/${sim.slug}`}
                  className="w-full py-3 px-4 rounded-xl border font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2 transition-all bg-cyan-500/15 border-cyan-500/40 text-cyan-300 hover:bg-cyan-500 hover:text-slate-950 shadow-[0_0_20px_rgba(6,182,212,0.25)]"
                >
                  <Play className="w-3.5 h-3.5 fill-current" />
                  <span>Launch {sim.name}</span>
                </Link>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="glass-panel rounded-3xl p-8 border border-white/10 text-center mb-6 sm:mb-12">
          <Gamepad2 className="w-10 h-10 text-slate-500 mx-auto mb-3" />
          <h3 className="text-lg font-bold text-white mb-1">
            No {activeTab === "simulations" ? "Simulations" : "Interactive Simulations"} Yet
          </h3>
          <p className="text-slate-400 text-sm">
            {activeTab === "simulations"
              ? "Simulations for this topic are coming soon."
              : "Interactive simulations for this topic are coming soon."}
          </p>
        </div>
      )}
    </div>
  );
}
