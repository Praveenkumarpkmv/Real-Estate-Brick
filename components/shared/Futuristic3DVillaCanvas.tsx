"use client";

import React, { useRef, useEffect, useState, useCallback } from "react";
import {
  Rotate3d,
  Layers,
  Sun,
  Moon,
  Compass,
  Maximize2,
  Eye,
  Camera,
  Sparkles,
} from "lucide-react";

type LightingMode = "midnight" | "twilight" | "daylight";
type RenderMode = "solid" | "wireframe" | "hologram";

interface Hotspot {
  id: string;
  name: string;
  tag: string;
  x: number;
  y: number;
  z: number;
}

const HOTSPOTS: Hotspot[] = [
  { id: "suite", name: "Sky Master Suite", tag: "Level 02 · 1,850 sq.ft", x: 0, y: 130, z: 20 },
  { id: "living", name: "Grand Living Pavilion", tag: "Level 01 · Double Height", x: 60, y: 30, z: 40 },
  { id: "pool", name: "Cyan Infinity Pool", tag: "Illuminated Heated Deck", x: -100, y: -20, z: 120 },
  { id: "terrace", name: "Cantilevered Sun Deck", tag: "Panoramic Horizon View", x: -70, y: 110, z: -30 },
];

export default function Futuristic3DVillaCanvas() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  // Interaction State
  const [lightingMode, setLightingMode] = useState<LightingMode>("midnight");
  const [renderMode, setRenderMode] = useState<RenderMode>("solid");
  const [autoRotate, setAutoRotate] = useState(true);
  const [selectedHotspot, setSelectedHotspot] = useState<string | null>(null);

  // Camera angles in radians
  const cameraRef = useRef({
    rotX: 0.32, // Pitch
    rotY: -0.65, // Yaw (azimuth)
    zoom: 1.05,
    targetRotX: 0.32,
    targetRotY: -0.65,
    targetZoom: 1.05,
    isDragging: false,
    lastMouseX: 0,
    lastMouseY: 0,
  });

  const [telemetry, setTelemetry] = useState({
    azimuth: "-37°",
    elevation: "18°",
    fps: 60,
  });

  // Handle Drag to Orbit
  const handleMouseDown = (e: React.MouseEvent) => {
    cameraRef.current.isDragging = true;
    cameraRef.current.lastMouseX = e.clientX;
    cameraRef.current.lastMouseY = e.clientY;
    setAutoRotate(false);
  };

  const handleMouseMove = useCallback((e: React.MouseEvent) => {
    if (!cameraRef.current.isDragging) {
      // Subtle mouse parallax when not dragging
      const rect = (e.currentTarget as HTMLElement).getBoundingClientRect();
      const nx = (e.clientX - rect.left) / rect.width - 0.5;
      const ny = (e.clientY - rect.top) / rect.height - 0.5;
      cameraRef.current.targetRotY += nx * 0.0008;
      cameraRef.current.targetRotX = Math.max(0.1, Math.min(0.85, 0.32 + ny * 0.15));
      return;
    }

    const dx = e.clientX - cameraRef.current.lastMouseX;
    const dy = e.clientY - cameraRef.current.lastMouseY;
    cameraRef.current.lastMouseX = e.clientX;
    cameraRef.current.lastMouseY = e.clientY;

    cameraRef.current.targetRotY += dx * 0.007;
    cameraRef.current.targetRotX = Math.max(
      0.08,
      Math.min(0.88, cameraRef.current.targetRotX - dy * 0.006)
    );
  }, []);

  const handleMouseUp = () => {
    cameraRef.current.isDragging = false;
  };

  const handleWheel = (e: React.WheelEvent) => {
    e.preventDefault();
    const zoomDelta = e.deltaY * -0.001;
    cameraRef.current.targetZoom = Math.max(0.7, Math.min(1.8, cameraRef.current.targetZoom + zoomDelta));
  };

  // Touch Support for mobile
  const handleTouchStart = (e: React.TouchEvent) => {
    if (e.touches.length === 1) {
      cameraRef.current.isDragging = true;
      cameraRef.current.lastMouseX = e.touches[0].clientX;
      cameraRef.current.lastMouseY = e.touches[0].clientY;
      setAutoRotate(false);
    }
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (cameraRef.current.isDragging && e.touches.length === 1) {
      const dx = e.touches[0].clientX - cameraRef.current.lastMouseX;
      const dy = e.touches[0].clientY - cameraRef.current.lastMouseY;
      cameraRef.current.lastMouseX = e.touches[0].clientX;
      cameraRef.current.lastMouseY = e.touches[0].clientY;

      cameraRef.current.targetRotY += dx * 0.008;
      cameraRef.current.targetRotX = Math.max(
        0.08,
        Math.min(0.88, cameraRef.current.targetRotX - dy * 0.007)
      );
    }
  };

  const handleTouchEnd = () => {
    cameraRef.current.isDragging = false;
  };

  const focusHotspot = (spot: Hotspot) => {
    setSelectedHotspot(spot.id);
    setAutoRotate(false);
    if (spot.id === "suite") {
      cameraRef.current.targetRotX = 0.28;
      cameraRef.current.targetRotY = -0.4;
      cameraRef.current.targetZoom = 1.35;
    } else if (spot.id === "pool") {
      cameraRef.current.targetRotX = 0.45;
      cameraRef.current.targetRotY = -1.1;
      cameraRef.current.targetZoom = 1.3;
    } else if (spot.id === "living") {
      cameraRef.current.targetRotX = 0.22;
      cameraRef.current.targetRotY = 0.2;
      cameraRef.current.targetZoom = 1.25;
    } else {
      cameraRef.current.targetRotX = 0.35;
      cameraRef.current.targetRotY = -0.7;
      cameraRef.current.targetZoom = 1.2;
    }
  };

  // 3D Rendering Engine
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let animId: number;
    let frameCount = 0;
    let lastFpsUpdate = performance.now();

    // 3D Geometry Definitions for Contemporary Luxury Villa
    interface Face3D {
      verts: [number, number, number][];
      color: string;
      wireColor: string;
      glow?: boolean;
      glass?: boolean;
      water?: boolean;
      centerZ?: number;
    }

    const faces: Face3D[] = [];

    const addBox = (
      cx: number,
      cy: number,
      cz: number,
      w: number,
      h: number,
      d: number,
      solidColor: string,
      wireColor: string,
      options: { glass?: boolean; glow?: boolean; water?: boolean } = {}
    ) => {
      const hw = w / 2;
      const hh = h / 2;
      const hd = d / 2;

      // 8 corners
      const v = [
        [cx - hw, cy - hh, cz - hd], // 0: LBF
        [cx + hw, cy - hh, cz - hd], // 1: RBF
        [cx + hw, cy + hh, cz - hd], // 2: RTF
        [cx - hw, cy + hh, cz - hd], // 3: LTF
        [cx - hw, cy - hh, cz + hd], // 4: LBB
        [cx + hw, cy - hh, cz + hd], // 5: RBB
        [cx + hw, cy + hh, cz + hd], // 6: RTB
        [cx - hw, cy + hh, cz + hd], // 7: LTB
      ] as [number, number, number][];

      // 6 faces (Quad polygons)
      // Front (z-)
      faces.push({
        verts: [v[0], v[1], v[2], v[3]],
        color: solidColor,
        wireColor,
        ...options,
      });
      // Back (z+)
      faces.push({
        verts: [v[5], v[4], v[7], v[6]],
        color: solidColor,
        wireColor,
        ...options,
      });
      // Top (y+)
      faces.push({
        verts: [v[3], v[2], v[6], v[7]],
        color: solidColor,
        wireColor,
        ...options,
      });
      // Bottom (y-)
      faces.push({
        verts: [v[4], v[5], v[1], v[0]],
        color: solidColor,
        wireColor,
        ...options,
      });
      // Right (x+)
      faces.push({
        verts: [v[1], v[5], v[6], v[2]],
        color: solidColor,
        wireColor,
        ...options,
      });
      // Left (x-)
      faces.push({
        verts: [v[4], v[0], v[3], v[7]],
        color: solidColor,
        wireColor,
        ...options,
      });
    };

    // 1. Foundation Podium / Base Terraces
    addBox(0, -25, 0, 520, 20, 400, "#111827", "#1E293B");
    addBox(20, -12, 10, 460, 14, 350, "#1A2234", "#334155");

    // 2. Cyan Infinity Pool with Sunken Lounge Deck
    addBox(-110, -8, 70, 200, 10, 150, "#0F172A", "#38BDF8");
    // Pool water surface
    addBox(-110, -4, 70, 190, 2, 140, "rgba(56, 189, 248, 0.85)", "#38BDF8", {
      water: true,
      glow: true,
    });
    // Pool Teak Sun Deck
    addBox(-110, -8, -15, 200, 8, 80, "#78350F", "#9A3412");

    // 3. Level 01: Grand Living Pavilion (Solid Concrete & Warm Italian Interior)
    addBox(40, 35, 10, 270, 80, 200, "#1E293B", "#334155");
    // Rear Architectural Feature Wall
    addBox(-90, 40, -40, 20, 90, 180, "#334155", "#475569");
    // Front Glass Wall of Living Pavilion
    addBox(40, 35, 110, 250, 72, 4, "rgba(186, 230, 253, 0.35)", "#38BDF8", {
      glass: true,
      glow: true,
    });
    // Side Glass Wall
    addBox(175, 35, 10, 4, 72, 190, "rgba(186, 230, 253, 0.32)", "#38BDF8", {
      glass: true,
    });

    // 4. Level 02: Cantilevered Master Suite (Solid Architectural Geometry)
    addBox(-30, 120, -10, 300, 80, 180, "#0F172A", "#334155");
    // Front Cantilever Glass Ribbon
    addBox(-30, 120, 80, 280, 64, 4, "rgba(186, 230, 253, 0.4)", "#67DFFF", {
      glass: true,
      glow: true,
    });
    // Cantilever Balcony Deck / Terrace
    addBox(-140, 85, 40, 100, 10, 140, "#1E293B", "#475569");
    addBox(-140, 100, 110, 100, 26, 2, "rgba(186, 230, 253, 0.35)", "#38BDF8", {
      glass: true,
    });

    // 5. Architectural Vertical Blade Columns & Louvers
    addBox(-150, 45, -70, 14, 155, 14, "#CBD5E1", "#E2E8F0");
    addBox(-150, 45, 10, 14, 155, 14, "#CBD5E1", "#E2E8F0");
    addBox(165, 45, 95, 12, 155, 12, "#3478F6", "#67DFFF");

    // 6. Rooftop Penthouse Canopy / Solar Shading Pergola
    addBox(-20, 165, -10, 320, 8, 200, "#090D16", "#1E293B");

    // Floating Atmospheric Particles
    const particles = Array.from({ length: 45 }, () => ({
      x: (Math.random() - 0.5) * 550,
      y: Math.random() * 260 - 40,
      z: (Math.random() - 0.5) * 550,
      speedY: Math.random() * 0.4 + 0.1,
      size: Math.random() * 2.2 + 0.8,
      alpha: Math.random() * 0.6 + 0.2,
    }));

    // Main Animation Render Loop
    const render = (time: number) => {
      // Resize handling for retina sharpness
      const width = canvas.clientWidth;
      const height = canvas.clientHeight;
      if (canvas.width !== width * window.devicePixelRatio || canvas.height !== height * window.devicePixelRatio) {
        canvas.width = width * window.devicePixelRatio;
        canvas.height = height * window.devicePixelRatio;
      }

      ctx.save();
      ctx.scale(window.devicePixelRatio, window.devicePixelRatio);

      // Smooth interpolation for camera
      const cam = cameraRef.current;
      if (autoRotate && !cam.isDragging) {
        cam.targetRotY += 0.0025;
      }
      cam.rotX += (cam.targetRotX - cam.rotX) * 0.08;
      cam.rotY += (cam.targetRotY - cam.rotY) * 0.08;
      cam.zoom += (cam.targetZoom - cam.zoom) * 0.08;

      // Update Telemetry every 30 frames
      frameCount++;
      if (time - lastFpsUpdate >= 500) {
        setTelemetry({
          azimuth: `${Math.round((cam.rotY * 180) / Math.PI) % 360}°`,
          elevation: `${Math.round((cam.rotX * 180) / Math.PI)}°`,
          fps: Math.round((frameCount * 1000) / (time - lastFpsUpdate)),
        });
        frameCount = 0;
        lastFpsUpdate = time;
      }

      // Background Rendering based on Lighting Mode
      const bgGrad = ctx.createRadialGradient(
        width * 0.65,
        height * 0.4,
        50,
        width * 0.5,
        height * 0.5,
        width * 0.8
      );

      if (lightingMode === "midnight") {
        bgGrad.addColorStop(0, "rgba(20, 38, 70, 0.85)");
        bgGrad.addColorStop(0.5, "rgba(10, 18, 35, 0.95)");
        bgGrad.addColorStop(1, "#080D19");
      } else if (lightingMode === "twilight") {
        bgGrad.addColorStop(0, "rgba(45, 30, 65, 0.85)");
        bgGrad.addColorStop(0.5, "rgba(18, 22, 42, 0.95)");
        bgGrad.addColorStop(1, "#080D19");
      } else {
        // Daylight
        bgGrad.addColorStop(0, "rgba(35, 60, 105, 0.75)");
        bgGrad.addColorStop(0.5, "rgba(15, 25, 48, 0.92)");
        bgGrad.addColorStop(1, "#080D19");
      }

      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, width, height);

      // Center offset
      const cx = width * 0.58;
      const cy = height * 0.52;
      const fov = 750 * cam.zoom;

      // 3D Projection Functions
      const cosY = Math.cos(cam.rotY);
      const sinY = Math.sin(cam.rotY);
      const cosX = Math.cos(cam.rotX);
      const sinX = Math.sin(cam.rotX);

      const project = (x: number, y: number, z: number) => {
        // Rotate around Y (Yaw)
        const x1 = x * cosY - z * sinY;
        const z1 = z * cosY + x * sinY;

        // Rotate around X (Pitch)
        const y2 = y * cosX - z1 * sinX;
        const z2 = z1 * cosX + y * sinX;

        // Perspective depth
        const depth = z2 + 950;
        const scale = depth > 10 ? fov / depth : 0;
        return {
          sx: cx + x1 * scale,
          sy: cy - y2 * scale,
          depth,
          scale,
        };
      };

      // 1. Draw Architectural Grid Floor
      const gridSize = 320;
      const gridStep = 40;
      ctx.lineWidth = 1;
      ctx.strokeStyle =
        lightingMode === "midnight"
          ? "rgba(103, 223, 255, 0.08)"
          : "rgba(52, 120, 246, 0.12)";

      for (let gx = -gridSize; gx <= gridSize; gx += gridStep) {
        const p1 = project(gx, -30, -gridSize);
        const p2 = project(gx, -30, gridSize);
        if (p1.depth > 10 && p2.depth > 10) {
          ctx.beginPath();
          ctx.moveTo(p1.sx, p1.sy);
          ctx.lineTo(p2.sx, p2.sy);
          ctx.stroke();
        }
      }
      for (let gz = -gridSize; gz <= gridSize; gz += gridStep) {
        const p1 = project(-gridSize, -30, gz);
        const p2 = project(gridSize, -30, gz);
        if (p1.depth > 10 && p2.depth > 10) {
          ctx.beginPath();
          ctx.moveTo(p1.sx, p1.sy);
          ctx.lineTo(p2.sx, p2.sy);
          ctx.stroke();
        }
      }

      // 2. Sort Faces by Depth (Painter's Algorithm)
      faces.forEach((face) => {
        let sumDepth = 0;
        face.verts.forEach(([vx, vy, vz]) => {
          const p = project(vx, vy, vz);
          sumDepth += p.depth;
        });
        face.centerZ = sumDepth / face.verts.length;
      });

      const sortedFaces = [...faces].sort((a, b) => (b.centerZ || 0) - (a.centerZ || 0));

      // 3. Render 3D Polygons
      sortedFaces.forEach((face) => {
        const pts = face.verts.map(([vx, vy, vz]) => project(vx, vy, vz));
        if (pts.some((p) => p.depth <= 10)) return;

        ctx.beginPath();
        ctx.moveTo(pts[0].sx, pts[0].sy);
        for (let i = 1; i < pts.length; i++) {
          ctx.lineTo(pts[i].sx, pts[i].sy);
        }
        ctx.closePath();

        if (renderMode === "wireframe") {
          ctx.fillStyle = "rgba(8, 13, 25, 0.6)";
          ctx.fill();
          ctx.strokeStyle = face.wireColor;
          ctx.lineWidth = 1.2;
          ctx.stroke();
        } else if (renderMode === "hologram") {
          ctx.fillStyle = "rgba(103, 223, 255, 0.08)";
          ctx.fill();
          ctx.strokeStyle = "#67DFFF";
          ctx.lineWidth = 1;
          ctx.shadowColor = "#67DFFF";
          ctx.shadowBlur = 8;
          ctx.stroke();
          ctx.shadowBlur = 0;
        } else {
          // Solid Mode
          if (face.water) {
            // Animated Water Reflection
            const waterGrad = ctx.createLinearGradient(
              pts[0].sx,
              pts[0].sy,
              pts[2].sx,
              pts[2].sy
            );
            const wave = Math.sin(time * 0.003) * 0.2 + 0.8;
            waterGrad.addColorStop(0, `rgba(52, 120, 246, ${0.4 * wave})`);
            waterGrad.addColorStop(1, `rgba(103, 223, 255, ${0.75 * wave})`);
            ctx.fillStyle = waterGrad;
            ctx.fill();
            ctx.strokeStyle = "rgba(103, 223, 255, 0.6)";
            ctx.lineWidth = 1.5;
            ctx.stroke();
          } else if (face.glass) {
            // Architectural Glass with Specular Reflection
            ctx.fillStyle =
              lightingMode === "twilight"
                ? "rgba(255, 180, 120, 0.32)"
                : "rgba(103, 223, 255, 0.25)";
            ctx.fill();
            ctx.strokeStyle = "#67DFFF";
            ctx.lineWidth = 1.4;
            ctx.stroke();
          } else {
            // Architectural Concrete / Solid Structure
            ctx.fillStyle = face.color;
            ctx.fill();
            ctx.strokeStyle =
              lightingMode === "midnight"
                ? "rgba(103, 223, 255, 0.25)"
                : "rgba(196, 206, 219, 0.3)";
            ctx.lineWidth = 1;
            ctx.stroke();
          }
        }
      });

      // 4. Render Floating Particles / Dust Motes
      ctx.fillStyle = "#67DFFF";
      particles.forEach((p) => {
        p.y += p.speedY;
        if (p.y > 220) p.y = -30;
        const pp = project(p.x, p.y, p.z);
        if (pp.depth > 10) {
          ctx.globalAlpha = p.alpha;
          ctx.beginPath();
          ctx.arc(pp.sx, pp.sy, p.size * pp.scale * 0.8, 0, Math.PI * 2);
          ctx.fill();
        }
      });
      ctx.globalAlpha = 1;

      // 5. Render 3D Projected Hotspots
      HOTSPOTS.forEach((spot) => {
        const pt = project(spot.x, spot.y, spot.z);
        if (pt.depth > 10) {
          const isSelected = selectedHotspot === spot.id;

          // Glowing Hotspot Ring
          ctx.beginPath();
          ctx.arc(pt.sx, pt.sy, isSelected ? 8 : 5, 0, Math.PI * 2);
          ctx.fillStyle = isSelected ? "#67DFFF" : "#3478F6";
          ctx.shadowColor = "#67DFFF";
          ctx.shadowBlur = isSelected ? 16 : 8;
          ctx.fill();
          ctx.shadowBlur = 0;

          // Outer Pulse Ring
          ctx.beginPath();
          ctx.arc(
            pt.sx,
            pt.sy,
            (isSelected ? 16 : 10) + Math.sin(time * 0.005) * 3,
            0,
            Math.PI * 2
          );
          ctx.strokeStyle = "rgba(103, 223, 255, 0.4)";
          ctx.lineWidth = 1;
          ctx.stroke();

          // Label callout line
          ctx.beginPath();
          ctx.moveTo(pt.sx, pt.sy);
          ctx.lineTo(pt.sx + 24, pt.sy - 20);
          ctx.lineTo(pt.sx + 110, pt.sy - 20);
          ctx.strokeStyle = "rgba(103, 223, 255, 0.35)";
          ctx.stroke();

          // Text label
          ctx.font = "bold 10px 'Space Grotesk', sans-serif";
          ctx.fillStyle = "#F5F7FA";
          ctx.fillText(spot.name, pt.sx + 28, pt.sy - 24);

          ctx.font = "9px 'Inter', sans-serif";
          ctx.fillStyle = "#67DFFF";
          ctx.fillText(spot.tag, pt.sx + 28, pt.sy - 10);
        }
      });

      ctx.restore();
      animId = requestAnimationFrame(render);
    };

    animId = requestAnimationFrame(render);
    return () => cancelAnimationFrame(animId);
  }, [lightingMode, renderMode, autoRotate, selectedHotspot]);

  return (
    <div className="relative h-full w-full select-none overflow-hidden">
      {/* Interactive 3D Canvas */}
      <canvas
        ref={canvasRef}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseUp}
        onWheel={handleWheel}
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
        className="h-full w-full cursor-grab active:cursor-grabbing"
      />

      {/* TOP RIGHT: 3D ENVIRONMENT LIGHTING CONTROLS */}
      <div className="absolute top-6 right-6 z-20 flex flex-col gap-3">
        {/* Environment Lighting Modes */}
        <div className="flex items-center gap-1 rounded-xl border border-white/10 bg-[#111827]/85 p-1.5 backdrop-blur-md shadow-lg">
          <button
            type="button"
            onClick={() => setLightingMode("midnight")}
            title="Evening Lighting"
            className={`flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium transition-all ${
              lightingMode === "midnight"
                ? "bg-[#3478F6] text-white shadow-xs"
                : "text-[#9AA4B2] hover:text-white hover:bg-white/5"
            }`}
          >
            <Moon className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Night</span>
          </button>

          <button
            type="button"
            onClick={() => setLightingMode("twilight")}
            title="Sunset Golden Hour"
            className={`flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium transition-all ${
              lightingMode === "twilight"
                ? "bg-[#3478F6] text-white shadow-xs"
                : "text-[#9AA4B2] hover:text-white hover:bg-white/5"
            }`}
          >
            <Sparkles className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Sunset</span>
          </button>

          <button
            type="button"
            onClick={() => setLightingMode("daylight")}
            title="Natural Sunlight"
            className={`flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium transition-all ${
              lightingMode === "daylight"
                ? "bg-[#3478F6] text-white shadow-xs"
                : "text-[#9AA4B2] hover:text-white hover:bg-white/5"
            }`}
          >
            <Sun className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Daylight</span>
          </button>
        </div>
      </div>

      {/* QUICK ARCHITECTURAL SECTION FOCUS BUTTONS */}
      <div className="absolute bottom-6 right-6 z-20 hidden lg:flex items-center gap-2">
        {HOTSPOTS.map((spot) => (
          <button
            key={spot.id}
            type="button"
            onClick={() => focusHotspot(spot)}
            className={`rounded-lg border px-3 py-1.5 font-sans text-xs backdrop-blur-md transition-all ${
              selectedHotspot === spot.id
                ? "border-[#67DFFF] bg-[#3478F6] text-white shadow-xs"
                : "border-white/10 bg-[#111827]/80 text-[#C4CEDB] hover:text-white hover:bg-[#111827] shadow-xs"
            }`}
          >
            {spot.name}
          </button>
        ))}
      </div>
    </div>
  );
}
