# KINTSUGI v1.0 handoff

A single file, vanilla HTML/CSS/JS game: make or pick a piece of ceramic, break it, mend it with gold. `index.html` is the whole game (about 1440 lines, no build step, no libraries). The only outside request is the Google Fonts stylesheet (Shippori Mincho). Everything falls back to Georgia/system fonts if it fails.

Status: all nine steps of the PLAN.md build order are implemented and were tested in headless Chrome (Playwright, system Chrome).

## What exists

**Table** (break and mend), phases `whole -> falling -> broken -> dusting -> done`
- Hold to lift (gold progress ring, live "about N shards" readout), release to drop. Difficulty button cycles Gentle (5 to 9, no rotation, wide snap), Steady (8 to 16, up to about 60 degrees), Master (14 to 28, any rotation, tight snap, no ghost).
- Fracture: Voronoi from impact-biased sites, clipped to the form's outline polygon. Every shared edge is replaced by a seeded midpoint-displacement polyline (3 to 4 levels, offset clamped to 7% of the edge). Both neighbours use the same polyline, so shards fit exactly. 0 to 2 tiny cells become lost chips that are later filled with metal.
- Shards fly out from the impact with a tumble, then are relaxed apart and clamped inside the play area (below the top bar, above the HUD).
- Mending: drag, rotate ring handle, two-finger twist, mouse wheel. Snaps chain. A ghost outline sits at table centre (not on Master), and a group dropped near its true place snaps there. Hint button pulses one matching pair (counted). Start over returns the same piece whole.
- Joins show as dark urushi lacquer lines that grow from the middle.
- Dusting: the piece settles to centre. Rubbing along seams turns lacquer to metal per segment, with sparkles and a shimmer sound. It auto-finishes at 98.5% coverage. "Dust the rest" animates the remainder.
- Done: the piece moves above the finish card with a moving gleam on the new seams. Card: name (tap to edit inline), stats (shards, seams, metal, hints, time, times mended), maker's seal, Keep a picture, Put on the shelf (it is also shelved automatically), Break it again, New piece.
- Metals: Gold, Silver, Copper, Red lacquer, Black lacquer. They can be changed before or during mending. Each mend records its own metal, and old mends are baked into the artwork as scars.

**Studio**
- Pick one: 16 cards from 14 original designs across all 5 forms (round plate, oval platter, rounded-square dish, octagon dish, tea bowl). Thumbnails are rendered live from the same paint code.
- Paint one: 8 base glazes, 8 underglazes. Tools: tapered speed-sensitive brush (3 sizes), banding wheel toggle (rings when held still, spirals when moving in or out), dots (tap) and splatter (flick), 8 code-drawn stamps (plum blossom, maple leaf, wave crest, pine sprig, crane, fish, moon and cloud, bamboo leaves) with size and turn sliders plus two-finger pinch and twist, and wax resist. Repeat: off, mirror, 4/6/8 fold. Undo and redo (unlimited), and Clear (undoable). The draft autosaves. "Take it to the table" finishes the piece.
- Use a photo: file input, drag to pan, pinch/slider/wheel to zoom, As is / Indigo print / Sepia, form choice. Stored as a 512x512 JPEG data URL (quality 0.8) covering the unit square.

**Shelf**: wooden boards, newest first, a daily date tag on daily pieces, and totals (pieces, seams, longest daily streak). Detail view: large render, form, date, times mended, per-mend list, and Break it again / Keep a picture / Rename (inline) / Remove (in-page confirm). Seal box: 1 or 2 letters, or the default original mark (a ring with a crack). There is an empty state with a button to the Table. A plain note appears when storage fails.

**Daily piece**: design, form, impact, fracture seed and count (10 to 18) all come from a hash of the local date. The entry is a card at the top of the Table (whole phase, when not done yet) and a chip on the Shelf. It is always Steady. Streak and best streak are stored in `kintsugi.daily`. Breaking a mended daily piece again counts as a normal mend.

**Sound** (synth only, started in input handlers, all in try/catch): shatter scaled by height, join chimes, a brush hiss that follows speed, a wheel hum, a stamp thud, a splatter burst, a dusting shimmer, a completion bell phrase, and UI ticks. One toggle, remembered.

## File map (index.html, by section comment)

