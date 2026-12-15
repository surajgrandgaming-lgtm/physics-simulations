"use client";

import React, { useMemo, useRef, useEffect } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { OrbitControls, Html, Line } from "@react-three/drei";
import * as THREE from "three";
import { Car } from "@/three/kit/physics/Car";
import {
  usePathShortcutStore,
  computePathMetrics,
} from "./PathShortcutStore";

const SCALE = 0.1; // 10 meters = 1 Three.js unit

function getPathPointAndHeading(
  stageIdx: number,
  selectedValue: number,
  progress: number
): { pos: [number, number, number]; yaw: number } {
  const t = Math.max(0, Math.min(1, progress));

  if (stageIdx === 0) {
    const d = t * selectedValue;
    if (d <= 40) {
      return { pos: [d * SCALE, 0.05, -0.22], yaw: 0 };
    }
    const back = d - 40;
    return { pos: [(40 - back) * SCALE, 0.05, 0.22], yaw: Math.PI };
  }

  if (stageIdx === 1) {
    const d = t * selectedValue;
    if (d <= 30) {
      return { pos: [d * SCALE, 0.05, 0], yaw: 0 };
    }
    const north = d - 30;
    return { pos: [30 * SCALE, 0.05, -north * SCALE], yaw: Math.PI / 2 };
  }

  const laps = selectedValue / 440;
  const theta = t * laps * Math.PI * 2;
  const r = 70 * SCALE;
  const x = r * Math.cos(theta);
  const z = -r * Math.sin(theta);
  const yaw = theta + Math.PI / 2;
  return { pos: [x, 0.05, z], yaw };
}

function getStartPos(stageIdx: number): [number, number, number] {
  return stageIdx === 2 ? [70 * SCALE, 0.05, 0] : [0, 0.05, 0];
}

function getStageTarget(stageIdx: number): [number, number, number] {
  if (stageIdx === 0) return [2.0, 0.2, 0];
  if (stageIdx === 1) return [1.5, 0.2, -1.8];
  return [0, 0.2, 0];
}

