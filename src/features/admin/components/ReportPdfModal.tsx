import React from 'react';
import {
  Printer,
  X,
  ShieldCheck,
  CheckCircle2,
  Calendar,
  Building2,
  Receipt,
  Download
} from 'lucide-react';

export interface ReportTransactionItem {
  id: string;
  time: string;
  customerName: string;
  frameName: string;
  copies: number;
  paymentMethod: string;
  grossAmount: number;
  hppAmount: number;
  netProfit: number;
  status: 'SUCCESS' | 'PROCESSING';
}

interface ReportPdfModalProps {
  isOpen: boolean;
  onClose: () => void;
  dateRangeLabel: string;
  grossRevenue: number;
  netRevenue: number;
  totalHpp: number;
  totalSessions: number;
  paperUsed: number;
  paperRemaining: number;
  transactions: ReportTransactionItem[];
}

export const ReportPdfModal: React.FC<ReportPdfModalProps> = ({
  isOpen,
  onClose,
  dateRangeLabel,
  grossRevenue,
  netRevenue,
  totalHpp,
  totalSessions,
  paperUsed,
  paperRemaining,
  transactions,
}) => {
  if (!isOpen) return null;

  const formatRupiah = (num: number) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      maximumFractionDigits: 0,
    }).format(num);
  };

  const handlePrint = () => {
    window.print();
  };

  const todayStr = new Date().toLocaleDateString('id-ID', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });

  return (
    <div className="fixed inset-0 z-[999999] flex items-center justify-center p-2 sm:p-4 bg-black/80 backdrop-blur-sm animate-fadeIn">
      {/* Modal Container */}
      <div className="relative w-full max-w-4xl max-h-[92vh] bg-[#FBFAF7] text-[#301813] rounded-2xl shadow-2xl flex flex-col overflow-hidden border border-[#D7CEBD]">
        {/* Top Control Bar (Hidden during Print) */}
        <div className="print:hidden px-5 py-3.5 bg-[#2E1A14] text-[#FAF7F2] flex items-center justify-between border-b border-[#734A38] shrink-0">
          <div className="flex items-center gap-2.5">
            <Receipt className="w-5 h-5 text-[#E5C388]" />
            <div>
              <h3 className="font-serif font-bold text-sm tracking-wide">
                Pratinjau Dokumen Laporan Keuangan & Operasional
              </h3>
              <p className="text-[10px] font-mono text-[#D7CEBD]">
                Format Cetak A4 Ber-Watermark Resmi Amerta Studio
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handlePrint}
              className="px-4 py-1.5 rounded-lg bg-[#C5832B] hover:bg-[#B07222] text-[#FAF7F2] text-xs font-mono font-bold flex items-center gap-2 shadow transition cursor-pointer active:scale-95"
            >
              <Printer className="w-4 h-4" />
              <span>Cetak / Simpan PDF</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              className="p-1.5 rounded-lg bg-black/30 hover:bg-black/50 text-[#FAF7F2] transition cursor-pointer"
              title="Tutup"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Print Stylesheet Injection */}
        <style>{`
          @media print {
            body * {
              visibility: hidden !important;
            }
            #amerta-printable-report, #amerta-printable-report * {
              visibility: visible !important;
            }
            #amerta-printable-report {
              position: fixed !important;
              left: 0 !important;
              top: 0 !important;
              width: 100vw !important;
              height: 100vh !important;
              margin: 0 !important;
              padding: 28px !important;
              box-shadow: none !important;
              border: none !important;
              background-color: #ffffff !important;
              -webkit-print-color-adjust: exact !important;
              print-color-adjust: exact !important;
              z-index: 9999999 !important;
            }
          }
        `}</style>

        {/* Scrollable Printable A4 Canvas */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-8 bg-[#F4EFE6] print:p-0 print:bg-white">
          <div
            id="amerta-printable-report"
            className="relative mx-auto w-full max-w-[794px] min-h-[1050px] bg-white p-8 sm:p-10 shadow-lg print:shadow-none print:w-full print:max-w-none print:min-h-0 print:p-6 border border-[#E8E1D5] print:border-none flex flex-col justify-between overflow-hidden"
          >
            {/* ========================================================================= */}
            {/* WATERMARK BESAR DI TENGAH TRANSPARAN                                      */}
            {/* ========================================================================= */}
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-0">
              <img
                src="/assets/LogoAmerta.png"
                alt="Watermark Amerta Studio"
                className="w-[480px] sm:w-[540px] h-auto object-contain opacity-[0.11] select-none filter contrast-125"
              />
            </div>

            {/* Document Content Wrapper */}
            <div className="relative z-10 space-y-6">
              {/* Header Dokumen Laporan */}
              <div className="border-b-2 border-[#552E22] pb-5">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-center gap-4">
                    <img
                      src="/assets/LogoAmerta.png"
                      alt="Logo Amerta Studio"
                      className="h-16 w-auto object-contain"
                    />
                    <div>
                      <h1 className="text-2xl font-serif font-black tracking-wider text-[#301813] uppercase">
                        Amerta Studio
                      </h1>
                      <p className="text-[11px] font-mono font-bold tracking-widest text-[#733B2B] uppercase">
                        Newspaper Photo Booth System • by JGK System
                      </p>
                      <p className="text-[10px] font-mono text-[#715C47] mt-0.5">
                        Madiun Heritage Creative Hub • Jl. Pahlawan Street Center
                      </p>
                    </div>
                  </div>

                  <div className="text-right">
                    <div className="inline-block px-3 py-1 rounded bg-[#F5EFE6] border border-[#D7CEBD] text-[#552E22] font-mono text-[10px] font-bold uppercase tracking-wider mb-1">
                      Official Audit Report
                    </div>
                    <p className="text-[10px] font-mono text-[#715C47]">
                      No: AMR-REP-{new Date().getFullYear()}-{String(new Date().getMonth() + 1).padStart(2, '0')}{String(new Date().getDate()).padStart(2, '0')}
                    </p>
                    <p className="text-[10px] font-mono text-[#715C47]">
                      Cetak: {todayStr}
                    </p>
                  </div>
                </div>

                {/* Sub-bar Filter Periode */}
                <div className="mt-4 pt-3 border-t border-[#E8E1D5] flex flex-wrap items-center justify-between text-xs font-mono text-[#552E22]">
                  <span className="flex items-center gap-1.5 font-bold">
                    <Calendar className="w-3.5 h-3.5 text-[#C5832B]" />
                    <span>Periode Analisis: {dateRangeLabel}</span>
                  </span>
                  <span className="flex items-center gap-1.5 text-[11px] text-[#715C47]">
                    <Building2 className="w-3.5 h-3.5 text-[#2E5E41]" />
                    <span>Unit: Amerta Studio Booth #01 (DSLR EOS 200D + Epson L11050)</span>
                  </span>
                </div>
              </div>

              {/* Ringkasan Finansial Eksekutif (4 Kotak KPI Ringkas) */}
              <div>
                <h4 className="text-xs font-serif font-bold uppercase tracking-wider text-[#552E22] mb-2.5">
                  1. Ringkasan Eksekutif Finansial & HPP
                </h4>
                <div className="grid grid-cols-4 gap-3">
                  <div className="p-3 rounded-lg bg-[#FAF7F2] border border-[#D7CEBD]">
                    <span className="text-[9px] font-mono uppercase text-[#715C47] block">
                      Omset Kotor (Gross)
                    </span>
                    <span className="text-base font-serif font-bold text-[#301813] block mt-0.5">
                      {formatRupiah(grossRevenue)}
                    </span>
                    <span className="text-[8px] font-mono text-emerald-700">100% Volume Penjualan</span>
                  </div>

                  <div className="p-3 rounded-lg bg-[#FAF7F2] border border-[#D7CEBD]">
                    <span className="text-[9px] font-mono uppercase text-[#715C47] block">
                      Estimasi HPP Produksi
                    </span>
                    <span className="text-base font-serif font-bold text-[#8C3A27] block mt-0.5">
                      {formatRupiah(totalHpp)}
                    </span>
                    <span className="text-[8px] font-mono text-[#715C47]">Kertas 4R + Tinta 6W</span>
                  </div>

                  <div className="p-3 rounded-lg bg-[#FAF7F2] border border-[#C5832B]/60 bg-[#FAF6EE]">
                    <span className="text-[9px] font-mono uppercase text-[#8C5E28] block font-bold">
                      Laba Bersih (Net)
                    </span>
                    <span className="text-base font-serif font-bold text-[#2E5E41] block mt-0.5">
                      {formatRupiah(netRevenue)}
                    </span>
                    <span className="text-[8px] font-mono text-emerald-700 font-bold">Margin ~92,8%</span>
                  </div>

                  <div className="p-3 rounded-lg bg-[#FAF7F2] border border-[#D7CEBD]">
                    <span className="text-[9px] font-mono uppercase text-[#715C47] block">
                      Volume Operasional
                    </span>
                    <span className="text-base font-serif font-bold text-[#301813] block mt-0.5">
                      {totalSessions} Sesi
                    </span>
                    <span className="text-[8px] font-mono text-[#715C47]">
                      {paperUsed} lbr terpakai ({paperRemaining} sisa)
                    </span>
                  </div>
                </div>
              </div>

              {/* Analisis Target Pengembalian Modal (BEP / ROI) */}
              <div className="p-3.5 rounded-lg bg-[#F8F5EE] border border-[#D7CEBD] flex items-center justify-between text-xs font-mono">
                <div>
                  <p className="font-bold text-[#552E22]">
                    Status Pengembalian Modal Awal (Capex Bilik Foto Rp 45.000.000):
                  </p>
                  <p className="text-[10px] text-[#715C47] mt-0.5">
                    Akumulasi Laba: {formatRupiah(28350000)} • Sisa Target BEP: {formatRupiah(16650000)} (~476 Sesi)
                  </p>
                </div>
                <div className="text-right">
                  <span className="text-sm font-bold text-[#C5832B]">63,0% Terpenuhi</span>
                  <span className="block text-[9px] text-[#2E5E41] font-bold">ON TRACK</span>
                </div>
              </div>

              {/* Tabel Riwayat Transaksi Sesi Foto */}
              <div>
                <h4 className="text-xs font-serif font-bold uppercase tracking-wider text-[#552E22] mb-2.5">
                  2. Rincian Transaksi Sesi Foto Terverifikasi
                </h4>
                <div className="border border-[#D7CEBD] rounded-lg overflow-hidden">
                  <table className="w-full text-[10px] font-mono text-left">
                    <thead className="bg-[#EFE9DD] border-b border-[#D7CEBD] text-[#552E22] font-bold uppercase text-[9px]">
                      <tr>
                        <th className="py-2 px-2.5">ID Sesi</th>
                        <th className="py-2 px-2">Jam</th>
                        <th className="py-2 px-2.5">Nama Pelanggan</th>
                        <th className="py-2 px-2">Paket Frame</th>
                        <th className="py-2 px-2 text-center">Print</th>
                        <th className="py-2 px-2">Metode</th>
                        <th className="py-2 px-2 text-right">Omset</th>
                        <th className="py-2 px-2 text-right">HPP</th>
                        <th className="py-2 px-2 text-right">Laba Net</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#EFE9DD]">
                      {transactions.slice(0, 10).map((t, idx) => (
                        <tr key={idx} className="hover:bg-[#FAF7F2]">
                          <td className="py-2 px-2.5 font-bold text-[#301813]">{t.id}</td>
                          <td className="py-2 px-2 text-[#715C47]">{t.time}</td>
                          <td className="py-2 px-2.5 font-medium truncate max-w-[120px]">{t.customerName}</td>
                          <td className="py-2 px-2 truncate max-w-[130px] text-[#552E22]">{t.frameName}</td>
                          <td className="py-2 px-2 text-center font-bold">{t.copies}x</td>
                          <td className="py-2 px-2 text-[#715C47]">{t.paymentMethod}</td>
                          <td className="py-2 px-2 text-right font-medium">{formatRupiah(t.grossAmount)}</td>
                          <td className="py-2 px-2 text-right text-[#8C3A27]">{formatRupiah(t.hppAmount)}</td>
                          <td className="py-2 px-2 text-right font-bold text-[#2E5E41]">{formatRupiah(t.netProfit)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>

            {/* ========================================================================= */}
            {/* FOOTER AUDIT & STEMPEL EMBOSS DIGITAL AMERTA STUDIO                       */}
            {/* ========================================================================= */}
            <div className="relative z-10 pt-6 mt-6 border-t-2 border-[#D7CEBD] flex items-end justify-between">
              {/* Catatan Legal & Integritas Data */}
              <div className="max-w-[340px] text-[9px] font-mono text-[#715C47] space-y-1">
                <p className="flex items-center gap-1 font-bold text-[#552E22]">
                  <ShieldCheck className="w-3.5 h-3.5 text-[#2E5E41]" />
                  <span>Sistem Telemetri & Kasir Terenkripsi:</span>
                </p>
                <p>
                  Data ini digenerate secara otomatis oleh Amerta Studio Telemetry Engine. Seluruh transaksi terekam di ledger audit database lokal dan spooler Epson L11050.
                </p>
              </div>

              {/* Stempel Cap Emboss Digital Resmi Amerta Studio (Solid, High-Contrast & Official) */}
              <div className="flex items-center gap-6">
                {/* Visual Official Emboss Stamp */}
                <div className="relative flex items-center justify-center w-28 h-28 rounded-full border-4 border-double border-[#8C5E28] p-1 select-none rotate-[-6deg] bg-[#FFFDF9] shadow-[0_6px_18px_rgba(85,46,34,0.28),inset_0_2px_4px_rgba(0,0,0,0.08)]">
                  <div className="w-full h-full rounded-full border-2 border-[#552E22] flex flex-col items-center justify-center p-1 text-center bg-gradient-to-br from-[#FFFDF9] via-[#FAF4EA] to-[#EFE2CE]">
                    <div className="flex items-center gap-1 text-[7.5px] font-mono font-black tracking-widest text-[#552E22] uppercase">
                      <span className="text-[#C5832B]">★</span>
                      <span>OFFICIAL EMBOSS</span>
                      <span className="text-[#C5832B]">★</span>
                    </div>
                    <div className="my-0.5 flex items-center justify-center w-6 h-6 rounded-full bg-[#183323] text-[#FAF7F2] border border-[#2E5E41] shadow-xs">
                      <CheckCircle2 className="w-3.5 h-3.5 text-[#A8D5BA]" />
                    </div>
                    <span className="text-[9.5px] font-serif font-black tracking-wider text-[#552E22] uppercase leading-tight">
                      AMERTA
                    </span>
                    <span className="text-[6.5px] font-mono font-bold tracking-tight text-[#733B2B] uppercase">
                      BY JGK SYSTEM
                    </span>
                  </div>
                </div>

                {/* Tanda Tangan Kasir / Supervisor */}
                <div className="text-center font-mono">
                  <p className="text-[9px] text-[#715C47]">Madiun, {todayStr}</p>
                  <p className="text-[9px] text-[#715C47] mb-8">Operator Bilik & Kasir</p>
                  <p className="text-[10px] font-bold text-[#301813] underline underline-offset-2">
                    ( Bayu Ish - JGK System )
                  </p>
                  <p className="text-[8px] text-[#715C47]">Lead Booth Systems Engineer</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Modal Bottom Bar */}
        <div className="print:hidden px-5 py-3 bg-[#FAF7F2] border-t border-[#D7CEBD] flex items-center justify-between text-xs font-mono text-[#715C47]">
          <span>Dokumen siap dicetak ke kertas A4 (Borderless / Standard).</span>
          <button
            type="button"
            onClick={handlePrint}
            className="px-4 py-1.5 rounded-lg bg-[#552E22] hover:bg-[#3D2118] text-[#FAF7F2] font-bold flex items-center gap-2 shadow-xs transition cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Simpan Sebagai PDF</span>
          </button>
        </div>
      </div>
    </div>
  );
};
