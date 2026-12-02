import React, { useEffect, useRef } from 'react';
import {
  AlertTriangle,
  AlertOctagon,
  CheckCircle2,
  Info,
  HelpCircle,
  X,
  Trash2,
  ChevronDown
} from 'lucide-react';
import { useModalStore } from '../../stores/useModalStore';

export const GlobalModal: React.FC = () => {
  const { modal, closeModal } = useModalStore();
  const [showDetail, setShowDetail] = React.useState(false);
  const confirmBtnRef = useRef<HTMLButtonElement>(null);

  // Auto focus confirm button when opened
  useEffect(() => {
    if (modal.isOpen) {
      setShowDetail(false);
      setTimeout(() => {
        confirmBtnRef.current?.focus();
      }, 50);
    }
  }, [modal.isOpen]);

  // Keyboard navigation: Escape to cancel, Enter to confirm
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!modal.isOpen) return;

      if (e.key === 'Escape') {
        e.preventDefault();
        closeModal(false);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [modal.isOpen, closeModal]);

  if (!modal.isOpen) return null;

  const isDestructive = modal.isDestructive || modal.type === 'error';

  // Icon & Theme selection
  const getIconAndColor = () => {
    switch (modal.type) {
      case 'error':
        return {
          icon: <AlertOctagon className="w-6 h-6 text-rose-500" />,
          badgeBg: 'bg-rose-50 dark:bg-rose-950/40 border-rose-200 dark:border-rose-900/50',
          confirmBtnBg: 'bg-rose-600 hover:bg-rose-700 text-white shadow-rose-600/20',
          titleColor: 'text-rose-900 dark:text-rose-300'
        };
      case 'warning':
        return {
          icon: modal.isDestructive ? <Trash2 className="w-6 h-6 text-amber-600 dark:text-amber-500" /> : <AlertTriangle className="w-6 h-6 text-amber-600 dark:text-amber-500" />,
          badgeBg: 'bg-amber-50 dark:bg-amber-950/40 border-amber-200 dark:border-amber-900/50',
          confirmBtnBg: modal.isDestructive ? 'bg-rose-600 hover:bg-rose-700 text-white shadow-rose-600/20' : 'bg-amber-600 hover:bg-amber-700 text-white shadow-amber-600/20',
          titleColor: 'text-amber-950 dark:text-amber-300'
        };
      case 'success':
        return {
          icon: <CheckCircle2 className="w-6 h-6 text-emerald-600 dark:text-emerald-400" />,
          badgeBg: 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-200 dark:border-emerald-900/50',
          confirmBtnBg: 'bg-emerald-600 hover:bg-emerald-700 text-white shadow-emerald-600/20',
          titleColor: 'text-emerald-950 dark:text-emerald-300'
        };
      case 'confirm':
        return {
          icon: <HelpCircle className="w-6 h-6 text-[#552E22] dark:text-[#C5832B]" />,
          badgeBg: 'bg-[#FAF7F2] dark:bg-[#322622] border-[#D7CEBD] dark:border-[#715C47]/50',
          confirmBtnBg: modal.isDestructive ? 'bg-rose-600 hover:bg-rose-700 text-white' : 'bg-[#552E22] hover:bg-[#3D1E16] dark:bg-[#C5832B] dark:hover:bg-[#A96D20] text-white',
          titleColor: 'text-[#301813] dark:text-[#FAF7F2]'
        };
      case 'alert':
      default:
        return {
          icon: <Info className="w-6 h-6 text-[#552E22] dark:text-[#C5832B]" />,
          badgeBg: 'bg-[#FAF7F2] dark:bg-[#322622] border-[#D7CEBD] dark:border-[#715C47]/50',
          confirmBtnBg: 'bg-[#552E22] hover:bg-[#3D1E16] dark:bg-[#C5832B] dark:hover:bg-[#A96D20] text-white',
          titleColor: 'text-[#301813] dark:text-[#FAF7F2]'
        };
    }
  };

  const theme = getIconAndColor();

  return (
    <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4 sm:p-6 overflow-y-auto">
      {/* Backdrop with blur & smooth fade */}
      <div
        onClick={() => closeModal(false)}
        className="fixed inset-0 bg-black/65 backdrop-blur-sm transition-opacity animate-fadeIn"
      />

      {/* Modal Dialog Card */}
      <div
        role="dialog"
        aria-modal="true"
        className="relative w-full max-w-md bg-[#FAF7F2] dark:bg-[#201917] rounded-2xl border-2 border-[#D7CEBD] dark:border-[#42332D] shadow-2xl overflow-hidden z-10 transition-all transform animate-scaleUp text-[#301813] dark:text-[#FAF7F2]"
      >
        {/* Subtle decorative top bar */}
        <div className={`h-1.5 w-full ${isDestructive ? 'bg-rose-500' : 'bg-gradient-to-r from-[#552E22] via-[#C5832B] to-[#552E22]'}`} />

        <div className="p-5 sm:p-6 space-y-4">
          {/* Header Row: Icon, Title & Close Button */}
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className={`p-2.5 rounded-xl border ${theme.badgeBg} shrink-0`}>
                {theme.icon}
              </div>
              <div>
                <h3 className={`text-lg sm:text-xl font-serif font-bold tracking-tight ${theme.titleColor}`}>
                  {modal.title || (modal.type === 'confirm' ? 'Konfirmasi Tindakan' : modal.type === 'error' ? 'Kesalahan Sistem' : 'Pemberitahuan')}
                </h3>
                <span className="text-[11px] font-mono uppercase tracking-wider text-[#715C47] dark:text-[#A89886]">
                  Amerta Studio Booth
                </span>
              </div>
            </div>

            <button
              onClick={() => closeModal(false)}
              className="p-1.5 rounded-lg text-[#715C47] hover:text-[#301813] dark:text-[#A89886] dark:hover:text-[#FAF7F2] hover:bg-[#EFE7D8] dark:hover:bg-[#2E2421] transition cursor-pointer"
              title="Tutup dialog"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Body Message */}
          <div className="text-sm font-sans text-[#4A3B32] dark:text-[#D7CEBD] leading-relaxed whitespace-pre-wrap">
            {modal.message}
          </div>

          {/* Technical Detail / Backend Error Stack (Collapsible) */}
          {modal.detail && (
            <div className="mt-2 pt-2 border-t border-[#D7CEBD]/60 dark:border-[#3A2D28]">
              <button
                type="button"
                onClick={() => setShowDetail(!showDetail)}
                className="flex items-center gap-1.5 text-xs font-mono text-[#715C47] dark:text-[#A89886] hover:text-[#301813] dark:hover:text-[#FAF7F2] transition cursor-pointer"
              >
                <span>{showDetail ? 'Sembunyikan Detail Teknis' : 'Lihat Detail Pesan Backend'}</span>
                <ChevronDown className={`w-3.5 h-3.5 transition-transform ${showDetail ? 'rotate-180' : ''}`} />
              </button>

              {showDetail && (
                <div className="mt-2 p-2.5 rounded-lg bg-[#F0EAE1] dark:bg-[#181210] border border-[#D7CEBD] dark:border-[#382B26] text-[11px] font-mono text-rose-700 dark:text-rose-400 break-all max-h-36 overflow-y-auto select-text">
                  {modal.detail}
                </div>
              )}
            </div>
          )}

          {/* Actions Button Strip */}
          <div className="pt-2 flex items-center justify-end gap-2.5">
            {modal.cancelText && (
              <button
                type="button"
                onClick={() => closeModal(false)}
                className="px-4 py-2.5 rounded-xl border border-[#D7CEBD] dark:border-[#4A3B35] bg-transparent hover:bg-[#EFE7D8] dark:hover:bg-[#2C211D] text-xs font-mono font-bold text-[#715C47] dark:text-[#D7CEBD] transition cursor-pointer"
              >
                {modal.cancelText}
              </button>
            )}

            <button
              ref={confirmBtnRef}
              type="button"
              onClick={() => closeModal(true)}
              className={`px-5 py-2.5 rounded-xl text-xs font-mono font-bold shadow-md transition cursor-pointer active:scale-95 ${theme.confirmBtnBg}`}
            >
              {modal.confirmText || 'OK'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
