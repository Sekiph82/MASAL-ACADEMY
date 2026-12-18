"""Mesaj Dedektifi görev dosyalarını SPEC.md'ye göre denetler.

Kullanım: python validate.py part-A.json [part-B.json ...]   (ya da tasks.json)
         python validate.py --partial taslak.json   (yazım sırasında: seviye toplam denetimleri atlanır)
Çıkış kodu 0 = hata yok. Bölüm kabulü yalnız --partial OLMADAN 0 hatayla.
"""
import json
import re
import sys

O6, O8, K22, Y17 = 'T.O.6.6', 'T.O.6.8', 'T.K.6.22', 'T.Y.6.17'
LEVELS = {  # L: (kodlar, tür, görev sayısı, bölüm, tema)
    1: ([O6], 'full', 6, 'A', 1), 2: ([O6], 'full', 6, 'A', 1), 3: ([O6], 'full', 6, 'A', 1), 4: (None, 'case', 5, 'A', 1),
    5: ([Y17, K22, O6], 'full', 6, 'A', 2), 6: ([Y17, K22, O6], 'full', 6, 'A', 2), 7: (None, 'case', 5, 'A', 2),
    8: ([Y17, K22, O6], 'full', 6, 'A', 3),
    9: ([Y17, K22, O6], 'full', 6, 'B', 3), 10: ([Y17, O6], 'full', 6, 'B', 3), 11: ([K22], 'full', 6, 'B', 3),
    12: (None, 'case', 5, 'B', 3), 13: ([O8, O6], 'combined', 8, 'B', 4), 14: (None, 'case', 5, 'B', 4),
    15: ([K22, O6], 'full', 6, 'B', 5), 16: ([K22, O6], 'full', 6, 'B', 5),
    17: ([O6, Y17], 'full', 6, 'C', 5), 18: (None, 'case', 5, 'C', 5),
    19: ([Y17, O6], 'full', 6, 'C', 6), 20: ([O6], 'full', 6, 'C', 6), 21: ([Y17], 'full', 6, 'C', 6),
    22: (None, 'case', 5, 'C', 6),
    23: ([O6, Y17, O8], 'repair', 6, 'C', None), 24: ([O6, Y17, K22, O8], 'exam', 10, 'C', None),
}
CASE_CODES = {
    4: {O6}, 7: {O6, Y17, K22}, 12: {O6, Y17, K22},
    14: {O6, O8, Y17, K22}, 18: {O6, O8, Y17, K22}, 22: {O6, O8, Y17, K22},
}
CASE_MIN_CODES = {4: 1, 7: 3, 12: 3, 14: 3, 18: 3, 22: 3}
O8_LEVELS = {13, 14, 18, 22, 23, 24}  # T.O.6.8 yalnız bu seviyelerde (ikincil, sınırlı)
ID_RANGE = {'A': (1, 46), 'B': (47, 94), 'C': (95, 144)}
M_RANGE = {'A': (1, 39), 'B': (40, 79), 'C': (80, 129)}
COMPONENTS = {O6: 'ab', O8: 'ab', K22: '*', Y17: '*'}
ALL_CODES = set(COMPONENTS)
# 6. sınıf bağlantı işlevleri (T.K.6.22/T.Y.6.17 9. Tablo s.51/55) → ilk öğretildiği seviye (tema notları s.99,106,117,123)
FUNC_INTRO = {'kesinlik': 5, 'vurgulama': 6, 'sınırlandırma': 8, 'şart': 9, 'varsayım': 15, 'zıtlık': 16, 'olasılık': 19}
CHIP_FUNCS = set(FUNC_INTRO) | {'olumsuzluk', 'yok'}
OFFICIAL_WORDS = {  # resmî örnekler ("vb." ile açık liste) — dışındaki çip yalnız uyarı
    'vurgulama': {'aslında', 'bile', 'bir', 'da', 'de', 'ta', 'te', 'hatta', 'ki', 'öncelikle', 'özellikle', 'sadece', 'tek', 'yalnız', 'yine de'},
    'kesinlik': {'asla', 'elbette', 'kesinlikle', 'mutlaka', 'tabii'},
    'sınırlandırma': {'sadece', 'tek', 'yalnız', 'yalnızca', 'artık', 'ancak', 'bir', 'bir tek'},
    'şart': {'eğer', 'şayet', 'aksi takdirde', 'ama', 'ise', 'mi', 'mı', 'mu', 'mü', 'sonra', 'yeter ki', 'yoksa'},
    'varsayım': {'diyelim', 'diyelim ki', 'farz et ki', 'tut ki', 'varsayalım', 'varsayalım ki'},
    'zıtlık': {'ama', 'fakat', 'lakin', 'aksine', 'ancak', 'yoksa', 'aslında', 'hâlbuki', 'tam tersine', 'oysaki', 'oysa', 'meğer'},
    'olasılık': {'belki', 'herhâlde', 'galiba', 'sanki', 'neredeyse', 'olsa olsa'},
    'olumsuzluk': {'maalesef', 'ne yazık ki', 'güya', 'ne fayda ki', 'ne acı ki', 'ama', 'ne ... ne', 'değil', 'yok'},
}
# 5. ve 7. sınıf bağlantı ifadeleri + kapsam dışı yapılar: çip metni olamaz
CHIP_BANNED = re.compile(r'^(çünkü|bu yüzden|bu nedenle|bundan dolayı|dolayısıyla|bu sebeple|sonuç olarak|kısacası|özetle|'
                         r'yani|başka bir deyişle|diğer bir deyişle|ya da|veya|veyahut|yahut|ya \.\.\. ya|ayrıca|üstelik|'
                         r'örneğin|mesela|için|amacıyla|-?abilir|oldukça|kısmen)$', re.I)
