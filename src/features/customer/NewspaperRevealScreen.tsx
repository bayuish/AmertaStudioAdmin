import React, { useState, useEffect } from 'react';
import { Loader2, Sparkles, Camera, Printer } from 'lucide-react';
import { useBoothStore } from '../../stores/useBoothStore';
import { useBoothConfigStore } from '../../stores/useBoothConfigStore';
import { buildCssFilterString } from '../../services/lutService';
import { getFrameSlots } from '../../utils/frameSlots';
import { SessionHeaderTimer } from '../../components/customer/SessionHeaderTimer';

interface NewspaperRevealScreenProps {
  photoUrl: string;
  storyTitle: string;
  selectedFilter: string;
  onRevealCompleted: () => void;
  onTakeMorePhotos?: () => void;
}

export const NewspaperRevealScreen: React.FC<NewspaperRevealScreenProps> = ({
  selectedFilter,
  onRevealCompleted,
  onTakeMorePhotos
}) => {
  const { 
    selectedFrame, 
    capturedPhotos, 
    saveCompletedFrameShoot, 
    clearCapturedPhotos, 
    sessionTimeLeft,
    completedFrameShoots 
  } = useBoothStore();
  const { filters, frames: configFrames } = useBoothConfigStore();

  const [hasSaved, setHasSaved] = useState(false);
  const [showChoices, setShowChoices] = useState(false);

  const activeFilterObj = filters.find(f => f.id === selectedFilter) || filters.find(f => f.isDefault) || filters[0];
  const currentFilterStyle = activeFilterObj
    ? buildCssFilterString({
        brightness: activeFilterObj.brightness,
        contrast: activeFilterObj.contrast,
        saturate: activeFilterObj.saturate,
        sepia: activeFilterObj.sepia,
        grayscale: activeFilterObj.grayscale,
        exposure: activeFilterObj.exposure,
        highlights: activeFilterObj.highlights,
        shadows: activeFilterObj.shadows,
        temperature: activeFilterObj.temperature,
        tint: activeFilterObj.tint,
        vibrance: activeFilterObj.vibrance,
        clarity: activeFilterObj.clarity,
      })
    : 'none';

  // Dynamic slot coordinates synchronized with backend Windows and Admin builder
  const frameSlots = getFrameSlots(selectedFrame, configFrames);
  const totalSlots = selectedFrame?.slots || frameSlots.length;

  // 1. Save this completed frame shoot to the store once
  useEffect(() => {
    if (!hasSaved && capturedPhotos.length > 0) {
      saveCompletedFrameShoot({
        frameId: selectedFrame?.id || 'frame1',
        frameName: selectedFrame?.name || 'Madiun Chronicle',
        frameSubtitle: selectedFrame?.subtitle || 'Heritage Editorial Edition',
        frameImage: selectedFrame?.image || '/assets/FramePhoto/Frame1.png',
        slots: totalSlots,
        slotPhotos: [...capturedPhotos],
        filter: selectedFilter
      });
      setHasSaved(true);
    }
  }, [hasSaved, capturedPhotos, selectedFrame, totalSlots, selectedFilter, saveCompletedFrameShoot]);

  // 2. Show choices after brief reveal animation
  useEffect(() => {
    const timer = setTimeout(() => {
      setShowChoices(true);
      // If time is very low (<= 25s), auto-advance to Gallery / Print
      if (sessionTimeLeft <= 25) {
        onRevealCompleted();
      }
    }, 1800);

    return () => clearTimeout(timer);
  }, [sessionTimeLeft, onRevealCompleted]);

  const handleTakeMore = () => {
    clearCapturedPhotos();
    if (onTakeMorePhotos) {
      onTakeMorePhotos();
    }
  };

  return (
    <div className="w-full h-full min-h-screen flex flex-col bg-[#F4EFE6] text-[#1C1613] p-4 sm:p-6 md:p-8 select-none relative box-border border-[6px] border-[#1C1613] overflow-hidden justify-between animate-pageReveal text-center">
      
      {/* Top Header with Live Session Countdown Timer */}
      <div className="w-full flex items-center justify-between pb-2 border-b-2 border-[#1C1613]/25 flex-shrink-0 animate-fadeIn gap-3">
        <div className="flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-[#5A181A]" />
          <span className="font-mono font-bold text-xs sm:text-sm uppercase text-[#1C1613]">
            FRAME #{completedFrameShoots.length + 1} BERHASIL DISIMPAN!
          </span>
        </div>

        {/* Global Live Session Countdown Timer */}
        <SessionHeaderTimer />

        <div className="text-right text-xs sm:text-sm font-mono font-black text-[#715C47] uppercase">
          {sessionTimeLeft > 30 ? 'WAKTU MASIH ADA' : 'WAKTU HAMPIR HABIS'}
        </div>
      </div>

      {/* Center Animated Newspaper Canvas */}
      <div className="my-auto w-full flex-1 max-h-[60vh] min-h-0 relative flex items-center justify-center overflow-hidden p-2">
        <div 
          className="relative h-full w-auto max-w-full aspect-[941/1672] rounded-xl overflow-hidden border-[4px] border-[#1C1613] shadow-2xl bg-[#FAF7F2] flex items-center justify-center animate-scaleUp transition-all duration-500"
        >
          {/* Base Paper */}
          <div className="absolute inset-0 bg-[#FAF7F2]" />

          {/* User's Photos in Slots — CSS filter applied only to each photo */}
          {frameSlots.slice(0, totalSlots).map((slot, idx) => {
            const photo = capturedPhotos[idx] || capturedPhotos[0] || '/assets/cover_couple.jpg';

            return (
              <div
                key={idx}
                className="absolute overflow-hidden z-10 rounded-xs bg-[#1C1613] border border-[#1C1613]/50"
                style={{
                  top: `${slot.top}%`,
                  left: `${slot.left}%`,
                  width: `${slot.width}%`,
                  height: `${slot.height}%`
                }}
              >
                <img 
                  src={photo} 
                  alt={`Slot Photo ${idx + 1}`} 
                  className="w-full h-full object-cover"
                  style={{ filter: currentFilterStyle }}
                />
              </div>
            );
          })}

          {/* Newspaper Frame Overlay */}
          <img 
            src={selectedFrame?.image || '/assets/FramePhoto/Frame1.png'} 
            alt={selectedFrame?.name || 'Newspaper Frame'} 
            className="absolute inset-0 w-full h-full object-fill pointer-events-none z-20"
          />
        </div>
      </div>

      {/* Choice Buttons Bar: Take More Photos vs Finish & Print */}
      {showChoices ? (
        <div className="w-full flex flex-col sm:flex-row items-center justify-center gap-4 pt-2 flex-shrink-0 animate-fadeIn">
          {sessionTimeLeft > 30 && (
            <button
              type="button"
              onClick={handleTakeMore}
              className="w-full sm:w-1/2 py-4 px-6 bg-[#FAF7F2] hover:bg-[#EAE1CF] text-[#1C1613] border-[3px] border-[#5A181A] rounded-2xl font-mono font-black text-xs sm:text-sm md:text-base tracking-wider uppercase flex items-center justify-center gap-2.5 shadow-lg transition cursor-pointer"
            >
              <Camera className="w-5 h-5 text-[#5A181A]" />
              <span>AMBIL FOTO LAGI (FRAME BARU / SAMA) 📸</span>
            </button>
          )}

          <button
            type="button"
            onClick={onRevealCompleted}
            className={`${
              sessionTimeLeft > 30 ? 'w-full sm:w-1/2' : 'w-full'
            } py-4 px-6 bg-[#5A181A] hover:bg-[#431213] text-[#FAF6EE] rounded-2xl font-mono font-black text-xs sm:text-sm md:text-base tracking-wider uppercase flex items-center justify-center gap-2.5 shadow-2xl transition border-2 border-[#1C1613] cursor-pointer`}
          >
            <Printer className="w-5 h-5 text-[#D4C3A3]" />
            <span>SELESAI & PILIH CETAK / SOFTFILE ➔</span>
          </button>
        </div>
      ) : (
        <div className="flex items-center justify-center gap-2 text-xs sm:text-sm font-mono font-bold text-[#715C47] uppercase tracking-widest pb-2">
          <Loader2 className="w-4 h-4 animate-spin text-[#5A181A]" />
          <span>MENYIAPKAN LEMBARAN KORAN...</span>
        </div>
      )}

    </div>
  );
};
