"""Olay Zinciri görev dosyalarını SPEC.md'ye göre denetler.

Kullanım: python validate.py part-A.json [part-B.json ...]   (ya da tasks.json)
         python validate.py --partial taslak.json   (yazım sırasında: seviye toplam denetimleri atlanır)
Çıkış kodu 0 = hata yok. Bölüm kabulü yalnız --partial OLMADAN 0 hatayla.
"""
import json
import re
import sys

O8, O9, O13 = 'T.O.6.8', 'T.O.6.9', 'T.O.6.13'
LEVELS = {  # L: (kodlar, tür, görev sayısı, bölüm, tema)
    1: ([O13], 'full', 6, 'A', 3), 2: ([O13], 'full', 6, 'A', 3), 3: ([O13], 'full', 6, 'A', 3),
    4: ([O13], 'full', 6, 'A', 3), 5: (None, 'case', 5, 'A', 3),
    6: ([O8], 'full', 6, 'A', 4), 7: ([O8], 'full', 6, 'A', 4),
    8: ([O8, O13], 'full', 6, 'B', 4), 9: ([O8], 'full', 6, 'B', 4), 10: ([O8, O13], 'full', 6, 'B', 4),
    11: ([O8], 'full', 6, 'B', 4), 12: (None, 'case', 5, 'B', 4),
    13: ([O8], 'full', 6, 'B', 5), 14: ([O8], 'full', 6, 'B', 5), 15: ([O8], 'full', 6, 'B', 5),
    16: ([O8], 'full', 6, 'C', 5), 17: (None, 'case', 5, 'C', 5),
    18: ([O8, O9], 'combined', 8, 'C', 6), 19: (None, 'case', 5, 'C', 6),
    20: ([O8, O13, O9], 'repair', 6, 'C', None), 21: ([O8, O13, O9], 'exam', 10, 'C', None),
}
MEB_LEVEL, MEB_IDS = 22, (129, 143)
CASE_CODES = {5: {O13}, 12: {O8, O13}, 17: {O8, O13}, 19: {O8, O13, O9}}
CASE_MIN_CODES = {5: 1, 12: 2, 17: 1, 19: 2}
O9_LEVELS = {18, 19, 20, 21}  # T.O.6.9 yalnız bu seviyelerde (ikincil, sınırlı)
O9_RELATIONS = {'sonuc', 'amac', 'kahraman_amaci', 'davranis_sebebi'}
ID_RANGE = {'A': (1, 41), 'B': (42, 88), 'C': (89, 128)}
Z_RANGE = {'A': (1, 39), 'B': (40, 79), 'C': (80, 119)}
COMPONENTS = {O8: 'ab', O9: 'ab', O13: 'ab'}
ALL_CODES = set(COMPONENTS)
# İlişki → ilk öğretildiği seviye (T.O.6.13 a/b s.40; T.O.6.8 açıklaması s.39)
REL_INTRO = {'sonra': 2, 'zaman': 3, 'mekan': 4, 'sahis': 4, 'neden': 6, 'sonuc': 6,
             'kahraman_amaci': 10, 'davranis_sebebi': 10, 'duygu': 11, 'dusunce': 11, 'ozellik': 11,
             'amac': 13, 'kosul': 14, 'ihtimal': 15, 'yardimci_dusunce': 16}
O13_RELATIONS = {'sonra', 'zaman', 'mekan', 'sahis'}
O8_RELATIONS = set(REL_INTRO) - O13_RELATIONS
# Vaka: temada açılan ilişki gruplarının her biri en az bir görevde
CASE_GROUPS = {
    5: [{'sonra'}, {'zaman', 'mekan', 'sahis'}],
    12: [{'neden', 'sonuc'}, {'kahraman_amaci', 'davranis_sebebi'}, {'duygu', 'dusunce', 'ozellik'}],
    17: [{'amac'}, {'kosul'}, {'ihtimal'}, {'yardimci_dusunce'}],
}
CASE_MIN_RELATIONS = {19: 3}
GHOSTS = {'x', 'x1', 'x2', 'x3'}
ERRORS = {'E_ELEMENT': 1, 'E_PLOT': 2, 'E_ORDER': 3, 'E_RELATION': 4, 'E_LITERAL': 6, 'E_OVERREACH': 6,
          'E_KNOWLEDGE': 6, 'E_EVIDENCE': 6, 'E_CAUSE': 7, 'E_SEQUENCE': 8, 'E_DIRECTION': 8, 'E_RESULT': 9,
          'E_CHAR_AIM': 10, 'E_FEELING': 11, 'E_AIM': 13, 'E_CONDITION': 14, 'E_POSSIBILITY': 15,
          'E_SUPPORT': 16, 'E_PARTIAL': 18, 'E_ASSUME': 20}
