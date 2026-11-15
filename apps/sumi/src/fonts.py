#!/usr/bin/env python3
"""SUMI fonts, self hosted (build time only; nothing is fetched while the app runs).

    python3 apps/sumi/src/fonts.py

Downloads each face once from the google/fonts repository into ~/.cache/sumi-fonts, pins variable faces to the one
weight the app uses, subsets, and writes woff2 plus the OFL text into apps/sumi/fonts/. The CJK and Hangul subsets come
from the app's own tables: every kana, every kanji and hangul written anywhere in index.html (the dictionary, the
word lists, the seal chips) and every hangul syllable toHangul() can compose (its H_L and H_V tables are read out of
index.html, so a new dictionary word or table entry is picked up by running this again)."""
import os, re, sys, json, itertools, subprocess, urllib.request
from fontTools.ttLib import TTFont
from fontTools.varLib import instancer

APP = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(APP, 'fonts')
CACHE = os.path.expanduser('~/.cache/sumi-fonts')
RAW = 'https://raw.githubusercontent.com/google/fonts/main/ofl/'
os.makedirs(OUT, exist_ok=True); os.makedirs(CACHE, exist_ok=True)
html = open(os.path.join(APP, 'index.html'), encoding='utf-8').read()

def fetch(path):
    dst = os.path.join(CACHE, path.replace('/', '__'))
    if not os.path.exists(dst):
        print('  fetching', path)
        urllib.request.urlretrieve(RAW + urllib.request.quote(path), dst)
    return dst

# ---- what the app can actually print ----
def chars_in(lo, hi): return {c for c in html if lo <= ord(c) <= hi}
kana = {chr(c) for c in itertools.chain(range(0x3041, 0x3097), range(0x3099, 0x30A0), range(0x30A0, 0x3100))}
cjk_punct = {chr(c) for c in range(0x3000, 0x3040)}
kanji = chars_in(0x4E00, 0x9FFF) | chars_in(0x3400, 0x4DBF) | chars_in(0xF900, 0xFAFF)
def table(name):
    m = re.search(r'const ' + name + r'=\{([^}]*)\}', html)
    return {int(v) for v in re.findall(r':(\d+)', m.group(1))}
L = table('H_L') | {11}               # toHangul falls back to 11 (the silent ieung)
V = table('H_V') | {18, 20}           # and to eu (18); a lone ch, j or sh takes i (20)
T = {0, 4, 8, 16, 21}                 # batchim it adds: n, l, m, ng
composable = {chr(0xAC00 + (l * 21 + v) * 28 + t) for l in L for v in V for t in T}
hangul = composable | chars_in(0xAC00, 0xD7A3)
print(f'kana {len(kana)}, kanji {len(kanji)}, hangul {len(hangul)} ({len(composable)} composable)')

LATIN = 'U+0020-007E,U+00A0-00FF,U+0131,U+0152-0153,U+011E-011F,U+015E-015F,U+0100-017F,U+2000-206F,U+20AC,U+2122,U+2190-2193,U+21B6-21BB,U+2212,U+22C8,U+25B6,U+25CF,U+266A'
GREEK_CYR = LATIN + ',U+0370-03FF,U+0400-045F,U+0490-0491'
ARABIC = 'U+0020-0040,U+00A0,U+0600-06FF,U+200C-200F,U+FB50-FDFF,U+FE70-FEFF'
def u(chars): return ','.join('U+%04X' % ord(c) for c in sorted(chars))
JP = u(kana | cjk_punct | kanji) + ',U+0020'
KO = u(hangul) + ',U+0020'

# (family, weight, style, source in google/fonts ofl/, axes to pin, unicodes, file stem, ui face?)
FACES = [
    ('Cormorant Garamond', 500, 'normal', 'cormorantgaramond/CormorantGaramond[wght].ttf', {'wght': 500}, LATIN, 'cormorant-500', True),
    ('Cormorant Garamond', 500, 'italic', 'cormorantgaramond/CormorantGaramond-Italic[wght].ttf', {'wght': 500}, LATIN, 'cormorant-500i', True),
    ('Inter', 400, 'normal', 'inter/Inter[opsz,wght].ttf', {'wght': 400, 'opsz': 14}, LATIN, 'inter-400', True),
    ('Inter', 600, 'normal', 'inter/Inter[opsz,wght].ttf', {'wght': 600, 'opsz': 14}, LATIN, 'inter-600', True),
    ('Yuji Syuku', 400, 'normal', 'yujisyuku/YujiSyuku-Regular.ttf', None, JP, 'yuji-syuku', False),
    ('Noto Serif JP', 700, 'normal', 'notoserifjp/NotoSerifJP[wght].ttf', {'wght': 700}, JP, 'noto-serif-jp-700', False),
    ('Noto Serif KR', 700, 'normal', 'notoserifkr/NotoSerifKR[wght].ttf', {'wght': 700}, KO, 'noto-serif-kr-700', False),
    ('Nanum Brush Script', 400, 'normal', 'nanumbrushscript/NanumBrushScript-Regular.ttf', None, KO, 'nanum-brush', False),
    ('Reem Kufi', 600, 'normal', 'reemkufi/ReemKufi[wght].ttf', {'wght': 600}, ARABIC, 'reem-kufi-600', False),
    ('Aref Ruqaa', 700, 'normal', 'arefruqaa/ArefRuqaa-Bold.ttf', None, ARABIC, 'aref-ruqaa-700', False),
    ('Pinyon Script', 400, 'normal', 'pinyonscript/PinyonScript-Regular.ttf', None, LATIN, 'pinyon-script', False),
    ('Noto Serif', 700, 'normal', 'notoserif/NotoSerif[wdth,wght].ttf', {'wght': 700, 'wdth': 100}, GREEK_CYR, 'noto-serif-700', False),
]
LICENCES = {}
report = []
for fam, wt, st, src, axes, uni, stem, ui in FACES:
    path = fetch(src)
    folder = src.split('/')[0]
    LICENCES.setdefault(folder, fetch(folder + '/OFL.txt'))
    tmp = os.path.join(CACHE, stem + '.pinned.ttf')
    if axes:
        f = TTFont(path)
        instancer.instantiateVariableFont(f, axes, inplace=True)
        f.save(tmp); f.close()
    else:
        tmp = path
    dst = os.path.join(OUT, stem + '.woff2')
    subprocess.run(['pyftsubset', tmp, '--unicodes=' + uni, '--flavor=woff2', '--output-file=' + dst,
                    '--layout-features=*', '--no-hinting', '--desubroutinize', '--drop-tables+=DSIG',
                    '--name-IDs=0,1,2,3,4,5,6', '--name-languages=1033'], check=True)
    report.append((fam, wt, st, stem, ui, os.path.getsize(dst)))
for folder, lic in LICENCES.items():
    with open(lic, 'rb') as a, open(os.path.join(OUT, 'OFL-' + folder + '.txt'), 'wb') as b: b.write(a.read())

ui_total = sum(r[5] for r in report if r[4]); total = sum(r[5] for r in report)
for fam, wt, st, stem, ui, size in report: print(f'  {stem:22s} {size/1024:7.1f} KB {"UI" if ui else ""}')
print(f'UI faces {ui_total/1024:.1f} KB, all faces {total/1024:.1f} KB')
json.dump([{'family': r[0], 'weight': r[1], 'style': r[2], 'file': 'fonts/' + r[3] + '.woff2', 'ui': r[4], 'bytes': r[5]} for r in report],
          open(os.path.join(OUT, 'fonts.json'), 'w'), indent=1)
