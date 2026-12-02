import { create } from 'zustand';

export type ModalType = 'confirm' | 'alert' | 'success' | 'error' | 'warning' | 'info';

export interface ModalOptions {
  title?: string;
  message: string;
  detail?: string;
  type?: ModalType;
  confirmText?: string;
  cancelText?: string;
  isDestructive?: boolean;
}

interface ModalState extends ModalOptions {
  isOpen: boolean;
  resolvePromise?: (value: boolean) => void;
}

interface ModalStore {
  modal: ModalState;
  confirm: (options: ModalOptions) => Promise<boolean>;
  alert: (options: ModalOptions | string) => Promise<boolean>;
  showSuccess: (message: string, title?: string) => Promise<boolean>;
  showError: (message: string, detail?: string, title?: string) => Promise<boolean>;
  closeModal: (confirmed?: boolean) => void;
}

export const useModalStore = create<ModalStore>((set, get) => ({
  modal: {
    isOpen: false,
    message: '',
    type: 'confirm',
  },

  confirm: (options: ModalOptions) => {
    return new Promise<boolean>((resolve) => {
      set({
        modal: {
          ...options,
          isOpen: true,
          type: options.type || (options.isDestructive ? 'warning' : 'confirm'),
          confirmText: options.confirmText || (options.isDestructive ? 'Hapus' : 'Ya, Lanjutkan'),
          cancelText: options.cancelText || 'Batal',
          resolvePromise: resolve,
        },
      });
    });
  },

  alert: (options: ModalOptions | string) => {
    const opts: ModalOptions = typeof options === 'string' ? { message: options } : options;
    return new Promise<boolean>((resolve) => {
      set({
        modal: {
          ...opts,
          isOpen: true,
          type: opts.type || 'alert',
          confirmText: opts.confirmText || 'Mengerti',
          cancelText: undefined, // No cancel for simple alerts
          resolvePromise: resolve,
        },
      });
    });
  },

  showSuccess: (message: string, title = 'Berhasil') => {
    return get().alert({
      title,
      message,
      type: 'success',
      confirmText: 'Selesai',
    });
  },

  showError: (message: string, detail?: string, title = 'Terjadi Kendala') => {
    return get().alert({
      title,
      message,
      detail,
      type: 'error',
      confirmText: 'Tutup',
    });
  },

  closeModal: (confirmed = false) => {
    const { resolvePromise } = get().modal;
    if (resolvePromise) {
      resolvePromise(confirmed);
    }
    set((state) => ({
      modal: {
        ...state.modal,
        isOpen: false,
        resolvePromise: undefined,
      },
    }));
  },
}));

/**
 * Ekstraktor pesan error backend Windows terpadu.
 * Memastikan pesan error yang tampil di UI berasal dari respon backend nyata,
 * bukan pesan hardcode lokal.
 */
export function extractBackendMessage(error: any, fallback = 'Terjadi kesalahan sistem.'): string {
  if (!error) return fallback;
  if (typeof error === 'string') return error;

  // 1. Respon Axios / HTTP dari .NET Controller
  if (error.response?.data) {
    const data = error.response.data;
    if (typeof data === 'string' && data.trim()) return data;
    if (data.message && typeof data.message === 'string') return data.message;
    if (data.error && typeof data.error === 'string') return data.error;
    if (data.title && typeof data.title === 'string') return data.title; // ASP.NET ModelState problem details
  }

  // 2. Properti error langsung
  if (error.message && typeof error.message === 'string') {
    return error.message;
  }

  return fallback;
}
