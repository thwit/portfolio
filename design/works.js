export const KEY = 'genport.works.v1';

const SAMPLES = [
  { title: 'Lines', year: '2026', note: 'Stacked lines shaped by noise.', seed: 1, code:
`// Stacked lines shaped by noise
const k = size / 800;
ctx.lineWidth = 1.2 * k;
const rows = 48;
const x0 = size * 0.15, x1 = size * 0.85;

function y(x, row) {
  const y0 = size * 0.18 + row * (size * 0.68 / rows);
  const c = 1 - Math.min(1, Math.abs(x - size / 2) / (size * 0.3));
  return y0 - Math.pow(noise(x / (40 * k), row * 0.4), 3) * size * 0.18 * c * c;
}

for (let row = 0; row < rows; row++) {
  // white fill hides the lines behind
  ctx.beginPath();
  ctx.moveTo(x0, y(x0, row));
  for (let x = x0; x <= x1; x += 2 * k) ctx.lineTo(x, y(x, row));
  ctx.lineTo(x1, size);
  ctx.lineTo(x0, size);
  ctx.fillStyle = '#fff';
  ctx.fill();

  ctx.beginPath();
  ctx.moveTo(x0, y(x0, row));
  for (let x = x0; x <= x1; x += 2 * k) ctx.lineTo(x, y(x, row));
  ctx.stroke();
}` },
  { title: 'Flow', year: '2026', note: 'Particles moving through a flow field.', seed: 2, code:
`// Particles moving through a flow field
const k = size / 800;
ctx.lineWidth = 0.8 * k;

for (let p = 0; p < 700; p++) {
  let x = rand() * size;
  let y = rand() * size;
  ctx.beginPath();
  ctx.moveTo(x, y);
  for (let s = 0; s < 80; s++) {
    const a = noise(x / (160 * k), y / (160 * k)) * Math.PI * 4;
    x += Math.cos(a) * 3 * k;
    y += Math.sin(a) * 3 * k;
    ctx.lineTo(x, y);
  }
  ctx.stroke();
}` },
  { title: 'Grid', year: '2025', note: 'A grid of squares that breaks down toward the bottom.', seed: 3, code:
`// A grid of squares that breaks down toward the bottom
const n = 12;
const m = size * 0.12;
const c = (size - 2 * m) / n;

for (let i = 0; i < n; i++) {
  for (let j = 0; j < n; j++) {
    const t = j / (n - 1);
    ctx.save();
    ctx.translate(
      m + i * c + c / 2 + (rand() - 0.5) * t * c * 0.6,
      m + j * c + c / 2 + (rand() - 0.5) * t * c * 0.6
    );
    ctx.rotate((rand() - 0.5) * t * 1.6);
    ctx.strokeRect(-c / 2, -c / 2, c, c);
    ctx.restore();
  }
}` },
  { title: 'Walk', year: '2025', note: 'A single random walk.', seed: 4, code:
`// A single random walk
const step = size / 130;
const lo = size * 0.1, hi = size * 0.9;
let x = size / 2, y = size / 2;

ctx.beginPath();
ctx.moveTo(x, y);
for (let s = 0; s < 6000; s++) {
  const d = Math.floor(rand() * 4);
  if (d === 0) x += step;
  if (d === 1) x -= step;
  if (d === 2) y += step;
  if (d === 3) y -= step;
  x = Math.max(lo, Math.min(hi, x));
  y = Math.max(lo, Math.min(hi, y));
  ctx.lineTo(x, y);
}
ctx.stroke();` },
  { title: 'Circles', year: '2025', note: 'Random circles.', seed: 5, code:
`// Random circles
for (let i = 0; i < 40; i++) {
  const x = size * (0.2 + rand() * 0.6);
  const y = size * (0.2 + rand() * 0.6);
  const r = size * (0.02 + Math.pow(rand(), 2) * 0.25);
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.stroke();
}` },
  { title: 'Dots', year: '2024', note: 'Dot density driven by noise.', seed: 6, code:
`// Dot density driven by noise
const k = size / 800;

for (let i = 0; i < 40000; i++) {
  const x = size * (0.08 + rand() * 0.84);
  const y = size * (0.08 + rand() * 0.84);
  if (rand() < Math.pow(noise(x / (120 * k), y / (120 * k)), 4)) {
    ctx.fillRect(x, y, 1.6 * k, 1.6 * k);
  }
}` },
];

export function uid() { return Math.random().toString(36).slice(2, 9); }

export function normalize(list) {
  return (Array.isArray(list) ? list : []).filter(w => w && typeof w === 'object').map(w => ({
    id: String(w.id || uid()),
    title: String(w.title ?? 'Untitled'),
    year: String(w.year ?? new Date().getFullYear()),
    note: String(w.note ?? ''),
    code: String(w.code ?? ''),
    seed: Number.isFinite(+w.seed) ? +w.seed : 1,
    public: w.public !== false,
  }));
}

export function load() {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) return normalize(JSON.parse(raw));
  } catch (e) {}
  return normalize(SAMPLES.map(s => ({ ...s, public: true })));
}

export function save(works) {
  try { localStorage.setItem(KEY, JSON.stringify(works)); } catch (e) {}
}

export function blank() {
  return normalize([{ title: 'Untitled', note: '', seed: Math.floor(Math.random() * 9999) + 1, public: false, code:
`// New piece
for (let i = 0; i < 200; i++) {
  ctx.beginPath();
  ctx.moveTo(rand() * size, rand() * size);
  ctx.lineTo(rand() * size, rand() * size);
  ctx.stroke();
}` }])[0];
}

function rng(s) {
  return () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
}

function noise2(x, y, sd) {
  const i = Math.floor(x), j = Math.floor(y), fx = x - i, fy = y - j;
  const h = (a, b) => { const t = Math.sin(a * 127.1 + b * 311.7 + sd * 74.7) * 43758.5453; return t - Math.floor(t); };
  const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
  const a = h(i, j), b = h(i + 1, j), c = h(i, j + 1), d = h(i + 1, j + 1);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}

// Runs a sketch. Returns null or an error message.
export function run(code, cv, seed) {
  if (!cv) return null;
  const ctx = cv.getContext('2d'), size = cv.width;
  ctx.save();
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, size, size);
  ctx.strokeStyle = '#111'; ctx.fillStyle = '#111';
  ctx.lineWidth = size / 800; ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  let err = null;
  try {
    new Function('ctx', 'size', 'rand', 'noise', 'seed', code)(ctx, size, rng(seed), (x, y) => noise2(x, y || 0, seed), seed);
  } catch (e) { err = (e && e.name ? e.name + ': ' : '') + (e && e.message ? e.message : String(e)); }
  ctx.restore();
  return err;
}
