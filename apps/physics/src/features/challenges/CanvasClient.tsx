"use client";
/**
 * CanvasClient.tsx — Client Component wrapper for the Three.js canvas.
 *
 * DIRECTIVE 1 COMPLIANCE:
 * This is a "use client" component. next/dynamic with { ssr: false } is ONLY
 * allowed in Client Components. This ensures Three.js/R3F code NEVER executes
 * during server-side rendering.
 *
 * Config is passed as a serializable prop from the Server Component (page.tsx).
 */

import dynamic from "next/dynamic";
import type { ChallengeConfig } from "@/content/schemas/challenge.schema";

const LoadingFallback = () => (
  <div className="w-full h-full flex items-center justify-center bg-[#070d1e]">
    <div className="text-center">
      <div className="w-10 h-10 border-2 border-cyan-400 border-t-transparent rounded-full animate-spin mx-auto mb-3" />
      <p className="text-slate-400 text-sm">Loading 3D scene…</p>
    </div>
  </div>
);

const GeoSyncScene = dynamic(
  () =>
    import(
      "@/three/challenges/physics/orbital-balance/GeoSyncScene"
    ).then((mod) => mod.GeoSyncScene),
  {
    ssr: false,
    loading: LoadingFallback,
  }
);

const EscapeVelocityScene = dynamic(
  () =>
    import(
      "@/three/challenges/physics/escape-velocity/EscapeVelocityScene"
    ).then((mod) => mod.EscapeVelocityScene),
  {
    ssr: false,
    loading: LoadingFallback,
  }
);

const KeplerSecondLawScene = dynamic(
  () =>
    import(
      "@/three/challenges/physics/keplers-2nd-law/KeplerSecondLawScene"
    ).then((mod) => mod.KeplerSecondLawScene),
  {
    ssr: false,
    loading: LoadingFallback,
  }
);

const GravitationalFieldsScene = dynamic(
  () =>
    import(
      "@/three/challenges/physics/gravitational-fields/GravitationalFieldsScene"
    ).then((mod) => mod.GravitationalFieldsScene),
  {
    ssr: false,
    loading: LoadingFallback,
  }
);

const HohmannTransfersScene = dynamic(
  () =>
    import(
      "@/three/challenges/physics/hohmann-transfers/HohmannTransfersScene"
    ),
  {
    ssr: false,
    loading: LoadingFallback,
  }
);

const CalorimetryScene = dynamic(
  () =>
    import(
      "@/three/challenges/physics/calorimetry/CalorimetryScene"
    ),
  {
    ssr: false,
    loading: LoadingFallback,
  }
);

const ThermalExpansionScene = dynamic(
  () =>
    import(
      "@/three/challenges/physics/thermal-expansion/ThermalExpansionScene"
    ),
  {
    ssr: false,
    loading: LoadingFallback,
  }
);

const KineticTheoryScene = dynamic(
  () =>
    import(
      "@/three/challenges/physics/kinetic-theory/KineticTheoryScene"
    ).then((mod) => mod.KineticTheoryScene),
  {
    ssr: false,
    loading: LoadingFallback,
  }
);

const FirstLawScene = dynamic(
  () =>
    import(
      "@/three/challenges/physics/first-law/FirstLawScene"
    ).then((mod) => mod.FirstLawScene),
  {
    ssr: false,
    loading: LoadingFallback,
  }
);

const HeatTransferScene = dynamic(
  () =>
    import(
      "@/three/challenges/physics/heat-transfer/HeatTransferScene"
    ).then((mod) => mod.HeatTransferScene),
  {
    ssr: false,
    loading: LoadingFallback,
  }
);

const GravityScannerScene = dynamic(
  () =>
    import("@/three/challenges/physics/simple-pendulum/GravityScannerScene")
      .then((mod) => mod.GravityScannerScene),
  { ssr: false, loading: LoadingFallback }
);

const SimpleHarmonicMotionScene = dynamic(
  () =>
    import(
      "@/three/challenges/physics/simple-harmonic-motion/SimpleHarmonicMotionScene"
    ).then((mod) => mod.SimpleHarmonicMotionScene),
  {
    ssr: false,
    loading: LoadingFallback,
  }
);

const DampedOscillationsScene = dynamic(
  () =>
    import(
      "@/three/challenges/physics/damped-oscillations/DampedOscillationsScene"
    ).then((mod) => mod.DampedOscillationsScene),
  {
    ssr: false,
    loading: LoadingFallback,
  }
);

