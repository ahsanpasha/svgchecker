import {
  PatternType,
  ToolMode,
  getHarmoniousGradientPartner,
  hexToRgb,
  mixColors,
} from "./palettes";

export interface PreparedArtwork {
  width: number;
  height: number;
  /** Initial paint canvas ImageData (pure white for B&W line art, or preserved colors) */
  initialPaintData: ImageData;
  /** Crisp anti-aliased dark line-art overlay ImageData (transparent where fillable) */
  outlineData: ImageData;
  /** Region ID for every pixel (0 = wall/line-art, >=1 = fillable enclosed region) */
  regionMap: Int32Array;
  /** Number of distinct fillable regions */
  regionCount: number;
  /** Pixel count per regionId */
  regionPixelCounts: Int32Array;
  /** Bounding box [minX, minY, maxX, maxY] packed per regionId (4 ints per region) */
  regionBounds: Int32Array;
  /** Total fillable pixels (excluding walls) */
  totalFillablePixels: number;
  /** Region ID of the outer background if it touches >= 3 canvas corners, else 0 */
  backgroundRegionId: number;
}

const MAX_CANVAS_DIM = 960;

/**
 * Ensures an SVG string has explicit pixel width/height matching its viewBox
 * so browsers rasterize it crisply at high resolution.
 */
export function normalizeSvgMarkup(svgText: string): string {
  const trimmed = svgText.trim();
  const parser = new DOMParser();
  const doc = parser.parseFromString(trimmed, "image/svg+xml");
  const svgEl = doc.querySelector("svg");
  if (!svgEl) return trimmed;

  if (!svgEl.getAttribute("xmlns")) {
    svgEl.setAttribute("xmlns", "http://www.w3.org/2000/svg");
  }

  let vbWidth = 800;
  let vbHeight = 800;
  const viewBox = svgEl.getAttribute("viewBox");
  if (viewBox) {
    const parts = viewBox
      .trim()
      .split(/[\s,]+/)
      .map(Number);
    if (parts.length === 4 && parts[2] > 0 && parts[3] > 0) {
      vbWidth = parts[2];
      vbHeight = parts[3];
    }
  } else {
    const rawW = parseFloat(svgEl.getAttribute("width") || "800");
    const rawH = parseFloat(svgEl.getAttribute("height") || "800");
    if (rawW > 0 && rawH > 0) {
      vbWidth = rawW;
      vbHeight = rawH;
      svgEl.setAttribute("viewBox", `0 0 ${vbWidth} ${vbHeight}`);
    }
  }

  const scale = MAX_CANVAS_DIM / Math.max(vbWidth, vbHeight);
  svgEl.setAttribute("width", String(Math.round(vbWidth * scale)));
  svgEl.setAttribute("height", String(Math.round(vbHeight * scale)));

  return new XMLSerializer().serializeToString(svgEl);
}

/**
 * Loads an image File (SVG, WebP, PNG, JPG, GIF) or SVG string into an HTMLImageElement.
 */
export async function loadImageSource(
  source: File | string
): Promise<{ img: HTMLImageElement; cleanup: () => void }> {
  let objectUrl = "";

  if (typeof source === "string") {
    const normalized = normalizeSvgMarkup(source);
    const blob = new Blob([normalized], { type: "image/svg+xml;charset=utf-8" });
    objectUrl = URL.createObjectURL(blob);
  } else if (
    source.type === "image/svg+xml" ||
    source.name.toLowerCase().endsWith(".svg")
  ) {
    const text = await source.text();
    const normalized = normalizeSvgMarkup(text);
    const blob = new Blob([normalized], { type: "image/svg+xml;charset=utf-8" });
    objectUrl = URL.createObjectURL(blob);
  } else {
    objectUrl = URL.createObjectURL(source);
  }

  const img = await new Promise<HTMLImageElement>((resolve, reject) => {
    const el = new Image();
    el.onload = () => resolve(el);
    el.onerror = () => reject(new Error("Could not decode the uploaded image."));
    el.src = objectUrl;
  });

  return {
    img,
    cleanup: () => {
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    },
  };
}

/**
 * Rasterizes the loaded image onto a white-backed canvas and builds:
 * - Anti-aliased outline overlay
 * - Connected-component regionMap for instant solid/gradient/pattern fills
 */