PHASES_FULL = ['model', 'guided', 'guided_faded', 'diagnostic', 'independent', 'transfer']
FRESH = {'independent', 'transfer', 'case', 'exam'}
HELP = {'model': 'full', 'guided': 'full', 'guided_faded': 'on_request', 'diagnostic': 'on_request', 'repair': 'on_request'}
MECH = {'zincir', 'kanca', 'kopru', 'harita', 'geri_sar', 'kopma_testi', 'kahraman_penceresi', 'ihtimal_dallari',
        'destek_iskelesi', 'gerekce_defteri'}
KINDS = {'hikâye', 'masal', 'fabl', 'anı', 'günlük', 'mektup', 'haber', 'bilgi metni', 'biyografi', 'gezi yazısı',
         'deney günlüğü', 'tiyatro metni', 'çizgi roman', 'efsane', 'söyleşi'}
MODES = {'öyküleyici', 'bilgilendirici'}
STYLES = {'italik', 'koyu', 'renkli', 'altı çizili'}
# Kapsam dışı konular (7. sınıf metin yapısı, başka oyunların döngüleri) — görev metninde (feedback hariç) hata
OUT_OF_SCOPE = re.compile(
    r'sebep-sonuç|neden-sonuç (cümle|metin|yapı)|amaç-sonuç cümle|metin yapısı|problem-çözüm|alternatif çözüm|'
    r'\bserim\b|düğüm bölüm|düğüm ve çözüm|giriş-gelişme-sonuç|giriş, gelişme|ana fikr?i?|ana düşünce|ana duygu|\bkonusu nedir|'
    r'karakter özellikleri|bakış açısı|anahtar kelime|\bözet(le|i|in)?\b|söz sanat|kişileştirme|benzetme|deyim|atasöz|'
    r'mecaz|\böznel\b|\bnesnel\b|ikna tekni|hikâye yaz|yazım kuralı|noktalama', re.I)
# 7. sınıf sebep-sonuç bağlantı ifadelerini (ve bağlaç dilbilgisini) öğretme — öğrenciye görünen metinde hata
CONNECTIVE_TEACH = re.compile(r'\bçünkü\b|\bbu yüzden\b|\bbu nedenle\b|\bbundan dolayı\b|\bdolayısıyla\b|\bbu sebeple\b|'
                              r'\bmademki\b|\bböylece\b|\bbağlaç|bağlantı ifade|bağlantı sözcü', re.I)
# Kanıt cümlesinde ilişkiyi açıkça kuran ifade: çıkarım değil yüzey anlam
EXPLICIT_LINK = re.compile(r'\bçünkü\b|\bbu yüzden\b|\bbu nedenle\b|\bbundan dolayı\b|\bbundan ötürü\b|\bdolayısıyla\b|'
                           r'\bbu sebeple\b|\bsebebiyle\b|\bnedeniyle\b|\byüzünden\b|\bsonucunda\b|\bamacıyla\b|\bmademki\b', re.I)
# Mesaj Dedektifi'nin çıkarım dayanağı (şart, olasılık, sınırlandırma, varsayım ifadeleri)
MESSAGE_CONNECTIVE = re.compile(r'\beğer\b|\bşayet\b|\byeter ki\b|\baksi takdirde\b|\bbelki\b|\bgaliba\b|\bherhâlde\b|'
                                r'\bsanki\b|\bolsa olsa\b|\bneredeyse\b|\byalnızca\b|\bsadece\b|\bvarsayalım\b|\bfarz et', re.I)


