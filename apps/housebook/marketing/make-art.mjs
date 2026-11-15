/* Housebook's face (5.4): icons, the 512 thumb, the 1200x630 card and five store shots of a sample house, all drawn
   by the app itself in headless Chrome. Rerun after a visual change:   node apps/housebook/marketing/make-art.mjs
   The card and the captions carry no product name (it is a working title); the app's own header in the shots does,
   so rerun this after a rename. */
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { serveApps } from '../../../design/harness.mjs';
const require = createRequire('/workspaces/lucid-winds/package.json');
let puppeteer; try { puppeteer = require('/workspaces/sws-tools/node_modules/puppeteer'); } catch (e) { puppeteer = require('puppeteer'); }
const APP = join(dirname(fileURLToPath(import.meta.url)), '..');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const font = 'data:font/woff2;base64,' + readFileSync(join(APP, 'fonts/fraunces-latin.woff2')).toString('base64');
const HOUSE = (s) => `<svg viewBox="0 0 512 512" width="${s}" height="${s}"><path d="M256 96 96 224v192h112V304h96v112h112V224z" fill="#f5f0e6"/><rect x="232" y="208" width="48" height="48" rx="8" fill="#2a6048"/></svg>`;
const site = await serveApps();
const b = await puppeteer.launch({ args: ['--no-sandbox', '--disable-gpu'], protocolTimeout: 300000 });
const p = await b.newPage();
async function shot(html, w, h, file, scale = 1) { await p.bringToFront(); await p.setViewport({ width: w, height: h, deviceScaleFactor: scale }); await p.setContent(`<style>@font-face{font-family:F;src:url(${font})}html,body{margin:0}</style>` + html, { waitUntil: 'load' }); await sleep(150); await p.screenshot({ path: join(APP, file), omitBackground: false }); }
/* icons: full bleed green, the house inside the maskable safe zone */
const icon = (s, pad) => `<div style="width:${s}px;height:${s}px;background:#1f3a2d;display:flex;align-items:center;justify-content:center"><div style="width:${s * (1 - pad)}px;height:${s * (1 - pad)}px">${HOUSE(s * (1 - pad))}</div></div>`;
const rounded = (s) => `<div style="width:${s}px;height:${s}px;background:transparent"><div style="width:${s}px;height:${s}px;border-radius:${s * 0.1875}px;background:#1f3a2d;display:flex;align-items:center;justify-content:center">${HOUSE(s * 0.86)}</div></div>`;
const ONLY_THUMB = process.argv.includes('--thumb');
if (!ONLY_THUMB) {
await shot(icon(192, 0.1), 192, 192, 'icon-192.png');
await shot(icon(512, 0.1), 512, 512, 'icon-512.png');
await shot(icon(512, 0.36), 512, 512, 'icon-maskable-512.png');
await shot(icon(180, 0.12), 180, 180, 'apple-touch-icon.png');
}
/* the hub thumb (shown about 173 px wide beside the other apps): what you GET, the printed door card in the Classic look
   at a slight angle on the app's green, with one switch label tucked under it. No product name, no body text.
   node apps/housebook/marketing/make-art.mjs --thumb   remakes only this file */
{ const tq = await b.newPage(); await tq.goto(site.url('housebook'), { waitUntil: 'load' });
  const CODE = await tq.evaluate(() => qrSVG('https://skywolfstudio.com/housebook/#g=a-sample-guide-for-the-cedar-cabin')); await tq.close();
  const bulb = '<svg viewBox="0 0 24 24" width="34" height="34" fill="none" stroke="#2a6048" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.6 10.8c.7.6 1.1 1.3 1.1 2.2h5c0-.9.4-1.6 1.1-2.2A6 6 0 0 0 12 3z"/></svg>';
  const mark = '<svg viewBox="0 0 24 24" width="40" height="40" fill="none" stroke="#2a6048" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M3 11.5l9-8 9 8 M5.5 9.5V21H10v-6h4v6h4.5V9.5"/></svg>';
  await shot(`<div style="width:512px;height:512px;background:radial-gradient(circle at 30% 20%,#2c5240,#1f3a2d 70%);position:relative;overflow:hidden">
    <div style="position:absolute;left:96px;top:30px;width:262px;height:392px;background:#fffdf8;border-radius:10px;transform:rotate(-6deg);box-shadow:0 22px 44px #0008,0 2px 6px #0004;display:flex;flex-direction:column;align-items:center;padding:24px 22px;box-sizing:border-box">
      ${mark}<div style="font:600 13px system-ui,sans-serif;letter-spacing:.18em;color:#2a6048;margin-top:6px">THE CEDAR CABIN</div>
      <div style="font:700 40px/1.02 F,Georgia,serif;color:#1f3a2d;text-align:center;margin:8px 0 14px">Ask the house</div>
      <div style="width:176px">${CODE.replace('<svg ', '<svg style="width:100%;height:auto;display:block" ')}</div></div>
    <div style="position:absolute;left:224px;top:350px;width:272px;height:114px;background:#fff;border-radius:12px;transform:rotate(5deg);box-shadow:0 14px 28px #0007;padding:16px 18px;box-sizing:border-box;border-left:8px solid #7ab08f">
      <div style="display:flex;align-items:center;gap:8px;font:700 22px system-ui,sans-serif;color:#1d2721;white-space:nowrap">${bulb}Kitchen Lights</div>
      <div style="display:inline-block;margin-top:8px;background:#e3efe7;color:#1f3a2d;border-radius:999px;padding:2px 14px;font:600 20px system-ui,sans-serif">turn on</div></div></div>`, 512, 512, 'marketing/thumb-512.png');
  if (process.argv.includes('--thumb')) { await b.close(); site.close(); console.log('thumb written'); process.exit(0); } }
