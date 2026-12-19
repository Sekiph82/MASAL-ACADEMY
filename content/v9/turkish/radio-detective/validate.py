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


# ---- Etkileşim: SPEC.md §6 kanonik biçimi -------------------------------------------------
ITYPES = {'secim', 'coklu_secim', 'pin', 'siniflama', 'eslestirme', 'siralama', 'tablo', 'yazma', 'kayit', 'adimli'}
ALLOWED = {  # tür → izinli anahtarlar (pin, shown, label her türde serbest)
    'secim': {'options'}, 'coklu_secim': {'options'}, 'pin': set(),
    'siniflama': {'items', 'slots', 'key', 'traps'}, 'eslestirme': {'items', 'slots', 'key', 'traps'},
    'siralama': {'items', 'key', 'traps'}, 'tablo': {'rows', 'cols', 'key', 'traps'},
    'yazma': {'slots', 'answer', 'traps'}, 'kayit': {'slots', 'answer', 'traps'}, 'adimli': {'steps'},
}
COMMON = {'type', 'pin', 'shown', 'label'}


def _ids(lst, where, errs, i):
    ids = [x.get('id') for x in lst if isinstance(x, dict)]
    if len(ids) != len(lst) or not all(isinstance(x, str) and x for x in ids) or any(not x.get('text') for x in lst):
        errs.append(f'{i}: {where}: her öğe {{id, text}} olmalı')
    if len(set(ids)) != len(ids):
        errs.append(f'{i}: {where}: kimlik tekrar')
    return set(ids)


def _err(i, t, o, where, errs):
    e = o.get('error')
    if not e:
        errs.append(f'{i}: {where}: error yok')
        return
    if e not in ERRORS:
        errs.append(f'{i}: {where}: bilinmeyen hata kodu {e}')
    if e not in (t.get('feedback') or {}):
        errs.append(f'{i}: {where}: {e} için feedback yok')
    if e not in (t.get('repair') or {}):
        errs.append(f'{i}: {where}: {e} için repair yok')
    if not o.get('why'):
        errs.append(f'{i}: {where}: why yok')


