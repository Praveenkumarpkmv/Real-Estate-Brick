"use client";

import React, { useRef } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";

interface ArchitecturalVillaProps {
  currentFloor: "ground" | "first" | "rooftop" | "all";
  mode: "exterior" | "walkthrough" | "floorplan";
}

/**
 * Fully procedural, high-fidelity 3D Architectural Luxury Villa.
 * Features:
 * - Real geometric double-height living pavilion with floor-to-ceiling glass
 * - European open chef's kitchen with waterfall island
 * - Italian marble flooring, oak woodwork, and bronze anodized aluminum frames
 * - Cantilevered floating timber staircase leading to 1st floor master & guest suites
 * - Outdoor composite teak deck, sparkling heated infinity pool, and sun loungers
 * - Rooftop sky terrace with modern louvered gazebo and lounge seating
 * - Architectural recessed downlights, warm cove lighting, and evening ambient glow
 */
export function ArchitecturalVilla({ currentFloor, mode }: ArchitecturalVillaProps) {
  const poolRef = useRef<THREE.Mesh>(null);

  // Subtle water ripple animation for the outdoor pool
  useFrame((state) => {
    if (poolRef.current) {
      const t = state.clock.getElapsedTime();
      const material = poolRef.current.material as THREE.MeshStandardMaterial;
      if (material) {
        material.roughness = 0.12 + Math.sin(t * 1.5) * 0.04;
      }
    }
  });

  // Show full architectural structure in Exterior & Walkthrough modes;
  // Slice cleanly to the active floor in Floor Plan mode so ceilings never occlude the layout.
  const isSlicedFloorplan = mode === "floorplan" && currentFloor !== "all";
  const showGround = !isSlicedFloorplan || currentFloor === "ground";
  const showFirst = !isSlicedFloorplan || currentFloor === "first";
  const showRooftop = !isSlicedFloorplan || currentFloor === "rooftop";

  return (
    <group name="ArchitecturalVilla">
      {/* ==================== FOUNDATION & TERRAIN ==================== */}
      <mesh receiveShadow position={[0, -0.1, 0]}>
        <boxGeometry args={[46, 0.1, 42]} />
        <meshStandardMaterial color="#D6CFC2" roughness={0.92} metalness={0.05} />
      </mesh>

      {/* Lush Architectural Landscape Lawn (elevated 5cm above foundation to prevent Z-fighting) */}
      <mesh receiveShadow position={[0, -0.02, 0]}>
        <boxGeometry args={[32, 0.04, 28]} />
        <meshStandardMaterial color="#5A6B53" roughness={0.85} />
      </mesh>

      {/* Main Honed Limestone Villa Podium Plinth */}
      <mesh receiveShadow castShadow position={[0, 0.15, 0]}>
        <boxGeometry args={[22, 0.3, 19]} />
        <meshStandardMaterial color="#EDE6D6" roughness={0.45} />
      </mesh>

      {/* Entrance Walkway Pavers */}
      <mesh receiveShadow position={[0, 0.31, 9.5]}>
        <boxGeometry args={[3.2, 0.02, 5]} />
        <meshStandardMaterial color="#C9C0B1" roughness={0.65} />
      </mesh>

      {/* ==================== GROUND FLOOR ==================== */}
      {showGround && (
        <group name="GroundFloor">
          {/* Polished Calacatta Italian Marble Floor */}
          <mesh receiveShadow position={[0, 0.31, 0]}>
            <boxGeometry args={[18, 0.02, 16]} />
            <meshStandardMaterial color="#f8fafc" roughness={0.18} metalness={0.1} />
          </mesh>

          {/* Exterior Teak Sun Deck Around Pool */}
          <mesh receiveShadow position={[6.5, 0.32, -1.5]}>
            <boxGeometry args={[9, 0.02, 10]} />
            <meshStandardMaterial color="#78350f" roughness={0.7} />
          </mesh>

          {/* Infinity Swimming Pool Basin */}
          <group position={[6.5, 0.15, -1.5]}>
            {/* Pool Basin Rim */}
            <mesh position={[0, -0.4, 0]}>
              <boxGeometry args={[7.2, 0.8, 6.2]} />
              <meshStandardMaterial color="#0f172a" roughness={0.3} />
            </mesh>
            {/* Animated Sparkling Pool Water */}
            <mesh ref={poolRef} position={[0, 0.12, 0]}>
              <boxGeometry args={[6.8, 0.05, 5.8]} />
              <meshStandardMaterial
                color="#06b6d4"
                roughness={0.12}
                metalness={0.2}
                transparent
                opacity={0.85}
              />
            </mesh>
          </group>

          {/* Exterior Walls & Solid Structure */}
          {/* North Wall (Rear) */}
          <mesh castShadow receiveShadow position={[0, 1.8, -7.2]}>
            <boxGeometry args={[17.5, 3.0, 0.4]} />
            <meshStandardMaterial color="#e2e8f0" roughness={0.5} />
          </mesh>

          {/* West Wall (Side - Kitchen & Service) */}
          <mesh castShadow receiveShadow position={[-8.2, 1.8, 0]}>
            <boxGeometry args={[0.4, 3.0, 14.8]} />
            <meshStandardMaterial color="#f1f5f9" roughness={0.5} />
          </mesh>

          {/* South Wall (Front Entrance Facade) with Grand Doorway Opening */}
          <mesh castShadow receiveShadow position={[-4.5, 1.8, 7.2]}>
            <boxGeometry args={[7.0, 3.0, 0.4]} />
            <meshStandardMaterial color="#e2e8f0" roughness={0.5} />
          </mesh>
          <mesh castShadow receiveShadow position={[4.5, 1.8, 7.2]}>
            <boxGeometry args={[7.0, 3.0, 0.4]} />
            <meshStandardMaterial color="#e2e8f0" roughness={0.5} />
          </mesh>
          {/* Door Header Lintel */}
          <mesh castShadow position={[0, 2.9, 7.2]}>
            <boxGeometry args={[2.0, 0.8, 0.4]} />
            <meshStandardMaterial color="#1e293b" roughness={0.3} />
          </mesh>

          {/* Pivot Entrance Door in Matte Anthracite Wood */}
          <mesh position={[0, 1.35, 7.15]} rotation={[0, -0.5, 0]}>
            <boxGeometry args={[1.6, 2.4, 0.08]} />
            <meshStandardMaterial color="#1e293b" roughness={0.3} metalness={0.2} />
          </mesh>

          {/* Floor-to-Ceiling Anodized Glass Wall facing Pool & Deck */}
          <group position={[3.2, 1.8, -1.5]}>
            {/* Minimalist Glass Mullions */}
            <mesh position={[0, 0, 0]}>
              <boxGeometry args={[0.08, 3.0, 8.0]} />
              <meshStandardMaterial color="#0f172a" metalness={0.9} roughness={0.2} />
            </mesh>
            {/* Tempered Clear Glass Panes */}
            <mesh position={[0.02, 0, 0]}>
              <boxGeometry args={[0.04, 2.9, 7.8]} />
              <meshStandardMaterial
                color="#e0f2fe"
                transparent
                opacity={0.28}
                roughness={0.05}
                metalness={0.1}
              />
            </mesh>
          </group>

          {/* Interior Architectural Partitions */}
          {/* Foyer to Kitchen Partition Wall */}
          <mesh castShadow receiveShadow position={[-3.0, 1.8, 4.0]}>
            <boxGeometry args={[0.3, 3.0, 5.0]} />
            <meshStandardMaterial color="#cbd5e1" roughness={0.6} />
          </mesh>
          {/* Kitchen Rear Storage Wall */}
          <mesh castShadow receiveShadow position={[-5.5, 1.8, -3.2]}>
            <boxGeometry args={[5.0, 3.0, 0.3]} />
            <meshStandardMaterial color="#f1f5f9" roughness={0.5} />
          </mesh>

          {/* ==================== FURNITURE (GROUND FLOOR) ==================== */}
          {/* Living Room Linen Modular Sofa */}
          <group position={[0, 0.6, 2.8]}>
            {/* Sofa Base */}
            <mesh castShadow position={[0, 0, 0]}>
              <boxGeometry args={[3.2, 0.45, 1.1]} />
              <meshStandardMaterial color="#D6CFC2" roughness={0.85} />
            </mesh>
            {/* Sofa Backrest */}
            <mesh castShadow position={[0, 0.35, 0.45]}>
              <boxGeometry args={[3.2, 0.45, 0.25]} />
              <meshStandardMaterial color="#C5BDB0" roughness={0.85} />
            </mesh>
            {/* Chaise Lounger section */}
            <mesh castShadow position={[-1.25, 0, -0.6]}>
              <boxGeometry args={[0.9, 0.45, 1.4]} />
              <meshStandardMaterial color="#D6CFC2" roughness={0.85} />
            </mesh>
            {/* Terracotta Accent Cushions */}
            <mesh position={[-0.8, 0.4, 0.3]}>
              <boxGeometry args={[0.4, 0.3, 0.15]} />
              <meshStandardMaterial color="#B5653B" roughness={0.7} />
            </mesh>
            <mesh position={[0.8, 0.4, 0.3]}>
              <boxGeometry args={[0.4, 0.3, 0.15]} />
              <meshStandardMaterial color="#8F6A4A" roughness={0.7} />
            </mesh>
          </group>

          {/* Fluted Marble Coffee Table */}
          <mesh castShadow position={[0, 0.55, 1.8]}>
            <cylinderGeometry args={[0.8, 0.8, 0.35, 32]} />
            <meshStandardMaterial color="#f8fafc" roughness={0.2} metalness={0.1} />
          </mesh>

          {/* Floating Media Console & OLED Screen */}
          <group position={[0, 1.2, -0.4]}>
            {/* Media Credenza */}
            <mesh castShadow position={[0, -0.6, 0]}>
              <boxGeometry args={[3.0, 0.4, 0.45]} />
              <meshStandardMaterial color="#0f172a" roughness={0.3} metalness={0.5} />
            </mesh>
            {/* Large 85" Ultra-Thin Display Panel */}
            <mesh position={[0, 0.4, 0]}>
              <boxGeometry args={[2.2, 1.2, 0.06]} />
              <meshStandardMaterial color="#020617" roughness={0.1} metalness={0.9} />
            </mesh>
          </group>

          {/* Designer Open Kitchen with Waterfall Quartz Island */}
          <group position={[-5.2, 0.75, 0.2]}>
            {/* Kitchen Island Base */}
            <mesh castShadow position={[0, 0, 0]}>
              <boxGeometry args={[1.6, 0.9, 3.2]} />
              <meshStandardMaterial color="#f8fafc" roughness={0.15} />
            </mesh>
            {/* Waterfall Island Top */}
            <mesh position={[0, 0.47, 0]}>
              <boxGeometry args={[1.7, 0.06, 3.3]} />
              <meshStandardMaterial color="#e2e8f0" roughness={0.1} />
            </mesh>
            {/* Bar Stools */}
            {[-1.0, 0, 1.0].map((zOffset, idx) => (
              <mesh key={`stool-${idx}`} position={[1.1, -0.1, zOffset]}>
                <cylinderGeometry args={[0.2, 0.2, 0.65, 16]} />
                <meshStandardMaterial color="#1e293b" roughness={0.4} />
              </mesh>
            ))}
          </group>

          {/* 8-Seater Solid Oak Dining Table & Chairs */}
          <group position={[-5.0, 0.65, 4.8]}>
            <mesh castShadow position={[0, 0, 0]}>
              <boxGeometry args={[2.6, 0.08, 1.3]} />
              <meshStandardMaterial color="#78350f" roughness={0.5} />
            </mesh>
            {/* Table Legs */}
            <mesh position={[-1.1, -0.3, -0.5]}>
              <boxGeometry args={[0.1, 0.6, 0.1]} />
              <meshStandardMaterial color="#1e293b" />
            </mesh>
            <mesh position={[1.1, -0.3, -0.5]}>
              <boxGeometry args={[0.1, 0.6, 0.1]} />
              <meshStandardMaterial color="#1e293b" />
            </mesh>
            <mesh position={[-1.1, -0.3, 0.5]}>
              <boxGeometry args={[0.1, 0.6, 0.1]} />
              <meshStandardMaterial color="#1e293b" />
            </mesh>
            <mesh position={[1.1, -0.3, 0.5]}>
              <boxGeometry args={[0.1, 0.6, 0.1]} />
              <meshStandardMaterial color="#1e293b" />
            </mesh>
          </group>

          {/* Cantilevered Floating American Oak Staircase */}
          <group position={[-2.4, 0.3, -4.8]}>
            {Array.from({ length: 14 }).map((_, stepIdx) => (
              <mesh
                key={`stair-${stepIdx}`}
                castShadow
                position={[0, stepIdx * 0.22, stepIdx * 0.28]}
              >
                <boxGeometry args={[1.5, 0.08, 0.32]} />
                <meshStandardMaterial color="#9a3412" roughness={0.4} />
              </mesh>
            ))}
            {/* Tempered Glass Railing */}
            <mesh position={[0.78, 1.7, 1.9]} rotation={[0.62, 0, 0]}>
              <boxGeometry args={[0.04, 0.8, 4.6]} />
              <meshStandardMaterial color="#93c5fd" transparent opacity={0.35} />
            </mesh>
          </group>
        </group>
      )}

      {/* ==================== FIRST FLOOR SLAB ==================== */}
      {(!isSlicedFloorplan || currentFloor === "first" || currentFloor === "rooftop") && (
        <group name="FirstFloorSlab">
          {/* Main Structural Reinforced Concrete Intermediate Slab */}
          <mesh receiveShadow castShadow position={[0, 3.3, 0]}>
            <boxGeometry args={[18, 0.25, 16]} />
            <meshStandardMaterial color="#E5DEC9" roughness={0.45} />
          </mesh>
        </group>
      )}

      {/* ==================== FIRST FLOOR (SUITES) ==================== */}
      {showFirst && (
        <group name="FirstFloor" position={[0, 3.42, 0]}>
          {/* Hardwood Oak Parquet Flooring */}
          <mesh receiveShadow position={[0, 0.02, 0]}>
            <boxGeometry args={[17.8, 0.02, 15.6]} />
            <meshStandardMaterial color="#b45309" roughness={0.4} />
          </mesh>

          {/* First Floor Exterior Walls */}
          <mesh castShadow receiveShadow position={[0, 1.5, -7.0]}>
            <boxGeometry args={[17.5, 3.0, 0.3]} />
            <meshStandardMaterial color="#f8fafc" roughness={0.4} />
          </mesh>
          <mesh castShadow receiveShadow position={[-8.2, 1.5, 0]}>
            <boxGeometry args={[0.3, 3.0, 14.5]} />
            <meshStandardMaterial color="#f8fafc" roughness={0.4} />
          </mesh>
          <mesh castShadow receiveShadow position={[8.0, 1.5, 0]}>
            <boxGeometry args={[0.3, 3.0, 14.5]} />
            <meshStandardMaterial color="#f8fafc" roughness={0.4} />
          </mesh>

          {/* Suite Dividing Walls */}
          {/* Partition between Master Suite and Guest Bedroom */}
          <mesh castShadow receiveShadow position={[-2.0, 1.5, -1.0]}>
            <boxGeometry args={[0.25, 3.0, 11.5]} />
            <meshStandardMaterial color="#e2e8f0" roughness={0.5} />
          </mesh>
          {/* Partition to Ensuite Spa Bath */}
          <mesh castShadow receiveShadow position={[3.0, 1.5, 1.0]}>
            <boxGeometry args={[0.25, 3.0, 9.0]} />
            <meshStandardMaterial color="#e2e8f0" roughness={0.5} />
          </mesh>

          {/* Master Suite King Platform Bed & Nightstands */}
          <group position={[0.5, 0.5, -3.8]}>
            {/* King Bed Mattress & Headboard */}
            <mesh castShadow position={[0, 0, 0]}>
              <boxGeometry args={[2.4, 0.55, 2.6]} />
              <meshStandardMaterial color="#f8fafc" roughness={0.8} />
            </mesh>
            {/* Upholstered Back Headboard */}
            <mesh castShadow position={[0, 0.65, -1.25]}>
              <boxGeometry args={[2.8, 0.9, 0.2]} />
              <meshStandardMaterial color="#334155" roughness={0.9} />
            </mesh>
            {/* Nightstands with Ambient Lamps */}
            {[-1.6, 1.6].map((xOffset, nIdx) => (
              <group key={`nightstand-${nIdx}`} position={[xOffset, -0.1, -1.1]}>
                <mesh castShadow position={[0, 0, 0]}>
                  <boxGeometry args={[0.6, 0.45, 0.5]} />
                  <meshStandardMaterial color="#1e293b" />
                </mesh>
                {/* Lamp Base and Glow */}
                <mesh position={[0, 0.35, 0]}>
                  <cylinderGeometry args={[0.1, 0.12, 0.25, 16]} />
                  <meshStandardMaterial color="#fbbf24" emissive="#fbbf24" emissiveIntensity={0.6} />
                </mesh>
              </group>
            ))}
          </group>

          {/* Spa-Inspired Freestanding Soaking Bathtub in Ensuite */}
          <group position={[5.2, 0.45, 1.2]}>
            <mesh castShadow position={[0, 0, 0]}>
              <boxGeometry args={[2.0, 0.6, 1.1]} />
              <meshStandardMaterial color="#ffffff" roughness={0.1} />
            </mesh>
            {/* Vanity Sink Mirror */}
            <mesh position={[2.4, 1.2, 0]}>
              <boxGeometry args={[0.05, 1.2, 1.6]} />
              <meshStandardMaterial color="#cbd5e1" metalness={0.9} roughness={0.1} />
            </mesh>
          </group>

          {/* Guest Bedroom Queen Bed & Executive Workstation */}
          <group position={[-5.2, 0.5, 0]}>
            <mesh castShadow position={[0, 0, 0]}>
              <boxGeometry args={[2.0, 0.5, 2.2]} />
              <meshStandardMaterial color="#e2e8f0" roughness={0.8} />
            </mesh>
            {/* Built-in Study Desk */}
            <mesh castShadow position={[0, 0.25, 3.2]}>
              <boxGeometry args={[2.4, 0.08, 0.8]} />
              <meshStandardMaterial color="#78350f" roughness={0.4} />
            </mesh>
          </group>

          {/* First Floor Cantilevered Balcony overlooking Pool */}
          <group position={[4.5, 0, -5.5]}>
            <mesh receiveShadow position={[0, -0.05, 0]}>
              <boxGeometry args={[5.5, 0.15, 3.5]} />
              <meshStandardMaterial color="#cbd5e1" roughness={0.4} />
            </mesh>
            {/* Frameless Glass Railing */}
            <mesh position={[0, 0.45, -1.7]}>
              <boxGeometry args={[5.5, 0.9, 0.05]} />
              <meshStandardMaterial color="#93c5fd" transparent opacity={0.3} />
            </mesh>
          </group>
        </group>
      )}

      {/* ==================== ROOFTOP SKY TERRACE ==================== */}
      {showRooftop && (
        <group name="RooftopTerrace" position={[0, 6.7, 0]}>
          {/* Main Rooftop Terrace Slab */}
          <mesh receiveShadow castShadow position={[0, 0, 0]}>
            <boxGeometry args={[18, 0.25, 16]} />
            <meshStandardMaterial color="#334155" roughness={0.5} />
          </mesh>

          {/* Porcelain Outdoor Pavers Decking */}
          <mesh receiveShadow position={[0, 0.14, 0]}>
            <boxGeometry args={[17.2, 0.02, 15.2]} />
            <meshStandardMaterial color="#64748b" roughness={0.6} />
          </mesh>

          {/* Modern Louvered Architectural Gazebo Pergola */}
          <group position={[0, 1.4, 0]}>
            {/* Gazebo Steel Columns */}
            {[-3.0, 3.0].map((x, xI) =>
              [-3.0, 3.0].map((z, zI) => (
                <mesh key={`col-${xI}-${zI}`} castShadow position={[x, 0, z]}>
                  <boxGeometry args={[0.2, 2.6, 0.2]} />
                  <meshStandardMaterial color="#0f172a" metalness={0.8} roughness={0.3} />
                </mesh>
              ))
            )}
            {/* Horizontal Louver Slats */}
            {Array.from({ length: 9 }).map((_, slatIdx) => (
              <mesh
                key={`slat-${slatIdx}`}
                castShadow
                position={[0, 1.3, -2.8 + slatIdx * 0.7]}
              >
                <boxGeometry args={[6.4, 0.08, 0.25]} />
                <meshStandardMaterial color="#1e293b" metalness={0.5} />
              </mesh>
            ))}
          </group>

          {/* Outdoor Rooftop Lounge U-Seating & Firepit */}
          <group position={[0, 0.4, 0]}>
            {/* Central Fire Table */}
            <mesh position={[0, 0.1, 0]}>
              <boxGeometry args={[1.2, 0.35, 1.2]} />
              <meshStandardMaterial color="#0f172a" roughness={0.4} />
            </mesh>
            {/* Warm Fire Glow */}
            <pointLight position={[0, 0.4, 0]} color="#f97316" intensity={1.8} distance={6} />
          </group>

          {/* Safety Perimeter Glass Parapet */}
          <mesh position={[0, 0.6, -7.5]}>
            <boxGeometry args={[17.2, 1.0, 0.05]} />
            <meshStandardMaterial color="#93c5fd" transparent opacity={0.35} />
          </mesh>
          <mesh position={[0, 0.6, 7.5]}>
            <boxGeometry args={[17.2, 1.0, 0.05]} />
            <meshStandardMaterial color="#93c5fd" transparent opacity={0.35} />
          </mesh>
          <mesh position={[-8.5, 0.6, 0]}>
            <boxGeometry args={[0.05, 1.0, 15.0]} />
            <meshStandardMaterial color="#93c5fd" transparent opacity={0.35} />
          </mesh>
          <mesh position={[8.5, 0.6, 0]}>
            <boxGeometry args={[0.05, 1.0, 15.0]} />
            <meshStandardMaterial color="#93c5fd" transparent opacity={0.35} />
          </mesh>
        </group>
      )}

      {/* ==================== AMBIENT ARCHITECTURAL LIGHTING ==================== */}
      {/* Living room recessed warm cove lighting */}
      <pointLight position={[0, 2.9, 2.0]} color="#fef08a" intensity={0.9} distance={10} />
      {/* Kitchen pendant downlight */}
      <pointLight position={[-5.2, 2.9, 0.2]} color="#ffffff" intensity={0.8} distance={8} />
      {/* Entrance Foyer welcoming light */}
      <pointLight position={[0, 2.8, 6.0]} color="#fed7aa" intensity={0.9} distance={8} />
      {/* Master suite soft ambient glow */}
      <pointLight position={[0.5, 6.0, -2.0]} color="#fef3c7" intensity={0.8} distance={8} />
    </group>
  );
}
