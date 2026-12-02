import { create } from 'zustand';
import { 
  fetchHealth, 
  fetchCameraStatus, 
  fetchPrinterStatus, 
  capturePhoto, 
  printPhoto, 
  startSession, 
  completeSession,
  type HealthResponse,
  type CameraStatusResponse,
  type PrinterStatusResponse,
  type BoothSessionResponse
} from '../services/api';

export type BoothState = 
  | 'IDLE'
  | 'TUTORIAL'
  | 'PACKAGE'
  | 'PAYMENT'
  | 'STORY'
  | 'CAMERA_READY'
  | 'CAPTURING'
  | 'REVIEW'
  | 'FILTER'
  | 'REVEAL'
  | 'GALLERY_PRINT'
  | 'PRINTING'
  | 'DELIVERY'
  | 'COMPLETE';

import { extractBackendMessage } from './useModalStore';

import type { FrameSlotConfig } from './useBoothConfigStore';

export interface SelectedFrameInfo {
  id: string;
  name: string;
  subtitle: string;
  description: string;
  image: string;
  slots: number;
  primarySlot?: FrameSlotConfig;
  secondarySlots?: FrameSlotConfig[];
}

export interface CompletedFrameShoot {
  id: string;
  frameId: string;
  frameName: string;
  frameSubtitle: string;
  frameImage: string;
  slots: number;
  slotPhotos: string[];
  filter: string;
  timestamp: number;
}

export interface BoothStore {
  // Current State Machine Position
  currentState: BoothState;
  
  // Session Global Countdown Timer (6 Minutes Default)
  sessionTimeLeft: number;
  isSessionTimerRunning: boolean;
  startSessionCountdown: (initialSeconds?: number) => void;
  stopSessionCountdown: () => void;
  decrementSessionTime: () => void;
  
  // Session & Customer Choices
  currentSession: BoothSessionResponse | null;
  selectedPackage: { name: string; price: string; description: string };
  selectedStory: { title: string; subtitle: string; edition: string; location: string };
  selectedFrame: SelectedFrameInfo;
  customerInfo: { name: string; phone: string; email: string };
  selectedFilter: string;
  
  // Photos & Capture for Active Frame
  capturedPhotos: string[];
  activePhotoIndex: number;
  retakeTargetSlot: number | 'ALL' | null;
  setRetakeTargetSlot: (slot: number | 'ALL' | null) => void;
  updateSlotPhoto: (slotIndex: number, photoDataUrl: string) => void;
  
  // Multi-Frame History & All Photos Taken in Session
  completedFrameShoots: CompletedFrameShoot[];
  allRawPhotos: string[];
  saveCompletedFrameShoot: (shoot: Omit<CompletedFrameShoot, 'id' | 'timestamp'>) => void;
  updateShootFilter: (shootId: string, filterId: string) => void;

  // Print & Softfile Selection
  selectedPrintFrameId: string | null;
  setSelectedPrintFrameId: (id: string | null) => void;
  selectedSoftfilePhotos: string[];
  toggleSoftfilePhoto: (photoUrl: string) => void;
  selectAllSoftfiles: (selectAll: boolean) => void;

  // System Diagnostics
  health: HealthResponse | null;
  cameraStatus: CameraStatusResponse | null;
  printerStatus: PrinterStatusResponse | null;
  isLoading: boolean;
  error: string | null;

  // Actions & State Machine Transitions
  addCapturedPhoto: (photoDataUrl: string) => void;
  clearCapturedPhotos: () => void;
  setBoothState: (state: BoothState) => void;
  checkSystemStatus: () => Promise<void>;
  selectPackage: (pkg: { name: string; price: string; description: string }) => void;
  selectStory: (story: { title: string; subtitle: string; edition: string; location: string }) => void;
  selectFrame: (frame: SelectedFrameInfo) => void;
  setCustomerInfo: (info: { name: string; phone: string; email: string }) => void;
  setFilter: (filterId: string) => void;
  startNewSession: (customPayload?: Partial<any>) => Promise<void>;
  performCapture: () => Promise<boolean>;
  performPrint: () => Promise<boolean>;
  finishSession: () => Promise<void>;
  resetToIdle: () => void;
}

