/* KILN's own face, rendered by the app itself (5.5): the icons, the 512 thumb, the 1200 by 630 card and seven store
   shots of one fixed pot, the celadon and tenmoku jug. The hero is the jug half way through its glow.
   node apps/kiln/tools/marketing.mjs        (writes icons/ and marketing/; minutes of software WebGL) */
import { createRequire } from 'node:module';
import { writeFileSync, mkdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { serveApps } from '../../../design/harness.mjs';
const APP = join(dirname(fileURLToPath(import.meta.url)), '..');
const require = createRequire('/workspaces/lucid-winds/package.json');
let puppeteer; try { puppeteer = require('/workspaces/sws-tools/node_modules/puppeteer'); } catch (e) { puppeteer = require('/workspaces/lucid-winds/node_modules/puppeteer'); }
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const SHOTS = join(APP, 'marketing', 'shots'); mkdirSync(SHOTS, { recursive: true }); mkdirSync(join(APP, 'icons'), { recursive: true });
const site = await serveApps();
const browser = await puppeteer.launch({ args: ['--no-sandbox', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const page = await browser.newPage(); const errors = [];
page.on('pageerror', (e) => errors.push(String(e).split('\n')[0]));
await page.setViewport({ width: 360, height: 640, deviceScaleFactor: 3 });            // 1080 by 1920
await page.goto(site.url('kiln'), { waitUntil: 'load' });
await page.evaluate(`localStorage.setItem('kiln.save3',JSON.stringify({coached:true,fired:3,sound:false}))`);
await page.reload({ waitUntil: 'load' }); await page.waitForFunction('window.__kiln');
const ev = (js) => page.evaluate(js);
const shot = async (n, name) => { await sleep(900); await page.screenshot({ path: join(SHOTS, `${n}-${name}.png`) }); console.log('shot', n, name); };
const save = (file, dataUrl) => { writeFileSync(join(APP, file), Buffer.from(dataUrl.split(',')[1], 'base64')); console.log('wrote', file); };
await ev('window.__kilnSpeed=15');
await page.click('#freeBtn'); await page.click('#clayGo'); await sleep(500);
await ev(`(()=>{const k=__kiln,p=k.pot;for(let i=0;i<72;i++){const t=i/71;p.r[i]=50+16*Math.sin(t*Math.PI*0.92)-8*t;}p.H=150;p.open=64;p.wall=9;p.foot=true;k.dirty();})()`);
await ev(`__kiln.setTool('shape')`); await shot('02', 'throwing');
await ev(`(()=>{const p=__kiln.pot;p.handle={a:60,b:24,bulge:26,style:'loop'};__kiln.dirty();__kiln.setStage('leather');})()`); await sleep(400);
const v = await (await page.$('#view')).boundingBox();
await ev(`__kiln.brush.sym=6;__kiln.brush.size=5;__kiln.brush.stamp='seigaiha';__kiln.setTool('stamp')`); await page.mouse.click(v.x + v.width / 2, v.y + v.height * 0.52); await sleep(200);
await ev(`__kiln.setTool('slip')`); await page.mouse.move(v.x + v.width / 2 - 40, v.y + v.height * 0.7); await page.mouse.down(); for (let i = 0; i < 20; i++) { await page.mouse.move(v.x + v.width / 2 - 40 + i * 4, v.y + v.height * 0.7); await sleep(15); } await page.mouse.up();
await ev(`__kiln.setTool('stamp')`); await shot('03', 'decorating');
await ev(`__kiln.setStage('glaze')`); await ev(`(()=>{const s=__kiln.glazeSel;s.g1=2;s.d1=0.85;s.t1=0.5;s.g2=3;s.d2=0.3;s.wax=true;s.tab=2;__kiln.dirty();__kiln.setTool('turn');})()`);
await shot('04', 'glazing');
await ev(`[...document.querySelectorAll('#actRow button')].find(b=>b.textContent==='Load the kiln').click()`);
await page.waitForFunction(`document.querySelectorAll('#kilnList .kthumb img').length===4`, { timeout: 90000 }); await shot('05', 'four-kilns');
await ev(`__kiln.setKiln('gas')`); await ev(`document.getElementById('kilnGo').click()`);
await page.waitForFunction('__kilnX.opening', { timeout: 240000, polling: 50 }); await ev('window.__kilnSpeed=1');
await page.waitForFunction('__kilnX.opening&&__kilnX.opening.t>2.2', { timeout: 60000, polling: 50 }); await ev('window.__kilnSpeed=0.00001'); // half way through the glow
console.log('aspect', await ev(`(()=>{const c=document.querySelector('#view canvas');return (c.width/c.height).toFixed(3)+' vs '+(c.clientWidth/c.clientHeight).toFixed(3)+' camera '+__kilnX.three.camera.aspect.toFixed(3)})()`));
await shot('01', 'the-kiln-opens');
/* the icon, the thumb and the card come from the glowing jug itself, cut square out of the 3D canvas */
await page.setViewport({ width: 900, height: 1000, deviceScaleFactor: 1 }); await sleep(2500);
const art = await ev(`(async()=>{const cv=document.querySelector('#view canvas'),w=cv.width,h=cv.height,X=__kilnX.three,P=(x,y)=>{const v=new X.THREE.Vector3(x,y,0).project(X.camera);return[(v.x+1)/2*w,(1-v.y)/2*h];};
  const p=__kiln.pot,mr=Math.max(...p.r)+(p.handle?p.handle.bulge:0),[,yb]=P(0,0),[,yt]=P(0,p.H),[xl]=P(-mr,p.H*0.5),[xr]=P(mr,p.H*0.5); // the whole pot, handle and all, with room round it
  const S=Math.min(w,h,Math.max(yb-yt,xr-xl)*1.3),cx=(xl+xr)/2,cy=(yt+yb)/2,sx=Math.max(0,Math.min(w-S,cx-S/2)),sy=Math.max(0,Math.min(h-S,cy-S/2));
  const sq=(n,pad,bg)=>{const c=document.createElement('canvas');c.width=c.height=n;const x=c.getContext('2d');x.fillStyle=bg;x.fillRect(0,0,n,n);const g=x.createRadialGradient(n/2,n*0.5,0,n/2,n*0.5,n*0.7);g.addColorStop(0,'rgba(120,52,18,.55)');g.addColorStop(1,'rgba(29,23,19,0)');x.fillStyle=g;x.fillRect(0,0,n,n);
    const d=n*(1-pad*2);x.drawImage(cv,sx,sy,S,S,(n-d)/2,(n-d)/2,d,d);return c;};
  const ic512=sq(512,0.02,'#1d1713'),out={};out.i512=ic512.toDataURL('image/png');out.mask=sq(512,0.14,'#1d1713').toDataURL('image/png');
  const small=(src,n)=>{const c=document.createElement('canvas');c.width=c.height=n;c.getContext('2d').drawImage(src,0,0,n,n);return c.toDataURL('image/png');};out.i192=small(ic512,192);out.i180=small(ic512,180);
  const t=sq(512,0.04,'#1d1713'),tx=t.getContext('2d');tx.fillStyle='#f1e7da';tx.font='700 64px Fraunces';tx.textAlign='center';tx.fillText('KILN',256,486);out.thumb=t.toDataURL('image/png');
  const og=document.createElement('canvas');og.width=1200;og.height=630;const o=og.getContext('2d');o.fillStyle='#1d1713';o.fillRect(0,0,1200,630);o.drawImage(sq(630,0.03,'#1d1713'),40,0);
  o.fillStyle='#f1e7da';o.font='700 132px Fraunces';o.fillText('KILN',700,280);o.font='500 34px Fraunces';o.fillStyle='#e9dccb';o.fillText('Throw it, glaze it, fire it.',700,350);o.fillStyle='#f0c27a';o.fillText('Open the kiln.',700,400);
  o.font='500 22px Inter';o.fillStyle='#b9a993';o.fillText('A pottery studio on your phone',700,470);out.og=og.toDataURL('image/jpeg',0.9);return out;})()`);
save('icons/icon-512.png', art.i512); save('icons/maskable-512.png', art.mask); save('icons/icon-192.png', art.i192); save('icons/apple-touch-icon.png', art.i180);
save('marketing/thumb-512.png', art.thumb); save('marketing/og-1200x630.jpg', art.og);
await page.setViewport({ width: 360, height: 640, deviceScaleFactor: 3 }); await ev('window.__kilnSpeed=15');
await page.waitForFunction('!__kilnX.opening', { timeout: 60000 }); await sleep(1500); await shot('06', 'the-jug');
await page.click('#menuBtn'); await page.click('#notebookBtn'); await sleep(300);
for (const [g1, g2, k] of [[2, 3, 'gas'], [4, -1, 'wood'], [5, 8, 'gas'], [2, -1, 'electric']]) { await ev(`Object.assign(__kilnX.tilePick,{g1:${g1},g2:${g2},kiln:'${k}',atmo:'medium'})`); await ev('__kilnX.fireTile()'); }
await ev(`document.querySelector('.nbTile').scrollIntoView({block:'center'})`); await shot('07', 'glaze-notebook');
console.log('errors', JSON.stringify(errors));
await browser.close(); site.close();
