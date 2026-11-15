/* Housebook smoke walk, ONE walk through a real browser (run once per milestone, never to confirm a green):
   the wizard with four rooms and eight devices (taps counted), by hand notes and Wi-Fi, the two naming faults flagged
   and cleared, the share link opened in a clean browser context, the hostile link (law 7a), the private camera and
   every private field absent from the guide and the payload (law 7b), the backup file round trip through Start over,
   the five printed pieces as PDFs, the lasting link (M3: lock, wrong key, wrong secret, the secrets riding in the backup, revoke), the M4 pieces (calendar, log, photo, homes, Spanish, v1 migration), zero page errors and zero off origin requests.
   node apps/housebook/test/smoke.browser.mjs */
import { createRequire } from 'node:module';
import { mkdtempSync, readdirSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { serveApps } from '../../../design/harness.mjs';
import { sanitizeInventory } from '../../home-inventory/model.js';
const require = createRequire('/workspaces/lucid-winds/package.json');
let puppeteer; try { puppeteer = require('/workspaces/sws-tools/node_modules/puppeteer'); } catch (e) { puppeteer = require('puppeteer'); }
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let fails = 0; const ok = (c, m) => { console.log((c ? '  PASS  ' : '  FAIL  ') + m); if (!c) fails++; };
const site = await serveApps(); const ORIGIN = site.url('housebook').replace(/\/housebook\/$/, '');
const browser = await puppeteer.launch({ args: ['--no-sandbox', '--disable-gpu'] });
const errors = [], off = [];
function watch(page) {
  page.on('pageerror', (e) => errors.push('pageerror: ' + String(e).split('\n')[0]));
  page.on('console', (m) => { if (m.type() === 'error') errors.push('console: ' + m.text().slice(0, 200)); });
  page.on('request', (r) => { const u = r.url(); if (!u.startsWith(ORIGIN) && !/^(data|blob|about):/.test(u)) off.push(u); });
}
const page = await browser.newPage(); watch(page);
await page.setViewport({ width: 412, height: 915, deviceScaleFactor: 1, isMobile: true, hasTouch: true });
await page.goto(site.url('housebook'), { waitUntil: 'load', timeout: 30000 });
await page.evaluate(() => localStorage.clear()); await page.reload({ waitUntil: 'load' }); await sleep(300);
/* M5: the front door on a first visit, and its sample guide */
const door = await page.evaluate(async () => { const hero = !!document.querySelector('.hero'); document.querySelector('[data-a="sample"]').click(); await new Promise((r) => setTimeout(r, 200));
  const t = document.getElementById('guest').innerText; document.querySelector('[data-a="closeGuest"]').click(); return { hero, sample: /Kitchen Speaker/.test(t) && /What listens and what watches/.test(t) }; });
ok(door.hero && door.sample, 'a first visit opens on the front door, and its sample guide shows a house (with What listens and what watches)');
let taps = 0;
const tap = async (sel) => { taps++; await page.$eval(sel, (e) => e.click()); await sleep(60); };
const type = async (sel, text) => { await tap(sel); await page.type(sel, text); };
/* 1. the wizard: four rooms, eight devices, then by hand notes and Wi-Fi (2.3 counts these taps) */
const ROOMS = { 'Living Room': ['light', 'tv'], Kitchen: ['light', 'speaker'], Bedroom: ['lamp', 'fan'], 'Front Door': ['lock', 'camera'] };
await type('#wName', 'The Lake House');
for (const r of Object.keys(ROOMS)) await tap(`[data-a="wRoom"][data-k="${r}"]`);
await tap('[data-a="wNext"]');
for (const [r, ts] of Object.entries(ROOMS)) for (const t of ts) await tap(`[data-a="wPick"][data-r="${r}"][data-k="${t}"]`);
await tap('[data-a="wNext"]');
const handKeys = await page.$$eval('[data-wh]', (els) => els.map((e) => e.dataset.wh));
for (const k of handKeys) { const sel = `[data-a="wHand"][data-key="${k}"]`; taps++; await page.$eval(sel, (e) => e.click()); await sleep(40); }
await type('#wWifi', 'LakeHouse-Guest'); await type('#wPass', 'loons2026');
await tap('[data-a="wDone"]');
const wizTaps = taps;
const built = await page.evaluate(() => ({ rooms: D.rooms.length, devs: D.devices.length, guest: D.devices.filter((d) => d.guest).map((d) => d.id) }));
ok(built.rooms === 4 && built.devs === 8 && handKeys.length === 7, `the wizard built 4 rooms and 8 devices (${built.rooms}, ${built.devs}), ${handKeys.length} by hand rows offered`);
const totalTaps = taps;
const ready = await page.evaluate(() => ({ fb: D.devices.filter((d) => d.guest).every((d) => d.fallback), wifi: D.home.wifiName }));
ok(ready.fb && ready.wifi === 'LakeHouse-Guest', `every guest device has a by hand note and the Wi-Fi is in: ${totalTaps} taps from a fresh load (TAPS ${totalTaps})`);
/* 2. the two naming faults: a device named like its room, and a duplicate name; both flagged, both cleared by the doctor */
await page.evaluate(() => { const sp = D.devices.find((d) => d.type === 'speaker'); sp.name = 'Kitchen'; const lamp = D.devices.find((d) => d.type === 'lamp'); lamp.name = D.devices.find((d) => d.type === 'light').name; save(); render(); });
const flagged = await page.evaluate(() => { const ids = nameIssues().map((i) => i.id); return { room: ids.includes(D.devices.find((d) => d.type === 'speaker').id), dup: ids.includes(D.devices.find((d) => d.type === 'lamp').id) }; });
ok(flagged.room && flagged.dup, 'a device named like its room and a duplicate name are both flagged');
await page.$eval('#tabs button[data-tab="home"]', (e) => e.click()); await sleep(100);
await page.$eval('.check[data-a="doctor"]', (e) => e.click()); await sleep(150);
for (let i = 0; i < 4 && (await page.$('[data-a="rename"]')); i++) { await page.$eval('[data-a="rename"]', (e) => e.click()); await sleep(150); }
ok((await page.evaluate(() => nameIssues().length)) === 0, 'one tap renames in the Name Doctor clear them all');
await page.evaluate(() => closeModal());
/* 3. private things, to be looked for later: a private camera with notes, private notes and a brand on a guest device, a hub with an account hint */
const SECRETS = await page.evaluate(() => {
  const cam = D.devices.find((d) => d.type === 'camera'); cam.notes = 'CAMNOTE-7731'; cam.brand = 'CAMBRAND-7731';
  const l = D.devices.find((d) => d.type === 'light'); l.notes = 'PRIVNOTE-7731'; l.brand = 'BRAND-7731'; l.app = 'APP-7731';
  D.hubs.push({ id: 'h1', name: 'HUB-7731', app: 'APP-7731', account: 'ACCT-7731', where: 'WHERE-7731', notes: 'HUBNOTE-7731' }); save(); render();
  return [cam.name, 'CAMNOTE-7731', 'CAMBRAND-7731', 'PRIVNOTE-7731', 'BRAND-7731', 'APP-7731', 'HUB-7731', 'ACCT-7731', 'WHERE-7731', 'HUBNOTE-7731'];
});
await page.$eval('[data-a="share"]', (e) => e.click()); await sleep(400);
const url = await page.$eval('#shareUrl', (e) => e.value);
ok(url.includes('#g=') && (await page.$('.doorcard .qr svg')) !== null, `the share sheet has a link (${url.length} chars) and a QR code`);
/* 4. the link in a clean browser context: no storage, nothing of the host's */
const ctx = await browser.createBrowserContext(); const gp = await ctx.newPage(); watch(gp);
await gp.setViewport({ width: 412, height: 915, isMobile: true, hasTouch: true });
await gp.goto(url, { waitUntil: 'load' }); await sleep(500);
const guide = await gp.evaluate(async () => ({ text: document.getElementById('guest').innerText, wifiQR: !!document.querySelector('#guest .wifi .qr svg'), stored: localStorage.getItem('housebook.v1'), payload: JSON.stringify(await unpack(location.hash.slice(3))), hands: document.querySelectorAll('#guest .g-room .hand').length }));
ok(/Living Room Lights/.test(guide.text) && /By hand/.test(guide.text) && guide.wifiQR && guide.hands === 7 && guide.stored === null, `the link opens the guide cold: names, ${guide.hands} By hand lines, the Wi-Fi QR, and no house data on the guest's phone`);
const leaks = SECRETS.filter((s) => guide.text.includes(s) || guide.payload.includes(s));
ok(leaks.length === 0, 'LAW 7b: the private camera, private notes, brands, apps, hubs and account hints are in neither the guide nor the payload' + (leaks.length ? ': ' + leaks.join(', ') : ''));
/* LAW 7b, What listens and what watches: a camera the host chooses to disclose sends exactly room, name, type and the host's line */
const told = await page.evaluate(() => { const cam = D.devices.find((d) => d.type === 'camera'); cam.disclose = true; cam.discloseNote = 'Porch, faces the driveway';
  const P = guestPayload(), x = P.X.filter((e) => e[2] === 'camera'), s = JSON.stringify(P), html = guestHTML(P); cam.disclose = false; cam.discloseNote = ''; save(true);
  return { x, leak: ['CAMNOTE-7731', 'CAMBRAND-7731', 'PRIVNOTE-7731', 'BRAND-7731', 'APP-7731', 'HUB-7731', 'ACCT-7731', 'WHERE-7731', 'HUBNOTE-7731'].filter((k) => s.includes(k)), room: (D.rooms.find((r) => r.id === cam.room) || {}).name, name: cam.name, shown: html.includes('What listens and what watches') && html.includes('Porch, faces the driveway') };
});
ok(told.x.length === 1 && JSON.stringify(told.x[0]) === JSON.stringify([told.room, told.name, 'camera', 'Porch, faces the driveway']) && told.leak.length === 0 && told.shown, 'LAW 7b on a disclosed camera: the payload carries exactly its room, name, type and the host\'s line, nothing private');
/* 5. LAW 7a: a hostile link is data, never code */
const HOSTILE = '<img src=x onerror="window.__pwn=1">';
const bad = await gp.evaluate(async (H) => '#g=' + await pack({ n: H, a: 'alexa', m: '<script>window.__pwn=2<\/script>', w: ['<svg onload="window.__pwn=3">', '"><img src=y onerror="window.__pwn=4">'], R: [['<b onmouseover="window.__pwn=5">Hall</b>', [['<iframe src="javascript:window.__pwn=6">', 'nonsense-type', '<img src=z onerror="window.__pwn=7">', 'x']]]], S: [['<a href="javascript:window.__pwn=8">go</a>', 'y']], t: ['<svg onload="window.__pwn=9">'], h: ['<img src=q onerror="window.__pwn=10">', 'c'] }), HOSTILE);
await gp.goto('about:blank'); await gp.goto(site.url('housebook') + bad, { waitUntil: 'load' }); await sleep(600);
const host = await gp.evaluate(() => ({ pwn: window.__pwn, h1: (document.querySelector('#guest h1') || {}).textContent, el: document.querySelectorAll('#guest img, #guest iframe, #guest script, #guest a[href^="javascript"], #guest b[onmouseover]').length, title: document.title }));
ok(host.pwn === undefined && host.h1 === HOSTILE && host.el === 0, `LAW 7a: a hostile home name shows as text (${host.h1}) and nothing runs (no injected elements: ${host.el})`);
await ctx.close();
/* M3. a lasting link (behind ?lasting=1, against the in page mock store): lock, open, wrong key, wrong secret */
await page.goto(site.url('housebook') + '?lasting=1', { waitUntil: 'load' }); await sleep(300);
await page.$eval('#tabs button[data-tab="home"]', (e) => e.click()); await page.$eval('[data-a="share"]', (e) => e.click()); await sleep(400);
await page.$eval('#lastOn', (e) => e.click());
await page.waitForFunction(() => D.lasting && D.lasting.updated && document.getElementById('shareUrl') && document.getElementById('shareUrl').value.includes('#p='), { timeout: 10000 });
const lurl = await page.$eval('#shareUrl', (e) => e.value);
ok(/#p=[A-Za-z0-9_-]{22}\.[A-Za-z0-9_-]{43}$/.test(lurl) && !lurl.includes('lasting=1'), `Make this link last gives a short link (${lurl.length} chars) with the id and key after the #`);
const lp = await browser.newPage(); watch(lp);
const lopen = async () => { await lp.goto('about:blank'); await lp.goto(lurl, { waitUntil: 'load' }); await sleep(400); return lp.evaluate(() => document.getElementById('guest').innerText); };
let lt = await lopen();
const lpay = await lp.evaluate(async (u) => JSON.stringify((await HB_LAST.open(u.split('#p=')[1])).P), lurl);
ok(/Living Room Lights/.test(lt) && /Updated \d+ \w+/.test(lt), 'the lasting link opens the guide with its Updated date');
const lleaks = SECRETS.filter((x) => lt.includes(x) || lpay.includes(x)) .concat(await page.evaluate(() => [D.lasting.secret, D.lasting.key])).filter((x) => lpay.includes(x) || lt.includes(x));
ok(lleaks.length === 0, 'LAW 7b on the lasting link: no private field, no secret and no key inside the locked guide');
const badKey = lurl.slice(0, -1) + (lurl.endsWith('A') ? 'B' : 'A');
await lp.goto('about:blank'); await lp.goto(badKey, { waitUntil: 'load' }); await sleep(400);
ok(/damaged or was replaced/.test(await lp.evaluate(() => document.getElementById('guest').innerText)), 'a wrong key opens nothing and says so');
const forged = await page.evaluate(async () => { const L = D.lasting; try { await HB_LAST.store().update(L.id, { c: '', s: 'not-the-secret', next: await sha256hex('x'), v: L.v + 1, exp: new Date().toISOString() }); return 'accepted'; } catch (e) { return 'refused'; } });
ok(forged === 'refused', 'an update without the current secret is refused by the store rules');
/* 6. backup file, Start over, restore from the file: identical data */
const DL = mkdtempSync(join(tmpdir(), 'hb-dl-'));
const cdp = await page.createCDPSession(); await cdp.send('Browser.setDownloadBehavior', { behavior: 'allow', downloadPath: DL });
await page.evaluate(() => closeModal());
await page.$eval('#tabs button[data-tab="ledger"]', (e) => e.click()); await sleep(100);
await page.$eval('[data-a="dlBackup"]', (e) => e.click());
let file = ''; for (let i = 0; i < 50 && !file; i++) { await sleep(100); file = readdirSync(DL).find((f) => f.endsWith('.json')) || ''; }
ok(/^housebook-the-lake-house-\d{4}-\d\d-\d\d\.json$/.test(file), 'Save backup file writes ' + file);
const canon = (o) => JSON.stringify(o, (k, v) => (v && typeof v === 'object' && !Array.isArray(v) ? Object.fromEntries(Object.entries(v).sort()) : v));
const before = await page.evaluate(() => JSON.stringify(D));
await page.$eval('#wipeBtn', (e) => e.click()); await page.$eval('#wipeBtn', (e) => e.click()); await sleep(200);
ok(await page.evaluate(() => !D.setupDone && D.devices.length === 0 && !!document.getElementById('wName')), 'Start over empties the house and opens the wizard');
const inp = await page.$('#restoreFile'); await inp.uploadFile(join(DL, file)); await sleep(500);
const after = await page.evaluate(() => JSON.stringify(D));
ok(canon(JSON.parse(after)) === canon(JSON.parse(before)) && canon(JSON.parse(readFileSync(join(DL, file), 'utf8'))) === canon(JSON.parse(before)), 'restore from the file in the wizard gives back identical data (' + before.length + ' bytes)');
/* M3. the edit secrets rode in the backup: after Start over and restore, the same link still updates; then revoke */
await page.evaluate(() => { D.home.welcome = 'AFTER-RESTORE-7731'; save(); });
await page.$eval('#tabs button[data-tab="home"]', (e) => e.click()); await page.$eval('[data-a="share"]', (e) => e.click());
await page.waitForFunction(() => /Updated just now/.test((document.getElementById('lastNote') || {}).textContent || ''), { timeout: 10000 }).catch(() => {});
const sameUrl = await page.$eval('#shareUrl', (e) => e.value);
lt = await lopen();
ok(sameUrl === lurl && lt.includes('AFTER-RESTORE-7731'), 'restored on a "new phone", the same link (and printed code) shows the updated guide');
await page.$eval('#lastOn', (e) => e.click()); await page.waitForFunction(() => !D.lasting.id, { timeout: 10000 }); await sleep(300);
lt = await lopen();
ok(/switched this guide off/.test(lt) && !lt.includes('AFTER-RESTORE-7731'), 'switching it off empties the box: the old link says so and shows nothing');
await lp.close(); await page.evaluate(() => closeModal());
/* 7. the five printed pieces */
await page.emulateMediaType('print'); const pages = {};
for (const k of ['guide', 'door', 'fridge', 'labels', 'ledger']) {
  await page.evaluate((k) => window.HB.preparePrint(k), k);
  const buf = Buffer.from(await page.pdf({ preferCSSPageSize: true, printBackground: true }));
  pages[k] = +((buf.toString('latin1').match(/\/Type \/Pages[^]*?\/Count (\d+)/) || [])[1] || 0);
}
await page.emulateMediaType('screen');
const doors = {};
for (const l of ['classic', 'modern', 'cabin']) {
  const want = await page.evaluate(async (l) => { D.home.look = l; return (await window.HB.preparePrint('door')).pages; }, l);
  const buf = Buffer.from(await page.pdf({ preferCSSPageSize: true, printBackground: true }));
  doors[l] = [+((buf.toString('latin1').match(/\/Type \/Pages[^]*?\/Count (\d+)/) || [])[1] || 0), want];
}
await page.evaluate(() => { D.home.look = 'classic'; save(true); });
ok(pages.guide >= 1 && pages.door >= 1 && pages.fridge === 1 && pages.labels === 1 && pages.ledger >= 1 && Object.values(doors).every(([got, want]) => got === want && got >= 1 && got <= 2), 'five PDFs: ' + JSON.stringify(pages) + '; the door card in each look, pages printed and planned (front, plus the Wi-Fi back when the guide code needs the room): ' + JSON.stringify(doors));
/* M4: reminders, the log, a photo, a second home, the Spanish guide, and a v1 phone migrating in place */
const m4 = await page.evaluate(async () => {
  const lock = D.devices.find((d) => d.type === 'lock'); lock.battery = '4x AA'; lock.batteryDate = '2026-01-10';
  const lamp = D.devices.find((d) => d.type === 'lamp'); lamp.filter = 'Shade'; lamp.filterDate = '2026-01-01'; lamp.filterMonths = 6;
  D.log.push({ id: 'lg1', date: today(), what: 'Kitchen lights ignored Alexa', fix: 'Wall switch back on.', dev: '' }); save(); tab = 'ledger'; render();
  const ics = icsFile();
  document.querySelector('[data-a="logPromote"][data-id="lg1"]').click();
  const c = document.createElement('canvas'); c.width = 1200; c.height = 900; const x = c.getContext('2d'); x.fillStyle = '#c9b'; x.fillRect(0, 0, 1200, 900);
  const blob = await new Promise((r) => c.toBlob(r, 'image/png'));
  const light = D.devices.find((d) => d.type === 'light' && d.guest); await photoSet(light.id, blob);
  const back = JSON.parse(await backupJSON()), preview = guestHTML(await withPhotos(guestPayload(), 800, 0.8)), link = JSON.stringify(guestPayload());
  const first = D.hid; addHome(); D.home.name = 'Second Home'; D.setupDone = true; save(); const two = BOOK.homes.length; switchHome(first);
  D.home.lang = 'es'; const es = guestHTML(guestPayload()); D.home.lang = 'en'; save(true);
  return { ics: (ics.match(/BEGIN:VEVENT/g) || []).length === 2 && /RRULE:FREQ=MONTHLY;INTERVAL=12/.test(ics) && /RRULE:FREQ=MONTHLY;INTERVAL=6/.test(ics) && ics.endsWith('END:VCALENDAR\r\n'),
    promoted: D.home.trouble.some((t) => /^If kitchen lights ignored Alexa: Wall switch back on\.$/.test(t)), photo: !!(back._photos && back._photos[light.id]) && /class="g-photo"/.test(preview) && !/data:image/.test(link),
    homes: two === 2 && BOOK.homes.length === 2 && D.home.name === 'The Lake House', es: /A mano:/.test(es) && /Si algo no funciona/.test(es) && /lang="en"/.test(es) && /en ingl/.test(es) };
});
ok(m4.ics && m4.promoted, 'a calendar file with one repeating event per battery and filter, and a fix from the log promoted into the guide');
ok(m4.photo, 'a switch photo shows in the guide preview, rides in the backup file, and stays out of a plain link');
ok(m4.homes && m4.es, 'a second home keeps the first intact; the Spanish guide translates its own words and keeps the phrases in English');
const v1 = await page.evaluate(() => { const o = JSON.parse(JSON.stringify(D)); delete o.hid; o.v = 1; localStorage.setItem('housebook.v1', JSON.stringify(o)); return o.home.name; });
await page.reload({ waitUntil: 'load' }); await sleep(300); await page.evaluate(() => save(true));
const mig = await page.evaluate(() => { const b = JSON.parse(localStorage.getItem('housebook.v1')); return { v: b.v, n: b.homes.length, name: D.home.name, devs: D.devices.length }; });
ok(mig.v === 2 && mig.n === 1 && mig.name === v1 && mig.devs === 8, 'a v1 phone migrates in place to a one home book with nothing lost');
/* M5: the three looks reach print, and the bridge to Home Inventory goes through Home Inventory's own sanitizer */
const looks = await page.evaluate(async () => { const out = []; for (const l of ['classic', 'modern', 'cabin']) { D.home.look = l; await window.HB.preparePrint('door'); out.push(document.getElementById('printArea').className); } D.home.look = 'classic'; save(true); return out; });
ok(looks.every((c, i) => c.includes('look-' + ['classic', 'modern', 'cabin'][i])), 'each of the three looks reaches the printed door card');
const invTxt = await page.evaluate(() => inventoryJSON()), inv = sanitizeInventory(JSON.parse(invTxt)), devs = await page.evaluate(() => D.devices.map((d) => d.name));
ok(inv.items.length === devs.length && devs.every((n) => inv.items.some((i) => i.name === n)) && inv.rooms.length === 4 && !['CAMNOTE-7731', 'PRIVNOTE-7731', 'HUB-7731', 'ACCT-7731', 'WHERE-7731', 'HUBNOTE-7731'].some((x) => invTxt.includes(x)), `Home Inventory's own sanitizer takes the export: ${inv.items.length} items in ${inv.rooms.length} rooms, no private note, hub or account hint`);
/* M2: bulk add guesses and the Home Assistant mapping (pure, in the page) */
const m2 = await page.evaluate(() => ({ bulk: bulkParse('Kitchen: lights, coffee maker\nSunroom: ceiling fan and tv').items.map((i) => i.room + '/' + i.type + '/' + i.name).join(';'),
  ha: (HB_HA.parse('{"hb":1,"areas":["Hall"],"entities":[{"n":"Hall Light","d":"light","a":"Hall"},{"n":"Big TV","d":"media_player","c":"tv"},{"n":"Garage","d":"cover","c":"garage"},{"n":"Net","d":"binary_sensor","c":"connectivity"}]}') || { items: [] }).items.map((i) => i.type).join(',') }));
ok(m2.bulk === 'Kitchen/light/Kitchen Lights;Kitchen/plug/Coffee Maker;Sunroom/fan/Ceiling Fan;Sunroom/tv/Sunroom TV' && m2.ha === 'light,tv,garage', 'bulk add guesses types and names, and the Home Assistant answer maps (' + m2.ha + ')');
/* 8. the room: overflow, button size, the foot, zero errors, nothing off origin */
await page.$eval('#tabs button[data-tab="home"]', (e) => e.click()); await sleep(150);
const ov = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
const small = await page.evaluate(() => { let n = 0; document.querySelectorAll('button, .btn').forEach((b) => { const r = b.getBoundingClientRect(); if (r.width && r.height && r.height < 44) n++; }); return n; });
ok(ov <= 2 && small === 0, `no horizontal overflow (${ov} px) and no button under 44 px (${small})`);
ok(/housebook-v\d+/.test(await page.$eval('.buildtag', (e) => e.textContent)) && (await page.$('.foot a[href="privacy.html"]')) !== null, 'the studio foot and build tag');
ok(errors.length === 0, 'zero page errors' + (errors.length ? ': ' + errors.join(' ; ') : ''));
ok(off.length === 0, 'zero off origin requests' + (off.length ? ': ' + off.slice(0, 5).join(' ') : ''));
await browser.close(); site.close();
console.log(fails ? `\nHOUSEBOOK SMOKE: ${fails} FAILED` : `\nHOUSEBOOK SMOKE OK (taps: four rooms, eight devices, by hand notes and Wi-Fi: ${totalTaps})`);
process.exit(fails ? 1 : 0);
