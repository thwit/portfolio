// Data model shared by the Studio (browser) and the scripts (Node).
// A work: { id, title, year, note, seed, public, p5, code }
//   code  a p5.js sketch in global mode (setup/draw), stored as works/<id>.js
//   p5    the p5.js version it runs on

// Ids double as file names (works/<id>.js, thumbs/<id>.webp), so keep them filesystem-safe.
export const SAFE_ID = /^[A-Za-z0-9_-]{1,64}$/;
export const P5_VERSION = /^\d+\.\d+\.\d+$/;
export const DEFAULT_P5 = '2.1.1';

export function uid() { return Math.random().toString(36).slice(2, 9).padEnd(7, '0'); }

export function normalize(list) {
  const seen = new Set();
  return (Array.isArray(list) ? list : []).filter(w => w && typeof w === 'object').map(w => {
    let id = String(w.id ?? '');
    if (!SAFE_ID.test(id) || seen.has(id)) { do id = uid(); while (seen.has(id)); }
    seen.add(id);
    const p5 = String(w.p5 ?? '');
    return {
      id,
      title: String(w.title ?? 'Untitled'),
      year: String(w.year ?? new Date().getFullYear()),
      note: String(w.note ?? ''),
      seed: Number.isFinite(+w.seed) ? Math.trunc(+w.seed) : 1,
      public: w.public !== false,
      p5: P5_VERSION.test(p5) ? p5 : DEFAULT_P5,
      code: String(w.code ?? ''),
    };
  });
}

export function blank() {
  return normalize([{ title: 'Untitled', note: '', seed: Math.floor(Math.random() * 9999) + 1, public: false, code:
`function setup() {
  createCanvas(800, 800);
  noLoop();
}

function draw() {
  background(255);
  for (let i = 0; i < 200; i++) {
    line(random(width), random(height), random(width), random(height));
  }
}
` }])[0];
}

// URL of the runner page for a work. `mode` is 'studio' or 'site'.
export function runUrl(base, w, mode, v = '') {
  const q = new URLSearchParams({ id: w.id, seed: String(w.seed), p5: w.p5, mode });
  if (v) q.set('v', v);
  return base + 'run.html?' + q;
}