export const useBoothStore = create<BoothStore>((set, get) => ({
  currentState: 'IDLE',
  
  // Session Timer State (360 seconds = 6 minutes)
  sessionTimeLeft: 360,
  isSessionTimerRunning: false,
  startSessionCountdown: (initialSeconds = 360) => set({
    sessionTimeLeft: initialSeconds,
    isSessionTimerRunning: true
  }),
  stopSessionCountdown: () => set({ isSessionTimerRunning: false }),
  decrementSessionTime: () => set((state) => ({
    sessionTimeLeft: state.sessionTimeLeft > 0 ? state.sessionTimeLeft - 1 : 0
  })),

  currentSession: null,
  selectedPackage: {
    name: "EDISI HARI INI",
    price: "Rp 35.000",
    description: "2 Cetakan Koran Heritage + Versi Digital QR"
  },
  selectedStory: {
    title: "MADIUN TEMPO DOELOE",
    subtitle: "Heritage Editorial Edition",
    edition: "#01842",
    location: "Pahlawan Street Center, Madiun"
  },
  selectedFrame: {
    id: "frame1",
    name: "MADIUN CHRONICLE",
    subtitle: "TEMPLATE UTAMA 01",
    description: "Desain surat kabar klasik 4 slot foto dengan ilustrasi cagar budaya Madiun.",
    image: "/assets/FramePhoto/Frame1.png",
    slots: 4,
    primarySlot: { top: 24.2, left: 20.4, width: 59.5, height: 27.3, label: "SLOT 1" },
    secondarySlots: [
      { top: 60.8, left: 25.9, width: 23.0, height: 15.6, label: "SLOT 2" },
      { top: 60.8, left: 53.1, width: 23.8, height: 15.8, label: "SLOT 3" },
      { top: 79.2, left: 51.9, width: 20.8, height: 10.3, label: "SLOT 4" }
    ]
  },
  customerInfo: {
    name: '',
    phone: '',
    email: ''
  },
  selectedFilter: 'heritage',
  capturedPhotos: [],
  activePhotoIndex: 0,
  retakeTargetSlot: null,

  completedFrameShoots: [],
  allRawPhotos: [],
  selectedPrintFrameId: null,
  selectedSoftfilePhotos: [],

  setRetakeTargetSlot: (slot) => set({ retakeTargetSlot: slot }),

  updateSlotPhoto: (slotIndex, photoDataUrl) => set((state) => {
    const updated = [...state.capturedPhotos];
    updated[slotIndex] = photoDataUrl;
    return {
      capturedPhotos: updated,
      allRawPhotos: [...state.allRawPhotos, photoDataUrl],
      selectedSoftfilePhotos: Array.from(new Set([...state.selectedSoftfilePhotos, photoDataUrl]))
    };
  }),

  saveCompletedFrameShoot: (shoot) => set((state) => {
    const newShoot: CompletedFrameShoot = {
      ...shoot,
      id: `shoot-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      timestamp: Date.now()
    };
    const updatedShoots = [...state.completedFrameShoots, newShoot];
    return {
      completedFrameShoots: updatedShoots,
      selectedPrintFrameId: state.selectedPrintFrameId || newShoot.id,
      selectedSoftfilePhotos: Array.from(new Set([
        ...state.selectedSoftfilePhotos,
        ...newShoot.slotPhotos
      ]))
    };
  }),

  updateShootFilter: (shootId, filterId) => set((state) => ({
    completedFrameShoots: state.completedFrameShoots.map((shoot) =>
      shoot.id === shootId ? { ...shoot, filter: filterId } : shoot
    )
  })),

  setSelectedPrintFrameId: (id) => set({ selectedPrintFrameId: id }),

  toggleSoftfilePhoto: (photoUrl) => set((state) => {
    const exists = state.selectedSoftfilePhotos.includes(photoUrl);
    return {
      selectedSoftfilePhotos: exists
        ? state.selectedSoftfilePhotos.filter((p) => p !== photoUrl)
        : [...state.selectedSoftfilePhotos, photoUrl]
    };
  }),

  selectAllSoftfiles: (selectAll) => set((state) => ({
    selectedSoftfilePhotos: selectAll ? [...state.allRawPhotos] : []
  })),

  health: null,
  cameraStatus: null,
  printerStatus: null,
  isLoading: false,
  error: null,

  addCapturedPhoto: (photoDataUrl) =>
    set((state) => ({
      capturedPhotos: [...state.capturedPhotos, photoDataUrl],
      allRawPhotos: [...state.allRawPhotos, photoDataUrl],
      selectedSoftfilePhotos: Array.from(new Set([...state.selectedSoftfilePhotos, photoDataUrl]))
    })),

  clearCapturedPhotos: () => set({ capturedPhotos: [], activePhotoIndex: 0 }),

  setBoothState: (state) => set({ currentState: state }),

  checkSystemStatus: async () => {
    set({ isLoading: true, error: null });
    try {
      const [h, c, p] = await Promise.all([
        fetchHealth().catch((e) => { console.warn('Health check warning:', extractBackendMessage(e)); return null; }),
        fetchCameraStatus().catch((e) => { console.warn('Camera status warning:', extractBackendMessage(e)); return null; }),
        fetchPrinterStatus().catch((e) => { console.warn('Printer status warning:', extractBackendMessage(e)); return null; }),
      ]);
      set({ health: h, cameraStatus: c, printerStatus: p, isLoading: false });
    } catch (err: any) {
      set({ error: extractBackendMessage(err, 'Gagal terhubung ke backend Windows API'), isLoading: false });
    }
  },

  selectPackage: (pkg) => set({ selectedPackage: pkg }),

  selectStory: (story) => set({ selectedStory: story }),

  selectFrame: (frame) => set({ selectedFrame: frame }),

  setCustomerInfo: (info) => set({ customerInfo: info }),

  setFilter: (filterId) => set({ selectedFilter: filterId }),

  startNewSession: async (customPayload?: Partial<any>) => {
    set({ isLoading: true });
    try {
      const { selectedPackage, selectedStory, customerInfo, selectedFrame } = get();
      const amountVal = parseFloat(selectedPackage.price.replace(/[^0-9]/g, '')) || 35000;
      const session = await startSession({
        packageName: selectedPackage.name,
        storyTitle: selectedStory.title,
        customerName: customerInfo.name || undefined,
        customerPhone: customerInfo.phone || undefined,
        customerEmail: customerInfo.email || undefined,
        amount: amountVal,
        frameName: selectedFrame?.name || 'Madiun Chronicle (4 Slots)',
        ...customPayload
      });
      set({
        currentSession: session,
        capturedPhotos: [],
        activePhotoIndex: 0,
        isLoading: false,
        sessionTimeLeft: 360,
        isSessionTimerRunning: true,
        completedFrameShoots: [],
        allRawPhotos: [],
        selectedPrintFrameId: null,
        selectedSoftfilePhotos: [],
        retakeTargetSlot: null
      });
    } catch (err: any) {
      const backendMsg = extractBackendMessage(err, 'Backend session start skipped or failed');
      console.warn(backendMsg, err);
      set({
        isLoading: false,
        sessionTimeLeft: 360,
        isSessionTimerRunning: true
      });
    }
  },

  performCapture: async () => {
    set({ isLoading: true });
    try {
      const result = await capturePhoto();
      if (result.success && result.photoUrl) {
        const fullPhotoUrl = result.photoUrl.startsWith('http') 
          ? result.photoUrl 
          : `${import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000'}${result.photoUrl}`;
        
        set((state) => ({
          capturedPhotos: [...state.capturedPhotos, fullPhotoUrl],
          allRawPhotos: [...state.allRawPhotos, fullPhotoUrl],
          selectedSoftfilePhotos: Array.from(new Set([...state.selectedSoftfilePhotos, fullPhotoUrl])),
          isLoading: false
        }));
        return true;
      }
      set({ error: result.message || 'Gagal mengambil foto dari kamera backend', isLoading: false });
      return false;
    } catch (err: any) {
      set({ error: extractBackendMessage(err, 'Gagal mengambil foto dari kamera backend'), isLoading: false });
      return false;
    }
  },

  performPrint: async () => {
    set({ isLoading: true });
    try {
      const { capturedPhotos, activePhotoIndex } = get();
      const photoToPrint = capturedPhotos[activePhotoIndex] || '/mock/sample-photo.jpg';
      const result = await printPhoto(photoToPrint, 2);
      set({ isLoading: false });
      if (!result.success) {
        set({ error: result.message || 'Gagal memproses pencetakan pada printer backend' });
      }
      return result.success;
    } catch (err: any) {
      set({ error: extractBackendMessage(err, 'Gagal mencetak koran ke mesin printer backend'), isLoading: false });
      return false;
    }
  },

  finishSession: async () => {
    const { currentSession, selectedFilter, capturedPhotos, activePhotoIndex, selectedFrame } = get();
    if (currentSession?.id) {
      await completeSession(currentSession.id, {
        status: 'completed',
        filterName: selectedFilter,
        photoUrl: capturedPhotos[activePhotoIndex] || undefined,
        frameName: selectedFrame?.name || 'Madiun Chronicle (4 Slots)',
        copies: 2
      }).catch(() => null);
    }
    get().resetToIdle();
  },

  resetToIdle: () => {
    set({
      currentState: 'IDLE',
      currentSession: null,
      capturedPhotos: [],
      activePhotoIndex: 0,
      selectedFilter: 'heritage',
      sessionTimeLeft: 360,
      isSessionTimerRunning: false,
      completedFrameShoots: [],
      allRawPhotos: [],
      selectedPrintFrameId: null,
      selectedSoftfilePhotos: [],
      retakeTargetSlot: null
    });
  }
}));
