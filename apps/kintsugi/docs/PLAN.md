# KINTSUGI v1.0 build plan

Planner: Fable. Builder: Opus. Owner: Stephen (Sky Walk Studio / Lucid Winds).

## The idea in one line

Make or pick a piece of ceramic art, break it, and mend it with gold. The break is the puzzle; the mended piece is the keepsake.

## Starting point

`/home/claude/kintsugi/index.html` is a working v0.1 (about 370 lines): one round plate, four procedural glazes, hold-to-lift drop, Voronoi shatter biased to the impact point, drag / ring-handle / two-finger-twist mending, pose-based snapping into groups, animated gold seams, lost chips filled with metal, a finish card and a picture overlay. Read it first. Keep what works (the group/pose model, `clip`, `trySnap`, the seam drawing, the audio helpers) and restructure freely around it.

## Hard constraints

- One self-contained `index.html`. Vanilla HTML/CSS/JS. No build step, no libraries, no network calls, no AI/API calls.
- Mobile first: portrait phone, touch. Must also work with mouse and wheel on desktop. Target 60fps on a mid-range phone.
- It runs inside a sandboxed iframe as well as from a plain file. In that sandbox these are refused, so do not use them: `alert/confirm/prompt`, downloads (`<a download>`), Web Share, clipboard read, camera/mic, service workers, `window.open`. Build dialogs in the page. File inputs (`<input type="file">`) DO work. Images may only be `data:` or `blob:`. The only allowed outside resource is the Google Fonts stylesheet already linked; everything must look right if it fails to load.
- `localStorage` may be missing, full, or throw. Wrap every read and write in try/catch and keep working without it.
- Start audio only inside pointer/click handlers; catch failures. `navigator.vibrate` is optional garnish in try/catch.
- `html, body { height: 100% }`, never `100vh`. No `viewport-fit=cover`.
- Respect `prefers-reduced-motion`.
- Visual world stays as v0.1: indigo cloth table, cream ink, gold accent, Shippori Mincho for display, system sans for UI. Tokens live in `:root`. Single dark theme on purpose.
- Copy is plain and short. Buttons say what they do. No em-dash asides, no emoji.
- All motifs and artwork are original. No copyrighted characters, logos, or reproductions of real artworks.

## Screens and flow

A small state machine with four screens. Bottom tab bar with three tabs: **Table**, **Studio**, **Shelf**. First launch opens the Table with a ready piece on it, so the first frame is never empty.

### 1. Table (break and mend) — the core loop

Phases: `whole → falling → broken → dusting → done`.

**Whole.** The current piece sits on the cloth. Hold to lift, release to drop (as v0.1). The live readout shows the shard count. A "Difficulty" control with three settings:
- Gentle: 5 to 9 shards, shards land unrotated, generous snap.
- Steady (default): 8 to 16 shards, rotation up to about 60 degrees.
- Master: 14 to 28 shards, any rotation, tighter snap, no ghost outline.
Lift height picks the count inside the chosen range.

**Break.** Upgrade the fracture so it reads as broken ceramic, not a diagram:
- Keep Voronoi from impact-biased sites, clipped to the piece's outline polygon.
- Then roughen every shared edge: replace it with a jagged polyline (seeded midpoint displacement, 3 to 4 levels, amplitude at most 7% of the edge length, endpoints fixed). Both neighbours must use the identical polyline (one reversed), so shards still fit exactly. Store the polyline on the seam; build each shard's outline from its seams plus rim arcs.
- Shards fly out from the impact point with a short tumble, then settle. Keep them clear of the top bar and bottom controls.
- Shatter sound scaled by height, screen shake (not in reduced motion).

**Mend.** As v0.1, plus:
- Ghost outline: a faint outline of the whole piece at table centre (off on Master). Any group dropped near its true place in the ghost also snaps there, so players can build in place.
- Hint button: pulses one pair of shards that belong together. Unlimited, but counted and shown on the finish card.
- Snapping must chain (joining A to B can also complete B to C).
- The rotate ring handle stays; also two-finger twist and mouse wheel.
- On a join the seam first appears as a dark lacquer line (urushi), not gold yet.
- Lost chips (0 to 2 tiny shards) are removed and later filled solid with metal, as v0.1.
- Undo is not needed. "Start over" returns the same piece whole.

