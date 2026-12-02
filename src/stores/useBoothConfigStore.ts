import { create } from 'zustand';
import { fetchBoothConfig, saveBoothConfig } from '../services/api';
import { useBoothStore } from './useBoothStore';

export interface FrameSlotConfig {
  top: number;
  left: number;
  width: number;
  height: number;
  label?: string;
}

export interface FrameItem {
  id: string;
  title: string;
  subtitle: string;
  description: string;
  image: string;
  sample: string;
  slots: number;
  tag: string;
  edition: string;
  isActive: boolean;
  primarySlot: FrameSlotConfig;
  secondarySlots: FrameSlotConfig[];
}

export interface FilterItem {
  id: string;
  name: string;
  desc: string;
  css: string;
  // Core sliders
  sepia: number;
  grayscale: number;
  contrast: number;
  brightness: number;
  saturate: number;
  // Professional Lightroom Tone & Color grading
  exposure?: number;       // -100 to +100
  highlights?: number;     // -100 to +100
  shadows?: number;        // -100 to +100
  temperature?: number;    // -100 (Cool) to +100 (Warm)
  tint?: number;           // -100 (Green) to +100 (Magenta)
  vibrance?: number;       // -100 to +100
  clarity?: number;        // -100 to +100
  vignette?: number;       // 0 to 100
  grain?: number;          // 0 to 100
  shadowsTint?: string;
  highlightsTint?: string;
  // LUT preset integration (.cube / Hald)
  lutFileName?: string;
  lutData?: string;
  lutIntensity?: number;
  isLut?: boolean;
  isActive: boolean;
  isDefault: boolean;
}

export interface BrandingConfig {
  studioName: string;
  tagline: string;
  subTitle: string;
  location: string;
  estYear: string;
  headlineTitle: string;
  headlineBody: string;
  coverImage: string;
  ctaText: string;
}

export type LayoutMode = 'LAYOUT_A' | 'LAYOUT_B' | 'LAYOUT_C' | 'LAYOUT_D';

export interface LayoutFlowConfig {
  layoutMode: LayoutMode;
  enableTutorialScreen: boolean;
  tutorialDuration: number;
  countdownSeconds: number;
  retakeAllowed: boolean;
  maxRetakes: number;
  flashScreenEffect: boolean;
  qrTimeoutSeconds: number;

  // Visual Theme Customizer (No-Code Theming for Customer Screens)
  primaryColor: string;       // e.g. '#552E22'
  accentColor: string;        // e.g. '#C5832B'
  backgroundColor: string;    // e.g. '#F4EFE6' or '#FAF7F2' or '#1F1917'
  textColor: string;          // e.g. '#1C1613' or '#FAF7F2'
  cardRadius: 'sharp' | 'rounded' | 'pill';
  cardBorderStyle: 'classic-double' | 'solid-thin' | 'ornament-gold';
  cardShadow: 'none' | 'soft' | 'heritage';
  fontTheme: 'playfair' | 'newsreader' | 'sans';

  // Customizable Screen Texts & Headings
  attractTitle: string;
  attractTagline: string;
  attractCta: string;
  showNewspaperDate: boolean;
  packageCardOrientation: 'vertical' | 'horizontal';
  completionMessage: string;
}

export interface PackageItem {
  id: string;
  name: string;
  price: number;
  description: string;
  copies: number;
  badge?: string;
  isActive: boolean;
}

export interface BoothConfigStore {
  // States
  frames: FrameItem[];
  filters: FilterItem[];
  branding: BrandingConfig;
  layoutFlow: LayoutFlowConfig;
  packages: PackageItem[];

  // Frame Actions
  addFrame: (frame: Omit<FrameItem, 'id'>) => string;
  updateFrame: (id: string, partial: Partial<FrameItem>) => void;
  deleteFrame: (id: string) => void;
  toggleFrameActive: (id: string) => void;

  // Filter Actions
  addFilter: (filter: Omit<FilterItem, 'id'>) => string;
  updateFilter: (id: string, partial: Partial<FilterItem>) => void;
  deleteFilter: (id: string) => void;
  setDefaultFilter: (id: string) => void;

  // Branding Actions
  updateBranding: (partial: Partial<BrandingConfig>) => void;

