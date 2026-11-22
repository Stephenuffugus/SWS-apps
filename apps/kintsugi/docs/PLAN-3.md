# KINTSUGI v1.2 plan: finish v1.1, then the beauty pass

Planner: Fable. Builder: Opus. The owner's direction for this round, in his words: "I want this to be built really thoroughly and the graphics to look beautiful."

All hard constraints from `PLAN.md` still apply (one self-contained file, vanilla JS, no libraries, no network beyond the Google Fonts link, sandbox rules, original artwork only). Nothing may regress; v1.0 and v1.1 saves must load.

## Working rules for this round (the last run was cut off mid-build)

- Keep `/home/claude/ktest/PROGRESS.md` up to date: after each finished item, append one line (item, status, anything the next session must know). If you are restarted, read it first and continue from there.
- Leave `index.html` runnable after every item. Never leave it mid-edit across a long test run.
- When everything is finished and verified, write `/home/claude/ktest/DONE-v12.txt` containing the final line count, as your last action before your final report.

## Step 1: finish v1.1

The v1.1 run reached B6. Check `PLAN-2.md` against the current file and finish what is missing (at least: the square picture layout, the v1.1 section of `HANDOFF.md`, the three v1.1 contact sheets, the v1.0 backward-compatibility test, and the final verification pass with real interaction listed in PLAN-2). Confirm no console errors.

## Step 2: the beauty pass (Part C)

The bar: a still from any screen should look like a photograph of a craftsperson's table taken under one warm lamp, not like a diagram. One consistent light, real materials, and restraint. Judge by looking at large screenshots (zoom into crops), and iterate until each item below is true. Do not add visual noise; quiet and rich beats busy.

### C1. One light, in screen space

Today each piece's highlight and well shadow are baked into its image, so they spin with a shard when it rotates. Fix this properly.
- Split rendering into an **albedo** layer (glaze colour, artwork, scars) and a **form** layer (the height/normal information of the dish: well, slope, rim).
- Light comes from the upper left, fixed in screen space. For each shard, compute lighting at its current rotation: bake a small set of lit sprites per shard at rotation steps (for example every 15 degrees), or light at draw time if it stays within budget. The highlight and the shadow side of the well must stay put on screen while a shard turns.
- The whole piece, shards, thumbnails, the paint studio preview and the exported picture all use the same lighting model.

### C2. Ceramic that reads as ceramic

- Glaze: a soft, slightly irregular specular highlight (a window-like reflection that breaks over the rim and the well edge), gentle colour pooling where glaze would run thick (the well edge, inside the rim) and thinning to the clay colour on the rim's high edge.
- Fine surface life at a level you only notice up close: faint pinholes, a few iron specks on stoneware bodies, optional fine crazing on celadon and white glazes. Seeded and stable per piece.
- Thickness: a shard is a slab, not a sticker. Broken edges show the clay body: a light biscuit-coloured bevel on edges facing the light and a darker one on edges facing away, a few pixels wide, computed for the shard's current rotation. The rim of the whole piece gets a rounded lip highlight.
- Grounding: a soft contact shadow tight under each shard plus a wider, fainter cast shadow offset away from the light; both grow and soften when a shard is lifted. Whole pieces get a foot-ring style contact shadow.

### C3. Metal that reads as metal

- Seams are a raised bead: darker edges, a bright core, a thin specular line on the lit side, a hairline shadow on the far side. Width varies very slightly along the seam (seeded) so it looks hand-laid, with small rounded pools where three seams meet.
- Gold is warm and deep, never flat yellow. Silver is cool with soft grey reflections. Copper leans pink-orange. Lacquers are glossy with a sharp small highlight. Platinum and rose gold likewise distinct.
- A slow glint travels along finished seams (already present in the done phase): make it subtler and more physical, like a light catching as the piece tilts. Occasional tiny four-point sparkles at seam junctions, rare.
- Maki-e sprinkles look like dusted powder with density falloff, not a row of dots.

### C4. The table and its light

