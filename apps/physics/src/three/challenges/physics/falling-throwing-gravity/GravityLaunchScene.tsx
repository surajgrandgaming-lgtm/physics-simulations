"use client";

import { useRef, useMemo, useEffect } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { OrbitControls, Html } from "@react-three/drei";
import * as THREE from "three";
import {
  useGravityLaunchStore,
  getStageDuration,
  computeGravityLaunchMetrics,
} from "./GravityLaunchStore";

const Y_SCALE = 0.075; // 80m -> 6.0 units, 45m -> 3.375 units, 75m -> 5.625 units

function getStageStartPos(idx: number, zoomFactor: number): [number, number, number] {
  if (idx === 0) return [0, 1.4 * zoomFactor, 5.2 * zoomFactor];
  if (idx === 1) return [0, 4.0 * zoomFactor, 5.2 * zoomFactor];
  return [0, 1.5 * zoomFactor, 5.4 * zoomFactor];
}

function getStageStartTarget(idx: number): [number, number, number] {
  if (idx === 0) return [0, 0.3, 0];
  if (idx === 1) return [0, 45 * Y_SCALE, 0];
  return [0, 0.3, 0];
}

function getStageWidePos(idx: number, zoomFactor: number): [number, number, number] {
  if (idx === 1) return [0, 2.8 * zoomFactor, 9.2 * zoomFactor];
  return [0, 4.0 * zoomFactor, 11.4 * zoomFactor];
}

function getStageWideTarget(idx: number): [number, number, number] {
  if (idx === 1) return [0, 2.3, 0];
  return [0, 3.2, 0];
}