/* the 1200x630 card: the promise, and a door card with a real code (the app's own QR maker) */
const qp = await b.newPage(); await qp.goto(site.url('housebook'), { waitUntil: 'load' });
const QR = await qp.evaluate(() => qrSVG('https://skywolfstudio.com/housebook/')); await qp.close();
await shot(`<div style="width:1200px;height:630px;background:#f5f0e6;display:flex;align-items:center;gap:56px;padding:0 80px;box-sizing:border-box;font-family:system-ui,sans-serif;color:#1d2721">
  <div style="flex:1"><div style="font:600 22px system-ui;letter-spacing:.18em;color:#2a6048;text-transform:uppercase">For hosts and families</div><div style="font:700 92px/1 F,Georgia,serif;color:#1f3a2d;margin:18px 0 22px">Ask the house.</div>
  <div style="font-size:30px;line-height:1.35;color:#3d4a42">A guest guide for your smart home: what to say, where the switch is, the Wi-Fi. Printed for the fridge or shared by link. Free, no account, and it stays on your phone.</div></div>
  <div style="width:330px;height:495px;background:#fff;border-radius:14px;box-shadow:0 18px 40px #0002;display:flex;flex-direction:column;align-items:center;padding:28px;box-sizing:border-box;text-align:center">
    <div style="font:600 13px system-ui;letter-spacing:.16em;color:#2a6048">WELCOME TO</div><div style="font:700 36px F,Georgia,serif;color:#1f3a2d;margin:6px 0">The Lake House</div><div style="font:600 20px system-ui;color:#2a6048">Ask the house</div>
    <div style="margin-top:22px;width:220px">${QR.replace('<svg ', '<svg style="width:100%;height:auto;display:block" ')}</div><div style="margin-top:22px;font-size:16px;color:#3d4a42">Scan for the lights, the heat and the Wi-Fi</div></div></div>`, 1200, 630, 'marketing/og-1200x630.png');
/* five store shots, 1080x1920: the app itself on a sample house, a caption above */
const sample = JSON.parse(readFileSync(join(APP, 'marketing/sample-house.json'), 'utf8'));
const app = await b.newPage(); await app.setViewport({ width: 360, height: 640, deviceScaleFactor: 3, isMobile: true, hasTouch: true });
await app.goto(site.url('housebook'), { waitUntil: 'load' });
await app.evaluate((s) => { localStorage.clear(); localStorage.setItem('housebook.v1', s); }, JSON.stringify(sample)); await app.reload({ waitUntil: 'load' }); await sleep(400);
const raw = [];
async function grab(js) { await app.bringToFront(); await app.evaluate(js); await sleep(500); raw.push((await app.screenshot({ encoding: 'base64', type: 'jpeg', quality: 92 }))); }
await grab(() => { const g = document.getElementById('guest'); g.classList.remove('open'); D = blank(); BOOK = { v: 2, cur: '', homes: [] }; W = { step: 0, rooms: [], picks: {}, hand: {}, more: {} }; render(); window.scrollTo(0, 0); });
await app.evaluate((s) => { localStorage.setItem('housebook.v1', s); }, JSON.stringify(sample)); await app.reload({ waitUntil: 'load' }); await sleep(400);
await grab(() => { openGuest(guestPayload(), false); setTimeout(() => { document.getElementById('guest').scrollTop = 470; }, 200); });
await grab(() => { const w = [...document.querySelectorAll('#guest h2')].find((h) => /listens/.test(h.textContent)); document.getElementById('guest').scrollTop = w ? w.offsetTop - 70 : 0; });
await grab(() => { document.getElementById('guest').classList.remove('open'); tab = 'home'; render(); window.scrollTo(0, 0); });
await grab(() => { tab = 'ledger'; render(); window.scrollTo(0, 0); });
const CAPS = [['Write your house down once', 'Rooms, devices and where each switch is, in about five minutes.'], ['A guide guests can follow', 'What to say, and how to do it by hand.'], ['Honest about what listens', 'Every speaker, and any camera you choose to mention.'], ['Know the house is ready', 'Confusing names, missing switches, batteries due.'], ['A ledger for the bad day', 'Rebuild after an update wipes it. Backup in one file.']];
for (let i = 0; i < 5; i++) await shot(`<div style="width:1080px;height:1920px;background:#1f3a2d;display:flex;flex-direction:column;align-items:center;font-family:system-ui,sans-serif">
  <div style="padding:90px 70px 50px;text-align:center;color:#f5f0e6"><div style="font:700 74px/1.08 F,Georgia,serif">${CAPS[i][0]}</div><div style="font-size:38px;line-height:1.3;margin-top:22px;color:#cfe3d6">${CAPS[i][1]}</div></div>
  <img src="data:image/jpeg;base64,${raw[i]}" style="width:820px;border-radius:44px;border:14px solid #0f1f17;box-shadow:0 30px 60px #0006"></div>`, 1080, 1920, `marketing/store-${i + 1}.png`);
await b.close(); site.close(); console.log('art written');
