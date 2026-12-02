import React, { useState, useMemo } from 'react';
import {
  TrendingUp,
  DollarSign,
  Users,
  Layers,
  CreditCard,
  QrCode,
  Ticket,
  ArrowUpRight,
  RefreshCw,
  FileText,
  Clock,
  Sparkles,
  Search,
  Receipt,
  Calendar
} from 'lucide-react';
import { useAdminTheme } from '../AdminThemeContext';
import { ReportPdfModal, type ReportTransactionItem } from './ReportPdfModal';

interface OverviewTabProps {
  paperRemaining: number;
  totalSessionsToday: number;
  grossRevenueToday: number;
  netRevenueToday: number;
  onRefresh: () => void;
  onNavigateTab: (tab: any) => void;
}

type DateRangeFilter = 'today' | '7days' | '30days' | 'month';
type ChartViewMode = 'sessions' | 'revenue' | 'visitors';

export interface TrendDataPoint {
  dateLabel: string;
  fullDate: string;
  sessions: number;
  visitors: number;
  gross: number;
  net: number;
}

// Multi-range trend datasets with Jan 12 style labels (Month Day)
const TREND_DATA_SETS: Record<DateRangeFilter, TrendDataPoint[]> = {
  today: [
    { dateLabel: 'Okt 07 10h', fullDate: '07 Okt 2026, 10:00 WIB', sessions: 2, visitors: 4, gross: 70000, net: 65000 },
    { dateLabel: 'Okt 07 11h', fullDate: '07 Okt 2026, 11:00 WIB', sessions: 3, visitors: 7, gross: 105000, net: 97500 },
    { dateLabel: 'Okt 07 12h', fullDate: '07 Okt 2026, 12:00 WIB', sessions: 5, visitors: 11, gross: 175000, net: 162500 },
    { dateLabel: 'Okt 07 13h', fullDate: '07 Okt 2026, 13:00 WIB', sessions: 4, visitors: 9, gross: 140000, net: 130000 },
    { dateLabel: 'Okt 07 14h', fullDate: '07 Okt 2026, 14:00 WIB', sessions: 3, visitors: 6, gross: 105000, net: 97500 },
    { dateLabel: 'Okt 07 15h', fullDate: '07 Okt 2026, 15:00 WIB', sessions: 6, visitors: 14, gross: 210000, net: 195000 },
    { dateLabel: 'Okt 07 16h', fullDate: '07 Okt 2026, 16:00 WIB', sessions: 7, visitors: 18, gross: 245000, net: 227500 },
    { dateLabel: 'Okt 07 17h', fullDate: '07 Okt 2026, 17:00 WIB', sessions: 8, visitors: 20, gross: 280000, net: 260000 },
    { dateLabel: 'Okt 07 18h', fullDate: '07 Okt 2026, 18:00 WIB', sessions: 5, visitors: 12, gross: 175000, net: 162500 },
    { dateLabel: 'Okt 07 19h', fullDate: '07 Okt 2026, 19:00 WIB', sessions: 4, visitors: 9, gross: 140000, net: 130000 },
    { dateLabel: 'Okt 07 20h', fullDate: '07 Okt 2026, 20:00 WIB', sessions: 3, visitors: 7, gross: 105000, net: 97500 },
    { dateLabel: 'Okt 07 21h', fullDate: '07 Okt 2026, 21:00 WIB', sessions: 2, visitors: 4, gross: 70000, net: 65000 },
  ],
  '7days': [
    { dateLabel: 'Okt 01', fullDate: 'Kamis, 01 Okt 2026', sessions: 28, visitors: 62, gross: 980000, net: 910000 },
    { dateLabel: 'Okt 02', fullDate: 'Jumat, 02 Okt 2026', sessions: 34, visitors: 76, gross: 1190000, net: 1105000 },
    { dateLabel: 'Okt 03', fullDate: 'Sabtu, 03 Okt 2026', sessions: 48, visitors: 104, gross: 1680000, net: 1560000 },
    { dateLabel: 'Okt 04', fullDate: 'Minggu, 04 Okt 2026', sessions: 52, visitors: 118, gross: 1820000, net: 1690000 },
    { dateLabel: 'Okt 05', fullDate: 'Senin, 05 Okt 2026', sessions: 31, visitors: 68, gross: 1085000, net: 1007500 },
    { dateLabel: 'Okt 06', fullDate: 'Selasa, 06 Okt 2026', sessions: 39, visitors: 85, gross: 1365000, net: 1267500 },
    { dateLabel: 'Okt 07', fullDate: 'Rabu, 07 Okt 2026', sessions: 45, visitors: 98, gross: 1575000, net: 1462500 },
  ],
  '30days': [
    { dateLabel: 'Sep 08', fullDate: 'Selasa, 08 Sep 2026', sessions: 26, visitors: 58, gross: 910000, net: 845000 },
    { dateLabel: 'Sep 12', fullDate: 'Sabtu, 12 Sep 2026', sessions: 42, visitors: 92, gross: 1470000, net: 1365000 },
    { dateLabel: 'Sep 16', fullDate: 'Rabu, 16 Sep 2026', sessions: 35, visitors: 77, gross: 1225000, net: 1137500 },
    { dateLabel: 'Sep 20', fullDate: 'Minggu, 20 Sep 2026', sessions: 49, visitors: 108, gross: 1715000, net: 1592500 },
    { dateLabel: 'Sep 24', fullDate: 'Kamis, 24 Sep 2026', sessions: 33, visitors: 72, gross: 1155000, net: 1072500 },
    { dateLabel: 'Sep 28', fullDate: 'Senin, 28 Sep 2026', sessions: 38, visitors: 84, gross: 1330000, net: 1235000 },
    { dateLabel: 'Okt 02', fullDate: 'Jumat, 02 Okt 2026', sessions: 44, visitors: 96, gross: 1540000, net: 1430000 },
    { dateLabel: 'Okt 05', fullDate: 'Senin, 05 Okt 2026', sessions: 40, visitors: 88, gross: 1400000, net: 1300000 },
    { dateLabel: 'Okt 07', fullDate: 'Rabu, 07 Okt 2026', sessions: 45, visitors: 98, gross: 1575000, net: 1462500 },
  ],
  month: [
    { dateLabel: 'Okt 01', fullDate: 'Kamis, 01 Okt 2026', sessions: 28, visitors: 62, gross: 980000, net: 910000 },
    { dateLabel: 'Okt 02', fullDate: 'Jumat, 02 Okt 2026', sessions: 34, visitors: 76, gross: 1190000, net: 1105000 },
    { dateLabel: 'Okt 03', fullDate: 'Sabtu, 03 Okt 2026', sessions: 48, visitors: 104, gross: 1680000, net: 1560000 },
    { dateLabel: 'Okt 04', fullDate: 'Minggu, 04 Okt 2026', sessions: 52, visitors: 118, gross: 1820000, net: 1690000 },
    { dateLabel: 'Okt 05', fullDate: 'Senin, 05 Okt 2026', sessions: 31, visitors: 68, gross: 1085000, net: 1007500 },
    { dateLabel: 'Okt 06', fullDate: 'Selasa, 06 Okt 2026', sessions: 39, visitors: 85, gross: 1365000, net: 1267500 },
    { dateLabel: 'Okt 07', fullDate: 'Rabu, 07 Okt 2026', sessions: 45, visitors: 98, gross: 1575000, net: 1462500 },
  ],
};

