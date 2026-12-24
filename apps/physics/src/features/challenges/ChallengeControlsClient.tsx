"use client";

import { GravitationalFieldsControls } from "@/features/challenges/topics/physics/gravitational-fields/GravitationalFieldsControls";
import HohmannTransfersControls from "@/features/challenges/topics/physics/hohmann-transfers/HohmannTransfersControls";
import { CalorimetryControls } from "@/features/challenges/topics/physics/calorimetry/CalorimetryControls";
import { ThermalExpansionControls } from "@/features/challenges/topics/physics/thermal-expansion/ThermalExpansionControls";
import { KineticTheoryControls } from "@/features/challenges/topics/physics/kinetic-theory/KineticTheoryControls";
import { FirstLawControls } from "@/features/challenges/topics/physics/first-law/FirstLawControls";
import { HeatTransferControls } from "@/features/challenges/topics/physics/heat-transfer/HeatTransferControls";
import { SimpleHarmonicMotionControls } from "@/features/challenges/topics/physics/simple-harmonic-motion/SimpleHarmonicMotionControls";
import { GravityScannerControls } from "@/features/challenges/topics/physics/simple-pendulum/GravityScannerControls";
import { DampedOscillationsControls } from "@/features/challenges/topics/physics/damped-oscillations/DampedOscillationsControls";
import { StandingWavesControls } from "@/features/challenges/topics/physics/standing-waves/StandingWavesControls";
import { SonicBoomControls } from "@/features/challenges/topics/physics/doppler-effect/SonicBoomControls";
import { ParticleDeflectorControls } from "@/features/challenges/topics/physics/electric-fields/ParticleDeflectorControls";
import { FaradayShieldControls } from "@/features/challenges/topics/physics/gauss-law/FaradayShieldControls";
import { DielectricSliderControls } from "@/features/challenges/topics/physics/capacitors/DielectricSliderControls";
import { DualLoopGridControls } from "@/features/challenges/topics/physics/dc-circuits/DualLoopGridControls";
import { MetrologyBenchControls } from "@/features/challenges/topics/physics/measurement-instruments/MetrologyBenchControls";
import { LorentzForceControls } from "@/features/challenges/topics/physics/lorentz-force/LorentzForceControls";
import { MagneticFieldsControls } from "@/features/challenges/topics/physics/magnetic-fields/MagneticFieldsControls";
import { AcCircuitsControls } from "@/features/challenges/topics/physics/ac-circuits/AcCircuitsControls";
import { TransformersControls } from "@/features/challenges/topics/physics/transformers/TransformersControls";
import { RayOpticsControls } from "@/features/challenges/topics/physics/ray-optics/RayOpticsControls";
import { WaveOpticsControls } from "@/features/challenges/topics/physics/wave-optics/WaveOpticsControls";
import { PhotoelectricControls } from "@/features/challenges/topics/physics/photoelectric-effect/PhotoelectricControls";
import { BohrModelControls } from "@/features/challenges/topics/physics/bohr-model/BohrModelControls";
import { NuclearPhysicsControls } from "@/features/challenges/topics/physics/nuclear-physics/NuclearPhysicsControls";
import { MotionalEmfControls } from "@/features/challenges/topics/physics/electromagnetic-induction/MotionalEmfControls";
import { KeplerSecondLawControls } from "@/features/challenges/topics/physics/keplers-2nd-law/KeplerSecondLawControls";
import { EscapeVelocityControls } from "@/features/challenges/topics/physics/escape-velocity/EscapeVelocityControls";
import { GeoSyncControls } from "@/features/challenges/topics/physics/orbital-balance/GeoSyncControls";
import { CraneBoomControls } from "@/features/challenges/topics/physics/rotational-equilibrium/CraneBoomControls";
import { SatelliteSpinControls } from "@/features/challenges/topics/physics/angular-momentum/SatelliteSpinControls";
import { SkidToRollControls } from "@/features/challenges/topics/physics/pure-rolling/SkidToRollControls";
import { QuantumRailControls } from "@/features/challenges/topics/physics/collisions/QuantumRailControls";
import { CyberSeesawControls } from "@/features/challenges/topics/physics/center-of-mass/CyberSeesawControls";
import { BungeeDropControls } from "@/features/challenges/topics/physics/work-energy/BungeeDropControls";
import { MountainTruckControls } from "@/features/challenges/topics/physics/friction-banking/MountainTruckControls";
import { BankedCurveControls } from "@/features/challenges/topics/physics/friction-banking/BankedCurveControls";
import { AtwoodElevatorControls } from "@/features/challenges/topics/physics/atwood-machine/AtwoodElevatorControls";
import { TableclothControls } from "@/features/challenges/topics/physics/static-breakaway/TableclothControls";
import { AsteroidDeflectionControls } from "@/features/challenges/topics/physics/inertia/AsteroidDeflectionControls";
import { MountainSummitControls } from "@/features/challenges/topics/physics/inclined-projectiles/MountainSummitControls";
import { CastleSiegeControls } from "@/features/challenges/topics/physics/2d-projectiles/CastleSiegeControls";
import { UmbrellaTiltControls } from "@/features/challenges/topics/physics/vectors-river-rain/UmbrellaTiltControls";
import { ChallengeControlsPanel } from "@/features/challenges/ChallengeControlsPanel";
import { AverageSpeedControls } from "@/features/challenges/topics/physics/speed-velocity-steady-motion/AverageSpeedControls";
import { ThreeAcceleratorsControls } from "@/features/challenges/topics/physics/acceleration-speeding-up/ThreeAcceleratorsControls";
import { GravityLaunchControls } from "@/features/challenges/topics/physics/falling-throwing-gravity/GravityLaunchControls";
import { VariableForceControls } from "@/features/challenges/topics/physics/when-acceleration-keeps-changing/VariableForceControls";
import { GraphToRoadControls } from "@/features/challenges/topics/physics/reading-drawing-motion-graphs/GraphToRoadControls";
import { PathShortcutControls } from "@/features/challenges/topics/physics/rest-motion-distance-displacement/PathShortcutControls";
import { EmergencyStopControls } from "@/features/challenges/topics/physics/1d-motion-deceleration/EmergencyStopControls";
import { LastHundredMetersControls } from "@/features/challenges/topics/physics/1d-motion-deceleration/LastHundredMetersControls";
import { DeceleratingBulletControls } from "@/features/challenges/topics/physics/1d-motion-deceleration/DeceleratingBulletControls";
import { GhostDriverControls } from "@/features/challenges/topics/physics/relative-motion/GhostDriverControls";
import { LastGapControls } from "@/features/challenges/topics/physics/relative-motion/LastGapControls";
import { EscapeArtistControls } from "@/features/challenges/topics/physics/relative-motion/EscapeArtistControls";
import { AirDropInterceptionControls } from "@/features/challenges/topics/physics/relative-motion/AirDropInterceptionControls";

