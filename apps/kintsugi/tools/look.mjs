/* One real look at the shell: 390x844, every host but 127.0.0.1 unresolvable, fonts, worker, offline reload.
     node apps/kintsugi/tools/look.mjs     (prints JSON; screenshots to /tmp/kintsugi-shell-run/)
   It serves the repository root with python http.server on port 8941 and stops it by its own handle. */
import { createRequire } from 'node:module';
import { spawn } from 'node:child_process';
import { writeFileSync, mkdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
const require = createRequire('/workspaces/sws-tools/package.json');
const puppeteer = require('puppeteer');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const PORT = 8941, ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..', '..'), RUN = '/tmp/kintsugi-shell-run';
mkdirSync(RUN, { recursive: true });
let server = spawn('python3', ['-m', 'http.server', String(PORT), '--bind', '127.0.0.1'], { cwd: ROOT, stdio: 'ignore' });
writeFileSync(RUN + '/look-server.pid', String(server.pid));
await sleep(800);
const URL0 = `http://127.0.0.1:${PORT}/apps/kintsugi/`;
const browser = await puppeteer.launch({ args: ['--no-sandbox', '--disable-gpu', '--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1'] });
const out = { requests: [], outside: [], failed: [], errors: [], console: [] };
try {
  const page = await browser.newPage();
  await page.setViewport({ width: 390, height: 844, deviceScaleFactor: 2 });
  page.on('request', (r) => { const u = r.url(); out.requests.push(u.replace(URL0, '')); if (!/^(http:\/\/127\.0\.0\.1|data:|blob:)/.test(u)) out.outside.push(u); });
  page.on('requestfailed', (r) => out.failed.push(r.url() + ' ' + (r.failure() && r.failure().errorText)));
  page.on('response', (r) => { if (r.status() >= 400) out.failed.push(r.url() + ' HTTP ' + r.status()); });
  page.on('pageerror', (e) => out.errors.push(String(e).split('\n')[0]));
  page.on('console', (m) => { if (m.type() === 'error' || m.type() === 'warning') out.console.push(m.type() + ': ' + m.text()); });
  await page.goto(URL0, { waitUntil: 'networkidle0' });
  await page.evaluate('document.fonts.ready');
  out.fonts = await page.evaluate(`(()=>{const f=[];document.fonts.forEach(x=>f.push(x.family+' '+x.weight+' '+x.status));
    const b=document.querySelector('.brand'),cs=getComputedStyle(b);
    /* width of the brand text in the real face vs the Georgia fallback: different widths mean the vendored face draws it */
    const c=document.createElement('canvas').getContext('2d');c.font='700 15px "Shippori Mincho",Georgia';const w1=c.measureText('KINTSUGI').width;c.font='700 15px Georgia';const w2=c.measureText('KINTSUGI').width;
    return {faces:f,brandFamily:cs.fontFamily,check700:document.fonts.check('700 15px "Shippori Mincho"'),check500:document.fonts.check('500 15px "Shippori Mincho"'),checkKanji:document.fonts.check('700 15px "Shippori Mincho"','金継ぎ'),widthShippori:w1.toFixed(2),widthGeorgia:w2.toFixed(2)}})()`);
  out.head = await page.evaluate(`({title:document.title,theme:document.querySelector('meta[name=theme-color]').content,canonical:document.querySelector('link[rel=canonical]').href,manifest:document.querySelector('link[rel=manifest]').href,
    foot:(()=>{const f=document.getElementById('swsFoot');return f&&f.parentNode.id+' hidden='+f.hidden+' links='+f.querySelectorAll('a').length})()})`);
  const sw = await page.evaluate(`navigator.serviceWorker.ready.then(r=>({scope:r.scope,state:r.active&&r.active.state}))`);
  out.sw = sw;
  await page.reload({ waitUntil: 'networkidle0' });
  out.controlled = await page.evaluate('!!navigator.serviceWorker.controller');
  out.caches = await page.evaluate(`caches.keys().then(async k=>{const o={};for(const n of k){o[n]=(await (await caches.open(n)).keys()).map(r=>r.url.replace(location.origin,''))}return o})`);
  /* the shelf, to see the foot in place */
  await page.click('[data-tab=shelf]'); await sleep(600);
  await page.evaluate(`document.getElementById('shelf').scrollTop=1e6`); await sleep(200);
  await page.screenshot({ path: RUN + '/look-shelf-foot.png' });
  await page.click('[data-tab=table]'); await sleep(300);
  /* offline: stop the server, reload */
  server.kill(); await sleep(800);
  const before = out.errors.length;
  out.offlineFailedBefore = out.failed.length;
  await page.reload({ waitUntil: 'load', timeout: 20000 }); await sleep(1500);
  out.offline = await page.evaluate(`({title:document.title,brand:document.querySelector('.brand').textContent,canvas:document.getElementById('c').width,font:document.fonts.check('700 15px "Shippori Mincho"'),controlled:!!navigator.serviceWorker.controller})`);
  out.offlineErrors = out.errors.slice(before);
  await page.screenshot({ path: RUN + '/look-offline.png' });
} finally {
  try { server.kill(); } catch (e) {}
  await browser.close();
  console.log(JSON.stringify(out, null, 1));
}
