import { cache } from "react";
import physicsData from "@/data/physics.json";
import { ChallengeConfigSchema, type ChallengeConfig } from "@topcoaching/sim-core/schemas/challenge.schema";

function resolveCanonicalTopic(slug: string): string {
  switch (slug) {
    case "uniform-motion":
    case "the-3-equations-of-constant-acceleration":
      return "1d-motion-deceleration";
    case "moving-in-2d-x-and-y-together":
      return "vectors-river-rain";
    case "rain-man-river-boat-wind-plane":
      return "relative-motion";
    case "projectile-motion-on-flat-ground":
      return "2d-projectiles";
    case "projectile-motion-on-a-slope":
      return "inclined-projectiles";
    default:
      return slug;
  }
}

export function findTopic(subject: string, moduleSlug: string, topicSlug: string) {
  if (subject !== "physics") return null;

  const normalizedModule = moduleSlug.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
  const mod = physicsData.modules.find(
    (m) => {
      const modSlug = m.moduleName.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
      return (
        modSlug === normalizedModule ||
        modSlug === normalizedModule.replace(/-and-/g, "-") ||
        modSlug.replace(/-and-/g, "-") === normalizedModule ||
        m.moduleId.toLowerCase() === normalizedModule ||
        (normalizedModule.includes("optics") && m.moduleId === "M10") ||
        (normalizedModule.includes("modern") && m.moduleId === "M10") ||
        (normalizedModule.includes("oscillation") && m.moduleId === "M7") ||
        (normalizedModule === "dynamics" && m.moduleId === "M2") ||
        (normalizedModule.includes("kinematics") && m.moduleId === "M1")
      );
    }
  );

  if (!mod) return null;

  const canonicalTopic = resolveCanonicalTopic(topicSlug);

  const topic = mod.topics.find((t) => {
    const slug = t.topicName.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
    if (slug === topicSlug || slug === canonicalTopic) return true;
    if (canonicalTopic === "path-vs-shortcut" && slug.includes("rest-motion")) return true;
    if (canonicalTopic === "average-speed-lab" && slug.includes("speed-velocity")) return true;
    if (canonicalTopic === "three-accelerators" && (slug.includes("acceleration-speeding-up") || t.topicId === "3")) return true;
    if (canonicalTopic === "1d-motion-deceleration" && (slug.includes("1d-motion") || slug.includes("constant-acceleration"))) return true;
    if (canonicalTopic === "gravity-launch" && (slug.includes("falling-throwing") || t.topicId === "5")) return true;
    if (canonicalTopic === "variable-force-lab" && (slug.includes("when-acceleration-keeps-changing") || t.topicId === "6")) return true;
    if (canonicalTopic === "graph-to-road-lab" && (slug.includes("reading-drawing-motion-graphs") || t.topicId === "7")) return true;
    if (canonicalTopic === "relative-motion" && (slug.includes("relative-motion") || slug.includes("rain-man"))) return true;
    if (canonicalTopic === "vectors-river-rain" && (slug.includes("vectors") || slug.includes("rain") || slug.includes("moving-in-2d"))) return true;
    if ((canonicalTopic === "2d-projectiles" || canonicalTopic === "projectiles") && (slug.includes("projectile") || slug.includes("2d-projectile") || slug.includes("flat-ground")) && !slug.includes("inclined") && !slug.includes("slope")) return true;
    if ((canonicalTopic === "inclined-projectiles" || canonicalTopic === "inclined") && (slug.includes("inclined") || slug.includes("slope"))) return true;
    if ((canonicalTopic === "inertia-nlm-1" || canonicalTopic === "inertia" || canonicalTopic === "asteroid-deflection") && (slug.includes("inertia") || t.topicId === "6")) return true;
    if ((canonicalTopic === "atwood-machines-nlm-2" || canonicalTopic === "atwood-machines" || canonicalTopic.includes("atwood")) && (slug.includes("atwood") || t.topicId === "8")) return true;
    if ((canonicalTopic === "friction-and-banking" || canonicalTopic === "friction-banking" || canonicalTopic.includes("banking") || canonicalTopic.includes("friction")) && (slug.includes("friction") || slug.includes("banking") || t.topicId === "9")) return true;
    if ((canonicalTopic === "work-energy-theorem" || canonicalTopic === "work-energy" || canonicalTopic.includes("energy")) && (slug.includes("energy") || slug.includes("work") || t.topicId === "10")) return true;
    if ((canonicalTopic === "center-of-mass-shift" || canonicalTopic === "center-of-mass" || canonicalTopic.includes("center-of-mass") || canonicalTopic.includes("seesaw")) && (slug.includes("center-of-mass") || slug.includes("mass") || t.topicId === "11")) return true;
    if ((canonicalTopic === "1d-2d-collisions" || canonicalTopic === "collisions" || canonicalTopic.includes("collision") || canonicalTopic.includes("rail")) && (slug.includes("collision") || t.topicId === "12")) return true;
    if ((canonicalTopic === "rotational-equilibrium" || canonicalTopic === "equilibrium" || canonicalTopic.includes("crane") || canonicalTopic.includes("rotational")) && (slug.includes("equilibrium") || slug.includes("rotational") || t.topicId === "13")) return true;
    if ((canonicalTopic === "pure-rolling" || canonicalTopic === "rolling" || canonicalTopic.includes("rolling") || canonicalTopic.includes("skid")) && (slug.includes("rolling") || t.topicId === "14")) return true;
    if ((canonicalTopic === "angular-momentum" || canonicalTopic === "momentum" || canonicalTopic.includes("momentum") || canonicalTopic.includes("satellite") || canonicalTopic.includes("spin")) && (slug.includes("momentum") || slug.includes("angular") || t.topicId === "15")) return true;
    if ((canonicalTopic === "orbital-balance" || canonicalTopic === "orbital" || canonicalTopic.includes("orbital") || canonicalTopic.includes("geo-sync")) && (slug.includes("orbital") || t.topicId === "16")) return true;
    if ((canonicalTopic === "escape-velocity" || canonicalTopic === "escape" || canonicalTopic.includes("escape")) && (slug.includes("escape") || t.topicId === "17")) return true;
    if ((canonicalTopic === "keplers-2nd-law" || canonicalTopic === "kepler" || canonicalTopic.includes("kepler") || canonicalTopic.includes("areal")) && (slug.includes("kepler") || slug.includes("areal") || t.topicId === "18")) return true;
    if ((canonicalTopic === "gravitational-fields" || canonicalTopic === "fields" || canonicalTopic.includes("field") || canonicalTopic.includes("gravity-mapper")) && (slug.includes("field") || slug.includes("mapper") || t.topicId === "19")) return true;
    if ((canonicalTopic === "hohmann-transfers" || canonicalTopic === "hohmann" || canonicalTopic.includes("hohmann")) && (slug.includes("hohmann") || t.topicId === "20")) return true;
    if ((canonicalTopic === "calorimetry" || canonicalTopic.includes("calorimet") || canonicalTopic.includes("phase-change")) && (slug.includes("calorimet") || t.topicId === "26")) return true;
    if ((canonicalTopic === "thermal-expansion" || canonicalTopic.includes("thermal-expansion") || canonicalTopic.includes("expansion")) && (slug.includes("expansion") || t.topicId === "27")) return true;
    if ((canonicalTopic === "kinetic-theory-of-gases" || canonicalTopic === "kinetic-theory" || canonicalTopic.includes("kinetic") || canonicalTopic.includes("gas") || canonicalTopic.includes("ktg")) && (slug.includes("kinetic") || slug.includes("gas") || t.topicId === "28")) return true;
    if ((canonicalTopic === "first-law-thermodynamics" || canonicalTopic === "first-law" || canonicalTopic === "1st-law-of-thermodynamics" || canonicalTopic.includes("first-law") || canonicalTopic.includes("1st-law") || canonicalTopic.includes("work-cycles")) && (slug.includes("first-law") || slug.includes("1st-law") || slug.includes("thermodynamics") || t.topicId === "29")) return true;
    if ((canonicalTopic === "heat-transfer" || canonicalTopic === "thermal-conduction" || canonicalTopic.includes("heat-transfer") || canonicalTopic.includes("conduction")) && (slug.includes("heat-transfer") || slug.includes("conduction") || t.topicId === "30")) return true;
    if ((canonicalTopic === "simple-harmonic-motion" || canonicalTopic === "shm" || canonicalTopic.includes("harmonic")) && (slug.includes("harmonic") || t.topicId === "31")) return true;
    if ((canonicalTopic === "simple-pendulum" || canonicalTopic === "pendulum" || canonicalTopic.includes("pendulum")) && (slug.includes("pendulum") || t.topicId === "32")) return true;
    if ((canonicalTopic === "damped-oscillations" || canonicalTopic === "damping" || canonicalTopic.includes("damped")) && (slug.includes("damped") || t.topicId === "33")) return true;
    if ((canonicalTopic === "standing-waves" || canonicalTopic === "standing" || canonicalTopic.includes("standing-wave")) && (slug.includes("standing") || t.topicId === "34")) return true;
    if ((canonicalTopic === "doppler-effect-sound" || canonicalTopic === "doppler-effect" || canonicalTopic.includes("doppler")) && (slug.includes("doppler") || t.topicId === "35")) return true;
    if ((canonicalTopic === "electric-fields" || canonicalTopic === "electric-field" || canonicalTopic.includes("electric-field")) && (slug.includes("electric") || t.topicId === "36")) return true;
    if ((canonicalTopic === "gauss-law" || canonicalTopic === "gausss-law" || canonicalTopic === "gauss" || canonicalTopic.includes("gauss") || canonicalTopic.includes("faraday")) && (slug.includes("gauss") || t.topicId === "37")) return true;
    if ((canonicalTopic === "capacitors" || canonicalTopic === "capacitance" || canonicalTopic.includes("capacit") || canonicalTopic.includes("dielectric")) && (slug.includes("capacit") || t.topicId === "38")) return true;
    if ((canonicalTopic === "dc-circuits" || canonicalTopic === "dc-circuit" || (canonicalTopic.includes("circuit") && !canonicalTopic.includes("ac")) || canonicalTopic.includes("wheatstone") || canonicalTopic.includes("dual-loop-grid")) && (slug.includes("circuit") || t.topicId === "39")) return true;
    if ((canonicalTopic === "measurement-instruments" || canonicalTopic === "measuring-instruments" || canonicalTopic === "instruments" || canonicalTopic.includes("meter-bridge") || canonicalTopic.includes("potentiometer") || canonicalTopic.includes("metrology")) && (slug.includes("instrument") || slug.includes("measure") || t.topicId === "40")) return true;
    if ((canonicalTopic === "lorentz-force" || canonicalTopic === "lorentz" || canonicalTopic.includes("lorentz") || canonicalTopic.includes("drift-chamber") || canonicalTopic.includes("cyclotron") || canonicalTopic.includes("helical")) && (slug.includes("lorentz") || t.topicId === "41")) return true;
    if ((canonicalTopic === "magnetic-fields" || canonicalTopic === "magnetic-field" || canonicalTopic.includes("magnetic-field") || canonicalTopic.includes("biot-savart") || canonicalTopic.includes("ampere") || canonicalTopic.includes("magnetic-bench")) && (slug.includes("magnetic") || t.topicId === "42")) return true;
    if ((canonicalTopic === "electromagnetic-induction" || canonicalTopic === "induction" || canonicalTopic.includes("induction") || canonicalTopic.includes("motional-emf") || canonicalTopic.includes("lenz")) && (slug.includes("induct") || t.topicId === "43")) return true;
    if ((canonicalTopic === "ac-circuits" || canonicalTopic === "alternating-current" || canonicalTopic === "rlc-resonance" || canonicalTopic.includes("ac-circuit") || canonicalTopic.includes("alternating") || canonicalTopic.includes("resonance")) && (slug.includes("ac-circuit") || slug.includes("alternating") || t.topicId === "44")) return true;
    if ((canonicalTopic === "transformers" || canonicalTopic === "transformer" || canonicalTopic.includes("transform")) && (slug.includes("transform") || t.topicId === "45")) return true;
    if ((canonicalTopic === "ray-optics" || canonicalTopic === "optics" || canonicalTopic.includes("ray-optic") || canonicalTopic.includes("refraction") || canonicalTopic.includes("prism") || canonicalTopic.includes("tir")) && (slug.includes("ray") || slug.includes("optic") || t.topicId === "46")) return true;
    if ((canonicalTopic === "wave-optics" || canonicalTopic === "ydse" || canonicalTopic.includes("wave-optic") || canonicalTopic.includes("interference") || canonicalTopic.includes("double-slit") || canonicalTopic.includes("diffraction")) && (slug.includes("wave") || t.topicId === "47")) return true;
    if ((canonicalTopic === "photoelectric-effect" || canonicalTopic === "photoelectric" || canonicalTopic === "dual-nature" || canonicalTopic.includes("photoelectric") || canonicalTopic.includes("work-function") || canonicalTopic.includes("stopping-potential")) && (slug.includes("photoelectric") || t.topicId === "48")) return true;
    if ((canonicalTopic === "bohr-model" || canonicalTopic === "bohr" || canonicalTopic.includes("bohr") || canonicalTopic.includes("hydrogen-atom") || canonicalTopic.includes("atomic-spectra")) && (slug.includes("bohr") || t.topicId === "49")) return true;
    if ((canonicalTopic === "nuclear-physics" || canonicalTopic === "nuclear" || canonicalTopic === "radioactivity" || canonicalTopic.includes("nuclear") || canonicalTopic.includes("decay") || canonicalTopic.includes("half-life")) && (slug.includes("nuclear") || t.topicId === "50")) return true;
    return false;
  });

  return { mod, foundTopic: topic };
}

