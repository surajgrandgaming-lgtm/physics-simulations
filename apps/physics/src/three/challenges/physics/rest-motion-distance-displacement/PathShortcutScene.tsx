"use client";

import React, { useMemo, useRef, useEffect } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { OrbitControls, Html, Line } from "@react-three/drei";
import * as THREE from "three";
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
    // Stage 1: 40m East (+x) at z=-0.22, then (selectedValue - 40) West (-x) at z=+0.22
    const d = t * selectedValue;
    if (d <= 40) {
      return { pos: [d * SCALE, 0.25, -0.22], yaw: Math.PI / 2 };
    }
    const back = d - 40;
    return { pos: [(40 - back) * SCALE, 0.25, 0.22], yaw: -Math.PI / 2 };
  }

  if (stageIdx === 1) {
    // Stage 2: 30m East (+x), then (selectedValue - 30) North (-z)
    const d = t * selectedValue;
    if (d <= 30) {
      return { pos: [d * SCALE, 0.25, 0], yaw: Math.PI / 2 };
    }
    const north = d - 30;
    return { pos: [30 * SCALE, 0.25, -north * SCALE], yaw: Math.PI };
  }

  // Stage 3: Circular track of radius 70m (circumference = 440m)
  const laps = selectedValue / 440;
  const theta = t * laps * Math.PI * 2;
  const r = 70 * SCALE;
  const x = r * Math.cos(theta);
  const z = -r * Math.sin(theta);
  const yaw = theta; // tangent direction
  return { pos: [x, 0.25, z], yaw };
}

function getStartPos(stageIdx: number): [number, number, number] {
  return stageIdx === 2 ? [70 * SCALE, 0.05, 0] : [0, 0.05, 0];
}

function getStageTarget(stageIdx: number): [number, number, number] {
  if (stageIdx === 0) return [2.0, 0.2, 0];
  if (stageIdx === 1) return [1.5, 0.2, -1.8];
  return [0, 0.2, 0];
}

function PathShortcutCamera() {
  const { camera, size } = useThree();
  const stageIdx = usePathShortcutStore((s) => s.currentStageIdx);

  useEffect(() => {
    const isMobileLandscape = size.height < 500;
    const aspect = size.width / Math.max(1, size.height);
    const zoomFactor = aspect < 1.2 ? 1.2 : isMobileLandscape ? 0.85 : 1.0;

    if (stageIdx === 0) {
      camera.position.set(2.0, 5.0 * zoomFactor, 5.4 * zoomFactor);
    } else if (stageIdx === 1) {
      camera.position.set(1.5, 5.2 * zoomFactor, 6.2 * zoomFactor);
    } else {
      camera.position.set(0, 11.2 * zoomFactor, 11.0 * zoomFactor);
    }
    const target = getStageTarget(stageIdx);
    camera.lookAt(target[0], target[1], target[2]);
    camera.updateProjectionMatrix();
  }, [camera, size.width, size.height, stageIdx]);

  return null;
}