# ---- Etkileşim: SPEC.md §6 kanonik biçimi (Radyo biçimi; pin→hook, + link) -------------------------
ITYPES = {'secim', 'coklu_secim', 'kanca', 'siniflama', 'eslestirme', 'siralama', 'tablo', 'yazma', 'adimli'}
ALLOWED = {
    'secim': {'options'}, 'coklu_secim': {'options'}, 'kanca': set(),
    'siniflama': {'items', 'slots', 'key', 'traps'}, 'eslestirme': {'items', 'slots', 'key', 'traps'},
    'siralama': {'items', 'key', 'traps'}, 'tablo': {'rows', 'cols', 'key', 'traps'},
    'yazma': {'slots', 'answer', 'traps'}, 'adimli': {'steps'},
}
COMMON = {'type', 'hook', 'link', 'shown', 'label'}


def walk(it, depth=0):
    """Etkileşim ve iç içe adımları sırayla verir."""
    if isinstance(it, dict):
        yield it
        if it.get('type') == 'adimli' and depth == 0:
            for st in it.get('steps') or []:
                yield from walk(st, depth + 1)


def as_list(x):
    return x if isinstance(x, list) else ([x] if x else [])


def canon(f, t, r):
    """neden(A→B) ≡ sonuc(B→A)."""
    return (t, f, 'neden') if r == 'sonuc' else (f, t, r)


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


def check_link(i, t, lk, events, L, where, errs):
    """Vagon bağı: cevabın parçası (ilişki + yön)."""
    links = lk if isinstance(lk, list) else [lk]
    if not links:
        errs.append(f'{i}: {where}: boş link')
    for k, ln in enumerate(links):
        w = f'{where}[{k}]' if isinstance(lk, list) else where
        if not isinstance(ln, dict) or set(ln) - {'from', 'to', 'relation', 'run', 'traps'} \
                or not all(ln.get(x) for x in ('from', 'to', 'relation', 'run')):
            errs.append(f'{i}: {w}: {{from, to, relation, run, traps?}} olmalı')
            continue
        nodes = events | GHOSTS
        for end in ('from', 'to'):
            if ln[end] not in nodes:
                errs.append(f'{i}: {w}.{end}: düğüm "{ln[end]}" metnin events listesinde ya da hayalet vagon (x…) değil')
        if ln['from'] == ln['to']:
            errs.append(f'{i}: {w}: from ve to aynı')
        r = ln['relation']
        if r not in REL_INTRO:
            errs.append(f'{i}: {w}: ilişki "{r}" tanımsız')
        elif L <= 19 and L < REL_INTRO[r]:
            errs.append(f'{i}: {w}: "{r}" ilişkisi L{REL_INTRO[r]}’de açılır; L{L}’de cevap olamaz')
        if r not in as_list(t.get('relations')):
            errs.append(f'{i}: {w}: "{r}" görevin relations listesinde yok')
        key = canon(ln['from'], ln['to'], r)
        for m, tr in enumerate(ln.get('traps') or []):
            tw = f'{w}.traps[{m}]'
            if not isinstance(tr, dict) or set(tr) - {'from', 'to', 'relation', 'error', 'why', 'run'} \
                    or not set(tr) & {'from', 'to', 'relation'}:
                errs.append(f'{i}: {tw}: {{from?, to?, relation?}} (en az biri) + error, why, run? olmalı')
                continue
            f2, t2, r2 = tr.get('from', ln['from']), tr.get('to', ln['to']), tr.get('relation', r)
            if f2 not in nodes or t2 not in nodes:
                errs.append(f'{i}: {tw}: düğüm yok')
            if r2 not in REL_INTRO:
                errs.append(f'{i}: {tw}: ilişki "{r2}" tanımsız')
            elif L <= 19 and L < REL_INTRO[r2] and r2 != 'sonra':
                errs.append(f'{i}: {tw}: tuzak ilişkisi "{r2}" henüz açılmadı (L{REL_INTRO[r2]})')
            if canon(f2, t2, r2) == key:
                errs.append(f'{i}: {tw}: tuzak doğru bağın kendisi ya da eşdeğeri (neden↔sonuc ters yön)')
            _err(i, t, tr, tw, errs)


