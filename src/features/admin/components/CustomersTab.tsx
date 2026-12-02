import React, { useState, useEffect } from 'react';
import {
  Search,
  Download,
  Phone,
  Mail,
  CheckCircle2,
  Filter,
  RefreshCw
} from 'lucide-react';
import { useAdminTheme } from '../AdminThemeContext';
import { fetchSessions } from '../../../services/api';

export interface CustomerRecord {
  id: string;
  name: string;
  phone: string;
  email: string;
  packageName: string;
  frameName: string;
  amount: number;
  paymentMethod: string;
  timestamp: string;
  photoUrl: string;
}

const INITIAL_CUSTOMERS: CustomerRecord[] = [
  {
    id: 'CUST-0842',
    name: 'Anisa Rahmawati',
    phone: '081234567890',
    email: 'anisa.rahma@gmail.com',
    packageName: 'Edisi Hari Ini (2 Cetakan)',
    frameName: 'Madiun Chronicle (4 Slots)',
    amount: 35000,
    paymentMethod: 'QRIS',
    timestamp: '2026-10-06 01:45 WIB',
    photoUrl: '/assets/FramePhoto/Frame1.png'
  },
  {
    id: 'CUST-0841',
    name: 'Budi Santoso & Maya',
    phone: '085712348899',
    email: 'budisantoso99@yahoo.com',
    packageName: 'Heritage Edition (4 Cetakan)',
    frameName: 'Madiun Chronicle (4 Slots)',
    amount: 50000,
    paymentMethod: 'QRIS',
    timestamp: '2026-10-06 01:20 WIB',
    photoUrl: '/assets/FramePhoto/Frame1.png'
  },
  {
    id: 'CUST-0840',
    name: 'Dimas Pratama',
    phone: '087899887766',
    email: 'dimas.pratama@outlook.com',
    packageName: 'Edisi Hari Ini (2 Cetakan)',
    frameName: 'Heritage Classic (3 Slots)',
    amount: 35000,
    paymentMethod: 'QRIS',
    timestamp: '2026-10-06 00:55 WIB',
    photoUrl: '/assets/FramePhoto/Frame1.png'
  },
  {
    id: 'CUST-0839',
    name: 'Siti Nurhaliza',
    phone: '082155667788',
    email: 'siti.nur@gmail.com',
    packageName: 'Promo Heritage (2 Cetakan)',
    frameName: 'Vintage Street (2 Strips)',
    amount: 25000,
    paymentMethod: 'Voucher',
    timestamp: '2026-10-06 00:30 WIB',
    photoUrl: '/assets/FramePhoto/Frame1.png'
  },
  {
    id: 'CUST-0838',
    name: 'Rian & Clarissa',
    phone: '081399881122',
    email: 'rian.clarissa@gmail.com',
    packageName: 'Edisi Hari Ini (2 Cetakan)',
    frameName: 'Madiun Chronicle (4 Slots)',
    amount: 35000,
    paymentMethod: 'QRIS',
    timestamp: '2026-10-05 23:50 WIB',
    photoUrl: '/assets/FramePhoto/Frame1.png'
  },
];

