import React, { useEffect, useState } from 'react';
import { Button } from '../../design-system/components/Button';
import { QrCode, CheckCircle } from 'lucide-react';

interface CompletionScreenProps {
  onFinish: () => void;
}

export const CompletionScreen: React.FC<CompletionScreenProps> = ({ onFinish }) => {
  const [countdown, setCountdown] = useState(15);

  useEffect(() => {
    if (countdown <= 0) {
      onFinish();
      return;
    }
    const timer = setTimeout(() => setCountdown(countdown - 1), 1000);
    return () => clearTimeout(timer);
  }, [countdown]);

  return (
    <div className="flex-1 flex flex-col justify-between items-center px-6 py-8 text-center animate-fadeIn">
      {/* Header */}
      <div>
        <div className="inline-flex items-center gap-1.5 text-[#2E6B47] text-xs font-mono font-bold uppercase tracking-wider mb-2">
          <CheckCircle className="w-4 h-4" /> CETAKAN SELESAI
        </div>
        <h2 className="text-3xl md:text-4xl font-serif font-bold text-[#301813] uppercase">
          TERIMA KASIH!
        </h2>
        <p className="text-sm font-sans text-[#715C47] mt-1">
          Terima kasih telah mengabadikan cerita bersama Amerta Studio
        </p>
      </div>

      {/* QR Code Digital Copy Container */}
      <div className="my-auto p-6 bg-[#FBFAF7] border-4 border-[#552E22] rounded-lg max-w-sm w-full shadow-xl flex flex-col items-center">
        <p className="text-xs font-serif font-bold text-[#301813] uppercase mb-3">
          SCAN QR CODE UNTUK MENYIMPAN VERSI DIGITAL
        </p>

        {/* QR Code Graphic Placeholder */}
        <div className="w-44 h-44 bg-[#301813] p-3 rounded flex items-center justify-center relative">
          <div className="w-full h-full border-2 border-[#FBFAF7] p-2 flex flex-col items-center justify-center text-[#FBFAF7]">
            <QrCode className="w-24 h-24 text-[#FBFAF7]" />
            <span className="text-[9px] font-mono mt-1 text-[#D7CEBD]">AMERTA-DIGITAL-COPY</span>
          </div>
        </div>

        <p className="text-[11px] font-sans text-[#715C47] mt-3">
          Foto digital dapat diunduh tanpa perlu membuat akun.
        </p>
      </div>

      {/* Reset Timer & Action */}
      <div className="w-full max-w-sm">
        <Button variant="primary" size="large" onClick={onFinish} className="w-full mb-2">
          SELESAI
        </Button>
        <p className="text-xs font-mono text-[#8F8982] uppercase tracking-wider">
          KEMBALI KE HALAMAN AWAL DALAM {countdown} DETIK
        </p>
      </div>
    </div>
  );
};
