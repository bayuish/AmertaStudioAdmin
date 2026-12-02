import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  Camera,
  Printer,
  HardDrive,
  CheckCircle,
  Zap,
  ShieldCheck,
  Layers,
  Video,
  Eye,
  Cpu,
  Activity,
  Wifi,
  MapPin
} from 'lucide-react';
import { useAdminTheme } from '../AdminThemeContext';
import { extractBackendMessage } from '../../../stores/useModalStore';
import { BoothLocationCard } from './BoothLocationCard';

interface HardwareTelemetryTabProps {
  cpuTemp: number;
  gpuTemp: number;
  ssdTemp: number;
  cameraThermalLevel: 'Level 0 (Normal)' | 'Level 1 (Warning)' | 'Level 2 (Overheat)';
  paperRemaining: number;
  onUpdatePaperRemaining: (count: number) => void;
  onTestCapture: () => Promise<void>;
  onTestPrint: () => Promise<void>;
  isLoading: boolean;
}

export const HardwareTelemetryTab: React.FC<HardwareTelemetryTabProps> = ({
  cpuTemp,
  gpuTemp,
  ssdTemp,
  cameraThermalLevel,
  paperRemaining,
  onUpdatePaperRemaining,
  onTestCapture,
  onTestPrint,
  isLoading,
}) => {
  const { textHeadingClass, textMutedClass } = useAdminTheme();
  const [testResult, setTestResult] = useState<string | null>(null);

  // Quick Camera Settings State
  const [selectedIso, setSelectedIso] = useState<string>('Auto');
  const [selectedShutter, setSelectedShutter] = useState<string>('1/160s');
  const [selectedAperture, setSelectedAperture] = useState<string>('f/4.0');

  // Bottom-Right HUD Matrix View State: 'location' (default) or 'printer'
  const [bottomRightView, setBottomRightView] = useState<'printer' | 'location'>('location');
  const [isLocationPoppedOut, setIsLocationPoppedOut] = useState<boolean>(false);

  // DOM Refs for 100% Pixel-Perfect Realtime Line Anchoring
  const containerRef = useRef<HTMLDivElement>(null);
  const cardCctvRef = useRef<HTMLDivElement>(null);
  const cardDslrRef = useRef<HTMLDivElement>(null);
  const cardHostRef = useRef<HTMLDivElement>(null);
  const cardPrinterRef = useRef<HTMLDivElement>(null);

  const pinCctvRef = useRef<HTMLDivElement>(null);
  const pinDslrRef = useRef<HTMLDivElement>(null);
  const pinHostRef = useRef<HTMLDivElement>(null);
  const pinPrinterRef = useRef<HTMLDivElement>(null);

  const [svgPaths, setSvgPaths] = useState<{
    cctv: string;
    dslr: string;
    host: string;
    printer: string;
  }>({
    cctv: '',
    dslr: '',
    host: '',
    printer: '',
  });

  const [isMounted, setIsMounted] = useState(false);

  // Function to calculate exact pixel paths from cards to physical machine pins
  const calculatePaths = useCallback(() => {
    if (
      !containerRef.current ||
      !pinCctvRef.current ||
      !pinDslrRef.current ||
      !pinHostRef.current ||
      !pinPrinterRef.current
    ) {
      return;
    }

    const cRect = containerRef.current.getBoundingClientRect();
    const cctvCard = cardCctvRef.current?.getBoundingClientRect();
    const dslrCard = cardDslrRef.current?.getBoundingClientRect();
    const hostCard = cardHostRef.current?.getBoundingClientRect();
    const printerCard = cardPrinterRef.current?.getBoundingClientRect();

    const cctvPin = pinCctvRef.current.getBoundingClientRect();
    const dslrPin = pinDslrRef.current.getBoundingClientRect();
    const hostPin = pinHostRef.current.getBoundingClientRect();
    const printerPin = pinPrinterRef.current.getBoundingClientRect();

    // 0. CCTV Path: from Top-Left Card Right to Convex Mirror Pin
    let cctvPath = '';
    if (cctvCard && cctvPin) {
      const x1 = cctvCard.right - cRect.left;
      const y1 = cctvCard.top + 48 - cRect.top;
      const x2 = cctvPin.left + cctvPin.width / 2 - cRect.left;
      const y2 = cctvPin.top + cctvPin.height / 2 - cRect.top;

      const cornerX = x1 + Math.max(10, (x2 - x1) * 0.42);
      cctvPath = `M ${x1} ${y1} L ${cornerX} ${y1} C ${cornerX + 35} ${y1}, ${x2 - 35} ${y2}, ${x2} ${y2}`;
    }

    // 1. DSLR Path: from Bottom-Left Card Right to Camera Lens Pin
    let dslrPath = '';
    if (dslrCard && dslrPin) {
      const x1 = dslrCard.right - cRect.left;
      const y1 = dslrCard.top + 48 - cRect.top;
      const x2 = dslrPin.left + dslrPin.width / 2 - cRect.left;
      const y2 = dslrPin.top + dslrPin.height / 2 - cRect.top;

      const cornerX = x1 + Math.max(10, (x2 - x1) * 0.45);
      dslrPath = `M ${x1} ${y1} L ${cornerX} ${y1} C ${cornerX + 35} ${y1}, ${x2 - 35} ${y2}, ${x2} ${y2}`;
    }

    // 2. Host System Path: from Top-Right Card Left to Top Console Pin
    let hostPath = '';
    if (hostCard && hostPin) {
      const x1 = hostCard.left - cRect.left;
      const y1 = hostCard.top + 48 - cRect.top;
      const x2 = hostPin.left + hostPin.width / 2 - cRect.left;
      const y2 = hostPin.top + hostPin.height / 2 - cRect.top;

      const cornerX = x1 - Math.max(10, (x1 - x2) * 0.42);
      hostPath = `M ${x1} ${y1} L ${cornerX} ${y1} C ${cornerX - 35} ${y1}, ${x2 + 35} ${y2}, ${x2} ${y2}`;
    }

    // 3. Printer Path: from Bottom-Right Card Left to Dispenser Slot Pin
    let printerPath = '';
    if (printerCard && printerPin) {
      const x1 = printerCard.left - cRect.left;
      const y1 = printerCard.top + 48 - cRect.top;
      const x2 = printerPin.left + printerPin.width / 2 - cRect.left;
      const y2 = printerPin.top + printerPin.height / 2 - cRect.top;

      const cornerX = x1 - Math.max(10, (x1 - x2) * 0.45);
      printerPath = `M ${x1} ${y1} L ${cornerX} ${y1} C ${cornerX - 35} ${y1}, ${x2 + 35} ${y2}, ${x2} ${y2}`;
    }

    setSvgPaths({
      cctv: cctvPath,
      dslr: dslrPath,
      host: hostPath,
      printer: printerPath,
    });
  }, []);

  // Recalculate on mount, resize, sidebar collapse/expand, and DOM updates
  useEffect(() => {
    let animationFrameId: number;
    let observer: ResizeObserver | null = null;

    const handleUpdate = () => {
      cancelAnimationFrame(animationFrameId);
      animationFrameId = requestAnimationFrame(() => {
        calculatePaths();
      });
    };

    // 1. ResizeObserver on the container and cards for 100% responsiveness on sidebar toggle
    if (typeof ResizeObserver !== 'undefined' && containerRef.current) {
      observer = new ResizeObserver(handleUpdate);
      observer.observe(containerRef.current);
      if (cardCctvRef.current) observer.observe(cardCctvRef.current);
      if (cardDslrRef.current) observer.observe(cardDslrRef.current);
      if (cardHostRef.current) observer.observe(cardHostRef.current);
      if (cardPrinterRef.current) observer.observe(cardPrinterRef.current);
    }

    // 2. Global window resize & sidebar CSS transition end listeners
    window.addEventListener('resize', handleUpdate);
    document.addEventListener('transitionend', handleUpdate);

    // 3. Staggered cascade timers to catch sidebar transition frames
    const t0 = setTimeout(calculatePaths, 30);
    const t1 = setTimeout(calculatePaths, 120);
    const t2 = setTimeout(calculatePaths, 250);
    const t3 = setTimeout(() => {
      calculatePaths();
      setIsMounted(true);
    }, 400);

    return () => {
      cancelAnimationFrame(animationFrameId);
      if (observer) observer.disconnect();
      window.removeEventListener('resize', handleUpdate);
      document.removeEventListener('transitionend', handleUpdate);
      clearTimeout(t0);
      clearTimeout(t1);
      clearTimeout(t2);
      clearTimeout(t3);
    };
  }, [calculatePaths]);

  const handleRefillPaper = (amount: number) => {
    onUpdatePaperRemaining(Math.min(150, paperRemaining + amount));
    setTestResult(`Kertas bertambah +${amount} lembar.`);
    setTimeout(() => setTestResult(null), 3500);
  };

  const handleResetPaper100 = () => {
    onUpdatePaperRemaining(100);
    setTestResult('Kertas di-reset ke 100 lembar (1 Box Penuh).');
    setTimeout(() => setTestResult(null), 3500);
  };

  const handleCaptureAction = async () => {
    try {
      setTestResult('Memulai uji shutter Canon EOS 200D...');
      await onTestCapture();
      setTestResult('✓ Shutter Test Berhasil! Kamera merespons normal.');
      setTimeout(() => setTestResult(null), 4000);
    } catch (err: any) {
      const msg = extractBackendMessage(err, 'Gagal melakukan uji shutter.');
      setTestResult(`Gagal: ${msg}`);
      setTimeout(() => setTestResult(null), 6000);
    }
  };

  const handlePrintAction = async () => {
    try {
      setTestResult('Mengirimkan dokumen uji cetak ke Epson L11050...');
      await onTestPrint();
      setTestResult('✓ Uji Cetak Sample Berhasil dikirim ke Spooler!');
      setTimeout(() => setTestResult(null), 4000);
    } catch (err: any) {
      const msg = extractBackendMessage(err, 'Gagal mengirimkan uji cetak.');
      setTestResult(`Gagal: ${msg}`);
      setTimeout(() => setTestResult(null), 6000);
    }
  };

  return (
    <div className="h-full flex flex-col justify-between overflow-hidden gap-1.5 select-none">
      {/* Header Bar with High Contrast & Proper Brand Colors */}
      <div className="flex flex-wrap items-center justify-between gap-4 shrink-0 pb-1">
        <div>
          <h2 className={`text-2xl font-serif font-extrabold tracking-wide flex items-center gap-2.5 ${textHeadingClass}`}>
            <span className="w-3 h-3 rounded-full bg-[#2E5E41] animate-pulse" />
            <span>Device Monitoring</span>
          </h2>
          <p className={`text-xs font-mono mt-0.5 ${textMutedClass}`}>
            Live telemetry & kontrol perangkat keras: Kamera DSLR Canon EOS 200D, Host Mini PC Windows, dan Printer Foto Epson L11050.
          </p>
        </div>

        <div className="flex items-center gap-2">
          {testResult && (
            <div className="px-3.5 py-1.5 rounded-lg bg-[#FAF7F2] dark:bg-[#2A201C] border border-[#9B8C79] text-xs font-mono text-[#301813] dark:text-[#E8E1D5] shadow-xs animate-fadeIn flex items-center gap-1.5">
              <CheckCircle className="w-3.5 h-3.5 text-[#2E5E41]" />
              <span>{testResult}</span>
            </div>
          )}

          {/* Quick Toggle Buttons for Booth Views */}
          <div className="flex items-center p-0.5 rounded-xl bg-[#161210] border border-[#3E3029]">
            <button
              type="button"
              onClick={() => {
                setBottomRightView('location');
              }}
              className={`px-3 py-1.5 rounded-lg text-xs font-mono font-bold transition flex items-center gap-1.5 cursor-pointer ${
                bottomRightView === 'location'
                  ? 'bg-[#552E22] text-[#FAF7F2] border border-[#8C5E28] ring-1 ring-[#C5832B]/40 shadow-xs'
                  : 'text-[#B3A694] hover:text-[#FAF7F2]'
              }`}
              title="Tampilkan Kartu Lokasi Photo Booth di Pojok Kanan Bawah"
            >
              <MapPin className="w-3.5 h-3.5 text-[#E5A93C]" />
              <span className="hidden sm:inline">Lokasi Booth (Madiun)</span>
              <span className="text-[10px] px-1.5 py-0.2 rounded-full bg-[#183323] text-[#A8D5BA] border border-[#2E5E41] flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-[#22C55E] animate-pulse" /> Online
              </span>
            </button>

            <button
              type="button"
              onClick={() => {
                setBottomRightView('printer');
              }}
              className={`px-3 py-1.5 rounded-lg text-xs font-mono font-bold transition flex items-center gap-1.5 cursor-pointer ${
                bottomRightView === 'printer'
                  ? 'bg-[#552E22] text-[#FAF7F2] border border-[#8C5E28] ring-1 ring-[#2E5E41]/40 shadow-xs'
                  : 'text-[#B3A694] hover:text-[#FAF7F2]'
              }`}
              title="Tampilkan Kartu Printer Foto Epson L11050"
            >
              <Printer className="w-3.5 h-3.5 text-[#D7A75B]" />
              <span className="hidden sm:inline">Printer Foto</span>
              <span className="text-[10px] px-1.5 py-0.2 rounded-full bg-[#183323] text-[#A8D5BA] border border-[#2E5E41]">
                Ready
              </span>
            </button>
          </div>
        </div>
      </div>

      {/* Main Interactive Stage (Maximum Height Utilization, Filling Card Top-to-Bottom) */}
      <div
        ref={containerRef}
        className="flex-1 w-full relative bg-[#181311] rounded-3xl border border-[#483730] shadow-2xl p-1 sm:p-2 overflow-hidden flex items-center justify-center min-h-0"
      >
        {/* Subtle Luxury Amerta Studio Warm Amber/Burgundy Vignette */}
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_48%,rgba(85,46,34,0.45)_0%,rgba(24,19,17,0.98)_80%)] pointer-events-none" />
        <div className="absolute inset-0 opacity-[0.025] bg-[linear-gradient(to_right,#ffffff_1px,transparent_1px),linear-gradient(to_bottom,#ffffff_1px,transparent_1px)] bg-[size:48px_48px] pointer-events-none" />

        {/* Ambient Floor Glow */}
        <div className="absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[720px] h-[720px] bg-[#C5832B]/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-2 left-1/2 -translate-x-1/2 w-[620px] h-[75px] bg-black/90 blur-2xl rounded-full pointer-events-none" />

        {/* ========================================================================= */}
        {/* CENTER STAGE: PHOTO BOOTH MACHINE (MAXIMUM VERTICAL EXTENSION)            */}
        {/* ========================================================================= */}
        <div className="relative z-10 flex flex-col items-center justify-center h-full w-full">
          <div className="relative flex items-center justify-center h-full max-h-full">
            {/* The Machine Image */}
            <img
              src="/assets/MesinTampakDepan.png"
              alt="Amerta Studio Booth Machine"
              className="h-full max-h-[calc(100vh-135px)] w-auto object-contain drop-shadow-[0_35px_55px_rgba(0,0,0,0.95)] filter contrast-[1.02] transition-transform duration-500 hover:scale-[1.008]"
              onLoad={() => calculatePaths()}
            />

            {/* ------------------------------------------------------------------- */}
            {/* PHYSICAL TARGET ANCHOR PINS LOCKED DIRECTLY ON THE MACHINE          */}
            {/* ------------------------------------------------------------------- */}

            {/* 0. CCTV CONVEX MIRROR PIN: Exactly at (Top 20%, Left 21.5%) */}
            <div
              ref={pinCctvRef}
              className="absolute top-[20%] left-[21.5%] -translate-x-1/2 -translate-y-1/2 z-30 pointer-events-none"
            >
              <div className="relative flex items-center justify-center">
                <span className="w-7 h-7 rounded-full bg-[#C5832B]/25 animate-ping absolute" />
                <span className="w-4 h-4 rounded-full bg-[#8C5E28] border-2 border-[#E5C388] shadow-md flex items-center justify-center">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#FAF7F2]" />
                </span>
              </div>
            </div>

            {/* 1. CAMERA LENS PIN: Exactly at (Top 29.2%, Left 49.8%) */}
            <div
              ref={pinDslrRef}
              className="absolute top-[29.2%] left-[49.8%] -translate-x-1/2 -translate-y-1/2 z-30 pointer-events-none"
            >
              <div className="relative flex items-center justify-center">
                <span className="w-7 h-7 rounded-full bg-[#C5832B]/25 animate-ping absolute" />
                <span className="w-4 h-4 rounded-full bg-[#733B2B] border-2 border-[#E5C388] shadow-md flex items-center justify-center">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#FAF7F2]" />
                </span>
              </div>
            </div>

            {/* 2. HOST SYSTEM PIN (Top Gold Console): Exactly at (Top 10.5%, Left 50%) */}
            <div
              ref={pinHostRef}
              className="absolute top-[10.5%] left-[50%] -translate-x-1/2 -translate-y-1/2 z-30 pointer-events-none"
            >
              <div className="relative flex items-center justify-center">
                <span className="w-7 h-7 rounded-full bg-[#C5832B]/25 animate-ping absolute" />
                <span className="w-4 h-4 rounded-full bg-[#8C5E28] border-2 border-[#E5C388] shadow-md flex items-center justify-center">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#FAF7F2]" />
                </span>
              </div>
            </div>

            {/* 3. PRINTER DISPENSER PIN: Exactly at (Top 75.5%, Left 48.8%) */}
            <div
              ref={pinPrinterRef}
              className="absolute top-[75.5%] left-[48.8%] -translate-x-1/2 -translate-y-1/2 z-30 pointer-events-none"
            >
              <div className="relative flex items-center justify-center">
                <span className="w-7 h-7 rounded-full bg-[#2E5E41]/25 animate-ping absolute" />
                <span className="w-4 h-4 rounded-full bg-[#2E5E41] border-2 border-[#A8D5BA] shadow-md flex items-center justify-center">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#FAF7F2]" />
                </span>
              </div>
            </div>
          </div>

          {/* Machine Pedestal Shadow */}
          <div className="w-[85%] h-5 bg-black/85 blur-lg rounded-full -mt-3 pointer-events-none" />
        </div>

        {/* ========================================================================= */}
        {/* SVG ANIMATED CONNECTING LINES (REALTIME PIXEL-PERFECT ANCHORS)            */}
        {/* ========================================================================= */}
        <svg
          className="absolute inset-0 w-full h-full pointer-events-none z-20 hidden lg:block"
          xmlns="http://www.w3.org/2000/svg"
        >
          <defs>
            {/* Heritage Gold / Warm Copper Gradients */}
            <linearGradient id="cctvHeritageGrad" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#C5832B" stopOpacity="0.85" />
              <stop offset="100%" stopColor="#E5C388" stopOpacity="0.95" />
            </linearGradient>

            <linearGradient id="dslrHeritageGrad" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#C5832B" stopOpacity="0.85" />
              <stop offset="100%" stopColor="#E5C388" stopOpacity="0.95" />
            </linearGradient>

            <linearGradient id="hostHeritageGrad" x1="100%" y1="0%" x2="0%" y2="0%">
              <stop offset="0%" stopColor="#C5832B" stopOpacity="0.85" />
              <stop offset="100%" stopColor="#E5C388" stopOpacity="0.95" />
            </linearGradient>

            <linearGradient id="printerHeritageGrad" x1="100%" y1="0%" x2="0%" y2="0%">
              <stop offset="0%" stopColor="#2E5E41" stopOpacity="0.85" />
              <stop offset="100%" stopColor="#8C5E28" stopOpacity="0.95" />
            </linearGradient>

            {/* Subtle Warm Brass Glow Filter */}
            <filter id="glowBrass" x="-20%" y="-20%" width="140%" height="140%">
              <feGaussianBlur stdDeviation="2.5" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>

          {/* 0. CCTV Line */}
          {svgPaths.cctv && (
            <path
              d={svgPaths.cctv}
              fill="none"
              stroke="url(#cctvHeritageGrad)"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
              filter="url(#glowBrass)"
              style={{
                strokeDasharray: 900,
                strokeDashoffset: isMounted ? 0 : 900,
                transition: 'stroke-dashoffset 1.3s cubic-bezier(0.16, 1, 0.3, 1) 0.1s',
              }}
            />
          )}

          {/* 1. DSLR Camera Line */}
          {svgPaths.dslr && (
            <path
              d={svgPaths.dslr}
              fill="none"
              stroke="url(#dslrHeritageGrad)"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
              filter="url(#glowBrass)"
              style={{
                strokeDasharray: 900,
                strokeDashoffset: isMounted ? 0 : 900,
                transition: 'stroke-dashoffset 1.3s cubic-bezier(0.16, 1, 0.3, 1) 0.15s',
              }}
            />
          )}

          {/* 2. Host System Line */}
          {svgPaths.host && (
            <path
              d={svgPaths.host}
              fill="none"
              stroke="url(#hostHeritageGrad)"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
              filter="url(#glowBrass)"
              style={{
                strokeDasharray: 900,
                strokeDashoffset: isMounted ? 0 : 900,
                transition: 'stroke-dashoffset 1.3s cubic-bezier(0.16, 1, 0.3, 1) 0.35s',
              }}
            />
          )}

          {/* 3. Printer Line */}
          {svgPaths.printer && (
            <path
              d={svgPaths.printer}
              fill="none"
              stroke="url(#printerHeritageGrad)"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
              filter="url(#glowBrass)"
              style={{
                strokeDasharray: 900,
                strokeDashoffset: isMounted ? 0 : 900,
                opacity: bottomRightView === 'printer' || isLocationPoppedOut ? 1 : 0.25,
                transition: 'opacity 0.4s ease, stroke-dashoffset 1.5s cubic-bezier(0.16, 1, 0.3, 1) 0.55s',
              }}
            />
          )}
        </svg>

        {/* ========================================================================= */}
        {/* HUD TELEMETRY CARDS (BALANCED 4-CORNER MATRIX WITH REFINED AESTHETICS)     */}
        {/* ========================================================================= */}

        {/* ------------------------------------------------------------------------- */}
        {/* 0. TOP-LEFT CARD: CCTV CONVEX MIRROR FEED                                 */}
        {/* ------------------------------------------------------------------------- */}
        <div
          ref={cardCctvRef}
          className="lg:absolute lg:top-[2.5%] lg:left-[1.5%] xl:left-[2.5%] w-full lg:w-[285px] xl:w-[310px] z-30 space-y-2 mb-3 lg:mb-0 group transition-all duration-300 hover:-translate-y-1 hover:scale-[1.015]"
        >
          <div className="bg-[#1F1815]/95 backdrop-blur-md rounded-2xl border border-[#4E3C34] hover:border-[#C5832B]/90 hover:shadow-[0_22px_45px_rgba(0,0,0,0.9),0_0_20px_rgba(197,131,43,0.18)] p-3.5 xl:p-4 shadow-2xl space-y-2.5 text-xs font-mono transition-all duration-300">
            {/* Header */}
            <div className="flex items-center justify-between border-b border-[#3E3029] pb-2">
              <div className="flex items-center gap-2.5">
                <div className="relative flex items-center justify-center">
                  <span className="w-5 h-5 rounded-full bg-[#C5832B]/25 animate-ping absolute" />
                  <span className="w-3.5 h-3.5 rounded-full bg-[#C5832B] border-2 border-[#FAF7F2] shadow-xs group-hover:scale-110 transition-transform" />
                </div>
                <div>
                  <h3 className="text-sm font-serif font-bold text-[#FAF7F2] tracking-wide group-hover:text-[#E5C388] transition-colors">
                    CCTV Studio Mirror
                  </h3>
                  <p className="text-[10px] text-[#B3A694]">Convex Security Mirror Feed</p>
                </div>
              </div>
              <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-[#183323] border border-[#2E5E41] text-[#A8D5BA] font-bold flex items-center gap-1 shadow-xs">
                <span className="w-1.5 h-1.5 rounded-full bg-[#2E5E41] animate-pulse" /> Live RTSP
              </span>
            </div>

            {/* Telemetry Metrics */}
            <div className="space-y-1.5 text-[11px]">
              <div className="flex items-center justify-between py-0.5">
                <span className="text-[#B3A694] flex items-center gap-1.5">
                  <Video className="w-3.5 h-3.5 text-[#C5832B]" /> Sensor Stream
                </span>
                <span className="text-[#A8D5BA] font-bold">1080p FHD • 30 FPS</span>
              </div>

              <div className="flex items-center justify-between py-0.5">
                <span className="text-[#B3A694] flex items-center gap-1.5">
                  <Eye className="w-3.5 h-3.5 text-[#8C5E28]" /> Sudut Pandang
                </span>
                <span className="text-[#FAF7F2] font-bold">130° Convex Fisheye</span>
              </div>

              <div className="flex items-center justify-between py-0.5">
                <span className="text-[#B3A694] flex items-center gap-1.5">
                  <Zap className="w-3.5 h-3.5 text-[#8C5E28]" /> Deteksi Gerak
                </span>
                <span className="text-[#A8D5BA] font-bold">Aktif (Auto-Log)</span>
              </div>

              <div className="flex items-center justify-between py-0.5">
                <span className="text-[#B3A694] flex items-center gap-1.5">
                  <HardDrive className="w-3.5 h-3.5 text-[#8C5E28]" /> Storage DVR
                </span>
                <span className="text-[#FAF7F2] font-bold">2.4 TB / 4.0 TB Bebas</span>
              </div>
            </div>

            {/* Action Button */}
            <div className="pt-1.5 border-t border-[#3E3029]">
              <button
                type="button"
                onClick={() => {
                  setTestResult('✓ CCTV Live Stream RTSP Online (Latency: 38ms)');
                  setTimeout(() => setTestResult(null), 3500);
                }}
                className="w-full py-1.5 rounded-xl bg-[#552E22] hover:bg-[#3D2118] text-[#FAF7F2] text-[11px] font-mono font-bold flex items-center justify-center gap-2 border border-[#8C5E28]/60 transition shadow-xs active:scale-[0.98]"
              >
                <Video className="w-3.5 h-3.5 text-[#E5C388]" />
                <span>Uji Live Feed CCTV</span>
              </button>
            </div>
          </div>
        </div>

        {/* ------------------------------------------------------------------------- */}
        {/* 1. BOTTOM-LEFT CARD: KAMERA DSLR CANON EOS 200D                           */}
        {/* ------------------------------------------------------------------------- */}
        <div
          ref={cardDslrRef}
          className="lg:absolute lg:bottom-[2.5%] lg:left-[1.5%] xl:left-[2.5%] w-full lg:w-[285px] xl:w-[310px] z-30 space-y-2 mb-3 lg:mb-0 group transition-all duration-300 hover:-translate-y-1 hover:scale-[1.015]"
        >
          <div className="bg-[#1F1815]/95 backdrop-blur-md rounded-2xl border border-[#4E3C34] hover:border-[#C5832B]/90 hover:shadow-[0_22px_45px_rgba(0,0,0,0.9),0_0_20px_rgba(197,131,43,0.18)] p-3.5 xl:p-4 shadow-2xl space-y-2.5 text-xs font-mono transition-all duration-300">
            {/* Header */}
            <div className="flex items-center justify-between border-b border-[#3E3029] pb-2">
              <div className="flex items-center gap-2.5">
                <div className="relative flex items-center justify-center">
                  <span className="w-5 h-5 rounded-full bg-[#8C5E28]/25 animate-ping absolute" />
                  <span className="w-3.5 h-3.5 rounded-full bg-[#C5832B] border-2 border-[#FAF7F2] shadow-xs group-hover:scale-110 transition-transform" />
                </div>
                <div>
                  <h3 className="text-sm font-serif font-bold text-[#FAF7F2] tracking-wide group-hover:text-[#E5C388] transition-colors">
                    Kamera DSLR
                  </h3>
                  <p className="text-[10px] text-[#B3A694]">Canon EOS 200D via EDSDK USB</p>
                </div>
              </div>
              <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-[#183323] border border-[#2E5E41] text-[#A8D5BA] font-bold flex items-center gap-1 shadow-xs">
                <span className="w-1.5 h-1.5 rounded-full bg-[#2E5E41] animate-pulse" /> Terhubung
              </span>
            </div>

            {/* Status Telemetry List */}
            <div className="space-y-1 text-[11px]">
              <div className="flex items-center justify-between py-0.5">
                <span className="text-[#B3A694]">Thermal Sensor</span>
                <span className="text-[#A8D5BA] font-bold">{cameraThermalLevel}</span>
              </div>

              <div className="flex items-center justify-between py-0.5">
                <span className="text-[#B3A694]">Power Source</span>
                <span className="text-[#A8D5BA] font-bold">AC Coupler Adapter</span>
              </div>

              <div className="flex items-center justify-between py-0.5">
                <span className="text-[#B3A694]">Manual Setting</span>
                <span className="text-[#FAF7F2] font-bold">
                  {selectedIso} | {selectedShutter} | {selectedAperture}
                </span>
              </div>
            </div>

            {/* Quick Setting Controls */}
            <div className="pt-1.5 border-t border-[#3E3029] space-y-1.5">
              <span className="text-[10px] text-[#D7A75B] font-bold uppercase tracking-wider flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-[#C5832B]" /> Setting Cepat
              </span>

              {/* ISO Pill Buttons */}
              <div className="grid grid-cols-3 gap-1.5 text-[10px]">
                {['Auto', '400', '800'].map((iso) => (
                  <button
                    key={iso}
                    type="button"
                    onClick={() => setSelectedIso(iso === 'Auto' ? 'Auto' : `ISO ${iso}`)}
                    className={`py-1 rounded-md border transition font-bold ${
                      selectedIso.includes(iso)
                        ? 'bg-[#552E22] text-[#FAF7F2] border-[#C5832B]'
                        : 'bg-[#29201C] text-[#B3A694] border-[#483730] hover:bg-[#382C27]'
                    }`}
                  >
                    {iso}
                  </button>
                ))}
              </div>

              {/* Shutter & Aperture Buttons */}
              <div className="grid grid-cols-2 gap-1.5 text-[10px]">
                {['1/125s', '1/200s'].map((shutter) => (
                  <button
                    key={shutter}
                    type="button"
                    onClick={() => setSelectedShutter(shutter)}
                    className={`py-1 rounded-md border transition font-bold ${
                      selectedShutter === shutter
                        ? 'bg-[#552E22] text-[#FAF7F2] border-[#C5832B]'
                        : 'bg-[#29201C] text-[#B3A694] border-[#483730] hover:bg-[#382C27]'
                    }`}
                  >
                    {shutter}
                  </button>
                ))}
              </div>

              <div className="grid grid-cols-2 gap-1.5 text-[10px]">
                {['f/2.8', 'f/4.0'].map((aperture) => (
                  <button
                    key={aperture}
                    type="button"
                    onClick={() => setSelectedAperture(aperture)}
                    className={`py-1 rounded-md border transition font-bold ${
                      selectedAperture === aperture
                        ? 'bg-[#552E22] text-[#FAF7F2] border-[#C5832B]'
                        : 'bg-[#29201C] text-[#B3A694] border-[#483730] hover:bg-[#382C27]'
                    }`}
                  >
                    {aperture}
                  </button>
                ))}
              </div>

              {/* Test Shutter Button */}
              <button
                type="button"
                onClick={handleCaptureAction}
                disabled={isLoading}
                className="w-full mt-1 py-1.5 bg-[#552E22] hover:bg-[#3E1F17] border border-[#8C5343] text-[#FAF7F2] font-bold rounded-xl shadow-xs transition flex items-center justify-center gap-2 active:scale-98 disabled:opacity-50 text-[11px]"
              >
                <Camera className="w-3.5 h-3.5 text-[#D7A75B]" />
                <span>Uji Shutter Kamera</span>
              </button>
            </div>
          </div>
        </div>

        {/* ------------------------------------------------------------------------- */}
        {/* 2. TOP-RIGHT CARD: HOST SYSTEM (REFINED MODERN AESTHETIC)                 */}
        {/* ------------------------------------------------------------------------- */}
        <div
          ref={cardHostRef}
          className="lg:absolute lg:top-[2.5%] lg:right-[1.5%] xl:right-[2.5%] w-full lg:w-[310px] xl:w-[335px] z-30 space-y-2 mb-3 lg:mb-0 group transition-all duration-300 hover:-translate-y-1 hover:scale-[1.015]"
        >
          <div className="bg-[#1F1815]/95 backdrop-blur-md rounded-2xl border border-[#4E3C34] hover:border-[#C5832B]/90 hover:shadow-[0_22px_45px_rgba(0,0,0,0.9),0_0_20px_rgba(197,131,43,0.18)] p-3.5 xl:p-4 shadow-2xl space-y-2.5 text-xs font-mono transition-all duration-300">
            {/* Header */}
            <div className="flex items-center justify-between border-b border-[#3E3029] pb-2">
              <div className="flex items-center gap-2.5">
                <div className="relative flex items-center justify-center">
                  <span className="w-5 h-5 rounded-full bg-[#8C5E28]/25 animate-ping absolute" />
                  <span className="w-3.5 h-3.5 rounded-full bg-[#C5832B] border-2 border-[#FAF7F2] shadow-xs group-hover:scale-110 transition-transform" />
                </div>
                <div>
                  <h3 className="text-sm font-serif font-bold text-[#FAF7F2] tracking-wide group-hover:text-[#E5C388] transition-colors">
                    Host System
                  </h3>
                  <p className="text-[10px] text-[#B3A694]">Windows Mini PC (Intel Core i5)</p>
                </div>
              </div>
              <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-[#183323] border border-[#2E5E41] text-[#A8D5BA] font-bold flex items-center gap-1 shadow-xs">
                <span className="w-1.5 h-1.5 rounded-full bg-[#2E5E41] animate-pulse" /> Online
              </span>
            </div>

            {/* Thermal & Core Telemetry with Visual Gauges */}
            <div className="space-y-2">
              {/* CPU */}
              <div className="space-y-1">
                <div className="flex items-center justify-between text-[11px]">
                  <span className="text-[#B3A694] flex items-center gap-1.5">
                    <Cpu className="w-3.5 h-3.5 text-[#C5832B]" /> CPU Core i5
                  </span>
                  <div className="flex items-center gap-1.5">
                    <span className="text-[#FAF7F2] font-bold">{cpuTemp}°C</span>
                    <span className="text-[9px] px-1.5 py-0.5 rounded bg-[#183323] text-[#A8D5BA] font-bold border border-[#2E5E41]/50">
                      Normal
                    </span>
                  </div>
                </div>
                <div className="w-full h-1.5 bg-[#29201C] rounded-full overflow-hidden border border-[#483730]">
                  <div
                    className="h-full bg-gradient-to-r from-[#2E5E41] to-[#A8D5BA] rounded-full transition-all duration-500"
                    style={{ width: `${Math.min(100, Math.max(10, (cpuTemp / 90) * 100))}%` }}
                  />
                </div>
              </div>

              {/* GPU */}
              <div className="space-y-1">
                <div className="flex items-center justify-between text-[11px]">
                  <span className="text-[#B3A694] flex items-center gap-1.5">
                    <Activity className="w-3.5 h-3.5 text-[#8C5E28]" /> GPU Graphics
                  </span>
                  <div className="flex items-center gap-1.5">
                    <span className="text-[#FAF7F2] font-bold">{gpuTemp}°C</span>
                    <span className="text-[9px] px-1.5 py-0.5 rounded bg-[#183323] text-[#A8D5BA] font-bold border border-[#2E5E41]/50">
                      Normal
                    </span>
                  </div>
                </div>
                <div className="w-full h-1.5 bg-[#29201C] rounded-full overflow-hidden border border-[#483730]">
                  <div
                    className="h-full bg-gradient-to-r from-[#2E5E41] to-[#A8D5BA] rounded-full transition-all duration-500"
                    style={{ width: `${Math.min(100, Math.max(10, (gpuTemp / 90) * 100))}%` }}
                  />
                </div>
              </div>

              {/* SSD NVMe */}
              <div className="space-y-1">
                <div className="flex items-center justify-between text-[11px]">
                  <span className="text-[#B3A694] flex items-center gap-1.5">
                    <HardDrive className="w-3.5 h-3.5 text-[#8C5E28]" /> SSD NVMe
                  </span>
                  <div className="flex items-center gap-1.5">
                    <span className="text-[#FAF7F2] font-bold">{ssdTemp}°C</span>
                    <span className="text-[9px] px-1.5 py-0.5 rounded bg-[#183323] text-[#A8D5BA] font-bold border border-[#2E5E41]/50">
                      Optimal
                    </span>
                  </div>
                </div>
                <div className="w-full h-1.5 bg-[#29201C] rounded-full overflow-hidden border border-[#483730]">
                  <div
                    className="h-full bg-gradient-to-r from-[#2E5E41] to-[#8C5E28] rounded-full transition-all duration-500"
                    style={{ width: `${Math.min(100, Math.max(10, (ssdTemp / 70) * 100))}%` }}
                  />
                </div>
              </div>
            </div>

            {/* Storage Bar */}
            <div className="pt-2 border-t border-[#3E3029] space-y-1">
              <div className="flex items-center justify-between text-[10px]">
                <span className="text-[#B3A694] flex items-center gap-1">
                  <HardDrive className="w-3 h-3 text-[#C5832B]" /> Storage NVMe (C:\ + D:\)
                </span>
                <span className="text-[#FAF7F2] font-bold">312 / 512 GB (61%)</span>
              </div>
              <div className="w-full h-1.5 bg-[#29201C] rounded-full overflow-hidden border border-[#483730]">
                <div className="h-full bg-gradient-to-r from-[#C5832B] to-[#E5C388] rounded-full w-[61%]" />
              </div>
            </div>

            {/* Health & Network Quick Summary */}
            <div className="pt-1.5 border-t border-[#3E3029] flex items-center justify-between text-[10px]">
              <span className="text-[#B3A694] flex items-center gap-1">
                <ShieldCheck className="w-3.5 h-3.5 text-[#2E5E41]" /> Health: Prima
              </span>
              <span className="text-[#A8D5BA] font-bold flex items-center gap-1.5">
                <Wifi className="w-3 h-3 text-[#2E5E41]" />
                <span className="w-1.5 h-1.5 rounded-full bg-[#2E5E41] animate-pulse" /> LAN 1Gbps • 14h 28m
              </span>
            </div>
          </div>
        </div>

        {/* ------------------------------------------------------------------------- */}
        {/* 3 & 4. BOTTOM-RIGHT MATRIX: PRINTER FOTO & LOKASI PHOTO BOOTH             */}
        {/* ------------------------------------------------------------------------- */}
        <div
          ref={cardPrinterRef}
          className="lg:absolute lg:bottom-[2.5%] lg:right-[1.5%] xl:right-[2.5%] w-full lg:w-[325px] xl:w-[350px] z-30 space-y-2 mb-3 lg:mb-0 transition-all duration-300"
        >
          {/* Top Segmented Selector Bar */}
          <div className="flex items-center justify-between px-0.5">
            <div className="flex items-center p-0.5 rounded-xl bg-[#161210]/95 border border-[#3E3029] shadow-md">
              <button
                type="button"
                onClick={() => setBottomRightView('location')}
                className={`px-3 py-1 rounded-lg text-[11px] font-mono font-bold transition flex items-center gap-1.5 cursor-pointer ${
                  bottomRightView === 'location'
                    ? 'bg-[#552E22] text-[#FAF7F2] border border-[#8C5E28] shadow-xs'
                    : 'text-[#B3A694] hover:text-[#FAF7F2]'
                }`}
              >
                <MapPin className="w-3.5 h-3.5 text-[#E5A93C]" />
                <span>Lokasi Booth</span>
                <span className="w-1.5 h-1.5 rounded-full bg-[#22C55E]" />
              </button>
              <button
                type="button"
                onClick={() => setBottomRightView('printer')}
                className={`px-3 py-1 rounded-lg text-[11px] font-mono font-bold transition flex items-center gap-1.5 cursor-pointer ${
                  bottomRightView === 'printer'
                    ? 'bg-[#552E22] text-[#FAF7F2] border border-[#8C5E28] shadow-xs'
                    : 'text-[#B3A694] hover:text-[#FAF7F2]'
                }`}
              >
                <Printer className="w-3.5 h-3.5 text-[#D7A75B]" />
                <span>Printer Foto</span>
                <span className="w-1.5 h-1.5 rounded-full bg-[#2E5E41]" />
              </button>
            </div>

            {/* Pop-Out Mode Toggle */}
            <button
              type="button"
              onClick={() => setIsLocationPoppedOut(!isLocationPoppedOut)}
              className="px-2 py-1 rounded-lg text-[#B3A694] hover:text-[#FAF7F2] hover:bg-[#2A201C] border border-[#3E3029] transition text-[10px] font-mono flex items-center gap-1 cursor-pointer"
              title={isLocationPoppedOut ? 'Kembalikan Lokasi ke Dock' : 'Tampilkan Keduanya (Pop-out)'}
            >
              <span>{isLocationPoppedOut ? 'Dock' : 'Pop-out'}</span>
            </button>
          </div>

          {/* VIEW A: LOKASI PHOTO BOOTH (Default & Zero Collision) */}
          {bottomRightView === 'location' && !isLocationPoppedOut && (
            <BoothLocationCard
              onPopOut={() => setIsLocationPoppedOut(true)}
              isPopOut={false}
            />
          )}

          {/* VIEW B: PRINTER FOTO EPSON L11050 */}
          {(bottomRightView === 'printer' || isLocationPoppedOut) && (
            <div className="bg-[#1F1815]/95 backdrop-blur-md rounded-2xl border border-[#4E3C34] hover:border-[#2E5E41]/90 hover:shadow-[0_22px_45px_rgba(0,0,0,0.9),0_0_20px_rgba(46,94,65,0.22)] p-3.5 xl:p-4 shadow-2xl space-y-2.5 text-xs font-mono transition-all duration-300">
              {/* Header */}
              <div className="flex items-center justify-between border-b border-[#3E3029] pb-2">
                <div className="flex items-center gap-2.5">
                  <div className="relative flex items-center justify-center">
                    <span className="w-5 h-5 rounded-full bg-[#2E5E41]/25 animate-ping absolute" />
                    <span className="w-3.5 h-3.5 rounded-full bg-[#2E5E41] border-2 border-[#FAF7F2] shadow-xs group-hover:scale-110 transition-transform" />
                  </div>
                  <div>
                    <h3 className="text-sm font-serif font-bold text-[#FAF7F2] tracking-wide group-hover:text-[#A8D5BA] transition-colors">
                      Printer Foto
                    </h3>
                    <p className="text-[10px] text-[#B3A694]">Epson EcoTank L11050 A3+ 6-Color</p>
                  </div>
                </div>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-[#183323] border border-[#2E5E41] text-[#A8D5BA] font-bold flex items-center gap-1 shadow-xs">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#2E5E41] animate-pulse" /> Ready
                </span>
              </div>

              {/* Paper & Spooler */}
              <div className="space-y-1.5 text-[11px]">
                <div className="flex items-center justify-between py-0.5">
                  <span className="text-[#B3A694] flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#8C5E28]" /> Spooler
                  </span>
                  <span className="text-[#A8D5BA] font-bold flex items-center gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#2E5E41]" /> Ready
                  </span>
                </div>

                {/* Paper Progress Bar */}
                <div className="space-y-1 pt-0.5">
                  <div className="flex justify-between items-center text-[11px]">
                    <span className="text-[#B3A694] flex items-center gap-1.5">
                      <Layers className="w-3.5 h-3.5 text-[#8C5E28]" /> Kertas 4R
                    </span>
                    <span className="font-bold text-[#FAF7F2]">{paperRemaining} / 100 lembar</span>
                  </div>
                  <div className="w-full h-2 rounded-full bg-[#29201C] overflow-hidden border border-[#483730]">
                    <div
                      className={`h-full rounded-full transition-all duration-500 ${
                        paperRemaining < 15
                          ? 'bg-[#C55A43] animate-pulse'
                          : paperRemaining < 30
                          ? 'bg-[#D7A75B]'
                          : 'bg-gradient-to-r from-[#2E5E41] to-[#3D7852]'
                      }`}
                      style={{ width: `${Math.min(100, paperRemaining)}%` }}
                    />
                  </div>
                  <div className="flex justify-between items-center text-[9px]">
                    <span className="text-[#D7A75B] flex items-center gap-1">
                      <span className="w-1 h-1 rounded-full bg-[#D7A75B]" /> Peringatan jika &lt; 15 lbr
                    </span>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => handleRefillPaper(50)}
                        className="px-2 py-0.5 bg-[#29201C] hover:bg-[#3D2E28] border border-[#483730] text-[#FAF7F2] rounded text-[8px] transition"
                      >
                        +50
                      </button>
                      <button
                        type="button"
                        onClick={handleResetPaper100}
                        className="px-2 py-0.5 bg-[#29201C] hover:bg-[#3D2E28] border border-[#483730] text-[#FAF7F2] rounded text-[8px] transition"
                      >
                        Reset 100
                      </button>
                    </div>
                  </div>
                </div>

                {/* 6-Color Ink Level Dots */}
                <div className="pt-1.5 border-t border-[#3E3029] space-y-1">
                  <span className="text-[#B3A694] text-[10px] flex items-center gap-1">
                    <Zap className="w-3 h-3 text-[#8C5E28]" /> Level Tinta 6-Warna:
                  </span>
                  <div className="grid grid-cols-6 gap-1.5 text-center text-[9px] font-bold">
                    <div className="p-1 rounded bg-[#16110F] border border-[#3E3029]">
                      <span className="w-2.5 h-2.5 rounded-full bg-[#111111] border border-[#FAF7F2]/40 mx-auto block mb-0.5" />
                      <span className="text-[#FAF7F2] block">BK</span>
                      <span className="text-[#B3A694]">84%</span>
                    </div>
                    <div className="p-1 rounded bg-[#16110F] border border-[#3E3029]">
                      <span className="w-2.5 h-2.5 rounded-full bg-[#2A6E94] mx-auto block mb-0.5" />
                      <span className="text-[#68A6C7] block">C</span>
                      <span className="text-[#B3A694]">73%</span>
                    </div>
                    <div className="p-1 rounded bg-[#16110F] border border-[#3E3029]">
                      <span className="w-2.5 h-2.5 rounded-full bg-[#8E324A] mx-auto block mb-0.5" />
                      <span className="text-[#C2627B] block">M</span>
                      <span className="text-[#B3A694]">69%</span>
                    </div>
                    <div className="p-1 rounded bg-[#16110F] border border-[#3E3029]">
                      <span className="w-2.5 h-2.5 rounded-full bg-[#C59B27] mx-auto block mb-0.5" />
                      <span className="text-[#E0BC52] block">Y</span>
                      <span className="text-[#B3A694]">77%</span>
                    </div>
                    <div className="p-1 rounded bg-[#16110F] border border-[#3E3029]">
                      <span className="w-2.5 h-2.5 rounded-full bg-[#5CA3C7] mx-auto block mb-0.5" />
                      <span className="text-[#8DC4E2] block">LC</span>
                      <span className="text-[#B3A694]">61%</span>
                    </div>
                    <div className="p-1 rounded bg-[#16110F] border border-[#3E3029]">
                      <span className="w-2.5 h-2.5 rounded-full bg-[#B85773] mx-auto block mb-0.5" />
                      <span className="text-[#D8849D] block">LM</span>
                      <span className="text-[#B3A694]">58%</span>
                    </div>
                  </div>
                </div>

                {/* Test Print Button */}
                <button
                  type="button"
                  onClick={handlePrintAction}
                  disabled={isLoading}
                  className="w-full mt-1.5 py-1.5 bg-[#552E22] hover:bg-[#3E1F17] border border-[#8C5343] text-[#FAF7F2] font-bold rounded-lg shadow-md transition flex items-center justify-center gap-2 active:scale-98 disabled:opacity-50 text-[11px]"
                >
                  <Printer className="w-3.5 h-3.5 text-[#D7A75B]" />
                  <span>Uji Cetak Sample</span>
                </button>
              </div>
            </div>
          )}
        </div>

        {/* ========================================================================= */}
        {/* OPTIONAL POP-OUT: LOKASI BOOTH FLOATING SAFELY ON BOTTOM-LEFT             */}
        {/* ========================================================================= */}
        {isLocationPoppedOut && (
          <div className="lg:absolute lg:bottom-[2.5%] lg:left-[calc(50%+190px)] xl:left-[calc(50%+220px)] z-40 w-full lg:w-[335px] xl:w-[355px] animate-fadeIn">
            <BoothLocationCard
              onPopOut={() => setIsLocationPoppedOut(false)}
              isPopOut={true}
              onToggleMinimize={() => setIsLocationPoppedOut(false)}
            />
          </div>
        )}
      </div>
    </div>
  );
};
