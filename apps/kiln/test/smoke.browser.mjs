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
const carved = await ev(dark);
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
await ev(`document.querySelector('#toolRow .tool[data-id=handle]').click()`); await sleep(900);
const hA = await ev('JSON.stringify(__kiln.pot.handle)');
const wrapBox = await (await page.$('#wrap')).boundingBox(), hs = {};
for (const [r, dx, dy] of [['top', 0, -14], ['bot', 0, 14], ['belly', 18, 10]]) {
  const ring = (await ev('__kilnX.rings')).find((q) => q.r === r); const x0 = wrapBox.x + ring.x, y0 = wrapBox.y + ring.y;
  await page.mouse.move(x0, y0); await page.mouse.down(); for (let i = 1; i <= 6; i++) { await page.mouse.move(x0 + dx * i / 6, y0 + dy * i / 6); await sleep(25); } await page.mouse.up(); await sleep(300);
  hs[r] = await ev('JSON.stringify(__kiln.pot.handle)'); }
const H0 = JSON.parse(hA), Ht = JSON.parse(hs.top), Hb = JSON.parse(hs.bot), Hl = JSON.parse(hs.belly);
await page.evaluate(() => [...document.querySelectorAll('#optRow button')].find((b) => b.textContent === 'Loop').click()); await sleep(200);
const styled = await ev('__kiln.pot.handle.style');
await page.evaluate(() => [...document.querySelectorAll('#optRow button')].find((b) => b.textContent === 'Remove').click()); await sleep(200);
const removed = await ev('__kiln.pot.handle===null');
await page.evaluate(() => document.querySelector('#optRow button[aria-label=Undo]').click()); await sleep(300);
const undone = await ev('__kiln.pot.handle&&__kiln.pot.handle.style');
ok(H0 && H0.a > H0.b && Ht.a > H0.a && Hb.b < Ht.b && (Hl.bulge !== Hb.bulge || Hl.peak !== Hb.peak) && styled === 'loop' && removed && undone === 'loop',
  `a tap on Handle puts one on (rows ${H0.a} to ${H0.b}, reach ${Math.round(H0.bulge)}); top ring to ${Ht.a}, lower ring to ${Hb.b}, belly to reach ${Math.round(Hl.bulge)} and fullest at ${Hl.peak.toFixed(2)}; Loop, Remove, Undo brings it back`);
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
ok(kept && kept.bytes > 0 && kept.keepMs < 5000, 'kept to the shelf as a real pot (' + (kept && kept.bytes) + ' bytes; on the shelf in ' + (kept && kept.keepMs) + ' ms, the encodes behind)');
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
await page.click('#boardBack'); await page.click('#notebookBtn'); await sleep(300);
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