  // Layout & Flow Actions
  updateLayoutFlow: (partial: Partial<LayoutFlowConfig>) => void;

  // Package Actions
  addPackage: (pkg: Omit<PackageItem, 'id'>) => void;
  updatePackage: (id: string, partial: Partial<PackageItem>) => void;
  deletePackage: (id: string) => void;

  // Reset Actions
  resetAllToDefaults: () => void;

  // Backend Windows Sync
  isBackendSynced: boolean;
  syncWithBackend: () => Promise<void>;
}

const DEFAULT_FRAMES: FrameItem[] = [
  {
    id: "frame1",
    title: "Madiun Chronicle",
    subtitle: "Heritage Edition",
    description: "4 Slot Foto • Desain surat kabar klasik dengan narasi cagar budaya Madiun.",
    image: "/assets/FramePhoto/Frame1.png",
    sample: "/assets/cover_couple.jpg",
    slots: 4,
    tag: "4 Foto",
    edition: "#01842",
    isActive: true,
    primarySlot: { top: 22.4, left: 28.5, width: 42.8, height: 25.5, label: "SLOT 1 (Utama)" },
    secondarySlots: [
      { top: 56.4, left: 32.2, width: 16.8, height: 14.4, label: "POSE 2 (Alun-Alun)" },
      { top: 56.4, left: 51.0, width: 15.2, height: 14.4, label: "POSE 3 (Pecel Madiun)" },
      { top: 73.0, left: 49.5, width: 14.5, height: 10.8, label: "POSE 4 (Stasiun Madiun)" }
    ]
  },
  {
    id: "frame2",
    title: "Vintage Broadsheet",
    subtitle: "Retro Editorial",
    description: "3 Slot Foto • Tata letak koran hitam-putih klasik dengan tipografi retro.",
    image: "/assets/FramePhoto/Frame2.png",
    sample: "/assets/FramePhoto/Contoh2.png",
    slots: 3,
    tag: "3 Foto",
    edition: "#02105",
    isActive: true,
    primarySlot: { top: 21.8, left: 5.5, width: 65.0, height: 27.5 },
    secondarySlots: [
      { top: 65.3, left: 5.5, width: 65.0, height: 27.3, label: "POSE 2" }
    ]
  },
  {
    id: "frame3",
    title: "The Madiun Post",
    subtitle: "Edisi Kota Gadis",
    description: "2 Slot Foto • Format 2 foto vertikal besar dengan ornamen heritage art-deco.",
    image: "/assets/FramePhoto/Frame3.png",
    sample: "/assets/FramePhoto/Contoh1.png",
    slots: 2,
    tag: "2 Foto",
    edition: "#03491",
    isActive: true,
    primarySlot: { top: 25.6, left: 4.7, width: 65.9, height: 37.8 },
    secondarySlots: [
      { top: 79.9, left: 53.6, width: 41.7, height: 13.4, label: "POSE 2" }
    ]
  },
  {
    id: "frame4",
    title: "Madiun Times",
    subtitle: "Pesona Madiun",
    description: "3 Slot Foto • 1 headline utama + 2 foto landscape kuliner khas.",
    image: "/assets/FramePhoto/Frame4.png",
    sample: "/assets/FramePhoto/Contoh2.png",
    slots: 3,
    tag: "3 Foto",
    edition: "#04192",
    isActive: true,
    primarySlot: { top: 23.9, left: 21.3, width: 57.4, height: 36.4 },
    secondarySlots: [
      { top: 62.4, left: 4.3, width: 43.4, height: 14.6, label: "POSE 2" },
      { top: 62.4, left: 52.3, width: 43.8, height: 14.6, label: "POSE 3" }
    ]
  },
  {
    id: "frame5",
    title: "Retro Gazette",
    subtitle: "Heritage Archive",
    description: "4 Slot Foto • Komposisi editorial 4 slot dengan layout headline otentik.",
    image: "/assets/FramePhoto/Frame5.png",
    sample: "/assets/FramePhoto/Contoh1.png",
    slots: 4,
    tag: "4 Foto",
    edition: "#05830",
    isActive: true,
    primarySlot: { top: 30.9, left: 3.8, width: 71.8, height: 30.6 },
    secondarySlots: [
      { top: 63.9, left: 3.8, width: 33.6, height: 14.6, label: "POSE 2" },
      { top: 63.9, left: 43.4, width: 32.3, height: 14.6, label: "POSE 3" }
    ]
  },
  {
    id: "frame6",
    title: "Classic Chronicle",
    subtitle: "Vintage Strip",
    description: "3 Slot Foto • Strip foto vertikal 3 slot elegan untuk sahabat & pasangan.",
    image: "/assets/FramePhoto/Frame6.png",
    sample: "/assets/FramePhoto/Contoh2.png",
    slots: 3,
    tag: "3 Foto",
    edition: "#06214",
    isActive: true,
    primarySlot: { top: 18.2, left: 27.2, width: 45.5, height: 41.4 },
    secondarySlots: [
      { top: 62.7, left: 4.7, width: 41.2, height: 12.4, label: "POSE 2" },
      { top: 62.7, left: 54.0, width: 41.7, height: 12.4, label: "POSE 3" }
    ]
  },
  {
    id: "frame7",
    title: "Daily Broadsheet",
    subtitle: "Special Edition",
    description: "4 Slot Foto • Desain koran harian mewah dengan tata letak proporsional.",
    image: "/assets/FramePhoto/Frame7.png",
    sample: "/assets/FramePhoto/Contoh1.png",
    slots: 4,
    tag: "4 Foto",
    edition: "#07901",
    isActive: true,
    primarySlot: { top: 29.9, left: 4.3, width: 66.7, height: 30.9 },
    secondarySlots: [
      { top: 63.4, left: 23.4, width: 35.7, height: 16.7, label: "POSE 2" }
    ]
  }
];

