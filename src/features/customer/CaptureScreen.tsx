import React, { useState, useEffect, useRef } from 'react';
import { Camera, Sparkles, Check, User, RefreshCw } from 'lucide-react';
import { useBoothStore } from '../../stores/useBoothStore';
import { useBoothConfigStore } from '../../stores/useBoothConfigStore';
import { getFrameSlots } from '../../utils/frameSlots';
import { SessionHeaderTimer } from '../../components/customer/SessionHeaderTimer';

interface CaptureScreenProps {
  onCaptureCompleted: () => void;
  performCaptureAction: () => Promise<boolean>;
  capturedPhotos: string[];
}

export const CaptureScreen: React.FC<CaptureScreenProps> = ({
  onCaptureCompleted,
  performCaptureAction,
  capturedPhotos
}) => {
  const { 
    selectedFrame, 
    addCapturedPhoto, 
    updateSlotPhoto, 
    retakeTargetSlot, 
    setRetakeTargetSlot 
  } = useBoothStore();
  const { frames: configFrames } = useBoothConfigStore();

  const isSingleSlotRetake = typeof retakeTargetSlot === 'number';

  // Dynamic slot coordinates synchronized with backend Windows and Admin builder
  const frameSlots = getFrameSlots(selectedFrame, configFrames);
  const totalShots = selectedFrame?.slots || frameSlots.length;
  const currentShotIndex = isSingleSlotRetake ? retakeTargetSlot + 1 : capturedPhotos.length + 1;

  // Timers
  const [shotCountdown, setShotCountdown] = useState(5); // 5 seconds per pose
  const [isCapturing, setIsCapturing] = useState(false);
  const [flash, setFlash] = useState(false);
  const [hasWebcam, setHasWebcam] = useState(false);

  const videoRef = useRef<HTMLVideoElement | null>(null);

  // Pose prompt suggestions
  const posePrompts = [
    { title: "POSE 1: HEADLINE UTAMA", desc: "Tersenyum hangat & sesuaikan posisi wajahmu di slot utama!" },
    { title: "POSE 2: GAYA BEBAS CERIA", desc: "Peace sign, senyum lebar, atau pose spontan!" },
    { title: "POSE 3: GAYA RETRO KLASIK", desc: "Ekspresi elegan editorial koran tempo doeloe!" },
    { title: "POSE 4: POSE PAMUNGKAS", desc: "Gaya terbaikmu untuk menutup lembaran koran!" },
  ];

  // 1. Initialize Live Webcam Feed
  useEffect(() => {
    let stream: MediaStream | null = null;

    const startCamera = async () => {
      try {
        if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
          stream = await navigator.mediaDevices.getUserMedia({
            video: { facingMode: 'user', width: { ideal: 1920 }, height: { ideal: 1080 } },
            audio: false
          });
          if (videoRef.current) {
            videoRef.current.srcObject = stream;
            setHasWebcam(true);
          }
        }
      } catch (err) {
        console.warn('Webcam stream not accessible, using fallback simulation:', err);
        setHasWebcam(false);
      }
    };

    startCamera();

    return () => {
      if (stream) {
        stream.getTracks().forEach((t) => t.stop());
      }
    };
  }, []);

  // 2. Automated Shot Countdown Loop
  useEffect(() => {
    if (!isSingleSlotRetake && currentShotIndex > totalShots) {
      onCaptureCompleted();
      return;
    }

    if (shotCountdown > 0 && !isCapturing) {
      const timer = setTimeout(() => {
        setShotCountdown((prev) => prev - 1);
      }, 1000);
      return () => clearTimeout(timer);
    } else if (shotCountdown === 0 && !isCapturing) {
      triggerCapture();
    }
  }, [shotCountdown, currentShotIndex, isCapturing, totalShots, isSingleSlotRetake]);

  // 3. Capture Real Shot from Laptop Camera Canvas
  const triggerCapture = async () => {
    setIsCapturing(true);
    setFlash(true);

    let photoDataUrl = '';

    // Snapshot direct from the live video stream element
    if (videoRef.current && videoRef.current.videoWidth > 0) {
      try {
        const canvas = document.createElement('canvas');
        canvas.width = videoRef.current.videoWidth;
        canvas.height = videoRef.current.videoHeight;
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.translate(canvas.width, 0);
          ctx.scale(-1, 1);
          ctx.drawImage(videoRef.current, 0, 0, canvas.width, canvas.height);
          photoDataUrl = canvas.toDataURL('image/jpeg', 0.95);
        }
      } catch (err) {
        console.warn('Canvas snapshot error:', err);
      }
    }

    // Fallback if camera stream snapshot failed
    if (!photoDataUrl) {
      photoDataUrl = '/assets/cover_couple.jpg';
    }

    // Update specific slot or append to capturedPhotos
    if (isSingleSlotRetake && typeof retakeTargetSlot === 'number') {
      updateSlotPhoto(retakeTargetSlot, photoDataUrl);
      setRetakeTargetSlot(null);
    } else {
      addCapturedPhoto(photoDataUrl);
    }

    setTimeout(() => setFlash(false), 250);

    // Call API capture in background (graceful fail)
    performCaptureAction().catch(() => {});
    setIsCapturing(false);

    if (!isSingleSlotRetake && currentShotIndex < totalShots) {
      setShotCountdown(5); // Reset 5s countdown for next pose
    } else {
      setTimeout(() => {
        onCaptureCompleted();
      }, 800);
    }
  };

  const currentPose = posePrompts[(currentShotIndex - 1) % posePrompts.length] || posePrompts[0];
  const activeSlotIndex = isSingleSlotRetake && typeof retakeTargetSlot === 'number'
    ? retakeTargetSlot 
    : Math.min(currentShotIndex - 1, totalShots - 1);

  return (
    <div className="w-full h-full min-h-screen flex flex-col bg-[#F4EFE6] text-[#1C1613] p-4 sm:p-6 md:p-8 select-none relative box-border border-[6px] border-[#1C1613] overflow-hidden justify-between animate-pageReveal">
      
      {/* Flash Shutter Whiteout Overlay */}
      {flash && (
        <div className="absolute inset-0 bg-white z-50 animate-ping opacity-95 pointer-events-none" />
      )}

      {/* ========================================================================= */}
      {/* 1. TOP HEADER STRIP: SISA WAKTU SESI + LOGO + SHOT COUNTER                */}
      {/* ========================================================================= */}
      <div className="w-full flex items-center justify-between pb-2.5 border-b-2 border-[#1C1613]/25 flex-shrink-0 animate-fadeIn gap-3">
        
        {/* Global Live Session Countdown Timer */}
        <SessionHeaderTimer />

        {/* Retake Mode or Normal Shot Progress Counter */}
        <div className="flex items-center gap-2 bg-[#5A181A] text-[#FAF6EE] border-2 border-[#1C1613] px-4 py-1.5 rounded-xl shadow-md">
          {isSingleSlotRetake ? (
            <>
              <RefreshCw className="w-4 h-4 text-[#E5A93C] animate-spin" />
              <div className="flex flex-col text-right">
                <span className="text-[9px] font-mono font-bold text-[#E5DCCB] uppercase leading-none">
                  FOTO ULANG
                </span>
                <span className="text-base sm:text-lg font-mono font-black tracking-widest leading-tight text-[#E5A93C]">
                  SLOT #{retakeTargetSlot + 1}
                </span>
              </div>
            </>
          ) : (
            <>
              <Camera className="w-4 h-4 text-[#D4C3A3]" />
              <div className="flex flex-col text-right">
                <span className="text-[9px] font-mono font-bold text-[#E5DCCB] uppercase leading-none">
                  SESI FOTO
                </span>
                <span className="text-base sm:text-lg font-mono font-black tracking-widest leading-tight">
                  SHOT {Math.min(currentShotIndex, totalShots)} / {totalShots}
                </span>
              </div>
            </>
          )}
        </div>
      </div>

      {/* ========================================================================= */}
      {/* 2. POSE GUIDANCE BAR                                                      */}
      {/* ========================================================================= */}
      <div className="w-full bg-[#FAF7F2] border-2 border-[#1C1613] rounded-xl py-2 px-4 shadow-sm flex items-center justify-between my-1 flex-shrink-0">
        <div className="flex items-center gap-2.5">
          <span className="w-7 h-7 rounded-full bg-[#5A181A] text-[#FAF6EE] flex items-center justify-center font-mono font-black text-xs shadow-xs">
            {Math.min(currentShotIndex, totalShots)}
          </span>
          <div>
            <span className="font-mono font-black text-xs sm:text-sm text-[#5A181A] tracking-wider uppercase block">
              {currentPose.title}
            </span>
            <span className="font-sans text-[11px] sm:text-xs text-[#55473E]">
              {currentPose.desc}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-1 font-mono text-xs font-bold text-[#715C47] uppercase">
          <Sparkles className="w-4 h-4 text-[#5A181A]" />
          <span>FRAME: {selectedFrame?.name || 'MADIUN CHRONICLE'}</span>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* 3. HERO: CENTERED FULL-HEIGHT LIVE CAMERA INSIDE THE SELECTED FRAME       */}
      {/* ========================================================================= */}
      <div className="w-full flex-1 min-h-0 bg-[#FAF7F2] border-[3px] border-[#1C1613] rounded-2xl p-2 sm:p-3 shadow-2xl relative flex items-center justify-center overflow-hidden my-1">
        
        {/* Newspaper Frame Poster (Exact Aspect Ratio 941/1672) */}
        <div className="relative h-full w-auto max-w-full aspect-[941/1672] rounded-xl overflow-hidden border-[3px] border-[#1C1613] shadow-2xl bg-[#FAF7F2] flex items-center justify-center">
          
          {/* Base Paper Background */}
          <div className="absolute inset-0 bg-[#FAF7F2]" />

          {/* DYNAMIC FRAME SLOTS (Active Live Feed + Previous Captures + Upcoming Slots) */}
          {frameSlots.slice(0, totalShots).map((slot, idx) => {
            const isLiveActive = idx === activeSlotIndex;
            const isCaptured = idx < activeSlotIndex && capturedPhotos[idx] !== undefined;

            return (
              <div
                key={idx}
                className={`absolute overflow-hidden z-10 rounded-xs transition-all duration-300 ${
                  isLiveActive
                    ? 'bg-[#1C1613] border-3 border-[#5A181A] shadow-2xl ring-4 ring-[#5A181A]/40'
                    : isCaptured
                    ? 'bg-[#1C1613] border border-[#1C1613]/50'
                    : 'bg-[#EAE1CF] border-2 border-[#1C1613]/40 flex flex-col items-center justify-center shadow-inner'
                }`}
                style={{
                  top: `${slot.top}%`,
                  left: `${slot.left}%`,
                  width: `${slot.width}%`,
                  height: `${slot.height}%`
                }}
              >
                {/* 1. If Active Slot: Show Live Video Stream */}
                {isLiveActive && (
                  <>
                    <video
                      ref={videoRef}
                      autoPlay
                      playsInline
                      muted
                      className={`w-full h-full object-cover -scale-x-100 ${
                        hasWebcam ? 'opacity-100' : 'hidden'
                      }`}
                    />

                    {/* Fallback image if webcam is simulated/offline */}
                    {!hasWebcam && (
                      <div className="relative w-full h-full">
                        <img 
                          src="/assets/cover_couple.jpg" 
                          alt="Live Camera Mockup" 
                          className="w-full h-full object-cover"
                        />
                      </div>
                    )}

                    {/* Corner Reticle Guides */}
                    <div className="absolute top-2 left-2 w-5 h-5 border-t-2 border-l-2 border-white pointer-events-none drop-shadow" />
                    <div className="absolute top-2 right-2 w-5 h-5 border-t-2 border-r-2 border-white pointer-events-none drop-shadow" />
                    <div className="absolute bottom-2 left-2 w-5 h-5 border-b-2 border-l-2 border-white pointer-events-none drop-shadow" />
                    <div className="absolute bottom-2 right-2 w-5 h-5 border-b-2 border-r-2 border-white pointer-events-none drop-shadow" />

                    {/* Active Live Pulse Badge */}
                    <div className="absolute top-1.5 left-1.5 bg-red-600 text-white text-[9px] font-mono font-black px-1.5 py-0.5 rounded shadow-sm flex items-center gap-1 z-30">
                      <span className="w-1.5 h-1.5 rounded-full bg-white animate-ping" />
                      <span>LIVE (SLOT #{idx + 1})</span>
                    </div>
                  </>
                )}

                {/* 2. If Already Captured Slot: Show The Photo Just Taken */}
                {isCaptured && (
                  <div className="relative w-full h-full">
                    <img 
                      src={capturedPhotos[idx]} 
                      alt={`Captured Slot ${idx + 1}`} 
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute top-1 right-1 bg-green-700 text-white text-[8px] font-mono font-black px-1 rounded shadow">
                      ✓ FOTO #{idx + 1}
                    </div>
                  </div>
                )}

                {/* 3. If Upcoming Slot: Placeholder Indicator */}
                {!isLiveActive && !isCaptured && (
                  <div className="text-center p-1">
                    <User className="w-5 h-5 text-[#5A181A]/60 mx-auto mb-0.5" />
                    <span className="font-mono text-[9px] font-black text-[#5A181A] uppercase tracking-wider block">
                      SLOT #{idx + 1}
                    </span>
                    <span className="text-[8px] font-mono text-[#715C47] block">
                      MENUNGGU
                    </span>
                  </div>
                )}
              </div>
            );
          })}

          {/* Crisp Newspaper PNG Frame Overlay on Top (Transparent Holes Reveal Video) */}
          <img 
            src={selectedFrame?.image || '/assets/FramePhoto/Frame1.png'} 
            alt={selectedFrame?.name || 'Selected Frame'} 
            className="absolute inset-0 w-full h-full object-fill pointer-events-none z-20"
          />

          {/* Big Animated Countdown Number Overlay */}
          {shotCountdown > 0 && (
            <div className="absolute inset-0 bg-black/25 backdrop-blur-[1px] flex flex-col items-center justify-center z-30 pointer-events-none">
              <div className="relative flex items-center justify-center">
                <span className="text-9xl sm:text-[11rem] font-serif font-black text-[#FAF6EE] drop-shadow-[0_10px_25px_rgba(0,0,0,0.9)] animate-scaleUp">
                  {shotCountdown}
                </span>
              </div>
              <span className="font-mono font-black text-xs sm:text-sm text-[#D4C3A3] tracking-widest uppercase mt-2 bg-black/75 px-4 py-1.5 rounded-full border border-[#D4C3A3]/40 shadow-xl">
                PASANG POSE UNTUK SLOT #{Math.min(currentShotIndex, totalShots)}
              </span>
            </div>
          )}

          {/* Capturing Status Animation */}
          {isCapturing && (
            <div className="absolute inset-0 bg-[#5A181A]/85 backdrop-blur-sm flex flex-col items-center justify-center z-40 text-[#FAF6EE]">
              <span className="text-5xl sm:text-6xl font-serif font-black tracking-wider uppercase animate-bounce">
                SMILE! 📸
              </span>
              <span className="font-mono text-xs sm:text-sm tracking-widest uppercase mt-2 text-[#D4C3A3]">
                MEMPROSES FOTO #{Math.min(currentShotIndex, totalShots)}...
              </span>
            </div>
          )}

        </div>

      </div>

      {/* ========================================================================= */}
      {/* 4. BOTTOM BAR: HORIZONTAL SLOT PROGRESS & MANUAL SNAP BUTTON              */}
      {/* ========================================================================= */}
      <div className="w-full flex items-center justify-between gap-4 pt-1.5 flex-shrink-0">
        
        {/* Horizontal Slot Indicators */}
        <div className="flex items-center gap-2 overflow-x-auto py-1">
          {Array.from({ length: totalShots }).map((_, idx) => {
            const shotNum = idx + 1;
            const isTaken = capturedPhotos[idx] !== undefined;
            const isCurrent = shotNum === currentShotIndex;

            return (
              <div
                key={idx}
                className={`flex items-center gap-2 py-2 px-3 rounded-xl border-2 transition-all select-none ${
                  isTaken
                    ? 'bg-[#FAF7F2] border-green-700 shadow-xs'
                    : isCurrent
                    ? 'bg-[#5A181A] border-[#1C1613] text-[#FAF6EE] shadow-md scale-105'
                    : 'bg-[#EAE1CF]/70 border-[#1C1613]/25 opacity-70'
                }`}
              >
                <div className={`w-5 h-5 rounded-full border flex items-center justify-center text-[10px] font-mono font-black ${
                  isTaken
                    ? 'bg-green-700 text-white border-green-800'
                    : isCurrent
                    ? 'bg-[#FAF7F2] text-[#5A181A] border-white'
                    : 'bg-[#1C1613]/20 text-[#1C1613] border-[#1C1613]/30'
                }`}>
                  {isTaken ? <Check className="w-3 h-3 stroke-[3]" /> : shotNum}
                </div>
                <span className="text-xs font-mono font-bold uppercase tracking-wider">
                  {isTaken ? `Foto ${shotNum} ✓` : isCurrent ? `Foto ${shotNum} (Live)` : `Foto ${shotNum}`}
                </span>
              </div>
            );
          })}
        </div>

        {/* Manual Snap Shutter Button */}
        <button
          onClick={() => {
            if (!isCapturing) {
              setShotCountdown(0);
            }
          }}
          disabled={isCapturing}
          className="py-3.5 px-6 sm:px-8 bg-[#5A181A] hover:bg-[#431213] text-[#FAF6EE] rounded-xl font-mono font-black text-xs sm:text-sm tracking-widest uppercase flex items-center gap-2 shadow-xl hover:shadow-2xl transition-all duration-200 active:scale-[0.98] cursor-pointer flex-shrink-0 border-2 border-[#1C1613]"
        >
          <Camera className="w-4 h-4" />
          <span>JEPRET SEKARANG 📸</span>
        </button>
      </div>

    </div>
  );
};