def check_interaction(i, t, sents, events, L, errs, warns, it=None, where='interaction', depth=0):
    it = t.get('interaction') if it is None else it
    if not isinstance(it, dict):
        errs.append(f'{i}: {where} nesne değil')
        return
    ty = it.get('type')
    if ty not in ITYPES or (ty == 'adimli' and depth):
        errs.append(f'{i}: {where}: geçersiz type {ty}' + (' (sözlü kayıt bu oyunda yok)' if ty == 'kayit' else ''))
        return
    extra = set(it) - COMMON - ALLOWED[ty]
    if extra:
        errs.append(f'{i}: {where}: {ty} için tanımsız anahtar {sorted(extra)}')
    hook = it.get('hook')
    if ty == 'kanca' and not hook:
        errs.append(f'{i}: {where}: kanca türünde hook bloğu yok')
    if hook is not None:
        if not isinstance(hook, dict) or set(hook) - {'targets', 'traps', 'prompts'} or not hook.get('targets'):
            errs.append(f'{i}: {where}.hook: {{targets, traps?, prompts?}} olmalı')
        else:
            for n in hook['targets']:
                if n not in sents:
                    errs.append(f'{i}: {where}.hook: hedef cümle {n} metinde yok')
            for k, tr in enumerate(hook.get('traps', [])):
                if set(tr) != {'sentence', 'error', 'why'}:
                    errs.append(f'{i}: {where}.hook.traps[{k}]: {{sentence, error, why}} olmalı')
                if tr.get('sentence') not in sents:
                    errs.append(f'{i}: {where}.hook.traps[{k}]: cümle {tr.get("sentence")} metinde yok')
                if tr.get('sentence') in hook['targets']:
                    errs.append(f'{i}: {where}.hook.traps[{k}]: tuzak cümlesi aynı zamanda hedef')
                _err(i, t, tr, f'{where}.hook.traps[{k}]', errs)
    if 'link' in it:
        check_link(i, t, it['link'], events, L, f'{where}.link', errs)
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
    elif ty == 'yazma':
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
            check_interaction(i, t, sents, events, L, errs, warns, st, f'{where}.steps[{k}]', depth + 1)


def student_text(t):
    """Öğrenciye görünen metinler: soru, beceri, adımlar, seçenek/kart/yuva metinleri, etiketler, istemler."""
    out = [t.get('question') or '', t.get('skill') or ''] + list(t.get('steps') or [])
    for n in walk(t.get('interaction')):
        out += [n.get('label') or '', n.get('answer') or '']
        out += [x for x in n.get('slots') or [] if isinstance(x, str)]
        for k in ('options', 'items', 'rows', 'cols'):
            out += [x.get('text', '') for x in n.get(k) or [] if isinstance(x, dict)]
        out += [x.get('text', '') for x in n.get('slots') or [] if isinstance(x, dict)]
        out += list((n.get('hook') or {}).get('prompts') or [])
    return '\n'.join(out)