def check_interaction(i, t, segnums, errs, it=None, where='interaction', depth=0):
    it = t.get('interaction') if it is None else it
    if not isinstance(it, dict):
        errs.append(f'{i}: {where} nesne değil')
        return
    ty = it.get('type')
    if ty not in ITYPES or (ty == 'adimli' and depth):
        errs.append(f'{i}: {where}: geçersiz type {ty}')
        return
    extra = set(it) - COMMON - ALLOWED[ty]
    if extra:
        errs.append(f'{i}: {where}: {ty} için tanımsız anahtar {sorted(extra)}')
    pin = it.get('pin')
    if ty == 'pin' and not pin:
        errs.append(f'{i}: {where}: pin türünde pin bloğu yok')
    if pin is not None:
        if not isinstance(pin, dict) or set(pin) - {'targets', 'traps', 'prompts'} or not pin.get('targets'):
            errs.append(f'{i}: {where}.pin: {{targets, traps?, prompts?}} olmalı')
        else:
            for n in pin['targets']:
                if n not in segnums:
                    errs.append(f'{i}: {where}.pin: hedef bölüm {n} yayında yok')
            for k, tr in enumerate(pin.get('traps', [])):
                if set(tr) != {'segment', 'error', 'why'}:
                    errs.append(f'{i}: {where}.pin.traps[{k}]: {{segment, error, why}} olmalı')
                if tr.get('segment') not in segnums:
                    errs.append(f'{i}: {where}.pin.traps[{k}]: bölüm {tr.get("segment")} yayında yok')
                if tr.get('segment') in pin['targets']:
                    errs.append(f'{i}: {where}.pin.traps[{k}]: tuzak bölümü aynı zamanda hedef')
                _err(i, t, tr, f'{where}.pin.traps[{k}]', errs)
    if 'shown' in it and (not isinstance(it['shown'], dict) or not it['shown']):
        errs.append(f'{i}: {where}.shown boş/nesne değil')
    if ty in ('secim', 'coklu_secim'):
        opts = it.get('options') or []
        ids = _ids(opts, f'{where}.options', errs, i)
        if len(opts) < 2:
            errs.append(f'{i}: {where}: en az 2 seçenek olmalı')
        nc = sum(1 for o in opts if o.get('correct') is True)
        if ty == 'secim' and nc != 1:
            errs.append(f'{i}: {where}: secim tam 1 doğru seçenek ister ({nc})')
        if ty == 'coklu_secim' and nc < 2:
            errs.append(f'{i}: {where}: coklu_secim en az 2 doğru ister ({nc})')
        for o in opts:
            w = f'{where}.options[{o.get("id")}]'
            if o.get('correct') is True:
                if set(o) != {'id', 'text', 'correct'}:
                    errs.append(f'{i}: {w}: doğru seçenek yalnız {{id, text, correct}} taşır')
            else:
                if set(o) != {'id', 'text', 'error', 'why'}:
                    errs.append(f'{i}: {w}: yanlış seçenek {{id, text, error, why}} olmalı')
                _err(i, t, o, w, errs)
    elif ty in ('siniflama', 'eslestirme'):
        items, slots = it.get('items') or [], it.get('slots') or []
        iids = _ids(items, f'{where}.items', errs, i)
        sids = _ids(slots, f'{where}.slots', errs, i)
        if iids & sids:
            errs.append(f'{i}: {where}: kart ve yuva kimlikleri çakışıyor')
        key = it.get('key') or {}
        if set(key) != iids:
            errs.append(f'{i}: {where}.key her kartı tam bir kez kapsamalı (eksik {sorted(iids - set(key))}, fazla {sorted(set(key) - iids)})')
        for k, v in key.items():
            if v is not None and (not isinstance(v, str) or v not in sids):
                errs.append(f'{i}: {where}.key[{k}]: yuva {v} yok')
        if not any(v is not None for v in key.values()):
            errs.append(f'{i}: {where}.key: hiçbir kart yerleşmiyor')
        for k, tr in enumerate(it.get('traps') or []):
            w = f'{where}.traps[{k}]'
            keys = set(tr) - {'error', 'why', 'text'}
            if keys == {'item', 'slot'}:
                if tr['item'] not in iids or tr['slot'] not in sids:
                    errs.append(f'{i}: {w}: kart/yuva kimliği yok')
                elif key.get(tr['item']) == tr['slot']:
                    errs.append(f'{i}: {w}: tuzak doğru cevapla aynı')
            elif keys == {'slot', 'empty'}:
                if tr['slot'] not in sids or tr['empty'] is not True:
                    errs.append(f'{i}: {w}: boş yuva tuzağı geçersiz')
            elif keys or not tr.get('text'):
                errs.append(f'{i}: {w}: {{item, slot}} | {{slot, empty}} | {{text}} + error, why olmalı')
            _err(i, t, tr, w, errs)
    elif ty == 'siralama':
        items = it.get('items') or []
        iids = _ids(items, f'{where}.items', errs, i)
        key = it.get('key') or {}
        order, disc = key.get('order') or [], key.get('discard') or []
        if set(key) - {'order', 'discard'} or not order or sorted(order + disc) != sorted(iids) or len(set(order + disc)) != len(order + disc):
            errs.append(f'{i}: {where}.key: order + discard her kartı tam bir kez içermeli')
        for k, tr in enumerate(it.get('traps') or []):
            w = f'{where}.traps[{k}]'
            keys = set(tr) - {'error', 'why'}
            if keys == {'order'}:
                if sorted(tr['order']) != sorted(order) or tr['order'] == order:
                    errs.append(f'{i}: {w}: yanlış sıra, doğru sıranın kartlarının başka bir dizilişi olmalı')
            elif keys == {'item', 'slot'}:
                want = 'discard' if tr['item'] in order else 'order'
                if tr['item'] not in iids or tr['slot'] != want:
                    errs.append(f'{i}: {w}: kart yok ya da slot "{want}" olmalı')
            else:
                errs.append(f'{i}: {w}: {{order}} | {{item, slot}} + error, why olmalı')
            _err(i, t, tr, w, errs)
    elif ty == 'tablo':
        rows, cols = it.get('rows') or [], it.get('cols') or []
        rids = _ids(rows, f'{where}.rows', errs, i)
        cids = _ids(cols, f'{where}.cols', errs, i)
        key = it.get('key') or {}
        if set(key) != rids or any(not isinstance(v, dict) or set(v) != cids or not all(isinstance(x, bool) for x in v.values()) for v in key.values()):
            errs.append(f'{i}: {where}.key: her satır × sütun için true/false olmalı')
        for k, tr in enumerate(it.get('traps') or []):
            w = f'{where}.traps[{k}]'
            if set(tr) - {'error', 'why'} != {'row', 'col', 'value'} or tr['row'] not in rids or tr['col'] not in cids:
                errs.append(f'{i}: {w}: {{row, col, value}} geçersiz')
            elif key.get(tr['row'], {}).get(tr['col']) == tr['value']:
                errs.append(f'{i}: {w}: tuzak değeri doğru cevapla aynı')
            _err(i, t, tr, w, errs)
    elif ty in ('yazma', 'kayit'):
        if 'slots' in it and (not isinstance(it['slots'], list) or not all(isinstance(x, str) and x for x in it['slots'])):
            errs.append(f'{i}: {where}.slots: metin listesi olmalı')
        for k, tr in enumerate(it.get('traps') or []):
            w = f'{where}.traps[{k}]'
            if set(tr) != {'pattern', 'error', 'why'} or not tr.get('pattern'):
                errs.append(f'{i}: {w}: {{pattern, error, why}} olmalı')
            _err(i, t, tr, w, errs)
    elif ty == 'adimli':
        steps = it.get('steps') or []
        if len(steps) < 2:
            errs.append(f'{i}: {where}: adimli en az 2 adım ister')
        for k, st in enumerate(steps):
            check_interaction(i, t, segnums, errs, st, f'{where}.steps[{k}]', depth + 1)