**Dusting.** When the last join is made the piece settles to centre, whole, with dark lacquer seams. The player rubs a finger along the seams to dust metal powder onto them: lacquer under the finger turns to metal with a few drifting sparkle particles and a soft shimmer sound. Track coverage per seam segment. A "Dust the rest" button finishes it for people who want to skip. This phase should take 5 to 15 seconds and feel good.

**Done.** Seams gleam. Finish card: piece name (generated two-word name, tap to edit in an in-page text field), stats (shards, seams, hints, time), the maker's seal, and buttons: **Keep a picture**, **Put on the shelf** (default action, also happens automatically), **Break it again**, **New piece**.

**Break it again** is a signature feature: the mended piece, old seams included, becomes the whole piece and can be broken again. Old seams and filled chips are baked into the artwork as "scars" and stay through every later break. A piece records how many times it has been mended.

**Metals.** Gold, silver, copper, red lacquer, black lacquer. Choose before or during mending; each mend remembers its own metal, so a twice-broken piece can carry gold and silver seams.

### 2. Studio (make or pick the art)

Three ways in, shown as three large choices at the top of the Studio: **Paint one**, **Pick one**, **Use a photo**.

**Forms** (all top-down views, all convex outlines so clipping stays simple): round plate, oval platter, rounded-square dish, octagonal dish, deep tea bowl (round, with a stronger well shadow and thicker rim). Every form provides: an outline polygon in unit coordinates, a paint function for body shading (well, rim, highlight), and a rim line. Fracture, hit-testing and export all work from the outline polygon, never from a hard-coded circle.

**Pick one.** A gallery of at least 12 ready designs across the forms: the four v0.1 glazes plus at least eight new original ones (for example: tobikanna chatter marks, hakeme brushed slip, nezumi grey with white reeds, kohiki white with iron spots, oribe green pour with brown lines, sometsuke fish, karakusa vine scroll, shino with crawl texture, a starry night blue, a persimmon orange with dripping ash). Designs should be asymmetric enough that shards can be matched by pattern. Thumbnails rendered live from the same paint code. One tap puts the design on the Table.

**Paint one.** A small pottery-decorating studio. The piece fills the upper part of the screen, tools sit below in the thumb zone.
- Choose form and base glaze colour (about 8 traditional bodies: cream slip, white porcelain, celadon, grey stoneware, black tenmoku, persimmon, pale blue, raw clay).
- Tools:
  - Brush: a tapered ink stroke. Width follows speed (slower is fatter), with soft ends. Three sizes.
  - Banding wheel: a toggle that spins the piece under the brush. Holding the brush still paints a perfect ring; moving it in or out paints spirals. This is the "wow" tool; make it smooth.
  - Dots and splatter: tap for a dot, flick for a splatter spray.
  - Stamps: at least 8 original motifs drawn in code (plum blossom, maple leaf, wave crest, pine sprig, crane silhouette, fish, moon and cloud, bamboo leaves). Drag to place, twist or use a slider to rotate and scale before stamping.
  - Wax resist eraser: wipes paint back to the base glaze.
- Symmetry: off, mirror, 4-fold, 6-fold, 8-fold radial. Strokes repeat live.
- Palette of about 8 underglaze colours: gosu indigo, iron brown, copper green, vermilion, ochre, white slip, black, pale celadon.
- Undo and redo (stroke level, at least 30 deep), Clear.
- Store artwork as a compact stroke list in unit coordinates (tool, colour, size, symmetry, points), not as a bitmap, so it saves small and re-renders sharp at any size. Rendering must be deterministic: replaying the list always gives the same image.
- "Take it to the table" finishes the piece. Unfinished work is autosaved as a draft.

**Use a photo.** A file input. The chosen image is drawn onto the piece: drag to pan, pinch or slider to zoom, then a "glaze" treatment choice (as is, indigo monochrome on white like a transfer print, sepia). The well shading and rim are drawn over it so it reads as a printed plate. Store the result as a downscaled JPEG data URL (512px on the long side, quality about 0.8). If storage fails, the piece still works for this session and the shelf says it could not be saved.

### 3. Shelf (the collection)

Wooden shelves on the cloth-coloured wall, pieces standing in rows, newest first. Each shows a thumbnail with its seams. Tap a piece for a detail view: large render, name, date, form, times mended, shards and seams for each mend, hints used. Actions: **Break it again** (takes it to the Table), **Keep a picture**, **Rename**, **Remove** (in-page confirm).

