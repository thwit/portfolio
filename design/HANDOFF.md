# Handoff: Generative Art Portfolio + Studio

## Overview
A minimal, monochrome portfolio for generative (code-made) art, plus a private **Studio** for writing, running and managing the pieces.

- **Portfolio** (public): name, a grid of works, About, Contact. Click a work to open it large with its description.
- **Studio** (private): list of works, code editor with syntax highlighting, live preview, seed controls, metadata, public/hidden toggle, reorder, duplicate, delete, PNG export, JSON import and export.

## About the design files
The files in this bundle are **design references built in HTML**. They are working prototypes that show the intended look and behavior, not production code. Rebuild them in a real project. If there is no codebase yet, use the setup recommended below.

The prototype saves data in `localStorage`, so it only works in one browser. The real build must replace that with proper storage.

## Recommended architecture (keep it barebones)
The goal is a site that is as simple as possible:

- **Static site.** Plain HTML/CSS/JS, or a minimal static generator (Vite or Astro). No framework is required.
- **Data:** a `works.json` file in the repo, one entry per work: `{ id, title, year, note, code, seed, public }`. You could also keep each piece's code in its own `works/<id>.js` file.
- **Studio runs locally only.** It is served by a tiny local dev server (for example a Node script on `localhost`) that reads and writes `works.json` on disk. It is never deployed, so it needs no login or auth.
- **Publishing:** commit and push, then the host rebuilds. Use Netlify, Vercel, Cloudflare Pages or GitHub Pages. The public build includes only works with `public: true`.
- **Optional later:** render each public work to a PNG at build time, for faster loading and social previews.

If the owner later wants to edit from anywhere, add auth and a small database. Supabase or a GitHub-API-backed save would work. This is not needed for v1.

## Fidelity
**High-fidelity.** Match the colors, type, spacing and copy exactly.

## Design tokens
- Font: `'Inconsolata', ui-monospace, Menlo, monospace` (self-hosted variable font, `fonts/Inconsolata.woff2`, weights 400–700) for everything.
- Size: Portfolio 15px with line-height 1.6. Studio 13px with line-height 1.5. Code editor 13px with a 20px line-height.
- Colors:
  - Ink `#111`
  - Page background `#fafafa`
  - Canvas and inputs `#fff`
  - Muted text `#555` / `#666` / `#777`
  - Line numbers `#aaa`
  - Light dividers `#ddd` / `#e5e5e5`
- Error and delete color: `oklch(0.5 0.18 25)`.
- Syntax colors:
  - Keywords `oklch(0.48 0.16 265)`
  - Strings `oklch(0.48 0.16 150)`
  - Numbers `oklch(0.5 0.16 40)`
  - API names (`ctx size rand noise seed Math`) `oklch(0.48 0.16 320)`
  - Comments `#8a8a8a` in italic
- Borders are always `1px solid #111`. No border radius and no shadows anywhere.
- Buttons: transparent background, 1px ink border, `4px 12px` padding. On hover the colors invert (`#111` background, `#fafafa` text). The primary Run button starts inverted.
- Links: underlined ink. On hover they invert like buttons.
- Text selection: `#111` background with `#fafafa` text.
- Dividers: `<hr>` as a 1px ink top border.

## Screens

### Portfolio (`Portfolio.dc.html`)
- **Container:** max-width 960px, centered, padding `32px 20px 64px`.
- **Header:**
  - Name in bold. Placeholder: "YOUR NAME".
  - Tagline: "Generative art, made with code."
  - Nav links "Work · About · Contact" as anchors, gap 16px, margin-top 16px.
- **Work:**
  - Bold heading "Work".
  - Grid: `repeat(auto-fill, minmax(260px, 1fr))` with a 24px gap. The prototype has a size option of 180, 260 or 400px.
  - Each item: a square canvas with a 1px ink border, then `01. Title (Year)` below it.
  - If no work is public, show "No public work yet." in muted text.
- **About** (max-width 600px), three lines:
  - "I make images with code. I write a set of rules, and the program draws the result."
  - "Each run is a bit different. I keep the outputs I like best."
  - "Tools: JavaScript, p5.js, pen plotter."
- **Contact:**
  - "Email: you@mail.com"
  - "Instagram: @yourname"
  - "Prints available on request."
