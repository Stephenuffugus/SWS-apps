/* KILN node check (seconds, no browser): the module and the classic scripts parse, sw.js parses, no http URL
   outside licence text (the page's own published address in its head is the one exception), the build tag equals
   the worker's CACHE, and no em or en dash in anything a person reads.
   node apps/kiln/test/check.mjs */
import { readFileSync, readdirSync, statSync, writeFileSync, mkdtempSync, rmSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import vm from 'node:vm';
const APP = join(dirname(fileURLToPath(import.meta.url)), '..');
let fails = 0; const ok = (c, m) => { console.log((c ? '  PASS  ' : '  FAIL  ') + m); if (!c) fails++; };
const page = readFileSync(join(APP, 'index.html'), 'utf8');
/* scripts */
const mods = [...page.matchAll(/<script type="module">([\s\S]*?)<\/script>/g)].map((m) => m[1]);
const classic = [...page.matchAll(/<script>([\s\S]*?)<\/script>/g)].map((m) => m[1]);
ok(mods.length === 1, 'one module script (' + mods.length + ')');
const tmp = mkdtempSync(join(tmpdir(), 'kiln-check-'));
let parsed = true;
mods.forEach((src, i) => { const f = join(tmp, 'm' + i + '.mjs'); writeFileSync(f, src); try { execFileSync(process.execPath, ['--check', f], { stdio: 'pipe' }); } catch (e) { parsed = false; console.log(String(e.stderr)); } });
rmSync(tmp, { recursive: true, force: true });
ok(parsed, 'the module parses');
let cl = true; classic.forEach((s) => { try { new vm.Script(s); } catch (e) { cl = false; console.log(e.message); } });
ok(cl, classic.length + ' classic scripts parse');
const sw = readFileSync(join(APP, 'sw.js'), 'utf8');
let swOk = true; try { new vm.Script(sw); } catch (e) { swOk = false; console.log(e.message); } ok(swOk, 'sw.js parses');
/* tag equals CACHE */
const cache = (sw.match(/var CACHE = '([^']+)'/) || [])[1];
const tag = (page.match(/<p class="buildtag"[^>]*>([^<]+)<\/p>/) || [])[1];
ok(cache && tag === cache, `build tag ${tag} equals CACHE ${cache}`);
/* every precached asset exists */
const assets = [...sw.matchAll(/^\s*'([^']+)',$/gm)].map((m) => m[1]).filter((a) => a !== './');
const missing = assets.filter((a) => { try { return !statSync(join(APP, a)).isFile(); } catch (e) { return true; } });
ok(missing.length === 0, assets.length + ' precached assets exist' + (missing.length ? ': missing ' + missing.join(', ') : ''));
/* http URLs: none outside licence text, except the page's own published address in its head */
const walk = (d) => readdirSync(d).flatMap((n) => { const p = join(d, n); return statSync(p).isDirectory() ? (n === 'prototype-shots' || n === 'marketing' ? [] : walk(p)) : [p]; });
const text = walk(APP).filter((p) => /\.(html|js|mjs|webmanifest|json|css)$/.test(p) && !/test[\/\\]/.test(p));
const SELF = /^https:\/\/skywolfstudio\.com\/kiln\//;
/* three.js as published carries a namespace string and two comment links; they are never fetched */
const VENDOR_OK = new Set(['http://www.w3.org/1999/xhtml', 'https://discourse.threejs.org/t/updates-to-lighting-in-three-js-r155/53733.', 'https://github.com/google/model-viewer/blob/master/packages/model-viewer/src/three-components/EnvironmentScene.ts']);
const bad = [];
for (const f of text) { const s = readFileSync(f, 'utf8'); for (const m of s.matchAll(/https?:\/\/[^\s"'`)<>]+/g)) { const u = m[0]; if (SELF.test(u)) { if (!f.endsWith('index.html')) bad.push(f.slice(APP.length + 1) + ': ' + u); continue; } if (f.includes('vendor') && VENDOR_OK.has(u)) continue;
  if (f.includes('vendor')) { const ln = s.lastIndexOf('\n', m.index) + 1, line = s.slice(ln, m.index).trim(); if (/^(\/\/|\*|\/\*)/.test(line)) continue; } bad.push(f.slice(APP.length + 1) + ': ' + u); } }
ok(bad.length === 0, 'no http URL outside licence text' + (bad.length ? ': ' + bad.join(' ; ') : ''));
ok(!/fonts\.(googleapis|gstatic)/.test(page) && !/window\.claude/.test(page), 'no Google Fonts and no window.claude path');
/* dashes in anything a person reads */
const read = ['index.html', 'privacy.html', 'manifest.webmanifest'].map((n) => [n, readFileSync(join(APP, n), 'utf8')]);
const dash = read.filter(([, s]) => /[–—]|\\u201[34]/.test(s)).map(([n]) => n);
ok(dash.length === 0, 'no em or en dash in the page, privacy or manifest' + (dash.length ? ': ' + dash.join(', ') : ''));
const emo = [...page.matchAll(/[\u{1F000}-\u{1FAFF}\u2600-\u27BF\u2190-\u21FF\u2B00-\u2BFF\u25A0-\u25FF\u2042]/gu)].map((m) => m[0]);
ok(emo.length === 0, 'no emoji or symbol glyphs as icons (the SVG set draws them)' + (emo.length ? ': ' + [...new Set(emo)].join(' ') : ''));
ok(/name="viewport" content="[^"]*"/.test(page) && !/user-scalable=no|maximum-scale=1/.test(page), 'the viewport allows zoom');
console.log(fails ? `\nKILN CHECK: ${fails} FAILED` : '\nKILN CHECK OK');
process.exit(fails ? 1 : 0);