export function prepareColoringArtwork(
  img: HTMLImageElement,
  outlineThreshold = 165
): PreparedArtwork {
  const naturalW = img.naturalWidth || img.width || 800;
  const naturalH = img.naturalHeight || img.height || 800;
  const scale = MAX_CANVAS_DIM / Math.max(naturalW, naturalH);
  const width = Math.max(200, Math.round(naturalW * scale));
  const height = Math.max(200, Math.round(naturalH * scale));
  const totalPixels = width * height;

  const srcCanvas = document.createElement("canvas");
  srcCanvas.width = width;
  srcCanvas.height = height;
  const srcCtx = srcCanvas.getContext("2d", { willReadFrequently: true });
  if (!srcCtx) {
    throw new Error("Canvas 2D context unavailable.");
  }

  // White backing ensures transparent PNG/WebP/SVG images have clean white regions
  srcCtx.fillStyle = "#ffffff";
  srcCtx.fillRect(0, 0, width, height);
  srcCtx.drawImage(img, 0, 0, width, height);

  const srcImageData = srcCtx.getImageData(0, 0, width, height);
  const src = srcImageData.data;

  const outlineData = new ImageData(width, height);
  const out = outlineData.data;

  const initialPaintData = new ImageData(width, height);
  const paint = initialPaintData.data;

  const wallMask = new Uint8Array(totalPixels);

  for (let i = 0; i < totalPixels; i++) {
    const p = i * 4;
    const r = src[p];
    const g = src[p + 1];
    const b = src[p + 2];

    const lum = 0.299 * r + 0.587 * g + 0.114 * b;
    const maxC = Math.max(r, g, b);
    const minC = Math.min(r, g, b);
    const sat = maxC - minC;

    // Wall pixels: dark lines (or colored dark outlines)
    const isWall = lum < 105 || (lum < outlineThreshold && sat < 70);
    if (isWall) {
      wallMask[i] = 1;
    }

    // Extract smooth anti-aliased line-art into outline overlay
    if (lum < 238 && (sat < 70 || lum < 110)) {
      const strength = Math.max(0, Math.min(1, (240 - lum) / 175));
      out[p] = r;
      out[p + 1] = g;
      out[p + 2] = b;
      out[p + 3] = Math.round(strength * 255);
    } else {
      out[p + 3] = 0;
    }

    // Initialize paint canvas: pure white for line-art/light pixels,
    // or original color for pre-colored vivid regions
    if (isWall || lum >= 232 || sat < 45) {
      paint[p] = 255;
      paint[p + 1] = 255;
      paint[p + 2] = 255;
      paint[p + 3] = 255;
    } else {
      paint[p] = r;
      paint[p + 1] = g;
      paint[p + 2] = b;
      paint[p + 3] = 255;
    }
  }

  // Connected-components labeling using iterative scanline flood
  const regionMap = new Int32Array(totalPixels);
  const stack = new Int32Array(totalPixels);
  const countsList: number[] = [0]; // index 0 = walls
  const boundsList: number[] = [0, 0, 0, 0];

  let regionId = 0;
  let totalFillablePixels = 0;

  for (let i = 0; i < totalPixels; i++) {
    if (wallMask[i] === 1 || regionMap[i] !== 0) continue;

    regionId++;
    const seedP = i * 4;
    const seedR = paint[seedP];
    const seedG = paint[seedP + 1];
    const seedB = paint[seedP + 2];

    let minX = i % width;
    let maxX = minX;
    let minY = (i / width) | 0;
    let maxY = minY;
    let count = 0;

    let sp = 0;
    stack[sp++] = i;
    regionMap[i] = regionId;

    while (sp > 0) {
      const curr = stack[--sp];
      const cx = curr % width;
      const cy = (curr / width) | 0;
      count++;

      if (cx < minX) minX = cx;
      if (cx > maxX) maxX = cx;
      if (cy < minY) minY = cy;
      if (cy > maxY) maxY = cy;

      // 4-neighbors
      const neighbors = [
        cx > 0 ? curr - 1 : -1,
        cx < width - 1 ? curr + 1 : -1,
        cy > 0 ? curr - width : -1,
        cy < height - 1 ? curr + width : -1,
      ];

      for (let n = 0; n < 4; n++) {
        const next = neighbors[n];
        if (next === -1 || wallMask[next] === 1 || regionMap[next] !== 0) {
          continue;
        }
        const np = next * 4;
        const diff =
          Math.abs(paint[np] - seedR) +
          Math.abs(paint[np + 1] - seedG) +
          Math.abs(paint[np + 2] - seedB);
        if (diff <= 48) {
          regionMap[next] = regionId;
          stack[sp++] = next;
        }
      }
    }

    countsList.push(count);
    boundsList.push(minX, minY, maxX, maxY);
    totalFillablePixels += count;
  }

  // Detect outer background region if it touches >= 3 canvas corners
  const corners = [
    regionMap[0],
    regionMap[width - 1],
    regionMap[(height - 1) * width],
    regionMap[height * width - 1],
  ];
  const cornerFreq = new Map<number, number>();
  for (const cid of corners) {
    if (cid > 0) cornerFreq.set(cid, (cornerFreq.get(cid) || 0) + 1);
  }
  let backgroundRegionId = 0;
  for (const [cid, freq] of cornerFreq.entries()) {
    if (freq >= 3) {
      backgroundRegionId = cid;
      break;
    }
  }

  return {
    width,
    height,
    initialPaintData,
    outlineData,
    regionMap,
    regionCount: regionId,
    regionPixelCounts: Int32Array.from(countsList),
    regionBounds: Int32Array.from(boundsList),
    totalFillablePixels,
    backgroundRegionId,
  };
}

