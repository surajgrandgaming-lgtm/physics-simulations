"use client";

import { useRef, useMemo, useEffect } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { OrbitControls, Html } from "@react-three/drei";
import * as THREE from "three";
import { Car } from "@/three/kit/physics/Car";
import {
  useThreeAcceleratorsStore,
  THREE_ACCELERATORS_STAGES,
  computeThreeAcceleratorsMetrics,
} from "./ThreeAcceleratorsStore";

const TRACK_HALF_LEN = 3.8;
const CURVE_RADIUS_SCENE = 2.8;

// Stage 1: x(5s) = 5*5 + 0.5*3*25 = 62.5 m -> maps 0..62.5m to -3.8..+3.8
const STAGE1_START_X = -TRACK_HALF_LEN;
const STAGE1_SCALE = (TRACK_HALF_LEN * 2) / 62.5;

// Stage 2: x(4s) = -4*4 + 0.5*(-3)*16 = -40 m -> maps 0..-40m from +2.4 to -3.6
const STAGE2_START_X = 2.4;
const STAGE2_SCALE = 6.0 / 40.0;

function getStageStartPos(idx: number, zoomFactor: number): [number, number, number] {
  // Hold on Target Gate / Target Area before swooping to behind the car
  if (idx === 0) return [5.4 * zoomFactor, 2.1 * zoomFactor, 2.8 * zoomFactor];
  if (idx === 1) return [-5.2 * zoomFactor, 2.1 * zoomFactor, 2.8 * zoomFactor];
  return [0, 4.8 * zoomFactor, 5.2 * zoomFactor];
}

function getStageStartTarget(idx: number): [number, number, number] {
  if (idx === 0) return [TRACK_HALF_LEN, 0.7, 0];
  if (idx === 1) return [-3.6, 0.7, 0];
  return [0, 0.4, 0];
}

function getStageWidePos(idx: number, zoomFactor: number): [number, number, number] {
  // TPP view behind the car at its starting position
  if (idx === 0) return [STAGE1_START_X - 3.8 * zoomFactor, 1.75 * zoomFactor, 0];
  if (idx === 1) return [STAGE2_START_X + 3.8 * zoomFactor, 1.75 * zoomFactor, 0];
  return [CURVE_RADIUS_SCENE, 1.75 * zoomFactor, -3.8 * zoomFactor];
}

function getStageWideTarget(idx: number): [number, number, number] {
  if (idx === 0) return [STAGE1_START_X + 2.2, 0.45, 0];
  if (idx === 1) return [STAGE2_START_X - 2.2, 0.45, 0];
  return [CURVE_RADIUS_SCENE, 0.45, 2.2];
}

