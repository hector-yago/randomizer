// Genera los iconos cara/cruz (180, 192 y 512 px; 512 maskable con zona segura) como PNG, y el SVG, sin dependencias.
import { deflateSync } from 'node:zlib';
import { writeFileSync, mkdirSync } from 'node:fs';

const crcTable = Array.from({ length: 256 }, (_, n) => {
  let c = n;
  for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  return c >>> 0;
});
const crc = (b) => {
  let c = 0xffffffff;
  for (const x of b) c = crcTable[(c ^ x) & 255] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
};
const chunk = (t, d) => {
  const len = Buffer.alloc(4); len.writeUInt32BE(d.length);
  const td = Buffer.concat([Buffer.from(t), d]);
  const c = Buffer.alloc(4); c.writeUInt32BE(crc(td));
  return Buffer.concat([len, td, c]);
};

function png(size, cara, maskable = false) {
  const raw = Buffer.alloc((size * 4 + 1) * size);
  const c = size / 2, k = maskable ? 0.8 : 1, R = size * 0.44 * k, r = size * 0.36 * k;
  for (let y = 0; y < size; y++) {
    raw[y * (size * 4 + 1)] = 0;
    for (let x = 0; x < size; x++) {
      const dx = x + 0.5 - c, dy = y + 0.5 - c, d = Math.hypot(dx, dy);
      let px = [31, 41, 55, 255]; // fondo
      if (d <= R) px = d >= r ? [180, 130, 20, 255] : [245, 197, 66, 255];
      if (d < r) {
        const s = size * 0.05;
        const marca = cara
          ? d < size * 0.14
          : Math.abs(dx) < s || Math.abs(dy) < s ? Math.max(Math.abs(dx), Math.abs(dy)) < size * 0.22 : false;
        if (marca) px = [120, 80, 10, 255];
      }
      raw.set(px, y * (size * 4 + 1) + 1 + x * 4);
    }
  }
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(size, 0); ihdr.writeUInt32BE(size, 4); ihdr[8] = 8; ihdr[9] = 6;
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', ihdr), chunk('IDAT', deflateSync(raw)), chunk('IEND', Buffer.alloc(0))]);
}

mkdirSync('public/icons', { recursive: true });
for (const size of [180, 192, 512]) {
  writeFileSync(`public/icons/cara-${size}.png`, png(size, true));
  writeFileSync(`public/icons/cruz-${size}.png`, png(size, false));
}
writeFileSync('public/icons/cara-512-maskable.png', png(512, true, true));
writeFileSync('public/icons/cara.svg', `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><rect width="512" height="512" fill="#1f2937"/><circle cx="256" cy="256" r="225" fill="#b48214"/><circle cx="256" cy="256" r="184" fill="#f5c542"/><circle cx="256" cy="256" r="72" fill="#78500a"/></svg>\n`);