/**
 * Finds the tapped regionId, checking a tiny 4px radius if the user tapped right on a thin line.
 */
export function findRegionAtPoint(
  artwork: PreparedArtwork,
  x: number,
  y: number
): number {
  const { width, height, regionMap } = artwork;
  const cx = Math.max(0, Math.min(width - 1, Math.round(x)));
  const cy = Math.max(0, Math.min(height - 1, Math.round(y)));

  const direct = regionMap[cy * width + cx];
  if (direct > 0) return direct;

  for (let radius = 1; radius <= 4; radius++) {
    for (let dy = -radius; dy <= radius; dy++) {
      for (let dx = -radius; dx <= radius; dx++) {
        const nx = cx + dx;
        const ny = cy + dy;
        if (nx >= 0 && nx < width && ny >= 0 && ny < height) {
          const rid = regionMap[ny * width + nx];
          if (rid > 0) return rid;
        }
      }
    }
  }
  return 0;
}

function drawStarPath(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  outerR: number,
  innerR: number
) {
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const angle = (Math.PI / 5) * i - Math.PI / 2;
    const r = i % 2 === 0 ? outerR : innerR;
    const px = cx + Math.cos(angle) * r;
    const py = cy + Math.sin(angle) * r;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
}

function drawHeartPath(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  size: number
) {
  ctx.beginPath();
  const topY = cy - size * 0.25;
  ctx.moveTo(cx, cy + size * 0.55);
  ctx.bezierCurveTo(
    cx - size * 0.9,
    cy + size * 0.05,
    cx - size * 0.55,
    topY - size * 0.55,
    cx,
    topY
  );
  ctx.bezierCurveTo(
    cx + size * 0.55,
    topY - size * 0.55,
    cx + size * 0.9,
    cy + size * 0.05,
    cx,
    cy + size * 0.55
  );
  ctx.closePath();
}

/**
 * Creates a repeatable CanvasPattern tile for Pattern Fill modes.
 */
