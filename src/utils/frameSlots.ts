import type { FrameItem, FrameSlotConfig } from '../stores/useBoothConfigStore';
import type { SelectedFrameInfo } from '../stores/useBoothStore';

export const DEFAULT_FALLBACK_SLOTS: FrameSlotConfig[] = [
  { top: 24.2, left: 20.4, width: 59.5, height: 27.3, label: 'SLOT 1' },
  { top: 60.8, left: 25.9, width: 23.0, height: 15.6, label: 'SLOT 2' },
  { top: 60.8, left: 53.1, width: 23.8, height: 15.8, label: 'SLOT 3' },
  { top: 79.2, left: 51.9, width: 20.8, height: 10.3, label: 'SLOT 4' },
];

/**
 * Mendapatkan daftar slot koordinat foto dinamis dari Frame yang aktif.
 * Sinkron 100% dengan pengaturan Admin Canvas Builder dan backend Windows.
 */
export function getFrameSlots(
  frame?: SelectedFrameInfo | FrameItem | null,
  allFrames?: FrameItem[]
): FrameSlotConfig[] {
  if (!frame) return DEFAULT_FALLBACK_SLOTS;

  // 1. Coba ambil langsung dari object frame (primarySlot + secondarySlots)
  const slots: FrameSlotConfig[] = [];
  if (frame.primarySlot && (frame.primarySlot.width > 0 || frame.primarySlot.height > 0)) {
    slots.push(frame.primarySlot);
  }
  if (frame.secondarySlots && Array.isArray(frame.secondarySlots)) {
    for (const sec of frame.secondarySlots) {
      if (sec && (sec.width > 0 || sec.height > 0)) {
        slots.push(sec);
      }
    }
  }

  if (slots.length > 0) {
    return slots;
  }

  // 2. Jika di object frame belum lengkap, cari di store konfigurasi kios berdasarkan ID
  if (frame.id && allFrames && allFrames.length > 0) {
    const matched = allFrames.find((f) => f.id === frame.id);
    if (matched) {
      const matchedSlots: FrameSlotConfig[] = [];
      if (matched.primarySlot && (matched.primarySlot.width > 0 || matched.primarySlot.height > 0)) {
        matchedSlots.push(matched.primarySlot);
      }
      if (matched.secondarySlots && Array.isArray(matched.secondarySlots)) {
        for (const sec of matched.secondarySlots) {
          if (sec && (sec.width > 0 || sec.height > 0)) {
            matchedSlots.push(sec);
          }
        }
      }
      if (matchedSlots.length > 0) {
        return matchedSlots;
      }
    }
  }

  // 3. Fallback jika template belum memiliki koordinat tersimpan
  const targetCount = frame.slots || 4;
  if (targetCount === 1) {
    return [{ top: 22.0, left: 10.0, width: 80.0, height: 60.0, label: 'SLOT 1' }];
  }
  if (targetCount === 2) {
    return [
      { top: 20.0, left: 12.0, width: 76.0, height: 32.0, label: 'SLOT 1' },
      { top: 56.0, left: 12.0, width: 76.0, height: 32.0, label: 'SLOT 2' }
    ];
  }
  if (targetCount === 3) {
    return [
      { top: 18.0, left: 20.0, width: 60.0, height: 35.0, label: 'SLOT 1' },
      { top: 58.0, left: 8.0, width: 40.0, height: 26.0, label: 'SLOT 2' },
      { top: 58.0, left: 52.0, width: 40.0, height: 26.0, label: 'SLOT 3' }
    ];
  }

  return DEFAULT_FALLBACK_SLOTS;
}