const DEFAULT_FILTERS: FilterItem[] = [
  {
    id: 'heritage',
    name: 'HERITAGE 1920',
    desc: 'Klasik Sepia Vintage & Emas Hangat',
    css: 'sepia(35%) contrast(115%) brightness(98%)',
    sepia: 35,
    grayscale: 0,
    contrast: 115,
    brightness: 98,
    saturate: 100,
    exposure: 0,
    highlights: -10,
    shadows: 15,
    temperature: 25,
    tint: 5,
    vibrance: 10,
    clarity: 15,
    vignette: 25,
    grain: 20,
    isActive: true,
    isDefault: true
  },
  {
    id: 'tempo',
    name: 'TEMPO DOELOE',
    desc: 'Hitam Putih Bersejarah Era Kolonial',
    css: 'grayscale(100%) contrast(125%) brightness(95%)',
    sepia: 0,
    grayscale: 100,
    contrast: 125,
    brightness: 95,
    saturate: 0,
    exposure: -5,
    highlights: 10,
    shadows: -15,
    temperature: 0,
    tint: 0,
    vibrance: -100,
    clarity: 25,
    vignette: 35,
    grain: 40,
    isActive: true,
    isDefault: false
  },
  {
    id: 'golden',
    name: 'GOLDEN MADIUN',
    desc: 'Hangat & Elegan Skin Tone Lembut',
    css: 'sepia(18%) saturate(130%) contrast(110%) brightness(100%)',
    sepia: 18,
    grayscale: 0,
    contrast: 110,
    brightness: 100,
    saturate: 130,
    exposure: 5,
    highlights: -5,
    shadows: 20,
    temperature: 45,
    tint: 10,
    vibrance: 30,
    clarity: 5,
    vignette: 15,
    grain: 10,
    isActive: true,
    isDefault: false
  },
  {
    id: 'monopress',
    name: 'MONO PRESS',
    desc: 'Kontras Tajam Masthead Koran Harian',
    css: 'grayscale(100%) contrast(145%) brightness(90%)',
    sepia: 0,
    grayscale: 100,
    contrast: 145,
    brightness: 90,
    saturate: 0,
    exposure: 5,
    highlights: 25,
    shadows: -30,
    temperature: 0,
    tint: 0,
    vibrance: -100,
    clarity: 35,
    vignette: 40,
    grain: 30,
    isActive: true,
    isDefault: false
  },
  {
    id: 'kodachrome',
    name: 'KODACHROME 64',
    desc: 'Warna Film Analog Klasik & Merah Pekat',
    css: 'contrast(120%) saturate(125%) brightness(102%)',
    sepia: 8,
    grayscale: 0,
    contrast: 120,
    brightness: 102,
    saturate: 125,
    exposure: 2,
    highlights: -15,
    shadows: 10,
    temperature: 15,
    tint: -5,
    vibrance: 35,
    clarity: 20,
    vignette: 20,
    grain: 25,
    isActive: true,
    isDefault: false
  },
  {
    id: 'portra',
    name: 'PORTRA 400',
    desc: 'Pastel Alami & Highlight Lembut',
    css: 'contrast(105%) brightness(102%) saturate(95%)',
    sepia: 5,
    grayscale: 0,
    contrast: 105,
    brightness: 102,
    saturate: 95,
    exposure: 8,
    highlights: -20,
    shadows: 25,
    temperature: 12,
    tint: 8,
    vibrance: -5,
    clarity: -5,
    vignette: 10,
    grain: 15,
    isActive: true,
    isDefault: false
  },
  {
    id: 'original',
    name: 'WARNA ASLI',
    desc: 'Foto Alami Tanpa Filter (Direct Sensor)',
    css: 'none',
    sepia: 0,
    grayscale: 0,
    contrast: 100,
    brightness: 100,
    saturate: 100,
    exposure: 0,
    highlights: 0,
    shadows: 0,
    temperature: 0,
    tint: 0,
    vibrance: 0,
    clarity: 0,
    vignette: 0,
    grain: 0,
    isActive: true,
    isDefault: false
  }
];