function createPatternTile(
  pattern: PatternType,
  primaryHex: string
): HTMLCanvasElement {
  const tile = document.createElement("canvas");
  const lightTint = mixColors(primaryHex, "#FFFFFF", 0.58);
  const softTint = mixColors(primaryHex, "#FFFFFF", 0.35);
  const deepShade = mixColors(primaryHex, "#000000", 0.22);

  if (pattern === "dots") {
    tile.width = 28;
    tile.height = 28;
    const ctx = tile.getContext("2d")!;
    ctx.fillStyle = primaryHex;
    ctx.fillRect(0, 0, 28, 28);
    ctx.fillStyle = "rgba(255,255,255,0.72)";
    ctx.beginPath();
    ctx.arc(7, 7, 3.6, 0, Math.PI * 2);
    ctx.arc(21, 21, 3.6, 0, Math.PI * 2);
    ctx.fill();
    return tile;
  }

  if (pattern === "stripes") {
    tile.width = 24;
    tile.height = 24;
    const ctx = tile.getContext("2d")!;
    ctx.fillStyle = primaryHex;
    ctx.fillRect(0, 0, 24, 24);
    ctx.strokeStyle = lightTint;
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(-6, 24);
    ctx.lineTo(24, -6);
    ctx.moveTo(6, 30);
    ctx.lineTo(30, 6);
    ctx.stroke();
    return tile;
  }

  if (pattern === "checks") {
    tile.width = 28;
    tile.height = 28;
    const ctx = tile.getContext("2d")!;
    ctx.fillStyle = primaryHex;
    ctx.fillRect(0, 0, 14, 14);
    ctx.fillRect(14, 14, 14, 14);
    ctx.fillStyle = lightTint;
    ctx.fillRect(14, 0, 14, 14);
    ctx.fillRect(0, 14, 14, 14);
    return tile;
  }

  if (pattern === "stars") {
    tile.width = 36;
    tile.height = 36;
    const ctx = tile.getContext("2d")!;
    ctx.fillStyle = primaryHex;
    ctx.fillRect(0, 0, 36, 36);
    ctx.fillStyle = "rgba(255,255,255,0.82)";
    drawStarPath(ctx, 10, 10, 6.5, 2.8);
    ctx.fill();
    drawStarPath(ctx, 28, 27, 5.5, 2.4);
    ctx.fill();
    ctx.fillStyle = softTint;
    ctx.beginPath();
    ctx.arc(28, 9, 1.8, 0, Math.PI * 2);
    ctx.arc(9, 28, 1.8, 0, Math.PI * 2);
    ctx.fill();
    return tile;
  }

  if (pattern === "hearts") {
    tile.width = 36;
    tile.height = 36;
    const ctx = tile.getContext("2d")!;
    ctx.fillStyle = primaryHex;
    ctx.fillRect(0, 0, 36, 36);
    ctx.fillStyle = "rgba(255,255,255,0.82)";
    drawHeartPath(ctx, 10, 10, 8);
    ctx.fill();
    drawHeartPath(ctx, 28, 28, 7.5);
    ctx.fill();
    return tile;
  }

  // Glitter
  tile.width = 48;
  tile.height = 48;
  const ctx = tile.getContext("2d")!;
  ctx.fillStyle = primaryHex;
  ctx.fillRect(0, 0, 48, 48);

  // Deterministic pseudo-random sparkles
  let seed = 1337;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };

  for (let i = 0; i < 95; i++) {
    const gx = rand() * 48;
    const gy = rand() * 48;
    const r = 0.8 + rand() * 1.4;
    const pick = rand();
    if (pick < 0.32) ctx.fillStyle = deepShade;
    else if (pick < 0.68) ctx.fillStyle = lightTint;
    else ctx.fillStyle = "#FFFFFF";
    ctx.fillRect(gx, gy, r, r);
  }
  // A few 4-point star glints
  ctx.fillStyle = "rgba(255,255,255,0.92)";
  const glints = [
    [12, 14],
    [35, 9],
    [25, 34],
    [8, 39],
  ];
  for (const [gx, gy] of glints) {
    ctx.fillRect(gx - 3, gy - 0.7, 6, 1.4);
    ctx.fillRect(gx - 0.7, gy - 3, 1.4, 6);
  }
  return tile;
}

export interface FillOptions {
  tool: ToolMode;
  pattern: PatternType;
  primaryColor: string;
  secondaryColor?: string;
}

/**
 * Paints a specific regionId onto `paintData` with Solid, Gradient, Pattern, or Eraser,
 * including 1px anti-aliased edge dilation underneath the crisp outline overlay.
 */
