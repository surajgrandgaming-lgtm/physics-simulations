"use client";

import { useRef, useMemo, useEffect } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { OrbitControls, Html } from "@react-three/drei";
import * as THREE from "three";
import { Car } from "@/three/kit/physics/Car";
import {
  useGraphToRoadStore,
  getGraphStageDuration,
  computeGraphToRoadMetrics,
} from "./GraphToRoadStore";

const ROAD_START_X = -4.2;
const STAGE1_SCALE = 8.4 / 60; // 60m -> +4.2
const STAGE2_SCALE = 8.4 / 100; // 100m -> +4.2
const STAGE3_SCALE = 8.4 / 50; // 50m -> +4.2

function getFinishX(stageIdx: number, selectedValue: number): number {
  if (stageIdx === 0) return ROAD_START_X + 60 * STAGE1_SCALE;
  if (stageIdx === 1) return ROAD_START_X + selectedValue * STAGE2_SCALE;
  return ROAD_START_X + 50 * STAGE3_SCALE;
}

function getStageStartPos(idx: number, selectedValue: number, zoomFactor: number): [number, number, number] {
  const fx = getFinishX(idx, selectedValue);
  return [fx + 1.8 * zoomFactor, 2.1 * zoomFactor, 2.8 * zoomFactor];
}

function getStageStartTarget(idx: number, selectedValue: number): [number, number, number] {
  const fx = getFinishX(idx, selectedValue);
  return [fx, 0.7, 0];
}

function getStageWidePos(zoomFactor: number): [number, number, number] {
  return [ROAD_START_X - 3.6 * zoomFactor, 1.85 * zoomFactor, 0];
}

function getStageWideTarget(): [number, number, number] {
  return [ROAD_START_X + 2.4, 0.45, 0];
}

