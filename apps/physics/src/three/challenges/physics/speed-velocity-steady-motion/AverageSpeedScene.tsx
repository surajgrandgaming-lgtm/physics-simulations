"use client";

import React, { useMemo, useEffect } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { OrbitControls, Html, Line } from "@react-three/drei";
import * as THREE from "three";
import { Car } from "@/three/kit/physics/Car";
import { useAverageSpeedStore } from "./AverageSpeedStore";

function getStageDuration(stageIdx: number, selectedValue: number): number {
  if (stageIdx === 0) {
    const speedMs = (selectedValue * 5) / 18;
    return 300 / speedMs;
  }
  if (stageIdx === 1) {
    return 28.8;
  }
  return 36.0;
}

function getMainCarTransform(stageIdx: number, selectedValue: number, simTime: number) {
  if (stageIdx === 0) {
    const speedMs = (selectedValue * 5) / 18;
    const dist = Math.min(300, speedMs * simTime);
    const x = -3.0 + (dist / 300) * 6.0;
    const moving = dist < 300;
    return {
      pos: [x, 0.05, 0] as [number, number, number],
      pitch: 0,
      wheelSpeed: moving ? speedMs * 0.4 : 0,
      label: `${simTime.toFixed(1)} s`,
    };
  }

  if (stageIdx === 1) {
    if (simTime <= 21.6) {
      const f = simTime / 21.6;
      return {
        pos: [-3.0 + f * 3.0, 0.05 + f * 1.5, -0.28] as [number, number, number],
        pitch: Math.atan2(1.5, 3.0),
        wheelSpeed: 3,
        label: `Uphill 20 km/h (${simTime.toFixed(1)}s)`,
      };
    }
    const f = Math.min(1, (simTime - 21.6) / 7.2);
    return {
      pos: [f * 3.0, 0.05 + (1 - f) * 1.5, -0.28] as [number, number, number],
      pitch: -Math.atan2(1.5, 3.0),
      wheelSpeed: f < 1 ? 9 : 0,
      label: `Downhill 60 km/h (${simTime.toFixed(1)}s)`,
    };
  }

  if (simTime <= 12) {
    const f = simTime / 12;
    return {
      pos: [-3.6 + f * 3.6, 0.05, -0.28] as [number, number, number],
      pitch: 0,
      wheelSpeed: 6,
      label: `15 m/s (${simTime.toFixed(1)}s)`,
    };
  }
  if (simTime <= 18) {
    return {
      pos: [0, 0.05, -0.28] as [number, number, number],
      pitch: 0,
      wheelSpeed: 0,
      label: `Tea Break (${(simTime - 12).toFixed(1)}s / 6s)`,
    };
  }
  const f = Math.min(1, (simTime - 18) / 18);
  return {
    pos: [f * 3.6, 0.05, -0.28] as [number, number, number],
    pitch: 0,
    wheelSpeed: f < 1 ? 4 : 0,
    label: `10 m/s (${simTime.toFixed(1)}s)`,
  };
}

function getGhostCarTransform(stageIdx: number, selectedValue: number, simTime: number) {
  if (stageIdx === 1) {
    const guessMs = (selectedValue * 5) / 18;
    const dist = Math.min(240, guessMs * simTime);
    const frac = dist / 240;
    const moving = dist < 240;
    if (frac <= 0.5) {
      const f = frac * 2;
      return {
        pos: [-3.0 + f * 3.0, 0.05 + f * 1.5, 0.28] as [number, number, number],
        pitch: Math.atan2(1.5, 3.0),
        wheelSpeed: moving ? 5 : 0,
      };
    }
    const f = (frac - 0.5) * 2;
    return {
      pos: [f * 3.0, 0.05 + (1 - f) * 1.5, 0.28] as [number, number, number],
      pitch: -Math.atan2(1.5, 3.0),
      wheelSpeed: moving ? 5 : 0,
    };
  }

  const dist = Math.min(360, selectedValue * simTime);
  const x = -3.6 + (dist / 360) * 7.2;
  return {
    pos: [x, 0.05, 0.28] as [number, number, number],
    pitch: 0,
    wheelSpeed: dist < 360 ? 5 : 0,
  };
}