const DEFAULT_BRANDING: BrandingConfig = {
  studioName: 'AMERTA STUDIO',
  tagline: 'A MOMENT TODAY, A STORY TOMORROW',
  subTitle: 'NEWSPAPER PHOTO BOOTH',
  location: 'MADIUN, IDN',
  estYear: 'EST. 2024',
  headlineTitle: 'KISAH KITA HARI INI DALAM BERITA',
  headlineBody: 'Sebuah momen hangat terabadikan dalam cetakan jurnalisme tempo doeloe. Kenangan abadi dalam lembaran kisah istimewa Anda.',
  coverImage: '/assets/cover_couple.jpg',
  ctaText: 'SENTUH LAYAR UNTUK MEMULAI'
};

const DEFAULT_LAYOUT_FLOW: LayoutFlowConfig = {
  layoutMode: 'LAYOUT_A',
  enableTutorialScreen: true,
  tutorialDuration: 10,
  countdownSeconds: 5,
  retakeAllowed: true,
  maxRetakes: 2,
  flashScreenEffect: true,
  qrTimeoutSeconds: 30,

  // Default Amerta Heritage Theme Tokens
  primaryColor: '#552E22',
  accentColor: '#C5832B',
  backgroundColor: '#F4EFE6',
  textColor: '#1C1613',
  cardRadius: 'rounded',
  cardBorderStyle: 'classic-double',
  cardShadow: 'soft',
  fontTheme: 'playfair',

  attractTitle: 'AMERTA STUDIO',
  attractTagline: 'A MOMENT TODAY, A STORY TOMORROW',
  attractCta: 'SENTUH LAYAR UNTUK MEMULAI',
  showNewspaperDate: true,
  packageCardOrientation: 'vertical',
  completionMessage: 'Terima kasih telah mengabadikan momen berharga Anda di Amerta Studio.'
};

const DEFAULT_PACKAGES: PackageItem[] = [
  {
    id: 'pkg-1',
    name: 'EDISI HARI INI',
    price: 35000,
    description: '2 Cetakan Koran Heritage + Versi Digital QR',
    copies: 2,
    badge: 'POPULER',
    isActive: true
  },
  {
    id: 'pkg-2',
    name: 'EDISI SPESIAL',
    price: 50000,
    description: '4 Cetakan Koran Heritage + Video Boomerang Live',
    copies: 4,
    badge: 'BEST VALUE',
    isActive: true
  },
  {
    id: 'pkg-3',
    name: 'PROMO HERITAGE',
    price: 25000,
    description: '2 Strip Foto Klasik + Digital Softcopy',
    copies: 2,
    isActive: true
  }
];

