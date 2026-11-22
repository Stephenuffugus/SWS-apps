# KINTSUGI v1.2

Make or pick a ceramic piece, break it, mend it with gold.

## Run it

Open `index.html` in a browser. That is the whole app: one file, vanilla HTML/CSS/JS, no build step, no dependencies, no server, no API calls. The only outside request is a Google Fonts stylesheet, and the page works without it. Deploy by uploading `index.html` to any static host.

## What is in this folder

- `index.html` — the app (2,336 lines).
- `HANDOFF.md` — start here. File map by section, data model, share-code format, rendering pipeline, known gaps and next ideas.
- `docs/PLAN.md`, `PLAN-2.md`, `PLAN-3.md` — the specs for v1.0, v1.1 and v1.2 in the order they were built. The hard constraints in PLAN.md applied to every round.
- `docs/BUILD-LOG.md` — the builder's running log, including frame-time measurements.
- `screenshots/` — contact sheets of every screen and phase, v1.1 vs v1.2 comparisons and close-ups.
- `tests/` — the Python Playwright scripts used during the build. They are working scripts, not a polished suite: paths point at `/home/claude/kintsugi` and `/home/claude/ktest`, and Chrome at `/usr/bin/google-chrome`, so adjust those before running. Each makes a test copy of the page with a `window.__t` hook inserted at the `/*HOOK*/` marker near the end of `index.html`.
- `previous-versions/` — v1.0 and v1.1, kept for save-compatibility testing.

## Tested and not tested

Tested in headless Chrome with mouse and emulated touch at 360x640, 390x844, 820x1180 and 1280x800, with reduced motion, and inside a sandboxed iframe where localStorage throws.

Not yet tested: a real phone, iOS Safari, real audio output, real-device frame rate.

## Known rough edges

- Gold seams are a constant width (hand-laid width variation was planned, not built).
- On a re-broken piece, highlights on old seams turn with the shard.
- Seam junction pools appear only when a piece is finished.
- Lighting updates in 15-degree steps, visible on very slow turns.
- A shard fully hidden under a large joined group cannot be grabbed until Tidy is used or the group is moved.
- A stamp waiting to be pressed is not saved in the draft.
- Share codes made from pieces mended in v1.0 give a fixed break, not the original one.