const StandingWavesScene = dynamic(
  () =>
    import(
      "@/three/challenges/physics/standing-waves/StandingWavesScene"
    ).then((mod) => mod.StandingWavesScene),
  {
    ssr: false,
    loading: LoadingFallback,
  }
);

const SonicBoomScene = dynamic(
  () =>
    import(
      "@/three/challenges/physics/doppler-effect/SonicBoomScene"
    ).then((mod) => mod.SonicBoomScene),
  {
    ssr: false,
    loading: LoadingFallback,
  }
);

const ParticleDeflectorScene = dynamic(
  () =>
    import(
      "@/three/challenges/physics/electric-fields/ParticleDeflectorScene"
    ).then((mod) => mod.ParticleDeflectorScene),
  {
    ssr: false,
    loading: LoadingFallback,
  }
);

const FaradayShieldScene = dynamic(
  () =>
    import(
      "@/three/challenges/physics/gauss-law/FaradayShieldScene"
    ).then((mod) => mod.FaradayShieldScene),
  {
    ssr: false,
    loading: LoadingFallback,
  }
);

const DielectricSliderScene = dynamic(
  () =>
    import(
      "@/three/challenges/physics/capacitors/DielectricSliderScene"
    ).then((mod) => mod.DielectricSliderScene),
  {
    ssr: false,
    loading: LoadingFallback,
  }
);

const DualLoopGridScene = dynamic(
  () =>
    import(
      "@/three/challenges/physics/dc-circuits/DualLoopGridScene"
    ).then((mod) => mod.DualLoopGridScene),
  {
    ssr: false,
    loading: LoadingFallback,
  }
);

const MetrologyBenchScene = dynamic(
  () =>
    import(
      "@/three/challenges/physics/measurement-instruments/MetrologyBenchScene"
    ).then((mod) => mod.MetrologyBenchScene),
  {
    ssr: false,
    loading: LoadingFallback,
  }
);

const LorentzForceScene = dynamic(
  () =>
    import(
      "@/three/challenges/physics/lorentz-force/LorentzForceScene"
    ).then((mod) => mod.LorentzForceScene),
  {
    ssr: false,
    loading: LoadingFallback,
  }
);

const MagneticFieldsScene = dynamic(
  () =>
    import(
      "@/three/challenges/physics/magnetic-fields/MagneticFieldsScene"
    ).then((mod) => mod.MagneticFieldsScene),
  {
    ssr: false,
    loading: LoadingFallback,
  }
);

const AcCircuitsScene = dynamic(
  () =>
    import(
      "@/three/challenges/physics/ac-circuits/AcCircuitsScene"
    ).then((mod) => mod.AcCircuitsScene),
  {
    ssr: false,
    loading: LoadingFallback,
  }
);

const TransformersScene = dynamic(
  () =>
    import(
      "@/three/challenges/physics/transformers/TransformersScene"
    ).then((mod) => mod.TransformersScene),
  {
    ssr: false,
    loading: LoadingFallback,
  }
);

const MotionalEmfScene = dynamic(
  () =>
    import(
      "@/three/challenges/physics/electromagnetic-induction/MotionalEmfScene"
    ).then((mod) => mod.MotionalEmfScene),
  {
    ssr: false,
    loading: LoadingFallback,
  }
);

const CraneBoomScene = dynamic(
  () =>
    import(
      "@/three/challenges/physics/rotational-equilibrium/CraneBoomScene"
    ).then((mod) => mod.CraneBoomScene),
  {
    ssr: false,
    loading: LoadingFallback,
  }
);

const SatelliteSpinScene = dynamic(
  () =>
    import(
      "@/three/challenges/physics/angular-momentum/SatelliteSpinScene"
    ).then((mod) => mod.SatelliteSpinScene),
  {
    ssr: false,
    loading: LoadingFallback,
  }
);

const SkidToRollScene = dynamic(
  () =>
    import(
      "@/three/challenges/physics/pure-rolling/SkidToRollScene"
    ).then((mod) => mod.SkidToRollScene),
  {
    ssr: false,
    loading: LoadingFallback,
  }
);

const QuantumRailScene = dynamic(
  () =>
    import(
      "@/three/challenges/physics/collisions/QuantumRailScene"
    ).then((mod) => mod.QuantumRailScene),
  {
    ssr: false,
    loading: LoadingFallback,
  }
);

