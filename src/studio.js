import { normalize, blank, uid, P5_VERSION } from './lib/works.js';
import { highlight } from './lib/highlight.js';
import { Sandbox } from './lib/sandbox.js';

const $ = id => document.getElementById(id);
const el = {
  count: $('count'), status: $('status'), items: $('items'),
  editorCol: $('editorCol'), side: $('side'), emptyMsg: $('emptyMsg'),
  edTitle: $('edTitle'), autorun: $('autorun'), code: $('code'), hl: $('hl'), gutter: $('gutter'), err: $('err'),
  preview: $('preview'), seed: $('seed'), title: $('title'), year: $('year'), p5: $('p5'), note: $('note'), pub: $('public'),
  file: $('file'),
};

const THUMB_DELAY = 1500; // ms after setup() before a thumbnail is captured

let works = [];
let selId = null;
let loaded = false;
const thumbs = new Map(); // id -> thumbnail version (cache-busting stamp)

// ---------- Saving ----------
// rev counts local changes; savedRev is the last rev the server confirmed.
let rev = 0, savedRev = 0, saveTimer = null, inflight = null, saveError = false;

function setStatus() {
  el.status.textContent = !loaded ? '' : saveError ? 'Save failed (is the studio server running?)' : rev === savedRev ? 'Saved' : 'Saving…';
  el.status.classList.toggle('error', saveError);
}

function changed() {
  rev++;
  setStatus();
  clearTimeout(saveTimer);
  saveTimer = setTimeout(saveNow, 300);
}

async function saveNow() {
  clearTimeout(saveTimer);
  if (inflight) { await inflight; if (rev === savedRev) return; }
  if (rev === savedRev) return;
  const r = rev, body = JSON.stringify(works);
  inflight = fetch('/api/works', { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body })
    .then(res => { if (!res.ok) throw new Error(res.status); savedRev = Math.max(savedRev, r); saveError = false; })
    .catch(() => { saveError = true; })
    .finally(() => { inflight = null; setStatus(); });
  await inflight;
}

window.addEventListener('beforeunload', e => {
  if (rev === savedRev) return;
  fetch('/api/works', { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(works), keepalive: true }).catch(() => {});
  e.preventDefault();
});

// Pick up edits made outside the Studio (e.g. works/<id>.js changed in an IDE).
window.addEventListener('focus', async () => {
  if (!loaded || rev !== savedRev || inflight) return;
  try {
    const fresh = normalize(await (await fetch('/api/works')).json());
    if (rev !== savedRev || JSON.stringify(fresh) === JSON.stringify(works)) return;
    const before = JSON.stringify(sel());
    works = fresh;
    if (!works.some(w => w.id === selId)) selId = works[0]?.id ?? null;
    renderAll();
    if (JSON.stringify(sel()) !== before) runPreview();
  } catch { /* server gone; ignore */ }
});

// ---------- Running sketches ----------
const preview = new Sandbox(el.preview);
let runTimer = null, runId = 0;

let runErr = null; // first error of the current run
preview.onError = msg => { if (!runErr) { runErr = msg; setErr(msg); } };
preview.onBusy = s => setErr(s ? `Sketch busy for ${s}s… (edit or press Run to restart it)` : runErr);
preview.onReady = () => {
  const my = runId, id = selId;
  setTimeout(() => { if (my === runId && id === selId) saveThumb(preview, id); }, THUMB_DELAY);
};

async function runPreview() {
  clearTimeout(runTimer);
  const w = sel();
  if (!w) { preview.stop(); return; }
  const my = ++runId;
  await saveNow(); // the runner reads the sketch from disk
  if (my !== runId || !sel()) return;
  runErr = null;
  setErr(null);
  preview.load(sel(), String(Date.now()));
}

function runSoon() { clearTimeout(runTimer); runTimer = setTimeout(runPreview, 350); }

function setErr(err) {
  el.err.hidden = !err;
  el.err.textContent = err || '';
}