function CameraController({
  stageIdx,
  introStep,
  retryCount,
  isAnimating,
  carPos,
  carRotY,
  controlsRef,
}: {
  stageIdx: number;
  introStep: "mission" | "instructions" | "playing";
  retryCount: number;
  isAnimating: boolean;
  carPos: [number, number, number];
  carRotY: number;
  controlsRef: React.RefObject<any>;
}) {
  const { camera, size } = useThree();
  const isTransitioning = useRef(false);
  const transitionProgress = useRef(0);

  const isCompactViewport = size.width < 900 || size.height < 520;
  const zoomFactor = isCompactViewport ? 1.15 : 1.0;

  const startPos = useMemo(() => {
    const p = getStageStartPos(stageIdx, zoomFactor);
    return new THREE.Vector3(p[0], p[1], p[2]);
  }, [stageIdx, zoomFactor]);

  const startLook = useMemo(() => {
    const t = getStageStartTarget(stageIdx);
    return new THREE.Vector3(t[0], t[1], t[2]);
  }, [stageIdx]);

  const widePos = useMemo(() => {
    const p = getStageWidePos(stageIdx, zoomFactor);
    return new THREE.Vector3(p[0], p[1], p[2]);
  }, [stageIdx, zoomFactor]);

  const wideLook = useMemo(() => {
    const t = getStageWideTarget(stageIdx);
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
  }, [camera, stageIdx, introStep, retryCount, startPos, startLook, widePos, wideLook, controlsRef]);

  const holdDuration = 1.5;
  const travelDuration = 3.0;
  const totalIntroDuration = holdDuration + travelDuration;

  useFrame((_, delta) => {
    if (isAnimating && introStep === "playing") {
      // Game-like chase camera behind the car
      const fx = Math.cos(carRotY);
      const fz = -Math.sin(carRotY);
      const chasePos = new THREE.Vector3(
        carPos[0] - fx * 3.8 * zoomFactor,
        1.75 * zoomFactor,
        carPos[2] - fz * 3.8 * zoomFactor
      );
      const chaseLook = new THREE.Vector3(
        carPos[0] + fx * 2.2,
        0.45,
        carPos[2] + fz * 2.2
      );
      const alpha = 1 - Math.exp(-delta * 6);
      camera.position.lerp(chasePos, alpha);
      if (controlsRef.current) {
        controlsRef.current.target.lerp(chaseLook, alpha);
        controlsRef.current.update();
      } else {
        camera.lookAt(chaseLook);
      }
      isTransitioning.current = false;
      return;
    }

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

function VectorArrow3D({
  origin,
  direction,
  length,
  color,
  label,
  labelOffsetY = 0.22,
}: {
  origin: THREE.Vector3;
  direction: THREE.Vector3;
  length: number;
  color: string;
  label?: string;
  labelOffsetY?: number;
}) {
  if (length < 0.12 || direction.lengthSq() < 0.0001) return null;

  const dirNorm = direction.clone().normalize();
  const quat = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dirNorm);
  const shaftLen = Math.max(0.05, length - 0.22);
  const mid = origin.clone().addScaledVector(dirNorm, shaftLen * 0.5);
  const tip = origin.clone().addScaledVector(dirNorm, shaftLen + 0.11);
  const labelPos = origin.clone().addScaledVector(dirNorm, length * 0.55);

  return (
    <group>
      <mesh position={mid} quaternion={quat}>
        <cylinderGeometry args={[0.032, 0.032, shaftLen, 10]} />
        <meshStandardMaterial color={color} emissive={color} emissiveIntensity={0.2} />
      </mesh>
      <mesh position={tip} quaternion={quat}>
        <coneGeometry args={[0.095, 0.22, 14]} />
        <meshStandardMaterial color={color} emissive={color} emissiveIntensity={0.2} />
      </mesh>
      {label && (
        <Html position={[labelPos.x, labelPos.y + labelOffsetY, labelPos.z]} center distanceFactor={5.2}>
          <div
            className="px-1.5 py-0.5 rounded-full bg-white/95 border text-[9px] font-mono font-extrabold shadow-xs whitespace-nowrap pointer-events-none"
            style={{ borderColor: color, color }}
          >
            {label}
          </div>
        </Html>
      )}
    </group>
  );
}

function Tree({ position, scale = 1 }: { position: [number, number, number]; scale?: number }) {
  return (
    <group position={position} scale={scale}>
      <mesh position={[0, 0.22, 0]} castShadow>
        <cylinderGeometry args={[0.06, 0.08, 0.44, 8]} />
        <meshStandardMaterial color="#78350F" roughness={0.9} />
      </mesh>
      <mesh position={[0, 0.62, 0]} castShadow>
        <coneGeometry args={[0.32, 0.56, 8]} />
        <meshStandardMaterial color="#15803D" roughness={0.8} />
      </mesh>
      <mesh position={[0, 0.92, 0]} castShadow>
        <coneGeometry args={[0.24, 0.46, 8]} />
        <meshStandardMaterial color="#16A34A" roughness={0.8} />
      </mesh>
    </group>
  );
}

function Gate({
  position,
  color,
  label,
}: {
  position: [number, number, number];
  color: string;
  label: string;
}) {
  return (
    <group position={position}>
      <mesh position={[0, 0.55, 0.72]} castShadow>
        <cylinderGeometry args={[0.05, 0.05, 1.1, 10]} />
        <meshStandardMaterial color="#1E293B" />
      </mesh>
      <mesh position={[0, 0.55, -0.72]} castShadow>
        <cylinderGeometry args={[0.05, 0.05, 1.1, 10]} />
        <meshStandardMaterial color="#1E293B" />
      </mesh>
      <mesh position={[0, 1.1, 0]} castShadow>
        <boxGeometry args={[0.14, 0.14, 1.56]} />
        <meshStandardMaterial color={color} />
      </mesh>
      <Html position={[0, 1.48, 0]} center distanceFactor={5.5}>
        <div
          className="px-2 py-0.5 rounded-full bg-white/95 border text-[9px] font-mono font-extrabold shadow-xs whitespace-nowrap pointer-events-none"
          style={{ borderColor: color, color: "#0F172A" }}
        >
          {label}
        </div>
      </Html>
    </group>
  );
}

function ProvingGroundContent({
  controlsRef,
}: {
  controlsRef: React.RefObject<any>;
}) {
  const {
    introStep,
    currentStageIdx,
    selectedValue,
    simTime,
    isAnimating,
    hasSubmitted,
    finishWaitTime,
    retryCount,
    setSimTime,
    setFinishWaitTime,
    completeRunWithModal,
  } = useThreeAcceleratorsStore();

  const stage = THREE_ACCELERATORS_STAGES[currentStageIdx] ?? THREE_ACCELERATORS_STAGES[0];
  const duration = stage.durationSec;
  const activeTime = hasSubmitted ? Math.min(simTime, duration) : 0;
  const tFrac = activeTime / duration;

  useFrame((_, delta) => {
    if (isAnimating) {
      const nextTime = simTime + delta;
      if (nextTime >= duration) {
        setSimTime(duration);
        const nextWait = finishWaitTime + delta;
        if (nextWait >= 1.5) {
          completeRunWithModal();
        } else {
          setFinishWaitTime(nextWait);
        }
      } else {
        setSimTime(nextTime);
      }
    }
  });

  const metrics = computeThreeAcceleratorsMetrics(currentStageIdx, selectedValue, tFrac);

  // Compute 3D Car Pose & Vector Arrows per stage
  let carPos: [number, number, number] = [0, 0, 0];
  let carRotY = 0;
  let velOrigin = new THREE.Vector3();
  let velDir = new THREE.Vector3(1, 0, 0);
  let velLen = 0.8;
  let accOrigin = new THREE.Vector3();
  let accDir = new THREE.Vector3(1, 0, 0);
  let accLen = 0.6;
  let accColor = "#10B981";
  let accLabel = "";

  if (currentStageIdx === 0) {
    const xScene = STAGE1_START_X + metrics.displacement * STAGE1_SCALE;
    carPos = [Math.min(5.2, Math.max(-4.8, xScene)), 0.04, 0];
    carRotY = 0;
    velOrigin = new THREE.Vector3(carPos[0], 0.72, 0.14);
    velDir = new THREE.Vector3(1, 0, 0);
    velLen = Math.max(0.35, Math.min(2.2, Math.abs(metrics.finalVel) * 0.095));
    accOrigin = new THREE.Vector3(carPos[0], 0.96, -0.14);
    accDir = new THREE.Vector3(1, 0, 0);
    accLen = Math.max(0.3, Math.min(1.8, Math.abs(metrics.accel) * 0.3));
    accColor = "#10B981";
    accLabel = `a = +${metrics.accel.toFixed(1)} m/s²`;
  } else if (currentStageIdx === 1) {
    const xScene = STAGE2_START_X + metrics.displacement * STAGE2_SCALE;
    carPos = [Math.min(4.8, Math.max(-4.8, xScene)), 0.04, 0];
    carRotY = Math.PI; // Car faces -x (reverse lane)
    const vSign = metrics.finalVel >= 0 ? 1 : -1;
    velOrigin = new THREE.Vector3(carPos[0], 0.72, 0.14);
    velDir = new THREE.Vector3(vSign, 0, 0);
    velLen = Math.max(0.25, Math.min(2.1, Math.abs(metrics.finalVel) * 0.11));

    const aSign = metrics.accel >= 0 ? 1 : -1;
    accOrigin = new THREE.Vector3(carPos[0], 0.98, -0.14);
    accDir = new THREE.Vector3(aSign, 0, 0);
    accLen = Math.abs(metrics.accel) < 0.05 ? 0 : Math.max(0.3, Math.min(1.8, Math.abs(metrics.accel) * 0.3));
    accColor = metrics.isSpeedingUp ? "#10B981" : "#EF4444";
    accLabel = `a = ${metrics.accel >= 0 ? "+" : ""}${metrics.accel.toFixed(1)} m/s²`;
  } else {
    // Stage 3: Circular ramp R = 40 m, scaled angular sweep for clear 3D visual
    const R = 40;
    const theta = (selectedValue / R) * activeTime * 1.6;
    const cx = CURVE_RADIUS_SCENE * Math.cos(theta);
    const cz = CURVE_RADIUS_SCENE * Math.sin(theta);
    carPos = [cx, 0.04, cz];
    // Tangent along increasing theta: (-sin theta, 0, cos theta)
    const tanX = -Math.sin(theta);
    const tanZ = Math.cos(theta);
    carRotY = Math.atan2(-tanZ, tanX);

    velOrigin = new THREE.Vector3(cx, 0.75, cz);
    velDir = new THREE.Vector3(tanX, 0, tanZ);
    velLen = Math.max(0.45, Math.min(2.0, selectedValue * 0.12));

    // Radial inward toward (0, 0, 0)
    accOrigin = new THREE.Vector3(cx, 0.55, cz);
    accDir = new THREE.Vector3(-cx, 0, -cz).normalize();
    accLen = Math.max(0.4, Math.min(2.0, metrics.centripetalAccel * 0.42));
    accColor = "#7C3AED";
    accLabel = `a_c = ${metrics.centripetalAccel.toFixed(2)} m/s²`;
  }

  return (
    <>
      <CameraController
        stageIdx={currentStageIdx}
        introStep={introStep}
        retryCount={retryCount}
        isAnimating={isAnimating}
        carPos={carPos}
        carRotY={carRotY}
        controlsRef={controlsRef}
      />

      <ambientLight intensity={0.75} />
      <directionalLight
        position={[8, 12, 6]}
        intensity={1.25}
        castShadow
        shadow-mapSize={[1024, 1024]}
      />
      <hemisphereLight args={["#E0F2FE", "#BBF7D0", 0.45]} />

      {/* Ground */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.02, 0]} receiveShadow>
        <planeGeometry args={[60, 60]} />
        <meshStandardMaterial color="#34D399" roughness={0.95} />
      </mesh>

      {/* Distant Low-Poly Mountains */}
      {[
        [-18, -14, 7.5, 5.5, "#64748B"],
        [-9, -16, 9.5, 7.0, "#475569"],
        [2, -17, 11.0, 8.2, "#64748B"],
        [13, -15, 8.5, 6.2, "#475569"],
        [22, -13, 7.0, 5.0, "#64748B"],
      ].map(([mx, mz, mr, mh, mc], idx) => (
        <mesh key={idx} position={[mx as number, (mh as number) * 0.45, mz as number]}>
          <coneGeometry args={[mr as number, mh as number, 5]} />
          <meshStandardMaterial color={mc as string} roughness={0.95} flatShading />
        </mesh>
      ))}

      {/* Distant Decorative Trees */}
      <Tree position={[-4.5, 0, -2.8]} scale={1.1} />
      <Tree position={[0.2, 0, -3.5]} scale={0.95} />
      <Tree position={[4.6, 0, -2.6]} scale={1.15} />
      <Tree position={[-3.4, 0, 2.9]} scale={0.9} />
      <Tree position={[3.8, 0, 3.1]} scale={1.0} />
      <Tree position={[-6.8, 0, -4.2]} scale={1.25} />
      <Tree position={[6.5, 0, -4.0]} scale={1.2} />

      {/* Stage 1 & 2 Straight Asphalt Track */}
      {currentStageIdx !== 2 && (
        <group>
          <mesh position={[0, 0.01, 0]} receiveShadow>
            <boxGeometry args={[9.4, 0.04, 1.55]} />
            <meshStandardMaterial color="#1E293B" roughness={0.85} />
          </mesh>
          {/* Road shoulder */}
          <mesh position={[0, 0.002, 0]} receiveShadow>
            <boxGeometry args={[9.8, 0.02, 2.05]} />
            <meshStandardMaterial color="#94A3B8" roughness={0.9} />
          </mesh>
          {/* Center dashed line */}
          {Array.from({ length: 11 }).map((_, idx) => (
            <mesh key={idx} position={[-4.0 + idx * 0.8, 0.035, 0]}>
              <boxGeometry args={[0.4, 0.005, 0.06]} />
              <meshStandardMaterial color="#F8FAFC" />
            </mesh>
          ))}

          {currentStageIdx === 0 ? (
            <>
              <mesh position={[STAGE1_START_X, 0.036, 0]}>
                <boxGeometry args={[0.16, 0.006, 1.5]} />
                <meshStandardMaterial color="#10B981" />
              </mesh>
              <Gate position={[TRACK_HALF_LEN, 0, 0]} color="#0284C7" label="FINISH" />
            </>
          ) : (
            <>
              <mesh position={[STAGE2_START_X, 0.036, 0]}>
                <boxGeometry args={[0.16, 0.006, 1.5]} />
                <meshStandardMaterial color="#10B981" />
              </mesh>
              <Gate position={[-3.6, 0, 0]} color="#0284C7" label="FINISH" />
            </>
          )}
        </group>
      )}

      {/* Stage 3 Circular Exit Ramp */}
      {currentStageIdx === 2 && (
        <group>
          {/* Circular Road Ring */}
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, 0]} receiveShadow>
            <ringGeometry args={[CURVE_RADIUS_SCENE - 0.65, CURVE_RADIUS_SCENE + 0.65, 64]} />
            <meshStandardMaterial color="#1E293B" roughness={0.85} />
          </mesh>
          {/* Center Dashed Ring */}
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 0]}>
            <ringGeometry args={[CURVE_RADIUS_SCENE - 0.03, CURVE_RADIUS_SCENE + 0.03, 64]} />
            <meshStandardMaterial color="#E2E8F0" />
          </mesh>
          {/* Center Pylon */}
          <mesh position={[0, 0.35, 0]} castShadow>
            <cylinderGeometry args={[0.14, 0.18, 0.7, 16]} />
            <meshStandardMaterial color="#7C3AED" />
          </mesh>
          <Html position={[0, 0.95, 0]} center distanceFactor={5.5}>
            <div className="px-2 py-0.5 rounded-full bg-purple-50/95 border border-purple-300 text-purple-900 text-[9px] font-mono font-extrabold shadow-xs whitespace-nowrap pointer-events-none">
              Curve Center (R = 40 m)
            </div>
          </Html>
        </group>
      )}

      {/* Car (Physics Kit Car) */}
      <Car
        position={carPos}
        rotation={[0, carRotY, 0]}
        speed={hasSubmitted && isAnimating ? Math.abs(metrics.finalVel) : 0}
        color={currentStageIdx === 0 ? "#FACC15" : currentStageIdx === 1 ? "#38BDF8" : "#FB923C"}
        scale={0.38}
      />
    </>
  );
}

export function ThreeAcceleratorsScene() {
  const controlsRef = useRef<any>(null);

  return (
    <div className="w-full h-full bg-[#BAE6FD]">
      <Canvas shadows dpr={[1, 2]} camera={{ position: [0, 3.4, 7.6], fov: 42 }}>
        <color attach="background" args={["#BAE6FD"]} />
        <fog attach="fog" args={["#BAE6FD", 18, 42]} />
        <ProvingGroundContent controlsRef={controlsRef} />
        <OrbitControls
          ref={controlsRef}
          enableDamping
          dampingFactor={0.08}
          maxPolarAngle={Math.PI / 2.12}
          minDistance={3}
          maxDistance={16}
        />
      </Canvas>
    </div>
  );
}