function AverageSpeedCamera({ controlsRef }: { controlsRef: React.RefObject<any> }) {
  const { camera, size } = useThree();
  const stageIdx = useAverageSpeedStore((s) => s.currentStageIdx);
  const introStep = useAverageSpeedStore((s) => s.introStep);
  const transitionProgress = React.useRef(0);
  const isTransitioning = React.useRef(false);

  const finishPos = useMemo(() => {
    const finishX = stageIdx === 2 ? 3.6 : 3.0;
    return new THREE.Vector3(finishX + 3.6, 1.55, 0.6);
  }, [stageIdx]);

  const finishLook = useMemo(() => {
    const finishX = stageIdx === 2 ? 3.6 : 3.0;
    return new THREE.Vector3(finishX - 0.8, 0.65, 0);
  }, [stageIdx]);

  const widePos = useMemo(() => {
    const isMobileLandscape = size.height < 500;
    const aspect = size.width / Math.max(1, size.height);
    const zoom = aspect < 1.2 ? 1.25 : isMobileLandscape ? 0.85 : 1.0;
    return stageIdx === 1
      ? new THREE.Vector3(0, 3.3 * zoom, 7.2 * zoom)
      : new THREE.Vector3(0, 2.7 * zoom, 6.6 * zoom);
  }, [size.width, size.height, stageIdx]);

  const wideLook = useMemo(
    () => (stageIdx === 1 ? new THREE.Vector3(0, 0.65, 0) : new THREE.Vector3(0, 0.35, 0)),
    [stageIdx]
  );

  useEffect(() => {
    if (introStep === "playing") {
      camera.position.copy(finishPos);
      if (controlsRef.current) {
        controlsRef.current.target.copy(finishLook);
        controlsRef.current.update();
      } else {
        camera.lookAt(finishLook);
      }
      transitionProgress.current = 0;
      isTransitioning.current = true;
    } else {
      camera.position.copy(widePos);
      camera.lookAt(wideLook);
      isTransitioning.current = false;
    }
    camera.updateProjectionMatrix();
  }, [camera, stageIdx, introStep, finishPos, finishLook, widePos, wideLook, controlsRef]);

  const holdDuration = 1.5;
  const travelDuration = 3.0;
  const totalIntroDuration = holdDuration + travelDuration; // 4.5s

  useFrame((_, delta) => {
    if (!isTransitioning.current) return;
    transitionProgress.current += delta;
    const elapsed = transitionProgress.current;

    if (elapsed <= holdDuration) {
      camera.position.copy(finishPos);
      if (controlsRef.current) {
        controlsRef.current.target.copy(finishLook);
        controlsRef.current.update();
      } else {
        camera.lookAt(finishLook);
      }
    } else if (elapsed < totalIntroDuration) {
      const rawT = Math.min(1, Math.max(0, (elapsed - holdDuration) / travelDuration));
      const t = rawT < 0.5 ? 4 * rawT * rawT * rawT : 1 - Math.pow(-2 * rawT + 2, 3) / 2;
      camera.position.lerpVectors(finishPos, widePos, t);
      if (controlsRef.current) {
        controlsRef.current.target.lerpVectors(finishLook, wideLook, t);
        controlsRef.current.update();
      } else {
        const look = new THREE.Vector3().lerpVectors(finishLook, wideLook, t);
        camera.lookAt(look);
      }
    } else {
      camera.position.copy(widePos);
      if (controlsRef.current) {
        controlsRef.current.target.copy(wideLook);
        controlsRef.current.update();
      } else {
        camera.lookAt(wideLook);
      }
      isTransitioning.current = false;
    }
  });

  return null;
}

function HorizonMountains() {
  const peaks = useMemo(() => {
    const items: { x: number; z: number; r: number; h: number }[] = [];
    for (let i = 0; i < 24; i++) {
      const a = (i / 24) * Math.PI * 2;
      const dist = 26 + (i % 3) * 4;
      items.push({
        x: Math.cos(a) * dist,
        z: Math.sin(a) * dist,
        r: 4.5 + (i % 4) * 1.2,
        h: 4.5 + (i % 3) * 2.2,
      });
    }
    return items;
  }, []);

  return (
    <group>
      {peaks.map((p, i) => (
        <mesh key={i} position={[p.x, p.h / 2 - 0.1, p.z]}>
          <coneGeometry args={[p.r, p.h, 6]} />
          <meshStandardMaterial color={i % 2 === 0 ? "#1e3a8a" : "#2563eb"} roughness={0.9} />
        </mesh>
      ))}
    </group>
  );
}

