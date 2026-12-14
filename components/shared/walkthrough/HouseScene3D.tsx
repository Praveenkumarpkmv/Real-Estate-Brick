"use client";

import React, { useRef, useState, useEffect } from "react";
import * as THREE from "three";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { OrbitControls, Html } from "@react-three/drei";
import { ArchitecturalVilla } from "./ArchitecturalVilla";
import { resolveMovementWithCollision } from "./collisionEngine";
import { Room3DData } from "@/types/property";

interface WalkthroughControlsProps {
  currentRoom: Room3DData | null;
  resetCounter: number;
  joystickVector: { x: number; y: number };
}

/**
 * Syncs Camera FOV & Mode transitions when switching between
 * exterior, walkthrough, and floorplan modes.
 */
function ModeCameraSync({
  mode,
  currentFloor,
  resetCounter,
}: {
  mode: "exterior" | "walkthrough" | "floorplan";
  currentFloor: "ground" | "first" | "rooftop" | "all";
  resetCounter: number;
}) {
  const { camera } = useThree();

  useEffect(() => {
    if (camera instanceof THREE.PerspectiveCamera) {
      const targetFov = mode === "walkthrough" ? 70 : 45;
      if (camera.fov !== targetFov) {
        camera.fov = targetFov;
        camera.updateProjectionMatrix();
      }
    }

    if (mode === "exterior") {
      camera.position.set(21, 13, 23);
      camera.lookAt(0, 3.2, 0);
    } else if (mode === "floorplan") {
      const yHeight = currentFloor === "rooftop" ? 28 : currentFloor === "first" ? 25 : 22;
      camera.position.set(0, yHeight, 0.01);
      camera.lookAt(0, 0, 0);
    }
  }, [mode, currentFloor, resetCounter, camera]);

  return null;
}

/**
 * First-Person Navigation Controller:
 * - Click-and-drag anywhere on canvas to look around smoothly (no fragile PointerLock required)
 * - Keyboard WASD / Arrow keys for movement + Shift to sprint
 * - Touch joystick vector integration for mobile
 * - Smooth glide (lerp) when selecting a room from directory or clicking a 3D hotspot
 * - Real-time AABB collision checking to prevent wall clipping
 */