DYS_INTRO = {'DYS.DO.6.7': 16, 'DYS.KY.6.3': 16, 'DYS.KY.6.8': 17, 'DYS.DO.6.8': 20, 'DYS.KY.6.4': 20}
ERRORS = {'E_DETAIL': 1, 'E_VISUAL': 1, 'E_EVIDENCE': 1, 'E_INSTRUCTION': 2, 'E_MAIN': 3, 'E_ASSUME': 23,
          'E_CERTAINTY': 5, 'E_EMPHASIS': 6, 'E_LIMIT': 8, 'E_CONDITION': 9, 'E_FUNCTION': 10, 'E_SPOKEN': 11,
          'E_LITERAL': 13, 'E_OVERREACH': 13, 'E_HYPOTHESIS': 15, 'E_CONTRAST': 16, 'E_PARAPHRASE': 17,
          'E_POSSIBILITY': 19, 'E_NEGATION': 20, 'E_USE': 21}
PHASES_FULL = ['model', 'guided', 'guided_faded', 'diagnostic', 'independent', 'transfer']
FRESH = {'independent', 'transfer', 'case', 'exam'}
HELP = {'model': 'full', 'guided': 'full', 'guided_faded': 'on_request', 'diagnostic': 'on_request', 'repair': 'on_request'}
MECH = {'mercek', 'degistir_gor', 'anlam_olcer', 'sart_kapisi', 'sinir_cizgisi', 'vurgu_isigi', 'ters_ayna',
        'cumle_tezgahi', 'mesaj_masasi', 'sesli_not'}
KINDS = {'not', 'mektup', 'davetiye', 'duyuru', 'pano ilanı', 'afiş', 'tabela', 'yönerge kartı', 'kartpostal', 'günlük',
         'bilgi kartı', 'haber kupürü', 'tarif', 'kurallar', 'etiket', 'mesaj kartı', 'broşür'}
OUT_OF_SCOPE = re.compile(r'neden-sonuç|sebep-sonuç|amaç-sonuç|karşılaştırma cümle|\böznel\b|\bnesnel\b|ayrıntılandırma|'
                          r'sonuca geldiğini|yeniden ifade etme|seçenek ifade|çıkarım ifade|ikna tekni|isim türleri|'
                          r'sıfat türleri|zamir|yapım eki|çekim eki|ses olay', re.I)


