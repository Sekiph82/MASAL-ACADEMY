"""Deyimler Ülkesi ses tarifleri: ortak setten seçilenler + bu oyunun sesleri. Kullanım: python audio/make_recipes.py"""
import json
from pathlib import Path
here = Path(__file__).resolve().parent; root = here.parents[3]
core = {s['name']: s for s in json.loads((root / '.claude/skills/masal-sfx/presets/core.json').read_text(encoding='utf-8'))['sounds']}
out = [core[n] for n in ('select', 'drop', 'correct', 'try-again', 'hint', 'level-complete', 'unlock', 'whoosh', 'pop', 'page', 'robot-chirp')]
E = lambda a, d, r=.05: {'a': a, 'd': d, 'r': r}
def tone(f, st=0, d=.3, g=.4, w='sine', **k): return {'type': 'tone', 'wave': w, 'freq': f, 'start': st, 'dur': d, 'gain': g, 'env': E(.004, d * .8), **k}
out += [
 {'name': 'bell', 'category': 'world', 'dur': 1.2, 'steps': [0, 4, 7, 12], 'caption': 'Şıngır!', 'note': 'canlanan nesneye dokunma',
  'layers': [{'type': 'fm', 'freq': 880, 'ratio': 2.76, 'index': 1.6, 'index_decay': 5, 'gain': .4, 'env': E(.002, 1.0)}, tone(1760, .0, .7, .15)], 'fx': {'reverb': {'mix': .25, 'size': .6, 'damp': .4}}},
 {'name': 'hop', 'category': 'world', 'dur': .35, 'steps': [0, 3, 7], 'note': 'pabuç zıplar', 'layers': [tone(260, 0, .22, .5, 'triangle', freq_end=560), {'type': 'noise', 'color': 'brown', 'start': .2, 'dur': .1, 'gain': .5, 'env': E(.002, .08)}]},
 {'name': 'dream-open', 'category': 'world', 'dur': 1.5, 'caption': 'Söz canlandı!', 'note': 'harfiyen dünya açılır',
  'layers': [tone(f, i * .07, .9, .22) for i, f in enumerate((392, 494, 587, 740, 988, 1175))] + [{'type': 'noise', 'color': 'pink', 'dur': 1.2, 'gain': .12, 'filter': {'type': 'bandpass', 'f0': 600, 'f1': 5000, 'q': .8}, 'env': E(.4, .7)}], 'fx': {'echo': {'time': .16, 'fb': .35, 'mix': .25}, 'reverb': {'mix': .35, 'size': .8, 'damp': .3}}},
 {'name': 'dream-close', 'category': 'world', 'dur': 1.2, 'note': 'gerçek dünya geri gelir',
  'layers': [tone(f, i * .07, .7, .24) for i, f in enumerate((988, 740, 587, 494, 392))], 'fx': {'reverb': {'mix': .3, 'size': .7, 'damp': .4}}},
 {'name': 'stone', 'category': 'ui', 'dur': .18, 'variations': 3, 'vary': {'pitch': .06, 'gain': .8}, 'note': 'söz taşı yerine oturur',
  'layers': [tone(210, 0, .09, .6, 'triangle', freq_end=150), {'type': 'noise', 'color': 'brown', 'dur': .05, 'gain': .5, 'env': E(.001, .04)}]},
 {'name': 'bonk', 'category': 'feedback', 'dur': .5, 'caption': 'Bu söz başka bir resmi canlandırdı.', 'note': 'yanlış kart: komik, cezasız',
  'layers': [tone(330, 0, .16, .4, 'triangle', freq_end=250), tone(196, .16, .28, .4, 'triangle', freq_end=180, vib_rate=7, vib_depth=.03)]},
]
# 32 saniyelik özgün, sakin ezgi (re dorian, A-B-A-C); telli çalgı benzeri kısa notalar
D = dict(d=293.66, e=329.63, f=349.23, g=392.0, a=440.0, b=493.88, c=523.25, D=587.33, E=659.26, F=698.46)
A = 'd..a.g.f..e..c..d.f.a..b.a.g..e.'
parts = [(A, (146.83, 130.81, 146.83, 110.0)), ('a..D.c.b..a..g..f.a.c..b.g.e....', (174.61, 196.0, 174.61, 130.81)),
         (A, (146.83, 130.81, 146.83, 110.0)), ('D..E.D.c..b.a.g.a.g.f.e.f.e.d...', (146.83, 196.0, 174.61, 146.83))]
music = []  # sfxgen bir sesi en çok 8 saniye üretir: dört cümle ayrı üretilir, make_music.py birleştirir
for p, (mel, bass) in enumerate(parts):
    L = [tone(D[c], i * .25, .9, .20, 'triangle', filter={'type': 'lowpass', 'f0': 2200}) for i, c in enumerate(mel) if c != '.']
    L += [tone(b, i * 2 + k, 1.8, .22) for i, b in enumerate(bass) for k in (0, 1)]
    if p % 2: L += [tone(b * 3, i * 2 + .5 + k * .5, .4, .06, 'triangle') for i, b in enumerate(bass) for k in range(3)]  # hafif arpej
    music.append({'name': f'music-{p}', 'category': 'music', 'dur': 8.0, 'loop': True, 'note': 'özgün fon ezgisi, cümle', 'layers': L, 'fx': {'reverb': {'mix': .3, 'size': .8, 'damp': .5}}})
(here / 'music.json').write_text(json.dumps({'version': 1, 'sounds': music}, ensure_ascii=False, indent=1), encoding='utf-8')
(here / 'recipes.json').write_text(json.dumps({'version': 1, 'sounds': out}, ensure_ascii=False, indent=1), encoding='utf-8')
