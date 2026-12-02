import React, { useEffect } from 'react';
import { ArrowDown, Printer } from 'lucide-react';

interface PrintDeliveryScreenProps {
  onPrintFinished: () => void;
  performPrintAction: () => Promise<boolean>;
}

export const PrintDeliveryScreen: React.FC<PrintDeliveryScreenProps> = ({
  onPrintFinished,
  performPrintAction
}) => {
  useEffect(() => {
    let isMounted = true;
    const executePrint = async () => {
      await performPrintAction();
      if (isMounted) {
        setTimeout(() => {
          onPrintFinished();
        }, 3000);
      }
    };
    executePrint();

    return () => { isMounted = false; };
  }, []);

  return (
    <div className="flex-1 flex flex-col justify-between items-center px-6 py-8 text-center animate-fadeIn">
      {/* Title */}
      <div>
        <div className="inline-flex items-center gap-2 bg-[#552E22] text-[#FBFAF7] px-4 py-1.5 rounded-full text-xs font-mono uppercase tracking-widest mb-3">
          <Printer className="w-4 h-4 text-[#D7CEBD] animate-pulse" />
          <span>PRINTING IN PROGRESS</span>
        </div>
        <h2 className="text-3xl md:text-4xl font-serif font-bold text-[#301813] uppercase tracking-wide">
          KORANMU SEDANG DICETAK
        </h2>
        <p className="text-sm font-sans text-[#715C47] mt-1">
          Epson SureLab Printer sedang memproses lembar kenanganmu
        </p>
      </div>

      {/* Downward Visual Motion Plaque */}
      <div className="my-auto flex flex-col items-center justify-center p-8 bg-[#F4EFE6] border-4 border-[#552E22] rounded-lg max-w-sm w-full shadow-lg">
        <Printer className="w-16 h-16 text-[#552E22] mb-4 animate-bounce" />
        <p className="text-base font-serif font-bold text-[#301813] uppercase">
          AMBIL HASIL CETAK DI BAGIAN BWAH MESIN
        </p>

        {/* Sequential Downward Arrows Animation */}
        <div className="flex flex-col items-center mt-6 space-y-1">
          <ArrowDown className="w-8 h-8 text-[#552E22] animate-bounce" />
          <ArrowDown className="w-6 h-6 text-[#715C47] opacity-75" />
          <ArrowDown className="w-4 h-4 text-[#9B8C79] opacity-50" />
        </div>
      </div>

      {/* Footer Instruction */}
      <p className="text-xs font-mono text-[#8F8982] uppercase tracking-widest">
        SILAHKAN TUNGGU HINGGA PROSES CETAK SELESAI
      </p>
    </div>
  );
};
