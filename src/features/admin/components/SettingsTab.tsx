import React, { useState } from 'react';
import {
  DollarSign,
  Camera,
  Printer,
  Clock,
  Ticket,
  Save,
  CheckCircle,
  Plus,
  Trash2
} from 'lucide-react';
import { useAdminTheme } from '../AdminThemeContext';

export const SettingsTab: React.FC = () => {
  const { isDark, cardClass, subCardClass, textHeadingClass, textMutedClass, accentTextClass, inputClass } = useAdminTheme();

  const [sessionPrice, setSessionPrice] = useState(35000);
  const [extraCopyPrice, setExtraCopyPrice] = useState(15000);
  const [countdownSeconds, setCountdownSeconds] = useState(5);
  const [reviewTimeoutSeconds, setReviewTimeoutSeconds] = useState(60);

  // Camera Settings
  const [autoDisableLiveViewStandby, setAutoDisableLiveViewStandby] = useState(true);
  const [cameraIso, setCameraIso] = useState('400');
  const [cameraShutter, setCameraShutter] = useState('1/125s');
  const [cameraAperture, setCameraAperture] = useState('f/4.0');

  // Printer Settings
  const [printerDeviceName, setPrinterDeviceName] = useState('Epson EcoTank L11050');
  const [defaultPaperSize, setDefaultPaperSize] = useState('4R_BORDERLESS');
  const [paperLowThreshold, setPaperLowThreshold] = useState(15);

  // Vouchers
  const [vouchers, setVouchers] = useState<{ code: string; discount: number; type: string }[]>([
    { code: 'AMERTAOPEN', discount: 10000, type: 'Nominal' },
    { code: 'MADIUNHERITAGE', discount: 5000, type: 'Nominal' },
    { code: 'STUDENTPASS', discount: 15, type: 'Percent' },
  ]);
  const [newVoucherCode, setNewVoucherCode] = useState('');
  const [newVoucherDiscount, setNewVoucherDiscount] = useState(5000);

  const [savedSuccess, setSavedSuccess] = useState(false);

  const handleSaveSettings = () => {
    setSavedSuccess(true);
    setTimeout(() => setSavedSuccess(false), 4000);
  };

  const handleAddVoucher = () => {
    if (!newVoucherCode.trim()) return;
    setVouchers([...vouchers, { code: newVoucherCode.toUpperCase().trim(), discount: newVoucherDiscount, type: 'Nominal' }]);
    setNewVoucherCode('');
  };

  const handleDeleteVoucher = (code: string) => {
    setVouchers(vouchers.filter(v => v.code !== code));
  };

  return (
    <div className="space-y-6">
      {/* Header & Save Button */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className={`text-xl font-serif font-bold tracking-wide ${textHeadingClass}`}>
            Pengaturan Bilik Foto (Amerta Studio Booth Configuration)
          </h2>
          <p className={`text-xs font-mono mt-0.5 ${textMutedClass}`}>
            Konfigurasi tarif bisnis, timer motret, parameter Canon 200D, dan batas peringatan kertas Epson
          </p>
        </div>

        <button
          onClick={handleSaveSettings}
          className="flex items-center gap-2 px-5 py-2.5 bg-[#552E22] hover:bg-[#301813] text-[#FBFAF7] text-xs font-mono font-bold tracking-wider uppercase rounded shadow transition"
        >
          <Save className="w-4 h-4" />
          <span>Simpan Perubahan</span>
        </button>
      </div>

      {savedSuccess && (
        <div className={`p-3.5 rounded border text-xs font-mono flex items-center gap-2 ${
          isDark 
            ? 'bg-emerald-950/60 border-emerald-800/40 text-emerald-400' 
            : 'bg-emerald-50 border border-emerald-200 text-emerald-800'
        }`}>
          <CheckCircle className="w-4 h-4 text-emerald-500" />
          <span>Konfigurasi booth berhasil disimpan dan langsung diterapkan ke sistem!</span>
        </div>
      )}

      {/* Grid Settings */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* 1. Tarif & Bisnis */}
        <div className={`p-5 rounded-lg border space-y-4 ${cardClass}`}>
          <div className={`flex items-center gap-2.5 border-b pb-3 ${isDark ? 'border-[#715C47]/30' : 'border-[#E8E3DF]'}`}>
            <DollarSign className={`w-4 h-4 ${accentTextClass}`} />
            <h3 className={`text-xs font-mono font-bold uppercase ${textHeadingClass}`}>Tarif & Harga Sesi</h3>
          </div>

          <div className="space-y-3">
            <div>
              <label className={`text-xs font-mono block mb-1.5 ${textMutedClass}`}>
                Harga Paket Utama (2 Lembar Cetak + Digital QR)
              </label>
              <div className="relative">
                <span className={`absolute left-3.5 top-1/2 -translate-y-1/2 text-xs font-mono ${textMutedClass}`}>Rp</span>
                <input
                  type="number"
                  value={sessionPrice}
                  onChange={(e) => setSessionPrice(Number(e.target.value))}
                  className={`w-full rounded pl-10 pr-4 py-2 text-xs font-mono transition ${inputClass}`}
                />
              </div>
            </div>

            <div>
              <label className={`text-xs font-mono block mb-1.5 ${textMutedClass}`}>
                Tarif Cetak Lembar Tambahan (per lembar 4R)
              </label>
              <div className="relative">
                <span className={`absolute left-3.5 top-1/2 -translate-y-1/2 text-xs font-mono ${textMutedClass}`}>Rp</span>
                <input
                  type="number"
                  value={extraCopyPrice}
                  onChange={(e) => setExtraCopyPrice(Number(e.target.value))}
                  className={`w-full rounded pl-10 pr-4 py-2 text-xs font-mono transition ${inputClass}`}
                />
              </div>
            </div>
          </div>
        </div>

        {/* 2. Timer & Durasi Sesi */}
        <div className={`p-5 rounded-lg border space-y-4 ${cardClass}`}>
          <div className={`flex items-center gap-2.5 border-b pb-3 ${isDark ? 'border-[#715C47]/30' : 'border-[#E8E3DF]'}`}>
            <Clock className={`w-4 h-4 ${accentTextClass}`} />
            <h3 className={`text-xs font-mono font-bold uppercase ${textHeadingClass}`}>Timer & Hitung Mundur</h3>
          </div>

          <div className="space-y-3">
            <div>
              <label className={`text-xs font-mono block mb-1.5 ${textMutedClass}`}>
                Hitung Mundur Sebelum Motret (Countdown Detik)
              </label>
              <select
                value={countdownSeconds}
                onChange={(e) => setCountdownSeconds(Number(e.target.value))}
                className={`w-full rounded px-3 py-2 text-xs font-mono transition ${inputClass}`}
              >
                <option value={3}>3 Detik (Cepat / Pro)</option>
                <option value={5}>5 Detik (Rekomendasi Standar)</option>
                <option value={7}>7 Detik (Santai)</option>
                <option value={10}>10 Detik (Grup Besar)</option>
              </select>
            </div>

            <div>
              <label className={`text-xs font-mono block mb-1.5 ${textMutedClass}`}>
                Batas Waktu Pilih Filter & Review Foto
              </label>
              <select
                value={reviewTimeoutSeconds}
                onChange={(e) => setReviewTimeoutSeconds(Number(e.target.value))}
                className={`w-full rounded px-3 py-2 text-xs font-mono transition ${inputClass}`}
              >
                <option value={45}>45 Detik</option>
                <option value={60}>60 Detik (Standar)</option>
                <option value={90}>90 Detik</option>
              </select>
            </div>
          </div>
        </div>

        {/* 3. Parameter Kamera Canon 200D */}
        <div className={`p-5 rounded-lg border space-y-4 ${cardClass}`}>
          <div className={`flex items-center gap-2.5 border-b pb-3 ${isDark ? 'border-[#715C47]/30' : 'border-[#E8E3DF]'}`}>
            <Camera className={`w-4 h-4 ${accentTextClass}`} />
            <h3 className={`text-xs font-mono font-bold uppercase ${textHeadingClass}`}>Pengaturan Kamera Canon 200D</h3>
          </div>

          <div className="space-y-3">
            {/* Standby Live View Auto Sleep (Keeps sensor cold) */}
            <div className={`p-3 rounded border flex items-center justify-between ${subCardClass}`}>
              <div>
                <p className={`text-xs font-mono font-semibold ${textHeadingClass}`}>Mode Hemat Panas (Anti-Overheat)</p>
                <p className={`text-[10px] font-mono ${textMutedClass}`}>
                  Matikan Live View saat bilik idle agar suhu kamera tetap sejuk.
                </p>
              </div>
              <input
                type="checkbox"
                checked={autoDisableLiveViewStandby}
                onChange={(e) => setAutoDisableLiveViewStandby(e.target.checked)}
                className="w-4 h-4 accent-[#552E22] rounded cursor-pointer"
              />
            </div>

            <div className="grid grid-cols-3 gap-2">
              <div>
                <label className={`text-[11px] font-mono block mb-1 ${textMutedClass}`}>ISO</label>
                <select
                  value={cameraIso}
                  onChange={(e) => setCameraIso(e.target.value)}
                  className={`w-full rounded px-2.5 py-1.5 text-xs font-mono transition ${inputClass}`}
                >
                  <option value="Auto">Auto</option>
                  <option value="200">200</option>
                  <option value="400">400 (Studio)</option>
                  <option value="800">800</option>
                </select>
              </div>
              <div>
                <label className={`text-[11px] font-mono block mb-1 ${textMutedClass}`}>Shutter</label>
                <select
                  value={cameraShutter}
                  onChange={(e) => setCameraShutter(e.target.value)}
                  className={`w-full rounded px-2.5 py-1.5 text-xs font-mono transition ${inputClass}`}
                >
                  <option value="1/125s">1/125s</option>
                  <option value="1/160s">1/160s (Flash)</option>
                  <option value="1/200s">1/200s</option>
                </select>
              </div>
              <div>
                <label className={`text-[11px] font-mono block mb-1 ${textMutedClass}`}>Aperture</label>
                <select
                  value={cameraAperture}
                  onChange={(e) => setCameraAperture(e.target.value)}
                  className={`w-full rounded px-2.5 py-1.5 text-xs font-mono transition ${inputClass}`}
                >
                  <option value="f/2.8">f/2.8</option>
                  <option value="f/4.0">f/4.0 (Tajam)</option>
                  <option value="f/5.6">f/5.6 (Grup)</option>
                </select>
              </div>
            </div>
          </div>
        </div>

        {/* 4. Printer Epson L11050 Configuration */}
        <div className={`p-5 rounded-lg border space-y-4 ${cardClass}`}>
          <div className={`flex items-center gap-2.5 border-b pb-3 ${isDark ? 'border-[#715C47]/30' : 'border-[#E8E3DF]'}`}>
            <Printer className={`w-4 h-4 ${accentTextClass}`} />
            <h3 className={`text-xs font-mono font-bold uppercase ${textHeadingClass}`}>Konfigurasi Printer Epson L11050</h3>
          </div>

          <div className="space-y-3">
            <div>
              <label className={`text-xs font-mono block mb-1 ${textMutedClass}`}>Nama Perangkat Windows Printer</label>
              <input
                type="text"
                value={printerDeviceName}
                onChange={(e) => setPrinterDeviceName(e.target.value)}
                className={`w-full rounded px-3 py-1.5 text-xs font-mono transition ${inputClass}`}
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className={`text-xs font-mono block mb-1 ${textMutedClass}`}>Ukuran Kertas Default</label>
                <select
                  value={defaultPaperSize}
                  onChange={(e) => setDefaultPaperSize(e.target.value)}
                  className={`w-full rounded px-3 py-1.5 text-xs font-mono transition ${inputClass}`}
                >
                  <option value="4R_BORDERLESS">4R Borderless (10x15cm)</option>
                  <option value="A4_PHOTO">A4 Photo Paper</option>
                  <option value="2x6_STRIP">2x6 Strip Cut</option>
                </select>
              </div>

              <div>
                <label className={`text-xs font-mono block mb-1 ${textMutedClass}`}>Batas Alert Sisa Kertas</label>
                <input
                  type="number"
                  value={paperLowThreshold}
                  onChange={(e) => setPaperLowThreshold(Number(e.target.value))}
                  className={`w-full rounded px-3 py-1.5 text-xs font-mono transition ${inputClass}`}
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 5. Voucher & Kupon Promosi */}
      <div className={`p-5 rounded-lg border space-y-4 ${cardClass}`}>
        <div className={`flex items-center gap-2.5 border-b pb-3 ${isDark ? 'border-[#715C47]/30' : 'border-[#E8E3DF]'}`}>
          <Ticket className={`w-4 h-4 ${accentTextClass}`} />
          <h3 className={`text-xs font-mono font-bold uppercase ${textHeadingClass}`}>Manajemen Voucher & Kode Promo</h3>
        </div>

        {/* Add Voucher Bar */}
        <div className="flex flex-wrap gap-2 items-center">
          <input
            type="text"
            placeholder="Kode Voucher Baru (mis: DISKON10K)"
            value={newVoucherCode}
            onChange={(e) => setNewVoucherCode(e.target.value)}
            className={`rounded px-3 py-1.5 text-xs font-mono uppercase transition ${inputClass}`}
          />
          <input
            type="number"
            placeholder="Potongan (Rp)"
            value={newVoucherDiscount}
            onChange={(e) => setNewVoucherDiscount(Number(e.target.value))}
            className={`rounded px-3 py-1.5 text-xs font-mono transition w-36 ${inputClass}`}
          />
          <button
            onClick={handleAddVoucher}
            className="px-4 py-1.5 bg-[#552E22] hover:bg-[#301813] text-[#FBFAF7] text-xs font-mono font-bold rounded border border-[#552E22] transition flex items-center gap-1.5 shadow-sm"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Tambah Voucher</span>
          </button>
        </div>

        {/* Voucher List */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
          {vouchers.map((v) => (
            <div key={v.code} className={`p-3 rounded border flex items-center justify-between ${subCardClass}`}>
              <div>
                <p className={`text-xs font-mono font-bold tracking-wider ${accentTextClass}`}>{v.code}</p>
                <p className={`text-[10px] font-mono ${textMutedClass}`}>
                  Potongan: {v.type === 'Nominal' ? `Rp ${v.discount.toLocaleString('id-ID')}` : `${v.discount}%`}
                </p>
              </div>
              <button
                onClick={() => handleDeleteVoucher(v.code)}
                className="p-1 text-[#9B8C79] hover:text-rose-500 transition"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