def main(paths):
    partial = '--partial' in paths
    paths = [p for p in paths if p != '--partial']
    errs, warns = [], []
    M, T = {}, []
    for p in paths:
        d = json.load(open(p, encoding='utf-8'))
        for bad in ('broadcasts', 'messages'):
            if bad in d:
                errs.append(f'{p}: "{bad}" değil "materials" olmalı (başka oyunun biçimi kopyalanmış)')
        for m in d.get('materials', []):
            if m.get('id') in M:
                errs.append(f'{m.get("id")}: metin kimliği tekrar')
            M[m.get('id')] = m
        for t in d.get('tasks', []):
            if t.get('phase') == 'meb_slot':  # L22 yuvası: içerik yok, yalnız kaynak/hak bekliyor
                if t.get('level') != MEB_LEVEL or t.get('source') != 'meb_pending' or t.get('question') or t.get('outcomes') \
                        or not (MEB_IDS[0] <= int(t.get('id', 0)) <= MEB_IDS[1]):
                    errs.append(f'{t.get("id")}: MEB yuvası boş olmalı (level {MEB_LEVEL}, id {MEB_IDS[0]}–{MEB_IDS[1]}, source meb_pending, soru/kod yok)')
                continue
            T.append(t)
    for m in M.values():
        mid = m.get('id', '?')
        if not re.fullmatch(r'Z\d{3}', str(mid)):
            errs.append(f'{mid}: metin kimliği Z001 biçiminde değil')
        sents = m.get('sentences') or []
        if not 3 <= len(sents) <= 14:
            errs.append(f'{mid}: {len(sents)} cümle (3–14 olmalı)')
        if [s.get('n') for s in sents] != list(range(1, len(sents) + 1)):
            errs.append(f'{mid}: cümle numaraları 1..n değil')
        ps = [s.get('p') for s in sents]
        if not all(isinstance(x, int) for x in ps) or ps[:1] != [1] or any(b < a or b > a + 1 for a, b in zip(ps, ps[1:])):
            errs.append(f'{mid}: paragraf numaraları (p) 1’den başlayıp artmalı')
        if any(not s.get('text') for s in sents):
            errs.append(f'{mid}: boş cümle')
        for s in sents:
            for st in s.get('style') or []:
                if set(st) != {'text', 'kind'} or st.get('kind') not in STYLES or st.get('text') not in s.get('text', ''):
                    errs.append(f'{mid}: cümle {s.get("n")} vurgu {st} geçersiz (text birebir, kind ∈ {sorted(STYLES)})')
        words = sum(len(s.get('text', '').split()) for s in sents)
        if not 30 <= words <= 240:
            warns.append(f'{mid}: {words} kelime (40–220 hedef)')
        for k in ('kind', 'mode', 'title', 'theme', 'author'):
            if not m.get(k):
                errs.append(f'{mid}: {k} yok')
        if m.get('kind') and m['kind'] not in KINDS:
            errs.append(f'{mid}: tür "{m["kind"]}" listede yok')
        if m.get('mode') and m['mode'] not in MODES:
            errs.append(f'{mid}: mode "{m["mode"]}" öyküleyici/bilgilendirici değil')
        for v in m.get('visual') or []:
            if v.get('n') not in {s.get('n') for s in sents} or not v.get('desc'):
                errs.append(f'{mid}: görsel {v} geçersiz (n cümle numarası, desc dolu)')
        evs = m.get('events') or []
        eids = [e.get('id') for e in evs]
        if len(set(eids)) != len(eids) or any(not re.fullmatch(r'e\d+', str(x)) for x in eids):
            errs.append(f'{mid}: events kimlikleri e1, e2… biçiminde ve tekil olmalı')
        for e in evs:
            if not e.get('text') or not e.get('sentences') or any(n not in {s.get('n') for s in sents} for n in e['sentences']):
                errs.append(f'{mid}: olay {e.get("id")} geçersiz (text, sentences metinde)')
            if CONNECTIVE_TEACH.search(e.get('text', '')):
                errs.append(f'{mid}: olay kartı {e.get("id")} bağlaç içeriyor (ilişki kancayla gösterilir)')
        blob = json.dumps(m, ensure_ascii=False)
        if OUT_OF_SCOPE.search(blob):
            warns.append(f'{mid}: metinde kapsam dışı terim geçiyor ({OUT_OF_SCOPE.search(blob).group(0)}; öğretmen kontrolü)')
    used_before = {}
    seen_ids, by_level = set(), {}
    link_tasks = 0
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
        for k in ('question', 'solution', 'skill', 'mechanic', 'phase', 'outcomes', 'components', 'material', 'chainCue',
                  'help', 'source', 'interaction', 'steps', 'evidence'):
            if not t.get(k):
                errs.append(f'{i}: {k} yok')
        for alien in ('audioCue', 'broadcast', 'swapCue', 'functions', 'dys'):
            if alien in t:
                errs.append(f'{i}: başka oyunun alanı "{alien}" (Radyo/Mesaj biçimi) — chainCue/relations kullan')
        if t.get('source') != 'original':
            errs.append(f'{i}: source original değil')
        if t.get('mechanic') not in MECH:
            errs.append(f'{i}: mechanic {t.get("mechanic")}')
        outs = t.get('outcomes') or []
        for c in outs:
            if c not in ALL_CODES:
                errs.append(f'{i}: kapsam dışı/yetkisiz kod {c}' + (' (T.O.6.16 G06-03-09’un; bu oyunda kullanılmaz)' if c == 'T.O.6.16' else ''))
            elif codes and c not in codes and kind in ('full', 'combined', 'repair', 'exam'):
                errs.append(f'{i}: {c} bu seviyenin kodu değil {codes}')
            elif kind == 'case' and c not in CASE_CODES[L]:
                errs.append(f'{i}: {c} VAKA {L} kodlarında yok')
            if c == O9 and L not in O9_LEVELS:
                errs.append(f'{i}: T.O.6.9 (ikincil) yalnız L{sorted(O9_LEVELS)} seviyelerinde')
        for comp in t.get('components', []):
            mm = re.fullmatch(r'(T\.O\.6\.\d+)\.([a-zç*])', comp)
            if not mm or mm.group(1) not in outs or mm.group(2) not in COMPONENTS.get(mm.group(1), ''):
                errs.append(f'{i}: geçersiz bileşen {comp}')
        for c in outs:
            if c in COMPONENTS and not any(x.startswith(c + '.') for x in t.get('components', [])):
                errs.append(f'{i}: {c} için bileşen yok')
        # ilişkiler
        rels = t.get('relations') or []
        if not isinstance(rels, list):
            errs.append(f'{i}: relations liste değil')
            rels = []
        nodes = list(walk(t.get('interaction')))
        links = [ln for n in nodes for ln in as_list(n.get('link'))]
        if (set(outs) & {O8, O9} or links) and not rels:
            errs.append(f'{i}: T.O.6.8/T.O.6.9 ya da link içeren görevde relations boş')
        for r in rels:
            if r not in REL_INTRO:
                errs.append(f'{i}: relations "{r}" tanımsız ilişki')
            elif L <= 19 and L < REL_INTRO[r]:
                errs.append(f'{i}: "{r}" ilişkisi L{REL_INTRO[r]}’de açılır; L{L}’de öğretilemez/ölçülemez')
        if rels and set(outs) <= {O13} and set(rels) - O13_RELATIONS:
            errs.append(f'{i}: yalnız T.O.6.13 görevinde çıkarım ilişkisi {sorted(set(rels) - O13_RELATIONS)} (T.O.6.8 kodu gerekir)')
        if O9 in outs and not set(rels) <= O9_RELATIONS | {'sonra'}:
            errs.append(f'{i}: T.O.6.9 yalnız {sorted(O9_RELATIONS)} için (konu/ana fikir/ana duygu/karakter özellikleri G06-03-10)')
        # materyal
        mat = M.get(t.get('material'))
        sents, paras, events, alltext = {}, {}, set(), ''
        if not mat:
            errs.append(f'{i}: metin {t.get("material")} yok')
        else:
            mn = int(mat['id'][1:]) if re.fullmatch(r'Z\d{3}', str(mat['id'])) else -1
            mlo, mhi = Z_RANGE[part]
            if not mlo <= mn <= mhi:
                errs.append(f'{i}: metin {mat["id"]} bölüm {part} aralığında değil (Z{mlo:03}–Z{mhi:03})')
            if theme and mat.get('theme') != theme:
                warns.append(f'{i}: metin {mat["id"]} teması {mat.get("theme")}, seviye teması {theme}')
            if O13 in outs and mat.get('mode') != 'öyküleyici' and not t.get('material2'):
                errs.append(f'{i}: T.O.6.13 öyküleyici metin ister ({mat["id"]}: {mat.get("mode")})')
            sents = {s['n']: s.get('text', '') for s in mat.get('sentences', [])}
            paras = {s['n']: s.get('p') for s in mat.get('sentences', [])}
            events = {e.get('id') for e in mat.get('events') or []}
            alltext = ' '.join(sents.values())
            if t.get('phase') in FRESH and mat['id'] in used_before and used_before[mat['id']] != i:
                errs.append(f'{i}: {t["phase"]} görevi daha önce kullanılan metni kullanıyor ({mat["id"]}, ilk {used_before[mat["id"]]})')
            used_before.setdefault(mat['id'], i)
        for m2 in as_list(t.get('material2')):
            if m2 not in M:
                errs.append(f'{i}: ikinci metin {m2} yok')
                continue
            if t.get('phase') in FRESH and m2 in used_before and used_before[m2] != i:
                errs.append(f'{i}: {t["phase"]} görevi daha önce kullanılan ikinci metni kullanıyor ({m2})')
            used_before.setdefault(m2, i)
            sents.update({s['n'] + 100: s.get('text', '') for s in M[m2].get('sentences', [])})
            paras.update({s['n'] + 100: 100 + s.get('p', 0) for s in M[m2].get('sentences', [])})
            ev2 = {e.get('id') for e in M[m2].get('events') or []}
            if ev2 & events:
                errs.append(f'{i}: material ve material2 olay kimlikleri çakışıyor {sorted(ev2 & events)}')
            events |= ev2
            alltext += ' ' + ' '.join(s.get('text', '') for s in M[m2].get('sentences', []))
        # kanıt
        ev = t.get('evidence')
        if ev:
            if set(ev) - {'sentences', 'quote', 'visual'} or not ev.get('sentences') or not ev.get('quote'):
                errs.append(f'{i}: evidence {{sentences, quote, visual?}} olmalı')
            evs = ev.get('sentences', [])
            for n in evs:
                if n not in sents:
                    errs.append(f'{i}: kanıt cümlesi {n} metinde yok')
            q = ev.get('quote')
            if q and not any(q in sents.get(n, '') for n in evs):
                errs.append(f'{i}: kanıt alıntısı cümle metninde birebir yok: "{q[:50]}"')
            if 'visual' in ev and mat and ev['visual'] not in {v.get('n') for v in mat.get('visual') or []}:
                errs.append(f'{i}: evidence.visual {ev["visual"]} metnin görseli değil')
            evs = [n for n in evs if n in sents]
            if evs and O8 in outs and O9 not in outs:
                same_p = len({paras.get(n) for n in evs}) == 1
                if not same_p and max(evs) - min(evs) > 2:
                    errs.append(f'{i}: T.O.6.8 kanıtı sınırlı bölümde değil (aynı paragraf ya da ≤3 ardışık cümle; s.39)')
            if evs and O9 in outs and len({paras.get(n) for n in evs}) < 2:
                errs.append(f'{i}: T.O.6.9 kanıtı metnin bütününe (≥2 paragraf) yayılmalı')
            if set(outs) & {O8, O9}:
                ev_text = ' '.join(sents.get(n, '') for n in evs)
                hit = EXPLICIT_LINK.search(ev_text)
                if hit:
                    errs.append(f'{i}: kanıt cümlesi ilişkiyi açıkça kuruyor ("{hit.group(0)}") — çıkarım değil yüzey anlam (G06-03-06)')
                hit = MESSAGE_CONNECTIVE.search(ev_text)
                if hit and set(rels) & {'kosul', 'ihtimal'}:
                    errs.append(f'{i}: koşul/ihtimal kanıtı bağlantı ifadesine dayanıyor ("{hit.group(0)}") — G06-03-06 Mesaj Dedektifi alanı')
                elif hit:
                    warns.append(f'{i}: kanıt cümlesinde Mesaj Dedektifi bağlantı ifadesi ("{hit.group(0)}"): çıkarım ona dayanmamalı')
        # etkileşim
        try:
            check_interaction(i, t, sents, events, L, errs, warns)
        except (TypeError, KeyError, AttributeError, ValueError) as ex:
            errs.append(f'{i}: interaction kanonik biçimde değil ({type(ex).__name__}: {ex})')
        types = {n.get('type') for n in nodes}
        labels = {n.get('label') for n in nodes}
        link_tasks += bool(links)
        has_hook = any('hook' in n for n in nodes)
        if set(outs) & {O8, O9}:
            if 'Vagon' not in labels:
                errs.append(f'{i}: T.O.6.8/6.9 görevinde "Vagon" (çıkarım) adımı yok')
            if not has_hook and t.get('phase') not in ('exam',):
                errs.append(f'{i}: T.O.6.8/6.9 görevinde kanıt kancası (hook) yok — bileşen a')
            for n in nodes:
                if n.get('label') != 'Vagon':
                    continue
                cands = [o['text'] for o in n.get('options') or [] if isinstance(o, dict) and o.get('correct') is True]
                cands += [n['answer']] if n.get('answer') else []
                for c in cands:
                    cc = c.strip().rstrip('.!?').strip()
                    if len(cc) >= 12 and cc.lower() in alltext.lower():
                        errs.append(f'{i}: Vagon cevabı metinde birebir yazılı ("{cc[:40]}") — çıkarım değil yüzey anlam')
        if any(ln.get('from') in GHOSTS or ln.get('to') in GHOSTS for ln in links if isinstance(ln, dict)) and 'Vagon' not in labels:
            errs.append(f'{i}: hayalet vagon (x) bağı var ama "Vagon" adımı yok')
        if t.get('phase') == 'model' and (O8 in (codes or []) or L in (2, 3, 4)) and not links:
            errs.append(f'{i}: L{L} model görevinde vagon bağı (link) yok')
        if 'yazma' in types and not 3 <= len(t.get('rubric') or []) <= 5:
            errs.append(f'{i}: yazma görevinde 3–5 maddelik rubric yok')
        if t.get('mechanic') == 'gerekce_defteri' and 'yazma' not in types:
            errs.append(f'{i}: gerekce_defteri aracı yazma etkileşimi ister')
        if t.get('mechanic') == 'kanca' and not has_hook:
            errs.append(f'{i}: kanca aracı hook ister')
        if t.get('mechanic') in ('zincir', 'kopru') and not links and 'Vagon' not in labels:
            errs.append(f'{i}: {t["mechanic"]} aracı vagon bağı ya da Vagon adımı ister')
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
        hit = OUT_OF_SCOPE.search(blob)
        if hit:
            errs.append(f'{i}: kapsam dışı içerik ({hit.group(0)})')
        hit = CONNECTIVE_TEACH.search(student_text(t))
        if hit:
            errs.append(f'{i}: öğrenci metninde sebep-sonuç bağlacı/bağlaç öğretimi ("{hit.group(0)}") — 7. sınıf; ilişki kanca etiketiyle verilir')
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
            errs.append(f'L{L}: 3’ten az farklı metin')
        if kind in ('full', 'combined') and codes:
            got = {c for t in ts for c in t.get('outcomes') or []}
            for c in codes:
                if c not in got:
                    errs.append(f'L{L}: {c} hiç kullanılmamış')
        intro = {r for r, lv in REL_INTRO.items() if lv == L}
        got_rel = {r for t in ts for r in t.get('relations') or []}
        if intro - got_rel:
            errs.append(f'L{L}: bu seviyede açılan ilişki görevlerde yok: {sorted(intro - got_rel)}')
        if kind == 'full' and O8 in codes and not any(
                t.get('mechanic') == 'kopru' or 'Ön bilgi' in {x.get('label') for x in walk(t.get('interaction'))} for t in ts):
            errs.append(f'L{L}: hiçbir görevde çıkarım köprüsü (kopru ya da "Ön bilgi" adımı) yok — bileşen b')
        comps = {c for t in ts for c in t.get('components') or []}
        if kind == 'case':
            got = {c for t in ts for c in t.get('outcomes') or []}
            if len(got) < CASE_MIN_CODES[L]:
                errs.append(f'L{L}: vaka yalnız {len(got)} kod karıştırıyor (en az {CASE_MIN_CODES[L]})')
            if L == 5 and not {'T.O.6.13.a', 'T.O.6.13.b'} <= comps:
                errs.append(f'L{L}: vaka T.O.6.13 a ve b bileşenlerini birlikte istemeli')
            for g in CASE_GROUPS.get(L, []):
                if not g & got_rel:
                    errs.append(f'L{L}: vaka temanın ilişki grubunu kapsamıyor: {sorted(g)}')
            if L in CASE_MIN_RELATIONS and len(got_rel) < CASE_MIN_RELATIONS[L]:
                errs.append(f'L{L}: vaka en az {CASE_MIN_RELATIONS[L]} farklı ilişki karıştırmalı ({sorted(got_rel)})')
        if kind == 'exam':
            got = {c for t in ts for c in t.get('outcomes') or []}
            if not {O8, O13} <= got:
                errs.append(f'L{L}: sınav T.O.6.8 ve T.O.6.13’ün ikisini de ölçmeli ({sorted(got)})')
            if not any('yazma' in {x.get('type') for x in walk(t.get('interaction'))} for t in ts):
                errs.append(f'L{L}: sınavda açık uçlu (yazma) görev yok (s.110)')
            if not any(t.get('mechanic') == 'harita' for t in ts):
                errs.append(f'L{L}: sınavda kavram/hikâye haritası görevi yok (s.104)')
    if partial:
        print('UYARI --partial: seviye sayısı/aşama sırası/vaka kapsamı/link oranı denetlenmedi; bölüm kabulü için --partial olmadan çalıştır')
    if T and link_tasks < len(T) / 2:
        (warns if partial else errs).append(f'vagon bağı (link) taşıyan görev {link_tasks}/{len(T)} (en az yarısı olmalı)')
    for w in warns:
        print('UYARI', w)
    for e in errs:
        print('HATA ', e)
    print(f'{len(M)} metin, {len(T)} görev, {link_tasks} bağlı görev, {len(errs)} hata, {len(warns)} uyarı')
    return 1 if errs else 0


if __name__ == '__main__':
    sys.stdout.reconfigure(encoding='utf-8')
    sys.exit(main(sys.argv[1:]))
