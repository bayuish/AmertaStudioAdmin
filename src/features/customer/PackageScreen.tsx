import React, { useState, useEffect } from 'react';
import { ArrowLeft, ArrowRight, X, Sparkles, CheckCircle2, Ticket, Image as ImageIcon, User, Phone, Mail, Clock, Check, Edit3, Receipt, CreditCard } from 'lucide-react';
import { useBoothStore } from '../../stores/useBoothStore';
import { useBoothConfigStore } from '../../stores/useBoothConfigStore';

interface PackageScreenProps {
  onSelectPackage: (pkg: { name: string; price: string; description: string }) => void;
  onBack: () => void;
}

export const PackageScreen: React.FC<PackageScreenProps> = ({ onSelectPackage, onBack }) => {
  const { setCustomerInfo, customerInfo: storeCustomerInfo, startNewSession } = useBoothStore();
  const { packages: storePackages, frames: configFrames } = useBoothConfigStore();

  // Sync booth configuration & presets from Windows backend on mount
  useEffect(() => {
    useBoothConfigStore.getState().syncWithBackend().catch(() => {});
  }, []);

  // Modal Flow States: 'INPUT_DATA' -> 'PAYMENT_ACTION' -> 'SUCCESS'
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalStage, setModalStage] = useState<'INPUT_DATA' | 'PAYMENT_ACTION' | 'SUCCESS'>('INPUT_DATA');
  const [paymentType, setPaymentType] = useState<'QRIS' | 'VOUCHER'>('QRIS');
  const [activeOrderId, setActiveOrderId] = useState<string>('AMR-' + Math.floor(100000 + Math.random() * 900000));

  // Customer Data Form
  const [formData, setFormData] = useState({
    name: storeCustomerInfo?.name || '',
    phone: storeCustomerInfo?.phone || '',
    email: storeCustomerInfo?.email || ''
  });
  const [formErrors, setFormErrors] = useState<{ name?: string; phone?: string }>({});

  // QRIS Payment Simulation States
  const [qrisTimer, setQrisTimer] = useState(300); // 5 minutes
  const [isProcessingPayment, setIsProcessingPayment] = useState(false);

  // Voucher States
  const [voucherCode, setVoucherCode] = useState('');
  const [voucherError, setVoucherError] = useState(false);
  const [voucherSuccess, setVoucherSuccess] = useState(false);

  // Animated Frame Showcase State - dynamically loaded from backend frames
  const [currentFrameIndex, setCurrentFrameIndex] = useState(0);

  const activeFrames = (configFrames || []).filter(f => f.isActive);
  const frameShowcaseList = activeFrames.length > 0
    ? activeFrames.map(f => ({
        title: f.title,
        subtitle: f.subtitle,
        description: f.description,
        image: f.sample || f.image,
        tag: f.tag || `${f.slots} FOTO`,
        isSample: false
      }))
    : [
        {
          title: "THE MADIUN POST (EDISI KOTA GADIS)",
          subtitle: "CONTOH HASIL CETAK 01",
          description: "Format 2 foto vertikal dengan ornamen heritage art-deco & narasi sejarah Madiun.",
          image: "/assets/FramePhoto/Contoh1.png",
          tag: "CONTOH NYATA",
          isSample: true
        },
        {
          title: "MADIUN TIMES (PESONA MADIUN)",
          subtitle: "CONTOH HASIL CETAK 02",
          description: "Format 3 foto dinamis (headline utama + 2 foto landscape) dengan ilustrasi kuliner khas.",
          image: "/assets/FramePhoto/Contoh2.png",
          tag: "CONTOH NYATA",
          isSample: true
        },
        {
          title: "MADIUN CHRONICLE (HERITAGE EDITION)",
          subtitle: "TEMPLATE FRAME 01",
          description: "Desain surat kabar klasik dengan 4 slot foto, ilustrasi Alun-Alun & Stasiun Madiun.",
          image: "/assets/FramePhoto/Frame1.png",
          tag: "FRAME TEMPLATE",
          isSample: false
        },
        {
          title: "VINTAGE BROADSHEET STRIP",
          subtitle: "TEMPLATE FRAME 02",
          description: "Tata letak koran hitam-putih klasik dengan tipografi editorial surat kabar retro.",
          image: "/assets/FramePhoto/Frame2.png",
          tag: "FRAME TEMPLATE",
          isSample: false
        }
      ];

  // Auto rotate frame previews every 3.5 seconds
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentFrameIndex((prev) => (prev + 1) % frameShowcaseList.length);
    }, 3500);
    return () => clearInterval(timer);
  }, [frameShowcaseList.length]);

  // QRIS Countdown Timer (Decrements every second in minutes & seconds)
  useEffect(() => {
    let timer: any;
    if (isModalOpen && modalStage === 'PAYMENT_ACTION' && paymentType === 'QRIS') {
      timer = setInterval(() => {
        setQrisTimer((prev) => (prev > 0 ? prev - 1 : 0));
      }, 1000);
    }
    return () => clearInterval(timer);
  }, [isModalOpen, modalStage, paymentType]);

  const activePackage = storePackages.find(p => p.isActive) || storePackages[0];
  const regularPackage = activePackage ? {
    name: activePackage.name,
    price: `Rp ${activePackage.price.toLocaleString('id-ID')}`,
    description: activePackage.description || `${activePackage.copies || 2} Lembar Cetakan Koran Heritage + Instant Softcopy QR Code`
  } : {
    name: "EDISI REGULER (2 STRIP CETAK)",
    price: "Rp 35.000",
    description: "2 Lembar Cetakan Koran Heritage + Instant Softcopy QR Code"
  };

  const voucherPackage = {
    name: "EDISI VOUCHER PROMO",
    price: "GRATIS / VOUCHER",
    description: "Klaim Voucher Spesial Event • 2 Lembar Cetak Koran + Digital QR"
  };

  // Open Modal starting from Data Entry Step (Step 1)
  const handleOpenPaymentFlow = (type: 'QRIS' | 'VOUCHER') => {
    setPaymentType(type);
    setActiveOrderId('AMR-' + Math.floor(100000 + Math.random() * 900000));
    setModalStage('INPUT_DATA');
    setFormErrors({});
    setVoucherError(false);
    setVoucherSuccess(false);
    setQrisTimer(300); // Reset to 5 minutes
    setIsModalOpen(true);
  };

  // Validate Visitor Data Form before advancing to Payment
  const handleProceedToPayment = () => {
    const errors: { name?: string; phone?: string } = {};
    if (!formData.name.trim()) {
      errors.name = 'Nama lengkap / panggilan wajib diisi';
    }
    if (!formData.phone.trim()) {
      errors.phone = 'Nomor WhatsApp / HP wajib diisi';
    } else if (formData.phone.trim().length < 8) {
      errors.phone = 'Nomor WhatsApp minimal 8 digit';
    }

    if (Object.keys(errors).length > 0) {
      setFormErrors(errors);
      return;
    }

    setFormErrors({});
    setCustomerInfo(formData);
    setModalStage('PAYMENT_ACTION');
  };

  const [successCountdown, setSuccessCountdown] = useState<number>(6);
  const [targetPackageToProceed, setTargetPackageToProceed] = useState<{ name: string; price: string; description: string }>(regularPackage);

  const handleProceedFromSuccess = () => {
    setIsModalOpen(false);
    onSelectPackage(targetPackageToProceed);
  };

  // Automated countdown timer on payment SUCCESS screen
  useEffect(() => {
    let timer: any = null;
    if (modalStage === 'SUCCESS' && isModalOpen) {
      if (successCountdown > 0) {
        timer = setTimeout(() => {
          setSuccessCountdown(prev => prev - 1);
        }, 1000);
      } else {
        handleProceedFromSuccess();
      }
    }
    return () => {
      if (timer) clearTimeout(timer);
    };
  }, [modalStage, isModalOpen, successCountdown]);

  // Simulate QRIS Payment Success (Presentation Sandbox Testing Engine)
  const handleConfirmQrisPayment = (isSandboxSimulation = false) => {
    setIsProcessingPayment(true);
    
    setTimeout(() => {
      setIsProcessingPayment(false);
      setCustomerInfo(formData);
      setTargetPackageToProceed(regularPackage);
      setSuccessCountdown(6);
      setModalStage('SUCCESS');
      // Start or update backend session with real customer data
      startNewSession({
        customerName: formData.name || 'Pengunjung Booth',
        customerPhone: formData.phone || '081234567890',
        customerEmail: formData.email,
        packageName: regularPackage.name,
        amount: parseFloat(regularPackage.price.replace(/[^0-9]/g, '')) || 35000,
        paymentMethod: 'QRIS (GPN Settlement)'
      });
    }, isSandboxSimulation ? 700 : 1200);
  };

  // Voucher validation
  const handleApplyVoucher = (code: string) => {
    const cleaned = code.trim().toUpperCase();
    if (cleaned === 'AMERTAFREE' || cleaned === 'JGK2026' || cleaned === 'PROMO35' || cleaned === 'VIP' || cleaned.length >= 4) {
      setVoucherSuccess(true);
      setVoucherError(false);
      setTimeout(() => {
        const vPackage = {
          ...voucherPackage,
          name: `VOUCHER (${cleaned}) - 2 CETAKAN KORAN`
        };
        setCustomerInfo(formData);
        setTargetPackageToProceed(vPackage);
        setSuccessCountdown(6);
        setModalStage('SUCCESS');
        startNewSession({
          customerName: formData.name || 'Pengunjung Voucher',
          customerPhone: formData.phone || '081234567890',
          customerEmail: formData.email,
          packageName: vPackage.name,
          amount: 0,
          paymentMethod: `VOUCHER (${cleaned})`
        });
      }, 700);
    } else {
      setVoucherError(true);
      setVoucherSuccess(false);
    }
  };

  const formatTimer = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  return (
    <div className="w-full h-full min-h-screen flex flex-col bg-[#F4EFE6] text-[#1C1613] p-5 sm:p-7 md:p-8 select-none relative box-border border-[6px] border-[#1C1613] overflow-hidden justify-between animate-pageReveal">

      {/* ========================================================================= */}
      {/* 1. TOP HEADER STRIP: BACK BUTTON & WATERMARK LOGO                         */}
      {/* ========================================================================= */}
      <div className="w-full flex items-center justify-between pb-3 sm:pb-4 border-b-2 border-[#1C1613]/25 flex-shrink-0 animate-fadeIn animation-delay-50">
        {/* Back Button (Top Left) */}
        <button
          onClick={onBack}
          className="flex items-center gap-2 sm:gap-3 text-lg sm:text-2xl font-sans font-bold text-[#1C1613] hover:text-[#5A181A] transition-colors cursor-pointer group py-1 px-2.5 rounded-md hover:bg-[#EAE1CF]/60"
        >
          <ArrowLeft className="w-6 h-6 sm:w-8 sm:h-8 transition-transform group-hover:-translate-x-1 text-[#1C1613]" />
          <span>Back</span>
        </button>

        {/* Cursive Brand Watermark Logo */}
        <div className="text-center">
          <span 
            className="text-4xl sm:text-5xl md:text-6xl text-[#5A181A] font-normal italic tracking-wide select-none drop-shadow-xs"
            style={{ fontFamily: "'Caveat', 'Playfair Display', cursive" }}
          >
            Amerta Studio
          </span>
        </div>

        {/* Step Indicator */}
        <div className="text-right text-xs sm:text-sm md:text-base font-mono font-bold text-[#715C47] tracking-widest uppercase">
          <span>STEP 01 / 04</span>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* 2. MAIN 2-COLUMN SPLIT LAYOUT                                             */}
      {/* ========================================================================= */}
      <div className="w-full flex-1 grid grid-cols-12 gap-6 md:gap-8 py-3.5 items-stretch min-h-0">
        
        {/* ===================== LEFT COLUMN (~40% WIDTH) ===================== */}
        <div className="col-span-12 lg:col-span-5 flex flex-col justify-center border-b-2 lg:border-b-0 lg:border-r-2 border-[#1C1613]/30 pb-4 lg:pb-0 lg:pr-8 relative animate-slideInLeftSlow animation-delay-150">
          
          {/* Diamond / Sparkle Star in Burgundy */}
          <div className="text-[#5A181A] text-4xl sm:text-5xl mb-3">
            ✦
          </div>

          {/* Large Stacked Typography */}
          <h1 className="text-4xl sm:text-5xl md:text-6xl lg:text-[3.8rem] font-sans font-black tracking-[0.16em] text-[#1C1613] uppercase leading-[1.12]">
            SELECT<br />
            YOUR<br />
            PHOTO<br />
            PACKAGE
          </h1>

          <p className="text-xs sm:text-sm md:text-base font-mono font-bold tracking-[0.22em] text-[#715C47] uppercase mt-2.5">
            PILIH METODE PEMBAYARAN & PAKET
          </p>

          {/* Long Horizontal Line with Arrow Pointing Right */}
          <div className="flex items-center mt-5 w-full max-w-[260px]">
            <div className="flex-1 h-[2.5px] bg-[#1C1613]" />
            <ArrowRight className="w-7 h-7 text-[#1C1613] -ml-2" />
          </div>

          {/* Highlight Badge */}
          <div className="mt-6 sm:mt-8 p-3.5 bg-[#EAE1CF] border-2 border-[#1C1613]/40 rounded-xl max-w-sm shadow-xs">
            <div className="flex items-center gap-2 text-sm sm:text-base font-bold font-mono text-[#5A181A]">
              <span>💰 CUMAN 35 RIBUAN</span>
            </div>
            <p className="text-xs sm:text-sm font-sans text-[#4A3E35] mt-1 font-medium leading-snug">
              Bisa Cashless QRIS atau Kode Voucher, sesi foto santai berdurasi 6 menit!
            </p>
          </div>

        </div>

        {/* ===================== RIGHT COLUMN (~60% WIDTH) ===================== */}
        <div className="col-span-12 lg:col-span-7 flex flex-col justify-between gap-4 h-full min-h-0">
          
          {/* ------------------------------------------------------------------- */}
          {/* TOP SECTION: CASHLESS & VOUCHER SIDE-BY-SIDE (INCREASED 10% HEIGHT) */}
          {/* ------------------------------------------------------------------- */}
          <div className="grid grid-cols-2 gap-4 flex-shrink-0 h-[365px] sm:h-[400px] md:h-[425px] animate-slideInRightSlow animation-delay-250">
            
            {/* TILE 1: CASHLESS / QRIS */}
            <div 
              onClick={() => handleOpenPaymentFlow('QRIS')}
              className="bg-[#FAF7F2] border-[3px] border-[#1C1613] rounded-2xl overflow-hidden flex flex-col justify-between h-full cursor-pointer transition-all duration-200 hover:shadow-2xl hover:border-[#5A181A] hover:bg-[#FFFDF9] active:scale-[0.99] group relative"
            >
              {/* Popular Tag */}
              <div className="absolute top-3 right-3 bg-[#5A181A] text-[#FAF6EE] text-[10px] sm:text-xs font-mono font-bold px-3 py-1 rounded-full uppercase tracking-wider flex items-center gap-1 shadow-sm z-10">
                <Sparkles className="w-3 h-3 text-[#D4C3A3]" /> FAVORIT
              </div>

              {/* Center Content */}
              <div className="flex-1 min-h-0 flex flex-col items-center justify-center p-3 sm:p-4 text-center overflow-hidden">
                {/* Line-art Icon */}
                <div className="w-14 h-14 sm:w-18 sm:h-18 mb-2 text-[#5A181A] group-hover:scale-105 transition-transform flex items-center justify-center flex-shrink-0">
                  <svg viewBox="0 0 100 100" fill="none" stroke="currentColor" strokeWidth="2.5" className="w-full h-full">
                    <rect x="25" y="10" width="50" height="80" rx="8" />
                    <line x1="42" y1="16" x2="58" y2="16" strokeWidth="2" strokeLinecap="round" />
                    <rect x="36" y="28" width="28" height="28" rx="3" strokeWidth="2.2" strokeDasharray="3 3" />
                    <rect x="42" y="34" width="6" height="6" fill="currentColor" />
                    <rect x="52" y="34" width="6" height="6" fill="currentColor" />
                    <rect x="42" y="44" width="6" height="6" fill="currentColor" />
                    <rect x="52" y="44" width="6" height="6" fill="currentColor" />
                    <line x1="32" y1="68" x2="68" y2="68" strokeWidth="2" />
                    <line x1="36" y1="74" x2="64" y2="74" strokeWidth="2" />
                    <circle cx="50" cy="84" r="3" fill="currentColor" />
                  </svg>
                </div>

                <h2 
                  className="text-xl sm:text-2xl md:text-3xl font-serif font-black text-[#1C1613] tracking-wide uppercase leading-tight"
                  style={{ fontFamily: "'Playfair Display', Georgia, serif" }}
                >
                  2 CETAKAN KORAN
                </h2>
                <p className="text-xl sm:text-2xl md:text-3xl font-serif font-extrabold text-[#5A181A] leading-tight mt-1">
                  Rp 35.000
                </p>
                <p className="text-xs sm:text-sm font-sans text-[#55473E] font-medium leading-snug mt-1 max-w-xs">
                  2 Lembar Cetak Fisik + Softcopy Digital HD via QR Code
                </p>
              </div>

              {/* Bottom Burgundy Ribbon */}
              <div className="flex-shrink-0 w-full bg-[#5A181A] text-[#FAF6EE] py-3 sm:py-3.5 px-4 sm:px-5 flex items-center justify-between group-hover:bg-[#431213] transition-colors border-t-2 border-[#1C1613]">
                <span className="font-mono font-black text-xs sm:text-sm md:text-base tracking-wider uppercase whitespace-nowrap">
                  CASHLESS / QRIS
                </span>
                <span className="font-mono text-xs sm:text-sm font-bold text-[#E5DCCB] whitespace-nowrap">
                  PILIH ➔
                </span>
              </div>
            </div>

            {/* TILE 2: VOUCHER */}
            <div 
              onClick={() => handleOpenPaymentFlow('VOUCHER')}
              className="bg-[#FAF7F2] border-[3px] border-[#1C1613] rounded-2xl overflow-hidden flex flex-col justify-between h-full cursor-pointer transition-all duration-200 hover:shadow-2xl hover:border-[#5A181A] hover:bg-[#FFFDF9] active:scale-[0.99] group relative"
            >
              {/* Center Content */}
              <div className="flex-1 min-h-0 flex flex-col items-center justify-center p-3 sm:p-4 text-center overflow-hidden">
                {/* Line-art Ticket Icon */}
                <div className="w-14 h-14 sm:w-18 sm:h-18 mb-2 text-[#5A181A] group-hover:scale-105 transition-transform flex items-center justify-center flex-shrink-0">
                  <svg viewBox="0 0 100 100" fill="none" stroke="currentColor" strokeWidth="2.5" className="w-full h-full">
                    <path 
                      d="M15 30 L85 30 L85 43 C80 43 76 46 76 50 C76 54 80 57 85 57 L85 70 L15 70 L15 57 C20 57 24 54 24 50 C24 46 20 43 15 43 Z" 
                      fill="currentColor" 
                      fillOpacity="0.04"
                    />
                    <line x1="40" y1="32" x2="40" y2="68" strokeDasharray="3 3" strokeWidth="2" />
                    <circle cx="56" cy="43" r="3.5" fill="currentColor" />
                    <line x1="53" y1="57" x2="67" y2="43" strokeWidth="2.5" strokeLinecap="round" />
                    <circle cx="64" cy="57" r="3.5" fill="currentColor" />
                    <line x1="24" y1="40" x2="33" y2="40" strokeWidth="2.2" />
                    <line x1="24" y1="50" x2="33" y2="50" strokeWidth="2.2" />
                    <line x1="24" y1="60" x2="33" y2="60" strokeWidth="2.2" />
                  </svg>
                </div>

                <h2 
                  className="text-xl sm:text-2xl md:text-3xl font-serif font-black text-[#1C1613] tracking-wide uppercase leading-tight"
                  style={{ fontFamily: "'Playfair Display', Georgia, serif" }}
                >
                  KODE VOUCHER
                </h2>
                <p className="text-xl sm:text-2xl md:text-3xl font-serif font-extrabold text-[#5A181A] leading-tight mt-1">
                  KLAIM TIKET
                </p>
                <p className="text-xs sm:text-sm font-sans text-[#55473E] font-medium leading-snug mt-1 max-w-xs">
                  Punya kupon promo atau voucher dari partner event?
                </p>
              </div>

              {/* Bottom Burgundy Ribbon */}
              <div className="flex-shrink-0 w-full bg-[#5A181A] text-[#FAF6EE] py-3 sm:py-3.5 px-4 sm:px-5 flex items-center justify-between group-hover:bg-[#431213] transition-colors border-t-2 border-[#1C1613]">
                <span className="font-mono font-black text-xs sm:text-sm md:text-base tracking-wider uppercase whitespace-nowrap">
                  VOUCHER
                </span>
                <span className="font-mono text-xs sm:text-sm font-bold text-[#E5DCCB] whitespace-nowrap">
                  KODE ➔
                </span>
              </div>
            </div>

          </div>

          {/* ------------------------------------------------------------------- */}
          {/* BOTTOM SECTION: WIDE & TALL FRAME SHOWCASE (TITLE ON TOP OF IMAGE) */}
          {/* ------------------------------------------------------------------- */}
          <div className="flex-1 bg-[#FAF7F2] border-[3px] border-[#1C1613] rounded-xl overflow-hidden flex flex-col justify-between shadow-xl relative min-h-0 animate-slideInUpSlow animation-delay-350">
            
            {/* Top Bar Header for Showcase */}
            <div className="bg-[#EAE1CF] border-b-2 border-[#1C1613] py-2 px-4 flex items-center justify-between flex-shrink-0">
              <div className="flex items-center gap-2">
                <ImageIcon className="w-4 h-4 text-[#5A181A]" />
                <span className="font-mono font-extrabold text-xs sm:text-sm tracking-widest text-[#1C1613] uppercase">
                  PREVIEW CONTOH HASIL CETAK & FRAME KORAN
                </span>
              </div>
              <span className="bg-[#5A181A] text-[#FAF6EE] text-[10px] sm:text-xs font-mono font-bold px-2.5 py-0.5 rounded-full uppercase tracking-wider shadow-xs">
                {frameShowcaseList[currentFrameIndex].tag}
              </span>
            </div>

            {/* Slideshow Display Area (MAXIMIZED FULL HEIGHT & WIDTH PREVIEW) */}
            <div className="flex-1 w-full relative overflow-hidden flex items-center justify-center p-2 sm:p-3 min-h-0 bg-[#F5EFE6]/50">
              {frameShowcaseList.map((frame, idx) => (
                <div
                  key={idx}
                  className={`absolute inset-0 p-2 sm:p-3 flex flex-col items-center justify-between transition-all duration-700 ease-in-out transform ${
                    idx === currentFrameIndex
                      ? 'opacity-100 scale-100 translate-y-0'
                      : 'opacity-0 scale-95 translate-y-3 pointer-events-none'
                  }`}
                >
                  {/* TOP HEADER: Compact Title Strip Above Image */}
                  <div className="w-full text-center pb-1 flex-shrink-0">
                    <div className="flex items-center justify-center gap-2">
                      <span className="text-xs sm:text-sm font-mono font-extrabold text-[#5A181A] uppercase tracking-widest flex items-center gap-1">
                        <Sparkles className="w-3.5 h-3.5" /> {frame.subtitle}
                      </span>
                      <span className="text-[#8C7B6D]">•</span>
                      <h3 
                        className="text-base sm:text-lg md:text-xl font-serif font-black text-[#1C1613] tracking-wide inline"
                        style={{ fontFamily: "'Playfair Display', Georgia, serif" }}
                      >
                        {frame.title}
                      </h3>
                    </div>
                  </div>

                  {/* CENTER: Maximize Image to 100% of available height */}
                  <div className="flex-1 w-full h-full min-h-0 flex items-center justify-center py-1 overflow-hidden">
                    <img 
                      src={frame.image} 
                      alt={frame.title} 
                      className="h-full w-auto max-w-full max-h-full object-contain rounded-xl border-[3px] border-[#1C1613] shadow-2xl bg-white p-1 bg-gradient-to-b from-[#FAF7F2] to-[#ECE5D8]"
                      onError={(e) => {
                        (e.target as HTMLImageElement).src = '/assets/cover_couple.jpg';
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>

            {/* Bottom Bar: Carousel Indicators & Notice */}
            <div className="bg-[#EAE1CF] border-t-2 border-[#1C1613] py-2 px-4 flex items-center justify-between flex-shrink-0">
              <span className="text-[10px] sm:text-xs font-mono font-bold text-[#55473E] uppercase tracking-wider">
                ✦ PILIHAN TEMPLATE FRAME DAPAT DIPILIH SETELAH SESI FOTO
              </span>

              {/* Dots Indicator */}
              <div className="flex items-center gap-2">
                {frameShowcaseList.map((_, idx) => (
                  <div
                    key={idx}
                    className={`h-2.5 rounded-full transition-all duration-300 ${
                      idx === currentFrameIndex
                        ? 'w-7 bg-[#5A181A]'
                        : 'w-2.5 bg-[#1C1613]/30'
                    }`}
                  />
                ))}
              </div>
            </div>

          </div>

        </div>

      </div>

      {/* ========================================================================= */}
      {/* 3. MULTI-STAGE CUSTOMER DATA & PAYMENT MODAL DIALOG (BOOTH ENLARGED)      */}
      {/* ========================================================================= */}
      {isModalOpen && (
        <div className="absolute inset-0 bg-[#1C1613]/85 backdrop-blur-md z-50 flex items-center justify-center p-4 sm:p-8 md:p-12 animate-fadeIn">
          
          {/* Main Modal Card with Luxury Heritage Aesthetic (Scaled Up for Booth Touchscreen) */}
          <div className="bg-[#FAF7F2] border-[5px] sm:border-[6px] border-[#5A181A] rounded-[2.5rem] max-w-2xl sm:max-w-3xl lg:max-w-4xl w-[94%] sm:w-[90%] p-6 sm:p-9 md:p-11 text-center relative shadow-2xl overflow-y-auto max-h-[92vh] flex flex-col justify-between">
            
            {/* Close / Cancel Button */}
            <button
              onClick={() => setIsModalOpen(false)}
              className="absolute top-4 right-4 sm:top-6 sm:right-6 text-[#55473E] hover:text-[#1C1613] p-2 rounded-full hover:bg-[#EAE1CF] transition-colors cursor-pointer z-10"
              title="Tutup Menu"
            >
              <X className="w-7 h-7 sm:w-8 sm:h-8" />
            </button>

            {/* ================================================================= */}
            {/* STAGE 1: VISITOR DATA ENTRY FORM (LANGKAH 1 DARI 2)               */}
            {/* ================================================================= */}
            {modalStage === 'INPUT_DATA' && (
              <div className="space-y-6 sm:space-y-7 animate-fadeIn text-left">
                
                {/* Header Strip */}
                <div className="text-center pb-3 border-b-2 border-[#1C1613]/15">
                  <span className="text-xs sm:text-sm md:text-base font-mono font-black text-[#5A181A] bg-[#EAE1CF] px-4 py-1.5 rounded-full uppercase tracking-wider inline-block mb-2 shadow-xs">
                    LANGKAH 1 DARI 2: DATA PENGUNJUNG
                  </span>
                  <h3 
                    className="text-3xl sm:text-4xl md:text-5xl font-serif font-black text-[#1C1613] uppercase leading-tight tracking-tight"
                    style={{ fontFamily: "'Playfair Display', Georgia, serif" }}
                  >
                    ISI DATA PENGUNJUNG
                  </h3>
                  <p className="text-sm sm:text-base md:text-lg font-sans text-[#55473E] mt-1 font-medium">
                    Lengkapi identitas untuk pengiriman softcopy digital HD & struk cetak
                  </p>
                </div>

                {/* Package Selected Info Pill */}
                <div className="bg-[#EAE1CF] border-2 border-[#1C1613]/35 rounded-2xl p-4 sm:p-5 flex items-center justify-between text-sm sm:text-base md:text-lg font-mono shadow-xs">
                  <div className="flex items-center gap-2.5">
                    <span className="w-3 h-3 rounded-full bg-[#5A181A]" />
                    <span className="font-extrabold text-[#1C1613]">
                      {paymentType === 'QRIS' ? regularPackage.name : voucherPackage.name}
                    </span>
                  </div>
                  <span className="font-black text-[#5A181A] text-base sm:text-xl md:text-2xl">
                    {paymentType === 'QRIS' ? regularPackage.price : 'GRATIS'}
                  </span>
                </div>

                {/* Form Fields */}
                <div className="space-y-4 sm:space-y-5 pt-1">
                  
                  {/* 1. Nama Lengkap */}
                  <div>
                    <label className="block text-sm sm:text-base md:text-lg font-mono font-bold text-[#1C1613] uppercase mb-1.5 flex items-center justify-between">
                      <span className="flex items-center gap-2">
                        <User className="w-5 h-5 text-[#5A181A]" />
                        <span>Nama Lengkap / Pasangan <span className="text-red-600">*</span></span>
                      </span>
                      {formErrors.name && (
                        <span className="text-xs sm:text-sm text-red-600 font-sans normal-case font-bold animate-pulse">
                          {formErrors.name}
                        </span>
                      )}
                    </label>
                    <input
                      type="text"
                      value={formData.name}
                      onChange={(e) => {
                        setFormData({ ...formData, name: e.target.value });
                        if (formErrors.name) setFormErrors({ ...formErrors, name: undefined });
                      }}
                      placeholder="Contoh: Bayu & Putri / Keluarga Wijaya"
                      className={`w-full py-3.5 sm:py-4 md:py-4.5 px-4 sm:px-5 bg-white border-[2.5px] ${
                        formErrors.name ? 'border-red-500 bg-red-50/20' : 'border-[#1C1613]'
                      } rounded-2xl font-sans text-base sm:text-lg md:text-xl focus:outline-none focus:border-[#5A181A] shadow-inner transition`}
                    />
                  </div>

                  {/* 2. Nomor WhatsApp */}
                  <div>
                    <label className="block text-sm sm:text-base md:text-lg font-mono font-bold text-[#1C1613] uppercase mb-1.5 flex items-center justify-between">
                      <span className="flex items-center gap-2">
                        <Phone className="w-5 h-5 text-[#5A181A]" />
                        <span>Nomor WhatsApp / HP <span className="text-red-600">*</span></span>
                      </span>
                      {formErrors.phone && (
                        <span className="text-xs sm:text-sm text-red-600 font-sans normal-case font-bold animate-pulse">
                          {formErrors.phone}
                        </span>
                      )}
                    </label>
                    <input
                      type="tel"
                      value={formData.phone}
                      onChange={(e) => {
                        setFormData({ ...formData, phone: e.target.value });
                        if (formErrors.phone) setFormErrors({ ...formErrors, phone: undefined });
                      }}
                      placeholder="Contoh: 081234567890"
                      className={`w-full py-3.5 sm:py-4 md:py-4.5 px-4 sm:px-5 bg-white border-[2.5px] ${
                        formErrors.phone ? 'border-red-500 bg-red-50/20' : 'border-[#1C1613]'
                      } rounded-2xl font-mono text-base sm:text-lg md:text-xl focus:outline-none focus:border-[#5A181A] shadow-inner transition`}
                    />
                    <p className="text-xs sm:text-sm font-mono text-[#715C47] mt-1.5 font-medium">
                      ✦ Link unduh foto digital HD akan dikirimkan ke nomor ini setelah sesi selesai.
                    </p>
                  </div>

                  {/* 3. Email (Opsional) */}
                  <div>
                    <label className="block text-sm sm:text-base md:text-lg font-mono font-bold text-[#1C1613] uppercase mb-1.5 flex items-center gap-2">
                      <Mail className="w-5 h-5 text-[#5A181A]" />
                      <span>Email (Opsional)</span>
                    </label>
                    <input
                      type="email"
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      placeholder="Contoh: bayu@example.com (opsional)"
                      className="w-full py-3.5 sm:py-4 md:py-4.5 px-4 sm:px-5 bg-white border-[2.5px] border-[#1C1613] rounded-2xl font-sans text-base sm:text-lg md:text-xl focus:outline-none focus:border-[#5A181A] shadow-inner transition"
                    />
                  </div>

                </div>

                {/* Form Action Buttons */}
                <div className="flex gap-4 pt-4 border-t-2 border-[#1C1613]/15">
                  <button
                    type="button"
                    onClick={() => setIsModalOpen(false)}
                    className="w-1/3 py-4 sm:py-5 border-[2.5px] border-[#1C1613] rounded-2xl font-mono font-bold text-sm sm:text-base md:text-lg hover:bg-[#EAE1CF] cursor-pointer transition text-[#1C1613]"
                  >
                    BATAL
                  </button>
                  <button
                    type="button"
                    onClick={handleProceedToPayment}
                    className="w-2/3 py-4 sm:py-5 bg-[#5A181A] text-[#FAF6EE] rounded-2xl font-mono font-bold text-sm sm:text-base md:text-xl hover:bg-[#431213] active:scale-98 cursor-pointer shadow-xl flex items-center justify-center gap-3 border-2 border-[#E5DCCB]/50 transition"
                  >
                    <span>{paymentType === 'QRIS' ? 'LANJUT KE PEMBAYARAN' : 'LANJUT KLAIM VOUCHER'}</span>
                    <ArrowRight className="w-5 h-5 sm:w-6 sm:h-6" />
                  </button>
                </div>

              </div>
            )}

            {/* ================================================================= */}
            {/* STAGE 2: PAYMENT SCREEN (QRIS OR VOUCHER)                         */}
            {/* ================================================================= */}
            {modalStage === 'PAYMENT_ACTION' && (
              <div className="space-y-4 sm:space-y-5 animate-fadeIn">
                
                {/* Visitor Summary Banner with Edit Button */}
                <div className="bg-[#EAE1CF] border-2 border-[#1C1613]/35 rounded-2xl px-4 sm:px-6 py-2.5 sm:py-3.5 flex items-center justify-between text-xs sm:text-sm md:text-base font-mono text-left shadow-xs">
                  <div className="flex items-center gap-2.5 overflow-hidden">
                    <User className="w-5 h-5 text-[#5A181A] flex-shrink-0" />
                    <div className="truncate">
                      <span className="font-black text-[#1C1613]">{formData.name}</span>
                      <span className="text-[#715C47] ml-2">({formData.phone})</span>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setModalStage('INPUT_DATA')}
                    className="flex items-center gap-1.5 text-xs sm:text-sm font-bold text-[#5A181A] hover:underline cursor-pointer flex-shrink-0 ml-3 bg-white/70 px-3 py-1 rounded-lg border border-[#5A181A]/30"
                    title="Ubah data nama & nomor HP"
                  >
                    <Edit3 className="w-4 h-4" />
                    <span>Ubah Data</span>
                  </button>
                </div>

                {/* Top Tabs Switcher & Timer */}
                <div className="flex items-center justify-between pb-3 border-b-2 border-[#1C1613]/15">
                  <div className="flex items-center p-1.5 rounded-2xl bg-[#EAE1CF] border border-[#1C1613]/25">
                    <button
                      type="button"
                      onClick={() => setPaymentType('QRIS')}
                      className={`px-4 sm:px-5 py-2 sm:py-2.5 rounded-xl text-xs sm:text-sm md:text-base font-mono font-bold transition flex items-center gap-2 cursor-pointer ${
                        paymentType === 'QRIS'
                          ? 'bg-[#5A181A] text-[#FAF6EE] shadow-md'
                          : 'text-[#715C47] hover:text-[#1C1613]'
                      }`}
                    >
                      <span>📱 QRIS CASHLESS</span>
                      <span className="w-2 h-2 rounded-full bg-[#22C55E]" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setPaymentType('VOUCHER')}
                      className={`px-4 sm:px-5 py-2 sm:py-2.5 rounded-xl text-xs sm:text-sm md:text-base font-mono font-bold transition flex items-center gap-2 cursor-pointer ${
                        paymentType === 'VOUCHER'
                          ? 'bg-[#5A181A] text-[#FAF6EE] shadow-md'
                          : 'text-[#715C47] hover:text-[#1C1613]'
                      }`}
                    >
                      <span>🎟️ KODE VOUCHER</span>
                    </button>
                  </div>

                  {/* Live Countdown Timer Badge */}
                  {paymentType === 'QRIS' && (
                    <div className="flex items-center gap-2 font-mono text-sm sm:text-base font-black text-[#5A181A] bg-[#EAE1CF] px-4 py-2 rounded-full border-2 border-[#5A181A]/40 shadow-inner mr-6 sm:mr-8">
                      <Clock className="w-5 h-5 text-[#8B2626] animate-pulse" />
                      <span>{formatTimer(qrisTimer)}</span>
                    </div>
                  )}
                </div>

                {/* 2A: QRIS VIEW */}
                {paymentType === 'QRIS' && (
                  <div className="space-y-4 text-center">
                    <div>
                      <span className="text-xs sm:text-sm font-mono font-black text-[#715C47] uppercase tracking-widest block">
                        ORDER ID: #{activeOrderId} • AMERTA STUDIO BOOTH
                      </span>
                      <h3 
                        className="text-2xl sm:text-3xl md:text-4xl font-serif font-black text-[#1C1613] uppercase leading-tight mt-1"
                        style={{ fontFamily: "'Playfair Display', Georgia, serif" }}
                      >
                        SCAN QRIS DI BAWAH INI
                      </h3>
                      <div className="flex items-center justify-center gap-3 mt-1">
                        <span className="text-3xl sm:text-4xl font-serif font-black text-[#5A181A]">
                          {regularPackage.price}
                        </span>
                        <span className="text-xs sm:text-sm font-mono font-bold px-3 py-1 rounded-lg bg-[#EAE1CF] text-[#5A181A]">
                          2 CETAKAN KORAN
                        </span>
                      </div>
                    </div>

                    {/* QR Code Container with Live EMVCo Simulation */}
                    <div className="bg-white border-[3px] border-[#1C1613] rounded-3xl p-4 sm:p-5 max-w-[300px] sm:max-w-[320px] mx-auto shadow-lg relative overflow-hidden group">
                      <div className="w-full flex justify-between items-center pb-2 border-b border-[#1C1613]/20 mb-2">
                        <span className="font-black font-sans text-sm sm:text-base tracking-tighter text-[#1C1613]">QRIS</span>
                        <span className="font-mono text-[10px] sm:text-xs font-bold text-[#715C47]">GPN INDONESIA</span>
                      </div>

                      <div className="w-52 h-52 sm:w-60 sm:h-60 bg-white flex items-center justify-center border border-[#1C1613]/20 rounded-xl p-1.5 relative overflow-hidden mx-auto">
                        <img 
                          src={`https://api.qrserver.com/v1/create-qr-code/?size=260x260&data=00020101021226610014ID.LINKAJA.WWW011893600911002100877502150000000000000005204581253033605802ID5913AMERTA_STUDIO6006MADIUN61056312462070703A016304${activeOrderId}`}
                          alt="QRIS Pembayaran Amerta Studio"
                          className="w-full h-full object-contain"
                        />
                        <div className="absolute inset-x-0 h-1.5 bg-gradient-to-r from-transparent via-[#C5832B] to-transparent opacity-80 animate-pulse pointer-events-none top-1/2" />
                      </div>

                      <div className="text-center pt-2">
                        <p className="font-mono font-bold text-xs sm:text-sm text-[#1C1613] uppercase leading-tight">
                          AMERTA STUDIO - JGK SYSTEM
                        </p>
                        <p className="text-[10px] sm:text-xs text-[#715C47] font-mono mt-0.5">NMID: ID1020084920194</p>
                      </div>
                    </div>

                    {/* Live Polling Status Indicator */}
                    <div className="py-2 px-4 bg-[#EAE1CF]/80 border border-[#5A181A]/20 rounded-2xl flex items-center justify-center gap-2.5 max-w-md mx-auto text-xs sm:text-sm font-mono text-[#5A181A] font-bold">
                      <span className="w-3 h-3 rounded-full bg-[#E5A93C] animate-ping" />
                      <span>Menunggu scan dari BCA, Mandiri, BRI, GoPay, Dana, dll...</span>
                    </div>

                    {/* Sandbox Presentation Engine */}
                    <div className="space-y-3 pt-1 max-w-lg mx-auto">
                      <button
                        type="button"
                        onClick={() => handleConfirmQrisPayment(true)}
                        disabled={isProcessingPayment}
                        className="w-full py-4 sm:py-4.5 bg-gradient-to-r from-[#5A181A] via-[#7B2427] to-[#5A181A] text-[#FAF6EE] rounded-2xl font-mono font-bold text-sm sm:text-base md:text-lg hover:brightness-110 active:scale-98 cursor-pointer shadow-xl flex items-center justify-center gap-2.5 border-2 border-[#E5DCCB]/60"
                      >
                        {isProcessingPayment ? (
                          <span className="flex items-center gap-2">
                            <span className="w-5 h-5 border-2 border-[#FAF6EE] border-t-transparent rounded-full animate-spin" />
                            <span>MEMVERIFIKASI TRANSAKSI SANDBOX...</span>
                          </span>
                        ) : (
                          <>
                            <Sparkles className="w-5 h-5 text-[#E5A93C]" />
                            <span>⚡ SIMULASI BAYAR BERHASIL (DEMO TESTING)</span>
                          </>
                        )}
                      </button>

                      <div className="flex items-center justify-between text-xs sm:text-sm font-mono text-[#715C47] pt-1 px-2">
                        <button
                          type="button"
                          onClick={() => setModalStage('INPUT_DATA')}
                          className="hover:text-[#1C1613] underline cursor-pointer"
                        >
                          ← Ubah Data Pengunjung
                        </button>
                        <button
                          type="button"
                          onClick={() => handleConfirmQrisPayment(false)}
                          className="hover:text-[#5A181A] font-bold underline cursor-pointer"
                        >
                          🔄 Cek Status Manual
                        </button>
                      </div>
                    </div>
                  </div>
                )}

                {/* 2B: VOUCHER VIEW */}
                {paymentType === 'VOUCHER' && (
                  <div className="space-y-5 text-center">
                    <div className="w-16 h-16 rounded-full bg-[#EAE1CF] border-2 border-[#5A181A] flex items-center justify-center mx-auto mb-1 text-[#5A181A]">
                      <Ticket className="w-8 h-8" />
                    </div>

                    <h3 
                      className="text-2xl sm:text-3xl md:text-4xl font-serif font-black text-[#1C1613] uppercase"
                      style={{ fontFamily: "'Playfair Display', Georgia, serif" }}
                    >
                      KLAIM KODE VOUCHER
                    </h3>
                    <p className="text-sm sm:text-base font-sans text-[#55473E]">
                      Ketik kode kupon voucher yang Anda miliki untuk klaim gratis 2 cetakan
                    </p>

                    <div className="space-y-4 max-w-lg mx-auto">
                      <input
                        type="text"
                        value={voucherCode}
                        onChange={(e) => {
                          setVoucherCode(e.target.value.toUpperCase());
                          setVoucherError(false);
                        }}
                        placeholder="CONTOH: AMERTAFREE"
                        className="w-full text-center text-xl sm:text-2xl md:text-3xl font-mono font-bold tracking-widest uppercase py-4 px-5 bg-white border-3 border-[#1C1613] rounded-2xl focus:outline-none focus:border-[#5A181A] shadow-inner"
                      />

                      {voucherError && (
                        <p className="text-sm font-sans font-bold text-[#8B2626]">
                          Kode voucher tidak ditemukan atau sudah kadaluarsa. Coba kode lain.
                        </p>
                      )}

                      {voucherSuccess && (
                        <div className="flex items-center justify-center gap-2 text-green-800 font-bold font-sans text-sm sm:text-base">
                          <CheckCircle2 className="w-5 h-5 text-green-700" />
                          <span>Voucher Valid! Diskon 100% Berhasil diklaim.</span>
                        </div>
                      )}

                      {/* Quick Code Buttons */}
                      <div className="pt-2">
                        <p className="text-xs sm:text-sm font-mono text-[#715C47] uppercase font-bold mb-2">
                          PILIHAN KODE VOUCHER EVENT:
                        </p>
                        <div className="flex justify-center gap-2.5">
                          {['AMERTAFREE', 'JGK2026', 'VIP'].map((code) => (
                            <button
                              key={code}
                              type="button"
                              onClick={() => {
                                setVoucherCode(code);
                                handleApplyVoucher(code);
                              }}
                              className="text-xs sm:text-sm font-mono font-bold bg-[#EAE1CF] hover:bg-[#DED2BD] text-[#1C1613] px-4 py-2 rounded-xl border border-[#1C1613]/50 cursor-pointer"
                            >
                              {code}
                            </button>
                          ))}
                        </div>
                      </div>

                      <div className="flex gap-4 pt-3">
                        <button
                          type="button"
                          onClick={() => setModalStage('INPUT_DATA')}
                          className="w-1/3 py-4 border-2 border-[#1C1613] rounded-2xl font-mono font-bold text-sm sm:text-base hover:bg-[#EAE1CF] cursor-pointer"
                        >
                          ← KEMBALI
                        </button>
                        <button
                          type="button"
                          onClick={() => handleApplyVoucher(voucherCode)}
                          className="w-2/3 py-4 bg-[#5A181A] text-[#FAF6EE] rounded-2xl font-mono font-bold text-sm sm:text-base md:text-lg hover:bg-[#431213] cursor-pointer shadow-lg"
                        >
                          KLAIM VOUCHER ➔
                        </button>
                      </div>
                    </div>
                  </div>
                )}

              </div>
            )}

            {/* ================================================================= */}
            {/* STAGE 3: SUCCESSFUL PAYMENT DIGITAL RECEIPT SLIP                   */}
            {/* ================================================================= */}
            {modalStage === 'SUCCESS' && (
              <div className="py-4 sm:py-6 space-y-4 sm:space-y-5 animate-fadeIn text-center">
                
                {/* 1. Success Icon & Title */}
                <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-full bg-emerald-100 border-4 border-emerald-600 text-emerald-700 flex items-center justify-center mx-auto shadow-lg animate-bounce">
                  <Check className="w-10 h-10 sm:w-11 sm:h-11 stroke-[3]" />
                </div>
                
                <div>
                  <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-emerald-100 text-emerald-800 border-2 border-emerald-600 text-xs sm:text-sm font-mono font-black uppercase mb-2 shadow-xs">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                    <span>PEMBAYARAN TERVERIFIKASI & LUNAS</span>
                  </div>
                  <h3 
                    className="text-2xl sm:text-4xl md:text-5xl font-serif font-black text-[#1C1613] uppercase leading-tight"
                    style={{ fontFamily: "'Playfair Display', Georgia, serif" }}
                  >
                    PEMBAYARAN BERHASIL!
                  </h3>
                  <p className="text-xs sm:text-sm md:text-base font-sans text-[#55473E] mt-1">
                    Transaksi <strong className="font-mono text-[#5A181A]">#{activeOrderId}</strong> telah diverifikasi secara instan oleh sistem.
                  </p>
                </div>

                {/* 2. Digital Receipt Card - Luxury Amerta Parchment Style matching other popups */}
                <div className="bg-[#EAE1CF]/90 border-2 border-[#1C1613]/30 rounded-2xl p-4 sm:p-5 text-left text-xs sm:text-sm font-mono max-w-lg mx-auto shadow-sm space-y-2">
                  <div className="flex items-center justify-between pb-2 border-b border-[#1C1613]/15">
                    <span className="text-[10px] sm:text-xs font-bold text-[#715C47] uppercase tracking-wider">
                      BUKTI TRANSAKSI DIGITAL
                    </span>
                    <span className="text-[10px] font-mono text-[#715C47]">
                      {new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })}
                    </span>
                  </div>

                  <div className="flex items-center justify-between py-1">
                    <div className="flex items-center gap-2 text-[#715C47]">
                      <User className="w-3.5 h-3.5 text-[#5A181A]" />
                      <span>Pelanggan:</span>
                    </div>
                    <span className="font-bold text-[#1C1613]">{formData.name}</span>
                  </div>

                  <div className="flex items-center justify-between py-1">
                    <div className="flex items-center gap-2 text-[#715C47]">
                      <Phone className="w-3.5 h-3.5 text-[#5A181A]" />
                      <span>No. WhatsApp:</span>
                    </div>
                    <span className="font-bold text-[#1C1613]">{formData.phone}</span>
                  </div>

                  {formData.email && (
                    <div className="flex items-center justify-between py-1">
                      <div className="flex items-center gap-2 text-[#715C47]">
                        <Mail className="w-3.5 h-3.5 text-[#5A181A]" />
                        <span>Email:</span>
                      </div>
                      <span className="font-bold text-[#1C1613]">{formData.email}</span>
                    </div>
                  )}

                  <div className="flex items-center justify-between py-1">
                    <div className="flex items-center gap-2 text-[#715C47]">
                      <CreditCard className="w-3.5 h-3.5 text-[#5A181A]" />
                      <span>Metode:</span>
                    </div>
                    <span className="font-bold text-[#5A181A]">
                      {paymentType === 'QRIS' ? 'QRIS Dynamic (GPN Settlement)' : `KODE VOUCHER (${voucherCode})`}
                    </span>
                  </div>

                  <div className="flex items-center justify-between pt-2 border-t border-[#1C1613]/15 text-sm sm:text-base font-bold">
                    <div className="flex items-center gap-2 text-[#1C1613]">
                      <Receipt className="w-4 h-4 text-[#5A181A]" />
                      <span>Total Bayar:</span>
                    </div>
                    <span className="text-[#5A181A] text-base sm:text-lg">
                      {paymentType === 'QRIS' ? regularPackage.price : 'Rp 0 (Voucher 100%)'}
                    </span>
                  </div>
                </div>

                {/* 3. Prominent Session Counter Notice Banner (PEMBERITAHUAN COUNTER SESI DIMULAI) */}
                <div className="bg-[#5A181A] border-2 border-[#E5A93C] text-[#FAF6EE] rounded-2xl p-4 sm:p-5 text-left max-w-lg mx-auto shadow-lg relative overflow-hidden">
                  <div className="flex items-start gap-3.5">
                    <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-xl bg-[#E5A93C] text-[#1C1613] flex items-center justify-center flex-shrink-0 font-bold shadow-md">
                      <Clock className="w-5 h-5 sm:w-6 sm:h-6 animate-pulse" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs sm:text-sm font-mono font-black text-[#E5A93C] uppercase tracking-wider block">
                          ⏱️ PEMBERITAHUAN SESI FOTO
                        </span>
                        <span className="bg-[#FAF6EE] text-[#5A181A] text-[10px] sm:text-xs font-mono font-black px-2.5 py-0.5 rounded-full flex-shrink-0">
                          COUNTER 10:00
                        </span>
                      </div>
                      <p className="text-xs sm:text-sm font-sans font-medium text-[#FAF6EE]/95 mt-1 leading-relaxed">
                        Perhatian: <strong>Waktu Sesi Foto (10 Menit)</strong> akan resmi dimulai saat Anda memilih tema koran. Pastikan Anda dan teman-teman sudah bersiap di depan bilik foto!
                      </p>
                    </div>
                  </div>

                  {/* Smooth Progress Countdown Bar */}
                  <div className="w-full bg-black/30 h-1.5 rounded-full mt-3 overflow-hidden">
                    <div 
                      className="bg-[#E5A93C] h-full transition-all duration-1000 ease-linear rounded-full"
                      style={{ width: `${(successCountdown / 6) * 100}%` }}
                    />
                  </div>
                </div>

                {/* 4. Large Interactive Action Button with Live Countdown */}
                <div className="pt-2 max-w-lg mx-auto">
                  <button
                    type="button"
                    onClick={handleProceedFromSuccess}
                    className="w-full py-4 sm:py-5 bg-[#5A181A] hover:bg-[#431213] text-[#FAF6EE] rounded-2xl font-mono font-black text-sm sm:text-base md:text-lg tracking-wider uppercase flex items-center justify-center gap-3 shadow-xl hover:shadow-2xl transition-all duration-200 active:scale-[0.99] cursor-pointer border-2 border-[#E5A93C] group"
                  >
                    <span>LANJUT KE PILIH TEMA KORAN ({successCountdown}s)</span>
                    <ArrowRight className="w-5 h-5 sm:w-6 sm:h-6 text-[#E5A93C] group-hover:translate-x-1 transition-transform" />
                  </button>
                  <p className="text-[11px] sm:text-xs font-mono text-[#715C47] mt-2">
                    ✦ Otomatis melanjutkan saat hitung mundur selesai, atau sentuh tombol di atas untuk lanjut sekarang.
                  </p>
                </div>

              </div>
            )}

          </div>
        </div>
      )}

    </div>
  );
};
