import React, { useState, useEffect } from 'react';
import {
  RotateCw,
  CheckCircle,
  Layers
} from 'lucide-react';
import { useAdminTheme } from '../AdminThemeContext';
import { fetchSessions } from '../../../services/api';
import { extractBackendMessage } from '../../../stores/useModalStore';

export interface PrintLogRecord {
  id: string;
  sessionId: string;
  customerName: string;
  frameName: string;
  paperType: string;
  copies: number;
  status: 'SUCCESS' | 'PROCESSING' | 'FAILED';
  timestamp: string;
  previewUrl: string;
}

const INITIAL_PRINT_LOGS: PrintLogRecord[] = [
  {
    id: 'PRN-9942',
    sessionId: 'SESS-0842',
    customerName: 'Anisa Rahmawati',
    frameName: 'Madiun Chronicle (4 Slots)',
    paperType: '4R Glossy Borderless (10x15cm)',
    copies: 2,
    status: 'SUCCESS',
    timestamp: '2026-10-06 01:46 WIB',
    previewUrl: '/assets/FramePhoto/Frame1.png'
  },
  {
    id: 'PRN-9941',
    sessionId: 'SESS-0841',
    customerName: 'Budi Santoso & Maya',
    frameName: 'Madiun Chronicle (4 Slots)',
    paperType: '4R Glossy Borderless (10x15cm)',
    copies: 4,
    status: 'SUCCESS',
    timestamp: '2026-10-06 01:21 WIB',
    previewUrl: '/assets/FramePhoto/Frame1.png'
  },
  {
    id: 'PRN-9940',
    sessionId: 'SESS-0840',
    customerName: 'Dimas Pratama',
    frameName: 'Heritage Classic (3 Slots)',
    paperType: '4R Glossy Borderless (10x15cm)',
    copies: 2,
    status: 'SUCCESS',
    timestamp: '2026-10-06 00:56 WIB',
    previewUrl: '/assets/FramePhoto/Frame1.png'
  },
  {
    id: 'PRN-9939',
    sessionId: 'SESS-0839',
    customerName: 'Siti Nurhaliza',
    frameName: 'Vintage Street (2 Strips)',
    paperType: 'A4 Photo Paper (Cut 2 Strips)',
    copies: 2,
    status: 'SUCCESS',
    timestamp: '2026-10-06 00:31 WIB',
    previewUrl: '/assets/FramePhoto/Frame1.png'
  },
  {
    id: 'PRN-9938',
    sessionId: 'SESS-0838',
    customerName: 'Rian & Clarissa',
    frameName: 'Madiun Chronicle (4 Slots)',
    paperType: '4R Glossy Borderless (10x15cm)',
    copies: 2,
    status: 'SUCCESS',
    timestamp: '2026-10-05 23:51 WIB',
    previewUrl: '/assets/FramePhoto/Frame1.png'
  },
];

interface PrintHistoryTabProps {
  paperRemaining: number;
  onReprint: (jobId: string) => Promise<void>;
  isLoading: boolean;
}

