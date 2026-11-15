# KILN: Throw a Pot (HANDOFF)

## For Stephen: five minutes on the Pixel

(M6, kiln-v2) First: tap Handle on a leather hard pot, drag the three rings, try Loop and Ears, then glaze it and look at
the handle after firing. Zoom in while carving, then fire the bisque: the view should come back to the whole pot by
itself, and Fit appears only when you are zoomed. Glaze by picking a swatch and dragging up and down on the pot.

1. Cold start, Free throw: the walkthrough should carry the first pot from the wheel to the kiln opening (nine steps).
   Use two thumbs once (the VIEW pad and shaping at the same time).
2. Paint near the pot's edge: does the dab land under your finger?
3. Fire a celadon or crackle glaze in gas. Does the phone stay responsive while the kiln glows? At the opening, does
   it read as heat (white inside, orange belly, rim and handle cooling first) and do the pings sound right?
4. A glossy dark pot (tenmoku) on the turntable: is there a window in the glaze, a bright curved rectangle on the
   shoulder? (Changed blind after the last look; the first thing to judge.)
5. Halfway through a decoration, switch to another app for a minute and come back: is the pot still there? Kill the
   app and reopen it: does it offer "Your pot is still on the wheel"?
6. Keep a pot: is it on the shelf at once? Open it from the shelf and turn it.
7. Sound on first touch. Save a spin video and PLAY the file.
8. Menu, Detail: try 768 or 512 and see if the 1024 default felt slow (the console's `__kilnX.tier` and
   `__kilnX.fireLast` give numbers).

Studio app at `apps/kiln/` (branch `kiln`), built from Stephen's v0.7 prototype to `KILN_BUILD_PLAN.md` in the
lucid-winds repo. `node apps/kiln/test/check.mjs` per packet; `node apps/kiln/test/smoke.browser.mjs` per milestone.

## STATE

