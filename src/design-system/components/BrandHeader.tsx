import React from 'react';

interface BrandHeaderProps {
  showSubtitle?: boolean;
  subtitle?: string;
  onLogoClick?: () => void;
}

export const BrandHeader: React.FC<BrandHeaderProps> = ({
  showSubtitle = true,
  subtitle = 'NEWSPAPER PHOTO BOOTH',
  onLogoClick
}) => {
  return (
    <header className="w-full bg-[#F5EFE3] border-b-2 border-[#B8A78F] pt-6 pb-4 px-6 select-none relative shadow-sm">
      <div className="grid grid-cols-12 items-center text-center">
        {/* Left Side Header Verse */}
        <div className="hidden sm:flex col-span-3 flex-col items-start text-left text-[11px] font-serif font-bold text-[#8C7B6D] tracking-[0.25em] leading-tight border-r border-[#D9CEBA] pr-4">
          <span>FOTO</span>
          <span>KISAH</span>
          <span>MANUSIA</span>
          <span>KOTA</span>
        </div>

        {/* Center Masthead Logo */}
        <div className="col-span-12 sm:col-span-6 flex flex-col items-center justify-center">
          <div className="text-[11px] tracking-[0.3em] font-mono text-[#8C7B6D] uppercase font-bold mb-1">
            JGK SYSTEM • EST. 2026
          </div>

          <div 
            onClick={onLogoClick}
            className="cursor-pointer active:scale-[0.99] transition-transform py-0.5"
            title="Amerta Studio Booth (Klik 5x untuk Admin)"
          >
            <h1 className="text-4xl sm:text-5xl md:text-6xl font-serif font-extrabold tracking-tight text-[#4A1713] leading-none drop-shadow-sm">
              AMERTA STUDIO
            </h1>
          </div>

          {/* Center Diamond Divider */}
          <div className="flex items-center gap-2 w-full max-w-[200px] my-1.5">
            <div className="flex-1 h-[1px] bg-[#B8A78F]/80" />
            <span className="text-[#4A1713] text-xs">❖</span>
            <div className="flex-1 h-[1px] bg-[#B8A78F]/80" />
          </div>

          {showSubtitle && (
            <p className="text-xs sm:text-sm font-sans tracking-[0.3em] text-[#3B281F] font-extrabold uppercase">
              {subtitle}
            </p>
          )}
        </div>

        {/* Right Side Header Verse */}
        <div className="hidden sm:flex col-span-3 flex-col items-end text-right text-[11px] font-serif font-bold text-[#8C7B6D] tracking-[0.25em] leading-tight border-l border-[#D9CEBA] pl-4">
          <span>ABADIKAN</span>
          <span>HARI INI</span>
          <span>UNTUK</span>
          <span>NANTI</span>
        </div>
      </div>
    </header>
  );
};