# ---- Etkileşim: SPEC.md §6 kanonik biçimi (Radyo Dedektifi biçimi; pin→mark, + swap) ----------------
ITYPES = {'secim', 'coklu_secim', 'isaret', 'siniflama', 'eslestirme', 'siralama', 'tablo', 'yazma', 'kayit', 'adimli'}
ALLOWED = {
    'secim': {'options'}, 'coklu_secim': {'options'}, 'isaret': set(),
    'siniflama': {'items', 'slots', 'key', 'traps'}, 'eslestirme': {'items', 'slots', 'key', 'traps'},
    'siralama': {'items', 'key', 'traps'}, 'tablo': {'rows', 'cols', 'key', 'traps'},
    'yazma': {'slots', 'answer', 'traps'}, 'kayit': {'slots', 'answer', 'traps'}, 'adimli': {'steps'},
}
COMMON = {'type', 'mark', 'swap', 'shown', 'label'}


def walk(it, depth=0):
    """Etkileşim ve iç içe adımları sırayla verir."""
    if isinstance(it, dict):
        yield it
        if it.get('type') == 'adimli' and depth == 0:
            for st in it.get('steps') or []:
                yield from walk(st, depth + 1)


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


def check_swap(i, sw, sents, where, errs, warns):
    if not isinstance(sw, dict) or set(sw) - {'sentence', 'original', 'chips', 'prompts'}:
        errs.append(f'{i}: {where}: {{sentence, original, chips, prompts?}} olmalı')
        return
    n, orig = sw.get('sentence'), sw.get('original')
    if n not in sents:
        errs.append(f'{i}: {where}: cümle {n} mesajda yok')
    elif not orig or orig not in sents[n]:
        errs.append(f'{i}: {where}: original "{orig}" cümle {n} metninde birebir yok')
    chips = sw.get('chips') or []
    if len(chips) < 2:
        errs.append(f'{i}: {where}: en az 2 çip olmalı')
    ids = [c.get('id') for c in chips if isinstance(c, dict)]
    if len(set(ids)) != len(chips) or not all(ids):
        errs.append(f'{i}: {where}: çip kimlikleri eksik/tekrar')
    for c in chips:
        w = f'{where}.chips[{c.get("id")}]'
        if not isinstance(c, dict) or set(c) != {'id', 'text', 'function', 'scene'} or not c.get('scene') \
                or not isinstance(c.get('text'), str) or (not c['text'] and c.get('function') != 'yok'):
            errs.append(f'{i}: {w}: {{id, text, function, scene}} olmalı (boş text yalnız function "yok")')
            continue
        if c['function'] not in CHIP_FUNCS:
            errs.append(f'{i}: {w}: işlev "{c["function"]}" 6. sınıf işlevi değil')
        if CHIP_BANNED.match(c['text'].strip()):
            errs.append(f'{i}: {w}: "{c["text"]}" kapsam dışı bağlantı ifadesi (5./7. sınıf ya da başka oyun)')
            continue
        if c['function'] == 'yok' and c['text']:
            errs.append(f'{i}: {w}: "yok" çipi boş metinli olmalı (ifade çıkarılır)')
        if c['function'] in OFFICIAL_WORDS and c['text'].strip().lower() not in OFFICIAL_WORDS[c['function']] and c['function'] != 'olumsuzluk':
            warns.append(f'{i}: {w}: "{c["text"]}" resmî {c["function"]} örnek listesinde yok (vb. — öğretmen kontrolü)')


