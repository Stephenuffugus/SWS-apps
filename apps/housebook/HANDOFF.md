# HANDOFF: Housebook (v0.1, now a studio app)

## For Stephen: ten minutes with a real house

1. Set your own house up against a stopwatch on your Pixel (the promise is under five minutes; the walk needs 25 taps).
2. Print the door card in each look (Guide tab, Print); a big house prints it on two pages, the Wi-Fi on the back, so print double sided or as two cards. Scan the guide code from arm's length and one sheet of switch labels on plain paper with cut lines on (Settings), then on real Avery 5160 stock.
3. Hand the printed QR to someone who has never seen the app. Say nothing; watch where they get stuck.
4. Mark a camera "Tell guests about this device" and read What listens and what watches as a guest would.
5. Screenshot your Alexa (or Google Home) device list and try it at `?ocr=1` (the reader is at 77 percent on lists made here, so it stays hidden).
6. Open `?lasting=1`, make the link last, change the guide, scan the same printed code again (it runs on a mock until the M3 deploy).
7. Your calls: the name (a HouseBook app and mark exist), the address the printed QR points at for years, M3 on or off, and a native read of the Spanish and French.


## STATE (one line per packet, newest last; plan: lucid-winds HOUSEBOOK_BUILD_PLAN.md)

| Packet | Build | What the host or guest gets |
|---|---|---|
| 1.1 | housebook-v1 | The same app as a studio app: canonical link, studio foot, privacy page, worker (Saccade pattern), Fraunces self hosted, the name in one constant (`NAME`), copy 15 px and up, every button 44 px. `node test/check.mjs` green. |
| 1.2 | housebook-v1 | Icons that print: one inline SVG set drawn for this app (16 device types, 4 tabs, 3 check states, plus routine, hub, battery, close, Wi-Fi, hand), 24 px grid, stroke 1.75, currentColor. No emoji left (the check enforces it). Looked at the Devices tab. |
| 1.3 | housebook-v1 | A guide that reads like a card: "the guest guide" everywhere (tab: Guide), the wake word once per room ("Say Alexa, then:") and one worked example, each device as its name, short phrase chips and By hand as the strongest line with the hand mark. A Large print switch (20 px base, one room per screen, remembered on the phone) for guests and the preview. Looked at the guide. |
| 1.4 | housebook-v1 | Paper that looks made on purpose: five printed pieces through `@page` (Letter or A4, from the phone's language or Settings): the guide (rooms never split, two columns), the door card (4 by 6 in or A6: name, guide QR, Wi-Fi QR), the fridge sheet (one page: Wi-Fi, five most used devices, what to do), switch labels (Avery 5160, 30 a sheet; L7160, 21 a sheet) and the ledger for the drawer. Measured with page.pdf on the sample house (13 guest devices): Letter guide 4 pages, door 1 (288x432 pt), fridge 1, labels 1, ledger 2; A4 guide 3, door 1 (A6 298x420 pt), fridge 1, labels 1, ledger 2. Looked at the Letter label page. |
| 1.5 | housebook-v1 | A ledger that cannot be lost to a cleared browser: Save backup file (named for the house and the date) and Restore from a file in one tap (paste text stays), `navigator.storage.persist()` after setup and restore, and a quiet line on Home after ten edits since the last backup (the counter sits beside the house, never in the backup). Looked at the Ledger tab. |
| 1.6 | housebook-v1 | Dark mode from the system setting, with a Look switch in Settings (Match this phone, Light, Dark; kept on this phone, never in a backup or link). Print always forces the light tokens. QR codes keep a white ground. Looked at Home in dark. |
| 1.7 | housebook-v1 | (builder) The smoke walk, `node apps/housebook/test/smoke.browser.mjs`, the old seven item checklist as one walk with the two law 7 tests kept for good. Green on its first run 15 Nov: 4 rooms and 8 devices in 16 wizard taps, 41 taps with by hand notes and Wi-Fi (the 2.3 baseline); both naming faults flagged and cleared; the link opened in a clean context; 7a and 7b hold; backup file, Start over, restore: identical (2791 bytes); PDFs guide 2, door 1, fridge 1, labels 1, ledger 1 (Letter, 8 devices); zero page errors, zero off origin requests. Also: Restore from a backup file now sits on the wizard's first screen (after Start over or on a new phone the Ledger tab is out of reach). |
| 2.1 | housebook-v1 | A whole house from a few lines: "+ Many" on Devices and "Type the whole house instead" in the wizard. `Kitchen: lights, fan, coffee maker`, one room per line (commas, "and", + or &); rooms matched or made, types guessed from a keyword map beside `TYPES` (`KEYWORDS`, first match wins), a bare type word takes `defaultName`, anything more specific keeps the host's words ("Coffee Maker" is a smart plug named Coffee Maker). A preview to fix names and types (the icon follows the type; a name already in the house is flagged) before anything is saved. Looked at the preview. |
| 2.2 | housebook-v1 | Rooms in one tap: each room in the wizard offers its typical set ("Typical bedroom: lights, lamp, fan, TV", matched from the room's name, `STARTERS`), marked once applied; "Save, add another like this" on any device form opens a new device in the same room and type, carrying app, brand, connection, battery and guest setting, with the name left for the host. Looked at the wizard's device step. |
| 2.3 | housebook-v1 | The wizard, counted: 41 taps before (the M1 walk: 16 for the wizard, then 25 to add by hand notes one form at a time and the Wi-Fi). Now three screens, none asking one question: home, assistant and rooms together; devices (8 common types, More types on request, the typical set); then Where is the switch (by hand chips per guest device before any typing, type specific first) with the guest Wi-Fi. Name optional (My Home), Alexa the default. Counted in the M2 walk: 25 taps for the same four rooms, eight devices, by hand notes and Wi-Fi (target 40). Looked at the switch screen. |
| 2.4 | housebook-v1 | Devices from a screenshot, BEHIND `?ocr=1` (stays flagged): "+ From screenshots" on Devices; screenshots are read on the phone by tesseract.js 7.0.0 in its Worker (vendored with tesseract.js-core 7.0.0 LSTM builds and the tessdata_fast English model, 14 MB, loaded only when the screen opens; dark shots inverted, small ones doubled); tick the names to add, a name containing a room's name lands in that room. Measured once (`test/ocr-measure.mjs`, three lists rendered here, 20 names): 14 of 20 exact, 70 percent, read in 5.5 s, zero off origin requests. Both one column lists (light and dark) 14 of 14; the two column tile grid 0 of 6 (the reader runs the columns together into one line). Under 90 percent, so the flag stays off by default. Looked at the result screen. |
| 2.5 | housebook-v1 | Home Assistant in one paste (beta): "+ Home Assistant" on Devices shows a template to paste into Developer tools, Template (written from Home Assistant's template function reference: areas, area_name, device_id, device_attr manufacturer and model, device_entities for the battery sensor, namespace, to_json); its JSON pasted back is mapped (light; switch to plug; fan; climate to thermostat; lock; media_player to TV or speaker; cover to garage or blinds; vacuum; camera; binary_sensor to sensor, minus housekeeping classes), areas become rooms (or the room in the name), maker and model go to Brand, the battery level to a dated note, App is Home Assistant. Names already in the house come unticked. The template rendered clean through plain Jinja2 with a mocked Home Assistant here; it has never met a real one. Looked at the screen with a pasted result. |
| M2 walk | housebook-v1 | The smoke walk once more, on the three screen wizard, plus bulk add and the Home Assistant mapping: green (after one red: the Front Door's camera hid behind More types; fixed, each room now shows its typical types up front). 25 taps from a fresh load to four rooms, eight devices, by hand notes and Wi-Fi (41 before, target 40). Laws 7a and 7b hold, backup round trip identical, five PDFs, zero errors, zero off origin requests. |
| 2.6a | housebook-v1 | Labels that read at arm's length: each label filled (Avery 5160: name 12 pt, phrase 10.5 pt, By hand 9.5 pt bold; L7160: 14, 12, 11), a long name shrinks to one line instead of clipping, phrase and By hand wrap and scale to the label's height (`labelSizes`, estimated so it needs no layout of the hidden print area), and Settings has "Plain paper: print cut lines on switch labels". Looked at one Letter page with cut lines. |
| 2.6b | housebook-v1 | The screenshot reader, second and last try: sparse text page segmentation (PSM 11), a 2x upscale (capped at 3000 px wide), status words dropped, and lines inside one tile joined (same left edge, touching, same height). Vendored reader cut to ONE core build (tesseract-core-simd-lstm .js + .wasm) and the fast English model: 5.0 MB (5,120,813 bytes), was 14 MB. Measured once on the three images plus a dark tile grid of long names (26 names): 20 of 26 exact, 77 percent (was 70 on 20), read in 10.4 s, zero off origin requests, zero page errors. Every tile name on one line now reads; every name that wraps onto two lines inside a tile comes back as two pieces (the join never fired). Under 90 percent: `?ocr=1` stays off. Not tried a third time, by order. |
| 3.1 | housebook-v1 | (behind `?lasting=1`, nothing deployed) The lock: the guest payload, stamped with its date, is packed and sealed with AES-GCM under a fresh 256 bit key per guide (12 byte random IV); the link is `#p=<id>.<key>`, both after the #. A guest's page fetches the box by id and opens it with the key; a wrong key, an empty (switched off) box, a lapsed or missing one each get one plain sentence. The guide shows "Updated 3 May". Seal, open, wrong key and SHA-256 checked in node. |
| 3.2 | housebook-v1 | The box: one document per guide (`hbGuides/{id}`: c the sealed guide, at most 32768 chars, about 24 KB; next, the SHA-256 of the next secret; v, the write lock, one up per write; exp, 13 months on). No sign in: the owner's proof is a hash chain, each update carries the current secret and the hash of a new one. The secrets live in `D.lasting` and so in the backup file, never in a guide or link. A lost reply cannot strand the box (the new secret is saved as pending first and adopted if the box moved). Revoke is an update that empties it. Two stores behind one small `store` object: the in page mock (enforces the same rules, the only one wired) and plain fetch to Firestore's REST endpoint (project sws-apps-9646d, no SDK), used only when `LASTING_LIVE`, which is false and the node check keeps it so. Chain, no change, wrong secret, wrong key and revoke checked in node against the mock. |
| 3.3 | housebook-v1 | The host's switch: "Make this link last" on the share screen, off by default, shown only with `?lasting=1` (or when a lasting link already exists), with the three sentences (a locked copy only the link can open; update or switch off any time from this phone; lapses after 13 months without an update). Opening Share updates the box when the guide changed ("Updated just now"); the door card and every print use the lasting link when it is on; the guide shows "Updated 15 November". Looked at the share screen. |
| 3.4 | housebook-v1 | What is NOT done: `firestore.rules.fragment` (the hbGuides block: get only, no list or delete, create at v 1, update only with the secret whose SHA-256 is `next`, a new `next`, v one up, size and expiry bounds) marked UNVERIFIED, and `M3-DEPLOY.md` (emulator first, the TTL policy line, flipping `LASTING_LIVE`, the one deploy line). Nothing deployed; the switch stays behind `?lasting=1`. The privacy page says what a lasting link would keep, and that it is not on. The smoke walk now covers lock, open with the Updated date, law 7b inside the locked guide, a wrong key, a forged update, the secrets riding in the backup (Start over, restore, the same link updates) and revoke: green on its first run (24 of 24). |
| 4.1 | housebook-v1 | Reminders with no permission asked: a device can carry a filter (or any part changed on a schedule) beside its battery; Ledger's "Batteries and filters" lists both with Changed today, and "Add to calendar" saves one .ics with one repeating all day event per item (RFC 5545: escaped text, folded lines, a stable UID, starting at the next due date or today if overdue). Home's due check counts both. Looked at the Ledger. |
| 4.2 | housebook-v1 | A memory of what broke: Ledger's "What broke" log (date, what failed, what fixed it, which device), newest first, searchable as you type; "Add to the guide" promotes a fix to the guide's "If something doesn't work" list (as "If kitchen lights ignored Alexa: ...", placed before the "contact the host" line) and the entry then says "in the guide". It lives in the house data, so it rides in the backup. Looked at the log. |
| 4.3 | housebook-v1 | More than one home: data model v2 (`BOOK = {v:2, cur, homes:[...]}`, each home the old shape plus `hid`), `migrate()` turns a v1 phone into a one home book in place under the same storage key. Every backup, link, lasting link and print is per home (they read the selected home). "Your homes" from the header or a Ledger card: open another, Add another home (the wizard, with Back to my homes); Start over erases only this home when there are others; Restore replaces this home. No gate: the paid line can sit here later. Looked at the homes sheet. |
| 4.4 | housebook-v1 | A photo of the switch: one per device from the device form (camera or library), downscaled to 800 px JPEG, kept in IndexedDB on this phone; a "photo" tag on the device row. Shown in the preview and the printed guide (600 px, at most 1.4 in tall), under By hand. A plain link never carries photos; a lasting link carries 320 px copies when they fit the 32 KB box and goes without them when they do not. The backup FILE carries them (`_photos`, put back on restore); Copy as text does not. A photo from a link is drawn only if it is a plain base64 JPEG data URL. Looked at the guide preview with a photo. |
| 4.5 | housebook-v1 | The guide's own words in Spanish and French: a Language choice on the Guide tab; headings, the intro, Say Alexa then, By hand, tips, Updated date, Large print and the default help steps (when the host left them as they were) follow it. The phrases a guest says stay in English, marked `lang="en"`, and the guide says why in the guest's language; the host screen says so too. Door card, fridge sheet and labels stay English. Both translations are MARKED FOR A NATIVE READ (OWED). Privacy page now names photos (IndexedDB), the log, more homes and the calendar file. Looked at the Spanish guide. |
| M4 walk | housebook-v1 | The smoke walk once, now with the calendar file (two repeating events, 12 and 6 months), a log fix promoted into the guide, a photo (in the preview, in the backup file, never in a plain link), a second home beside the first, the Spanish guide, and a v1 phone migrating in place: green on its first run, 28 of 28, zero page errors, zero off origin requests. |
| 5.0a | housebook-v1 | A guest can trust the house, the tone: the door card's headline is "Ask the house" (was "This house listens", which reads as a recording notice in a stranger's rental), on the share card and the printed card, with "the lights, the heat and the Wi-Fi, by voice or by hand"; the guide's section is "Asking the house"; the welcome placeholder is a welcome. Swept every guest facing line: nothing else spoke of listening or watching. |
| 5.0b | housebook-v1 | What listens and what watches, a block the host controls, after the rooms: every smart speaker in the guide by room with how to turn its microphone off ("Press the microphone button on top; a red light means it is off." unless the host writes their own), and any camera, doorbell or sensor the host chooses to disclose, with where it is in the host's words. Those types still stay out of the guide by default; each has "Tell guests about this device" with its one line reason (guests relax when they know; booking sites often ask), and a "told" tag on Devices. Law 7b: a disclosed device sends only room, name, type and the host's line (payload `X`); a permanent smoke check proves exactly that tuple and no private field. |
| 5.0c | housebook-v1 | In Spanish and French the block (heading, intro, device kinds, the default mute words) and the new headline are translated, and the door card, share card and Wi-Fi line follow the guide's language ("Pregúntale a la casa", "Demandez à la maison"); the section heading becomes "Cómo pedirle cosas a la casa" / "Demander à la maison". Same native read OWED. Looked at the printed door card (Letter, 4 by 6 in). |
| 5.1 | housebook-v1 | Three looks for the printed pieces (door card, fridge sheet, guide, labels), chosen on the Guide tab: Classic (the guide's serif and green, centred), Modern (system sans throughout, left aligned, small caps headings in one accent the host picks, the QR in a heavy rounded accent frame), Cabin (warm paper, a double ruled border, italic serif, the QR on a white card with a drop rule). The host's logo or a sketch of the house sits at the top of the door card, fridge sheet and guide (600 px, IndexedDB, rides in the backup file). Looked at the three door cards side by side. |
| 5.2 | housebook-v1 | A front door for a first visit with no data, above the wizard (no extra tap on the way in): the promise in three lines, one sentence each for hosts (no more texts about the lights) and families (set up a parent's house once, print it in large type), "See a sample guide" (a small built in house, opened in the guide view with only Close) and Start (scrolls to the name). It disappears once any home is set up. Looked at the first visit. |
| 5.3 | housebook-v1 | A one way bridge to Home Inventory (apps/home-inventory, which HAS an import: "Import a backup file" takes `{v:2, id, name, rooms, items}` through its own `sanitizeInventory`). Ledger's "Send to Home Inventory" saves `<home>-devices.inventory.json`: rooms, and each device as an item (name, room, brand, a note of type, app, connection and battery, the switch photo); private notes, hubs and account hints stay in Housebook. The id is stable per home, so a second export meets Home Inventory's own Keep both or Replace question. Checked in the M5 walk through Home Inventory's own sanitizer. No change to Home Inventory. |
| 5.4 | housebook-v1 | Its own face, drawn by the app in headless Chrome (`marketing/make-art.mjs`, rerun after a visual change or a rename): icon-192, icon-512, a maskable 512 (the house inside the safe zone), the 180 apple touch icon, `marketing/thumb-512.png`, the 1200 by 630 card ("Ask the house.", a door card with a real code, no product name) and five 1080 by 1920 store shots of a sample house with captions (front door, the guide as a guest sees it, What listens and what watches, Home's checks, the ledger). Manifest, apple touch icon, Open Graph and the worker's precache wired; the node check allows only the canonical and the card's own URL. Looked at one contact sheet of all of it. |
| M5 walk | housebook-v1 | The last smoke walk of this plan, now with the front door and its sample guide, the disclosed camera's exact payload (law 7b), the three looks reaching print, and the Home Inventory export through Home Inventory's own sanitizer (8 items in 4 rooms, nothing private): 32 of 32 green after one red (the walk counted the new mute line as a By hand line; it now counts By hand inside rooms only). 25 taps, zero page errors, zero off origin requests. |
| 5.5a | housebook-v1 | A code that scans: the door card sizes the guide code from its module count so no module prints under 0.6 mm (`qrInfo`); when that needs more than 50 mm, the code wins the front and the Wi-Fi moves to the back, a second page of the same PDF (name, password, a large Wi-Fi code; the front says "Wi-Fi: on the back", in the guide's language). The share screen says when a plain link's code is dense, with the width to print it at and the remedy that exists today (fewer devices in the guide); a lasting link is mentioned only under `?lasting=1`. |
| 5.5b | housebook-v1 | One confirming look at the three door cards with a logo and Wi-Fi for the 17 device house (guide code 0.62 mm a module, Wi-Fi on the back in all three), measured for anything off the card or under another thing. Fixed what the look showed: Modern and Cabin's back page Wi-Fi code lost its size and took a giant frame; the back said "Wi-Fi" twice; Cabin's front squeezed "Wi-Fi: on the back" under the code's drop rule; Modern's note touched the card's foot (the logo heading now really shrinks). Measured again: nothing off a card, nothing under another thing, in any look. The smoke walk's PDF check now prints the door card in each look and compares its pages with the plan (1, or 2 with the Wi-Fi back). |
| 5.6 | housebook-v1 | A hub thumb that says what you get: `marketing/thumb-512.png` (still 512 by 512) is now the printed door card in the Classic look (house mark, "Ask the house", a code) at a slight angle on the app's green, with one switch label ("Kitchen Lights", "turn on") tucked under it; a sample name (The Cedar Cabin), no product name, no body text. `make-art.mjs --thumb` remakes only it; the icons are unchanged. Looked at it once: the label's name wrapped to two lines and its chip spilled off the label (fixed by arithmetic: a wider label, one line, a smaller chip; not shot again). |

## BLOCKED

(none)

## OWED

- 4.5 and 5.0c: a native read of the Spanish and the French (the `G` table in index.html: headings, intro, tips, the five default help steps, the What listens and what watches block, the door card lines).

- M3: the rules fragment against the Firestore emulator, then Stephen's word (M3-DEPLOY.md). Until then lasting links live only in the in page mock.

- 2.4: a real Alexa or Google Home device list screenshot (Stephen's own phone). The 70 percent is on lists rendered here, not on a real app.
- 2.5: needs one real Home Assistant. The template is unverified against Home Assistant's own sandbox (Jinja2 with mocks only), including whether `s.attributes.device_class | default('')` and `states(e)` inside the loop behave there.

## Seen, not fixed

- 1.2 Devices tab: the type label repeats the name ("Thermostat . Thermostat"); the room Edit button reads grey beside the white + Device; guest and private tags sit far from the name on wide rows.
- 1.3 guide: the phrase chips look like buttons but are not tappable; the guide bar's buttons were white on white (fixed) and its title wrapped (shortened to Preview); the thermostat's question sits as grey small print under its chip.
- 1.4 labels: no cut lines (right for die-cut sheets, but a plain paper test print shows nothing to line up against); a long name or by-hand note is clipped by the 1 in label with no warning; By hand was the smallest line on the label (raised to 8.5 pt, fixed).
- 1.4: "five most used" on the fridge sheet is a guess by device type (lights, thermostat, TV, lock, speaker first); the app has no usage data.
- 1.5 Ledger tab: a battery row squeezed the device name to one word per line beside the check tag and Changed today (fixed: the row wraps); the three backup buttons wrap to two rows on a phone; the hub row shows the account hint in full on screen (it is the host's own phone, but a shoulder can read it).
- 1.6 dark Home: buttons on the near black field colour read as holes in the card (fixed: their own --btn tone); the browser bar stayed light green (fixed: a dark theme-color); a battery due shows a red cross, which reads as an error rather than a job to do.
- 2.1 bulk preview: the "new room" tag took the heading's serif (fixed); changing a type left the old icon (fixed); a name that already exists in the house went in silently (fixed: flagged in the preview). Still: a line with no colon is skipped (said under the preview), not guessed.
- 2.2 wizard device step: "tv" came out lower case in the starter line (fixed); the starter gave no sign it had been applied (fixed: a tick and a green edge); every room still shows all 14 type chips, a long scroll for a big house (2.3: now 8 plus More types).
- 2.3 switch screen: a speaker was offered "wall switch by the door" (fixed: that chip only for lights, fans and other); the chosen chip's words repeat in the box under it; three chips stack one per line on a phone, so a big house is a long scroll here too.
- 2.6a labels: the long name shrank further than it needed (width estimate eased, fixed); a phrase can leave one word alone on its second line; the size fit is an estimate from character counts, so an unusually wide name could still touch the edge.
- 3.3 share screen: the switch sat low in its card (fixed); the first line was cryptic (reworded: the key is inside the link, so give it only to people you want in the house); the lasting QR is smaller than a packed one but still drawn at the same 220 px, so it does not look smaller.
- 4.1 Ledger: a filter wore the generic icon (fixed: its own); the event text had a double space when a device has no notes (fixed); Changed today now drops to its own line on every row, so the list is tall.
- 4.2 log: each entry wore the warning mark, which reads as an alarm (fixed: the ledger mark); dates were ISO (fixed: 2 Oct 2026); an entry with no fix offers no nudge to write one.
- 4.3 homes sheet: the header said "(switch)" (now "· other homes"); the wizard's Done toast lands over the sheet's list for its 2.6 s; an empty home's House check says "Every guest device has a fallback" when it has none (vacuously true, reads wrong).
- 4.4 guide preview: the photo stood 240 px tall on a phone (cut to 200); it is cropped to fill (cover), so a switch at the edge of a picture can be cut off; the "Photo kept" toast sits over the guide.
- 4.5 Spanish guide: the host's own words (by hand notes, room names, device names) stay in the language the host wrote them in, so a Spanish guide is half English; the preview bar's Preview, Print and Close stay English (they are the host's); the wake example line is English on purpose.
- 5.0 door card: with a plain link for a 17 device house the guide QR is very dense at 2.25 in (a lasting link fixes this; until M3 is on, a big house should trim the guide or print the card larger); "Ask the house" sits in sans under a serif name, two voices on one small card; the lead runs to three lines.
- 5.1 the three door cards: with a logo the Wi-Fi block fell off the bottom of all three (fixed: a smaller QR and name when a logo is there; measured inside the card on all three); the Wi-Fi QR took the big QR's frame in Modern and Cabin (fixed); the logo's white ground showed as a box on Cabin's paper (fixed: multiply blend). The guide QR is still dense for a big house on a plain link.
- 5.2 first visit: the hero fills the whole first screen, so the wizard starts below the fold; Start only scrolls to a card that is already there; the sample guide is English only whatever the phone's language.
- 5.4 contact sheet: two store shots showed the host's Preview, Print and Close bar on a guest's screen (fixed: the guest view); the disclosed camera wore the warning mark in the honesty block (fixed: the same calm tick as the speaker); the app's header in the shots says the working title, so a rename means rerunning make-art. The OG card's door card is a drawing, not the real printed piece.
- 2.4 (stop rule: not polished): the app's own filter row ("Lights Plugs Switches") comes through as a ticked device; the room menu squeezes names so they are cut off in their boxes; "Nightlight" is typed Other (the keyword map wants a whole word "light"); tile grids need a column split before reading (2.6b: sparse mode fixed the columns; wrapped names inside a tile still split in two, and junk like "tual" comes from tile icons).
- 2.5 Home Assistant screen: unticked rows gave no reason (fixed: "already in the house"); entities with no area fell to No room (fixed: the room in the name, said so); the template box wraps the Jinja into hard to read lines (Copy is the real path).

---


**Owner:** SWS Strategic Media LLC
**Status:** Working prototype. Setup wizard, device log, Name Doctor, guest guide (preview, share link, QR, print), recovery plan and backup all work.
**Stack:** One `index.html` (vanilla HTML/CSS/JS) plus one vendored library (`vendor/qrcode.js`, MIT). No build step, no backend, no accounts, no API calls. Static hosting (GitHub Pages or Firebase Hosting).

"Housebook" is a working title. Check the name before launch.

---

## 1. What it is

You write your smart home down once. You get two things back:

1. **A guest card.** A plain guide for guests, house-sitters and family: what to say, where the manual switch is, the Wi-Fi, and what to do when something doesn't answer. Shared by link, QR code or print.
2. **A house ledger.** A record of every device, the app it was set up in, hubs and accounts, batteries and routines, plus a generated plan for rebuilding the house after an update or account problem wipes things out.

**The guest card is the hook.** Nobody keeps a ledger for its own sake. The card gives an immediate payoff, and the ledger is a by-product of filling it in. Keep that order in every product decision.

**Why it exists** (research, Nov 2026): setup is the top complaint about smart homes; the Alexa+ rollout broke long-standing routines and there is no routine backup tool; troubleshooting is opaque for anyone who isn't the person who set the house up. Likely first buyers: short-term rental hosts, and people who set up a smart home for an older relative.

**Hard constraint:** Alexa gives third parties no access to a user's device list or routines. Everything is typed in by hand. So **setup speed is the product**. The wizard has to stay under five minutes.

---

## 2. File map

```
housebook/
  index.html            ← the whole app
  vendor/qrcode.js      ← QR generator (qrcode-generator 1.4.4, MIT)
  manifest.webmanifest
  sw.js                 ← offline cache, Saccade pattern (bump CACHE and the buildtag together)
  privacy.html          ← what is kept and where
  fonts/                ← Fraunces (latin woff2) + OFL.txt
  test/check.mjs        ← node check per packet; test/smoke.browser.mjs once per milestone
  icon.svg
  HANDOFF.md / README.md
```

Script sections in `index.html`, in order: reference data → name doctor → batteries → setup wizard → main views → forms → guest guide (payload, encode, render, share) → events → boot.

---

## 3. Data model (`localStorage['housebook.v1']`)

```js
D = { v:1, setupDone,
  home: { name, assistant:'alexa'|'google'|'siri'|'other', wifiName, wifiPass,
          hostName, hostContact, welcome, rules, checkout, trouble:[string] },
  rooms:    [{ id, name }],
  devices:  [{ id, room, name, type, guest, fallback, guestNote,
               brand, app, conn, battery, batteryDate, batteryMonths, notes }],
  routines: [{ id, phrase, does, trigger, guest }],
  hubs:     [{ id, name, app, account, where, notes }]
}
```

- `normalize()` fills missing fields. Use it for every load and restore, and extend it for migrations.
- `TYPES` drives everything per device type: label, default-name word, icon, whether it's on the guest card by default, and the phrases a guest can say (`ph(name)`).
- Cameras, sensors, doorbells, garage doors and vacuums are **off the guest card by default**.
- **Never add password fields** for accounts. The hub form asks only for an email or hint. The one exception is the guest Wi-Fi password, which the host chooses to put on the card.

---

## 4. How sharing works (no backend)

1. `guestPayload()` builds a compact object with **only guest-visible data**. Private notes, brands, hubs and accounts never go in it.
2. `pack()` turns it into JSON, compresses it with `CompressionStream('deflate-raw')` and base64url-encodes it. Prefix `z` = compressed, `p` = plain fallback.
3. The link is `<app URL>#g=<data>`. The data sits in the URL fragment, so it is never sent to any server.
4. On load, `boot()` sees `#g=`, unpacks it and shows the guide full-screen with no app chrome and no access to local data.

**Security:** the payload comes from a URL, so `guestHTML()` treats every field as untrusted. Everything goes through `esc()`, arrays go through `arr()`, and unknown device types fall back to `other`. Keep it that way; there's a test for it in the checklist.

**Limits to know about:**
- The guide is a snapshot. Editing the house means sharing a new link, and a printed QR goes stale.
- QR codes get dense as the guide grows. Past about 1,800 characters the app warns the host.
- Both problems go away with short links (see roadmap).

---

## 5. Name Doctor rules (`nameIssues()`)

Flags a device when its name: is empty; duplicates another (ignoring case and plurals); equals a room name; contains digits or symbols; has more than four words; is one edit away from another name; or is wholly contained in another device's name. Suggests `<Room> <Type>` when that is free. Renaming only changes Housebook. The UI tells the user to rename it in their assistant app too.

These are heuristics drawn from common complaints, not Amazon documentation. Tune them from real user feedback.

---

## 6. Roadmap

### v0.2: Make sharing durable (first small run cost)
- [ ] **Short links.** Tiny backend (Firebase or a Cloudflare Worker with KV): store the guest payload, return `/g/abc123`. This gives one printed QR that always shows the latest guide, a small scannable code, and the ability to revoke a link.
- [ ] **Faster entry.** "Add another like this" on a device, bulk "by hand" notes per room, and voice dictation for the fallback field.
- [ ] **Photos.** A photo of the switch or hub per device. Needs the backend or IndexedDB.
- [ ] **Dishwasher, oven, washer and other named appliances** as wizard chips in place of the generic "Appliance".
- [ ] Dark mode.

### v0.3: Reasons to come back
- [ ] Battery and filter reminders (local notifications, or a calendar file export).
- [ ] "Something broke" log: date, what failed, what fixed it. Builds a per-house troubleshooting history.
- [ ] Guest card languages.
- [ ] Multiple homes.

### v1.0: Paid product
- [ ] Free: one home, guest card with link. Paid (hosts): multiple homes, permanent short links, branded printable cards, photos.
- [ ] Merge or share data with the home inventory app idea (belongings, receipts, insurance proof). A device entry here is most of an inventory entry there.
- [ ] Look for any official routine/device export (Alexa, Google Home, Home Assistant) and import it if one appears. Home Assistant users can be supported early because its API is open.

---

## 7. Test checklist (before each deploy)

Every line below is now a step of `test/smoke.browser.mjs` (one run, about 15 s). The two promises of law 7 (a hostile link is data; private things never reach a guide or a payload) are permanent steps there.

- [ ] Fresh load → wizard → four rooms, eight devices → lands on Home in under five minutes.
- [ ] Name a device the same as a room and another the same as an existing device → both flagged; one-tap rename clears them.
- [ ] Share → copy link → open in a private window → guide renders with phrases, by-hand notes and the Wi-Fi QR.
- [ ] Open a guest link whose payload contains `<img src=x onerror=...>` in the home name → shows as text, nothing runs.
- [ ] Private device (camera) and private notes do **not** appear in the guest guide or the link payload.
- [ ] Copy backup → Start over → Restore → identical data.
- [ ] Print guide and print door card produce clean pages (only works when hosted over http/https).
