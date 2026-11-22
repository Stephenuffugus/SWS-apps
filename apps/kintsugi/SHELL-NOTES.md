# KINTSUGI studio shell (22 Nov 2026)

Branch `kintsugi-shell`, cut from 095b339 (the drop as Stephen made it). The game's own `<style>` and `<script>`
blocks are byte for byte as dropped; every change to `index.html` is in the `<head>`, in one markup block before
`</body>` and in one new script block before `</body>`.

## What was built

1. **Offline, self contained.** Shippori Mincho is vendored in `fonts/`: 500 and 700, Latin subset (Google's own
   `latin` slice, 28 KB each), plus a 2 KB file with only the glyphs of 金継ぎ at 700 (the brand in the top bar and
   the label on "Keep a picture" print them; nothing else in the page is Japanese). OFL text in
   `fonts/OFL-ShipporiMincho.txt`. The @font-face rules sit in a new small `<style>` block before the game's own;
   the 700 Latin and the 金継ぎ file are preloaded. The Google Fonts link and preconnect are gone. The fallback
   chain in `--display` is unchanged, so any glyph outside the subsets (a seal typed in another script, a name
   with Latin Extended letters) falls back exactly as before.
2. **Head and identity.** Title "KINTSUGI: Mend It with Gold", description, canonical
   `https://skywolfstudio.com/kintsugi/`, theme colour `#18202b` (the game's `--cloth`), Open Graph and
   `summary_large_image` tags pointing at `marketing/og-1200x630.jpg`, apple touch icon, 192 icon, manifest link,
   iOS web app tags.
3. **Icons and pictures, rendered by the game.** `tools/marketing.mjs` writes a hooked copy of the page to
   `/tmp/kintsugi-shell-run/site/kintsugi/` (the `/*HOOK*/` marker replaced by a small `window.__t`, ported from
   `tests/kt.py` and `tests/look.py`), serves it, mends three pieces for the shelf, then mends the hero (gallery
   card 0, the Gosu brush round plate, Steady, a seeded drop: 27 gold seams) and draws it with the game's own
   `drawBg` (indigo cloth and lamp) and `drawPieceAt` (renderPiece with its scars and the soft shadow).
   Outputs: `icons/icon-192.png`, `icon-512.png`, `maskable-512.png` (piece radius 160 of 256, inside the 80%
   safe circle), `apple-touch-icon.png`, `marketing/thumb-512.png`, `marketing/og-1200x630.jpg` (the plate,
   金継ぎ, KINTSUGI, "Break it. / Mend it with gold.", SKY WOLF STUDIO), and five 1080x1920 shots in
   `marketing/shots/` from a second piece (the Karakusa vine octagon dish, card 10, so the shelf shows two
   different pieces): 01 the piece, 02 the break, 03 mending (lacquer joins), 04 dusting gold with the kebo brush
   mid-seam, 05 the shelf (five mended pieces on the boards). Every image was opened and looked at; see the end.
   `KT_ONLY=art|shots`, `KT_HERO`, `KT_SHOT` re-run one half or change the pieces.
4. **Worker, manifest, privacy.** `sw.js` is KILN's file with `CACHE = 'kintsugi-v1'`, the sweep limited to
   `kintsugi-` caches, and the asset list (page, privacy, manifest, three fonts, four icons). `manifest.webmanifest`:
   standalone, no `orientation` (the game lays out in both), indigo colours, the four icons, id `/kintsugi/`.
   `privacy.html` on KILN's model: localStorage only under `kintsugi.`, no account, no analytics, no network after
   load, photos read and cropped on the device, pictures shown on screen to long-press save, codes are plain text
   on the clipboard. Registration is KILN's line, in the new script block.
   **The studio foot** (Sky Wolf Studio, Privacy, Feedback) is a hidden `<p>` in the markup block before `</body>`;
   the new script moves it to the end of the Shelf screen (`#shelf`, after the seal box) and unhides it. So it
   scrolls with the shelf, never sits over the table, the HUD or the tab bar, and needed no edit to the game's
   markup, style or script. Styled inline (the game's `.note` class, gold links, 44 px tall link targets).
5. **Hosting.** `hosting-ignore.patch.txt`: six ignore lines for `firebase.json` (tests, previous-versions, docs,
   screenshots, tools, the patch files). Not applied; nothing moved or deleted.
6. **Hub.** `hub-entry.patch.txt`: the accent pair (`#d9b25a` dark, `#8a6516` light, 9.3:1 and 5.3:1) and a
   `beta` row after KILN in "Art & Craft". Not applied; no generated hub file touched. Both patches pass
   `git apply --check` on this branch.
7. **One real look** (`tools/look.mjs`, run once from /tmp before it was copied into tools/ with a relative root):
   390x844 at dpr 2, every host but 127.0.0.1 unresolvable. No request left 127.0.0.1, no failed request, no page
   error, no console error or warning. `document.fonts`: both 700 faces `loaded` (the 500 loads when a screen first
   uses it), `check('700 15px "Shippori Mincho"', '金継ぎ')` true, "KINTSUGI" measures 83.4 px in the face against
   75.0 px in Georgia. Worker `activated`, the reload is controlled, cache `kintsugi-v1` holds all eleven entries.
   Server stopped, reload: the page came back whole (title, brand, table canvas, fonts), no errors. Screenshots
   opened: the offline table (guide card, the Gosu plate, HUD, tabs) and the end of the Shelf with the foot.

## Decisions

- **Page zoom allowed.** The drop had `maximum-scale=1, user-scalable=no`. Every surface the game takes gestures
  on (`#c`, `#bgc`, the paint and photo stages) already sets `touch-action:none`, so its own pinch and twist keep
  working; pinch on panels and buttons now zooms the page, as in KILN. iOS ignores `user-scalable=no` anyway.
  Risk noted for the lead below (quick taps on the turn buttons).
- **No `viewport-fit=cover`.** The game never reads `env(safe-area-inset-*)`, so cover would put the tab bar under
  the iPhone home indicator. Status bar style is `black`, not KILN's `black-translucent`, for the same reason.
- Latin subset only, plus the three kanji/kana. No Latin Extended file (6 more KB a weight) since no text in the
  game uses it; player-typed names fall back per glyph.
- Hero piece: a round, light glazed plate, because the gold reads best on pale glaze and a round outline fills an
  icon. Seams checked at 96 px: still readable as gold lines.
- Icons are larger than KILN's (icon-512 548 KB, maskable 583 KB, thumb 575 KB) because the woven cloth is noise
  to PNG. Kept lossless; they are precached like KILN's. A palette-quantised version would be about a third.
- The foot is moved in by script rather than written into `#shelf`, to keep the game's markup untouched.

## For the lead

1. **Double-tap zoom on fast taps.** With zoom allowed, iOS Safari may read two quick taps on a button (the 15
   degree turn arrows) as a zoom. Suggested one line in the main style: `button,label{touch-action:manipulation}`.
   If you would rather keep the old no-zoom viewport, put it back in the head; nothing else depends on it.
2. **Foot in the markup.** Cleaner long term: put
   `<p class="foot">A game by <a href="../">Sky Wolf Studio</a> &middot; <a href="privacy.html">Privacy</a> &middot; <a href="mailto:stephen@skywolfstudio.com?subject=Feedback%3A%20KINTSUGI">Feedback</a></p>`
   as the last child of `<section class="screen" id="shelf">` with a `.foot` rule (KILN's:
   `.foot{font-size:14px;color:var(--muted);text-align:center;margin:14px auto 4px}.foot a{color:var(--gold);display:inline-block;padding:14px 3px;min-height:44px}`),
   then delete the `#swsFoot` paragraph and the first line of the shell script block.
3. **New assets need the worker.** The page is network first, so code changes reach phones without a bump. If the
   "your own pot" import adds any file (image, font, script), add it to `ASSETS` in `sw.js` and bump `kintsugi-v1`
   to `kintsugi-v2`. Same for any change to fonts, icons or privacy.html.
4. **Privacy stays true only if** the import keeps photos on the device. If it adds storage keys, a share sheet,
   or anything that leaves the phone, update `privacy.html` in the same change.
5. **Picture label font.** `Keep a picture` draws the name with `500 ... var(--display)` on a canvas. The 500 face
   loads lazily (it is in the worker cache), and the finish card's name button uses it first, so it is loaded in
   practice. For certainty: `document.fonts.load('500 64px "Shippori Mincho"')` before drawing.
6. `HANDOFF.md` still says the Google Fonts stylesheet is the only outside request, and the old Python tests filter
   `fonts.g` console errors. Both are now harmless history.
7. KILN's hub search words include "kintsugi" (see `hub-entry.patch.txt`).

## Not checked

- A real phone; iOS Safari (zoom, double tap, add to home screen, the apple touch icon); Android install prompt.
- The maskable icon inside a real launcher mask (only the file was looked at).
- Sound (the shots run with sound off; nothing was listened to).
- `tools/look.mjs` as committed (the run was the same script from /tmp with an absolute root).
- The hub and hosting patches applied and built (`design/hub.mjs`, a deploy): not run, by the rules of this job.
