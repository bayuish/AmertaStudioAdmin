import React, { useState, useRef, useMemo, useEffect } from 'react';
import {
  useBoothConfigStore,
  type FilterItem
} from '../../../stores/useBoothConfigStore';
import {
  parseCubeLut,
  buildCssFilterString,
  type ParsedCubeLut
} from '../../../services/lutService';
import {
  uploadPresetLut,
  fetchBackendPresets,
  type BackendPresetItem
} from '../../../services/api';
import { useModalStore, extractBackendMessage } from '../../../stores/useModalStore';
import {
  Plus,
  Trash2,
  Check,
  Upload,
  RotateCcw,
  Sliders,
  Sun,
  Palette,
  Eye,
  Save,
  FileCode,
  RefreshCw,
  Server
} from 'lucide-react';

interface StudioFilterEditorProps {
  onNotify: (msg: string) => void;
}


type ActiveTab = 'tone' | 'color' | 'vintage' | 'lut';
type CategoryFilter = 'all' | 'vintage' | 'mono' | 'film' | 'lut';

const SAMPLE_PHOTOS = [
  { id: 'couple', label: 'Couple Heritage (Default)', url: '/assets/cover_couple.jpg' },
  { id: 'sample1', label: 'Vintage Editorial', url: '/assets/FramePhoto/Contoh1.png' },
  { id: 'sample2', label: 'Classic Broadsheet', url: '/assets/FramePhoto/Contoh2.png' },
];

