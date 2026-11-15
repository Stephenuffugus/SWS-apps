# SUMI — Paper Marbling (v0.6)

Suminagashi and Turkish ebru on the phone: float ink on water, rake and comb it, lay paper to pull a one-of-a-kind print, then sign, seal and frame it.

Vanilla HTML/CSS/JS in one file. No build step, no API calls, no backend, no libraries.

## Run it
    python3 -m http.server 8080      # then open http://localhost:8080
(It also opens straight from the file system, but the service worker needs http.)

## Deploy
- **Firebase Hosting:** `firebase.json` is included (`firebase deploy --only hosting` from this folder).
- **GitHub Pages:** push the folder as-is; all paths are relative.
- When you ship a new build, bump `CACHE` in `sw.js`.

## What's in the folder
| Path | What it is |
|---|---|
| `index.html` | The whole app |
| `manifest.webmanifest`, `sw.js`, `icons/` | Installable PWA + offline cache (icons are placeholders) |
| `HANDOFF.md` | The ink model, every feature explained, and the **finish-development checklist** |
| `CHANGELOG.md` | What each prototype version added |
| `tests/smoke.py` | Playwright smoke test: pattern, symmetry, print, frame, seal; writes screenshots |
| `docs/screenshots/` | Output of the last smoke-test run |

## Test
    pip install playwright && playwright install chromium
    python tests/smoke.py

Debug hooks: `window.__sumi` and `window.__sumiX`.

## Honest status
This is a prototype built and tested in headless Chrome with simulated touch. It has not been used on a real phone by its builder, and the timelapse video export has only been checked to produce a file, not played back. The name transliterations (Japanese, Korean, Arabic, Greek, Cyrillic) are rule-based approximations and need a native-reader review. Start with the checklist in `HANDOFF.md`.

Fonts for seals and calligraphy load from Google Fonts (cached by the service worker after first use). Save data lives in `localStorage` under `sumi.settings`, `sumi.prints2` and `sumi.intro`.
