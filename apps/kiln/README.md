# KILN: Throw a Pot (v0.7)

A pottery studio for the phone: throw on a 3D wheel, trim and decorate, glaze, fire in four kinds of kiln, then enamel, gild or mend with gold. Studio mode adds orders, coins and unlocks.

Vanilla HTML/CSS/JS in one file. No build step, no API calls, no backend. Three.js 0.160 is vendored in `/vendor`, so the app runs fully offline.

## Run it
Any static server works (ES modules need http, not `file://`):

    python3 -m http.server 8080      # then open http://localhost:8080

## Deploy
- **The studio:** served from `apps/kiln/` of the SWS-apps repo by the studio's Firebase Hosting; deploys are Stephen's.
- **GitHub Pages:** push the folder as-is; all paths are relative.
- When you ship a new build, bump `CACHE` in `sw.js`.

## What's in the folder
| Path | What it is |
|---|---|
| `index.html` | The whole app (markup, styles, one ES module) |
| `vendor/` | three.module.min.js + RoomEnvironment (MIT, licence included) |
| `manifest.webmanifest`, `sw.js`, `icons/` | Installable PWA + offline cache (icons are placeholders) |
| `HANDOFF.md` | Architecture, every system explained, and the **finish-development checklist** |
| `CHANGELOG.md` | What each prototype version added |
| `test/` | `check.mjs` (node) and `smoke.browser.mjs` (puppeteer, WebGL on) |
| `fonts/` | Fraunces and Inter, self hosted, OFL licences beside them |
| `privacy.html` | What the app keeps and what it never sends |

## Test
    node apps/kiln/test/check.mjs            # seconds, no browser: parses, no outside URLs, tag equals CACHE, no dashes
    node apps/kiln/test/smoke.browser.mjs    # minutes: the whole pipeline in Chrome with WebGL, network blocked
    node apps/kiln/test/trip.browser.mjs /tmp/trip bowl|mug|pierced|crust   # minutes: fire one, tap the KINTSUGI chip, land next door, drop it; shots in /tmp/trip

Debug hooks: `window.__kiln`, `window.__kilnX`, and `window.__kilnSpeed = 15` to fast-forward firings.

## Honest status
This is a prototype built and tested in headless Chrome with software WebGL and simulated touch. It has not been played on a real phone by its builder. Start with the checklist in `HANDOFF.md`.

Save data lives in `localStorage` under `kiln.save3` (progress, notebook, achievements) and `kiln.shelf3` (kept pieces).
