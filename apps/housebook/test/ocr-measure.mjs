/* 2.4's one measurement (not part of the per packet check): render three assistant style device lists as images
   (light and dark lists, light and dark tile grids, 26 names; the fourth was added in 2.6b), read them through the real screen behind ?ocr=1, and count exact names.
   The flag goes on by default only at 90 percent exact.   node apps/housebook/test/ocr-measure.mjs */
import { createRequire } from 'node:module';
import { mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { serveApps } from '../../../design/harness.mjs';
const require = createRequire('/workspaces/lucid-winds/package.json');
let puppeteer; try { puppeteer = require('/workspaces/sws-tools/node_modules/puppeteer'); } catch (e) { puppeteer = require('puppeteer'); }
const LISTS = [
  { theme: 'light', style: 'list', rows: [['Kitchen Lights', 'On'], ['Living Room Lamp', 'Off'], ['Front Door Lock', 'Locked'], ['Bedroom Fan', 'Off'], ['Coffee Maker', 'On'], ['Hallway Thermostat', '72°F'], ['Porch Light', 'Device is unresponsive']] },
  { theme: 'dark', style: 'list', rows: [['Garage Door', 'Closed'], ['Master Bedroom TV', 'Off'], ['Office Plug', 'On'], ['Kids Room Nightlight', 'On'], ['Patio String Lights', 'Off'], ['Dining Room Chandelier', '40%'], ['Basement Dehumidifier', 'On']] },
  { theme: 'light', style: 'tiles', rows: [['Guest Room Blinds', 'Open'], ['Laundry Sensor', 'Dry'], ['Echo Dot Kitchen', 'Idle'], ['Den Floor Lamp', 'Off'], ['Back Door Camera', 'Offline'], ['Upstairs Hallway Lights', 'On']] },
  { theme: 'dark', style: 'tiles', rows: [['Nursery Night Light', 'Off'], ['Primary Bathroom Exhaust Fan', 'On'], ['Side Gate Lock', 'Locked'], ['Hall Smoke Alarm', 'Clear'], ['Studio Space Heater', 'Off'], ['Sunroom Ceiling Light', '80%']] },
];
const DIR = mkdtempSync(join(tmpdir(), 'hb-ocr-'));
const icon = '<svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="10" r="6"/><path d="M9 19h6M10 22h4"/></svg>';
function html(L) {
  const dark = L.theme === 'dark', bg = dark ? '#0f1720' : '#f4f6f8', card = dark ? '#1c2733' : '#fff', ink = dark ? '#e8eef4' : '#16202a', dim = dark ? '#8fa0b2' : '#5d6b78';
  const rows = L.style === 'tiles'
    ? `<div style="display:grid;grid-template-columns:1fr 1fr;gap:12px">${L.rows.map(([n, s]) => `<div style="background:${card};border-radius:16px;padding:14px;min-height:96px"><div style="color:#3b82f6">${icon}</div><div style="font-weight:600;font-size:16px;margin-top:6px">${n}</div><div style="color:${dim};font-size:14px">${s}</div></div>`).join('')}</div>`
    : L.rows.map(([n, s]) => `<div style="display:flex;gap:14px;align-items:center;background:${card};border-radius:14px;padding:14px 16px;margin-bottom:10px"><div style="color:#00a8e1">${icon}</div><div><div style="font-weight:600;font-size:17px">${n}</div><div style="color:${dim};font-size:14px">${s}</div></div></div>`).join('');
  return `<html><body style="margin:0;background:${bg};color:${ink};font-family:Roboto,'Segoe UI',system-ui,sans-serif;padding:18px 16px"><div style="font-size:13px;color:${dim}">9:41</div><div style="font-size:24px;font-weight:700;margin:14px 0 4px">All Devices</div><div style="color:${dim};margin-bottom:16px;font-size:15px">Lights &nbsp; Plugs &nbsp; Switches &nbsp; Locks</div>${rows}</body></html>`;
}
const site = await serveApps();
const browser = await puppeteer.launch({ args: ['--no-sandbox', '--disable-gpu'] });
const shot = await browser.newPage(); await shot.setViewport({ width: 412, height: 860, deviceScaleFactor: 2.625 });
const files = [];
for (const [i, L] of LISTS.entries()) { await shot.setContent(html(L)); const f = join(DIR, `list-${i + 1}-${L.theme}.png`); await shot.screenshot({ path: f }); files.push(f); }
const page = await browser.newPage(); const off = [], errors = [];
page.on('request', (r) => { const u = r.url(); if (!u.startsWith('http://127.0.0.1') && !/^(data|blob|about):/.test(u)) off.push(u); });
page.on('pageerror', (e) => errors.push(String(e)));
await page.setViewport({ width: 412, height: 915, isMobile: true, hasTouch: true });
await page.goto(site.url('housebook') + '?ocr=1', { waitUntil: 'load' });
await page.evaluate(() => { localStorage.clear(); D = blank(); D.setupDone = true; ['Kitchen', 'Living Room', 'Bedroom', 'Garage', 'Office'].forEach((n, i) => D.rooms.push({ id: 'r' + i, name: n })); save(true); tab = 'devices'; render(); });
await page.$eval('[data-a="ocr"]', (e) => e.click());
const t0 = Date.now();
const input = await page.$('#ocrFiles'); await input.uploadFile(...files);
await page.waitForFunction(() => /^(Found|No names|The reader)/.test(document.getElementById('ocrStatus').textContent), { timeout: 240000 });
const secs = ((Date.now() - t0) / 1000).toFixed(1);
const got = await page.evaluate(() => ({ status: document.getElementById('ocrStatus').textContent, names: [...document.querySelectorAll('[data-on]')].map((e) => e.value), rooms: [...document.querySelectorAll('[data-or]')].map((e) => e.selectedOptions[0].textContent) }));
const want = LISTS.flatMap((L) => L.rows.map((r) => r[0]));
const exact = want.filter((n) => got.names.includes(n)), missed = want.filter((n) => !got.names.includes(n)), extra = got.names.filter((n) => !want.includes(n));
const pct = Math.round((exact.length / want.length) * 100);
console.log(`read in ${secs} s: ${got.status}`);
console.log(`EXACT ${exact.length} of ${want.length} (${pct} percent)`);
console.log('missed or misread: ' + (missed.join(' | ') || 'none'));
console.log('extra lines: ' + (extra.join(' | ') || 'none'));
console.log('rooms guessed: ' + got.names.map((n, i) => n + ' -> ' + got.rooms[i]).filter((x) => !/No room$/.test(x)).join('; '));
console.log('off origin requests: ' + off.length + (off.length ? ' ' + off.slice(0, 3).join(' ') : '') + ', page errors: ' + errors.length + (errors.length ? ' ' + errors[0] : ''));
console.log('images: ' + DIR);
await browser.close(); site.close();
console.log(pct >= 90 ? 'VERDICT: 90 percent or better, the flag may go on' : 'VERDICT: under 90 percent, the flag stays');