function FirstPersonController({
  currentRoom,
  resetCounter,
  joystickVector,
}: WalkthroughControlsProps) {
  const { camera, gl } = useThree();
  const keysPressed = useRef<{ [key: string]: boolean }>({});
  const cameraEuler = useRef(new THREE.Euler(-0.04, 0, 0, "YXZ"));
  const playerPosition = useRef<[number, number, number]>([0, 1.6, 6.5]);

  // Smooth transition target when jumping to a room
  const isTransitioning = useRef(false);
  const targetPos = useRef(new THREE.Vector3(0, 1.6, 6.5));
  const targetYaw = useRef(0);

  // Drag-to-look state
  const isDragging = useRef(false);
  const lastPointer = useRef<{ x: number; y: number }>({ x: 0, y: 0 });

  // Sync player position & orientation when room changes or reset is triggered
  useEffect(() => {
    if (currentRoom) {
      const [rx, ry, rz] = currentRoom.position;
      targetPos.current.set(rx, ry, rz);
      targetYaw.current = typeof currentRoom.rotationY === "number" ? currentRoom.rotationY : 0;
      isTransitioning.current = true;
    }
  }, [currentRoom, resetCounter]);

  // Keyboard Event Listeners
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      keysPressed.current[e.code] = true;
    };
    const handleKeyUp = (e: KeyboardEvent) => {
      keysPressed.current[e.code] = false;
    };

    window.addEventListener("keydown", handleKeyDown);
    window.addEventListener("keyup", handleKeyUp);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("keyup", handleKeyUp);
    };
  }, []);

  // Pointer Drag-to-Look Listeners (works reliably in modals, iframes, and trackpads)
  useEffect(() => {
    const canvas = gl.domElement;
    canvas.style.cursor = "grab";

    const handlePointerDown = (e: PointerEvent) => {
      if (e.button !== 0) return;
      isDragging.current = true;
      isTransitioning.current = false;
      lastPointer.current = { x: e.clientX, y: e.clientY };
      canvas.style.cursor = "grabbing";
    };

    const handlePointerMove = (e: PointerEvent) => {
      if (!isDragging.current) return;
      const dx = e.clientX - lastPointer.current.x;
      const dy = e.clientY - lastPointer.current.y;
      lastPointer.current = { x: e.clientX, y: e.clientY };

      const sensitivity = 0.0042;
      cameraEuler.current.y += dx * sensitivity;
      cameraEuler.current.x += dy * sensitivity;
      cameraEuler.current.x = Math.max(
        -Math.PI / 2.4,
        Math.min(Math.PI / 2.4, cameraEuler.current.x)
      );
      camera.quaternion.setFromEuler(cameraEuler.current);
    };

    const handlePointerUp = () => {
      isDragging.current = false;
      canvas.style.cursor = "grab";
    };

    canvas.addEventListener("pointerdown", handlePointerDown);
    window.addEventListener("pointermove", handlePointerMove);
    window.addEventListener("pointerup", handlePointerUp);

    return () => {
      canvas.style.cursor = "auto";
      canvas.removeEventListener("pointerdown", handlePointerDown);
      window.removeEventListener("pointermove", handlePointerMove);
      window.removeEventListener("pointerup", handlePointerUp);
    };
  }, [gl, camera]);

  // Frame Loop: Smooth room transitions + WASD/joystick movement with AABB sliding
  useFrame((_, delta) => {
    const clampedDelta = Math.min(delta, 0.1);

    // Check if user is actively moving
    const hasKeyInput =
      keysPressed.current["KeyW"] ||
      keysPressed.current["ArrowUp"] ||
      keysPressed.current["KeyS"] ||
      keysPressed.current["ArrowDown"] ||
      keysPressed.current["KeyA"] ||
      keysPressed.current["ArrowLeft"] ||
      keysPressed.current["KeyD"] ||
      keysPressed.current["ArrowRight"] ||
      joystickVector.x !== 0 ||
      joystickVector.y !== 0;

    if (hasKeyInput) {
      isTransitioning.current = false;
    }

    // Smooth camera glide to selected room
    if (isTransitioning.current) {
      const currentVec = new THREE.Vector3(...playerPosition.current);
      currentVec.lerp(targetPos.current, 1 - Math.exp(-6.5 * clampedDelta));
      playerPosition.current = [currentVec.x, currentVec.y, currentVec.z];
      camera.position.copy(currentVec);

      // Smoothly interpolate yaw & level pitch
      const yawDiff =
        Math.atan2(
          Math.sin(targetYaw.current - cameraEuler.current.y),
          Math.cos(targetYaw.current - cameraEuler.current.y)
        );
      cameraEuler.current.y += yawDiff * (1 - Math.exp(-6.5 * clampedDelta));
      cameraEuler.current.x += (-0.04 - cameraEuler.current.x) * (1 - Math.exp(-6.5 * clampedDelta));
      camera.quaternion.setFromEuler(cameraEuler.current);

      if (currentVec.distanceTo(targetPos.current) < 0.03 && Math.abs(yawDiff) < 0.015) {
        playerPosition.current = [
          targetPos.current.x,
          targetPos.current.y,
          targetPos.current.z,
        ];
        camera.position.copy(targetPos.current);
        cameraEuler.current.y = targetYaw.current;
        camera.quaternion.setFromEuler(cameraEuler.current);
        isTransitioning.current = false;
      }
      return;
    }

    const baseSpeed = 4.2;
    const isSprint = keysPressed.current["ShiftLeft"] || keysPressed.current["ShiftRight"];
    const speed = (isSprint ? baseSpeed * 1.75 : baseSpeed) * clampedDelta;

    const forward = new THREE.Vector3(0, 0, -1).applyEuler(
      new THREE.Euler(0, cameraEuler.current.y, 0)
    );
    const right = new THREE.Vector3(1, 0, 0).applyEuler(
      new THREE.Euler(0, cameraEuler.current.y, 0)
    );

    let moveX = 0;
    let moveZ = 0;

    if (keysPressed.current["KeyW"] || keysPressed.current["ArrowUp"]) {
      moveX += forward.x * speed;
      moveZ += forward.z * speed;
    }
    if (keysPressed.current["KeyS"] || keysPressed.current["ArrowDown"]) {
      moveX -= forward.x * speed;
      moveZ -= forward.z * speed;
    }
    if (keysPressed.current["KeyA"] || keysPressed.current["ArrowLeft"]) {
      moveX -= right.x * speed;
      moveZ -= right.z * speed;
    }
    if (keysPressed.current["KeyD"] || keysPressed.current["ArrowRight"]) {
      moveX += right.x * speed;
      moveZ += right.z * speed;
    }

    if (joystickVector.x !== 0 || joystickVector.y !== 0) {
      const joySpeed = speed * 1.2;
      moveX += (forward.x * -joystickVector.y + right.x * joystickVector.x) * joySpeed;
      moveZ += (forward.z * -joystickVector.y + right.z * joystickVector.x) * joySpeed;
    }

    if (moveX !== 0 || moveZ !== 0) {
      const safePos = resolveMovementWithCollision(
        playerPosition.current,
        [moveX, 0, moveZ],
        0.42
      );
      playerPosition.current = safePos;
      camera.position.set(safePos[0], safePos[1], safePos[2]);
    }
  });

  return null;
}

