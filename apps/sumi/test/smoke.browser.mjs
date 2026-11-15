/* SUMI in a real browser through the studio's static server (390 x 800, a phone): sixteen old prints moved into the
   new gallery, the Nonpareil pattern worked live, 6 fold symmetry with metallic inks by hand, undo and redo, a print
   laid and kept, a gold frame, Print size, SVG and share card, the Stephen seal carved, a Chevron lesson step traced, the Sample book, the print signed, the tray back after a reload, the studio
   foot and build tag, the worker, zero page errors and zero requests off the origin. Chrome comes from the fleet's
   puppeteer (DUCTUS's launch lines).
   node apps/sumi/test/smoke.browser.mjs           the one shot (the seal) goes to $SHOTS or /tmp/sumi-shots */
import { createRequire } from 'node:module';
import { mkdirSync } from 'node:fs';
import { serveApps } from '../../../design/harness.mjs';
const require = createRequire('/workspaces/lucid-winds/package.json');
let puppeteer; try { puppeteer = require('/workspaces/sws-tools/node_modules/puppeteer'); } catch (e) { puppeteer = require('/workspaces/lucid-winds/node_modules/puppeteer'); }
const OUT = process.env.SHOTS || '/tmp/sumi-shots'; mkdirSync(OUT, { recursive: true });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let fails = 0; const ok = (c, m) => { console.log((c ? '  PASS  ' : '  FAIL  ') + m); if (!c) fails++; };
const site = await serveApps();
const browser = await puppeteer.launch({ args: ['--no-sandbox', '--disable-gpu'] });
const page = await browser.newPage(); const errors = [], offOrigin = [];
page.on('pageerror', (e) => errors.push('pageerror: ' + String(e).split('\n')[0]));
page.on('console', (m) => { if (m.type() === 'error') errors.push('console: ' + m.text().slice(0, 200)); });
page.on('requestfailed', (r) => { if (!/^(data|blob):/.test(r.url())) errors.push('requestfailed: ' + r.url().slice(0, 120)); });
page.on('request', (r) => { const u = r.url(); if (!/^(data|blob):/.test(u) && !u.startsWith('http://127.0.0.1:' + site.port + '/')) offOrigin.push(u.slice(0, 120)); });
await page.setViewport({ width: 390, height: 800, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
const until = async (fn, ms = 60000) => { const t = Date.now(); while (Date.now() - t < ms) { if (await page.evaluate(fn)) return true; await sleep(100); } return false; };
await page.goto(site.url('sumi'), { waitUntil: 'load', timeout: 30000 });
/* a clean slate, then the prototype's old storage: sixteen thumbnails in localStorage */
await page.evaluate(async () => {
  localStorage.clear(); await new Promise((r) => { const q = indexedDB.deleteDatabase('sumi'); q.onsuccess = q.onerror = q.onblocked = r; });
  const c = document.createElement('canvas'); c.width = 120; c.height = 160; const x = c.getContext('2d'); const g = [];
  for (let i = 0; i < 16; i++) { x.fillStyle = 'hsl(' + i * 22 + ',50%,50%)'; x.fillRect(0, 0, 120, 160); g.push({ src: c.toDataURL('image/jpeg', 0.8), name: 'Old ' + (i + 1) + ' · Nov 1' }); }
  localStorage.setItem('sumi.prints2', JSON.stringify(g));
});
await page.reload({ waitUntil: 'load' }); await sleep(400);
ok(await page.evaluate(() => document.getElementById('introView').classList.contains('show')), 'a first visit opens on the three line card');
await page.click('#introGo');
const t = await (await page.$('#tray')).boundingBox(); const X = t.x, Y = t.y, Wt = t.width, Ht = t.height;
/* a classic pattern, worked live */
await page.evaluate(() => __sumi.runRecipe(__sumi.RECIPES.find((r) => r.name === 'Nonpareil'), 7));
ok(await until(() => __sumi.queue.length === 0), 'the Nonpareil pattern ran to the end');
const np = await page.evaluate(() => ({ drops: __sumi.drops.length, pts: __sumi.totalPts() }));
ok(np.drops > 100 && np.pts > 10000, `Nonpareil: ${np.drops} drops, ${np.pts} points`);
/* symmetry and metallic inks by hand */
await page.click('#clearBtn'); await page.evaluate(() => { __sumiX.setPal(9); __sumiX.setSym(3); });
for (const [k, fx, fy, hold] of [[1, 0.5, 0.28, 700], [2, 0.62, 0.36, 500], [3, 0.5, 0.18, 400]]) {
  await page.click(`#palette .sw:nth-child(${k})`);
  await page.mouse.move(X + Wt * fx, Y + Ht * fy); await page.mouse.down(); await sleep(hold); await page.mouse.up();
}
await page.evaluate(() => __sumiX.setTool('stylus'));
await page.mouse.move(X + Wt * 0.5, Y + Ht * 0.1); await page.mouse.down();
for (let i = 1; i < 40; i++) await page.mouse.move(X + Wt * 0.5, Y + Ht * 0.1 + i * 4);
await page.mouse.up(); await sleep(200);
const sym = await page.evaluate(() => __sumi.drops.length);
ok(sym >= 18, `6 fold symmetry by hand: ${sym} drops`);
const ur = await page.evaluate(() => { const a = __sumi.drops.length; __sumiX.undo(); const b = __sumi.drops.length; __sumiX.redo(); return [a, b, __sumi.drops.length]; });
ok(ur[0] === ur[2], `undo and redo come back to the same tray (${ur.join(' > ')})`);
/* lay paper, keep the print */
await page.click('#paperBtn'); await sleep(200); await page.click('#doLay');
ok(await until(() => (__sumi.current.src || '').startsWith('data:image') && __sumi.current.idx > 0, 8000), 'a print came up and was kept');
await page.evaluate(() => [...document.querySelectorAll('#frames .chip')].find((b) => b.textContent === 'Gold frame').click());
const before = await page.evaluate(() => __sumi.current.src.length);
ok(await until(() => __sumi.current.src !== __sumi.current.base, 6000), 'the gold frame was applied (' + before + ' bytes of print)');
/* the same print pulled at Print size (framed), as SVG, and as a share card */
const big = await page.evaluate(async () => { const b = await __sumi.renderLarge('print'); const bm = b && await createImageBitmap(b); const svg = __sumi.inkSVG(__sumi.current.ink); const card = await __sumi.makeCard(); return { drops: __sumi.current.ink.drops.length, w: bm && bm.width, mb: b && +(b.size / 1e6).toFixed(1), paths: svg.paths, svgKB: Math.round(svg.text.length / 1024), card: [card.width, card.height] }; });
ok(big.w > 3300 && big.paths === big.drops && big.card[0] === 1080 && big.card[1] === 1350, `Print size framed ${big.w} px wide (${big.mb} MB), SVG ${big.paths} paths for ${big.drops} drops (${big.svgKB} KB), share card ${big.card.join(' x ')}`);
/* sign and seal */
await page.click('.vtabs[data-group="pv"] .chip[data-pane="pv-sign"]'); await page.click('#signBtn'); await sleep(500);
await page.evaluate(() => document.querySelector('.tabs .chip[data-tab="seal"]').click());
await page.type('#sealName', 'Stephen'); await sleep(900);
const reading = await page.evaluate(() => document.getElementById('sealReading').textContent);
ok(reading === 'Reads: スティーブン', 'the seal spells Stephen the Japanese way, from the name table (' + reading + ')');
const five = await page.evaluate(() => ['hangul', 'arabic', 'greek', 'cyrillic'].map((s) => __sumi.spellName(s, 'Stephen')).join(' '));
ok(five === '스티븐 ستيفن Στίβεν Стивен', 'and in the other four scripts: ' + five);
await page.screenshot({ path: OUT + '/seal.png' });
await page.click('#sealUse'); await sleep(500);
await page.click('#signDone'); await sleep(800);
ok(await page.evaluate(() => /^✒︎ /.test(document.getElementById('printName').textContent)), 'the print is signed');
await page.click('#closePrint');
/* the gallery: the old sixteen plus this one */
await page.click('#galBtn'); await until(() => document.querySelectorAll('#gal img').length > 0, 4000);
const gal = await page.evaluate(() => ({ n: document.querySelectorAll('#gal img').length, key: localStorage.getItem('sumi.prints2'), line: document.getElementById('galStore').textContent }));
ok(gal.n === 17 && gal.key === null, `the gallery holds the sixteen old prints and the new one (${gal.n}), the old key is gone; "${gal.line}"`);
await page.click('#closeGal');
/* the Apprenticeship: Chevron, the master lays the inks, the player traces the first ghost line with the stylus */
await page.evaluate(() => __sumi.startLesson('chevron'));
ok(await until(() => __sumi.lesson && !__sumi.lesson.waiting && __sumi.lesson.i === 1, 30000), 'Chevron lesson: the master laid the inks, step 2 waits for the player');
await page.screenshot({ path: OUT + '/lesson.png' });
await page.evaluate(() => __sumiX.setTool('stylus'));
const gl = await page.evaluate(() => { const L = __sumi.lesson, g = __sumi.ghostSeg(L.steps[L.i]); const st = __sumi.ghostStart(g); return [__sumi.toClient(st[0], st[1]), __sumi.toClient(g[2], g[3])]; });
await page.mouse.move(gl[0][0], gl[0][1]); await page.mouse.down();
for (let i = 1; i <= 30; i++) await page.mouse.move(gl[0][0] + (gl[1][0] - gl[0][0]) * i / 30, gl[0][1] + (gl[1][1] - gl[0][1]) * i / 30);
await page.mouse.up(); await sleep(200);
ok(await page.evaluate(() => __sumi.lesson && __sumi.lesson.i === 2), 'a traced ghost line counts and the lesson moves to step 3');
await page.click('#lessonLeave');
/* the Sample book and today's rule */
await page.click('#patBtn'); await sleep(200); await page.click('.vtabs[data-group="pt"] .chip[data-pane="pt-book"]'); await until(() => document.querySelectorAll('.bookPage').length > 0, 4000);
const book = await page.evaluate(() => ({ pages: document.querySelectorAll('.bookPage').length, count: document.getElementById('bookCount').textContent }));
ok(book.pages === 16, `the Sample book has ${book.pages} pages (${book.count})`);
await page.click('#closePat');
/* a reload in the middle of a tray: the ink comes back */
await page.evaluate(() => __sumi.runRecipe(__sumi.RECIPES.find((r) => r.name === 'Battal'), 3));
await until(() => __sumi.queue.length === 0);
await sleep(2600);
const mid = await page.evaluate(() => ({ d: __sumi.drops.length, p: __sumi.totalPts() }));
await page.reload({ waitUntil: 'load' }); await sleep(800);
const back = await page.evaluate(() => ({ d: __sumi.drops.length, p: __sumi.totalPts(), intro: document.getElementById('introView').classList.contains('show') }));
ok(back.d === mid.d && back.p === mid.p && !back.intro, `reload mid tray: ${back.d} of ${mid.d} drops and ${back.p} of ${mid.p} points back, no first visit card`);
/* the studio shell */
const chrome = await page.evaluate(() => ({ foot: [...document.querySelectorAll('.foot')].map((f) => f.textContent).join(' | '), tag: document.getElementById('buildTag').textContent, priv: !!document.querySelector('.foot a[href="privacy.html"]'), canon: document.querySelector('link[rel=canonical]').href, vp: document.querySelector('meta[name=viewport]').content }));
ok(/Sky Wolf Studio/.test(chrome.foot) && chrome.priv && /^sumi-v\d+$/.test(chrome.tag) && chrome.canon === 'https://skywolfstudio.com/sumi/' && !/user-scalable=no|maximum-scale/.test(chrome.vp), 'the studio foot, Privacy, canonical address, zoom allowed and the build tag ' + chrome.tag);
const sw = await page.evaluate(() => navigator.serviceWorker.getRegistration().then((r) => !!r).catch(() => false));
ok(sw, 'the service worker registered');
const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
ok(overflow <= 2, 'no horizontal overflow at 390 px (' + overflow + ' px)');
ok(offOrigin.length === 0, 'zero requests off the origin' + (offOrigin.length ? ': ' + offOrigin.slice(0, 3).join(' ') : ''));
ok(errors.length === 0, 'zero page errors' + (errors.length ? ': ' + errors.join(' ; ') : ''));
await browser.close(); site.close();
console.log(fails ? `\nSUMI SMOKE: ${fails} FAILED` : '\nSUMI SMOKE OK');
process.exit(fails ? 1 : 0);
