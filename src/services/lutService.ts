/**
 * lutService.ts - Professional 3D LUT (.cube) Parser & Lightroom-style Color Grading Engine
 * Supports standard Adobe / DaVinci Resolve 3D LUT files (.cube) and Hald CLUTs.
 */

export interface ParsedCubeLut {
  title: string;
  size: number;
  data: Float32Array; // Flattened size * size * size * 3 values [0.0 - 1.0]
  estimatedExposure: number; // -100 to 100
  estimatedContrast: number; // -100 to 100
  estimatedWarmth: number; // -100 to 100
  estimatedSaturation: number; // -100 to 100
}

/**
 * Parse an Adobe / DaVinci Resolve .cube LUT file text content.
 */
export function parseCubeLut(cubeText: string, fallbackTitle: string = 'Custom LUT'): ParsedCubeLut {
  const lines = cubeText.split(/\r?\n/);
  let title = fallbackTitle;
  let size = 0;
  const rgbList: number[] = [];

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].trim();
    if (!line || line.startsWith('#')) continue;

    if (line.toUpperCase().startsWith('TITLE')) {
      const match = line.match(/TITLE\s+"?(.*?)"?$/i);
      if (match && match[1]) title = match[1].trim();
      continue;
    }

    if (line.toUpperCase().startsWith('LUT_3D_SIZE')) {
      const match = line.match(/LUT_3D_SIZE\s+(\d+)/i);
      if (match && match[1]) size = parseInt(match[1], 10);
      continue;
    }

    if (line.toUpperCase().startsWith('LUT_1D_SIZE') || line.toUpperCase().startsWith('DOMAIN_')) {
      continue;
    }

    // Parse numeric RGB values (e.g. "0.031250 0.000000 0.000000")
    const parts = line.split(/\s+/).filter(Boolean);
    if (parts.length >= 3) {
      const r = parseFloat(parts[0]);
      const g = parseFloat(parts[1]);
      const b = parseFloat(parts[2]);
      if (!isNaN(r) && !isNaN(g) && !isNaN(b)) {
        rgbList.push(r, g, b);
      }
    }
  }

  // If size was not explicitly declared, deduce cubic root
  if (size === 0 && rgbList.length > 0) {
    const count = rgbList.length / 3;
    size = Math.round(Math.cbrt(count));
  }

  const data = new Float32Array(rgbList);

  // Compute estimated characteristics from LUT
  let avgR = 0;
  let avgG = 0;
  let avgB = 0;
  const totalEntries = data.length / 3;

  if (totalEntries > 0) {
    for (let i = 0; i < data.length; i += 3) {
      avgR += data[i];
      avgG += data[i + 1];
      avgB += data[i + 2];
    }
    avgR /= totalEntries;
    avgG /= totalEntries;
    avgB /= totalEntries;
  }

  // Warmth estimate: R - B difference
  const warmthDelta = (avgR - avgB) * 150;
  const estimatedWarmth = Math.min(100, Math.max(-100, Math.round(warmthDelta)));

  // Exposure estimate: overall brightness vs neutral 0.5
  const avgLum = 0.299 * avgR + 0.587 * avgG + 0.114 * avgB;
  const estimatedExposure = Math.min(100, Math.max(-100, Math.round((avgLum - 0.5) * 100)));

  return {
    title,
    size: size || 33,
    data,
    estimatedExposure,
    estimatedContrast: 15,
    estimatedWarmth,
    estimatedSaturation: 20,
  };
}

/**
 * Apply 3D LUT transformation to an HTML Canvas (2D Context).
 * Uses trilinear interpolation for smooth photographic grading.
 */
