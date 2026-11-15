/* SUMI quick check (seconds, no browser): node apps/sumi/test/check.mjs
   both script blocks parse, no http URL outside licence text (the page's own canonical address excepted), the build
   tag equals the worker's CACHE, and no em or en dash in anything a person reads (page, privacy, manifest). */
import { readFileSync, existsSync, readdirSync } from 'node:fs';
import { Script } from 'node:vm';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
const APP = join(dirname(fileURLToPath(import.meta.url)), '..');
const read = (f) => readFileSync(join(APP, f), 'utf8');
let fails = 0; const ok = (c, m) => { console.log((c ? '  PASS  ' : '  FAIL  ') + m); if (!c) fails++; };
const html = read('index.html'), sw = read('sw.js');
const blocks = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map((m) => m[1]);
let parsed = 0; for (const b of blocks) { try { new Script(b); parsed++; } catch (e) { console.log('    ' + e.message); } }
ok(blocks.length >= 2 && parsed === blocks.length, `script blocks parse (${parsed} of ${blocks.length})`);
new Script(sw); ok(true, 'sw.js parses');
const urls = [...html.matchAll(/https?:\/\/[^\s"'`)<>]+/g)].map((m) => m[0]).filter((u) => !u.startsWith('https://skywolfstudio.com/') && u !== 'http://www.w3.org/2000/svg'); /* the SVG namespace names, it is never fetched */
ok(urls.length === 0, 'no http URL in the page off the studio' + (urls.length ? ': ' + urls.slice(0, 4).join(' ') : ''));
const swUrls = [...sw.matchAll(/https?:\/\/[^\s"'`)]+/g)];
ok(swUrls.length === 0, 'no http URL in the worker');
const tag = (html.match(/id="buildTag">([^<]+)</) || [])[1], cache = (sw.match(/var CACHE = '([^']+)'/) || [])[1];
ok(!!tag && tag === cache, `build tag ${tag} equals CACHE ${cache}`);
const dash = /[–—]/;
for (const f of ['index.html', 'privacy.html', 'manifest.webmanifest']) { const s = read(f); const i = s.search(dash); ok(i < 0, `no em or en dash in ${f}` + (i < 0 ? '' : ': ' + JSON.stringify(s.slice(Math.max(0, i - 30), i + 10)))); }
/* every precached asset exists */
const assets = [...sw.matchAll(/^\s*'([^']+)',$/gm)].map((m) => m[1]).filter((a) => a !== './');
const missing = assets.filter((a) => !existsSync(join(APP, a)));
ok(missing.length === 0, `every precached file exists (${assets.length})` + (missing.length ? ': ' + missing.join(' ') : ''));
if (existsSync(join(APP, 'fonts'))) {
  const css = html.match(/url\(fonts\/[^)]+\)/g) || [];
  const gone = css.map((u) => u.slice(4, -1)).filter((f) => !existsSync(join(APP, f)));
  ok(css.length > 0 && gone.length === 0, `every @font-face file exists (${css.length})` + (gone.length ? ': ' + gone.join(' ') : ''));
  const ofl = readdirSync(join(APP, 'fonts')).filter((f) => /OFL|LICENSE/i.test(f));
  ok(ofl.length > 0, 'the fonts carry their OFL text');
}
console.log(fails ? `\nSUMI CHECK: ${fails} FAILED` : '\nSUMI CHECK OK');
process.exit(fails ? 1 : 0);
