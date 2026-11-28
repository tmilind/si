// The brand dot field (LinkedIn cover, X header, post share images): a grid of
// dots that fades in from the left, with one teal dot.

// Seeded RNG so every render is identical.
function rng(seed) {
  return () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 2 ** 32;
  };
}

/**
 * SVG <circle> elements for a W×H dot field.
 * fadeStart: fraction of the width where dots begin. teal: grid cell {c, r},
 * negative c counts from the right.
 */
export function dotField({ W, H, pitch, seed = 7, fadeStart = 0.36, teal }) {
  const rand = rng(seed);
  const cols = Math.floor(W / pitch);
  const rows = Math.floor(H / pitch);
  const x0 = (W - (cols - 1) * pitch) / 2;
  const y0 = (H - (rows - 1) * pitch) / 2;
  const tc = teal.c < 0 ? cols + teal.c : teal.c;
  let dots = '';
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const cx = x0 + c * pitch;
      const cy = y0 + r * pitch;
      const t = (cx / W - fadeStart) / (1 - fadeStart);
      if (t <= 0) continue;
      if (c === tc && r === teal.r) {
        dots += `<circle cx="${cx}" cy="${cy}" r="${(pitch * 0.3).toFixed(1)}" fill="#0D8A7A"/>`;
        continue;
      }
      const ease = Math.min(1, t) ** 1.2;
      const rad = pitch * (0.055 + rand() * 0.09) * (0.75 + 0.25 * ease);
      const op = 0.06 + 0.86 * ease;
      dots += `<circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="${rad.toFixed(1)}" fill="#15191D" fill-opacity="${op.toFixed(2)}"/>`;
    }
  }
  return { dots, rows, cols };
}