- Replace the flat cloth with a convincing indigo-dyed linen: visible weave at close range, soft irregular dye variation, one or two very gentle fold lines, a warm pool of lamp light around the work area fading to deep shadow at the edges. Tileable or generated once per size and cached; no per-frame cost.
- A thin strip of the table edge or a few quiet props are allowed only if they stay out of the play area and never distract: for example a folded cloth corner, a small dish of gold powder with a brush resting on it near the top corner during dusting. If in doubt, leave it out.

### C5. The break and the mend, as moments

- Break: in the first 120 ms, cracks race out from the impact point before the shards separate. Then a short puff of pale ceramic dust and a few tiny crumbs that skitter and stop. A brief soft flash at the impact. All skipped in reduced motion.
- Join: when two shards meet, the lacquer line wets along the seam and a faint ring of light passes over the joint.
- Dusting: the finger carries a soft round brush (a small kebo brush drawn in code that trails behind the touch point); powder falls as many fine motes that drift and settle onto the lacquer; coverage builds up as metal the way powder would, grainy first, then solid.
- Finish: the table light dims around the piece, the piece settles with a slow, small rotation to rest, one unhurried sweep of light crosses it, then the card rises. It should feel like the moment a potter sets a finished piece down.

### C6. The shelf as a place

- A real shelf wall: wood with grain and a slightly worn front edge, a plaster or washi-paper back wall with soft falloff, a warm light from above casting each piece's shadow onto the wall behind it.
- Pieces stand upright on small wooden plate stands, drawn with a slight tilt and perspective squash so they read as standing, each with its seams catching light. Tea bowls sit rather than stand.
- The detail view presents the piece on a dark ground with the same lamp, large, with a soft reflection or shadow beneath.

### C7. Interface craft

- Replace text-only tool buttons with small original line icons plus labels where space allows (inline SVG, drawn in code, one consistent stroke weight): tab bar (table, brush, shelf), tools (brush, dots, stamp, wax, wheel), Hint, Tidy, turn left/right, sound, undo/redo.
- A calmer hierarchy: one primary action per screen in gold, everything else quiet. Consistent radii, spacing on a 4px grid, hairline dividers. Check every screen at 360x640 for crowding and fix by grouping secondary controls behind a single "More" sheet where needed (the paint studio is the main candidate).
- Screen changes cross-fade (150 ms). Cards and sheets rise and settle. No bounce, no overshoot. Reduced motion gets instant changes.
- The finish card, picture layouts and Requests list get the same care: the exported picture should look like a small exhibition label, with the piece lit as on the table, the name in the display face, a fine rule, the stats in small caps, and the seal placed like a real one.

### C8. Lift the artwork

- Re-render every ready design and every stamp at large size, look hard, and improve the weakest third until none looks crude next to the best. Brush marks should have dry-brush texture at stroke ends and slight pigment variation along their length; underglaze blue should pool darker at stroke starts.
- Painted strokes in the Studio get the same pigment treatment so the player's own work looks hand-painted, while staying deterministic from the stroke list.
- Photo pieces: the transfer-print treatments get a subtle halftone or brush-wash character so they read as glaze decoration rather than a pasted photo.

### Budget

- Idle stays near zero CPU. A 28-shard Master break must not get slower than it was at the end of v1.1; measure before and after and report both. Bake lighting and materials into cached sprites; nothing expensive per frame.
- File size is not a concern, but no embedded binary images: everything is drawn in code.

## Verification and deliverables

- Before/after contact sheets in `/home/claude/ktest/`: `v12-before-after.jpg` (same scenes in v1.1 and v1.2: whole piece, broken, a rotated shard close-up showing fixed light and edge thickness, lacquer seams, dusting, done, shelf, detail, paint studio, picture). Plus `v12-closeups.jpg` (large crops of glaze, a seam junction, a shard edge, the cloth, a shelf piece).
- Re-run the full interaction checks from PLAN and PLAN-2 after the visual work; rendering changes must not break snapping, dusting coverage, saves or codes.
- Check all four viewport sizes and reduced motion.
- Update `HANDOFF.md` with a v1.2 section (rendering pipeline: albedo/form split, lighting, sprite caches; what each visual system costs; known gaps).
- Final report to the planner: each Step 1 and C item as done, partly done or cut; frame-time numbers; what was verified how; known rough edges with locations; final line count; paths of the sheets.