const CyberSeesawScene = dynamic(
  () =>
    import(
      "@/three/challenges/physics/center-of-mass/CyberSeesawScene"
    ).then((mod) => mod.CyberSeesawScene),
  {
    ssr: false,
    loading: LoadingFallback,
  }
);

const BungeeDropScene = dynamic(
  () =>
    import(
      "@/three/challenges/physics/work-energy/BungeeDropScene"
    ).then((mod) => mod.BungeeDropScene),
  {
    ssr: false,
    loading: LoadingFallback,
  }
);

const MountainTruckScene = dynamic(
  () =>
    import(
      "@/three/challenges/physics/friction-banking/MountainTruckScene"
    ).then((mod) => mod.MountainTruckScene),
  {
    ssr: false,
    loading: LoadingFallback,
  }
);

const BankedCurveScene = dynamic(
  () =>
    import(
      "@/three/challenges/physics/friction-banking/BankedCurveScene"
    ).then((mod) => mod.BankedCurveScene),
  {
    ssr: false,
    loading: LoadingFallback,
  }
);

const AtwoodElevatorScene = dynamic(
  () =>
    import(
      "@/three/challenges/physics/atwood-machine/AtwoodElevatorScene"
    ).then((mod) => mod.AtwoodElevatorScene),
  {
    ssr: false,
    loading: LoadingFallback,
  }
);

const TableclothScene = dynamic(
  () =>
    import(
      "@/three/challenges/physics/static-breakaway/TableclothScene"
    ).then((mod) => mod.TableclothScene),
  {
    ssr: false,
    loading: LoadingFallback,
  }
);

const AsteroidDeflectionScene = dynamic(
  () =>
    import(
      "@/three/challenges/physics/inertia/AsteroidDeflectionScene"
    ).then((mod) => mod.AsteroidDeflectionScene),
  {
    ssr: false,
    loading: LoadingFallback,
  }
);

const MountainSummitScene = dynamic(
  () =>
    import(
      "@/three/challenges/physics/inclined-projectiles/MountainSummitScene"
    ).then((mod) => mod.MountainSummitScene),
  {
    ssr: false,
    loading: LoadingFallback,
  }
);

const CastleSiegeScene = dynamic(
  () =>
    import(
      "@/three/challenges/physics/2d-projectiles/CastleSiegeScene"
    ).then((mod) => mod.CastleSiegeScene),
  {
    ssr: false,
    loading: LoadingFallback,
  }
);

const UmbrellaTiltScene = dynamic(
  () =>
    import(
      "@/three/challenges/physics/vectors-river-rain/UmbrellaTiltScene"
    ).then((mod) => mod.UmbrellaTiltScene),
  {
    ssr: false,
    loading: LoadingFallback,
  }
);

const TableclothPullScene = dynamic(
  () =>
    import(
      "@/three/challenges/physics/tablecloth-pull/TableclothPullScene"
    ).then((mod) => mod.TableclothPullScene),
  {
    ssr: false,
    loading: LoadingFallback,
  }
);

const EmergencyStopScene = dynamic(
  () =>
    import(
      "@/three/challenges/physics/1d-motion-deceleration/EmergencyStopScene"
    ).then((mod) => mod.EmergencyStopScene),
  {
    ssr: false,
    loading: LoadingFallback,
  }
);

const LastHundredMetersScene = dynamic(
  () =>
    import(
      "@/three/challenges/physics/1d-motion-deceleration/LastHundredMetersScene"
    ).then((mod) => mod.LastHundredMetersScene),
  {
    ssr: false,
    loading: LoadingFallback,
  }
);

const DeceleratingBulletScene = dynamic(
  () =>
    import(
      "@/three/challenges/physics/1d-motion-deceleration/DeceleratingBulletScene"
    ).then((mod) => mod.DeceleratingBulletScene),
  {
    ssr: false,
    loading: LoadingFallback,
  }
);

const GhostDriverScene = dynamic(
  () =>
    import(
      "@/three/challenges/physics/relative-motion/GhostDriverScene"
    ).then((mod) => mod.GhostDriverScene),
  {
    ssr: false,
    loading: LoadingFallback,
  }
);

const LastGapScene = dynamic(
  () =>
    import(
      "@/three/challenges/physics/relative-motion/LastGapScene"
    ).then((mod) => mod.LastGapScene),
  {
    ssr: false,
    loading: LoadingFallback,
  }
);