const STORAGE_KEY = 'AMERTA_BOOTH_CONFIG_V1';
const LEGACY_STORAGE_KEY = 'AMERTA_KIOSK_CONFIG_V1';

const loadPersistedConfig = () => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY) || localStorage.getItem(LEGACY_STORAGE_KEY);
    if (raw) {
      return JSON.parse(raw);
    }
  } catch (e) {
    console.warn('Failed to parse persisted booth config:', e);
  }
  return null;
};

let backendSyncTimer: ReturnType<typeof setTimeout> | null = null;

const saveConfigToStorage = (state: {
  frames: FrameItem[];
  filters: FilterItem[];
  branding: BrandingConfig;
  layoutFlow: LayoutFlowConfig;
  packages: PackageItem[];
}) => {
  // 1. Simpan ke local cache browser agar UI responsif & instan
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch (e) {
    console.warn('Failed to save booth config to storage:', e);
  }

  // 2. Simpan secara permanen ke Backend Windows (.NET API) via request debounced
  if (backendSyncTimer) clearTimeout(backendSyncTimer);
  backendSyncTimer = setTimeout(async () => {
    try {
      await saveBoothConfig({
        frames: state.frames,
        filters: state.filters,
        branding: state.branding,
        layoutFlow: state.layoutFlow,
        packages: state.packages,
      });
      useBoothConfigStore.setState({ isBackendSynced: true });
    } catch (err) {
      console.warn('[Sync] Gagal menyimpan ke backend Windows:', err);
      useBoothConfigStore.setState({ isBackendSynced: false });
    }
  }, 400);
};

const initialPersisted = loadPersistedConfig();

