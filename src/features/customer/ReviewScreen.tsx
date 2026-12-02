import React, { useRef, useState, useEffect } from 'react';
import { RefreshCw, Check, RotateCcw, LayoutGrid, Camera } from 'lucide-react';
import { useBoothStore } from '../../stores/useBoothStore';
import { useBoothConfigStore, type FrameItem } from '../../stores/useBoothConfigStore';
import { getFrameSlots } from '../../utils/frameSlots';
import { SessionHeaderTimer } from '../../components/customer/SessionHeaderTimer';

interface ReviewScreenProps {
  photoUrl: string;
  onConfirm: () => void;
  onRetake: () => void;
  onTakeAnotherFrame?: () => void;
}

export const ReviewScreen: React.FC<ReviewScreenProps> = ({ 
  onConfirm, 
  onRetake
}) => {
  const { 
    selectedFrame, 
    selectFrame,
    capturedPhotos, 
    clearCapturedPhotos, 
    setRetakeTargetSlot,
    saveCompletedFrameShoot,
    selectedFilter,
    sessionTimeLeft,
    completedFrameShoots
  } = useBoothStore();
  
  const { frames: configFrames } = useBoothConfigStore();
  const availableFrames = configFrames.filter(f => f.isActive).length > 0
    ? configFrames.filter(f => f.isActive)
    : configFrames;

  // Dynamic slot coordinates synchronized with backend Windows and Admin builder
  const frameSlots = getFrameSlots(selectedFrame, configFrames);
  const totalSlots = selectedFrame?.slots || frameSlots.length;

  // Retake all shots from scratch for this frame
  const handleRetakeAll = () => {
    clearCapturedPhotos();
    setRetakeTargetSlot('ALL');
    onRetake();
  };

  // Retake a specific target slot (Slot 1, Slot 2, etc.)
  const handleRetakeSpecificSlot = (slotIndex: number) => {
    setRetakeTargetSlot(slotIndex);
    onRetake();
  };

  // Switch to another frame directly in-place: save current shoot and start capture for new frame
  const handleDirectSwitchFrame = (frame: FrameItem) => {
    // 1. Save current frame if it has photos
    if (capturedPhotos.length > 0) {
      saveCompletedFrameShoot({
        frameId: selectedFrame?.id || 'frame1',
        frameName: selectedFrame?.name || 'Madiun Chronicle',
        frameSubtitle: selectedFrame?.subtitle || 'Heritage Editorial Edition',
        frameImage: selectedFrame?.image || '/assets/FramePhoto/Frame1.png',
        slots: totalSlots,
        slotPhotos: [...capturedPhotos],
        filter: selectedFilter
      });
    }

    // 2. Switch active frame
    selectFrame({
      id: frame.id,
      name: frame.title,
      subtitle: frame.subtitle,
      description: frame.description,
      image: frame.image,
      slots: frame.slots,
      primarySlot: frame.primarySlot,
      secondarySlots: frame.secondarySlots
    });

    // 3. Clear transient photo buffer and start capture for new frame
    clearCapturedPhotos();
    setRetakeTargetSlot(null);
    onRetake();
  };

  // Dynamic accurate 9:16 aspect ratio calculation to prevent any distortion or squishing
  const posterContainerRef = useRef<HTMLDivElement>(null);
  const [posterSize, setPosterSize] = useState<{ width: number; height: number } | null>(null);

  useEffect(() => {
    if (!posterContainerRef.current) return;

    const updateSize = () => {
      if (!posterContainerRef.current) return;
      const { clientWidth, clientHeight } = posterContainerRef.current;
      if (clientWidth <= 0 || clientHeight <= 0) return;

      // Available space with padding considered
      const maxW = Math.max(120, clientWidth - 28);
      const maxH = Math.max(180, clientHeight - 28);

      // Target aspect ratio is 9 / 16 (0.5625)
      let w = maxW;
      let h = Math.round(w * (16 / 9));

      if (h > maxH) {
        h = maxH;
        w = Math.round(h * (9 / 16));
      }

      setPosterSize({ width: w, height: h });
    };

    updateSize();
    const ro = new ResizeObserver(updateSize);
    ro.observe(posterContainerRef.current);
    return () => ro.disconnect();
  }, []);

  return (
    <div className="w-full h-full max-h-screen flex flex-col bg-[#F4EFE6] text-[#1C1613] p-3 sm:p-5 select-none relative box-border border-[6px] border-[#1C1613] overflow-hidden justify-between animate-pageReveal">
      
      {/* ========================================================================= */}
      {/* 1. TOP HEADER STRIP WITH LARGE PROMINENT TIMER                            */}
      {/* ========================================================================= */}
      <div className="w-full flex items-center justify-between pb-2 border-b-2 border-[#1C1613]/25 flex-shrink-0 animate-fadeIn gap-3">
        <button
          onClick={handleRetakeAll}
          className="flex items-center gap-2 text-xs sm:text-sm font-mono font-bold text-[#1C1613] hover:text-[#5A181A] transition-colors cursor-pointer group py-2 px-4 rounded-xl hover:bg-[#EAE1CF] border-2 border-[#1C1613]/30 bg-[#FAF7F2] shadow-sm"
        >
          <RotateCcw className="w-4 h-4 transition-transform group-hover:-rotate-90 text-[#5A181A]" />
          <span>Ulang Semua Slot</span>
        </button>

        {/* Global Large Session Countdown Timer */}
        <SessionHeaderTimer />

        <div className="text-right flex items-center gap-2">
          {completedFrameShoots.length > 0 && (
            <span className="bg-[#5A181A] text-[#FAF6EE] text-xs font-mono font-black px-3.5 py-1 rounded-full shadow-sm">
              {completedFrameShoots.length} FRAME TERSIMPAN
            </span>
          )}
          <span className="text-xs sm:text-sm font-mono font-black text-[#715C47] tracking-widest uppercase">
            STEP 04 / 04
          </span>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* 2. TITLE SECTION                                                          */}
      {/* ========================================================================= */}
      <div className="text-center py-1 flex-shrink-0">
        <h1 
          className="text-2xl sm:text-3xl md:text-4xl font-serif font-black tracking-wide text-[#1C1613] uppercase leading-tight"
          style={{ fontFamily: "'Playfair Display', Georgia, serif" }}
        >
          TINJAU HASIL & RETAKE FOTO
        </h1>
        <p className="text-xs sm:text-sm font-sans font-medium text-[#55473E] mt-0.5">
          Sentuh tombol <strong>Retake</strong> di tiap slot untuk foto ulang, atau <strong>Pilih Frame Lain</strong> di bawah untuk berfoto lagi.
        </p>
      </div>

      {/* ========================================================================= */}
      {/* 3. MAIN SPLIT VIEW: BALANCED 6/6 PROPORTIONAL POSTER (LEFT) + CONTROLS (RIGHT) */}
      {/* ========================================================================= */}
      <div className="w-full flex-1 grid grid-cols-12 gap-4 sm:gap-5 my-1 min-h-0 items-stretch overflow-hidden">
        
        {/* Left Column: STRICT 9:16 NATURAL NEWSPAPER POSTER (100% UN-DISTORTED, NEVER GEPENG) */}
        <div 
          ref={posterContainerRef}
          className="col-span-12 lg:col-span-6 bg-[#FAF7F2] border-[3px] border-[#1C1613] rounded-3xl p-3 sm:p-4 shadow-2xl relative flex items-center justify-center overflow-hidden min-h-0"
        >
          <div 
            className="relative rounded-2xl overflow-hidden border-[4px] border-[#1C1613] shadow-2xl bg-[#FAF7F2] flex items-center justify-center flex-shrink-0 transition-all duration-150"
            style={{
              width: posterSize ? `${posterSize.width}px` : '100%',
              height: posterSize ? `${posterSize.height}px` : 'auto',
              aspectRatio: '9 / 16',
              maxWidth: '100%',
              maxHeight: '100%'
            }}
          >
            
            {/* Base Paper */}
            <div className="absolute inset-0 bg-[#FAF7F2]" />

            {/* Render Real Captured Photos in their exact slots */}
            {frameSlots.slice(0, totalSlots).map((slot, idx) => {
              const photo = capturedPhotos[idx] || capturedPhotos[0] || '/assets/cover_couple.jpg';

              return (
                <div
                  key={idx}
                  onClick={() => handleRetakeSpecificSlot(idx)}
                  className="absolute overflow-hidden z-10 rounded-xs bg-[#1C1613] border border-[#1C1613]/50 shadow-inner group cursor-pointer"
                  style={{
                    top: `${slot.top}%`,
                    left: `${slot.left}%`,
                    width: `${slot.width}%`,
                    height: `${slot.height}%`
                  }}
                  title={`Klik untuk foto ulang Slot ${idx + 1}`}
                >
                  <img 
                    src={photo} 
                    alt={`Slot Photo ${idx + 1}`} 
                    className="w-full h-full object-cover group-hover:brightness-90 transition"
                  />
                  {/* Hover Quick Retake Button */}
                  <div className="absolute inset-0 bg-black/55 opacity-0 group-hover:opacity-100 transition flex items-center justify-center text-white font-mono text-xs font-bold gap-1.5 pointer-events-none p-1 text-center">
                    <RefreshCw className="w-4 h-4 animate-spin text-[#E5A93C]" />
                    <span>Retake Slot #{idx + 1}</span>
                  </div>
                </div>
              );
            })}

            {/* Crisp Newspaper Frame Overlay (object-fill matches slots 1:1) */}
            <img 
              src={selectedFrame?.image || '/assets/FramePhoto/Frame1.png'} 
              alt={selectedFrame?.name || 'Newspaper Frame'} 
              className="absolute inset-0 w-full h-full object-fill pointer-events-none z-20"
            />

            {/* Stamp Badge */}
            <div className="absolute top-3 right-3 bg-[#5A181A] text-[#FAF6EE] text-[9px] sm:text-[10px] font-mono font-black px-2.5 py-1 rounded uppercase tracking-widest shadow-md z-30 border border-[#FAF6EE]/30">
              CETAKAN ASLI AMERTA
            </div>
          </div>
        </div>

        {/* Right Column: LARGE DETAIL POSE SLOTS + NO-SCROLL DOWNWARD FRAME CARDS */}
        <div className="col-span-12 lg:col-span-6 flex flex-col gap-4 bg-[#FAF7F2] border-[3px] border-[#1C1613] rounded-3xl p-4 sm:p-5 shadow-xl min-h-0 overflow-y-auto">
          
          {/* Section 1: Detail Pose Tiap Slot (LARGE TOUCH-FRIENDLY CARDS) */}
          <div className="flex flex-col gap-2.5 flex-shrink-0">
            <div className="flex items-center justify-between pb-1.5 border-b-2 border-[#1C1613]/20">
              <span className="text-sm sm:text-base font-mono font-black text-[#5A181A] uppercase tracking-wider flex items-center gap-2">
                <span>1. DETAIL POSE TIAP SLOT</span>
                <span className="bg-[#EAE1CF] px-3 py-0.5 rounded-full text-xs text-[#1C1613] font-mono font-bold">
                  {totalSlots} FOTO
                </span>
              </span>
              <span className="text-xs font-mono font-bold text-[#715C47]">
                SENTUH UNTUK RETAKE
              </span>
            </div>

            {/* Large 2-Column Grid of Slots (Clear face & pose preview) */}
            <div className="grid grid-cols-2 gap-3 sm:gap-4">
              {Array.from({ length: totalSlots }).map((_, idx) => {
                const photo = capturedPhotos[idx] || capturedPhotos[0] || '/assets/cover_couple.jpg';
                const label = frameSlots[idx]?.label || `SLOT ${idx + 1}`;

                return (
                  <div 
                    key={idx}
                    className="bg-[#EAE1CF] border-2 border-[#1C1613]/30 rounded-2xl p-3 flex flex-col gap-2.5 shadow-sm hover:border-[#5A181A] transition group"
                  >
                    {/* Header Slot Label & Status Badge */}
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-xs sm:text-sm font-black text-[#5A181A]">
                        {label}
                      </span>
                      <span className="text-[10px] font-mono font-black text-green-800 bg-green-100 px-2 py-0.5 rounded-full border border-green-300">
                        ✓ OK
                      </span>
                    </div>

                    {/* Big Photo Preview */}
                    <div className="w-full h-32 sm:h-36 bg-black rounded-xl overflow-hidden border-2 border-[#1C1613]/30 relative shadow-inner group-hover:scale-[1.01] transition duration-200">
                      <img 
                        src={photo} 
                        alt={`Preview Slot ${idx + 1}`} 
                        className="w-full h-full object-cover"
                      />
                      <div className="absolute top-1.5 left-1.5 bg-black/75 text-white font-mono text-[9px] font-black px-1.5 py-0.5 rounded">
                        POSE #{idx + 1}
                      </div>
                    </div>

                    {/* Big Touch Retake Button */}
                    <button
                      type="button"
                      onClick={() => handleRetakeSpecificSlot(idx)}
                      className="w-full py-2.5 px-3 bg-white hover:bg-[#5A181A] hover:text-white text-[#1C1613] border-2 border-[#1C1613] rounded-xl font-mono text-xs sm:text-sm font-black flex items-center justify-center gap-2 cursor-pointer transition shadow-xs active:scale-95"
                    >
                      <RefreshCw className="w-4 h-4" />
                      <span>Retake Slot Ini</span>
                    </button>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Section 2: FOTO LAGI DENGAN FRAME LAIN (NO SCROLL CONTAINER - FLOWS DOWNWARD IN NATURAL SPACE) */}
          <div className="bg-[#EAE1CF]/90 border-2 border-[#1C1613]/30 rounded-2xl p-4 flex flex-col gap-3 flex-shrink-0">
            <div className="flex items-center justify-between pb-1.5 border-b border-[#1C1613]/20">
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-lg bg-[#5A181A] text-white flex items-center justify-center">
                  <LayoutGrid className="w-4 h-4" />
                </div>
                <div>
                  <span className="text-xs sm:text-sm font-mono font-black text-[#5A181A] uppercase block">
                    2. FOTO LAGI DENGAN FRAME LAIN
                  </span>
                  <span className="text-[11px] font-sans text-[#55473E] block">
                    Sentuh salah satu frame di bawah untuk simpan hasil ini & langsung foto frame baru
                  </span>
                </div>
              </div>

              <span className="text-xs font-mono font-black text-emerald-900 bg-emerald-100 border border-emerald-300 px-3 py-1 rounded-full shadow-2xs">
                {sessionTimeLeft > 30 ? 'WAKTU MASIH ADA' : 'WAKTU HAMPIR HABIS'}
              </span>
            </div>

            {/* Natural Downward Grid (NO INTERNAL SCROLLBAR - FULLY VISIBLE & CLICK-FOCUSED) */}
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
              {availableFrames.map((frame) => {
                const isCurrent = frame.id === selectedFrame.id;

                return (
                  <div
                    key={frame.id}
                    onClick={() => handleDirectSwitchFrame(frame)}
                    className={`flex flex-col items-center bg-[#FAF7F2] border-2 rounded-2xl p-2.5 cursor-pointer transition-all shadow-md group ${
                      isCurrent
                        ? 'border-[#5A181A] ring-3 ring-[#5A181A]/40 bg-[#FFFDF9]'
                        : 'border-[#1C1613]/30 hover:border-[#5A181A] hover:scale-[1.03] hover:shadow-lg'
                    }`}
                  >
                    {/* Frame Preview Poster */}
                    <div className="w-full aspect-[941/1672] rounded-xl overflow-hidden border border-[#1C1613]/25 relative bg-[#FAF7F2] shadow-inner flex items-center justify-center">
                      <img 
                        src={frame.image || '/assets/FramePhoto/Frame1.png'} 
                        alt={frame.title} 
                        className="w-full h-full object-fill group-hover:scale-105 transition duration-300"
                      />
                      {isCurrent && (
                        <div className="absolute top-1.5 right-1.5 bg-[#5A181A] text-white text-[8px] font-mono font-black px-1.5 py-0.5 rounded shadow">
                          SEDANG DIPAKAI
                        </div>
                      )}
                    </div>

                    <div className="w-full text-center mt-2">
                      <span className="font-serif font-black text-xs sm:text-sm text-[#1C1613] truncate block">
                        {frame.title}
                      </span>
                      <span className="text-[10px] font-mono font-bold text-[#5A181A] block">
                        {frame.slots} Slot Foto
                      </span>
                    </div>

                    <button
                      type="button"
                      className={`w-full mt-2 py-2 rounded-xl font-mono text-xs font-black uppercase flex items-center justify-center gap-1.5 transition ${
                        isCurrent
                          ? 'bg-[#EAE1CF] text-[#5A181A] border border-[#5A181A]/40'
                          : 'bg-[#5A181A] text-white group-hover:bg-[#431213]'
                      }`}
                    >
                      <Camera className="w-3.5 h-3.5" />
                      <span>{isCurrent ? 'Foto Ulang' : 'Pilih & Foto'}</span>
                    </button>
                  </div>
                );
              })}
            </div>
          </div>

        </div>

      </div>

      {/* ========================================================================= */}
      {/* 4. BOTTOM ACTION BAR                                                      */}
      {/* ========================================================================= */}
      <div className="w-full flex items-center justify-between gap-4 pt-2 flex-shrink-0">
        <button
          onClick={handleRetakeAll}
          className="w-1/3 py-4 border-2 border-[#1C1613] bg-[#FAF7F2] hover:bg-[#EAE1CF] rounded-2xl font-mono font-black text-xs sm:text-sm cursor-pointer flex items-center justify-center gap-2 shadow-md transition active:scale-98"
        >
          <RotateCcw className="w-4 h-4 text-[#5A181A]" />
          <span>FOTO ULANG SEMUA SLOT</span>
        </button>

        <button
          onClick={onConfirm}
          className="w-2/3 py-4 bg-[#5A181A] hover:bg-[#431213] text-[#FAF6EE] rounded-2xl font-mono font-black text-sm sm:text-base md:text-lg tracking-wider uppercase flex items-center justify-center gap-3 shadow-2xl hover:shadow-2xl transition-all duration-200 active:scale-[0.99] cursor-pointer border-2 border-[#1C1613]"
        >
          <Check className="w-6 h-6 text-[#E5A93C] stroke-[3]" />
          <span>PAKAI FOTO INI & PILIH FILTER ➔</span>
        </button>
      </div>

    </div>
  );
};
