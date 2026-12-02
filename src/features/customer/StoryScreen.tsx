import React, { useState, useEffect, useRef } from 'react';
import { ArrowLeft, ArrowRight, Sparkles, Check, Camera, Video, User } from 'lucide-react';
import { useBoothStore } from '../../stores/useBoothStore';
import { useBoothConfigStore } from '../../stores/useBoothConfigStore';
import { SessionHeaderTimer } from '../../components/customer/SessionHeaderTimer';

interface StoryScreenProps {
  onSelectStory: (story: { title: string; subtitle: string; edition: string; location: string }) => void;
  onBack: () => void;
}

export const StoryScreen: React.FC<StoryScreenProps> = ({ onSelectStory, onBack }) => {
  const { 
    selectFrame, 
    selectedFrame: currentSavedFrame, 
    isSessionTimerRunning, 
    startSessionCountdown,
    completedFrameShoots 
  } = useBoothStore();

  // Start session countdown when customer begins frame selection
  useEffect(() => {
    if (!isSessionTimerRunning) {
      startSessionCountdown(360);
    }
  }, [isSessionTimerRunning, startSessionCountdown]);

  const { frames: configFrames } = useBoothConfigStore();
  const frames = configFrames.filter(f => f.isActive).length > 0
    ? configFrames.filter(f => f.isActive)
    : configFrames;

  const defaultFallbackFrame = {
    id: "frame1",
    title: "Madiun Chronicle",
    subtitle: "Heritage Edition",
    description: "4 Slot Foto • Desain surat kabar klasik",
    image: "/assets/FramePhoto/Frame1.png",
    sample: "/assets/cover_couple.jpg",
    slots: 4,
    tag: "4 Foto",
    edition: "#01842",
    isActive: true,
    primarySlot: { top: 22.4, left: 28.5, width: 42.8, height: 25.5, label: "SLOT 1" },
    secondarySlots: []
  };

  const [filterSlot, setFilterSlot] = useState<number | 'ALL'>('ALL');
  const [selectedFrame, setSelectedFrame] = useState(
    frames.find((f) => f.id === currentSavedFrame?.id) || frames[0] || defaultFallbackFrame
  );
  const activeFrame = selectedFrame || frames[0] || defaultFallbackFrame;
  const primarySlot = activeFrame.primarySlot || defaultFallbackFrame.primarySlot;
  const secondarySlots = activeFrame.secondarySlots || [];
  const [previewMode, setPreviewMode] = useState<'LIVE' | 'SAMPLE'>('LIVE');
  const [hasWebcam, setHasWebcam] = useState<boolean>(false);

  const videoRef = useRef<HTMLVideoElement | null>(null);

  // Initialize live camera stream
  useEffect(() => {
    let stream: MediaStream | null = null;

    const startCamera = async () => {
      try {
        if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
          stream = await navigator.mediaDevices.getUserMedia({
            video: { facingMode: 'user', width: { ideal: 1280 }, height: { ideal: 720 } },
            audio: false
          });
          if (videoRef.current) {
            videoRef.current.srcObject = stream;
            setHasWebcam(true);
          }
        }
      } catch (err) {
        console.warn('Webcam stream not available, using fallback:', err);
        setHasWebcam(false);
      }
    };

    startCamera();

    return () => {
      if (stream) {
        stream.getTracks().forEach((track) => track.stop());
      }
    };
  }, []);

  // Sync frame presets from Windows backend on mount
  useEffect(() => {
    useBoothConfigStore.getState().syncWithBackend().catch(() => {});
  }, []);

  const filteredFrames = filterSlot === 'ALL'
    ? frames
    : frames.filter((f) => f.slots === filterSlot);

  const handleConfirmSelection = () => {
    selectFrame({
      id: selectedFrame.id,
      name: selectedFrame.title,
      subtitle: selectedFrame.subtitle,
      description: selectedFrame.description,
      image: selectedFrame.image,
      slots: selectedFrame.slots,
      primarySlot: selectedFrame.primarySlot,
      secondarySlots: selectedFrame.secondarySlots
    });

    onSelectStory({
      title: selectedFrame.title,
      subtitle: selectedFrame.subtitle,
      edition: selectedFrame.edition,
      location: "Amerta Studio, Madiun"
    });
  };

  return (
    <div className="w-full h-full min-h-screen flex flex-col bg-[#F4EFE6] text-[#1C1613] p-4 sm:p-6 md:p-8 select-none relative box-border border-[6px] border-[#1C1613] overflow-hidden justify-between animate-pageReveal">
      
      {/* ========================================================================= */}
      {/* 1. TOP HEADER STRIP WITH LIVE SESSION COUNTDOWN TIMER                     */}
      {/* ========================================================================= */}
      <div className="w-full flex items-center justify-between pb-2 border-b-2 border-[#1C1613]/25 flex-shrink-0 animate-fadeIn gap-3">
        {/* Back Button */}
        <button
          onClick={onBack}
          className="flex items-center gap-2 text-base sm:text-xl font-sans font-bold text-[#1C1613] hover:text-[#5A181A] transition-colors cursor-pointer group py-1 px-3 rounded-lg hover:bg-[#EAE1CF]/70"
        >
          <ArrowLeft className="w-5 h-5 sm:w-6 sm:h-6 transition-transform group-hover:-translate-x-1 text-[#1C1613]" />
          <span>Kembali</span>
        </button>

        {/* Global Live Session Countdown Timer */}
        <SessionHeaderTimer />

        {/* Multi-Frame Count Badge */}
        <div className="text-right flex items-center gap-2">
          {completedFrameShoots.length > 0 && (
            <span className="bg-[#5A181A] text-[#FAF6EE] text-xs font-mono font-bold px-2.5 py-1 rounded-full shadow-xs">
              FRAME KE-{completedFrameShoots.length + 1}
            </span>
          )}
          <span className="text-xs sm:text-sm md:text-base font-mono font-black text-[#715C47] tracking-widest uppercase">
            STEP 02 / 04
          </span>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* 2. TITLE & SUBTITLE HEADLINE                                              */}
      {/* ========================================================================= */}
      <div className="text-center py-1 flex-shrink-0">
        <h1 
          className="text-2xl sm:text-3xl md:text-4xl font-serif font-black tracking-wide text-[#1C1613] uppercase leading-tight"
          style={{ fontFamily: "'Playfair Display', Georgia, serif" }}
        >
          PILIH FRAME FAVORITMU
        </h1>
        <p className="text-xs sm:text-sm font-sans font-medium text-[#55473E] mt-0.5">
          Wajah kamu otomatis pas di dalam slot frame koran live di bawah ini
        </p>
      </div>

      {/* ========================================================================= */}
      {/* 3. HERO: LIVE CAMERA EMBEDDED INSIDE TRANSPARENT FRAME CUTOUT             */}
      {/* ========================================================================= */}
      <div className="w-full flex-1 max-h-[52vh] sm:max-h-[55vh] min-h-0 bg-[#FAF7F2] border-[3px] border-[#1C1613] rounded-2xl p-3 shadow-2xl relative flex flex-col justify-between overflow-hidden my-1">
        
        {/* Top Floating Badge & Live Indicator */}
        <div className="w-full flex items-center justify-between pb-1.5 border-b border-[#1C1613]/15 flex-shrink-0 z-10">
          <div className="flex items-center gap-2">
            <span className="flex items-center gap-1.5 bg-[#5A181A] text-[#FAF6EE] px-3 py-1 rounded-full text-xs font-mono font-bold uppercase tracking-wider shadow-sm">
              <span className="w-2 h-2 rounded-full bg-red-400 animate-ping inline-block" />
              <span>● LIVE CAMERA FIT IN FRAME</span>
            </span>
            <span className="hidden sm:inline-block font-serif font-bold text-xs text-[#715C47]">
              • {selectedFrame.title} ({selectedFrame.slots} Slot)
            </span>
          </div>

          {/* Toggle Button: Live Camera vs Sample Result */}
          <div className="flex items-center gap-1 bg-[#EAE1CF] p-0.5 rounded-lg border border-[#1C1613]/30">
            <button
              type="button"
              onClick={() => setPreviewMode('LIVE')}
              className={`text-[10px] sm:text-xs font-mono font-bold px-2.5 py-1 rounded transition-all cursor-pointer flex items-center gap-1 ${
                previewMode === 'LIVE'
                  ? 'bg-[#5A181A] text-[#FAF6EE] shadow-xs'
                  : 'text-[#1C1613] hover:text-[#5A181A]'
              }`}
            >
              <Video className="w-3 h-3" />
              <span>KAMERA LIVE</span>
            </button>
            <button
              type="button"
              onClick={() => setPreviewMode('SAMPLE')}
              className={`text-[10px] sm:text-xs font-mono font-bold px-2.5 py-1 rounded transition-all cursor-pointer flex items-center gap-1 ${
                previewMode === 'SAMPLE'
                  ? 'bg-[#5A181A] text-[#FAF6EE] shadow-xs'
                  : 'text-[#1C1613] hover:text-[#5A181A]'
              }`}
            >
              <span>CONTOH CETAK</span>
            </button>
          </div>
        </div>

        {/* Center Live Frame Display Area */}
        <div className="flex-1 w-full min-h-0 relative flex items-center justify-center p-1 overflow-hidden bg-[#F5EFE6]/70 rounded-xl">
          
          {/* Newspaper BroadSheet Poster Frame Box */}
          <div className="relative h-full w-auto max-w-full aspect-[941/1672] rounded-xl overflow-hidden border-[3px] border-[#1C1613] shadow-2xl bg-[#FAF7F2] flex items-center justify-center">
            
            {previewMode === 'LIVE' ? (
              <>
                {/* 1. Base Newspaper Paper Color */}
                <div className="absolute inset-0 bg-[#FAF7F2]" />

                {/* 2. PRIMARY LIVE CAMERA FEED (FIT EXACTLY INSIDE THE MAIN BIGGEST CUTOUT SLOT) */}
                <div
                  className="absolute overflow-hidden z-10 bg-[#1C1613] border-2 border-[#1C1613]/50 shadow-inner rounded-xs transition-all duration-300"
                  style={{
                    top: `${primarySlot.top}%`,
                    left: `${primarySlot.left}%`,
                    width: `${primarySlot.width}%`,
                    height: `${primarySlot.height}%`
                  }}
                >
                  <video
                    ref={videoRef}
                    autoPlay
                    playsInline
                    muted
                    className={`w-full h-full object-cover -scale-x-100 ${
                      hasWebcam ? 'opacity-100' : 'hidden'
                    }`}
                  />

                  {/* Fallback image if webcam is inactive */}
                  {!hasWebcam && (
                    <div className="relative w-full h-full">
                      <img 
                        src="/assets/cover_couple.jpg" 
                        alt="Live Guest Pose" 
                        className="w-full h-full object-cover"
                      />
                      <div className="absolute inset-0 bg-black/25 flex items-center justify-center">
                        <Camera className="w-8 h-8 text-white/90 animate-pulse" />
                      </div>
                    </div>
                  )}

                  {/* Live Stream Pulse Badge */}
                  <div className="absolute top-1.5 left-1.5 bg-red-600 text-white text-[9px] font-mono font-black px-1.5 py-0.5 rounded shadow-sm flex items-center gap-1 z-30">
                    <span className="w-1.5 h-1.5 rounded-full bg-white animate-ping" />
                    <span>LIVE</span>
                  </div>
                </div>

                {/* 3. SECONDARY SLOTS (PREVIEW PLACEHOLDERS FOR NEXT SHOTS) */}
                {secondarySlots.map((slot, idx) => (
                  <div
                    key={idx}
                    className="absolute overflow-hidden z-10 bg-[#EAE1CF] border-2 border-[#1C1613]/40 rounded-xs flex flex-col items-center justify-center p-1 shadow-inner text-center transition-all duration-300"
                    style={{
                      top: `${slot.top}%`,
                      left: `${slot.left}%`,
                      width: `${slot.width}%`,
                      height: `${slot.height}%`
                    }}
                  >
                    <User className="w-5 h-5 text-[#5A181A]/60 mb-0.5" />
                    <span className="font-mono text-[9px] font-black text-[#5A181A] uppercase tracking-wider">
                      {slot.label}
                    </span>
                  </div>
                ))}

                {/* 4. CRISP PNG FRAME OVERLAY ON TOP (TRANSPARENT CUTOUTS REVEAL THE LIVE VIDEO UNDERNEATH) */}
                <img 
                  src={activeFrame.image} 
                  alt={activeFrame.title} 
                  className="absolute inset-0 w-full h-full object-fill pointer-events-none z-20"
                />
              </>
            ) : (
              /* Sample Real Result Mode */
              <img 
                src={selectedFrame.sample || selectedFrame.image} 
                alt={selectedFrame.title} 
                className="w-full h-full object-contain"
              />
            )}

            {/* Bottom Total Slots Pill */}
            <div className="absolute bottom-2 left-2 bg-[#1C1613]/90 text-[#FAF6EE] text-[9px] font-mono font-bold px-2 py-0.5 rounded uppercase tracking-wider backdrop-blur-xs z-30">
              {selectedFrame.slots} POSE AKAN DIAMBIL
            </div>
          </div>

        </div>

      </div>

      {/* ========================================================================= */}
      {/* 4. FILTER PILLS BAR (SEMUA, 2 FOTO, 3 FOTO, 4 FOTO)                       */}
      {/* ========================================================================= */}
      <div className="flex items-center justify-center gap-2 py-1 flex-shrink-0">
        {[
          { label: 'Semua Frame', value: 'ALL' },
          { label: '2 Foto', value: 2 },
          { label: '3 Foto', value: 3 },
          { label: '4 Foto', value: 4 },
        ].map((tab) => {
          const isActive = filterSlot === tab.value;
          return (
            <button
              key={tab.label}
              type="button"
              onClick={() => setFilterSlot(tab.value as any)}
              className={`text-xs sm:text-sm font-mono font-bold px-4 py-1.5 rounded-full border-2 transition-all cursor-pointer ${
                isActive
                  ? 'bg-[#5A181A] border-[#1C1613] text-[#FAF6EE] shadow-md scale-105'
                  : 'bg-[#FAF7F2] border-[#1C1613]/30 text-[#1C1613] hover:border-[#1C1613] hover:bg-[#FFFDF9]'
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* ========================================================================= */}
      {/* 5. TOUCH-FRIENDLY HORIZONTAL CAROUSEL OF LARGE FRAME CARDS                */}
      {/* ========================================================================= */}
      <div className="w-full flex items-center gap-3 overflow-x-auto py-1 px-1 custom-scrollbar flex-shrink-0">
        {filteredFrames.map((frame) => {
          const isSelected = selectedFrame.id === frame.id;
          return (
            <div
              key={frame.id}
              onClick={() => setSelectedFrame(frame)}
              className={`flex-shrink-0 w-36 sm:w-44 md:w-48 p-2.5 rounded-2xl border-[3px] transition-all duration-200 cursor-pointer flex flex-col justify-between relative group select-none ${
                isSelected
                  ? 'bg-[#FAF7F2] border-[#5A181A] shadow-2xl scale-[1.04] ring-3 ring-[#5A181A]/30 -translate-y-1'
                  : 'bg-[#FAF7F2]/75 border-[#1C1613]/30 hover:border-[#1C1613] hover:bg-[#FFFDF9] hover:shadow-md'
              }`}
            >
              {/* Top Slot Pill */}
              <div className="flex items-center justify-between gap-1 mb-1">
                <span className={`text-[10px] font-mono font-black px-2 py-0.5 rounded-md uppercase tracking-wider ${
                  isSelected
                    ? 'bg-[#5A181A] text-[#FAF6EE]'
                    : 'bg-[#EAE1CF] text-[#5A181A]'
                }`}>
                  {frame.slots} FOTO
                </span>

                {isSelected && (
                  <span className="flex items-center gap-0.5 text-[10px] font-mono font-extrabold text-[#5A181A]">
                    <Sparkles className="w-3 h-3" /> DIPILIH
                  </span>
                )}
              </div>

              {/* Thumbnail Image Box */}
              <div className="w-full h-24 sm:h-28 bg-white border-2 border-[#1C1613] rounded-xl overflow-hidden p-1 shadow-inner flex items-center justify-center my-1 bg-gradient-to-b from-[#FAF7F2] to-[#ECE5D8]">
                <img 
                  src={frame.image} 
                  alt={frame.title} 
                  className="w-full h-full object-contain group-hover:scale-105 transition-transform duration-200"
                  onError={(e) => {
                    (e.target as HTMLImageElement).src = '/assets/cover_couple.jpg';
                  }}
                />
              </div>

              {/* Title & Selected Indicator */}
              <div className="mt-1 pt-1 border-t border-[#1C1613]/15 flex items-center justify-between">
                <div className="min-w-0 pr-1">
                  <h3 
                    className="text-xs sm:text-sm font-serif font-black text-[#1C1613] truncate leading-tight uppercase"
                    style={{ fontFamily: "'Playfair Display', Georgia, serif" }}
                  >
                    {frame.title}
                  </h3>
                  <p className="text-[10px] font-mono text-[#715C47] truncate">
                    {frame.subtitle}
                  </p>
                </div>

                {/* Big Selected Circle Badge */}
                <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center flex-shrink-0 transition-all ${
                  isSelected
                    ? 'bg-[#5A181A] border-[#1C1613] text-[#FAF6EE] scale-110 shadow-xs'
                    : 'border-[#1C1613]/30 text-transparent'
                }`}>
                  <Check className="w-3.5 h-3.5 stroke-[3]" />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* ========================================================================= */}
      {/* 6. PROMINENT BOTTOM CTA BUTTON                                            */}
      {/* ========================================================================= */}
      <div className="w-full pt-1 flex-shrink-0">
        <button
          onClick={handleConfirmSelection}
          className="w-full py-4 sm:py-4.5 bg-[#5A181A] hover:bg-[#431213] text-[#FAF6EE] rounded-2xl font-mono font-black text-base sm:text-lg tracking-widest uppercase flex items-center justify-center gap-3 shadow-2xl hover:shadow-3xl transition-all duration-200 active:scale-[0.99] cursor-pointer group border-2 border-[#1C1613]"
        >
          <span>GUNAKAN FRAME INI</span>
          <ArrowRight className="w-6 h-6 transition-transform group-hover:translate-x-1.5" />
        </button>
      </div>

    </div>
  );
};