def check_interaction(i, t, sents, errs, warns, it=None, where='interaction', depth=0):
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
    mark = it.get('mark')
    if ty == 'isaret' and not mark:
        errs.append(f'{i}: {where}: isaret türünde mark bloğu yok')
    if mark is not None:
        if not isinstance(mark, dict) or set(mark) - {'targets', 'traps', 'prompts'} or not mark.get('targets'):
            errs.append(f'{i}: {where}.mark: {{targets, traps?, prompts?}} olmalı')
        else:
            for n in mark['targets']:
                if n not in sents:
                    errs.append(f'{i}: {where}.mark: hedef cümle {n} mesajda yok')
            for k, tr in enumerate(mark.get('traps', [])):
                if set(tr) != {'sentence', 'error', 'why'}:
                    errs.append(f'{i}: {where}.mark.traps[{k}]: {{sentence, error, why}} olmalı')
                if tr.get('sentence') not in sents:
                    errs.append(f'{i}: {where}.mark.traps[{k}]: cümle {tr.get("sentence")} mesajda yok')
                if tr.get('sentence') in mark['targets']:
                    errs.append(f'{i}: {where}.mark.traps[{k}]: tuzak cümlesi aynı zamanda hedef')
                _err(i, t, tr, f'{where}.mark.traps[{k}]', errs)
    if 'swap' in it:
        check_swap(i, it['swap'], sents, f'{where}.swap', errs, warns)
    if 'shown' in it and (not isinstance(it['shown'], dict) or not it['shown']):
        errs.append(f'{i}: {where}.shown boş/nesne değil')
    if ty in ('secim', 'coklu_secim'):
        opts = it.get('options') or []
        _ids(opts, f'{where}.options', errs, i)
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
            check_interaction(i, t, sents, errs, warns, st, f'{where}.steps[{k}]', depth + 1)


def as_list(x):
    return x if isinstance(x, list) else ([x] if x else [])


