import React, { useEffect } from 'react';
import { QrCode } from 'lucide-react';
import { useBoothConfigStore } from '../../stores/useBoothConfigStore';

interface AttractScreenProps {
  onStart: () => void;
}

export const AttractScreen: React.FC<AttractScreenProps> = ({ onStart }) => {
  const { branding, layoutFlow } = useBoothConfigStore();

  // Sync booth configuration & presets from Windows backend on idle
  useEffect(() => {
    useBoothConfigStore.getState().syncWithBackend().catch(() => {});
  }, []);
  const primaryColor = layoutFlow?.primaryColor || '#552E22';
  const attractTitle = layoutFlow?.attractTitle || 'Potret Kecil untuk Cerita Besar';
  const attractTagline = layoutFlow?.attractTagline || 'Di tengah hiruk pikuk kehidupan, selalu ada momen sederhana yang layak dirayakan. Abadikan ekspresi, tawa, dan kebersamaanmu hari ini, dan biarkan menjadi bagian dari cerita yang lebih besar yang dapat kamu kenang selamanya.';
  const attractCta = layoutFlow?.attractCta || 'MULAI FOTO';
  const fontStyle = layoutFlow?.fontTheme === 'sans'
    ? "'Inter', sans-serif"
    : layoutFlow?.fontTheme === 'newsreader'
    ? "'Newsreader', serif"
    : "'Playfair Display', Georgia, serif";

  return (
    <div
      onClick={onStart}
      className="w-full h-screen max-h-screen flex flex-col justify-between p-3 sm:p-5 md:p-6 text-center cursor-pointer select-none bg-[#F4EFE6] text-[#1C1613] font-serif border-[5px] sm:border-[6px] border-[#1C1613] relative overflow-hidden box-border"
    >
      {/* ========================================================================= */}
      {/* 1. TOP MASTHEAD HEADER                                                    */}
      {/* ========================================================================= */}
      <header className="w-full border-b-[2px] border-[#1C1613] flex-shrink-0">
        {/* Top Metadata Strip */}
        <div className="flex justify-between items-center text-[10px] sm:text-xs md:text-sm font-mono font-bold tracking-[0.2em] sm:tracking-[0.25em] text-[#1C1613] py-1 px-3 border-b border-[#1C1613]">
          <span>{branding.estYear}</span>
          <span className="tracking-[0.25em]">{branding.tagline}</span>
          <span>{branding.location}</span>
        </div>

        {/* Main Title Banner */}
        <div className="py-2.5 sm:py-3.5 px-2 text-center border-b-[3px] border-t-[3px] border-[#1C1613] bg-[#F4EFE6]">
          <h1
            className="text-6xl sm:text-7xl md:text-8xl lg:text-8xl font-black tracking-tight text-[#1C1613] uppercase leading-none drop-shadow-xs"
            style={{ fontFamily: "'Playfair Display', Georgia, serif" }}
          >
            {branding.studioName}
          </h1>
          <div className="flex items-center justify-center gap-3 sm:gap-4 text-xs sm:text-sm md:text-base font-sans tracking-[0.3em] font-black text-[#1C1613] mt-2 uppercase">
            <span>✦</span>
            <span>{branding.subTitle}</span>
            <span>✦</span>
          </div>
        </div>

      </header>

      {/* ========================================================================= */}
      {/* 2. MAIN 2-COLUMN NEWSPAPER CONTENT BODY                                    */}
      {/* ========================================================================= */}
      <main className="w-full flex-1 grid grid-cols-12 gap-3 md:gap-4 py-3 md:py-4 items-stretch text-left overflow-hidden min-h-0">

        {/* ==================== LEFT COLUMN ==================== */}
        <section className="col-span-7 flex flex-col h-full border-r-[2px] border-[#1C1613] pr-3 md:pr-4 min-h-0 justify-between">

          {/* Main Couple Photo Frame */}
          <div className="relative border-[4px] border-[#1C1613] p-1.5 bg-[#F4EFE6] shadow-md w-full flex-1 min-h-0 flex flex-col overflow-hidden">
            <div className="relative w-full h-full flex-1 overflow-hidden bg-[#241C18]">
              <img
                src={branding.coverImage || "/assets/cover_couple.jpg"}
                alt="Amerta Daily Cover Couple"
                className="w-full h-full object-cover grayscale contrast-125 brightness-95"
                onError={(e) => {
                  (e.target as HTMLImageElement).src = 'https://images.unsplash.com/photo-1516589178581-6cd7833ae3b2?auto=format&fit=crop&w=1200&q=80';
                }}
              />

              {/* Handwritten Script Overlay */}
              <div
                className="absolute bottom-4 left-4 sm:bottom-6 sm:left-6 text-white font-normal text-4xl sm:text-5xl md:text-6xl lg:text-7xl leading-[1.05] drop-shadow-[0_4px_12px_rgba(0,0,0,0.95)]"
                style={{ fontFamily: "'Caveat', cursive" }}
              >
                Good People<br />Better Memories
              </div>
            </div>
          </div>

          {/* Lead Article Below Photo */}
          <article className="space-y-1.5 pt-3 sm:pt-4 flex-shrink-0">
            <span className="text-xs sm:text-sm font-mono font-bold uppercase tracking-[0.2em] text-[#1C1613] bg-[#E5DCcb] px-2.5 py-0.5 rounded-xs border border-[#1C1613]/60 inline-block">
              KISAH HARI INI
            </span>
            <h2
              className="text-2xl sm:text-3xl md:text-4xl lg:text-[2.75rem] font-black text-[#1C1613] leading-tight"
              style={{ fontFamily: fontStyle }}
            >
              {attractTitle}
            </h2>
            <p className="text-sm sm:text-base md:text-lg lg:text-xl font-serif text-[#2D241E] leading-relaxed font-normal">
              {attractTagline}
            </p>
          </article>
        </section>

        {/* ==================== RIGHT COLUMN (LEBIH RAPAT & PROPORSI PAS) ==================== */}
        <section className="col-span-5 flex flex-col justify-between h-full pl-2 md:pl-3 min-h-0 overflow-hidden">

          {/* Section 1: More Than Just a Photo + Circular Stamp */}
          <article className="relative pr-24 sm:pr-28 flex flex-col justify-start flex-shrink-0">
            <div className="flex items-center gap-2 mb-1">
              <span className="text-xs sm:text-sm font-mono font-bold uppercase tracking-widest text-[#1C1613] bg-[#E5DCcb] px-2 py-0.5 rounded-xs border border-[#1C1613]/70 inline-block">
                AMERTA STUDIO
              </span>
            </div>

            <h3
              className="text-3xl sm:text-4xl md:text-[2.6rem] font-black text-[#1C1613] leading-[1.1] pt-0.5"
              style={{ fontFamily: "'Playfair Display', Georgia, serif" }}
            >
              More Than<br />Just a Photo
            </h3>

            <p className="text-sm sm:text-base md:text-lg font-sans text-[#2D241E] leading-snug font-medium pt-1.5">
              Abadikan momen berharga dalam bingkai cerita yang tak lekang oleh waktu. Setiap jepretan foto adalah bagian dari kisah hidupmu yang paling berharga.
            </p>

            {/* Heritage Stamp */}
            <div className="absolute top-0 right-0 w-22 h-22 sm:w-26 sm:h-26 md:w-28 md:h-28 rounded-full border-[2.5px] border-[#1C1613] flex flex-col items-center justify-center text-[9px] sm:text-[10px] md:text-xs font-mono font-bold text-center leading-none p-1 rotate-12 bg-[#F4EFE6] shadow-sm pointer-events-none">
              <span className="tracking-tighter uppercase font-black">AMERTA STUDIO</span>
              <span className="text-xl sm:text-2xl md:text-3xl font-serif font-black my-0.5 text-[#4A100E]">★ A ★</span>
              <span className="tracking-widest">EST. 2024</span>
            </div>

            <p className="text-xs sm:text-sm font-mono font-bold tracking-wider text-[#6B5D52] uppercase pt-1.5">
              SAME MOMENTS, A BRIGHTER TOMORROW.
            </p>
          </article>

          {/* Divider 1 */}
          <div className="border-t-[2px] border-[#1C1613] my-2" />

          {/* Section 2: 3 BOX PHOTO CONTAINER */}
          <article className="flex flex-col flex-1 min-h-0 justify-center space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs sm:text-sm font-mono font-bold uppercase tracking-widest text-[#1C1613] bg-[#E5DCcb] px-2 py-0.5 rounded-xs border border-[#1C1613]/70 inline-block">
                EDISI KHUSUS
              </span>
              <span className="text-xs sm:text-sm font-mono font-bold text-[#6B5D52] tracking-wider uppercase">
                3-PHOTO SERIES
              </span>
            </div>

            <h3
              className="text-2xl sm:text-3xl md:text-4xl font-black text-[#1C1613] leading-snug"
              style={{ fontFamily: "'Playfair Display', Georgia, serif" }}
            >
              Foto Hari Ini, Kenangan Selamanya
            </h3>

            <p className="text-sm sm:text-base font-sans text-[#2D241E] leading-snug font-medium">
              Tiga jepretan serial koran eksklusif dalam dua lembar cetak siap simpan.
            </p>

            {/* 3 Box Photo Grid */}
            <div className="grid grid-cols-3 gap-2.5 pt-1 flex-1 min-h-0 items-stretch">

              {/* Box 1 */}
              <div className="flex flex-col border-[2px] border-[#1C1613] bg-[#FAF6EE] p-1.5 shadow-sm min-h-0">
                <div className="w-full flex-1 min-h-[110px] sm:min-h-[135px] md:min-h-[155px] bg-[#241C18] border border-[#1C1613] overflow-hidden relative flex items-center justify-center">
                  <img
                    src="/assets/box_photo_1.jpg"
                    alt="Photo Box 1"
                    className="w-full h-full object-cover grayscale contrast-125 brightness-95"
                    onError={(e) => {
                      (e.target as HTMLImageElement).src = 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=600&q=80';
                    }}
                  />
                  <span className="absolute top-1 left-1 bg-[#1C1613] text-[#F4EFE6] text-[9px] sm:text-[10px] font-mono font-black px-1">
                    01
                  </span>
                </div>
                <span className="text-[10px] sm:text-xs font-mono font-bold text-center text-[#1C1613] pt-1 uppercase tracking-wider">
                  SHOT I
                </span>
              </div>

              {/* Box 2 */}
              <div className="flex flex-col border-[2px] border-[#1C1613] bg-[#FAF6EE] p-1.5 shadow-sm min-h-0">
                <div className="w-full flex-1 min-h-[110px] sm:min-h-[135px] md:min-h-[155px] bg-[#241C18] border border-[#1C1613] overflow-hidden relative flex items-center justify-center">
                  <img
                    src="/assets/box_photo_2.jpg"
                    alt="Photo Box 2"
                    className="w-full h-full object-cover grayscale contrast-125 brightness-95"
                    onError={(e) => {
                      (e.target as HTMLImageElement).src = 'https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=600&q=80';
                    }}
                  />
                  <span className="absolute top-1 left-1 bg-[#1C1613] text-[#F4EFE6] text-[9px] sm:text-[10px] font-mono font-black px-1">
                    02
                  </span>
                </div>
                <span className="text-[10px] sm:text-xs font-mono font-bold text-center text-[#1C1613] pt-1 uppercase tracking-wider">
                  SHOT II
                </span>
              </div>

              {/* Box 3 */}
              <div className="flex flex-col border-[2px] border-[#1C1613] bg-[#FAF6EE] p-1.5 shadow-sm min-h-0">
                <div className="w-full flex-1 min-h-[110px] sm:min-h-[135px] md:min-h-[155px] bg-[#241C18] border border-[#1C1613] overflow-hidden relative flex items-center justify-center">
                  <img
                    src="/assets/box_photo_3.jpg"
                    alt="Photo Box 3"
                    className="w-full h-full object-cover grayscale contrast-125 brightness-95"
                    onError={(e) => {
                      (e.target as HTMLImageElement).src = 'https://images.unsplash.com/photo-1524504388940-b1c1722653e1?auto=format&fit=crop&w=600&q=80';
                    }}
                  />
                  <span className="absolute top-1 left-1 bg-[#1C1613] text-[#F4EFE6] text-[9px] sm:text-[10px] font-mono font-black px-1">
                    03
                  </span>
                </div>
                <span className="text-[10px] sm:text-xs font-mono font-bold text-center text-[#1C1613] pt-1 uppercase tracking-wider">
                  SHOT III
                </span>
              </div>

            </div>
          </article>

          {/* Divider 2 */}
          <div className="border-t-[2px] border-[#1C1613] my-2" />

          {/* Section 3: QR Download */}
          <article className="flex flex-col justify-center flex-shrink-0 pt-0.5">
            <div className="flex justify-between items-center gap-4">
              <div className="space-y-1 flex-1">
                <span className="text-xs sm:text-sm font-mono font-bold uppercase tracking-widest text-[#1C1613] bg-[#E5DCcb] px-2 py-0.5 rounded-xs border border-[#1C1613]/70 inline-block">
                  QR DOWNLOAD
                </span>
                <h3
                  className="text-2xl sm:text-3xl md:text-4xl font-black text-[#1C1613] leading-snug"
                  style={{ fontFamily: "'Playfair Display', Georgia, serif" }}
                >
                  Simpan Versi Digitalnya
                </h3>
                <p className="text-sm sm:text-base font-sans text-[#2D241E] leading-snug font-medium">
                  Pindai QR code pada hasil cetak untuk mengunduh semua foto dalam resolusi tinggi ke ponselmu.
                </p>
              </div>

              {/* QR Graphic */}
              <div className="flex flex-col items-center bg-white border-[2.5px] border-[#1C1613] p-2 rounded-xs shadow-sm flex-shrink-0">
                <QrCode className="w-16 h-16 sm:w-18 sm:h-18 md:w-20 md:h-20 text-[#1C1613]" />
                <span className="text-[10px] sm:text-xs font-mono font-black mt-1 uppercase tracking-wider text-[#1C1613]">
                  SCAN & SAVE
                </span>
              </div>
            </div>
          </article>

        </section>

      </main>

      {/* ========================================================================= */}
      {/* 3. PRIMARY ACTION BUTTON ("MULAI FOTO")                                    */}
      {/* ========================================================================= */}
      <section className="w-full pt-2 flex-shrink-0">
        <div
          style={{ background: `linear-gradient(135deg, ${primaryColor}, #1C1613)` }}
          className="w-full text-[#FAF6EE] border-[3px] border-[#1C1613] rounded-xl p-1 shadow-xl cursor-pointer transition-transform duration-150 active:scale-[0.99] hover:brightness-105"
        >
          <div className="border border-[#D4C3A3]/80 rounded-lg py-4 sm:py-5 px-6 flex items-center justify-between">
            <span className="text-[#D4C3A3] text-2xl sm:text-3xl">✦</span>
            <span
              className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-black tracking-[0.2em] text-[#FAF6EE] uppercase drop-shadow-md"
              style={{ fontFamily: fontStyle }}
            >
              {attractCta}
            </span>
            <span className="text-3xl sm:text-4xl md:text-5xl text-[#D4C3A3] font-black">→</span>
          </div>
        </div>
        <p className="text-xs sm:text-sm md:text-base font-mono text-[#1C1613] mt-2 uppercase tracking-[0.3em] font-black">
          SENTUH UNTUK MEMULAI
        </p>
      </section>

      {/* ========================================================================= */}
      {/* 4. PAGE FOOTER BAR                                                        */}
      {/* ========================================================================= */}
      <footer className="w-full border-t-[2px] border-[#1C1613] pt-2 mt-1 flex justify-between items-center text-[10px] sm:text-xs md:text-sm font-mono text-[#1C1613] font-bold uppercase flex-shrink-0">
        <span className="tracking-wider">AMERTA STUDIO</span>
        <span className="tracking-[0.2em]">GOOD PEOPLE &nbsp;•&nbsp; BETTER MEMORIES</span>
        <span className="tracking-tighter font-serif text-base md:text-lg font-normal">||||||||||||||||||||||||||||||||||||||</span>
      </footer>
    </div>
  );
};