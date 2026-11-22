/* KINTSUGI's own face, rendered by the game itself: the icons, the 512 thumb, the 1200 by 630 card and five store
   shots. Nothing is drawn here but the frame: the pieces, the gold seams and the indigo cloth all come from the
   game's own renderPiece, drawPieceAt and drawBg, reached through the /*HOOK*\/ marker in a COPY of the page.
     node apps/kintsugi/tools/marketing.mjs            (writes icons/ and marketing/; about a minute)
   The real index.html is never edited: the hooked copy lives in /tmp/kintsugi-shell-run/site/kintsugi/ and is
   served from there by a python http.server this script starts and stops by its own pid. */
import { createRequire } from 'node:module';
import { writeFileSync, readFileSync, mkdirSync, symlinkSync, existsSync, rmSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawn } from 'node:child_process';
const APP = join(dirname(fileURLToPath(import.meta.url)), '..');
const require = createRequire('/workspaces/sws-tools/package.json');
const puppeteer = require('puppeteer');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const RUN = '/tmp/kintsugi-shell-run', SITE = join(RUN, 'site'), COPY = join(SITE, 'kintsugi');
const PORT = +(process.env.KT_PORT || 8937);
const ONLY = process.env.KT_ONLY || '';               // 'art' or 'shots' to redo one half while looking
const HOOK = `window.__t={get groups(){return groups},get phase(){return phase},get shards(){return shards},get seams(){return seams},
get cur(){return cur},get R(){return R},get plateY(){return plateY},get W(){return W},get H(){return H},get shelf(){return shelf},
trySnap:trySnap,toWorld:toWorld,loadPiece:loadPiece,newPieceFromCard:newPieceFromCard,setScreen:setScreen,finishDust:finishDust,ev:function(s){return eval(s)}};`;

/* the served copy: the page with the hook, and the app's own fonts and icons beside it */
mkdirSync(COPY, { recursive: true });
const src = readFileSync(join(APP, 'index.html'), 'utf8');
if (!src.includes('/*HOOK*/')) throw new Error('the /*HOOK*/ marker is gone from index.html');
writeFileSync(join(COPY, 'index.html'), src.replace('/*HOOK*/', HOOK));
for (const d of ['fonts']) { const l = join(COPY, d); if (existsSync(l)) rmSync(l); symlinkSync(join(APP, d), l); }
const SHOTS = join(APP, 'marketing', 'shots'); mkdirSync(SHOTS, { recursive: true }); mkdirSync(join(APP, 'icons'), { recursive: true });

