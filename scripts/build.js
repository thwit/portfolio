// Builds the public site into dist/. Only works with public: true are included.
// The Studio is never part of the build.
import { rm, mkdir, cp, writeFile, access } from 'node:fs/promises';
import path from 'node:path';
import { ROOT, readWorks, publicWorks, codePath, thumbPath } from './store.js';

const SRC = path.join(ROOT, 'src');
const DIST = path.join(ROOT, 'dist');
const FILES = ['index.html', 'run.html', 'base.css', 'site.css', 'site.js', 'lib/host.js', 'lib/pen.js', 'lib/works.js', 'fonts/Inconsolata.woff2'];
const exists = f => access(f).then(() => true, () => false);

await rm(DIST, { recursive: true, force: true });
await mkdir(DIST, { recursive: true });
for (const f of FILES) await cp(path.join(SRC, f), path.join(DIST, f), { recursive: true });

const all = await readWorks();
const pub = publicWorks(all);
await mkdir(path.join(DIST, 'works'));
await mkdir(path.join(DIST, 'thumbs'));
const noThumb = [];
for (const w of pub) {
  await cp(codePath(w.id), path.join(DIST, 'works', w.id + '.js'));
  if (await exists(thumbPath(w.id))) await cp(thumbPath(w.id), path.join(DIST, 'thumbs', w.id + '.webp'));
  else noThumb.push(w.id);
}
await writeFile(path.join(DIST, 'works.json'), JSON.stringify(pub));

console.log(`Built dist/ with ${pub.length} public of ${all.length} works.`);
if (noThumb.length) console.log(`No thumbnail yet (open them in the Studio): ${noThumb.join(', ')}`);
