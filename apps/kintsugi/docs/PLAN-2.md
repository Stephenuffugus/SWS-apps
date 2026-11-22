# KINTSUGI v1.1 build plan (round two)

Planner: Fable. Builder: Opus. This extends the finished v1.0 in `/home/claude/kintsugi/index.html`. Read `PLAN.md` (v1.0 spec and hard constraints, all still in force) and `HANDOFF.md` (what exists and where) before touching code. Nothing in v1.0 may regress: saved shelves, drafts and sessions from v1.0 must still load.

Order matters. Part A is fixes and must be finished and verified before Part B. Inside Part B, build in the order listed and cut only from the bottom.

## Part A: fix the rough edges from v1.0

1. **Shard pile-up on big breaks.** After a Master break on a 360x640 screen, shards overlap badly.
   - Scatter into the whole play area, placing shards around the ghost/centre zone rather than on it, with a stronger separation pass.
   - When loose shards cannot fit at full size, draw loose (unjoined, single-shard) groups slightly smaller is NOT allowed; pieces must stay true size. Instead add a **Tidy** button in the mending row: it glides every loose single shard to a spaced ring/grid around the edge of the play area, keeping each shard's rotation, leaving joined groups alone.
2. **Large groups slipping under the controls.** Clamp groups by their real bounds (transformed extent), not just the centroid, so no part of a group that the player needs to grab sits under the HUD row, the top bar, or off screen. The ghost-placed assembly is exempt.
3. **One-handed turning.** When a shard or group is selected, show two round buttons near the bottom row: turn left and turn right, 15 degrees per tap, hold to repeat. Keep the ring handle, twist and wheel.
4. **Stamps can be adjusted before they commit.** Dropping a stamp leaves it as a live preview with its size and turn sliders active; it can be dragged again. It commits when the player taps **Press it** or starts another stamp or tool. Undo still removes a committed stamp.
5. **Photo panning stutter.** Downscale the chosen photo once to a working canvas (long side at most 1024px), compute the indigo or sepia treatment once per treatment change on that working canvas, and only draw (pan/zoom) per frame.
6. **Rename.** Esc cancels a rename in both the finish card and the shelf detail.
7. **Idle cost.** Stop redrawing the table when nothing is moving: no animation running, no pointer down, no particles. Redraw on any state change. The page should sit near zero CPU when idle on the Table, Studio and Shelf.
8. **Frame rate on big breaks.** Profile a 28-shard Master break in headless Chrome and remove the worst hot spots (for example per-frame Path2D creation in the dusting branch, per-frame gradient creation). Report before and after frame times.

## Part B: new depth

### B1. First-time guide

On the very first launch only (no saved settings): the Table shows a Gentle piece and three short prompts, one at a time, each dismissed by doing the action: lift and drop, join two shards, rub a seam. A "Skip the guide" text button is always visible during it. Never shown again once finished or skipped. Must not block any control.

### B2. Yobitsugi (borrowed shards)

A real kintsugi technique: a missing chip is replaced with a fragment from a different pot.
- When a break has lost chips and the shelf holds at least one other piece with design or painted art (not photo), the dusting phase offers a small choice per mend: **Fill with metal** (as now) or **Borrow a shard**.
- Borrowing fills each lost chip with the pattern of a randomly chosen other shelf piece (clipped to the chip outline, body shading on top), outlined with a metal seam. A "Try another" button re-rolls the donor.
- Store with the mend so it re-renders forever, even if the donor is later removed: each chip entry gains an optional `from: { form, art }` copy (design id and seed, or the paint stroke list). Old mends without it render as metal.
- Scars must draw borrowed chips correctly at every size (table, thumbnails, picture, break-it-again).

### B3. Seam styles

A second choice next to the metal: **Plain** (as now), **Fine** (60% width), **Maki-e** (plain line with small sprinkled dots of the same metal along both sides, seeded so it is stable). Stored per mend as `style`. Old mends default to Plain.

