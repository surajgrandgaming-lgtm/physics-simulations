import Link from "next/link";
import {
  Gamepad2,
  Play,
  Target,
  ClipboardList,
  Star,
} from "lucide-react";
import physicsData from "@/data/physics.json";
import { PageShell } from "@/components/ui/PageShell";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { PageHeader } from "@/components/ui/PageHeader";
import { StatStrip } from "@/components/ui/StatStrip";
import { moduleSlug, subjectFromParam, titleCaseSlug, topicSlug } from "@/lib/theme";
import { ACCENT, SUBJECT_META } from "@/lib/theme";

interface Props {
  params: Promise<{ subject: string; module: string; topic: string }>;
}

export default async function TopicPage({ params }: Props) {
  const { subject, module, topic } = await params;
  const subjectId = subjectFromParam(subject);
  const meta = SUBJECT_META[subjectId];
  const accent = ACCENT[meta.accent];
  const base = `/${subject}/${module}/${topic}`;

  const moduleData = physicsData.modules.find((m) => moduleSlug(m.moduleName) === module);
  const topicData = moduleData?.topics.find((t) => {
    const slug = topicSlug(t.topicName);
    if (slug === topic) return true;
    if (topic === "uniform-motion" && slug === "1d-motion-deceleration") return true;
    return false;
  });

  const title = topicData?.topicName ?? titleCaseSlug(topic);
  const simulations = ((topicData as any)?.simulations || []) as {
    id: string;
    name: string;
    slug: string;
    title: string;
    description: string;
    sceneType?: string;
  }[];

  const blurb =
    (topicData as any)?.coreConcept ??
    "Choose a simulation below to launch the interactive 3D physics environment.";

  return (
    <PageShell accent={meta.accent}>
      <Breadcrumbs
        items={[
          { label: meta.name, href: `/${subject}` },
          { label: moduleData?.moduleName ?? titleCaseSlug(module), href: `/${subject}/${module}` },
          { label: title },
        ]}
      />

      <PageHeader
        accent={meta.accent}
        title={title}
        description={blurb}
        actions={
          <div className="glass-panel px-4 py-2 rounded-xl border border-white/10 text-xs font-semibold text-slate-300">
            <span className={accent.text}>3D Simulations: </span>
            <span className="text-white font-bold">{simulations.length} Available</span>
          </div>
        }
      />

      {/* Physics Formulas Quick Reference */}
      {(topicData as any)?.keyFormulas && (topicData as any).keyFormulas.length > 0 && (
        <div className="flex flex-wrap items-center gap-2 mb-6 sm:mb-8">
          <span className="text-xs font-mono text-slate-400 uppercase tracking-wider mr-1">Key Formulas:</span>
          {(topicData as any).keyFormulas.map((f: any, idx: number) => (
            <div
              key={idx}
              className="glass-panel px-3 py-1.5 rounded-xl border border-cyan-500/20 text-xs font-mono text-cyan-300 flex items-center gap-2"
            >
              <span className="text-slate-400">{f.label}:</span>
              <span className="font-semibold text-white">{f.formula}</span>
            </div>
          ))}
        </div>
      )}

      {/* Simulations List */}
      {simulations.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 sm:gap-6 lg:gap-8 mb-6 sm:mb-12">
          {simulations.map((sim) => (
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
                  href={`${base}/${sim.slug}`}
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
          <h3 className="text-lg font-bold text-white mb-1">No Simulations Yet</h3>
          <p className="text-slate-400 text-sm">
            Simulations for this topic are coming soon.
          </p>
        </div>
      )}

      <StatStrip
        items={[
          { icon: Target, label: "Target Accuracy", value: "95%+", accent: "cyan" },
          { icon: ClipboardList, label: "Active Simulations", value: `${simulations.length} Ready`, accent: "blue" },
          { icon: Star, label: "Max Mastery XP", value: "500 XP", accent: "yellow" },
        ]}
      />
    </PageShell>
  );
}