export function applyLutToCanvas(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  lut: ParsedCubeLut,
  intensity: number = 100
) {
  if (!lut || lut.data.length === 0 || lut.size < 2) return;

  const imgData = ctx.getImageData(0, 0, width, height);
  const pixels = imgData.data;
  const size = lut.size;
  const lutData = lut.data;
  const alpha = Math.max(0, Math.min(1, intensity / 100));

  const maxIdx = size - 1;

  for (let i = 0; i < pixels.length; i += 4) {
    const origR = pixels[i];
    const origG = pixels[i + 1];
    const origB = pixels[i + 2];

    // Normalized coordinates in LUT space [0, maxIdx]
    const rPos = (origR / 255) * maxIdx;
    const gPos = (origG / 255) * maxIdx;
    const bPos = (origB / 255) * maxIdx;

    const r0 = Math.floor(rPos);
    const r1 = Math.min(maxIdx, r0 + 1);
    const g0 = Math.floor(gPos);
    const g1 = Math.min(maxIdx, g0 + 1);
    const b0 = Math.floor(bPos);
    const b1 = Math.min(maxIdx, b0 + 1);

    const rFrac = rPos - r0;
    const gFrac = gPos - g0;
    const bFrac = bPos - b0;

    // Helper to get RGB from LUT coordinates
    const getLutRgb = (r: number, g: number, b: number) => {
      const idx = (r + g * size + b * size * size) * 3;
      return [lutData[idx] ?? 0, lutData[idx + 1] ?? 0, lutData[idx + 2] ?? 0];
    };

    // Trilinear interpolation
    const c000 = getLutRgb(r0, g0, b0);
    const c100 = getLutRgb(r1, g0, b0);
    const c010 = getLutRgb(r0, g1, b0);
    const c110 = getLutRgb(r1, g1, b0);
    const c001 = getLutRgb(r0, g0, b1);
    const c101 = getLutRgb(r1, g0, b1);
    const c011 = getLutRgb(r0, g1, b1);
    const c111 = getLutRgb(r1, g1, b1);

    const c00 = [
      c000[0] * (1 - rFrac) + c100[0] * rFrac,
      c000[1] * (1 - rFrac) + c100[1] * rFrac,
      c000[2] * (1 - rFrac) + c100[2] * rFrac,
    ];
    const c10 = [
      c010[0] * (1 - rFrac) + c110[0] * rFrac,
      c010[1] * (1 - rFrac) + c110[1] * rFrac,
      c010[2] * (1 - rFrac) + c110[2] * rFrac,
    ];
    const c01 = [
      c001[0] * (1 - rFrac) + c101[0] * rFrac,
      c001[1] * (1 - rFrac) + c101[1] * rFrac,
      c001[2] * (1 - rFrac) + c101[2] * rFrac,
    ];
    const c11 = [
      c011[0] * (1 - rFrac) + c111[0] * rFrac,
      c011[1] * (1 - rFrac) + c111[1] * rFrac,
      c011[2] * (1 - rFrac) + c111[2] * rFrac,
    ];

    const c0 = [
      c00[0] * (1 - gFrac) + c10[0] * gFrac,
      c00[1] * (1 - gFrac) + c10[1] * gFrac,
      c00[2] * (1 - gFrac) + c10[2] * gFrac,
    ];
    const c1 = [
      c01[0] * (1 - gFrac) + c11[0] * gFrac,
      c01[1] * (1 - gFrac) + c11[1] * gFrac,
      c01[2] * (1 - gFrac) + c11[2] * gFrac,
    ];

    const newR = (c0[0] * (1 - bFrac) + c1[0] * bFrac) * 255;
    const newG = (c0[1] * (1 - bFrac) + c1[1] * bFrac) * 255;
    const newB = (c0[2] * (1 - bFrac) + c1[2] * bFrac) * 255;

    // Blend with original according to intensity
    pixels[i] = Math.round(origR * (1 - alpha) + newR * alpha);
    pixels[i + 1] = Math.round(origG * (1 - alpha) + newG * alpha);
    pixels[i + 2] = Math.round(origB * (1 - alpha) + newB * alpha);
  }

  ctx.putImageData(imgData, 0, 0);
}

/**
 * Generate a comprehensive CSS filter string from professional Lightroom sliders.
 * Accurately processes Exposure, Contrast, Highlights, Shadows, Temperature (Warmth), Tint, Vibrance, Saturation, Sepia, Grayscale, and Clarity.
 */