const AirDropInterceptionScene = dynamic(
  () =>
    import(
      "@/three/challenges/physics/relative-motion/AirDropInterceptionScene"
    ).then((mod) => mod.AirDropInterceptionScene),
  {
    ssr: false,
    loading: LoadingFallback,
  }
);

const EscapeArtistScene = dynamic(
  () =>
    import(
      "@/three/challenges/physics/relative-motion/EscapeArtistScene"
    ).then((mod) => mod.EscapeArtistScene),
  {
    ssr: false,
    loading: LoadingFallback,
  }
);

const RayOpticsScene = dynamic(
  () =>
    import(
      "@/three/challenges/physics/ray-optics/RayOpticsScene"
    ).then((mod) => mod.RayOpticsScene),
  {
    ssr: false,
    loading: LoadingFallback,
  }
);

const WaveOpticsScene = dynamic(
  () =>
    import(
      "@/three/challenges/physics/wave-optics/WaveOpticsScene"
    ).then((mod) => mod.WaveOpticsScene),
  {
    ssr: false,
    loading: LoadingFallback,
  }
);

const PhotoelectricScene = dynamic(
  () =>
    import(
      "@/three/challenges/physics/photoelectric-effect/PhotoelectricScene"
    ).then((mod) => mod.PhotoelectricScene),
  {
    ssr: false,
    loading: LoadingFallback,
  }
);

const BohrModelScene = dynamic(
  () =>
    import(
      "@/three/challenges/physics/bohr-model/BohrModelScene"
    ).then((mod) => mod.BohrModelScene),
  {
    ssr: false,
    loading: LoadingFallback,
  }
);

const AverageSpeedScene = dynamic(
  () =>
    import(
      "@/three/challenges/physics/speed-velocity-steady-motion/AverageSpeedScene"
    ).then((mod) => mod.AverageSpeedScene),
  {
    ssr: false,
    loading: LoadingFallback,
  }
);

const ThreeAcceleratorsScene = dynamic(
  () =>
    import(
      "@/three/challenges/physics/acceleration-speeding-up/ThreeAcceleratorsScene"
    ).then((mod) => mod.ThreeAcceleratorsScene),
  {
    ssr: false,
    loading: LoadingFallback,
  }
);

const GravityLaunchScene = dynamic(
  () =>
    import(
      "@/three/challenges/physics/falling-throwing-gravity/GravityLaunchScene"
    ).then((mod) => mod.GravityLaunchScene),
  {
    ssr: false,
    loading: LoadingFallback,
  }
);

const VariableForceScene = dynamic(
  () =>
    import(
      "@/three/challenges/physics/when-acceleration-keeps-changing/VariableForceScene"
    ).then((mod) => mod.VariableForceScene),
  {
    ssr: false,
    loading: LoadingFallback,
  }
);

const GraphToRoadScene = dynamic(
  () =>
    import(
      "@/three/challenges/physics/reading-drawing-motion-graphs/GraphToRoadScene"
    ).then((mod) => mod.GraphToRoadScene),
  {
    ssr: false,
    loading: LoadingFallback,
  }
);

const PathShortcutScene = dynamic(
  () =>
    import(
      "@/three/challenges/physics/rest-motion-distance-displacement/PathShortcutScene"
    ).then((mod) => mod.PathShortcutScene),
  {
    ssr: false,
    loading: LoadingFallback,
  }
);

const NuclearPhysicsScene = dynamic(
  () =>
    import(
      "@/three/challenges/physics/nuclear-physics/NuclearPhysicsScene"
    ).then((mod) => mod.NuclearPhysicsScene),
  {
    ssr: false,
    loading: LoadingFallback,
  }
);

interface Props {
  config: any;
}