MEB_LEVEL, MEB_IDS = 25, (144, 158)  # L25 MEB yuvaları (build.py ile aynı): içerik yok, kaynak/hak bekliyor


def main(paths):
    partial = '--partial' in paths  # yazım sırasında: kimlik/şema denetimleri; seviye toplamları yalnız mevcut bölümler için
    paths = [p for p in paths if p != '--partial']
    errs, warns = [], []
    B, T = {}, []
    for p in paths:
        d = json.load(open(p, encoding='utf-8'))
        for b in d.get('broadcasts', []):
            if b['id'] in B:
                errs.append(f'{b["id"]}: yayın kimliği tekrar')
            B[b['id']] = b
        for t in d.get('tasks', []):
            if t.get('phase') == 'meb_slot':
                if t.get('level') != MEB_LEVEL or t.get('source') != 'meb_pending' or t.get('question') or t.get('outcomes') \
                        or not (MEB_IDS[0] <= int(t.get('id', 0)) <= MEB_IDS[1]):
                    errs.append(f'{t.get("id")}: MEB yuvası boş olmalı (level {MEB_LEVEL}, id {MEB_IDS[0]}–{MEB_IDS[1]}, source meb_pending, soru/kod yok)')
                continue
            T.append(t)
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
        segnums = {s['n'] for s in b['segments']} if b else set()
        for b2 in (t['broadcast2'] if isinstance(t.get('broadcast2'), list) else [t['broadcast2']] if t.get('broadcast2') else []):
            if b2 in B:
                segnums |= {s['n'] + 100 for s in B[b2]['segments']}
        try:
            check_interaction(i, t, segnums, errs)
        except (TypeError, KeyError, AttributeError) as ex:
            errs.append(f'{i}: interaction kanonik biçimde değil ({type(ex).__name__}: {ex})')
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
    if partial:
        print('UYARI --partial: yalnız verilen bölümler denetlendi; bölüm kabulü için --partial olmadan çalıştır')
    print(f'{len(B)} yayın, {len(T)} görev, {len(errs)} hata, {len(warns)} uyarı')
    return 1 if errs else 0


if __name__ == '__main__':
    sys.stdout.reconfigure(encoding='utf-8')
    sys.exit(main(sys.argv[1:]))