// Letterbox a captured frame onto an 800×800 white square and store it as the thumbnail.
async function saveThumb(sandbox, id) {
  const url = await sandbox.capture();
  if (!url) return false;
  const img = new Image();
  img.src = url;
  try { await img.decode(); } catch { return false; }
  const c = document.createElement('canvas');
  c.width = c.height = 800;
  const x = c.getContext('2d');
  x.fillStyle = '#fff';
  x.fillRect(0, 0, 800, 800);
  const s = Math.min(800 / img.width, 800 / img.height), w = img.width * s, h = img.height * s;
  x.imageSmoothingQuality = 'high';
  x.drawImage(img, (800 - w) / 2, (800 - h) / 2, w, h);
  const blob = await new Promise(r => c.toBlob(r, 'image/webp', 0.9));
  if (!blob) return false;
  const res = await fetch('/api/thumbs/' + id, { method: 'PUT', headers: { 'Content-Type': 'image/webp' }, body: blob }).catch(() => null);
  if (!res || !res.ok) return false;
  thumbs.set(id, Date.now());
  const row = el.items.querySelector(`.row[data-id="${id}"] .thumb`);
  if (row) row.style.backgroundImage = thumbCss(id);
  return true;
}

// ---------- State helpers ----------
const sel = () => works.find(w => w.id === selId);
const thumbCss = id => thumbs.has(id) ? `url("/thumbs/${id}.webp?v=${thumbs.get(id)}")` : '';

// Change fields of the selected work. rerun: 'soon' (if auto-run), 'now' or 'none'.
function update(patch, rerun = 'none') {
  works = works.map(w => w.id === selId ? { ...w, ...patch } : w);
  changed();
  renderList();
  renderCount();
  if ('title' in patch) el.edTitle.textContent = sel().title;
  if (rerun === 'now') runPreview();
  else if (rerun === 'soon' && el.autorun.checked) runSoon();
}

// Replace the whole list (reorder, add, delete, import).
function setWorks(next, nextSel = selId) {
  const prevSel = sel();
  works = next;
  selId = nextSel;
  for (const id of [...thumbs.keys()]) if (!works.some(w => w.id === id)) thumbs.delete(id);
  changed();
  renderAll();
  if (sel() !== prevSel) { setErr(null); runPreview(); }
}

function select(id) {
  if (id === selId) return;
  selId = id;
  setErr(null);
  renderAll();
  runPreview();
}

// ---------- DOM rendering ----------
function renderCount() {
  const pub = works.filter(w => w.public).length;
  el.count.textContent = `${works.length} works · ${pub} public`;
}

function renderList() {
  el.items.replaceChildren(...works.map(w => {
    const row = document.createElement('div');
    row.className = 'row' + (w.id === selId ? ' on' : '');
    row.dataset.id = w.id;
    const thumb = document.createElement('div');
    thumb.className = 'thumb';
    thumb.style.backgroundImage = thumbCss(w.id);
    const meta = document.createElement('div');
    meta.className = 'meta';
    const t = document.createElement('div');
    t.className = 'ellipsis';
    t.textContent = w.title || 'Untitled';
    const sub = document.createElement('div');
    sub.className = 'sub';
    const year = document.createElement('span'); year.textContent = w.year;
    const dot = document.createElement('span'); dot.textContent = '·';
    const vis = document.createElement('span');
    vis.className = 'vis'; vis.title = 'Click to toggle'; vis.textContent = w.public ? 'public' : 'hidden';
    sub.append(year, dot, vis);
    meta.append(t, sub);
    row.append(thumb, meta);
    return row;
  }));
}

function renderCode(code) {
  el.hl.innerHTML = highlight(code);
  const n = code.split('\n').length;
  if (el.gutter.dataset.n !== String(n)) {
    el.gutter.dataset.n = n;
    el.gutter.textContent = Array.from({ length: n }, (_, i) => i + 1).join('\n');
  }
  syncScroll();
}

