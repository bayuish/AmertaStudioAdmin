import React, { useState, useRef, useEffect } from 'react';
import {
  useBoothConfigStore,
  type LayoutMode
} from '../../../stores/useBoothConfigStore';
import { useBoothStore } from '../../../stores/useBoothStore';
import { useModalStore } from '../../../stores/useModalStore';

import { useAdminTheme } from '../AdminThemeContext';
import {
  AttractScreen
} from '../../customer/AttractScreen';
import {
  TutorialScreen
} from '../../customer/TutorialScreen';
import {
  PackageScreen
} from '../../customer/PackageScreen';
import {
  StoryScreen
} from '../../customer/StoryScreen';
import {
  ReviewScreen
} from '../../customer/ReviewScreen';
import {
  FilterScreen
} from '../../customer/FilterScreen';
import {
  CompletionScreen
} from '../../customer/CompletionScreen';
import {
  Layout,
  Palette,
  Type,
  Check,
  Eye,
  Sliders,
  Monitor,
  Smartphone,
  Maximize2,
  X,
  RotateCcw,
  MousePointer2,
  Square
} from 'lucide-react';



interface BoothScreenFlowEditorProps {
  onNotify: (msg: string) => void;
}

type SettingsTab = 'theme' | 'texts' | 'behavior' | 'print_layouts';
type PreviewScreenStage = 'attract' | 'tutorial' | 'package' | 'story' | 'review' | 'filter' | 'completion';
type OrientationMode = 'portrait' | 'landscape';

const COLOR_PRESETS = [
  { id: 'maroon', label: 'Amerta Maroon (Heritage Signature)', hex: '#552E22' },
  { id: 'gold', label: 'Royal Heritage Gold', hex: '#C5832B' },
  { id: 'espresso', label: 'Vintage Espresso Black', hex: '#301813' },
  { id: 'forest', label: 'Forest Heritage Green', hex: '#2E5E41' },
  { id: 'terracotta', label: 'Warm Terracotta Brick', hex: '#8C3A27' },
];

const BG_PRESETS = [
  { id: 'cream', label: 'Vintage Cream (#F4EFE6)', hex: '#F4EFE6' },
  { id: 'ivory', label: 'Warm Ivory (#FAF7F2)', hex: '#FAF7F2' },
  { id: 'dark', label: 'Dark Roasted (#1F1917)', hex: '#1F1917' },
];

