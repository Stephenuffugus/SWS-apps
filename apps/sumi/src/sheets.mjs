/* SUMI names and words: node apps/sumi/src/sheets.mjs
   1. reads src/names.txt (the name table: English | katakana | hangul | Arabic | Greek | Russian | least sure),
      drops repeats, and writes it into index.html between the NAMES markers;
   2. writes two review sheets for native readers: review/names.csv and review/dictionary.csv (the DICT table read out
      of index.html), each with a column for the spellings the builder is least sure of.
   Run src/fonts.py after it, so the Hangul subset covers every syllable in the table. */
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { Script } from 'node:vm';
const APP = join(dirname(fileURLToPath(import.meta.url)), '..');
const SCRIPTS = { j: 'Japanese', k: 'Korean', a: 'Arabic', g: 'Greek', r: 'Russian' };
const rows = []; const seen = new Set();
for (const line of readFileSync(join(APP, 'src/names.txt'), 'utf8').split('\n')) {
  if (!line.trim() || line.startsWith('#')) continue;
  const f = line.split('|'); if (f.length < 6) throw new Error('short line: ' + line);
  const key = f[0].toLowerCase(); if (seen.has(key)) continue; seen.add(key);
  if (/[|\\'\n]/.test(f.slice(0, 6).join(''))) throw new Error('bad character: ' + line);
  rows.push(f.slice(0, 7).map((x) => (x || '').trim()));
}
const htmlPath = join(APP, 'index.html'); let html = readFileSync(htmlPath, 'utf8');
const packed = rows.map((f) => f.slice(0, 6).join('|')).join('\\n');
const re = /\/\*NAMES\*\/'[^']*'\/\*END NAMES\*\//;
if (!re.test(html)) throw new Error('NAMES markers not found in index.html');
html = html.replace(re, () => `/*NAMES*/'${packed}'/*END NAMES*/`);
writeFileSync(htmlPath, html);
const csv = (cells) => cells.map((c) => (/[",\n]/.test(c) ? '"' + c.replace(/"/g, '""') + '"' : c)).join(',');
mkdirSync(join(APP, 'review'), { recursive: true });
const names = [csv(['English name', 'Japanese (katakana)', 'Korean (hangul)', 'Arabic', 'Greek', 'Russian (Cyrillic)', 'Least sure (builder)', 'Reviewer: correct spelling', 'Reviewer: notes'])];
for (const f of rows) names.push(csv([f[0], f[1], f[2], f[3], f[4], f[5], [...(f[6] || '')].map((c) => SCRIPTS[c]).filter(Boolean).join(' '), '', '']));
writeFileSync(join(APP, 'review/names.csv'), '﻿' + names.join('\n') + '\n');
/* the dictionary, read from index.html itself */
const m = html.match(/const DICT=(\[[\s\S]*?\n\]);/); if (!m) throw new Error('DICT not found');
const DICT = new Script('(' + m[1] + ')').runInNewContext({});
const UNSURE = {
  nightingale: 'Japanese: 鶯 is the bush warbler (uguisu); the nightingale is サヨナキドリ',
  'thank you': 'Japanese: 感謝 means gratitude; people say ありがとう',
  welcome: 'Japanese: 歓迎 is the noun; the greeting is ようこそ',
  sun: 'Japanese: 日 for the sun in calligraphy; 太陽 is the everyday word',
  hope: 'Japanese: 望 alone; 希望 is the everyday word',
  happiness: 'Japanese: 幸 alone; 幸せ is the everyday word',
  joy: 'Japanese: 喜 alone; 喜び is the everyday word',
  tears: 'Turkish: gözyaşı is singular; gözyaşları for tears',
  koi: 'Turkish: sazan is carp in general',
  pigeon: 'one word for pigeon and dove in Japanese, Turkish, Arabic and Korean',
  dove: 'one word for pigeon and dove in Japanese, Turkish, Arabic and Korean',
  tide: 'Arabic: مد is the rising tide',
  lion: 'Japanese: 獅子 is the literary lion; ライオン is the everyday word',
  calm: 'Turkish: sükûnet is literary; sakin is the everyday adjective',
};
const words = [csv(['English', 'Japanese', 'Turkish', 'Arabic', 'Korean', 'Least sure (builder)', 'Reviewer: correct', 'Reviewer: notes'])];
for (const [en, ja, tr, ar, ko] of DICT) words.push(csv([en, ja || '(left out)', tr || '(left out)', ar || '(left out)', ko || '(left out)', UNSURE[en] || '', '', '']));
writeFileSync(join(APP, 'review/dictionary.csv'), '﻿' + words.join('\n') + '\n');
const unsure = {}; for (const f of rows) for (const c of f[6] || '') (unsure[SCRIPTS[c]] = unsure[SCRIPTS[c]] || []).push(f[0]);
console.log(`${rows.length} names embedded; review/names.csv and review/dictionary.csv (${DICT.length} words) written`);
for (const k in unsure) console.log(`  least sure, ${k}: ${unsure[k].join(', ')}`);