/**
 * 3D Interactive Architectural Waypoint
 * Renders a subtle floor-level ring beacon + hover label in Brick warm charcoal/limestone tones.
 */
function RoomWaypoint({
  room,
  isCurrent,
  onSelect,
}: {
  room: Room3DData;
  isCurrent: boolean;
  onSelect: (roomId: string) => void;
}) {
  const ringRef = useRef<THREE.Mesh>(null);
  const [hovered, setHovered] = useState(false);

  // Place beacon on floor level (~1.35m below eye height 1.6m)
  const beaconY = room.position[1] - 1.28;

  useFrame((state) => {
    if (ringRef.current) {
      const t = state.clock.getElapsedTime();
      const pulse = 1 + Math.sin(t * 2.4) * 0.08;
      ringRef.current.scale.set(pulse, pulse, 1);
    }
  });

  return (
    <group
      position={[room.position[0], beaconY, room.position[2]]}
      onClick={(e) => {
        e.stopPropagation();
        onSelect(room.id);
      }}
      onPointerOver={(e) => {
        e.stopPropagation();
        setHovered(true);
        document.body.style.cursor = "pointer";
      }}
      onPointerOut={() => {
        setHovered(false);
        document.body.style.cursor = "auto";
      }}
    >
      {/* Outer Architectural Ring */}
      <mesh ref={ringRef} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.32, 0.42, 36]} />
        <meshBasicMaterial
          color={isCurrent ? "#C87D55" : hovered ? "#F5F1E8" : "#D6CFC2"}
          side={THREE.DoubleSide}
          transparent
          opacity={hovered || isCurrent ? 0.95 : 0.7}
        />
      </mesh>
      {/* Inner Disc */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, 0]}>
        <circleGeometry args={[0.16, 24]} />
        <meshBasicMaterial
          color={isCurrent ? "#C87D55" : hovered ? "#FFFFFF" : "#EDE6D6"}
          transparent
          opacity={hovered || isCurrent ? 0.95 : 0.75}
        />
      </mesh>

      {/* Clean Floating Pill Label on Hover or Active */}
      {(hovered || isCurrent) && (
        <Html
          position={[0, 0.55, 0]}
          center
          distanceFactor={12}
          style={{ pointerEvents: "none" }}
        >
          <div className="whitespace-nowrap rounded-full bg-[#2A2725]/90 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-[#F5F1E8] border border-[#EDE6D6]/25 shadow-lg">
            {room.name}
          </div>
        </Html>
      )}
    </group>
  );
}

