"""Radyo Dedektifi görev dosyalarını SPEC.md'ye göre denetler.

Kullanım: python validate.py part-A.json [part-B.json ...]   (ya da tasks.json)
Çıkış kodu 0 = hata yok.
"""
import json
import re
import sys

LEVELS = {  # L: (kodlar, tür, görev sayısı, bölüm)
    1: (['T.D.6.2'], 'full', 6, 'A'), 2: (['T.D.6.3'], 'full', 6, 'A'), 3: (['T.D.6.13'], 'full', 6, 'A'),
    4: (['T.D.6.4', 'T.D.6.5', 'T.D.6.17'], 'combined', 6, 'A'), 5: (None, 'case', 5, 'A'),
    6: (['T.D.6.1'], 'full', 6, 'A'), 7: (['T.D.6.11', 'T.D.6.14', 'T.D.6.16'], 'combined', 6, 'A'), 8: (None, 'case', 5, 'A'),
    9: (['T.D.6.6', 'T.D.6.7'], 'combined', 6, 'B'), 10: (['T.D.6.18'], 'full', 6, 'B'),
    11: (['T.D.6.20', 'T.K.6.15'], 'full', 6, 'B'), 12: (['T.D.6.23', 'T.K.6.24', 'T.K.6.4'], 'full', 6, 'B'),
    13: (None, 'case', 5, 'B'), 14: (['T.D.6.10', 'T.K.6.13'], 'full', 6, 'B'),
    15: (['T.D.6.9', 'T.D.6.15', 'T.D.6.12'], 'combined', 8, 'B'), 16: (None, 'case', 5, 'B'),
    17: (['T.D.6.8'], 'full', 6, 'C'), 18: (['T.D.6.19', 'T.K.6.14'], 'full', 6, 'C'),
    19: (['T.D.6.21', 'T.K.6.17', 'T.K.6.4'], 'full', 6, 'C'), 20: (None, 'case', 5, 'C'),
    21: (['T.D.6.22'], 'full', 6, 'C'), 22: (None, 'case', 5, 'C'),
    23: (['T.D.6.5', 'T.D.6.6', 'T.D.6.7'], 'repair', 5, 'C'), 24: (None, 'exam', 10, 'C'),
}
CASE_CODES = {
    5: {'T.D.6.2', 'T.D.6.3', 'T.D.6.4', 'T.D.6.5', 'T.D.6.13', 'T.D.6.17'},
    8: {'T.D.6.1', 'T.D.6.4', 'T.D.6.5', 'T.D.6.11', 'T.D.6.14', 'T.D.6.16', 'T.D.6.17'},
    13: {'T.D.6.4', 'T.D.6.5', 'T.D.6.6', 'T.D.6.17', 'T.D.6.18', 'T.D.6.20', 'T.D.6.23'},
    16: {'T.D.6.1', 'T.D.6.2', 'T.D.6.6', 'T.D.6.7', 'T.D.6.9', 'T.D.6.10', 'T.D.6.15'},
    20: {'T.D.6.2', 'T.D.6.7', 'T.D.6.8', 'T.D.6.19', 'T.D.6.21', 'T.D.6.23'},
    22: {'T.D.6.1', 'T.D.6.7', 'T.D.6.12', 'T.D.6.22', 'T.D.6.23'},
}
ID_RANGE = {'A': (1, 46), 'B': (47, 94), 'C': (95, 143)}
B_RANGE = {'A': (1, 29), 'B': (30, 59), 'C': (60, 89)}
COMPONENTS = {  # 6. sınıf süreç bileşenleri (MEB 9. Tablo)
    **{f'T.D.6.{n}': 'ab' for n in (1, 2, 5, 6, 7, 11, 12, 13, 14, 15, 16, 17, 18, 23)},
    **{f'T.D.6.{n}': 'abc' for n in (3, 4, 8, 10, 19, 21)},
    'T.D.6.9': 'abcç', 'T.D.6.20': 'abcç', 'T.D.6.22': 'abcçd',
    'T.K.6.4': 'ab', 'T.K.6.13': 'abc', 'T.K.6.14': 'abc', 'T.K.6.15': 'abcç', 'T.K.6.17': 'abc', 'T.K.6.24': 'ab',
}
ALL_CODES = set(COMPONENTS)
ERRORS = {'E_STRATEGY', 'E_PREDICT', 'E_VOCAB', 'E_DETAIL', 'E_MAIN', 'E_KEYWORD', 'E_LEXICAL', 'E_MATERIAL', 'E_STORY',
          'E_SECTION', 'E_FIGURE', 'E_LITERAL', 'E_MEDIA', 'E_CRITERION', 'E_REFLECT', 'E_PARTIAL', 'E_CLASSIFY',
          'E_PERSPECTIVE', 'E_DEVELOP', 'E_COMPARE', 'E_SUMMARY', 'E_CRITIQUE', 'E_STRUCTURE', 'E_SOLUTION', 'E_ASSUME',
          'E_OVERREACH', 'E_EVIDENCE'}