function CameraController({
  stageIdx,
  introStep,
  retryCount,
  controlsRef,
}: {
  stageIdx: number;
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

function SupplyCrate({ position }: { position: [number, number, number] }) {
  return (
    <group position={position}>
      {/* Main Crate Body */}
      <mesh castShadow receiveShadow>
        <boxGeometry args={[0.46, 0.46, 0.46]} />
        <meshStandardMaterial color="#FACC15" roughness={0.4} metalness={0.1} />
      </mesh>
      {/* Cross Straps / Reinforcement Bands */}
      <mesh>
        <boxGeometry args={[0.48, 0.08, 0.48]} />
        <meshStandardMaterial color="#B45309" roughness={0.6} />
      </mesh>
      <mesh>
        <boxGeometry args={[0.08, 0.48, 0.48]} />
        <meshStandardMaterial color="#B45309" roughness={0.6} />
      </mesh>
      <mesh>
        <boxGeometry args={[0.48, 0.48, 0.08]} />
        <meshStandardMaterial color="#B45309" roughness={0.6} />
      </mesh>
    </group>
  );
}

function HotAirBalloon({ position }: { position: [number, number, number] }) {
  return (
    <group position={position}>
      {/* Main Envelope */}
      <mesh position={[0, 1.05, 0]} castShadow>
        <sphereGeometry args={[0.76, 28, 24]} />
        <meshStandardMaterial color="#F97316" roughness={0.42} />
      </mesh>
      {/* Decorative Equatorial Band */}
      <mesh position={[0, 1.05, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.73, 0.06, 12, 32]} />
        <meshStandardMaterial color="#FEF08A" roughness={0.35} />
      </mesh>
      {/* Upper Crown */}
      <mesh position={[0, 1.68, 0]}>
        <cylinderGeometry args={[0.14, 0.36, 0.22, 20]} />
        <meshStandardMaterial color="#0284C7" roughness={0.4} />
      </mesh>
      {/* Lower Skirt */}
      <mesh position={[0, 0.44, 0]}>
        <coneGeometry args={[0.44, 0.5, 24]} />
        <meshStandardMaterial color="#FACC15" roughness={0.45} />
      </mesh>
      {/* Burner Flame */}
      <mesh position={[0, 0.22, 0]}>
        <coneGeometry args={[0.08, 0.18, 12]} />
        <meshStandardMaterial color="#FDE047" emissive="#F97316" emissiveIntensity={1.2} />
      </mesh>
      {/* Suspension Ropes */}
      {[
        [0.16, 0.16],
        [-0.16, 0.16],
        [0.16, -0.16],
        [-0.16, -0.16],
      ].map(([rx, rz], idx) => (
        <mesh key={idx} position={[rx * 0.72, 0.12, rz * 0.72]}>
          <cylinderGeometry args={[0.012, 0.012, 0.4, 6]} />
          <meshStandardMaterial color="#334155" />
        </mesh>
      ))}
      {/* Wicker Basket + Rim */}
      <mesh position={[0, -0.12, 0]} castShadow>
        <boxGeometry args={[0.38, 0.26, 0.38]} />
        <meshStandardMaterial color="#92400E" roughness={0.85} />
      </mesh>
      <mesh position={[0, 0.01, 0]}>
        <boxGeometry args={[0.42, 0.04, 0.42]} />
        <meshStandardMaterial color="#78350F" roughness={0.8} />
      </mesh>
    </group>
  );
}

function GravityEnvironmentContent({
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
  } = useGravityLaunchStore();

  const duration = getStageDuration(currentStageIdx, selectedValue);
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

  const metrics = computeGravityLaunchMetrics(currentStageIdx, selectedValue, activeTime);
  const objY = metrics.heightY * Y_SCALE;

  return (
    <>
      <CameraController
        stageIdx={currentStageIdx}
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

      {/* Decorative Trees */}
      <Tree position={[-5.2, 0, -2.5]} scale={1.1} />
      <Tree position={[5.4, 0, -2.8]} scale={1.15} />
      <Tree position={[-4.2, 0, 3.0]} scale={0.95} />
      <Tree position={[4.5, 0, 2.8]} scale={1.0} />

      {/* STAGE 1: Tower Crane Drop onto Target Pad */}
      {currentStageIdx === 0 && (
        <group>
          {/* Ground Landing Target Pad */}
          <mesh position={[0, 0.04, 0]} receiveShadow>
            <cylinderGeometry args={[1.05, 1.18, 0.08, 28]} />
            <meshStandardMaterial color="#1E293B" />
          </mesh>
          <mesh position={[0, 0.09, 0]} receiveShadow>
            <cylinderGeometry args={[0.85, 0.88, 0.04, 28]} />
            <meshStandardMaterial color="#0284C7" />
          </mesh>
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.115, 0]}>
            <ringGeometry args={[0.45, 0.62, 32]} />
            <meshStandardMaterial color="#FFFFFF" />
          </mesh>

          {/* Tower Crane on Left (x = -2.6) */}
          {(() => {
            const dropY = selectedValue * Y_SCALE;
            const boomY = dropY + 0.72;
            const mastTopY = boomY + 0.95;
            return (
              <group position={[-2.6, 0, 0]}>
                {/* Concrete Base */}
                <mesh position={[0, 0.18, 0]} castShadow receiveShadow>
                  <boxGeometry args={[1.1, 0.36, 1.1]} />
                  <meshStandardMaterial color="#475569" roughness={0.85} />
                </mesh>
                {/* Vertical Crane Mast */}
                <mesh position={[0, boomY / 2, 0]} castShadow>
                  <boxGeometry args={[0.38, boomY, 0.38]} />
                  <meshStandardMaterial color="#F59E0B" roughness={0.45} metalness={0.2} />
                </mesh>
                {/* Mast Peak Spire */}
                <mesh position={[0, boomY + 0.48, 0]} castShadow>
                  <coneGeometry args={[0.24, 0.95, 4]} />
                  <meshStandardMaterial color="#D97706" roughness={0.45} />
                </mesh>
                {/* Operator Cabin */}
                <mesh position={[0.32, boomY - 0.18, 0]} castShadow>
                  <boxGeometry args={[0.42, 0.38, 0.44]} />
                  <meshStandardMaterial color="#1E293B" roughness={0.3} />
                </mesh>
                {/* Horizontal Main Boom + Counter-Jib */}
                <mesh position={[0.95, boomY, 0]} castShadow>
                  <boxGeometry args={[4.4, 0.22, 0.28]} />
                  <meshStandardMaterial color="#FBBF24" roughness={0.4} metalness={0.25} />
                </mesh>
                {/* Counterweight Block */}
                <mesh position={[-1.0, boomY - 0.14, 0]} castShadow>
                  <boxGeometry args={[0.62, 0.42, 0.44]} />
                  <meshStandardMaterial color="#334155" roughness={0.8} />
                </mesh>
                {/* Guy Cables from Mast Peak (0, mastTopY) */}
                <mesh position={[1.4, (mastTopY + boomY) / 2, 0]} rotation={[0, 0, Math.atan2(2.8, mastTopY - boomY)]}>
                  <cylinderGeometry args={[0.018, 0.018, Math.hypot(2.8, mastTopY - boomY), 8]} />
                  <meshStandardMaterial color="#334155" />
                </mesh>
                <mesh position={[-0.55, (mastTopY + boomY) / 2, 0]} rotation={[0, 0, -Math.atan2(1.1, mastTopY - boomY)]}>
                  <cylinderGeometry args={[0.018, 0.018, Math.hypot(1.1, mastTopY - boomY), 8]} />
                  <meshStandardMaterial color="#334155" />
                </mesh>
                {/* Trolley & Hoist Cable at x = +2.6 (center x = 0 in world) */}
                <mesh position={[2.6, boomY - 0.14, 0]}>
                  <boxGeometry args={[0.28, 0.1, 0.3]} />
                  <meshStandardMaterial color="#1E293B" />
                </mesh>
                {!hasSubmitted && (
                  <mesh position={[2.6, dropY + 0.56, 0]}>
                    <cylinderGeometry args={[0.016, 0.016, 0.26, 8]} />
                    <meshStandardMaterial color="#1E293B" />
                  </mesh>
                )}
              </group>
            );
          })()}

          {/* Falling Supply Crate */}
          <SupplyCrate position={[0, objY + 0.23, 0]} />
        </group>
      )}

      {/* STAGE 2: Vertical Toss with 45m Target Ring */}
      {currentStageIdx === 1 && (
        <group>
          {/* Multi-tier Ground Launch Pad */}
          <mesh position={[0, 0.06, 0]} receiveShadow>
            <cylinderGeometry args={[1.05, 1.2, 0.12, 28]} />
            <meshStandardMaterial color="#334155" roughness={0.8} />
          </mesh>
          <mesh position={[0, 0.16, 0]} receiveShadow>
            <cylinderGeometry args={[0.72, 0.85, 0.1, 28]} />
            <meshStandardMaterial color="#1E293B" roughness={0.6} />
          </mesh>
          <mesh position={[0, 0.24, 0]}>
            <cylinderGeometry args={[0.34, 0.38, 0.18, 24]} />
            <meshStandardMaterial color="#0284C7" metalness={0.35} roughness={0.3} />
          </mesh>
          {/* Graduated Height Pole */}
          <mesh position={[1.45, (50 * Y_SCALE) / 2, 0]}>
            <cylinderGeometry args={[0.045, 0.045, 50 * Y_SCALE, 10]} />
            <meshStandardMaterial color="#94A3B8" metalness={0.3} />
          </mesh>
          {[15, 30, 45].map((hm) => (
            <mesh key={hm} position={[1.3, hm * Y_SCALE, 0]}>
              <boxGeometry args={[0.32, 0.04, 0.04]} />
              <meshStandardMaterial color={hm === 45 ? "#0284C7" : "#CBD5E1"} />
            </mesh>
          ))}
          {/* Target Drone Ring at H = 45m */}
          <group position={[0, 45 * Y_SCALE, 0]}>
            <mesh rotation={[Math.PI / 2, 0, 0]}>
              <torusGeometry args={[0.58, 0.075, 16, 36]} />
              <meshStandardMaterial color="#0284C7" emissive="#0284C7" emissiveIntensity={0.3} />
            </mesh>
            {[0, Math.PI / 2, Math.PI, (3 * Math.PI) / 2].map((ang, idx) => (
              <mesh
                key={idx}
                position={[Math.cos(ang) * 0.65, 0, Math.sin(ang) * 0.65]}
              >
                <sphereGeometry args={[0.07, 12, 12]} />
                <meshStandardMaterial color="#38BDF8" emissive="#38BDF8" emissiveIntensity={0.8} />
              </mesh>
            ))}
            <Html position={[1.0, 0, 0]} center distanceFactor={6}>
              <div className="px-2 py-0.5 rounded-full bg-white/95 border border-sky-300 text-sky-900 font-mono text-[9px] font-bold shadow-xs whitespace-nowrap pointer-events-none">
                45 m
              </div>
            </Html>
          </group>
          {/* Launched Sphere with Equatorial Band */}
          <group position={[0, objY + 0.34, 0]}>
            <mesh castShadow>
              <sphereGeometry args={[0.27, 24, 24]} />
              <meshStandardMaterial color="#F97316" roughness={0.28} />
            </mesh>
            <mesh rotation={[Math.PI / 2, 0, 0]}>
              <torusGeometry args={[0.265, 0.022, 10, 28]} />
              <meshStandardMaterial color="#FFF7ED" />
            </mesh>
          </group>
        </group>
      )}

      {/* STAGE 3: Rising Hot-Air Balloon Release */}
      {currentStageIdx === 2 && (
        <group>
          {/* Ground Landing Pad */}
          <mesh position={[0, 0.05, 0]} receiveShadow>
            <cylinderGeometry args={[1.0, 1.12, 0.1, 28]} />
            <meshStandardMaterial color="#1E293B" />
          </mesh>
          <mesh position={[0, 0.11, 0]} receiveShadow>
            <cylinderGeometry args={[0.82, 0.86, 0.04, 28]} />
            <meshStandardMaterial color="#0284C7" />
          </mesh>
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.135, 0]}>
            <ringGeometry args={[0.45, 0.62, 32]} />
            <meshStandardMaterial color="#FFFFFF" />
          </mesh>
          {/* Rising Hot-Air Balloon */}
          <HotAirBalloon position={[0, metrics.balloonY * Y_SCALE + 0.65, 0]} />
          {/* Released Supply Crate */}
          <SupplyCrate position={[0, objY + 0.23, 0]} />
        </group>
      )}
    </>
  );
}

export function GravityLaunchScene() {
  const controlsRef = useRef<any>(null);

  return (
    <div className="w-full h-full bg-[#BAE6FD]">
      <Canvas shadows dpr={[1, 2]} camera={{ position: [0, 4.0, 11.4], fov: 44 }}>
        <color attach="background" args={["#BAE6FD"]} />
        <fog attach="fog" args={["#BAE6FD", 22, 48]} />
        <GravityEnvironmentContent controlsRef={controlsRef} />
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
