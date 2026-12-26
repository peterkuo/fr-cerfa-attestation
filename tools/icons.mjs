// Custom document + seal emblem for fr-cerfa-attestation (Attestation sur l'honneur).
import { deflateSync, crc32 } from 'node:zlib';
import { mkdirSync, writeFileSync, rmSync, existsSync } from 'node:fs';

function number(n) {
  const b = Buffer.alloc(4);
  b.writeUInt32BE(n);
  return b;
}

function chunk(type, data) {
  const input = Buffer.concat([Buffer.from(type), data]);
  return Buffer.concat([number(data.length), input, number(crc32(input))]);
}

function insideRoundRect(x, y, x0, y0, x1, y1, r) {
  if (x < x0 || x > x1 || y < y0 || y > y1) return false;
  const cx = x < x0 + r ? x0 + r : x > x1 - r ? x1 - r : x;
  const cy = y < y0 + r ? y0 + r : y > y1 - r ? y1 - r : y;
  const dx = x - cx;
  const dy = y - cy;
  return dx * dx + dy * dy <= r * r;
}

mkdirSync('icons', { recursive: true });
for (const n of [180, 192, 512]) {
  const target = 'icons/app-' + n + '.png';
  if (existsSync(target)) rmSync(target);
  const data = Buffer.alloc((n * 3 + 1) * n);
  for (let y = 0; y < n; y++) {
    for (let x = 0; x < n; x++) {
      const px = (x + 0.5) / n;
      const py = (y + 0.5) / n;
      let color = 0x243b55; // French administrative slate navy

      // Document sheet centered on icon
      const inSheet = insideRoundRect(px, py, 0.24, 0.16, 0.76, 0.84, 0.045);
      if (inSheet) {
        color = 0xf5f3ec; // Warm cream paper
        // Top heading rule
        const inHeading = px >= 0.34 && px <= 0.66 && py >= 0.27 && py <= 0.315;
        // Three document lines
        const inLine1 = px >= 0.32 && px <= 0.68 && py >= 0.39 && py <= 0.425;
        const inLine2 = px >= 0.32 && px <= 0.68 && py >= 0.48 && py <= 0.515;
        const inLine3 = px >= 0.32 && px <= 0.56 && py >= 0.57 && py <= 0.605;
        if (inHeading || inLine1 || inLine2 || inLine3) color = 0x3b526b;
      }

      // Subtle terracotta seal circle at bottom-right of document
      const dx = px - 0.64;
      const dy = py - 0.71;
      const dist = Math.hypot(dx, dy);
      if (dist <= 0.105) {
        color = dist >= 0.072 && dist <= 0.084 ? 0xf5f3ec : 0xb4533c;
      }

      data.writeUIntBE(color, y * (n * 3 + 1) + 1 + x * 3, 3);
    }
  }
  const png = Buffer.concat([
    Buffer.from('89504e470d0a1a0a', 'hex'),
    chunk('IHDR', Buffer.concat([number(n), number(n), Buffer.from([8, 2, 0, 0, 0])])),
    chunk('IDAT', deflateSync(data)),
    chunk('IEND', Buffer.alloc(0))
  ]);
  writeFileSync(target, png, { flag: 'wx' });
}