| Lines (approx) | Section |
|---|---|
| 9-200 | CSS: tokens in `:root`, top bar/tabs, table HUD, finish card, screens, studio, paint, photo, shelf, overlays |
| 200-265 | DOM: canvas `#c`, top bar, `#dailyCard`, `#hud` (rows per phase), `#finish`, `#studio` (3 panes), `#shelf`, tabs, overlays `#sheet` (picture), `#detail`, `#confirm` |
| 269 | utilities (mulberry PRNG, hashStr, easing, segD2) |
| 290 | storage wrapper `store.get/set/del` (all try/catch), `settings` |
| 302 | audio helpers |
| 335 | FORMS (outline polygons, `er` radius table), `shadeBody` (well, light, rim, tea-bowl variant) |
| 386 | art helpers: `inkPath` (variable-width stroke, one winding), `leafPath`, `blobPath` |
| 412 | DESIGNS (14) and GALLERY (16 design+form cards) |
| 578 | METALS, URUSHI |
| 591 | `renderPiece` (body, art, shading, scars) with an LRU-ish `pieceCache`, `drawPieceAt`, `drawSeal` |
| 642 | geometry: `clip`, `polyStats`, `inPoly`, `roughen`, `runsOf`, `fracture(form, seed, ix, iy, n)` (deterministic) |
| 707 | table state, poses (`toWorld`, `piecePose` with pivot animation `setOff`), `doBreak`, `scatter`, `trySnap`, `giveHint`, dusting (`rubSeg/rubAt`), `finishDust`, `showFinishCard` |
| 822 | sprites: each shard pre-rendered with its shadow (offscreen shadow trick, works in Safari) |
| 839 | table drawing: ghost, groups, lacquer/dust seams, hint pulse, ring handle, done gleam, particles, `frame` |
| 936 | table input (pointer, twist, wheel), `dropGroup` (snap first, then clamp) |
| ~990 | HUD and table buttons |
| 1017 | session save/restore |
| 1042 | shelf, detail, confirm, seal box |
| 1098 | picture overlay (1080x1350 JPEG in an `<img>`, press and hold to save) |
| 1115 | Pick one gallery |
| 1133 | BASES, INKS, STAMPS, stroke renderer (`drawStroke`, symmetry via `symMats`) |
| 1230 | Paint studio (state `PS`, layer canvases, input, `paintFrame`, buttons, hiss/hum) |
| 1345 | Photo studio (state `PH`, `phCrop` with treatments) |
| 1386 | daily piece (`dailyParams`, streak) |
| 1403 | screens (`setScreen`), `layoutTable`, `layout` |
| 1431 | start. `/*HOOK*/` is a marker the tests replace with a `window.__t` hook. It is harmless to leave in. |

## Coordinates

Everything is in unit coordinates (piece radius 1). The table maps units to the screen with `R` (pixels per unit) around `(W/2, plateY)`. Group poses `{x, y, a}` are in table units, so resizing only changes `R` and rebuilds sprites. Then `keepOnTable` clamps groups to the bounds `BX0..BY1` (measured from the top bar and the HUD).

## Data model (localStorage, prefix `kintsugi.`)

```
piece = { id, name, createdAt, form,                  // form id: round|oval|square|octagon|bowl
  art: {kind:'design', design, seed}
     | {kind:'paint', base, strokes:[...]}            // see stroke format
     | {kind:'photo', dataUrl, treatment, dropped?},
  mends: [{ at, metal, shards, hints, seconds, difficulty,
            seams:[[x,y,...],...], chips:[[x,y,...],...] }],   // rounded to 3 decimals
  daily: 'YYYY-MM-DD' | undefined }
stroke = {t:'b', c, y, p:[x,y,halfWidth,...]}          // brush (taper applied at render)
       | {t:'e', y, p:[...]}                           // wax resist (destination-out)
       | {t:'d', c, y, p:[x,y,r]} | {t:'s', c, y, s, k:seed, p:[x,y,dx,dy]}
       | {t:'m', c, y, k:motif, p:[x,y,rot,scale]} | {t:'x'}   // stamp, clear
       // c = ink index, y = repeat mode 0..4
```
Keys: `shelf` (array, cap 60, newest first), `draft`, `settings` {sound, diff, metal, seal}, `daily` {last, streak, best}, `session` {piece, phase, mend:{frac:{seed,ix,iy,n}, diff, metal, hints, ms, daily, groups:[[ids],x,y,a], dust:[digit strings], chipDust}}, `studioMode`. A reload rebuilds the fracture from `frac` and reapplies the group poses. If a shelf write fails, half of the photo pieces (oldest first) lose their photo data and the write is retried once. If it still fails, the shelf shows a plain note.

