"use client";

import { useRef, useMemo, useEffect } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { OrbitControls, Html } from "@react-three/drei";
import * as THREE from "three";
import { Boat } from "@/three/kit/physics/Boat";
import { Car } from "@/three/kit/physics/Car";
import {
  useVariableForceStore,
  VARIABLE_FORCE_STAGES,
  computeVariableForceMetrics,
} from "./VariableForceStore";

const ROCKET_Y_SCALE = 0.24; // 8m -> 1.92, 24m -> 5.76
const BOAT_START_X = -4.0;
const BOAT_X_SCALE = 0.14; // 40m -> 5.6 -> x = +1.6
const SLED_START_X = -3.2;
const SLED_X_SCALE = 0.65; // 6m -> 3.9 -> x = +0.7

function getStageStartPos(idx: number, selectedValue: number, zoomFactor: number): [number, number, number] {
  if (idx === 0) return [0, (selectedValue * ROCKET_Y_SCALE + 0.8) * zoomFactor, 5.2 * zoomFactor];
  if (idx === 1) return [BOAT_START_X + selectedValue * BOAT_X_SCALE + 1.8 * zoomFactor, 2.2 * zoomFactor, 3.8 * zoomFactor];
  return [SLED_START_X + selectedValue * SLED_X_SCALE + 1.2 * zoomFactor, 1.8 * zoomFactor, 3.8 * zoomFactor];
}

function getStageStartTarget(idx: number, selectedValue: number): [number, number, number] {
  if (idx === 0) return [0, selectedValue * ROCKET_Y_SCALE, 0];
  if (idx === 1) return [BOAT_START_X + selectedValue * BOAT_X_SCALE, 0.4, 0];
  return [SLED_START_X + selectedValue * SLED_X_SCALE, 0.35, 0];
}

function getStageWidePos(idx: number, zoomFactor: number): [number, number, number] {
  if (idx === 0) return [0, 3.2 * zoomFactor, 10.2 * zoomFactor];
  if (idx === 1) return [0, 3.8 * zoomFactor, 9.2 * zoomFactor];
  return [0, 2.8 * zoomFactor, 8.2 * zoomFactor];
}

function getStageWideTarget(idx: number): [number, number, number] {
  if (idx === 0) return [0, 2.5, 0];
  return [0, 0.35, 0];
}