function SkyClouds() {
  const clouds = useMemo(
    () => [
      [-10, 8, -14],
      [-2, 9.5, -16],
      [8, 8.5, -13],
      [14, 7.5, -15],
    ],
    []
  );
  return (
    <group>
      {clouds.map(([cx, cy, cz], idx) => (
        <group key={idx} position={[cx, cy, cz]}>
          <mesh position={[0, 0, 0]}>
            <sphereGeometry args={[1.1, 12, 12]} />
            <meshStandardMaterial color="#ffffff" roughness={1} />
          </mesh>
          <mesh position={[0.9, -0.15, 0]}>
            <sphereGeometry args={[0.8, 12, 12]} />
            <meshStandardMaterial color="#ffffff" roughness={1} />
          </mesh>
          <mesh position={[-0.9, -0.2, 0]}>
            <sphereGeometry args={[0.75, 12, 12]} />
            <meshStandardMaterial color="#ffffff" roughness={1} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

function ArchGate({
  position,
  color,
  label,
  pillBg,
  pillBorder,
  pillText,
}: {
  position: [number, number, number];
  color: string;
  label: string;
  pillBg: string;
  pillBorder: string;
  pillText: string;
}) {
  return (
    <group position={position}>
      <mesh position={[0, 0.55, -0.68]} castShadow>
        <cylinderGeometry args={[0.045, 0.055, 1.1, 14]} />
        <meshStandardMaterial color="#475569" metalness={0.5} roughness={0.3} />
      </mesh>
      <mesh position={[0, 0.55, 0.68]} castShadow>
        <cylinderGeometry args={[0.045, 0.055, 1.1, 14]} />
        <meshStandardMaterial color="#475569" metalness={0.5} roughness={0.3} />
      </mesh>
      <mesh position={[0, 1.1, 0]} castShadow>
        <boxGeometry args={[0.12, 0.14, 1.48]} />
        <meshStandardMaterial color={color} roughness={0.3} />
      </mesh>
      <Html position={[0, 1.48, 0]} center distanceFactor={5.2}>
        <div
          className={`px-2 py-0.5 rounded-full ${pillBg} border ${pillBorder} ${pillText} font-mono text-[9px] font-extrabold shadow-xs whitespace-nowrap`}
        >
          {label}
        </div>
      </Html>
    </group>
  );
}

function LowPolyTree({ position }: { position: [number, number, number] }) {
  return (
    <group position={position}>
      <mesh position={[0, 0.18, 0]} castShadow>
        <cylinderGeometry args={[0.05, 0.06, 0.36, 10]} />
        <meshStandardMaterial color="#78350F" roughness={0.8} />
      </mesh>
      <mesh position={[0, 0.52, 0]} castShadow>
        <coneGeometry args={[0.24, 0.52, 12]} />
        <meshStandardMaterial color="#15803d" roughness={0.6} />
      </mesh>
      <mesh position={[0, 0.76, 0]} castShadow>
        <coneGeometry args={[0.17, 0.38, 12]} />
        <meshStandardMaterial color="#22c55e" roughness={0.6} />
      </mesh>
    </group>
  );
}

function SpeedLabContent() {
  const stageIdx = useAverageSpeedStore((s) => s.currentStageIdx);
  const selectedValue = useAverageSpeedStore((s) => s.selectedValue);
  const simTime = useAverageSpeedStore((s) => s.simTime);
  const isAnimating = useAverageSpeedStore((s) => s.isAnimating);
  const hasSubmitted = useAverageSpeedStore((s) => s.hasSubmitted);
  const finishWaitTime = useAverageSpeedStore((s) => s.finishWaitTime);
  const setSimTime = useAverageSpeedStore((s) => s.setSimTime);
  const setFinishWaitTime = useAverageSpeedStore((s) => s.setFinishWaitTime);
  const completeRunWithModal = useAverageSpeedStore((s) => s.completeRunWithModal);
  const controlsRef = React.useRef<any>(null);

  const duration = useMemo(
    () => getStageDuration(stageIdx, selectedValue),
    [stageIdx, selectedValue]
  );

  const playbackRate = stageIdx === 0 ? 5.0 : stageIdx === 1 ? 8.0 : 10.0;

  useFrame((_, delta) => {
    if (!isAnimating || !hasSubmitted) return;
    if (simTime < duration) {
      const next = Math.min(duration, simTime + delta * playbackRate);
      setSimTime(next);
    } else {
      const nextWait = finishWaitTime + delta;
      if (nextWait >= 1.5) {
        completeRunWithModal();
      } else {
        setFinishWaitTime(nextWait);
      }
    }
  });

  const mainCar = useMemo(
    () => getMainCarTransform(stageIdx, selectedValue, simTime),
    [stageIdx, selectedValue, simTime]
  );

  const ghostCar = useMemo(
    () => (stageIdx > 0 ? getGhostCarTransform(stageIdx, selectedValue, simTime) : null),
    [stageIdx, selectedValue, simTime]
  );

  const roadHalf = stageIdx === 2 ? 3.9 : 3.3;

  const hillGeometry = useMemo(() => {
    const shape = new THREE.Shape();
    shape.moveTo(-3.0, 0);
    shape.lineTo(0, 1.5);
    shape.lineTo(3.0, 0);
    shape.closePath();
    const geom = new THREE.ExtrudeGeometry(shape, { depth: 1.3, bevelEnabled: false });
    geom.translate(0, 0, -0.65);
    return geom;
  }, []);

  return (
    <>
      <AverageSpeedCamera controlsRef={controlsRef} />
      <fog attach="fog" args={["#bae6fd", 18, 42]} />
      <ambientLight intensity={1.15} />
      <hemisphereLight args={["#bae6fd", "#15803d", 0.9]} />
      <directionalLight position={[10, 16, 8]} intensity={2.2} color="#fffbeb" castShadow />

      {/* Proving Ground Green Terrain & Mountains & Clouds */}
      <mesh position={[0, -0.02, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[80, 80]} />
        <meshStandardMaterial color="#16a34a" roughness={0.9} />
      </mesh>
      <HorizonMountains />
      <SkyClouds />

      {/* Stage 1 & Stage 3 Expressways */}
      {stageIdx !== 1 && (
        <group>
          {/* Gravel Shoulder */}
          <mesh position={[0, 0.005, 0]} receiveShadow>
            <boxGeometry args={[roadHalf * 2 + 0.6, 0.015, 2.2]} />
            <meshStandardMaterial color="#78716c" roughness={0.85} />
          </mesh>
          {/* Asphalt Road */}
          <mesh position={[0, 0.025, 0]} receiveShadow>
            <boxGeometry args={[roadHalf * 2, 0.04, 1.32]} />
            <meshStandardMaterial color="#1f2937" roughness={0.8} />
          </mesh>
          {/* Raised Curbs */}
          <mesh position={[0, 0.04, -0.68]}>
            <boxGeometry args={[roadHalf * 2, 0.06, 0.08]} />
            <meshStandardMaterial color="#cbd5e1" roughness={0.5} />
          </mesh>
          <mesh position={[0, 0.04, 0.68]}>
            <boxGeometry args={[roadHalf * 2, 0.06, 0.08]} />
            <meshStandardMaterial color="#cbd5e1" roughness={0.5} />
          </mesh>
          {/* Dashed Center Line */}
          <Line
            points={[
              [-roadHalf + 0.15, 0.055, 0],
              [roadHalf - 0.15, 0.055, 0],
            ]}
            color="#f8fafc"
            lineWidth={2}
            dashed
            dashSize={0.28}
            gapSize={0.22}
          />
          {[-4.5, -1.8, 1.6, 4.4].map((tx, idx) => (
            <LowPolyTree key={idx} position={[tx, 0, idx % 2 === 0 ? -3.4 : 3.2]} />
          ))}
          {[-6.0, 0.2, 5.8].map((tx, idx) => (
            <LowPolyTree key={`far-${idx}`} position={[tx, 0, idx % 2 === 0 ? 4.8 : -4.6]} />
          ))}
        </group>
      )}

      {/* Stage 2 Solid Hill Mountain Pass */}
      {stageIdx === 1 && (
        <group>
          <mesh geometry={hillGeometry} receiveShadow castShadow>
            <meshStandardMaterial color="#22c55e" roughness={0.85} />
          </mesh>
          <mesh position={[-1.5, 0.76, 0]} rotation={[0, 0, Math.atan2(1.5, 3.0)]}>
            <boxGeometry args={[Math.hypot(3.0, 1.5), 0.05, 1.32]} />
            <meshStandardMaterial color="#94a3b8" roughness={0.7} />
          </mesh>
          <mesh position={[1.5, 0.76, 0]} rotation={[0, 0, -Math.atan2(1.5, 3.0)]}>
            <boxGeometry args={[Math.hypot(3.0, 1.5), 0.05, 1.32]} />
            <meshStandardMaterial color="#94a3b8" roughness={0.7} />
          </mesh>
          <LowPolyTree position={[-3.2, 0, 3.0]} />
          <LowPolyTree position={[3.2, 0, -3.0]} />
          <Html position={[0, 1.92, 0]} center distanceFactor={5.2}>
            <div className="px-2 py-0.5 rounded-full bg-white/95 border border-slate-300 text-slate-800 font-mono text-[9px] font-bold shadow-xs whitespace-nowrap">
              Peak (120 m)
            </div>
          </Html>
        </group>
      )}

      {/* Stage 3 Detailed Tea Stall at Midpoint (180m) */}
      {stageIdx === 2 && (
        <group position={[0, 0, -1.15]}>
          <mesh position={[0, 0.22, 0]} castShadow>
            <boxGeometry args={[0.9, 0.44, 0.55]} />
            <meshStandardMaterial color="#fde68a" roughness={0.6} />
          </mesh>
          <mesh position={[0, 0.46, 0]}>
            <boxGeometry args={[0.96, 0.06, 0.6]} />
            <meshStandardMaterial color="#92400e" />
          </mesh>
          <mesh position={[-0.4, 0.65, 0.24]}>
            <cylinderGeometry args={[0.025, 0.025, 0.4, 8]} />
            <meshStandardMaterial color="#78350f" />
          </mesh>
          <mesh position={[0.4, 0.65, 0.24]}>
            <cylinderGeometry args={[0.025, 0.025, 0.4, 8]} />
            <meshStandardMaterial color="#78350f" />
          </mesh>
          <mesh position={[0, 0.85, 0.05]} rotation={[0.2, 0, 0]} castShadow>
            <boxGeometry args={[1.05, 0.08, 0.72]} />
            <meshStandardMaterial color="#ea580c" roughness={0.4} />
          </mesh>
          <Html position={[0, 1.25, 0]} center distanceFactor={5.2}>
            <div className="px-2 py-0.5 rounded-full bg-amber-50/95 border border-amber-300 text-amber-900 font-mono text-[9px] font-bold shadow-xs whitespace-nowrap">
              Tea Stall (6s Stop)
            </div>
          </Html>
        </group>
      )}

      {/* Start & Finish Archway Gates */}
      <ArchGate
        position={[stageIdx === 2 ? -3.6 : -3.0, 0, 0]}
        color="#10b981"
        label="START (0 m)"
        pillBg="bg-emerald-50/95"
        pillBorder="border-emerald-300"
        pillText="text-emerald-800"
      />

      <ArchGate
        position={[stageIdx === 2 ? 3.6 : 3.0, 0, 0]}
        color="#0284c7"
        label={`FINISH (${stageIdx === 0 ? "300 m" : stageIdx === 1 ? "240 m" : "360 m"})`}
        pillBg="bg-sky-50/95"
        pillBorder="border-sky-300"
        pillText="text-sky-900"
      />

      {/* Main Car (Physics Kit Car with spinning wheels) */}
      <group position={mainCar.pos} rotation={[0, 0, mainCar.pitch]}>
        <Car scale={0.28} color="#FACC15" speed={mainCar.wheelSpeed} />
        <Html position={[0, 0.65, 0.35]} center distanceFactor={5.2}>
          <div className="px-2 py-0.5 rounded-full bg-sky-50/95 border border-sky-300 text-sky-900 font-mono text-[9px] font-extrabold shadow-xs whitespace-nowrap">
            {mainCar.label}
          </div>
        </Html>
      </group>

      {/* Comparison Ghost Car (Stages 2 & 3) */}
      {ghostCar && (
        <group position={ghostCar.pos} rotation={[0, 0, ghostCar.pitch]}>
          <Car scale={0.28} color="#F97316" speed={ghostCar.wheelSpeed} />
          <Html position={[0, 0.65, -0.35]} center distanceFactor={5.2}>
            <div className="px-2 py-0.5 rounded-full bg-orange-50/95 border border-orange-300 text-orange-900 font-mono text-[9px] font-extrabold shadow-xs whitespace-nowrap">
              Guess: {selectedValue} {stageIdx === 1 ? "km/h" : "m/s"}
            </div>
          </Html>
        </group>
      )}

      <OrbitControls
        ref={controlsRef}
        makeDefault
        target={[0, stageIdx === 1 ? 0.65 : 0.35, 0]}
        enablePan={false}
        minDistance={4}
        maxDistance={18}
        maxPolarAngle={Math.PI / 2.1}
        minPolarAngle={Math.PI / 6}
      />
    </>
  );
}

export function AverageSpeedScene({ config: _config }: { config?: any }) {
  return (
    <div className="w-full h-full bg-[#7dd3fc]">
      <Canvas shadows camera={{ position: [0, 2.7, 6.6], fov: 40 }} className="w-full h-full touch-none">
        <color attach="background" args={["#7dd3fc"]} />
        <SpeedLabContent />
      </Canvas>
    </div>
  );
}
