import { notFound } from "next/navigation";
import { getSimulationConfig } from "@/lib/loader";
import { ChallengeSessionProvider } from "@/features/challenges/ChallengeSessionProvider";
import CanvasClient from "@/features/challenges/CanvasClient";
import { ChallengeControlsClient } from "@/features/challenges/ChallengeControlsClient";

interface Props {
  params: Promise<{ subject: string; module: string; topic: string; sim: string }>;
}

export default async function SimulationPage({ params }: Props) {
  const { subject, module, topic, sim } = await params;
  if (subject !== "physics") {
    notFound();
  }

  let config;
  try {
    config = await getSimulationConfig(subject, module, topic, sim);
  } catch {
    notFound();
  }

  if (!config) notFound();

  return (
    <ChallengeSessionProvider sceneType={config.sceneType}>
      <div className="relative w-screen h-[100dvh] overflow-hidden bg-[#060B18] select-none">
        {/* 3D Simulation Canvas (Full Stage Background) */}
        <div className="absolute inset-0 w-full h-full z-0">
          <CanvasClient config={config} />
        </div>

        {/* Game HUD & Controls (Floating Overlay Layer) */}
        <div className="absolute inset-0 w-full h-full z-10 pointer-events-none">
          <ChallengeControlsClient config={config} />
        </div>
      </div>
    </ChallengeSessionProvider>
  );
}
