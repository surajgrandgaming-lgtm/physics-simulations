import {
  Target,
  ClipboardList,
  Star,
} from "lucide-react";
import { TopicSimulationsTabs, TopicSimulationItem } from "./TopicSimulationsTabs";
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
  const simulations = ((topicData as any)?.simulations || []) as TopicSimulationItem[];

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

      {/* Simulations List with Two Tabs */}
      <TopicSimulationsTabs simulations={simulations} base={base} />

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
