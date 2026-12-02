import React, { useState, useRef, useEffect, useCallback } from 'react';
import type { FrameItem, FrameSlotConfig } from '../../../stores/useBoothConfigStore';
import { useModalStore } from '../../../stores/useModalStore';
import {
  RotateCcw,
  AlignCenter,
  AlignJustify,
  Camera,
  Layers,
  Move,
  Lock,
  Unlock,
  Sliders,
  Video,
  VideoOff,
  Crosshair,
  ImageIcon,
  Plus,
  Trash2,
  Wand2
} from 'lucide-react';

interface FrameCanvasEditorProps {
  frame: FrameItem;
  onUpdateFrame: (updated: Partial<FrameItem>) => void;
  onNotify: (msg: string) => void;
}

type ResizeHandle = 'tl' | 'tr' | 'bl' | 'br' | 't' | 'b' | 'l' | 'r';
type PreviewMode = 'live_camera' | 'viewfinder_grid' | 'sample_photo';

export const FrameCanvasEditor: React.FC<FrameCanvasEditorProps> = ({
  frame,
  onUpdateFrame,
  onNotify,
}) => {
  const { confirm, alert } = useModalStore();
  const [activeSlotIndex, setActiveSlotIndex] = useState<number>(0); // 0 = primarySlot, 1..N = secondarySlots
  const [lockAspect, setLockAspect] = useState<boolean>(false);
  const [targetAspect, setTargetAspect] = useState<'3:2' | '4:3' | '1:1' | '2:3' | '16:9'>('3:2');
  const [isDetecting, setIsDetecting] = useState<boolean>(false);
  const [previewMode, setPreviewMode] = useState<PreviewMode>('viewfinder_grid');
  const [webcamActive, setWebcamActive] = useState<boolean>(false);

  // Local drag state for ultra high-performance 60fps/120fps dragging
  const [localSlot, setLocalSlot] = useState<FrameSlotConfig | null>(null);
  const [isDragging, setIsDragging] = useState<boolean>(false);

  const canvasRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const rafRef = useRef<number | null>(null);

  const interactionRef = useRef<{
    type: 'move' | 'resize' | null;
    handle?: ResizeHandle;
    startX: number;
    startY: number;
    startTop: number;
    startLeft: number;
    startWidth: number;
    startHeight: number;
    currentSlot: FrameSlotConfig;
  }>({
    type: null,
    startX: 0,
    startY: 0,
    startTop: 0,
    startLeft: 0,
    startWidth: 0,
    startHeight: 0,
    currentSlot: { top: 0, left: 0, width: 0, height: 0 },
  });

  // Get current slot from props or fallback
  const getPropSlot = useCallback((): FrameSlotConfig => {
    if (activeSlotIndex === 0) {
      return frame.primarySlot || { top: 22.4, left: 28.5, width: 42.8, height: 25.5, label: 'SLOT 1 (Utama)' };
    }
    const secIdx = activeSlotIndex - 1;
    return (
      frame.secondarySlots?.[secIdx] || {
        top: 56.4,
        left: 20 + secIdx * 25,
        width: 18,
        height: 14,
        label: `POSE ${activeSlotIndex + 1}`,
      }
    );
  }, [frame, activeSlotIndex]);

  // Active displayed slot
  const activeSlot = localSlot || getPropSlot();

  // Reset localSlot when activeSlotIndex or frame.id changes
  useEffect(() => {
    setLocalSlot(null);
  }, [activeSlotIndex, frame.id]);

  // =========================================================================
  // AUTO-DETECT HOLES ON FRAME LOAD
  // =========================================================================
  // Track which frame ID we already auto-detected so we don't re-run on every render
  const hasAutoDetectedRef = useRef<string | null>(null);

  useEffect(() => {
    // Skip if same frame already auto-detected, or if frame has no image
    if (!frame?.image || hasAutoDetectedRef.current === frame.id) return;

    // Skip if frame already has configured slots (user may have set them manually)
    const hasExistingSlots =
      frame.primarySlot &&
      (frame.primarySlot.width > 0 || frame.primarySlot.height > 0) &&
      // Ensure it's not the very first default placeholder values
      !(frame.primarySlot.top === 22.4 && frame.primarySlot.left === 28.5);

    if (hasExistingSlots) {
      hasAutoDetectedRef.current = frame.id;
      return;
    }

    // Run auto-detection after a short delay to ensure image is accessible
    const timerId = setTimeout(() => {
      hasAutoDetectedRef.current = frame.id;
      handleAutoDetectAllPngHoles();
    }, 350);

    return () => clearTimeout(timerId);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [frame.id, frame.image]);


  // Total current slots
  const totalSlotsCount = 1 + (frame.secondarySlots?.length || 0);

  // Helper to commit changes to parent Zustand store
  const commitSlotToStore = useCallback(
    (slotToSave: FrameSlotConfig) => {
      const clamped: FrameSlotConfig = {
        top: Math.max(0, Math.min(95, Number(slotToSave.top.toFixed(1)))),
        left: Math.max(0, Math.min(95, Number(slotToSave.left.toFixed(1)))),
        width: Math.max(4, Math.min(100 - slotToSave.left, Number(slotToSave.width.toFixed(1)))),
        height: Math.max(4, Math.min(100 - slotToSave.top, Number(slotToSave.height.toFixed(1)))),
        label: slotToSave.label,
      };

      if (activeSlotIndex === 0) {
        onUpdateFrame({ primarySlot: clamped });
      } else {
        const secIdx = activeSlotIndex - 1;
        const updatedSec = [...(frame.secondarySlots || [])];
        updatedSec[secIdx] = { ...clamped, label: clamped.label || `POSE ${activeSlotIndex + 1}` };
        onUpdateFrame({ secondarySlots: updatedSec });
      }
    },
    [activeSlotIndex, frame, onUpdateFrame]
  );

  // =========================================================================
  // TAMBAH & HAPUS SLOT FITUR
  // =========================================================================
  const handleAddNewSlot = () => {
    const newSlotNumber = totalSlotsCount + 1;
    // Calculate a good starting coordinate for the new slot
    const newSlot: FrameSlotConfig = {
      top: Math.min(80, 20 + (totalSlotsCount * 12) % 65),
      left: Math.min(75, 15 + ((totalSlotsCount - 1) * 22) % 65),
      width: 25,
      height: 18,
      label: `SLOT ${newSlotNumber}`,
    };

    const updatedSecondary = [...(frame.secondarySlots || []), newSlot];
    onUpdateFrame({
      slots: newSlotNumber,
      secondarySlots: updatedSecondary,
    });
    setActiveSlotIndex(newSlotNumber - 1);
    onNotify(`✨ Slot #${newSlotNumber} berhasil ditambahkan! Tarik dan atur posisinya.`);
  };

  const handleDeleteActiveSlot = async () => {
    if (totalSlotsCount <= 1) {
      await alert({
        title: 'Batas Minimum Slot',
        message: 'Minimal harus ada 1 slot foto pada frame.',
        type: 'warning'
      });
      return;
    }

    const confirmed = await confirm({
      title: 'Hapus Slot Foto',
      message: `Hapus Slot #${activeSlotIndex + 1} dari frame "${frame.title}"?`,
      confirmText: 'Hapus Slot',
      isDestructive: true
    });

    if (!confirmed) {
      return;
    }

    if (activeSlotIndex === 0) {
      // Shift first secondary slot to become primary slot
      const newPrimary = frame.secondarySlots[0];
      const remainingSecondary = frame.secondarySlots.slice(1);
      onUpdateFrame({
        slots: totalSlotsCount - 1,
        primarySlot: { ...newPrimary, label: 'SLOT 1 (Utama)' },
        secondarySlots: remainingSecondary,
      });
      setActiveSlotIndex(0);
      onNotify('Slot 1 dihapus. Slot berikutnya otomatis menjadi Slot Utama.');
    } else {
      const secIdx = activeSlotIndex - 1;
      const updatedSecondary = frame.secondarySlots.filter((_, idx) => idx !== secIdx);
      onUpdateFrame({
        slots: totalSlotsCount - 1,
        secondarySlots: updatedSecondary,
      });
      setActiveSlotIndex(Math.max(0, activeSlotIndex - 1));
      onNotify(`Slot #${activeSlotIndex + 1} berhasil dihapus.`);
    }
  };

  // Accurate Physical Camera Sensor Calculation on 1080x1920 (9:16) Sheet
  const applyCameraRatio = (ratio: '3:2' | '4:3' | '1:1' | '2:3' | '16:9') => {
    setTargetAspect(ratio);
    const current = getPropSlot();

    let ratioFactor = 1.5; // 3:2 default
    if (ratio === '3:2') ratioFactor = 1.5;
    else if (ratio === '4:3') ratioFactor = 4 / 3;
    else if (ratio === '1:1') ratioFactor = 1.0;
    else if (ratio === '2:3') ratioFactor = 2 / 3;
    else if (ratio === '16:9') ratioFactor = 16 / 9;

    const calculatedHeight = Number(((current.width * 0.5625) / ratioFactor).toFixed(1));

    const updated: FrameSlotConfig = {
      ...current,
      height: Math.min(95 - current.top, Math.max(4, calculatedHeight)),
    };
    setLocalSlot(null);
    commitSlotToStore(updated);
    onNotify(`Rasio sensor kamera asli ${ratio} diterapkan pada Slot ${activeSlotIndex + 1}!`);
  };

  // =========================================================================
  // MULTI-HOLE TRANSPARENT CUTOUT DETECTOR (CONNECTED-COMPONENT CLUSTERING)
  // =========================================================================
  const handleAutoDetectAllPngHoles = () => {
    setIsDetecting(true);
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.src = frame.image;

    img.onload = () => {
      try {
        const offCanvas = document.createElement('canvas');
        // Normalized downscale grid for high performance & noise filtering
        const procW = 360;
        const procH = 640;
        offCanvas.width = procW;
        offCanvas.height = procH;
        const ctx = offCanvas.getContext('2d');
        if (!ctx) throw new Error('Canvas context unavailable');

        ctx.drawImage(img, 0, 0, procW, procH);
        const imgData = ctx.getImageData(0, 0, procW, procH);
        const data = imgData.data;

        // 2D Binary Grid: 1 = Transparent Pixel (alpha < 40), 0 = Solid Pixel
        const grid = new Uint8Array(procW * procH);
        let totalTransparentPixels = 0;
        for (let i = 0; i < procW * procH; i++) {
          const alpha = data[i * 4 + 3];
          if (alpha < 40) {
            grid[i] = 1;
            totalTransparentPixels++;
          }
        }

        if (totalTransparentPixels < 200) {
          onNotify('File frame PNG tidak memiliki lubang transparan murni.');
          setIsDetecting(false);
          return;
        }

        // Connected Component Labeling via Breadth-First Search (BFS)
        const visited = new Uint8Array(procW * procH);
        const detectedHoles: { minX: number; minY: number; maxX: number; maxY: number; area: number }[] = [];

        for (let y = 0; y < procH; y += 2) {
          for (let x = 0; x < procW; x += 2) {
            const idx = y * procW + x;
            if (grid[idx] === 1 && visited[idx] === 0) {
              let minX = x;
              let maxX = x;
              let minY = y;
              let maxY = y;
              let pixelCount = 0;

              const queue = [idx];
              visited[idx] = 1;

              let qHead = 0;
              while (qHead < queue.length) {
                const curr = queue[qHead++];
                const cy = Math.floor(curr / procW);
                const cx = curr % procW;
                pixelCount++;

                if (cx < minX) minX = cx;
                if (cx > maxX) maxX = cx;
                if (cy < minY) minY = cy;
                if (cy > maxY) maxY = cy;

                // Check 4 directional neighbors
                const nTop = cy > 0 ? (cy - 1) * procW + cx : -1;
                const nBottom = cy < procH - 1 ? (cy + 1) * procW + cx : -1;
                const nLeft = cx > 0 ? cy * procW + (cx - 1) : -1;
                const nRight = cx < procW - 1 ? cy * procW + (cx + 1) : -1;

                const neighbors = [nTop, nBottom, nLeft, nRight];
                for (const n of neighbors) {
                  if (n >= 0 && grid[n] === 1 && visited[n] === 0) {
                    visited[n] = 1;
                    queue.push(n);
                  }
                }
              }

              const boxW = maxX - minX;
              const boxH = maxY - minY;
              // Ignore small speckle noise (must be at least 3% width and 3% height)
              if (boxW >= procW * 0.03 && boxH >= procH * 0.03 && pixelCount >= 150) {
                detectedHoles.push({
                  minX,
                  minY,
                  maxX,
                  maxY,
                  area: boxW * boxH,
                });
              }
            }
          }
        }

        if (detectedHoles.length > 0) {
          // Sort holes: top-to-bottom, left-to-right
          detectedHoles.sort((a, b) => {
            if (Math.abs(a.minY - b.minY) < procH * 0.06) {
              return a.minX - b.minX;
            }
            return a.minY - b.minY;
          });

          // Map detected bounding boxes to percentage coordinates
          const mappedSlots: FrameSlotConfig[] = detectedHoles.map((hole, hIdx) => {
            const leftPct = Number(((hole.minX / procW) * 100).toFixed(1));
            const topPct = Number(((hole.minY / procH) * 100).toFixed(1));
            const widthPct = Number((((hole.maxX - hole.minX) / procW) * 100).toFixed(1));
            const heightPct = Number((((hole.maxY - hole.minY) / procH) * 100).toFixed(1));

            return {
              top: topPct,
              left: leftPct,
              width: widthPct,
              height: heightPct,
              label: hIdx === 0 ? 'SLOT 1 (Utama)' : `SLOT ${hIdx + 1}`,
            };
          });

          const newPrimary = mappedSlots[0];
          const newSecondary = mappedSlots.slice(1);

          onUpdateFrame({
            slots: mappedSlots.length,
            primarySlot: newPrimary,
            secondarySlots: newSecondary,
          });

          setLocalSlot(null);
          setActiveSlotIndex(0);
          onNotify(`⚡ Sukses: Berhasil mendeteksi ${mappedSlots.length} lubang foto transparan secara otomatis!`);
        } else {
          applyCameraRatio('3:2');
          onNotify('Tidak ditemukan lubang terpisah yang valid.');
        }
      } catch (err) {
        console.error('PNG multi-hole detection error:', err);
        onNotify('Gagal memindai PNG. Anda dapat menambah slot manual.');
      } finally {
        setIsDetecting(false);
      }
    };

    img.onerror = () => {
      setIsDetecting(false);
      onNotify('File gambar frame tidak dapat diakses.');
    };
  };

  // Live Webcam Management
  const toggleLiveWebcam = async () => {
    if (webcamActive) {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((track) => track.stop());
        streamRef.current = null;
      }
      setWebcamActive(false);
      setPreviewMode('viewfinder_grid');
      onNotify('Live feed kamera dimatikan.');
    } else {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { width: { ideal: 1920 }, height: { ideal: 1080 } },
          audio: false,
        });
        streamRef.current = stream;
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
        }
        setWebcamActive(true);
        setPreviewMode('live_camera');
        onNotify('🔴 Live feed kamera booth aktif!');
      } catch (err) {
        console.warn('Webcam not accessible:', err);
        setPreviewMode('viewfinder_grid');
        onNotify('Kamera tidak terdeteksi. Mode Viewfinder Grid aktif.');
      }
    }
  };

  useEffect(() => {
    if (webcamActive && streamRef.current && videoRef.current) {
      videoRef.current.srcObject = streamRef.current;
    }
  }, [webcamActive, activeSlotIndex]);

  useEffect(() => {
    return () => {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((track) => track.stop());
      }
    };
  }, []);

  // Center alignment tools
  const handleCenterHorizontal = () => {
    const current = getPropSlot();
    const newLeft = Number(((100 - current.width) / 2).toFixed(1));
    const updated = { ...current, left: Math.max(0, newLeft) };
    setLocalSlot(null);
    commitSlotToStore(updated);
    onNotify('Slot disejajarkan ke tengah horizontal (Center X).');
  };

  const handleCenterVertical = () => {
    const current = getPropSlot();
    const newTop = Number(((100 - current.height) / 2).toFixed(1));
    const updated = { ...current, top: Math.max(0, newTop) };
    setLocalSlot(null);
    commitSlotToStore(updated);
    onNotify('Slot disejajarkan ke tengah vertikal (Center Y).');
  };

  // Reset to initial default
  const handleResetSlot = () => {
    let resetSlot: FrameSlotConfig;
    if (activeSlotIndex === 0) {
      resetSlot = { top: 22.4, left: 28.5, width: 42.8, height: 25.5, label: 'SLOT 1 (Utama)' };
    } else if (activeSlotIndex === 1) {
      resetSlot = { top: 56.4, left: 32.2, width: 16.8, height: 14.4, label: 'POSE 2' };
    } else if (activeSlotIndex === 2) {
      resetSlot = { top: 56.4, left: 51.0, width: 15.2, height: 14.4, label: 'POSE 3' };
    } else {
      resetSlot = { top: 73.0, left: 49.5, width: 14.5, height: 10.8, label: 'POSE 4' };
    }
    setLocalSlot(null);
    commitSlotToStore(resetSlot);
    onNotify(`Slot #${activeSlotIndex + 1} di-reset.`);
  };

  // =========================================================================
  // CANVA-STYLE MOUSE DRAG & RESIZE ENGINE (60FPS/120FPS)
  // =========================================================================
  const handleMouseMove = useCallback(
    (e: MouseEvent) => {
      if (!interactionRef.current.type || !canvasRef.current) return;

      if (rafRef.current) {
        cancelAnimationFrame(rafRef.current);
      }

      rafRef.current = requestAnimationFrame(() => {
        if (!canvasRef.current) return;
        const rect = canvasRef.current.getBoundingClientRect();
        if (rect.width === 0 || rect.height === 0) return;

        const deltaXPct = ((e.clientX - interactionRef.current.startX) / rect.width) * 100;
        const deltaYPct = ((e.clientY - interactionRef.current.startY) / rect.height) * 100;

        const { startTop, startLeft, startWidth, startHeight, handle, type } = interactionRef.current;
        let newTop = startTop;
        let newLeft = startLeft;
        let newWidth = startWidth;
        let newHeight = startHeight;

        if (type === 'move') {
          newLeft = Math.max(0, Math.min(100 - startWidth, startLeft + deltaXPct));
          newTop = Math.max(0, Math.min(100 - startHeight, startTop + deltaYPct));
        } else if (type === 'resize' && handle) {
          // Horizontal resizing
          if (handle.includes('r')) {
            newWidth = Math.max(4, Math.min(100 - startLeft, startWidth + deltaXPct));
          } else if (handle.includes('l')) {
            const possibleLeft = startLeft + deltaXPct;
            const possibleWidth = startWidth - deltaXPct;
            if (possibleLeft >= 0 && possibleWidth >= 4) {
              newLeft = possibleLeft;
              newWidth = possibleWidth;
            }
          }

          // Vertical resizing
          if (handle.includes('b')) {
            newHeight = Math.max(4, Math.min(100 - startTop, startHeight + deltaYPct));
          } else if (handle.includes('t')) {
            const possibleTop = startTop + deltaYPct;
            const possibleHeight = startHeight - deltaYPct;
            if (possibleTop >= 0 && possibleHeight >= 4) {
              newTop = possibleTop;
              newHeight = possibleHeight;
            }
          }

          // Aspect Lock
          if (lockAspect && (handle === 'tl' || handle === 'tr' || handle === 'bl' || handle === 'br')) {
            const ratio = startWidth / startHeight;
            newHeight = newWidth / ratio;
          }
        }

        const nextSlot: FrameSlotConfig = {
          top: Number(newTop.toFixed(1)),
          left: Number(newLeft.toFixed(1)),
          width: Number(newWidth.toFixed(1)),
          height: Number(newHeight.toFixed(1)),
          label: interactionRef.current.currentSlot.label,
        };

        interactionRef.current.currentSlot = nextSlot;
        setLocalSlot(nextSlot);
      });
    },
    [lockAspect]
  );

  const handleMouseUp = useCallback(() => {
    if (rafRef.current) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }

    if (interactionRef.current.type) {
      const finalSlot = interactionRef.current.currentSlot;
      commitSlotToStore(finalSlot);
      interactionRef.current.type = null;
      setIsDragging(false);
    }

    window.removeEventListener('mousemove', handleMouseMove);
    window.removeEventListener('mouseup', handleMouseUp);
  }, [commitSlotToStore, handleMouseMove]);

  const handleMouseDown = (
    e: React.MouseEvent,
    type: 'move' | 'resize',
    handle?: ResizeHandle
  ) => {
    e.preventDefault();
    e.stopPropagation();

    const current = getPropSlot();
    interactionRef.current = {
      type,
      handle,
      startX: e.clientX,
      startY: e.clientY,
      startTop: current.top,
      startLeft: current.left,
      startWidth: current.width,
      startHeight: current.height,
      currentSlot: current,
    };

    setIsDragging(true);
    setLocalSlot(current);

    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseup', handleMouseUp);
  };

  useEffect(() => {
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
    };
  }, [handleMouseMove, handleMouseUp]);

  // Compute calculated print pixels (assuming standard 1080 x 1920 sheet)
  const calcPxW = Math.round((activeSlot.width / 100) * 1080);
  const calcPxH = Math.round((activeSlot.height / 100) * 1920);
  const currentSensorRatio = (calcPxW / calcPxH).toFixed(2);

  return (
    <div className="space-y-4">
      {/* Top Slot Switcher & Viewfinder Control Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-[#FAF7F2] p-3 rounded-xl border border-[#D7CEBD]">
        {/* Slot Selector Tabs with ADD (+) and DELETE (Trash) */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0 flex-wrap">
          <span className="text-xs font-mono text-[#715C47] font-bold mr-1 flex items-center gap-1">
            <Layers className="w-3.5 h-3.5 text-[#552E22]" />
            <span>Slot ({totalSlotsCount}):</span>
          </span>

          {/* Slot 1 Tab */}
          <button
            type="button"
            onClick={() => setActiveSlotIndex(0)}
            className={`px-3 py-1.5 rounded text-xs font-mono font-bold transition flex items-center gap-1.5 shadow-xs whitespace-nowrap ${
              activeSlotIndex === 0
                ? 'bg-emerald-600 text-white ring-2 ring-emerald-400/50'
                : 'bg-white text-[#715C47] border border-[#D7CEBD] hover:bg-[#F4EFE6]'
            }`}
          >
            <span className="w-2 h-2 rounded-full bg-emerald-400" />
            <span>1. Headline (Utama)</span>
          </button>

          {/* Secondary Slots Tabs */}
          {frame.secondarySlots?.map((_, idx) => {
            const slotNum = idx + 2;
            const isThisActive = activeSlotIndex === idx + 1;
            return (
              <button
                key={slotNum}
                type="button"
                onClick={() => setActiveSlotIndex(idx + 1)}
                className={`px-3 py-1.5 rounded text-xs font-mono font-bold transition flex items-center gap-1.5 shadow-xs whitespace-nowrap ${
                  isThisActive
                    ? 'bg-amber-600 text-white ring-2 ring-amber-400/50'
                    : 'bg-white text-[#715C47] border border-[#D7CEBD] hover:bg-[#F4EFE6]'
                }`}
              >
                <span className="w-2 h-2 rounded-full bg-amber-400" />
                <span>Slot {slotNum}</span>
              </button>
            );
          })}

          {/* TAMBAH SLOT BUTTON */}
          <button
            type="button"
            onClick={handleAddNewSlot}
            className="flex items-center gap-1 px-3 py-1.5 bg-[#552E22] hover:bg-[#3A1C15] text-[#FBFAF7] rounded text-xs font-mono font-bold shadow-xs transition active:scale-95 whitespace-nowrap"
            title="Tambah Slot Foto Baru pada Frame Ini"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Tambah Slot</span>
          </button>

          {/* HAPUS SLOT AKTIF BUTTON */}
          {totalSlotsCount > 1 && (
            <button
              type="button"
              onClick={handleDeleteActiveSlot}
              className="flex items-center gap-1 px-2.5 py-1.5 bg-white hover:bg-rose-50 text-rose-600 hover:text-rose-700 border border-rose-300 rounded text-xs font-mono font-bold shadow-xs transition active:scale-95 whitespace-nowrap"
              title={`Hapus Slot #${activeSlotIndex + 1}`}
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Hapus Slot #{activeSlotIndex + 1}</span>
            </button>
          )}
        </div>

        {/* Viewfinder Mode Switcher & Tools */}
        <div className="flex items-center gap-2 flex-wrap">
          {/* Mode Viewfinder Selector */}
          <div className="flex items-center bg-white rounded-lg border border-[#D7CEBD] p-0.5 shadow-xs">
            <button
              type="button"
              onClick={() => setPreviewMode('viewfinder_grid')}
              className={`flex items-center gap-1 px-2.5 py-1 text-xs font-mono font-bold rounded transition ${
                previewMode === 'viewfinder_grid'
                  ? 'bg-[#552E22] text-[#FBFAF7]'
                  : 'text-[#715C47] hover:bg-[#FAF7F2]'
              }`}
              title="Tampilan Grid Target Sensor Kamera"
            >
              <Crosshair className="w-3 h-3" />
              <span>Sensor Grid</span>
            </button>

            <button
              type="button"
              onClick={toggleLiveWebcam}
              className={`flex items-center gap-1 px-2.5 py-1 text-xs font-mono font-bold rounded transition ${
                webcamActive
                  ? 'bg-rose-600 text-white animate-pulse'
                  : 'text-[#715C47] hover:bg-[#FAF7F2]'
              }`}
              title="Nyalakan Live Feed Kamera/Webcam"
            >
              {webcamActive ? <Video className="w-3 h-3" /> : <VideoOff className="w-3 h-3" />}
              <span>{webcamActive ? '🔴 Live Cam ON' : 'Live Camera'}</span>
            </button>

            <button
              type="button"
              onClick={() => setPreviewMode('sample_photo')}
              className={`flex items-center gap-1 px-2.5 py-1 text-xs font-mono font-bold rounded transition ${
                previewMode === 'sample_photo'
                  ? 'bg-[#552E22] text-[#FBFAF7]'
                  : 'text-[#715C47] hover:bg-[#FAF7F2]'
              }`}
              title="Uji Foto Sampel"
            >
              <ImageIcon className="w-3 h-3" />
              <span>Uji Foto</span>
            </button>
          </div>

          {/* Smart Auto-Detect Button (Multi-Hole BFS Scanner) */}
          <button
            type="button"
            onClick={handleAutoDetectAllPngHoles}
            disabled={isDetecting}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-gradient-to-r from-amber-600 to-amber-700 hover:from-amber-700 hover:to-amber-800 text-white rounded text-xs font-mono font-bold shadow-xs transition disabled:opacity-50 active:scale-95"
            title="Deteksi seluruh lubang transparan yang ada pada file PNG frame sekaligus"
          >
            <Wand2 className={`w-3.5 h-3.5 ${isDetecting ? 'animate-spin' : ''}`} />
            <span>{isDetecting ? 'Memindai Semua Lubang...' : '⚡ Auto-Detect Semua Lubang PNG'}</span>
          </button>
        </div>
      </div>

      {/* Sensor Aspect Ratio Quick Snap Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-3 py-2 bg-[#F4EFE6] rounded-lg border border-[#D7CEBD] text-xs font-mono">
        <div className="flex items-center gap-1.5 flex-wrap">
          <span className="font-bold text-[#301813] flex items-center gap-1">
            <Camera className="w-3.5 h-3.5 text-[#552E22]" />
            <span>Kunci Rasio Kamera:</span>
          </span>
          {[
            { id: '3:2', label: '3:2 DSLR Canon (Landscape)', desc: '1.5:1 standar DSLR' },
            { id: '2:3', label: '2:3 DSLR Portrait', desc: '1:1.5 kamera tegak' },
            { id: '4:3', label: '4:3 Booth / Webcam', desc: '1.33:1' },
            { id: '1:1', label: '1:1 Persegi', desc: 'Kotak simetris' },
            { id: '16:9', label: '16:9 Cinema Wide', desc: '1.77:1' },
          ].map((r) => (
            <button
              key={r.id}
              type="button"
              onClick={() => applyCameraRatio(r.id as any)}
              className={`px-2 py-1 rounded text-[11px] font-mono font-bold transition shadow-2xs ${
                targetAspect === r.id
                  ? 'bg-[#552E22] text-[#FBFAF7] ring-1 ring-[#552E22]'
                  : 'bg-white text-[#715C47] border border-[#D7CEBD] hover:bg-[#FAF7F2]'
              }`}
              title={r.desc}
            >
              {r.label}
            </button>
          ))}
        </div>

        {/* Alignment & Reset Quick Action */}
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={handleCenterHorizontal}
            title="Posisikan ke tengah horizontal (Center X)"
            className="p-1 bg-white hover:bg-[#F4EFE6] border border-[#D7CEBD] rounded text-[#715C47] hover:text-[#301813] transition shadow-2xs"
          >
            <AlignCenter className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={handleCenterVertical}
            title="Posisikan ke tengah vertikal (Center Y)"
            className="p-1 bg-white hover:bg-[#F4EFE6] border border-[#D7CEBD] rounded text-[#715C47] hover:text-[#301813] transition shadow-2xs"
          >
            <AlignJustify className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={handleResetSlot}
            title="Reset slot ini ke posisi default"
            className="p-1 bg-white hover:bg-[#F4EFE6] border border-[#D7CEBD] rounded text-[#715C47] hover:text-[#301813] transition shadow-2xs"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Main Interactive Visual Workspace (Live Camera / Viewfinder / Frame Editor) */}
      <div className="relative w-full bg-[#181311] rounded-2xl border-2 border-[#D7CEBD] p-4 sm:p-6 overflow-hidden flex flex-col items-center justify-center shadow-xl">
        {/* Canvas Top Bar HUD */}
        <div className="w-full flex items-center justify-between text-xs font-mono text-[#D7CEBD] mb-3 px-2">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            <span className="text-[11px]">
              <strong>Live Viewfinder:</strong> Sedang mengedit {activeSlotIndex === 0 ? 'Slot 1 (Utama)' : `Slot ${activeSlotIndex + 1}`}. Klik slot lain pada gambar untuk memilih.
            </span>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-black/70 border border-[#715C47] text-emerald-300 font-bold">
              Ukuran: {calcPxW} × {calcPxH} px (Rasio: {currentSensorRatio}:1)
            </span>
          </div>
        </div>

        {/* 
          1080 x 1920 (9:16) PORTRAIT WORKSPACE CONTAINER
        */}
        <div
          ref={canvasRef}
          className="relative w-[340px] sm:w-[410px] md:w-[450px] aspect-[9/16] bg-[#FAF7F2] rounded-lg shadow-2xl overflow-hidden select-none border-2 border-[#715C47]"
          style={{
            transform: 'translate3d(0,0,0)',
            backfaceVisibility: 'hidden',
          }}
        >
          {/* ========================================================================= */}
          {/* LAYER 1 (BOTTOM, z-10): CAMERA VIEWFINDER / LIVE STREAM / GRID            */}
          {/* ========================================================================= */}

          {/* Primary Slot Area */}
          {frame.primarySlot && (
            <div
              className="absolute z-10 overflow-hidden pointer-events-none rounded-[1px] bg-neutral-900 border border-neutral-700/50"
              style={{
                top: `${activeSlotIndex === 0 ? activeSlot.top : frame.primarySlot.top}%`,
                left: `${activeSlotIndex === 0 ? activeSlot.left : frame.primarySlot.left}%`,
                width: `${activeSlotIndex === 0 ? activeSlot.width : frame.primarySlot.width}%`,
                height: `${activeSlotIndex === 0 ? activeSlot.height : frame.primarySlot.height}%`,
              }}
            >
              {/* If Live Camera Mode */}
              {previewMode === 'live_camera' && webcamActive && (
                <video
                  ref={activeSlotIndex === 0 ? videoRef : undefined}
                  autoPlay
                  playsInline
                  muted
                  className="w-full h-full object-cover -scale-x-100"
                />
              )}

              {/* If Sample Photo Mode */}
              {previewMode === 'sample_photo' && (
                <img
                  src="/assets/cover_couple.jpg"
                  alt="Uji Foto"
                  className="w-full h-full object-cover filter contrast-105"
                />
              )}

              {/* If Viewfinder Grid Mode */}
              {previewMode === 'viewfinder_grid' && (
                <div className="relative w-full h-full bg-[#1A1816] flex flex-col justify-between p-2">
                  {/* Rule of Thirds Composition Grid */}
                  <div className="absolute inset-0 grid grid-cols-3 grid-rows-3 pointer-events-none opacity-25">
                    <div className="border-r border-b border-white" />
                    <div className="border-r border-b border-white" />
                    <div className="border-b border-white" />
                    <div className="border-r border-b border-white" />
                    <div className="border-r border-b border-white" />
                    <div className="border-b border-white" />
                    <div className="border-r border-white" />
                    <div className="border-r border-white" />
                    <div className="" />
                  </div>

                  {/* Corner Focus Reticles */}
                  <div className="absolute top-1.5 left-1.5 w-3 h-3 border-t-2 border-l-2 border-emerald-400" />
                  <div className="absolute top-1.5 right-1.5 w-3 h-3 border-t-2 border-r-2 border-emerald-400" />
                  <div className="absolute bottom-1.5 left-1.5 w-3 h-3 border-b-2 border-l-2 border-emerald-400" />
                  <div className="absolute bottom-1.5 right-1.5 w-3 h-3 border-b-2 border-r-2 border-emerald-400" />

                  {/* Center Target Crosshair */}
                  <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 flex items-center justify-center pointer-events-none opacity-60">
                    <Crosshair className="w-6 h-6 text-emerald-400 animate-pulse" />
                  </div>

                  {/* Viewfinder Info Tags */}
                  <div className="flex justify-between items-center text-[8px] font-mono text-emerald-400 z-10 opacity-80">
                    <span>🔴 SENSOR CAM #{1}</span>
                    <span>{targetAspect}</span>
                  </div>
                  <div className="flex justify-between items-center text-[7px] font-mono text-neutral-400 z-10">
                    <span>HEADLINE UTAMA</span>
                    <span>{calcPxW}×{calcPxH}PX</span>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Secondary Slots Area */}
          {frame.secondarySlots?.map((secSlot, sIdx) => {
            const isThisActive = activeSlotIndex === sIdx + 1;
            const currentSec = isThisActive ? activeSlot : secSlot;
            return (
              <div
                key={sIdx}
                className="absolute z-10 overflow-hidden pointer-events-none rounded-[1px] bg-neutral-900 border border-neutral-700/50"
                style={{
                  top: `${currentSec.top}%`,
                  left: `${currentSec.left}%`,
                  width: `${currentSec.width}%`,
                  height: `${currentSec.height}%`,
                }}
              >
                {/* If Live Camera Mode */}
                {previewMode === 'live_camera' && webcamActive && isThisActive && (
                  <video
                    ref={videoRef}
                    autoPlay
                    playsInline
                    muted
                    className="w-full h-full object-cover -scale-x-100"
                  />
                )}

                {/* If Sample Photo Mode */}
                {previewMode === 'sample_photo' && (
                  <img
                    src="/assets/cover_couple.jpg"
                    alt={`Uji Foto Slot ${sIdx + 2}`}
                    className="w-full h-full object-cover filter contrast-105"
                  />
                )}

                {/* If Viewfinder Grid Mode */}
                {(previewMode === 'viewfinder_grid' || (previewMode === 'live_camera' && !isThisActive)) && (
                  <div className="relative w-full h-full bg-[#1A1816] flex flex-col justify-between p-1.5">
                    <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 pointer-events-none opacity-40">
                      <Crosshair className="w-4 h-4 text-amber-400" />
                    </div>
                    <div className="absolute top-1 left-1 w-2 h-2 border-t border-l border-amber-400" />
                    <div className="absolute top-1 right-1 w-2 h-2 border-t border-r border-amber-400" />
                    <div className="absolute bottom-1 left-1 w-2 h-2 border-b border-l border-amber-400" />
                    <div className="absolute bottom-1 right-1 w-2 h-2 border-b border-r border-amber-400" />

                    <div className="flex justify-between items-center text-[7px] font-mono text-amber-400 z-10">
                      <span>SLOT #{sIdx + 2}</span>
                      <span>POSE {sIdx + 2}</span>
                    </div>
                    <div className="text-[7px] font-mono text-neutral-400 text-center z-10">
                      {secSlot.label || `SLOT ${sIdx + 2}`}
                    </div>
                  </div>
                )}
              </div>
            );
          })}

          {/* ========================================================================= */}
          {/* LAYER 2 (MIDDLE, z-20): PNG NEWSPAPER FRAME OVERLAY                       */}
          {/* ========================================================================= */}
          <img
            src={frame.image}
            alt={frame.title}
            className="absolute inset-0 w-full h-full object-fill pointer-events-none z-20"
            onError={(e) => {
              (e.target as HTMLImageElement).src = '/assets/FramePhoto/Frame1.png';
            }}
          />

          {/* ========================================================================= */}
          {/* LAYER 3 (TOP, z-30): CANVA INTERACTIVE HANDLES & WIRED BOUNDARY           */}
          {/* ========================================================================= */}

          {/* Inactive Slots Reference Overlays (Click to Switch) */}
          {activeSlotIndex !== 0 && frame.primarySlot && (
            <div
              onClick={(e) => {
                e.stopPropagation();
                setActiveSlotIndex(0);
              }}
              className="absolute border-2 border-emerald-500/80 bg-emerald-500/10 cursor-pointer z-30 flex items-center justify-center rounded-xs hover:border-emerald-400 hover:bg-emerald-500/25 transition group"
              style={{
                top: `${frame.primarySlot.top}%`,
                left: `${frame.primarySlot.left}%`,
                width: `${frame.primarySlot.width}%`,
                height: `${frame.primarySlot.height}%`,
              }}
              title="Klik untuk memilih Slot 1 (Utama)"
            >
              <span className="bg-emerald-900/90 text-emerald-100 text-[8px] font-mono px-1.5 py-0.5 rounded shadow-xs group-hover:scale-105 transition">
                SLOT 1 (Utama)
              </span>
            </div>
          )}

          {frame.secondarySlots?.map((secSlot, sIdx) => {
            const slotNum = sIdx + 1;
            if (activeSlotIndex === slotNum) return null; // Rendered as active box

            return (
              <div
                key={sIdx}
                onClick={(e) => {
                  e.stopPropagation();
                  setActiveSlotIndex(slotNum);
                }}
                className="absolute border-2 border-amber-500/80 bg-amber-500/10 cursor-pointer z-30 flex items-center justify-center rounded-xs hover:border-amber-400 hover:bg-amber-500/25 transition group"
                style={{
                  top: `${secSlot.top}%`,
                  left: `${secSlot.left}%`,
                  width: `${secSlot.width}%`,
                  height: `${secSlot.height}%`,
                }}
                title={`Klik untuk memilih Slot ${slotNum + 1}`}
              >
                <span className="bg-amber-900/90 text-amber-100 text-[8px] font-mono px-1.5 py-0.5 rounded shadow-xs group-hover:scale-105 transition">
                  {secSlot.label || `SLOT ${slotNum + 1}`}
                </span>
              </div>
            );
          })}

          {/* ACTIVE DRAGGABLE & RESIZABLE BOX */}
          <div
            onMouseDown={(e) => handleMouseDown(e, 'move')}
            className={`absolute z-30 cursor-move border-2 rounded-xs ${
              isDragging ? 'cursor-grabbing select-none' : 'cursor-grab'
            } ${
              activeSlotIndex === 0
                ? 'border-emerald-500 bg-emerald-500/10 shadow-[0_0_0_1px_rgba(16,185,129,0.7)]'
                : 'border-amber-500 bg-amber-500/10 shadow-[0_0_0_1px_rgba(245,158,11,0.7)]'
            }`}
            style={{
              top: `${activeSlot.top}%`,
              left: `${activeSlot.left}%`,
              width: `${activeSlot.width}%`,
              height: `${activeSlot.height}%`,
              willChange: 'top, left, width, height',
            }}
          >
            {/* Live Position & Size HUD Badge */}
            <div className="absolute -top-7 left-1/2 -translate-x-1/2 bg-black/90 text-white text-[9px] font-mono px-2 py-0.5 rounded-full whitespace-nowrap shadow-md pointer-events-none flex items-center gap-1.5 border border-white/20">
              <Move className="w-2.5 h-2.5 text-amber-300" />
              <span className="font-bold">{activeSlotIndex === 0 ? 'SLOT 1 (UTAMA)' : `SLOT ${activeSlotIndex + 1}`}</span>
              <span className="text-emerald-300 font-bold">({calcPxW}×{calcPxH}px • {targetAspect})</span>
            </div>

            {/* 8-POINT CANVA RESIZE HANDLES */}
            {/* 4 Corner Handles */}
            <div
              onMouseDown={(e) => handleMouseDown(e, 'resize', 'tl')}
              className="absolute -top-1.5 -left-1.5 w-3.5 h-3.5 bg-white border-2 border-emerald-600 rounded-full cursor-nwse-resize shadow-md hover:scale-125 transition"
              title="Tarik sudut Kiri-Atas"
            />
            <div
              onMouseDown={(e) => handleMouseDown(e, 'resize', 'tr')}
              className="absolute -top-1.5 -right-1.5 w-3.5 h-3.5 bg-white border-2 border-emerald-600 rounded-full cursor-nesw-resize shadow-md hover:scale-125 transition"
              title="Tarik sudut Kanan-Atas"
            />
            <div
              onMouseDown={(e) => handleMouseDown(e, 'resize', 'bl')}
              className="absolute -bottom-1.5 -left-1.5 w-3.5 h-3.5 bg-white border-2 border-emerald-600 rounded-full cursor-nesw-resize shadow-md hover:scale-125 transition"
              title="Tarik sudut Kiri-Bawah"
            />
            <div
              onMouseDown={(e) => handleMouseDown(e, 'resize', 'br')}
              className="absolute -bottom-1.5 -right-1.5 w-3.5 h-3.5 bg-white border-2 border-emerald-600 rounded-full cursor-nwse-resize shadow-md hover:scale-125 transition"
              title="Tarik sudut Kanan-Bawah"
            />

            {/* 4 Edge Midpoint Handles */}
            <div
              onMouseDown={(e) => handleMouseDown(e, 'resize', 't')}
              className="absolute -top-1 left-1/2 -translate-x-1/2 w-6 h-2 bg-white border border-emerald-600 rounded-full cursor-ns-resize shadow-xs hover:scale-110 transition"
              title="Tarik Tepi Atas"
            />
            <div
              onMouseDown={(e) => handleMouseDown(e, 'resize', 'b')}
              className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-6 h-2 bg-white border border-emerald-600 rounded-full cursor-ns-resize shadow-xs hover:scale-110 transition"
              title="Tarik Tepi Bawah"
            />
            <div
              onMouseDown={(e) => handleMouseDown(e, 'resize', 'l')}
              className="absolute top-1/2 -left-1 -translate-y-1/2 w-2 h-6 bg-white border border-emerald-600 rounded-full cursor-ew-resize shadow-xs hover:scale-110 transition"
              title="Tarik Tepi Kiri"
            />
            <div
              onMouseDown={(e) => handleMouseDown(e, 'resize', 'r')}
              className="absolute top-1/2 -right-1 -translate-y-1/2 w-2 h-6 bg-white border border-emerald-600 rounded-full cursor-ew-resize shadow-xs hover:scale-110 transition"
              title="Tarik Tepi Kanan"
            />
          </div>
        </div>
      </div>

      {/* Manual Precision Numeric Input Fields (Two-Way Synced with Canvas) */}
      <div className="p-4 rounded-xl bg-[#FAF7F2] border border-[#D7CEBD] space-y-3">
        <div className="flex items-center justify-between border-b border-[#E8E3DF] pb-2">
          <div className="flex items-center gap-2">
            <Sliders className="w-4 h-4 text-[#552E22]" />
            <h4 className="text-xs font-mono font-bold text-[#301813] uppercase">
              Input Presisi Koordinat: {activeSlotIndex === 0 ? 'Slot 1 (Utama)' : `Slot ${activeSlotIndex + 1}`}
            </h4>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setLockAspect(!lockAspect)}
              className={`flex items-center gap-1 text-[11px] font-mono px-2.5 py-1 rounded border transition font-semibold ${
                lockAspect
                  ? 'bg-[#552E22] text-[#FBFAF7] border-[#552E22]'
                  : 'bg-white text-[#715C47] border-[#D7CEBD]'
              }`}
            >
              {lockAspect ? <Lock className="w-3 h-3 text-amber-300" /> : <Unlock className="w-3 h-3" />}
              <span>Kunci Rasio: {targetAspect}</span>
            </button>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs font-mono">
          <div>
            <label className="text-[#715C47] block mb-1 font-semibold">Posisi X (Left %):</label>
            <input
              type="number"
              step="0.5"
              min="0"
              max="95"
              value={activeSlot.left}
              onChange={(e) => {
                const val = Number(e.target.value);
                const updated = { ...activeSlot, left: val };
                setLocalSlot(null);
                commitSlotToStore(updated);
              }}
              className="w-full bg-white border border-[#D7CEBD] rounded px-3 py-1.5 text-[#301813] font-bold focus:border-[#9B8C79]"
            />
          </div>

          <div>
            <label className="text-[#715C47] block mb-1 font-semibold">Posisi Y (Top %):</label>
            <input
              type="number"
              step="0.5"
              min="0"
              max="95"
              value={activeSlot.top}
              onChange={(e) => {
                const val = Number(e.target.value);
                const updated = { ...activeSlot, top: val };
                setLocalSlot(null);
                commitSlotToStore(updated);
              }}
              className="w-full bg-white border border-[#D7CEBD] rounded px-3 py-1.5 text-[#301813] font-bold focus:border-[#9B8C79]"
            />
          </div>

          <div>
            <label className="text-[#715C47] block mb-1 font-semibold">Lebar Slot (%):</label>
            <input
              type="number"
              step="0.5"
              min="5"
              max="100"
              value={activeSlot.width}
              onChange={(e) => {
                const val = Number(e.target.value);
                const updated = { ...activeSlot, width: val };
                setLocalSlot(null);
                commitSlotToStore(updated);
              }}
              className="w-full bg-white border border-[#D7CEBD] rounded px-3 py-1.5 text-[#301813] font-bold focus:border-[#9B8C79]"
            />
          </div>

          <div>
            <label className="text-[#715C47] block mb-1 font-semibold">Tinggi Slot (%):</label>
            <input
              type="number"
              step="0.5"
              min="5"
              max="100"
              value={activeSlot.height}
              onChange={(e) => {
                const val = Number(e.target.value);
                const updated = { ...activeSlot, height: val };
                setLocalSlot(null);
                commitSlotToStore(updated);
              }}
              className="w-full bg-white border border-[#D7CEBD] rounded px-3 py-1.5 text-[#301813] font-bold focus:border-[#9B8C79]"
            />
          </div>
        </div>
      </div>
    </div>
  );
};