interface ChallengeControlsClientProps {
  config: any;
  isHosted?: boolean;
}

export function ChallengeControlsClient({ config }: ChallengeControlsClientProps) {
  const sceneType = config?.sceneType;

  if (sceneType === "escape-velocity") {
    return <EscapeVelocityControls config={config} />;
  }
  if (sceneType === "keplers-2nd-law") {
    return <KeplerSecondLawControls config={config} />;
  }
  if (sceneType === "gravitational-fields") {
    return <GravitationalFieldsControls config={config} />;
  }
  if (sceneType === "hohmann-transfers") {
    return <HohmannTransfersControls />;
  }
  if (sceneType === "calorimetry") {
    return <CalorimetryControls />;
  }
  if (sceneType === "thermal-expansion") {
    return <ThermalExpansionControls config={config} />;
  }
  if (sceneType === "kinetic-theory") {
    return <KineticTheoryControls config={config} />;
  }
  if (sceneType === "first-law") {
    return <FirstLawControls config={config} />;
  }
  if (sceneType === "heat-transfer") {
    return <HeatTransferControls config={config} />;
  }
  if (sceneType === "gravity-scanner") {
    return <GravityScannerControls />;
  }
  if (sceneType === "damped-oscillations") {
    return <DampedOscillationsControls config={config} />;
  }
  if (sceneType === "standing-waves") {
    return <StandingWavesControls />;
  }
  if (sceneType === "sonic-boom") {
    return <SonicBoomControls />;
  }
  if (sceneType === "particle-deflector") {
    return <ParticleDeflectorControls config={config} />;
  }
  if (sceneType === "faraday-shield") {
    return <FaradayShieldControls config={config} />;
  }
  if (sceneType === "dielectric-slider") {
    return <DielectricSliderControls config={config} />;
  }
  if (sceneType === "dual-loop-grid" || sceneType === "meter-bridge") {
    return <DualLoopGridControls config={config} />;
  }
  if (sceneType === "metrology-bench" || sceneType === "measurement-instruments") {
    return <MetrologyBenchControls config={config} />;
  }
  if (sceneType === "solenoid-drift-chamber" || sceneType === "lorentz-force") {
    return <LorentzForceControls config={config} />;
  }
  if (sceneType === "magnetic-bench" || sceneType === "magnetic-fields") {
    return <MagneticFieldsControls config={config} />;
  }
  if (sceneType === "transformers" || sceneType === "transformer") {
    return <TransformersControls />;
  }
  if (sceneType === "ray-optics" || sceneType === "ray-optic") {
    return <RayOpticsControls />;
  }
  if (sceneType === "wave-optics" || sceneType === "wave-optic" || sceneType === "ydse") {
    return <WaveOpticsControls />;
  }
  if (sceneType === "photoelectric-effect" || sceneType === "photoelectric" || sceneType === "dual-nature") {
    return <PhotoelectricControls />;
  }
  if (sceneType === "bohr-model" || sceneType === "bohr" || sceneType.includes("bohr") || sceneType.includes("hydrogen-atom")) {
    return <BohrModelControls />;
  }
  if (sceneType === "nuclear-physics" || sceneType === "nuclear" || sceneType.includes("nuclear") || sceneType.includes("radioactivity") || sceneType.includes("decay")) {
    return <NuclearPhysicsControls />;
  }
  if (sceneType === "ac-circuits" || sceneType === "alternating-current" || sceneType === "rlc-resonance") {
    return <AcCircuitsControls />;
  }
  if (sceneType === "motional-emf-bench" || sceneType === "electromagnetic-induction" || sceneType === "motional-emf") {
    return <MotionalEmfControls />;
  }
  if (sceneType === "simple-harmonic-motion") {
    return <SimpleHarmonicMotionControls config={config} />;
  }
  if (sceneType === "geo-sync") {
    return <GeoSyncControls config={config} />;
  }
  if (sceneType === "crane-boom") {
    return <CraneBoomControls config={config} />;
  }
  if (sceneType === "satellite-spin") {
    return <SatelliteSpinControls config={config} />;
  }
  if (sceneType === "skid-to-roll") {
    return <SkidToRollControls config={config} />;
  }
  if (sceneType === "quantum-rail") {
    return <QuantumRailControls config={config} />;
  }
  if (sceneType === "cyber-seesaw") {
    return <CyberSeesawControls config={config} />;
  }
  if (sceneType === "bungee-drop") {
    return <BungeeDropControls config={config} />;
  }
  if (sceneType === "mountain-truck") {
    return <MountainTruckControls config={config} />;
  }

  if (sceneType === "banked-curve") {
    return <BankedCurveControls config={config} />;
  }

  if (sceneType === "atwood-elevator") {
    return <AtwoodElevatorControls config={config} />;
  }

  if (sceneType === "static-breakaway") {
    return <TableclothControls config={config} />;
  }

  if (sceneType === "asteroid-deflection") {
    return <AsteroidDeflectionControls config={config} />;
  }

  if (sceneType === "mountain-summit-siege") {
    return <MountainSummitControls config={config} />;
  }

  if (sceneType === "castle-siege") {
    return <CastleSiegeControls config={config} />;
  }

  if (sceneType === "umbrella-tilt") {
    return <UmbrellaTiltControls config={config} />;
  }

  if (sceneType === "air-drop-interception") {
    return <AirDropInterceptionControls config={config} />;
  }

  if (sceneType === "the-escape-artist") {
    return <EscapeArtistControls config={config} />;
  }

  if (sceneType === "ghost-driver") {
    return <GhostDriverControls config={config} />;
  }

  if (sceneType === "the-last-gap") {
    return <LastGapControls config={config} />;
  }

  if (sceneType === "emergency-stop") {
    return <EmergencyStopControls config={config} />;
  }

  if (sceneType === "last-hundred-meters") {
    return <LastHundredMetersControls config={config} />;
  }

  if (sceneType === "average-speed-lab") {
    return <AverageSpeedControls config={config} />;
  }

  if (sceneType === "three-accelerators") {
    return <ThreeAcceleratorsControls />;
  }

  if (sceneType === "gravity-launch") {
    return <GravityLaunchControls />;
  }

  if (sceneType === "variable-force-lab") {
    return <VariableForceControls />;
  }

  if (sceneType === "graph-to-road-lab") {
    return <GraphToRoadControls />;
  }

  if (sceneType === "path-vs-shortcut") {
    return <PathShortcutControls config={config} />;
  }

  if (sceneType === "decelerating-bullet") {
    return <DeceleratingBulletControls config={config} />;
  }

  return (
    <ChallengeControlsPanel
      config={config}
      title={config?.title}
      description={config?.description}
    />
  );
}