function CameraController({
  stageIdx,
  selectedValue,
  introStep,
  retryCount,
  isAnimating,
  chaseCarX,
  controlsRef,
}: {
  stageIdx: number;
  selectedValue: number;
  introStep: "mission" | "instructions" | "playing";
  retryCount: number;
  isAnimating: boolean;
  chaseCarX: number;
  controlsRef: React.RefObject<any>;
}) {
  const { camera, size } = useThree();
  const isTransitioning = useRef(false);
  const transitionProgress = useRef(0);

  const isCompactViewport = size.width < 900 || size.height < 520;
  const zoomFactor = isCompactViewport ? 1.15 : 1.0;

  const startPos = useMemo(() => {
    const p = getStageStartPos(stageIdx, selectedValue, zoomFactor);
    return new THREE.Vector3(p[0], p[1], p[2]);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stageIdx, zoomFactor, introStep, retryCount]);

  const startLook = useMemo(() => {
    const t = getStageStartTarget(stageIdx, selectedValue);
    return new THREE.Vector3(t[0], t[1], t[2]);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stageIdx, introStep, retryCount]);

  const widePos = useMemo(() => {
    const p = getStageWidePos(zoomFactor);
    return new THREE.Vector3(p[0], p[1], p[2]);
  }, [zoomFactor]);

  const wideLook = useMemo(() => {
    const t = getStageWideTarget();
    return new THREE.Vector3(t[0], t[1], t[2]);
  }, []);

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
      const chasePos = new THREE.Vector3(chaseCarX - 3.8 * zoomFactor, 1.85 * zoomFactor, 0);
      const chaseLook = new THREE.Vector3(chaseCarX + 2.4, 0.45, 0);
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

function FinishGate({ position, label }: { position: [number, number, number]; label: string }) {
  return (
    <group position={position}>
      <mesh position={[0, 0.55, 0.92]} castShadow>
        <cylinderGeometry args={[0.05, 0.05, 1.1, 10]} />
        <meshStandardMaterial color="#1E293B" />
      </mesh>
      <mesh position={[0, 0.55, -0.92]} castShadow>
        <cylinderGeometry args={[0.05, 0.05, 1.1, 10]} />
        <meshStandardMaterial color="#1E293B" />
      </mesh>
      <mesh position={[0, 1.1, 0]} castShadow>
        <boxGeometry args={[0.14, 0.14, 1.96]} />
        <meshStandardMaterial color="#0284C7" />
      </mesh>
      <Html position={[0, 1.46, 0]} center distanceFactor={5.8}>
        <div className="px-2 py-0.5 rounded-full bg-white/95 border border-sky-300 text-slate-900 text-[9px] font-mono font-bold shadow-xs whitespace-nowrap pointer-events-none">
          {label}
        </div>
      </Html>
    </group>
  );
}

function GraphToRoadContent({ controlsRef }: { controlsRef: React.RefObject<any> }) {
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
  } = useGraphToRoadStore();

  const duration = getGraphStageDuration(currentStageIdx, selectedValue);
  const activeTime = hasSubmitted ? Math.min(simTime, duration) : 0;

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

  const metrics = computeGraphToRoadMetrics(currentStageIdx, selectedValue, activeTime);
  const scale = currentStageIdx === 0 ? STAGE1_SCALE : currentStageIdx === 1 ? STAGE2_SCALE : STAGE3_SCALE;
  const carAX = Math.min(8.5, ROAD_START_X + metrics.carAPos * scale);
  const carBX = Math.min(8.5, ROAD_START_X + metrics.carBPos * scale);
  const finishX = getFinishX(currentStageIdx, selectedValue);

  return (
    <>
      <CameraController
        stageIdx={currentStageIdx}
        selectedValue={selectedValue}
        introStep={introStep}
        retryCount={retryCount}
        isAnimating={isAnimating}
        chaseCarX={carAX}
        controlsRef={controlsRef}
      />

      <ambientLight intensity={0.78} />
      <directionalLight
        position={[8, 14, 7]}
        intensity={1.25}
        castShadow
        shadow-mapSize={[1024, 1024]}
      />
      <hemisphereLight args={["#E0F2FE", "#BBF7D0", 0.45]} />

      {/* Ground */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.02, 0]} receiveShadow>
        <planeGeometry args={[70, 70]} />
        <meshStandardMaterial color="#34D399" roughness={0.95} />
      </mesh>

      {/* Distant Mountains */}
      {[
        [-18, -16, 8.0, 6.0, "#64748B"],
        [-8, -18, 10.0, 7.5, "#475569"],
        [4, -19, 11.5, 8.5, "#64748B"],
        [15, -16, 9.0, 6.5, "#475569"],
      ].map(([mx, mz, mr, mh, mc], idx) => (
        <mesh key={idx} position={[mx as number, (mh as number) * 0.45, mz as number]}>
          <coneGeometry args={[mr as number, mh as number, 5]} />
          <meshStandardMaterial color={mc as string} roughness={0.95} flatShading />
        </mesh>
      ))}

      <Tree position={[-4.8, 0, -2.8]} scale={1.1} />
      <Tree position={[0.4, 0, -3.4]} scale={0.95} />
      <Tree position={[5.2, 0, -2.7]} scale={1.15} />
      <Tree position={[-3.6, 0, 3.0]} scale={0.95} />
      <Tree position={[4.2, 0, 3.1]} scale={1.0} />

      {/* Asphalt Road */}
      <mesh position={[1.4, 0.01, 0]} receiveShadow>
        <boxGeometry args={[14.5, 0.04, 1.9]} />
        <meshStandardMaterial color="#1E293B" roughness={0.85} />
      </mesh>
      <mesh position={[1.4, 0.002, 0]} receiveShadow>
        <boxGeometry args={[14.8, 0.02, 2.35]} />
        <meshStandardMaterial color="#94A3B8" roughness={0.9} />
      </mesh>
      {Array.from({ length: 16 }).map((_, idx) => (
        <mesh key={idx} position={[-5.2 + idx * 0.88, 0.035, 0]}>
          <boxGeometry args={[0.44, 0.005, 0.06]} />
          <meshStandardMaterial color="#F8FAFC" />
        </mesh>
      ))}

      {/* Painted Green Start Line */}
      <mesh position={[ROAD_START_X, 0.036, 0]}>
        <boxGeometry args={[0.16, 0.006, 1.84]} />
        <meshStandardMaterial color="#10B981" />
      </mesh>

      {/* Finish Gate */}
      <FinishGate
        position={[finishX, 0, 0]}
        label={
          currentStageIdx === 0
            ? "FINISH (60 m)"
            : currentStageIdx === 1
            ? `FINISH (${selectedValue} m)`
            : "MEET (50 m)"
        }
      />

      {/* Car A (Yellow) */}
      <Car
        position={[carAX, 0.04, currentStageIdx === 2 ? -0.42 : 0]}
        rotation={[0, 0, 0]}
        speed={hasSubmitted && isAnimating ? metrics.carAVel : 0}
        color="#FACC15"
        scale={0.38}
      />

      {/* Car B (Sky Blue, Stage 3 Two-Car Catch-Up) */}
      {currentStageIdx === 2 && (
        <Car
          position={[carBX, 0.04, 0.42]}
          rotation={[0, 0, 0]}
          speed={hasSubmitted && isAnimating ? metrics.carBVel : 0}
          color="#38BDF8"
          scale={0.38}
        />
      )}
    </>
  );
}

export function GraphToRoadScene() {
  const controlsRef = useRef<any>(null);

  return (
    <div className="w-full h-full bg-[#BAE6FD]">
      <Canvas shadows dpr={[1, 2]} camera={{ position: [-7.8, 1.85, 0], fov: 44 }}>
        <color attach="background" args={["#BAE6FD"]} />
        <fog attach="fog" args={["#BAE6FD", 22, 48]} />
        <GraphToRoadContent controlsRef={controlsRef} />
        <OrbitControls
          ref={controlsRef}
          enableDamping
          dampingFactor={0.08}
          maxPolarAngle={Math.PI / 2.12}
          minDistance={3}
          maxDistance={20}
        />
      </Canvas>
    </div>
  );
}
