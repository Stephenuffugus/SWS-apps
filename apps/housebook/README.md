# Housebook

Write your smart home down once. Get a guest card (link, QR, print) and a recovery record.

## Run it
No build step:

```bash
python3 -m http.server 8080
# open http://localhost:8080
```

## Deploy
Static hosting (GitHub Pages / Firebase Hosting). Bump `CACHE` in `sw.js` and the buildtag in `index.html` together on every deploy. `node test/check.mjs` checks they match.
Guest links point at wherever the app is hosted, so share links only after it's on its real address.

## Docs
See **HANDOFF.md** for the product reasoning, data model, how sharing works, and the roadmap.
