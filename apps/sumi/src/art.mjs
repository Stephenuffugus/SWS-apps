/* SUMI's own face, rendered by its own engine (no outside art): node apps/sumi/src/art.mjs [icons]   (icons: the icons and thumb only)
   icons/ icon-192, icon-512, maskable-512, apple-touch-icon (French Curl in Gilt, seed 7, square tray);
   marketing/ og-1200x630.jpg (Peacock in Gilt, seed 7, landscape tray), thumb-512.png, and six store shots
   (1080 x 2340, the app itself at 360 x 780 at 3x): the tray, symmetry by hand, a lesson, a gold frame, the seal,
   the Sample book. Fixed seeds and the Gilt palette, so a rerun gives the same pictures. */
import { createRequire } from 'node:module';
import { writeFileSync, mkdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { serveApps } from '../../../design/harness.mjs';
const require = createRequire('/workspaces/lucid-winds/package.json');
let puppeteer; try { puppeteer = require('/workspaces/sws-tools/node_modules/puppeteer'); } catch (e) { puppeteer = require('/workspaces/lucid-winds/node_modules/puppeteer'); }
const APP = join(dirname(fileURLToPath(import.meta.url)), '..'); mkdirSync(join(APP, 'marketing'), { recursive: true });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const save = (rel, dataURL) => { writeFileSync(join(APP, rel), Buffer.from(dataURL.split(',')[1], 'base64')); console.log('  wrote ' + rel); };
const site = await serveApps(); const browser = await puppeteer.launch({ args: ['--no-sandbox', '--disable-gpu'] });
const page = await browser.newPage(); const errors = []; page.on('pageerror', (e) => errors.push(String(e).split('\n')[0]));
await page.setViewport({ width: 360, height: 780, deviceScaleFactor: 3, isMobile: true, hasTouch: true });
await page.goto(site.url('sumi'), { waitUntil: 'load' });
await page.evaluate(async () => { localStorage.clear(); localStorage.setItem('sumi.intro', '1'); await new Promise((r) => { const q = indexedDB.deleteDatabase('sumi'); q.onsuccess = q.onerror = q.onblocked = r; }); });
await page.reload({ waitUntil: 'load' }); await sleep(600);
const until = async (fn, ms = 120000) => { const t = Date.now(); while (Date.now() - t < ms) { if (await page.evaluate(fn)) return; await sleep(100); } };
const recipe = async (id, seed) => { await page.evaluate((id, seed) => { __sumiX.setPal(9); __sumi.runRecipe(__sumi.RECIPES.find((r) => r.id === id), seed); }, id, seed); await until(() => __sumi.queue.length === 0); await sleep(300); };
/* icons and the hub thumb: a pulled print, not a texture. Suminagashi in Gilt (seed 7, square tray): a few large
   rings that still read at 173 px; a thin paper margin around the sheet; the app's vermilion seal carved with スミ
   (white on red) in the lower right, about a quarter of the width. The maskable icon bleeds the ink to the edge and
   keeps the seal inside the safe circle (80% of the width). */
await page.evaluate(() => __sumi.newTray('square')); await recipe('sumi', 7);
const icons = await page.evaluate(async () => {
  await document.fonts.load('700 200px "Noto Serif JP"', 'スミ');
  const load = (s) => new Promise((r) => { const i = new Image(); i.onload = () => r(i); i.src = s; });
  const art = await load(__sumi.renderInk(1024)); const out = {};
  const seal = (w) => { /* the app's seal: vermilion square, the name carved out, worn edges */
    const c = document.createElement('canvas'); c.width = c.height = w; const x = c.getContext('2d'), pad = w * 0.06, red = '#b8261a';
    x.beginPath(); x.roundRect(pad, pad, w - 2 * pad, w - 2 * pad, w * 0.06); x.fillStyle = red; x.fill();
    x.fillStyle = '#f6f1e6'; x.textAlign = 'center'; x.textBaseline = 'middle';
    const fs = (w - 2 * pad) * 0.44; x.font = '700 ' + fs + 'px "Noto Serif JP", serif';
    x.fillText('ス', w / 2, w / 2 - fs * 0.5); x.fillText('ミ', w / 2, w / 2 + fs * 0.52); x.globalCompositeOperation = 'destination-out';
    let sd = 7; const R = () => { sd = (sd * 16807) % 2147483647; return sd / 2147483647; };
    if (w >= 96) { for (let i = 0; i < w * 0.6; i++) { const a = R() * 6.283, rr = (w / 2 - pad) * (0.97 + R() * 0.06); x.globalAlpha = R() * 0.6; x.beginPath(); x.arc(w / 2 + Math.cos(a) * rr * 1.05, w / 2 + Math.sin(a) * rr * 1.05, R() * w * 0.012, 0, 7); x.fill(); } }
    x.globalAlpha = 1; x.globalCompositeOperation = 'source-over'; return c; };
  const print = (n) => { /* a thin paper margin round the sheet, the seal pressed on in the lower right */
    const c = document.createElement('canvas'); c.width = c.height = n; const x = c.getContext('2d'), m = Math.max(4, Math.round(n * 0.045));
    x.fillStyle = '#f3eee3'; x.fillRect(0, 0, n, n);
    x.drawImage(art, m, m, n - 2 * m, n - 2 * m);
    x.strokeStyle = 'rgba(60,45,30,.25)'; x.lineWidth = Math.max(1, n / 512); x.strokeRect(m + 0.5, m + 0.5, n - 2 * m - 1, n - 2 * m - 1);
    const sw = Math.round(n * 0.25), s = seal(sw * 2); x.globalAlpha = 0.96; x.drawImage(s, n - m - sw - n * 0.03, n - m - sw - n * 0.03, sw, sw); x.globalAlpha = 1;
    return c; };
  const mask = (n) => { /* full bleed ink; the seal sits inside the 80% safe circle */
    const c = document.createElement('canvas'); c.width = c.height = n; const x = c.getContext('2d');
    x.drawImage(art, 0, 0, n, n); const sw = Math.round(n * 0.22), s = seal(sw * 2), cx = n * 0.64; x.drawImage(s, cx - sw / 2, cx - sw / 2, sw, sw); return c; };
  const png = (c) => c.toDataURL('image/png');
  out.i512 = png(print(512)); out.i192 = png(print(192)); out.apple = png(print(180)); out.thumb = png(print(512)); out.mask = png(mask(512));
  return out; });
save('icons/icon-512.png', icons.i512); save('icons/icon-192.png', icons.i192); save('icons/maskable-512.png', icons.mask); save('icons/apple-touch-icon.png', icons.apple); save('marketing/thumb-512.png', icons.thumb);
if (process.argv[2] === 'icons') { if (errors.length) console.log('PAGE ERRORS: ' + errors.join(' ; ')); await browser.close(); site.close(); process.exit(0); }
/* the 1200 x 630 card: Peacock, landscape tray */
await page.evaluate(() => __sumi.newTray('landscape')); await recipe('peacock', 7);
const card = await page.evaluate(async () => {
  await document.fonts.load('500 120px "Cormorant Garamond"', 'SUMI'); await document.fonts.load('500 34px Inter', 'Float');
  const load = (s) => new Promise((r) => { const i = new Image(); i.onload = () => r(i); i.src = s; });
  const art = await load(__sumi.renderInk(1400)); const c = document.createElement('canvas'); c.width = 1200; c.height = 630; const x = c.getContext('2d');
  const k = Math.max(1200 / art.width, 630 / art.height); x.drawImage(art, (1200 - art.width * k) / 2, (630 - art.height * k) / 2, art.width * k, art.height * k);
  const g = x.createLinearGradient(0, 330, 0, 630); g.addColorStop(0, 'rgba(28,26,23,0)'); g.addColorStop(0.45, 'rgba(28,26,23,.86)'); g.addColorStop(1, 'rgba(28,26,23,.96)'); x.fillStyle = g; x.fillRect(0, 330, 1200, 300);
  x.fillStyle = '#efe6d6'; x.font = '500 112px "Cormorant Garamond", serif'; x.letterSpacing = '22px'; x.fillText('SUMI', 64, 528);
  x.letterSpacing = '0px'; x.font = '500 34px Inter, sans-serif'; x.fillStyle = 'rgba(239,230,214,.85)'; x.fillText('Float ink on water. Pull a print you will want to frame.', 68, 584);
  return c.toDataURL('image/jpeg', 0.9); });
save('marketing/og-1200x630.jpg', card);
/* six store shots, the app itself */
const shot = async (n, name) => { await sleep(500); await page.screenshot({ path: join(APP, `marketing/store-${n}-${name}.png`) }); console.log(`  wrote marketing/store-${n}-${name}.png`); };
await page.evaluate(() => __sumi.newTray('portrait')); await recipe('peacock', 7); await shot(1, 'tray');
await page.click('#clearBtn'); await page.evaluate(() => { __sumiX.setPal(9); __sumiX.setSym(3); });
const t = await (await page.$('#tray')).boundingBox();
for (const [k, fx, fy, hold] of [[1, 0.5, 0.3, 900], [2, 0.6, 0.38, 700], [6, 0.5, 0.2, 600], [4, 0.56, 0.45, 500]]) { await page.click(`#palette .sw:nth-child(${k})`); await page.mouse.move(t.x + t.width * fx, t.y + t.height * fy); await page.mouse.down(); await sleep(hold); await page.mouse.up(); }
await page.evaluate(() => __sumiX.setTool('stylus')); await page.mouse.move(t.x + t.width * 0.5, t.y + t.height * 0.08); await page.mouse.down();
for (let i = 1; i < 50; i++) await page.mouse.move(t.x + t.width * 0.5, t.y + t.height * 0.08 + i * 3.5); await page.mouse.up(); await shot(2, 'symmetry');
await page.evaluate(() => { __sumiX.setSym(0); __sumi.startLesson('peacock'); }); await until(() => __sumi.lesson && !__sumi.lesson.waiting); await shot(3, 'lesson');
await page.click('#lessonSkip'); await until(() => __sumi.lesson && !__sumi.lesson.waiting);
await page.evaluate(() => { __sumi.startLesson('peacock'); }); await page.evaluate(() => document.getElementById('lessonLeave').click());
await recipe('peacock', 7); await page.click('#paperBtn'); await sleep(300); await page.click('#doLay'); await until(() => __sumi.current.idx > 0, 20000);
await page.evaluate(() => { document.getElementById('printTitle').value = 'Gilt feathers'; document.getElementById('printTitle').dispatchEvent(new Event('input')); [...document.querySelectorAll('#frames .chip')].find((b) => b.textContent === 'Gold frame').click(); });
await sleep(1500); await shot(4, 'gold-frame');
await page.evaluate(() => document.querySelector('.vtabs[data-group="pv"] .chip[data-pane="pv-sign"]').click()); await page.click('#signBtn'); await sleep(600);
await page.evaluate(() => document.querySelector('.tabs .chip[data-tab="seal"]').click()); await page.type('#sealName', 'Stephen'); await sleep(1200);
await page.evaluate(() => { document.getElementById('signView').scrollTop = 0; }); await shot(5, 'seal');
await page.click('#signCancel'); await page.click('#closePrint');
/* two more pages filled before the book is shot: today's tray and a Battal */
for (const which of ['today', 'battal']) { if (which === 'today') { await page.evaluate(() => { __sumi.runToday ? __sumi.runToday() : null; }); await until(() => __sumi.queue.length === 0); } else await recipe('battal', 3); await page.click('#paperBtn'); await sleep(300); await page.click('#doLay'); await sleep(3500); await page.click('#closePrint'); }
await page.click('#patBtn'); await sleep(300); await page.evaluate(() => document.querySelector('.vtabs[data-group="pt"] .chip[data-pane="pt-book"]').click()); await sleep(1500);
await page.evaluate(() => { document.getElementById('patView').scrollTop = 0; }); await shot(6, 'sample-book');
if (errors.length) console.log('PAGE ERRORS: ' + errors.join(' ; '));
await browser.close(); site.close();
