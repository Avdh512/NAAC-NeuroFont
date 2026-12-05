/**
 * Canvas renderer for the handwriting studio. Browser-only.
 *
 * Pages are A4/Letter at ~150 dpi (1240 × 1754 for A4). The preview canvas and
 * the exported PNG/PDF all use this single function, so what you see is what
 * you download.
 */
import {
  handwritingFontFamily,
  layoutHandwriting,
  pageGeometry,
  type HandwritingSettings,
} from '../core/handwriting';

let noisePattern: CanvasPattern | null = null;
let noiseKey = '';

function getContext(canvas: HTMLCanvasElement): CanvasRenderingContext2D {
  const context = canvas.getContext('2d');
  if (!context) throw new Error('Canvas 2D is not available in this browser.');
  return context;
}

function fontString(settings: HandwritingSettings): string {
  return `${settings.fontSizePx}px ${settings.fontId === 'custom' && settings.customFamily ? `"${settings.customFamily}"` : `"${handwritingFontFamily(settings)}"`}, "Caveat", cursive`;
}

/** Lighten or darken a hex colour by a fraction (-1..1). */
function shade(hex: string, amount: number): string {
  const normalized = hex.trim().replace('#', '');
  const full =
    normalized.length === 3
      ? normalized
          .split('')
          .map((part) => part + part)
          .join('')
      : normalized.padEnd(6, '0').slice(0, 6);
  const value = Number.parseInt(full, 16);
  if (!Number.isFinite(value)) return hex;
  const channels = [(value >> 16) & 255, (value >> 8) & 255, value & 255].map((channel) => {
    const next = amount >= 0 ? channel + (255 - channel) * amount : channel * (1 + amount);
    return Math.max(0, Math.min(255, Math.round(next)));
  });
  return `#${channels.map((channel) => channel.toString(16).padStart(2, '0')).join('')}`;
}

function applyTracking(context: CanvasRenderingContext2D, settings: HandwritingSettings): void {
  const ctx = context as CanvasRenderingContext2D & { wordSpacing?: string };
  if ('wordSpacing' in ctx) {
    ctx.wordSpacing = `${settings.wordSpacing}px`;
  }
}

export async function ensureHandwritingFont(settings: HandwritingSettings): Promise<void> {
  if (typeof document === 'undefined' || !document.fonts) return;
  const family =
    settings.fontId === 'custom' && settings.customFamily
      ? settings.customFamily
      : handwritingFontFamily(settings);
  try {
    await document.fonts.load(`${settings.fontSizePx}px "${family}"`);
    await document.fonts.ready;
  } catch {
    // The fallback stack still renders; no need to block the editor.
  }
  await new Promise<void>((resolve) => requestAnimationFrame(() => resolve()));
}

/** Measure with the same canvas context used for drawing, then paginate. */
export function buildHandwritingPages(settings: HandwritingSettings, text: string): string[][] {
  const geometry = pageGeometry(settings);
  const canvas = document.createElement('canvas');
  canvas.width = geometry.width;
  canvas.height = geometry.height;
  const context = getContext(canvas);
  context.font = fontString(settings);
  applyTracking(context, settings);
  return layoutHandwriting({
    text,
    maxWidth: geometry.contentWidth,
    linesPerPage: geometry.linesPerPage,
    measure: (line) => context.measureText(line).width,
  });
}

function paperNoise(context: CanvasRenderingContext2D, width: number, height: number): void {
  const key = `${width}x${height}`;
  if (noiseKey !== key) {
    const tile = document.createElement('canvas');
    tile.width = 180;
    tile.height = 180;
    const tileContext = tile.getContext('2d');
    if (tileContext) {
      tileContext.fillStyle = 'rgba(0,0,0,0)';
      tileContext.fillRect(0, 0, 180, 180);
      for (let index = 0; index < 900; index += 1) {
        const alpha = Math.random() * 0.035;
        tileContext.fillStyle = `rgba(30,25,15,${alpha.toFixed(3)})`;
        tileContext.fillRect(Math.random() * 180, Math.random() * 180, 1, 1);
      }
    }
    noisePattern = context.createPattern(tile, 'repeat');
    noiseKey = key;
  }
  if (noisePattern) {
    context.save();
    context.fillStyle = noisePattern;
    context.fillRect(0, 0, width, height);
    context.restore();
  }
}