const SCENE_DEFAULT_PARAMETERS: Record<string, Record<string, any>> = {
  "path-vs-shortcut": { rounds: 3 },
  "average-speed-lab": { rounds: 3 },
  "three-accelerators": { rounds: 3 },
  "gravity-launch": { rounds: 3 },
  "variable-force-lab": { rounds: 3 },
  "graph-to-road-lab": { rounds: 3 },
  "emergency-stop": { initialSpeed: 15, safeDistance: 40, roadType: "dry", rounds: 3 },
  "last-hundred-meters": { initialSpeed: 0, targetTakeoffSpeed: 36, deckLength: 250, minAcceleration: 2.6, maxSafeAcceleration: 5.5, rounds: 3 },
  "decelerating-bullet": { initialVelocity: 400, block1Thickness: 8, block2Thickness: 6, rounds: 3 },
  "ghost-driver": { tankerSpeed: 200, initialDistance: 50, requiredHoldTime: 5.0, rounds: 3 },
  "the-last-gap": { riverWidth: 300, riverSpeed: 3, boatSpeed: 5, targetY: 0, rounds: 3 },
  "air-drop-interception": { altitude: 125, heliVelocityX: 40, heliVelocityY: 0, boatMotorVelocityX: 15, boatMotorVelocityY: 0, riverVelocityX: 5, riverVelocityY: 0, crosswindVelocityX: 0, crosswindVelocityY: -3, gravity: 9.8 },
  "umbrella-tilt": { rainSpeedY: 10, windSpeedX: 0, trackDistance: 35, rounds: 3 },
  "asteroid-deflection": { asteroidMass: 1200, initialSpeed: 30, targetPos: 120, rounds: 3 },
  "mountain-summit-siege": { launchSpeed: 40, launchAngle: 35, inclineAngle: 15, windX: 0, targetDistance: 120, rounds: 3 },
  "castle-siege": { launchSpeed: 35, launchAngle: 45, windX: 0, targetDistance: 100, rounds: 3 },
  "mountain-truck": { truckMass: 5000, slopeAngle: 20, frictionCoeff: 0.4, speed: 15, rounds: 3 },
  "atwood-elevator": { mass1: 5, mass2: 8, pulleyRadius: 0.5, elevatorAccel: 0, rounds: 3 },
  "static-breakaway": { pullForce: 50, tableclothMass: 0.5, dishMass: 1.2, frictionCoeff: 0.35, rounds: 3 },
};

