/* KILN economy (node, no browser): plays the studio order board with the app's own numbers, read out of index.html,
   at Relaxed, Normal and Master with plausible scores, and prints how many pots it takes to reach the first purchase,
   each kiln, all glazes and everything. Greedy player: takes the best paying order it can fully meet, buys the cheapest
   thing it can afford after every delivery, never sells. Median of 400 seeded careers.
   node apps/kiln/test/economy.mjs */
import { readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
const page = readFileSync(join(dirname(fileURLToPath(import.meta.url)), '..', 'index.html'), 'utf8');
function grab(name) { const i = page.indexOf('const ' + name + '='); if (i < 0) throw new Error(name); let j = page.indexOf('=', i) + 1, d = 0, k = j;
  for (; k < page.length; k++) { const c = page[k]; if ('[{('.includes(c)) d++; else if (']})'.includes(c)) { d--; if (d === 0) { k++; break; } } }
  return Function('return ' + page.slice(j, k))(); }
const T = grab('ORDER_TEMPLATES'), KITS = grab('KITS'), KILNS = grab('KILNS'), GLAZES = grab('GLAZES'), CLAYS = grab('CLAYS'), DIFF = grab('DIFF'), DEF = grab('DEFAULT_SAVE');
const ECON = (() => { try { return grab('ECON'); } catch (e) { return { pay: 1, rep: 0.04, repMax: 14 }; } })();
if (process.env.PAY) ECON.pay = +process.env.PAY; if (process.env.REP) ECON.rep = +process.env.REP; if (process.env.START) DEF.coins = +process.env.START; if (process.env.PRICE) ECON.price = +process.env.PRICE;
if (process.env.FLAT) ECON.flat = +process.env.FLAT;
const PR = (c) => Math.round((c + (ECON.flat || 0)) * (ECON.price || 1) / 5) * 5;
const KIT_OF = { sgraffito: 'slip', slip: 'slip', underglaze: 'underglaze', stamp: 'stamps', enamel: 'enamel', luster: 'luster', kintsugi: 'kintsugi' };
function rng(seed) { let s = seed | 0 || 7; return () => { s = (s * 1664525 + 1013904223) | 0; return ((s >>> 8) & 0xffff) / 65535; }; }
const SCORE = { relaxed: [86, 6], normal: [79, 8], master: [72, 10] };
function career(diff, seed) {
  const R = rng(seed), gauss = () => { let a = 0; for (let i = 0; i < 6; i++) a += R(); return (a - 3) / 0.7071; };
  const own = { glazes: new Set(DEF.glazes), clays: new Set(DEF.clays), kilns: new Set(DEF.kilns), kits: new Set(DEF.kits) };
  let coins = DEF.coins, rep = 0, steady = false; const ev = { buys: [] };
  const shop = [...Object.entries(KITS).map(([k, v]) => ['kits', k, PR(v.cost)]), ...KILNS.filter((k) => k.cost).map((k) => ['kilns', k.id, PR(k.cost)]), ['steady', 'steady', PR(120)],
    ...GLAZES.filter((g) => g.cost).map((g) => ['glazes', g.id, PR(g.cost)]), ...Object.entries(CLAYS).filter(([, c]) => c.cost).map(([k, c]) => ['clays', k, PR(c.cost)])];
  const has = ([kind, id]) => kind === 'steady' ? steady : own[kind].has(id);
  const techOK = (t) => !KIT_OF[t] || own.kits.has(KIT_OF[t]);
  const meets = (o) => (!o.kiln || own.kilns.has(o.kiln)) && (!o.glazes || o.glazes.some((g) => own.glazes.has(g))) && (!o.tech || o.tech.every(techOK));
  for (let pot = 1; pot <= 400; pot++) {
    const ok = (t) => (!t.kiln || own.kilns.has(t.kiln) || rep > 5) && (!t.glazes || t.glazes.some((g) => own.glazes.has(g)) || rep > 4) && (!t.tech || t.tech.every(techOK) || rep > 6);
    const pool = T.filter(ok), board = [];
    while (board.length < 3) { const t = pool[Math.min(pool.length - 1, Math.floor(R() * pool.length))]; if (!board.includes(t)) board.push(t); }
    const offers = board.map((t) => ({ t, pay: Math.round(t.pay * ECON.pay * (1 + rep * ECON.rep) * DIFF[diff].pay * (0.9 + R() * 0.25)) }));
    offers.sort((a, b) => (meets(b.t) - meets(a.t)) || b.pay - a.pay);
    const o = offers[0], [mu, sd] = SCORE[diff];
    let score = mu + gauss() * sd; if (!meets(o.t)) score -= 22;
    score = Math.max(0, Math.min(100, Math.round(score)));
    coins += Math.round(o.pay * score / 100 + (score >= 90 ? o.pay * 0.25 : 0));
    rep = Math.max(0, Math.min(ECON.repMax, rep + (score - 60) / 20));
    for (;;) { const c = shop.filter((s) => !has(s) && s[2] <= coins).sort((a, b) => a[2] - b[2])[0]; if (!c) break; coins -= c[2]; if (c[0] === 'steady') steady = true; else own[c[0]].add(c[1]); ev.buys.push([pot, c[1]]); }
    if (!ev.first && ev.buys.length) ev.first = pot;
    for (const k of KILNS) if (!ev['kiln:' + k.id] && own.kilns.has(k.id)) ev['kiln:' + k.id] = pot;
    if (!ev.glazes && GLAZES.filter((g) => !g.gift).every((g) => own.glazes.has(g.id))) ev.glazes = pot;
    if (!ev.all && shop.every(has)) { ev.all = pot; break; }
  }
  const b15 = ev.buys.filter(([p]) => p <= 15).length;
  return { first: ev.first, wood: ev['kiln:wood'], raku: ev['kiln:raku'], glazes: ev.glazes, all: ev.all, by15: b15, gap: b15 ? 15 / b15 : 99 };
}
const med = (a) => { const s = a.filter((x) => x != null).sort((x, y) => x - y); return s.length ? s[s.length >> 1] : null; };
console.log('diff     first  raku  wood  glazes  all  buys_by_15  pots_per_new_thing(1-15)');
for (const d of ['relaxed', 'normal', 'master']) {
  const rs = Array.from({ length: 400 }, (_, i) => career(d, 1000 + i)), m = (k) => med(rs.map((r) => r[k]));
  console.log(d.padEnd(8), String(m('first')).padStart(5), String(m('raku')).padStart(5), String(m('wood')).padStart(5), String(m('glazes')).padStart(7), String(m('all')).padStart(4), String(m('by15')).padStart(11), String(m('gap').toFixed(1)).padStart(12));
}
