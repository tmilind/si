// One 1200×630 share image per post: brand lockup, the post title, the dot field.
// Run: npm run og  → public/og/posts/<slug>.png (committed; deploy and verify run it).
import { mkdirSync, readdirSync, readFileSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright-core';
import { parseFrontmatter } from './lint-content.mjs';
import { dotField } from './dots.mjs';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const p = (...parts) => resolve(root, ...parts);
const W = 1200;
const H = 630;

// Inlined as data URLs: a page loaded with setContent cannot read file:// fonts.
const font = (w) =>
  `data:font/woff2;base64,${readFileSync(p(`node_modules/@fontsource/ibm-plex-sans/files/ibm-plex-sans-latin-${w}-normal.woff2`)).toString('base64')}`;

const escape = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

const MARK = `<svg viewBox="0 0 32 32" width="56" height="56"><g fill="#15191D">
<circle cx="5.5" cy="5.5" r="2.3"/><circle cx="12.5" cy="5.5" r="0.9"/><circle cx="19.5" cy="5.5" r="1.2"/><circle cx="26.5" cy="5.5" r="0.8"/>
<circle cx="5.5" cy="12.5" r="1.1"/><circle cx="12.5" cy="12.5" r="2.3"/><circle cx="19.5" cy="12.5" r="0.9"/>
<circle cx="5.5" cy="19.5" r="0.8"/><circle cx="12.5" cy="19.5" r="1.3"/><circle cx="19.5" cy="19.5" r="2.3"/><circle cx="26.5" cy="19.5" r="1.0"/>
<circle cx="5.5" cy="26.5" r="1.2"/><circle cx="12.5" cy="26.5" r="0.8"/><circle cx="19.5" cy="26.5" r="1.1"/><circle cx="26.5" cy="26.5" r="2.3"/>
</g><circle cx="26.5" cy="12.5" r="3" fill="#0D8A7A"/></svg>`;

const { dots } = dotField({ W, H, pitch: 42, fadeStart: 0.62, teal: { c: -5, r: 3 } });

function html(title) {
  return `<!doctype html><html><head><meta charset="utf-8"><style>
@font-face { font-family: 'IBM Plex Sans'; font-weight: 400; src: url('${font(400)}') format('woff2'); }
@font-face { font-family: 'IBM Plex Sans'; font-weight: 600; src: url('${font(600)}') format('woff2'); }
html, body { margin: 0; width: ${W}px; height: ${H}px; background: #F6F7F8; overflow: hidden; }
body { position: relative; font-family: 'IBM Plex Sans', sans-serif; color: #15191D; }
.dots { position: absolute; inset: 0; }
.card { position: absolute; left: 80px; top: 72px; bottom: 72px; width: 640px; display: flex; flex-direction: column; gap: 32px; }
.lockup { display: flex; align-items: center; gap: 16px; }
.word { font-size: 32px; letter-spacing: -0.02em; line-height: 1; }
.word b { font-weight: 600; color: #0D8A7A; }
.title-box { flex: 1; display: flex; align-items: center; min-height: 0; }
h1 { margin: 0; font-weight: 600; font-size: 64px; line-height: 1.12; letter-spacing: -0.02em; }
.foot { font-size: 24px; color: #5C6670; }
</style></head><body>
<svg class="dots" width="${W}" height="${H}" xmlns="http://www.w3.org/2000/svg">${dots}</svg>
<div class="card">
  <div class="lockup">${MARK}<div class="word">source<b>intellect</b></div></div>
  <div class="title-box"><h1>${escape(title).replace(/'/g, '\u2019')}</h1></div>
  <div class="foot">sourceintellect.com</div>
</div>
</body></html>`;
}

const dir = p('src/content/posts');
const posts = readdirSync(dir)
  .filter((f) => f.endsWith('.md'))
  .map((f) => ({
    slug: f.replace(/\.md$/, '').replace(/^\d{4}-\d{2}-\d{2}-/, ''),
    title: parseFrontmatter(readFileSync(resolve(dir, f), 'utf8')).fm.title,
  }));

const out = p('public/og/posts');
mkdirSync(out, { recursive: true });

let browser;
try {
  browser = await chromium.launch({ channel: 'chrome' });
} catch (err) {
  throw new Error(`Could not launch system Chrome for post share images: ${err.message}`, { cause: err });
}
try {
  const page = await browser.newPage({ viewport: { width: W, height: H } });
  for (const { slug, title } of posts) {
    if (!title) throw new Error(`post "${slug}" has no title`);
    await page.setContent(html(title), { waitUntil: 'load' });
    await page.evaluate(async () => {
      await document.fonts.ready;
      if (!document.fonts.check("600 64px 'IBM Plex Sans'")) throw new Error('IBM Plex Sans did not load');
      // Shrink the title until it fits its box (64px down to 40px).
      const h1 = document.querySelector('h1');
      const box = document.querySelector('.title-box');
      for (let size = 64; size >= 40 && h1.offsetHeight > box.clientHeight; size -= 2) {
        h1.style.fontSize = `${size}px`;
      }
    });
    await page.screenshot({ path: resolve(out, `${slug}.png`), clip: { x: 0, y: 0, width: W, height: H } });
  }
} finally {
  await browser.close();
}
console.log(`og: ${posts.length} post images in public/og/posts/`);