export const getSimulationConfig = cache(
  async (
    subject: string,
    module: string,
    topicSlug: string,
    simSlug: string
  ): Promise<ChallengeConfig> => {
    if (subject !== "physics") {
      throw new Error(`Subject "${subject}" is not supported.`);
    }

    const result = findTopic(subject, module, topicSlug);
    const foundTopic = result?.foundTopic as any;
    if (!foundTopic) {
      throw new Error(`Topic "${topicSlug}" not found in module "${module}".`);
    }

    const simulations = (foundTopic.simulations || []) as {
      id: string;
      name: string;
      slug: string;
      title: string;
      description: string;
      sceneType: string;
      simTopic?: string;
    }[];

    const simEntry = simulations.find((s) => s.slug === simSlug);
    if (!simEntry) {
      throw new Error(`Simulation "${simSlug}" not found in topic "${topicSlug}".`);
    }

    const sceneType = simEntry.sceneType;
    const parameters = SCENE_DEFAULT_PARAMETERS[sceneType] ?? { rounds: 3 };

    return ChallengeConfigSchema.parse({
      topicId: simEntry.simTopic ?? topicSlug,
      difficulty: "easy",
      title: simEntry.title,
      description: simEntry.description,
      sceneType,
      ageTarget: "Class 9-12 / JEE",
      parameters,
      hudWidgets: ["speed-gauge", "live-vt-graph", "status-badge"],
      formulaReferences: (foundTopic.keyFormulas || []).map((kf: any) => ({
        label: kf.label,
        latex: kf.formula,
      })),
      objectives: [simEntry.description],
      successCriteria: { completed: true },
      hints: ["Adjust controls and observe the live 3D simulation."],
    });
  }
);

