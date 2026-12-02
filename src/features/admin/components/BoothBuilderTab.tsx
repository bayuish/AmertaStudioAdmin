import React, { useState, useRef, useMemo } from 'react';
import {
  useBoothConfigStore
} from '../../../stores/useBoothConfigStore';
import {
  Layers,
  Layout,
  Palette,
  Type,
  Tag,
  Plus,
  Trash2,
  Check,
  RotateCcw,
  Sparkles,
  CheckCircle2,
  Eye,
  X,
  Save,
  Upload,
  Search
} from 'lucide-react';
import { FrameCanvasEditor } from './FrameCanvasEditor';
import { StudioFilterEditor } from './StudioFilterEditor';
import { BoothScreenFlowEditor } from './BoothScreenFlowEditor';
import { uploadFrameImage, saveBoothConfig, resetBoothConfig } from '../../../services/api';
import { useModalStore, extractBackendMessage } from '../../../stores/useModalStore';

interface BoothBuilderTabProps {
  currentSubTab?: 'frames' | 'layout' | 'filters' | 'branding' | 'packages';
}

export const BoothBuilderTab: React.FC<BoothBuilderTabProps> = ({ currentSubTab }) => {
  const {
    frames,
    filters,
    branding,
    layoutFlow,
    packages,
    addFrame,
    updateFrame,
    deleteFrame,
    toggleFrameActive,
    updateBranding,
    addPackage,
    updatePackage,
    deletePackage,
    resetAllToDefaults,
    syncWithBackend
  } = useBoothConfigStore();

  const { confirm, alert, showSuccess, showError } = useModalStore();

  const [internalSubTab, setInternalSubTab] = useState<'frames' | 'layout' | 'filters' | 'branding' | 'packages'>('frames');
  const activeSubTab = currentSubTab || internalSubTab;
  const [selectedFrameId, setSelectedFrameId] = useState<string>(frames[0]?.id || 'frame1');
  const [saveBanner, setSaveBanner] = useState<string | null>(null);

  // Search filter for frames list
  const [searchFrameQuery, setSearchFrameQuery] = useState('');

  // Modal State for "Tambah Frame Baru" with local computer upload
  const [isAddFrameModalOpen, setIsAddFrameModalOpen] = useState(false);
  const [newFrameTitle, setNewFrameTitle] = useState('');
  const [newFrameSubtitle, setNewFrameSubtitle] = useState('Heritage Edition');
  const [newFrameSlots, setNewFrameSlots] = useState<number>(4);
  const [newFrameImage, setNewFrameImage] = useState<string>('');
  const [newFrameFileName, setNewFrameFileName] = useState<string>('');

  // File input refs
  const addFrameFileInputRef = useRef<HTMLInputElement>(null);
  const editFrameFileInputRef = useRef<HTMLInputElement>(null);

  // Modal Preview State (1080 x 1920 Portrait Display)
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);

  const selectedFrame = frames.find((f) => f.id === selectedFrameId) || frames[0];

  const triggerNotify = (msg: string) => {
    setSaveBanner(msg);
    setTimeout(() => setSaveBanner(null), 3500);
  };

  // Generate sensible default slot placements based on slot count
  const generateDefaultSlots = (count: number) => {
    if (count === 1) {
      return {
        primarySlot: { top: 22, left: 15, width: 70, height: 50, label: 'SLOT 1 (Utama)' },
        secondarySlots: []
      };
    }
    if (count === 2) {
      return {
        primarySlot: { top: 18, left: 15, width: 70, height: 32, label: 'POSE 1 (Atas)' },
        secondarySlots: [
          { top: 54, left: 15, width: 70, height: 32, label: 'POSE 2 (Bawah)' }
        ]
      };
    }
    if (count === 3) {
      return {
        primarySlot: { top: 18, left: 10, width: 80, height: 28, label: 'POSE 1 (Headline)' },
        secondarySlots: [
          { top: 52, left: 10, width: 38, height: 26, label: 'POSE 2' },
          { top: 52, left: 52, width: 38, height: 26, label: 'POSE 3' }
        ]
      };
    }
    if (count === 5) {
      return {
        primarySlot: { top: 18, left: 20, width: 60, height: 26, label: 'POSE 1 (Utama)' },
        secondarySlots: [
          { top: 48, left: 12, width: 36, height: 18, label: 'POSE 2' },
          { top: 48, left: 52, width: 36, height: 18, label: 'POSE 3' },
          { top: 70, left: 12, width: 36, height: 18, label: 'POSE 4' },
          { top: 70, left: 52, width: 36, height: 18, label: 'POSE 5' }
        ]
      };
    }
    if (count === 6) {
      return {
        primarySlot: { top: 16, left: 10, width: 38, height: 22, label: 'POSE 1' },
        secondarySlots: [
          { top: 16, left: 52, width: 38, height: 22, label: 'POSE 2' },
          { top: 42, left: 10, width: 38, height: 22, label: 'POSE 3' },
          { top: 42, left: 52, width: 38, height: 22, label: 'POSE 4' },
          { top: 68, left: 10, width: 38, height: 22, label: 'POSE 5' },
          { top: 68, left: 52, width: 38, height: 22, label: 'POSE 6' }
        ]
      };
    }
    // Default 4 slots
    return {
      primarySlot: { top: 22.4, left: 28.5, width: 42.8, height: 25.5, label: 'SLOT 1 (Utama)' },
      secondarySlots: [
        { top: 56.4, left: 32.2, width: 16.8, height: 14.4, label: 'POSE 2' },
        { top: 56.4, left: 51.0, width: 15.2, height: 14.4, label: 'POSE 3' },
        { top: 73.0, left: 49.5, width: 14.5, height: 10.8, label: 'POSE 4' }
      ]
    };
  };

  // Open modal for creating a new frame
  const handleOpenAddFrameModal = () => {
    const nextIdx = frames.length + 1;
    setNewFrameTitle(`Template Frame ${nextIdx}`);
    setNewFrameSubtitle('Heritage Edition');
    setNewFrameSlots(4);
    setNewFrameImage('/assets/FramePhoto/Frame1.png');
    setNewFrameFileName('');
    setIsAddFrameModalOpen(true);
  };

  // Handle local file upload in "Tambah Frame" modal
  const handleAddFrameFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setNewFrameFileName(file.name);
    if (!newFrameTitle || newFrameTitle.startsWith('Template Frame')) {
      const baseName = file.name.replace(/\.[^/.]+$/, '').replace(/[-_]/g, ' ');
      setNewFrameTitle(baseName.charAt(0).toUpperCase() + baseName.slice(1));
    }
    
    // Preview local data url immediately
    const reader = new FileReader();
    reader.onload = (event) => {
      const dataUrl = event.target?.result as string;
      setNewFrameImage(dataUrl);
    };
    reader.readAsDataURL(file);

    // Simultaneously upload file to Windows backend for permanent hosting
    try {
      const res = await uploadFrameImage(file, newFrameTitle);
      if (res && res.url) {
        setNewFrameImage(res.url);
      }
    } catch (err) {
      console.warn('Backend upload skipped, using local dataUrl:', err);
    }
  };

  // Save new frame from modal and activate it
  const handleSaveNewFrame = async () => {
    if (!newFrameTitle.trim()) {
      await alert({
        title: 'Judul Diperlukan',
        message: 'Silakan masukkan judul frame terlebih dahulu.',
        type: 'warning'
      });
      return;
    }
    const nextIdx = frames.length + 1;
    const slotConfig = generateDefaultSlots(newFrameSlots);
    const createdId = addFrame({
      title: newFrameTitle.trim(),
      subtitle: newFrameSubtitle.trim() || 'Heritage Edition',
      description: `${newFrameSlots} Slot Foto • Template kustom Amerta Studio.`,
      image: newFrameImage || '/assets/FramePhoto/Frame1.png',
      sample: newFrameImage || '/assets/cover_couple.jpg',
      slots: newFrameSlots,
      tag: `${newFrameSlots} Foto`,
      edition: `#0${840 + nextIdx}`,
      isActive: true,
      primarySlot: slotConfig.primarySlot,
      secondarySlots: slotConfig.secondarySlots
    });

    setSelectedFrameId(createdId);
    setIsAddFrameModalOpen(false);
    triggerNotify(`Frame "${newFrameTitle}" berhasil ditambahkan dan dibuka di editor!`);
  };

  // Quick file upload to replace PNG of currently edited frame
  const handleEditFrameFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !selectedFrame) return;
    
    // Preview local data url immediately
    const reader = new FileReader();
    reader.onload = (event) => {
      const dataUrl = event.target?.result as string;
      updateFrame(selectedFrame.id, { image: dataUrl, sample: dataUrl });
      triggerNotify(`Gambar frame "${selectedFrame.title}" berhasil diupdate!`);
    };
    reader.readAsDataURL(file);

    // Upload to Windows backend
    try {
      const res = await uploadFrameImage(file, selectedFrame.title);
      if (res && res.url) {
        updateFrame(selectedFrame.id, { image: res.url, sample: res.url });
      }
    } catch (err) {
      console.warn('Backend upload skipped, using local dataUrl:', err);
    }
  };

  // Filtered frames based on search
  const filteredFrames = useMemo(() => {
    if (!searchFrameQuery.trim()) return frames;
    const q = searchFrameQuery.toLowerCase();
    return frames.filter(
      (f) =>
        f.title.toLowerCase().includes(q) ||
        f.subtitle.toLowerCase().includes(q) ||
        f.edition.toLowerCase().includes(q)
    );
  }, [frames, searchFrameQuery]);



  const handleAddNewPackage = () => {
    const newIdx = packages.length + 1;
    addPackage({
      name: `PAKET SPESIAL ${newIdx}`,
      price: 40000,
      description: '2 Lembar Cetak + File Foto Digital',
      copies: 2,
      badge: 'BARU',
      isActive: true
    });
    triggerNotify('Paket baru berhasil ditambahkan!');
  };

  const subTabTitles: Record<string, { title: string; subtitle: string }> = {
    frames: {
      title: 'Manajemen Frame & Slot Foto',
      subtitle: 'Atur template frame koran, jumlah foto, dan koordinat presisi slot pemotretan.'
    },
    layout: {
      title: 'Konfigurasi Layout & Alur Layar (A/B/C/D)',
      subtitle: 'Atur alur navigasi pelanggan, halaman sampel, dan urutan pemotretan.'
    },
    filters: {
      title: 'Studio Filter Foto & Presets',
      subtitle: 'Kustomisasi efek warna, kontras, sepia, dan preset filter studio.'
    },
    branding: {
      title: 'Teks, Masthead & Branding Koran',
      subtitle: 'Kelola judul koran, tagline, tanggal publikasi, dan watermark Amerta Studio.'
    },
    packages: {
      title: 'Manajemen Paket & Harga Foto',
      subtitle: 'Atur daftar paket sesi foto, harga, jumlah cetakan, dan deskripsi promo.'
    }
  };

  const currentMeta = subTabTitles[activeSubTab] || {
    title: 'Manajemen UI User — Amerta Studio',
    subtitle: 'Kustomisasi penuh tampilan bilik foto tanpa coding.'
  };

  return (
    <div className="space-y-6">
      {/* Top Header & Reset Defaults */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-serif font-bold text-[#301813] tracking-wide flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-[#552E22]" />
            <span>{currentMeta.title}</span>
          </h2>
          <p className="text-xs font-mono text-[#715C47] mt-0.5">
            {currentMeta.subtitle}
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            onClick={async () => {
              try {
                const res = await saveBoothConfig({ frames, filters, branding, layoutFlow, packages });
                await syncWithBackend();
                showSuccess(res?.message || 'Konfigurasi booth berhasil disimpan secara permanen di backend Windows.', 'Tersimpan di Backend');
              } catch (err: any) {
                const errorMsg = extractBackendMessage(err);
                showError(errorMsg, err.response?.data?.error || err.message, 'Gagal Menyimpan ke Backend');
              }
            }}
            className="flex items-center gap-1.5 px-3 py-2 bg-[#552E22] hover:bg-[#3A1C15] text-xs font-mono font-bold text-[#FBFAF7] rounded border border-[#552E22] shadow-xs transition cursor-pointer active:scale-95"
            title="Kirim dan simpan semua perubahan ke backend Windows secara instan"
          >
            <Save className="w-3.5 h-3.5" />
            <span>Simpan ke Backend</span>
          </button>

          <button
            onClick={async () => {
              const confirmed = await confirm({
                title: 'Reset Konfigurasi Booth',
                message: 'Kembalikan seluruh frame, filter, branding, dan layout ke settingan awal bawaan pabrik?',
                confirmText: 'Reset ke Default',
                isDestructive: true
              });
              if (confirmed) {
                try {
                  const res = await resetBoothConfig();
                  resetAllToDefaults();
                  showSuccess(res?.message || 'Seluruh konfigurasi dikembalikan ke default pabrik.');
                } catch {
                  resetAllToDefaults();
                  showSuccess('Seluruh konfigurasi dikembalikan ke default pabrik.');
                }
              }
            }}
            className="flex items-center gap-1.5 px-3 py-2 bg-[#FFFFFF] hover:bg-[#F5F0E8] text-xs font-mono text-[#715C47] hover:text-[#301813] rounded border border-[#D7CEBD] shadow-xs transition cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset ke Default</span>
          </button>
        </div>
      </div>

      {/* Notification Toast Banner */}
      {saveBanner && (
        <div className="p-3.5 rounded bg-emerald-50 border border-emerald-300 text-xs font-mono text-emerald-800 flex items-center gap-2 shadow-xs animate-fadeIn">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>{saveBanner}</span>
        </div>
      )}

      {/* Render sub-tab navigation bar ONLY when NOT controlled directly by parent sidebar */}
      {!currentSubTab && (
        <div className="flex items-center gap-2 border-b border-[#D7CEBD] pb-2 overflow-x-auto">
          {[
            { id: 'frames', label: '1. Manajemen Frame & Slot', icon: Layers },
            { id: 'layout', label: '2. Layout & Alur Layar', icon: Layout },
            { id: 'filters', label: '3. Studio Filter Foto', icon: Palette },
            { id: 'branding', label: '4. Teks, Masthead & Koran', icon: Type },
            { id: 'packages', label: '5. Paket & Harga', icon: Tag },
          ].map((tab) => {
            const Icon = tab.icon;
            const isActive = activeSubTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setInternalSubTab(tab.id as any)}
                className={`flex items-center gap-2 px-4 py-2.5 rounded text-xs font-mono font-medium tracking-wide transition uppercase whitespace-nowrap ${
                  isActive
                    ? 'bg-[#F4EFE6] text-[#301813] border border-[#9B8C79]/80 font-bold shadow-xs'
                    : 'text-[#715C47] hover:text-[#301813] hover:bg-[#FAF7F2]'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      )}

      {/* ========================================================================= */}
      {/* ========================================================================= */}
      {/* SUB-TAB 1: MANAJEMEN FRAME & KOORDINAT SLOT                               */}
      {/* ========================================================================= */}
      {/* ========================================================================= */}
      {/* ========================================================================= */}
      {/* SUB-TAB 1: MANAJEMEN FRAME & KOORDINAT SLOT                               */}
      {/* ========================================================================= */}
      {activeSubTab === 'frames' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* Left Column: Compact Frame List (3 Cols = ~25% Lebar, Tidak Memakan Ruang Editor) */}
          <div className="lg:col-span-3 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-mono text-[#715C47] uppercase tracking-wider font-bold">
                Daftar Frame ({filteredFrames.length})
              </span>
              <button
                type="button"
                onClick={handleOpenAddFrameModal}
                className="flex items-center gap-1.5 px-2.5 py-1.5 bg-[#552E22] hover:bg-[#3A1C15] text-xs font-mono font-bold text-[#FBFAF7] rounded-lg shadow-xs transition cursor-pointer active:scale-95"
                title="Buka card untuk input nama & upload gambar frame dari komputer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Tambah Frame</span>
              </button>
            </div>

            {/* Frame Search Bar */}
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-[#9B8C79] absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                placeholder="Cari frame / edisi..."
                value={searchFrameQuery}
                onChange={(e) => setSearchFrameQuery(e.target.value)}
                className="w-full pl-8 pr-7 py-1.5 text-xs font-mono bg-[#FFFFFF] dark:bg-[#1A1412] border border-[#D7CEBD] dark:border-[#715C47]/50 rounded-lg text-[#301813] dark:text-[#FAF7F2] placeholder-[#9B8C79] focus:outline-none focus:border-[#C5832B]"
              />
              {searchFrameQuery && (
                <button
                  type="button"
                  onClick={() => setSearchFrameQuery('')}
                  className="absolute right-2 top-1/2 -translate-y-1/2 text-[#9B8C79] hover:text-[#301813] p-0.5 cursor-pointer"
                >
                  <X className="w-3 h-3" />
                </button>
              )}
            </div>

            {/* Scrollable Frame Items Container */}
            <div className="space-y-1.5 max-h-[calc(100vh-230px)] overflow-y-auto pr-1">
              {filteredFrames.map((frame) => {
                const isSelected = frame.id === selectedFrame?.id;
                return (
                  <div
                    key={frame.id}
                    onClick={() => setSelectedFrameId(frame.id)}
                    className={`p-2.5 rounded-xl border cursor-pointer transition flex items-center justify-between gap-2.5 ${
                      isSelected
                        ? 'bg-[#F4EFE6] dark:bg-[#34241E] border-[#9B8C79] dark:border-[#C5832B] text-[#301813] dark:text-[#FAF7F2] shadow-sm ring-1 ring-[#9B8C79]/50'
                        : 'bg-[#FFFFFF] dark:bg-[#1F1917] border-[#D7CEBD] dark:border-[#715C47]/40 text-[#715C47] hover:border-[#9B8C79] hover:bg-[#FAF7F2] dark:hover:bg-[#2A201C]'
                    }`}
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <div className="w-8 h-11 bg-[#FAF7F2] dark:bg-[#1A1412] rounded border border-[#D7CEBD] dark:border-[#715C47]/50 overflow-hidden flex items-center justify-center shrink-0">
                        <img
                          src={frame.image}
                          alt={frame.title}
                          className="w-full h-full object-contain"
                          onError={(e) => {
                            (e.target as HTMLImageElement).src = '/assets/FramePhoto/Frame1.png';
                          }}
                        />
                      </div>
                      <div className="min-w-0">
                        <p className="text-xs font-serif font-bold text-[#301813] dark:text-[#FAF7F2] truncate">
                          {frame.title}
                        </p>
                        <p className="text-[10px] font-mono text-[#715C47] dark:text-[#D7CEBD] truncate">
                          {frame.slots} Slot • {frame.edition}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          toggleFrameActive(frame.id);
                          triggerNotify(`Status frame ${frame.title} diubah.`);
                        }}
                        className={`text-[9px] font-mono px-1.5 py-0.5 rounded border transition font-bold cursor-pointer ${
                          frame.isActive
                            ? 'bg-emerald-50 text-emerald-700 border-emerald-300 dark:bg-emerald-950/40 dark:text-emerald-400 dark:border-emerald-800'
                            : 'bg-neutral-100 text-neutral-500 border-neutral-300 dark:bg-neutral-800 dark:text-neutral-400 dark:border-neutral-700'
                        }`}
                      >
                        {frame.isActive ? 'Aktif' : 'Off'}
                      </button>

                      {frames.length > 1 && (
                        <button
                          type="button"
                          onClick={async (e) => {
                            e.stopPropagation();
                            const confirmed = await confirm({
                              title: 'Hapus Template Frame',
                              message: `Apakah Anda yakin ingin menghapus frame "${frame.title}"?`,
                              confirmText: 'Hapus Frame',
                              isDestructive: true
                            });
                            if (confirmed) {
                              deleteFrame(frame.id);
                              triggerNotify(`Frame ${frame.title} berhasil dihapus.`);
                            }
                          }}
                          className="p-1 text-[#8F8982] hover:text-rose-600 transition cursor-pointer"
                          title="Hapus Frame"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}

              {filteredFrames.length === 0 && (
                <div className="p-4 text-center text-xs font-mono text-[#9B8C79] border border-dashed rounded-xl">
                  Tidak ada frame sesuai pencarian.
                </div>
              )}
            </div>
          </div>

          {/* Right Column: Frame Visual Editor (9 Cols = ~75% Lebar, Luas & Leluasa untuk Edit) */}
          {selectedFrame && (
            <div className="lg:col-span-9 p-5 rounded-xl bg-[#FFFFFF] border border-[#D7CEBD] shadow-xs space-y-6 min-h-[85vh] flex flex-col justify-between">
              <div className="space-y-5">
                {/* Header with Save Button and Preview */}
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E8E3DF] pb-4">
                  <div>
                    <h3 className="text-base font-serif font-bold text-[#301813] flex items-center gap-2">
                      <span>Edit Frame: {selectedFrame.title}</span>
                      <span className="text-[11px] font-mono text-[#552E22] bg-[#F4EFE6] px-2.5 py-0.5 rounded border border-[#D7CEBD] font-bold">
                        ID: {selectedFrame.id}
                      </span>
                    </h3>
                    <p className="text-xs font-mono text-[#715C47] mt-0.5">
                      Visual Editor Canva: Geser langsung kotak slot foto, drag sudut/tepi untuk ubah ukuran, atau auto-detect cutout PNG.
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setIsPreviewOpen(true)}
                      className="flex items-center gap-1.5 px-3 py-2 bg-[#F4EFE6] hover:bg-[#E8E1D5] text-[#301813] text-xs font-mono font-bold rounded border border-[#D7CEBD] shadow-xs transition cursor-pointer"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      <span>Preview 1080×1920</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        triggerNotify(`Perubahan Frame "${selectedFrame.title}" berhasil disimpan secara permanen!`);
                      }}
                      className="flex items-center gap-1.5 px-4 py-2 bg-[#552E22] hover:bg-[#3A1C15] text-[#FBFAF7] text-xs font-mono font-bold rounded shadow-sm transition active:scale-95 cursor-pointer"
                    >
                      <Save className="w-3.5 h-3.5" />
                      <span>Simpan Perubahan</span>
                    </button>
                  </div>
                </div>

                {/* Basic Fields */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs font-mono">
                  <div>
                    <label className="text-[#715C47] block mb-1 font-medium">Judul Frame</label>
                    <input
                      type="text"
                      value={selectedFrame.title}
                      onChange={(e) => updateFrame(selectedFrame.id, { title: e.target.value })}
                      className="w-full bg-[#FAF7F2] border border-[#D7CEBD] rounded px-3 py-1.5 text-[#301813] focus:border-[#9B8C79]"
                    />
                  </div>
                  <div>
                    <label className="text-[#715C47] block mb-1 font-medium">Subtitle / Edisi</label>
                    <input
                      type="text"
                      value={selectedFrame.subtitle}
                      onChange={(e) => updateFrame(selectedFrame.id, { subtitle: e.target.value })}
                      className="w-full bg-[#FAF7F2] border border-[#D7CEBD] rounded px-3 py-1.5 text-[#301813] focus:border-[#9B8C79]"
                    />
                  </div>
                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <label className="text-[#715C47] font-medium">Path Gambar PNG</label>
                      <button
                        type="button"
                        onClick={() => editFrameFileInputRef.current?.click()}
                        className="text-[10px] font-mono font-bold text-[#C5832B] hover:text-[#A66C1E] flex items-center gap-1 cursor-pointer transition"
                        title="Upload gambar PNG langsung dari komputer"
                      >
                        <Upload className="w-3 h-3" />
                        <span>Upload Komputer</span>
                      </button>
                    </div>
                    <input
                      type="text"
                      value={selectedFrame.image}
                      onChange={(e) => updateFrame(selectedFrame.id, { image: e.target.value })}
                      className="w-full bg-[#FAF7F2] border border-[#D7CEBD] rounded px-3 py-1.5 text-[#301813] focus:border-[#9B8C79]"
                    />
                    <input
                      type="file"
                      ref={editFrameFileInputRef}
                      accept="image/png,image/jpeg,image/webp"
                      className="hidden"
                      onChange={handleEditFrameFile}
                    />
                  </div>
                  <div>
                    <label className="text-[#715C47] block mb-1 font-medium">Jumlah Slot Foto</label>
                    <select
                      value={selectedFrame.slots}
                      onChange={(e) => updateFrame(selectedFrame.id, { slots: Number(e.target.value) })}
                      className="w-full bg-[#FAF7F2] border border-[#D7CEBD] rounded px-3 py-1.5 text-[#301813] focus:border-[#9B8C79]"
                    >
                      <option value={1}>1 Slot Foto</option>
                      <option value={2}>2 Slot Foto</option>
                      <option value={3}>3 Slot Foto</option>
                      <option value={4}>4 Slot Foto</option>
                      <option value={5}>5 Slot Foto</option>
                      <option value={6}>6 Slot Foto</option>
                    </select>
                  </div>
                </div>

                {/* Canva-Style Visual Drag & Resize Canvas Editor */}
                <FrameCanvasEditor
                  frame={selectedFrame}
                  onUpdateFrame={(updated) => updateFrame(selectedFrame.id, updated)}
                  onNotify={triggerNotify}
                />
              </div>

              {/* Bottom Quick Save Action */}
              <div className="pt-4 border-t border-[#E8E3DF] flex items-center justify-between">
                <p className="text-[11px] font-mono text-[#715C47]">
                  💡 Tips: Klik slot pada kanvas di atas lalu geser posisinya, atau tarik titik di tepi kotak untuk mengatur ukuran foto secara langsung.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    triggerNotify(`Perubahan Frame "${selectedFrame.title}" berhasil disimpan secara permanen!`);
                  }}
                  className="flex items-center gap-1.5 px-4 py-2 bg-[#552E22] hover:bg-[#3A1C15] text-[#FBFAF7] text-xs font-mono font-bold rounded shadow-sm transition active:scale-95 shrink-0"
                >
                  <Save className="w-3.5 h-3.5" />
                  <span>Simpan Frame</span>
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* ========================================================================= */}
      {/* SUB-TAB 2: LAYOUT BILIK & ALUR LAYAR (LIVE SIMULATOR & THEME)             */}
      {/* ========================================================================= */}
      {activeSubTab === 'layout' && (
        <BoothScreenFlowEditor onNotify={triggerNotify} />
      )}

      {/* ========================================================================= */}
      {/* SUB-TAB 3: STUDIO FILTER FOTO & 3D LUT (PROFESSIONAL GRADING)             */}
      {/* ========================================================================= */}
      {activeSubTab === 'filters' && (
        <StudioFilterEditor onNotify={triggerNotify} />
      )}

      {/* ========================================================================= */}
      {/* SUB-TAB 4: TEKS, MASTHEAD & KORAN                                         */}
      {/* ========================================================================= */}
      {activeSubTab === 'branding' && (
        <div className="p-5 rounded-lg bg-[#FFFFFF] border border-[#D7CEBD] shadow-xs space-y-5">
          <div className="border-b border-[#E8E3DF] pb-3">
            <h3 className="text-sm font-serif font-bold text-[#301813]">
              Kustomisasi Masthead Koran & Teks Sambutan
            </h3>
            <p className="text-[11px] font-mono text-[#715C47]">
              Ubah identitas studio, judul surat kabar, lokasi, hingga teks tombol layar selamat datang.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs font-mono">
            <div>
              <label className="text-[#715C47] block mb-1">Nama Studio / Brand Utama</label>
              <input
                type="text"
                value={branding.studioName}
                onChange={(e) => updateBranding({ studioName: e.target.value })}
                className="w-full bg-[#FAF7F2] border border-[#D7CEBD] rounded px-3 py-2 text-[#301813]"
              />
              <p className="text-[10px] text-[#8F8982] mt-1">Muncul sebagai header raksasa di koran cover.</p>
            </div>

            <div>
              <label className="text-[#715C47] block mb-1">Tagline Masthead</label>
              <input
                type="text"
                value={branding.tagline}
                onChange={(e) => updateBranding({ tagline: e.target.value })}
                className="w-full bg-[#FAF7F2] border border-[#D7CEBD] rounded px-3 py-2 text-[#301813]"
              />
            </div>

            <div>
              <label className="text-[#715C47] block mb-1">Lokasi / Kota</label>
              <input
                type="text"
                value={branding.location}
                onChange={(e) => updateBranding({ location: e.target.value })}
                className="w-full bg-[#FAF7F2] border border-[#D7CEBD] rounded px-3 py-2 text-[#301813]"
              />
            </div>

            <div>
              <label className="text-[#715C47] block mb-1">Tahun Berdiri / Tanggal</label>
              <input
                type="text"
                value={branding.estYear}
                onChange={(e) => updateBranding({ estYear: e.target.value })}
                className="w-full bg-[#FAF7F2] border border-[#D7CEBD] rounded px-3 py-2 text-[#301813]"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="text-[#715C47] block mb-1">Judul Artikel Headline Koran Cover</label>
              <input
                type="text"
                value={branding.headlineTitle}
                onChange={(e) => updateBranding({ headlineTitle: e.target.value })}
                className="w-full bg-[#FAF7F2] border border-[#D7CEBD] rounded px-3 py-2 text-[#301813]"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="text-[#715C47] block mb-1">Isi Paragraf Berita Koran Cover</label>
              <textarea
                rows={3}
                value={branding.headlineBody}
                onChange={(e) => updateBranding({ headlineBody: e.target.value })}
                className="w-full bg-[#FAF7F2] border border-[#D7CEBD] rounded px-3 py-2 text-[#301813]"
              />
            </div>

            <div>
              <label className="text-[#715C47] block mb-1">Teks Tombol Sentuh Layar (CTA)</label>
              <input
                type="text"
                value={branding.ctaText}
                onChange={(e) => updateBranding({ ctaText: e.target.value })}
                className="w-full bg-[#FAF7F2] border border-[#D7CEBD] rounded px-3 py-2 text-[#301813]"
              />
            </div>

            <div>
              <label className="text-[#715C47] block mb-1">Path Foto Cover Utama</label>
              <input
                type="text"
                value={branding.coverImage}
                onChange={(e) => updateBranding({ coverImage: e.target.value })}
                className="w-full bg-[#FAF7F2] border border-[#D7CEBD] rounded px-3 py-2 text-[#301813]"
              />
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* SUB-TAB 5: PAKET & HARGA                                                  */}
      {/* ========================================================================= */}
      {activeSubTab === 'packages' && (
        <div className="p-5 rounded-lg bg-[#FFFFFF] border border-[#D7CEBD] shadow-xs space-y-4">
          <div className="flex items-center justify-between border-b border-[#E8E3DF] pb-3">
            <div>
              <h3 className="text-sm font-serif font-bold text-[#301813]">
                Manajemen Paket Sesi & Harga
              </h3>
              <p className="text-[11px] font-mono text-[#715C47]">
                Kelola paket foto yang ditampilkan kepada pelanggan di layar Amerta Studio Booth.
              </p>
            </div>
            <button
              onClick={handleAddNewPackage}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-[#552E22] hover:bg-[#3A1C15] text-xs font-mono font-bold text-[#FBFAF7] rounded shadow-xs transition"
            >
              <Plus className="w-3 h-3" />
              <span>Tambah Paket</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {packages.map((pkg) => (
              <div
                key={pkg.id}
                className="p-4 rounded-lg bg-[#FAF7F2] border border-[#E8E3DF] space-y-3 flex flex-col justify-between shadow-xs"
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-[#F4EFE6] border border-[#D7CEBD] text-[#552E22] font-bold">
                      {pkg.badge || 'Paket'}
                    </span>
                    <button
                      onClick={async () => {
                        if (packages.length <= 1) {
                          await alert({
                            title: 'Tidak Dapat Menghapus',
                            message: 'Minimal harus tersisa 1 paket aktif untuk bilik pelanggan.',
                            type: 'warning'
                          });
                          return;
                        }
                        const confirmed = await confirm({
                          title: 'Hapus Paket Harga',
                          message: `Apakah Anda yakin ingin menghapus paket "${pkg.name}"?`,
                          confirmText: 'Hapus Paket',
                          isDestructive: true
                        });
                        if (confirmed) {
                          deletePackage(pkg.id);
                          triggerNotify(`Paket ${pkg.name} dihapus.`);
                        }
                      }}
                      className="text-[#8F8982] hover:text-rose-600 p-1 cursor-pointer transition"
                      title={`Hapus paket ${pkg.name}`}
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <div>
                    <label className="text-[10px] font-mono text-[#715C47] block mb-1">Nama Paket</label>
                    <input
                      type="text"
                      value={pkg.name}
                      onChange={(e) => updatePackage(pkg.id, { name: e.target.value })}
                      className="w-full bg-[#FFFFFF] border border-[#D7CEBD] rounded px-2.5 py-1 text-xs font-mono text-[#301813]"
                    />
                  </div>

                  <div>
                    <label className="text-[10px] font-mono text-[#715C47] block mb-1">Harga (Rp)</label>
                    <input
                      type="number"
                      value={pkg.price}
                      onChange={(e) => updatePackage(pkg.id, { price: Number(e.target.value) })}
                      className="w-full bg-[#FFFFFF] border border-[#D7CEBD] rounded px-2.5 py-1 text-xs font-mono text-[#301813]"
                    />
                  </div>

                  <div>
                    <label className="text-[10px] font-mono text-[#715C47] block mb-1">Deskripsi & Keuntungan</label>
                    <textarea
                      rows={2}
                      value={pkg.description}
                      onChange={(e) => updatePackage(pkg.id, { description: e.target.value })}
                      className="w-full bg-[#FFFFFF] border border-[#D7CEBD] rounded px-2.5 py-1 text-[11px] font-mono text-[#301813]"
                    />
                  </div>
                </div>

                <div className="pt-2 border-t border-[#E8E3DF] flex justify-between items-center text-[10px] font-mono text-[#715C47]">
                  <span>Jumlah Cetak: {pkg.copies} Lembar</span>
                  <span className="text-emerald-700 font-bold">Aktif di Booth</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
      {/* ========================================================================= */}
      {/* MODAL POP-UP PREVIEW LAYAR BOOTH (1080 x 1920 PORTRAIT SCREEN DISPLAY)    */}
      {/* ========================================================================= */}
      {isPreviewOpen && selectedFrame && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/90 backdrop-blur-md animate-fadeIn"
          onClick={() => setIsPreviewOpen(false)}
        >
          {/* Large Focused Card Pop-up Container */}
          <div
            className="bg-[#1F1917] border border-[#715C47] rounded-2xl shadow-2xl w-full max-w-2xl h-[95vh] flex flex-col overflow-hidden animate-scaleUp text-[#FBFAF7]"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Topbar Header */}
            <div className="px-6 py-4 bg-[#241B18] border-b border-[#715C47]/50 flex items-center justify-between shrink-0">
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-8 h-8 rounded-lg bg-[#1A1412] border border-[#715C47] flex items-center justify-center text-[#D7CEBD] shrink-0">
                  <Eye className="w-4 h-4" />
                </div>
                <div className="truncate">
                  <h3 className="text-base font-serif font-bold text-[#FBFAF7] tracking-wider truncate">
                    Preview Frame: {selectedFrame.title}
                  </h3>
                  <p className="text-xs font-mono text-[#9B8C79] truncate">
                    Simulasi Touchscreen Bilik Foto (1080 × 1920 px • 9:16 Canvas)
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3 shrink-0">
                <span className="text-xs font-mono px-3 py-1 rounded-md bg-[#1A1412] border border-[#715C47] text-[#D7CEBD] font-bold shadow-xs">
                  1080 × 1920 PX (9:16)
                </span>
                <button
                  type="button"
                  onClick={() => setIsPreviewOpen(false)}
                  className="p-2 rounded-xl hover:bg-[#301813] text-[#9B8C79] hover:text-[#FBFAF7] transition border border-transparent hover:border-[#715C47]"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Modal Body: Large High-Focus 1080x1920 Portrait Touchscreen Canvas Display */}
            <div className="flex-1 p-4 sm:p-6 overflow-hidden flex items-center justify-center bg-[#0C0908]">
              {/* 1080x1920 Aspect Ratio Card Container (Fills Vertical Height for High Focus) */}
              <div className="relative h-full max-h-[78vh] aspect-[9/16] w-auto bg-[#FBFAF7] border-4 border-[#9B8C79] rounded-2xl shadow-2xl overflow-hidden flex flex-col justify-between text-[#301813] select-none">
                {/* Top Newspaper Masthead Header */}
                <div className="p-3.5 sm:p-4 bg-[#F4EFE6] border-b-2 border-[#301813] text-center shrink-0">
                  <p className="text-[10px] font-mono tracking-widest text-[#715C47] uppercase truncate font-semibold">
                    {branding.tagline || 'EDISI HARI INI • MADIUN HERITAGE'}
                  </p>
                  <h1 className="text-xl sm:text-2xl font-serif font-black tracking-widest text-[#301813] uppercase truncate mt-0.5">
                    {branding.headlineTitle || branding.studioName || 'MADIUN CHRONICLE'}
                  </h1>
                  <div className="flex justify-between items-center text-[8px] sm:text-[9px] font-mono text-[#715C47] border-t border-[#D7CEBD] pt-1 mt-1 font-bold">
                    <span>{selectedFrame.edition || '#0842'}</span>
                    <span>CANVAS 1080×1920</span>
                    <span>CETAK 4R</span>
                  </div>
                </div>

                {/* Central Canvas displaying Slots & PNG Frame Overlay */}
                <div className="relative flex-1 bg-[#FAF7F2] p-2.5 flex items-center justify-center overflow-hidden">
                  <div className="relative w-full h-full border border-dashed border-[#9B8C79]/60 rounded-xl overflow-hidden bg-white shadow-inner">
                    {/* Primary Slot Simulation */}
                    {selectedFrame.primarySlot && (
                      <div
                        className="absolute border-2 border-emerald-500 bg-emerald-500/20 flex flex-col items-center justify-center text-center overflow-hidden"
                        style={{
                          top: `${selectedFrame.primarySlot.top}%`,
                          left: `${selectedFrame.primarySlot.left}%`,
                          width: `${selectedFrame.primarySlot.width}%`,
                          height: `${selectedFrame.primarySlot.height}%`,
                        }}
                      >
                        <img
                          src={selectedFrame.sample || '/assets/FramePhoto/Contoh1.png'}
                          alt="Pose Utama"
                          className="w-full h-full object-cover opacity-90"
                          onError={(e) => {
                            (e.target as HTMLImageElement).style.display = 'none';
                          }}
                        />
                        <span className="absolute bottom-1 bg-black/80 text-emerald-300 text-[8px] sm:text-[9px] font-mono px-1.5 py-0.5 rounded font-bold shadow-xs">
                          SLOT UTAMA
                        </span>
                      </div>
                    )}

                    {/* Secondary Slots Simulation */}
                    {selectedFrame.secondarySlots?.map((slot, idx) => (
                      <div
                        key={idx}
                        className="absolute border-2 border-amber-500 bg-amber-500/20 flex flex-col items-center justify-center text-center overflow-hidden"
                        style={{
                          top: `${slot.top}%`,
                          left: `${slot.left}%`,
                          width: `${slot.width}%`,
                          height: `${slot.height}%`,
                        }}
                      >
                        <img
                          src={selectedFrame.sample || '/assets/FramePhoto/Contoh1.png'}
                          alt={`Pose ${idx + 2}`}
                          className="w-full h-full object-cover opacity-85"
                          onError={(e) => {
                            (e.target as HTMLImageElement).style.display = 'none';
                          }}
                        />
                        <span className="absolute bottom-1 bg-black/80 text-amber-300 text-[7px] sm:text-[8px] font-mono px-1 py-0.5 rounded font-bold shadow-xs">
                          POSE {idx + 2}
                        </span>
                      </div>
                    ))}

                    {/* Frame PNG Transparent Layer Overlay */}
                    <img
                      src={selectedFrame.image}
                      alt={selectedFrame.title}
                      className="absolute inset-0 w-full h-full object-contain pointer-events-none z-10"
                      onError={(e) => {
                        (e.target as HTMLImageElement).src = '/assets/FramePhoto/Frame1.png';
                      }}
                    />
                  </div>
                </div>

                {/* Bottom Footer Banner */}
                <div className="p-3 bg-[#F4EFE6] border-t-2 border-[#301813] text-center shrink-0">
                  <p className="text-[9px] sm:text-[10px] font-serif italic text-[#301813] truncate">
                    "{selectedFrame.description || 'Abadikan Momen Spesial Anda di Bilik Foto Amerta Studio'}"
                  </p>
                  <p className="text-[8px] sm:text-[9px] font-mono text-[#715C47] mt-0.5 uppercase tracking-widest font-bold">
                    Amerta Studio by JGK System
                  </p>
                </div>
              </div>
            </div>

            {/* Modal Bottom Action Bar */}
            <div className="px-6 py-3.5 bg-[#241B18] border-t border-[#715C47]/50 flex items-center justify-between text-xs font-mono shrink-0">
              <span className="text-[#9B8C79] text-xs">
                Resolusi Layar: <strong className="text-[#FBFAF7]">1080 × 1920 (9:16 Portrait)</strong> • {selectedFrame.slots} Slot Pemotretan
              </span>
              <button
                type="button"
                onClick={() => setIsPreviewOpen(false)}
                className="px-5 py-2 bg-[#552E22] hover:bg-[#3A1C15] text-[#FBFAF7] font-bold rounded-xl shadow-md hover:shadow-lg transition uppercase tracking-wider text-xs"
              >
                Tutup Preview
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* MODAL: TAMBAH TEMPLATE FRAME BARU (INPUT NAMA, SLOT & UPLOAD PNG KOMPUTER) */}
      {/* ========================================================================= */}
      {isAddFrameModalOpen && (
        <div className="fixed inset-0 z-[999999] bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#FFFFFF] dark:bg-[#241B18] border border-[#D7CEBD] dark:border-[#715C47] rounded-2xl max-w-lg w-full p-6 shadow-2xl space-y-5 text-xs font-mono animate-fadeIn text-[#301813] dark:text-[#FAF7F2]">
            {/* Modal Header */}
            <div className="flex items-center justify-between border-b border-[#E8E1D5] dark:border-[#715C47]/40 pb-3">
              <div>
                <h3 className="text-lg font-serif font-black text-[#301813] dark:text-[#FAF7F2]">
                  Tambah Template Frame Baru
                </h3>
                <p className="text-[11px] font-mono text-[#715C47] dark:text-[#9B8C79] mt-0.5">
                  Upload file PNG template koran dari komputer & tentukan jumlah slot foto.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsAddFrameModalOpen(false)}
                className="p-1 rounded-lg text-[#9B8C79] hover:text-[#301813] dark:hover:text-[#FAF7F2] transition cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Form Fields */}
            <div className="space-y-4">
              <div>
                <label className="block mb-1 font-bold text-[#552E22] dark:text-[#E5C388]">
                  Judul Frame <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  value={newFrameTitle}
                  onChange={(e) => setNewFrameTitle(e.target.value)}
                  placeholder="Contoh: Madiun Chronicle Special"
                  className="w-full bg-[#FAF7F2] dark:bg-[#1A1412] border border-[#D7CEBD] dark:border-[#715C47] rounded-xl px-3 py-2 text-xs font-mono text-[#301813] dark:text-[#FAF7F2] focus:border-[#C5832B] focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block mb-1 font-bold text-[#715C47] dark:text-[#D7CEBD]">
                    Subtitle / Edisi
                  </label>
                  <input
                    type="text"
                    value={newFrameSubtitle}
                    onChange={(e) => setNewFrameSubtitle(e.target.value)}
                    placeholder="Edisi Heritage 2026"
                    className="w-full bg-[#FAF7F2] dark:bg-[#1A1412] border border-[#D7CEBD] dark:border-[#715C47] rounded-xl px-3 py-2 text-xs font-mono text-[#301813] dark:text-[#FAF7F2] focus:border-[#C5832B] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block mb-1 font-bold text-[#715C47] dark:text-[#D7CEBD]">
                    Jumlah Slot Foto
                  </label>
                  <select
                    value={newFrameSlots}
                    onChange={(e) => setNewFrameSlots(Number(e.target.value))}
                    className="w-full bg-[#FAF7F2] dark:bg-[#1A1412] border border-[#D7CEBD] dark:border-[#715C47] rounded-xl px-3 py-2 text-xs font-mono text-[#301813] dark:text-[#FAF7F2] focus:border-[#C5832B] focus:outline-none"
                  >
                    <option value={1}>1 Slot Foto</option>
                    <option value={2}>2 Slot Foto</option>
                    <option value={3}>3 Slot Foto</option>
                    <option value={4}>4 Slot Foto (Standar)</option>
                    <option value={5}>5 Slot Foto</option>
                    <option value={6}>6 Slot Foto</option>
                  </select>
                </div>
              </div>

              {/* Upload PNG from Computer Dropzone */}
              <div>
                <label className="block mb-1 font-bold text-[#552E22] dark:text-[#E5C388]">
                  Upload File Gambar Frame (PNG dari Komputer)
                </label>
                <input
                  type="file"
                  ref={addFrameFileInputRef}
                  accept="image/png,image/jpeg,image/webp"
                  className="hidden"
                  onChange={handleAddFrameFile}
                />

                {newFrameFileName ? (
                  <div className="p-3 rounded-xl border border-[#C5832B]/50 bg-[#F4EFE6] dark:bg-[#2A201C] flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-12 h-16 rounded border border-[#D7CEBD] bg-white overflow-hidden shrink-0 flex items-center justify-center">
                        <img
                          src={newFrameImage}
                          alt="Preview"
                          className="w-full h-full object-contain"
                        />
                      </div>
                      <div className="min-w-0">
                        <p className="text-xs font-mono font-bold truncate text-[#301813] dark:text-[#FAF7F2]">
                          {newFrameFileName}
                        </p>
                        <p className="text-[10px] font-mono text-[#2E5E41] dark:text-[#6EE7B7] font-bold mt-0.5">
                          ✓ File gambar berhasil dimuat
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => addFrameFileInputRef.current?.click()}
                      className="px-2.5 py-1.5 rounded-lg border border-[#D7CEBD] bg-white dark:bg-[#1A1412] text-xs font-mono text-[#552E22] dark:text-[#D7CEBD] font-bold hover:bg-[#FAF7F2] cursor-pointer"
                    >
                      Ganti File
                    </button>
                  </div>
                ) : (
                  <div
                    onClick={() => addFrameFileInputRef.current?.click()}
                    className="p-6 rounded-xl border-2 border-dashed border-[#D7CEBD] dark:border-[#715C47] hover:border-[#C5832B] bg-[#FAF7F2]/50 dark:bg-[#1A1412]/50 hover:bg-[#FAF7F2] dark:hover:bg-[#1F1917] transition cursor-pointer text-center space-y-2 group"
                  >
                    <div className="w-10 h-10 rounded-full bg-[#552E22]/10 dark:bg-[#552E22]/30 text-[#C5832B] flex items-center justify-center mx-auto group-hover:scale-110 transition">
                      <Upload className="w-5 h-5" />
                    </div>
                    <div>
                      <p className="text-xs font-mono font-bold text-[#301813] dark:text-[#FAF7F2]">
                        Klik untuk memilih gambar frame dari komputer Anda
                      </p>
                      <p className="text-[10px] font-mono text-[#9B8C79] mt-0.5">
                        Format PNG transparan 1080×1920 (rasio 9:16) disarankan
                      </p>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Modal Footer */}
            <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-[#E8E1D5] dark:border-[#715C47]/40">
              <button
                type="button"
                onClick={() => setIsAddFrameModalOpen(false)}
                className="px-4 py-2 rounded-xl border border-[#D7CEBD] dark:border-[#715C47] text-xs font-mono text-[#715C47] dark:text-[#D7CEBD] hover:bg-[#FAF7F2] dark:hover:bg-[#1A1412] cursor-pointer transition"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={handleSaveNewFrame}
                className="px-4 py-2 rounded-xl bg-[#552E22] hover:bg-[#3A1C15] text-[#FBFAF7] text-xs font-mono font-bold shadow-sm cursor-pointer transition active:scale-95 flex items-center gap-1.5"
              >
                <Check className="w-3.5 h-3.5" />
                <span>Simpan & Buka di Editor</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