function CameraController({
  stageIdx,
  selectedValue,
  introStep,
  retryCount,
  controlsRef,
}: {
  stageIdx: number;
  selectedValue: number;
  introStep: "mission" | "instructions" | "playing";
  retryCount: number;
  controlsRef: React.RefObject<any>;
}) {
  const { camera, size } = useThree();
  const isTransitioning = useRef(false);
  const transitionProgress = useRef(0);

  const isCompactViewport = size.width < 900 || size.height < 520;
  const zoomFactor = isCompactViewport ? 1.18 : 1.0;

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

function HelicalSpring3D({
  startX,
  endX,
  y = 0.22,
}: {
  startX: number;
  endX: number;
  y?: number;
}) {
  const length = Math.max(0.25, endX - startX);
  const geometry = useMemo(() => {
    const turns = 10;
    const points: THREE.Vector3[] = [];
    const totalPts = 90;
    const radius = 0.14;
    for (let i = 0; i <= totalPts; i++) {
      const t = i / totalPts;
      const angle = t * turns * Math.PI * 2;
      const x = t * length;
      const py = Math.sin(angle) * radius;
      const pz = Math.cos(angle) * radius;
      points.push(new THREE.Vector3(x, py, pz));
    }
    const curve = new THREE.CatmullRomCurve3(points);
    return new THREE.TubeGeometry(curve, 90, 0.025, 8, false);
  }, [length]);

  useEffect(() => {
    return () => geometry.dispose();
  }, [geometry]);

  return (
    <mesh position={[startX, y, 0]} geometry={geometry} castShadow>
      <meshStandardMaterial color="#F59E0B" metalness={0.55} roughness={0.25} />
    </mesh>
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

function RocketModel({ position, flameScale }: { position: [number, number, number]; flameScale: number }) {
  return (
    <group position={position}>
      {/* Main Fuselage */}
      <mesh position={[0, 0.55, 0]} castShadow>
        <cylinderGeometry args={[0.18, 0.2, 0.85, 20]} />
        <meshStandardMaterial color="#F8FAFC" roughness={0.3} metalness={0.15} />
      </mesh>
      {/* Red Nose Cone */}
      <mesh position={[0, 1.16, 0]} castShadow>
        <coneGeometry args={[0.18, 0.38, 20]} />
        <meshStandardMaterial color="#EF4444" roughness={0.35} />
      </mesh>
      {/* Accent Stripe */}
      <mesh position={[0, 0.72, 0]}>
        <cylinderGeometry args={[0.185, 0.185, 0.12, 20]} />
        <meshStandardMaterial color="#0284C7" />
      </mesh>
      {/* 4 Tail Fins */}
      {[0, Math.PI / 2, Math.PI, (3 * Math.PI) / 2].map((ang, idx) => (
        <mesh key={idx} position={[Math.cos(ang) * 0.22, 0.24, Math.sin(ang) * 0.22]} rotation={[0, -ang, 0]} castShadow>
          <boxGeometry args={[0.16, 0.24, 0.03]} />
          <meshStandardMaterial color="#EF4444" />
        </mesh>
      ))}
      {/* Nozzle */}
      <mesh position={[0, 0.08, 0]}>
        <cylinderGeometry args={[0.1, 0.14, 0.1, 16]} />
        <meshStandardMaterial color="#334155" />
      </mesh>
      {/* Dynamic Exhaust Flame */}
      {flameScale > 0.05 && (
        <mesh position={[0, -0.15 * flameScale, 0]} rotation={[Math.PI, 0, 0]}>
          <coneGeometry args={[0.13, 0.45 * flameScale, 14]} />
          <meshStandardMaterial color="#FDE047" emissive="#F97316" emissiveIntensity={1.4} />
        </mesh>
      )}
    </group>
  );
}

function VariableForceContent({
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
  } = useVariableForceStore();

  const stage = VARIABLE_FORCE_STAGES[currentStageIdx] ?? VARIABLE_FORCE_STAGES[0];
  const duration = stage.durationSec;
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

  const metrics = computeVariableForceMetrics(currentStageIdx, selectedValue, activeTime);

  return (
    <>
      <CameraController
        stageIdx={currentStageIdx}
        selectedValue={selectedValue}
        introStep={introStep}
        retryCount={retryCount}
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

      {/* Distant Low-Poly Mountains */}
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

      <Tree position={[-5.2, 0, -2.8]} scale={1.1} />
      <Tree position={[5.4, 0, -2.8]} scale={1.15} />
      <Tree position={[-4.2, 0, 3.0]} scale={0.95} />
      <Tree position={[4.5, 0, 2.8]} scale={1.0} />

      {/* STAGE 1: Variable-Thrust Rocket (a = 6t) */}
      {currentStageIdx === 0 && (
        <group>
          {/* Launch Pad */}
          <mesh position={[0, 0.08, 0]} receiveShadow>
            <cylinderGeometry args={[1.05, 1.2, 0.16, 28]} />
            <meshStandardMaterial color="#334155" />
          </mesh>
          {/* Gantry Tower */}
          <mesh position={[-0.75, 1.4, 0]} castShadow>
            <boxGeometry args={[0.18, 2.8, 0.18]} />
            <meshStandardMaterial color="#64748B" />
          </mesh>
          {/* Target Altitude Ring placed at user's selected h */}
          <group position={[0, selectedValue * ROCKET_Y_SCALE + 0.55, 0]}>
            <mesh rotation={[Math.PI / 2, 0, 0]}>
              <torusGeometry args={[0.62, 0.07, 16, 36]} />
              <meshStandardMaterial color="#0284C7" emissive="#0284C7" emissiveIntensity={0.3} />
            </mesh>
            <Html position={[1.05, 0, 0]} center distanceFactor={6}>
              <div className="px-2 py-0.5 rounded-full bg-white/95 border border-sky-300 text-sky-900 font-mono text-[9px] font-bold shadow-xs whitespace-nowrap pointer-events-none">
                {selectedValue} m
              </div>
            </Html>
          </group>
          {/* Rocket */}
          <RocketModel
            position={[0, 0.16 + metrics.pos * ROCKET_Y_SCALE, 0]}
            flameScale={hasSubmitted && isAnimating ? Math.max(0.3, metrics.accel * 0.18) : 0}
          />
        </group>
      )}

      {/* STAGE 2: Motorboat Water Drag (a = -0.5v) */}
      {currentStageIdx === 1 && (
        <group>
          {/* River Channel */}
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.015, 0]} receiveShadow>
            <planeGeometry args={[12.5, 2.8]} />
            <meshStandardMaterial color="#0EA5E9" roughness={0.14} metalness={0.2} />
          </mesh>
          {/* Shore Borders */}
          {[-1.5, 1.5].map((sz, idx) => (
            <mesh key={idx} position={[0, 0.06, sz]} receiveShadow>
              <boxGeometry args={[12.5, 0.12, 0.25]} />
              <meshStandardMaterial color="#94A3B8" />
            </mesh>
          ))}
          {/* Dock Gate at user's selected x_stop */}
          <group position={[BOAT_START_X + selectedValue * BOAT_X_SCALE, 0, 0]}>
            <mesh position={[0, 0.55, 1.1]} castShadow>
              <cylinderGeometry args={[0.06, 0.06, 1.1, 10]} />
              <meshStandardMaterial color="#1E293B" />
            </mesh>
            <mesh position={[0, 0.55, -1.1]} castShadow>
              <cylinderGeometry args={[0.06, 0.06, 1.1, 10]} />
              <meshStandardMaterial color="#1E293B" />
            </mesh>
            <mesh position={[0, 1.1, 0]} castShadow>
              <boxGeometry args={[0.14, 0.14, 2.3]} />
              <meshStandardMaterial color="#0284C7" />
            </mesh>
            <Html position={[0, 1.45, 0]} center distanceFactor={6}>
              <div className="px-2 py-0.5 rounded-full bg-white/95 border border-sky-300 text-sky-900 font-mono text-[9px] font-bold shadow-xs whitespace-nowrap pointer-events-none">
                Dock ({selectedValue} m)
              </div>
            </Html>
          </group>
          {/* Pre-built Physics Kit Boat */}
          <group position={[BOAT_START_X + metrics.pos * BOAT_X_SCALE, 0.06, 0]} scale={0.18}>
            <Boat
              speed={hasSubmitted && isAnimating ? metrics.vel : 0}
              showHtmlTag={false}
            />
          </group>
        </group>
      )}

      {/* STAGE 3: Spring Bumper Compression (a = -x) */}
      {currentStageIdx === 2 && (
        <group>
          {/* Test Track */}
          <mesh position={[0, 0.02, 0]} receiveShadow>
            <boxGeometry args={[10.5, 0.04, 1.6]} />
            <meshStandardMaterial color="#1E293B" roughness={0.8} />
          </mesh>
          <mesh position={[0, 0.005, 0]} receiveShadow>
            <boxGeometry args={[10.8, 0.02, 2.0]} />
            <meshStandardMaterial color="#94A3B8" />
          </mesh>
          {/* Helical 3D Coil Spring between Car Front and Bumper Barrier */}
          {(() => {
            const sledX = SLED_START_X + metrics.pos * SLED_X_SCALE;
            const wallX = SLED_START_X + selectedValue * SLED_X_SCALE + 0.55;
            const springStartX = sledX + 0.45;
            const springEndX = wallX - 0.06;
            return (
              <>
                <HelicalSpring3D startX={springStartX} endX={springEndX} y={0.22} />

                {/* Detailed Bumper Barrier placed at user's selected x_max */}
                <group position={[wallX + 0.14, 0, 0]}>
                  {/* Main Steel Pillar Base */}
                  <mesh position={[0, 0.42, 0]} castShadow receiveShadow>
                    <boxGeometry args={[0.28, 0.84, 1.56]} />
                    <meshStandardMaterial color="#1E293B" roughness={0.6} metalness={0.2} />
                  </mesh>
                  {/* Blue Front Impact Cushion */}
                  <mesh position={[-0.16, 0.36, 0]} castShadow>
                    <boxGeometry args={[0.08, 0.62, 1.36]} />
                    <meshStandardMaterial color="#0284C7" roughness={0.35} />
                  </mesh>
                  {/* Top Hazard Cap */}
                  <mesh position={[0, 0.86, 0]} castShadow>
                    <boxGeometry args={[0.32, 0.06, 1.62]} />
                    <meshStandardMaterial color="#FACC15" />
                  </mesh>
                  <Html position={[0, 1.18, 0]} center distanceFactor={5.8}>
                    <div className="px-2 py-0.5 rounded-full bg-white/95 border border-sky-300 text-sky-900 font-mono text-[9px] font-bold shadow-xs whitespace-nowrap pointer-events-none">
                      {selectedValue} m
                    </div>
                  </Html>
                </group>

                {/* Pre-built Physics Kit Car */}
                <Car
                  position={[sledX, 0.04, 0]}
                  rotation={[0, 0, 0]}
                  speed={hasSubmitted && isAnimating ? metrics.vel : 0}
                  color="#F97316"
                  scale={0.38}
                />
              </>
            );
          })()}
        </group>
      )}
    </>
  );
}

export function VariableForceScene() {
  const controlsRef = useRef<any>(null);

  return (
    <div className="w-full h-full bg-[#BAE6FD]">
      <Canvas shadows dpr={[1, 2]} camera={{ position: [0, 3.2, 10.2], fov: 44 }}>
        <color attach="background" args={["#BAE6FD"]} />
        <fog attach="fog" args={["#BAE6FD", 22, 48]} />
        <VariableForceContent controlsRef={controlsRef} />
        <OrbitControls
          ref={controlsRef}
          enableDamping
          dampingFactor={0.08}
          maxPolarAngle={Math.PI / 2.08}
          minDistance={3}
          maxDistance={20}
        />
      </Canvas>
    </div>
  );
}