export const CustomersTab: React.FC = () => {
  const { isDark, cardClass, textHeadingClass, textMutedClass, accentTextClass, inputClass } = useAdminTheme();
  const [customers, setCustomers] = useState<CustomerRecord[]>(INITIAL_CUSTOMERS);
  const [isLoading, setIsLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterPackage, setFilterPackage] = useState('ALL');

  const loadBackendCustomers = async () => {
    try {
      setIsLoading(true);
      const sessions = await fetchSessions(50);
      if (sessions && sessions.length > 0) {
        const mapped: CustomerRecord[] = sessions
          .filter((s) => Boolean(s.customerName))
          .map((s, idx) => ({
            id: `CUST-${s.id.slice(0, 4).toUpperCase()}`,
            name: s.customerName || `Pelanggan #${idx + 1}`,
            phone: s.customerPhone || '-',
            email: s.customerEmail || '-',
            packageName: s.packageName,
            frameName: s.frameName || 'Madiun Chronicle (4 Slots)',
            amount: s.amount || 35000,
            paymentMethod: s.paymentMethod || 'QRIS',
            timestamp: new Date(s.startedAt).toLocaleString('id-ID', { dateStyle: 'medium', timeStyle: 'short' }),
            photoUrl: s.photoUrl || '/assets/FramePhoto/Frame1.png'
          }));
        if (mapped.length > 0) {
          setCustomers(mapped);
        }
      }
    } catch (err) {
      console.warn('Backend customers load fallback to cache:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadBackendCustomers();
  }, []);

  const filteredCustomers = customers.filter(c => {
    const matchesSearch = 
      c.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.phone.includes(searchQuery) ||
      c.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.id.toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesPackage = filterPackage === 'ALL' || c.packageName.includes(filterPackage);

    return matchesSearch && matchesPackage;
  });

  const handleExportCSV = () => {
    const headers = ['ID', 'Nama', 'No Telepon', 'Email', 'Paket', 'Frame', 'Total Bayar', 'Metode', 'Waktu'];
    const rows = filteredCustomers.map(c => [
      c.id,
      `"${c.name}"`,
      `"${c.phone}"`,
      `"${c.email}"`,
      `"${c.packageName}"`,
      `"${c.frameName}"`,
      c.amount,
      c.paymentMethod,
      `"${c.timestamp}"`
    ]);

    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map(e => e.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `Amerta_Customers_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const formatRupiah = (num: number) => {
    return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(num);
  };

  return (
    <div className="space-y-6">
      {/* Header & Export */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className={`text-xl font-serif font-bold tracking-wide ${textHeadingClass}`}>
            Data Pelanggan & Sesi Foto
          </h2>
          <p className={`text-xs font-mono mt-0.5 ${textMutedClass}`}>
            Daftar lengkap identitas customer, kontak WhatsApp, paket foto, dan riwayat transaksi
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={loadBackendCustomers}
            disabled={isLoading}
            className={`flex items-center gap-1.5 px-3 py-2 text-xs font-mono font-bold rounded border transition cursor-pointer ${
              isDark ? 'bg-[#2A201C] text-[#FAF7F2] border-[#715C47]' : 'bg-[#FAF7F2] text-[#301813] border-[#D7CEBD]'
            }`}
            title="Muat data terbaru dari backend database"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin' : ''}`} />
            <span>Segarkan</span>
          </button>

          <button
            onClick={handleExportCSV}
            className="flex items-center gap-2 px-4 py-2 bg-[#552E22] hover:bg-[#3A1C15] text-xs font-mono text-[#FBFAF7] font-bold rounded shadow-xs transition cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export Data (CSV / Excel)</span>
          </button>
        </div>
      </div>

      {/* Filter & Search Bar */}
      <div className={`p-4 rounded-lg border flex flex-wrap gap-4 items-center justify-between ${cardClass}`}>
        <div className="relative flex-1 min-w-[260px]">
          <Search className={`w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 ${textMutedClass}`} />
          <input
            type="text"
            placeholder="Cari berdasarkan nama, nomor WhatsApp, email, atau ID..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className={`w-full rounded pl-10 pr-4 py-2 text-xs font-mono transition ${inputClass}`}
          />
        </div>

        <div className="flex items-center gap-2">
          <Filter className={`w-3.5 h-3.5 ${textMutedClass}`} />
          <span className={`text-xs font-mono ${textMutedClass}`}>Filter Paket:</span>
          <select
            value={filterPackage}
            onChange={(e) => setFilterPackage(e.target.value)}
            className={`rounded px-3 py-1.5 text-xs font-mono transition ${inputClass}`}
          >
            <option value="ALL">Semua Paket</option>
            <option value="Edisi Hari Ini">Edisi Hari Ini</option>
            <option value="Heritage Edition">Heritage Edition</option>
            <option value="Promo">Promo / Voucher</option>
          </select>
        </div>
      </div>

      {/* Customer Data Table */}
      <div className={`rounded-lg border overflow-hidden ${cardClass}`}>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs font-mono">
            <thead className={`uppercase tracking-wider border-b ${
              isDark ? 'bg-[#1A1412] text-[#9B8C79] border-[#715C47]/40' : 'bg-[#F5F0E8] text-[#715C47] border-[#D7CEBD]'
            }`}>
              <tr>
                <th className="py-3.5 px-4">ID Sesi</th>
                <th className="py-3.5 px-4">Nama Pelanggan</th>
                <th className="py-3.5 px-4">Kontak (WA & Email)</th>
                <th className="py-3.5 px-4">Paket & Template</th>
                <th className="py-3.5 px-4">Total Bayar</th>
                <th className="py-3.5 px-4">Waktu Transaksi</th>
                <th className="py-3.5 px-4 text-center">Status</th>
              </tr>
            </thead>
            <tbody className={`divide-y ${isDark ? 'divide-[#715C47]/30 text-[#FBFAF7]' : 'divide-[#E8E3DF] text-[#301813]'}`}>
              {filteredCustomers.length === 0 ? (
                <tr>
                  <td colSpan={7} className={`py-8 text-center ${textMutedClass}`}>
                    Tidak ada data pelanggan yang sesuai dengan kriteria pencarian.
                  </td>
                </tr>
              ) : (
                filteredCustomers.map((cust) => (
                  <tr key={cust.id} className={`transition ${isDark ? 'hover:bg-[#1A1412]/60' : 'hover:bg-[#FAF7F2]'}`}>
                    <td className={`py-3.5 px-4 font-bold ${accentTextClass}`}>{cust.id}</td>
                    <td className={`py-3.5 px-4 font-semibold ${textHeadingClass}`}>{cust.name}</td>
                    <td className="py-3.5 px-4 space-y-0.5">
                      <div className={`flex items-center gap-1.5 ${textHeadingClass}`}>
                        <Phone className={`w-3 h-3 ${textMutedClass}`} />
                        <span>{cust.phone}</span>
                      </div>
                      <div className={`flex items-center gap-1.5 text-[11px] ${textMutedClass}`}>
                        <Mail className="w-3 h-3" />
                        <span>{cust.email}</span>
                      </div>
                    </td>
                    <td className="py-3.5 px-4">
                      <p className={`font-semibold ${textHeadingClass}`}>{cust.packageName}</p>
                      <p className={`text-[11px] ${textMutedClass}`}>{cust.frameName}</p>
                    </td>
                    <td className="py-3.5 px-4">
                      <p className={`font-bold ${textHeadingClass}`}>{formatRupiah(cust.amount)}</p>
                      <span className={`text-[10px] ${textMutedClass}`}>{cust.paymentMethod}</span>
                    </td>
                    <td className={`py-3.5 px-4 text-[11px] ${textMutedClass}`}>
                      {cust.timestamp}
                    </td>
                    <td className="py-3.5 px-4 text-center">
                      <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold border ${
                        isDark ? 'bg-emerald-950/60 text-emerald-400 border-emerald-800/40' : 'bg-emerald-50 text-emerald-700 border-emerald-200'
                      }`}>
                        <CheckCircle2 className="w-3 h-3" /> Selesai
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
