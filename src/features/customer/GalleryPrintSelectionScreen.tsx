import React, { useState } from 'react';
import { Printer, Download, Check, Mail, Phone, CheckSquare, Square, X, Sparkles } from 'lucide-react';
import { useBoothStore, type CompletedFrameShoot } from '../../stores/useBoothStore';
import { useBoothConfigStore } from '../../stores/useBoothConfigStore';
import { getFrameSlots } from '../../utils/frameSlots';
import { buildCssFilterString } from '../../services/lutService';

interface GalleryPrintSelectionScreenProps {
  onFinishSession: () => void;
  performPrintAction: () => Promise<boolean>;
}

export const GalleryPrintSelectionScreen: React.FC<GalleryPrintSelectionScreenProps> = ({
  onFinishSession,
  performPrintAction
}) => {
  const { 
    completedFrameShoots, 
    allRawPhotos, 
    selectedPrintFrameId, 
    setSelectedPrintFrameId,
    selectedSoftfilePhotos,
    toggleSoftfilePhoto,
    selectAllSoftfiles,
    customerInfo,
    currentSession
  } = useBoothStore();

  const { filters, frames: configFrames } = useBoothConfigStore();

  // Active view tab: 'ALL' | 'FRAMES' | 'RAW'
  const [activeTab, setActiveTab] = useState<'ALL' | 'FRAMES' | 'RAW'>('ALL');
  const [isPrinting, setIsPrinting] = useState(false);
  const [showDeliveryModal, setShowDeliveryModal] = useState(false);

  // Fallback if no completed shoots exists (create 1 from current state)
  const defaultShootList: CompletedFrameShoot[] = completedFrameShoots.length > 0
    ? completedFrameShoots
    : [{
        id: 'default-shoot-1',
        frameId: 'frame1',
        frameName: 'Madiun Chronicle',
        frameSubtitle: 'Heritage Editorial Edition',
        frameImage: '/assets/FramePhoto/Frame1.png',
        slots: 4,
        slotPhotos: allRawPhotos.length > 0 ? allRawPhotos.slice(0, 4) : ['/assets/cover_couple.jpg'],
        filter: 'heritage',
        timestamp: Date.now()
      }];

  const activePrintId = selectedPrintFrameId || defaultShootList[0]?.id;

  // Selected frame shoot for printing
  const selectedPrintShoot = defaultShootList.find(s => s.id === activePrintId) || defaultShootList[0];

  // Execute Print & Show Delivery Pop-up Modal
  const handlePrintAndDeliver = async () => {
    setIsPrinting(true);
    try {
      await performPrintAction();
    } catch (e) {
      console.warn('Print action executed:', e);
    }
    setIsPrinting(false);
    setShowDeliveryModal(true);
  };

  const isAllSelected = selectedSoftfilePhotos.length >= (allRawPhotos.length + defaultShootList.length) && (allRawPhotos.length + defaultShootList.length) > 0;

  const handleToggleSelectAll = () => {
    if (isAllSelected) {
      selectAllSoftfiles(false);
    } else {
      const allUrls = [
        ...allRawPhotos,
        ...defaultShootList.map(s => s.frameImage || s.slotPhotos[0])
      ];
      useBoothStore.setState({ selectedSoftfilePhotos: Array.from(new Set(allUrls)) });
    }
  };

  return (
    <div className="w-full h-full max-h-screen flex flex-col bg-[#F4EFE6] text-[#1C1613] p-3 sm:p-5 select-none relative box-border border-[6px] border-[#1C1613] overflow-hidden justify-between animate-pageReveal">
      
      {/* ========================================================================= */}
      {/* 1. TOP HEADER STRIP (SINGLE UNIFIED HEADER)                               */}
      {/* ========================================================================= */}
      <div className="w-full flex items-center justify-between pb-1.5 border-b-2 border-[#1C1613]/25 flex-shrink-0 animate-fadeIn gap-2">
        <div className="flex items-center gap-2">
          <span className="w-2.5 h-2.5 rounded-full bg-[#5A181A] animate-pulse" />
          <span className="font-mono font-black text-xs sm:text-sm uppercase tracking-wider text-[#5A181A]">
            AMERTA STUDIO BOOTH • SESI SELESAI
          </span>
        </div>

        <div className="text-center">
          <span 
            className="text-2xl sm:text-4xl text-[#5A181A] font-normal italic tracking-wide select-none drop-shadow-xs block"
            style={{ fontFamily: "'Caveat', 'Playfair Display', cursive" }}
          >
            Amerta Studio
          </span>
        </div>

        <div className="text-right text-xs sm:text-sm font-mono font-black text-[#715C47] tracking-widest uppercase">
          <span>PILIHAN CETAK & SOFTFILE</span>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* 2. TITLE SECTION                                                          */}
      {/* ========================================================================= */}
      <div className="text-center py-1 flex-shrink-0">
        <h1 
          className="text-xl sm:text-2xl md:text-3xl font-serif font-black tracking-wide text-[#1C1613] uppercase leading-tight"
          style={{ fontFamily: "'Playfair Display', Georgia, serif" }}
        >
          PILIH FRAME CETAK & SOFTFILE DIGITAL
        </h1>
        <p className="text-[11px] sm:text-xs font-sans font-medium text-[#55473E] mt-0.5">
          Pilih <strong>1 Frame Koran</strong> yang ingin dicetak fisik (2 lembar), lalu centang foto yang ingin dikirimkan softfile-nya.
        </p>
      </div>

      {/* ========================================================================= */}
      {/* 3. MAIN DUAL-PANEL: PHYSICAL PRINT SELECTOR (LEFT) + SOFTFILE GALLERY (RIGHT) */}
      {/* ========================================================================= */}
      <div className="w-full flex-1 grid grid-cols-12 gap-3 sm:gap-4 my-1 min-h-0 items-stretch overflow-hidden">
        
        {/* LEFT COLUMN: PHYSICAL PRINT SELECTOR (1 FRAME ONLY) */}
        <div className="col-span-12 lg:col-span-5 bg-[#FAF7F2] border-[3px] border-[#1C1613] rounded-2xl p-3 shadow-xl flex flex-col justify-between min-h-0 overflow-hidden">
          
          <div className="flex items-center justify-between pb-1.5 border-b border-[#1C1613]/20 flex-shrink-0">
            <div className="flex items-center gap-2">
              <Printer className="w-4 h-4 text-[#5A181A]" />
              <span className="font-mono font-black text-xs sm:text-sm text-[#1C1613] uppercase">
                1. PILIH 1 FRAME UNTUK DICETAK FISIK
              </span>
            </div>
            <span className="text-[10px] font-mono font-bold bg-[#EAE1CF] text-[#5A181A] px-2 py-0.5 rounded-full border border-[#1C1613]/20">
              2 LEMBAR CETAK
            </span>
          </div>

          {/* Frame Carousel / Scrollable List */}
          <div className="flex-1 overflow-y-auto py-2 flex flex-col items-center justify-start min-h-0 gap-3">
            {defaultShootList.map((shoot, idx) => {
              const isSelected = shoot.id === activePrintId;
              const frameSlots = getFrameSlots({ id: shoot.frameId, slots: shoot.slots } as any, configFrames);

              return (
                <div
                  key={shoot.id || idx}
                  onClick={() => setSelectedPrintFrameId(shoot.id)}
                  className={`w-full max-w-[260px] sm:max-w-[290px] aspect-[941/1672] relative rounded-xl overflow-hidden border-[3px] transition-all cursor-pointer shadow-lg group ${
                    isSelected
                      ? 'border-[#5A181A] ring-4 ring-[#5A181A]/40 scale-[1.01]'
                      : 'border-[#1C1613]/40 opacity-70 hover:opacity-100 hover:border-[#1C1613]'
                  }`}
                >
                  {/* Base Paper */}
                  <div className="absolute inset-0 bg-[#FAF7F2]" />

                  {/* Render Photos in Slots */}
                  {frameSlots.slice(0, shoot.slots).map((slot, sIdx) => {
                    const photo = shoot.slotPhotos[sIdx] || shoot.slotPhotos[0] || '/assets/cover_couple.jpg';
                    const activeFilterObj = filters.find(f => f.id === shoot.filter);
                    const filterStyle = activeFilterObj ? buildCssFilterString(activeFilterObj) : 'none';

                    return (
                      <div
                        key={sIdx}
                        className="absolute overflow-hidden z-10 rounded-xs bg-[#1C1613]"
                        style={{
                          top: `${slot.top}%`,
                          left: `${slot.left}%`,
                          width: `${slot.width}%`,
                          height: `${slot.height}%`
                        }}
                      >
                        <img 
                          src={photo} 
                          alt={`Slot ${sIdx + 1}`} 
                          className="w-full h-full object-cover"
                          style={{ filter: filterStyle }}
                        />
                      </div>
                    );
                  })}

                  {/* Newspaper Frame Overlay */}
                  <img 
                    src={shoot.frameImage || '/assets/FramePhoto/Frame1.png'} 
                    alt={shoot.frameName} 
                    className="absolute inset-0 w-full h-full object-fill pointer-events-none z-20"
                  />

                  {/* Selection Status Badge Overlay */}
                  <div className={`absolute top-2 left-2 px-2.5 py-1 rounded-lg text-[11px] font-mono font-black z-30 shadow flex items-center gap-1.5 ${
                    isSelected
                      ? 'bg-[#5A181A] text-[#FAF6EE] border border-[#FAF6EE]/50 ring-2 ring-[#5A181A]'
                      : 'bg-white/90 text-[#1C1613] border border-[#1C1613]/30'
                  }`}>
                    {isSelected ? (
                      <>
                        <Check className="w-3.5 h-3.5 stroke-[3] text-[#E5A93C]" />
                        <span>★ PILIHAN CETAK UTAMA</span>
                      </>
                    ) : (
                      <span>KLIK UNTUK MEMILIH CETAK</span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Selected Frame Footer Meta */}
          <div className="pt-2 border-t border-[#1C1613]/20 flex items-center justify-between text-[11px] font-mono flex-shrink-0 bg-[#EAE1CF]/50 px-2 py-1.5 rounded-lg">
            <span className="font-bold text-[#1C1613] truncate">
              {selectedPrintShoot.frameName} ({selectedPrintShoot.slots} Foto)
            </span>
            <span className="font-bold text-[#5A181A] uppercase">
              Filter: {selectedPrintShoot.filter || 'Heritage'}
            </span>
          </div>

        </div>

        {/* RIGHT COLUMN: SOFTFILE DIGITAL SELECTION & GALLERY */}
        <div className="col-span-12 lg:col-span-7 bg-[#FAF7F2] border-[3px] border-[#1C1613] rounded-2xl p-3 shadow-xl flex flex-col justify-between min-h-0 overflow-hidden">
          
          {/* Header Strip & Filtering Tabs */}
          <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-[#1C1613]/20 flex-shrink-0">
            <div className="flex items-center gap-2">
              <Download className="w-4 h-4 text-[#5A181A]" />
              <span className="font-mono font-black text-xs sm:text-sm text-[#1C1613] uppercase">
                2. GALERI FOTO & PILIHAN SOFTFILE
              </span>
            </div>

            {/* Select All Toggle Button */}
            <button
              type="button"
              onClick={handleToggleSelectAll}
              className="flex items-center gap-1.5 text-xs font-mono font-bold bg-[#EAE1CF] hover:bg-[#DED2BD] text-[#1C1613] px-2.5 py-1 rounded-lg border border-[#1C1613]/30 cursor-pointer shadow-xs transition"
            >
              {isAllSelected ? <CheckSquare className="w-3.5 h-3.5 text-[#5A181A]" /> : <Square className="w-3.5 h-3.5 text-[#715C47]" />}
              <span>{isAllSelected ? 'Batal Pilih Semua' : 'Pilih Semua Foto'}</span>
            </button>
          </div>

          {/* Tabs Switcher: All vs Frames vs Raw */}
          <div className="flex items-center gap-2 pt-1.5 flex-shrink-0">
            <button
              type="button"
              onClick={() => setActiveTab('ALL')}
              className={`px-3 py-1 rounded-lg text-xs font-mono font-bold transition cursor-pointer ${
                activeTab === 'ALL'
                  ? 'bg-[#5A181A] text-[#FAF6EE] shadow-xs'
                  : 'bg-[#EAE1CF] text-[#715C47] hover:text-[#1C1613]'
              }`}
            >
              Semua Foto ({allRawPhotos.length + defaultShootList.length})
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('FRAMES')}
              className={`px-3 py-1 rounded-lg text-xs font-mono font-bold transition cursor-pointer ${
                activeTab === 'FRAMES'
                  ? 'bg-[#5A181A] text-[#FAF6EE] shadow-xs'
                  : 'bg-[#EAE1CF] text-[#715C47] hover:text-[#1C1613]'
              }`}
            >
              Frame Koran ({defaultShootList.length})
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('RAW')}
              className={`px-3 py-1 rounded-lg text-xs font-mono font-bold transition cursor-pointer ${
                activeTab === 'RAW'
                  ? 'bg-[#5A181A] text-[#FAF6EE] shadow-xs'
                  : 'bg-[#EAE1CF] text-[#715C47] hover:text-[#1C1613]'
              }`}
            >
              Foto Asli / RAW ({allRawPhotos.length})
            </button>
          </div>

          {/* Photo Gallery Grid */}
          <div className="flex-1 overflow-y-auto py-2 min-h-0 pr-1">
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
              
              {/* 1. Completed Frame Shoots */}
              {(activeTab === 'ALL' || activeTab === 'FRAMES') && defaultShootList.map((shoot, idx) => {
                const isSelected = selectedSoftfilePhotos.includes(shoot.frameImage || shoot.slotPhotos[0]);
                const frameSlots = getFrameSlots({ id: shoot.frameId, slots: shoot.slots } as any, configFrames);

                return (
                  <div
                    key={`frame-${shoot.id || idx}`}
                    onClick={() => toggleSoftfilePhoto(shoot.frameImage || shoot.slotPhotos[0])}
                    className="relative aspect-[3/4] rounded-xl overflow-hidden border-2 border-[#1C1613] bg-[#EAE1CF] cursor-pointer group shadow-sm hover:border-[#5A181A]"
                  >
                    {/* Frame Miniature */}
                    <div className="relative w-full h-full overflow-hidden bg-[#FAF7F2]">
                      {frameSlots.slice(0, shoot.slots).map((slot, sIdx) => (
                        <div
                          key={sIdx}
                          className="absolute overflow-hidden bg-black"
                          style={{
                            top: `${slot.top}%`,
                            left: `${slot.left}%`,
                            width: `${slot.width}%`,
                            height: `${slot.height}%`
                          }}
                        >
                          <img 
                            src={shoot.slotPhotos[sIdx] || shoot.slotPhotos[0] || '/assets/cover_couple.jpg'} 
                            alt="Mini slot" 
                            className="w-full h-full object-cover"
                          />
                        </div>
                      ))}
                      <img 
                        src={shoot.frameImage || '/assets/FramePhoto/Frame1.png'} 
                        alt="Frame overlay" 
                        className="absolute inset-0 w-full h-full object-fill pointer-events-none"
                      />
                    </div>

                    {/* Checkbox Overlay */}
                    <div className="absolute top-2 right-2 z-30">
                      <div className={`w-6 h-6 rounded-md border-2 flex items-center justify-center shadow-md ${
                        isSelected ? 'bg-[#5A181A] border-white text-white' : 'bg-white/90 border-[#1C1613]'
                      }`}>
                        {isSelected && <Check className="w-4 h-4 stroke-[3]" />}
                      </div>
                    </div>

                    <div className="absolute bottom-0 inset-x-0 bg-black/75 text-white py-0.5 px-1.5 text-[10px] font-mono font-bold truncate">
                      📰 FRAME #{idx + 1}
                    </div>
                  </div>
                );
              })}

              {/* 2. Raw Captured Photos */}
              {(activeTab === 'ALL' || activeTab === 'RAW') && allRawPhotos.map((photoUrl, idx) => {
                const isSelected = selectedSoftfilePhotos.includes(photoUrl);

                return (
                  <div
                    key={`raw-${idx}`}
                    onClick={() => toggleSoftfilePhoto(photoUrl)}
                    className="relative aspect-[3/4] rounded-xl overflow-hidden border-2 border-[#1C1613] bg-[#1C1613] cursor-pointer group shadow-sm hover:border-[#5A181A]"
                  >
                    <img 
                      src={photoUrl} 
                      alt={`Foto Asli ${idx + 1}`} 
                      className="w-full h-full object-cover group-hover:scale-105 transition"
                    />

                    {/* Checkbox Overlay */}
                    <div className="absolute top-2 right-2 z-30">
                      <div className={`w-6 h-6 rounded-md border-2 flex items-center justify-center shadow-md ${
                        isSelected ? 'bg-[#5A181A] border-white text-white' : 'bg-white/90 border-[#1C1613]'
                      }`}>
                        {isSelected && <Check className="w-4 h-4 stroke-[3]" />}
                      </div>
                    </div>

                    <div className="absolute bottom-0 inset-x-0 bg-black/75 text-white py-0.5 px-1.5 text-[10px] font-mono font-bold truncate">
                      📷 FOTO RAW #{idx + 1}
                    </div>
                  </div>
                );
              })}

            </div>
          </div>

          {/* Delivery Target Info */}
          <div className="pt-1.5 border-t border-[#1C1613]/20 flex items-center justify-between text-xs font-mono text-[#55473E] flex-shrink-0 bg-[#EAE1CF]/50 px-2 py-1 rounded-lg">
            <span>
              Kirim ke: <strong>{customerInfo.email || customerInfo.phone || 'Email & WhatsApp'}</strong>
            </span>
            <span className="font-bold text-[#5A181A]">
              {selectedSoftfilePhotos.length} Softfile Dipilih
            </span>
          </div>

        </div>

      </div>

      {/* ========================================================================= */}
      {/* 4. BOTTOM ACTION BAR (ALWAYS VISIBLE & LOCKED AT BOTTOM)                   */}
      {/* ========================================================================= */}
      <div className="w-full pt-2 flex items-center justify-between gap-3 flex-shrink-0">
        <div className="hidden sm:flex items-center gap-2 font-mono text-xs text-[#55473E]">
          <Sparkles className="w-4 h-4 text-[#5A181A]" />
          <span>1 Frame Koran Terpilih untuk Cetak Fisik • Softfile Siap Dikirim</span>
        </div>

        <button
          type="button"
          onClick={handlePrintAndDeliver}
          disabled={isPrinting}
          className="w-full sm:w-auto px-6 sm:px-10 py-3.5 bg-[#5A181A] hover:bg-[#431213] text-[#FAF6EE] rounded-xl font-mono font-black text-sm sm:text-base tracking-wider uppercase flex items-center justify-center gap-2.5 shadow-2xl hover:shadow-2xl transition-all duration-200 active:scale-[0.99] cursor-pointer border-2 border-[#1C1613]"
        >
          {isPrinting ? (
            <span className="flex items-center gap-2">
              <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
              <span>MEMPROSES CETAK & SOFTFILE...</span>
            </span>
          ) : (
            <>
              <Printer className="w-5 h-5 text-[#D4C3A3]" />
              <span>CETAK 1 FRAME PILIHAN & KIRIM SOFTFILE ➔</span>
            </>
          )}
        </button>
      </div>

      {/* ========================================================================= */}
      {/* 5. SOFTFILE DELIVERY POP-UP MODAL (LARGE BOOTH DISPLAY OPTIMIZED)         */}
      {/* ========================================================================= */}
      {showDeliveryModal && (
        <div className="absolute inset-0 bg-[#1C1613]/90 backdrop-blur-lg z-50 flex items-center justify-center p-4 sm:p-8 animate-fadeIn">
          
          <div className="bg-[#FAF7F2] border-[5px] sm:border-[7px] border-[#5A181A] rounded-[2.5rem] sm:rounded-[3rem] max-w-2xl sm:max-w-3xl w-[94%] p-6 sm:p-10 text-center relative shadow-2xl overflow-y-auto max-h-[94vh] flex flex-col justify-between gap-4 sm:gap-6">
            
            {/* Close Button */}
            <button
              onClick={() => {
                setShowDeliveryModal(false);
                onFinishSession();
              }}
              className="absolute top-5 right-5 text-[#55473E] hover:text-[#1C1613] p-2 rounded-full hover:bg-[#EAE1CF] transition cursor-pointer z-10"
              title="Tutup & Selesai"
            >
              <X className="w-8 h-8 sm:w-9 sm:h-9" />
            </button>

            {/* Modal Header */}
            <div className="space-y-3 pt-2">
              <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-full bg-emerald-100 border-3 sm:border-4 border-emerald-600 text-emerald-700 flex items-center justify-center mx-auto shadow-lg animate-bounce">
                <Check className="w-10 h-10 sm:w-12 sm:h-12 stroke-[3]" />
              </div>

              <div className="inline-block bg-[#5A181A] text-[#FAF6EE] px-5 py-1.5 rounded-full shadow-xs">
                <span className="text-xs sm:text-sm font-mono font-black uppercase tracking-widest">
                  ✓ FOTO SEDANG DICETAK & SOFTFILE TERKIRIM
                </span>
              </div>

              <h2 
                className="text-2xl sm:text-4xl md:text-5xl font-serif font-black text-[#1C1613] uppercase leading-tight tracking-wide"
                style={{ fontFamily: "'Playfair Display', Georgia, serif" }}
              >
                SOFTFILE TELAH DIKIRIM!
              </h2>

              <p className="text-sm sm:text-base font-sans font-medium text-[#55473E] max-w-xl mx-auto leading-relaxed">
                Koran Anda sedang dicetak oleh mesin printer. Softfile telah dikirimkan ke kontak Anda atau scan link QR di bawah untuk mengunduh langsung ke HP.
              </p>
            </div>

            {/* Notification Delivery Card */}
            <div className="bg-[#EAE1CF] border-2 border-[#1C1613]/30 rounded-2xl p-4 sm:p-5 text-left space-y-2.5 text-xs sm:text-sm md:text-base font-mono shadow-sm">
              <div className="flex items-center gap-3 text-[#1C1613]">
                <div className="w-8 h-8 rounded-lg bg-[#5A181A] text-white flex items-center justify-center flex-shrink-0">
                  <Mail className="w-4 h-4" />
                </div>
                <div className="truncate">
                  <span className="text-[#715C47] text-xs block">EMAIL TUJUAN</span>
                  <span className="font-bold text-sm sm:text-base text-[#1C1613]">
                    {customerInfo.email || customerInfo.name || 'Email Pengunjung Terdaftar'}
                  </span>
                </div>
              </div>
              
              <div className="flex items-center gap-3 text-[#1C1613] pt-1 border-t border-[#1C1613]/15">
                <div className="w-8 h-8 rounded-lg bg-[#5A181A] text-white flex items-center justify-center flex-shrink-0">
                  <Phone className="w-4 h-4" />
                </div>
                <div className="truncate">
                  <span className="text-[#715C47] text-xs block">WHATSAPP / NO. HP</span>
                  <span className="font-bold text-sm sm:text-base text-[#1C1613]">
                    {customerInfo.phone || 'Nomor WhatsApp Terdaftar'}
                  </span>
                </div>
              </div>
            </div>

            {/* Dynamic Large QR Code for Instant Smartphone Download */}
            <div className="bg-white border-3 border-[#1C1613] rounded-3xl p-5 sm:p-6 max-w-xs sm:max-w-sm mx-auto shadow-xl text-center flex flex-col items-center">
              <div className="w-48 h-48 sm:w-56 sm:h-56 bg-white flex items-center justify-center border-2 border-[#1C1613]/20 rounded-2xl p-2 mx-auto shadow-inner">
                <img 
                  src={`https://api.qrserver.com/v1/create-qr-code/?size=300x300&data=https://amertastudio.id/dl?session=${currentSession?.id || 'AMR-' + Date.now()}&user=${encodeURIComponent(customerInfo.name || 'Guest')}`}
                  alt="Scan QR untuk download foto"
                  className="w-full h-full object-contain"
                />
              </div>
              <p className="font-mono font-black text-xs sm:text-sm text-[#1C1613] uppercase mt-3 tracking-wider flex items-center justify-center gap-1.5">
                <Sparkles className="w-4 h-4 text-[#5A181A]" />
                <span>SCAN QR UNTUK DOWNLOAD DI HP</span>
              </p>
            </div>

            {/* Action Buttons */}
            <div className="pt-2 flex flex-col sm:flex-row gap-3">
              <button
                type="button"
                onClick={() => {
                  window.open(allRawPhotos[0] || '/assets/cover_couple.jpg', '_blank');
                }}
                className="w-full sm:w-1/2 py-4 bg-[#EAE1CF] hover:bg-[#DED2BD] text-[#1C1613] border-2 border-[#1C1613] rounded-2xl font-mono font-black text-xs sm:text-sm uppercase flex items-center justify-center gap-2 cursor-pointer transition shadow-md"
              >
                <Download className="w-4 h-4 text-[#5A181A]" />
                <span>UNDUH SOFTFILE (.ZIP / HD)</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setShowDeliveryModal(false);
                  onFinishSession();
                }}
                className="w-full sm:w-1/2 py-4 bg-[#5A181A] hover:bg-[#431213] text-[#FAF6EE] rounded-2xl font-mono font-black text-xs sm:text-sm md:text-base tracking-wider uppercase flex items-center justify-center gap-2.5 cursor-pointer shadow-xl transition border-2 border-[#1C1613] active:scale-[0.99]"
              >
                <Check className="w-5 h-5" />
                <span>SELESAI & KEMBALI KE AWAL</span>
              </button>
            </div>

          </div>

        </div>
      )}

    </div>
  );
};
