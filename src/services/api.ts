import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000';

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

export interface HealthResponse {
  status: string;
  service: string;
  developer: string;
  timestamp: string;
}

export interface CameraStatusResponse {
  connected: boolean;
  cameraName: string;
  mode: string;
}

export interface CameraCaptureResponse {
  success: boolean;
  photoUrl: string;
  capturedAt: string;
  message: string;
}

export interface PrinterStatusResponse {
  connected: boolean;
  printerName: string;
  mode: string;
  paperCount: number;
}

export interface PrintJobResponse {
  success: boolean;
  jobId: string;
  printedAt: string;
  message: string;
}

export interface BoothSessionResponse {
  id: string;
  startedAt: string;
  finishedAt: string | null;
  status: string;
  syncStatus: string;
  packageName: string;
  storyTitle: string;
  customerName?: string;
  customerPhone?: string;
  customerEmail?: string;
  amount?: number;
  paymentMethod?: string;
  frameName?: string;
  filterName?: string;
  photoUrl?: string;
  copies?: number;
}

export interface StartSessionPayload {
  packageName: string;
  storyTitle: string;
  customerName?: string;
  customerPhone?: string;
  customerEmail?: string;
  amount?: number;
  paymentMethod?: string;
  frameName?: string;
}

export interface CompleteSessionPayload {
  status?: string;
  filterName?: string;
  photoUrl?: string;
  copies?: number;
  frameName?: string;
}

export interface SessionSummaryResponse {
  totalSessionsToday: number;
  grossRevenueToday: number;
  netRevenueToday: number;
  totalVisitorsToday: number;
  paperRemaining: number;
  recentCustomers: Array<{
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
  }>;
  recentPrints: Array<{
    id: string;
    sessionId: string;
    customerName: string;
    frameName: string;
    paperType: string;
    copies: number;
    status: 'SUCCESS' | 'PROCESSING' | 'FAILED';
    timestamp: string;
    previewUrl: string;
  }>;
  hourlyTrends?: any[];
}

export const fetchHealth = async (): Promise<HealthResponse> => {
  const response = await apiClient.get<HealthResponse>('/api/health');
  return response.data;
};

export const fetchCameraStatus = async (): Promise<CameraStatusResponse> => {
  const response = await apiClient.get<CameraStatusResponse>('/api/camera/status');
  return response.data;
};

export const capturePhoto = async (): Promise<CameraCaptureResponse> => {
  const response = await apiClient.post<CameraCaptureResponse>('/api/camera/capture');
  return response.data;
};

export const fetchPrinterStatus = async (): Promise<PrinterStatusResponse> => {
  const response = await apiClient.get<PrinterStatusResponse>('/api/printer/status');
  return response.data;
};

export const printPhoto = async (photoUrl?: string, copies: number = 1): Promise<PrintJobResponse> => {
  const response = await apiClient.post<PrintJobResponse>('/api/printer/print', { photoUrl, copies });
  return response.data;
};

export const startSession = async (payload: StartSessionPayload | string, storyTitle?: string): Promise<BoothSessionResponse> => {
  const body = typeof payload === 'string'
    ? { packageName: payload, storyTitle: storyTitle || 'Madiun Tempo Doeloe' }
    : payload;
  const response = await apiClient.post<BoothSessionResponse>('/api/session/start', body);
  return response.data;
};

export const completeSession = async (id: string, payload: CompleteSessionPayload | string = 'completed'): Promise<BoothSessionResponse> => {
  const body = typeof payload === 'string' ? { status: payload } : payload;
  const response = await apiClient.post<BoothSessionResponse>(`/api/session/complete/${id}`, body);
  return response.data;
};

export const fetchSessions = async (count: number = 50): Promise<BoothSessionResponse[]> => {
  const response = await apiClient.get<BoothSessionResponse[]>(`/api/session?count=${count}`);
  return response.data;
};

export const fetchSessionSummary = async (): Promise<SessionSummaryResponse> => {
  const response = await apiClient.get<SessionSummaryResponse>('/api/session/summary');
  return response.data;
};

// ==========================================
// BOOTH CONFIG & BACKEND PERSISTENCE
// ==========================================

export interface BackendPresetItem {
  id: string;
  fileName: string;
  title: string;
  sizeBytes: number;
  extension: string;
  lutSize: number;
  url: string;
  uploadedAt: string;
}

export interface BoothConfigPayload {
  frames?: any[];
  filters?: any[];
  branding?: any;
  layoutFlow?: any;
  packages?: any[];
  [key: string]: any;
}

/**
 * Mengambil seluruh konfigurasi booth (filter, frame, branding, alur layar, paket) dari backend Windows.
 */