export const PrintHistoryTab: React.FC<PrintHistoryTabProps> = ({
  paperRemaining,
  onReprint,
  isLoading,
}) => {
  const { isDark, cardClass, subCardClass, textHeadingClass, textMutedClass, accentTextClass } = useAdminTheme();
  const [logs, setLogs] = useState<PrintLogRecord[]>(INITIAL_PRINT_LOGS);
  const [reprintMessage, setReprintMessage] = useState<string | null>(null);

  useEffect(() => {
    let isMounted = true;
    const loadPrintHistory = async () => {
      try {
        const sessions = await fetchSessions(50);
        if (isMounted && sessions && sessions.length > 0) {
          const mapped: PrintLogRecord[] = sessions.map((s, idx) => ({
            id: `PRN-${9900 + idx}`,
            sessionId: `SESS-${s.id.slice(0, 4).toUpperCase()}`,
            customerName: s.customerName || 'Pelanggan Walk-In',
            frameName: s.frameName || 'Madiun Chronicle (4 Slots)',
            paperType: '4R Glossy Borderless (10x15cm)',
            copies: s.copies || 2,
            status: s.status === 'completed' ? 'SUCCESS' : 'PROCESSING',
            timestamp: new Date(s.startedAt).toLocaleString('id-ID', { dateStyle: 'medium', timeStyle: 'short' }),
            previewUrl: s.photoUrl || '/assets/FramePhoto/Frame1.png'
          }));
          if (mapped.length > 0) {
            setLogs(mapped);
          }
        }
      } catch (err) {
        console.warn('Backend print history fallback to cache:', err);
      }
    };
    loadPrintHistory();
    return () => { isMounted = false; };
  }, []);

  const handleTriggerReprint = async (job: PrintLogRecord) => {
    try {
      setReprintMessage(`Mengirim perintah cetak ulang untuk ${job.customerName} (${job.copies} lembar)...`);
      await onReprint(job.id);
      setReprintMessage(`✓ Cetak ulang ${job.id} berhasil dikirim ke spooler Epson L11050!`);
      setTimeout(() => setReprintMessage(null), 5000);
    } catch (err: any) {
      const msg = extractBackendMessage(err, 'Gagal mengirim perintah cetak ulang ke printer backend');
      setReprintMessage(`⚠️ Gagal: ${msg}`);
      setTimeout(() => setReprintMessage(null), 6000);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header & Status */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className={`text-xl font-serif font-bold tracking-wide ${textHeadingClass}`}>
            Riwayat Cetak & Spooler Cetakan
          </h2>
          <p className={`text-xs font-mono mt-0.5 ${textMutedClass}`}>
            Daftar riwayat cetak foto pada Epson EcoTank L11050 dan aksi cetak ulang (reprint) instan
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className={`px-3.5 py-2 rounded border flex items-center gap-2 text-xs font-mono ${cardClass}`}>
            <Layers className={`w-3.5 h-3.5 ${accentTextClass}`} />
            <span>Sisa Kertas: <strong className={paperRemaining <= 15 ? 'text-amber-500' : textHeadingClass}>{paperRemaining} lembar</strong></span>
          </div>
        </div>
      </div>

      {/* Alert Banner */}
      {reprintMessage && (
        <div className={`p-3.5 rounded border text-xs font-mono flex items-center justify-between shadow-xs ${subCardClass}`}>
          <span>{reprintMessage}</span>
          <button 
            onClick={() => setReprintMessage(null)}
            className={`text-[10px] underline hover:opacity-80 ${textMutedClass}`}
          >
            Tutup
          </button>
        </div>
      )}

      {/* Print Jobs Table */}
      <div className={`rounded-lg border overflow-hidden ${cardClass}`}>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs font-mono">
            <thead className={`uppercase tracking-wider border-b ${
              isDark ? 'bg-[#1A1412] text-[#9B8C79] border-[#715C47]/40' : 'bg-[#F5F0E8] text-[#715C47] border-[#D7CEBD]'
            }`}>
              <tr>
                <th className="py-3.5 px-4">Job ID</th>
                <th className="py-3.5 px-4">Pelanggan</th>
                <th className="py-3.5 px-4">Template Frame</th>
                <th className="py-3.5 px-4">Media Kertas</th>
                <th className="py-3.5 px-4 text-center">Jumlah Copy</th>
                <th className="py-3.5 px-4">Waktu Cetak</th>
                <th className="py-3.5 px-4 text-center">Status Spooler</th>
                <th className="py-3.5 px-4 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className={`divide-y ${isDark ? 'divide-[#715C47]/30 text-[#FBFAF7]' : 'divide-[#E8E3DF] text-[#301813]'}`}>
              {logs.map((log) => (
                <tr key={log.id} className={`transition ${isDark ? 'hover:bg-[#1A1412]/60' : 'hover:bg-[#FAF7F2]'}`}>
                  <td className={`py-3.5 px-4 font-bold ${accentTextClass}`}>{log.id}</td>
                  <td className={`py-3.5 px-4 font-semibold ${textHeadingClass}`}>{log.customerName}</td>
                  <td className={`py-3.5 px-4 ${textHeadingClass}`}>{log.frameName}</td>
                  <td className={`py-3.5 px-4 text-[11px] ${textMutedClass}`}>{log.paperType}</td>
                  <td className={`py-3.5 px-4 text-center font-bold ${textHeadingClass}`}>
                    {log.copies} Lembar
                  </td>
                  <td className={`py-3.5 px-4 text-[11px] ${textMutedClass}`}>
                    {log.timestamp}
                  </td>
                  <td className="py-3.5 px-4 text-center">
                    <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${
                      isDark ? 'bg-emerald-950/60 text-emerald-400 border-emerald-800/40' : 'bg-emerald-50 text-emerald-700 border-emerald-200'
                    }`}>
                      <CheckCircle className="w-3 h-3" /> Berhasil
                    </span>
                  </td>
                  <td className="py-3.5 px-4 text-right">
                    <button
                      onClick={() => handleTriggerReprint(log)}
                      disabled={isLoading}
                      className="px-3 py-1.5 bg-[#552E22] hover:bg-[#3A1C15] text-[#FBFAF7] text-[11px] font-mono font-bold rounded shadow-xs transition inline-flex items-center gap-1.5"
                    >
                      <RotateCw className="w-3 h-3 text-[#D7CEBD]" />
                      <span>Cetak Ulang</span>
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