export const useBoothConfigStore = create<BoothConfigStore>((set) => ({
  frames: initialPersisted?.frames || DEFAULT_FRAMES,
  filters: initialPersisted?.filters
    ? initialPersisted.filters.map((f: FilterItem) => {
        const matchingDef = DEFAULT_FILTERS.find((df) => df.id === f.id);
        return { ...(matchingDef || {}), ...f };
      })
    : DEFAULT_FILTERS,
  branding: initialPersisted?.branding || DEFAULT_BRANDING,
  layoutFlow: { ...DEFAULT_LAYOUT_FLOW, ...(initialPersisted?.layoutFlow || {}) },
  packages: initialPersisted?.packages || DEFAULT_PACKAGES,

  addFrame: (frameData) => {
    const id = `frame_${Date.now()}`;
    const newFrame: FrameItem = { ...frameData, id };
    set((state) => {
      const updated = { ...state, frames: [...state.frames, newFrame] };
      saveConfigToStorage(updated);
      return { frames: updated.frames };
    });
    return id;
  },

  updateFrame: (id, partial) => {
    set((state) => {
      const updatedFrames = state.frames.map((f) => (f.id === id ? { ...f, ...partial } : f));
      const updated = { ...state, frames: updatedFrames };
      saveConfigToStorage(updated);
      return { frames: updatedFrames };
    });
  },

  deleteFrame: (id) => {
    set((state) => {
      const updatedFrames = state.frames.filter((f) => f.id !== id);
      const updated = { ...state, frames: updatedFrames };
      saveConfigToStorage(updated);
      return { frames: updatedFrames };
    });
  },

  toggleFrameActive: (id) => {
    set((state) => {
      const updatedFrames = state.frames.map((f) => (f.id === id ? { ...f, isActive: !f.isActive } : f));
      const updated = { ...state, frames: updatedFrames };
      saveConfigToStorage(updated);
      return { frames: updatedFrames };
    });
  },

  addFilter: (filterData) => {
    const id = `filter_${Date.now()}`;
    const newFilter: FilterItem = { ...filterData, id };
    set((state) => {
      const updated = { ...state, filters: [...state.filters, newFilter] };
      saveConfigToStorage(updated);
      return { filters: updated.filters };
    });
    return id;
  },

  updateFilter: (id, partial) => {
    set((state) => {
      const updatedFilters = state.filters.map((flt) => (flt.id === id ? { ...flt, ...partial } : flt));
      const updated = { ...state, filters: updatedFilters };
      saveConfigToStorage(updated);
      return { filters: updatedFilters };
    });
  },

  deleteFilter: (id) => {
    set((state) => {
      const updatedFilters = state.filters.filter((flt) => flt.id !== id);
      const updated = { ...state, filters: updatedFilters };
      saveConfigToStorage(updated);
      return { filters: updatedFilters };
    });
  },

  setDefaultFilter: (id) => {
    set((state) => {
      const updatedFilters = state.filters.map((flt) => ({ ...flt, isDefault: flt.id === id }));
      const updated = { ...state, filters: updatedFilters };
      saveConfigToStorage(updated);
      return { filters: updatedFilters };
    });
  },

  updateBranding: (partial) => {
    set((state) => {
      const updatedBranding = { ...state.branding, ...partial };
      const updated = { ...state, branding: updatedBranding };
      saveConfigToStorage(updated);
      return { branding: updatedBranding };
    });
  },

  updateLayoutFlow: (partial) => {
    set((state) => {
      const updatedFlow = { ...state.layoutFlow, ...partial };
      const updated = { ...state, layoutFlow: updatedFlow };
      saveConfigToStorage(updated);
      return { layoutFlow: updatedFlow };
    });
  },

  addPackage: (pkgData) => {
    const id = `pkg_${Date.now()}`;
    const newPkg: PackageItem = { ...pkgData, id };
    set((state) => {
      const updated = { ...state, packages: [...state.packages, newPkg] };
      saveConfigToStorage(updated);
      return { packages: updated.packages };
    });
  },

  updatePackage: (id, partial) => {
    set((state) => {
      const updatedPkgs = state.packages.map((p) => (p.id === id ? { ...p, ...partial } : p));
      const updated = { ...state, packages: updatedPkgs };
      saveConfigToStorage(updated);
      return { packages: updatedPkgs };
    });
  },

  deletePackage: (id) => {
    set((state) => {
      const updatedPkgs = state.packages.filter((p) => p.id !== id);
      const updated = { ...state, packages: updatedPkgs };
      saveConfigToStorage(updated);
      return { packages: updatedPkgs };
    });
  },

  resetAllToDefaults: () => {
    const defaultState = {
      frames: DEFAULT_FRAMES,
      filters: DEFAULT_FILTERS,
      branding: DEFAULT_BRANDING,
      layoutFlow: DEFAULT_LAYOUT_FLOW,
      packages: DEFAULT_PACKAGES
    };
    saveConfigToStorage(defaultState);
    set(defaultState);
  },

  isBackendSynced: true,

  syncWithBackend: async () => {
    try {
      const remote = await fetchBoothConfig();
      if (remote) {
        set((prev) => ({
          frames: remote.frames && remote.frames.length > 0 ? remote.frames : prev.frames,
          filters: remote.filters && remote.filters.length > 0 ? remote.filters : prev.filters,
          branding: remote.branding ? { ...prev.branding, ...remote.branding } : prev.branding,
          layoutFlow: remote.layoutFlow ? { ...prev.layoutFlow, ...remote.layoutFlow } : prev.layoutFlow,
          packages: remote.packages && remote.packages.length > 0 ? remote.packages : prev.packages,
          isBackendSynced: true,
        }));
        try {
          localStorage.setItem(STORAGE_KEY, JSON.stringify(remote));
        } catch {}

        // Sinkronkan filter default backend ke booth session jika tersedia
        if (remote.filters && remote.filters.length > 0) {
          const defaultFlt = remote.filters.find((f: FilterItem) => f.isDefault && f.isActive);
          if (defaultFlt) {
            try {
              const currentBoothFilter = useBoothStore.getState().selectedFilter;
              if (!currentBoothFilter || currentBoothFilter === 'heritage') {
                useBoothStore.getState().setFilter(defaultFlt.id);
              }
            } catch {}
          }
        }
      }
    } catch (e) {
      console.warn('Gagal sinkronisasi konfigurasi dari backend Windows:', e);
    }
  }
}));

// Inisialisasi awal: sinkronkan dengan backend Windows saat sistem boot
if (typeof window !== 'undefined') {
  setTimeout(() => {
    useBoothConfigStore.getState().syncWithBackend().catch(() => {});
  }, 100);
}