const server = spawn('python3', ['-m', 'http.server', String(PORT), '--bind', '127.0.0.1'], { cwd: SITE, stdio: 'ignore' });
writeFileSync(join(RUN, 'marketing-server.pid'), String(server.pid));
await sleep(700);
const URL0 = `http://127.0.0.1:${PORT}/kintsugi/`;
const browser = await puppeteer.launch({ args: ['--no-sandbox', '--disable-gpu'] });
const errors = [];
const save = (file, dataUrl) => { writeFileSync(join(APP, file), Buffer.from(dataUrl.split(',')[1], 'base64')); console.log('wrote', file); };
try {
  const page = await browser.newPage();
  page.on('pageerror', (e) => errors.push(String(e).split('\n')[0]));
  page.on('requestfailed', (r) => errors.push('failed ' + r.url()));
  await page.setViewport({ width: 360, height: 640, deviceScaleFactor: 3 });          // 1080 by 1920
  await page.goto(URL0, { waitUntil: 'load' });
  await page.evaluate(`localStorage.clear();localStorage.setItem('kintsugi.settings',JSON.stringify({guideDone:true,sound:false,diff:1}))`);
  await page.reload({ waitUntil: 'load' }); await page.waitForFunction('window.__t'); await page.evaluate('document.fonts.ready');
  const ev = (js) => page.evaluate(js);
  const seed = (s) => ev(`Math.random=(function(){let s=${s};return ()=>{s=(s*16807)%2147483647;return s/2147483647}})()`);
  const shot = async (n, name) => { await sleep(500); await page.screenshot({ path: join(SHOTS, `${n}-${name}.png`) }); console.log('shot', n, name); };
  const drop = async (ms) => { const at = await ev('[__t.W/2+__t.R*0.2,__t.plateY+__t.R*0.1]'); await page.mouse.move(at[0], at[1]); await page.mouse.down(); await sleep(ms); await page.mouse.up(); await sleep(1500); };
  const SOLVE = `(()=>{const t=__t;for(let r=0;r<40&&t.phase==='broken';r++){for(const id of [...t.groups.keys()]){const g=t.groups.get(id);if(!g)continue;g.x=0;g.y=0;g.a=0;}
    for(const id of [...t.groups.keys()]){const g=t.groups.get(id);if(g&&t.phase==='broken')t.trySnap(g)}}return t.phase})()`;
  const mendCard = async (c, ms = 500) => { await ev(`__t.loadPiece(__t.newPieceFromCard(${c}))`); await sleep(200); await drop(ms); await ev(SOLVE); await sleep(1400); await ev('__t.finishDust()'); await sleep(200); };
  const rub = async (frac, keepDown) => {                                               // a real finger along the seams
    const segs = await ev('__t.seams.map(s=>s.pts.map(p=>[__t.W/2+p.x*__t.R,__t.plateY+p.y*__t.R]))');
    const n = Math.max(1, Math.floor(segs.length * frac));
    for (let i = 0; i < n; i++) {
      const s = segs[i]; await page.mouse.move(s[0][0], s[0][1]); await page.mouse.down();
      for (const q of s.slice(1)) await page.mouse.move(q[0], q[1], { steps: 2 });
      if (!(keepDown && i === n - 1)) await page.mouse.up();
      if ((await ev('__t.phase')) !== 'dusting') break;
    }
  };
  const HERO = +(process.env.KT_HERO || 0);         // the gallery card that becomes the face of the app

  /* three finished pieces first, so the shelf has company; the hero is mended last and stays as cur */
  for (const c of [4, 12, 5]) await mendCard(c);
  await seed(11); await mendCard(HERO, 900); await sleep(2600);
  if (ONLY !== 'shots') {
    const art = await ev(`(async()=>{const t=__t,E=t.ev,p=t.cur;await document.fonts.load('700 64px "Shippori Mincho"');await document.fonts.load('500 30px "Shippori Mincho"');
      const mk=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
      /* the piece on the game's own indigo cloth, lit by the game's own lamp, with the game's own soft shadow */
      const plate=(w,h,cx,cy,rad,lamp)=>{const c=mk(w,h),g=c.getContext('2d');E('drawBg')(g,w,h,cy,lamp||rad*1.15);E('drawPieceAt')(g,p,cx,cy,rad,rad*0.16);return c};
      const out={},i512=plate(512,512,256,256,214);out.i512=i512.toDataURL('image/png');
      out.mask=plate(512,512,256,256,160).toDataURL('image/png');                       // the piece inside the 80% safe circle
      const small=(n)=>{const c=mk(n,n),g=c.getContext('2d');g.imageSmoothingQuality='high';g.drawImage(i512,0,0,n,n);return c.toDataURL('image/png')};
      out.i192=small(192);out.i180=small(180);
      out.thumb=plate(512,512,256,256,232).toDataURL('image/png');
      const og=plate(1200,630,330,315,262,300),o=og.getContext('2d');
      o.textAlign='left';o.fillStyle='#ebe6da';let fs=96;try{o.letterSpacing='10px'}catch(e){}for(;fs>40;fs-=2){o.font='700 '+fs+'px "Shippori Mincho"';if(o.measureText('KINTSUGI').width<=1200-654-48)break}o.fillText('KINTSUGI',650,290);try{o.letterSpacing='0px'}catch(e){}
      o.fillStyle='#d9b25a';o.font='700 40px "Shippori Mincho"';try{o.letterSpacing='8px'}catch(e){}o.fillText('金継ぎ',654,192);try{o.letterSpacing='0px'}catch(e){}
      o.font='500 40px "Shippori Mincho"';o.fillStyle='#ebe6da';o.fillText('Break it.',654,372);o.fillStyle='#d9b25a';o.fillText('Mend it with gold.',654,424);
      o.font='500 22px system-ui,sans-serif';o.fillStyle='#9aa6b8';try{o.letterSpacing='3px'}catch(e){}o.fillText('SKY WOLF STUDIO',656,520);
      out.og=og.toDataURL('image/jpeg',0.9);out.name=p.name;out.seams=(p.mends[p.mends.length-1].seams||[]).length;return out})()`);
    console.log('hero', HERO, art.name, 'seams', art.seams);
    save('icons/icon-512.png', art.i512); save('icons/maskable-512.png', art.mask); save('icons/icon-192.png', art.i192); save('icons/apple-touch-icon.png', art.i180);
    save('marketing/thumb-512.png', art.thumb); save('marketing/og-1200x630.jpg', art.og);
  }
  if (ONLY !== 'art') {
    /* the store shots: one fresh piece through its whole life, then the shelf */
    const SHOT = +(process.env.KT_SHOT || 10);          // a different piece from the hero, so the shelf shows two
    await ev(`__t.loadPiece(__t.newPieceFromCard(${SHOT}))`); await sleep(600); await shot('01', 'the-piece');
    await seed(7); await drop(1000); await sleep(400); await shot('02', 'the-break');
    await ev(`(()=>{const t=__t;const ids=[...t.groups.keys()];ids.slice(0,Math.ceil(ids.length*.55)).forEach(id=>{const g=t.groups.get(id);if(g){g.x=0;g.y=0;g.a=0;t.trySnap(g)}})})()`);
    await sleep(1400); await shot('03', 'mending');
    await ev(SOLVE); await sleep(1800); await rub(0.5, true); await sleep(120); await shot('04', 'dusting-gold'); await page.mouse.up();
    await ev('__t.finishDust()'); await sleep(3500);
    await page.click('[data-tab=shelf]'); await sleep(900);
    await ev(`(()=>{const s=document.getElementById('shelf'),b=document.getElementById('shelves');s.scrollTop=b.offsetTop-s.offsetTop+40})()`); await sleep(300); await shot('05', 'the-shelf');
  }
} finally {
  console.log('errors', JSON.stringify(errors));
  await browser.close(); server.kill();
}