function PathShortcutCamera({ controlsRef }: { controlsRef: React.RefObject<any> }) {
  const { camera, size } = useThree();
  const stageIdx = usePathShortcutStore((s) => s.currentStageIdx);
  const introStep = usePathShortcutStore((s) => s.introStep);
  const transitionProgress = useRef(0);
  const isTransitioning = useRef(false);

  const startPos = useMemo(() => {
    const sp = getStartPos(stageIdx);
    return new THREE.Vector3(sp[0] - 2.2, 1.45, sp[2] + 2.4);
  }, [stageIdx]);

  const startLook = useMemo(() => {
    const sp = getStartPos(stageIdx);
    return new THREE.Vector3(sp[0], 0.45, sp[2]);
  }, [stageIdx]);

  const widePos = useMemo(() => {
    const isMobileLandscape = size.height < 500;
    const aspect = size.width / Math.max(1, size.height);
    const zoomFactor = aspect < 1.2 ? 1.2 : isMobileLandscape ? 0.85 : 1.0;

    if (stageIdx === 0) {
      return new THREE.Vector3(2.0, 2.2 * zoomFactor, 6.0 * zoomFactor);
    } else if (stageIdx === 1) {
      return new THREE.Vector3(1.5, 5.2 * zoomFactor, 6.2 * zoomFactor);
    }
    return new THREE.Vector3(0, 11.2 * zoomFactor, 11.0 * zoomFactor);
  }, [size.width, size.height, stageIdx]);

  const wideLook = useMemo(() => {
    const t = getStageTarget(stageIdx);
    return new THREE.Vector3(t[0], t[1], t[2]);
  }, [stageIdx]);

  useEffect(() => {
    if (introStep === "playing") {
      camera.position.copy(startPos);
      if (controlsRef.current) {
        controlsRef.current.target.copy(startLook);
        controlsRef.current.update();
      } else {
        camera.lookAt(startLook);
      }
      transitionProgress.current = 0;
      isTransitioning.current = true;
    } else {
      camera.position.copy(widePos);
      camera.lookAt(wideLook);
      isTransitioning.current = false;
    }
    camera.updateProjectionMatrix();
  }, [camera, stageIdx, introStep, startPos, startLook, widePos, wideLook, controlsRef]);

  const holdDuration = 1.0;
  const travelDuration = 3.0;
  const totalIntroDuration = holdDuration + travelDuration;

  useFrame((_, delta) => {
    if (!isTransitioning.current) return;
    transitionProgress.current += delta;
    const elapsed = transitionProgress.current;

    if (elapsed <= holdDuration) {
      camera.position.copy(startPos);
      if (controlsRef.current) {
        controlsRef.current.target.copy(startLook);
        controlsRef.current.update();
      } else {
        camera.lookAt(startLook);
      }
    } else if (elapsed < totalIntroDuration) {
      const rawT = Math.min(1, Math.max(0, (elapsed - holdDuration) / travelDuration));
      const t = rawT < 0.5 ? 4 * rawT * rawT * rawT : 1 - Math.pow(-2 * rawT + 2, 3) / 2;
      camera.position.lerpVectors(startPos, widePos, t);
      if (controlsRef.current) {
        controlsRef.current.target.lerpVectors(startLook, wideLook, t);
        controlsRef.current.update();
      } else {
        const look = new THREE.Vector3().lerpVectors(startLook, wideLook, t);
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

function CanyonMesas() {
  const mesas = useMemo(() => {
    const items: { x: number; z: number; r: number; h: number }[] = [];
    for (let i = 0; i < 20; i++) {
      const a = (i / 20) * Math.PI * 2;
      const dist = 30 + (i % 3) * 4;
      items.push({
        x: Math.cos(a) * dist,
        z: Math.sin(a) * dist,
        r: 4.0 + (i % 4) * 1.1,
        h: 3.5 + (i % 3) * 1.8,
      });
    }
    return items;
  }, []);

  return (
    <group>
      {mesas.map((m, i) => (
        <mesh key={i} position={[m.x, m.h / 2 - 0.1, m.z]}>
          <cylinderGeometry args={[m.r * 0.65, m.r, m.h, 7]} />
          <meshStandardMaterial color={i % 2 === 0 ? "#c2410c" : "#d97706"} roughness={0.9} />
        </mesh>
      ))}
    </group>
  );
}

function SkyClouds() {
  const clouds = useMemo(
    () => [
      [-10, 9, -15],
      [-2, 10.5, -18],
      [9, 9.5, -14],
      [15, 8.5, -16],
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

function DesertCactus({ position }: { position: [number, number, number] }) {
  return (
    <group position={position}>
      <mesh position={[0, 0.35, 0]} castShadow>
        <cylinderGeometry args={[0.09, 0.11, 0.7, 10]} />
        <meshStandardMaterial color="#15803d" roughness={0.75} />
      </mesh>
      <mesh position={[0.14, 0.42, 0]} rotation={[0, 0, -0.5]} castShadow>
        <cylinderGeometry args={[0.055, 0.06, 0.32, 8]} />
        <meshStandardMaterial color="#16a34a" roughness={0.75} />
      </mesh>
      <mesh position={[-0.14, 0.32, 0]} rotation={[0, 0, 0.5]} castShadow>
        <cylinderGeometry args={[0.055, 0.06, 0.28, 8]} />
        <meshStandardMaterial color="#16a34a" roughness={0.75} />
      </mesh>
    </group>
  );
}

function RoverSimulationContent() {
  const stageIdx = usePathShortcutStore((s) => s.currentStageIdx);
  const selectedValue = usePathShortcutStore((s) => s.selectedValue);
  const progress = usePathShortcutStore((s) => s.progress);
  const isAnimating = usePathShortcutStore((s) => s.isAnimating);
  const hasSubmitted = usePathShortcutStore((s) => s.hasSubmitted);
  const finishWaitTime = usePathShortcutStore((s) => s.finishWaitTime);
  const setProgress = usePathShortcutStore((s) => s.setProgress);
  const setFinishWaitTime = usePathShortcutStore((s) => s.setFinishWaitTime);
  const completeRunWithModal = usePathShortcutStore((s) => s.completeRunWithModal);
  const controlsRef = useRef<any>(null);

  useFrame((_, delta) => {
    if (!isAnimating || !hasSubmitted) return;
    if (progress < 1) {
      const next = Math.min(1, progress + delta / 4.2);
      setProgress(next);
    } else {
      const nextWait = finishWaitTime + delta;
      if (nextWait >= 1.5) {
        completeRunWithModal();
      } else {
        setFinishWaitTime(nextWait);
      }
    }
  });

  const { pos: roverPos, yaw } = useMemo(
    () => getPathPointAndHeading(stageIdx, selectedValue, progress),
    [stageIdx, selectedValue, progress]
  );

  const startPos = useMemo(() => getStartPos(stageIdx), [stageIdx]);
  const metrics = useMemo(
    () => computePathMetrics(stageIdx, selectedValue),
    [stageIdx, selectedValue]
  );

  const trailPoints = useMemo(() => {
    const pts: [number, number, number][] = [];
    const steps = 48;
    for (let i = 0; i <= steps; i++) {
      const p = (i / steps) * progress;
      const { pos } = getPathPointAndHeading(stageIdx, selectedValue, p);
      const yOffset = stageIdx === 0 && p * selectedValue > 40 ? 0.14 : 0.07;
      pts.push([pos[0], yOffset, pos[2]]);
    }
    if (pts.length < 2) {
      pts.push([startPos[0], 0.07, startPos[2]]);
    }
    return pts;
  }, [stageIdx, selectedValue, progress, startPos]);

  const trackPoints = useMemo(() => {
    if (stageIdx !== 2) return null;
    const pts: [number, number, number][] = [];
    const r = 70 * SCALE;
    for (let i = 0; i <= 72; i++) {
      const a = (i / 72) * Math.PI * 2;
      pts.push([r * Math.cos(a), 0.03, -r * Math.sin(a)]);
    }
    return pts;
  }, [stageIdx]);

  const arrowY = 0.18;
  const displacementStart = useMemo(
    () => new THREE.Vector3(startPos[0], arrowY, stageIdx === 0 ? -0.65 : startPos[2]),
    [startPos, arrowY, stageIdx]
  );
  const displacementEnd = useMemo(
    () => new THREE.Vector3(roverPos[0], arrowY, stageIdx === 0 ? -0.65 : roverPos[2]),
    [roverPos, arrowY, stageIdx]
  );
  const dispVec = useMemo(
    () => displacementEnd.clone().sub(displacementStart),
    [displacementStart, displacementEnd]
  );
  const dispLen = dispVec.length();
  const dispMid = useMemo(
    () => displacementStart.clone().addScaledVector(dispVec, 0.5),
    [displacementStart, dispVec]
  );
  const dispQuat = useMemo(() => {
    const q = new THREE.Quaternion();
    if (dispLen > 0.01) {
      q.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dispVec.clone().normalize());
    }
    return q;
  }, [dispVec, dispLen]);

  const liveDistance = metrics.distance * progress;
  const wheelSpeed = isAnimating && progress < 1 ? 6 : 0;

  const flagPos: [number, number, number] =
    stageIdx === 2
      ? [startPos[0] + 0.65, 0, startPos[2]]
      : [startPos[0] - 0.55, 0, startPos[2] - 0.55];

  return (
    <>
      <PathShortcutCamera controlsRef={controlsRef} />
      <fog attach="fog" args={["#fef3c7", 20, 48]} />
      <ambientLight intensity={1.2} />
      <hemisphereLight args={["#fef3c7", "#d97706", 0.85]} />
      <directionalLight position={[10, 16, 8]} intensity={2.1} color="#fffbeb" castShadow />

      {/* Desert Canyon Proving Ground */}
      <mesh position={[0, -0.02, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[90, 90]} />
        <meshStandardMaterial color="#f5d08a" roughness={0.95} />
      </mesh>
      <CanyonMesas />
      <SkyClouds />

      {/* Stage 1 & Stage 2 Road / Track Pads */}
      {stageIdx === 0 && (
        <mesh position={[2.0, 0.01, 0]} receiveShadow>
          <boxGeometry args={[5.2, 0.02, 1.3]} />
          <meshStandardMaterial color="#334155" roughness={0.85} />
        </mesh>
      )}
      {stageIdx === 1 && (
        <group>
          <mesh position={[1.5, 0.01, 0]} receiveShadow>
            <boxGeometry args={[3.8, 0.02, 0.9]} />
            <meshStandardMaterial color="#334155" roughness={0.85} />
          </mesh>
          <mesh position={[3.0, 0.01, -3.5]} receiveShadow>
            <boxGeometry args={[0.9, 0.02, 7.8]} />
            <meshStandardMaterial color="#334155" roughness={0.85} />
          </mesh>
        </group>
      )}

      {/* Circular Track Ring for Stage 3 */}
      {trackPoints && (
        <Line points={trackPoints} color="#334155" lineWidth={10} />
      )}

      {/* Decorative Desert Cacti */}
      <DesertCactus position={[-2.5, 0, 2.8]} />
      <DesertCactus position={[5.8, 0, -2.6]} />
      <DesertCactus position={[-2.2, 0, -4.5]} />
      <DesertCactus position={[6.0, 0, 3.4]} />

      {/* Start Flag Marker (offset cleanly beside Start line so it never touches the car) */}
      <group position={flagPos}>
        <mesh position={[0, 0.04, 0]}>
          <cylinderGeometry args={[0.24, 0.24, 0.08, 24]} />
          <meshStandardMaterial color="#10B981" />
        </mesh>
        <mesh position={[0, 0.55, 0]}>
          <cylinderGeometry args={[0.03, 0.03, 1.0, 12]} />
          <meshStandardMaterial color="#334155" />
        </mesh>
        <mesh position={[0.2, 0.9, 0]}>
          <boxGeometry args={[0.38, 0.24, 0.04]} />
          <meshStandardMaterial color="#10B981" />
        </mesh>
        <Html position={[0, 1.32, 0]} center distanceFactor={4.8}>
          <div className="px-2 py-0.5 rounded-full bg-white/95 border border-emerald-300 text-emerald-800 font-mono text-[9px] font-extrabold shadow-xs whitespace-nowrap">
            START
          </div>
        </Html>
      </group>

      {/* Turn / Corner Landmark Post */}
      {stageIdx === 0 && (
        <group position={[40 * SCALE, 0, 0]}>
          <mesh position={[0, 0.25, 0]}>
            <cylinderGeometry args={[0.04, 0.04, 0.5, 12]} />
            <meshStandardMaterial color="#F97316" />
          </mesh>
          <Html position={[0.2, 0.65, 0]} center distanceFactor={4.8}>
            <div className="px-1.5 py-0.5 rounded-full bg-orange-50/95 border border-orange-300 text-orange-800 font-mono text-[8px] font-bold shadow-xs whitespace-nowrap">
              40 m Turn
            </div>
          </Html>
        </group>
      )}
      {stageIdx === 1 && (
        <group position={[30 * SCALE, 0, 0]}>
          <mesh position={[0, 0.25, 0]}>
            <cylinderGeometry args={[0.04, 0.04, 0.5, 12]} />
            <meshStandardMaterial color="#F97316" />
          </mesh>
          <Html position={[0.25, 0.6, 0.25]} center distanceFactor={4.8}>
            <div className="px-1.5 py-0.5 rounded-full bg-orange-50/95 border border-orange-300 text-orange-800 font-mono text-[8px] font-bold shadow-xs whitespace-nowrap">
              30 m East
            </div>
          </Html>
        </group>
      )}

      {/* Orange Distance Trail */}
      <Line points={trailPoints} color="#F97316" lineWidth={5} />

      {/* Blue Thin Double-Headed Displacement Arrow */}
      {dispLen > 0.15 && (
        <group>
          <mesh position={dispMid} quaternion={dispQuat}>
            <cylinderGeometry args={[0.025, 0.025, Math.max(0.01, dispLen - 0.36), 12]} />
            <meshStandardMaterial color="#0284C7" emissive="#0284C7" emissiveIntensity={0.2} />
          </mesh>
          <group
            position={displacementEnd.clone().addScaledVector(dispVec.clone().normalize(), -0.11)}
            quaternion={dispQuat}
          >
            <mesh>
              <coneGeometry args={[0.095, 0.22, 16]} />
              <meshStandardMaterial color="#0284C7" />
            </mesh>
          </group>
          <group
            position={displacementStart.clone().addScaledVector(dispVec.clone().normalize(), 0.11)}
            quaternion={dispQuat}
          >
            <mesh rotation={[Math.PI, 0, 0]}>
              <coneGeometry args={[0.095, 0.22, 16]} />
              <meshStandardMaterial color="#0284C7" />
            </mesh>
          </group>
          <Html position={[dispMid.x, dispMid.y + 0.18, dispMid.z]} center distanceFactor={4.8}>
            <div className="px-2 py-0.5 rounded-full bg-sky-50/95 border border-sky-300 text-sky-900 font-mono text-[9px] font-extrabold shadow-xs whitespace-nowrap">
              Displacement (Shortcut)
            </div>
          </Html>
        </group>
      )}

      {/* Light Red Physics Kit Car */}
      <group position={roverPos} rotation={[0, yaw, 0]}>
        <Car scale={0.26} color="#F87171" speed={wheelSpeed} />
        <Html position={[0, 0.8, 0.35]} center distanceFactor={4.8}>
          <div className="px-2 py-0.5 rounded-full bg-orange-50/95 border border-orange-300 text-orange-900 font-mono text-[9px] font-extrabold shadow-xs whitespace-nowrap">
            Distance: {liveDistance.toFixed(1)} m
          </div>
        </Html>
      </group>

      <OrbitControls
        ref={controlsRef}
        makeDefault
        target={getStageTarget(stageIdx)}
        enablePan={false}
        minDistance={3.5}
        maxDistance={24}
        maxPolarAngle={Math.PI / 2.1}
        minPolarAngle={Math.PI / 6}
      />
    </>
  );
}

export function PathShortcutScene({ config: _config }: { config?: any }) {
  return (
    <div className="w-full h-full bg-[#fde68a]">
      <Canvas shadows camera={{ position: [2, 5, 8], fov: 40 }} className="w-full h-full touch-none">
        <color attach="background" args={["#fde68a"]} />
        <RoverSimulationContent />
      </Canvas>
    </div>
  );
}