const MOCK_TRANSACTIONS: ReportTransactionItem[] = [
  {
    id: 'AMR-0842',
    time: '20:46 WIB',
    customerName: 'Anisa Rahmawati & Dika',
    frameName: 'Madiun Chronicle (4 Slots)',
    copies: 2,
    paymentMethod: 'QRIS Dinamis',
    grossAmount: 35000,
    hppAmount: 2500,
    netProfit: 32500,
    status: 'SUCCESS',
  },
  {
    id: 'AMR-0841',
    time: '20:12 WIB',
    customerName: 'Budi Santoso & Maya',
    frameName: 'Madiun Chronicle (4 Slots)',
    copies: 4,
    paymentMethod: 'QRIS Dinamis',
    grossAmount: 50000,
    hppAmount: 5000,
    netProfit: 45000,
    status: 'SUCCESS',
  },
  {
    id: 'AMR-0840',
    time: '19:35 WIB',
    customerName: 'Dimas Pratama',
    frameName: 'Heritage Classic (3 Slots)',
    copies: 2,
    paymentMethod: 'QRIS Dinamis',
    grossAmount: 35000,
    hppAmount: 2500,
    netProfit: 32500,
    status: 'SUCCESS',
  },
  {
    id: 'AMR-0839',
    time: '18:50 WIB',
    customerName: 'Siti Nurhaliza & Gank',
    frameName: 'Vintage Street (2 Strips)',
    copies: 2,
    paymentMethod: 'Voucher Promosi',
    grossAmount: 35000,
    hppAmount: 2500,
    netProfit: 32500,
    status: 'SUCCESS',
  },
  {
    id: 'AMR-0838',
    time: '18:15 WIB',
    customerName: 'Rian & Jessica',
    frameName: 'Madiun Chronicle (4 Slots)',
    copies: 2,
    paymentMethod: 'QRIS Dinamis',
    grossAmount: 35000,
    hppAmount: 2500,
    netProfit: 32500,
    status: 'SUCCESS',
  },
  {
    id: 'AMR-0837',
    time: '17:40 WIB',
    customerName: 'Keluraga Hendra (4 Org)',
    frameName: 'Heritage Classic (3 Slots)',
    copies: 4,
    paymentMethod: 'Kasir Tunai',
    grossAmount: 50000,
    hppAmount: 5000,
    netProfit: 45000,
    status: 'SUCCESS',
  },
  {
    id: 'AMR-0836',
    time: '17:05 WIB',
    customerName: 'Alif & Nadya',
    frameName: 'Madiun Chronicle (4 Slots)',
    copies: 2,
    paymentMethod: 'QRIS Dinamis',
    grossAmount: 35000,
    hppAmount: 2500,
    netProfit: 32500,
    status: 'SUCCESS',
  },
  {
    id: 'AMR-0835',
    time: '16:20 WIB',
    customerName: 'Citra Kirana',
    frameName: 'Vintage Street (2 Strips)',
    copies: 2,
    paymentMethod: 'QRIS Dinamis',
    grossAmount: 35000,
    hppAmount: 2500,
    netProfit: 32500,
    status: 'SUCCESS',
  },
];

