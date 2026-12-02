import React, { useState, useEffect } from 'react';
import { ArrowRight, Clock, Sparkles, Camera, CreditCard, Layers, QrCode, PlayCircle, SkipForward } from 'lucide-react';

interface TutorialScreenProps {
  onComplete: () => void;
  onSkip: () => void;
  durationSeconds?: number;
}

export const TutorialScreen: React.FC<TutorialScreenProps> = ({
  onComplete,
  onSkip,
  durationSeconds = 10
}) => {
  const [timeLeft, setTimeLeft] = useState(durationSeconds);
  const [activeStep, setActiveStep] = useState(0);

  const steps = [
    {
      num: "01",
      title: "PILIH PAKET & PEMBAYARAN",
      desc: "Pilih paket cetak 2 lembar koran, bayar mudah via QRIS Cashless atau klaim kode Voucher.",
      icon: CreditCard,
      badge: "LANGKAH 1"
    },
    {
      num: "02",
      title: "BERSIAP DI DEPAN KAMERA",
      desc: "Berdiri di area bertanda, arahkan pandangan ke lensa kamera di bagian atas photo booth.",
      icon: Camera,
      badge: "LANGKAH 2"
    },
    {
      num: "03",
      title: "POSE & JEPRET OTOMATIS",
      desc: "Ikuti hitungan mundur di layar. Kamu akan mengambil beberapa pose terbaikmu!",
      icon: Layers,
      badge: "LANGKAH 3"
    },
    {
      num: "04",
      title: "CETAK KORAN & SCAN QR DIGITAL",
      desc: "Ambil hasil cetak koran fisik berkualitas tinggi dan scan QR Code untuk file digital.",
      icon: QrCode,
      badge: "LANGKAH 4"
    }
  ];

  // 10s Countdown Timer
  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          onComplete();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [onComplete]);

  // Rotate through steps automatically
  useEffect(() => {
    const stepTimer = setInterval(() => {
      setActiveStep((prev) => (prev + 1) % steps.length);
    }, 2500);

    return () => clearInterval(stepTimer);
  }, [steps.length]);

  const progressPercent = ((durationSeconds - timeLeft) / durationSeconds) * 100;

  return (
    <div className="w-full h-full min-h-screen flex flex-col bg-[#F4EFE6] text-[#1C1613] p-5 sm:p-7 md:p-8 select-none relative box-border border-[6px] border-[#1C1613] overflow-hidden justify-between animate-fadeIn">

      {/* ========================================================================= */}
      {/* 1. TOP HEADER & TIMER PROGRESS BAR                                        */}
      {/* ========================================================================= */}
      <div className="w-full pb-3 sm:pb-4 border-b-2 border-[#1C1613]/25 flex-shrink-0">
        <div className="flex items-center justify-between mb-2">
          {/* Brand Logo */}
          <div className="flex items-center gap-2">
            <span
              className="text-3xl sm:text-4xl md:text-5xl text-[#5A181A] font-normal italic tracking-wide select-none"
              style={{ fontFamily: "'Caveat', 'Playfair Display', cursive" }}
            >
              Amerta Studio
            </span>
          </div>

          {/* Center Title */}
          <div className="text-center hidden sm:block">
            <span className="font-mono font-black text-xs sm:text-sm tracking-[0.25em] text-[#1C1613] uppercase">
              ✦ PANDUAN PENGGUNAAN PHOTO BOOTH ✦
            </span>
          </div>

          {/* Countdown Pill & Skip Button */}
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1.5 bg-[#EAE1CF] border border-[#1C1613]/40 px-3 py-1 rounded-full text-xs sm:text-sm font-mono font-bold text-[#5A181A]">
              <Clock className="w-4 h-4 animate-spin text-[#5A181A]" style={{ animationDuration: '3s' }} />
              <span>{timeLeft}s</span>
            </div>

            <button
              onClick={onSkip}
              className="flex items-center gap-1.5 bg-[#5A181A] hover:bg-[#431213] text-[#FAF6EE] text-xs sm:text-sm font-mono font-bold px-3.5 py-1.5 rounded-lg transition-colors cursor-pointer shadow-sm"
            >
              <span>LEWATI</span>
              <SkipForward className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* 10s Smooth Animated Progress Bar */}
        <div className="w-full h-1.5 bg-[#EAE1CF] rounded-full overflow-hidden border border-[#1C1613]/20">
          <div
            className="h-full bg-gradient-to-r from-[#5A181A] to-[#8C2B29] transition-all duration-1000 ease-linear rounded-full"
            style={{ width: `${progressPercent}%` }}
          />
        </div>
      </div>

      {/* ========================================================================= */}
      {/* 2. MAIN TUTORIAL CONTENT AREA (VIDEO PLAYER + 4-STEP CARD CAROUSEL)       */}
      {/* ========================================================================= */}
      <div className="w-full flex-1 grid grid-cols-12 gap-6 md:gap-8 py-4 items-stretch min-h-0">

        {/* LEFT COLUMN: Large Video / Booth Display Screen (~55% width) */}
        <div className="col-span-12 lg:col-span-7 bg-[#FAF7F2] border-[3px] border-[#1C1613] rounded-2xl overflow-hidden shadow-2xl flex flex-col justify-between p-4 relative min-h-0">

          {/* Video Container / Realistic Booth Visual */}
          <div className="relative w-full h-full flex-1 rounded-xl overflow-hidden border-2 border-[#1C1613] bg-[#1C1613] flex items-center justify-center min-h-[300px]">

            {/* Embedded Video Element (plays tutorial.mp4 if present) */}
            <video
              autoPlay
              muted
              loop
              playsInline
              className="w-full h-full object-cover opacity-90"
              poster="/assets/MesinTampakDepan.png"
            >
              <source src="/assets/tutorial.mp4" type="video/mp4" />
            </video>

            {/* Video Overlay Watermark & Instruction */}
            <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/20 to-black/60 flex flex-col justify-between p-5 pointer-events-none">
              <div className="flex justify-between items-center text-[#FAF6EE]">
                <span className="font-mono text-xs font-bold tracking-widest uppercase bg-[#5A181A] px-2.5 py-0.5 rounded-xs">
                  VIDEO TUTORIAL
                </span>
                <span className="font-mono text-xs font-bold text-[#E5DCCB]">
                  AMERTA STUDIO
                </span>
              </div>

              <div className="text-center text-[#FAF6EE] space-y-1">
                <PlayCircle className="w-12 h-12 sm:w-14 sm:h-14 mx-auto text-[#D4C3A3]/90 animate-pulse" />
                <h3
                  className="text-2xl sm:text-3xl md:text-4xl font-serif font-black drop-shadow-md text-[#FAF6EE]"
                  style={{ fontFamily: "'Playfair Display', Georgia, serif" }}
                >
                  Cara Mudah Abadikan Ceritamu
                </h3>
                <p className="text-xs sm:text-sm font-sans text-[#E5DCCB] max-w-md mx-auto">
                  Sesi foto berdurasi 6 menit bergaya koran heritage klasik yang tak lekang waktu
                </p>
              </div>

              <div className="flex justify-between items-center text-[10px] sm:text-xs font-mono text-[#D4C3A3]">
                <span>HD 1080 × 1920 BOOTH</span>
                <span>SENTUH 'LEWATI' UNTUK MEMULAI SEKARANG</span>
              </div>
            </div>

          </div>

        </div>

        {/* RIGHT COLUMN: 4 Step Interactive Tutorial Guide (~45% width) */}
        <div className="col-span-12 lg:col-span-5 flex flex-col justify-between gap-3 h-full min-h-0">

          <div className="space-y-1 pb-1">
            <span className="text-xs font-mono font-extrabold text-[#5A181A] uppercase tracking-widest flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5" /> 4 LANGKAH MUDAH
            </span>
            <h2
              className="text-2xl sm:text-3xl font-serif font-black text-[#1C1613] leading-tight"
              style={{ fontFamily: "'Playfair Display', Georgia, serif" }}
            >
              Panduan Pemotretan
            </h2>
          </div>

          {/* 4 Step Cards */}
          <div className="flex-1 flex flex-col justify-between gap-2.5 min-h-0">
            {steps.map((step, idx) => {
              const IconComp = step.icon;
              const isActive = idx === activeStep;
              return (
                <div
                  key={idx}
                  onClick={() => setActiveStep(idx)}
                  className={`p-3 sm:p-3.5 rounded-xl border-2 transition-all duration-300 cursor-pointer flex items-center gap-3.5 ${isActive
                      ? 'bg-[#FAF7F2] border-[#5A181A] shadow-md scale-[1.02]'
                      : 'bg-[#EAE1CF]/70 border-[#1C1613]/25 opacity-80 hover:opacity-100'
                    }`}
                >
                  {/* Step Number & Icon */}
                  <div className={`w-11 h-11 sm:w-12 sm:h-12 rounded-lg border-2 flex items-center justify-center flex-shrink-0 transition-colors ${isActive
                      ? 'bg-[#5A181A] border-[#1C1613] text-[#FAF6EE]'
                      : 'bg-[#FAF7F2] border-[#1C1613]/40 text-[#5A181A]'
                    }`}>
                    <IconComp className="w-5 h-5 sm:w-6 sm:h-6" />
                  </div>

                  {/* Step Content */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-[#5A181A]">
                        {step.badge}
                      </span>
                    </div>
                    <h4 className="text-sm sm:text-base font-serif font-bold text-[#1C1613] leading-snug truncate">
                      {step.title}
                    </h4>
                    <p className="text-[11px] sm:text-xs font-sans text-[#55473E] leading-tight line-clamp-2 mt-0.5">
                      {step.desc}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>

        </div>

      </div>

      {/* ========================================================================= */}
      {/* 3. BOTTOM ACTION BAR                                                      */}
      {/* ========================================================================= */}
      <div className="w-full pt-3 border-t-2 border-[#1C1613]/25 flex items-center justify-between flex-shrink-0">
        <span className="text-xs sm:text-sm font-mono font-bold text-[#55473E] tracking-wider uppercase">
          ✦ OTOMATIS MELANJUTKAN DALAM {timeLeft} DETIK
        </span>

        <button
          onClick={onComplete}
          className="bg-[#5A181A] hover:bg-[#431213] text-[#FAF6EE] py-3 px-6 sm:px-8 rounded-xl font-mono font-bold text-sm sm:text-base flex items-center gap-2 shadow-lg transition-transform active:scale-[0.98] cursor-pointer"
        >
          <span>PILIH PAKET SEKARANG</span>
          <ArrowRight className="w-5 h-5" />
        </button>
      </div>

    </div>
  );
};
