"use client";

import { usePathname } from "next/navigation";
import { useRef, type ReactNode } from "react";
import {
  EmergencyStopProvider,
  createEmergencyStopStore,
} from "@/three/challenges/physics/1d-motion-deceleration/EmergencyStopStore";
import {
  LastHundredMetersProvider,
  createLastHundredMetersStore,
} from "@/three/challenges/physics/1d-motion-deceleration/LastHundredMetersStore";
import {
  DeceleratingBulletProvider,
  createDeceleratingBulletStore,
} from "@/three/challenges/physics/1d-motion-deceleration/DeceleratingBulletStore";
import {
  GhostDriverProvider,
  createGhostDriverStore,
} from "@/three/challenges/physics/relative-motion/GhostDriverStore";
import {
  LastGapProvider,
  createLastGapStore,
} from "@/three/challenges/physics/relative-motion/LastGapStore";
import {
  AirDropInterceptionProvider,
  createAirDropInterceptionStore,
} from "@/three/challenges/physics/relative-motion/AirDropInterceptionStore";
import {
  EscapeArtistProvider,
  createEscapeArtistStore,
} from "@/three/challenges/physics/relative-motion/EscapeArtistStore";
import {
  TableclothChallengeProvider,
  createTableclothStore,
} from "@/three/challenges/physics/tablecloth-pull/store";

export function ChallengeSessionProvider({
  children,
  sceneType,
}: {
  children: ReactNode;
  sceneType?: string;
  topic?: string;
  difficulty?: string;
}) {
  const pathname = usePathname() ?? "";

  const emergencyStopStoreFactory = useRef(() => createEmergencyStopStore()).current;
  const lastHundredMetersStoreFactory = useRef(() => createLastHundredMetersStore()).current;
  const deceleratingBulletStoreFactory = useRef(() => createDeceleratingBulletStore()).current;
  const ghostDriverStoreFactory = useRef(() => createGhostDriverStore()).current;
  const lastGapStoreFactory = useRef(() => createLastGapStore()).current;
  const airdropStoreFactory = useRef(() => createAirDropInterceptionStore()).current;
  const escapeArtistStoreFactory = useRef(() => createEscapeArtistStore()).current;
  const tableclothStoreFactory = useRef(() => createTableclothStore()).current;

  if (sceneType === "emergency-stop" || pathname.includes("emergency-stop-road-grip")) {
    return (
      <EmergencyStopProvider storeFactory={emergencyStopStoreFactory}>
        {children}
      </EmergencyStopProvider>
    );
  }
  if (sceneType === "last-hundred-meters" || pathname.includes("carrier-catapult-runway-kinematics")) {
    return (
      <LastHundredMetersProvider storeFactory={lastHundredMetersStoreFactory}>
        {children}
      </LastHundredMetersProvider>
    );
  }
  if (sceneType === "decelerating-bullet" || pathname.includes("hypervelocity-armor-penetration")) {
    return (
      <DeceleratingBulletProvider storeFactory={deceleratingBulletStoreFactory}>
        {children}
      </DeceleratingBulletProvider>
    );
  }
  if (sceneType === "ghost-driver" || pathname.includes("operation-falcon-refuel")) {
    return (
      <GhostDriverProvider storeFactory={ghostDriverStoreFactory}>
        {children}
      </GhostDriverProvider>
    );
  }
  if (sceneType === "the-last-gap" || pathname.includes("the-last-gap")) {
    return (
      <LastGapProvider storeFactory={lastGapStoreFactory}>
        {children}
      </LastGapProvider>
    );
  }
  if (sceneType === "air-drop-interception" || pathname.includes("the-air-drop-interception")) {
    return (
      <AirDropInterceptionProvider storeFactory={airdropStoreFactory}>
        {children}
      </AirDropInterceptionProvider>
    );
  }
  if (sceneType === "the-escape-artist" || pathname.includes("the-escape-artist")) {
    return (
      <EscapeArtistProvider storeFactory={escapeArtistStoreFactory}>
        {children}
      </EscapeArtistProvider>
    );
  }

  return (
    <TableclothChallengeProvider storeFactory={tableclothStoreFactory}>
      {children}
    </TableclothChallengeProvider>
  );
}