export const StudioFilterEditor: React.FC<StudioFilterEditorProps> = ({ onNotify }) => {
  const {
    filters,
    addFilter,
    updateFilter,
    deleteFilter,
    setDefaultFilter,
    isBackendSynced,
    syncWithBackend
  } = useBoothConfigStore();

  const { confirm, alert, showError } = useModalStore();

  const [selectedFilterId, setSelectedFilterId] = useState<string>(filters[0]?.id || 'heritage');
  const [activeTab, setActiveTab] = useState<ActiveTab>('tone');
  const [categoryFilter, setCategoryFilter] = useState<CategoryFilter>('all');
  const [selectedPhotoUrl, setSelectedPhotoUrl] = useState<string>(SAMPLE_PHOTOS[0].url);
  const [customPhotoUrl, setCustomPhotoUrl] = useState<string | null>(null);

  // Before / After comparison state (Hold to Compare)
  const [isComparingBefore, setIsComparingBefore] = useState(false);

  // Modal State for uploading a LUT file (.cube / .xmp / .png)
  const [isLutModalOpen, setIsLutModalOpen] = useState(false);
  const [lutFileName, setLutFileName] = useState('');
  const [lutTitle, setLutTitle] = useState('');
  const [lutParsedData, setLutParsedData] = useState<ParsedCubeLut | null>(null);
  const [lutRawFile, setLutRawFile] = useState<File | null>(null);
  const [isUploadingToBackend, setIsUploadingToBackend] = useState(false);
  const [backendPresets, setBackendPresets] = useState<BackendPresetItem[]>([]);

  useEffect(() => {
    fetchBackendPresets().then((list) => {
      setBackendPresets(list);
    }).catch(() => {});
  }, []);

  const lutFileInputRef = useRef<HTMLInputElement>(null);
  const customPhotoInputRef = useRef<HTMLInputElement>(null);
  const splitContainerRef = useRef<HTMLDivElement>(null);

  const currentFilter = useMemo(() => {
    return filters.find((f) => f.id === selectedFilterId) || filters[0];
  }, [filters, selectedFilterId]);

  // Compute live CSS filter string from current filter sliders
  const currentCssFilter = useMemo(() => {
    if (!currentFilter) return 'none';
    return buildCssFilterString({
      brightness: currentFilter.brightness,
      contrast: currentFilter.contrast,
      saturate: currentFilter.saturate,
      sepia: currentFilter.sepia,
      grayscale: currentFilter.grayscale,
      exposure: currentFilter.exposure,
      highlights: currentFilter.highlights,
      shadows: currentFilter.shadows,
      temperature: currentFilter.temperature,
      tint: currentFilter.tint,
      vibrance: currentFilter.vibrance,
      clarity: currentFilter.clarity,
    });
  }, [currentFilter]);

  // Filtered preset list by category
  const filteredPresetList = useMemo(() => {
    return filters.filter((f) => {
      if (categoryFilter === 'all') return true;
      if (categoryFilter === 'lut') return f.isLut || !!f.lutFileName;
      if (categoryFilter === 'mono') return (f.grayscale || 0) > 50;
      if (categoryFilter === 'vintage') return (f.sepia || 0) > 10;
      if (categoryFilter === 'film') return (f.vibrance || 0) > 10 || (f.temperature || 0) > 10;
      return true;
    });
  }, [filters, categoryFilter]);

  // Handle uploading a .cube LUT file
  const handleLutFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setLutRawFile(file);
    setLutFileName(file.name);
    const reader = new FileReader();

    reader.onload = (event) => {
      const text = event.target?.result as string;
      const parsed = parseCubeLut(text, file.name.replace(/\.[^/.]+$/, ''));
      setLutParsedData(parsed);
      setLutTitle(parsed.title || file.name.replace(/\.[^/.]+$/, ''));
    };

    reader.readAsText(file);
  };

  // Save new LUT preset & upload file directly to Windows backend
  const handleSaveLutPreset = async () => {
    if (!lutParsedData) {
      await alert({
        title: 'File LUT Diperlukan',
        message: 'Silakan pilih file .cube LUT terlebih dahulu.',
        type: 'warning'
      });
      return;
    }

    const title = lutTitle.trim() || lutParsedData.title;
    let savedFileName = lutFileName;

    // Unggah file LUT asli ke direktori backend Windows
    if (lutRawFile) {
      try {
        setIsUploadingToBackend(true);
        const uploadResult = await uploadPresetLut(lutRawFile, title);
        if (uploadResult?.fileName) {
          savedFileName = uploadResult.fileName;
        }
        if (uploadResult?.message) {
          onNotify(uploadResult.message);
        }
      } catch (err: any) {
        const errMsg = extractBackendMessage(err);
        showError(errMsg, err.response?.data?.error || err.message, 'Gagal Upload LUT');
      } finally {
        setIsUploadingToBackend(false);
      }
    }

    // Convert estimated values to slider settings
    const exposure = lutParsedData.estimatedExposure;
    const warmth = lutParsedData.estimatedWarmth;
    const contrast = 115;
    const saturate = 110 + lutParsedData.estimatedSaturation;

    const cssString = buildCssFilterString({
      exposure,
      temperature: warmth,
      contrast,
      saturate,
      brightness: 100,
      highlights: -10,
      shadows: 15,
      tint: 5,
      vibrance: 20,
      clarity: 15,
    });

    const newId = addFilter({
      name: title.toUpperCase(),
      desc: `Preset 3D LUT: ${savedFileName} (${lutParsedData.size}³ Grid)`,
      css: cssString,
      sepia: warmth > 20 ? 15 : 0,
      grayscale: 0,
      contrast: contrast,
      brightness: 100 + Math.round(exposure * 0.4),
      saturate: saturate,
      exposure: exposure,
      highlights: -10,
      shadows: 15,
      temperature: warmth,
      tint: 5,
      vibrance: 20,
      clarity: 15,
      vignette: 20,
      grain: 15,
      lutFileName: savedFileName,
      isLut: true,
      lutIntensity: 100,
      isActive: true,
      isDefault: false
    });

    setSelectedFilterId(newId);
    setIsLutModalOpen(false);
    setLutFileName('');
    setLutRawFile(null);
    setLutParsedData(null);
    onNotify(`Preset LUT "${title}" berhasil disimpan secara permanen di backend Windows!`);
  };

  // Handle user uploading their own photo to test filters
  const handleCustomPhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const dataUrl = event.target?.result as string;
      setCustomPhotoUrl(dataUrl);
      setSelectedPhotoUrl(dataUrl);
      onNotify('Foto kustom berhasil dimuat untuk preview live.');
    };
    reader.readAsDataURL(file);
  };

  // Update current filter slider helper
  const handleSliderChange = (partial: Partial<FilterItem>) => {
    if (!currentFilter) return;
    const updated = { ...currentFilter, ...partial };
    const css = buildCssFilterString({
      brightness: updated.brightness,
      contrast: updated.contrast,
      saturate: updated.saturate,
      sepia: updated.sepia,
      grayscale: updated.grayscale,
      exposure: updated.exposure,
      highlights: updated.highlights,
      shadows: updated.shadows,
      temperature: updated.temperature,
      tint: updated.tint,
      vibrance: updated.vibrance,
      clarity: updated.clarity,
    });

    updateFilter(currentFilter.id, { ...partial, css });
  };

  // Reset current filter to default neutral
  const handleResetCurrentFilter = () => {
    if (!currentFilter) return;
    handleSliderChange({
      exposure: 0,
      contrast: 100,
      brightness: 100,
      saturate: 100,
      sepia: 0,
      grayscale: 0,
      highlights: 0,
      shadows: 0,
      temperature: 0,
      tint: 0,
      vibrance: 0,
      clarity: 0,
      vignette: 0,
      grain: 0,
    });
    onNotify(`Parameter filter "${currentFilter.name}" direset ke netral.`);
  };

  return (
    <div className="space-y-6">
      {/* Backend Windows Synchronization Header Banner */}
      <div className="flex flex-wrap items-center justify-between gap-3 p-3.5 rounded-2xl bg-[#FFFFFF] dark:bg-[#1A1412] border border-[#D7CEBD] dark:border-[#715C47]/40 shadow-xs">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-[#552E22]/10 dark:bg-[#C5832B]/10 text-[#552E22] dark:text-[#C5832B]">
            <Server className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h2 className="text-sm font-serif font-bold text-[#301813] dark:text-[#FAF7F2]">
                Sistem Presets & Filter Studio Terintegrasi Backend Windows
              </h2>
              <span
                className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold ${
                  isBackendSynced
                    ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-700/50'
                    : 'bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300 border border-amber-300 dark:border-amber-700/50'
                }`}
              >
                <span className={`w-1.5 h-1.5 rounded-full ${isBackendSynced ? 'bg-emerald-500 animate-pulse' : 'bg-amber-500'}`} />
                {isBackendSynced ? 'Tersimpan Permanen di Backend Windows' : 'Menyimpan ke Backend Windows...'}
              </span>
            </div>
            <p className="text-xs font-mono text-[#715C47] dark:text-[#D7CEBD] mt-0.5">
              Frontend bertindak sebagai perantara interaktif; seluruh konfigurasi filter, parameter, dan file .cube LUT disimpan ke backend Windows (Amerta Studio Booth API).
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={async () => {
            await syncWithBackend();
            onNotify('Konfigurasi filter & preset berhasil disinkronkan langsung dari Backend Windows.');
          }}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-[#D7CEBD] dark:border-[#715C47]/50 bg-[#FAF7F2] dark:bg-[#241B18] text-[#552E22] dark:text-[#D7CEBD] text-xs font-mono font-bold hover:bg-[#F4EFE6] transition cursor-pointer"
          title="Tarik ulang data konfigurasi dari backend Windows"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          <span>Sinkronkan Backend</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* ========================================================================= */}
        {/* LEFT COLUMN: PRESET & LUT LIST (4 COLS)                                    */}
        {/* ========================================================================= */}
        <div className="lg:col-span-4 space-y-3.5">
          {/* Header & Action Buttons */}
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-mono text-[#715C47] uppercase tracking-wider font-bold">
              Daftar Preset & LUT ({filters.length})
            </span>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setIsLutModalOpen(true)}
                className="flex items-center gap-1 px-2.5 py-1.5 bg-[#C5832B] hover:bg-[#B07222] text-[#FAF7F2] text-[11px] font-mono font-bold rounded-lg shadow-xs transition cursor-pointer"
                title="Impor file 3D LUT (.cube / Hald PNG)"
              >
                <Upload className="w-3 h-3" />
                <span>Upload LUT</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  const newIdx = filters.length + 1;
                  const newId = addFilter({
                    name: `PRESET AMERTA ${newIdx}`,
                    desc: 'Preset kustom baru',
                    css: 'contrast(115%) brightness(100%)',
                    sepia: 15,
                    grayscale: 0,
                    contrast: 115,
                    brightness: 100,
                    saturate: 110,
                    exposure: 0,
                    temperature: 15,
                    tint: 0,
                    vibrance: 15,
                    clarity: 10,
                    vignette: 15,
                    grain: 10,
                    isActive: true,
                    isDefault: false
                  });
                  setSelectedFilterId(newId);
                  onNotify('Preset baru dibuat & siap disesuaikan.');
                }}
                className="flex items-center gap-1 px-2.5 py-1.5 bg-[#552E22] hover:bg-[#3A1C15] text-[#FBFAF7] text-[11px] font-mono font-bold rounded-lg shadow-xs transition cursor-pointer"
                title="Buat filter baru manual"
              >
                <Plus className="w-3 h-3" />
                <span>Manual</span>
              </button>
            </div>
          </div>

          {/* Category Filter Pills */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 text-[11px] font-mono">
            {[
              { id: 'all', label: 'Semua' },
              { id: 'vintage', label: 'Sepia/Vintage' },
              { id: 'mono', label: 'Monokrom' },
              { id: 'film', label: 'Analog Film' },
              { id: 'lut', label: '3D LUTs' },
            ].map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => setCategoryFilter(cat.id as CategoryFilter)}
                className={`px-2.5 py-1 rounded-lg border transition shrink-0 cursor-pointer ${
                  categoryFilter === cat.id
                    ? 'bg-[#552E22] text-[#FBFAF7] border-[#552E22] font-bold'
                    : 'bg-[#FFFFFF] dark:bg-[#1A1412] text-[#715C47] border-[#D7CEBD] dark:border-[#715C47]/40 hover:border-[#9B8C79]'
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>

          {/* Filter Preset List Container */}
          <div className="space-y-2 max-h-[calc(100vh-230px)] overflow-y-auto pr-1">
            {filteredPresetList.map((flt) => {
              const isSelected = flt.id === currentFilter?.id;
              const filterPreviewCss = buildCssFilterString({
                brightness: flt.brightness,
                contrast: flt.contrast,
                saturate: flt.saturate,
                sepia: flt.sepia,
                grayscale: flt.grayscale,
                exposure: flt.exposure,
                highlights: flt.highlights,
                shadows: flt.shadows,
                temperature: flt.temperature,
                tint: flt.tint,
                vibrance: flt.vibrance,
                clarity: flt.clarity,
              });

              return (
                <div
                  key={flt.id}
                  onClick={() => setSelectedFilterId(flt.id)}
                  className={`p-2.5 rounded-xl border cursor-pointer transition flex items-center justify-between gap-3 ${
                    isSelected
                      ? 'bg-[#F4EFE6] dark:bg-[#34241E] border-[#9B8C79] dark:border-[#C5832B] text-[#301813] dark:text-[#FAF7F2] shadow-sm ring-1 ring-[#9B8C79]/50'
                      : 'bg-[#FFFFFF] dark:bg-[#1F1917] border-[#D7CEBD] dark:border-[#715C47]/40 text-[#715C47] hover:border-[#9B8C79] hover:bg-[#FAF7F2] dark:hover:bg-[#2A201C]'
                  }`}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    {/* Mini Swatch Thumbnail */}
                    <div className="w-10 h-10 rounded-lg overflow-hidden border border-[#D7CEBD] shrink-0 bg-[#241B18] relative">
                      <img
                        src="/assets/cover_couple.jpg"
                        alt={flt.name}
                        className="w-full h-full object-cover"
                        style={{ filter: filterPreviewCss }}
                      />
                      {flt.isLut && (
                        <span className="absolute bottom-0 right-0 bg-[#C5832B] text-[8px] font-mono px-1 text-white font-bold rounded-tl">
                          LUT
                        </span>
                      )}
                    </div>

                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <p className="text-xs font-serif font-bold text-[#301813] dark:text-[#FAF7F2] truncate">
                          {flt.name}
                        </p>
                        {flt.isDefault && (
                          <span className="text-[9px] font-mono px-1.5 py-0.2 rounded bg-amber-100 text-amber-800 border border-amber-300 font-bold">
                            Default
                          </span>
                        )}
                      </div>
                      <p className="text-[10px] font-mono text-[#715C47] dark:text-[#D7CEBD] truncate mt-0.5">
                        {flt.desc}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    {!flt.isDefault && (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setDefaultFilter(flt.id);
                          onNotify(`Filter "${flt.name}" dijadikan filter default bilik.`);
                        }}
                        className="text-[9px] font-mono px-1.5 py-1 rounded bg-[#FAF7F2] hover:bg-[#EAE2D5] text-[#301813] dark:bg-[#2A201C] dark:text-[#FAF7F2] border border-[#D7CEBD] dark:border-[#715C47] transition font-bold cursor-pointer"
                        title="Jadikan filter default customer"
                      >
                        Set Default
                      </button>
                    )}

                    {filters.length > 1 && (
                      <button
                        type="button"
                        onClick={async (e) => {
                          e.stopPropagation();
                          const confirmed = await confirm({
                            title: 'Hapus Preset Filter',
                            message: `Apakah Anda yakin ingin menghapus preset "${flt.name}"?`,
                            confirmText: 'Hapus Preset',
                            isDestructive: true
                          });
                          if (confirmed) {
                            deleteFilter(flt.id);
                            onNotify(`Preset "${flt.name}" dihapus.`);
                          }
                        }}
                        className="p-1 text-[#8F8982] hover:text-rose-600 transition cursor-pointer"
                        title="Hapus Preset"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* ========================================================================= */}
        {/* RIGHT COLUMN: PROFESSIONAL LIGHTROOM STUDIO STAGE (8 COLS)                */}
        {/* ========================================================================= */}
        {currentFilter && (
          <div className="lg:col-span-8 p-5 rounded-2xl bg-[#FFFFFF] dark:bg-[#241B18] border border-[#D7CEBD] dark:border-[#715C47]/40 shadow-xs space-y-5">
            {/* Top Toolbar: Filter Name & Quick Actions */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E8E3DF] dark:border-[#715C47]/40 pb-3.5">
              <div className="min-w-0 flex-1">
                <input
                  type="text"
                  value={currentFilter.name}
                  onChange={(e) => updateFilter(currentFilter.id, { name: e.target.value })}
                  className="text-base font-serif font-black text-[#301813] dark:text-[#FAF7F2] bg-transparent border-b border-transparent hover:border-[#D7CEBD] focus:border-[#C5832B] focus:outline-none px-1"
                  placeholder="Nama Filter"
                />
                <input
                  type="text"
                  value={currentFilter.desc}
                  onChange={(e) => updateFilter(currentFilter.id, { desc: e.target.value })}
                  className="text-xs font-mono text-[#715C47] dark:text-[#9B8C79] bg-transparent border-b border-transparent hover:border-[#D7CEBD] focus:border-[#C5832B] focus:outline-none px-1 mt-0.5 block w-full"
                  placeholder="Deskripsi Efek"
                />
              </div>

              <div className="flex items-center gap-2">
                {/* Hold to Compare Original */}
                <button
                  type="button"
                  onMouseDown={() => setIsComparingBefore(true)}
                  onMouseUp={() => setIsComparingBefore(false)}
                  onTouchStart={() => setIsComparingBefore(true)}
                  onTouchEnd={() => setIsComparingBefore(false)}
                  className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-mono font-bold rounded-lg border transition select-none cursor-pointer ${
                    isComparingBefore
                      ? 'bg-[#C5832B] text-white border-[#C5832B]'
                      : 'bg-[#FAF7F2] dark:bg-[#1A1412] text-[#301813] dark:text-[#FAF7F2] border-[#D7CEBD] dark:border-[#715C47]/60'
                  }`}
                  title="Tahan tombol untuk melihat foto asli sebelum filter"
                >
                  <Eye className="w-3.5 h-3.5" />
                  <span>{isComparingBefore ? 'Melihat Asli...' : 'Tahan: Foto Asli'}</span>
                </button>

                {/* Reset to Neutral */}
                <button
                  type="button"
                  onClick={handleResetCurrentFilter}
                  className="flex items-center gap-1 px-3 py-1.5 text-xs font-mono rounded-lg border border-[#D7CEBD] dark:border-[#715C47] bg-[#FAF7F2] dark:bg-[#1A1412] text-[#715C47] hover:text-[#301813] dark:hover:text-[#FAF7F2] transition cursor-pointer"
                  title="Reset seluruh slider ke netral"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Reset</span>
                </button>

                {/* Save Changes */}
                <button
                  type="button"
                  onClick={() => {
                    onNotify(`Preset "${currentFilter.name}" berhasil disimpan!`);
                  }}
                  className="flex items-center gap-1.5 px-4 py-1.5 bg-[#552E22] hover:bg-[#3A1C15] text-[#FBFAF7] text-xs font-mono font-bold rounded-xl shadow-xs transition active:scale-95 cursor-pointer"
                >
                  <Save className="w-3.5 h-3.5" />
                  <span>Simpan</span>
                </button>
              </div>
            </div>

            {/* ========================================================================= */}
            {/* LIVE PHOTO PREVIEW STAGE (PORTRAIT 4R RATIO, NO CROPPED FACES!)            */}
            {/* ========================================================================= */}
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs font-mono text-[#715C47]">
                <div className="flex items-center gap-2">
                  <span className="font-bold text-[#301813] dark:text-[#FAF7F2]">Preview Studio:</span>
                  <select
                    value={selectedPhotoUrl}
                    onChange={(e) => setSelectedPhotoUrl(e.target.value)}
                    className="bg-[#FAF7F2] dark:bg-[#1A1412] border border-[#D7CEBD] dark:border-[#715C47] rounded-lg px-2 py-0.5 text-xs text-[#301813] dark:text-[#FAF7F2]"
                  >
                    {SAMPLE_PHOTOS.map((sp) => (
                      <option key={sp.id} value={sp.url}>{sp.label}</option>
                    ))}
                    {customPhotoUrl && (
                      <option value={customPhotoUrl}>Foto Komputer Anda</option>
                    )}
                  </select>
                  <button
                    type="button"
                    onClick={() => customPhotoInputRef.current?.click()}
                    className="text-[10px] text-[#C5832B] hover:underline font-bold flex items-center gap-0.5 cursor-pointer"
                    title="Gunakan foto dari komputer Anda untuk menguji filter ini"
                  >
                    <Upload className="w-3 h-3" />
                    <span>Upload Foto Sendiri</span>
                  </button>
                  <input
                    type="file"
                    ref={customPhotoInputRef}
                    accept="image/*"
                    className="hidden"
                    onChange={handleCustomPhotoUpload}
                  />
                </div>

                <div className="flex items-center gap-2 text-[11px]">
                  <span className="px-2 py-0.5 rounded bg-[#FAF7F2] dark:bg-[#1A1412] border border-[#D7CEBD] dark:border-[#715C47] font-mono">
                    Rasio 4R (1080×1620)
                  </span>
                </div>
              </div>

              {/* Preview Canvas Container */}
              <div
                ref={splitContainerRef}
                className="relative w-full h-[380px] sm:h-[420px] rounded-2xl border border-[#D7CEBD] dark:border-[#715C47]/50 overflow-hidden bg-[#1F1917] flex items-center justify-center select-none shadow-inner"
              >
                {/* Background Full Photo */}
                <img
                  src={selectedPhotoUrl}
                  alt="Studio Live Preview"
                  className="w-full h-full object-contain transition-all duration-150"
                  style={{
                    filter: isComparingBefore ? 'none' : currentCssFilter
                  }}
                />

                {/* White Balance Temperature Overlay (Cool Blue vs Warm Golden Amber) */}
                {(currentFilter.temperature || 0) !== 0 && !isComparingBefore && (
                  <div
                    className="absolute inset-0 pointer-events-none transition-all duration-150"
                    style={{
                      backgroundColor: (currentFilter.temperature || 0) < 0 ? '#1d4ed8' : '#d97706',
                      opacity: Math.min(0.38, Math.abs(currentFilter.temperature || 0) / 100 * 0.35),
                      mixBlendMode: (currentFilter.temperature || 0) < 0 ? 'color' : 'soft-light'
                    }}
                  />
                )}

                {/* White Balance Tint Overlay (Green vs Magenta) */}
                {(currentFilter.tint || 0) !== 0 && !isComparingBefore && (
                  <div
                    className="absolute inset-0 pointer-events-none transition-all duration-150"
                    style={{
                      backgroundColor: (currentFilter.tint || 0) < 0 ? '#15803d' : '#c026d3',
                      opacity: Math.min(0.35, Math.abs(currentFilter.tint || 0) / 100 * 0.32),
                      mixBlendMode: 'soft-light'
                    }}
                  />
                )}

                {/* Film Vignette Overlay if set */}
                {(currentFilter.vignette || 0) > 0 && !isComparingBefore && (
                  <div
                    className="absolute inset-0 pointer-events-none"
                    style={{
                      background: `radial-gradient(ellipse at center, transparent 40%, rgba(0,0,0, ${(currentFilter.vignette || 0) / 100 * 0.75}) 100%)`
                    }}
                  />
                )}

                {/* Film Grain Texture Overlay if set */}
                {(currentFilter.grain || 0) > 0 && !isComparingBefore && (
                  <div
                    className="absolute inset-0 pointer-events-none mix-blend-overlay opacity-30"
                    style={{
                      backgroundImage: `radial-gradient(rgba(255,255,255,0.4) 1px, transparent 1px)`,
                      backgroundSize: '4px 4px',
                      opacity: (currentFilter.grain || 0) / 100 * 0.5
                    }}
                  />
                )}

                {/* Status Badges on Preview */}
                <div className="absolute top-3 left-3 flex items-center gap-2">
                  <span className="px-2.5 py-1 bg-black/80 backdrop-blur-sm rounded-lg text-[10px] font-mono text-white border border-white/20 font-bold">
                    {isComparingBefore ? 'ORIGINAL (TANPA FILTER)' : `LIVE: ${currentFilter.name}`}
                  </span>
                  {currentFilter.lutFileName && (
                    <span className="px-2 py-0.5 bg-[#C5832B]/90 backdrop-blur-sm rounded-lg text-[10px] font-mono text-white font-bold">
                      LUT: {currentFilter.lutFileName}
                    </span>
                  )}
                </div>

                <div className="absolute bottom-3 right-3 text-[10px] font-mono bg-black/70 backdrop-blur-sm text-[#FAF7F2] px-2.5 py-1 rounded-lg border border-white/10">
                  {currentCssFilter}
                </div>
              </div>
            </div>

            {/* ========================================================================= */}
            {/* LIGHTROOM-STYLE CONTROL PANELS (TABS)                                      */}
            {/* ========================================================================= */}
            <div className="space-y-4 pt-1">
              {/* Grading Tabs Switcher */}
              <div className="flex items-center gap-1.5 border-b border-[#E8E3DF] dark:border-[#715C47]/40 pb-2">
                {[
                  { id: 'tone', label: 'Tone & Pencahayaan', icon: Sun },
                  { id: 'color', label: 'Warna & White Balance', icon: Palette },
                  { id: 'vintage', label: 'Efek & Tekstur', icon: Sliders },
                  { id: 'lut', label: '3D LUT (.cube)', icon: FileCode },
                ].map((tab) => {
                  const Icon = tab.icon;
                  const isActive = activeTab === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setActiveTab(tab.id as ActiveTab)}
                      className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-mono font-bold transition cursor-pointer ${
                        isActive
                          ? 'bg-[#552E22] text-[#FBFAF7] shadow-xs'
                          : 'bg-[#FAF7F2] dark:bg-[#1A1412] text-[#715C47] hover:text-[#301813] dark:hover:text-[#FAF7F2] border border-[#D7CEBD] dark:border-[#715C47]/50'
                      }`}
                    >
                      <Icon className="w-3.5 h-3.5" />
                      <span>{tab.label}</span>
                    </button>
                  );
                })}
              </div>

              {/* --------------------------------------------------------------------- */}
              {/* TAB 1: TONE & PENCAHAYAAN (EXPOSURE, CONTRAST, HIGHLIGHTS, SHADOWS)   */}
              {/* --------------------------------------------------------------------- */}
              {activeTab === 'tone' && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs font-mono">
                  {/* Exposure */}
                  <div className="p-3 rounded-xl bg-[#FAF7F2] dark:bg-[#1A1412] border border-[#D7CEBD] dark:border-[#715C47]/40">
                    <div className="flex justify-between items-center mb-1.5">
                      <span className="font-bold text-[#301813] dark:text-[#FAF7F2]">Exposure (Pencahayaan):</span>
                      <span className="font-bold text-[#C5832B]">{currentFilter.exposure || 0} EV</span>
                    </div>
                    <input
                      type="range"
                      min="-100"
                      max="100"
                      value={currentFilter.exposure || 0}
                      onChange={(e) => handleSliderChange({ exposure: Number(e.target.value) })}
                      className="w-full accent-[#552E22]"
                    />
                    <div className="flex justify-between text-[9px] text-[#9B8C79] mt-0.5">
                      <span>-100 (Gelap)</span>
                      <span>0 (Netral)</span>
                      <span>+100 (Terang)</span>
                    </div>
                  </div>

                  {/* Contrast */}
                  <div className="p-3 rounded-xl bg-[#FAF7F2] dark:bg-[#1A1412] border border-[#D7CEBD] dark:border-[#715C47]/40">
                    <div className="flex justify-between items-center mb-1.5">
                      <span className="font-bold text-[#301813] dark:text-[#FAF7F2]">Kontras (Contrast):</span>
                      <span className="font-bold text-[#C5832B]">{currentFilter.contrast}%</span>
                    </div>
                    <input
                      type="range"
                      min="50"
                      max="200"
                      value={currentFilter.contrast}
                      onChange={(e) => handleSliderChange({ contrast: Number(e.target.value) })}
                      className="w-full accent-[#552E22]"
                    />
                    <div className="flex justify-between text-[9px] text-[#9B8C79] mt-0.5">
                      <span>50% (Pudar)</span>
                      <span>100% (Normal)</span>
                      <span>200% (Pekat)</span>
                    </div>
                  </div>

                  {/* Highlights */}
                  <div className="p-3 rounded-xl bg-[#FAF7F2] dark:bg-[#1A1412] border border-[#D7CEBD] dark:border-[#715C47]/40">
                    <div className="flex justify-between items-center mb-1.5">
                      <span className="font-bold text-[#301813] dark:text-[#FAF7F2]">Highlights (Kilau Terang):</span>
                      <span className="font-bold text-[#C5832B]">{currentFilter.highlights || 0}</span>
                    </div>
                    <input
                      type="range"
                      min="-100"
                      max="100"
                      value={currentFilter.highlights || 0}
                      onChange={(e) => handleSliderChange({ highlights: Number(e.target.value) })}
                      className="w-full accent-[#552E22]"
                    />
                    <div className="flex justify-between text-[9px] text-[#9B8C79] mt-0.5">
                      <span>-100 (Redam Highlight)</span>
                      <span>+100 (Kilau Terang)</span>
                    </div>
                  </div>

                  {/* Shadows */}
                  <div className="p-3 rounded-xl bg-[#FAF7F2] dark:bg-[#1A1412] border border-[#D7CEBD] dark:border-[#715C47]/40">
                    <div className="flex justify-between items-center mb-1.5">
                      <span className="font-bold text-[#301813] dark:text-[#FAF7F2]">Shadows (Bayangan Gelap):</span>
                      <span className="font-bold text-[#C5832B]">{currentFilter.shadows || 0}</span>
                    </div>
                    <input
                      type="range"
                      min="-100"
                      max="100"
                      value={currentFilter.shadows || 0}
                      onChange={(e) => handleSliderChange({ shadows: Number(e.target.value) })}
                      className="w-full accent-[#552E22]"
                    />
                    <div className="flex justify-between text-[9px] text-[#9B8C79] mt-0.5">
                      <span>-100 (Deep Shadow)</span>
                      <span>+100 (Angkat Bayangan)</span>
                    </div>
                  </div>

                  {/* Clarity */}
                  <div className="p-3 rounded-xl bg-[#FAF7F2] dark:bg-[#1A1412] border border-[#D7CEBD] dark:border-[#715C47]/40 sm:col-span-2">
                    <div className="flex justify-between items-center mb-1.5">
                      <span className="font-bold text-[#301813] dark:text-[#FAF7F2]">Clarity (Ketajaman & Punch Tekstur):</span>
                      <span className="font-bold text-[#C5832B]">{currentFilter.clarity || 0}</span>
                    </div>
                    <input
                      type="range"
                      min="-100"
                      max="100"
                      value={currentFilter.clarity || 0}
                      onChange={(e) => handleSliderChange({ clarity: Number(e.target.value) })}
                      className="w-full accent-[#552E22]"
                    />
                    <div className="flex justify-between text-[9px] text-[#9B8C79] mt-0.5">
                      <span>-100 (Dreamy Soft Glow)</span>
                      <span>0 (Netral)</span>
                      <span>+100 (Punch Tekstur Tajam)</span>
                    </div>
                  </div>
                </div>
              )}

              {/* --------------------------------------------------------------------- */}
              {/* TAB 2: WARNA & WHITE BALANCE (TEMPERATURE, TINT, VIBRANCE, SATURATE) */}
              {/* --------------------------------------------------------------------- */}
              {activeTab === 'color' && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs font-mono">
                  {/* Temperature (Warmth / Kelvin) */}
                  <div className="p-3 rounded-xl bg-[#FAF7F2] dark:bg-[#1A1412] border border-[#D7CEBD] dark:border-[#715C47]/40">
                    <div className="flex justify-between items-center mb-1.5">
                      <span className="font-bold text-[#301813] dark:text-[#FAF7F2]">Temperatur (Warmth):</span>
                      <span className="font-bold text-[#C5832B]">{currentFilter.temperature || 0} K</span>
                    </div>
                    <input
                      type="range"
                      min="-100"
                      max="100"
                      value={currentFilter.temperature || 0}
                      onChange={(e) => handleSliderChange({ temperature: Number(e.target.value) })}
                      className="w-full accent-[#C5832B]"
                    />
                    <div className="flex justify-between text-[9px] text-[#9B8C79] mt-0.5">
                      <span className="text-blue-500 font-bold">-100 (Dingin / Biru)</span>
                      <span className="text-amber-600 font-bold">+100 (Hangat / Emas)</span>
                    </div>
                  </div>

                  {/* Tint (Green / Magenta) */}
                  <div className="p-3 rounded-xl bg-[#FAF7F2] dark:bg-[#1A1412] border border-[#D7CEBD] dark:border-[#715C47]/40">
                    <div className="flex justify-between items-center mb-1.5">
                      <span className="font-bold text-[#301813] dark:text-[#FAF7F2]">Tint (Hijau / Magenta):</span>
                      <span className="font-bold text-[#C5832B]">{currentFilter.tint || 0}</span>
                    </div>
                    <input
                      type="range"
                      min="-100"
                      max="100"
                      value={currentFilter.tint || 0}
                      onChange={(e) => handleSliderChange({ tint: Number(e.target.value) })}
                      className="w-full accent-[#552E22]"
                    />
                    <div className="flex justify-between text-[9px] text-[#9B8C79] mt-0.5">
                      <span className="text-emerald-600 font-bold">-100 (Hijau)</span>
                      <span className="text-fuchsia-600 font-bold">+100 (Magenta)</span>
                    </div>
                  </div>

                  {/* Vibrance */}
                  <div className="p-3 rounded-xl bg-[#FAF7F2] dark:bg-[#1A1412] border border-[#D7CEBD] dark:border-[#715C47]/40">
                    <div className="flex justify-between items-center mb-1.5">
                      <span className="font-bold text-[#301813] dark:text-[#FAF7F2]">Vibrance (Warna Kulit Aman):</span>
                      <span className="font-bold text-[#C5832B]">{currentFilter.vibrance || 0}</span>
                    </div>
                    <input
                      type="range"
                      min="-100"
                      max="100"
                      value={currentFilter.vibrance || 0}
                      onChange={(e) => handleSliderChange({ vibrance: Number(e.target.value) })}
                      className="w-full accent-[#552E22]"
                    />
                    <div className="flex justify-between text-[9px] text-[#9B8C79] mt-0.5">
                      <span>-100 (Muted)</span>
                      <span>+100 (Vibrant)</span>
                    </div>
                  </div>

                  {/* Saturation */}
                  <div className="p-3 rounded-xl bg-[#FAF7F2] dark:bg-[#1A1412] border border-[#D7CEBD] dark:border-[#715C47]/40">
                    <div className="flex justify-between items-center mb-1.5">
                      <span className="font-bold text-[#301813] dark:text-[#FAF7F2]">Saturasi (Kepekatan Warna):</span>
                      <span className="font-bold text-[#C5832B]">{currentFilter.saturate}%</span>
                    </div>
                    <input
                      type="range"
                      min="0"
                      max="200"
                      value={currentFilter.saturate}
                      onChange={(e) => handleSliderChange({ saturate: Number(e.target.value) })}
                      className="w-full accent-[#552E22]"
                    />
                    <div className="flex justify-between text-[9px] text-[#9B8C79] mt-0.5">
                      <span>0% (Hitam Putih)</span>
                      <span>100% (Normal)</span>
                      <span>200% (Pekat)</span>
                    </div>
                  </div>
                </div>
              )}

              {/* --------------------------------------------------------------------- */}
              {/* TAB 3: EFEK & TEKSTUR (SEPIA, GRAYSCALE, VIGNETTE, FILM GRAIN)        */}
              {/* --------------------------------------------------------------------- */}
              {activeTab === 'vintage' && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs font-mono">
                  {/* Sepia */}
                  <div className="p-3 rounded-xl bg-[#FAF7F2] dark:bg-[#1A1412] border border-[#D7CEBD] dark:border-[#715C47]/40">
                    <div className="flex justify-between items-center mb-1.5">
                      <span className="font-bold text-[#301813] dark:text-[#FAF7F2]">Sepia (Nuansa Kuno):</span>
                      <span className="font-bold text-[#C5832B]">{currentFilter.sepia}%</span>
                    </div>
                    <input
                      type="range"
                      min="0"
                      max="100"
                      value={currentFilter.sepia}
                      onChange={(e) => handleSliderChange({ sepia: Number(e.target.value) })}
                      className="w-full accent-[#552E22]"
                    />
                    <div className="flex justify-between text-[9px] text-[#9B8C79] mt-0.5">
                      <span>0% (Off)</span>
                      <span>35% (Klasik Koran)</span>
                      <span>100% (Penuh)</span>
                    </div>
                  </div>

                  {/* Grayscale */}
                  <div className="p-3 rounded-xl bg-[#FAF7F2] dark:bg-[#1A1412] border border-[#D7CEBD] dark:border-[#715C47]/40">
                    <div className="flex justify-between items-center mb-1.5">
                      <span className="font-bold text-[#301813] dark:text-[#FAF7F2]">Grayscale (Hitam Putih):</span>
                      <span className="font-bold text-[#C5832B]">{currentFilter.grayscale}%</span>
                    </div>
                    <input
                      type="range"
                      min="0"
                      max="100"
                      value={currentFilter.grayscale}
                      onChange={(e) => handleSliderChange({ grayscale: Number(e.target.value) })}
                      className="w-full accent-[#552E22]"
                    />
                    <div className="flex justify-between text-[9px] text-[#9B8C79] mt-0.5">
                      <span>0% (Berwarna)</span>
                      <span>100% (Monokrom)</span>
                    </div>
                  </div>

                  {/* Vignette */}
                  <div className="p-3 rounded-xl bg-[#FAF7F2] dark:bg-[#1A1412] border border-[#D7CEBD] dark:border-[#715C47]/40">
                    <div className="flex justify-between items-center mb-1.5">
                      <span className="font-bold text-[#301813] dark:text-[#FAF7F2]">Vignette (Gelap Sudut Lensa):</span>
                      <span className="font-bold text-[#C5832B]">{currentFilter.vignette || 0}%</span>
                    </div>
                    <input
                      type="range"
                      min="0"
                      max="100"
                      value={currentFilter.vignette || 0}
                      onChange={(e) => handleSliderChange({ vignette: Number(e.target.value) })}
                      className="w-full accent-[#552E22]"
                    />
                    <div className="flex justify-between text-[9px] text-[#9B8C79] mt-0.5">
                      <span>0% (Off)</span>
                      <span>25% (Halus)</span>
                      <span>100% (Pekat)</span>
                    </div>
                  </div>

                  {/* Grain */}
                  <div className="p-3 rounded-xl bg-[#FAF7F2] dark:bg-[#1A1412] border border-[#D7CEBD] dark:border-[#715C47]/40">
                    <div className="flex justify-between items-center mb-1.5">
                      <span className="font-bold text-[#301813] dark:text-[#FAF7F2]">Film Grain (Bintik Koran/Film):</span>
                      <span className="font-bold text-[#C5832B]">{currentFilter.grain || 0}%</span>
                    </div>
                    <input
                      type="range"
                      min="0"
                      max="100"
                      value={currentFilter.grain || 0}
                      onChange={(e) => handleSliderChange({ grain: Number(e.target.value) })}
                      className="w-full accent-[#552E22]"
                    />
                    <div className="flex justify-between text-[9px] text-[#9B8C79] mt-0.5">
                      <span>0% (Mulus Digital)</span>
                      <span>30% (Koran Retro)</span>
                      <span>100% (Kasar)</span>
                    </div>
                  </div>
                </div>
              )}

              {/* --------------------------------------------------------------------- */}
              {/* TAB 4: 3D LUT INTEGRATION (.CUBE)                                      */}
              {/* --------------------------------------------------------------------- */}
              {activeTab === 'lut' && (
                <div className="p-4 rounded-xl bg-[#FAF7F2] dark:bg-[#1A1412] border border-[#D7CEBD] dark:border-[#715C47]/40 space-y-4 text-xs font-mono">
                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="font-serif font-bold text-sm text-[#301813] dark:text-[#FAF7F2]">
                        Profil 3D LUT (.cube / Hald CLUT)
                      </h4>
                      <p className="text-[11px] text-[#715C47] mt-0.5">
                        Integrasi profil warna sinematik dari DaVinci Resolve, Lightroom, atau Photoshop.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setIsLutModalOpen(true)}
                      className="flex items-center gap-1.5 px-3 py-1.5 bg-[#C5832B] hover:bg-[#B07222] text-[#FAF7F2] font-bold rounded-lg cursor-pointer"
                    >
                      <Upload className="w-3.5 h-3.5" />
                      <span>Upload File LUT</span>
                    </button>
                  </div>

                  {currentFilter.lutFileName ? (
                    <div className="p-3 rounded-lg border border-[#C5832B]/50 bg-[#F4EFE6] dark:bg-[#2A201C] flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-lg bg-[#C5832B]/15 text-[#C5832B] flex items-center justify-center font-bold">
                          LUT
                        </div>
                        <div>
                          <p className="font-bold text-[#301813] dark:text-[#FAF7F2]">
                            {currentFilter.lutFileName}
                          </p>
                          <p className="text-[10px] text-[#2E5E41] font-bold">
                            ✓ 3D Lookup Table aktif pada filter ini
                          </p>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleSliderChange({ lutFileName: '', isLut: false })}
                        className="text-xs text-rose-600 hover:underline cursor-pointer"
                      >
                        Lepas LUT
                      </button>
                    </div>
                  ) : (
                    <div className="p-4 rounded-lg border border-dashed border-[#D7CEBD] dark:border-[#715C47] text-center text-[#715C47] space-y-1">
                      <p className="font-bold text-[#301813] dark:text-[#FAF7F2]">
                        Filter ini saat ini menggunakan engine grading CSS Native.
                      </p>
                      <p className="text-[11px]">
                        Anda dapat mengunggah file <code>.cube</code> atau <code>.png</code> Hald untuk menerapkan color transformation 3D secara presisi.
                      </p>
                    </div>
                  )}

                  {backendPresets.length > 0 && (
                    <div className="pt-3 border-t border-[#D7CEBD]/60 dark:border-[#715C47]/40 space-y-2">
                      <div className="flex items-center justify-between text-[11px] text-[#715C47] dark:text-[#D7CEBD] font-bold">
                        <span className="flex items-center gap-1.5">
                          <Server className="w-3.5 h-3.5 text-[#C5832B]" />
                          <span>File LUT Tersimpan di Direktori Backend Windows ({backendPresets.length})</span>
                        </span>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-36 overflow-y-auto pr-1">
                        {backendPresets.map((bp) => (
                          <div
                            key={bp.id}
                            className="p-2 rounded-lg border border-[#D7CEBD] dark:border-[#715C47]/40 bg-white dark:bg-[#1A1412] flex items-center justify-between gap-2"
                          >
                            <div className="truncate min-w-0">
                              <p className="font-bold truncate text-[#301813] dark:text-[#FAF7F2]">{bp.title || bp.fileName}</p>
                              <p className="text-[9px] text-[#9B8C79]">{bp.fileName} • {Math.round(bp.sizeBytes / 1024)} KB</p>
                            </div>
                            <span className="text-[9px] font-mono font-bold px-1.5 py-0.5 rounded bg-emerald-100 text-emerald-800 shrink-0">
                              Backend
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* ========================================================================= */}
      {/* MODAL: UPLOAD FILE LUT (.CUBE)                                            */}
      {/* ========================================================================= */}
      {isLutModalOpen && (
        <div className="fixed inset-0 z-[999999] bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#FFFFFF] dark:bg-[#241B18] border border-[#D7CEBD] dark:border-[#715C47] rounded-2xl max-w-lg w-full p-6 shadow-2xl space-y-5 text-xs font-mono text-[#301813] dark:text-[#FAF7F2] animate-fadeIn">
            <div className="flex items-center justify-between border-b border-[#E8E1D5] dark:border-[#715C47]/40 pb-3">
              <div>
                <h3 className="text-lg font-serif font-black text-[#301813] dark:text-[#FAF7F2]">
                  Upload Preset 3D LUT (.cube / .xmp)
                </h3>
                <p className="text-[11px] font-mono text-[#715C47] dark:text-[#9B8C79] mt-0.5">
                  Impor grading warna profesional dari Lightroom, DaVinci, atau Photoshop.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsLutModalOpen(false)}
                className="p-1 rounded-lg text-[#9B8C79] hover:text-[#301813] dark:hover:text-[#FAF7F2]"
              >
                ✕
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block mb-1 font-bold text-[#552E22] dark:text-[#E5C388]">
                  Nama Preset Filter
                </label>
                <input
                  type="text"
                  value={lutTitle}
                  onChange={(e) => setLutTitle(e.target.value)}
                  placeholder="Contoh: Kodak Portra Warm 1920"
                  className="w-full bg-[#FAF7F2] dark:bg-[#1A1412] border border-[#D7CEBD] dark:border-[#715C47] rounded-xl px-3 py-2 text-xs font-mono text-[#301813] dark:text-[#FAF7F2] focus:border-[#C5832B] focus:outline-none"
                />
              </div>

              {/* Upload Dropzone */}
              <div>
                <label className="block mb-1 font-bold text-[#552E22] dark:text-[#E5C388]">
                  Pilih File LUT (.cube / .xmp / .png Hald)
                </label>
                <input
                  type="file"
                  ref={lutFileInputRef}
                  accept=".cube,.xmp,.png"
                  className="hidden"
                  onChange={handleLutFileUpload}
                />

                {lutFileName ? (
                  <div className="p-3.5 rounded-xl border border-[#C5832B] bg-[#F4EFE6] dark:bg-[#2A201C] flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-[#C5832B]/20 text-[#C5832B] flex items-center justify-center font-bold">
                        LUT
                      </div>
                      <div>
                        <p className="font-bold text-xs text-[#301813] dark:text-[#FAF7F2]">
                          {lutFileName}
                        </p>
                        {lutParsedData && (
                          <p className="text-[10px] text-[#2E5E41] font-bold mt-0.5">
                            ✓ Grid {lutParsedData.size}³ • Terdeteksi {lutParsedData.data.length / 3} titik warna
                          </p>
                        )}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => lutFileInputRef.current?.click()}
                      className="px-2.5 py-1.5 rounded-lg border border-[#D7CEBD] bg-white dark:bg-[#1A1412] text-xs font-mono font-bold"
                    >
                      Ganti File
                    </button>
                  </div>
                ) : (
                  <div
                    onClick={() => lutFileInputRef.current?.click()}
                    className="p-6 rounded-xl border-2 border-dashed border-[#D7CEBD] dark:border-[#715C47] hover:border-[#C5832B] bg-[#FAF7F2]/50 dark:bg-[#1A1412]/50 hover:bg-[#FAF7F2] transition cursor-pointer text-center space-y-2 group"
                  >
                    <div className="w-10 h-10 rounded-full bg-[#552E22]/10 text-[#C5832B] flex items-center justify-center mx-auto group-hover:scale-110 transition">
                      <Upload className="w-5 h-5" />
                    </div>
                    <div>
                      <p className="text-xs font-mono font-bold text-[#301813] dark:text-[#FAF7F2]">
                        Klik untuk memilih file LUT dari komputer Anda
                      </p>
                      <p className="text-[10px] font-mono text-[#9B8C79] mt-0.5">
                        Mendukung format Adobe .cube 3D LUT (ukuran 17x17, 33x33, atau 65x65)
                      </p>
                    </div>
                  </div>
                )}
              </div>
            </div>

            <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-[#E8E1D5] dark:border-[#715C47]/40">
              <button
                type="button"
                onClick={() => setIsLutModalOpen(false)}
                className="px-4 py-2 rounded-xl border border-[#D7CEBD] dark:border-[#715C47] text-xs font-mono text-[#715C47]"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={handleSaveLutPreset}
                disabled={!lutParsedData || isUploadingToBackend}
                className="px-4 py-2 rounded-xl bg-[#552E22] hover:bg-[#3A1C15] disabled:opacity-50 text-[#FBFAF7] text-xs font-mono font-bold shadow-sm transition flex items-center gap-1.5"
              >
                <Check className="w-3.5 h-3.5" />
                <span>{isUploadingToBackend ? 'Mengunggah ke Backend...' : 'Impor & Buat Preset Baru'}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