export function drawHandwritingPage(
  canvas: HTMLCanvasElement,
  lines: string[],
  settings: HandwritingSettings,
  pageIndex: number,
  pageCount: number,
): void {
  const geometry = pageGeometry(settings);
  if (canvas.width !== geometry.width) canvas.width = geometry.width;
  if (canvas.height !== geometry.height) canvas.height = geometry.height;

  const context = getContext(canvas);
  context.clearRect(0, 0, geometry.width, geometry.height);
  if (settings.scanned) {
    // The original app paints a left-to-right #eee -> #ddd sheet, then lays a
    // hard light/shadow gradient over it. Keep the same base for the grey page.
    const paper = context.createLinearGradient(0, 0, geometry.width, 0);
    paper.addColorStop(0, shade(settings.paperColor, 0.02));
    paper.addColorStop(1, shade(settings.paperColor, -0.075));
    context.fillStyle = paper;
  } else {
    context.fillStyle = settings.paperColor;
  }
  context.fillRect(0, 0, geometry.width, geometry.height);

  if (settings.scanned) paperNoise(context, geometry.width, geometry.height);

  const firstBaseline = geometry.top + settings.fontSizePx;
  const step = geometry.lineHeightPx;

  if (settings.ruled) {
    context.strokeStyle = 'rgba(140, 146, 152, 0.8)';
    context.lineWidth = 1;
    for (let index = 0; index <= geometry.linesPerPage; index += 1) {
      const y = Math.round(firstBaseline + settings.fontSizePx * 0.22 + index * step) + 0.5;
      if (y > geometry.height - geometry.bottom + 8) break;
      context.beginPath();
      context.moveTo(geometry.left - 22, y);
      context.lineTo(geometry.width - geometry.right + 12, y);
      context.stroke();
    }
  }

  if (settings.margin) {
    context.strokeStyle = '#FF8C9F';
    context.lineWidth = 2;
    // Vertical margin: original runs the full height of the sheet.
    context.beginPath();
    context.moveTo(geometry.marginLineX, 0);
    context.lineTo(geometry.marginLineX, geometry.height);
    context.stroke();
    // Top margin: the pink rule under the date corner.
    context.beginPath();
    context.moveTo(0, geometry.top - 1);
    context.lineTo(geometry.width, geometry.top - 1);
    context.stroke();
  }

  context.fillStyle = settings.inkColor;
  context.font = fontString(settings);
  applyTracking(context, settings);
  context.textBaseline = 'alphabetic';

  if (settings.margin && settings.showDate && settings.dateText.trim()) {
    context.save();
    context.globalAlpha = 0.95;
    context.font = `${Math.round(settings.fontSizePx * 0.6)}px "${handwritingFontFamily(settings)}", cursive`;
    context.textAlign = 'left';
    context.translate(12, geometry.top - 24);
    context.rotate((-5 * Math.PI) / 180);
    context.fillText(settings.dateText.trim(), 0, 0);
    context.restore();
  }

  context.font = fontString(settings);
  applyTracking(context, settings);
  lines.forEach((line, index) => {
    const baseline = firstBaseline + index * step;
    if (baseline > geometry.height - geometry.bottom + settings.fontSizePx) return;
    context.fillText(line, geometry.left, baseline);
  });

  if (settings.scanned) {
    // The reference app's "scan" is a hard linear shadow across the sheet. The
    // snapshot in its README runs light at the top to dark at the bottom, so use
    // that direction: enough contrast to read as a phone photo, not a filter.
    const light = context.createLinearGradient(0, 0, 0, geometry.height);
    light.addColorStop(0, 'rgba(0, 0, 0, 0)');
    light.addColorStop(0.42, 'rgba(0, 0, 0, 0.14)');
    light.addColorStop(0.72, 'rgba(0, 0, 0, 0.34)');
    light.addColorStop(1, 'rgba(0, 0, 0, 0.6)');
    context.fillStyle = light;
    context.fillRect(0, 0, geometry.width, geometry.height);

    // A second, gentler left-to-right shade keeps the right edge from looking
    // cleaner than the phone scan in the reference.
    const side = context.createLinearGradient(0, 0, geometry.width, 0);
    side.addColorStop(0, 'rgba(0, 0, 0, 0)');
    side.addColorStop(1, 'rgba(0, 0, 0, 0.1)');
    context.fillStyle = side;
    context.fillRect(0, 0, geometry.width, geometry.height);
  }

  context.fillStyle = 'rgba(255, 255, 255, 0.72)';
  context.globalAlpha = 1;
  context.font = `13px "Atkinson Hyperlegible", system-ui, sans-serif`;
  context.textAlign = 'center';
  context.fillText(
    pageCount > 1 ? `${pageIndex + 1} / ${pageCount}` : '',
    geometry.width / 2,
    geometry.height - 48,
  );
  context.globalAlpha = 1;
  context.textAlign = 'left';
}

export function toPngBlob(canvas: HTMLCanvasElement): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (blob) resolve(blob);
      else reject(new Error('The browser could not encode this page as PNG.'));
    }, 'image/png');
  });
}

export interface ExportProgress {
  page: number;
  total: number;
}

/** Render every page off-screen, reporting progress for multi-page exports. */
export async function renderAllPages(
  settings: HandwritingSettings,
  text: string,
  onProgress?: (progress: ExportProgress) => void,
): Promise<HTMLCanvasElement[]> {
  await ensureHandwritingFont(settings);
  const pages = buildHandwritingPages(settings, text);
  const canvases: HTMLCanvasElement[] = [];
  for (let index = 0; index < pages.length; index += 1) {
    onProgress?.({ page: index + 1, total: pages.length });
    const canvas = document.createElement('canvas');
    drawHandwritingPage(canvas, pages[index] ?? [], settings, index, pages.length);
    canvases.push(canvas);
  }
  return canvases;
}
