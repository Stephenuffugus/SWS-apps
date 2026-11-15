/* SUMI speed probe (M2). CPU throttled 4x over CDP, 390 x 800 at 2x, a fresh page:
   (a) the Nonpareil recipe, seed 7, worked to the end;
   (b) forty comb drag steps (Medium comb) under 6 fold symmetry across that tray;
   (c) two seconds of swirl held at the centre (symmetry off).
   The MATH (tine, vortex, displaceForDrop, refine) is timed apart from the PAINT (paintInk), per frame.
   node apps/sumi/test/perf.browser.mjs <label>      writes $OUT/<label>.json and $OUT/<label>-ink.png (Nonpareil's ink)
   node apps/sumi/test/perf.browser.mjs <label> <baseline-ink.png>   also compares the picture: the share of pixels
   that differ by more than 8 levels (the plan's bar is under 1%).  $OUT defaults to /tmp/sumi-perf.
   This box has no GPU: the numbers compare before with after, they do not promise a frame rate. */
import { createRequire } from 'node:module';
import { mkdirSync, writeFileSync, readFileSync } from 'node:fs';
import { serveApps } from '../../../design/harness.mjs';
const require = createRequire('/workspaces/lucid-winds/package.json');
let puppeteer; try { puppeteer = require('/workspaces/sws-tools/node_modules/puppeteer'); } catch (e) { puppeteer = require('/workspaces/lucid-winds/node_modules/puppeteer'); }
const [label = 'run', baseline] = process.argv.slice(2);
const OUT = process.env.OUT || '/tmp/sumi-perf'; mkdirSync(OUT, { recursive: true });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const site = await serveApps();
const browser = await puppeteer.launch({ args: ['--no-sandbox', '--disable-gpu'] });
const page = await browser.newPage(); const errors = [];
page.on('pageerror', (e) => errors.push(String(e).split('\n')[0]));
await page.setViewport({ width: 390, height: 800, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
await page.goto(site.url('sumi'), { waitUntil: 'load' });
await page.evaluate(async () => { localStorage.clear(); localStorage.setItem('sumi.intro', '1'); await new Promise((r) => { const q = indexedDB.deleteDatabase('sumi'); q.onsuccess = q.onerror = q.onblocked = r; }); });
await page.reload({ waitUntil: 'load' }); await sleep(600);
const cdp = await page.createCDPSession(); await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
const until = async (fn, ms = 300000) => { const t = Date.now(); while (Date.now() - t < ms) { if (await page.evaluate(fn)) return true; await sleep(100); } return false; };
const begin = () => page.evaluate(() => { const P = __sumi.PERF; P.math = P.paint = P.fm = P.fp = 0; P.frames = []; P.on = true; return __sumi.totalPts(); });
const end = async (name, pts0, t0) => {
  const r = await page.evaluate(() => { const P = __sumi.PERF; P.on = false; return { math: P.math, paint: P.paint, frames: P.frames, pts: __sumi.totalPts(), drops: __sumi.drops.length }; });
  const fm = r.frames.map((f) => f[0]).sort((a, b) => a - b), n = fm.length;
  const row = { case: name, wall_ms: Date.now() - t0, math_ms: +r.math.toFixed(1), paint_ms: +r.paint.toFixed(1), frames: n,
    frame_math_max: +(fm[n - 1] || 0).toFixed(1), frame_math_p95: +(fm[Math.floor(n * 0.95)] || 0).toFixed(1), frames_over_16: fm.filter((x) => x > 16).length,
    pts_before: pts0, pts_after: r.pts, drops: r.drops, segK_max: +Math.max(1, ...r.frames.map((f) => f[2] || 1)).toFixed(2) };
  console.log(JSON.stringify(row)); return row;
};
const rows = [];
/* (a) */
let t0 = Date.now(), p0 = await begin();
await page.evaluate(() => __sumi.runRecipe(__sumi.RECIPES.find((r) => r.name === 'Nonpareil'), 7));
await until(() => __sumi.queue.length === 0);
rows.push(await end('a nonpareil', p0, t0));
await cdp.send('Emulation.setCPUThrottlingRate', { rate: 1 });
const ink = await page.evaluate(() => __sumi.renderInk(1100));
writeFileSync(`${OUT}/${label}-ink.png`, Buffer.from(ink.split(',')[1], 'base64'));
let diff = null;
if (baseline) {
  const base = 'data:image/png;base64,' + readFileSync(baseline).toString('base64');
  diff = await page.evaluate(async (a, b) => {
    const load = (s) => new Promise((r) => { const i = new Image(); i.onload = () => r(i); i.src = s; });
    const [A, B] = await Promise.all([load(a), load(b)]); if (A.width !== B.width || A.height !== B.height) return { size: [A.width, A.height, B.width, B.height] };
    const px = (I) => { const c = document.createElement('canvas'); c.width = I.width; c.height = I.height; const x = c.getContext('2d'); x.drawImage(I, 0, 0); return x.getImageData(0, 0, I.width, I.height).data; };
    const da = px(A), db = px(B); let n = 0; for (let i = 0; i < da.length; i += 4) if (Math.max(Math.abs(da[i] - db[i]), Math.abs(da[i + 1] - db[i + 1]), Math.abs(da[i + 2] - db[i + 2])) > 8) n++;
    return { pixels: da.length / 4, over8: n, share_pct: +(100 * n / (da.length / 4)).toFixed(3) };
  }, ink, base);
  console.log('picture vs baseline: ' + JSON.stringify(diff));
}
await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
/* (b) */
const box = await (await page.$('#tray')).boundingBox();
await page.evaluate(() => { __sumiX.setSym(3); __sumiX.setTool('comb'); }); await sleep(300);
t0 = Date.now(); p0 = await begin();
await page.mouse.move(box.x + box.width * 0.1, box.y + box.height * 0.5); await page.mouse.down();
for (let i = 1; i <= 40; i++) { await page.mouse.move(box.x + box.width * (0.1 + 0.8 * i / 40), box.y + box.height * 0.5); await sleep(16); }
await page.mouse.up(); await sleep(400);
rows.push(await end('b comb 6 fold x40', p0, t0));
/* (c) */
await page.evaluate(() => { __sumiX.setSym(0); __sumiX.setTool('swirl'); }); await sleep(300);
t0 = Date.now(); p0 = await begin();
await page.mouse.move(box.x + box.width * 0.5, box.y + box.height * 0.5); await page.mouse.down(); await sleep(2000); await page.mouse.up(); await sleep(300);
rows.push(await end('c swirl 2 s', p0, t0));
writeFileSync(`${OUT}/${label}.json`, JSON.stringify({ label, rows, diff, errors }, null, 1));
if (errors.length) console.log('PAGE ERRORS: ' + errors.join(' ; '));
await browser.close(); site.close();