export const fetchBoothConfig = async (): Promise<BoothConfigPayload | null> => {
  try {
    const response = await apiClient.get<any>('/api/config');
    if (response.data && response.data.initialized !== false) {
      return response.data;
    }
    return null;
  } catch (error) {
    console.warn('[API] Backend Windows belum dapat dihubungi atau offline, beralih ke cache lokal:', error);
    return null;
  }
};

/**
 * Menyimpan seluruh konfigurasi booth ke backend Windows secara permanen.
 */
export const saveBoothConfig = async (config: BoothConfigPayload): Promise<{ success: boolean; message: string }> => {
  const response = await apiClient.post<{ success: boolean; message: string }>('/api/config', config);
  return response.data;
};

/**
 * Menyimpan pembaruan filter & preset khusus ke backend Windows.
 */
export const saveBoothFilters = async (filters: any[]): Promise<{ success: boolean; message: string }> => {
  const response = await apiClient.post<{ success: boolean; message: string }>('/api/config/filters', filters);
  return response.data;
};

/**
 * Mengunggah file LUT (.cube / .png / .xmp) ke backend Windows.
 */
export const uploadPresetLut = async (file: File, title?: string): Promise<{ success: boolean; fileName: string; title: string; url: string; message?: string }> => {
  const formData = new FormData();
  formData.append('file', file);
  if (title) formData.append('title', title);

  const response = await apiClient.post<any>('/api/preset/upload', formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  });
  return response.data;
};

/**
 * Mengambil daftar file preset yang tersimpan di backend Windows.
 */
export const fetchBackendPresets = async (): Promise<BackendPresetItem[]> => {
  try {
    const response = await apiClient.get<BackendPresetItem[]>('/api/preset');
    return response.data || [];
  } catch (error) {
    console.warn('[API] Gagal mengambil daftar preset dari backend Windows:', error);
    return [];
  }
};

/**
 * Mengambil daftar frame dari backend Windows.
 */
export const fetchBoothFrames = async (): Promise<any[] | null> => {
  try {
    const response = await apiClient.get<any>('/api/config/frames');
    if (Array.isArray(response.data)) return response.data;
    if (response.data && Array.isArray(response.data.frames)) return response.data.frames;
    return null;
  } catch (error) {
    console.warn('[API] Gagal mengambil frames dari backend Windows:', error);
    return null;
  }
};

/**
 * Menyimpan pembaruan daftar frame ke backend Windows.
 */
export const saveBoothFrames = async (frames: any[]): Promise<{ success: boolean; message: string }> => {
  const response = await apiClient.post<{ success: boolean; message: string }>('/api/config/frames', frames);
  return response.data;
};

/**
 * Mengunggah gambar template frame (PNG/JPG) ke backend Windows.
 */
export const uploadFrameImage = async (file: File, frameName?: string): Promise<{ success: boolean; fileName: string; url: string; message?: string }> => {
  const formData = new FormData();
  formData.append('file', file);
  if (frameName) formData.append('frameName', frameName);

  const response = await apiClient.post<{ success: boolean; fileName: string; url: string; message?: string }>('/api/config/frames/upload', formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  });
  return response.data;
};

/**
 * Mengambil daftar filter dari backend Windows.
 */
export const fetchBoothFilters = async (): Promise<any[] | null> => {
  try {
    const response = await apiClient.get<any>('/api/config/filters');
    if (Array.isArray(response.data)) return response.data;
    if (response.data && Array.isArray(response.data.filters)) return response.data.filters;
    return null;
  } catch (error) {
    console.warn('[API] Gagal mengambil filters dari backend Windows:', error);
    return null;
  }
};

/**
 * Mengambil daftar paket dari backend Windows.
 */
export const fetchBoothPackages = async (): Promise<any[] | null> => {
  try {
    const response = await apiClient.get<any>('/api/config/packages');
    if (Array.isArray(response.data)) return response.data;
    return null;
  } catch (error) {
    console.warn('[API] Gagal mengambil packages dari backend Windows:', error);
    return null;
  }
};

/**
 * Menghapus file preset dari backend Windows.
 */
export const deleteBackendPreset = async (fileName: string): Promise<{ success: boolean; message: string }> => {
  const response = await apiClient.delete<{ success: boolean; message: string }>(`/api/preset/${encodeURIComponent(fileName)}`);
  return response.data;
};

/**
 * Reset konfigurasi booth kembali ke setelan default awal di backend Windows.
 */
export const resetBoothConfig = async (): Promise<{ success: boolean; message: string }> => {
  const response = await apiClient.post<{ success: boolean; message: string }>('/api/config/reset');
  return response.data;
};