export const getChallenge = cache(
  async (
    subject: string,
    module: string,
    topic: string,
    difficulty: "easy" | "medium" | "advanced"
  ): Promise<ChallengeConfig> => {
    if (subject !== "physics") {
      throw new Error(`Subject "${subject}" is not supported.`);
    }

    const canonicalTopic = resolveCanonicalTopic(topic);
    const result = findTopic(subject, module, topic);
    const foundTopic = result?.foundTopic;

    if (!foundTopic && canonicalTopic !== "tablecloth-pull") {
      throw new Error(`Topic "${topic}" not found in module "${module}".`);
    }

    const challengeData =
      (foundTopic as any)?.challenges?.[difficulty] ||
      (foundTopic as any)?.simulations?.find((s: any) => s.difficulty === difficulty);
    const isPathShortcut = canonicalTopic === "path-vs-shortcut" || canonicalTopic === "rest-motion-distance-displacement";
    const is1DMotion = canonicalTopic === "1d-motion-deceleration" || canonicalTopic === "uniform-motion";
    const isRelativeMotion = canonicalTopic === "relative-motion";
    const isVectors = canonicalTopic === "vectors-river-rain";
    const isProjectiles = canonicalTopic === "2d-projectiles" || canonicalTopic === "projectiles";
    const isInclinedProjectiles = canonicalTopic === "inclined-projectiles" || canonicalTopic === "inclined";
    const isInertia = canonicalTopic === "inertia-nlm-1" || canonicalTopic === "inertia" || canonicalTopic === "asteroid-deflection" || foundTopic?.topicId === "6";
    const isAtwood = canonicalTopic === "atwood-machines-nlm-2" || canonicalTopic === "atwood-machines" || canonicalTopic.includes("atwood") || foundTopic?.topicId === "8";
    const isFrictionBanking = canonicalTopic === "friction-and-banking" || canonicalTopic === "friction-banking" || canonicalTopic.includes("banking") || foundTopic?.topicId === "9";
    const isStaticBreakaway = canonicalTopic === "static-breakaway-nlm-1" || canonicalTopic === "static-breakaway" || canonicalTopic === "tablecloth-pull" || foundTopic?.topicId === "7";
    const isWorkEnergy = canonicalTopic === "work-energy-theorem" || canonicalTopic === "work-energy" || canonicalTopic.includes("energy") || canonicalTopic.includes("bungee") || foundTopic?.topicId === "10";
    const isCenterOfMass = canonicalTopic === "center-of-mass-shift" || canonicalTopic === "center-of-mass" || canonicalTopic.includes("center-of-mass") || canonicalTopic.includes("seesaw") || foundTopic?.topicId === "11";
    const isCollisions = canonicalTopic === "1d-2d-collisions" || canonicalTopic === "collisions" || canonicalTopic.includes("collision") || canonicalTopic.includes("rail") || foundTopic?.topicId === "12";
    const isRotationalEquilibrium = canonicalTopic === "rotational-equilibrium" || canonicalTopic.includes("equilibrium") || canonicalTopic.includes("rotational") || foundTopic?.topicId === "13";
    const isPureRolling = canonicalTopic === "pure-rolling" || canonicalTopic === "rolling" || canonicalTopic.includes("rolling") || canonicalTopic.includes("skid") || foundTopic?.topicId === "14";
    const isAngularMomentum = canonicalTopic === "angular-momentum" || canonicalTopic === "momentum" || canonicalTopic.includes("momentum") || canonicalTopic.includes("satellite") || canonicalTopic.includes("spin") || foundTopic?.topicId === "15";
    const isOrbitalBalance = canonicalTopic === "orbital-balance" || canonicalTopic.includes("orbital") || canonicalTopic.includes("geo-sync") || foundTopic?.topicId === "16";
    const isEscapeVelocity = canonicalTopic === "escape-velocity" || canonicalTopic.includes("escape") || foundTopic?.topicId === "17";
    const isKeplerSecondLaw = canonicalTopic === "keplers-2nd-law" || canonicalTopic.includes("kepler") || canonicalTopic.includes("areal") || foundTopic?.topicId === "18";
    const isGravitationalFields = (canonicalTopic === "gravitational-fields" || canonicalTopic.includes("mapper") || foundTopic?.topicId === "19") && canonicalTopic !== "electric-fields" && !canonicalTopic.includes("electric");
    const isHohmannTransfers = canonicalTopic === "hohmann-transfers" || canonicalTopic === "hohmann" || canonicalTopic.includes("hohmann") || foundTopic?.topicId === "20";
    const isCalorimetry = canonicalTopic === "calorimetry" || canonicalTopic.includes("calorimet") || foundTopic?.topicId === "26";
    const isThermalExpansion = canonicalTopic === "thermal-expansion" || canonicalTopic.includes("expansion") || foundTopic?.topicId === "27";
    const isKineticTheory = canonicalTopic === "kinetic-theory-of-gases" || canonicalTopic === "kinetic-theory" || canonicalTopic.includes("kinetic") || canonicalTopic.includes("gas") || canonicalTopic.includes("ktg") || foundTopic?.topicId === "28";
    const isFirstLaw = canonicalTopic === "first-law-thermodynamics" || canonicalTopic === "first-law" || canonicalTopic === "1st-law-of-thermodynamics" || canonicalTopic.includes("first-law") || canonicalTopic.includes("1st-law") || canonicalTopic.includes("work-cycles") || foundTopic?.topicId === "29";
    const isHeatTransfer = canonicalTopic === "heat-transfer" || canonicalTopic === "thermal-conduction" || canonicalTopic.includes("heat-transfer") || canonicalTopic.includes("conduction") || foundTopic?.topicId === "30";
    const isSHM = canonicalTopic === "simple-harmonic-motion" || canonicalTopic === "shm" || canonicalTopic.includes("harmonic") || foundTopic?.topicId === "31";
    const isDampedOscillations = canonicalTopic === "damped-oscillations" || canonicalTopic === "damping" || canonicalTopic.includes("damped") || foundTopic?.topicId === "33";
    const isStandingWaves = canonicalTopic === "standing-waves" || canonicalTopic === "standing" || canonicalTopic.includes("standing") || foundTopic?.topicId === "34";
    const isSonicBoom = canonicalTopic === "doppler-effect-sound" || canonicalTopic === "doppler-effect" || canonicalTopic.includes("doppler") || foundTopic?.topicId === "35";
    const isElectricFields = (canonicalTopic === "electric-fields" || canonicalTopic === "electric-field" || canonicalTopic.includes("electric")) && !canonicalTopic.includes("gauss") && foundTopic?.topicId === "36";
    const isGaussLaw = canonicalTopic === "gauss-law" || canonicalTopic === "gausss-law" || canonicalTopic === "gauss" || canonicalTopic.includes("gauss") || canonicalTopic.includes("faraday") || foundTopic?.topicId === "37";
    const isCapacitors = canonicalTopic === "capacitors" || canonicalTopic === "capacitance" || canonicalTopic.includes("capacit") || canonicalTopic.includes("dielectric") || foundTopic?.topicId === "38";
    const isDCCircuits = (canonicalTopic === "dc-circuits" || canonicalTopic === "dc-circuit" || (canonicalTopic.includes("circuit") && !canonicalTopic.includes("ac")) || canonicalTopic.includes("dual-loop-grid") || foundTopic?.topicId === "39") && foundTopic?.topicId !== "44" && !canonicalTopic.includes("ac");
    const isMeasurementInstruments = canonicalTopic === "measurement-instruments" || canonicalTopic === "measuring-instruments" || canonicalTopic === "instruments" || canonicalTopic.includes("meter-bridge") || canonicalTopic.includes("potentiometer") || canonicalTopic.includes("metrology") || foundTopic?.topicId === "40";
    const isLorentzForce = canonicalTopic === "lorentz-force" || canonicalTopic === "lorentz" || canonicalTopic.includes("lorentz") || canonicalTopic.includes("drift-chamber") || canonicalTopic.includes("cyclotron") || canonicalTopic.includes("helical") || foundTopic?.topicId === "41";
    const isMagneticFields = canonicalTopic === "magnetic-fields" || canonicalTopic === "magnetic-field" || canonicalTopic.includes("magnetic-field") || canonicalTopic.includes("biot-savart") || canonicalTopic.includes("ampere") || canonicalTopic.includes("magnetic-bench") || foundTopic?.topicId === "42";
    const isElectromagneticInduction = canonicalTopic === "electromagnetic-induction" || canonicalTopic === "induction" || canonicalTopic.includes("induction") || canonicalTopic.includes("motional-emf") || canonicalTopic.includes("lenz") || foundTopic?.topicId === "43";
    const isAcCircuits = canonicalTopic === "ac-circuits" || canonicalTopic === "alternating-current" || canonicalTopic === "rlc-resonance" || canonicalTopic.includes("ac-circuit") || canonicalTopic.includes("alternating") || canonicalTopic.includes("resonance") || foundTopic?.topicId === "44";
    const isTransformers = canonicalTopic === "transformers" || canonicalTopic === "transformer" || canonicalTopic.includes("transform") || foundTopic?.topicId === "45";
    const isRayOptics = canonicalTopic === "ray-optics" || canonicalTopic === "optics" || canonicalTopic.includes("ray-optic") || canonicalTopic.includes("refraction") || canonicalTopic.includes("prism") || canonicalTopic.includes("tir") || foundTopic?.topicId === "46";
    const isWaveOptics = canonicalTopic === "wave-optics" || canonicalTopic === "ydse" || canonicalTopic.includes("wave-optic") || canonicalTopic.includes("interference") || canonicalTopic.includes("double-slit") || foundTopic?.topicId === "47";
    const isPhotoelectric = canonicalTopic === "photoelectric-effect" || canonicalTopic === "photoelectric" || canonicalTopic === "dual-nature" || canonicalTopic.includes("photoelectric") || canonicalTopic.includes("work-function") || canonicalTopic.includes("stopping-potential") || foundTopic?.topicId === "48";
    const isBohrModel = canonicalTopic === "bohr-model" || canonicalTopic === "bohr" || canonicalTopic.includes("bohr") || canonicalTopic.includes("hydrogen-atom") || canonicalTopic.includes("atomic-spectra") || foundTopic?.topicId === "49";
    const isNuclearPhysics = canonicalTopic === "nuclear-physics" || canonicalTopic === "nuclear" || canonicalTopic === "radioactivity" || canonicalTopic.includes("nuclear") || canonicalTopic.includes("decay") || canonicalTopic.includes("half-life") || foundTopic?.topicId === "50";

    let sceneType = "physics-simulation";
    let parameters: Record<string, any> = { difficulty };

    if (isPathShortcut) {
      sceneType = "path-vs-shortcut";
      parameters = { rounds: 3 };
    } else if (is1DMotion) {
      if (difficulty === "easy") {
        sceneType = "emergency-stop";
        parameters = { initialSpeed: 15, safeDistance: 40, roadType: "dry", rounds: 3 };
      } else if (difficulty === "medium") {
        sceneType = "last-hundred-meters";
        parameters = { initialSpeed: 0, targetTakeoffSpeed: 36, deckLength: 250, minAcceleration: 2.6, maxSafeAcceleration: 5.5, rounds: 3 };
      } else if (difficulty === "advanced") {
        sceneType = "decelerating-bullet";
        parameters = { initialVelocity: 400, block1Thickness: 8, block2Thickness: 6, rounds: 3 };
      }
    } else if (isRelativeMotion) {
      if (difficulty === "easy") {
        sceneType = "ghost-driver";
        parameters = { tankerSpeed: 200, initialDistance: 50, requiredHoldTime: 5.0, rounds: 3 };
      } else if (difficulty === "medium") {
        sceneType = "the-last-gap";
        parameters = { riverWidth: 300, riverSpeed: 3, boatSpeed: 5, targetY: 0, rounds: 3 };
      } else if (difficulty === "advanced") {
        sceneType = "air-drop-interception";
        parameters = { altitude: 125, heliVelocityX: 40, heliVelocityY: 0, boatMotorVelocityX: 15, boatMotorVelocityY: 0, riverVelocityX: 5, riverVelocityY: 0, crosswindVelocityX: 0, crosswindVelocityY: -3, gravity: 9.8 };
      }
    } else if (isVectors) {
      if (difficulty === "medium") {
        sceneType = "umbrella-tilt";
        parameters = { rainSpeedY: 10, windSpeedX: 0, trackDistance: 40, rounds: 3 };
      } else if (difficulty === "easy") {
        sceneType = "umbrella-tilt";
        parameters = { rainSpeedY: 10, windSpeedX: 0, trackDistance: 35, rounds: 3 };
      } else {
        sceneType = "umbrella-tilt";
        parameters = { rainSpeedY: 14, windSpeedX: 5, trackDistance: 60, rounds: 3 };
      }
    } else if (isInertia) {
      sceneType = "asteroid-deflection";
      parameters = {
        asteroidMass: 1200,
        initialSpeed: 30,
        maxDeltaV: 20,
        rounds: 3,
      };
    } else if (isInclinedProjectiles) {
      sceneType = "mountain-summit-siege";
      parameters = {
        summitElevation: 55,
        slopeAngleDeg: 18,
        targetDistance: 195,
        gravity: 9.8,
        rounds: 3,
      };
    } else if (isProjectiles) {
      sceneType = "castle-siege";
      parameters = {
        mountainDistance: 100,
        mountainPeakHeight: 36,
        targetDistance: 190,
        gravity: 9.8,
        rounds: 3,
      };
    } else if (isFrictionBanking) {
      sceneType = "mountain-truck";
      parameters = {
        truckMass: 4000,
        gravity: 9.8,
        rounds: 3,
      };
    } else if (isAtwood) {
      sceneType = "atwood-elevator";
      parameters = {
        cabinMass: 500,
        targetAccel: 2.0,
        gravity: 9.8,
        shaftHeight: 20,
        rounds: 3,
      };
    } else if (isStaticBreakaway) {
      sceneType = "static-breakaway";
      parameters = {
        pullAcceleration: 6.5,
        mass: 1.2,
        muStatic: 0.42,
        muKinetic: 0.28,
        clothLength: 1.4,
        tableEdgeX: 3.5,
      };
    } else if (isCollisions) {
      sceneType = "quantum-rail";
      parameters = {
        rounds: 3,
        trackLength: 40.0,
      };
    } else if (isRotationalEquilibrium) {
      sceneType = "crane-boom";
      parameters = {
        rounds: 3,
        boomLength: 8.0,
      };
    } else if (isAngularMomentum) {
      sceneType = "satellite-spin";
      parameters = {
        rounds: 3,
      };
    } else if (isPureRolling) {
      sceneType = "skid-to-roll";
      parameters = {
        rounds: 3,
        laneLength: 14.0,
      };
    } else if (isCenterOfMass) {
      sceneType = "cyber-seesaw";
      parameters = {
        rounds: 3,
        beamLength: 16.0,
      };
    } else if (isWorkEnergy) {
      sceneType = "bungee-drop";
      parameters = {
        mass: 80,
        height: 60.0,
        cordLength: 25.0,
        rounds: 3,
      };
    } else if (isOrbitalBalance) {
      sceneType = "geo-sync";
      parameters = {
        rounds: 3,
        earthRadius: 6371,
        geoRadius: 42164,
      };
    } else if (isEscapeVelocity) {
      sceneType = "escape-velocity";
      parameters = {
        rounds: 3,
        earthRadius: 6371,
        escapeVelocity: 11.18,
      };
    } else if (isKeplerSecondLaw) {
      sceneType = "keplers-2nd-law";
      parameters = {
        rounds: 3,
      };
    } else if (isGravitationalFields) {
      sceneType = "gravitational-fields";
      parameters = {
        rounds: 3,
        earthRadius: 6371,
        surfaceGravity: 9.81,
      };
    } else if (isHohmannTransfers) {
      sceneType = "hohmann-transfers";
      parameters = {
        rounds: 3,
      };
    } else if (isCalorimetry) {
      sceneType = "calorimetry";
      parameters = {
        rounds: 3,
      };
    } else if (isThermalExpansion) {
      sceneType = "thermal-expansion";
      parameters = {
        rounds: 3,
      };
    } else if (isKineticTheory) {
      sceneType = "kinetic-theory";
      parameters = {
        rounds: 3,
      };
    } else if (isFirstLaw) {
      sceneType = "first-law";
      parameters = {
        rounds: 3,
      };
    } else if (isHeatTransfer) {
      sceneType = "heat-transfer";
      parameters = {
        rounds: 3,
      };
    } else if (foundTopic?.topicId === "32" && difficulty === "medium") {
      sceneType = "gravity-scanner";
      parameters = { rounds: 3 };
    } else if (isDampedOscillations && difficulty === "medium") {
      sceneType = "damped-oscillations";
      parameters = { rounds: 3 };
    } else if (isStandingWaves && difficulty === "medium") {
      sceneType = "standing-waves";
      parameters = { rounds: 3 };
    } else if (isSonicBoom && difficulty === "medium") {
      sceneType = "sonic-boom";
      parameters = { rounds: 3 };
    } else if (isElectricFields && difficulty === "medium") {
      sceneType = "particle-deflector";
      parameters = { rounds: 3 };
    } else if (isGaussLaw && difficulty === "medium") {
      sceneType = "faraday-shield";
      parameters = { rounds: 3 };
    } else if (isCapacitors && difficulty === "medium") {
      sceneType = "dielectric-slider";
      parameters = { rounds: 3 };
    } else if (isDCCircuits && (difficulty === "medium" || difficulty === "easy" || difficulty === "advanced")) {
      sceneType = "dual-loop-grid";
      parameters = { rounds: 3 };
    } else if (isMeasurementInstruments && (difficulty === "medium" || difficulty === "easy" || difficulty === "advanced")) {
      sceneType = "metrology-bench";
      parameters = { rounds: 3 };
    } else if (isLorentzForce && (difficulty === "medium" || difficulty === "easy" || difficulty === "advanced")) {
      sceneType = "solenoid-drift-chamber";
      parameters = { rounds: 3 };
    } else if (isMagneticFields && (difficulty === "medium" || difficulty === "easy" || difficulty === "advanced")) {
      sceneType = "magnetic-bench";
      parameters = { rounds: 3 };
    } else if (isElectromagneticInduction && (difficulty === "medium" || difficulty === "easy" || difficulty === "advanced")) {
      sceneType = "motional-emf-bench";
      parameters = { rounds: 3 };
    } else if (isAcCircuits && (difficulty === "medium" || difficulty === "easy" || difficulty === "advanced")) {
      sceneType = "ac-circuits";
      parameters = { rounds: 3 };
    } else if (isTransformers && (difficulty === "medium" || difficulty === "easy" || difficulty === "advanced")) {
      sceneType = "transformers";
      parameters = { rounds: 3 };
    } else if (isRayOptics && (difficulty === "medium" || difficulty === "easy" || difficulty === "advanced")) {
      sceneType = "ray-optics";
      parameters = { rounds: 3 };
    } else if (isWaveOptics && (difficulty === "medium" || difficulty === "easy" || difficulty === "advanced")) {
      sceneType = "wave-optics";
      parameters = { rounds: 3 };
    } else if (isPhotoelectric && (difficulty === "medium" || difficulty === "easy" || difficulty === "advanced")) {
      sceneType = "photoelectric-effect";
      parameters = { rounds: 3 };
    } else if (isBohrModel && (difficulty === "medium" || difficulty === "easy" || difficulty === "advanced")) {
      sceneType = "bohr-model";
      parameters = { rounds: 3 };
    } else if (isNuclearPhysics && (difficulty === "medium" || difficulty === "easy" || difficulty === "advanced")) {
      sceneType = "nuclear-physics";
      parameters = { rounds: 3 };
    } else if (isSHM) {
      sceneType = "simple-harmonic-motion";
      parameters = {
        rounds: 3,
      };
    }

    const title =
      challengeData?.title ||
      (isNuclearPhysics
        ? "Nuclear Physics: Geiger-Müller Counter, Half-Life Kinetics & Radiation Shielding"
        : isBohrModel
        ? "Bohr Model: Resonance Absorption, Emission Spectra & Ionization Cannon"
        : isPhotoelectric
        ? "Photoelectric Effect: Millikan Photocell, Work Function & Stopping Potential"
        : isWaveOptics
        ? "Wave Optics: Young's Double Slit & Laser Interference Bench"
        : isRayOptics
        ? "Ray Optics: Total Internal Reflection & Prism Spectrometer Bench"
        : isTransformers
        ? "Transformers: Mutual Induction, Turns Ratio & Power Transmission Bench"
        : isAcCircuits
        ? "Alternating Current: Series RLC Resonance & Oscilloscope Bench"
        : isElectromagneticInduction
        ? "Electromagnetic Induction: Motional EMF & Faraday Induction Bench"
        : isMagneticFields
        ? "Magnetic Fields: Biot–Savart Law & Ampère's Circuital Law"
        : isLorentzForce
        ? "Lorentz Force: Cyclotron Orbit, Helical Drift & Wien Filter"
        : isMeasurementInstruments
        ? "Measurement Instruments: Metre Bridge, Potentiometer & Galvanometer"
        : isDCCircuits
        ? "DC Circuits: Dual-Loop Power Grid & Current Reversal"
        : isCapacitors
        ? "Capacitors: Dielectric Slider & Polarization Bench"
        : isGaussLaw
          ? "Gauss's Law: Faraday Shield & Flux Detector"
          : isElectricFields
            ? "Electric Fields: Multi-Pole Particle Deflector"
            : isSonicBoom
              ? "Doppler Effect: The Transonic Wave Trap"
              : isStandingWaves
                ? "Standing Waves: Acoustic Tube Resonator"
                : isDampedOscillations
                  ? "Damped Oscillations: The Shock Absorber"
                  : isSHM
        ? "Simple Harmonic Motion: Spring-Mass Oscillator & Velocity Target"
        : isHeatTransfer
          ? "Heat Transfer: Thermal Conduction & Resistance Network"
          : isFirstLaw
            ? "1st Law of Thermodynamics: Isothermal Work & Heat Balance"
            : isKineticTheory
              ? "Kinetic Theory of Gases: The Molecular Piston Engine"
              : isThermalExpansion
                ? "Thermal Expansion: Heat Strain & Dimensional Changes"
                : isCalorimetry
                  ? "Calorimetry: Thermal Equilibrium & Phase Transitions"
                  : isHohmannTransfers
                    ? "Hohmann Transfers: Orbital Transfer Mechanics"
                    : isGravitationalFields
                      ? "Gravitational Fields: Earth Core Probe"
                      : isKeplerSecondLaw
                        ? "Kepler's 2nd Law: The Area Sweeper"
                        : isEscapeVelocity
                          ? "Escape Velocity: Gravity Well Threshold"
                          : isOrbitalBalance
                            ? "Geo-Sync: The Geosynchronous Lock"
                            : isCollisions
                              ? "Quantum Rail: Collision & Impulse Dynamics"
                              : isRotationalEquilibrium
                                ? "Crane Boom: Rotational Equilibrium"
                                : isPureRolling
                                  ? "Pure Rolling: Bowling Skid-to-Roll"
                                  : isCenterOfMass
                                    ? "Cyber-Seesaw: System Equilibrium"
                                    : isWorkEnergy
                                      ? "Canyon Bungee Jump"
                                      : isFrictionBanking
                                        ? "Cliffside Hauler: Mountain Ridge"
                                        : isAtwood
                                          ? "Futuristic Elevator Descent"
                                          : isInertia
                                            ? "Asteroid Deflection"
                                            : isInclinedProjectiles
                                              ? "Mountain Summit Siege"
                                              : isProjectiles
                                                ? "Castle Siege"
                                                : isStaticBreakaway
                                                  ? "The Grand Banquet Tablecloth Snatch"
                                                  : difficulty === "easy"
                                                    ? "Operation Falcon Refuel (Mid-Air Rendezvous)"
                                                    : difficulty === "medium"
                                                      ? "Precision Landing (Boss Fight)"
                                                      : "The Air-Drop Interception");

    const description = challengeData?.description || `Interact with 3D parameters to solve the ${difficulty} challenge.`;

    return ChallengeConfigSchema.parse({
      topicId: canonicalTopic,
      difficulty,
      title,
      description,
      sceneType,
      ageTarget: "Class 9-12 / JEE",
      parameters,
      hudWidgets: ["speed-gauge", "live-vt-graph", "status-badge"],
      formulaReferences: ((foundTopic as any)?.keyFormulas || []).map((kf: any) => ({
        label: kf.label,
        latex: kf.formula,
      })),
      objectives: [description],
      successCriteria: { completed: true },
      hints: ["Adjust sliders and observe the real-time velocity and deceleration."],
    });
  }
);

