"use client";

import React, { useState, useEffect, useRef } from "react";
import dynamic from "next/dynamic";
import { Property, Room3DData, Floor3DData } from "@/types/property";
import {
  X,
  Compass,
  Layers,
  Eye,
  Maximize2,
  Minimize2,
  Sun,
  Sunset,
  Moon,
  RotateCcw,
  Info,
  Navigation,
  ChevronRight,
  ChevronLeft,
  MapPin,
  Sparkles,
  ArrowUpRight,
} from "lucide-react";

const HouseScene3D = dynamic(
  () =>
    import("./HouseScene3D").then((mod) => ({
      default: mod.HouseScene3D,
    })),
  {
    ssr: false,
    loading: () => (
      <div className="w-full h-full flex flex-col items-center justify-center bg-[#EDE6D6] text-[#2A2725] p-6">
        <div className="relative w-12 h-12 mb-4">
          <div className="w-12 h-12 rounded-full border-2 border-[#2A2725]/20 border-t-[#2A2725] animate-spin" />
        </div>
        <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#2A2725]">
          BRICK / SPATIAL ENGINE
        </p>
        <p className="font-serif text-xl text-[#2A2725] mt-1">
          Calibrating architectural geometry &amp; daylight...
        </p>
      </div>
    ),
  }
);

interface Property3DWalkthroughModalProps {
  property: Property;
  isOpen: boolean;
  onClose: () => void;
}