function renderAll() {
  renderCount();
  renderList();
  setStatus();
  const w = sel();
  el.editorCol.hidden = el.side.hidden = !w;
  el.emptyMsg.hidden = !!w;
  el.emptyMsg.textContent = loaded ? 'No works. Click + New.' : 'Loading…';
  if (!w) { preview.stop(); return; }
  el.edTitle.textContent = w.title;
  if (el.code.value !== w.code) { el.code.value = w.code; el.code.scrollTop = el.code.scrollLeft = 0; }
  renderCode(w.code);
  if (document.activeElement !== el.seed) el.seed.value = w.seed;
  if (document.activeElement !== el.p5) el.p5.value = w.p5;
  if (el.title.value !== w.title) el.title.value = w.title;
  if (el.year.value !== w.year) el.year.value = w.year;
  if (el.note.value !== w.note) el.note.value = w.note;
  el.pub.checked = w.public;
}

// ---------- Editor ----------
function syncScroll() {
  el.hl.scrollTop = el.code.scrollTop;
  el.hl.scrollLeft = el.code.scrollLeft;
  el.gutter.scrollTop = el.code.scrollTop;
}

// Insert text through the browser's editing pipeline so undo/redo keeps working.
function insertText(text) {
  const ta = el.code;
  const ok = text ? document.execCommand('insertText', false, text) : document.execCommand('delete');
  if (!ok) {
    ta.setRangeText(text, ta.selectionStart, ta.selectionEnd, 'end');
    ta.dispatchEvent(new Event('input'));
  }
}

el.code.addEventListener('input', () => {
  renderCode(el.code.value);
  update({ code: el.code.value }, 'soon');
});
el.code.addEventListener('scroll', syncScroll);

