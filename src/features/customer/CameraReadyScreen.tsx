import React from 'react';
import { ArrowLeft, Camera, ChevronRight } from 'lucide-react';
import { useBoothStore } from '../../stores/useBoothStore';
import { SessionHeaderTimer } from '../../components/customer/SessionHeaderTimer';

interface CameraReadyScreenProps {
  onStartCapture: () => void;
  onBack: () => void;
}

export const CameraReadyScreen: React.FC<CameraReadyScreenProps> = ({ onStartCapture, onBack }) => {
  const { selectedFrame, retakeTargetSlot, isSessionTimerRunning } = useBoothStore();

  const isSingleSlotRetake = typeof retakeTargetSlot === 'number';

  return (
    <div 
      className="w-full h-full min-h-screen flex flex-col justify-between bg-[#F4EFE6] text-[#1C1613] p-5 sm:p-7 md:p-8 select-none relative box-border overflow-hidden animate-pageReveal bg-cover bg-center bg-no-repeat"
      style={{ backgroundImage: `url('/assets/camera_ready_bg.jpg')` }}
    >
      
      {/* ========================================================================= */}
      {/* 1. TOP HEADER (MATCHES USER REFERENCE EXACTLY)                            */}
      {/* ========================================================================= */}
      <div className="w-full flex-shrink-0 animate-fadeIn z-10">
        <div className="w-full flex items-center justify-between pb-3">
          {/* Left: Ganti Frame Button */}
          <button
            onClick={onBack}
            className="flex items-center gap-2 text-base sm:text-lg font-sans font-bold text-[#1C1613] hover:text-[#5A181A] transition-colors cursor-pointer group py-1.5 px-3 rounded-xl hover:bg-[#FAF7F2]/60"
          >
            <ArrowLeft className="w-4 h-4 sm:w-5 sm:h-5 transition-transform group-hover:-translate-x-1 text-[#1C1613]" />
            <span>Ganti Frame</span>
          </button>

          {/* Center: Amerta Studio Script Logo & Sub-Brand */}
          <div className="flex flex-col items-center justify-center text-center">
            <span 
              className="text-4xl sm:text-5xl md:text-6xl text-[#5A181A] font-normal italic tracking-wide select-none drop-shadow-xs block leading-none"
              style={{ fontFamily: "'Caveat', 'Playfair Display', cursive" }}
            >
              Amerta Studio
            </span>
            <span className="text-[10px] sm:text-[11px] font-mono tracking-[0.28em] text-[#715C47] font-bold uppercase mt-1 block">
              BY JGK SYSTEM
            </span>
          </div>

          {/* Right: Step Indicator & 4 Progress Bars + Subtle Session Timer */}
          <div className="flex items-center gap-3">
            {isSessionTimerRunning && (
              <SessionHeaderTimer className="scale-80 origin-right py-1 px-3 text-xs hidden sm:inline-flex" />
            )}
            <div className="flex flex-col items-end">
              <span className="text-xs sm:text-sm font-mono font-bold text-[#715C47] tracking-wider uppercase">
                STEP 02 / 04
              </span>
              <div className="flex items-center gap-1.5 mt-1.5">
                <div className="w-5 h-1 bg-[#5A181A] rounded-full" />
                <div className="w-5 h-1 bg-[#5A181A] rounded-full" />
                <div className="w-5 h-1 bg-[#D7CEBD] rounded-full" />
                <div className="w-5 h-1 bg-[#D7CEBD] rounded-full" />
              </div>
            </div>
          </div>
        </div>

        {/* Thin divider line matching design */}
        <div className="w-full h-px bg-[#1C1613]/20" />
      </div>

      {/* ========================================================================= */}
      {/* 2. CENTER CONTENT & TYPOGRAPHY                                            */}
      {/* ========================================================================= */}
      <div className="w-full max-w-xl mx-auto my-auto text-center px-4 z-10 animate-scaleUp">
        
        {/* Overline */}
        <p className="text-xs sm:text-sm font-mono font-bold tracking-[0.3em] text-[#55473E] uppercase mb-1">
          DI DEPAN LENSA INI
        </p>

        {/* Main Headline */}
        <h1 
          className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-serif font-black tracking-tight text-[#1C1613] uppercase leading-none"
          style={{ fontFamily: "'Playfair Display', Georgia, serif" }}
        >
          SIAPKAN POSE
        </h1>
        
        {/* Second Headline Word with Authentic Red Painterly Underline */}
        <div className="relative inline-block mt-0.5">
          <span 
            className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-serif font-black tracking-tight text-[#1C1613] uppercase leading-none block"
            style={{ fontFamily: "'Playfair Display', Georgia, serif" }}
          >
            TERBAIKMU
          </span>
          <svg 
            className="w-full h-3 sm:h-4 text-[#8B2628] fill-current -mt-1 sm:-mt-1.5 mx-auto" 
            viewBox="0 0 240 16" 
            fill="none" 
            xmlns="http://www.w3.org/2000/svg"
          >
            <path d="M2.5 11.2C35.8 4.6 112.3 2.1 237.5 7.9C215.1 12.3 148.6 14.8 2.5 11.2Z" fill="#8B2628" />
            <path d="M12 9.5C52.4 5.8 135 4.2 228 8.8C202.2 11.5 128.5 12.9 12 9.5Z" fill="#5A181A" />
          </svg>
        </div>

        {/* Poetic Subtitle */}
        <p className="text-sm sm:text-base font-sans font-medium text-[#55473E] max-w-sm sm:max-w-md mx-auto mt-3 leading-relaxed">
          Kenangan sederhana, menjadi cerita luar biasa dengan gaya kamu sendiri.
        </p>

        {/* ========================================================================= */}
        {/* 3. SELECTED FRAME INFORMATION CARD                                        */}
        {/* ========================================================================= */}
        <div 
          onClick={onBack}
          className="w-full max-w-lg mx-auto bg-[#FFFDF9]/95 backdrop-blur-xs border-2 border-[#5A181A]/40 hover:border-[#5A181A] rounded-2xl p-3 sm:p-4 shadow-xl flex items-center gap-3.5 sm:gap-4 mt-6 text-left transition-all duration-200 cursor-pointer group hover:shadow-2xl hover:scale-[1.01]"
        >
          {/* Frame Thumbnail Preview */}
          <div className="w-16 h-22 sm:w-20 sm:h-26 bg-white border-2 border-[#1C1613]/25 rounded-xl overflow-hidden p-1 shadow-sm flex-shrink-0 flex items-center justify-center">
            <img 
              src={selectedFrame?.image || '/assets/FramePhoto/Frame1.png'} 
              alt={selectedFrame?.name || 'Selected Frame'} 
              className="w-full h-full object-contain"
            />
          </div>

          {/* Frame Text Metadata */}
          <div className="min-w-0 flex-1">
            <span className="bg-[#5A181A] text-[#FAF6EE] text-[10px] font-mono font-bold px-3 py-0.5 rounded-full uppercase tracking-wider inline-block">
              {isSingleSlotRetake ? `RETAKE SLOT #${retakeTargetSlot + 1}` : 'FRAME DIPILIH'}
            </span>
            <h3 
              className="text-base sm:text-lg md:text-xl font-serif font-black text-[#1C1613] uppercase mt-1 leading-tight truncate tracking-wide"
              style={{ fontFamily: "'Playfair Display', Georgia, serif" }}
            >
              {selectedFrame?.name || 'MADIUN CHRONICLE'}
            </h3>
            <p className="text-xs font-mono text-[#715C47] mt-1 leading-snug">
              {selectedFrame?.subtitle || 'Format 2 Lembar • Gaya Koran Klasik • Setiap Momen Berarti'}
            </p>
          </div>

          {/* Interactive Chevron Arrow */}
          <ChevronRight className="w-5 h-5 text-[#1C1613] group-hover:translate-x-1 transition-transform ml-auto flex-shrink-0" />
        </div>

      </div>

      {/* ========================================================================= */}
      {/* 4. LARGE BOTTOM ACTION BUTTONS                                            */}
      {/* ========================================================================= */}
      <div className="w-full max-w-lg mx-auto grid grid-cols-12 gap-3 sm:gap-4 pb-2 sm:pb-3 flex-shrink-0 z-10">
        {/* Kembali Button */}
        <button
          type="button"
          onClick={onBack}
          className="col-span-4 sm:col-span-4 py-4 sm:py-4.5 bg-[#FAF7F2] hover:bg-[#EAE1CF] text-[#1C1613] border-2 border-[#1C1613] rounded-2xl font-mono font-bold text-xs sm:text-sm flex items-center justify-center gap-2 cursor-pointer shadow-md active:scale-98 transition-all"
        >
          <ArrowLeft className="w-4 h-4 text-[#1C1613]" />
          <span>KEMBALI</span>
        </button>

        {/* Saya Siap! Mulai Button */}
        <button
          type="button"
          onClick={onStartCapture}
          className="col-span-8 sm:col-span-8 py-4 sm:py-4.5 bg-[#5A181A] hover:bg-[#431213] text-[#FAF6EE] rounded-2xl font-mono font-black text-xs sm:text-sm md:text-base tracking-wider uppercase flex items-center justify-center gap-2.5 shadow-xl hover:shadow-2xl transition-all duration-200 active:scale-[0.99] cursor-pointer border-2 border-[#1C1613]"
        >
          <Camera className="w-5 h-5 text-[#FAF6EE]" />
          <span>{isSingleSlotRetake ? `SAYA SIAP! RETAKE #${retakeTargetSlot + 1}` : 'SAYA SIAP! MULAI'}</span>
        </button>
      </div>

    </div>
  );
};