## Tests (in /home/claude/ktest, not shipped)

`kt.py` holds the harness (it builds `t.html` with the hook, and has `drop`, `SOLVE`, `mouse_join` (rotate-ring drag plus a real drag to the neighbour) and `grab`). `s2.py` solves a whole break by mouse and rubs every seam by mouse. `s5.py` covers the paint tools, `s7.py` the photo flow, and `s8.py` daily, reload mid-mend and mid-dusting, resize at 4 sizes, and break again from the shelf. `s9.py` runs touch through CDP (hold-drop, drag, two-finger twist, hint, touch solve, touch rubbing) plus wheel. `s11.py` covers the sandboxed iframe (storage throws) and reduced motion. `sheets.py` builds the contact sheets and `vp.py` the other viewports. All pass with no console errors except the offline Google Fonts request.

## Known gaps and rough edges

- Shards can pile on top of each other after a Master break on small phones. They can be dragged apart, but there is no auto-spread button.
- A group partly outside the play area is clamped by its centroid, so a large group can still poke a little under the HUD row edges. It never goes under the tab bar.
- With the banding wheel on, painting near the very centre makes dense tiny rings. Width follows pointer speed, not surface speed.
- Stamps commit on release. There is no move-after-placing. Undo is the way to adjust.
- The photo treatment is recomputed on every pan or zoom frame (getImageData on the preview size). This is fine on desktop and may stutter on old phones.
- The done-phase gleam and the dusting seams redraw every frame. Performance was measured at about 60 fps lifting and about 48 fps with 13 shards in headless software rendering. It has not been profiled on a real mid-range phone.
- Audio was exercised (no errors), but nobody has listened to it.
- The finish card name edit commits on blur or Enter. Esc does not cancel.

## Next ideas

- Side-view vases and cups (profile outlines plus a lathe-style render, fracture in the 2D projection).
- A VR table (WebXR hands picking shards. The unit coordinates already make this a scale change).
- Share a broken piece as a link for a friend to mend: `{art, form, frac}` fits in a URL hash for design and paint pieces (photos are too big). Sharing must go through an in-page copyable text box, since Web Share and clipboard are blocked in the sandbox.
- Real-ceramic photo packs (pre-made photo art pieces).
- Auto-spread shards, a tray at the table edge, and a timer-free zen mode.

---

# v1.1 (round two)

Everything in PLAN-2.md Parts A and B is built. Nothing was cut. v1.0 shelves, drafts, settings and mid-mend / mid-dusting sessions load unchanged (tested with saves written by the v1.0 file).

## What changed

**Fixes (Part A)**
- Scatter: an occupancy-grid packer (`packGrid`, `samplePts`, `packOne`, in "table state") places shards biggest first where they overlap least, with a soft cost for the centre zone (the ghost outline, also used on Master). Shards always keep true size. **Tidy** (HUD, broken phase) glides every loose single shard into a spaced ring at the edge of the play area, keeping rotations; joined groups and ghost-placed groups stay.
- `keepOnTable` clamps by the rotated extent of every shard in the group (`groupBox`, `fitAxis`); ghost-placed groups are exempt.
- Turn buttons: round arrows either side of the hint (only when a shard or group is selected), 15 degrees per tap, repeat every 90 ms after a 380 ms hold, snap check 260 ms after release. Ring handle, twist and wheel still work.
- Stamps: dropping a stamp leaves `PS.pend` (a live preview with a dashed ring). Drag it again, change size or turn (sliders or pinch), then **Press it**. Choosing another stamp, tool, mode, leaving the Studio, or "Take it to the table" presses it. Undo removes a waiting stamp first, then committed strokes.
- Photo: the image is downscaled once to a working canvas (long side 1024), each treatment is computed once and cached (`phTreated`), shadow and shading overlays are cached (`phStatic`). Pan and zoom only draw.
- Esc cancels rename on the finish card and in the shelf detail.
- Idle: the render loop runs only while something moves (`kick()`, `tableBusy`, `paintFrame` returns whether it is still busy). Any input, timer or state change calls `kick()`. The play clock is wall time while broken, on the Table, page visible (`tickClock`). The done gleam makes two sweeps and stops. Measured: 0 animation frames over 2 s idle on Table (every phase), Studio and Shelf.
- Frame cost: the cloth is drawn once per layout onto its own canvas `#bgc`; groups that are not moving are drawn once into a still layer (`still`) and reused; during dusting the dusted metal is its own layer (`metalL`) redrawn only when coverage changes; the done phase uses a sprite shadow instead of shadowBlur.

  28-shard Master break, 390x844 at dpr 2, headless software raster, median ms per drawn frame (draw plus forced flush):

  | scene | v1.0 | v1.1 |
  |---|---|---|
  | broken, nothing moving | 25.9 | 1.0 (and no frames at all when idle) |
  | dragging one shard | 25.9 | 1.2 |
  | every shard moving (worst case) | 25.9 | 12.7 |
  | dusting, idle / while rubbing | 23.4 | 1.1 / 5.8 |
  | done | 16.7 | 4.2 |

  360x640: broken 23.0 -> 0.8 / 1.0 drag / 12.9 all moving; dusting 18.0 -> 0.8 / 4.5 rubbing; done 14.6 -> 5.0.

