/* KILN in a real browser (Chrome from the fleet's puppeteer, WebGL on through SwiftShader), served by the studio
   harness with every request off 127.0.0.1 blocked: one pot through the whole pipeline (wedge, throw, leather hard,
   stamp with repeat, slip, carve, the 1.2 reload with Pick it up, glaze two dips, gas firing, the result), kept to
   the shelf, reloaded, stood back up on the turntable and turned, then the order board and the notebook; the studio
   foot and build tag, no horizontal overflow, the worker, zero page errors, zero off origin requests.
   node apps/kiln/test/smoke.browser.mjs     (no screenshots; a run costs a few minutes of software WebGL) */
import { createRequire } from 'node:module';
import { serveApps } from '../../../design/harness.mjs';
const require = createRequire('/workspaces/lucid-winds/package.json');
let puppeteer; try { puppeteer = require('/workspaces/sws-tools/node_modules/puppeteer'); } catch (e) { puppeteer = require('/workspaces/lucid-winds/node_modules/puppeteer'); }
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let fails = 0; const ok = (c, m) => { console.log((c ? '  PASS  ' : '  FAIL  ') + m); if (!c) fails++; };
const site = await serveApps();
const browser = await puppeteer.launch({ args: ['--no-sandbox', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const page = await browser.newPage(); const errors = [], offsite = [];
page.on('pageerror', (e) => errors.push('pageerror: ' + String(e).split('\n')[0]));
page.on('console', (m) => { if (m.type() === 'error') errors.push('console: ' + m.text().slice(0, 200)); });
await page.setRequestInterception(true);
page.on('request', (r) => { const u = r.url(); if (/^(http:\/\/127\.0\.0\.1[:/]|data:|blob:)/.test(u)) r.continue(); else { offsite.push(u.slice(0, 100)); r.abort(); } });
await page.setViewport({ width: 390, height: 800, deviceScaleFactor: 1 });
const t0 = Date.now();
await page.goto(site.url('kiln'), { waitUntil: 'load', timeout: 60000 });
await page.waitForFunction('window.__kiln', { timeout: 60000 });
console.log('  boot ' + (Date.now() - t0) + ' ms');
await page.evaluate('window.__kilnSpeed=15');
const ev = (js) => page.evaluate(js);
console.log('  tier ' + JSON.stringify(await ev('__kilnX.tier')) + ', texture ' + (await ev('__kilnX.TW')));
const chrome = await ev(`({foot:(document.querySelector('.foot')||{}).textContent||'',tag:(document.querySelector('.buildtag')||{}).textContent||'',hub:document.getElementById('studioLink').getAttribute('href'),privacy:!!document.querySelector('.foot a[href="privacy.html"]')})`);
ok(/Sky Wolf Studio/.test(chrome.foot) && chrome.hub === '../' && chrome.privacy && /^kiln-v\d+$/.test(chrome.tag), 'the studio foot (hub, Privacy, Feedback) and the build tag ' + chrome.tag);
const fams = await ev(`document.fonts.ready.then(()=>[...document.fonts].filter(f=>f.status==='loaded').map(f=>f.family.replace(/"/g,'')).join(','))`);
ok(/Fraunces/.test(fams) && /Inter/.test(fams), 'Fraunces and Inter load from the app itself (' + fams + ')');
/* wedge and throw */
await page.click('#freeBtn'); await page.click('#clayGo'); await sleep(600);
ok((await ev('__kiln.stage')) === 'throw', 'clay on the wheel');
/* 7.2: hands on the clay, driven as pointers (two at once where a pair is needed) */
const proj = (x, y) => page.evaluate(([x, y]) => { const X = __kilnX.three, q = new X.THREE.Vector3(x, y, 0).project(X.camera), r = document.getElementById('view').getBoundingClientRect(); return [r.left + (q.x + 1) / 2 * r.width, r.top + (1 - q.y) / 2 * r.height]; }, [x, y]);
const fp = (type, id, x, y) => page.evaluate(([type, id, x, y]) => document.querySelector('#view canvas').dispatchEvent(new PointerEvent(type, { pointerId: id, clientX: x, clientY: y, bubbles: true, isPrimary: id === 11, pointerType: 'touch' })), [type, id, x, y]);
let stepping = false; // 9.6: the hand checks run the wheel by fixed steps, so they mean the same at any load
async function stroke2(paths, steps, ms) { // paths: [[[x,y] pot units, ...]] per finger, in step order
  for (let i = 0; i <= steps; i++) { for (let k = 0; k < paths.length; k++) { const s = i / steps, P = paths[k], a = Math.min(P.length - 2, Math.floor(s * (P.length - 1))), u = s * (P.length - 1) - a; const [x, y] = await proj(P[a][0] + (P[a + 1][0] - P[a][0]) * u, P[a][1] + (P[a + 1][1] - P[a][1]) * u); await fp(i ? 'pointermove' : 'pointerdown', 11 + k, x, y); } if (stepping) await ev(`__kilnX.step(${Math.max(1, Math.round(ms / 1000 * 60))})`); else await sleep(ms); }
  for (let k = 0; k < paths.length; k++) await fp('pointerup', 11 + k, 0, 0); await sleep(250); }
const potNow = () => ev(`(()=>{const p=__kiln.pot;return{H:p.H,r:p.r.slice(),ri:p.ri.slice(),hollow:p.ri.filter(x=>x>0).length}})()`);
await sleep(3000); // let the view settle before the fingers go in
await ev('window.__kilnStep=true'); stepping = true;
let P0 = await potNow();
const rowOf = (q, f) => Math.round(f * (q.r.length - 1));
const rAtY = (q, y) => q.r[Math.max(0, Math.min(q.r.length - 1, Math.round(y / q.H * (q.r.length - 1))))]; // the wall at a height (rows move as the clay rises)
/* a touch 30 units outside the wall changes nothing */
{ const j = rowOf(P0, 0.5), y = P0.H * 0.5, x = P0.r[j] + 30 + 6; await stroke2([[[x, y], [x - 1, y]]], 12, 50); const P1 = await potNow();
  ok(JSON.stringify(P1.r) === JSON.stringify(P0.r) && P1.H === P0.H, 'a touch 30 units outside the wall changes nothing'); }
/* a slow press from outside moves the wall less than a fast one (same depth, same time) */
{ const ja = rowOf(P0, 0.3), jb = rowOf(P0, 0.62), ya = P0.H * 0.3, yb = P0.H * 0.62;
  await stroke2([[[P0.r[ja] + 8, ya], [P0.r[ja] - 6, ya]]], 30, 50); const P1 = await potNow(); const slow = rAtY(P0, ya) - rAtY(P1, ya);
  await stroke2([[[P1.r[jb] + 8, yb], [P1.r[jb] - 6, yb], [P1.r[jb] - 6, yb], [P1.r[jb] - 6, yb], [P1.r[jb] - 6, yb], [P1.r[jb] - 6, yb], [P1.r[jb] - 6, yb], [P1.r[jb] - 6, yb], [P1.r[jb] - 6, yb], [P1.r[jb] - 6, yb]]], 30, 50); const P2 = await potNow(); const fast = rAtY(P1, yb) - rAtY(P2, yb);
  ok(slow < fast && slow > 0, `a slow press moves the wall less than a fast one (${slow.toFixed(1)} against ${fast.toFixed(1)} units)`); }
/* open it from above, then a finger inside bellies the wall, then two fingers, in and out, raise it */
{ let q = await potNow(); await stroke2([[[1, q.H + 10], [1, 10], [16, 10], [16, q.H + 10]]], 70, 50); q = await potNow();
  const opened = q.hollow; const j = rowOf(q, 0.55), y = q.H * 0.55; await stroke2([[[q.ri[j] - 8, y], [q.ri[j] + 6, y], [q.ri[j] + 6, y + 4]]], 30, 50); const q2 = await potNow();
  const H0 = q2.H, base = q2.H * 0.18, riAt = (f) => q2.ri[rowOf(q2, f)], rAt2 = (f) => q2.r[rowOf(q2, f)]; await stroke2([[[rAt2(0.18) + 3, base], [rAt2(0.6) + 3, q2.H * 0.6], [rAt2(0.9) + 3, q2.H * 1.05]], [[Math.max(2, riAt(0.18) - 3), base + 1], [Math.max(2, riAt(0.6) - 3), q2.H * 0.6 + 1], [Math.max(2, riAt(0.9) - 3), q2.H * 1.06]]], 60, 50); const q3 = await potNow();
  ok(opened > 30 && rAtY(q2, y) > rAtY(q, y) + 0.5 && q3.H > H0 + 0.2, `a finger from above opened it (${opened} hollow rows); a finger inside bellied the wall (${rAtY(q, y).toFixed(1)} to ${rAtY(q2, y).toFixed(1)}); two fingers raised it (${H0.toFixed(1)} to ${q3.H.toFixed(1)} units)`); }

await ev('window.__kilnStep=false'); stepping = false;
await ev(`(()=>{const k=__kiln,p=k.pot;for(let i=0;i<72;i++){const t=i/71;p.r[i]=50+16*Math.sin(t*Math.PI*0.92)-8*t;}p.H=150;p.open=64;p.wall=9;p.foot=true;p.handle={a:60,b:24,bulge:26,style:'loop'};k.dirty();})()`);
ok((await ev('__kiln.potType(__kiln.pot)')) === 'jug', 'thrown and pulled into a jug');
await ev(`__kiln.setStage('leather')`); await sleep(500);
/* leather hard: stamp with repeat 6, a slip stroke, a carved line */
const v = await (await page.$('#view')).boundingBox(); const cx = v.x + v.width / 2, cy = v.y + v.height * 0.5;
await ev(`__kiln.brush.sym=6;__kiln.brush.size=5;__kiln.setTool('stamp')`); await page.mouse.click(cx, cy); await sleep(100);
async function stroke(x0, y0, dx, dy, n = 20) { await page.mouse.move(x0, y0); await page.mouse.down(); for (let i = 1; i <= n; i++) { await page.mouse.move(x0 + dx * i, y0 + dy * i); await sleep(15); } await page.mouse.up(); await sleep(150); }
await ev(`__kiln.brush.sym=1;__kiln.setTool('slip')`); await stroke(cx - 30, cy + 50, 3, 0);
await ev(`__kiln.brush.size=4;__kiln.setTool('carve')`); await stroke(cx - 30, cy + 30, 3, -2);
ok((await ev('__kilnX.decoHist.length')) >= 3, 'stamp, slip and carve each left an undo step (' + (await ev('__kilnX.decoHist.length')) + ')');
const dark = `(()=>{const c=__kiln.L.bump,d=c.getContext('2d').getImageData(0,0,c.width,Math.round(c.height*0.7)).data;let n=0;for(let i=0;i<d.length;i+=4)if(d[i]<80)n++;return n;})()`;
let carved = await ev(dark); // the last dabs of a stroke can land a few frames after the pointer lifts: wait until the wall stops changing
for (let k = 0; k < 15; k++) { await sleep(200); const c2 = await ev(dark); if (c2 === carved) break; carved = c2; }
await ev('__kilnX.wipSave()');
ok(carved > 500 && (await ev('__kilnX.wipLast.ok')), 'the leather hard pot saved to IndexedDB (' + carved + ' carved texels)');
/* 1.2: a reload is a phone call */
await page.reload({ waitUntil: 'load' }); await page.waitForFunction('window.__kiln'); await sleep(1200);
await ev('window.__kilnSpeed=15');
const card = await ev(`(()=>{const c=document.getElementById('wipCard');return c.style.display==='block'?c.textContent:''})()`);
ok(/still on the wheel/.test(card), 'after a reload the menu offers the pot back: ' + card.replace('Let it goPick it up', '').trim());
await page.click('#wipYes'); await sleep(300); await page.waitForFunction(`!__kilnX.wipRestoring&&__kiln.stage==='leather'`, { timeout: 60000 }); await sleep(300);
const back = await ev(dark);
ok((await ev('__kiln.stage')) === 'leather' && back === carved && (await ev('__kiln.pot.handle&&__kiln.pot.handle.style')) === 'loop', 'Pick it up: leather hard, the carving back (' + back + ' texels), the handle on');
/* 6.2: the handle placed by tapping Handle, no drag at all; each ring dragged; a style; Remove; Undo */
await ev(`(()=>{__kiln.pot.handle=null;__kiln.dirty();})()`); await sleep(300);
await ev(`document.querySelector('#toolRow .tool[data-id=handle]').click()`); await sleep(2500); // the view settles on the new handle before the rings are read
const hA = await ev('JSON.stringify(__kiln.pot.handle)');
const wrapBox = await (await page.$('#wrap')).boundingBox(), hs = {};
for (const [r, dx, dy] of [['top', 0, -14], ['bot', 0, 14], ['belly', 18, 10]]) {
  const ring = (await ev('__kilnX.rings')).find((q) => q.r === r); const x0 = wrapBox.x + ring.x, y0 = wrapBox.y + ring.y;
  await page.mouse.move(x0, y0); await page.mouse.down(); for (let i = 1; i <= 6; i++) { await page.mouse.move(x0 + dx * i / 6, y0 + dy * i / 6); await sleep(25); } await page.mouse.up(); await sleep(300);
  hs[r] = await ev('JSON.stringify(__kiln.pot.handle)'); }
const H0 = JSON.parse(hA), Ht = JSON.parse(hs.top), Hb = JSON.parse(hs.bot), Hl = JSON.parse(hs.belly);
await page.evaluate(() => [...document.querySelectorAll('#optRow button')].find((b) => b.textContent === 'Loop').click()); await sleep(200);
const styled = await ev('__kiln.pot.handle.style');
await page.evaluate(() => document.querySelector('.hx[data-k=x]').click()); await sleep(200);
const removed = await ev('__kiln.pot.handle===null');
await page.evaluate(() => document.querySelector('#optRow button[aria-label=Undo]').click()); await sleep(300);
const undone = await ev('__kiln.pot.handle&&__kiln.pot.handle.style');
ok(H0 && H0.a > H0.b && Ht.a > H0.a && Hb.b < Ht.b && (Hl.bulge !== Hb.bulge || Hl.peak !== Hb.peak) && styled === 'loop' && removed && undone === 'loop',
  `a tap on Handle puts one on (rows ${H0.a} to ${H0.b}, reach ${Math.round(H0.bulge)}); top ring to ${Ht.a}, lower ring to ${Hb.b}, belly to reach ${Math.round(Hl.bulge)} and fullest at ${Hl.peak.toFixed(2)}; Loop, Remove, Undo brings it back`);
/* M8: draw a handle from the wall and back, pinch it, press a stamp into it (it is fired below and reloaded from the shelf) */
await sleep(1500);
{ const Hh = await ev('__kiln.pot.H'), rr = await ev('__kiln.pot.r'), R = (f) => rr[Math.round(f * 71)] + 1, path = [[R(0.68), 0.68], [R(0.68) + 16, 0.72], [R(0.6) + 30, 0.6], [R(0.45) + 26, 0.45], [R(0.32) + 10, 0.33], [R(0.3), 0.3]];
  let [x, y] = await proj(path[0][0], path[0][1] * Hh); await page.mouse.move(x, y); await page.mouse.down();
  for (let i = 1; i < path.length; i++) for (let k = 1; k <= 5; k++) { [x, y] = await proj(path[i - 1][0] + (path[i][0] - path[i - 1][0]) * k / 5, (path[i - 1][1] + (path[i][1] - path[i - 1][1]) * k / 5) * Hh); await page.mouse.move(x, y); await sleep(25); }
  await page.mouse.up(); await sleep(1500);
  const drawn = (await ev('__kilnX.handleData'))[0];
  await ev(`__kilnX.hMode='pinch'`); await sleep(300);
  const mid = await proj(path[2][0] - 7, path[2][1] * Hh); let pinched = null;
  for (const [dx, dy] of [[-2, 0], [0, 0], [2, 0], [0, 2], [0, -2], [-4, 0]]) { const t0 = (await ev('__kilnX.handleData'))[0].t.reduce((a, b) => a + b);
    await page.mouse.move(mid[0] + dx, mid[1] + dy); await page.mouse.down(); for (let i = 1; i <= 10; i++) { await page.mouse.move(mid[0] + dx + (i % 2 ? 6 : -6), mid[1] + dy); await sleep(30); } await page.mouse.up(); await sleep(300);
    const t1 = (await ev('__kilnX.handleData'))[0].t.reduce((a, b) => a + b); if (t1 < t0 - 0.01) { pinched = [t0, t1]; break; } }
  await ev(`__kilnX.hMode='mark'`); await sleep(200); await page.evaluate(() => [...document.querySelectorAll('#optRow button')].find((b) => b.textContent === 'flower').click()); await sleep(200);
  await page.mouse.click(mid[0], mid[1]); await sleep(500); let hd = (await ev('__kilnX.handleData'))[0];
  if (!hd.marks.length) { const on = await page.evaluate(([x0, y0]) => { for (let r = 0; r <= 24; r += 3) for (let a = 0; a < 8; a++) { const x = x0 + r * Math.cos(a * Math.PI / 4), y = y0 + r * Math.sin(a * Math.PI / 4); if (__kilnX.hitHandle(x, y, 0)) return [x, y]; } return null; }, mid); // aim at the handle itself, wherever the pinch left it
    console.log("  mark aim", JSON.stringify(on), JSON.stringify(mid)); if (on) { await page.mouse.click(on[0], on[1]); await sleep(500); hd = (await ev('__kilnX.handleData'))[0]; } }
  await ev(`__kilnX.hMode='draw'`); await sleep(300);
  globalThis.__drawnHandle = hd;
  ok(Math.abs(drawn.pts[0][0] - 0.68 * Hh) < 12 && Math.abs(drawn.pts[11][0] - 0.3 * Hh) < 12 && drawn.bulge > 15 && pinched && hd.marks.length >= 1,
    `a handle drawn from the wall and back (joints at ${drawn.pts[0][0].toFixed(0)} and ${drawn.pts[11][0].toFixed(0)}, reach ${drawn.bulge.toFixed(0)}), pinched (thickness ${pinched ? pinched[0].toFixed(2) + ' to ' + pinched[1].toFixed(2) : 'not'}), a flower pressed into it (${hd.marks.length} mark)`); }
/* M9: the Alter bench, every tool by real drags: press, paddle, a pie crust rim, a pierced hole, a rolled band; Undo; Done.
   The pot's alter is put back afterwards so the walk below is the pot it was */
{ const al0 = await ev('JSON.stringify(__kiln.pot.alter)'), Hh = await ev('__kiln.pot.H');
  await ev(`document.querySelector('#toolRow .tool[data-id=alter]').click()`); await sleep(1500);
  const bench = await ev(`({tools:getComputedStyle(document.getElementById('toolRow')).display,acts:getComputedStyle(document.getElementById('actRow')).display,row:[...document.querySelectorAll('#optRow button')].map(b=>b.textContent).join('|')})`);
  const pick = (n) => ev(`[...document.querySelectorAll('#optRow button,#altSub button')].find(b=>b.textContent===${JSON.stringify(n)}).click()`);
  const drag = async (t, dx, dy, n = 10) => { const [x, y] = await proj(0, t * Hh); await page.mouse.move(x, y); await page.mouse.down(); for (let i = 1; i <= n; i++) { await page.mouse.move(x + dx * i / n, y + dy * i / n); await sleep(25); } await page.mouse.up(); await sleep(250); };
  await pick('Press'); await drag(0.5, 0, 60); const pressed = await ev('!!(__kiln.pot.alter.field&&__kiln.pot.alter.field.some(v=>v<-0.02))');
  await pick('Paddle'); await drag(0.75, 0, -80); 
  await pick('Rim'); await pick('Pie crust'); await drag(0.99, 80, 0, 12); const rim = await ev('JSON.stringify(__kiln.pot.alter.rim)');
  await pick('Pierce'); await drag(0.4, 0, 20, 4); const holes = await ev('(__kiln.pot.alter.holes||[]).length');
  await ev(`document.querySelector('#altSub button[aria-label=Undo]').click()`); await sleep(300); const undone = await ev('(__kiln.pot.alter.holes||[]).length');
  await pick('Texture'); await pick('Rope'); const b0 = await ev('__kilnX.bumpSum'); await drag(0.3, 90, 0, 12); const b1 = await ev('__kilnX.bumpSum');
  await pick('Done'); await sleep(300); const back = await ev(`getComputedStyle(document.getElementById('toolRow')).display`);
  await ev(`(()=>{__kiln.pot.alter=JSON.parse(${JSON.stringify(al0)});__kiln.dirty();})()`); await sleep(300);
  ok(bench.tools === 'none' && bench.acts === 'none' && /Press\|Paddle\|Rim\|Pierce\|Texture\|Done/.test(bench.row) && pressed && rim && JSON.parse(rim).amt > 0.2 && holes === 1 && undone === 0 && b1 !== b0 && back !== 'none',
    `the Alter bench (one row, ${bench.row.split('|').length} buttons): a press dents, a pie crust rim (${rim}), a hole pierced and undone, a band rolled, Done brings the tools back`); }
/* 6.3: zoom in at leather hard, Fit shows and works, zoom in again, and the next stage begins at fit */
await page.click('#zIn'); await page.click('#zIn'); await sleep(400);
const zIn = await ev(`({z:__kiln.cam.zoom,fit:getComputedStyle(document.getElementById('zLbl')).display!=='none'})`);
await page.click('#zLbl'); await sleep(400); const afterFit = await ev('__kilnX.atFit');
await page.click('#zIn'); await sleep(300);
/* 5.3: this is a cold start, so this is the first pot: walk the rest with the real buttons the walkthrough points at */
const step = () => ev(`document.getElementById('hintStep').textContent+' '+document.getElementById('hintText').textContent`);
const click = (label) => page.evaluate((l) => [...document.querySelectorAll('#actRow button')].find((b) => b.textContent === l).click(), label);
const walk = { first: await ev('__kiln.pot.first'), relaxed: await ev(`__kiln.save.diff`) };
await sleep(2900); walk.s5 = await step(); walk.p5 = await ev(`(document.querySelector('#actRow button.pulse')||{}).textContent||''`);
await click('Fire the bisque'); await page.waitForFunction(`__kiln.stage==='bisque'`, { timeout: 120000 }); await sleep(700);
const zStage = await ev('__kilnX.atFit');
ok(zIn.z > 1.5 && zIn.fit && afterFit && zStage, `zoomed to ${zIn.z.toFixed(2)} at leather hard, Fit shown and it fits; zoomed again, and the bisque stage began at fit`);
walk.s6 = await step(); walk.p6 = await ev(`(document.querySelector('#actRow button.pulse')||{}).textContent||''`);
await click('Glaze it'); await sleep(400);
/* 6.4: a glaze picked from the swatches dunks the pot; dragging up on the pot moves the dip line */
await page.evaluate(() => [...document.querySelectorAll('#optRow .gz')].find((b) => b.textContent === 'Celadon').click()); await sleep(800);
const vg = await (await page.$('#view')).boundingBox(), dip0 = await ev('__kiln.glazeSel.d1'), gx = vg.x + vg.width * 0.45, gy = vg.y + vg.height * 0.62;
await page.mouse.move(gx, gy); await page.mouse.down(); for (let i = 1; i <= 10; i++) { await page.mouse.move(gx, gy - i * 11); await sleep(30); } await page.mouse.up(); await sleep(300);
const dip1 = await ev('__kiln.glazeSel.d1');
ok((await ev('__kiln.glazeSel.g1')) === 2 && dip1 < dip0 - 0.1, `Celadon picked from the swatches, the dip line dragged up the pot (depth ${dip0.toFixed(2)} to ${dip1.toFixed(2)})`);
await ev(`(()=>{const s=__kiln.glazeSel;s.g1=2;s.d1=0.85;s.t1=0.5;s.g2=3;s.d2=0.3;s.wax=true;__kiln.dirty();})()`); await sleep(700);
walk.s7 = await step(); await click('Load the kiln'); await sleep(700);
walk.fire = await ev(`document.getElementById('kilnGo').classList.contains('pulse')`);
await ev(`__kiln.setKiln('gas')`); const tf = Date.now(); await ev(`document.getElementById('kilnGo').click()`);
await page.waitForFunction(`__kiln.stage==='result'&&!__kilnX.opening`, { timeout: 180000 }); await sleep(900);
walk.coached = await ev('!!__kiln.save.coached'); walk.cracked = await ev('__kiln.pot.cracked'); walk.glued = await ev('__kiln.fired.glued');
ok(walk.first && /^5\/9/.test(walk.s5) && walk.p5 === 'Fire the bisque' && /^6\/9/.test(walk.s6) && walk.p6 === 'Glaze it' && /^7\/9/.test(walk.s7) && walk.fire && walk.coached && !walk.cracked && !walk.glued,
  'the first pot walks from cold to the kiln opening with the real buttons, never cracked or glued: ' + JSON.stringify(walk));
const res = await ev(`({title:__kiln.fired.title,score:__kiln.fired.ev.score,glued:__kiln.fired.glued})`);
ok(res.title === 'Celadon & Tenmoku jug' && res.score > 0, `fired in gas: ${res.title}, ${res.score}/100 (${Date.now() - tf} ms with the animation at 15x)`);
/* 2.1: the firing ran in slices across frames; the one shot fire() of the same pot and seed must match it pixel for pixel */
const fl = await ev('__kilnX.fireLast');
const hashes = await ev(`(()=>{const a=__kilnX.canvasHash(__kiln.fired.colorC),t=performance.now(),b=__kilnX.canvasHash(__kiln.fire('gas').colorC);return{a,b,oneShotMs:Math.round(performance.now()-t)}})()`);
ok(hashes.a === hashes.b && fl && fl.slices > 1, `sliced firing equals one shot pixel for pixel (${hashes.a}); ${fl.slices} slices, ${fl.computeMs} ms of compute, longest slice ${fl.longestSliceMs} ms, ${fl.wallMs} ms wall; one shot blocks ${hashes.oneShotMs} ms`);
/* keep, reload, stand it back up */
await ev(`[...document.querySelectorAll('#actRow button')].find(b=>b.textContent==='Keep').click()`);
await page.waitForFunction('window.__kilnLastKept!==undefined', { timeout: 90000 });
const kept = await ev('window.__kilnLastKept');
ok(kept && kept.bytes > 0, 'kept to the shelf as a real pot (' + (kept && kept.bytes) + ' bytes; on the shelf in ' + (kept && kept.keepMs) + ' ms, recorded, not judged: the clock depends on the box)');
await sleep(1000);
await page.reload({ waitUntil: 'load' }); await page.waitForFunction('window.__kiln'); await sleep(800);
ok(!(await ev(`document.getElementById('wipCard').style.display==='block'`)), 'a kept pot leaves nothing on the wheel');
await page.click('#shelfBtn'); await sleep(700);
ok((await ev(`document.querySelectorAll('#shelfGrid div').length`)) === 1 && /uses/.test(await ev(`document.getElementById('shelfNote').textContent`)), 'the shelf shows it and its size: ' + (await ev(`document.getElementById('shelfNote').textContent`)));
await page.click('#shelfGrid div'); await sleep(300); await page.click('#potTurn');
await page.waitForFunction(`__kilnX.shelfOpen && __kiln.stage==='result'`, { timeout: 30000 }); await sleep(1000);
const yaw0 = await ev('__kiln.cam.tYaw'); await stroke(v.x + v.width * 0.8, v.y + v.height * 0.62, -8, 0, 10);
const yaw1 = await ev('__kiln.cam.tYaw');
const acts = await ev(`[...document.querySelectorAll('#actRow button')].map(b=>b.textContent).join('|')`);
const back8 = (await ev('__kilnX.handleData'))[0], hd8 = globalThis.__drawnHandle;
ok(back8 && hd8 && back8.marks.length === hd8.marks.length && Math.abs(back8.pts[5][1] - hd8.pts[5][1]) < 0.01 && Math.abs(back8.t[5] - hd8.t[5]) < 0.01, `the sculpted handle came back from the shelf as it was made (${back8 ? back8.marks.length : 0} mark, spine and thickness the same)`);
ok((await ev('__kiln.fired.title')) === res.title && Math.abs(yaw1 - yaw0) > 0.5 && /Put it back/.test(acts) && /Enamel/.test(acts), `back on the turntable and it turns (${(yaw1 - yaw0).toFixed(2)} rad): ${acts}`);
/* 2.3: the phone drops the WebGL context (backgrounded) and gives it back: the pot must draw again */
const lost = await ev(`(async()=>{const cv=document.querySelector('#view canvas'),gl=cv.getContext('webgl2')||cv.getContext('webgl'),x=gl&&gl.getExtension('WEBGL_lose_context');if(!x)return{ext:false};
  x.loseContext();await new Promise(r=>setTimeout(r,600));const was=__kilnX.glLost;x.restoreContext();await new Promise(r=>setTimeout(r,2500));
  const c=document.createElement('canvas');c.width=cv.width;c.height=cv.height;const g=c.getContext('2d');g.drawImage(cv,0,0);
  const mid=g.getImageData(cv.width>>1,Math.round(cv.height*0.55),1,1).data[3],corner=g.getImageData(4,4,1,1).data[3];
  return{ext:true,was,now:__kilnX.glLost,restores:__kilnX.glRestores,mid,corner};})()`);
ok(lost.ext && lost.was === true && lost.now === false && lost.restores === 1 && lost.mid > 0, 'a lost WebGL context pauses and comes back drawing the pot ' + JSON.stringify(lost));
await ev(`[...document.querySelectorAll('#actRow button')].find(b=>b.textContent==='Put it back').click()`);
await page.waitForFunction(`document.getElementById('shelf').classList.contains('show')`, { timeout: 60000 }); await sleep(300);
ok((await ev(`document.querySelectorAll('#shelfGrid div').length`)) === 1, 'Put it back: still one piece on the shelf');
await page.click('#closeShelf'); await sleep(200);
/* studio and notebook */
await page.click('#studioBtn'); await sleep(400);
ok((await ev(`document.querySelectorAll('#orders .ocard').length`)) >= 5 && /a regular, order 1 of 3/.test(await ev(`document.querySelector('#orders .ocard').textContent`)), 'the order board has a regular, orders and Just throw');
await page.click('#boardBack'); await page.click('#moreBtn'); await page.click('#notebookBtn'); await sleep(300);
ok(/celadon|Celadon/.test(await ev(`document.getElementById('nbBody').textContent`)) && /1 of|2 of/.test(await ev(`document.getElementById('nbNote').textContent`)), 'the notebook recorded the firing: ' + (await ev(`document.getElementById('nbNote').textContent`)));
await ev(`Object.assign(__kilnX.tilePick,{g1:2,g2:3,kiln:'gas',atmo:'medium'})`); const tt = Date.now(); await ev('__kilnX.fireTile()');
const tile = await ev(`({fresh:__kilnX.tileLast&&__kilnX.tileLast.fresh,imgs:document.querySelectorAll('#nbBody img.nbTile').length})`);
ok(tile.fresh >= 1 && tile.imgs >= 1, `a test tile fired in ${Date.now() - tt} ms and filled ${tile.fresh} notebook cells`);
await page.click('#nbClose');
/* 2.4: behind the menu nothing moves, so nothing is drawn */
const f0 = await ev('__kilnX.frames'); await sleep(1500); const f1 = await ev('__kilnX.frames');
ok(f1.draws - f0.draws <= 2 && f1.skips > f0.skips, `behind the menu the 3D view sleeps (${f1.draws - f0.draws} frames drawn, ${f1.skips - f0.skips} skipped in 1.5 s)`);
const overflow = await ev('document.documentElement.scrollWidth - document.documentElement.clientWidth');
ok(overflow <= 2, 'no horizontal overflow at 390 px (' + overflow + ')');
ok(await ev('navigator.serviceWorker.getRegistration().then(r=>!!r).catch(()=>false)'), 'the service worker registered');
ok(offsite.length === 0, 'zero off origin requests' + (offsite.length ? ': ' + offsite.join(' ; ') : ''));
ok(errors.length === 0, 'zero page errors' + (errors.length ? ': ' + errors.join(' ; ') : ''));
await browser.close(); site.close();
console.log(fails ? `\nKILN SMOKE: ${fails} FAILED` : '\nKILN SMOKE OK');
process.exit(fails ? 1 : 0);
