/* Housebook node check (seconds, no browser): every script parses, nothing is fetched from another origin, the build
   tag equals the worker's CACHE, and no em or en dash reaches a person.   node apps/housebook/test/check.mjs */
import { readFileSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';
const DIR = join(dirname(fileURLToPath(import.meta.url)), '..');
const read = (f) => readFileSync(join(DIR, f), 'utf8');
let fails = 0; const ok = (c, m) => { console.log((c ? '  PASS  ' : '  FAIL  ') + m); if (!c) fails++; };
const html = read('index.html'), sw = read('sw.js'), man = read('manifest.webmanifest'), priv = read('privacy.html'), qr = read('vendor/qrcode.js');
const blocks = [...html.matchAll(/<script(?![^>]*\bsrc=)[^>]*>([\s\S]*?)<\/script>/g)].map((m) => m[1]);
let parsed = 0; for (const [i, b] of blocks.entries()) { try { new vm.Script(b, { filename: 'index.html#' + i }); parsed++; } catch (e) { console.log('   ' + e.message); } }
ok(blocks.length > 0 && parsed === blocks.length, `the page's ${blocks.length} script block(s) parse`);
for (const [f, s] of [['sw.js', sw], ['vendor/qrcode.js', qr]]) { let p = true; try { new vm.Script(s); } catch (e) { p = false; } ok(p, f + ' parses'); }
let mj = true; try { JSON.parse(man); } catch (e) { mj = false; } ok(mj, 'the manifest is JSON');
/* off origin URLs: the canonical link (never fetched) and the SVG namespace are the only ones allowed; licence comments in the vendored file are skipped */
const NS = 'http://www.w3.org/2000/svg';
const urls = (s) => [...s.matchAll(/https?:\/\/[^\s"'<>)`]+/g)].map((m) => m[0]);
const strayHTML = urls(html.replace(/<link rel="canonical" href="https:\/\/skywolfstudio\.com\/housebook\/">/, '').replace(/^const FS_DOCS='https:\/\/firestore\.googleapis\.com\/v1\/projects\/sws-apps-9646d\/databases\/\(default\)\/documents\/hbGuides';$/m, '')).filter((u) => u !== NS && !/^https:\/\/skywolfstudio\.com\/housebook\/(marketing\/og-1200x630\.png)?$/.test(u));
ok(strayHTML.length === 0, 'no http URL in the page but the canonical and the (switched off) lasting store' + (strayHTML.length ? ': ' + strayHTML.join(' ') : ''));
const strayOther = [...urls(sw), ...urls(man), ...urls(priv), ...urls(qr.replace(/^\s*\/\/.*$/gm, ''))].filter((u) => u !== NS);
ok(strayOther.length === 0, 'no http URL in the worker, manifest, privacy page or the QR code outside its licence text' + (strayOther.length ? ': ' + strayOther.join(' ') : ''));
ok(!/fonts\.googleapis|fonts\.gstatic|<link[^>]+stylesheet[^>]+http/.test(html), 'no web font from another origin');
ok(existsSync(join(DIR, 'fonts/fraunces-latin.woff2')) && existsSync(join(DIR, 'fonts/OFL.txt')) && /url\(fonts\/fraunces-latin\.woff2\)/.test(html), 'Fraunces is self hosted with its OFL text');
const tag = (html.match(/<p class="buildtag">([^<]+)<\/p>/) || [])[1], cache = (sw.match(/var CACHE = '([^']+)'/) || [])[1];
ok(tag && /^housebook-v\d+$/.test(tag) && tag === cache, `the build tag ${tag} equals the worker CACHE ${cache}`);
const dash = /[–—]|&mdash;|&ndash;|&#821[12];|\\u201[34]/;
for (const [f, s] of [['index.html', html], ['privacy.html', priv], ['manifest.webmanifest', man]]) ok(!dash.test(s), 'no em or en dash in ' + f);
ok((html.match(/Housebook/g) || []).length === 1, 'the product name lives in one constant (NAME)');
ok(!/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}\u{FE0F}]/u.test(html), 'no emoji in the page (the app draws its own icons)');
ok(/^const LASTING_LIVE=false;$/m.test(html), 'the lasting store stays off (LASTING_LIVE=false) until Stephen says so; only the in page mock is wired');
console.log(fails ? `\nHOUSEBOOK CHECK: ${fails} FAILED` : '\nHOUSEBOOK CHECK OK');
process.exit(fails ? 1 : 0);
