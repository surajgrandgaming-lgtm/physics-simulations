import { INTERACTIVE_SIM_REGISTRY } from "@/interactive-sim/registry";
import SimulationPage from "../../[sim]/page";

interface Props {
  params: Promise<{ subject: string; module: string; topic: string; sim: string }>;
}

export default async function InteractiveSimulationPage({ params }: Props) {
  const { sim } = await params;
  const InteractiveSim = INTERACTIVE_SIM_REGISTRY[sim];

  if (InteractiveSim) {
    return (
      <div className="min-h-[100dvh] bg-slate-50 p-2 sm:p-4 flex items-start sm:items-center justify-center">
        <InteractiveSim />
      </div>
    );
  }

  return <SimulationPage params={params} />;
}
