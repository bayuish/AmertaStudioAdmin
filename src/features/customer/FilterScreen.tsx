import React, { useState, useEffect } from 'react';
import { ArrowLeft, Sparkles, PlusCircle, Check, Newspaper } from 'lucide-react';
import { useBoothStore, type CompletedFrameShoot } from '../../stores/useBoothStore';
import { useBoothConfigStore } from '../../stores/useBoothConfigStore';
import { buildCssFilterString } from '../../services/lutService';
import { getFrameSlots } from '../../utils/frameSlots';
import { SessionHeaderTimer } from '../../components/customer/SessionHeaderTimer';

interface FilterScreenProps {
  photoUrl: string;
  selectedFilter: string;
  onSelectFilter: (filterId: string) => void;
  onConfirm: () => void;
  onBack: () => void;
  onTakeAnotherFrame?: () => void;
}

export const FilterScreen: React.FC<FilterScreenProps> = ({
  selectedFilter,
  onSelectFilter,
  onConfirm,
  onBack,
  onTakeAnotherFrame
}) => {
  const { 
    selectedFrame, 
    capturedPhotos, 
    clearCapturedPhotos, 
    saveCompletedFrameShoot, 
    updateShootFilter,
    completedFrameShoots 
  } = useBoothStore();

  const { filters: configFilters, frames: configFrames } = useBoothConfigStore();
  const filters = configFilters.filter(f => f.isActive).length > 0
    ? configFilters.filter(f => f.isActive)
    : configFilters;

  // 1. Auto-commit current frame photos if not yet committed on screen mount
  useEffect(() => {
    if (capturedPhotos.length > 0) {
      saveCompletedFrameShoot({
        frameId: selectedFrame?.id || 'frame1',
        frameName: selectedFrame?.name || 'Madiun Chronicle',
        frameSubtitle: selectedFrame?.subtitle || 'Heritage Editorial Edition',
        frameImage: selectedFrame?.image || '/assets/FramePhoto/Frame1.png',
        slots: selectedFrame?.slots || 4,
        slotPhotos: [...capturedPhotos],
        filter: selectedFilter
      });
      clearCapturedPhotos();
    }
  }, [capturedPhotos, selectedFrame, selectedFilter, saveCompletedFrameShoot, clearCapturedPhotos]);

  // All completed shoots (fallback to at least 1 mock shoot if empty)
  const allShoots: CompletedFrameShoot[] = completedFrameShoots.length > 0
    ? completedFrameShoots
    : [{
        id: 'current-shoot',
        frameId: selectedFrame?.id || 'frame1',
        frameName: selectedFrame?.name || 'Madiun Chronicle',
        frameSubtitle: selectedFrame?.subtitle || 'Heritage Editorial Edition',
        frameImage: selectedFrame?.image || '/assets/FramePhoto/Frame1.png',
        slots: selectedFrame?.slots || 4,
        slotPhotos: capturedPhotos.length > 0 ? capturedPhotos : ['/assets/cover_couple.jpg'],
        filter: selectedFilter,
        timestamp: Date.now()
      }];

  // Track active frame being reviewed and filtered
  const [activeShootId, setActiveShootId] = useState<string>(
    allShoots[allShoots.length - 1]?.id || allShoots[0]?.id
  );

  // Sync active shoot if list updates
  useEffect(() => {
    if (!allShoots.some(s => s.id === activeShootId)) {
      setActiveShootId(allShoots[allShoots.length - 1]?.id || allShoots[0]?.id);
    }
  }, [allShoots, activeShootId]);

  const currentShoot = allShoots.find(s => s.id === activeShootId) || allShoots[allShoots.length - 1] || allShoots[0];
  const currentFilterId = currentShoot?.filter || selectedFilter;

  const activeFilterObj = filters.find(f => f.id === currentFilterId) || filters.find(f => f.isDefault) || filters[0];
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

  // Dynamic slot coordinates for currentShoot's frame
  const frameSlots = getFrameSlots(
    { id: currentShoot.frameId, slots: currentShoot.slots } as any, 
    configFrames
  );
  const totalSlots = currentShoot.slots || frameSlots.length;

  // Handle changing filter for the specific currently selected frame
  const handleSelectFilterForCurrentShoot = (filterId: string) => {
    onSelectFilter(filterId);
    if (currentShoot?.id) {
      updateShootFilter(currentShoot.id, filterId);
    }
  };

  return (
    <div className="w-full h-full max-h-screen flex flex-col bg-[#F4EFE6] text-[#1C1613] p-3 sm:p-5 select-none relative box-border border-[6px] border-[#1C1613] overflow-hidden justify-between animate-pageReveal">
      
      {/* ========================================================================= */}
      {/* 1. TOP HEADER WITH LIVE TIMER                                             */}
      {/* ========================================================================= */}
      <div className="w-full flex items-center justify-between pb-1.5 border-b-2 border-[#1C1613]/25 flex-shrink-0 animate-fadeIn gap-3">
        <button
          onClick={onBack}
          className="flex items-center gap-2 text-xs sm:text-sm font-mono font-bold text-[#1C1613] hover:text-[#5A181A] transition-colors cursor-pointer group py-1.5 px-3.5 rounded-xl hover:bg-[#EAE1CF] border-2 border-[#1C1613]/30 bg-[#FAF7F2] shadow-xs"
        >
          <ArrowLeft className="w-4 h-4 transition-transform group-hover:-translate-x-1 text-[#5A181A]" />
          <span>Kembali</span>
        </button>

        {/* Global Prominent Session Countdown Timer */}
        <SessionHeaderTimer />

        <div className="text-right flex items-center gap-2">
          {allShoots.length > 0 && (
            <span className="bg-[#5A181A] text-[#FAF6EE] text-xs font-mono font-black px-3 py-1 rounded-full shadow-xs">
              {allShoots.length} FRAME TERSIMPAN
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
        <div className="flex items-center justify-center gap-1.5 text-[#5A181A] text-xs font-mono font-black uppercase tracking-widest">
          <Sparkles className="w-4 h-4" />
          <span>SENTUHAN ESTETIKA EDITORIAL</span>
        </div>
        <h1 
          className="text-xl sm:text-2xl md:text-3xl font-serif font-black tracking-wide text-[#1C1613] uppercase leading-tight mt-0.5"
          style={{ fontFamily: "'Playfair Display', Georgia, serif" }}
        >
          PILIH NADA FILTER UNTUK TIAP FRAME
        </h1>
        <p className="text-[11px] sm:text-xs font-sans font-medium text-[#55473E] mt-0.5">
          Sentuh tab frame di bawah untuk mengatur filter nada warna pada masing-masing edisi koran secara terpisah.
        </p>
      </div>

      {/* ========================================================================= */}
      {/* 2.5 MULTI-FRAME SWITCHER TABS (TARGET FRAME LEBIH TINGGI & TOUCH FRIENDLY)*/}
      {/* ========================================================================= */}
      {allShoots.length > 1 && (
        <div className="w-full flex items-center justify-center gap-3 overflow-x-auto py-2 flex-shrink-0">
          {allShoots.map((shoot, idx) => {
            const isTabActive = shoot.id === activeShootId;
            const shootFilterObj = filters.find(f => f.id === shoot.filter) || filters[0];

            return (
              <button
                key={shoot.id || idx}
                type="button"
                onClick={() => setActiveShootId(shoot.id)}
                className={`py-4 sm:py-4.5 px-6 sm:px-7 min-h-[66px] sm:min-h-[74px] rounded-2xl border-2 transition-all cursor-pointer flex items-center gap-3.5 shadow-md ${
                  isTabActive
                    ? 'bg-[#5A181A] border-[#1C1613] text-[#FAF6EE] shadow-lg scale-102 ring-2 ring-[#5A181A]/40'
                    : 'bg-[#FAF7F2] border-[#1C1613]/30 text-[#1C1613] hover:border-[#1C1613] hover:bg-[#EAE1CF]'
                }`}
              >
                <div className={`p-2 rounded-xl ${isTabActive ? 'bg-[#FAF6EE]/15 text-[#E5A93C]' : 'bg-[#EAE1CF] text-[#5A181A]'}`}>
                  <Newspaper className="w-5 h-5 sm:w-6 sm:h-6" />
                </div>
                <div className="flex flex-col text-left">
                  <span className="font-serif font-black text-xs sm:text-sm md:text-base uppercase leading-tight tracking-wide">
                    FRAME #{idx + 1}: {shoot.frameName}
                  </span>
                  <span className={`text-xs sm:text-sm font-mono font-bold mt-1 ${isTabActive ? 'text-[#E5DCCB]' : 'text-[#715C47]'}`}>
                    Filter: {shootFilterObj?.name || 'Heritage'}
                  </span>
                </div>
                {isTabActive && (
                  <span className="w-2.5 h-2.5 rounded-full bg-[#E5A93C] ring-2 ring-[#FAF6EE]/40 animate-pulse ml-2" />
                )}
              </button>
            );
          })}
        </div>
      )}

      {/* ========================================================================= */}
      {/* 3. CENTER NEWSPAPER PREVIEW (BIGGER NATURAL 9:16 POSTER, MINIMAL VOID)    */}
      {/* ========================================================================= */}
      <div className="w-full flex-1 min-h-0 bg-[#FAF7F2] border-[3px] border-[#1C1613] rounded-3xl p-2 sm:p-2.5 shadow-xl relative flex items-center justify-center overflow-hidden my-1">
        
        <div 
          className="relative h-full aspect-[9/16] w-auto max-w-full rounded-2xl overflow-hidden border-[4px] border-[#1C1613] shadow-2xl bg-[#FAF7F2] flex items-center justify-center transition-all duration-300"
        >
          {/* Base Paper */}
          <div className="absolute inset-0 bg-[#FAF7F2]" />

          {/* User's Real Photos in Slots — filter applied HERE only */}
          {frameSlots.slice(0, totalSlots).map((slot, idx) => {
            const photo = currentShoot.slotPhotos[idx] || currentShoot.slotPhotos[0] || '/assets/cover_couple.jpg';

            return (
              <div
                key={idx}
                className="absolute overflow-hidden z-10 rounded-xs bg-[#1C1613] border border-[#1C1613]/50"
                style={{
                  top: `${slot.top}%`,
                  left: `${slot.left}%`,
                  width: `${slot.width}%`,
                  height: `${slot.height}%`,
                }}
              >
                {/* Photo with CSS filter */}
                <img 
                  src={photo} 
                  alt={`Slot Photo ${idx + 1}`} 
                  className="w-full h-full object-cover"
                  style={{ filter: currentFilterStyle }}
                />

                {/* White Balance Temperature overlay */}
                {(activeFilterObj?.temperature || 0) !== 0 && (
                  <div
                    className="absolute inset-0 pointer-events-none transition-all duration-150"
                    style={{
                      backgroundColor: (activeFilterObj.temperature || 0) < 0 ? '#1d4ed8' : '#d97706',
                      opacity: Math.min(0.38, Math.abs(activeFilterObj.temperature || 0) / 100 * 0.35),
                      mixBlendMode: (activeFilterObj.temperature || 0) < 0 ? 'color' : 'soft-light' as React.CSSProperties['mixBlendMode'],
                    }}
                  />
                )}

                {/* White Balance Tint overlay */}
                {(activeFilterObj?.tint || 0) !== 0 && (
                  <div
                    className="absolute inset-0 pointer-events-none transition-all duration-150"
                    style={{
                      backgroundColor: (activeFilterObj.tint || 0) < 0 ? '#15803d' : '#c026d3',
                      opacity: Math.min(0.35, Math.abs(activeFilterObj.tint || 0) / 100 * 0.32),
                      mixBlendMode: 'soft-light' as React.CSSProperties['mixBlendMode'],
                    }}
                  />
                )}

                {/* Film Vignette overlay */}
                {(activeFilterObj?.vignette || 0) > 0 && (
                  <div
                    className="absolute inset-0 pointer-events-none"
                    style={{
                      background: `radial-gradient(ellipse at center, transparent 40%, rgba(0,0,0, ${(activeFilterObj.vignette || 0) / 100 * 0.75}) 100%)`
                    }}
                  />
                )}

                {/* Film Grain overlay */}
                {(activeFilterObj?.grain || 0) > 0 && (
                  <div
                    className="absolute inset-0 pointer-events-none mix-blend-overlay"
                    style={{
                      backgroundImage: `radial-gradient(rgba(255,255,255,0.4) 1px, transparent 1px)`,
                      backgroundSize: '4px 4px',
                      opacity: (activeFilterObj.grain || 0) / 100 * 0.5
                    }}
                  />
                )}
              </div>
            );
          })}

          {/* Newspaper Frame Overlay — ALWAYS un-filtered, sits on top of photos */}
          <img 
            src={currentShoot.frameImage || '/assets/FramePhoto/Frame1.png'} 
            alt={currentShoot.frameName || 'Newspaper Frame'} 
            className="absolute inset-0 w-full h-full object-fill pointer-events-none z-20"
          />

          {/* Badge Active Frame Label */}
          <div className="absolute top-3 left-3 bg-[#1C1613]/85 text-[#FAF6EE] text-[9px] font-mono font-bold px-2 py-0.5 rounded-md uppercase tracking-wider shadow z-30">
            {currentShoot.frameName} ({totalSlots} Slot)
          </div>

          <div className="absolute top-3 right-3 bg-[#5A181A] text-[#FAF6EE] text-[9px] font-mono font-bold px-2 py-0.5 rounded-md uppercase tracking-widest shadow z-30 border border-[#FAF6EE]/30">
            {activeFilterObj?.name}
          </div>
        </div>

      </div>

      {/* ========================================================================= */}
      {/* 4. FILTER PRESETS BAR (TALLER CARDS, EASY TOUCH ON BOOTH)                 */}
      {/* ========================================================================= */}
      <div className="w-full flex items-center justify-center gap-2.5 sm:gap-3 overflow-x-auto py-2.5 sm:py-3 flex-shrink-0">
        {filters.map((flt) => {
          const isSelected = currentFilterId === flt.id;

          return (
            <button
              key={flt.id}
              type="button"
              onClick={() => handleSelectFilterForCurrentShoot(flt.id)}
              className={`py-4 sm:py-5 px-5 sm:px-6 min-h-[82px] sm:min-h-[92px] min-w-[130px] sm:min-w-[150px] rounded-2xl border-2 transition-all cursor-pointer flex flex-col items-center justify-center shadow-sm ${
                isSelected
                  ? 'bg-[#5A181A] border-[#1C1613] text-[#FAF6EE] shadow-lg scale-104 ring-2 ring-[#5A181A]/30'
                  : 'bg-[#FAF7F2] border-[#1C1613]/30 text-[#1C1613] hover:border-[#1C1613] hover:bg-[#FFFDF9]'
              }`}
            >
              <span className="font-mono font-black text-xs sm:text-sm md:text-base uppercase tracking-wider block">
                {flt.name}
              </span>
              <span className={`text-[11px] sm:text-xs font-sans font-medium mt-1 sm:mt-1.5 text-center leading-tight ${isSelected ? 'text-[#D4C3A3]' : 'text-[#715C47]'}`}>
                {flt.desc}
              </span>
            </button>
          );
        })}
      </div>

      {/* ========================================================================= */}
      {/* 5. DUAL ACTION BUTTONS: FOTO FRAME LAIN vs LANJUT CETAK & SOFTFILE        */}
      {/* ========================================================================= */}
      <div className="w-full grid grid-cols-12 gap-3 pt-1.5 flex-shrink-0">
        <button
          type="button"
          onClick={() => {
            if (onTakeAnotherFrame) {
              onTakeAnotherFrame();
            }
          }}
          className="col-span-12 sm:col-span-5 py-4 bg-[#FAF7F2] hover:bg-[#EAE1CF] text-[#5A181A] border-2 border-[#5A181A] rounded-2xl font-mono font-black text-xs sm:text-sm flex items-center justify-center gap-2 cursor-pointer transition shadow-md active:scale-98"
        >
          <PlusCircle className="w-4 h-4 text-[#5A181A]" />
          <span>SIMPAN & FOTO FRAME LAIN (+)</span>
        </button>

        <button
          type="button"
          onClick={onConfirm}
          className="col-span-12 sm:col-span-7 py-4 bg-[#5A181A] hover:bg-[#431213] text-[#FAF6EE] rounded-2xl font-mono font-black text-sm sm:text-base md:text-lg tracking-wider uppercase flex items-center justify-center gap-2.5 shadow-2xl hover:shadow-2xl transition-all duration-200 active:scale-[0.99] cursor-pointer border-2 border-[#1C1613]"
        >
          <Check className="w-6 h-6 text-[#E5A93C] stroke-[3]" />
          <span>SELESAI & PILIH FRAME CETAK ➔</span>
        </button>
      </div>

    </div>
  );
};