export function Property3DWalkthroughModal({
  property,
  isOpen,
  onClose,
}: Property3DWalkthroughModalProps) {
  const [mode, setMode] = useState<"exterior" | "walkthrough" | "floorplan">("walkthrough");
  const [lighting, setLighting] = useState<"daylight" | "sunset" | "night">("daylight");
  const [currentFloorId, setCurrentFloorId] = useState<string>("ground");
  const [selectedRoomId, setSelectedRoomId] = useState<string>("foyer");
  const [resetCounter, setResetCounter] = useState<number>(0);
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);
  const [showPropertyCard, setShowPropertyCard] = useState<boolean>(true);
  const [showDirectory, setShowDirectory] = useState<boolean>(true);
  const [joystickVector, setJoystickVector] = useState<{ x: number; y: number }>({ x: 0, y: 0 });

  const modalContainerRef = useRef<HTMLDivElement>(null);
  const joystickBaseRef = useRef<HTMLDivElement>(null);

  const floors: Floor3DData[] = property.model3D?.floors || [
    { id: "ground", name: "Ground Level & Garden", level: 0, height: 0 },
    { id: "first", name: "First Floor Suites", level: 1, height: 3.2 },
    { id: "rooftop", name: "Rooftop Sky Terrace", level: 2, height: 6.4 },
  ];

  const rooms: Room3DData[] = property.model3D?.rooms || [
    {
      id: "foyer",
      name: "Grand Foyer & Gallery",
      floorId: "ground",
      position: [0, 1.6, 6.2],
      rotationY: 0,
      dimensions: "16 ft × 12 ft",
      description: "Double-height entrance foyer with honed limestone flooring and timber pivot door.",
    },
    {
      id: "living",
      name: "Double-Height Living Pavilion",
      floorId: "ground",
      position: [0, 1.6, 1.6],
      rotationY: -0.45,
      dimensions: "26 ft × 18 ft",
      description: "Sun-drenched living room with full-height glazing overlooking the pool terrace.",
    },
    {
      id: "dining",
      name: "Chef's Kitchen & Dining",
      floorId: "ground",
      position: [-4.5, 1.6, 2.2],
      rotationY: 0.25,
      dimensions: "20 ft × 15 ft",
      description: "Minimalist modular kitchen with waterfall quartz island and solid oak dining.",
    },
    {
      id: "pool-deck",
      name: "Infinity Pool & Sun Terrace",
      floorId: "ground",
      position: [6.0, 1.6, 2.2],
      rotationY: 0.45,
      dimensions: "32 ft × 16 ft",
      description: "Private heated outdoor pool wrapped with composite teak sun decking.",
    },
    {
      id: "master-suite",
      name: "Primary Master Suite",
      floorId: "first",
      position: [0.4, 4.9, 1.4],
      rotationY: 0.05,
      dimensions: "24 ft × 18 ft",
      description: "Primary bedroom suite featuring a platform bed, warm cove lighting, and balcony.",
    },
    {
      id: "ensuite-bath",
      name: "Spa-Inspired Ensuite Bath",
      floorId: "first",
      position: [4.8, 4.9, 2.4],
      rotationY: -0.25,
      dimensions: "14 ft × 11 ft",
      description: "Freestanding soaking bathtub, dual rain showers, and floating vanity mirror.",
    },
    {
      id: "bedroom-2",
      name: "Executive Guest Suite",
      floorId: "first",
      position: [-5.0, 4.9, 2.4],
      rotationY: 0.1,
      dimensions: "18 ft × 14 ft",
      description: "Private secondary suite with built-in walnut study workstation.",
    },
    {
      id: "terrace",
      name: "Rooftop Sky Gazebo & Lounge",
      floorId: "rooftop",
      position: [0, 8.3, 4.6],
      rotationY: 0,
      dimensions: "36 ft × 24 ft",
      description: "Panoramic rooftop deck with louvered architectural pergola and fire table.",
    },
  ];

  const currentRoomIndex = Math.max(
    0,
    rooms.findIndex((r) => r.id === selectedRoomId)
  );
  const currentRoom = rooms[currentRoomIndex] || rooms[0];

  const handleSelectRoom = (roomId: string) => {
    const target = rooms.find((r) => r.id === roomId);
    if (target) {
      setSelectedRoomId(roomId);
      setCurrentFloorId(target.floorId);
      if (mode !== "walkthrough") {
        setMode("walkthrough");
      }
      setResetCounter((c) => c + 1);
    }
  };

  const handleStepRoom = (direction: -1 | 1) => {
    const nextIdx = (currentRoomIndex + direction + rooms.length) % rooms.length;
    handleSelectRoom(rooms[nextIdx].id);
  };

  const handleSelectFloor = (floorId: string) => {
    setCurrentFloorId(floorId);
    const firstRoomOnFloor = rooms.find((r) => r.floorId === floorId);
    if (firstRoomOnFloor) {
      setSelectedRoomId(firstRoomOnFloor.id);
    }
    setResetCounter((c) => c + 1);
  };

  const handleResetCamera = () => {
    setResetCounter((c) => c + 1);
  };

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      modalContainerRef.current?.requestFullscreen?.();
      setIsFullscreen(true);
    } else {
      document.exitFullscreen?.();
      setIsFullscreen(false);
    }
  };

  useEffect(() => {
    const handleFullscreenChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };
    document.addEventListener("fullscreenchange", handleFullscreenChange);
    return () => document.removeEventListener("fullscreenchange", handleFullscreenChange);
  }, []);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && isOpen) {
        onClose();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  const handleTouchMove = (e: React.TouchEvent<HTMLDivElement>) => {
    if (!joystickBaseRef.current) return;
    const touch = e.touches[0];
    const rect = joystickBaseRef.current.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;

    const maxRadius = rect.width / 2;
    let dx = touch.clientX - centerX;
    let dy = touch.clientY - centerY;

    const dist = Math.sqrt(dx * dx + dy * dy);
    if (dist > maxRadius) {
      dx = (dx / dist) * maxRadius;
      dy = (dy / dist) * maxRadius;
    }

    setJoystickVector({
      x: dx / maxRadius,
      y: dy / maxRadius,
    });
  };

  const handleTouchEnd = () => {
    setJoystickVector({ x: 0, y: 0 });
  };

  if (!isOpen) return null;

  return (
    <div
      ref={modalContainerRef}
      className="fixed inset-0 z-[9999] bg-[#EDE6D6] text-[#2A2725] font-sans flex flex-col overflow-hidden select-none"
    >
      {/* ==================== TOP ARCHITECTURAL STUDIO BAR ==================== */}
      <header className="h-16 px-4 sm:px-6 bg-[#F5F1E8]/95 backdrop-blur-md border-b border-[#2A2725]/15 flex items-center justify-between z-30 shrink-0">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-9 h-9 rounded-full bg-[#2A2725] text-[#EDE6D6] flex items-center justify-center shrink-0">
            <Compass className="w-4 h-4" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-semibold tracking-[0.18em] uppercase text-[#2A2725]/65">
                BRICK / SPATIAL WALKTHROUGH
              </span>
              <span className="hidden sm:inline-block text-[10px] font-mono text-[#2A2725]/50 border border-[#2A2725]/15 rounded-full px-2 py-0.5">
                {property.code}
              </span>
            </div>
            <h2 className="font-serif text-lg sm:text-xl text-[#2A2725] truncate max-w-md leading-tight">
              {property.title}
            </h2>
          </div>
        </div>

        {/* Center View Mode Switcher */}
        <div className="hidden md:flex items-center bg-[#EDE6D6] p-1 rounded-full border border-[#2A2725]/15">
          <button
            onClick={() => setMode("exterior")}
            className={`flex items-center gap-1.5 px-4 py-1.5 rounded-full text-[11px] font-semibold uppercase tracking-[0.12em] transition ${
              mode === "exterior"
                ? "bg-[#2A2725] text-[#EDE6D6]"
                : "text-[#2A2725]/70 hover:text-[#2A2725]"
            }`}
          >
            <Eye className="w-3.5 h-3.5" />
            <span>Exterior</span>
          </button>
          <button
            onClick={() => setMode("walkthrough")}
            className={`flex items-center gap-1.5 px-4 py-1.5 rounded-full text-[11px] font-semibold uppercase tracking-[0.12em] transition ${
              mode === "walkthrough"
                ? "bg-[#2A2725] text-[#EDE6D6]"
                : "text-[#2A2725]/70 hover:text-[#2A2725]"
            }`}
          >
            <Navigation className="w-3.5 h-3.5" />
            <span>Interior</span>
          </button>
          <button
            onClick={() => setMode("floorplan")}
            className={`flex items-center gap-1.5 px-4 py-1.5 rounded-full text-[11px] font-semibold uppercase tracking-[0.12em] transition ${
              mode === "floorplan"
                ? "bg-[#2A2725] text-[#EDE6D6]"
                : "text-[#2A2725]/70 hover:text-[#2A2725]"
            }`}
          >
            <Layers className="w-3.5 h-3.5" />
            <span>Floor Plan</span>
          </button>
        </div>

        {/* Right Controls */}
        <div className="flex items-center gap-2">
          {/* Daylight / Sunset / Night Switcher */}
          <div className="flex items-center bg-[#EDE6D6] rounded-full p-1 border border-[#2A2725]/15">
            <button
              onClick={() => setLighting("daylight")}
              title="Morning Daylight"
              className={`p-1.5 rounded-full transition ${
                lighting === "daylight"
                  ? "bg-[#2A2725] text-[#EDE6D6]"
                  : "text-[#2A2725]/65 hover:text-[#2A2725]"
              }`}
            >
              <Sun className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => setLighting("sunset")}
              title="Golden Hour"
              className={`p-1.5 rounded-full transition ${
                lighting === "sunset"
                  ? "bg-[#B5653B] text-white"
                  : "text-[#2A2725]/65 hover:text-[#2A2725]"
              }`}
            >
              <Sunset className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => setLighting("night")}
              title="Evening Illumination"
              className={`p-1.5 rounded-full transition ${
                lighting === "night"
                  ? "bg-[#2A2725] text-[#EDE6D6]"
                  : "text-[#2A2725]/65 hover:text-[#2A2725]"
              }`}
            >
              <Moon className="w-3.5 h-3.5" />
            </button>
          </div>

          <button
            onClick={toggleFullscreen}
            title={isFullscreen ? "Exit Fullscreen" : "Enter Fullscreen"}
            className="p-2 rounded-full bg-[#EDE6D6] hover:bg-[#2A2725] text-[#2A2725] hover:text-[#EDE6D6] border border-[#2A2725]/15 transition"
          >
            {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
          </button>

          <button
            onClick={onClose}
            title="Exit Walkthrough (ESC)"
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-[#2A2725] text-[#EDE6D6] hover:opacity-90 text-[11px] font-semibold uppercase tracking-[0.12em] transition"
          >
            <X className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Close</span>
          </button>
        </div>
      </header>

      {/* ==================== 3D VIEWPORT ==================== */}
      <div className="relative flex-1 w-full h-full overflow-hidden">
        <HouseScene3D
          mode={mode}
          lightingPreset={lighting}
          currentFloor={currentFloorId as "ground" | "first" | "rooftop"}
          rooms={rooms}
          currentRoom={currentRoom}
          onRoomChange={handleSelectRoom}
          resetCounter={resetCounter}
          joystickVector={joystickVector}
        />

        {/* Mobile View Mode Switcher */}
        <div className="md:hidden absolute top-3 left-3 right-3 z-20 flex items-center bg-[#F5F1E8]/95 backdrop-blur-md p-1 rounded-full border border-[#2A2725]/15 shadow-sm">
          {(["exterior", "walkthrough", "floorplan"] as const).map((m) => (
            <button
              key={m}
              onClick={() => setMode(m)}
              className={`flex-1 py-1.5 rounded-full text-[10px] font-semibold uppercase tracking-[0.12em] text-center transition ${
                mode === m ? "bg-[#2A2725] text-[#EDE6D6]" : "text-[#2A2725]/70"
              }`}
            >
              {m === "walkthrough" ? "Interior" : m === "floorplan" ? "Plan" : "Exterior"}
            </button>
          ))}
        </div>

        {/* ==================== LEFT FLOATING DIRECTORY PANEL ==================== */}
        {showDirectory ? (
          <div className="absolute top-16 md:top-5 left-4 z-20 w-64 sm:w-72 max-h-[calc(100%-96px)] flex flex-col bg-[#F5F1E8]/92 backdrop-blur-md rounded-[22px] border border-[#2A2725]/15 shadow-xl p-4 text-xs overflow-hidden pointer-events-auto">
            <div className="flex items-center justify-between mb-3">
              <span className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#2A2725]/60">
                Architectural Levels
              </span>
              <button
                onClick={() => setShowDirectory(false)}
                className="text-[#2A2725]/50 hover:text-[#2A2725] transition"
                title="Collapse Directory"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* Floor Selector */}
            <div className="grid grid-cols-3 gap-1 bg-[#EDE6D6] p-1 rounded-full border border-[#2A2725]/15 mb-4">
              {floors.map((floor) => (
                <button
                  key={floor.id}
                  onClick={() => handleSelectFloor(floor.id)}
                  className={`py-1.5 px-2 rounded-full text-[10px] font-semibold uppercase tracking-[0.08em] transition ${
                    currentFloorId === floor.id
                      ? "bg-[#2A2725] text-[#EDE6D6]"
                      : "text-[#2A2725]/70 hover:text-[#2A2725]"
                  }`}
                >
                  {floor.name.split(" ")[0]}
                </button>
              ))}
            </div>

            {/* Room Directory List */}
            <span className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#2A2725]/60 block mb-2">
              Spaces ({rooms.filter((r) => r.floorId === currentFloorId).length})
            </span>
            <div className="space-y-1.5 overflow-y-auto pr-1 max-h-52">
              {rooms
                .filter((r) => r.floorId === currentFloorId)
                .map((room) => {
                  const isActive = room.id === selectedRoomId;
                  return (
                    <button
                      key={room.id}
                      onClick={() => handleSelectRoom(room.id)}
                      className={`w-full flex items-center justify-between px-3 py-2.5 rounded-2xl text-left transition ${
                        isActive
                          ? "bg-[#2A2725] text-[#EDE6D6]"
                          : "bg-[#EDE6D6]/60 hover:bg-[#EDE6D6] text-[#2A2725] border border-[#2A2725]/10"
                      }`}
                    >
                      <div className="truncate mr-2">
                        <p className="truncate text-xs font-semibold">{room.name}</p>
                        {room.dimensions && (
                          <p
                            className={`text-[10px] mt-0.5 ${
                              isActive ? "text-[#EDE6D6]/70" : "text-[#2A2725]/55"
                            }`}
                          >
                            {room.dimensions}
                          </p>
                        )}
                      </div>
                      <ChevronRight
                        className={`w-3.5 h-3.5 shrink-0 ${
                          isActive ? "text-[#EDE6D6]" : "text-[#2A2725]/45"
                        }`}
                      />
                    </button>
                  );
                })}
            </div>

            {/* Active Room Editorial Note + Prev/Next Guided Stepper */}
            {currentRoom && (
              <div className="mt-3 pt-3 border-t border-[#2A2725]/15">
                <div className="flex items-center justify-between mb-1">
                  <span className="inline-flex items-center gap-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-[#B5653B]">
                    <Sparkles className="w-3 h-3" />
                    Active Space
                  </span>
                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => handleStepRoom(-1)}
                      title="Previous Space"
                      className="w-6 h-6 rounded-full border border-[#2A2725]/20 flex items-center justify-center hover:bg-[#2A2725] hover:text-[#EDE6D6] transition"
                    >
                      <ChevronLeft className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => handleStepRoom(1)}
                      title="Next Space"
                      className="w-6 h-6 rounded-full border border-[#2A2725]/20 flex items-center justify-center hover:bg-[#2A2725] hover:text-[#EDE6D6] transition"
                    >
                      <ChevronRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
                <p className="font-serif text-base text-[#2A2725] leading-snug">
                  {currentRoom.name}
                </p>
                <p className="text-[11px] text-[#2A2725]/70 line-clamp-2 leading-relaxed mt-1">
                  {currentRoom.description}
                </p>
              </div>
            )}
          </div>
        ) : (
          <button
            onClick={() => setShowDirectory(true)}
            className="absolute top-16 md:top-5 left-4 z-20 inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-[#F5F1E8]/95 backdrop-blur-md border border-[#2A2725]/15 text-[#2A2725] text-[11px] font-semibold uppercase tracking-[0.14em] shadow-lg hover:bg-[#2A2725] hover:text-[#EDE6D6] transition"
          >
            <Layers className="w-3.5 h-3.5" />
            <span>Spaces</span>
          </button>
        )}

        {/* ==================== BOTTOM FLOATING CONTROL BAR ==================== */}
        <div className="hidden lg:flex absolute bottom-5 left-1/2 -translate-x-1/2 z-20 items-center gap-5 bg-[#2A2725]/90 backdrop-blur-md px-5 py-2.5 rounded-full border border-[#EDE6D6]/15 shadow-2xl text-xs text-[#F5F1E8]">
          {mode === "walkthrough" ? (
            <>
              <div className="flex items-center gap-2">
                <span className="px-2 py-0.5 rounded-full bg-[#EDE6D6]/15 font-mono text-[10px] font-semibold text-[#EDE6D6]">
                  DRAG
                </span>
                <span className="text-[#EDE6D6]/85">Look Around</span>
              </div>
              <div className="h-3 w-px bg-[#EDE6D6]/20" />
              <div className="flex items-center gap-2">
                <span className="px-2 py-0.5 rounded-full bg-[#EDE6D6]/15 font-mono text-[10px] font-semibold text-[#EDE6D6]">
                  W A S D
                </span>
                <span className="text-[#EDE6D6]/85">Walk &amp; Shift Sprint</span>
              </div>
              <div className="h-3 w-px bg-[#EDE6D6]/20" />
              <span className="text-[#EDE6D6]/75">Click floor waypoints to glide</span>
            </>
          ) : mode === "exterior" ? (
            <span className="text-[#EDE6D6]/85">
              Drag to Orbit &middot; Scroll to Zoom &middot; Right-Drag to Pan
            </span>
          ) : (
            <span className="text-[#EDE6D6]/85">
              Drag to Pan Floor Plan &middot; Scroll to Zoom &middot; Click Waypoints to Enter
            </span>
          )}
          <div className="h-3 w-px bg-[#EDE6D6]/20" />
          <button
            onClick={handleResetCamera}
            className="flex items-center gap-1.5 text-[#EDE6D6] hover:text-white font-semibold uppercase tracking-[0.12em] text-[10px] transition"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset View</span>
          </button>
        </div>

        {/* ==================== RIGHT PROPERTY DOSSIER CARD ==================== */}
        {showPropertyCard ? (
          <div className="hidden sm:block absolute top-16 md:top-5 right-4 z-20 w-64 sm:w-72 bg-[#F5F1E8]/92 backdrop-blur-md rounded-[22px] border border-[#2A2725]/15 shadow-xl p-4 text-xs pointer-events-auto">
            <div className="flex items-center justify-between mb-2">
              <span className="px-2.5 py-0.5 rounded-full bg-[#2A2725] text-[#EDE6D6] font-semibold text-[10px] uppercase tracking-[0.14em]">
                {property.purpose === "Rent" ? "For Rent" : "For Sale"}
              </span>
              <button
                onClick={() => setShowPropertyCard(false)}
                className="text-[#2A2725]/50 hover:text-[#2A2725] transition"
                title="Hide Dossier"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>

            <p className="font-serif text-2xl text-[#2A2725] mb-1">
              ₹
              {property.purpose === "Rent"
                ? `${property.price.toLocaleString("en-IN")}/mo`
                : property.price >= 10000000
                ? `${(property.price / 10000000).toFixed(2)} Cr`
                : `${(property.price / 100000).toFixed(2)} L`}
            </p>

            <div className="flex items-center gap-1.5 text-[#2A2725]/65 mb-3">
              <MapPin className="w-3.5 h-3.5 shrink-0" />
              <span className="truncate">{property.location}</span>
            </div>

            <div className="grid grid-cols-3 gap-2 py-2.5 border-y border-[#2A2725]/15 text-center mb-3">
              <div>
                <p className="text-[9px] font-semibold uppercase tracking-[0.14em] text-[#2A2725]/55">
                  Layout
                </p>
                <p className="font-semibold text-[#2A2725] mt-0.5">{property.beds} BHK</p>
              </div>
              <div>
                <p className="text-[9px] font-semibold uppercase tracking-[0.14em] text-[#2A2725]/55">
                  Baths
                </p>
                <p className="font-semibold text-[#2A2725] mt-0.5">{property.baths}</p>
              </div>
              <div>
                <p className="text-[9px] font-semibold uppercase tracking-[0.14em] text-[#2A2725]/55">
                  Area
                </p>
                <p className="font-semibold text-[#2A2725] mt-0.5">{property.areaSqFt} sq.ft</p>
              </div>
            </div>

            <a
              href="#contact-advisor"
              onClick={onClose}
              className="w-full py-2.5 rounded-full bg-[#2A2725] hover:opacity-90 text-[#EDE6D6] font-semibold text-center flex items-center justify-center gap-1.5 transition uppercase tracking-[0.14em] text-[10px]"
            >
              <span>Inquire About Property</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </a>
          </div>
        ) : (
          <button
            onClick={() => setShowPropertyCard(true)}
            className="hidden sm:flex absolute top-5 right-4 z-20 p-2.5 rounded-full bg-[#F5F1E8]/95 backdrop-blur-md border border-[#2A2725]/15 text-[#2A2725] shadow-lg hover:bg-[#2A2725] hover:text-[#EDE6D6] transition"
            title="Show Property Details"
          >
            <Info className="w-4 h-4" />
          </button>
        )}

        {/* ==================== MOBILE VIRTUAL JOYSTICK ==================== */}
        {mode === "walkthrough" && (
          <div className="lg:hidden absolute bottom-6 left-6 z-20">
            <div
              ref={joystickBaseRef}
              onTouchMove={handleTouchMove}
              onTouchEnd={handleTouchEnd}
              className="w-24 h-24 rounded-full bg-[#F5F1E8]/85 backdrop-blur-md border border-[#2A2725]/25 relative flex items-center justify-center touch-none shadow-lg"
            >
              <div
                className="w-10 h-10 rounded-full bg-[#2A2725] shadow-md absolute"
                style={{
                  transform: `translate(${joystickVector.x * 28}px, ${joystickVector.y * 28}px)`,
                }}
              />
            </div>
            <span className="block text-center text-[9px] text-[#2A2725] mt-1 font-semibold uppercase tracking-[0.14em] bg-[#F5F1E8]/80 rounded-full px-2 py-0.5">
              Drag to Walk
            </span>
          </div>
        )}
      </div>
    </div>
  );
}
