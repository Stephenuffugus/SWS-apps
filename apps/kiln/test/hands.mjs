/* KILN hands (node, no browser, seconds): the pot model as pure functions, extracted from index.html between
   "MODEL START" and "MODEL END", driven by scripted fingers. Laws and the four pots of 7.5 live here.
   node apps/kiln/test/hands.mjs */
import { readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
const page = readFileSync(join(dirname(fileURLToPath(import.meta.url)), '..', 'index.html'), 'utf8');
const line = (re) => { const m = page.match(re); if (!m) throw new Error('missing ' + re); return m[0]; };
const consts = [/^const N=72[^\n]*$/m, /^const V_OUT=[^\n]*$/m, /^const MAXH=[^\n]*$/m, /^const TAU=[^\n]*$/m, /^const clamp=[^\n]*$/m].map(line).join('\n');
const a = page.indexOf('// MODEL START'), b = page.indexOf('// MODEL END');
const clays = (() => { const i = page.indexOf('const CLAYS='); let j = page.indexOf('=', i) + 1, d = 0, k = j; for (; k < page.length; k++) { const c = page[k]; if ('[{('.includes(c)) d++; else if (']})'.includes(c)) { d--; if (d === 0) { k++; break; } } } return 'const CLAYS=' + page.slice(j, k) + ';'; })();
const exportsList = (page.slice(a, b).match(/^function (\w+)/gm) || []).map((s) => s.slice(9));
const diffSrc = (() => { const i = page.indexOf('const DIFF='); let j = page.indexOf('=', i) + 1, d = 0, k = j; for (; k < page.length; k++) { const c = page[k]; if ('[{('.includes(c)) d++; else if (']})'.includes(c)) { d--; if (d === 0) { k++; break; } } } return 'const DIFF=' + page.slice(j, k) + ';'; })();
export const M = Function(consts + '\n' + clays + '\n' + diffSrc + '\n' + page.slice(a, b) + `\nreturn {N,CM,FOOT_ROWS,V_OUT,V_RIM,MAXR,CLAYS,DIFF,HANDS,clamp,${exportsList.join(',')}};`)();
let fails = 0; const ok = (c, m) => { console.log((c ? '  PASS  ' : '  FAIL  ') + m); if (!c) fails++; };
const { N } = M;
function rng(seed) { let s = seed | 0 || 7; return () => { s = (s * 1664525 + 1013904223) | 0; return ((s >>> 8) & 0xffff) / 65535; }; }
/* law: a v1 or v2 pot (one open count, one wall) loads to the same outline it had, point for point */
function oldProfile(p) { // profilePoints as it stood in kiln-v2, kept here as the reference
  const rAt = (i) => { const r = p.r[M.clamp(i, 0, N - 1)]; return (p.foot && i < M.FOOT_ROWS) ? r * (0.8 + 0.04 * i) : r; }, rowY = (i) => i / (N - 1) * p.H;
  const pts = []; const open = p.open > 0, floorRow = open ? Math.max(2, N - p.open) : N - 1, floorY = open ? rowY(floorRow) : p.H + 1;
  pts.push([0, 0.01, 0, 0, 'c']);
  for (let i = 0; i < N; i++) pts.push([rAt(i), rowY(i), M.V_OUT * i / (N - 1), i / (N - 1), 'o']);
  const rt = rAt(N - 1), capY = p.H + Math.min(6, rt * 0.08);
  pts.push(open ? [Math.max(1, rt - p.wall * 0.5), p.H + p.wall * 0.22, (M.V_OUT + M.V_RIM) / 2, 1, 'r'] : [rt * 0.55, capY, (M.V_OUT + M.V_RIM) / 2, 1, 'r']);
  for (let j = 0; j < N; j++) { const i = N - 1 - j, v = M.V_RIM + (1 - M.V_RIM) * j / (N - 1);
    if (open && i >= floorRow) pts.push([Math.max(0.5, rAt(i) - p.wall), rowY(i), v, i / (N - 1), 'i']); else pts.push([0, open ? floorY : capY, v, 0, 'c']); }
  pts.push([0, open ? floorY : capY, 1, 0, 'c']); return pts;
}
let worst = 0, cases = 0;
for (let k = 0; k < 1000; k++) { const R = rng(500 + k), base = 30 + R() * 50, r = [];
  for (let i = 0; i < N; i++) r.push(Math.max(6, base + 20 * Math.sin(i / N * Math.PI * (1 + R())) + (R() - 0.5) * 3));
  const v1 = { r, H: 60 + R() * 200, open: R() < 0.2 ? 0 : Math.floor(R() * (N - 5)), wall: 4 + R() * 14, foot: R() < 0.5 };
  for (let j = N - v1.open; j < N; j++) v1.r[j] = Math.max(v1.r[j], v1.wall + 3); // the app never let a hollow row go under wall + 3
  const before = oldProfile(v1), after = M.profilePoints(M.migratePot(JSON.parse(JSON.stringify(v1))));
  for (let i = 0; i < before.length; i++) for (let q = 0; q < 4; q++) worst = Math.max(worst, Math.abs(before[i][q] - after[i][q]));
  cases++; }
ok(worst < 1e-9, `${cases} v1 and v2 pots load to the same outline (largest difference ${worst.toExponential(1)})`);

/* the wheel, run in node: scripted fingers through handsStep and conserveClay, with the app's own wobble and collapse
   numbers (Relaxed). A stroke is a list of finger paths, each a function of s in 0..1 and the pot. */
const clay = M.CLAYS.stoneware, DT = 1 / 30;
function throwPot(strokes, diff = 'relaxed', lb = 2) {
  const p = M.lump(lb), sc = Math.cbrt(lb / 2), D = M.DIFF[diff]; let wob = 0, danger = 0, collapsed = false, minWall = Infinity;
  for (const st of strokes) { const wheel = st.wheel || 1, n = Math.round(st.dur / DT); let sides = null, prev = null;
    for (let i = 0; i <= n; i++) { const s = i / n, pos = st.f.map((fn) => { const q = fn(s, p); return { x: q.x * sc, y: q.y }; });
      if (!sides) sides = pos.map((q) => M.fingerSide(p, q, M.HANDS.fr));
      const fs = pos.map((q, k) => ({ x: q.x, y: q.y, side: sides[k], vx: prev ? (q.x - prev[k].x) / DT : 0, vy: prev ? (q.y - prev[k].y) / DT : 0 }));
      const moved = M.handsStep(p, fs, DT, Object.assign({}, M.HANDS, { minWall: clay.minWall, wheel, soft: diff === 'relaxed' ? 0.75 : 1 }));
      M.conserveClay(p); prev = pos;
      wob = Math.min(1.3, wob + moved * 0.006 * clay.wob * D.gain / Math.max(0.4, wheel)); wob = Math.max(0, wob - DT * D.decay * (0.6 + 0.4 * wheel));
      const strain = wob + M.stabilityOf(p, clay.minWall) * D.stab;
      danger = strain > D.thr ? danger + DT : Math.max(0, danger - DT * 1.5); if (danger > D.grace) collapsed = true;
      const t = M.thinnest(p); if (t != null) minWall = Math.min(minWall, t); } }
  return { p, collapsed, minWall };
}
const lerp = (a, b, s) => a + (b - a) * s;
const path = (pts) => (s) => { const k = Math.min(pts.length - 2, Math.floor(s * (pts.length - 1))), u = s * (pts.length - 1) - k; return { x: lerp(pts[k][0], pts[k + 1][0], u), y: lerp(pts[k][1], pts[k + 1][1], u) }; };
const pathH = (pts) => (s, p) => { const q = path(pts)(s); return { x: q.x, y: q.y * p.H }; }; // y given as a fraction of the pot's height
const open = (floorY, wellX, dur = 5) => ({ dur, f: [(s, p) => { const h0 = p.H; return path([[1, h0 + 8], [1, floorY], [wellX, floorY], [wellX, h0 + 8]])(s); }] });
const pull = (outX, inX, dur = 4) => ({ dur, f: [pathH([[outX, 0.12], [outX, 1.08]]), pathH([[inX, 0.14], [inX, 1.1]])] }); // both start just above the floor
const describe = (r) => { const m = M.measure(r.p); return `${M.potType(r.p)}, ${m.h.toFixed(1)} cm tall, ${m.w.toFixed(1)} cm wide, thinnest wall ${(r.minWall * M.CM * 10).toFixed(0)} mm${r.collapsed ? ', COLLAPSED' : ''}`; };
const inside = (pts, dur) => ({ dur, f: [pathH(pts)] });
const floor = (x0, x1, dur) => ({ dur, f: [(s, p) => ({ x: lerp(x0, x1, s), y: M.HANDS.minFloor + M.HANDS.fr * 0.8 })] }); // a fingertip along the floor, out to the wall
export const POTS = {
  mug: [open(9, 22, 6), inside([[16, 0.3], [26, 0.6], [28, 0.95], [28, 1.08]], 8), pull(45, 22, 7), pull(44, 23, 7)],
  bowl: [open(10, 24, 6), inside([[20, 0.14], [34, 0.45], [46, 0.8], [52, 1.08]], 9), inside([[28, 0.14], [44, 0.5], [56, 0.8], [62, 1.08]], 9), floor(4, 46, 7), inside([[40, 0.2], [50, 0.5], [58, 0.8], [64, 1.08]], 10)],
  bottle: [open(9, 20, 6), inside([[22, 0.3], [32, 0.6], [32, 1.08]], 8), pull(46, 24, 7), { dur: 8, f: [pathH([[48, 0.7], [20, 0.8], [18, 1.1]])] }],
  plate: [open(7, 14, 6), inside([[10, 0.12], [30, 0.3], [44, 0.6], [50, 1.1]], 9), inside([[22, 0.1], [46, 0.35], [62, 0.7], [66, 1.1]], 9), floor(4, 70, 8)],
};
/* law: a bowl and a plate keep no pit: from the floor up the inside never narrows and never steps, and the floor is a real floor */
function pitFree(p) { const f0 = M.floorRow(p); let mx = 0, top = f0, step = 0, narrow = 0; for (let j = f0; j < N; j++) if (p.ri[j] > mx) { mx = p.ri[j]; top = j; }
  for (let j = f0 + 1; j <= top; j++) { if (p.ri[j] < p.ri[j - 1] - 1.5) narrow++; step = Math.max(step, Math.abs(p.ri[j] - p.ri[j - 1])); } // floor up to the widest row
  return { ok: narrow === 0 && p.ri[f0] > mx * 0.4, floor: p.ri[f0], mx, step, narrow }; }
const WANT = { mug: ['cup', 'mug', 'vessel'], bowl: ['bowl', 'dish'], bottle: ['bottle', 'jar'], plate: ['plate'] };
const dump = {};
for (const [name, strokes] of Object.entries(POTS)) { const r = throwPot(strokes); dump[name] = { r: r.p.r, ri: r.p.ri, H: r.p.H, V: r.p.V };
  if (process.env.DEBUG) { const q = r.p; console.log(name, 'floor', M.floorRow(q), 'H', q.H.toFixed(1), q.ri.slice(M.floorRow(q), M.floorRow(q) + 14).map((v) => v.toFixed(0)).join(' '), '| r', q.r.slice(M.floorRow(q), M.floorRow(q) + 14).map((v) => v.toFixed(0)).join(' ')); console.log(name, 'H', q.H.toFixed(1), [...Array(10)].map((_, i) => { const j = Math.round(i * (N - 1) / 9); return `${j}:${q.r[j].toFixed(0)}/${q.ri[j].toFixed(0)}`; }).join(' ')); }
  const pf = pitFree(r.p); if (name === 'bowl' || name === 'plate') ok(pf.ok, `${name}: no pit (floor ${pf.floor.toFixed(0)} of ${pf.mx.toFixed(0)} wide, largest step ${pf.step.toFixed(1)}, ${pf.narrow} narrowing rows)`);
  ok(!r.collapsed && WANT[name].includes(M.potType(r.p)) && r.minWall >= clay.minWall - 1e-6 && r.p.H > 28.5 && Math.abs(M.clayVol(r.p) - r.p.V) / r.p.V < 0.005, `${name}: ${describe(r)}`); }
if (process.env.HANDS_DUMP) (await import('node:fs')).writeFileSync(process.env.HANDS_DUMP, JSON.stringify(dump)); // the four pots, for one look in the app
/* what each lump can reach (for the order bands): node apps/kiln/test/hands.mjs with REACH=1 */
if (process.env.REACH) for (const lb of [1, 2, 3, 4]) console.log('  reach', lb + ' lb', Object.entries(POTS).map(([n, st]) => { const r = throwPot(st, 'relaxed', lb), m = M.measure(r.p); return `${n} ${M.potType(r.p)} ${m.w.toFixed(1)}x${m.h.toFixed(1)}${r.collapsed ? ' COLLAPSED' : ''}`; }).join(' | '));
/* laws over a thousand random strokes */
{ const R = rng(9); let worstV = 0, thinnestSeen = Infinity;
  for (let k = 0; k < 1000; k++) { const r = throwPot([open(8 + R() * 10, 10 + R() * 20, 2)]), p = r.p;
    for (let q = 0; q < 1; q++) { const side = R(), y0 = R() * p.H, x0 = R() * 70;
      const st = { dur: 0.5 + R(), f: side < 0.5 ? [pathH([[x0, y0 / p.H], [x0 - R() * 20, (y0 + R() * 30) / p.H]])] : [pathH([[x0, y0 / p.H], [x0 + (R() - 0.5) * 30, R()]]), pathH([[x0 * 0.5, y0 / p.H], [x0 * 0.5 + R() * 10, R()]])] };
      const V0 = p.V, n = Math.round(st.dur / DT); let sides = null, prev = null;
      for (let i = 0; i <= n; i++) { const pos = st.f.map((fn) => fn(i / n, p)); if (!sides) sides = pos.map((qq) => M.fingerSide(p, qq, M.HANDS.fr));
        M.handsStep(p, pos.map((qq, kk) => ({ x: qq.x, y: qq.y, side: sides[kk], vx: prev ? (qq.x - prev[kk].x) / DT : 0, vy: prev ? (qq.y - prev[kk].y) / DT : 0 })), DT, Object.assign({}, M.HANDS, { minWall: clay.minWall, wheel: 1 })); M.conserveClay(p); prev = pos; }
      if (p.H > 28.01 && p.H < 299.9) worstV = Math.max(worstV, Math.abs(M.clayVol(p) - V0) / V0);
      const t = M.thinnest(p); if (t != null) thinnestSeen = Math.min(thinnestSeen, t); } }
  ok(worstV < 0.005, `volume kept within half a percent over 1000 random strokes (worst ${(worstV * 100).toFixed(3)} %)`);
  ok(thinnestSeen >= clay.minWall - 1e-6, `no row ever thinner than the clay's minimum ${clay.minWall} (thinnest ${thinnestSeen.toFixed(2)})`); }
/* contact, not attraction: a finger 30 units outside the wall, a slow press against a fast one */
{ const r = throwPot([open(9, 22), pull(44, 26)]), p = r.p, before = JSON.stringify(p.r), y = p.H * 0.5, j = Math.round(y / p.H * (N - 1)), x = p.r[j] + 30 + M.HANDS.fr;
  M.handsStep(p, [{ x, y, side: M.fingerSide(p, { x, y }, M.HANDS.fr), vx: -10, vy: 0 }], DT, Object.assign({}, M.HANDS, { minWall: clay.minWall, wheel: 1 }));
  ok(JSON.stringify(p.r) === before, 'a finger 30 units outside the wall changes nothing');
  const press = (secs) => { const q = throwPot([open(9, 22), pull(44, 26)]).p, yy = q.H * 0.5, jj = Math.round(yy / q.H * (N - 1)), r0 = q.r[jj], x0 = r0 + M.HANDS.fr + 2, x1 = r0 + M.HANDS.fr - 10, n = Math.round(1.5 / DT); let prev = null;
    for (let i = 0; i <= n; i++) { const t = i * DT, xx = t < secs ? lerp(x0, x1, t / secs) : x1; M.handsStep(q, [{ x: xx, y: yy, side: 'out', vx: prev == null ? 0 : (xx - prev) / DT, vy: 0 }], DT, Object.assign({}, M.HANDS, { minWall: clay.minWall, wheel: 1, soft: 0.75 })); prev = xx; }
    return r0 - q.r[jj]; };
  const slow = press(1.5), fast = press(0.15);
  ok(slow < fast, `a slow press moves the wall less than a fast one (${slow.toFixed(1)} against ${fast.toFixed(1)} units in 1.5 s)`); }
/* M9: the altered wall. 1000 random presses (in and out, any size, anywhere) and the clay's volume and every wall hold;
   a pot never pressed (and a press of nothing) is byte for byte the pot it was */
{ const base = throwPot([open(9, 22), pull(44, 26)]).p, R = rng(909), TAU = Math.PI * 2;
  const vol = (p) => { let v = 0; for (let i = 0; i < N; i++) { const t = i / (N - 1); for (let s = 0; s < 96; s++) { const th = s / 96 * TAU, D = M.fieldAt(p, t, th) * p.r[i], ro = p.r[i] + D, ri = p.ri[i] > 0 ? p.ri[i] + D : 0; v += (ro * ro - ri * ri) / 2; } } return v; };
  const p = JSON.parse(JSON.stringify(base)), V0 = vol(p), json0 = JSON.stringify(p);
  M.fieldPress(p, 1, 0.5, 0, 9); ok(JSON.stringify(p) === json0 && M.fieldAt(p, 0.5, 1) === 0, 'a pot with no presses (and a press of nothing) is byte for byte the pot it was');
  let worstV = 0, worstIn = Infinity, worstWall = Infinity;
  for (let k = 0; k < 1000; k++) { M.fieldPress(p, R() * TAU, 0.08 + R() * 0.88, (R() - 0.5) * 0.4, 4 + R() * 14);
    if (k % 50 === 49) { worstV = Math.max(worstV, Math.abs(vol(p) - V0) / V0);
      for (let i = 0; i < N; i++) for (let s = 0; s < 48; s++) { const D = M.fieldAt(p, i / (N - 1), s / 48 * TAU) * p.r[i]; if (p.ri[i] > 0) { worstIn = Math.min(worstIn, (p.ri[i] + D) / p.ri[i]); worstWall = Math.min(worstWall, (p.r[i] + D) - (p.ri[i] + D) - (p.r[i] - p.ri[i])); } } } }
  ok(worstV < 0.01, `clay volume holds within one percent over 1000 random presses (worst ${(worstV * 100).toFixed(3)} %)`);
  ok(worstIn > 0.1 && Math.abs(worstWall) < 1e-9, `the wall keeps its thickness everywhere and the inside never closes (inner radius kept to at least ${(worstIn * 100).toFixed(0)} %)`); }
/* M9.2: four paddle strokes at right angles make a square: the flats come in, the corners stand out */
{ const p = throwPot([open(9, 22), pull(44, 26)]).p, TAU = Math.PI * 2; for (let q = 0; q < 4; q++) M.fieldPaddle(p, q * TAU / 4, 0.15, 0.9, 0.86);
  const r = (th) => 1 + M.fieldAt(p, 0.5, th), flat = r(0), corner = r(TAU / 8);
  ok(corner > flat * 1.08, `four paddles make a square (a corner stands ${((corner / flat - 1) * 100).toFixed(0)} % further out than a flat)`); }
console.log(fails ? `\nKILN HANDS: ${fails} FAILED` : '\nKILN HANDS OK');
process.exit(fails ? 1 : 0);