- **Footer:** "© 2026" in muted text.
- **Lightbox:**
  - Fixed, full-screen, `#fafafa` background.
  - Canvas sized `min(80vh, 90vw)`.
  - Caption: `01. Title (Year) — description`.
  - Buttons: "< Prev", "Close", "Next >".
  - Keys: Esc closes; ← and → move between works.
  - **The description appears only here, not in the grid.**

### Studio (`Studio.dc.html`)
- **Layout:** full viewport. A top bar, then three columns: `220px | 1fr | minmax(300px, 400px)`. 1px ink dividers between areas.
- **Top bar**, left to right:
  - "Studio" in bold.
  - "N works · M public" in muted text.
  - Save status ("Saving…" or "Saved").
  - Export button.
  - Import button.
  - "Open site ↗" link.
- **Left column (list):**
  - "+ New" button.
  - One row per work:
    - 40px thumbnail (rendered live).
    - Title, cut off with an ellipsis if too long.
    - "year · public/hidden". Clicking "public/hidden" toggles it without selecting the row.
  - The selected row is inverted (`#111` background, `#fafafa` text).
- **Middle column (editor):**
  - Header: title, "Auto-run" checkbox, and an inverted "Run ⌘↵" button.
  - Editor:
    - Line-number gutter on the left.
    - The code is shown as a highlighted `<pre>` under a transparent `<textarea>`.
    - The gutter and highlight stay scrolled in sync with the textarea.
  - Error bar under the editor, only when there is an error. Red text.
  - Help line: "Available: ctx, size, rand(), noise(x, y), seed · ⌘↵ run · Tab indent · ⌘S save".
- **Right column (preview and details):**
  - Square preview canvas, rendered at 1000×1000.
  - Seed row: "−", number input, "+", "Random", then "PNG ↓" on the right.
  - Fields: Title, Year, Description (textarea with 3 rows).
  - "Public (shown on site)" checkbox.
  - Actions: "↑ Up", "↓ Down", "Duplicate", then "Delete" (red outline) on the right.

## Sketch API (keep this contract)
Each work's `code` is the body of a function. It is called with:
- `ctx`: 2D context of a square canvas.
- `size`: canvas width in px. Sketches must scale to it, because they render at 96, 800, 1000, 1400 and 2000px.
- `rand()`: seeded PRNG (mulberry32) returning a number in [0, 1).
- `noise(x, y)`: seeded 2D value noise in [0, 1].
- `seed`: an integer.

Before each run, the canvas is reset:
- White fill.
- Stroke and fill set to `#111`.
- `lineWidth = size/800`.
- Round line joins and caps.

The same code and seed must always produce the same image. The reference implementation is in `works.js` (`run`, `rng`, `noise2`).

## Interactions and behavior (Studio)
- **Auto-run:** re-runs 350ms after typing stops.
- **Manual run:** "Run" or ⌘/Ctrl+Enter.
- **Seed changes:** re-run immediately.
- **Editing title, year, description or public:** no re-run.
- **Autosave:** 300ms after any change. ⌘/Ctrl+S saves immediately.
- **Tab** inserts 2 spaces. **Shift+Tab** removes 2 spaces of indent.
- **Enter** keeps the current indent, plus 2 more after `{`, `(` or `[`.
- **Errors:** caught and shown as `Name: message` in the error bar.
- **Infinite loops:** not guarded in the prototype. In the real build, run sketches in a Web Worker with OffscreenCanvas and a timeout.
- **New:** adds a piece at the top. It starts hidden, with a random seed and starter code.
- **Duplicate:** inserts a copy after the original, titled "… copy" and hidden.
- **Delete:** asks for confirmation, then selects the next work.
- **PNG ↓:** renders at 2000×2000 and downloads `title-seed.png`.
- **Export:** downloads `works.json`.
- **Import:** validates the file, confirms, then replaces all works.
- **Thumbnails:** re-render after each run of their work.

## Files
- `Portfolio.dc.html`: public site prototype.
- `Studio.dc.html`: private editor prototype.
- `works.js`: data model, six sample sketches, seeded random and noise, `run()`. Port this logic as-is.
- `support.js`: runtime needed to open the `.dc.html` prototypes in a browser. It is not part of the real build.

## Assets
- `fonts/Inconsolata.woff2`: Inconsolata (SIL Open Font License), Latin subset, from Google Fonts.
- No images. All artwork is produced by the sketches.