| Packet | Build | What the person gets | Checked |
|---|---|---|---|
| 1.1 | kiln-v1 | The same app as a studio app: works offline with its own fonts, canonical link, studio foot (hub, Privacy, Feedback), `privacy.html`, worker on the Saccade pattern sweeping only `kiln-` caches, page zoom allowed, 44 px buttons in the header, chips and zoom box | check.mjs green; one shot of the title screen |
| 1.2 | kiln-v1 | A phone call no longer destroys the pot: IndexedDB `kiln` store `wip` keeps the pot (JSON) and each touched texture layer (PNG Blob), saved at every stage change, 3 s after the last touch or slider, and when the page hides; a fired piece not yet kept is kept the same way. On boot the menu offers "Your pot is still on the wheel. Pick it up?" (Let it go asks twice). Also fixed: a negative frame time on the first frame blew the camera out to infinity, so the pot could be invisible for many seconds after load | check.mjs green; one browser run: carved at leather hard (1663 carved texels), reload, Pick it up, 1663 back; one shot of the card |
| 1.3 | kiln-v1 | A shelf of real pots: a kept piece stores its pot, fired colour (JPEG), bump and gloss (PNG) at 768 px and a 360 px thumb in IndexedDB `kiln` store `shelf`; the shelf opens any of them back on the turntable ("Turn it") where Save photo, Spin video, Enamel and luster, Break it and Mend with gold all work, and "Put it back" saves the changes. A pot in progress is saved first and comes back after. Old `kiln.shelf3` photos stay, marked "photo only". The shelf shows its size and the room left (`navigator.storage.estimate`), refuses below 8 MB free, and asks `navigator.storage.persist()` after the first kept piece. Menu gains "Back to your pot" | check.mjs green; one browser run: gas fired celadon and tenmoku jug kept, reload, opened from the shelf, same title back; one shot of it on the turntable |
| 1.4 | kiln-v1 | (builder) `test/smoke.browser.mjs` on puppeteer with WebGL (SwiftShader), every request off 127.0.0.1 blocked: the whole pipeline through `window.__kiln`, the 1.2 reload, keep, reload, back on the turntable and turned, board, notebook, foot, worker. It caught a real 1.2 bug: a save landing mid stroke kept only half the carving (every dab now marks its layer, and no save runs while a finger is down). The Python smoke and its shots are gone | M1 smoke green once (after the fix); 20 checks |
| 2.1 | kiln-v1 | A firing that never freezes the phone: `fire()` is now a generator (`fireGen`) that yields every 32 rows of the colour pass and of each Worley crackle, between noise splats and between effects; `fireStep` spends 12 ms a frame on it (40 ms once the glow is past half) while the kiln glows, and the door holds shut until the work is done. `fire()` still runs it in one go for tiles and tests | check.mjs green; M2 smoke green: sliced equals one shot pixel for pixel (hash 671de467), 40 slices, 2,168 ms of compute, longest slice 194 ms, where the one shot blocks 1,476 ms |
| 2.2 | kiln-v1 | It runs on a small phone: one quality tier sets the texture size for the session (1024, 768 or 512) from `navigator.deviceMemory` and a 50 ms canvas benchmark (one warm-up pass, best score this device has shown kept in `kiln.bench`), or Menu, Detail (auto, 1024, 768, 512; a change saves the pot and restarts). Every texel-sized effect is times `TS = TW/1024` (clay speck and grog, grooves, crackle cells and lines, specks, carbon, chun, oil spots, hare's fur, rutile, copper flash, ash runs, crystals, fly ash, drips, cracks, splash, noise cells); cracks remember the size they were made at. Pixel ratio capped at 1.5 on the 512 tier. Also, found by measuring: the canvas `blur()` filter in the noise field was one unbroken block of 4 to 8 s in software rendering, so it is now a sliced three pass box blur (a Gaussian stand in that also wraps round the pot) | check.mjs green; one shot of a gas fired celadon and tenmoku jug at 512 (crackle and stamps in proportion); one measuring run, numbers in OWED |
| 2.3 | kiln-v1 | It survives being backgrounded: `webglcontextlost` is prevented and holds drawing; `webglcontextrestored` builds a new PMREM environment, marks every texture (pot colour, bump, gloss, wheel, shadow) for upload, and redraws | check.mjs green; M2 smoke green: context lost, held, restored once, the pot's pixel opaque again |
| 2.4 | kiln-v1 | A cooler, longer lasting phone: the frame is drawn only while something moves (the wheel while throwing, a finger, the view pad, the kiln, a spin or video, the camera settling for 60 frames after any touch, a texture waiting); nothing is drawn behind a menu, and a fired pot on the turntable drifts for 30 s after the last touch, then rests. The hum and the roar go quiet when the view sleeps. The pot's three textures queue their uploads and send one per frame (a snapshot flushes them all first) | check.mjs green; M2 smoke green: 0 frames drawn, 90 skipped in 1.5 s behind the menu |
| 2.5 | kiln-v1 | Not built, by the plan's own rule: it was only for a low tier that still runs short, and the 512 tier holds 25 MiB of canvases at most (numbers in OWED). Rectangle undo stays a good idea if the Pixel shows memory trouble at 1024 | measured, not coded |
| 3.1 | kiln-v1 | Glazes that reflect a studio, not a box: RoomEnvironment is gone (and its vendored file). `buildStudio()` makes a room in code (a tall soft north window with glazing bars and sky glow on the left, a warm lamp under a shade back right with its spill, a pale ceiling bounce, dark walls and floorboards, three shelves of pots and a cupboard) and bakes it through PMREM; the same bake, blurred (0.45) and dim (0.6), is the background, so the wheel sits in a warm room. The firing glow is now a small gradient texture mixed from that dark room up to the kiln's heat (CSS backgrounds no longer show under an opaque scene). Rebuilt on context restore | check.mjs green; two looks (the first was nearly black: walls and background too dim, raised), tenmoku and matte white side by side |
| 3.2 | kiln-v1 | The kiln opening: a glaze firing ends hot and the door opens on a pot still glowing, orange to dull red to nothing over 3.2 s while its true colours come up under the heat, the room light warming back to normal and the glow behind the wheel fading into the studio. Crackle glazes (crackle 0.3 and up, and raku) ping as they cool: short high ticks at random, fading; the roar settles in a low falling breath. Raku: pulled at red heat (lifts), dropped into the bin (the wheel goes, the pot falls away), a puff of sixteen smoke sprites drifts across the view, it comes back up black and crackling with its pings, 4.4 s. Actions wait until it is done; the notebook line waits too. `prefers-reduced-motion`: a 0.8 s fade, no raku motion or smoke | check.mjs green; one shot 0.9 s into a gas opening; a raku opening run to its end for errors (none, pot back at y 0) |
| 4.4 | kiln-v1 | Loading the kiln: in the glaze stage, Ware board sets the glazed pot aside (IndexedDB store `ware`, DB version 2: the pot, its glaze choices, every layer, a thumb, and the side that faced the camera's left as its fire side); up to two wait. Load the kiln then lists the load in spots (nearest the fire, middle, back; tap to move a pot nearer). The spot scales the wood kiln's flashing and fly ash (x1.45 near, x0.6 far) and the reduction in gas and wood. The pot on the wheel fires with the full show; after it is kept, the rest of the load is fired behind an "The kiln is open" note and goes to the shelf with its spot in the description, notebook entries and all. No firing fee: the studio has never charged for a firing, so the load does not either (the plan's "one fee for the load" holds trivially) | check.mjs green; one run: a shino pot on the board, an ash pot on the wheel, wood, kept, both on the shelf, board empty; one shot of the load in the kiln picker |
| 6.6 | kiln-v2 | The handle seen (four shots at 390 by 800, /tmp/kiln-m6-1 to -4, every one opened, an exception to the one look law on Fable's word). The root cause of "not quite the same quality": the strap's triangles were wound backwards on the +x side, so every face was inside out and the app drew the strap's inner surface, which read as a wire with thin bright sheets at the joints (the "pale lump" was one of them, not the texture: its colour matched the wall to the unit, 186,159,132 against 185,158,131). Winding now follows the side. Then: thickness 8.5 % of the height (6 to 13 units, about a thumb on a mug), default reach 0.75 of the pot's radius so fingers fit, both ends run straight into the wall with the joint centre buried 0.7 of a thickness and a soft root swell instead of a wide flare (the wide flare lay on the curved wall as a blade), the thumb pad softened, rings hollow with a small dot so they no longer hide the handle. Raw glaze is a step closer to its fired colour (30 % toward chalk, was 45 %), so a dark swatch makes a dusky coat, not a pink one | check.mjs green; M6 smoke green; four shots in /tmp |
| 6.5 | kiln-v2 | A hint line that always says the next thing: at rest it is the one sentence for the tool in the hand, eight words or fewer (walkthrough step, tool tip, "Pick a glaze · drag the pot to dip", "Drag to turn · keep it when ready", "Wait for the kiln to open"), and any passing message returns to it after 2.6 s. Some 25 status sentences are gone (clay weight, Handle on, Undone, Splashed, Re-centred, On the shelf, Delivered, the notebook count, firing names, "Leather hard ·", "Bisqued ·" and the like); the clay's weight moved to the measurements corner. Orange buttons name the step verb first (Fire the bisque, Fire the enamels). Rows that scroll fade at the edge that has more. The walkthrough lines only name the next thing. Build tag and worker CACHE kiln-v2 (the first update to the live app) | check.mjs green; one shot at leather hard; M6 smoke green |
| M6 walk | kiln-v2 | The smoke now places a handle by tapping Handle with no drag, drags each ring, changes the style, removes it and undoes; zooms in at leather hard, sees Fit and uses it, zooms again and sees the next stage begin at fit; picks a glaze from the swatches and drags its dip line up the pot | M6 smoke green, 28 checks (keep 2.3 s under load) |
| 6.4 | kiln-v1 | Glazing you can work out by doing it: entering the stage the hint says "Pick a glaze, then drag on the pot to set the dip". The first view is only the swatches, the chosen glaze's one line, the pot and Load the kiln. Picking a glaze dunks the pot (half a second down and up, none under reduced motion) and it comes up coated to the line. Dragging up or down on the pot moves that dip line (sideways still turns it). A quiet chip row opens one control at a time: Second dip (the swatches switch to the second glaze, None included, and the drag moves its line), Tilt, Wax (wax the foot, paint wax), Brush, Splash, Inside; Ware board and Back sit at its end. Defaults fire well untouched: celadon at 82 %, the foot waxed. Also from 6.1's looks: the strap is fuller (6 % of the height) and the curve meets the wall at an angle at both ends instead of trailing in | check.mjs green; one shot after picking Tenmoku and dragging the line up (depth 0.82 to 0.51) |
| 6.3 | kiln-v1 | A camera that stays out of the way, every lettered cause: (a) fit frames the pot with handle, lid and spout inside the clear rectangle between the top strip (the result card when shown) and the controls at the bottom, with margins, measured every frame so a panel changing height re-fits; (b) every stage change and new pot eases back to fit; (c) the percentage is gone: a Fit button appears beside minus and plus only when the view is not at fit, and a double tap on empty space fits; (d) the banding wheel left the zoom cluster and is a labelled Spin button at the end of the tool row (leather, bisque, glaze, enamel; space still toggles it); (e) zoom limits by stage, 0.8 to 1.6 on the wheel, 0.6 to 1.2 in the kiln, 0.6 to 6 otherwise; (f) a second finger pinches only when both land within 120 ms or both land off the pot, and during a stroke it is ignored (a stroke begun within the 120 ms is undone); (g) on the wheel the VIEW pad tilts only; (h) the kiln no longer zooms the view out and back (it is scaled to the fitted view instead): no path changes the zoom except a hand, a stage change or Fit; (i) the VIEW pad rests at two thirds size until touched, and the bottom of the clear rectangle sits above it and the zoom cluster | check.mjs green; one shot of a fired jug at fit; numbers: zoomed to 1.96 at leather, Fit shown, Spin in the tool row; after Bisque fire the zoom was 1, at fit, Fit hidden |
| 6.2 | kiln-v1 | A handle you place by touching it: tapping Handle puts a handle on at once, placed for this pot (top joint at 82 % of the height, lower joint at 40 %, reach from the pot's width) with the pot turned to profile. Three 44 px rings sit on it: the top and bottom rings slide the joints along the wall, the belly ring pulls the handle out or in (sideways) and moves its fullest point up or down; drags are relative to where the finger lands, and the handle follows live as a light mesh, the full one on release. Chips: Strap, Loop, Twist, Ears change it in place; Remove takes it off; the undo chip covers every change. Dragging elsewhere on the pot turns it; a tap deletes nothing. Hint: "Drag the rings to shape the handle" | check.mjs green; one shot after a belly drag; a numeric run: 24 px right and 16 down moved the reach from 26 to 42 and the fullest point from 0.33 to 0.50 |
| 6.1 | kiln-v1 | A handle as good as the pot: the tube is gone. `strapGeo` sweeps a pulled strap along an ear curve (springs up and out, fullest at `peak`, about a third down, falls in): a flattened oval 2.2 times as wide as thick with a shallow thumb groove on the outer face, tapering to 0.72 at the bottom, flaring to about 1.55 of its width and 1.35 of its thickness over each last eighth, both ends carried on into the wall so the joint is clay sinking into clay, and a thumb pad at the lower joint. Loop (round), Twist (two strands) and Ears (two small straps) come from the same builder. It wears the pot's surface: its own colour, bump and gloss textures cut from the pot's wall at the handle's side row by row at the same height (clay, speckle, slip, raw glaze, the dip line with its tilt, fired colour, crackle, gloss), fine pulling lines in its bump, glaze lighter on its edges once fired, refreshed whenever the pot's textures are (at most once a frame), and it glows and cools early in the opening | check.mjs green; the two close shots named in the brief |
| M5 walk | kiln-v1 | The plan's last walk. It caught one more: restoring a pot cleared each layer before its picture had decoded, so for a moment (longer on a slow phone) the pot was blank and a check read no carving; layers now decode first, then swap | M5 smoke green, 26 checks |
| 5.5 | kiln-v1 | Its own face, rendered by the app itself with `tools/marketing.mjs`: icon 512, 192, maskable 512 and apple touch 180 (the jug half way through its glow, cut square from the 3D view), `marketing/thumb-512.png`, `marketing/og-1200x630.jpg` (the glowing jug, KILN, "Throw it, glaze it, fire it. Open the kiln.") and seven 1080 by 1920 store shots in `marketing/shots/` (the kiln opens, throwing, decorating, glazing, four kilns, the finished jug, the glaze notebook with tiles). The head now carries the card (summary_large_image) and the apple touch icon. Found by rendering them: the 3D view kept a stale aspect whenever the tool panel changed height between stages, so the pot drew stretched; a ResizeObserver on the view fixes it (the store shot now measures 0.716 canvas, client and camera alike) | check.mjs green; one look at all eleven files as one contact sheet, then a second look at the hero, card and icon after moving the hero to 2.2 s in and cropping round the whole pot; the final hero re-render after the aspect fix measured, not opened |
| 5.4 | kiln-v1 | What really happens: the notebook has three folding sections, Glazes (all 20), Kilns (4) and Techniques (16), each a two line note on the real chemistry or craft (copper green in oxidation and red in heavy reduction, iron in celadon, crazing, wax and the shelf, bisque, enamels and lusters and their temperatures, kintsugi with urushi). 15 px copy. The notes a potter should read first are listed below | check.mjs green; one shot of the Glazes section open |
| 5.3 | kiln-v1 | A first pot that cannot fail: the first pot (no firing yet, marked on the pot) is thrown on Relaxed whatever the setting, wobbles and warns but never slumps, fires within 3% of target, never cracks and never glues itself to the shelf. The walkthrough now has nine steps that carry it all the way: open, pull, shape, rib and cut it off, Bisque fire, Glaze it, Load the kiln, Fire (the button in the kiln picker pulses), and the opening; each step pulses the tool or button it names, checks run on a timer (the frame loop sleeps), the step survives a reload, and it ends "Your first pot. Now make anything" | check.mjs green; M5 smoke: the first pot walked from a cold start with the real buttons, steps 5, 6, 7 and the Fire pulse seen, walkthrough finished, not cracked, not glued |
| 5.2 | kiln-v1 | Access: every slip, underglaze, enamel and luster colour is a chip carrying its name (never colour alone), glaze swatches are real buttons with 12 px names, every visible control has a name (sliders take their label, icon buttons an aria-label, locked tools say so), a visible focus ring on everything focusable, Enter resets zoom. `prefers-reduced-motion` turns the wheel slower on screen and stops the camera drift on a fired pot (and, from 3.2, the opening is a short fade) | check.mjs green; one shot of the slip colours with the focus ring; 0 visible controls without a name |
| 5.1 | kiln-v1 | Tablet, desktop and landscape: from 700 px wide the page becomes a grid, the pot on the left and a 340 px side panel on the right holding the hint, the tools (four across, wrapping) and every option and action. Keyboard: Z or Ctrl Z undoes (throwing or decorating), 1 to 9 pick the tools in order, space spins the banding wheel; keys are ignored while typing or with a menu open. Mouse already worked (drag, wheel zoom) | check.mjs green; one shot at 1180 by 760: key 2 picked Trim, space spun the wheel, no overflow |
| 5.0b | kiln-v1 | The window: the north window is now a big bright rectangle (7 by 5.4 room units, glass at 11, a sky glow round it, a cross of mullions and a frame) high on the left wall, toward the camera side, aimed by the reflection direction from a pot's shoulder at the default view; PMREM blur cut from 0.035 to 0.02 so its edges and cross survive. The warm lamp stays as the small second highlight | check.mjs green; one look at a gas fired tenmoku jar: with the first (3 by 3.7) window the only highlight was still a small streak on the right shoulder, so the window was made more than twice as wide (not re-shot) |
| 5.0a | kiln-v1 | The heat reads as heat: the opening (4.5 s) no longer paints the pot orange. A shader patch on the pot, handle, lid and spout gives per fragment black body emission (white yellow, orange, cherry, dull red, gone) from a temperature set by v and a per mesh lag: the inside hottest and brightest, the belly holding heat, the rim and the handle cooling first, a slow shimmer; the glaze sits dark and wet (roughness near 0.06) under the glow and comes up as each part cools. The room lights, environment and background drop to 15% and return as it cools; a soft additive halo behind the pot fades with the belly; the kiln model's inside takes the same colour as it steps away. Raku starts from the same glow and dies in the bin. Achievement toasts wait until the door has opened | check.mjs green; one look 1.5 s in (a first run failed to compile the shader, its shot not opened) |
| M4 walk | kiln-v1 | The smoke now also checks a regular on the board and a test tile filling the notebook. It caught a real race: a pot kept while its own background save was still encoding could be written back after the clear, so the next start offered a pot that was already on the shelf (fixed: the save writes nothing once the pot is kept, and the clear waits for it) | M4 smoke green, 26 checks (keep on the shelf in 1.1 s, a tile in 1.3 s) |
| 4.3 | kiln-v1 | Regulars: twelve people (from the CLIENTS seed) with three orders each that get harder (the third narrows the size bands by 15% a side and pays 30% more), a line in their own voice on each card, a thank you note when the third is accepted (score 60 and up), and one thing only they give: six stamps drawn for it (café teapot, koi, wren, ginkgo, pine, knot), four glazes never sold in Supplies (Kaki, Nuka, Peach Bloom, Ice Celadon, each with real kiln behaviour in `kilnColor` where it differs) and two clays (Speckled buff, Wild clay). One regular's next order is on the board at a time, the next person arriving every two pots made. Gift glazes widen the notebook to 20 rows | check.mjs green; economy unchanged (gifts are left out of it); one shot of a thank you note |
| 4.2 | kiln-v1 | Test tiles: a tile bench at the top of the notebook (glaze, an optional glaze over it, kiln, reduction) fires a small L tile through the real `fireGen` (sliced, about 2.8 s here at 1024) on a stand-in pot with two combed lines, dipped 92% with the second glaze over the top half and a bare foot, and its fired texture, upright and clipped to an L, fills that cell (and the overlap's) in the notebook. 6 coins a tile; the first tile in a cell pays 4 back. The notebook says how much is filled (n of 64, percent, tiles, overlaps). The pot on the wheel, its layers, glaze choices and save are put back exactly after | check.mjs green; one shot of the notebook after two tiles |
| 4.1 | kiln-v1 | An economy that was tuned, not guessed: `test/economy.mjs` reads the app's own tables out of index.html and plays 400 seeded careers per wheel (greedy player: best order it can meet, buys the cheapest thing it can afford, never sells). Tuned with one `ECON` table in the page: every order pays 0.41 of its old figure, every price is (old + 50), new studios start with 20 coins (was 40), the kept piece sells for 2 + score x 0.08 (was 5 + score x 0.3, which made selling a delivered pot worth as much as the order). `DIFF` pay multipliers unchanged: Master pays more and scores lower, and the three wheels land within two pots of each other. Old saves get their board redrawn once at the new pay | check.mjs green; the tables below |
| 3.3 | kiln-v1 | Kilns you can see: four Meshy models (electric, gas, anagama mouth with its wood stack, raku bin with tongs), decimated in Blender to 2,200 triangles and one 512 JPEG texture each (221 to 248 KB), in `models/`, loaded lazily with the vendored GLTFLoader (r160, byte for byte from the package, plus BufferGeometryUtils). The kiln cards show each model rendered once by the app (drawn line icons until then); a firing shows the kiln itself glowing faintly with the heat (bisque and enamel in the electric, raku in the gas) with the pot inside, and the opening steps the kiln back and fades it as the pot appears; the raku bin stands where the pot drops. A model that fails to load becomes a drawn kiln built from primitives. 150 of the 400 credits: four models, and the electric made twice (the first was a brick pressure cooker with a white disc on the front, left out); ledger and raw files in `/home/codespace/lw-drafts/kiln-meshy/` | check.mjs green; M3 smoke green (25 checks, keep on the shelf in 2.8 s under load); models looked at once (Meshy's four renders, then the second electric); one shot of the kiln picker; a wood firing run: kiln shown, gone after the opening, pot back |
| 3.0 | kiln-v1 | The pot is never covered: the result card is a slim strip (name and score, a chevron) that opens on a tap, so the whole pot and its rim are in view and a drag anywhere on it turns it. No emoji anywhere: one inline SVG set in currentColor (coin, star, lock, undo, repeat, camera, film, banding wheel, check, trophy, wide, tall), and check.mjs now fails on any emoji or symbol glyph. Keep is instant: the thumb is cut from the frame on screen, the three textures are copied and encoded behind the next pot; a piece the app closed on before its encodes landed says so and stays a photo. Result buttons shortened (New pot, Enamel) so the row fits | check.mjs green; one shot of the result; on the shelf in 1.5 s here (was 7.4 s), encodes done 2.8 s later |

## Seen, not fixed

- 1.1 shot (title): the foot was cut off below the fold (fixed: shorter pipeline note, tighter top, not re-shot); a
  vibrate console error at boot (fixed: `buzz` waits for a first tap); `og:image` is the placeholder icon until 5.5.
- 1.2 shot (the card): two orange buttons competed (fixed: Studio goes plain while the card is up); one tap on Let it
  go lost the pot (fixed: it asks twice); the card shows no picture of the pot, and with it the menu runs past the
  fold on a 800 px phone (not fixed).
- 6.6 final shots: (1) mug at leather hard: the strap has body, the ear is open enough for fingers, the hollow rings sit
  on it without hiding it; (2) upper joint: a short rounded root lying into the wall, no beak and no gap, a faint seam
  where it meets; (3) lower joint: a smooth tapered root into the wall, lighter than the wall only where it faces the
  key light; (4) fired tenmoku over celadon: the handle takes the dark band above the line and celadon below, has the
  wall's gloss, and sits on the pot. Not fixed: there is no true fillet between strap and wall, so a hard light still
  draws a thin seam at the joints.
- 6.5 shot (leather hard): the hint reads "Drag to turn it · the pad tilts", useful but it is the Turn tool's line, not
  the next step of the pot; the fit framed the pot too tight to the sides (margin raised from 1.12 to 1.2, not re-shot);
  the fade on the tool row is faint at the "Teapot spout" end.
- 6.4 shot (glazing, first view): the panel is lean now and the pot has most of the phone; the raw tenmoku coat reads as
  a pale grey mauve, so you cannot tell which glaze is on until it is fired (a raw glaze is chalky, but its swatch colour
  could show through more); the lower joint of the handle shows a pale lump where the thumb pad catches the bare foot
  colour; the chip row is cut at "Ins" with no fade (6.5).
- 6.3 shot (fired jug at fit): framed in the clear space with the strip above and the small controls in the corners;
  the handle still reads slim at this distance and its lower end leaves the wall as a thin tail; the hint line still says
  "New in your notebook" (a status, 6.5's job).
- 6.2 shot (rings after a belly drag): the first version mapped the finger's absolute position, so a small drag sent
  the handle to its limits (out 70, fullest at the very top) and it read as a bracket (fixed: relative drags, measured
  after, not re-shot); with a short handle the top and belly rings nearly touch; the strap still reads slim from the
  front at 100 %.
- 6.1 close shots: (bisqued, upper joint) the speckle and throwing tone carry onto the handle, but its end stood out of
  the wall as a thin open lip like a beak; (fired, glaze line) the tenmoku over celadon does change on the handle near the
  wall's line, but the strap read as a thin wire and the lower end feathered to a point. Fixed after the looks, not
  re-shot: both ends now run on into the wall, the flare is fuller, and the strap is thicker (5 % of the height, 4.5 to
  9.5 units). The Ears take the wall at the handle side only, so the far ear does not see a tilted dip line exactly.
- 5.5 sheet: the first hero, frozen 1.3 s in, was a blown out white column and the icons cut the pot in half (fixed:
  2.2 s in, crop from the pot's own bounds; the second look reads as a hot pot, dark wet tenmoku shoulder, orange
  belly, glowing mouth); the hero pot drew stretched (the stale aspect bug, fixed); the jug's handle has cooled dark and
  is lost against the dim room in the glow shots, so it reads as a jar.
- 5.4 shot (Glazes notes): reads well, but each note is a dense paragraph and the notes for the same glaze in the
  glaze picker (GLAZE_INFO, gameplay hints) and here (chemistry) now say related things in two voices; the Ash note
  says ash melts clay and silica "on its own", which is loose.
- 5.3 shot (glazing, step 7 of 9): Load the kiln pulses and the pill reads 7/9; the glazing panel is tall enough that
  the pot gets about half the phone; the last glaze swatch is cut at the edge (the row scrolls); Depth and Tilt crowd.
- 5.2 shot (slip colours, keyboard focus): the named chips scroll, so only three of six slips and no size slider fit
  at 390 px; a black dot on a dark chip vanished (fixed: a faint ring round every dot); the stale walkthrough pill
  again (5.3).
- 5.1 shot (desktop, leather hard): the walkthrough pill still read 1/4 after the walkthrough had ended (the step
  check runs in the frame loop, which now sleeps when nothing moves; fixed in 5.3); the VIEW label was cut off at the
  bottom edge (fixed: the pad sits higher on wide screens); the side panel leaves a tall empty space under the
  actions, which a description of the tool could fill.
- 5.0b shot (tenmoku jar, default view): the highlight was a small bright streak on the right shoulder, not a window;
  my reading is that the window subtended too small an angle (and its reflection may land mirrored, on the right):
  enlarged, not re-shot, so the first thing to check on the Pixel is whether a glossy pot now carries a window. The
  throwing rings read well under the gloss; the room behind is a warm, plain brown.
- 5.0a shot (1.5 s into the opening): it reads as a hot pot now (white inside, yellow belly, orange rim, the handle
  already red), but the belly was blown out to near white with no surface detail (emission cut by a third, not
  re-shot); the halo barely showed (doubled, not re-shot); the "First firing" toast sat on the moment (fixed: toasts
  wait for the opening).
- 4.4 shot (the load in the kiln picker): the load list sits below four tall kiln cards and the reduction row, out of
  sight on a phone until it scrolls; the pot on the wheel had no name beside the others (fixed: its glazes and form);
  the spot labels are small grey text inside the chips. The kiln thumbnails were bigger after 3.3's camera change.
- 4.3 shot (Marta's note): the heading read "From Marta from the farmhouse café" and the gift line repeated the whole
  name (fixed: short names, "A note from Marta", "Only Marta gives this one"); the note sat at the top of an empty
  screen (fixed: centred, not re-shot). The new stamps were drawn in code and never looked at on a pot.
- 4.2 shot (notebook, two tiles): the tiles sat on black squares (JPEG has no clear, fixed: the cell colour behind);
  at 42 px a tile is small and the gas one reads mostly as dark tenmoku; the bench pushes the grid down a whole
  screen, so a phone sees the bench first and the grid only after scrolling.
- 3.3 shot (kiln picker): the models sat small in their 76 px frames (camera pulled in afterwards, not re-shot); in
  the app's light the electric and wood read darker and dirtier than Meshy's own renders; the second electric is a
  round front loader on a stand, credible but not the top loader the plan named. Wood reads as a brick fireplace
  more than an anagama mouth. The kiln during the firing was checked by state, not by eye.
- 3.2 shot (0.9 s into a gas opening): the glow washes the whole jug one even peach, so it reads as lit plastic more
  than heat (a hotter rim and thin edges would sell it; not done); the pot glows on the banding wheel, not in a kiln
  (3.3's job); the hint bar said "New in your notebook" over the moment and the empty action row looked broken (fixed:
  the notebook line waits, the bar says "Opening the kiln" meanwhile).
- 3.1 shots (tenmoku beside matte white): first look nearly black (fixed by brightening the room, second look warm);
  in the second the window still does not read as a window on the tenmoku, the lamp gives the clearest highlight
  (window moved nearer the camera side afterwards, not re-shot); the shelves blur to a plain warm brown, which is felt
  rather than seen, as asked, but nobody would name them; the wheel head reads flat grey against the room.
- 3.0 shot (result, the strip): the pot sits low with empty space under the strip (the camera fit still allows for the
  old card); Throw another and Enamel and luster wrapped to two lines (fixed: New pot, Enamel); the strip's only sign
  that it opens is a small chevron.
- 2.2 shot (512 tier, fired jug): with Enamel and Break it unlocked the result row holds four buttons and two of them
  wrap to two lines at 390 px; the result card still covers the rim; 512 texels read a little soft on the crackle,
  which is the trade.
- 1.3 shot (a shelf pot back on the turntable): the result card covers the rim and the top third of the view, and a
  drag that starts on it turns nothing (not fixed: needs the card to fold, a 5.1 or 3.2 job); the camera emoji and
  film emoji on Save photo and Spin video draw as empty boxes in this box's Chrome (no emoji font; phones have one);
  the inside of the jug is never seen at this tilt (fine for a jug, a bowl gets the higher tilt).

## BLOCKED

(none)

## The economy, before and after (test/economy.mjs, median of 400 careers; pots until each thing is owned)

| Wheel | First buy | Raku kiln | Wood kiln | All glazes | Everything | Buys by pot 15 | Pots per new thing (1 to 15) |
|---|---|---|---|---|---|---|---|
| Relaxed, before | 1 | 13 | 16 | 15 | 16 | 23 | 0.7 |
| Normal, before | 1 | 14 | 17 | 16 | 17 | 22 | 0.7 |
| Master, before | 1 | 13 | 18 | 16 | 18 | 22 | 0.7 |
| Relaxed, after | 2 | 46 | 58 | 54 | 58 | 7 | 2.1 |
| Normal, after | 2 | 48 | 61 | 57 | 61 | 7 | 2.1 |
| Master, after | 2 | 47 | 59 | 55 | 59 | 7 | 2.1 |

Targets (Normal): first purchase after pot 2 (met), something new every 2 to 3 pots for the first 15 (2.1, the
fast edge), everything near pot 60 (61). Scores assumed: Relaxed 86, Normal 79, Master 72 (spread 6 to 10), 22 off
for an order the studio cannot fully meet. The daily special (1.5x) and selling are left out, so a player who sells
or takes every special gets there a little sooner.

## For a potter to read (5.4, least sure first)

1. Kaki: that bone ash is a common helper for the red iron crystals (it is in some recipes; how common?).
2. Shino carbon trap: the soda ash mechanism and "early in the firing" wording.
3. Rutile: whether to mention the blue (titanium in reduction or cobalt in the base) or leave it at streaks.
4. Chun purple splashes as brushed copper (true of many, not of every historical jun).
5. Oil spot: iron giving off oxygen as bubbles that burst; widely told, worth a check.
6. Enamel 750 to 850 °C and luster 700 to 750 °C: typical ranges; a potter may give others.
7. Gas: "for part of the firing" and cone 10 at about 1285 °C (Orton large cone, 60 °C an hour).
8. Ash: "melts clay and silica into glass on its own" is loose; ash alone melts poorly at stoneware heat without clay.
9. Peach bloom dated to Kangxi: correct for the famous wares; earlier copper reds exist.

## OWED

- Firing compute on this box (2 shared cores, SwiftShader, other builders running), gas, celadon over tenmoku with
  crackle: before the box blur, 512 tier 12.3 s of compute with one 8.0 s block, 1024 tier 9.5 s with a 4.1 s block
  (both the canvas blur filter). After: 512 tier 579 ms in 12 slices, longest step 105 ms; 1024 tier 2,162 ms in 39
  slices, longest step 196 ms (split once more after this measure, not re-measured). The benchmark read 1 on a cold
  first boot before the warm-up pass, 30 to 62 after; thresholds (12 and up 1024, 5 and up 768) are guesses until the
  Pixel and a cheap phone report theirs. Read them in the console: `__kilnX.tier`, `__kilnX.fireLast`.
- Canvas memory (2.5's question), counted not guessed: 13 canvases live for the session (9 layers, colour and gloss
  out, tint, raw glaze) plus 2 for a fired result and up to 10 undo copies (5 steps, at most 2 layers each), 25 at
  most; a firing adds about 12 short lived ones. At 4 bytes a texel: 1024 tier 4 MiB each, 100 MiB worst case plus
  48 MiB while firing; 768 tier 56 MiB plus 27; 512 tier 25 MiB plus 12. The 512 tier does not run short, so 2.5's
  rectangle undo was not built.

- Bytes per kept pot, measured 15 Nov on the gas fired celadon and tenmoku jug: 192,807 in all (thumb 14,538, colour
  JPEG 136,915, bump PNG 18,255, gloss PNG 23,099). A heavily carved or crackled pot will be larger; the shelf shows
  its real total. Keeping took 7.4 s in software WebGL here (snapshot plus three encodes); measure on the Pixel.

- Saving one 1024 layer as PNG took 481 ms in software WebGL here (one stroke, one layer); a stage change after heavy
  decoration writes several. It runs off the input path (after 3 s idle), but measure it on the Pixel.

- Body copy at 15 px is applied to overlays (notes, order cards, supplies). Tool labels, the hint bar and the result
  card are still 10 to 12 px; that is 5.2's pass, not done here.

## The prototype's own handoff (v0.7, as dropped)

**Status:** v0.7 (final prototype pass before Codespace finish work). Single-file HTML. Three.js 0.160 is loaded from jsdelivr via an importmap (plus RoomEnvironment for reflections). Otherwise no build and no API calls.
**Live:** https://claude.ai/artifact/Gqbnhu2QyenfmW8itP8Gr6
Tested headless (Chrome + SwiftShader WebGL) through the full pipeline at 390×800.

## Rendering
- **Custom lathe mesh** with fixed topology: `M = 2N+3` profile points × 129 segments (outer wall → rim → inner wall → floor). Positions are updated in place each change, normals recomputed and the seam averaged.
- **UV layout shared by every texture layer**: u = angle; v 0 to 0.70 outer wall (bottom→top), 0.70 to 0.72 rim, 0.72 to 1.0 inner wall (top→floor).
- **Material**: MeshStandardMaterial with `map` (colour), `bumpMap` (carving, stamps, throwing rings, slip trail), and one packed canvas used as both `roughnessMap` (G) and `metalnessMap` (B). Env reflections come from RoomEnvironment PMREM.
- Handles are TubeGeometry strap handles in the pot's local space, colour-matched to the glaze at their height.
- Camera: fit-to-pot, pinch / scroll / +− zoom (0.6 to 8×), two-finger pan, and drag on empty space to turn and tilt. **Banding wheel** toggle (⟳) spins the pot while you hold a brush still, for perfect rings.
- Painting: raycast → UV → elliptical dab, corrected for texel density (TW/(2πr) horizontally) and wrapped across the u seam.

## Pipeline
1. **Wedge**: Stoneware / Porcelain / Terracotta / Black stoneware, 1 to 4 lb.
2. **Throw**: Shape, Open, Pull, Rib, using right-silhouette projection. Volume is conserved. Wobble leads to a slump.
3. **Leather hard**: Turn, Trim, Foot, Handle, Groove (full ring), Carve (freehand), Stamp (8 designs), Mark (maker's chop with initials), Slip (brush or Dip in slip, 6 colours), **Sgraffito**, **Slip trail** (raised), **Mishima inlay**.
4. **Bisque fire**, then **Underglaze** painting (8 colours), **Wax resist**, Sponge.
5. **Glaze**: Dip 1 and Dip 2 with depths, overlaps make a third colour, Brush glaze, Splash, Wax foot, Inside liner (glaze 1 / glaze 2 / bare).
6. **Kiln** (choose one):
   - **Electric**: oxidation. Copper turns green, celadon goes pale.
   - **Gas cone 10 reduction**: shino carbon trap.
   - **Wood anagama**: flashing on the fire side, plus fly-ash green glass runs.
   - **Raku**: black Worley crackle, smoked bare clay, iridescent copper flashes, high crack risk.
7. **Firing compute** (`fire()`): per-pixel pass over 1024². Glaze thickness comes from dips/brush/wax and pools in recesses or thins on raised areas (via bump). Opacity lets underglaze and slip show through clear and translucent glazes; there's break colour at thin spots and pool colour in thick ones. Then FX layers are masked to each glaze: Worley crackle, crystalline rosettes/fans, oil-spot (metallic), hare's fur, rutile wisps, chun splashes, carbon trap, ash runs, speckle, drips. Kiln-shelf gluing and random cracks happen here too.
8. **Result**: drag to turn. Score card. **Enamel & luster** (8 enamels; gold / rose gold / platinum / pearl) → low enamel firing. **Break it** → **Mend with gold** (kintsugi gold seams, metallic).
- **Studio**: 19 order templates, some with technique or kiln requirements (sgraffito mug, raku chawan, crystalline vase, gold-rimmed espresso cup, kintsugi chawan, wood-fired jar, blue-and-white plate, enamelled vase…). Supplies sells technique kits, kilns, steadier burners, 12 extra glazes and 3 extra clays. Save key: `kiln.save3`.
- **Shelf**: rendered JPEG snapshots (`kiln.shelf3`), up to 36.

## v0.4 to v0.5 additions
- **Forgiving wheel**: difficulty Relaxed (default) / Normal / Master (`DIFF` table: wobble gain, threshold, decay, grace period, auto-assist; pay multiplier). Strain must stay over the threshold for the grace period before a slump, and there's a warning first. `assist()` eases shaping and pulling as the wobble rises. **Undo** (snapshot per gesture, also reverses a slump) and **Re-centre**. Pull sensitivity was lowered.
- On-screen guides: a finger contact ring and a line to the wall; target width and height bands for studio orders.
- **Alterations** (non-axisymmetric via `modR`/`spoutLift` in the geometry builder): oval, wire facets (5 to 16), flutes (8 to 32), a pulled pouring lip spout.
- **Handle styles**: strap / loop / twisted (double tube) / lug ears.
- **Lid** (flat / dome / pagoda, LatheGeometry with a knob) and **teapot spout** (tapered tube on a Bézier curve). Handle + lid + teapot spout = `teapot`. Extras are colour-matched to the fired texture.
- **Tilted dips** (per-column glaze edge arrays E1/E2), **reduction strength** light/medium/heavy for gas and wood.
- **Glaze notebook** (glaze × kiln grid of swatches, overlaps, effects) and 22 achievements, with a toast. Saved in `save.notes` / `save.ach`.
- First-pot walkthrough, glaze descriptions, piece naming, **Save photo** (1080px captioned JPEG via the downloads capability, now declared).
- New orders: faceted vase, oval baker, cream pitcher with spout, fluted fruit bowl, tilted-dip gallery vase, teapot (170◎), lidded jar.

## v0.6
- **View pad** (bottom-left, labelled VIEW): a joystick-style thumb pad with its own pointer events, so it works while another finger throws, trims or paints. Up/down tilts the camera; sideways turns the pot (decorating) or zooms (throwing). Double-tap resets. The silhouette mapping still works at any tilt.
- **Hint bar**: one 24px line between the scene and the tools. All messages go there (`say()`); nothing overlays the pot. Tips were rewritten to about 6 words.
- **Walkthrough**: a step pill (1/4…4/4) plus a pulsing highlight on the tool to tap next.

## v0.7
- **Repeat (symmetry) painting**: `brush.sym` = 1/2/3/4/6/8/12. Every brush dab and stamp is repeated at equal angles round the pot (`x + k·TW/sym`).
- **Decoration undo** (`decoSnap` / `decoUndo`): before each stroke, stamp, groove, slip dip or splash, only the layers that tool touches are copied (5 steps deep, canvases pooled). ↶ chip in the options row.
- **Daily special order** (`dailyOrder`, date-seeded, pays 1.5×, `save.dailyDone`). **Sell from the shelf** (price from the piece's score). 5 more stamps.
- **Spin video**: 5-second turntable recorded with `canvas.captureStream` + MediaRecorder (webm, or mp4 where that's what the browser offers) → downloads capability → Web Share → `<a download>`.
- **Loading safety**: a clear message if WebGL is unavailable, and a 12-second message if the 3D engine never loads.

## Finish-development checklist (for the Codespace team)
These are the things the prototype has NOT had, in rough priority order:
1. **Real-device touch QA.** Everything was tested in headless Chrome with software WebGL and simulated touches. Check on iOS Safari and Android Chrome: two-thumb View pad + sculpting, pinch zoom, painting accuracy near the silhouette edge, audio unlock on first touch.
2. **Performance on phones.** `fire()` runs a per-pixel pass over 1024² plus noise fields and Worley crackle on the main thread (about 0.2 s on a desktop, expect 0.5 to 1.5 s on phones). Move it to a Worker with OffscreenCanvas, or show the kiln animation first and compute in slices.
3. **Memory.** About 12 canvases at 1024² plus up to 10 undo copies. Make `TW/TH` depend on `navigator.deviceMemory` (768 or 512 on low-end). Note that several FX sizes (crackle cell, drips, crystals) are in texture pixels and need scaling with it.
4. **Persistence.** A pot in progress is lost on reload (only the shelf, save state and notebook persist). Consider IndexedDB for the layer canvases.
5. **Code structure.** It's one 1,500-line module by design (matches the studio's single-file PWAs). If you split it: constants/data, geometry, painting, firing, studio/economy, UI.
6. **Balance.** Order pay, shop prices, sell prices and difficulty numbers (`DIFF`) are first guesses and haven't been play-balanced.
7. **Accessibility & copy.** Buttons have text labels, but there's no screen-reader pass, and no reduced-motion option for the wheel spin.
8. **Icons.** The icons in `/icons` are generated placeholders.

## Known limits / next
- `fire()` blocks for roughly 0.3 to 1s on phones (noise fields + Worley). Could move to a Worker with OffscreenCanvas.
- Texture layers are 1024² × ~12 canvases (~50 MB). Drop to 768 on low-memory devices.
- Next: lids and teapot spouts, kiln-loading puzzle (hot spots), glaze test tiles and a recipe book, share card export via the downloads capability, sound for raku hiss.

Debug: `window.__kiln` (pot, glazeSel, setStage, setTool, setKiln, fire, brush, cam…). `window.__kilnSpeed` speeds up firing animations.
