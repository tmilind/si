// X (Twitter) profile assets, matching the LinkedIn cover's dot field.
// Run: node scripts/social-assets.mjs  → assets/x/
import { mkdirSync, copyFileSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';
import { dotField } from './dots.mjs';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const p = (...parts) => resolve(root, ...parts);

function header(W = 1500, H = 500, pitch = 42) {
  // Teal dot: right of centre, mid-height, clear of X's avatar (bottom-left)
  // and of the mobile top/bottom crop.
  const rows = Math.floor(H / pitch);
  const { dots } = dotField({ W, H, pitch, teal: { c: -8, r: Math.floor(rows / 2) - 1 } });
  return Buffer.from(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}"><rect width="100%" height="100%" fill="#F6F7F8"/>${dots}</svg>`,
  );
}

mkdirSync(p('assets/x'), { recursive: true });
await sharp(header()).png().toFile(p('assets/x/header-1500x500.png'));
// Avatar: same 400px mark as LinkedIn; X crops it to a circle and the mark sits inside.
copyFileSync(p('assets/linkedin/logo-400.png'), p('assets/x/avatar-400.png'));
console.log('x assets built');