export const getChallengeConfig = getChallenge;

// ---------------------------------------------------------------------------
// Hierarchical Navigation Helpers
// ---------------------------------------------------------------------------

export interface ModuleItem {
  id: string;
  name: string;
  slug: string;
  description: string;
  topicsCount: number;
  interactiveSimsCount: number;
}

export function getModulesList(): ModuleItem[] {
  return physicsData.modules.map((m) => {
    const slug = m.moduleName.toLowerCase().replace(/[^a-z0-9]+/g, "-");
    const isKinematics = slug === "kinematics";
    return {
      id: m.moduleId,
      name: m.moduleName,
      slug,
      description: isKinematics
        ? "Explore 1D motion, braking kinematics, relative reference frames, and inertia with real-time 3D simulation engines."
        : `Comprehensive simulations and interactive challenges for ${m.moduleName}.`,
      topicsCount: m.topics.length,
      interactiveSimsCount: isKinematics ? 7 : 0,
    };
  });
}

export interface TopicItem {
  id: string;
  name: string;
  slug: string;
  concept: string;
  has3DSimulation: boolean;
  challengesCount: number;
  keyFormulas: Array<{ formula: string; label: string }>;
}

export function getModuleData(subject: string, moduleSlug: string) {
  if (subject !== "physics") return null;
  const normalizedModule = moduleSlug.toLowerCase().replace(/[^a-z0-9]+/g, "-");
  const mod = physicsData.modules.find(
    (m) =>
      m.moduleName.toLowerCase().replace(/[^a-z0-9]+/g, "-") === normalizedModule ||
      m.moduleId.toLowerCase() === normalizedModule
  );
  if (!mod) return null;

  const topics: TopicItem[] = mod.topics.map((t) => {
    const rawSlug = t.topicName.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
    let slug = rawSlug;
    if (rawSlug.includes("1d-motion") || t.topicId === "1") slug = "1d-motion-deceleration";
    else if (rawSlug.includes("relative-motion") || t.topicId === "2") slug = "relative-motion";
    else if (rawSlug.includes("vectors") || t.topicId === "3") slug = "vectors-river-rain";
    else if (rawSlug.includes("projectile") || t.topicId === "4") slug = "2d-projectiles";
    else if (rawSlug.includes("inclined") || t.topicId === "5") slug = "inclined-projectiles";
    else if (rawSlug.includes("inertia") || t.topicId === "6") slug = "inertia-nlm-1";
    else if (rawSlug.includes("atwood") || t.topicId === "8") slug = "atwood-machines-nlm-2";
    else if (rawSlug.includes("friction") || rawSlug.includes("banking") || t.topicId === "9") slug = "friction-and-banking";
    else if (rawSlug.includes("static-breakaway") || rawSlug.includes("breakaway") || t.topicId === "7") slug = "static-breakaway-nlm-1";
    else if (rawSlug.includes("tablecloth-pull")) slug = "tablecloth-pull";
    else if (rawSlug.includes("work-energy") || rawSlug.includes("energy") || t.topicId === "10") slug = "work-energy-theorem";
    else if (rawSlug.includes("center-of-mass") || rawSlug.includes("mass") || t.topicId === "11") slug = "center-of-mass-shift";
    else if (rawSlug.includes("collision") || t.topicId === "12") slug = "1d-2d-collisions";
    else if (rawSlug.includes("equilibrium") || rawSlug.includes("rotational") || t.topicId === "13") slug = "rotational-equilibrium";
    else if (rawSlug.includes("rolling") || t.topicId === "14") slug = "pure-rolling";
    else if (rawSlug.includes("momentum") || rawSlug.includes("angular") || t.topicId === "15") slug = "angular-momentum";
    else if (rawSlug.includes("escape") || t.topicId === "17") slug = "escape-velocity";
    else if (rawSlug.includes("kepler") || rawSlug.includes("areal") || t.topicId === "18") slug = "keplers-2nd-law";
    else if (rawSlug.includes("field") || rawSlug.includes("mapper") || t.topicId === "19") slug = "gravitational-fields";
    else if (rawSlug.includes("hohmann") || rawSlug.includes("transfer") || t.topicId === "20") slug = "hohmann-transfers";

    const has3D =
      slug === "bohr-model" ||
      slug === "photoelectric-effect" ||
      slug === "1d-motion-deceleration" ||
      slug === "relative-motion" ||
      slug === "vectors-river-rain" ||
      slug === "2d-projectiles" ||
      slug === "inclined-projectiles" ||
      slug === "inertia-nlm-1" ||
      slug === "atwood-machines-nlm-2" ||
      slug === "friction-and-banking" ||
      slug === "static-breakaway-nlm-1" ||
      slug === "static-breakaway" ||
      slug === "tablecloth-pull" || slug === "work-energy-theorem" || slug === "center-of-mass-shift" || slug === "center-of-mass" || slug === "1d-2d-collisions" || slug === "collisions" || slug === "rotational-equilibrium" || slug === "pure-rolling" || slug === "angular-momentum" || slug === "orbital-balance" || slug === "escape-velocity" || slug === "keplers-2nd-law" || slug === "gravitational-fields" || slug === "hohmann-transfers";

    return {
      id: t.topicId,
      name: t.topicName,
      slug,
      concept: (t as any).coreConcept || "Interactive physics concepts and numerical challenges.",
      has3DSimulation: has3D,
      challengesCount: Object.keys((t as any).challenges || {}).length || ((t as any).simulations?.length ?? (has3D ? 3 : 0)),
      keyFormulas: (t as any).keyFormulas || [],
    };
  });

  if (normalizedModule === "kinematics" && !topics.some((t) => t.slug === "tablecloth-pull")) {
    topics.push({
      id: "tp-1",
      name: "Inertia: Tablecloth Pull",
      slug: "tablecloth-pull",
      concept: "Newton's 1st Law, sudden acceleration & dynamic friction breakaway with Rapier rigidbodies.",
      has3DSimulation: true,
      challengesCount: 3,
      keyFormulas: [{ formula: "F_{static} \\le \\mu_s N", label: "Breakaway Threshold" }],
    });
  }

  return {
    id: mod.moduleId,
    name: mod.moduleName,
    slug: normalizedModule,
    topics,
  };
}