Also on the Shelf: totals (pieces mended, total seams, longest daily streak) and the maker's seal setting: the player types one or two letters once and gets a red square seal, drawn on every finish card and picture. Default seal is a small original mark.

Empty shelf state: a line of text and a button to the Table.

### 4. Daily piece

One piece per calendar day, the same for everyone: design, form, impact point and fracture are all seeded from the local date. Entry point is a card at the top of the Table when today's piece has not been mended yet, and a tab chip on the Shelf. Steady difficulty, fixed shard count between 10 and 18. Records time and hints; keeps a streak count. Mended daily pieces go on the shelf marked with the date.

## Data model (localStorage, key prefix `kintsugi.`)

All geometry is stored in unit coordinates (piece radius = 1) so it survives screen size changes.

```
piece = {
  id, name, createdAt, form,                 // form id
  art: { kind: 'design', design, seed }      // ready-made
     | { kind: 'paint', base, strokes:[...] }
     | { kind: 'photo', dataUrl, treatment },
  mends: [ { at, metal, shards, hints, seconds, difficulty,
             seams:[[x,y,...], ...],          // jagged polylines
             chips:[[x,y,...], ...] } ],      // filled chips
  daily: 'YYYY-MM-DD' | undefined
}
```

Keys: `kintsugi.shelf` (array of pieces), `kintsugi.draft` (studio draft), `kintsugi.settings` (sound, difficulty, metal, seal letters), `kintsugi.daily` (last date, streak, best streak), `kintsugi.session` (the piece and mend in progress, so a reload mid-mend resumes). Cap the shelf at 60 pieces; if a write throws, drop photo data from the oldest photo pieces first and retry once, then tell the player plainly.

Rendering a piece = paint body → paint art → for each mend, draw its seams and chips in that mend's metal. Cache the result in an offscreen canvas per size.

## Sound

Keep the v0.1 synth approach (no audio files). Add: brush hiss while painting (filtered noise following speed), a soft wheel hum when the banding wheel spins, a stamp thud, a dusting shimmer, and a short bell phrase on completion. One sound toggle, remembered.

## Quality bar

- No console errors. No dead buttons. Every phase reachable by touch alone.
- Text never overlaps shards or controls at 360x640, 390x844 and 820x1180, and at 1280x800 landscape.
- A fresh load shows a real piece on the Table within one second.
- Resizing or rotating mid-mend keeps every shard on the table.
- Reloading mid-mend resumes the mend.
- A piece painted in the Studio, broken, mended, shelved, reopened and broken again shows both sets of seams.

## How to test (already installed here)

Python Playwright with system Chrome works: `chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])`. The Google Fonts request will fail offline in this sandbox; ignore that one error. Keep test scripts and screenshots in `/home/claude/ktest/` (not next to the app). An example driver is at `/home/claude/ktest/t.py`: it makes a test copy of the page with a `window.__t` hook appended inside the closure, drives hold-and-drop with the mouse, solves the puzzle by setting group poses and calling `trySnap`, and screenshots each phase. Extend that approach. Look at your screenshots (downscale them into contact sheets first) and fix what looks wrong.

## Deliverables

1. `/home/claude/kintsugi/index.html` — the finished v1.0.
2. `/home/claude/kintsugi/HANDOFF.md` — for a later Claude Code session in a Codespace: what exists, file map by section, data model, known gaps, next ideas (side-view vases and cups, VR table, sharing a broken piece as a link for a friend to mend, real-ceramic photo packs).
3. Contact-sheet screenshots in `/home/claude/ktest/`: `sheet-table.jpg`, `sheet-studio.jpg`, `sheet-shelf.jpg`.

## Build order (finish each before the next; the game must run at every step)

1. Restructure: forms as outline polygons, piece model, unit coordinates, render cache, tab bar.
2. Fracture upgrade (jagged shared edges), difficulty, ghost outline, hints, session resume.
3. Lacquer seams, dusting phase, metals per mend, finish card, break-it-again with scars.
4. Shelf with persistence, detail view, seal, picture overlay.
5. Studio: Pick one (12+ designs across 5 forms).
6. Studio: Paint one (brush, banding wheel, dots, stamps, resist, symmetry, undo).
7. Studio: Use a photo.
8. Daily piece and streaks.
9. Sound additions, polish pass at all four viewport sizes, HANDOFF.md.

If time runs short, cut from the bottom of this list, never from the top, and say exactly what was cut in HANDOFF.md.
