import { runUrl } from './lib/works.js';

const $ = id => document.getElementById(id);
const grid = $('grid'), lightbox = $('lightbox'), big = $('big'), caption = $('caption');
const num = i => String(i + 1).padStart(2, '0');
const label = (w, i) => `${num(i)}. ${w.title} (${w.year})`;

let works = [];
let open = null;

async function load() {
  try {
    const res = await fetch('works.json', { cache: 'no-cache' });
    works = res.ok ? await res.json() : [];
  } catch { works = []; }
  render();
  feature();
}

// One random public work, running live above the grid.
function feature() {
  if (!works.length) return;
  const i = Math.floor(Math.random() * works.length);
  const w = works[i];
  $('featureFrame').src = runUrl('', w, 'site');
  const cap = $('featureCap');
  cap.textContent = label(w, i);
  cap.onclick = e => { e.preventDefault(); show(i); };
  $('feature').hidden = false;
}

function render() {
  $('empty').hidden = works.length > 0;
  grid.replaceChildren(...works.map((w, i) => {
    const item = document.createElement('div');
    item.className = 'item';
    item.tabIndex = 0;
    item.setAttribute('role', 'button');
    item.setAttribute('aria-label', `Open ${w.title}`);
    const frame = document.createElement('div');
    frame.className = 'frame';
    const img = document.createElement('img');
    img.src = `thumbs/${w.id}.webp`;
    img.alt = w.title;
    img.loading = 'lazy';
    img.onerror = () => img.remove();
    frame.append(img);
    const cap = document.createElement('div');
    cap.textContent = label(w, i);
    item.append(frame, cap);
    item.addEventListener('click', () => show(i));
    item.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); show(i); } });
    return item;
  }));
}

function show(i) {
  if (!works.length) return;
  const first = open === null;
  open = (i + works.length) % works.length;
  const w = works[open];
  caption.textContent = w.note ? `${label(w, open)} — ${w.note}` : label(w, open);
  lightbox.hidden = false;
  document.body.classList.add('locked');
  big.src = runUrl('', w, 'site');
  if (first) $('close').focus();
}

function close() {
  if (open === null) return;
  const i = open;
  open = null;
  lightbox.hidden = true;
  big.src = 'about:blank';
  document.body.classList.remove('locked');
  grid.children[i]?.focus();
}

$('prev').addEventListener('click', () => show(open - 1));
$('next').addEventListener('click', () => show(open + 1));
$('close').addEventListener('click', close);
window.addEventListener('keydown', e => {
  if (open === null) return;
  if (e.key === 'Escape') close();
  if (e.key === 'ArrowRight') show(open + 1);
  if (e.key === 'ArrowLeft') show(open - 1);
});

load();
