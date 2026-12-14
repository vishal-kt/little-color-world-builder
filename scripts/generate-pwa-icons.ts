import fs from 'fs';
import path from 'path';
import zlib from 'zlib';

// Minimal valid RGBA PNG encoder using built-in Node zlib so icons are crisp, genuine PNGs
function crc32(buf: Buffer): number {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) {
    c ^= buf[i];
    for (let k = 0; k < 8; k++) {
      c = (c >>> 1) ^ (c & 1 ? 0xedb88320 : 0);
    }
  }
  return (c ^ 0xffffffff) >>> 0;
}

function makeChunk(type: string, data: Buffer): Buffer {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length, 0);
  const typeBuf = Buffer.from(type, 'ascii');
  const crcBuf = Buffer.alloc(4);
  crcBuf.writeUInt32BE(crc32(Buffer.concat([typeBuf, data])), 0);
  return Buffer.concat([len, typeBuf, data, crcBuf]);
}

function encodePng(width: number, height: number, pixels: Uint8Array): Buffer {
  const signature = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 6; // RGBA
  ihdr[10] = 0;
  ihdr[11] = 0;
  ihdr[12] = 0;

  const stride = width * 4;
  const raw = Buffer.alloc((stride + 1) * height);
  for (let y = 0; y < height; y++) {
    raw[y * (stride + 1)] = 0;
    Buffer.from(pixels.buffer, pixels.byteOffset + y * stride, stride).copy(
      raw,
      y * (stride + 1) + 1
    );
  }

  const compressed = zlib.deflateSync(raw, { level: 9 });
  return Buffer.concat([
    signature,
    makeChunk('IHDR', ihdr),
    makeChunk('IDAT', compressed),
    makeChunk('IEND', Buffer.alloc(0)),
  ]);
}

function renderIconPixels(size: number, maskable: boolean): Uint8Array {
  const pixels = new Uint8Array(size * size * 4);
  const pad = maskable ? 0.16 : 0.06;
  const scale = 1 - pad * 2;

  const bg: [number, number, number] = [56, 189, 248]; // #38BDF8 sky blue
  const white: [number, number, number] = [255, 255, 255];
  const ink: [number, number, number] = [30, 41, 59];

  const dots: Array<{ cx: number; cy: number; r: number; color: [number, number, number] }> = [
    { cx: 0.34, cy: 0.47, r: 0.072, color: [244, 67, 54] }, // Red
    { cx: 0.45, cy: 0.33, r: 0.072, color: [255, 235, 59] }, // Yellow
    { cx: 0.61, cy: 0.34, r: 0.072, color: [76, 175, 80] }, // Green
    { cx: 0.70, cy: 0.47, r: 0.072, color: [156, 39, 176] }, // Purple
  ];

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const idx = (y * size + x) * 4;
      const nx = (x + 0.5) / size;
      const ny = (y + 0.5) / size;

      // Map into safe-zone coordinate space [0..1]
      const ux = (nx - pad) / scale;
      const uy = (ny - pad) / scale;

      let r = bg[0];
      let g = bg[1];
      let b = bg[2];

      // White painter's palette disc (with cute thumb cutout at bottom-right)
      const dx = (ux - 0.5) / 0.38;
      const dy = (uy - 0.5) / 0.34;
      const distSq = dx * dx + dy * dy;

      const cutoutDist = Math.hypot(ux - 0.72, uy - 0.70);
      const thumbHoleDist = Math.hypot(ux - 0.44, uy - 0.65);

      if (distSq <= 1.0 && cutoutDist > 0.17) {
        if (distSq >= 0.85 || Math.abs(cutoutDist - 0.185) < 0.02) {
          [r, g, b] = ink;
        } else {
          [r, g, b] = white;
        }
      }

      if (thumbHoleDist < 0.075) {
        if (thumbHoleDist > 0.056) {
          [r, g, b] = ink;
        } else {
          [r, g, b] = bg;
        }
      }

      for (const dotItem of dots) {
        if (Math.hypot(ux - dotItem.cx, uy - dotItem.cy) <= dotItem.r) {
          [r, g, b] = dotItem.color;
        }
      }

      pixels[idx] = r;
      pixels[idx + 1] = g;
      pixels[idx + 2] = b;
      pixels[idx + 3] = 255;
    }
  }

  return pixels;
}

function main() {
  const publicDir = path.join(process.cwd(), 'public');
  const outputs: Array<{ name: string; size: number; maskable: boolean }> = [
    { name: 'pwa-192x192.png', size: 192, maskable: false },
    { name: 'pwa-512x512.png', size: 512, maskable: false },
    { name: 'pwa-maskable-512x512.png', size: 512, maskable: true },
    { name: 'apple-touch-icon.png', size: 180, maskable: false },
  ];

  for (const out of outputs) {
    const pixels = renderIconPixels(out.size, out.maskable);
    const png = encodePng(out.size, out.size, pixels);
    fs.writeFileSync(path.join(publicDir, out.name), png);
    console.log(`Generated public/${out.name} (${png.length} bytes)`);
  }
}

main();