export interface HouseScene3DProps {
  mode: "exterior" | "walkthrough" | "floorplan";
  lightingPreset: "daylight" | "sunset" | "night";
  currentFloor: "ground" | "first" | "rooftop" | "all";
  rooms: Room3DData[];
  currentRoom: Room3DData | null;
  onRoomChange: (roomId: string) => void;
  resetCounter: number;
  joystickVector: { x: number; y: number };
}

export function HouseScene3D({
  mode,
  lightingPreset,
  currentFloor,
  rooms,
  currentRoom,
  onRoomChange,
  resetCounter,
  joystickVector,
}: HouseScene3DProps) {
  const getLighting = () => {
    switch (lightingPreset) {
      case "sunset":
        return {
          ambient: "#FDE8D7",
          ambientIntensity: 0.75,
          sunColor: "#F59E0B",
          sunIntensity: 2.1,
          sunPos: [18, 10, -18] as [number, number, number],
          bg: "#262120",
        };
      case "night":
        return {
          ambient: "#3B4252",
          ambientIntensity: 0.5,
          sunColor: "#93C5FD",
          sunIntensity: 0.75,
          sunPos: [-12, 20, 15] as [number, number, number],
          bg: "#1A1918",
        };
      case "daylight":
      default:
        return {
          ambient: "#FFFBF2",
          ambientIntensity: 1.05,
          sunColor: "#FFFDF7",
          sunIntensity: 2.3,
          sunPos: [16, 24, 20] as [number, number, number],
          bg: "#E5DEC9",
        };
    }
  };

  const light = getLighting();
  const visibleWaypoints = rooms.filter(
    (r) => currentFloor === "all" || r.floorId === currentFloor
  );

  return (
    <Canvas
      shadows
      dpr={[1, 2]}
      camera={{
        fov: mode === "walkthrough" ? 70 : 45,
        position: [0, 1.6, 6.5],
        near: 0.1,
        far: 160,
      }}
      className="w-full h-full"
    >
      <color attach="background" args={[light.bg]} />
      <fog attach="fog" args={[light.bg, 38, 95]} />

      <ModeCameraSync
        mode={mode}
        currentFloor={currentFloor}
        resetCounter={resetCounter}
      />

      {/* Architectural Lighting Rig */}
      <ambientLight color={light.ambient} intensity={light.ambientIntensity} />
      <hemisphereLight args={["#FFFDF7", "#8B7D6B", 0.45]} />
      <directionalLight
        castShadow
        position={light.sunPos}
        intensity={light.sunIntensity}
        color={light.sunColor}
        shadow-mapSize-width={2048}
        shadow-mapSize-height={2048}
        shadow-camera-near={0.5}
        shadow-camera-far={65}
        shadow-camera-left={-22}
        shadow-camera-right={22}
        shadow-camera-top={22}
        shadow-camera-bottom={-22}
      />

      {/* Exterior Orbit Mode */}
      {mode === "exterior" && (
        <OrbitControls
          enableDamping
          dampingFactor={0.06}
          minDistance={10}
          maxDistance={46}
          maxPolarAngle={Math.PI / 2.05}
          target={[0, 3.2, 0]}
        />
      )}

      {/* Top-Down Floor Plan Mode */}
      {mode === "floorplan" && (
        <OrbitControls
          enableRotate={false}
          enablePan={true}
          minDistance={12}
          maxDistance={38}
          target={[0, 0, 0]}
        />
      )}

      {/* First-Person Walkthrough Mode */}
      {mode === "walkthrough" && (
        <FirstPersonController
          currentRoom={currentRoom}
          resetCounter={resetCounter}
          joystickVector={joystickVector}
        />
      )}

      {/* 3D Architectural Luxury Villa */}
      <ArchitecturalVilla currentFloor={currentFloor} mode={mode} />

      {/* Interactive Floor Waypoints in Walkthrough & Floor Plan Modes */}
      {(mode === "walkthrough" || mode === "floorplan") &&
        visibleWaypoints.map((room) => (
          <RoomWaypoint
            key={room.id}
            room={room}
            isCurrent={currentRoom?.id === room.id}
            onSelect={onRoomChange}
          />
        ))}
    </Canvas>
  );
}
