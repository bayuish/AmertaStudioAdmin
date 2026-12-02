import React, { useState, useRef, useCallback, useEffect } from 'react';
import {
  MapPin,
  RotateCcw,
  Plus,
  Minus,
  Minimize2,
  Maximize2
} from 'lucide-react';

interface BoothLocationCardProps {
  className?: string;
  isMinimized?: boolean;
  onToggleMinimize?: () => void;
  onPopOut?: () => void;
  isPopOut?: boolean;
}

export const BoothLocationCard: React.FC<BoothLocationCardProps> = ({
  className = '',
  isMinimized: controlledMinimized,
  onToggleMinimize,
  onPopOut,
  isPopOut = false,
}) => {
  const [internalMinimized, setInternalMinimized] = useState(false);
  const isMinimized = controlledMinimized !== undefined ? controlledMinimized : internalMinimized;

  const [isExpanded, setIsExpanded] = useState(false);
  const [activeTooltip, setActiveTooltip] = useState<string | null>(null);

  // Interactive Pan & Zoom State (100% React Vector Map, Zero External API / Zero Tile Servers)
  const [zoom, setZoom] = useState<number>(1);
  const [pan, setPan] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState<boolean>(false);
  const dragStartRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });
  const panStartRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });

  const toggleMinimize = () => {
    if (onToggleMinimize) {
      onToggleMinimize();
    } else {
      setInternalMinimized((prev) => !prev);
    }
  };

  const handleZoomIn = () => {
    setZoom((z) => Math.min(2.2, Number((z + 0.25).toFixed(2))));
  };

  const handleZoomOut = () => {
    setZoom((z) => Math.max(0.75, Number((z - 0.25).toFixed(2))));
  };

  const handleRecenter = () => {
    setZoom(1);
    setPan({ x: 0, y: 0 });
    setActiveTooltip('Pusat peta dikembalikan ke Jl. Pahlawan No. 12');
    setTimeout(() => setActiveTooltip(null), 2500);
  };

  // Drag-to-Pan Handlers
  const handleMouseDown = (e: React.MouseEvent) => {
    setIsDragging(true);
    dragStartRef.current = { x: e.clientX, y: e.clientY };
    panStartRef.current = { ...pan };
  };

  const handleMouseMove = useCallback(
    (e: MouseEvent) => {
      if (!isDragging) return;
      const dx = e.clientX - dragStartRef.current.x;
      const dy = e.clientY - dragStartRef.current.y;
      setPan({
        x: Math.max(-120, Math.min(120, panStartRef.current.x + dx)),
        y: Math.max(-90, Math.min(90, panStartRef.current.y + dy)),
      });
    },
    [isDragging]
  );

  const handleMouseUp = useCallback(() => {
    setIsDragging(false);
  }, []);

  useEffect(() => {
    if (isDragging) {
      window.addEventListener('mousemove', handleMouseMove);
      window.addEventListener('mouseup', handleMouseUp);
      return () => {
        window.removeEventListener('mousemove', handleMouseMove);
        window.removeEventListener('mouseup', handleMouseUp);
      };
    }
  }, [isDragging, handleMouseMove, handleMouseUp]);

  // Minimized Floating Pill View
  if (isMinimized) {
    return (
      <button
        type="button"
        onClick={toggleMinimize}
        className={`px-3.5 py-2 rounded-2xl bg-[#1F1815]/95 backdrop-blur-md border border-[#8C5E28] hover:border-[#E5A93C] text-[#FAF7F2] shadow-2xl flex items-center gap-2.5 transition-all duration-300 hover:scale-105 active:scale-95 text-xs font-mono group cursor-pointer ${className}`}
        title="Buka Kartu Lokasi Photo Booth"
      >
        <span className="relative flex items-center justify-center">
          <span className="w-4 h-4 rounded-full bg-[#E5A93C]/25 animate-ping absolute" />
          <MapPin className="w-4 h-4 text-[#E5A93C] fill-[#E5A93C]/30 relative z-10" />
        </span>
        <div className="text-left">
          <span className="font-serif font-bold text-[#FAF7F2] block text-[11px] group-hover:text-[#E5A93C] transition-colors">
            Lokasi Photo Booth
          </span>
          <span className="text-[9px] text-[#A89B8C] block">Madiun • Online</span>
        </div>
        <span className="w-2 h-2 rounded-full bg-[#22C55E] animate-pulse ml-1" />
      </button>
    );
  }

  return (
    <div
      className={`transition-all duration-300 ${
        isExpanded ? 'w-[420px] max-w-[94vw]' : 'w-full'
      } ${className}`}
    >
      {/* Outer Card Matching Amerta Studio Heritage Reference Design */}
      <div className="bg-[#1F1815]/95 backdrop-blur-md rounded-2xl border border-[#4E3C34] hover:border-[#C5832B]/90 hover:shadow-[0_22px_45px_rgba(0,0,0,0.9),0_0_20px_rgba(197,131,43,0.18)] p-3.5 xl:p-4 shadow-2xl space-y-2.5 text-xs font-mono transition-all duration-300 group">
        {/* ========================================================================= */}
        {/* CARD HEADER: Lokasi Photo Booth + Titik Lokasi Booth + Online Pill Badge   */}
        {/* ========================================================================= */}
        <div className="flex items-center justify-between border-b border-[#3E3029] pb-2">
          {/* Left: Indicator Dot & Titles */}
          <div className="flex items-center gap-2.5">
            <div className="relative flex items-center justify-center">
              <span className="w-5 h-5 rounded-full bg-[#E5A93C]/25 animate-ping absolute" />
              <span className="w-3.5 h-3.5 rounded-full bg-[#E5A93C] border-2 border-[#FAF7F2] shadow-xs group-hover:scale-110 transition-transform" />
            </div>
            <div>
              <h3 className="text-sm font-serif font-bold text-[#FAF7F2] tracking-wide group-hover:text-[#E5C388] transition-colors leading-tight">
                Lokasi Photo Booth
              </h3>
              <p className="text-[10px] text-[#B3A694]">Titik Lokasi Booth</p>
            </div>
          </div>

          {/* Right: Online Status Pill Badge & Action Controls */}
          <div className="flex items-center gap-1.5">
            <span className="text-[10px] font-mono px-2.5 py-0.5 rounded-full bg-[#183323] border border-[#2E5E41] text-[#A8D5BA] font-bold flex items-center gap-1.5 shadow-xs">
              <span className="w-1.5 h-1.5 rounded-full bg-[#22C55E] animate-pulse" />
              <span>Online</span>
            </span>

            {/* Quick Card Controls */}
            {onPopOut && (
              <button
                type="button"
                onClick={onPopOut}
                className={`p-1 rounded-md transition cursor-pointer ${
                  isPopOut
                    ? 'text-[#E5A93C] bg-[#552E22]'
                    : 'text-[#A89B8C] hover:text-[#FAF7F2] hover:bg-[#2A201C]'
                }`}
                title={isPopOut ? 'Kembalikan ke Dock' : 'Buka Pop-out Mengambang'}
              >
                <Maximize2 className="w-3 h-3" />
              </button>
            )}

            <button
              type="button"
              onClick={() => setIsExpanded(!isExpanded)}
              className="p-1 rounded-md text-[#A89B8C] hover:text-[#FAF7F2] hover:bg-[#2A201C] transition cursor-pointer"
              title={isExpanded ? 'Kecilkan Kartu' : 'Perlebar Kartu'}
            >
              {isExpanded ? <Minimize2 className="w-3 h-3" /> : <Maximize2 className="w-3 h-3" />}
            </button>
            <button
              type="button"
              onClick={toggleMinimize}
              className="p-1 rounded-md text-[#A89B8C] hover:text-[#FAF7F2] hover:bg-[#2A201C] transition cursor-pointer"
              title="Sembunyikan / Minimalkan"
            >
              <Minus className="w-3 h-3" />
            </button>
          </div>
        </div>

        {/* ========================================================================= */}
        {/* MAP CONTAINER: 100% React Vector Street Map of Madiun (Zero API Key)      */}
        {/* ========================================================================= */}
        <div
          className="relative rounded-xl overflow-hidden border border-[#483730] h-[190px] xl:h-[205px] bg-[#14100E] shadow-inner select-none cursor-grab active:cursor-grabbing group/map"
          onMouseDown={handleMouseDown}
        >
          {/* Vector Dark Street Grid Map (Madiun City Network) */}
          <div
            className="absolute inset-0 w-full h-full transition-transform duration-75"
            style={{
              transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})`,
              transformOrigin: 'center center',
            }}
          >
            <svg
              className="w-full h-full"
              viewBox="0 0 400 240"
              preserveAspectRatio="xMidYMid slice"
              xmlns="http://www.w3.org/2000/svg"
            >
              <defs>
                {/* Dark City Blocks Pattern */}
                <radialGradient id="mapVignette" cx="50%" cy="50%" r="70%">
                  <stop offset="0%" stopColor="#1C1613" />
                  <stop offset="70%" stopColor="#14100E" />
                  <stop offset="100%" stopColor="#0D0A09" />
                </radialGradient>

                {/* Golden Street Glow */}
                <filter id="roadGlow" x="-20%" y="-20%" width="140%" height="140%">
                  <feGaussianBlur stdDeviation="1" result="blur" />
                  <feMerge>
                    <feMergeNode in="blur" />
                    <feMergeNode in="SourceGraphic" />
                  </feMerge>
                </filter>
              </defs>

              {/* Base Background */}
              <rect width="400" height="240" fill="url(#mapVignette)" />

              {/* City Urban Parcels / Blocks */}
              <g fill="#1A1412" stroke="#2B211C" strokeWidth="0.8" opacity="0.8">
                {/* Top-Left Blocks (Stasiun Zone) */}
                <rect x="25" y="15" width="45" height="35" rx="3" />
                <rect x="75" y="15" width="55" height="30" rx="3" />
                <rect x="30" y="55" width="60" height="40" rx="3" />
                <rect x="95" y="50" width="45" height="35" rx="3" />

                {/* Top-Right Blocks */}
                <rect x="220" y="15" width="65" height="35" rx="3" />
                <rect x="290" y="15" width="70" height="30" rx="3" />
                <rect x="235" y="55" width="50" height="40" rx="3" />
                <rect x="290" y="50" width="65" height="35" rx="3" />

                {/* Center Corridor (Jl. Pahlawan Surrounding Blocks) */}
                <rect x="85" y="100" width="50" height="45" rx="3" />
                <rect x="140" y="95" width="30" height="35" rx="3" />
                <rect x="230" y="100" width="45" height="40" rx="3" />
                <rect x="280" y="95" width="55" height="45" rx="3" />

                {/* Bottom-Left Blocks */}
                <rect x="35" y="155" width="60" height="45" rx="3" />
                <rect x="100" y="150" width="45" height="40" rx="3" />
                <rect x="40" y="205" width="70" height="25" rx="3" />

                {/* Bottom-Right Blocks (Alun-Alun Zone) */}
                <rect x="225" y="150" width="55" height="40" rx="3" />
                <rect x="285" y="145" width="75" height="45" rx="3" />
                <rect x="240" y="195" width="60" height="35" rx="3" />
                <rect x="305" y="195" width="60" height="35" rx="3" />
              </g>

              {/* Secondary Street Grid (Thin Bronze Lines) */}
              <g stroke="#3A2C23" strokeWidth="1.2" opacity="0.65">
                <line x1="10" y1="50" x2="390" y2="50" />
                <line x1="10" y1="95" x2="390" y2="95" />
                <line x1="10" y1="145" x2="390" y2="145" />
                <line x1="10" y1="190" x2="390" y2="190" />

                <line x1="75" y1="10" x2="75" y2="230" />
                <line x1="145" y1="10" x2="145" y2="230" />
                <line x1="225" y1="10" x2="225" y2="230" />
                <line x1="285" y1="10" x2="285" y2="230" />
                <line x1="355" y1="10" x2="355" y2="230" />
              </g>

              {/* Diagonal Connector Roads (Madiun Street Grid Network) */}
              <g stroke="#554034" strokeWidth="1.8" opacity="0.75">
                <path d="M 30 180 L 175 125 L 360 115" fill="none" />
                <path d="M 60 40 L 195 110 L 330 210" fill="none" />
              </g>

              {/* =================================================================== */}
              {/* MAIN ARTERY: JL. PAHLAWAN (RUNNING ACROSS THE CENTER)               */}
              {/* =================================================================== */}
              {/* Outer Golden Street Glow */}
              <line
                x1="80"
                y1="30"
                x2="310"
                y2="210"
                stroke="#C5832B"
                strokeWidth="5"
                strokeOpacity="0.3"
                filter="url(#roadGlow)"
              />
              {/* Main Street Road Bed */}
              <line
                x1="80"
                y1="30"
                x2="310"
                y2="210"
                stroke="#704A26"
                strokeWidth="3.8"
                strokeLinecap="round"
              />
              {/* Center Road Core */}
              <line
                x1="80"
                y1="30"
                x2="310"
                y2="210"
                stroke="#E5A93C"
                strokeWidth="1.6"
                strokeLinecap="round"
                strokeOpacity="0.8"
              />

              {/* Cross Main Avenue: Jl. Kompol Sunaryo / Jl. Jawa */}
              <line
                x1="40"
                y1="110"
                x2="360"
                y2="130"
                stroke="#66462C"
                strokeWidth="3"
                strokeLinecap="round"
              />
              <line
                x1="40"
                y1="110"
                x2="360"
                y2="130"
                stroke="#C5832B"
                strokeWidth="1"
                strokeOpacity="0.6"
              />

              {/* Subtle Street Names Embedded in Map */}
              <text
                x="145"
                y="80"
                fill="#8C7765"
                fontSize="6"
                fontFamily="monospace"
                transform="rotate(38 145 80)"
                opacity="0.8"
              >
                Jl. Pahlawan
              </text>
              <text
                x="240"
                y="155"
                fill="#8C7765"
                fontSize="6"
                fontFamily="monospace"
                transform="rotate(38 240 155)"
                opacity="0.8"
              >
                Jl. Pahlawan
              </text>
            </svg>

            {/* =================================================================== */}
            {/* OVERLAYS: STASIUN MADIUN (MID-LEFT)                                 */}
            {/* =================================================================== */}
            <div
              className="absolute top-[38%] left-[16%] -translate-x-1/2 -translate-y-1/2 cursor-pointer transition-transform hover:scale-105 active:scale-95"
              onClick={(e) => {
                e.stopPropagation();
                setActiveTooltip('Stasiun Kereta Api Madiun (~850m ke Bilik)');
              }}
            >
              <div className="flex items-center gap-1.5 px-2 py-1 rounded-md bg-[#161210]/90 border border-[#8C5E28]/60 shadow-md backdrop-blur-xs select-none">
                <svg
                  className="w-3.5 h-3.5 text-[#E5C388] shrink-0"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <rect width="16" height="16" x="4" y="3" rx="2" />
                  <path d="M4 11h16" />
                  <path d="M12 3v8" />
                  <path d="m8 19-2 3" />
                  <path d="m18 22-2-3" />
                  <circle cx="8" cy="15" r="1" />
                  <circle cx="16" cy="15" r="1" />
                </svg>
                <div className="text-left leading-tight">
                  <span className="block text-[9px] font-bold text-[#FAF7F2] font-mono">Stasiun</span>
                  <span className="block text-[8px] text-[#C5B39E] font-mono">Madiun</span>
                </div>
              </div>
            </div>

            {/* =================================================================== */}
            {/* OVERLAYS: ALUN-ALUN MADIUN (BOTTOM-RIGHT)                           */}
            {/* =================================================================== */}
            <div
              className="absolute top-[72%] left-[78%] -translate-x-1/2 -translate-y-1/2 cursor-pointer transition-transform hover:scale-105 active:scale-95"
              onClick={(e) => {
                e.stopPropagation();
                setActiveTooltip('Alun-Alun Kota Madiun (~600m ke Bilik)');
              }}
            >
              <div className="flex items-center gap-1.5 px-2 py-1 rounded-md bg-[#161210]/90 border border-[#2E5E41]/70 shadow-md backdrop-blur-xs select-none">
                <svg
                  className="w-3.5 h-3.5 text-[#86EFAC] shrink-0"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M10 10v.2A3 3 0 0 1 8.9 16H5a3 3 0 0 1-1-5.8V10a3 3 0 0 1 6 0Z" />
                  <path d="M7 16v6" />
                  <path d="M13 19v3" />
                  <path d="M12 19h8.3a1 1 0 0 0 .7-1.7L18 14h.3a1 1 0 0 0 .7-1.7L16 9h.2a1 1 0 0 0 .8-1.7l-3.3-4.6a1 1 0 0 0-1.4 0L9 7.3" />
                </svg>
                <div className="text-left leading-tight">
                  <span className="block text-[9px] font-bold text-[#FAF7F2] font-mono">Alun-Alun</span>
                  <span className="block text-[8px] text-[#C5B39E] font-mono">Madiun</span>
                </div>
              </div>
            </div>

            {/* =================================================================== */}
            {/* CENTER POINT: AMERTA STUDIO BOOTH WITH ANIMATED RADAR PULSE WAVES   */}
            {/* =================================================================== */}
            <div
              className="absolute top-[49%] left-[51%] -translate-x-1/2 -translate-y-[85%] cursor-pointer group/pin"
              onClick={(e) => {
                e.stopPropagation();
                setActiveTooltip('Amerta Studio Booth • Jl. Pahlawan No. 12 (Live GPS Online)');
              }}
            >
              {/* Concentric Pulse Radar Rings */}
              <div className="absolute w-28 h-14 rounded-[50%] border border-[#E5A93C]/40 animate-ping -translate-x-1/2 -translate-y-1/2 left-1/2 top-[80%] pointer-events-none" />
              <div className="absolute w-20 h-10 rounded-[50%] border border-[#E5A93C]/60 -translate-x-1/2 -translate-y-1/2 left-1/2 top-[80%] pointer-events-none" />
              <div className="absolute w-12 h-6 rounded-[50%] bg-[#C5832B]/35 blur-xs -translate-x-1/2 -translate-y-1/2 left-1/2 top-[80%] pointer-events-none" />

              {/* Glowing Amber Teardrop Location Pin */}
              <div className="relative z-10 transition-transform duration-300 group-hover/pin:scale-115 drop-shadow-[0_8px_16px_rgba(0,0,0,0.9)]">
                <svg viewBox="0 0 36 48" className="w-8 h-10 filter drop-shadow-[0_2px_6px_rgba(229,169,60,0.5)]">
                  <path
                    d="M18 0C8.06 0 0 8.06 0 18C0 29.5 15.6 46.2 16.3 46.9C17.2 47.9 18.8 47.9 19.7 46.9C20.4 46.2 36 29.5 36 18C36 8.06 27.94 0 18 0Z"
                    fill="url(#pinAmberGradDirect)"
                    stroke="#FAF7F2"
                    strokeWidth="2.5"
                  />
                  {/* Inner White Center Dot */}
                  <circle cx="18" cy="18" r="6" fill="#FAF7F2" />
                  <defs>
                    <linearGradient id="pinAmberGradDirect" x1="0%" y1="0%" x2="0%" y2="100%">
                      <stop offset="0%" stopColor="#E5A93C" />
                      <stop offset="60%" stopColor="#C5832B" />
                      <stop offset="100%" stopColor="#8C5E28" />
                    </linearGradient>
                  </defs>
                </svg>
              </div>
            </div>
          </div>

          {/* Luxury Warm Vignette Shadow Overlay on Borders */}
          <div className="absolute inset-0 pointer-events-none z-20 shadow-[inset_0_0_24px_rgba(20,16,14,0.92)] border border-[#C5832B]/10 rounded-xl" />

          {/* ===================================================================== */}
          {/* MAP OVERLAY: COMPASS ROSE (TOP-RIGHT CORNER MATCHING SCREENSHOT)       */}
          {/* ===================================================================== */}
          <div
            className="absolute top-2.5 right-2.5 z-30 pointer-events-none select-none drop-shadow-[0_4px_8px_rgba(0,0,0,0.85)]"
            title="Arah Mata Angin (Utara)"
          >
            <div className="relative flex items-center justify-center w-11 h-11">
              <svg viewBox="0 0 64 64" className="w-11 h-11">
                {/* Outer Ring */}
                <circle cx="32" cy="32" r="28" fill="rgba(22, 17, 15, 0.75)" stroke="#8C5E28" strokeWidth="1.2" />
                <circle cx="32" cy="32" r="24" fill="none" stroke="#C5832B" strokeWidth="0.6" strokeDasharray="2 3" />

                {/* 4-Point Compass Star */}
                <polygon points="32,8 35,32 32,30" fill="#FAF7F2" />
                <polygon points="32,8 29,32 32,30" fill="#C5832B" />
                <polygon points="32,56 35,32 32,34" fill="#552E22" />
                <polygon points="32,56 29,32 32,34" fill="#3D2118" />
                <polygon points="56,32 32,35 34,32" fill="#8C5E28" />
                <polygon points="56,32 32,29 34,32" fill="#552E22" />
                <polygon points="8,32 32,35 30,32" fill="#8C5E28" />
                <polygon points="8,32 32,29 30,32" fill="#3D2118" />

                {/* Center Hub */}
                <circle cx="32" cy="32" r="3.2" fill="#E5A93C" stroke="#FAF7F2" strokeWidth="0.8" />

                {/* 'N' Direction Letter */}
                <text
                  x="32"
                  y="18"
                  textAnchor="middle"
                  fill="#FAF7F2"
                  fontSize="7.5"
                  fontWeight="bold"
                  fontFamily="monospace"
                >
                  N
                </text>
              </svg>
            </div>
          </div>

          {/* Interactive Map Controls (Recenter, Zoom In/Out) */}
          <div className="absolute top-2.5 left-2.5 z-30 flex flex-col gap-1 opacity-80 group-hover/map:opacity-100 transition-opacity duration-200">
            <button
              type="button"
              onClick={handleRecenter}
              className="p-1.5 rounded-lg bg-[#1F1815]/90 hover:bg-[#3D2E28] border border-[#4E3C34] text-[#E5A93C] shadow-md transition active:scale-95 cursor-pointer"
              title="Pusatkan Ulang ke Bilik Booth"
            >
              <RotateCcw className="w-3 h-3" />
            </button>
            <button
              type="button"
              onClick={handleZoomIn}
              className="p-1.5 rounded-lg bg-[#1F1815]/90 hover:bg-[#3D2E28] border border-[#4E3C34] text-[#FAF7F2] shadow-md transition active:scale-95 cursor-pointer"
              title="Perbesar Peta (+)"
            >
              <Plus className="w-3 h-3" />
            </button>
            <button
              type="button"
              onClick={handleZoomOut}
              className="p-1.5 rounded-lg bg-[#1F1815]/90 hover:bg-[#3D2E28] border border-[#4E3C34] text-[#FAF7F2] shadow-md transition active:scale-95 cursor-pointer"
              title="Perkecil Peta (-)"
            >
              <Minus className="w-3 h-3" />
            </button>
          </div>

          {/* Floating Tooltip Alert */}
          {activeTooltip && (
            <div className="absolute bottom-2 left-2 right-2 z-30 px-2.5 py-1 rounded-lg bg-[#161210]/95 border border-[#C5832B] text-[10px] text-[#FAF7F2] shadow-lg flex items-center justify-between animate-fadeIn">
              <span className="truncate">{activeTooltip}</span>
              <button
                type="button"
                onClick={() => setActiveTooltip(null)}
                className="text-[#A89B8C] hover:text-white ml-2 text-xs"
              >
                ×
              </button>
            </div>
          )}
        </div>

        {/* ========================================================================= */}
        {/* CARD FOOTER: Pin Icon + Amerta Studio Booth • Madiun + Alamat Lengkap      */}
        {/* ========================================================================= */}
        <div className="pt-1.5 border-t border-[#3E3029] flex items-start gap-2.5">
          {/* Amber Map Pin Icon */}
          <div className="mt-0.5 shrink-0 flex items-center justify-center w-7 h-7 rounded-lg bg-[#301F18] border border-[#8C5E28]/60 shadow-xs">
            <MapPin className="w-4 h-4 text-[#E5A93C] fill-[#E5A93C]/25" />
          </div>

          {/* Studio Name & Full Address matching reference image */}
          <div className="flex-1 min-w-0">
            <div className="flex items-center justify-between">
              <h4 className="font-bold text-xs text-[#FAF7F2] tracking-wide truncate">
                Amerta Studio Booth <span className="text-[#C5832B]">•</span> Madiun
              </h4>
              <span className="text-[9px] font-mono text-[#A8D5BA] font-semibold shrink-0 ml-1">
                GPS: -7.6256, 111.5239
              </span>
            </div>
            <p className="text-[11px] text-[#B3A694] font-sans mt-0.5 leading-snug">
              Jl. Pahlawan No. 12, Madiun, Jawa Timur 63112
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
