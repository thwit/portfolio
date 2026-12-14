// Reads and writes works on disk:
//   works.json        ordered list of metadata { id, title, year, note, seed, public, p5 }
//   works/<id>.js     each work's p5.js sketch
//   thumbs/<id>.webp  thumbnail captured by the Studio
import { readFile, writeFile, readdir, unlink, mkdir, stat } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { normalize, SAFE_ID } from '../src/lib/works.js';

export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
export const CODE_DIR = path.join(ROOT, 'works');
export const THUMB_DIR = path.join(ROOT, 'thumbs');
const META = path.join(ROOT, 'works.json');
export const codePath = id => path.join(CODE_DIR, id + '.js');
export const thumbPath = id => path.join(THUMB_DIR, id + '.webp');

async function readText(file) {
  try { return await readFile(file, 'utf8'); }
  catch (e) { if (e.code === 'ENOENT') return null; throw e; }
}

async function list(dir) {
  try { return await readdir(dir); } catch (e) { if (e.code === 'ENOENT') return []; throw e; }
}

export async function readWorks() {
  const raw = await readText(META);
  if (raw == null) return [];
  const works = normalize(JSON.parse(raw));
  for (const w of works) {
    const code = await readText(codePath(w.id));
    if (code != null) w.code = code.replace(/\r\n/g, '\n');
  }
  return works;
}

// Writes are serialized so two quick saves can't interleave.
let chain = Promise.resolve();
const serial = fn => { const run = chain.then(fn); chain = run.catch(() => {}); return run; };

export const writeWorks = input => serial(() => doWrite(input));

async function doWrite(input) {
  const raw = (Array.isArray(input) ? input : []).filter(w => w && typeof w === 'object');
  const works = normalize(raw);
  await mkdir(CODE_DIR, { recursive: true });
  for (const [i, w] of works.entries()) {
    const onDisk = await readText(codePath(w.id));
    // An entry without code keeps its existing file rather than blanking it.
    if (typeof raw[i].code !== 'string' && onDisk != null) { w.code = onDisk; continue; }
    // Only touch files whose content changed (keeps mtimes and editors calm).
    if (onDisk !== w.code) await writeFile(codePath(w.id), w.code);
  }
  const meta = JSON.stringify(works.map(({ code, ...m }) => m), null, 2) + '\n';
  if ((await readText(META)) !== meta) await writeFile(META, meta);
  // Remove files of deleted works.
  const ids = new Set(works.map(w => w.id));
  for (const [dir, ext] of [[CODE_DIR, '.js'], [THUMB_DIR, '.webp']]) {
    for (const f of await list(dir)) {
      if (f.endsWith(ext) && !ids.has(f.slice(0, -ext.length))) await unlink(path.join(dir, f));
    }
  }
  return works;
}

export const writeThumb = (id, buf) => serial(async () => {
  if (!SAFE_ID.test(id)) throw new Error('Bad id');
  await mkdir(THUMB_DIR, { recursive: true });
  await writeFile(thumbPath(id), buf);
});

// { id: modified-time } for every thumbnail; the time doubles as a cache-busting version.
export async function thumbStamps() {
  const out = {};
  for (const f of await list(THUMB_DIR)) {
    if (f.endsWith('.webp')) out[f.slice(0, -5)] = Math.round((await stat(path.join(THUMB_DIR, f))).mtimeMs);
  }
  return out;
}

// What the public site gets: public works only, metadata only (code is served as works/<id>.js).
export function publicWorks(works) {
  return works.filter(w => w.public).map(({ id, title, year, note, seed, p5 }) => ({ id, title, year, note, seed, p5 }));
}