**New (Part B)**
- B1 First-time guide (section "first-time guide"): on a profile with no saved settings (or settings with `guideDone:false`) and an empty shelf. Gentle piece, three prompts (drop, join, rub), each dismissed by doing it, "Skip the guide" always visible, never blocks controls (the guide box is part of the play-area top bound). `settings.guideDone` ends it for good. It resumes mid-mend after a reload. If storage is refused (sandbox), it shows again on the next fresh launch.
- B2 Yobitsugi: in dusting, when the break lost chips and the shelf holds another design or painted piece, the HUD shows **Fill with metal / Borrow a shard / Try another**. A borrowed chip shows a fragment of the donor's art (random offset and rotation), shaded with this piece's light, outlined in the seam metal. Rendered by `drawBorrowed` using a cached donor texture (`donorTex`).
- B3 Seam styles: **Plain / Fine (60% width) / Maki-e** (seeded powder dots on both sides, `makiDots`, seeded by the line's own coordinates so they never move). Chosen in the Seam picker with the metal.
- B4 Requests: 13 requests at the top of the Shelf (3 shown, "Show all 13"). Rewards: Platinum and Rose gold seams, Mishima inlay / Autumn maple / Ash drip designs, Long platter and Hexagon dish forms, Dragonfly / Ginkgo leaf / Rabbit / Chrysanthemum stamps, Oxblood red and Tea dust glazes. Locked items show their request (gallery cards, stamp buttons, Seam / Form / Glaze pickers). A finished mend that completes requests shows a gold line on the finish card; Studio completions (ring, stamps) show a toast. The daily piece only uses the v1.0 forms and designs (`BASE_FORMS`, `BASE_DESIGNS`), so every day's piece is unchanged.
- B5 Codes: **Copy a code for a friend** on the finish card and in the shelf detail; **Use a code** is the fourth Studio entry. Clipboard write from the click; if refused, `execCommand('copy')`; if that fails too, a sheet shows the code selected in a read-only box. Photo pieces get a plain refusal.
- B6 Room tone (top bar, off by default, needs Sound on; starts on the first touch after load), shelf detail paging (arrow buttons, swipe on the large picture, Left/Right keys, "2 of 5"), picture layout **Tall 1080x1350 / Square 1080x1080** (remembered).

## New data fields

- `settings`: `style` (0 plain, 1 fine, 2 maki-e), `room` (bool), `pic` (0 tall, 1 square), `guideDone` (bool). Loaded values are clamped; a locked metal falls back to gold.
- `mend` records gain `style` and `frac:{seed,ix,iy,n}` (the break, so codes can reproduce it). Old mends: `style` missing = plain, `frac` missing = see code fallback.
- `mend.chips[]` entries are either the old flat array `[x,y,...]` (metal fill) or `{p:[x,y,...], from:{form, art, o:[dx,dy,rot]}}` (borrowed). `art` is `{kind:'design',design,seed}` or `{kind:'paint',base,strokes}`; painted donors keep only the strokes that can reach the chip (`trimArt`). Anything read back is checked by `validFrom`.
- Pieces made from a code carry `code:{seed,ix,iy,n,diff}` until their first mend; the first drop uses it at any height, and the difficulty is fixed (the Difficulty button shows it and is disabled).
- `session.mend` gains `style` and `borrow` (per-chip `from` or 0).
- New key `kintsugi.stats`: `{done:[request ids], stamps:bitmask of the first 8 stamps used, ring:0|1, borrowed:count, styles:bitmask}`. Progress is derived from the shelf plus these counters; completed ids stay done even if pieces are removed. Storage failure means rewards last for the session.

## Code format

`KTG1-<payload>-<checksum>`
- `payload` = base64url (no padding) of UTF-8 JSON `{v:1, f:formId, n:name, a:art, x:[seed, ix*1000, iy*1000, n, difficulty]}` where `a` is `['d', design, seed]` or `['p', base, [[t, c, y, k, s, [points*1000 as integers]], ...]]` (strokes after the last Clear).
- `checksum` = FNV-1a (`hashStr`) of `'kintsugi|'+payload`, base36.
- `readCode` never evaluates anything: strict regex, length cap 400k, checksum, `JSON.parse` in try/catch, then every field validated: version must be 1 (KTG2+ gets "newer version"), form id from the list, design and base indexes in range, at most 800 strokes and 80,000 numbers, each stroke type and point count checked, every number finite and clamped (`validStroke`), name stripped of control characters and cut to 28, impact pulled inside the outline, count 3 to 30, difficulty 0 to 2. Anything unexpected gets "This code looks damaged".
- v1.0 mends kept no break seed. Their code carries a fixed break derived from the piece id and mend time (stable, but not the break the sender saw), and the copy message says so.
- Measured lengths: design pieces about 125 characters, a simple painted piece about 550.

## Tests (in /home/claude/ktest)

`h.py` is the v1.1 harness (`page(store=...)` injects saved data through `blank.html`, because a reload would otherwise overwrite the session on unload; `page(guide=True)` keeps a clean first-run profile). `a1.py` scatter and Tidy, `a2.py` idle counts, turn buttons, clamping, stamp adjust, Esc, photo pan, `perf.py` frame times (v1.0 vs current), `b1.py` guide by touch, `b2.py` borrowing and seam styles, `b4.py` requests by play, `b5.py` codes between two browser contexts, `b6.py` room tone, paging, square picture, `compat.py` v1.0 saves (`v10dump.py` makes them with the v1.0 file), `vp11.py` four viewports and reduced motion. Sheets: `v11-table.jpg`, `v11-studio.jpg`, `v11-shelf.jpg`.

## Known gaps (v1.1)

- A shard fully hidden under a large joined group cannot be grabbed until Tidy or moving the group. Tidy is the intended answer.
- Mid-session stamps waiting to be pressed are not saved in the draft.
- The toast sits at the top of the screen and can briefly cover the Studio mode buttons (it never takes clicks).
- Room tone and all sounds were exercised without errors but not listened to.

---

# v1.2 (the beauty pass, PLAN-3 Part C)

Everything in Part C is built; nothing was cut. All v1.0 and v1.1 saves still load (tested: `compat.py`, `compat11.py`). The full interaction suite from v1.0 and v1.1 was re-run after the visual work (`a1 a2 b1 b2 b4 b5 b6 compat vp11`), with no console errors besides the offline font.

## Rendering pipeline

- **One light, fixed in screen space** (section "one light, fixed in screen space"). `LIGHT` is the direction to the lamp (upper left). `shadeLit(g, form, phi)` draws the form light in the piece's own unit space for a light direction `phi` measured in that frame: the well wall (dark on the side nearest the light, catching light on the far side), the rising rim, the lip (fine highlight toward the lamp, shadow line away), a broad fall-off, and a soft window reflection that breaks at the well edge. Bowls get their own model (deep interior, reflection on the far wall, thick lip). `shadeBody(g,f)` is `shadeLit` at rest.
- **Albedo / form split.** `renderAlbedo(p,px)` = glaze, artwork, `surfaceLife` (glaze pooling at the well and inside the rim, the glaze thinning to clay on the lip, pinholes, iron specks on stoneware, faint crazing on light glazes; all seeded by the piece id), and old scars. `renderPiece(p,px)` = albedo + `shadeLit(LIGHT)` + outline; it is what thumbnails, the whole piece, the done piece, the shelf, the detail and the picture use. Both are cached (`albedoCache`, `pieceCache`).
- **Shards** (`buildSprites`, `litSprite`, `restShadow`): each shard keeps the albedo image and is lit per rotation step (24 steps, 15 degrees) at draw time on first use and cached on the shard (`p.lit`, keyed by step plus the bevel mask). Open broken edges show the clay body: a bevel lit on edges facing the lamp, dark on edges facing away (`bevelMask`, needs the per-vertex neighbour tag `t` that `fracture` now stores on polygon points). Joined edges lose the bevel. Shadows: a tight contact shadow and a wider cast shadow away from the light; at rest both are baked into one sprite per light step, when lifted or flying they are drawn separately and spread.
- **Paint studio** uses `shadeImg(form, px, step)` so its light stays put while the banding wheel turns.
- **Metal** (`drawMetalSeams`): a raised bead (far-side hairline shadow, dark edge, body, bright core, thin specular line toward the light; lacquers glossier and sharper). Every metal has `dark/mid/core/hi/gloss`. Live seams get the light direction for their shard's rotation. Finished scars get small rounded pools where three seams meet (`seamPools`). Maki-e is denser near the line and falls off outward. Dusting builds coverage as grain first (`ensureGrain`), then solid metal.
- **Table**: indigo linen (`buildCloth`: a woven 256 px tile at device resolution; `drawBg`: dye clouds, one soft fold, a warm lamp pool and dark edges), drawn once per layout into `#bgc`. The picture uses the same cloth.
- **Moments** (section "moments"): cracks race out from the impact for 120 ms before the shards fly (`drawCrack`, `CRACK_MS`; the scatter offsets are delayed by the same time), a soft flash, a puff of pale dust and crumbs that skitter and stop; a ring of light at each join; a kebo brush that trails the finger while dusting (`drawBrush`) with powder motes; on finish the table light draws in around the piece, it settles with a small rotation, one 3 s sweep of light (rare four-point sparkles at junctions), then the card rises. Reduced motion skips all of it.
- **Shelf**: a washi wall and grained boards with a worn front edge, generated once as textures (`buildShelfTex`, data URLs from canvases drawn in code). Plates stand on drawn wooden stands with a slight tilt and a shadow on the wall; tea bowls sit (`drawShelfItem`). The detail view shows the piece on a dark lamp-lit ground with a soft shadow.
- **Interface**: 15 original line icons (`ICONS`, `addIcons`, `data-ic` attributes), icon tool bar in the paint studio, rarer paint controls (Form, Glaze, Repeat, Clear) behind **More** (the original buttons stay in a hidden row so their handlers and labels still work), one gold primary per screen ("Press it" is an outlined accent), 150 ms fades for screens and sheets, cards rise, all off in reduced motion. Finish card has a fine rule and small-caps stats; the picture is an exhibition label.
- **Artwork**: `brushFill` gives brush strokes pigment pooling at the start, faint bristle streaks, and (for Studio strokes, which live on their own layer) a dry-brush break-up at the end; deterministic from the points. Oribe pour was redrawn as brushwork, Nezumi reeds, Gosu brush, Sometsuke and Shino strokes use it, Ash drip was redrawn earlier. Indigo photo prints get a rotated dot screen, sepia a soft wash.

## What it costs (28-shard Master, headless software raster, dpr 2, median ms per drawn frame, best of repeated runs)

| scene | v1.1 390x844 | v1.2 390x844 | v1.1 360x640 | v1.2 360x640 |
|---|---|---|---|---|
| broken, nothing moving | 0.9 | 0.7 | 0.7 | 0.5 |
| dragging one shard | 1.2 | 1.1 | 0.8 | 0.8 |
| every shard moving | 11.4 | 10.8 | 10.0 | 9.7 |
| dusting, settled | 1.3 | 0.9 | 0.8 | 0.6 |
| while rubbing | 5.0 | 5.1 | 4.7 | 4.7 |
| done | 4.3 | 2.6 | 3.2 | 2.4 |

Runs vary by about 30% on this machine; v1.2 is within noise of v1.1 or faster everywhere. What keeps it there: still layer for resting groups, plate-sized layers while dusting (`plateReg`, `inLayer`, `LOX/LOY` offset in `groupTransform`), finished seams in their own layer and seams in progress in a second one, the settled done scene cached (`doneL`), combined rest shadows, cached bevel masks. One-off costs: lighting a shard at a new 15-degree step (well under a millisecond), the cloth and shelf textures once per size. Idle is still zero frames on every screen.

## Known gaps (v1.2)

- Old scars (from earlier mends) are part of the albedo, so on a re-broken shard their tiny specular line turns with the shard instead of staying toward the lamp. New seams are lit correctly.
- Junction pools appear on finished scars, not during live dusting, so they pop in at the moment the piece is finished.
- The dry-brush break-up only applies to Studio strokes (their own layer); ready designs get pooling and streaks only.
- Shard bevels and the lit rotation steps are 15 degrees apart; a slow turn can show the highlight stepping very slightly.
- The More sheet re-opens itself after "Repeat" so the change can be seen; that is deliberate but may feel busy.
- Not checked on a real phone or with real audio output.

Tests and sheets added: `look.py` (scene capture for any build), `rot.py` (one shard at three rotations), `moments.py`, `compat11.py`, `perf.py old <file>` compares any older build. Sheets: `v12-before-after.jpg`, `v12-closeups.jpg`, `moments.jpg`.

---

# v1.3 (22 Nov 2026, in the studio repo): your own pot, and the studio shell

**Your own pot.** A piece can now carry its own outline instead of one of the seven forms.
- Data: `piece.form = 'own:<hash>'`, `piece.shape = [x,y,...]` (unit coordinates round the outline's own middle, farthest point at 0.985, 8 to 700 points, clockwise on screen), `piece.art = {kind:'photo', dataUrl, treatment:'asis', own:'kiln'|'cut'}`. The art is a 560 px JPEG covering the unit square with the pot's colours spread past its edge, so the outline never shows a pale sliver. `ownForm(shape)` makes and caches the form (`own:true`, `bb`, an `er` table by ray casting); `regOwn(piece)` runs wherever a piece comes in (`loadPiece`, `restoreSession`, the shelf load) and turns a piece with an unusable outline into a round plate.
- From a picture: `cutFromPicture(src, tol)` = `cutMask` (the file's own clear background if it has one, else the background is flooded in from the picture's edges with a colour tolerance the "Cut away" slider sets; largest part kept, holes filled), `traceMask` (walks the cracks between pixels), `ringShape` (simplify, ease corners by 1.6 px at most, normalise). Studio has a fifth entry, "Your own pot".
- From KILN: KILN's result card has "Break and mend it in KINTSUGI". It renders the pot alone on a clear background (a handle turned to face the camera so the outline has no hole) and leaves `{v:1, from:'kiln', name, img}` in `localStorage['kintsugi.inbox']` (same site, so the two apps share storage), then opens `../kintsugi/`. `owInbox()` takes it at start, on `pageshow` and when the page becomes visible; with nothing on the table mid-mend the pot goes straight to the table, otherwise it waits in the Studio.
- The break: forms were all convex. On an outline with a neck, two shards can meet twice across the hollow, or a shard can come out in two parts, and the seam map cannot hold either. `fracture()` now wraps `fracture1()` for own forms: such a break is thrown away and the next seed tried (`hashStr(seed+'|'+k)`), always in the same order, so a break still follows from its numbers. The ready forms take the old path, one pass, unchanged. Measured in node on five shapes, 2,000 breaks: none bad, area preserved exactly, a waisted bottle needs another seed about one time in three (seven tries at most).
- Look: `shadeLit` adds only a faint fall-off for own forms (the picture brings its own light); `surfaceLife` is skipped; on the shelf an own pot stands on its foot with no wooden stand.
- Not done: a handle seen from the side (its loop is a hole; the outline has none), codes for own pots (refused like photo pieces), clay body colour on broken edges (pale, as for photos).

**Studio shell** (a builder's work, see `SHELL-NOTES.md`): the font is vendored, no outside request is left, worker `kintsugi-v1`, manifest, icons and store shots rendered by the game itself, `privacy.html`, the studio foot at the end of the Shelf, patch files for the hub entry and the hosting ignore list (not applied).

**kintsugi-v2 (22 Nov 2026, evening):** a message never lies on the guide (`toastPut`: while the guide is up, a toast sits just under it), and a pot arriving from KILN no longer raises one while the guide is showing (the guide and the line under the cloth already say it; the lead saw the message cover step 1 and "Skip the guide" in a builder's shot of the live build). Without the guide the message is one short line. Worker `kintsugi-v2`. Checked in a browser at 360 by 640 both ways.