export function paintRegionOnImageData(
  artwork: PreparedArtwork,
  paintData: ImageData,
  regionId: number,
  options: FillOptions
): boolean {
  if (regionId <= 0 || regionId > artwork.regionCount) return false;

  const { width, height, regionMap, regionBounds } = artwork;
  const bOffset = regionId * 4;
  const minX = regionBounds[bOffset];
  const minY = regionBounds[bOffset + 1];
  const maxX = regionBounds[bOffset + 2];
  const maxY = regionBounds[bOffset + 3];

  const padMinX = Math.max(0, minX - 1);
  const padMinY = Math.max(0, minY - 1);
  const padMaxX = Math.min(width - 1, maxX + 1);
  const padMaxY = Math.min(height - 1, maxY + 1);

  const bw = padMaxX - padMinX + 1;
  const bh = padMaxY - padMinY + 1;

  const data = paintData.data;

  // Fast path for Eraser (pure white) or Solid color
  if (options.tool === "eraser" || (options.tool === "fill" && options.pattern === "solid")) {
    const [r, g, b] =
      options.tool === "eraser" ? [255, 255, 255] : hexToRgb(options.primaryColor);

    for (let y = padMinY; y <= padMaxY; y++) {
      const rowOffset = y * width;
      for (let x = padMinX; x <= padMaxX; x++) {
        const idx = rowOffset + x;
        const belongs =
          regionMap[idx] === regionId ||
          (regionMap[idx] === 0 &&
            ((x > 0 && regionMap[idx - 1] === regionId) ||
              (x < width - 1 && regionMap[idx + 1] === regionId) ||
              (y > 0 && regionMap[idx - width] === regionId) ||
              (y < height - 1 && regionMap[idx + width] === regionId)));

        if (belongs) {
          const p = idx * 4;
          data[p] = r;
          data[p + 1] = g;
          data[p + 2] = b;
          data[p + 3] = 255;
        }
      }
    }
    return true;
  }

  // Render Gradient and/or Pattern onto bounding-box offscreen canvas
  const tempCanvas = document.createElement("canvas");
  tempCanvas.width = bw;
  tempCanvas.height = bh;
  const ctx = tempCanvas.getContext("2d")!;

  if (options.tool === "gradient") {
    const partner =
      options.secondaryColor &&
      options.secondaryColor.toUpperCase() !== options.primaryColor.toUpperCase()
        ? options.secondaryColor
        : getHarmoniousGradientPartner(options.primaryColor);
    const grad = ctx.createLinearGradient(0, 0, bw, bh);
    grad.addColorStop(0, options.primaryColor);
    grad.addColorStop(1, partner);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, bw, bh);

    if (options.pattern !== "solid") {
      const tile = createPatternTile(options.pattern, options.primaryColor);
      const pat = ctx.createPattern(tile, "repeat");
      if (pat) {
        ctx.globalAlpha = 0.45;
        ctx.fillStyle = pat;
        ctx.fillRect(0, 0, bw, bh);
        ctx.globalAlpha = 1;
      }
    }
  } else {
    const tile = createPatternTile(options.pattern, options.primaryColor);
    const pat = ctx.createPattern(tile, "repeat");
    if (pat) {
      // Align pattern seamlessly to global canvas coordinates
      ctx.save();
      ctx.translate(-padMinX, -padMinY);
      ctx.fillStyle = pat;
      ctx.fillRect(padMinX, padMinY, bw, bh);
      ctx.restore();
    } else {
      ctx.fillStyle = options.primaryColor;
      ctx.fillRect(0, 0, bw, bh);
    }
  }

  const fillSrc = ctx.getImageData(0, 0, bw, bh).data;

  for (let y = padMinY; y <= padMaxY; y++) {
    const rowOffset = y * width;
    const localY = y - padMinY;
    for (let x = padMinX; x <= padMaxX; x++) {
      const idx = rowOffset + x;
      const belongs =
        regionMap[idx] === regionId ||
        (regionMap[idx] === 0 &&
          ((x > 0 && regionMap[idx - 1] === regionId) ||
            (x < width - 1 && regionMap[idx + 1] === regionId) ||
            (y > 0 && regionMap[idx - width] === regionId) ||
            (y < height - 1 && regionMap[idx + width] === regionId)));

      if (belongs) {
        const p = idx * 4;
        const fp = (localY * bw + (x - padMinX)) * 4;
        data[p] = fillSrc[fp];
        data[p + 1] = fillSrc[fp + 1];
        data[p + 2] = fillSrc[fp + 2];
        data[p + 3] = 255;
      }
    }
  }

  return true;
}

/**
 * Computes percentage (0..100) of fillable artwork that has been colored.
 */
export function calculateColoredPercent(
  artwork: PreparedArtwork,
  paintData: ImageData
): number {
  const { regionMap, totalFillablePixels, backgroundRegionId } = artwork;
  if (totalFillablePixels <= 0) return 0;

  const data = paintData.data;
  const len = regionMap.length;
  let colored = 0;
  let denominator = 0;

  // Exclude outer canvas white margin from denominator if it is pure white,
  // but include it if the user explicitly colored the background sky!
  let bgColored = 0;
  let bgTotal = 0;

  for (let i = 0; i < len; i++) {
    const rid = regionMap[i];
    if (rid === 0) continue;
    const p = i * 4;
    const isWhite = data[p] >= 250 && data[p + 1] >= 250 && data[p + 2] >= 250;

    if (rid === backgroundRegionId) {
      bgTotal++;
      if (!isWhite) bgColored++;
    } else {
      denominator++;
      if (!isWhite) colored++;
    }
  }

  if (bgColored > 0) {
    denominator += bgTotal;
    colored += bgColored;
  }

  if (denominator === 0) denominator = totalFillablePixels;
  if (colored === 0) return 0;
  const pct = (colored / denominator) * 100;
  return Math.min(100, Math.max(1, Math.round(pct)));
}