function RoverSimulationContent() {
  const stageIdx = usePathShortcutStore((s) => s.currentStageIdx);
  const selectedValue = usePathShortcutStore((s) => s.selectedValue);
  const progress = usePathShortcutStore((s) => s.progress);
  const isAnimating = usePathShortcutStore((s) => s.isAnimating);
  const setProgress = usePathShortcutStore((s) => s.setProgress);
  const setIsAnimating = usePathShortcutStore((s) => s.setIsAnimating);

  const roverRef = useRef<THREE.Group>(null);

  useFrame((_, delta) => {
    if (isAnimating) {
      const next = Math.min(1, progress + delta / 1.4);
      setProgress(next);
      if (next >= 1) {
        setIsAnimating(false);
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

  // Build orange Distance trail points up to current progress
  const trailPoints = useMemo(() => {
    const pts: [number, number, number][] = [];
    const steps = 48;
    for (let i = 0; i <= steps; i++) {
      const p = (i / steps) * progress;
      const { pos } = getPathPointAndHeading(stageIdx, selectedValue, p);
      // Slight y offset on U-turn return leg so both legs are visible
      const yOffset = stageIdx === 0 && p * selectedValue > 40 ? 0.16 : 0.08;
      pts.push([pos[0], yOffset, pos[2]]);
    }
    if (pts.length < 2) {
      pts.push([startPos[0], 0.08, startPos[2]]);
    }
    return pts;
  }, [stageIdx, selectedValue, progress, startPos]);

  // Circular track ring for Stage 3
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

  // Straight cyan Displacement arrow geometry (parallel side-by-side on Stage 1)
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
  const liveDisplacement = metrics.displacement * progress;

  return (
    <>
      <PathShortcutCamera />
      <ambientLight intensity={1.5} />
      <directionalLight position={[8, 14, 8]} intensity={1.3} castShadow />
      <directionalLight position={[-6, 6, -6]} intensity={0.4} />

      {/* Studio Floor */}
      <mesh position={[0, -0.02, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[40, 40]} />
        <meshStandardMaterial color="#FFFFFF" roughness={0.4} />
      </mesh>
      <gridHelper args={[36, 36, "#CBD5E1", "#F1F5F9"]} position={[0, 0, 0]} />

      {/* Circular Track Base for Stage 3 */}
      {trackPoints && (
        <Line points={trackPoints} color="#CBD5E1" lineWidth={4} />
      )}

      {/* Start Flag Marker */}
      <group position={[startPos[0], 0, startPos[2]]}>
        <mesh position={[0, 0.04, 0]}>
          <cylinderGeometry args={[0.28, 0.28, 0.08, 24]} />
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
        <Html position={[-0.35, 1.25, 0.2]} center distanceFactor={4.8}>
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
          <Html position={[0.25, 0.6, 0.25]} center distanceFactor={6.8}>
            <div className="px-1.5 py-0.5 rounded-full bg-orange-50/95 border border-orange-300 text-orange-800 font-mono text-[8px] font-bold shadow-xs whitespace-nowrap">
              30 m East
            </div>
          </Html>
        </group>
      )}

      {/* Orange Distance Trail */}
      <Line points={trailPoints} color="#F97316" lineWidth={5} />

      {/* Cyan Straight Displacement Arrow */}
      {dispLen > 0.15 && (
        <group>
          <mesh position={dispMid} quaternion={dispQuat}>
            <cylinderGeometry args={[0.045, 0.045, Math.max(0.01, dispLen - 0.25), 12]} />
            <meshStandardMaterial color="#0284C7" emissive="#0284C7" emissiveIntensity={0.2} />
          </mesh>
          <mesh
            position={displacementEnd.clone().addScaledVector(dispVec.clone().normalize(), -0.12)}
            quaternion={dispQuat}
          >
            <coneGeometry args={[0.14, 0.3, 16]} />
            <meshStandardMaterial color="#0284C7" />
          </mesh>
          <Html position={[dispMid.x, dispMid.y + 0.18, dispMid.z]} center distanceFactor={4.8}>
            <div className="px-2 py-0.5 rounded-full bg-sky-50/95 border border-sky-300 text-sky-900 font-mono text-[9px] font-extrabold shadow-xs whitespace-nowrap">
              Displacement (Shortcut)
            </div>
          </Html>
        </group>
      )}

      {/* Rover 3D Model */}
      <group ref={roverRef} position={roverPos} rotation={[0, yaw, 0]}>
        {/* Chassis */}
        <mesh position={[0, 0.12, 0]} castShadow>
          <boxGeometry args={[0.42, 0.18, 0.56]} />
          <meshStandardMaterial color="#1E293B" roughness={0.35} metalness={0.4} />
        </mesh>
        {/* Top Cabin */}
        <mesh position={[0, 0.27, -0.05]}>
          <boxGeometry args={[0.3, 0.14, 0.32]} />
          <meshStandardMaterial color="#0284C7" roughness={0.25} metalness={0.2} />
        </mesh>
        {/* Orange Beacon */}
        <mesh position={[0, 0.38, -0.05]}>
          <sphereGeometry args={[0.07, 16, 16]} />
          <meshStandardMaterial color="#F97316" emissive="#F97316" emissiveIntensity={0.5} />
        </mesh>
        {/* Wheels */}
        {[
          [-0.24, 0.04, 0.18],
          [0.24, 0.04, 0.18],
          [-0.24, 0.04, -0.18],
          [0.24, 0.04, -0.18],
        ].map(([wx, wy, wz], idx) => (
          <mesh key={idx} position={[wx, wy, wz]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.1, 0.1, 0.08, 16]} />
            <meshStandardMaterial color="#0F172A" roughness={0.7} />
          </mesh>
        ))}

        {/* Live Distance Pill above Rover */}
        <Html position={[0, 0.9, 0]} center distanceFactor={4.8}>
          <div className="px-2 py-0.5 rounded-full bg-orange-50/95 border border-orange-300 text-orange-900 font-mono text-[9px] font-extrabold shadow-xs whitespace-nowrap">
            Distance: {liveDistance.toFixed(1)} m
          </div>
        </Html>
      </group>

      <OrbitControls
        makeDefault
        target={getStageTarget(stageIdx)}
        enablePan={false}
        minDistance={3.5}
        maxDistance={22}
        maxPolarAngle={Math.PI / 2.1}
        minPolarAngle={Math.PI / 6}
      />
    </>
  );
}

export function PathShortcutScene({ config: _config }: { config?: any }) {
  return (
    <div className="w-full h-full bg-[#F8FAFC]">
      <Canvas shadows camera={{ position: [2, 5, 8], fov: 40 }} className="w-full h-full touch-none">
        <color attach="background" args={["#F8FAFC"]} />
        <RoverSimulationContent />
      </Canvas>
    </div>
  );
}