export interface DifficultyChallengeItem {
  difficulty: "easy" | "medium" | "advanced";
  title: string;
  description: string;
  sceneType: string;
  isAvailable: boolean;
}

export function getTopicData(subject: string, moduleSlug: string, topicSlug: string) {
  if (subject !== "physics") return null;
  const canonicalTopic = resolveCanonicalTopic(topicSlug);
  const result = findTopic(subject, moduleSlug, canonicalTopic);
  const foundTopic = result?.foundTopic;
  const mod = result?.mod;

  if (!mod && canonicalTopic !== "tablecloth-pull") return null;

  const topicName =
    foundTopic?.topicName ||
    (canonicalTopic === "tablecloth-pull" ? "Inertia: Tablecloth Pull" : canonicalTopic);
  const concept =
    (foundTopic as any)?.coreConcept ||
    (canonicalTopic === "tablecloth-pull"
      ? "Newton's 1st Law, sudden acceleration & dynamic friction breakaway with Rapier rigidbodies."
      : "Interactive physics concepts and numerical challenges.");

  const keyFormulas = (foundTopic as any)?.keyFormulas || [];

  const difficulties: DifficultyChallengeItem[] = [
    {
      difficulty: "easy",
      title:
        canonicalTopic === "1d-motion-deceleration"
          ? "Emergency Stop & Road Grip"
          : canonicalTopic === "relative-motion"
            ? "Ghost Driver (Mid-Air Refuel)"
            : canonicalTopic === "tablecloth-pull"
              ? "Tablecloth Pull (Gentle Jerk)"
              : (foundTopic as any)?.challenges?.easy?.title || "Easy Challenge",
      description:
        canonicalTopic === "1d-motion-deceleration"
          ? "Stopping distance s = u² / (2µg) across Dry, Wet, and Icy surfaces before the 60m barrier."
          : canonicalTopic === "relative-motion"
            ? "Match velocity with the lead tanker aircraft (v_rel = 0 m/s) and lock onto the trailing drogue basket."
            : canonicalTopic === "tablecloth-pull"
              ? "Calculate minimum jerk speed so tablecloth slides out without overturning the dish stack."
              : (foundTopic as any)?.challenges?.easy?.description || "Basic introductory 3D challenge.",
      sceneType:
        canonicalTopic === "1d-motion-deceleration"
          ? "emergency-stop"
          : canonicalTopic === "relative-motion"
            ? "ghost-driver"
            : "tablecloth-pull",
      isAvailable: true,
    },
    {
      difficulty: "medium",
      title:
        canonicalTopic === "1d-motion-deceleration"
          ? "Carrier Catapult & Runway Kinematics"
          : canonicalTopic === "friction-and-banking" || canonicalTopic.includes("banking")
            ? "Cliffside Hauler: Mountain Ridge"
            : canonicalTopic === "atwood-machines-nlm-2" || canonicalTopic.includes("atwood")
              ? "Futuristic Elevator Descent"
              : canonicalTopic === "inertia-nlm-1" || canonicalTopic === "inertia"
                ? "Asteroid Deflection"
                : canonicalTopic === "inclined-projectiles"
                  ? "Mountain Summit Siege"
                  : canonicalTopic === "2d-projectiles"
                    ? "Castle Siege"
                    : canonicalTopic === "rotational-equilibrium" || canonicalTopic.includes("equilibrium")
                      ? "Crane Boom: Rotational Equilibrium"
                      : canonicalTopic === "angular-momentum" || canonicalTopic.includes("momentum") || canonicalTopic.includes("satellite")
                        ? "Angular Momentum: Orbital Satellite Docking"
                        : canonicalTopic === "pure-rolling" || canonicalTopic.includes("rolling")
                          ? "Pure Rolling: Bowling Skid-to-Roll"
                          : canonicalTopic === "relative-motion"
                            ? "The Last Gap (River Crossing)"
                            : canonicalTopic === "tablecloth-pull"
                              ? "Tablecloth Pull (Loaded Stack)"
                              : (foundTopic as any)?.challenges?.medium?.title || "Medium Challenge",
      description:
        canonicalTopic === "angular-momentum" || canonicalTopic.includes("momentum") || canonicalTopic.includes("satellite")
          ? "Adjust motorized counterweights along radial rails to conserve angular momentum (L = Iω) and synchronize rotation for orbital docking."
          : canonicalTopic === "pure-rolling" || canonicalTopic.includes("rolling")
            ? "Throw a bowling ball. Watch it slide initially (kinetic friction), then slowly gain spin until it transitions perfectly into pure rolling motion."
            : canonicalTopic === "1d-motion-deceleration"
              ? "Minimum acceleration a = v² / (2s) to launch a fighter jet from an aircraft carrier deck without stalling."
              : canonicalTopic === "inertia-nlm-1" || canonicalTopic === "inertia"
                ? "In deep space, an asteroid coasts with constant velocity. Use limited thruster impulse J = m*Δv to alter its straight-line trajectory, bypassing planetary collision hazard zones and reaching the safe warp gate."
                : canonicalTopic === "inclined-projectiles"
                  ? "Downhill slope projectile kinematics from mountain summit. Optimize launch angle (45° - β/2) to obliterate the outpost."
                  : canonicalTopic === "2d-projectiles"
                    ? "High-arc rainbow lob over a mountain ridge to destroy the enemy target tower."
                    : canonicalTopic === "relative-motion"
                      ? "Compensate for river current by aiming upstream to land directly on the opposite slipway."
                      : canonicalTopic === "tablecloth-pull"
                        ? "Manage heavier ceramic stacks and reduced surface contact area."
                        : (foundTopic as any)?.challenges?.medium?.description || "Intermediate challenge with multi-variable physics.",
      sceneType:
        canonicalTopic === "1d-motion-deceleration"
          ? "last-hundred-meters"
          : canonicalTopic === "friction-and-banking" || canonicalTopic.includes("banking")
            ? "mountain-truck"
            : canonicalTopic === "atwood-machines-nlm-2" || canonicalTopic.includes("atwood")
              ? "atwood-elevator"
              : canonicalTopic === "inertia-nlm-1" || canonicalTopic === "inertia"
                ? "asteroid-deflection"
                : canonicalTopic === "inclined-projectiles"
                  ? "mountain-summit-siege"
                  : canonicalTopic === "2d-projectiles"
                    ? "castle-siege"
                    : canonicalTopic === "vectors-river-rain"
                      ? "umbrella-tilt"
                      : canonicalTopic === "rotational-equilibrium" || canonicalTopic.includes("equilibrium")
                        ? "crane-boom"
                        : canonicalTopic === "orbital-balance" || canonicalTopic.includes("orbital") || canonicalTopic.includes("geo-sync")
                          ? "geo-sync"
                          : canonicalTopic === "escape-velocity" || canonicalTopic.includes("escape")
                            ? "escape-velocity"
                            : canonicalTopic === "keplers-2nd-law" || canonicalTopic.includes("kepler") || canonicalTopic.includes("areal")
                              ? "keplers-2nd-law"
                              : canonicalTopic === "gravitational-fields" || canonicalTopic.includes("field") || canonicalTopic.includes("mapper")
                                ? "gravitational-fields"
                                : canonicalTopic === "hohmann-transfers" || canonicalTopic.includes("hohmann") || canonicalTopic.includes("transfer")
                                  ? "hohmann-transfers"
                                  : canonicalTopic === "calorimetry" || canonicalTopic.includes("calorimet")
                                    ? "calorimetry"
                                    : canonicalTopic === "thermal-expansion" || canonicalTopic.includes("expansion")
                                      ? "thermal-expansion"
                                      : canonicalTopic === "kinetic-theory-of-gases" || canonicalTopic === "kinetic-theory" || canonicalTopic.includes("kinetic") || canonicalTopic.includes("gas")
                                        ? "kinetic-theory"
                                        : canonicalTopic === "first-law-thermodynamics" || canonicalTopic === "first-law" || canonicalTopic === "1st-law-of-thermodynamics" || canonicalTopic.includes("first-law") || canonicalTopic.includes("1st-law")
                                          ? "first-law"
                                          : canonicalTopic === "heat-transfer" || canonicalTopic === "thermal-conduction" || canonicalTopic.includes("heat-transfer") || canonicalTopic.includes("conduction")
                                            ? "heat-transfer"
                                            : canonicalTopic === "angular-momentum" || canonicalTopic.includes("momentum") || canonicalTopic.includes("satellite")
                                              ? "satellite-spin"
                                              : canonicalTopic === "pure-rolling" || canonicalTopic.includes("rolling")
                                                ? "skid-to-roll"
                                                 : canonicalTopic === "standing-waves" || canonicalTopic.includes("standing")
                                                   ? "standing-waves"
                                                 : canonicalTopic === "doppler-effect-sound" || canonicalTopic === "doppler-effect" || canonicalTopic.includes("doppler")
                                                   ? "sonic-boom"
                                                 : canonicalTopic === "electric-fields" || canonicalTopic === "electric-field" || canonicalTopic.includes("electric")
                                                   ? "particle-deflector"
                                                    : canonicalTopic === "gauss-law" || canonicalTopic === "gausss-law" || canonicalTopic.includes("gauss")
                                                      ? "faraday-shield"
                                                      : canonicalTopic === "capacitors" || canonicalTopic === "capacitance" || canonicalTopic.includes("capacit")
                                                        ? "dielectric-slider"
                                                      : canonicalTopic === "ray-optics" || canonicalTopic === "optics" || canonicalTopic.includes("ray-optic")
                                                        ? "ray-optics"
                                                      : canonicalTopic === "transformers" || canonicalTopic === "transformer" || canonicalTopic.includes("transform")
                                                        ? "transformers"
                                                      : canonicalTopic === "ac-circuits" || canonicalTopic === "alternating-current" || canonicalTopic === "rlc-resonance"
                                                        ? "ac-circuits"
                                                      : canonicalTopic === "dc-circuits" || canonicalTopic === "dc-circuit" || (canonicalTopic.includes("circuit") && !canonicalTopic.includes("ac")) || canonicalTopic.includes("dual-loop-grid")
                                                        ? "dual-loop-grid"
                                                      : canonicalTopic === "measurement-instruments" || canonicalTopic === "measuring-instruments" || canonicalTopic === "instruments" || canonicalTopic.includes("meter-bridge") || canonicalTopic.includes("potentiometer") || canonicalTopic.includes("metrology")
                                                        ? "metrology-bench"
                                                       : canonicalTopic === "lorentz-force" || canonicalTopic === "lorentz" || canonicalTopic.includes("lorentz") || canonicalTopic.includes("drift-chamber") || canonicalTopic.includes("cyclotron")
                                                         ? "solenoid-drift-chamber"
                                                : canonicalTopic === "relative-motion"
                                                  ? "the-last-gap"
                                                  : "tablecloth-pull",
      isAvailable: true,
    },
    {
      difficulty: "advanced",
      title:
        canonicalTopic === "1d-motion-deceleration"
          ? "Hypervelocity Armor Penetration"
          : canonicalTopic === "relative-motion"
            ? "The Air-Drop Interception"
            : canonicalTopic === "tablecloth-pull"
              ? "Tablecloth Pull (Tower of Babel)"
              : (foundTopic as any)?.challenges?.advanced?.title || "Advanced Challenge",
      description:
        canonicalTopic === "1d-motion-deceleration"
          ? "Analyze non-linear drag deceleration F = -k·v² across layered ballistic media."
          : canonicalTopic === "relative-motion"
            ? "Rescue helicopter drops supply payload onto a moving river boat under crosswinds."
            : canonicalTopic === "tablecloth-pull"
              ? "Extreme multi-tier unstable dish tower with delicate tipping moments."
              : (foundTopic as any)?.challenges?.advanced?.description || "Challenging JEE Advanced-tier physics scenario.",
      sceneType:
        canonicalTopic === "1d-motion-deceleration"
          ? "decelerating-bullet"
          : canonicalTopic === "relative-motion"
            ? "air-drop-interception"
            : "tablecloth-pull",
      isAvailable: true,
    },
  ];

  return {
    moduleSlug,
    moduleName: mod?.moduleName || "Kinematics",
    topicSlug: canonicalTopic,
    topicName,
    concept,
    keyFormulas,
    difficulties,
  };
}