export const OverviewTab: React.FC<OverviewTabProps> = ({
  paperRemaining,
  totalSessionsToday,
  grossRevenueToday,
  netRevenueToday,
  onRefresh,
  onNavigateTab,
}) => {
  const {
    isDark,
    cardClass,
    subCardClass,
    textHeadingClass,
    textMutedClass,
    accentTextClass,
  } = useAdminTheme();

  // State
  const [selectedRange, setSelectedRange] = useState<DateRangeFilter>('today');
  const [chartMode, setChartMode] = useState<ChartViewMode>('sessions');
  const [hoveredPoint, setHoveredPoint] = useState<number | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [paymentFilter, setPaymentFilter] = useState('ALL');
  const [isPdfModalOpen, setIsPdfModalOpen] = useState(false);

  // Capital Expenditure & ROI Settings (Modal Awal Bilik Mesin)
  const capexTarget = 45000000; // Rp 45.000.000 (Mesin, Kamera, Printer, PC, Booth)
  const accumulatedProfit = 28350000; // Akumulasi profit terkumpul
  const roiProgressPercent = Number(((accumulatedProfit / capexTarget) * 100).toFixed(1));
  const remainingCapex = capexTarget - accumulatedProfit;
  const estimatedSessionsLeft = Math.ceil(remainingCapex / 32500); // 32.5k avg profit per sesi

  // Indonesian Standard Formatters: Dots for Thousands, Comma for Decimals
  const formatRupiah = (num: number) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      maximumFractionDigits: 0,
    }).format(num);
  };

  const formatNumber = (num: number, decimals = 0) => {
    return new Intl.NumberFormat('id-ID', {
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals,
    }).format(num);
  };

  const formatPercent = (num: number, decimals = 1) => {
    return `${formatNumber(num, decimals)}%`;
  };

  // Dynamic Multiplier based on Date Range
  const rangeMultiplier = useMemo(() => {
    switch (selectedRange) {
      case '7days':
        return 6.4;
      case '30days':
        return 24.8;
      case 'month':
        return 18.2;
      default:
        return 1.0;
    }
  }, [selectedRange]);

  const currentGross = Math.round(grossRevenueToday * rangeMultiplier);
  const currentNet = Math.round(netRevenueToday * rangeMultiplier);
  const currentSessions = Math.round(totalSessionsToday * rangeMultiplier);
  const currentTotalHpp = currentGross - currentNet;
  const paperPercentage = Math.min(100, Math.round((paperRemaining / 100) * 100));

  const dateRangeLabel = useMemo(() => {
    switch (selectedRange) {
      case '7days':
        return '7 Hari Terakhir (01 Okt - 07 Okt 2026)';
      case '30days':
        return '30 Hari Terakhir (September - Oktober 2026)';
      case 'month':
        return 'Bulan Berjalan (Oktober 2026)';
      default:
        return 'Hari Ini (Rabu, 07 Oktober 2026)';
    }
  }, [selectedRange]);

  // Active trend dataset based on selectedRange
  const activeTrendData = useMemo(() => {
    return TREND_DATA_SETS[selectedRange] || TREND_DATA_SETS.today;
  }, [selectedRange]);

  // Filtered transactions for the table
  const filteredTransactions = useMemo(() => {
    return MOCK_TRANSACTIONS.filter((t) => {
      const matchSearch =
        t.customerName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        t.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
        t.frameName.toLowerCase().includes(searchQuery.toLowerCase());
      const matchPayment =
        paymentFilter === 'ALL' || t.paymentMethod.toLowerCase().includes(paymentFilter.toLowerCase());
      return matchSearch && matchPayment;
    });
  }, [searchQuery, paymentFilter]);

  // Chart Max Values for scaling
  const maxChartValue = useMemo(() => {
    if (chartMode === 'revenue') {
      return Math.max(...activeTrendData.map((d) => d.gross)) * 1.15;
    }
    if (chartMode === 'visitors') {
      return Math.max(...activeTrendData.map((d) => d.visitors)) * 1.25;
    }
    return Math.max(...activeTrendData.map((d) => d.sessions)) * 1.25;
  }, [chartMode, activeTrendData]);

  // Chart geometry and calculations for Smooth Line / Area Chart (Taller & Edge-to-Edge)
  const lineChartData = useMemo(() => {
    const svgWidth = 1000;
    const svgHeight = 290;
    const padX = 24; // Minimal padding so data points reach edge-to-edge
    const padTop = 25;
    const padBottom = 42;
    const chartW = svgWidth - padX * 2;
    const chartH = svgHeight - padTop - padBottom;

    const points = activeTrendData.map((item, idx) => {
      const val =
        chartMode === 'revenue'
          ? item.gross
          : chartMode === 'visitors'
          ? item.visitors
          : item.sessions;
      const x = padX + (idx / (activeTrendData.length - 1)) * chartW;
      const y = padTop + chartH - (val / (maxChartValue || 1)) * chartH;
      return { x, y, val, item, idx };
    });

    // Generate smooth cubic bezier spline
    let pathD = '';
    if (points.length > 0) {
      pathD = `M ${points[0].x} ${points[0].y}`;
      for (let i = 0; i < points.length - 1; i++) {
        const p0 = points[i];
        const p1 = points[i + 1];
        const cpX = (p0.x + p1.x) / 2;
        pathD += ` C ${cpX} ${p0.y}, ${cpX} ${p1.y}, ${p1.x} ${p1.y}`;
      }
    }

    const baselineY = padTop + chartH;
    const areaD =
      points.length > 0
        ? `${pathD} L ${points[points.length - 1].x} ${baselineY} L ${points[0].x} ${baselineY} Z`
        : '';

    const strokeColor =
      chartMode === 'revenue'
        ? '#C5832B'
        : chartMode === 'visitors'
        ? '#2E5E41'
        : '#E5C388';

    const glowColor =
      chartMode === 'revenue'
        ? 'rgba(197, 131, 43, 0.45)'
        : chartMode === 'visitors'
        ? 'rgba(46, 94, 65, 0.45)'
        : 'rgba(229, 195, 136, 0.45)';

    return {
      svgWidth,
      svgHeight,
      padX,
      padTop,
      padBottom,
      baselineY,
      chartH,
      points,
      pathD,
      areaD,
      strokeColor,
      glowColor,
    };
  }, [chartMode, maxChartValue, activeTrendData]);

  return (
    <div className="space-y-6">
      {/* ========================================================================= */}
      {/* TOP HEADER & DATE RANGE FILTER BAR                                        */}
      {/* ========================================================================= */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className={`text-2xl font-serif font-black tracking-wide ${textHeadingClass}`}>
            Ikhtisar Finansial & Operasional Studio
          </h2>
          <p className={`text-xs font-mono mt-0.5 ${textMutedClass}`}>
            Live analytics performa penjualan, HPP produksi cetak, ROI bilik, & audit transaksi harian.
          </p>
        </div>

        {/* Toolbar Actions */}
        <div className="flex flex-wrap items-center gap-2.5">
          {/* Date Range Picker Segmented Pills */}
          <div
            className={`flex items-center p-1 rounded-xl border text-xs font-mono transition ${
              isDark ? 'bg-[#181311] border-[#715C47]/50' : 'bg-[#FAF7F2] border-[#D7CEBD]'
            }`}
          >
            {[
              { id: 'today', label: 'Hari Ini' },
              { id: '7days', label: '7 Hari' },
              { id: '30days', label: '30 Hari' },
              { id: 'month', label: 'Bulan Ini' },
            ].map((r) => (
              <button
                key={r.id}
                type="button"
                onClick={() => setSelectedRange(r.id as DateRangeFilter)}
                className={`px-3 py-1.5 rounded-lg font-medium transition cursor-pointer ${
                  selectedRange === r.id
                    ? 'bg-[#552E22] text-[#FBFAF7] font-bold shadow-xs'
                    : 'text-[#9B8C79] hover:text-[#301813] dark:hover:text-[#FAF7F2]'
                }`}
              >
                {r.label}
              </button>
            ))}
          </div>

          {/* Export PDF Button */}
          <button
            type="button"
            onClick={() => setIsPdfModalOpen(true)}
            className="flex items-center gap-2 px-3.5 py-2 text-xs font-mono font-bold rounded-xl bg-[#C5832B] hover:bg-[#B07222] text-[#FAF7F2] shadow-sm transition cursor-pointer active:scale-95"
            title="Cetak & Ekspor Dokumen Laporan Resmi Amerta Studio"
          >
            <FileText className="w-3.5 h-3.5" />
            <span>Export Laporan PDF</span>
          </button>

          {/* Refresh Button */}
          <button
            type="button"
            onClick={onRefresh}
            className={`flex items-center gap-2 px-3 py-2 text-xs font-mono rounded-xl border shadow-xs transition cursor-pointer ${
              isDark
                ? 'bg-[#1A1412] hover:bg-[#301813] text-[#FBFAF7] border-[#715C47]/50'
                : 'bg-[#FFFFFF] hover:bg-[#F5F0E8] text-[#301813] border-[#D7CEBD]'
            }`}
            title="Segarkan Data Real-time"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Refresh</span>
          </button>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* 6 RINGKASAN EKSEKUTIF UTAMA (SUMMARY CARDS)                               */}
      {/* ========================================================================= */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-3.5">
        {/* 1. Omset Kotor */}
        <div className={`p-4 rounded-2xl border relative overflow-hidden transition-all duration-300 hover:-translate-y-1 hover:shadow-xl ${cardClass}`}>
          <div className="flex items-center justify-between">
            <span className={`text-[11px] font-mono uppercase tracking-wider ${textMutedClass}`}>Omset Kotor</span>
            <div className="w-7 h-7 rounded-lg flex items-center justify-center border bg-[#C5832B]/10 border-[#C5832B]/30 text-[#C5832B]">
              <DollarSign className="w-3.5 h-3.5" />
            </div>
          </div>
          <p className={`text-2xl font-serif font-black mt-2.5 tracking-tight ${textHeadingClass}`}>
            {formatRupiah(currentGross)}
          </p>
          <div className="flex items-center gap-1 text-[10px] font-mono text-[#2E5E41] dark:text-[#6EE7B7] mt-1.5 font-bold">
            <ArrowUpRight className="w-3 h-3" />
            <span>+16,8% volume</span>
          </div>
        </div>

        {/* 2. Total HPP (Beban Cetak) */}
        <div className={`p-4 rounded-2xl border relative overflow-hidden transition-all duration-300 hover:-translate-y-1 hover:shadow-xl ${cardClass}`}>
          <div className="flex items-center justify-between">
            <span className={`text-[11px] font-mono uppercase tracking-wider ${textMutedClass}`}>Total HPP (Beban)</span>
            <div className="w-7 h-7 rounded-lg flex items-center justify-center border bg-[#552E22]/10 border-[#552E22]/30 text-[#552E22] dark:text-[#D7CEBD]">
              <Receipt className="w-3.5 h-3.5" />
            </div>
          </div>
          <p className={`text-2xl font-serif font-black mt-2.5 tracking-tight ${textHeadingClass}`}>
            {formatRupiah(currentTotalHpp)}
          </p>
          <p className={`text-[10px] font-mono mt-1.5 ${textMutedClass}`}>
            Rp 2.500 / lbr cetak (Biaya Bahan)
          </p>
        </div>

        {/* 3. Laba Bersih */}
        <div className={`p-4 rounded-2xl border relative overflow-hidden transition-all duration-300 hover:-translate-y-1 hover:shadow-xl ${cardClass}`}>
          <div className="flex items-center justify-between">
            <span className={`text-[11px] font-mono uppercase tracking-wider ${textMutedClass}`}>Laba Bersih</span>
            <div className="w-7 h-7 rounded-lg flex items-center justify-center border bg-[#2E5E41]/10 border-[#2E5E41]/30 text-[#2E5E41] dark:text-[#6EE7B7]">
              <TrendingUp className="w-3.5 h-3.5" />
            </div>
          </div>
          <p className={`text-2xl font-serif font-black mt-2.5 tracking-tight ${textHeadingClass}`}>
            {formatRupiah(currentNet)}
          </p>
          <div className="flex items-center gap-1.5 mt-1.5">
            <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-[#2E5E41]/15 text-[#2E5E41] dark:text-[#6EE7B7] font-bold">
              Margin {formatPercent(92.8, 1)}
            </span>
            <span className={`text-[10px] font-mono ${textMutedClass}`}>Sehat</span>
          </div>
        </div>

        {/* 4. Modal Harus Dibalikan (Capex / Sisa BEP) */}
        <div className={`p-4 rounded-2xl border relative overflow-hidden transition-all duration-300 hover:-translate-y-1 hover:shadow-xl ${cardClass}`}>
          <div className="flex items-center justify-between">
            <span className={`text-[11px] font-mono uppercase tracking-wider ${textMutedClass}`}>Sisa Balik Modal</span>
            <div className="w-7 h-7 rounded-lg flex items-center justify-center border bg-[#C5832B]/10 border-[#C5832B]/30 text-[#C5832B]">
              <Sparkles className="w-3.5 h-3.5" />
            </div>
          </div>
          <p className={`text-2xl font-serif font-black mt-2.5 tracking-tight ${textHeadingClass}`}>
            {formatRupiah(remainingCapex)}
          </p>
          <p className={`text-[10px] font-mono mt-1.5 ${textMutedClass}`}>
            Sisa ~{formatNumber(estimatedSessionsLeft)} sesi ({formatPercent(roiProgressPercent, 1)} BEP)
          </p>
        </div>

        {/* 5. Total Sesi Foto */}
        <div
          onClick={() => onNavigateTab('customers')}
          className={`p-4 rounded-2xl border hover:border-[#9B8C79] cursor-pointer transition-all duration-300 hover:-translate-y-1 hover:shadow-xl relative overflow-hidden ${cardClass}`}
        >
          <div className="flex items-center justify-between">
            <span className={`text-[11px] font-mono uppercase tracking-wider ${textMutedClass}`}>Total Sesi</span>
            <div className="w-7 h-7 rounded-lg flex items-center justify-center border bg-[#715C47]/10 border-[#715C47]/30 text-[#715C47] dark:text-[#D7CEBD]">
              <Users className="w-3.5 h-3.5" />
            </div>
          </div>
          <p className={`text-2xl font-serif font-black mt-2.5 tracking-tight ${textHeadingClass}`}>
            {formatNumber(currentSessions)} Sesi
          </p>
          <p className={`text-[10px] font-mono mt-1.5 ${textMutedClass}`}>
            ~{formatNumber(Math.round(currentSessions * 2.2))} Pengunjung
          </p>
        </div>

        {/* 6. Stok Kertas 4R */}
        <div
          onClick={() => onNavigateTab('hardware')}
          className={`p-4 rounded-2xl border hover:border-[#9B8C79] cursor-pointer transition-all duration-300 hover:-translate-y-1 hover:shadow-xl relative overflow-hidden ${cardClass}`}
        >
          <div className="flex items-center justify-between">
            <span className={`text-[11px] font-mono uppercase tracking-wider ${textMutedClass}`}>Stok Kertas 4R</span>
            <div className="w-7 h-7 rounded-lg flex items-center justify-center border bg-[#715C47]/10 border-[#715C47]/30 text-[#715C47] dark:text-[#D7CEBD]">
              <Layers className="w-3.5 h-3.5" />
            </div>
          </div>
          <p className={`text-2xl font-serif font-black mt-2.5 tracking-tight ${paperRemaining <= 15 ? 'text-amber-500' : textHeadingClass}`}>
            {formatNumber(paperRemaining)} <span className="text-xs font-normal text-[#9B8C79]">/ 100</span>
          </p>
          <div className={`w-full h-1.5 rounded-full mt-2.5 overflow-hidden ${isDark ? 'bg-[#1A1412]' : 'bg-[#E8E3DF]'}`}>
            <div
              className={`h-full transition-all duration-500 rounded-full ${
                paperRemaining <= 15 ? 'bg-amber-500' : isDark ? 'bg-[#C5832B]' : 'bg-[#552E22]'
              }`}
              style={{ width: `${paperPercentage}%` }}
            />
          </div>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* FINANCIAL SECTION: TARGET BALIK MODAL (ROI / BEP) & STRUKTUR HPP FOTO     */}
      {/* ========================================================================= */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Card 1: Target Balik Modal (Break-Even Point) */}
        <div className={`lg:col-span-7 p-5 rounded-2xl border space-y-4 ${cardClass}`}>
          <div className="flex items-start justify-between">
            <div className="flex items-center gap-2.5">
              <div className="p-2 rounded-xl bg-[#552E22]/15 text-[#C5832B] border border-[#C5832B]/30">
                <Sparkles className="w-4 h-4" />
              </div>
              <div>
                <h3 className={`text-base font-serif font-bold ${textHeadingClass}`}>
                  Target Pengembalian Modal (Break-Even Point / BEP)
                </h3>
                <p className={`text-[11px] font-mono ${textMutedClass}`}>
                  Perhitungan balik modal Capex unit bilik foto (Hardware, Booth, Kamera, & Printer).
                </p>
              </div>
            </div>
            <span className="px-2.5 py-1 rounded-full bg-[#183323] border border-[#2E5E41] text-[#A8D5BA] font-mono text-[10px] font-bold">
              ● On Track
            </span>
          </div>

          {/* Progress Bar & Percent */}
          <div className="space-y-2 pt-1">
            <div className="flex items-center justify-between text-xs font-mono">
              <span className={textMutedClass}>Progress Pengembalian Capex:</span>
              <span className="font-bold text-[#C5832B] text-sm">{formatPercent(roiProgressPercent, 1)} Tercapai</span>
            </div>
            <div className="w-full h-3.5 bg-[#29201C] rounded-full overflow-hidden border border-[#483730] p-0.5">
              <div
                className="h-full bg-gradient-to-r from-[#8C5E28] via-[#C5832B] to-[#E5C388] rounded-full transition-all duration-700 shadow-sm"
                style={{ width: `${roiProgressPercent}%` }}
              />
            </div>
          </div>

          {/* Numbers Grid */}
          <div className="grid grid-cols-3 gap-3 pt-2 text-xs font-mono">
            <div className={`p-3 rounded-xl border ${subCardClass}`}>
              <span className={`text-[10px] uppercase block ${textMutedClass}`}>Target Capex Awal</span>
              <span className={`font-bold font-serif text-sm block mt-1 ${textHeadingClass}`}>
                {formatRupiah(capexTarget)}
              </span>
              <span className="text-[9px] text-[#9B8C79] block mt-0.5">Hardware + Bilik Booth</span>
            </div>

            <div className={`p-3 rounded-xl border ${subCardClass}`}>
              <span className={`text-[10px] uppercase block ${textMutedClass}`}>Laba Net Terkumpul</span>
              <span className="font-bold font-serif text-sm block mt-1 text-[#2E5E41] dark:text-[#6EE7B7]">
                {formatRupiah(accumulatedProfit)}
              </span>
              <span className="text-[9px] text-[#2E5E41] dark:text-[#6EE7B7] block mt-0.5 font-bold">63,0% Modal Kembali</span>
            </div>

            <div className={`p-3 rounded-xl border ${subCardClass}`}>
              <span className={`text-[10px] uppercase block ${textMutedClass}`}>Sisa Menuju BEP 100%</span>
              <span className="font-bold font-serif text-sm block mt-1 text-[#C5832B] dark:text-[#E5C388]">
                {formatRupiah(remainingCapex)}
              </span>
              <span className="text-[9px] text-[#9B8C79] block mt-0.5">
                Estimasi ~{formatNumber(estimatedSessionsLeft)} Sesi lagi
              </span>
            </div>
          </div>
        </div>

        {/* Card 2: Struktur HPP per Lembar Foto */}
        <div className={`lg:col-span-5 p-5 rounded-2xl border space-y-3.5 ${cardClass}`}>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg flex items-center justify-center border bg-[#552E22]/10 border-[#552E22]/30 text-[#552E22] dark:text-[#D7CEBD]">
                <Receipt className="w-4 h-4" />
              </div>
              <h3 className={`text-base font-serif font-bold ${textHeadingClass}`}>
                Struktur HPP per Lembar Cetak
              </h3>
            </div>
            <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-[#FAF7F2] dark:bg-[#1A1412] border border-[#D7CEBD] dark:border-[#715C47]/50 font-bold">
              Paket 4R Glossy
            </span>
          </div>

          <div className="space-y-2 text-xs font-mono">
            <div className="flex justify-between items-center py-1 border-b border-[#D7CEBD]/40 dark:border-[#715C47]/30">
              <span className={textMutedClass}>Kertas Foto 4R Premium (10x15cm)</span>
              <span className={`font-bold ${textHeadingClass}`}>Rp 1.200</span>
            </div>
            <div className="flex justify-between items-center py-1 border-b border-[#D7CEBD]/40 dark:border-[#715C47]/30">
              <span className={textMutedClass}>Tinta 6-Warna Epson EcoTank L11050</span>
              <span className={`font-bold ${textHeadingClass}`}>Rp 850</span>
            </div>
            <div className="flex justify-between items-center py-1 border-b border-[#D7CEBD]/40 dark:border-[#715C47]/30">
              <span className={textMutedClass}>Listrik, Depresiasi & Perawatan Bilik</span>
              <span className={`font-bold ${textHeadingClass}`}>Rp 450</span>
            </div>

            {/* Total HPP vs Harga Jual */}
            <div className="flex justify-between items-center pt-1.5 text-xs">
              <span className={`font-bold ${textMutedClass}`}>Total HPP per Foto:</span>
              <span className={`font-bold font-serif text-sm ${textHeadingClass}`}>Rp 2.500</span>
            </div>

            <div className="p-2.5 rounded-xl bg-[#FAF7F2] dark:bg-[#1A1412] border border-[#D7CEBD] dark:border-[#715C47]/60 flex items-center justify-between text-xs">
              <span className="text-[#301813] dark:text-[#FAF7F2] font-bold">Laba Bersih per Sesi (Rp 35k):</span>
              <span className="font-bold font-serif text-sm text-[#2E5E41] dark:text-[#6EE7B7]">
                Rp 32.500 <span className="text-[10px] font-mono text-[#C5832B] font-bold">(92,8%)</span>
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* INTERACTIVE TREND GRAPHIC: GRAFIK GARIS (LINE / AREA SPLINE CHART)        */}
      {/* ========================================================================= */}
      <div className={`p-5 sm:p-6 rounded-2xl border space-y-4 ${cardClass}`}>
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-[#C5832B]" />
              <h3 className={`text-base font-serif font-bold ${textHeadingClass}`}>
                Grafik Tren Aktivitas Sesi Foto & Pengunjung
              </h3>
            </div>
            <p className={`text-xs font-mono mt-0.5 ${textMutedClass}`}>
              Pola distribusi transaksi berdasarkan jam operasional bilik foto (Pukul 10:00 - 21:00 WIB).
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Peak Hour Banner */}
            <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-[#FAF7F2] dark:bg-[#1A1412] border border-[#D7CEBD] dark:border-[#715C47]/50 text-[10px] font-mono text-[#715C47] dark:text-[#D7CEBD]">
              <Clock className="w-3.5 h-3.5 text-[#C5832B]" />
              <span>Jam Sibuk: 15:00 - 18:00 WIB</span>
            </div>

            {/* Chart View Toggle Mode */}
            <div
              className={`flex items-center p-1 rounded-xl border text-xs font-mono ${
                isDark ? 'bg-[#181311] border-[#715C47]/50' : 'bg-[#FAF7F2] border-[#D7CEBD]'
              }`}
            >
              <button
                type="button"
                onClick={() => setChartMode('sessions')}
                className={`px-3 py-1 rounded-lg transition font-medium cursor-pointer ${
                  chartMode === 'sessions'
                    ? 'bg-[#552E22] text-[#FBFAF7] font-bold shadow-xs'
                    : 'text-[#9B8C79] hover:text-[#301813] dark:hover:text-[#FAF7F2]'
                }`}
              >
                Sesi Foto
              </button>
              <button
                type="button"
                onClick={() => setChartMode('revenue')}
                className={`px-3 py-1 rounded-lg transition font-medium cursor-pointer ${
                  chartMode === 'revenue'
                    ? 'bg-[#552E22] text-[#FBFAF7] font-bold shadow-xs'
                    : 'text-[#9B8C79] hover:text-[#301813] dark:hover:text-[#FAF7F2]'
                }`}
              >
                Omset (Rp)
              </button>
              <button
                type="button"
                onClick={() => setChartMode('visitors')}
                className={`px-3 py-1 rounded-lg transition font-medium cursor-pointer ${
                  chartMode === 'visitors'
                    ? 'bg-[#552E22] text-[#FBFAF7] font-bold shadow-xs'
                    : 'text-[#9B8C79] hover:text-[#301813] dark:hover:text-[#FAF7F2]'
                }`}
              >
                Pengunjung
              </button>
            </div>
          </div>
        </div>

        {/* Visual Line / Spline Area Chart (Edge-to-Edge & Taller) */}
        <div className="pt-2 relative">
          {/* Active Hover Floating Tooltip */}
          {hoveredPoint !== null && lineChartData.points[hoveredPoint] && (
            <div
              className="absolute z-30 pointer-events-none transition-all duration-150 transform -translate-x-1/2 -translate-y-full"
              style={{
                left: `${(lineChartData.points[hoveredPoint].x / lineChartData.svgWidth) * 100}%`,
                top: `${(lineChartData.points[hoveredPoint].y / lineChartData.svgHeight) * 100 - 8}%`,
              }}
            >
              <div className="px-3.5 py-2 rounded-xl bg-[#211713]/95 text-[#FAF7F2] border border-[#8C5E28] shadow-2xl text-[11px] font-mono whitespace-nowrap backdrop-blur-md space-y-1">
                <div className="flex items-center justify-between gap-3 border-b border-[#4E3C34] pb-1">
                  <span className="font-bold text-[#E5C388] flex items-center gap-1.5">
                    <Calendar className="w-3 h-3 text-[#C5832B]" />
                    {lineChartData.points[hoveredPoint].item.fullDate}
                  </span>
                  {hoveredPoint >= 5 && hoveredPoint <= 8 && (
                    <span className="text-[9px] px-1.5 py-0.2 rounded-full bg-[#8C5E28]/40 text-[#E5C388] font-bold">
                      PEAK
                    </span>
                  )}
                </div>
                <div className="pt-0.5 space-y-0.5">
                  <p className="text-sm font-serif font-black text-[#FAF7F2]">
                    {chartMode === 'revenue'
                      ? formatRupiah(lineChartData.points[hoveredPoint].item.gross)
                      : chartMode === 'visitors'
                      ? `${formatNumber(lineChartData.points[hoveredPoint].item.visitors)} Pengunjung`
                      : `${formatNumber(lineChartData.points[hoveredPoint].item.sessions)} Sesi Foto`}
                  </p>
                  {chartMode === 'revenue' ? (
                    <p className="text-[10px] text-[#A8D5BA]">
                      Net: {formatRupiah(lineChartData.points[hoveredPoint].item.net)} • HPP: {formatRupiah(lineChartData.points[hoveredPoint].item.gross - lineChartData.points[hoveredPoint].item.net)}
                    </p>
                  ) : (
                    <p className="text-[10px] text-[#D7CEBD]">
                      Omset: {formatRupiah(lineChartData.points[hoveredPoint].item.gross)} • Net: {formatRupiah(lineChartData.points[hoveredPoint].item.net)}
                    </p>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* SVG Line Canvas (preserveAspectRatio="none" fills 100% card width seamlessly) */}
          <div className="w-full relative overflow-visible">
            <svg
              viewBox={`0 0 ${lineChartData.svgWidth} ${lineChartData.svgHeight}`}
              preserveAspectRatio="none"
              className="w-full h-80 sm:h-96 md:h-[360px] overflow-visible"
            >
              <defs>
                {/* Area Gradient */}
                <linearGradient id="areaGradientLine" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor={lineChartData.strokeColor} stopOpacity="0.38" />
                  <stop offset="65%" stopColor={lineChartData.strokeColor} stopOpacity="0.08" />
                  <stop offset="100%" stopColor={lineChartData.strokeColor} stopOpacity="0.0" />
                </linearGradient>

                {/* Line Glow Filter */}
                <filter id="lineGlowFilter" x="-20%" y="-20%" width="140%" height="140%">
                  <feGaussianBlur stdDeviation="3.5" result="blur" />
                  <feMerge>
                    <feMergeNode in="blur" />
                    <feMergeNode in="SourceGraphic" />
                  </feMerge>
                </filter>
              </defs>

              {/* Horizontal Reference Gridlines */}
              {[0, 0.33, 0.66, 1].map((ratio, gIdx) => {
                const yPos = lineChartData.padTop + lineChartData.chartH * (1 - ratio);
                return (
                  <g key={gIdx}>
                    <line
                      x1={lineChartData.padX}
                      y1={yPos}
                      x2={lineChartData.svgWidth - lineChartData.padX}
                      y2={yPos}
                      stroke={isDark ? '#483730' : '#E8E1D5'}
                      strokeDasharray="4 4"
                      strokeWidth="1"
                    />
                    <text
                      x={lineChartData.padX - 6}
                      y={yPos + 3}
                      textAnchor="end"
                      fontSize="9"
                      fontFamily="monospace"
                      fill={isDark ? '#7E6B5A' : '#A39281'}
                    >
                      {chartMode === 'revenue'
                        ? `${formatNumber(Math.round((maxChartValue * ratio) / 1000))}k`
                        : formatNumber(Math.round(maxChartValue * ratio))}
                    </text>
                  </g>
                );
              })}

              {/* Shaded Area Fill Under Curve */}
              {lineChartData.areaD && (
                <path
                  d={lineChartData.areaD}
                  fill="url(#areaGradientLine)"
                  className="transition-all duration-500 ease-out"
                />
              )}

              {/* Vertical Guide Crosshair when Hovered */}
              {hoveredPoint !== null && lineChartData.points[hoveredPoint] && (
                <line
                  x1={lineChartData.points[hoveredPoint].x}
                  y1={lineChartData.padTop}
                  x2={lineChartData.points[hoveredPoint].x}
                  y2={lineChartData.baselineY}
                  stroke={lineChartData.strokeColor}
                  strokeWidth="1.5"
                  strokeDasharray="3 3"
                  className="animate-fadeIn"
                />
              )}

              {/* The Smooth Bezier Line Path */}
              {lineChartData.pathD && (
                <path
                  d={lineChartData.pathD}
                  fill="none"
                  stroke={lineChartData.strokeColor}
                  strokeWidth="3.4"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  filter="url(#lineGlowFilter)"
                  className="transition-all duration-500 ease-out"
                />
              )}

              {/* Data Point Nodes on Line */}
              {lineChartData.points.map((p, idx) => {
                const isHovered = hoveredPoint === idx;
                return (
                  <g key={idx} className="transition-all duration-200">
                    {/* Outer Ring for Hovered Node */}
                    {isHovered && (
                      <circle
                        cx={p.x}
                        cy={p.y}
                        r="11"
                        fill={lineChartData.strokeColor}
                        fillOpacity="0.25"
                        stroke={lineChartData.strokeColor}
                        strokeWidth="1.5"
                        className="animate-ping"
                      />
                    )}

                    {/* Main Dot */}
                    <circle
                      cx={p.x}
                      cy={p.y}
                      r={isHovered ? 6.5 : 4.5}
                      fill={isHovered ? '#FAF7F2' : lineChartData.strokeColor}
                      stroke={isHovered ? lineChartData.strokeColor : '#181311'}
                      strokeWidth={isHovered ? 2.5 : 1.5}
                      className="cursor-pointer transition-all duration-200"
                    />

                    {/* Transparent Hit Area for easy mouse trigger */}
                    <rect
                      x={p.x - 22}
                      y={lineChartData.padTop}
                      width={44}
                      height={lineChartData.chartH + 20}
                      fill="transparent"
                      className="cursor-pointer"
                      onMouseEnter={() => setHoveredPoint(idx)}
                      onMouseLeave={() => setHoveredPoint(null)}
                    />

                    {/* X-Axis Date Label formatted like "Jan 12" (e.g. "Okt 01", "Okt 02") */}
                    <text
                      x={p.x}
                      y={lineChartData.baselineY + 22}
                      textAnchor="middle"
                      fontSize="9.5"
                      fontFamily="monospace"
                      fontWeight={isHovered ? 'bold' : 'normal'}
                      fill={
                        isHovered
                          ? isDark
                            ? '#FAF7F2'
                            : '#552E22'
                          : isDark
                          ? '#9B8C79'
                          : '#715C47'
                      }
                      className="transition-colors select-none"
                    >
                      {p.item.dateLabel}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* TABEL RIWAYAT TRANSAKSI SESI FOTO & AUDIT TERKINI                         */}
      {/* ========================================================================= */}
      <div className={`p-5 sm:p-6 rounded-2xl border space-y-4 ${cardClass}`}>
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h3 className={`text-base font-serif font-bold ${textHeadingClass}`}>
              Riwayat Transaksi Pelanggan & Cetak Terkini
            </h3>
            <p className={`text-xs font-mono mt-0.5 ${textMutedClass}`}>
              Log langsung sesi bilik foto, rincian pembayaran, HPP produksi, dan laba bersih per sesi.
            </p>
          </div>

          {/* Filter & Search Bar */}
          <div className="flex flex-wrap items-center gap-2 text-xs font-mono">
            {/* Search Input */}
            <div className="relative">
              <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-[#9B8C79]" />
              <input
                type="text"
                placeholder="Cari sesi atau pelanggan..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className={`pl-8 pr-3 py-1.5 rounded-xl border text-xs font-mono transition focus:outline-none focus:border-[#C5832B] ${
                  isDark ? 'bg-[#181311] border-[#715C47]/50 text-[#FAF7F2]' : 'bg-white border-[#D7CEBD] text-[#301813]'
                }`}
              />
            </div>

            {/* Payment Filter Dropdown */}
            <select
              value={paymentFilter}
              onChange={(e) => setPaymentFilter(e.target.value)}
              className={`px-3 py-1.5 rounded-xl border text-xs font-mono transition focus:outline-none focus:border-[#C5832B] cursor-pointer ${
                isDark ? 'bg-[#181311] border-[#715C47]/50 text-[#FAF7F2]' : 'bg-white border-[#D7CEBD] text-[#301813]'
              }`}
            >
              <option value="ALL">Semua Pembayaran</option>
              <option value="QRIS">QRIS Dinamis</option>
              <option value="Kasir">Kasir Tunai</option>
              <option value="Voucher">Voucher Promosi</option>
            </select>
          </div>
        </div>

        {/* The Data Table */}
        <div className="overflow-x-auto rounded-xl border border-[#D7CEBD]/60 dark:border-[#715C47]/40">
          <table className="w-full text-xs font-mono text-left">
            <thead
              className={`border-b text-[10px] uppercase font-bold tracking-wider ${
                isDark ? 'bg-[#1A1412] border-[#715C47]/40 text-[#D7CEBD]' : 'bg-[#F5EFE6] border-[#D7CEBD] text-[#552E22]'
              }`}
            >
              <tr>
                <th className="py-3 px-3.5">ID Sesi</th>
                <th className="py-3 px-3">Waktu</th>
                <th className="py-3 px-3">Nama Pelanggan</th>
                <th className="py-3 px-3">Paket & Template</th>
                <th className="py-3 px-3 text-center">Print</th>
                <th className="py-3 px-3">Metode Bayar</th>
                <th className="py-3 px-3 text-right">Omset (Gross)</th>
                <th className="py-3 px-3 text-right">HPP</th>
                <th className="py-3 px-3 text-right">Laba Net</th>
                <th className="py-3 px-3 text-center">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#D7CEBD]/30 dark:divide-[#715C47]/20">
              {filteredTransactions.map((tx, idx) => (
                <tr
                  key={idx}
                  className={`transition hover:bg-black/5 dark:hover:bg-white/5 ${
                    isDark ? 'text-[#FAF7F2]' : 'text-[#301813]'
                  }`}
                >
                  <td className="py-2.5 px-3.5 font-bold font-mono text-[#C5832B]">{tx.id}</td>
                  <td className="py-2.5 px-3 text-[#715C47] dark:text-[#9B8C79]">{tx.time}</td>
                  <td className="py-2.5 px-3 font-medium">{tx.customerName}</td>
                  <td className="py-2.5 px-3 truncate max-w-[150px] text-[#552E22] dark:text-[#E5C388]">{tx.frameName}</td>
                  <td className="py-2.5 px-3 text-center font-bold">{tx.copies}x</td>
                  <td className="py-2.5 px-3 text-[#715C47] dark:text-[#9B8C79]">{tx.paymentMethod}</td>
                  <td className="py-2.5 px-3 text-right font-medium">{formatRupiah(tx.grossAmount)}</td>
                  <td className="py-2.5 px-3 text-right text-[#8C3A27] dark:text-[#E5A595]">{formatRupiah(tx.hppAmount)}</td>
                  <td className="py-2.5 px-3 text-right font-bold text-[#134E28] dark:text-[#5EEAD4]">{formatRupiah(tx.netProfit)}</td>
                  <td className="py-2.5 px-3 text-center">
                    <span className="px-2 py-0.5 rounded-full bg-[#183323] border border-[#2E5E41] text-[#A8D5BA] text-[10px] font-bold">
                      ● Selesai
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* BOTTOM SECTION: METODE BAYAR & TEMPLATE FRAME TERPOPULER                  */}
      {/* ========================================================================= */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Payment Methods Breakdown */}
        <div className={`p-5 rounded-2xl border space-y-4 ${cardClass}`}>
          <div className="flex items-center justify-between">
            <h3 className={`text-sm font-serif font-bold uppercase tracking-wider ${textHeadingClass}`}>
              Distribusi Metode Pembayaran
            </h3>
            <span className={`text-[10px] font-mono ${textMutedClass}`}>Periode {dateRangeLabel.split(' ')[0]}</span>
          </div>

          <div className="space-y-3">
            <div className={`flex items-center justify-between p-3 rounded-xl border ${subCardClass}`}>
              <div className="flex items-center gap-3">
                <QrCode className={`w-4 h-4 ${accentTextClass}`} />
                <div>
                  <p className={`text-xs font-mono font-semibold ${textHeadingClass}`}>QRIS Dinamis</p>
                  <p className={`text-[10px] font-mono ${textMutedClass}`}>36 Transaksi (85,7%)</p>
                </div>
              </div>
              <span className={`text-xs font-mono font-bold ${textHeadingClass}`}>
                {formatRupiah(Math.round(1260000 * rangeMultiplier))}
              </span>
            </div>

            <div className={`flex items-center justify-between p-3 rounded-xl border ${subCardClass}`}>
              <div className="flex items-center gap-3">
                <Ticket className={`w-4 h-4 ${accentTextClass}`} />
                <div>
                  <p className={`text-xs font-mono font-semibold ${textHeadingClass}`}>Voucher Promosi</p>
                  <p className={`text-[10px] font-mono ${textMutedClass}`}>4 Transaksi (9,5%)</p>
                </div>
              </div>
              <span className={`text-xs font-mono font-bold ${textHeadingClass}`}>
                {formatRupiah(Math.round(140000 * rangeMultiplier))}
              </span>
            </div>

            <div className={`flex items-center justify-between p-3 rounded-xl border ${subCardClass}`}>
              <div className="flex items-center gap-3">
                <CreditCard className={`w-4 h-4 ${accentTextClass}`} />
                <div>
                  <p className={`text-xs font-mono font-semibold ${textHeadingClass}`}>Kasir Tunai / Manual Pass</p>
                  <p className={`text-[10px] font-mono ${textMutedClass}`}>2 Transaksi (4,8%)</p>
                </div>
              </div>
              <span className={`text-xs font-mono font-bold ${textHeadingClass}`}>
                {formatRupiah(Math.round(70000 * rangeMultiplier))}
              </span>
            </div>
          </div>
        </div>

        {/* Favorite Frame Templates */}
        <div className={`p-5 rounded-2xl border space-y-4 ${cardClass}`}>
          <div className="flex items-center justify-between">
            <h3 className={`text-sm font-serif font-bold uppercase tracking-wider ${textHeadingClass}`}>
              Template Frame Terpopuler
            </h3>
            <span className={`text-[10px] font-mono ${textMutedClass}`}>Most Chosen Designs</span>
          </div>

          <div className="space-y-3">
            {[
              { name: 'Madiun Chronicle (4 Slots)', count: Math.round(24 * rangeMultiplier), percent: 57 },
              { name: 'Heritage Classic (3 Slots)', count: Math.round(12 * rangeMultiplier), percent: 28 },
              { name: 'Vintage Street (2 Strips)', count: Math.round(6 * rangeMultiplier), percent: 15 },
            ].map((f, idx) => (
              <div key={idx} className={`p-3 rounded-xl border space-y-1.5 ${subCardClass}`}>
                <div className="flex justify-between text-xs font-mono">
                  <span className={`font-medium truncate ${textHeadingClass}`}>{f.name}</span>
                  <span className={`font-bold ${textMutedClass}`}>{f.count} kali ({f.percent}%)</span>
                </div>
                <div className={`w-full h-1.5 rounded-full overflow-hidden ${isDark ? 'bg-[#1F1917]' : 'bg-[#E8E3DF]'}`}>
                  <div
                    className={`h-full rounded-full ${isDark ? 'bg-[#D7CEBD]' : 'bg-[#552E22]'}`}
                    style={{ width: `${f.percent}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* MODAL PRINTABLE PDF LAPORAN AUDIT DENGAN WATERMARK BESAR AMERTA STUDIO    */}
      {/* ========================================================================= */}
      <ReportPdfModal
        isOpen={isPdfModalOpen}
        onClose={() => setIsPdfModalOpen(false)}
        dateRangeLabel={dateRangeLabel}
        grossRevenue={currentGross}
        netRevenue={currentNet}
        totalHpp={currentTotalHpp}
        totalSessions={currentSessions}
        paperUsed={Math.round(currentSessions * 1.5)}
        paperRemaining={paperRemaining}
        transactions={MOCK_TRANSACTIONS}
      />
    </div>
  );
};
