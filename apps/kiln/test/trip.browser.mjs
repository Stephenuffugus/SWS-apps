/* KILN to KINTSUGI, the whole trip in one browser: throw a pot the fast way, fire it, open the result card, tap
   "Break and mend it in KINTSUGI", land in KINTSUGI with the pot on the cloth, drop it, count the shards.
   node apps/kiln/test/trip.browser.mjs <outdir> [bowl|mug|pierced|crust]
   bowl     a plain bowl (the control)
   mug      a cylinder with a v5 handle put on at the bench, its curve pulled out by a real drag
   pierced  a cup with seven holes cut by real taps on the Alter bench (round and leaf)
   crust    a cup with a pie crust rim and a rolled Chevron band, both by real drags on the Alter bench
   Shots: 1 the result screen, 2 the card open with the chip, 3 the picture that travels, 4 KINTSUGI with the piece
   whole on the cloth, 5 after the drop. Several minutes a trip on a box that draws WebGL in software. */
import { createRequire } from 'node:module';
import { mkdirSync, writeFileSync } from 'node:fs';
import { serveApps } from '../../../design/harness.mjs';
const OUT = process.argv[2] || '/tmp/kiln-trip', KIND = process.argv[3] || 'bowl';
mkdirSync(OUT, { recursive: true });
const require = createRequire('/workspaces/sws-tools/package.json');
const puppeteer = require('puppeteer');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const site = await serveApps();
const browser = await puppeteer.launch({ args: ['--no-sandbox', '--disable-gpu', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'], protocolTimeout: 1500000, timeout: 180000 });
const page = await browser.newPage(); const errors = [];
page.on('pageerror', (e) => errors.push('pageerror: ' + String(e).split('\n')[0]));
page.on('console', (m) => { if (m.type() === 'error') errors.push('console: ' + m.text().slice(0, 200)); });
await page.setRequestInterception(true);
page.on('request', (r) => { const u = r.url(); if (/^(http:\/\/127\.0\.0\.1[:/]|data:|blob:)/.test(u)) r.continue(); else r.abort(); });
await page.setViewport({ width: 390, height: 844, deviceScaleFactor: 1 });
const ev = (js) => page.evaluate(js);
const t0 = Date.now(), lap = (m) => console.log(((Date.now() - t0) / 1000).toFixed(1) + 's  ' + m);
const proj = (x, y, z = 0) => page.evaluate(([x, y, z]) => { const X = __kilnX.three, q = new X.THREE.Vector3(x, y, z).project(X.camera), r = document.getElementById('view').getBoundingClientRect(); return [r.left + (q.x + 1) / 2 * r.width, r.top + (1 - q.y) / 2 * r.height]; }, [x, y, z]);
const pick = (n) => ev(`(()=>{const b=[...document.querySelectorAll('#optRow button,#altSub button')].find(b=>b.textContent===${JSON.stringify(n)});if(!b)throw new Error('no button ${n}');b.click();})()`);
const act = (label) => ev(`(()=>{const b=[...document.querySelectorAll('#actRow button')].find(b=>b.textContent===${JSON.stringify(label)});if(!b)throw new Error('no ${label}');b.click();})()`);
/* a drag on the wall's front face at height t (0 foot, 1 rim), in screen pixels */
const drag = async (t, dx, dy, n = 10) => { const H = await ev('__kiln.pot.H'), rr = await ev('__kiln.pot.r'), r = rr[Math.round(t * 71)];
  const [x, y] = await proj(0, t * H, r); await page.mouse.move(x, y); await page.mouse.down();
  for (let i = 1; i <= n; i++) { await page.mouse.move(x + dx * i / n, y + dy * i / n); await sleep(30); } await page.mouse.up(); await sleep(350); };
const shapes = {
  bowl: `for(let i=0;i<72;i++){const t=i/71;p.r[i]=34+52*Math.sin(Math.min(1,t)*Math.PI*0.5);}p.H=78;p.open=90;p.wall=8;p.foot=true;`,
  mug: `for(let i=0;i<72;i++){const t=i/71;p.r[i]=44+3*Math.sin(t*Math.PI);}p.H=112;p.open=44;p.wall=8;p.foot=true;`,
  pierced: `for(let i=0;i<72;i++){const t=i/71;p.r[i]=40+14*Math.sin(t*Math.PI*0.85);}p.H=104;p.open=50;p.wall=8;p.foot=true;`,
  crust: `for(let i=0;i<72;i++){const t=i/71;p.r[i]=40+14*Math.sin(t*Math.PI*0.85);}p.H=104;p.open=50;p.wall=8;p.foot=true;`,
};
let shards = null;
try {
  await page.goto(site.url('kiln'), { waitUntil: 'load', timeout: 90000 });
  await page.waitForFunction('window.__kiln', { timeout: 90000 }); await ev('window.__kilnSpeed=15');
  await page.click('#freeBtn'); await page.click('#clayGo'); await sleep(800);
  await ev(`(()=>{const k=__kiln,p=k.pot;${shapes[KIND]}p.handle=null;p.handles2=[];k.dirty();})()`);
  await ev(`__kiln.setStage('leather')`); await sleep(1500); lap('leather hard');
  if (KIND === 'mug') {
    await ev(`document.querySelector('#toolRow .tool[data-id=handle]').click()`); await sleep(2500); // the view settles on the new handle before the rings are read
    const wb = await (await page.$('#wrap')).boundingBox(), belly = (await ev('__kilnX.rings')).find((r) => r.r === 'belly');
    if (belly && belly.shown) { const x0 = wb.x + belly.x, y0 = wb.y + belly.y; await page.mouse.move(x0, y0); await page.mouse.down(); for (let i = 1; i <= 6; i++) { await page.mouse.move(x0 + 3 * i, y0 + 1.5 * i); await sleep(30); } await page.mouse.up(); await sleep(500); }
    await ev(`(()=>{const b=[...document.querySelectorAll('#optRow button')].find(b=>b.textContent==='Done');if(b)b.click();})()`); await sleep(800);
    lap('handle: ' + JSON.stringify((await ev('__kilnX.handleData'))[0], (k, v) => (Array.isArray(v) && v.length > 6 ? `[${v.length}]` : typeof v === 'number' ? +v.toFixed(2) : v)));
  }
  if (KIND === 'pierced' || KIND === 'crust') {
    await ev(`document.querySelector('#toolRow .tool[data-id=alter]').click()`); await sleep(1500);
    if (KIND === 'pierced') {
      await pick('Pierce'); await pick('Round');
      for (const [t, dx] of [[0.55, 0], [0.55, -34], [0.55, 34], [0.32, -17], [0.32, 17]]) { const H = await ev('__kiln.pot.H'), r = (await ev('__kiln.pot.r'))[Math.round(t * 71)], [x, y] = await proj(0, t * H, r);
        await page.mouse.move(x + dx, y); await page.mouse.down(); for (let i = 1; i <= 4; i++) { await page.mouse.move(x + dx, y + 4 * i); await sleep(30); } await page.mouse.up(); await sleep(350); }
      await pick('Leaf');
      for (const dx of [-17, 17]) { const H = await ev('__kiln.pot.H'), r = (await ev('__kiln.pot.r'))[Math.round(0.76 * 71)], [x, y] = await proj(0, 0.76 * H, r); await page.mouse.click(x + dx, y); await sleep(350); }
      lap('holes: ' + await ev('JSON.stringify(__kiln.pot.alter.holes)'));
    } else {
      await pick('Rim'); await pick('Pie crust'); await drag(0.99, 130, 0, 14);
      await pick('Texture'); await pick('Chevron'); await drag(0.35, 120, 0, 14);
      lap('rim: ' + await ev('JSON.stringify(__kiln.pot.alter.rim)'));
    }
    await pick('Done'); await sleep(800);
  }
  await act('Fire the bisque'); await page.waitForFunction(`__kiln.stage==='bisque'`, { timeout: 900000 }); await sleep(800); lap('bisque');
  await act('Glaze it'); await sleep(500);
  await ev(`(()=>{const s=__kiln.glazeSel;s.g1=2;s.d1=0.85;s.t1=0.5;s.g2=3;s.d2=0.3;s.wax=true;__kiln.dirty();})()`); await sleep(800);
  await act('Load the kiln'); await sleep(800);
  await ev(`__kiln.setKiln('gas')`); await ev(`document.getElementById('kilnGo').click()`);
  await page.waitForFunction(`__kiln.stage==='result'&&!__kilnX.opening`, { timeout: 900000, polling: 1000 }); await sleep(2000); lap('fired: ' + await ev('__kiln.fired.title'));
  await page.screenshot({ path: OUT + `/${KIND}-1-result.png` });
  /* the player opens the card and finds the chip */
  const open = await ev(`document.getElementById('card').classList.contains('open')`);
  if (!open) { await page.click('#cardHead'); await sleep(900); }
  await page.screenshot({ path: OUT + `/${KIND}-2-card.png` });
  const chip = await ev(`(()=>{const b=document.getElementById('toKintsugi');if(!b)return null;const r=b.getBoundingClientRect();return{t:b.textContent,x:Math.round(r.x),y:Math.round(r.y),w:Math.round(r.width),h:Math.round(r.height),inView:r.bottom<=innerHeight&&r.top>=0}})()`);
  lap('chip: ' + JSON.stringify(chip));
  const pic = await ev('__kiln.kintsugiPicture()');
  writeFileSync(OUT + `/${KIND}-3-picture.` + (pic.startsWith('data:image/webp') ? 'webp' : 'png'), Buffer.from(pic.split(',')[1], 'base64'));
  lap('picture ' + Math.round(pic.length / 1024) + ' KB');
  await sleep(600);
  await page.evaluate(() => document.getElementById('toKintsugi').scrollIntoView({ block: 'center' }));
  await Promise.all([page.waitForNavigation({ waitUntil: 'load', timeout: 90000 }), page.click('#toKintsugi')]);
  lap('landed on ' + page.url());
  await sleep(4000);
  const st = await ev(`(()=>{try{const s=JSON.parse(localStorage.getItem('kintsugi.session')||'null');return s&&s.piece?{form:s.piece.form,pts:s.piece.shape&&s.piece.shape.length/2,own:s.piece.art&&s.piece.art.own,name:s.piece.name,phase:s.phase}:null}catch(e){return String(e)}})()`);
  lap('kintsugi session: ' + JSON.stringify(st) + ' inbox left: ' + await ev(`localStorage.getItem('kintsugi.inbox')===null?'no':'YES'`));
  await page.screenshot({ path: OUT + `/${KIND}-4-cloth.png` });
  const cv = await (await page.$('#c')).boundingBox(); const px = cv.x + cv.width / 2, py = cv.y + cv.height * 0.42;
  await page.mouse.move(px, py); await page.mouse.down(); await sleep(1500); await page.mouse.up(); await sleep(3500);
  const s2 = await ev(`(()=>{try{const s=JSON.parse(localStorage.getItem('kintsugi.session')||'null');return s?{phase:s.phase,groups:s.mend&&s.mend.groups&&s.mend.groups.length,shards:s.mend&&s.mend.shards&&s.mend.shards.length,frac:s.mend&&s.mend.frac}:null}catch(e){return String(e)}})()`);
  shards = s2; lap('after the drop: ' + JSON.stringify(s2));
  await page.screenshot({ path: OUT + `/${KIND}-5-broken.png` });
} catch (e) { console.log('TRIP FAILED: ' + String(e).split('\n')[0]); try { await page.screenshot({ path: OUT + `/${KIND}-fail.png` }); } catch (x) {} }
console.log(errors.length ? 'ERRORS:\n  ' + errors.join('\n  ') : 'no page errors');
await browser.close(); await site.close();
process.exit(shards && shards.phase && shards.phase !== 'whole' ? 0 : 1);