export const BoothScreenFlowEditor: React.FC<BoothScreenFlowEditorProps> = ({ onNotify }) => {
  const {
    layoutFlow,
    updateLayoutFlow,
    branding,
    updateBranding,
    filters,
    resetAllToDefaults
  } = useBoothConfigStore();

  const {
    selectPackage,
    selectStory,
    setFilter,
    selectedFilter
  } = useBoothStore();

  const {
    isDark,
    cardClass,
    subCardClass,
    inputClass,
    textHeadingClass,
    textMutedClass,
    accentTextClass
  } = useAdminTheme();

  const { confirm } = useModalStore();

  const [activeTab, setActiveTab] = useState<SettingsTab>('theme');
  const [previewStage, setPreviewStage] = useState<PreviewScreenStage>('attract');
  const [orientation, setOrientation] = useState<OrientationMode>('portrait');
  const [isFullscreenOpen, setIsFullscreenOpen] = useState(false);

  // Canva Visual Mode State
  const [isCanvaMode, setIsCanvaMode] = useState(false);
  const [selectedElementId, setSelectedElementId] = useState<string | null>(null);

  // Measure container width for responsive scaling of the live customer screen on the main page
  const previewBoxRef = useRef<HTMLDivElement>(null);
  const [previewWidth, setPreviewWidth] = useState<number>(400);

  // Track window size for computing exact fullscreen modal scale
  const [windowSize, setWindowSize] = useState({
    width: typeof window !== 'undefined' ? window.innerWidth : 1280,
    height: typeof window !== 'undefined' ? window.innerHeight : 800
  });

  useEffect(() => {
    const handleResize = () => {
      setWindowSize({
        width: window.innerWidth,
        height: window.innerHeight
      });
      if (previewBoxRef.current) {
        const w = previewBoxRef.current.clientWidth;
        if (w > 50) setPreviewWidth(w);
      }
    };

    handleResize();
    window.addEventListener('resize', handleResize);

    const ro = new ResizeObserver(() => {
      if (previewBoxRef.current) {
        const w = previewBoxRef.current.clientWidth;
        if (w > 50) setPreviewWidth(w);
      }
    });

    if (previewBoxRef.current) {
      ro.observe(previewBoxRef.current);
    }

    return () => {
      window.removeEventListener('resize', handleResize);
      ro.disconnect();
    };
  }, []);

  // Virtual canvas dimensions based on chosen orientation
  // Portrait: Native 1080 x 1920 Booth Standing Touchscreen Totem (9:16)
  // Landscape: Native 1920 x 1080 Booth Table Touchscreen Display (16:9)
  const virtualWidth = orientation === 'portrait' ? 1080 : 1920;
  const virtualHeight = orientation === 'portrait' ? 1920 : 1080;

  // Compute live scale factor for front preview card:
  // Must respect both available width and max height so 100% of content is visible (no cut-off at bottom)
  const frontMaxHeight = orientation === 'portrait' ? 700 : 380;
  const frontScale = Math.min(
    Math.max(0.15, previewWidth / virtualWidth),
    frontMaxHeight / virtualHeight
  );
  const frontRenderedWidth = Math.round(virtualWidth * frontScale);
  const frontRenderedHeight = Math.round(virtualHeight * frontScale);

  // Compute live scale factor for fullscreen modal (guarantees zero text collision at true 1080x1920)
  const modalAvailableWidth = Math.max(320, windowSize.width - 64);
  const modalAvailableHeight = Math.max(400, windowSize.height - 110);
  const modalScale = Math.min(
    modalAvailableWidth / virtualWidth,
    modalAvailableHeight / virtualHeight
  );
  const modalScaledWidth = Math.round(virtualWidth * modalScale);
  const modalScaledHeight = Math.round(virtualHeight * modalScale);

  const primaryColor = layoutFlow.primaryColor || '#552E22';
  const backgroundColor = layoutFlow.backgroundColor || '#F4EFE6';
  const cardRadius = layoutFlow.cardRadius || 'rounded';

  // Render the selected customer screen component directly
  const renderActualCustomerScreen = () => {
    switch (previewStage) {
      case 'attract':
        return (
          <AttractScreen
            onStart={() => {
              if (layoutFlow.enableTutorialScreen) {
                setPreviewStage('tutorial');
              } else {
                setPreviewStage('package');
              }
            }}
          />
        );

      case 'tutorial':
        return (
          <TutorialScreen
            durationSeconds={layoutFlow.tutorialDuration || 10}
            onComplete={() => setPreviewStage('package')}
            onSkip={() => setPreviewStage('package')}
          />
        );

      case 'package':
        return (
          <PackageScreen
            onSelectPackage={(pkg) => {
              selectPackage(pkg);
              setPreviewStage('story');
            }}
            onBack={() => setPreviewStage('attract')}
          />
        );

      case 'story':
        return (
          <StoryScreen
            onSelectStory={(story) => {
              selectStory(story);
              setPreviewStage('review');
            }}
            onBack={() => setPreviewStage('package')}
          />
        );

      case 'review':
        return (
          <ReviewScreen
            photoUrl="/assets/cover_couple.jpg"
            onConfirm={() => setPreviewStage('filter')}
            onRetake={() => setPreviewStage('story')}
          />
        );

      case 'filter':
        return (
          <FilterScreen
            photoUrl="/assets/cover_couple.jpg"
            selectedFilter={selectedFilter || filters[0]?.id || 'heritage'}
            onSelectFilter={(fltId) => setFilter(fltId)}
            onConfirm={() => setPreviewStage('completion')}
            onBack={() => setPreviewStage('review')}
          />
        );

      case 'completion':
        return (
          <CompletionScreen
            onFinish={() => setPreviewStage('attract')}
          />
        );

      default:
        return (
          <AttractScreen
            onStart={() => setPreviewStage('package')}
          />
        );
    }
  };

  return (
    <div className="space-y-6">
      {/* 2-Column Responsive Layout: Left = Live Customer Screen, Right = Customization Controls */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* ========================================================================= */}
        {/* LEFT COLUMN: LIVE CUSTOMER UI SIMULATOR (5 COLS)                          */}
        {/* ========================================================================= */}
        <div className="lg:col-span-5 space-y-3">
          {/* Top Bar: Title & Status Badges */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span className={`text-xs font-mono font-bold uppercase tracking-wider flex items-center gap-1.5 ${textHeadingClass}`}>
                <Eye className="w-4 h-4 text-[#C5832B]" />
                <span>Live Booth Simulator (Sisi User)</span>
              </span>
              <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-400 font-bold border border-emerald-300 dark:border-emerald-800">
                ● Terhubung Live
              </span>
            </div>

          {/* Orientation, Canva Mode & Fullscreen Controls */}
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setOrientation('portrait')}
                title="Tampilan Berdiri / Vertical Totem (9:16)"
                className={`p-1.5 rounded-lg border text-xs font-mono transition cursor-pointer flex items-center gap-1 ${
                  orientation === 'portrait'
                    ? 'bg-[#552E22] text-[#FBFAF7] border-[#552E22]'
                    : isDark
                    ? 'bg-[#1A1412] text-[#9B8C79] border-[#715C47]/40 hover:text-[#FBFAF7]'
                    : 'bg-[#FAF7F2] text-[#715C47] border-[#D7CEBD] hover:text-[#301813]'
                }`}
              >
                <Smartphone className="w-3.5 h-3.5" />
                <span className="text-[10px] hidden sm:inline">9:16</span>
              </button>

              <button
                type="button"
                onClick={() => setOrientation('landscape')}
                title="Tampilan Meja / Horizontal (16:9)"
                className={`p-1.5 rounded-lg border text-xs font-mono transition cursor-pointer flex items-center gap-1 ${
                  orientation === 'landscape'
                    ? 'bg-[#552E22] text-[#FBFAF7] border-[#552E22]'
                    : isDark
                    ? 'bg-[#1A1412] text-[#9B8C79] border-[#715C47]/40 hover:text-[#FBFAF7]'
                    : 'bg-[#FAF7F2] text-[#715C47] border-[#D7CEBD] hover:text-[#301813]'
                }`}
              >
                <Monitor className="w-3.5 h-3.5" />
                <span className="text-[10px] hidden sm:inline">16:9</span>
              </button>

              {/* Canva Mode Toggle */}
              <button
                type="button"
                onClick={() => {
                  setIsCanvaMode(v => !v);
                  setSelectedElementId(null);
                }}
                title="Mode Edit Visual (Canva Mode) — klik elemen di layar untuk edit langsung"
                className={`p-1.5 rounded-lg border text-xs font-mono transition cursor-pointer flex items-center gap-1 ${
                  isCanvaMode
                    ? 'bg-[#C5832B] text-[#FBFAF7] border-[#C5832B] ring-2 ring-[#C5832B]/50'
                    : isDark
                    ? 'bg-[#1A1412] text-[#9B8C79] border-[#715C47]/40 hover:text-[#C5832B]'
                    : 'bg-[#FAF7F2] text-[#715C47] border-[#D7CEBD] hover:text-[#C5832B]'
                }`}
              >
                <MousePointer2 className="w-3.5 h-3.5" />
                <span className="text-[10px] hidden sm:inline">{isCanvaMode ? 'Edit Mode ON' : 'Edit Mode'}</span>
              </button>

              <button
                type="button"
                onClick={() => setIsFullscreenOpen(true)}
                title="Buka Preview Layar Penuh (1080×1920 Booth)"
                className={`p-1.5 rounded-lg border text-xs font-mono transition cursor-pointer flex items-center gap-1 ${
                  isDark
                    ? 'bg-[#1A1412] text-[#D7CEBD] border-[#715C47]/40 hover:bg-[#2A201C]'
                    : 'bg-[#FAF7F2] text-[#552E22] border-[#D7CEBD] hover:bg-[#F5F0E8]'
                }`}
              >
                <Maximize2 className="w-3.5 h-3.5" />
                <span className="text-[10px] hidden sm:inline">Fullscreen</span>
              </button>
            </div>
          </div>

          {/* Customer Journey Stage Switcher Buttons */}
          <div className={`p-1 rounded-xl border flex flex-wrap gap-1 text-[10px] font-mono transition-colors ${
            isDark ? 'bg-[#1A1412] border-[#715C47]/50' : 'bg-[#FAF7F2] border-[#D7CEBD]'
          }`}>
            {[
              { id: 'attract', label: '1. Layar Awal' },
              { id: 'tutorial', label: '2. Tutorial' },
              { id: 'package', label: '3. Paket' },
              { id: 'story', label: '4. Frame' },
              { id: 'review', label: '5. Review' },
              { id: 'filter', label: '6. Filter' },
              { id: 'completion', label: '7. Selesai' },
            ].map((stg) => {
              const isActive = previewStage === stg.id;
              return (
                <button
                  key={stg.id}
                  type="button"
                  onClick={() => setPreviewStage(stg.id as PreviewScreenStage)}
                  className={`flex-1 min-w-[65px] py-1.5 px-1 rounded-lg font-bold transition text-center cursor-pointer ${
                    isActive
                      ? 'bg-[#552E22] text-[#FBFAF7] shadow-xs'
                      : isDark
                      ? 'text-[#9B8C79] hover:text-[#FBFAF7] hover:bg-[#241B18]'
                      : 'text-[#715C47] hover:text-[#301813] hover:bg-[#F0EBE1]'
                  }`}
                >
                  {stg.label}
                </button>
              );
            })}
          </div>

          {/* Interactive Scaled Booth Viewport Wrapper on Front Page */}
          <div className="relative w-full rounded-2xl border-4 border-[#301813] dark:border-[#715C47] shadow-2xl overflow-hidden bg-[#1E1714] p-2">
            {/* Top Device Bezel & Camera Pinhole */}
            <div className="flex items-center justify-between px-1 pb-1.5 text-[9px] font-mono text-[#9B8C79]">
              <span className="truncate">BILIK TOUCHSCREEN • {orientation === 'portrait' ? '1080×1920 (9:16)' : '1920×1080 (16:9)'}</span>
              <div className="flex items-center gap-1.5">
                {isCanvaMode && (
                  <span className="text-[8px] px-1.5 py-0.5 rounded bg-[#C5832B]/20 text-[#C5832B] border border-[#C5832B]/50 font-bold animate-pulse">
                    ✦ CANVA MODE
                  </span>
                )}
                <div className="w-2.5 h-2.5 rounded-full bg-[#120E0D] border border-white/20 flex items-center justify-center">
                  <div className="w-1 h-1 rounded-full bg-cyan-400/80 animate-pulse" />
                </div>
                <span className="text-[8px] text-emerald-400">● LIVE</span>
              </div>
            </div>

            {/* Live Container with Exact 9:16 / 16:9 Aspect Ratio (Zero Content Cutoff) */}
            <div
              ref={previewBoxRef}
              className="w-full flex items-center justify-center py-1"
            >
              <div
                className="relative overflow-hidden rounded-xl bg-[#FAF7F2] shadow-inner border border-black/20"
                style={{
                  width: `${frontRenderedWidth}px`,
                  height: `${frontRenderedHeight}px`,
                }}
              >
                {/* Scaled Virtual Canvas: Native 1080x1920 (9:16) / 1920x1080 (16:9) */}
                <div
                  style={{
                    width: `${virtualWidth}px`,
                    height: `${virtualHeight}px`,
                    transform: `scale(${frontScale})`,
                    transformOrigin: 'top left',
                    position: 'absolute',
                    top: 0,
                    left: 0,
                    pointerEvents: isCanvaMode ? 'none' : 'auto',
                  }}
                  className="booth-simulator-canvas select-none"
                >
                  {renderActualCustomerScreen()}
                </div>

                {/* ================================================================= */}
                {/* CANVA MODE INTERACTIVE HOTSPOT OVERLAY                            */}
                {/* ================================================================= */}
                {isCanvaMode && (() => {
                  // Define clickable elements per page stage
                  const hotspots: Array<{
                    id: string;
                    label: string;
                    top: string;
                    left: string;
                    width: string;
                    height: string;
                    color: string;
                  }> = [];

                  if (previewStage === 'attract') {
                    hotspots.push(
                      { id: 'masthead_title', label: 'Masthead / Studio Name', top: '4%', left: '2%', width: '96%', height: '14%', color: '#C5832B' },
                      { id: 'cover_photo', label: 'Cover Photo', top: '19%', left: '2%', width: '57%', height: '44%', color: '#552E22' },
                      { id: 'attract_headline', label: 'Headline Article', top: '64%', left: '2%', width: '57%', height: '18%', color: '#2E5E41' },
                      { id: 'attract_cta', label: 'CTA Button', top: '87%', left: '2%', width: '96%', height: '9%', color: '#C5832B' },
                      { id: 'attract_tagline', label: 'Tagline Strip', top: '1%', left: '2%', width: '96%', height: '3.5%', color: '#8C5E28' },
                    );
                  } else if (previewStage === 'tutorial') {
                    hotspots.push(
                      { id: 'tutorial_title', label: 'Tutorial Title', top: '5%', left: '5%', width: '90%', height: '10%', color: '#C5832B' },
                      { id: 'tutorial_steps', label: 'Step Cards', top: '20%', left: '5%', width: '90%', height: '55%', color: '#552E22' },
                      { id: 'tutorial_cta', label: 'Lanjutkan Button', top: '80%', left: '5%', width: '90%', height: '12%', color: '#2E5E41' },
                    );
                  } else if (previewStage === 'package') {
                    hotspots.push(
                      { id: 'pkg_header', label: 'Page Header', top: '3%', left: '3%', width: '94%', height: '8%', color: '#C5832B' },
                      { id: 'pkg_cards', label: 'Package Cards Grid', top: '14%', left: '3%', width: '94%', height: '72%', color: '#552E22' },
                      { id: 'pkg_back', label: 'Back Button', top: '88%', left: '3%', width: '40%', height: '8%', color: '#2E5E41' },
                    );
                  } else if (previewStage === 'story') {
                    hotspots.push(
                      { id: 'story_header', label: 'Page Header', top: '3%', left: '3%', width: '94%', height: '8%', color: '#C5832B' },
                      { id: 'story_frames', label: 'Frame Cards Grid', top: '14%', left: '3%', width: '94%', height: '68%', color: '#552E22' },
                      { id: 'story_back', label: 'Back Button', top: '86%', left: '3%', width: '40%', height: '9%', color: '#2E5E41' },
                    );
                  } else if (previewStage === 'review') {
                    hotspots.push(
                      { id: 'review_header', label: 'Review Header', top: '2%', left: '3%', width: '94%', height: '8%', color: '#C5832B' },
                      { id: 'review_photo', label: 'Photo Preview', top: '12%', left: '10%', width: '80%', height: '55%', color: '#552E22' },
                      { id: 'review_confirm', label: 'Konfirmasi Button', top: '72%', left: '3%', width: '94%', height: '10%', color: '#2E5E41' },
                      { id: 'review_retake', label: 'Foto Ulang Button', top: '84%', left: '3%', width: '94%', height: '10%', color: '#8C5E28' },
                    );
                  } else if (previewStage === 'filter') {
                    hotspots.push(
                      { id: 'filter_header', label: 'Filter Header', top: '2%', left: '3%', width: '94%', height: '8%', color: '#C5832B' },
                      { id: 'filter_preview', label: 'Newspaper Preview', top: '13%', left: '3%', width: '94%', height: '55%', color: '#552E22' },
                      { id: 'filter_presets', label: 'Filter Preset Buttons', top: '70%', left: '3%', width: '94%', height: '14%', color: '#2E5E41' },
                      { id: 'filter_confirm', label: 'Cetak Button', top: '87%', left: '3%', width: '94%', height: '10%', color: '#8C5E28' },
                    );
                  } else if (previewStage === 'completion') {
                    hotspots.push(
                      { id: 'comp_header', label: 'Completion Header', top: '3%', left: '3%', width: '94%', height: '10%', color: '#C5832B' },
                      { id: 'comp_message', label: 'Thank You Message', top: '20%', left: '5%', width: '90%', height: '25%', color: '#552E22' },
                      { id: 'comp_qr', label: 'QR Code Area', top: '48%', left: '20%', width: '60%', height: '30%', color: '#2E5E41' },
                      { id: 'comp_cta', label: 'Kembali Button', top: '82%', left: '5%', width: '90%', height: '10%', color: '#8C5E28' },
                    );
                  }

                  return (
                    <div className="absolute inset-0 z-50" style={{ pointerEvents: 'auto' }}>
                      {hotspots.map((hs) => {
                        const isSelected = selectedElementId === hs.id;
                        return (
                          <div
                            key={hs.id}
                            onClick={() => setSelectedElementId(isSelected ? null : hs.id)}
                            title={hs.label}
                            className="absolute cursor-pointer transition-all duration-150 group"
                            style={{
                              top: hs.top,
                              left: hs.left,
                              width: hs.width,
                              height: hs.height,
                              border: `2px dashed ${isSelected ? hs.color : hs.color + '99'}`,
                              backgroundColor: isSelected ? hs.color + '22' : 'transparent',
                              borderRadius: '4px',
                            }}
                          >
                            <span
                              className="absolute -top-5 left-0 text-[8px] font-mono font-bold px-1 py-0.5 rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap"
                              style={{ backgroundColor: hs.color, color: '#fff' }}
                            >
                              {hs.label}
                            </span>
                            {isSelected && (
                              <>
                                {/* Corner handles */}
                                {['top-0 left-0 -translate-x-1/2 -translate-y-1/2',
                                  'top-0 right-0 translate-x-1/2 -translate-y-1/2',
                                  'bottom-0 left-0 -translate-x-1/2 translate-y-1/2',
                                  'bottom-0 right-0 translate-x-1/2 translate-y-1/2'
                                ].map((pos, i) => (
                                  <div
                                    key={i}
                                    className={`absolute w-2 h-2 rounded-full border-2 border-white ${pos}`}
                                    style={{ backgroundColor: hs.color }}
                                  />
                                ))}
                              </>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  );
                })()}
              </div>
            </div>

            {/* Bottom Bezel Info & Fullscreen Call-to-action */}
            <div className="pt-1.5 flex items-center justify-between text-[8px] font-mono text-[#9B8C79] px-1">
              <span>Resolusi: {virtualWidth} × {virtualHeight} px</span>
              <button
                type="button"
                onClick={() => setIsFullscreenOpen(true)}
                className="text-[#C5832B] hover:text-[#E5C388] font-bold cursor-pointer flex items-center gap-1 transition"
              >
                <Maximize2 className="w-2.5 h-2.5" />
                <span>Klik untuk Layar Penuh</span>
              </button>
            </div>
          </div>

          {/* Right Panel Info / Canva Mode Selection hint */}
          {isCanvaMode && selectedElementId && (
            <p className={`text-[10px] font-mono text-center mt-1 ${accentTextClass}`}>
              ✦ Elemen dipilih: <strong>{selectedElementId.replace(/_/g, ' ')}</strong> — lihat panel kanan untuk opsi edit.
            </p>
          )}
          {isCanvaMode && !selectedElementId && (
            <p className={`text-[10px] font-mono italic text-center mt-1 ${textMutedClass}`}>
              ✦ Canva Mode aktif. Klik area elemen di layar untuk memilih & edit.
            </p>
          )}
          {!isCanvaMode && (
            <p className={`text-[11px] font-mono italic text-center ${textMutedClass}`}>
              ✦ Layar di atas reaktif real-time. Klik <strong>Edit Mode</strong> untuk pilih elemen, atau <strong>Fullscreen</strong> untuk layar penuh.
            </p>
          )}
        </div>

        {/* ======================================================================== */}
        {/* RIGHT COLUMN: VISUAL THEME & FLOW CONTROLS (7 COLS)                      */}
        {/* ======================================================================== */}
        <div className={`lg:col-span-7 p-5 rounded-2xl border shadow-xs space-y-5 transition-colors ${cardClass}`}>

          {/* -------------------------------------------------------------------- */}
          {/* CANVA MODE: Element Inspector Panel (when element is selected)        */}
          {/* -------------------------------------------------------------------- */}
          {isCanvaMode && selectedElementId ? (
            <div className="space-y-4 text-xs font-mono">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <MousePointer2 className="w-4 h-4 text-[#C5832B]" />
                  <span className={`font-bold text-sm ${textHeadingClass}`}>
                    Element Inspector
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedElementId(null)}
                  className={`text-[10px] px-2 py-1 rounded border font-mono ${
                    isDark ? 'border-[#715C47]/40 text-[#9B8C79] hover:text-[#FBFAF7]' : 'border-[#D7CEBD] text-[#715C47] hover:text-[#301813]'
                  }`}
                >
                  ✕ Batal Pilih
                </button>
              </div>

              <div className={`p-3 rounded-xl border ${isDark ? 'bg-[#C5832B]/10 border-[#C5832B]/40' : 'bg-[#FDF8F0] border-[#C5832B]/40'}`}>
                <p className={`text-[10px] font-bold uppercase tracking-widest ${accentTextClass}`}>
                  Elemen Terpilih
                </p>
                <p className={`mt-0.5 font-serif font-black text-sm ${textHeadingClass}`}>
                  {selectedElementId.replace(/_/g, ' ').toUpperCase()}
                </p>
                <p className={`text-[10px] mt-1 ${textMutedClass}`}>
                  Layar: <strong>{previewStage}</strong>
                </p>
              </div>

              {/* Text Content Inspector */}
              {(selectedElementId.includes('title') || selectedElementId.includes('headline') || selectedElementId.includes('cta') || selectedElementId.includes('tagline') || selectedElementId.includes('message') || selectedElementId.includes('header')) && (
                <div className="space-y-2">
                  <label className={`block font-bold ${accentTextClass}`}>Teks / Label:</label>
                  {selectedElementId === 'masthead_title' && (
                    <input
                      type="text"
                      value={branding.studioName}
                      onChange={e => updateBranding({ studioName: e.target.value })}
                      className={`w-full rounded-xl px-3 py-2 border font-serif font-black text-sm ${inputClass}`}
                    />
                  )}
                  {selectedElementId === 'attract_headline' && (
                    <input
                      type="text"
                      value={layoutFlow.attractTitle || 'Potret Kecil untuk Cerita Besar'}
                      onChange={e => updateLayoutFlow({ attractTitle: e.target.value })}
                      className={`w-full rounded-xl px-3 py-2 border font-serif font-bold ${inputClass}`}
                    />
                  )}
                  {selectedElementId === 'attract_cta' && (
                    <input
                      type="text"
                      value={layoutFlow.attractCta || 'MULAI FOTO'}
                      onChange={e => updateLayoutFlow({ attractCta: e.target.value })}
                      className={`w-full rounded-xl px-3 py-2 border font-mono font-bold uppercase tracking-widest ${inputClass}`}
                    />
                  )}
                  {selectedElementId === 'attract_tagline' && (
                    <input
                      type="text"
                      value={branding.tagline}
                      onChange={e => updateBranding({ tagline: e.target.value })}
                      className={`w-full rounded-xl px-3 py-2 border font-mono ${inputClass}`}
                    />
                  )}
                  {selectedElementId === 'comp_message' && (
                    <textarea
                      rows={3}
                      value={layoutFlow.completionMessage || ''}
                      onChange={e => updateLayoutFlow({ completionMessage: e.target.value })}
                      className={`w-full rounded-xl px-3 py-2 border font-mono ${inputClass}`}
                    />
                  )}
                  {!['masthead_title','attract_headline','attract_cta','attract_tagline','comp_message'].includes(selectedElementId) && (
                    <p className={`text-[10px] italic ${textMutedClass}`}>
                      Elemen ini tidak memiliki teks yang bisa diedit langsung.
                    </p>
                  )}
                </div>
              )}

              {/* Color Inspector */}
              <div className={`pt-3 border-t space-y-2 ${isDark ? 'border-[#715C47]/40' : 'border-[#E8E3DF]'}`}>
                <label className={`block font-bold ${accentTextClass}`}>Warna Aksen Elemen:</label>
                <div className="flex items-center gap-2">
                  <input
                    type="color"
                    value={layoutFlow.primaryColor || '#552E22'}
                    onChange={e => updateLayoutFlow({ primaryColor: e.target.value })}
                    className="w-9 h-9 rounded border border-[#D7CEBD] cursor-pointer"
                  />
                  <input
                    type="text"
                    value={layoutFlow.primaryColor || '#552E22'}
                    onChange={e => updateLayoutFlow({ primaryColor: e.target.value })}
                    className={`w-28 px-2 py-1.5 rounded-lg text-xs font-mono uppercase border ${inputClass}`}
                  />
                  <span className={`text-[10px] ${textMutedClass}`}>Primary Color</span>
                </div>
              </div>

              {/* Image Inspector (for cover photo elements) */}
              {selectedElementId === 'cover_photo' && (
                <div className={`pt-3 border-t space-y-2 ${isDark ? 'border-[#715C47]/40' : 'border-[#E8E3DF]'}`}>
                  <label className={`block font-bold ${accentTextClass}`}>Gambar Cover Attract Screen:</label>
                  <input
                    type="text"
                    value={branding.coverImage || '/assets/cover_couple.jpg'}
                    onChange={e => updateBranding({ coverImage: e.target.value })}
                    placeholder="/assets/cover_couple.jpg"
                    className={`w-full rounded-xl px-3 py-2 border font-mono text-[10px] ${inputClass}`}
                  />
                  <p className={`text-[10px] ${textMutedClass}`}>Path relatif dari folder /public atau URL.</p>
                </div>
              )}

              {/* Typography Inspector */}
              <div className={`pt-3 border-t space-y-2 ${isDark ? 'border-[#715C47]/40' : 'border-[#E8E3DF]'}`}>
                <label className={`block font-bold ${accentTextClass}`}>Gaya Tipografi:</label>
                <div className="grid grid-cols-3 gap-1.5 text-[10px]">
                  {[
                    { id: 'playfair', label: 'Playfair (Klasik)' },
                    { id: 'newsreader', label: 'Newsreader' },
                    { id: 'sans', label: 'Modern Sans' },
                  ].map(f => (
                    <button
                      key={f.id}
                      type="button"
                      onClick={() => updateLayoutFlow({ fontTheme: f.id as 'playfair' | 'newsreader' | 'sans' })}
                      className={`py-1.5 rounded-lg border font-bold transition ${
                        layoutFlow.fontTheme === f.id
                          ? 'bg-[#552E22] text-[#FBFAF7] border-[#552E22]'
                          : isDark ? 'bg-[#1A1412] text-[#9B8C79] border-[#715C47]/40' : 'bg-[#FAF7F2] text-[#715C47] border-[#D7CEBD]'
                      }`}
                    >
                      {f.label}
                    </button>
                  ))}
                </div>
              </div>

              <p className={`text-[10px] italic ${textMutedClass}`}>
                💡 Klik elemen lain di simulator, atau matikan Edit Mode untuk kembali ke panel pengaturan lengkap.
              </p>
            </div>

          ) : isCanvaMode && !selectedElementId ? (
            // Canva mode ON but no element selected — show per-page info
            <div className="space-y-4 text-xs font-mono">
              <div className="flex items-center gap-2">
                <MousePointer2 className="w-4 h-4 text-[#C5832B] animate-bounce" />
                <span className={`font-bold ${textHeadingClass}`}>Mode Edit Visual Aktif</span>
              </div>
              <div className={`p-4 rounded-xl border-2 border-dashed ${isDark ? 'border-[#C5832B]/40 bg-[#C5832B]/5' : 'border-[#C5832B]/40 bg-[#FDF8F0]'}`}>
                <p className={`text-[11px] leading-relaxed ${textMutedClass}`}>
                  Klik pada <strong>area elemen</strong> yang disorot di layar kiri untuk memilihnya. Panel inspector akan muncul di sini untuk mengedit teks, warna, gambar, dan tipografi elemen tersebut.
                </p>
                <p className={`text-[10px] mt-2 ${accentTextClass} font-bold`}>
                  Halaman aktif: {previewStage.toUpperCase()}
                </p>
              </div>
              <div className="space-y-1.5">
                <p className={`font-bold ${accentTextClass}`}>Elemen tersedia di halaman ini:</p>
                {(() => {
                  const labels: Record<string, string[]> = {
                    attract: ['Masthead / Studio Name', 'Cover Photo', 'Headline Article', 'CTA Button', 'Tagline Strip'],
                    tutorial: ['Tutorial Title', 'Step Cards', 'Lanjutkan Button'],
                    package: ['Page Header', 'Package Cards Grid', 'Back Button'],
                    story: ['Page Header', 'Frame Cards Grid', 'Back Button'],
                    review: ['Review Header', 'Photo Preview', 'Konfirmasi Button', 'Foto Ulang Button'],
                    filter: ['Filter Header', 'Newspaper Preview', 'Filter Preset Buttons', 'Cetak Button'],
                    completion: ['Completion Header', 'Thank You Message', 'QR Code Area', 'Kembali Button'],
                  };
                  return (labels[previewStage] || []).map((lbl, i) => (
                    <div key={i} className={`flex items-center gap-2 py-1.5 px-2 rounded-lg ${
                      isDark ? 'bg-[#1A1412]' : 'bg-[#FAF7F2]'
                    }`}>
                      <Square className="w-3 h-3 text-[#C5832B]" />
                      <span className={textHeadingClass}>{lbl}</span>
                    </div>
                  ));
                })()}
              </div>
            </div>

          ) : (
            // Normal mode — standard tab panel
            <>
          <div className={`flex items-center gap-1.5 border-b pb-2.5 overflow-x-auto text-xs font-mono ${
            isDark ? 'border-[#715C47]/40' : 'border-[#E8E3DF]'
          }`}>
            {[
              { id: 'theme', label: '1. Desain & Warna', icon: Palette },
              { id: 'texts', label: '2. Teks & Masthead', icon: Type },
              { id: 'behavior', label: '3. Alur & Waktu', icon: Sliders },
              { id: 'print_layouts', label: '4. Format Cetak Koran', icon: Layout },
            ].map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id as SettingsTab)}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-bold transition whitespace-nowrap cursor-pointer ${
                    isActive
                      ? 'bg-[#552E22] text-[#FBFAF7] shadow-xs'
                      : isDark
                      ? 'bg-[#1A1412] text-[#9B8C79] hover:text-[#FBFAF7] border border-[#715C47]/50'
                      : 'bg-[#FAF7F2] text-[#715C47] hover:text-[#301813] border border-[#D7CEBD]'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>

          {/* ----------------------------------------------------------------------- */}
          {/* TAB 1: DESAIN & WARNA (THEME & BRAND PALETTE)                           */}
          {/* ----------------------------------------------------------------------- */}
          {activeTab === 'theme' && (
            <div className="space-y-4 text-xs font-mono">
              <div>
                <label className={`block mb-1.5 font-bold ${accentTextClass}`}>
                  Warna Primer / Tombol Utama (Primary Brand Color):
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {COLOR_PRESETS.map((clr) => {
                    const isSelected = primaryColor.toLowerCase() === clr.hex.toLowerCase();
                    return (
                      <div
                        key={clr.id}
                        onClick={() => updateLayoutFlow({ primaryColor: clr.hex })}
                        className={`p-2.5 rounded-xl border flex items-center justify-between cursor-pointer transition ${
                          isSelected
                            ? isDark
                              ? 'border-[#C5832B] bg-[#2A201C] ring-1 ring-[#C5832B]'
                              : 'border-[#552E22] bg-[#F4EFE6] ring-1 ring-[#552E22]'
                            : isDark
                            ? 'border-[#715C47]/40 bg-[#1A1412] hover:border-[#9B8C79]'
                            : 'border-[#D7CEBD] bg-[#FAF7F2] hover:border-[#9B8C79]'
                        }`}
                      >
                        <div className="flex items-center gap-2">
                          <span
                            className="w-4 h-4 rounded-full border border-black/20 shadow-xs"
                            style={{ backgroundColor: clr.hex }}
                          />
                          <span className={`text-[11px] font-bold ${textHeadingClass}`}>
                            {clr.label}
                          </span>
                        </div>
                        {isSelected && (
                          <Check className="w-3.5 h-3.5 text-[#552E22] dark:text-[#C5832B]" />
                        )}
                      </div>
                    );
                  })}
                </div>

                <div className="flex items-center gap-2 mt-2">
                  <span className={textMutedClass}>Custom Hex:</span>
                  <input
                    type="color"
                    value={primaryColor}
                    onChange={(e) => updateLayoutFlow({ primaryColor: e.target.value })}
                    className="w-8 h-8 rounded border border-[#D7CEBD] cursor-pointer"
                  />
                  <input
                    type="text"
                    value={primaryColor}
                    onChange={(e) => updateLayoutFlow({ primaryColor: e.target.value })}
                    className={`w-28 px-2 py-1 rounded text-xs font-mono uppercase border ${inputClass}`}
                  />
                </div>
              </div>

              {/* Background Color Presets */}
              <div className={`pt-3 border-t ${isDark ? 'border-[#715C47]/40' : 'border-[#E8E3DF]'}`}>
                <label className={`block mb-1.5 font-bold ${accentTextClass}`}>
                  Warna Latar Booth Sisi Pelanggan (Background Tone):
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {BG_PRESETS.map((bg) => {
                    const isSelected = backgroundColor.toLowerCase() === bg.hex.toLowerCase();
                    return (
                      <button
                        key={bg.id}
                        type="button"
                        onClick={() => updateLayoutFlow({ backgroundColor: bg.hex })}
                        className={`p-2.5 rounded-xl border text-center transition cursor-pointer ${
                          isSelected
                            ? 'border-[#552E22] dark:border-[#C5832B] font-bold ring-2 ring-[#552E22] dark:ring-[#C5832B]'
                            : 'border-[#D7CEBD] dark:border-[#715C47]/40'
                        }`}
                        style={{ backgroundColor: bg.hex }}
                      >
                        <span
                          className="text-[10px] font-bold block"
                          style={{ color: bg.hex === '#1F1917' ? '#FAF7F2' : '#1C1613' }}
                        >
                          {bg.label}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Card Corner Radius */}
              <div className={`pt-3 border-t ${isDark ? 'border-[#715C47]/40' : 'border-[#E8E3DF]'}`}>
                <label className={`block mb-1.5 font-bold ${accentTextClass}`}>
                  Gaya Sudut Kartu (Card Corner Radius):
                </label>
                <div className="grid grid-cols-3 gap-2 text-center">
                  {[
                    { id: 'sharp', label: 'Tajam Classic (0px)' },
                    { id: 'rounded', label: 'Rounded Elegan (12px)' },
                    { id: 'pill', label: 'Soft Modern (24px)' },
                  ].map((rad) => {
                    const isSelected = cardRadius === rad.id;
                    return (
                      <button
                        key={rad.id}
                        type="button"
                        onClick={() => updateLayoutFlow({ cardRadius: rad.id as any })}
                        className={`py-2 px-1 border rounded-lg transition cursor-pointer text-[10px] font-bold ${
                          isSelected
                            ? 'bg-[#552E22] text-[#FBFAF7] border-[#552E22]'
                            : isDark
                            ? 'bg-[#1A1412] text-[#9B8C79] border-[#715C47]/40'
                            : 'bg-[#FAF7F2] text-[#715C47] border-[#D7CEBD]'
                        }`}
                      >
                        {rad.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Typography Theme */}
              <div className={`pt-3 border-t ${isDark ? 'border-[#715C47]/40' : 'border-[#E8E3DF]'}`}>
                <label className={`block mb-1.5 font-bold ${accentTextClass}`}>
                  Gaya Tipografi Headline:
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => updateLayoutFlow({ fontTheme: 'playfair' })}
                    className={`p-2.5 border rounded-xl text-left transition cursor-pointer ${
                      layoutFlow.fontTheme !== 'sans'
                        ? isDark
                          ? 'bg-[#2A201C] border-[#C5832B] ring-1 ring-[#C5832B]'
                          : 'bg-[#F4EFE6] border-[#552E22] ring-1 ring-[#552E22]'
                        : isDark
                        ? 'bg-[#1A1412] border-[#715C47]/40'
                        : 'bg-[#FAF7F2] border-[#D7CEBD]'
                    }`}
                  >
                    <span className={`font-serif font-black text-sm block ${textHeadingClass}`}>Playfair / Newsreader</span>
                    <span className={`text-[10px] ${textMutedClass}`}>Nuansa koran klasik tempo doeloe</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => updateLayoutFlow({ fontTheme: 'sans' })}
                    className={`p-2.5 border rounded-xl text-left transition cursor-pointer ${
                      layoutFlow.fontTheme === 'sans'
                        ? isDark
                          ? 'bg-[#2A201C] border-[#C5832B] ring-1 ring-[#C5832B]'
                          : 'bg-[#F4EFE6] border-[#552E22] ring-1 ring-[#552E22]'
                        : isDark
                        ? 'bg-[#1A1412] border-[#715C47]/40'
                        : 'bg-[#FAF7F2] border-[#D7CEBD]'
                    }`}
                  >
                    <span className={`font-sans font-black text-sm block ${textHeadingClass}`}>IBM Plex / Modern Sans</span>
                    <span className={`text-[10px] ${textMutedClass}`}>Nuansa editorial kontemporer</span>
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* ----------------------------------------------------------------------- */}
          {/* TAB 2: TEKS & MASTHEAD LAYAR (HEADLINES & LABELS)                       */}
          {/* ----------------------------------------------------------------------- */}
          {activeTab === 'texts' && (
            <div className="space-y-3.5 text-xs font-mono">
              <div>
                <label className={`block mb-1 font-bold ${accentTextClass}`}>
                  Nama Studio / Brand Utama Masthead:
                </label>
                <input
                  type="text"
                  value={branding.studioName}
                  onChange={(e) => updateBranding({ studioName: e.target.value })}
                  placeholder="AMERTA STUDIO"
                  className={`w-full rounded-xl px-3 py-2 text-xs font-serif font-black tracking-wide border ${inputClass}`}
                />
              </div>

              <div>
                <label className={`block mb-1 font-bold ${accentTextClass}`}>
                  Tagline Masthead Koran:
                </label>
                <input
                  type="text"
                  value={branding.tagline}
                  onChange={(e) => updateBranding({ tagline: e.target.value })}
                  placeholder="A MOMENT TODAY, A STORY TOMORROW"
                  className={`w-full rounded-xl px-3 py-2 text-xs font-mono border ${inputClass}`}
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className={`block mb-1 font-bold ${accentTextClass}`}>
                    Lokasi / Kota:
                  </label>
                  <input
                    type="text"
                    value={branding.location}
                    onChange={(e) => updateBranding({ location: e.target.value })}
                    placeholder="MADIUN, IDN"
                    className={`w-full rounded-xl px-3 py-2 text-xs font-mono border ${inputClass}`}
                  />
                </div>
                <div>
                  <label className={`block mb-1 font-bold ${accentTextClass}`}>
                    Tahun Berdiri:
                  </label>
                  <input
                    type="text"
                    value={branding.estYear}
                    onChange={(e) => updateBranding({ estYear: e.target.value })}
                    placeholder="EST. 2024"
                    className={`w-full rounded-xl px-3 py-2 text-xs font-mono border ${inputClass}`}
                  />
                </div>
              </div>

              <div>
                <label className={`block mb-1 font-bold ${accentTextClass}`}>
                  Judul Artikel Cover (Attract Title):
                </label>
                <input
                  type="text"
                  value={layoutFlow.attractTitle || 'Potret Kecil untuk Cerita Besar'}
                  onChange={(e) => updateLayoutFlow({ attractTitle: e.target.value })}
                  placeholder="Potret Kecil untuk Cerita Besar"
                  className={`w-full rounded-xl px-3 py-2 text-xs font-serif font-bold border ${inputClass}`}
                />
              </div>

              <div>
                <label className={`block mb-1 font-bold ${accentTextClass}`}>
                  Isi Paragraf Berita Cover (Attract Tagline):
                </label>
                <textarea
                  rows={2}
                  value={layoutFlow.attractTagline || ''}
                  onChange={(e) => updateLayoutFlow({ attractTagline: e.target.value })}
                  placeholder="Di tengah hiruk pikuk kehidupan..."
                  className={`w-full rounded-xl px-3 py-2 text-xs font-mono border ${inputClass}`}
                />
              </div>

              <div>
                <label className={`block mb-1 font-bold ${accentTextClass}`}>
                  Teks Tombol Sentuh Layar (CTA Start Button):
                </label>
                <input
                  type="text"
                  value={layoutFlow.attractCta || 'MULAI FOTO'}
                  onChange={(e) => updateLayoutFlow({ attractCta: e.target.value })}
                  placeholder="MULAI FOTO"
                  className={`w-full rounded-xl px-3 py-2 text-xs font-mono font-bold border ${inputClass}`}
                />
              </div>

              <div>
                <label className={`block mb-1 font-bold ${accentTextClass}`}>
                  Pesan Halaman QR Download & Selesai:
                </label>
                <textarea
                  rows={2}
                  value={layoutFlow.completionMessage || ''}
                  onChange={(e) => updateLayoutFlow({ completionMessage: e.target.value })}
                  placeholder="Terima kasih telah mengabadikan kisah hari ini bersama Amerta Studio."
                  className={`w-full rounded-xl px-3 py-2 text-xs font-mono border ${inputClass}`}
                />
              </div>
            </div>
          )}

          {/* ----------------------------------------------------------------------- */}
          {/* TAB 3: ALUR & HITUNG MUNDUR (SCREEN FLOW BEHAVIOR)                      */}
          {/* ----------------------------------------------------------------------- */}
          {activeTab === 'behavior' && (
            <div className="space-y-3.5 text-xs font-mono">
              {/* Tutorial Screen Toggle */}
              <div className={`p-3.5 rounded-xl border flex items-center justify-between transition-colors ${subCardClass}`}>
                <div>
                  <p className={`font-bold ${textHeadingClass}`}>Layar Panduan / Tutorial</p>
                  <p className={`text-[10px] mt-0.5 ${textMutedClass}`}>
                    Tampilkan 4 langkah cara foto sebelum layar pemilihan paket.
                  </p>
                </div>
                <input
                  type="checkbox"
                  checked={layoutFlow.enableTutorialScreen}
                  onChange={(e) => updateLayoutFlow({ enableTutorialScreen: e.target.checked })}
                  className="w-4 h-4 accent-[#552E22] cursor-pointer"
                />
              </div>

              {/* Countdown Seconds */}
              <div className={`p-3.5 rounded-xl border flex items-center justify-between transition-colors ${subCardClass}`}>
                <div>
                  <p className={`font-bold ${textHeadingClass}`}>Hitung Mundur Kamera (Countdown)</p>
                  <p className={`text-[10px] mt-0.5 ${textMutedClass}`}>
                    Waktu jeda persiapan sebelum shutter kamera memotret pose.
                  </p>
                </div>
                <select
                  value={layoutFlow.countdownSeconds || 5}
                  onChange={(e) => updateLayoutFlow({ countdownSeconds: Number(e.target.value) })}
                  className={`px-2.5 py-1 rounded-lg border font-bold text-xs ${inputClass}`}
                >
                  <option value={3}>3 Detik (Cepat)</option>
                  <option value={5}>5 Detik (Standar)</option>
                  <option value={7}>7 Detik (Santai)</option>
                  <option value={10}>10 Detik (Grup Besar)</option>
                </select>
              </div>

              {/* Retake Allowed Toggle */}
              <div className={`p-3.5 rounded-xl border flex items-center justify-between transition-colors ${subCardClass}`}>
                <div>
                  <p className={`font-bold ${textHeadingClass}`}>Izinkan Foto Ulang (Retake)</p>
                  <p className={`text-[10px] mt-0.5 ${textMutedClass}`}>
                    Memberikan tombol foto ulang di layar review jika customer berkedip.
                  </p>
                </div>
                <input
                  type="checkbox"
                  checked={layoutFlow.retakeAllowed}
                  onChange={(e) => updateLayoutFlow({ retakeAllowed: e.target.checked })}
                  className="w-4 h-4 accent-[#552E22] cursor-pointer"
                />
              </div>

              {/* Flash Screen Effect */}
              <div className={`p-3.5 rounded-xl border flex items-center justify-between transition-colors ${subCardClass}`}>
                <div>
                  <p className={`font-bold ${textHeadingClass}`}>Efek Flash Putih Layar</p>
                  <p className={`text-[10px] mt-0.5 ${textMutedClass}`}>
                    Layar berkedip putih 0.2 detik saat memotret untuk mensimulasikan flash.
                  </p>
                </div>
                <input
                  type="checkbox"
                  checked={layoutFlow.flashScreenEffect}
                  onChange={(e) => updateLayoutFlow({ flashScreenEffect: e.target.checked })}
                  className="w-4 h-4 accent-[#552E22] cursor-pointer"
                />
              </div>

              {/* QR Timeout */}
              <div className={`p-3.5 rounded-xl border flex items-center justify-between transition-colors ${subCardClass}`}>
                <div>
                  <p className={`font-bold ${textHeadingClass}`}>Waktu Tampil QR Download Foto</p>
                  <p className={`text-[10px] mt-0.5 ${textMutedClass}`}>
                    Otomatis kembali ke layar awal setelah detik habis agar siap untuk customer berikutnya.
                  </p>
                </div>
                <select
                  value={layoutFlow.qrTimeoutSeconds || 30}
                  onChange={(e) => updateLayoutFlow({ qrTimeoutSeconds: Number(e.target.value) })}
                  className={`px-2.5 py-1 rounded-lg border font-bold text-xs ${inputClass}`}
                >
                  <option value={20}>20 Detik</option>
                  <option value={30}>30 Detik (Standar)</option>
                  <option value={45}>45 Detik</option>
                  <option value={60}>60 Detik</option>
                </select>
              </div>
            </div>
          )}

          {/* ----------------------------------------------------------------------- */}
          {/* TAB 4: FORMAT CETAK KORAN (LAYOUT A, B, C, D)                           */}
          {/* ----------------------------------------------------------------------- */}
          {activeTab === 'print_layouts' && (
            <div className="space-y-3.5 text-xs font-mono">
              <p className={textMutedClass}>
                Pilih format komposisi cetak default yang diterapkan pada lembaran koran hasil bilik foto:
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {[
                  {
                    id: 'LAYOUT_A',
                    title: 'Layout A: Koran Klasik',
                    desc: '1 Foto Headline Utama Besar di atas + 3 Foto Pendukung Kecil di bawah.',
                    badge: 'Standard Heritage'
                  },
                  {
                    id: 'LAYOUT_B',
                    title: 'Layout B: Modern 4-Grid',
                    desc: '4 Foto simetris proporsional bergaya galeri majalah modern.',
                    badge: 'Modern Grid'
                  },
                  {
                    id: 'LAYOUT_C',
                    title: 'Layout C: Strip 2x6 Inci',
                    desc: '2 potong strip foto vertikal tradisional (3 foto per strip) untuk wedding.',
                    badge: 'Photo Strip'
                  },
                  {
                    id: 'LAYOUT_D',
                    title: 'Layout D: Single Portrait',
                    desc: '1 Foto besar tunggal resolusi maksimal dengan ornamen bingkai arsip.',
                    badge: 'Monumen'
                  },
                ].map((l) => {
                  const isSelected = layoutFlow.layoutMode === l.id;
                  return (
                    <div
                      key={l.id}
                      onClick={() => {
                        updateLayoutFlow({ layoutMode: l.id as LayoutMode });
                        onNotify(`Preset format cetak ${l.title} dipilih.`);
                      }}
                      className={`p-3.5 rounded-xl border cursor-pointer transition flex flex-col justify-between ${
                        isSelected
                          ? isDark
                            ? 'bg-[#2A201C] border-[#C5832B] ring-1 ring-[#C5832B] shadow-sm'
                            : 'bg-[#F4EFE6] border-[#552E22] ring-1 ring-[#552E22] shadow-sm'
                          : isDark
                          ? 'bg-[#1A1412] border-[#715C47]/40 hover:border-[#9B8C79]'
                          : 'bg-[#FAF7F2] border-[#D7CEBD] hover:border-[#9B8C79]'
                      }`}
                    >
                      <div>
                        <div className="flex items-center justify-between mb-1.5">
                          <span className={`text-[9px] font-mono px-1.5 py-0.2 rounded border font-bold ${
                            isDark
                              ? 'bg-[#241B18] border-[#715C47] text-[#C5832B]'
                              : 'bg-white border-[#D7CEBD] text-[#552E22]'
                          }`}>
                            {l.badge}
                          </span>
                          {isSelected && <Check className="w-4 h-4 text-[#552E22] dark:text-[#C5832B]" />}
                        </div>
                        <h4 className={`font-serif font-black text-xs mb-1 ${textHeadingClass}`}>
                          {l.title}
                        </h4>
                        <p className={`text-[10px] leading-relaxed ${textMutedClass}`}>
                          {l.desc}
                        </p>
                      </div>

                      <div className={`mt-3 pt-2 border-t text-[10px] font-bold text-right ${
                        isDark ? 'border-[#715C47]/40 text-[#C5832B]' : 'border-[#E8E3DF] text-[#552E22]'
                      }`}>
                        {isSelected ? '✓ Sedang Digunakan' : 'Klik untuk Terapkan'}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

            <div className={`pt-3 border-t flex flex-wrap items-center justify-between gap-3 text-xs font-mono ${
              isDark ? 'border-[#715C47]/40' : 'border-[#E8E3DF]'
            }`}>
              <span className={textMutedClass}>
                Perubahan tersimpan otomatis dan disinkronkan ke layar bilik foto.
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={async () => {
                    const confirmed = await confirm({
                      title: 'Reset Alur Layar',
                      message: 'Kembalikan konfigurasi layar ke nilai default?',
                      confirmText: 'Reset ke Default',
                      isDestructive: true
                    });
                    if (confirmed) {
                      resetAllToDefaults();
                      onNotify('Konfigurasi layar dikembalikan ke default.');
                    }
                  }}
                  className={`flex items-center gap-1 px-3 py-1.5 rounded-lg border text-xs font-mono transition cursor-pointer ${
                    isDark
                      ? 'bg-[#1A1412] text-[#9B8C79] hover:text-[#FBFAF7] border-[#715C47]/50'
                      : 'bg-[#FAF7F2] text-[#715C47] hover:text-[#301813] border-[#D7CEBD]'
                  }`}
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Reset</span>
                </button>
                <button
                  type="button"
                  onClick={() => onNotify('Seluruh konfigurasi layar pelanggan berhasil diterapkan ke Amerta Studio Booth!')}
                  className="px-4 py-2 bg-[#552E22] hover:bg-[#3A1C15] text-[#FBFAF7] font-bold rounded-xl shadow-xs transition active:scale-95 cursor-pointer"
                >
                  Terapkan ke Layar Booth
                </button>
              </div>
            </div>
          </>
          )}
        </div>
      </div>

      {/* ========================================================================= */}
      {/* MODAL: FULLSCREEN LIVE INTERACTIVE BOOTH PREVIEW (NATIVE 1080x1920 CANVAS)*/}
      {/* ========================================================================= */}
      {isFullscreenOpen && (
        <div className="fixed inset-0 z-[999999] bg-black/85 backdrop-blur-md flex flex-col p-3 sm:p-5 animate-fadeIn">
          {/* Top Modal Bar */}
          <div className="flex items-center justify-between pb-3 border-b border-white/20 text-white font-mono text-xs">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse" />
              <span className="font-bold uppercase tracking-wider">
                Amerta Studio Booth Simulator ({virtualWidth}×{virtualHeight} Native Canvas)
              </span>
              <span className="text-white/60 text-[10px]">
                Skala Layar: {Math.round(modalScale * 100)}% • [{previewStage.toUpperCase()}]
              </span>
            </div>

            <div className="flex items-center gap-2">
              {/* Quick stage switch in modal */}
              <div className="hidden md:flex items-center gap-1 bg-white/10 p-1 rounded-lg">
                {[
                  { id: 'attract', label: '1. Awal' },
                  { id: 'tutorial', label: '2. Panduan' },
                  { id: 'package', label: '3. Paket' },
                  { id: 'story', label: '4. Frame' },
                  { id: 'review', label: '5. Review' },
                  { id: 'filter', label: '6. Filter' },
                  { id: 'completion', label: '7. Selesai' },
                ].map((s) => (
                  <button
                    key={s.id}
                    onClick={() => setPreviewStage(s.id as PreviewScreenStage)}
                    className={`px-2 py-0.5 rounded text-[10px] font-bold transition cursor-pointer ${
                      previewStage === s.id ? 'bg-[#552E22] text-white' : 'text-white/70 hover:text-white'
                    }`}
                  >
                    {s.label}
                  </button>
                ))}
              </div>

              <button
                type="button"
                onClick={() => setIsFullscreenOpen(false)}
                className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white transition cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Fullscreen Interactive Canvas: Native 1080x1920 scaled down precisely to fit modal window without any text clipping */}
          <div className="flex-1 overflow-hidden flex items-center justify-center p-2">
            <div
              className="relative rounded-2xl border-4 border-[#301813] shadow-2xl overflow-hidden bg-[#FAF7F2] select-none"
              style={{
                width: `${modalScaledWidth}px`,
                height: `${modalScaledHeight}px`,
              }}
            >
              <div
                style={{
                  width: `${virtualWidth}px`,
                  height: `${virtualHeight}px`,
                  transform: `scale(${modalScale})`,
                  transformOrigin: 'top left',
                  position: 'absolute',
                  top: 0,
                  left: 0,
                  pointerEvents: 'auto',
                }}
                className="booth-simulator-canvas"
              >
                {renderActualCustomerScreen()}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