el.code.addEventListener('keydown', e => {
  const ta = el.code, v = ta.value, s = ta.selectionStart, en = ta.selectionEnd;
  if (e.key === 'Tab') {
    e.preventDefault();
    const ls = v.lastIndexOf('\n', s - 1) + 1;
    if (e.shiftKey) {
      if (!v.startsWith('  ', ls)) return;
      ta.setSelectionRange(ls, ls + 2);
      insertText('');
      ta.setSelectionRange(Math.max(ls, s - 2), Math.max(ls, en - 2));
    } else insertText('  ');
    return;
  }
  if (e.key === 'Enter' && !e.metaKey && !e.ctrlKey && !e.altKey && !e.shiftKey) {
    e.preventDefault();
    const ls = v.lastIndexOf('\n', s - 1) + 1;
    const before = v.slice(ls, s);
    const ind = before.match(/^ */)[0] + (/[{(\[]\s*$/.test(before) ? '  ' : '');
    insertText('\n' + ind);
  }
});

// Global shortcuts: ⌘/Ctrl+Enter runs, ⌘/Ctrl+S saves.
window.addEventListener('keydown', e => {
  if (!(e.metaKey || e.ctrlKey)) return;
  if (e.key === 'Enter') { e.preventDefault(); runPreview(); }
  if (e.key === 's' || e.key === 'S') { e.preventDefault(); saveNow(); }
});

// ---------- Controls ----------
$('run').addEventListener('click', runPreview);

el.items.addEventListener('click', e => {
  const row = e.target.closest('.row');
  if (!row) return;
  const id = row.dataset.id;
  if (e.target.closest('.vis')) {
    setWorks(works.map(w => w.id === id ? { ...w, public: !w.public } : w));
    return;
  }
  select(id);
});

el.title.addEventListener('input', () => update({ title: el.title.value }));
el.year.addEventListener('input', () => update({ year: el.year.value }));
el.note.addEventListener('input', () => update({ note: el.note.value }));
el.pub.addEventListener('change', () => update({ public: el.pub.checked }));
el.p5.addEventListener('input', () => {
  const v = el.p5.value.trim();
  if (P5_VERSION.test(v) && v !== sel().p5) update({ p5: v }, 'soon');
});
el.p5.addEventListener('blur', () => { const w = sel(); if (w) el.p5.value = w.p5; });

el.seed.addEventListener('input', () => {
  const n = parseInt(el.seed.value, 10);
  if (Number.isFinite(n)) update({ seed: n }, 'now');
});
el.seed.addEventListener('blur', () => { const w = sel(); if (w) el.seed.value = w.seed; });
const setSeed = n => { update({ seed: n }, 'now'); el.seed.value = n; };
$('seedUp').addEventListener('click', () => setSeed((sel().seed || 0) + 1));
$('seedDown').addEventListener('click', () => setSeed((sel().seed || 0) - 1));
$('seedRandom').addEventListener('click', () => setSeed(Math.floor(Math.random() * 99999) + 1));

$('png').addEventListener('click', async () => {
  const w = sel();
  const url = w && await preview.capture();
  if (!url) { setErr('Error: Nothing to export (is the sketch running?)'); return; }
  const a = document.createElement('a');
  a.href = url;
  a.download = (w.title || 'untitled').toLowerCase().replace(/[^a-z0-9]+/g, '-') + '-' + w.seed + '.png';
  a.click();
});

$('setThumb').addEventListener('click', () => { if (selId) saveThumb(preview, selId); });

$('new').addEventListener('click', () => {
  if (!loaded) return;
  const n = blank();
  setWorks([n, ...works], n.id);
  el.code.focus();
});

$('dup').addEventListener('click', () => {
  const w = sel();
  if (!w) return;
  let id; do id = uid(); while (works.some(x => x.id === id));
  const copy = { ...w, id, title: w.title + ' copy', public: false };
  const i = works.findIndex(x => x.id === w.id), next = works.slice();
  next.splice(i + 1, 0, copy);
  setWorks(next, copy.id);
});

$('delete').addEventListener('click', () => {
  const w = sel();
  if (!w || !confirm(`Delete "${w.title}"? This cannot be undone.`)) return;
  const i = works.findIndex(x => x.id === w.id), next = works.filter(x => x.id !== w.id);
  setWorks(next, next.length ? next[Math.min(i, next.length - 1)].id : null);
});

function move(d) {
  const next = works.slice(), i = next.findIndex(w => w.id === selId), j = i + d;
  if (i < 0 || j < 0 || j >= next.length) return;
  [next[i], next[j]] = [next[j], next[i]];
  setWorks(next);
}
$('up').addEventListener('click', () => move(-1));
$('down').addEventListener('click', () => move(1));

el.autorun.addEventListener('change', () => { if (el.autorun.checked) runPreview(); });

// ---------- Import / export ----------
function download(blob, name) {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}

$('export').addEventListener('click', () => {
  download(new Blob([JSON.stringify(works, null, 2)], { type: 'application/json' }), 'works.json');
});

$('import').addEventListener('click', () => el.file.click());
el.file.addEventListener('change', async () => {
  const f = el.file.files && el.file.files[0];
  el.file.value = '';
  if (!f || !loaded) return;
  try {
    const data = JSON.parse(await f.text());
    if (!Array.isArray(data)) throw new Error('Expected a list of works.');
    if (data.some(w => w && typeof w === 'object' && typeof w.code !== 'string')) {
      throw new Error('Some works have no code. Use a file made with Export.');
    }
    const next = normalize(data);
    if (!next.length) throw new Error('No works in file.');
    if (!confirm(`Replace all ${works.length} works with ${next.length} from file?`)) return;
    setErr(null);
    setWorks(next, next[0].id);
  } catch (er) { alert('Import failed: ' + er.message); }
});

// ---------- Start ----------
async function load() {
  try {
    const [res, stamps] = await Promise.all([fetch('/api/works'), fetch('/api/thumbs')]);
    if (!res.ok || !stamps.ok) throw new Error();
    works = normalize(await res.json());
    for (const [id, v] of Object.entries(await stamps.json())) thumbs.set(id, v);
  } catch {
    el.emptyMsg.textContent = 'Could not load works. Start the Studio with "npm run studio".';
    return;
  }
  selId = works[0]?.id ?? null;
  loaded = true;
  renderAll();
  runPreview();
}

load();