PHASES_FULL = ['model', 'guided', 'guided_faded', 'diagnostic', 'independent', 'transfer']
FRESH = {'independent', 'transfer', 'case', 'exam'}
MECH = {'radyo', 'pin', 'kartlar', 'ip_panosu', 'sozluk', 'frekans', 'iki_kanal', 'ozet_makinesi', 'juri_masasi',
        'cozum_ofisi', 'muhabir_mikrofonu', 'ekran'}
OUT_OF_SCOPE = re.compile(r'ikna tekni|medya içeriğini sorgula|sebep-sonuç metin yap|problem-çözüm metin yap', re.I)


def main(paths):
    errs, warns = [], []
    B, T = {}, []
    for p in paths:
        d = json.load(open(p, encoding='utf-8'))
        for b in d.get('broadcasts', []):
            if b['id'] in B:
                errs.append(f'{b["id"]}: yayın kimliği tekrar')
            B[b['id']] = b
        T += d.get('tasks', [])
    for b in B.values():
        segs = b.get('segments') or []
        if not 3 <= len(segs) <= 8:
            errs.append(f'{b["id"]}: {len(segs)} bölüm (3–8 olmalı)')
        words = sum(len(s.get('text', '').split()) for s in segs)
        if not 40 <= words <= 170:
            warns.append(f'{b["id"]}: {words} kelime (40–160 hedef)')
        if [s.get('n') for s in segs] != list(range(1, len(segs) + 1)):
            errs.append(f'{b["id"]}: bölüm numaraları 1..n değil')
        for k in ('kind', 'title', 'theme'):
            if not b.get(k):
                errs.append(f'{b["id"]}: {k} yok')
    used_before = {}  # yayın → ilk kullanan görev
    seen_ids = set()
    by_level = {}
    for t in sorted(T, key=lambda x: x['id']):
        i, L = t['id'], t.get('level')
        if i in seen_ids:
            errs.append(f'{i}: kimlik tekrar')
        seen_ids.add(i)
        by_level.setdefault(L, []).append(t)
        if L not in LEVELS:
            errs.append(f'{i}: bilinmeyen seviye {L}')
            continue
        codes, kind, _, part = LEVELS[L]
        lo, hi = ID_RANGE[part]
        if not (re.fullmatch(r'\d{3}', i) and lo <= int(i) <= hi):
            errs.append(f'{i}: kimlik bölüm {part} aralığında değil ({lo:03}–{hi:03})')
        for k in ('question', 'solution', 'skill', 'mechanic', 'phase', 'outcomes', 'components', 'broadcast', 'audioCue', 'help', 'source', 'interaction', 'steps'):
            if not t.get(k):
                errs.append(f'{i}: {k} yok')
        if t.get('source') != 'original':
            errs.append(f'{i}: source original değil')
        if t.get('mechanic') not in MECH:
            errs.append(f'{i}: mechanic {t.get("mechanic")}')
        for c in t.get('outcomes', []):
            if c not in ALL_CODES:
                errs.append(f'{i}: kapsam dışı kod {c}')
            elif codes and c not in codes and kind in ('full', 'combined', 'repair'):
                errs.append(f'{i}: {c} bu seviyenin kodu değil {codes}')
            elif kind == 'case' and c not in CASE_CODES[L] and not c.startswith('T.K.'):
                errs.append(f'{i}: {c} VAKA {L} kodlarında yok')
        for comp in t.get('components', []):
            m = re.fullmatch(r'(T\.[DK]\.6\.\d+)\.([a-zçd])', comp)
            if not m or m.group(1) not in t.get('outcomes', []) or m.group(2) not in COMPONENTS.get(m.group(1), ''):
                errs.append(f'{i}: geçersiz bileşen {comp}')
        b = B.get(t.get('broadcast'))
        if not b:
            errs.append(f'{i}: yayın {t.get("broadcast")} yok')
        else:
            bn = int(b['id'][1:])
            blo, bhi = B_RANGE[part]
            if not blo <= bn <= bhi:
                errs.append(f'{i}: yayın {b["id"]} bölüm {part} aralığında değil')
            if t['phase'] in FRESH and b['id'] in used_before and used_before[b['id']] != i:
                errs.append(f'{i}: {t["phase"]} görevi daha önce kullanılan yayını kullanıyor ({b["id"]}, ilk {used_before[b["id"]]})')
            used_before.setdefault(b['id'], i)
            for b2 in t.get('broadcast2', []) if isinstance(t.get('broadcast2'), list) else ([t['broadcast2']] if t.get('broadcast2') else []):
                if b2 not in B:
                    errs.append(f'{i}: ikinci yayın {b2} yok')
                used_before.setdefault(b2, i)
            ev = t.get('evidence')
            if ev:
                segs = {s['n']: s.get('text', '') for s in b['segments']}
                if t.get('broadcast2'):
                    for b2 in (t['broadcast2'] if isinstance(t['broadcast2'], list) else [t['broadcast2']]):
                        if b2 in B:
                            segs.update({s['n'] + 100: s.get('text', '') for s in B[b2]['segments']})
                for n in ev.get('segments', []):
                    if n not in segs:
                        errs.append(f'{i}: kanıt bölümü {n} yayında yok')
                q = ev.get('quote')
                if q and not any(q in segs.get(n, '') for n in ev.get('segments', [])):
                    errs.append(f'{i}: kanıt alıntısı bölüm metninde birebir yok: "{q[:50]}"')
        it = t.get('interaction') or {}
        opts = it.get('options') or []
        if it.get('type') in ('secim',) and not any(o.get('correct') for o in opts):
            errs.append(f'{i}: doğru seçenek yok')
        for o in opts:
            e = o.get('error')
            if o.get('correct') and e:
                errs.append(f'{i}: doğru seçenekte hata kodu')
            if not o.get('correct') and not e and it.get('type') == 'secim':
                errs.append(f'{i}: yanlış seçenekte hata kodu yok: {o.get("text", "")[:40]}')
            if e:
                if e not in ERRORS:
                    errs.append(f'{i}: bilinmeyen hata kodu {e}')
                if e not in (t.get('feedback') or {}):
                    errs.append(f'{i}: {e} için feedback yok')
                if e not in (t.get('repair') or {}):
                    errs.append(f'{i}: {e} için repair yok')
        for e, lv in (t.get('repair') or {}).items():
            if e not in ERRORS or lv not in LEVELS:
                errs.append(f'{i}: repair {e}→{lv} geçersiz')
        if any(c.startswith('T.K.') for c in t.get('outcomes', [])) and t.get('mechanic') == 'muhabir_mikrofonu':
            if not 3 <= len(t.get('rubric') or []) <= 5:
                errs.append(f'{i}: konuşma görevinde 3–5 maddelik rubric yok')
        want_help = {'model': 'full', 'guided': 'full', 'guided_faded': 'on_request', 'diagnostic': 'on_request'}.get(t['phase'], 'none')
        if t.get('help') != want_help:
            errs.append(f'{i}: help {t.get("help")} (beklenen {want_help})')
        blob = json.dumps(t, ensure_ascii=False)
        if OUT_OF_SCOPE.search(blob):
            errs.append(f'{i}: kapsam dışı içerik (ikna/medya sorgulama/7. sınıf metin yapısı)')
        if re.search(r'MEB sorusu|ÖDSGM|LGS', blob):
            errs.append(f'{i}: özgün görevde MEB/LGS etiketi')
    parts = {LEVELS[L][3] for L in by_level if L in LEVELS}
    for L, (codes, kind, n, part) in LEVELS.items():
        if part not in parts:
            continue
        ts = by_level.get(L, [])
        if len(ts) != n:
            errs.append(f'L{L}: {len(ts)} görev (beklenen {n})')
        ph = [t['phase'] for t in ts]
        if kind == 'full' and ph != PHASES_FULL:
            errs.append(f'L{L}: aşama sırası {ph}')
        if kind == 'case' and set(ph) != {'case'}:
            errs.append(f'L{L}: vaka aşamaları {ph}')
        if kind == 'exam' and set(ph) != {'exam'}:
            errs.append(f'L{L}: sınav aşamaları {ph}')
        if kind == 'repair' and set(ph) != {'repair'}:
            errs.append(f'L{L}: onarım aşamaları {ph}')
        if kind == 'combined':
            for c in codes:
                cp = [t['phase'] for t in ts if c in t['outcomes']]
                if not any(p in ('model', 'guided') for p in cp) or not any(p in ('independent', 'transfer') for p in cp):
                    errs.append(f'L{L}: {c} için model/rehberli ve bağımsız görev yok ({cp})')
        if kind in ('full', 'combined') and len({t['broadcast'] for t in ts}) < 3:
            errs.append(f'L{L}: 3’ten az farklı yayın')
        if kind == 'case':
            got = {c for t in ts for c in t['outcomes'] if c.startswith('T.D.')}
            if len(got) < 4:
                errs.append(f'L{L}: vaka yalnız {len(got)} T.D kodu karıştırıyor')
        if kind in ('full', 'combined') and codes:
            got = {c for t in ts for c in t['outcomes']}
            for c in codes:
                if c not in got:
                    errs.append(f'L{L}: {c} hiç kullanılmamış')
    cues = sum(1 for t in T if re.search(r'tonlama|vurgu|duraklama|ses efekt|arka plan|konuşmacı|parazit|geri sar|hız|ses ton|fısılt|sesi', t.get('audioCue', ''), re.I))
    if T and cues < len(T) / 2:
        warns.append(f'ses özelliği taşıyan görev {cues}/{len(T)} (en az yarısı olmalı)')
    for w in warns:
        print('UYARI', w)
    for e in errs:
        print('HATA ', e)
    print(f'{len(B)} yayın, {len(T)} görev, {len(errs)} hata, {len(warns)} uyarı')
    return 1 if errs else 0


if __name__ == '__main__':
    sys.exit(main(sys.argv[1:]))