def main(paths):
    partial = '--partial' in paths
    paths = [p for p in paths if p != '--partial']
    errs, warns = [], []
    M, T = {}, []
    for p in paths:
        d = json.load(open(p, encoding='utf-8'))
        if 'broadcasts' in d:
            errs.append(f'{p}: "broadcasts" değil "materials" olmalı (Radyo biçimi kopyalanmış)')
        for m in d.get('materials', []):
            if m.get('id') in M:
                errs.append(f'{m.get("id")}: mesaj kimliği tekrar')
            M[m.get('id')] = m
        for t in d.get('tasks', []):
            if t.get('phase') == 'meb_slot':  # L25 yuvası: içerik yok, yalnız kaynak/hak bekliyor
                if t.get('level') != 25 or t.get('source') != 'meb_pending' or t.get('question') or t.get('outcomes'):
                    errs.append(f'{t.get("id")}: MEB yuvası boş olmalı (level 25, source meb_pending, soru/kod yok)')
                continue
            T.append(t)
    for m in M.values():
        mid = m.get('id', '?')
        if not re.fullmatch(r'M\d{3}', str(mid)):
            errs.append(f'{mid}: mesaj kimliği M001 biçiminde değil')
        sents = m.get('sentences') or []
        if not 2 <= len(sents) <= 10:
            errs.append(f'{mid}: {len(sents)} cümle (2–10 olmalı)')
        if [s.get('n') for s in sents] != list(range(1, len(sents) + 1)):
            errs.append(f'{mid}: cümle numaraları 1..n değil')
        if any(not s.get('text') for s in sents):
            errs.append(f'{mid}: boş cümle')
        words = sum(len(s.get('text', '').split()) for s in sents)
        if not 15 <= words <= 170:
            warns.append(f'{mid}: {words} kelime (20–160 hedef)')
        for k in ('kind', 'title', 'theme', 'from'):
            if not m.get(k):
                errs.append(f'{mid}: {k} yok')
        if m.get('kind') and m['kind'] not in KINDS:
            errs.append(f'{mid}: tür "{m["kind"]}" listede yok')
        for v in m.get('visual') or []:
            if v.get('n') not in {s.get('n') for s in sents} or not v.get('desc'):
                errs.append(f'{mid}: görsel {v} geçersiz (n cümle numarası, desc dolu)')
        if OUT_OF_SCOPE.search(json.dumps(m, ensure_ascii=False)):
            warns.append(f'{mid}: mesaj metninde kapsam dışı terim geçiyor (öğretmen kontrolü)')
    used_before = {}
    seen_ids, by_level = set(), {}
    swap_tasks = 0
    for t in sorted(T, key=lambda x: str(x.get('id'))):
        i, L = t.get('id'), t.get('level')
        if i in seen_ids:
            errs.append(f'{i}: kimlik tekrar')
        seen_ids.add(i)
        by_level.setdefault(L, []).append(t)
        if L not in LEVELS:
            errs.append(f'{i}: bilinmeyen seviye {L}')
            continue
        codes, kind, _, part, theme = LEVELS[L]
        lo, hi = ID_RANGE[part]
        if not (re.fullmatch(r'\d{3}', str(i)) and lo <= int(i) <= hi):
            errs.append(f'{i}: kimlik bölüm {part} aralığında değil ({lo:03}–{hi:03})')
        for k in ('question', 'solution', 'skill', 'mechanic', 'phase', 'outcomes', 'components', 'material', 'swapCue',
                  'help', 'source', 'interaction', 'steps'):
            if not t.get(k):
                errs.append(f'{i}: {k} yok')
        if 'audioCue' in t or 'broadcast' in t:
            errs.append(f'{i}: Radyo alanı (audioCue/broadcast) — swapCue/material kullan')
        if t.get('source') != 'original':
            errs.append(f'{i}: source original değil')
        if t.get('mechanic') not in MECH:
            errs.append(f'{i}: mechanic {t.get("mechanic")}')
        outs = t.get('outcomes') or []
        for c in outs:
            if c not in ALL_CODES:
                errs.append(f'{i}: kapsam dışı/yetkisiz kod {c}' + (' (DYS kodları yalnız "dys" alanında)' if c.startswith('DYS') else ''))
            elif codes and c not in codes and kind in ('full', 'combined', 'repair', 'exam'):
                errs.append(f'{i}: {c} bu seviyenin kodu değil {codes}')
            elif kind == 'case' and c not in CASE_CODES[L]:
                errs.append(f'{i}: {c} VAKA {L} kodlarında yok')
            if c == O8 and L not in O8_LEVELS:
                errs.append(f'{i}: T.O.6.8 (ikincil) yalnız L{sorted(O8_LEVELS)} seviyelerinde')
        for comp in t.get('components', []):
            m = re.fullmatch(r'(T\.[OKY]\.6\.\d+)\.([a-zç*])', comp)
            if not m or m.group(1) not in outs or m.group(2) not in COMPONENTS.get(m.group(1), ''):
                errs.append(f'{i}: geçersiz bileşen {comp}')
        for c in outs:
            if c in COMPONENTS and not any(x.startswith(c + '.') for x in t.get('components', [])):
                errs.append(f'{i}: {c} için bileşen yok')
        # işlevler
        funcs = t.get('functions') or []
        if not isinstance(funcs, list):
            errs.append(f'{i}: functions liste değil')
            funcs = []
        if set(outs) & {K22, Y17, O8} and not funcs:
            errs.append(f'{i}: T.K.6.22/T.Y.6.17/T.O.6.8 görevinde functions boş')
        for f in funcs:
            if f not in FUNC_INTRO:
                errs.append(f'{i}: functions "{f}" 6. sınıf T.K.6.22/T.Y.6.17 işlevi değil' + (' (olumsuzluk yalnız DYS)' if f == 'olumsuzluk' else ''))
            elif L <= 22 and L < FUNC_INTRO[f]:
                errs.append(f'{i}: "{f}" işlevi L{FUNC_INTRO[f]}’de açılır; L{L}’de öğretilemez/ölçülemez')
        # DYS (ölçülmez)
        for d in t.get('dys') or []:
            if d not in DYS_INTRO:
                errs.append(f'{i}: dys {d} bu oyunun DYS kodu değil')
            elif L <= 22 and L < DYS_INTRO[d]:
                errs.append(f'{i}: dys {d} L{DYS_INTRO[d]}’den önce kullanılamaz')
            if kind == 'exam':
                errs.append(f'{i}: sınavda DYS olamaz (ölçmeye dâhil değil, s.8)')
        # materyal
        mat = M.get(t.get('material'))
        sents = {}
        if not mat:
            errs.append(f'{i}: mesaj {t.get("material")} yok')
        else:
            mn = int(mat['id'][1:]) if re.fullmatch(r'M\d{3}', mat['id']) else -1
            mlo, mhi = M_RANGE[part]
            if not mlo <= mn <= mhi:
                errs.append(f'{i}: mesaj {mat["id"]} bölüm {part} aralığında değil (M{mlo:03}–M{mhi:03})')
            if theme and mat.get('theme') != theme:
                warns.append(f'{i}: mesaj {mat["id"]} teması {mat.get("theme")}, seviye teması {theme}')
            sents = {s['n']: s.get('text', '') for s in mat.get('sentences', [])}
            if t.get('phase') in FRESH and mat['id'] in used_before and used_before[mat['id']] != i:
                errs.append(f'{i}: {t["phase"]} görevi daha önce kullanılan mesajı kullanıyor ({mat["id"]}, ilk {used_before[mat["id"]]})')
            used_before.setdefault(mat['id'], i)
        for m2 in as_list(t.get('material2')):
            if m2 not in M:
                errs.append(f'{i}: ikinci mesaj {m2} yok')
                continue
            if t.get('phase') in FRESH and m2 in used_before and used_before[m2] != i:
                errs.append(f'{i}: {t["phase"]} görevi daha önce kullanılan ikinci mesajı kullanıyor ({m2})')
            used_before.setdefault(m2, i)
            sents.update({s['n'] + 100: s.get('text', '') for s in M[m2].get('sentences', [])})
        # kanıt
        ev = t.get('evidence')
        if set(outs) & {O6, O8} and not ev:
            errs.append(f'{i}: T.O.6.6/T.O.6.8 görevinde evidence yok')
        if ev:
            if set(ev) - {'sentences', 'quote'} or not ev.get('sentences') or not ev.get('quote'):
                errs.append(f'{i}: evidence {{sentences, quote}} olmalı')
            for n in ev.get('sentences', []):
                if n not in sents:
                    errs.append(f'{i}: kanıt cümlesi {n} mesajda yok')
            q = ev.get('quote')
            if q and not any(q in sents.get(n, '') for n in ev.get('sentences', [])):
                errs.append(f'{i}: kanıt alıntısı cümle metninde birebir yok: "{q[:50]}"')
        # etkileşim
        try:
            check_interaction(i, t, sents, errs, warns)
        except (TypeError, KeyError, AttributeError) as ex:
            errs.append(f'{i}: interaction kanonik biçimde değil ({type(ex).__name__}: {ex})')
        nodes = list(walk(t.get('interaction')))
        types = {n.get('type') for n in nodes}
        has_swap = any('swap' in n for n in nodes)
        swap_tasks += has_swap
        if K22 in outs and 'kayit' not in types:
            errs.append(f'{i}: T.K.6.22 görevi sözlü üretim (kayit) içermiyor — yalnız tanıma bu kodu alamaz')
        if Y17 in outs and not (has_swap or 'yazma' in types):
            errs.append(f'{i}: T.Y.6.17 görevinde öğrenci ifadeyi yerleştirmiyor/yazmıyor (swap ya da yazma yok)')
        if t.get('phase') == 'model' and funcs and not has_swap:
            errs.append(f'{i}: işlev öğreten model görevinde değiştir-gör (swap) yok')
        if types & {'yazma', 'kayit'} and not 3 <= len(t.get('rubric') or []) <= 5:
            errs.append(f'{i}: yazma/kayıt görevinde 3–5 maddelik rubric yok')
        if t.get('mechanic') == 'sesli_not' and 'kayit' not in types:
            errs.append(f'{i}: sesli_not aracı kayit etkileşimi ister')
        for e, lv in (t.get('repair') or {}).items():
            if e not in ERRORS or lv not in LEVELS:
                errs.append(f'{i}: repair {e}→{lv} geçersiz')
        for e in (t.get('feedback') or {}):
            if e not in ERRORS:
                errs.append(f'{i}: feedback bilinmeyen kod {e}')
        want_help = HELP.get(t.get('phase'), 'none')
        if t.get('help') != want_help:
            errs.append(f'{i}: help {t.get("help")} (beklenen {want_help})')
        if t.get('phase') in FRESH and t.get('hints'):
            warns.append(f'{i}: {t["phase"]} görevinde ipucu var ama yardım "none"')
        blob = json.dumps({k: v for k, v in t.items() if k not in ('feedback',)}, ensure_ascii=False)
        if OUT_OF_SCOPE.search(blob):
            errs.append(f'{i}: kapsam dışı içerik ({OUT_OF_SCOPE.search(blob).group(0)})')
        if re.search(r'MEB sorusu|ÖDSGM|LGS', json.dumps(t, ensure_ascii=False)):
            errs.append(f'{i}: özgün görevde MEB/LGS etiketi')
    parts = set() if partial else {LEVELS[L][3] for L in by_level if L in LEVELS}
    for L, (codes, kind, n, part, _) in LEVELS.items():
        if part not in parts:
            continue
        ts = by_level.get(L, [])
        if len(ts) != n:
            errs.append(f'L{L}: {len(ts)} görev (beklenen {n})')
        if not ts:
            continue
        ph = [t.get('phase') for t in ts]
        if kind == 'full' and ph != PHASES_FULL:
            errs.append(f'L{L}: aşama sırası {ph}')
        for k2, want in (('case', 'case'), ('exam', 'exam'), ('repair', 'repair')):
            if kind == k2 and set(ph) != {want}:
                errs.append(f'L{L}: {k2} aşamaları {ph}')
        if kind == 'combined':
            if not set(ph) <= set(PHASES_FULL):
                errs.append(f'L{L}: birleşik seviyede geçersiz aşama {ph}')
            for c in codes:
                cp = [t.get('phase') for t in ts if c in (t.get('outcomes') or [])]
                if not any(p in ('model', 'guided') for p in cp) or not any(p in ('independent', 'transfer') for p in cp):
                    errs.append(f'L{L}: {c} için model/rehberli ve bağımsız görev yok ({cp})')
        if kind in ('full', 'combined') and len({t.get('material') for t in ts}) < 3:
            errs.append(f'L{L}: 3’ten az farklı mesaj')
        if kind in ('full', 'combined') and codes:
            got = {c for t in ts for c in t.get('outcomes') or []}
            for c in codes:
                if c not in got:
                    errs.append(f'L{L}: {c} hiç kullanılmamış')
        if kind == 'case':
            got = {c for t in ts for c in t.get('outcomes') or []}
            if len(got) < CASE_MIN_CODES[L]:
                errs.append(f'L{L}: vaka yalnız {len(got)} kod karıştırıyor (en az {CASE_MIN_CODES[L]})')
            comps = {c for t in ts for c in t.get('components') or []}
            if L == 4 and not {'T.O.6.6.a', 'T.O.6.6.b'} <= comps:
                errs.append(f'L{L}: vaka T.O.6.6 a ve b bileşenlerini birlikte istemeli')
            fn = {f for t in ts for f in t.get('functions') or []}
            new = {f for f, lv in FUNC_INTRO.items() if LEVELS[lv][4] == LEVELS[L][4]}  # bu temada açılan işlevler
            miss = new - fn
            if miss:
                errs.append(f'L{L}: vaka temanın yeni işlevlerini kapsamıyor: {sorted(miss)}')
        if kind == 'exam':
            got = {c for t in ts for c in t.get('outcomes') or []}
            if not {O6, Y17, K22} <= got:
                errs.append(f'L{L}: sınav T.O.6.6, T.Y.6.17 ve T.K.6.22’nin hepsini ölçmeli ({sorted(got)})')
    if partial:
        print('UYARI --partial: seviye sayısı/aşama sırası/vaka kapsamı denetlenmedi; bölüm kabulü için --partial olmadan çalıştır')
    if T and swap_tasks < len(T) / 2:
        warns.append(f'değiştir-gör (swap) taşıyan görev {swap_tasks}/{len(T)} (en az yarısı olmalı)')
    for w in warns:
        print('UYARI', w)
    for e in errs:
        print('HATA ', e)
    print(f'{len(M)} mesaj, {len(T)} görev, {len(errs)} hata, {len(warns)} uyarı')
    return 1 if errs else 0


if __name__ == '__main__':
    sys.stdout.reconfigure(encoding='utf-8')
    sys.exit(main(sys.argv[1:]))