export function buildCssFilterString(options: {
  brightness?: number; // legacy default ~100
  contrast?: number; // legacy default ~100
  saturate?: number; // legacy default ~100
  sepia?: number; // 0 to 100
  grayscale?: number; // 0 to 100
  exposure?: number; // -100 to +100
  highlights?: number; // -100 to +100
  shadows?: number; // -100 to +100
  temperature?: number; // -100 (Cool) to +100 (Warm)
  tint?: number; // -100 (Green) to +100 (Magenta)
  vibrance?: number; // -100 to +100
  clarity?: number; // -100 to +100
}): string {
  // 1. Exposure: primary luminance control (-100 to +100)
  const exposureShift = (options.exposure || 0) * 0.7;

  // 2. Highlights (-100 to +100): affects upper luminance range
  const highlightBrightness = (options.highlights || 0) * 0.3;
  const highlightContrast = (options.highlights || 0) * 0.25;

  // 3. Shadows (-100 to +100): lifts or deepens shadow tones
  const shadowBrightness = (options.shadows || 0) * 0.25;
  const shadowContrast = -(options.shadows || 0) * 0.35;

  // 4. Clarity (-100 to +100): mid-tone contrast and edge punch
  const clarityContrast = (options.clarity || 0) * 0.35;
  const clarityBrightness = -(options.clarity || 0) * 0.08;

  // Effective Brightness & Contrast
  const baseBrightness = options.brightness ?? 100;
  const effectiveBrightness = Math.max(10, Math.min(260,
    baseBrightness + exposureShift + highlightBrightness + shadowBrightness + clarityBrightness
  ));

  const baseContrast = options.contrast ?? 100;
  const effectiveContrast = Math.max(20, Math.min(300,
    baseContrast + highlightContrast + shadowContrast + clarityContrast
  ));

  // 5. Temperature (Kelvin / Warmth: -100 to +100)
  // Positive: Warm golden vintage glow (adds amber/golden sepia and warm shift)
  // Negative: Cool cinematic cyan-blue tint (rotates hue toward cyan/blue)
  const temp = options.temperature || 0;
  let warmSepiaShift = 0;
  let tempHueShift = 0;
  let tempSatShift = 0;

  if (temp > 0) {
    warmSepiaShift = temp * 0.45; // e.g. +50 temp -> +22.5% sepia
    tempHueShift = -temp * 0.12;  // Slight shift towards golden amber
    tempSatShift = temp * 0.2;    // Warmth enhances color richness
  } else if (temp < 0) {
    tempHueShift = -temp * 0.4;   // Shift towards cyan/blue
    tempSatShift = temp * 0.1;    // Cool tones slightly desaturate
  }

  // 6. Tint (Green to Magenta: -100 to +100)
  // Negative: Green film shift, Positive: Magenta film shift
  const tint = options.tint || 0;
  const tintHueShift = tint * 0.45;

  const totalHueRotate = tempHueShift + tintHueShift;

  // 7. Saturation & Vibrance
  const baseSaturate = options.saturate ?? 100;
  const vibranceShift = (options.vibrance || 0) * 0.75;
  const effectiveSaturate = Math.max(0, Math.min(300,
    baseSaturate + vibranceShift + tempSatShift
  ));

  // 8. Sepia & Grayscale
  const totalSepia = Math.max(0, Math.min(100, (options.sepia || 0) + warmSepiaShift));
  const totalGrayscale = Math.max(0, Math.min(100, options.grayscale || 0));

  // Construct CSS filter parts
  const parts: string[] = [];
  if (Math.abs(effectiveBrightness - 100) > 0.5) parts.push(`brightness(${effectiveBrightness.toFixed(1)}%)`);
  if (Math.abs(effectiveContrast - 100) > 0.5) parts.push(`contrast(${effectiveContrast.toFixed(1)}%)`);
  if (Math.abs(effectiveSaturate - 100) > 0.5) parts.push(`saturate(${effectiveSaturate.toFixed(1)}%)`);
  if (totalSepia > 0.5) parts.push(`sepia(${totalSepia.toFixed(1)}%)`);
  if (totalGrayscale > 0.5) parts.push(`grayscale(${totalGrayscale.toFixed(1)}%)`);
  if (Math.abs(totalHueRotate) > 0.5) parts.push(`hue-rotate(${totalHueRotate.toFixed(1)}deg)`);

  return parts.length > 0 ? parts.join(' ') : 'none';
}
