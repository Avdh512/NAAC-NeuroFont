/**
 * Generate the extension's PNG icons without a canvas dependency.
 * Draws a rounded teal tile with a white "N" at 4× supersampling.
 */
import { mkdirSync, writeFileSync } from 'node:fs';
import { deflateSync } from 'node:zlib';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = dirname(dirname(fileURLToPath(import.meta.url)));
const outDir = join(root, 'extension', 'icons');
mkdirSync(outDir, { recursive: true });

const BRAND = [146, 64, 14];
const INK = [255, 251, 235];
const ACCENT = [246, 193, 119];

const CRC_TABLE = (() => {
  const table = new Int32Array(256);
  for (let n = 0; n < 256; n += 1) {
    let c = n;
    for (let k = 0; k < 8; k += 1) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    table[n] = c;
  }
  return table;
})();

function crc32(buffer) {
  let crc = -1;
  for (const byte of buffer) crc = CRC_TABLE[(crc ^ byte) & 0xff] ^ (crc >>> 8);
  return (crc ^ -1) >>> 0;
}

function chunk(type, data) {
  const length = Buffer.alloc(4);
  length.writeUInt32BE(data.length);
  const body = Buffer.concat([Buffer.from(type, 'ascii'), data]);
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(body));
  return Buffer.concat([length, body, crc]);
}

function encodePng(width, height, rgba) {
  const signature = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8;
  ihdr[9] = 6;
  const raw = Buffer.alloc((width * 4 + 1) * height);
  for (let y = 0; y < height; y += 1) {
    raw[y * (width * 4 + 1)] = 0;
    rgba.copy(raw, y * (width * 4 + 1) + 1, y * width * 4, (y + 1) * width * 4);
  }
  return Buffer.concat([
    signature,
    chunk('IHDR', ihdr),
    chunk('IDAT', deflateSync(raw, { level: 9 })),
    chunk('IEND', Buffer.alloc(0)),
  ]);
}

function distanceToSegment(px, py, ax, ay, bx, by) {
  const dx = bx - ax;
  const dy = by - ay;
  const length = dx * dx + dy * dy;
  const t = length === 0 ? 0 : Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / length));
  return Math.hypot(px - (ax + t * dx), py - (ay + t * dy));
}

function sample(x, y) {
  // Rounded tile.
  const qx = Math.abs(x - 0.5) - 0.5 + 0.24;
  const qy = Math.abs(y - 0.5) - 0.5 + 0.24;
  const outside =
    Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - 0.24;
  if (outside > 0) return [0, 0, 0, 0];

  const stroke = 0.045;
  const onN =
    distanceToSegment(x, y, 0.3, 0.74, 0.3, 0.26) < stroke ||
    distanceToSegment(x, y, 0.7, 0.74, 0.7, 0.26) < stroke ||
    distanceToSegment(x, y, 0.32, 0.27, 0.68, 0.73) < stroke;
  if (onN) return [...INK, 255];

  if (Math.hypot(x - 0.79, y - 0.21) < 0.052) return [...ACCENT, 255];
  return [...BRAND, 255];
}

function render(size, scale = 4) {
  const rgba = Buffer.alloc(size * size * 4);
  for (let y = 0; y < size; y += 1) {
    for (let x = 0; x < size; x += 1) {
      let r = 0;
      let g = 0;
      let b = 0;
      let a = 0;
      for (let sy = 0; sy < scale; sy += 1) {
        for (let sx = 0; sx < scale; sx += 1) {
          const [sr, sg, sb, sa] = sample(
            (x + (sx + 0.5) / scale) / size,
            (y + (sy + 0.5) / scale) / size,
          );
          const alpha = sa / 255;
          r += sr * alpha;
          g += sg * alpha;
          b += sb * alpha;
          a += sa;
        }
      }
      const samples = scale * scale;
      const index = (y * size + x) * 4;
      const alpha = a / samples;
      if (alpha > 0) {
        const weight = a / 255 || 1;
        rgba[index] = Math.round(r / weight);
        rgba[index + 1] = Math.round(g / weight);
        rgba[index + 2] = Math.round(b / weight);
      }
      rgba[index + 3] = Math.round(alpha);
    }
  }
  return encodePng(size, size, rgba);
}

for (const size of [16, 32, 48, 128]) {
  const file = join(outDir, `icon${size}.png`);
  writeFileSync(file, render(size));
  console.log(`wrote extension/icons/icon${size}.png`);
}
