# Portfolio

A minimal portfolio for generative art made with p5.js, plus a local **Studio** for writing and managing the sketches.
Plain HTML/CSS/JS. No dependencies, only Node 18 or later. p5.js loads from the jsDelivr CDN.

## Use it

```sh
npm run studio     # Studio at http://localhost:5173/studio, site preview at http://localhost:5173/
npm run build      # builds the public site into dist/
```

The Studio saves straight to disk while you work, about 300ms after each change. ⌘/Ctrl+S saves right away.
To publish, commit and push. The host runs `npm run build` and serves `dist/`.

## Where things live

```
works.json          list of works in display order: { id, title, year, note, seed, public, p5 }
works/<id>.js       each work's p5.js sketch (global mode: setup/draw). You can also edit
                    these in your IDE; the Studio reloads them when its tab regains focus.
thumbs/<id>.webp    thumbnails, captured by the Studio 1.5s after setup() on every run
                    ("Set thumb" captures the current frame instead)
src/index.html      public site: name, About and Contact text are edited here
src/run.html        runs one sketch: loads the work's p5 version, lib/pen.js, the sketch, lib/host.js
src/studio.*        the Studio (local only, never built or deployed)
scripts/studio.js   local server: serves src/ and reads/writes works on disk
scripts/build.js    copies the site into dist/ with public works only
design/             the original design handoff (reference only)
```

## Sketches

- Each work is a p5.js sketch in global mode. Its `p5` field picks the p5.js version.
- The seed is applied with `randomSeed()`, `noiseSeed()` and a seeded `Math.random()` before `setup()` runs. The same seed then gives the same image, unless the sketch sets its own seed or uses time.
- Any canvas size works. It is letterboxed on white inside the square frame.
- `pen_circle()` from `src/lib/pen.js` is available to every sketch.
- `save()`, `saveCanvas()`, `saveGif()` and `saveFrames()` do nothing here. Use the Studio's "PNG ↓" button instead.
- Only the sketch file is stored. Sketches that load images, fonts or other files (`loadImage`, `loadFont`, …) won't find them.
- In the Studio, sketches run in a separate browser process. If one stops responding, you'll see "busy". After 60 seconds it is stopped, and editing the code or pressing Run restarts it sooner.

## Deploying

Any static host works. Point it at this repo with:

| Setting           | Value           |
| ----------------- | --------------- |
| Build command     | `npm run build` |
| Output directory  | `dist`          |
| Node version      | 18 or later     |

This works for Netlify, Cloudflare Pages and Vercel. On GitHub Pages, use a GitHub Actions workflow that runs the build and uploads `dist/`.

Hidden works are excluded from the built site, but they are still in the repo. If that matters, keep the repo private.
Netlify, Cloudflare Pages and Vercel all deploy from private repos for free.

## Grid size

In `src/site.css`, set `--min` on `.grid` to `180px`, `260px` (default) or `400px`.