export default function CanvasClient({ config }: Props) {
  const sceneType = config?.sceneType;

  if (sceneType === "ray-optics" || sceneType === "ray-optic") {
    return (
      <div className="w-full h-full">
        <RayOpticsScene />
      </div>
    );
  }

  if (sceneType === "wave-optics" || sceneType === "wave-optic" || sceneType === "ydse") {
    return (
      <div className="w-full h-full">
        <WaveOpticsScene />
      </div>
    );
  }

  if (sceneType === "photoelectric-effect" || sceneType === "photoelectric" || sceneType === "dual-nature") {
    return (
      <div className="w-full h-full">
        <PhotoelectricScene />
      </div>
    );
  }

  if (sceneType === "bohr-model" || sceneType === "bohr" || sceneType.includes("bohr") || sceneType.includes("hydrogen-atom")) {
    return (
      <div className="w-full h-full">
        <BohrModelScene />
      </div>
    );
  }

  if (sceneType === "nuclear-physics" || sceneType === "nuclear" || sceneType.includes("nuclear") || sceneType.includes("radioactivity") || sceneType.includes("decay")) {
    return (
      <div className="w-full h-full">
        <NuclearPhysicsScene />
      </div>
    );
  }

  if (sceneType === "transformers" || sceneType === "transformer") {
    return (
      <div className="w-full h-full">
        <TransformersScene />
      </div>
    );
  }
  if (sceneType === "ac-circuits" || sceneType === "alternating-current" || sceneType === "rlc-resonance") {
    return (
      <div className="w-full h-full">
        <AcCircuitsScene />
      </div>
    );
  }
  if (sceneType === "motional-emf-bench" || sceneType === "electromagnetic-induction" || sceneType === "motional-emf") {
    return (
      <div className="w-full h-full">
        <MotionalEmfScene />
      </div>
    );
  }
  if (sceneType === "magnetic-bench" || sceneType === "magnetic-fields") {
    return (
      <div className="w-full h-full">
        <MagneticFieldsScene />
      </div>
    );
  }
  if (sceneType === "solenoid-drift-chamber" || sceneType === "lorentz-force") {
    return (
      <div className="w-full h-full">
        <LorentzForceScene />
      </div>
    );
  }
  if (sceneType === "escape-velocity") {
    return (
      <div className="w-full h-full">
        <EscapeVelocityScene />
      </div>
    );
  }
  if (sceneType === "keplers-2nd-law") {
    return (
      <div className="w-full h-full">
        <KeplerSecondLawScene />
      </div>
    );
  }
  if (sceneType === "gravitational-fields") {
    return (
      <div className="w-full h-full">
        <GravitationalFieldsScene />
      </div>
    );
  }
  if (sceneType === "hohmann-transfers") {
    return (
      <div className="w-full h-full">
        <HohmannTransfersScene />
      </div>
    );
  }
  if (sceneType === "calorimetry") {
    return (
      <div className="w-full h-full">
        <CalorimetryScene />
      </div>
    );
  }
  if (sceneType === "thermal-expansion") {
    return (
      <div className="w-full h-full">
        <ThermalExpansionScene />
      </div>
    );
  }
  if (sceneType === "kinetic-theory") {
    return (
      <div className="w-full h-full">
        <KineticTheoryScene />
      </div>
    );
  }
  if (sceneType === "first-law") {
    return (
      <div className="w-full h-full">
        <FirstLawScene />
      </div>
    );
  }
  if (sceneType === "heat-transfer") {
    return (
      <div className="w-full h-full">
        <HeatTransferScene />
      </div>
    );
  }
  if (sceneType === "gravity-scanner") {
    return (
      <div className="w-full h-full">
        <GravityScannerScene />
      </div>
    );
  }
  if (sceneType === "damped-oscillations") {
    return (
      <div className="w-full h-full">
        <DampedOscillationsScene />
      </div>
    );
  }
  if (sceneType === "standing-waves") {
    return (
      <div className="w-full h-full">
        <StandingWavesScene />
      </div>
    );
  }
  if (sceneType === "sonic-boom") {
    return (
      <div className="w-full h-full">
        <SonicBoomScene />
      </div>
    );
  }
  if (sceneType === "particle-deflector") {
    return (
      <div className="w-full h-full">
        <ParticleDeflectorScene />
      </div>
    );
  }
  if (sceneType === "faraday-shield") {
    return (
      <div className="w-full h-full">
        <FaradayShieldScene />
      </div>
    );
  }
  if (sceneType === "dielectric-slider") {
    return (
      <div className="w-full h-full">
        <DielectricSliderScene />
      </div>
    );
  }
  if (sceneType === "dual-loop-grid" || sceneType === "meter-bridge") {
    return (
      <div className="w-full h-full">
        <DualLoopGridScene />
      </div>
    );
  }
  if (sceneType === "metrology-bench" || sceneType === "measurement-instruments") {
    return (
      <div className="w-full h-full">
        <MetrologyBenchScene />
      </div>
    );
  }
  if (sceneType === "simple-harmonic-motion") {
    return (
      <div className="w-full h-full">
        <SimpleHarmonicMotionScene />
      </div>
    );
  }
  if (sceneType === "geo-sync") {
    return (
      <div className="w-full h-full">
        <GeoSyncScene />
      </div>
    );
  }
  if (sceneType === "crane-boom") {
    return (
      <div className="w-full h-full">
        <CraneBoomScene />
      </div>
    );
  }
  if (sceneType === "satellite-spin") {
    return (
      <div className="w-full h-full">
        <SatelliteSpinScene config={config} />
      </div>
    );
  }
  if (sceneType === "skid-to-roll") {
    return (
      <div className="w-full h-full">
        <SkidToRollScene config={config} />
      </div>
    );
  }
  if (sceneType === "quantum-rail") {
    return (
      <div className="w-full h-full">
        <QuantumRailScene config={config} />
      </div>
    );
  }
  if (sceneType === "cyber-seesaw") {
    return (
      <div className="w-full h-full">
        <CyberSeesawScene config={config} />
      </div>
    );
  }
  if (sceneType === "bungee-drop") {
    return (
      <div className="w-full h-full">
        <BungeeDropScene config={config} />
      </div>
    );
  }
  if (sceneType === "mountain-truck") {
    return (
      <div className="w-full h-full">
        <MountainTruckScene config={config} />
      </div>
    );
  }
  if (sceneType === "banked-curve") {
    return (
      <div className="w-full h-full">
        <BankedCurveScene config={config} />
      </div>
    );
  }
  if (sceneType === "atwood-elevator") {
    return (
      <div className="w-full h-full">
        <AtwoodElevatorScene config={config} />
      </div>
    );
  }
  if (sceneType === "static-breakaway") {
    return (
      <div className="w-full h-full">
        <TableclothScene config={config} />
      </div>
    );
  }


  if (sceneType === "asteroid-deflection") {
    return (
      <div className="w-full h-full">
        <AsteroidDeflectionScene config={config} />
      </div>
    );
  }

  if (sceneType === "mountain-summit-siege") {
    return (
      <div className="w-full h-full">
        <MountainSummitScene config={config} />
      </div>
    );
  }

  if (sceneType === "castle-siege") {
    return (
      <div className="w-full h-full">
        <CastleSiegeScene config={config} />
      </div>
    );
  }

  if (sceneType === "umbrella-tilt") {
    return (
      <div className="w-full h-full">
        <UmbrellaTiltScene config={config} />
      </div>
    );
  }

  if (sceneType === "air-drop-interception") {
    return (
      <div className="w-full h-full">
        <AirDropInterceptionScene config={config} />
      </div>
    );
  }

  if (sceneType === "the-escape-artist") {
    return (
      <div className="w-full h-full">
        <EscapeArtistScene config={config} />
      </div>
    );
  }

  if (sceneType === "ghost-driver") {
    return (
      <div className="w-full h-full">
        <GhostDriverScene config={config} />
      </div>
    );
  }

  if (sceneType === "the-last-gap") {
    return (
      <div className="w-full h-full">
        <LastGapScene config={config} />
      </div>
    );
  }

  if (sceneType === "emergency-stop") {
    return (
      <div className="w-full h-full">
        <EmergencyStopScene config={config} />
      </div>
    );
  }

  if (sceneType === "last-hundred-meters") {
    return (
      <div className="w-full h-full">
        <LastHundredMetersScene config={config} />
      </div>
    );
  }

  if (sceneType === "average-speed-lab") {
    return (
      <div className="w-full h-full">
        <AverageSpeedScene config={config} />
      </div>
    );
  }

  if (sceneType === "three-accelerators") {
    return (
      <div className="w-full h-full">
        <ThreeAcceleratorsScene />
      </div>
    );
  }

  if (sceneType === "gravity-launch") {
    return (
      <div className="w-full h-full">
        <GravityLaunchScene />
      </div>
    );
  }

  if (sceneType === "variable-force-lab") {
    return (
      <div className="w-full h-full">
        <VariableForceScene />
      </div>
    );
  }

  if (sceneType === "graph-to-road-lab") {
    return (
      <div className="w-full h-full">
        <GraphToRoadScene />
      </div>
    );
  }

  if (sceneType === "path-vs-shortcut") {
    return (
      <div className="w-full h-full">
        <PathShortcutScene config={config} />
      </div>
    );
  }

  if (sceneType === "decelerating-bullet") {
    return (
      <div className="w-full h-full">
        <DeceleratingBulletScene config={config} />
      </div>
    );
  }

  return (
    <div className="w-full h-full">
      <TableclothPullScene config={config} />
    </div>
  );
}