### B4. Requests (light goals that unlock things)

A fourth section at the top of the Shelf called **Requests**: a list of small goals, each with a one-line description, progress, and a reward. Completing one shows a quiet banner on the finish card and unlocks the reward for good.
- At least 12 requests, for example: mend your first piece; mend a piece on Steady with no hints; mend a Master piece; mend the same piece three times; use three different metals on one piece; mend a piece you painted; paint a ring with the banding wheel; use every stamp at least once; mend a photo piece; mend the daily piece three days in a row; borrow a shard; fill a shelf row.
- Rewards unlock content that is otherwise shown locked (with the request named on it): two new metals (platinum, rose gold), three new ready designs, two new forms, four new stamps, two new base glazes. Gold, silver, copper and both lacquers, the existing forms, designs and stamps stay free from the start.
- Progress is derived from the shelf and a small counters object (`kintsugi.stats`) so it survives reloads. Storage failure means rewards last for the session only.

The new content this needs:
- **Forms** (convex only): a long rectangular platter (about 1 x 0.5, rounded corners) and a hexagonal dish.
- **Designs** (original, asymmetric): for example mishima inlay (white stamped rows on grey-green), a red and gold autumn maple scatter, an ash-glaze drip over raw clay.
- **Stamps**: for example dragonfly, ginkgo leaf, rabbit, chrysanthemum.
- **Base glazes**: for example oxblood red and tea-dust green.

### B5. Send a break to a friend

No server, so pieces travel as text.
- On the finish card and shelf detail: **Copy a code**. It serialises the piece (form, art, name; photo pieces are excluded with a plain message) plus the fracture of its latest mend (seed, impact, count, difficulty) into a compact text code with a short prefix and a checksum, and writes it to the clipboard from the click handler. If the clipboard write is refused, show the code in a selectable text box instead.
- In the Studio, a fourth entry **Use a code**: a text box to paste a code and a button. A valid code puts that piece on the Table unbroken, and dropping it reproduces the sender's exact break (same shards), whatever the drop height. Invalid or damaged codes get a plain error message.
- Codes must be versioned. Never `eval` anything from a code; validate every field, clamp numbers, cap stroke and point counts, and reject anything unexpected.

### B6. Small polish

- A soft optional room tone (very quiet filtered noise with a slow swell) under a second toggle next to Sound, off by default.
- Shelf detail: swipe or arrow buttons to move to the previous and next piece.
- Picture overlay: a second layout choice, square 1080x1080, alongside the current tall one.

## Testing and deliverables

Same method and locations as v1.0 (`/home/claude/ktest/`, Playwright with `/usr/bin/google-chrome`, a test copy with the hook; the only acceptable console error is the offline Google Fonts request).

Must be verified by real pointer or touch interaction: Tidy, the turn buttons (tap and hold), adjusting a stamp before pressing it, photo pan after the change, the first-time guide from a clean profile and that it never returns, borrowing a shard and re-breaking that piece, each seam style, completing at least three requests and seeing their rewards unlock, and a full copy-code then use-code round trip between two separate browser contexts producing identical shard outlines. Also verify a v1.0 shelf and a v1.0 mid-mend session (create them with the v1.0 file, which is saved at `/home/claude/ktest/v1.0.html` — make that copy first, before editing) load correctly in v1.1.

Deliver:
1. Updated `/home/claude/kintsugi/index.html`.
2. Updated `/home/claude/kintsugi/HANDOFF.md` (add a v1.1 section: what changed, new data fields, code format, known gaps).
3. Contact sheets in `/home/claude/ktest/`: `v11-table.jpg` (Tidy before/after on 360x640 Master, turn buttons, guide steps, seam styles, yobitsugi), `v11-studio.jpg` (stamp adjust, new stamps and glazes, locked items, Use a code), `v11-shelf.jpg` (Requests, rewards, detail paging, square picture).
