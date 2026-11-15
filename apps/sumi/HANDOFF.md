# SUMI in the Sky Wolf Studio, build notes (from 15 Nov 2026)

Plan: SUMI_BUILD_PLAN.md (lucid-winds repo). Branch `sumi` of SWS-apps, folder `apps/sumi/`. Not on the hub, not deployed.
Checks: `node apps/sumi/test/check.mjs` per packet (seconds, no browser).


## For Stephen: five minutes on the Pixel

1. Two thumbs at once: zoom in, hold a drop with one thumb and pan with the VIEW pad with the other.
2. Pinch zoom on the tray, then pinch the page outside it (the page zooms, the tray keeps its gestures).
3. Tray > 6 fold symmetry, Patterns > Nonpareil, then drag the Comb across: does your finger stay ahead of the ink? (This decides the Worker, 2.6.)
4. Sound on first touch; Tray > Sound off and Haptics off, reload, they stay off.
5. Lay paper, Save tab, Print size, Save / Share to Photos: open it and zoom into an edge (clean curves, not corners). Then SVG once.
6. Patterns > Timelapse on a print, save it and PLAY the file.
7. Seal your name in Japanese and Korean; does the spelling look right to you? (review/names.csv is for a native reader.)
8. Patterns > Lessons > Chevron: trace two lines, Finish the row, lay paper.
9. Put the phone to sleep mid tray and come back: the ink is still there.
10. Airplane mode, reload: everything works, seals included.
An iPhone has never touched this (Safari's recorder writes mp4): any friend with one, the same list.

## STATE

| Packet | Build | What the person gets |
|---|---|---|
| 1.1 | sumi-v1 | The same app as a studio app: canonical address, the studio foot (hub, Privacy, Feedback) on the first card and in Tray, privacy.html, a worker on the Saccade pattern that only sweeps sumi- caches, page zoom allowed (the tray keeps its own gestures), 44 px hit areas, no Google Fonts call, no chat-only save path. |
| 1.2 | sumi-v1 | Seals and type with no signal: all twelve faces ship in fonts/ as woff2 with their OFL texts (src/fonts.py builds them from the app's own tables: all kana, 281 kanji, 1,134 hangul of which 1,050 are every syllable toHangul can compose). UI faces 146.9 KB, precached; script faces 893 KB, loaded on first use and kept by the worker; all faces 1,040 KB. The carved seal now cuts in Noto Serif JP bold (Yuji Syuku stays for the brush); shape chips say Square, Round, Oval. |
| 1.3 | sumi-v1 | A phone call no longer wipes the tray, and prints are kept properly: IndexedDB `sumi` with `prints` (full JPEG Blob, 700 px thumb, name, title, finish, paper, the op log with its shape, size and palette) and `tray` (one record: every drop's points in one Float32Array with offsets and colours, the op log, tool, symmetry and ink). The tray saves 2 s after the last touch and when the page hides, and comes back on boot (checked once: a Battal tray of 147 drops was back after a reload). The 16 old localStorage prints move over once and the key is dropped (checked once: 16 of 16). The cap of 16 is gone; the gallery shows a storage reading instead. Storage persistence is asked for after the first kept print. Signing updates the kept print. |
| 1.4 | sumi-v1 | Nobody misses a tool: the tool row shows five and a half tools so the half one peeks at the edge, and fades at whichever edge has more; on phones 860 px tall or more the tools sit in two rows with nothing hidden. The VIEW pad steps off the art at 100% (there is nothing to pan) and comes back on the first zoom with the hint "Hold VIEW and slide to pan". The hint bar, pattern notes and small notes are 15 px. |
| 1.5 | sumi-v1 | (builder) `node apps/sumi/test/smoke.browser.mjs` on puppeteer at 390 x 800: 16 old prints moved over, Nonpareil worked live (391 drops, 35,420 points), 6 fold gilt drops by hand (18), undo and redo, a print kept, gold frame, the Stephen seal read and carved, signed, 17 in the gallery, a Battal tray of 124 drops and 13,277 points back after a reload, the foot, canonical, zoom, the worker, no overflow, zero requests off the origin, zero page errors. 16 of 16 green on its one run (14.7 s). The Python smoke and its six prototype shots are deleted. M1 done. |
| 2.1 | sumi-v1 | (builder) `node apps/sumi/test/perf.browser.mjs <label> [baseline-ink.png]`: 4x CPU throttle over CDP, the MATH timed apart from the PAINT per frame by a switch in the app (`__sumi.PERF`, off unless the probe turns it on). Measured once, table below. |
| 2.2 | sumi-v1 | Ink the tool cannot reach is skipped: every drop keeps a bounding box, refreshed by every op that moves it. A tine skips a drop whose box lies wholly beyond `c*14` along the stroke (and across it, for a single tine; a comb's bar spans the tray); a vortex skips boxes wholly past the radius where the turn falls under 1e-4; when zoomed, paint skips drops outside the view. Exact: the skipped points were never moved before either. (Measured with 2.3 to 2.5, below.) |
| 2.3 | sumi-v1 | The point creep stops: `refine()` also removes points. A point closer to the last kept one than a third of the segment length, on a flat corner (cross product under a tenth of the edge lengths, so under about 6 degrees), is dropped; a drop never goes under 12 points. One pass into a reused scratch buffer, copied back into the drop's own array in place. |
| 2.4 | sumi-v1 | Typed points: each drop's points are a Float32Array with spare room (`d.pts`, `d.n` numbers in use), grown by a quarter when refine needs more; refine's scratch buffer is a reused Float32Array; undo snapshots copy with `slice(0, n)`, so undo memory halves (8 bytes a number became 4). |
| 2.5 | sumi-v1 | A governor instead of the fixed point cap: the math is timed every frame and `segK` (the multiplier on refine's segment length, 1 to 8) rises when a frame's math runs over 10 ms and eases back toward 1 when it is under 4 ms; coarser segments also loosen what counts as a flat corner (up to about 14 degrees), so the tray sheds points. Patterns are time sliced already and the governor leaves their frames alone. A 200,000 point ceiling stops new points as a last guard. |
| M2 end | sumi-v1 | (builder) The smoke walk after 2.2 to 2.5: 16 of 16 green on its one run (Nonpareil 391 drops, 35,150 points; the reloaded tray 124 drops, 13,185 points back exactly from the Float32 save). M2 stops here; 2.6 is under OWED. |
| 3.0 | sumi-v1 | The tray is clear and round. A new drop starts at about 3 units between points (48 to 720 points, was 24 to 360), and any push that stretches an edge past two segments refines that drop at once, so rings stay circles (the seed now shows 720 points of clean rings where it showed facets). The governor's floor: segK stops at 1.6 (8 unit segments at 100%) and flat corners at about 9 degrees; past that it skips a frame of stroke or swirl math (the next move carries the whole path) instead of drawing corners. At 100% the zoom box leaves the art like the VIEW pad; symmetry and a + sit at either end of the hint line. Undo and redo moved to the action row, so the header (Tray, Patterns, Prints, sound) fits at 390 px. |
| 3.1 | sumi-v1 | A print sharp enough for paper. A print now carries its ink (the drops as they lay, packed into the kept record) and its marks (signatures and seals as PNG blobs), so Save can pull it again at Screen (1100), Print (3300, 11 in at 300 dpi) or Largest (the finished sheet kept under 16 million pixels, probed with a test canvas, falling back quietly to Print, then to the screen file). `makeSheet`, `makePrint`, `finishCanvas`, `grain` and the frames take the scale k = PW/1100; fibres and grain keep their density; the paper grain is seeded so every size lays the same fibres. Prints paint each drop as a curve through its midpoints, so edges stay curves at any size; the soak blur is one pass over the sheet. Seals are carved at 720 px. Encoded with toBlob. Looked at once: Nonpareil seed 7 at 3300 x 4876 (4.6 MB JPEG, 5.3 s at load 5), a 600 px crop from the middle at full size: clean curves, no polygon facets. |
| 3.2 | sumi-v1 | A file a plotter, a laser or Illustrator can open: SVG is a fourth choice beside the sizes. One path per drop in painting order, clipped to the tray (a circle for Round), a ground rect, metallic inks as userSpace linear gradients matching the tray's sheen, points closer than 0.1 px thinned, curves through midpoints (Q) like the prints, sized to sit on A4 in mm. The size line says what you get before saving (Peacock in Gilt: "SVG, 391 paths, 912 KB. The ink only: no paper, frame or seal."). |
| 3.3 | sumi-v1 | Every kept print stays alive. A kept print opens from the gallery with Replay and Timelapse (from its own op log, not only the last print of the session), Paper (the same ink pulled again on any paper, signatures and seals carried over, the kept record updated), the frames and title as before, Sign & seal, and Print over (it becomes the sheet the next Lay paper prints over, so akkase works on any kept print). The print view now starts at the top and labels its Paper and Save size rows. |
| 3.4 | sumi-v1 | Three more things to make: Bookmark (2 by 7 in at 300 dpi, 600 x 2100: a cream edge, a punched hole, the title in a band at the foot), Square (1080 x 1080) and Desktop (2560 x 1440), beside Phone wallpaper (the old Wallpaper, renamed). Fixed size finishes are cover crops; the size line says their size, cut from the large print when Print or Largest is chosen. |
| 3.5 | sumi-v1 | A print that carries its name when shared: a Share card switch in the print view makes Save / Share hand over a 1080 x 1350 card: the print (with its frame, without a doubled caption), its title in Cormorant, its last seal beside the title, and a small "made with SUMI" line with its own switch (remembered). Seals are now tagged as seals in the kept marks so a gallery print's card finds its seal. |
| M3 end | sumi-v1 | (builder) The smoke walk now also pulls the framed print at Print size (4,616 px wide with its gold frame, 3.9 MB), its SVG (one path per drop: 18 for 18) and a share card (1080 x 1350). Its first run failed on the walk's own wrong guess (it expected over 100 SVG paths from an 18 drop tray); with that line fixed, 17 of 17 green. |
| 4.1 | sumi-v1 | The Apprenticeship: twelve lessons in Patterns (Battal, Gelgit, Chevron, Taraklı, Nonpareil, Suminagashi, Serpentine, Peacock, French Curl, Bülbül yuvası, Hatip, Çiçek), each recorded from its recipe instead of run: a run of drops is one step the master performs, each stroke is a stylus or comb ghost line, each vortex a hold on a marked circle, a run of raw tines one wave drag. The ghost pulses on the tray with its start circle and arrow, the wanted tool pulses in the row and scrolls into view, a lesson bar above the tray says the step ("Chevron · 2 of 12 · Stylus: trace the line") with Skip step (the master does it) and Leave. A stroke counts when the tool matches, it starts within a thumb (48 px) of the start, points within 25 degrees and covers 60% of the line; the player's own motion moves the ink; no fail state, only a hint. The last step pulses Lay paper; laying it marks the lesson learned (ticks in Patterns, kept on the device). |
| 4.2 | sumi-v1 | A Sample book that fills up (Patterns > Sample book): one page per pattern, 15 from the recipe list plus Today's (the plan said 21; the app has 15 recipes), each with a two line note and your print of it. Prints now remember the pattern (and the day, for Today's) their tray came from, through patterns, lessons, reloads and the tray save; skimming or a new tray forgets it. A page with several prints browses them with ‹ › and keeps the one you stop on; an empty page offers Make it. The count reads "2 of 16 pages filled". |
| 4.3 | sumi-v1 | Today's tray as a small daily, local only, no streaks: one house rule a day drawn from the date (three inks only: the palette shows three and no random ink; one comb pass: the comb and wave stop after one drag; no undo: undo and redo grey out), named on the Today's button and in the hint, holding only while you work on today's tray. A strip of your last seven dailies (one per day, with its date) sits under Today's in Patterns and opens each print. A daily's share card carries "Today's tray · 15 Nov 2026". |
| M4 end | sumi-v1 | (builder) The smoke walk adds a Chevron lesson (the master lays the inks, a stylus trace from the ghost's start to its end counts, step 2 to 3) and the Sample book (16 pages): 20 of 20 green on its one run. Its lesson shot shows the bar above the tray, the haloed ghost readable over Gilt ink and the wanted Stylus in view. |
| 5.0a | sumi-v1 | The lesson leaves the art alone: no bar over or above the tray; the step's instruction rests on the hint line ("2/12 · Stylus: trace the line"); Leave and Skip step take the places of undo, redo and Skim in the action row for the length of the lesson; the step's tool is picked up for the player and scrolled into view; the ghost is a light line in a dark casing about 3 px wide, with a pulsing start circle and an arrowhead, inset so a line that starts at the tray's edge shows its whole start circle. |
| 5.0b | sumi-v1 | No lesson longer than about two minutes: in a run of more than six like strokes or holds the player makes four, then Finish the row (in Skip step's place) lets the master complete the run. Step counts now: Battal 1, Suminagashi 4, Chevron and Gelgit 6, Peacock, Taraklı, Nonpareil and French Curl 6 to 7 (French Curl's holds: 4 and a button), Bülbül yuvası 11, Hatip 10, Çiçek 11. |
| 5.0c | sumi-v1 | The long chip pages get tabs. The print view: Finish (frames, title, postcard message, Paper, Print over this one), Sign and seal, Save (share card, size, Save / Share, Replay, Timelapse, Delete); it always opens on Finish, with Back to tray under every tab. Patterns: Patterns (replay, Today's and its strip, the 15 patterns), Lessons (the twelve, with the learned count), Sample book (the book, moved in from its own page). |
| 5.0d | sumi-v1 | An overprint keeps its under print with its record (a JPEG blob beside the print), and a kept print opened from the gallery or the daily strip gets it back, so pulling an overprint again at Print or Largest from the gallery prints over the right sheet. The under print is the 1100 px sheet it was pulled over, scaled up under a large print. |
| 5.1 | sumi-v1 | Their name spelled the way that language spells it: a table of 320 common English given names (US and UK, my selection, not an official ranking) with the standard spelling in katakana, hangul, Arabic, Greek and Russian Cyrillic (Stephen: スティーブン, 스티븐, ستيفن, Στίβεν, Стивен). The table wins for each word of a name; any other name falls back to the sound rules; "Sound-alike spelling, not a translation" stays. src/names.txt is the source; src/sheets.mjs embeds it and writes review/names.csv and review/dictionary.csv (266 words) for native readers, each with a column for the spellings I am least sure of and two blank reviewer columns. Fonts rerun: hangul 1,169 syllables, all faces 1,049 KB. Seen once (the Stephen seal): the preview showed two seals carved over each other, a race between keystrokes (fixed: only the newest render draws), and the long vowel mark lay flat in a vertical column (fixed: it stands upright). |
| 5.2 | sumi-v1 | Tablet, desktop and landscape: from 700 px wide the tray sits on the left and a 340 px side panel holds the hint line, palette, a three column tool grid with nothing hidden, and the actions (phones keep the old rows: the panel is display: contents there). Keyboard on desktop: Z undo, Shift Z redo, 1 to 9 the tools, Space lays paper (never while typing or with a page open); a keys line says so in the panel. |
| 5.3 | sumi-v1 | Access: every control has a name (checked once: zero visible buttons or role buttons without one); swatches, papers, tray shapes and gallery prints get role button, a tab stop, a name ("Ink 3", "gold ink", "Random ink", "Ground ink: ink 2") and aria-pressed, and Enter or Space presses them; a visible gold focus ring; prefers-reduced-motion stills the water's drift and sheen and every pulse and transition; Sound and Haptics switches in Tray, both remembered. Seen once (Tab through the tray screen under reduced motion): the ring shows; the hidden zoom box and VIEW pad were still tab stops (fixed: hidden means hidden); the tray canvas itself cannot be marbled from a keyboard. |
| 5.4 | sumi-v1 | Its own face, all rendered by its own engine by `node apps/sumi/src/art.mjs` (Gilt palette, fixed seeds): icons (192, 512, maskable 512, a 180 apple touch icon: French Curl, seed 7, square tray), marketing/thumb-512.png, marketing/og-1200x630.jpg (Peacock, seed 7, landscape, SUMI and the one line, now the page's og and twitter image), and six 1080 x 2340 store shots of the app itself (the tray, symmetry by hand, a lesson, a gold frame, the Stephen seal, the Sample book), listed as manifest screenshots. Seen once as a contact sheet: the art is strong; the Sample book shot opened on empty pages (fixed: the script lays Today's and a Battal first, and the rerun shows 3 of 16 filled); the 192 icon is busy at small sizes; the lesson shot's ghost hugs the left edge. Today's tray in shot 6 depends on the day the script runs. |
| M5 end | sumi-v1 | (builder) The smoke walk now checks the Stephen seal in all five scripts against the name table: 21 of 21 green on its one run, zero requests off the origin, zero page errors. This plan is built through M5. |
| 5.5 | sumi-v1 | A thumbnail for the hub: thumb-512.png (still 512 x 512) and the icons are now a pulled print, not a texture: Suminagashi in Gilt (seed 7) with a few large rings that read at 173 px, a thin paper margin with a fine edge line, and the app's vermilion seal carved with スミ (white on red) in the lower right, a quarter of the width. The maskable icon bleeds the ink to its edge and keeps the seal inside the safe circle. `node apps/sumi/src/art.mjs icons` remakes only these; the og card and store shots are untouched. Seen once (the 512, the 192 and a 173 px copy side by side): the carved strokes showed the ink under the seal instead of paper, so ミ was lost in the stripes (fixed: the cut is paper white, checked by counting white pixels in the seal, not by a second look). |

## Speed (M2, 4x CPU throttle, 390 x 800 at 2x, no GPU on this box; for before and after only)

| Case | Run | Math ms | Paint ms | Frames | Worst frame math | p95 frame math | Frames over 16 ms math | Points before > after |
|---|---|---|---|---|---|---|---|---|
| (a) Nonpareil, seed 7 | before (2.1) | 3,013 | 2,055 | 205 | 78.0 | 28.8 | 44 | 648 > 35,420 |
| (b) comb x40, 6 fold | before (2.1) | 3,835 | 914 | 43 | 260.4 | 184.2 | 41 | 35,420 > 106,093 |
| (c) swirl 2 s | before (2.1) | 285 | 131 | 5 | 81.7 | 81.7 | 4 | 106,093 > 106,450 |
| (a) Nonpareil, seed 7 | after (2.2 to 2.5) | 2,583 | 1,619 | 173 | 82.5 | 29.0 | 44 | 648 > 35,150 |
| (b) comb x40, 6 fold | after (2.2 to 2.5) | 1,958 | 397 | 44 | 134.6 | 95.6 | 41 | 28,993 > 14,682 (segK reached 8) |
| (c) swirl 2 s | after (2.2 to 2.5) | 146 | 86 | 11 | 53.2 | 53.2 | 3 | 14,682 > 14,677 |

Budget: (b) math at least 3x faster than before (3,835 ms, so 1,278 ms or less), and no frame of (b) or (c) over 16 ms of math with 60,000 points on the tray. The box was shared with two other builders: load 2.7 during the before run, 5.0 (on 2 cores) during the after run, so the after run is the slower of the two conditions.

**Verdict.** (b) math 3,835 ms to 1,958 ms: 1.96x, short of 3x. The worst frame of (b) fell from 260 to 135 ms and p95 from 184 to 96 ms, still far over 16 ms; the governor did its part (it took the tray from 35,000 to 14,700 points by the last comb step, coarser edges), and (b) and (c) never had 60,000 points on the tray after it. **The budget is missed.** The picture holds: Nonpareil seed 7 rendered at 1,100 px before and after differs by more than 8 levels on 0.59% of pixels (10,865 of 1,842,500; the bar is under 1%). The governor engaged once at the end of (a), on the frame the pattern finished (segK 1.5, 35,420 points became 28,993 before (b) began); after the probe, that frame was excluded (a pattern's last frame is time sliced too), not measured again.

**2.6, the Worker, designed and not built** (see OWED):
1. A module worker `ink.worker.js` owns every drop's Float32Array and box; the page keeps colours, the op log, paint and input.
2. The page never moves points itself: drop, tine, vortex, breath, shear, refine, grow and undo become messages, in order, each with a sequence number.
3. Per frame the worker applies what has arrived, refines under its own governor, and posts back one packed Float32Array plus offsets (transferred, never shared).
4. The page paints the newest packed buffer it holds; input never waits, the ink may trail the finger by a frame or two.
5. Undo and redo: the worker keeps the 16 snapshots and answers `undo`/`redo` with a packed buffer; the page keeps only the op log marks.
6. Lay paper, save tray and timelapse ask the worker for a `flush` and wait for its packed reply (one promise) before reading points.
7. Growing drops: the page sends `grow(id, r)` each frame; the worker replaces that drop's ring and displaces the rest.
8. Patterns: the queue moves into the worker, time sliced there; the page shows the busy badge until `queueEmpty`.
9. No SharedArrayBuffer (it needs cross origin isolation headers, a hosting change outside this app).
10. Fallback: if `Worker` fails to start, the same functions run inline, as now.

## Seen, not fixed

- 1.1 (first card): the system faces were fixed by 1.2.
- 1.2 (seal): the seal preview is small next to its 44 px chips. The Noto Serif JP carve, seen in the M1 smoke shot, reads clearly (ステフェン in two columns); the small kana ェ takes a full cell; the spelling itself waits for 5.1.
- 1.3 (gallery): the captions on the thumbnails are 9 px; the grid scrolls with a hard crop and no fade; a lot of empty space above the title.
- 1.4 (tray): the zoom box still sits on the lower right of the art at all times; the header row exactly fills 390 px, so on a 360 px phone the sound button scrolls out of sight; the seed drop's rings show flat facets at 100% (the point budget, M2).
- 3.0 (tray): the symmetry and + buttons carry no words, so a new player has to tap to learn them; the sound button's 44 px hit area is clipped by 7 px at the header's right edge; a thin dark strip still frames the art at the bottom.
- 3.1 (3300 crop): the comb tips end in hard cusps with a slight jag where two points sit close; the per pixel grain reads finer at 3300 than at 1100; the large print takes about 5 s here with only a text line saying so. (An overprint pulled again from the gallery now keeps its under print: 5.0d.)
- 3.2 (the SVG opened in Chrome): it was 400 mm wide (tray units read as mm), so a browser showed only its corner (fixed: sized to A4); the SVG carries no paper grain, frame, signature or seal, by design and said so; a gilt path's sheen comes from where it sits on the tray, as in the app.
- 3.3 (a kept print, re-pulled on Indigo): the print view was centred and taller than the phone, so its top (the name and the top of the print) could not be reached (fixed: it starts at the top); the paper and size chip rows looked like the frame row (fixed: labelled); the page is now long, five rows of chips under the print, and wants a tidier layout (tabs or a sheet).
- 3.4 (a Gilt Peacock bookmark titled "Gilt feathers"): the punched hole is a plain cream dot with no ring or tassel and reads small; the size line said 3300 x 4876 for a 600 x 2100 bookmark (fixed: fixed finishes say their own size); the chip rows under the print keep growing (ten finishes now).
- 3.5 (the card for a sealed Suminagashi titled "Rain on the river"): the title showed twice, on the print's caption band and under it (fixed: the card draws the print without its caption); the seal's second column (エン) is cramped beside the first; the card has a lot of dark around a tall print.
- 4.1 (Chevron, step 2): the ghost line on the tray's left edge was nearly invisible over red and grey ink and its start circle sat under the lesson bar, which floated over the art (fixed: the bar sits above the tray, the ghost has a pale halo and deeper red); the wanted Stylus was cut off at the row's edge (fixed: the wanted tool scrolls into view); the step text ran to three lines (fixed: shorter). Seen after the fixes only in the M4 smoke shot. Some lessons are long: Chevron is 11 traced lines, French Curl 32 holds, Bülbül yuvası 18 holds and 15 lines; Skip step is the only shortcut.
- 4.2 (the book with Today's and two Battals): the ‹ › and Make it chips were the page's own colour and did not read as buttons (fixed); Today's page shows no date, so an old daily reads as today's (4.3 adds the date); the list scrolls inside the overlay above a fixed Close.
- 4.3 (Patterns after one daily): the daily strip was squashed to a sliver by the list's flex column (fixed); every lesson repeated the same line (fixed: each shows its pattern's own line); the Patterns page is now long (Sample book, replay, Today's, the strip, 12 lessons, 15 patterns) and wants sections or tabs.
- M4 (the smoke's lesson shot): a ghost that starts on the tray's top edge has half its start circle cut off by the edge; Gilt's metal inks put bright sheen right where the ghost runs, the halo helps but red on copper is still the weakest case; the hint line under the tray still shows the tool tip, not the lesson step.
- 5.0 (the one lesson look, Chevron step 2): the first shot showed NO ghost at all: insetting the clip by the circle's radius rejected every line within 36 units of an edge, and Chevron's first line runs 18 units in (fixed: the line is clipped as before and only its start circle is held inside the tray, where the player presses; a second shot then showed the cased line, circle and arrow clearly over Gilt). Still: the first lines of Chevron and Gelgit hug the tray's edge, under the thumb's natural grip; the hint line keeps a step number but not the pattern's name.
- 5.0c (the Save tab of a Battal print): the old "Sign, frame, save." line now only repeated the tabs (fixed: the line is empty until there is news); the tab chips look like the option chips under them, only their row tells them apart; the print still takes the top half of the screen, so the tabs start below the fold on a short phone.
- 5.2 (1280 x 800, a Peacock tray, key 7 picked the Comb): the panel had a tall empty middle (now the keys line sits there, at its foot); the header's buttons stay phone sized on a desktop; a landscape window gets the tallest portrait tray the clamp allows, so the art is a narrow column with dark bands at its sides.

## Notes for Stephen to check (Sample book, 4.2)

Plain facts I am sure of: Battal (the plan's own line), Gelgit (gel git, come and go), Taraklı (tarak, comb), Suminagashi (floating ink), Lale (tulip), Çiçek (flower). Please have a marbler or a reader check: Çiçek tied to Necmeddin Okyay; Hatip ebru named for Hatip Mehmed Efendi of the 18th century; Bülbül yuvası as small spirals in a gelgit ground; Nonpareil as "without equal" and common on European endpapers; French Curl as a classic of French bookbinding papers; Chevron, Peacock, Serpentine and Bouquet as descriptions of the app's recipes rather than historical claims; Fountain may not be a traditional name at all (the note only describes the strokes).

## Names I am least sure of (5.1, also in review/names.csv)

- Korean (33, mostly where the standard romanisation rules and everyday use differ, e.g. 조지프 or 조셉, 대니얼 or 다니엘, 매슈 or 매튜): Joseph, Daniel, Matthew, Timothy, Nicholas, Aaron, Zachary, Ethan, Lawrence, Elijah, Liam, Lucas, Sebastian, Caleb, Ian, Patricia, Sarah, Amanda, Melissa, Sharon, Angela, Anna, Samantha, Lauren, Joan, Andrea, Sara, Denise, Isabella, Ava, Savannah, Penelope, Eleanor.
- Japanese (8): Gary, Graham, Frances, Denise, Ava, Chloe, Hazel, Penelope.
- Greek (11, and every Greek entry carries an accent I placed by ear): Alexander, Elijah, Theodore, Stanley, Ashley, Shirley, Abigail, Caroline, Sydney, Audrey, Emilia.
- Arabic (5 flagged where a Biblical Arabic form exists, e.g. نوح for Noah, إسحاق for Isaac): Samuel, Noah, Elijah, Isaac, Naomi. Arabic press spellings of English names vary widely; a reader should look at all of them.
- Russian (5, where a Russian form exists beside the sound-alike one, e.g. Шарлотта, Элеонора): Noah, Charlotte, Chloe, Penelope, Eleanor.

## BLOCKED

(none)

## OWED

- Fable at integration: apps/sumi/review (the two CSV sheets for native readers) and the six store shots in marketing (6.6 MB of PNG) need not be served either; your call. Add `apps/sumi/src` and `apps/sumi/test` to the hosting ignore in firebase.json (as DUCTUS), and list SUMI on the hub. Nothing outside apps/sumi/ was touched.
- 2.6 the Worker is designed above and not built. Why: it rewires every path that reads or writes points (undo, lay paper, save tray, growing drops, patterns, replay), and this box can only test it with one smoke walk and one probe at the end, which is a large blind change to the moment SUMI sells on. The measured miss is on a 2 core box under load 5 at 4x throttle. Stephen's Pixel check after M2 ("does the finger stay ahead of the ink?") should decide it: if the finger leads, the Worker waits for M3 or later; if not, build it from the ten lines above.
- The smoke's undo and redo line only proves the round trip does not break (18 > 18 > 18: the undone stroke moved points, not drops).

---

The prototype's own handoff follows.

# SUMI: Paper Marbling (the prototype HANDOFF)

**Status:** v0.6 (final prototype pass before Codespace finish work). Single-file vanilla HTML/CSS/JS, no build, no API calls. Google Fonts for type (Yuji Syuku, Reem Kufi, Aref Ruqaa, Pinyon Script, Noto Serif JP).
**Live:** https://claude.ai/artifact/TJFTHrFgLFBCEsBrByaUTn (downloads capability declared)

## Ink model
- Polygons per drop. Drop = area-preserving `C + (P−C)·√(1 + r²/|P−C|²)`. The stylus/comb is a local tine with exponential falloff (comb takes perpendicular distance mod spacing). Vortex. Gentle global current/drift.
- `refine()` subdivides stretched edges (finer when zoomed: 5/zoom px), caps per drop and in total, and culls off-tray drops.
- The ink layer is cached to a screen-sized offscreen canvas and repainted only when dirty.

## v0.3 features
- **Zoom & pan**: pinch, scroll wheel, or the +/−/% buttons, up to 10×. Tools scale with zoom (stylus falloff, drop size, spatter spread), so you can do hairline detail.
- **Tray setups** (Tray button): Portrait / Square / Landscape / Round / Scroll / Card; Ox gall (drop spread); Water: Still / Slow drift / Current; Ground ink (floats under everything); Custom palette (colour pickers, saved).
- **Tools**: Drop, Spatter, Rings, Breath (blow openings), Stylus, Comb (Fine/Med/Wide), Wave comb, Swirl.
- **Patterns**: Battal, Gelgit, Taraklı, Bülbül yuvası, Chevron, Peacock, Serpentine, Çiçek, Suminagashi, Hatip, plus Today's tray (date-seeded).
- **Papers**: Tray, White, Cream, Kraft, Indigo, Black, Washi (fibrous).
- **Sign & Seal studio** (on any print):
  - *Signature*: brush pad where width follows speed, 5 inks; or a typed script signature.
  - *Seal*: hanko / ketebe generator. The name is transliterated (rule-based, approximate) to **Japanese katakana** or **Arabic script**, or uses initials, a kanji word, an Arabic word or Latin. Square/round/oval, 白文/朱文, worn-edge texture, vertical right-to-left column layout for Japanese.
  - *Translate*: offline dictionary of about 100 English words → Japanese / Turkish / Arabic. Tap carves the word as a seal; hold brushes it on as calligraphy.
  - Every mark is draggable and resizable. Finish bakes it into the print and updates the gallery.
- Save/Share: Claude downloads capability → Web Share → download → long-press.

## v0.4 additions
- **More seal scripts**: Korean Hangul (syllable blocks composed algorithmically, `0xAC00+(L·21+V)·28+T`, with loanword rules: batchim for n/m/l/ng, a doubled ㄹ between vowels, silent final r), Greek and Cyrillic (rule-based). Examples: Stephen → 스테펜 / Στεφεν / Стефен; Olivia → 올리비아 / Ολιβια / Оливия; Jessie → 제시 / Τζεσι / Джесси.
- **Dictionary**: about 240 entries across nature, time, feelings and virtues, people, colours, animals, plants, art and craft, music, everyday words, numbers and phrases. Each has Japanese / Turkish / Arabic / **Korean**. A null cell means it's deliberately left out (koi in Arabic, nightingale in Korean, marbling in Arabic and Korean) and isn't shown.
- **New patterns**: Nonpareil, Bouquet, French Curl, Fountain, Lale (tulips). **Spanish wave** is a paper option (diagonal moiré bands on the print).
- **Timelapse**: every ink operation is logged (drops are logged at their final grown size; breath at its total r²; tines, vortex, drift). The log follows undo and resets on skim, new tray, patterns and lay paper (it's kept as `lastLog` for the print). Patterns → ▶ Replay / ● Save timelapse. The print view has ● Timelapse. Recording uses `cv.captureStream(30)` + MediaRecorder (webm, or mp4 on Safari) → downloads capability → Web Share → `<a download>`.
- **Finishing**: No frame / White mat (bevel cut) / Black frame / Gold frame (mitred bevel) / Deckled edge / Postcard (cover-cropped picture, perforated stamp cut from the print, postmark, ruled message lines, script caption). There's a title field too. Signing always works on the unframed base, then the frame is re-applied.
- **Polish**: first-run tips card (Tray → Show tips again), haptics on drops / spatter / rings / pulls, ground ink remembered with the tray setup.

## Next ideas
- Expand the dictionary (or let users add words). Korean Hangul transliteration.
- Timelapse replay export of the op log.
- Daily tray shared gallery (db capability).
- Paper sizes and two-colour prints (lay paper twice).

Debug: `window.__sumi` (drops, queue, RECIPES, runRecipe, toKatakana, toArabic, view, newTray, searchWords).

## v0.5: clarity & view control
- **Hint bar**: one 22px line between the tray and the palette replaces the over-tray hint overlay. `flashHint()` shows a message for about 2.6s, then falls back (dimmed) to the current tool's tip (`toolTipText`). The busy badge is now small, top-right. Messages in the Sign view go to `#signHint`.
- **Copy cut down everywhere**: tool tips of 6 words or fewer, one-line pattern descriptions, a 3-row onboarding card (Hold to drop ink / Drag to comb it / Lay paper, keep print), and short notes in setup, paper, print, seal and translate.
- **View pad** (bottom-left, labelled VIEW): a thumb joystick. Hold and slide to pan at a speed proportional to the offset (6px dead zone, 32px radius, ~700px/s max). Double-tap resets the view. It's dimmed at 100% zoom and says "Zoom in to pan". It owns its pointer events (stopPropagation plus its own capture), so the tray's `pointers` map never sees it: you can hold a drop or comb with one finger while panning with the other, without triggering pinch. Zoom +/− stays bottom-right.
- A quick tap always leaves a visible drop (minimum radius 11px at screen scale).
- Tested headless with CDP two-finger touch: view.x/y moved while the other finger held a drop, z unchanged (no pinch), and no errors.

## v0.6
- **Symmetry** (⋈ button by the zoom controls): off / mirror / 4-way / 6-fold. Every tool is repeated through `symT()` transforms about the tray centre (drops, rings, spatter, lace, breath, stylus, comb, wave, swirl with the turn direction flipped under reflection). Dashed guide axes show on the tray.
- **Metallic inks**: colours stored as `metal:gold|silver|copper`, painted as a sheen gradient (`inkFill`). Two new palettes, **Gilt** and **Night gold**. Anything that needs a plain colour goes through `inkHex` / `inkCss`.
- **Lace tool**: a sprinkle of clear drops that opens holes in the ink (logged as `breath` ops, so replay works).
- **Redo** (↷) alongside undo (↶). The op log is restored on redo.
- **Akkase-style printing** (Lay paper screen): **Print over last** marbles a second time over the print you just pulled (multiply). **Stencil** (circle, heart, moon, star, leaf, band) leaves that shape unprinted, so with an overprint the first print shows through it.
- **Wallpaper** finish: 1170×2532 cover crop for a phone lock screen.

## Finish-development checklist (for the Codespace team)
1. **Real-device touch QA.** Tested in headless Chrome with simulated touches only. Check iOS Safari and Android Chrome: View pad + drawing with two thumbs, pinch zoom, audio unlock, the timelapse recorder (MediaRecorder support and the saved file actually playing), Web Share of images.
2. **Performance.** Ink is polygons transformed on the main thread. 6-fold symmetry with a comb multiplies the cost by six. Past roughly 60 to 90k points strokes get heavy on phones; move `tine/vortex/displaceForDrop` to a Worker with typed arrays, or cap detail harder on low-end devices.
3. **Transliteration quality.** Katakana, Hangul, Arabic, Greek and Cyrillic name spellings are rule-based approximations. Have native readers check a list of common names. The dictionary (about 240 words × 4 languages) deserves the same review.
4. **Fonts offline.** Seal and calligraphy fonts come from Google Fonts. The service worker caches them after first use; for true offline-first, self-host the font files.
5. **Storage.** Prints are JPEG data URLs in localStorage (16 max). Move to IndexedDB for more and larger prints.
6. **Overprint memory.** `lastPrintC` (the last pulled print) is only kept for the session.
7. **Icons.** The icons in `/icons` are generated placeholders.
