"""Hikâye Dedektifi görev dosyalarını SPEC.md'ye göre denetler.

Kullanım: python validate.py part-A.json [part-B.json ...]   (ya da tasks.json)
         python validate.py --partial taslak.json   (yazım sırasında: seviye toplam denetimleri atlanır)
Çıkış kodu 0 = hata yok. Bölüm kabulü yalnız --partial OLMADAN 0 hatayla.
"""
import json
import math
import re
import sys

O1, O3, O4, O6, O9, O25 = 'T.O.6.1', 'T.O.6.3', 'T.O.6.4', 'T.O.6.6', 'T.O.6.9', 'T.O.6.25'
K10, Y6 = 'T.K.6.10', 'T.Y.6.6'
PRIMARY = [O1, O3, O4, O9, O25, K10, Y6]
LEVELS = {  # L: (kodlar, tür, görev sayısı, bölüm, tema)
    1: ([O3], 'full', 6, 'A', 1), 2: ([O4], 'full', 6, 'A', 1), 3: ([O4, O3], 'full', 6, 'A', 1),
    4: ([Y6], 'full', 6, 'A', 1), 5: (None, 'case', 5, 'A', 1),
    6: ([O1], 'full', 6, 'A', 2), 7: ([O3], 'full', 6, 'A', 2), 8: ([K10], 'full', 6, 'A', 2),
    9: ([O25], 'full', 6, 'A', 2), 10: (None, 'case', 5, 'B', 2),
    11: ([O1], 'full', 6, 'B', 3),
    12: ([O9], 'full', 6, 'B', 4), 13: ([O9, O6], 'combined', 6, 'B', 4), 14: ([O9], 'full', 6, 'B', 4),
    15: ([O9], 'full', 6, 'B', 4), 16: ([O3, O9], 'full', 6, 'B', 4), 17: (None, 'case', 5, 'B', 4),
    18: ([O9], 'full', 6, 'C', 5), 19: ([O9], 'full', 6, 'C', 5), 20: ([O3, O1], 'full', 6, 'C', 5),
    21: (None, 'case', 5, 'C', 5),
    22: ([O25, O9], 'full', 6, 'C', 6), 23: (None, 'case', 5, 'C', 6),
    24: (PRIMARY + [O6], 'repair', 6, 'C', None), 25: (PRIMARY, 'exam', 10, 'C', None),
}
LEVEL_IDS, _n = {}, 1
for _L in sorted(LEVELS):
    LEVEL_IDS[_L] = (_n, _n + LEVELS[_L][2] - 1)
    _n += LEVELS[_L][2]
MEB_LEVEL, MEB_IDS = 26, (150, 164)
TEACH_LEVELS = {L for L, v in LEVELS.items() if v[1] in ('full', 'combined', 'repair')}
CASE_CODES = {5: {O3, O4, Y6}, 10: {O1, O3, O25, K10}, 17: {O3, O9, O25}, 21: {O1, O3, O9}, 23: {O9, O25, O3, O4, Y6}}
CASE_MIN_CODES = {5: 2, 10: 3, 17: 2, 21: 2, 23: 2}
CASE_REQUIRE = {5: [(Y6, 'yazma'), (O4, None)], 10: [(K10, 'kayit')], 17: [(O9, None)], 21: [(O9, None)],
                23: [(O9, None), (O25, None)]}
CASE_MEANING_GROUPS = {17: [{'konu', 'ana_fikir'}, {'ana_duygu'}], 21: [{'karakter_ozelligi'}, {'kaynagin_amaci'}]}
CASE_MIN_MEANINGS = {23: 3}
O6_LEVELS = {13, 24}
COMBINED_REF = {13: 'Mesaj Dedektifi'}
ID_RANGE = {'A': (1, 53), 'B': (54, 99), 'C': (100, 149)}
H_RANGE = {'A': (1, 49), 'B': (50, 99), 'C': (100, 149)}
COMPONENTS = {O1: 'ab', O3: 'ab', O4: 'abc', O6: 'b', O9: 'ab', O25: 'ab', K10: 'abc', Y6: 'abc'}
ALL_CODES = set(COMPONENTS)
# Bileşen → zorunlu adım etiketi (SPEC §6 Görev)
COMP_LABEL = {'T.O.6.1.a': 'Analiz', 'T.O.6.3.a': 'Analiz', 'T.O.6.1.b': 'Materyal', 'T.O.6.3.b': 'Strateji',
              'T.O.6.4.b': 'Tahmin', 'T.O.6.4.c': 'Gerekçe', 'T.O.6.25.a': 'Yön', 'T.O.6.25.b': 'Tedbir'}
# T.O.6.9 derin anlam türleri → açıldığı seviye (s.39); G06-03-07'ninkiler yasak
MEANING_INTRO = {'konu': 12, 'ana_fikir': 13, 'ana_duygu': 15, 'karakter_ozelligi': 18, 'kaynagin_amaci': 19}
O7_MEANINGS = {'sonuc', 'amac', 'kahraman_amaci', 'davranis_sebebi', 'dusunce_sebebi'}
# T.O.6.3 strateji/yöntem envanteri (s.38) → açılış seviyesi
STRAT_INTRO = {**{s: 1 for s in ('cikarim_yapma', 'soru_sorma', 'on_bilgi', 'tahmin_etme', 'ozetleme', 'goz_atarak',
                                 'tahmin_ederek', 'not_alarak', 'isaretleyerek', 'ozetleyerek', 'sessiz', 'sesli', 'hizli',
                                 'tekrarli', 'esli', 'grup', 'koro', 'ezberleyerek', 'okuma_tiyatrosu')},
               'soru_sorarak': 16, 'tartisarak': 16, 'yapi_organize': 20}
STRATS_G6 = {'cikarim_yapma', 'soru_sorma', 'yapi_organize'}
ERRORS = {'E_STRATEGY': 1, 'E_METHOD': 1, 'E_PREDICT': 2, 'E_CUE': 2, 'E_JUSTIFY': 2, 'E_PEEK': 3, 'E_RIGID': 3,
          'E_WPREDICT': 4, 'E_MATERIAL': 6, 'E_CRITERION': 6, 'E_TOOL': 6, 'E_FIXUP': 7, 'E_SPOKEN': 8, 'E_REFLECT': 9,
          'E_ACCESS': 11, 'E_TOPIC': 12, 'E_PARTIAL': 12, 'E_OVERREACH': 12, 'E_KNOWLEDGE': 12, 'E_EVIDENCE': 12,
          'E_STATED': 13, 'E_MEANING': 13, 'E_DETAIL': 14, 'E_TITLE': 14, 'E_MOOD': 15, 'E_TRAIT': 18,
          'E_SOURCE_AIM': 19, 'E_ORGANIZE': 20, 'E_ASSUME': 24}
PHASES_FULL = ['model', 'guided', 'guided_faded', 'diagnostic', 'independent', 'transfer']
FRESH = {'independent', 'transfer', 'case', 'exam'}
HELP = {'model': 'full', 'guided': 'full', 'guided_faded': 'on_request', 'diagnostic': 'on_request', 'repair': 'on_request'}
MECH = {'fener', 'kapi_araligi', 'okuma_cantasi', 'strateji_tezgahi', 'sis_pusulasi', 'anahtar_dokumhanesi',
        'bilgi_haritasi', 'vaka_raporu', 'sesli_rapor', 'okur_gunlugu'}
KINDS = {'hikâye', 'masal', 'fabl', 'anı', 'günlük', 'mektup', 'haber', 'bilgi metni', 'biyografi', 'gezi yazısı',
         'deney günlüğü', 'söyleşi', 'efsane', 'şiir', 'tiyatro metni', 'çizgi roman', 'broşür', 'tanıtım yazısı',
         'kitap tanıtımı', 'arka kapak', 'içindekiler', 'katalog kartı', 'vaka kartı', 'durum kartı', 'okur günlüğü'}
MODES = {'öyküleyici', 'bilgilendirici', 'şiir', 'işlevsel'}
ACTS = {'bak', 'goz_at', 'oku', 'isaretle', 'not_al', 'soru_sor', 'tahmin', 'kontrol', 'geri_don', 'ara', 'degistir', 'tas_al'}
STONE_ACTS = {'tas_al', 'isaretle'}
ALIEN = ('audioCue', 'broadcast', 'swapCue', 'functions', 'dys', 'chainCue', 'relations')
ALIEN_BLOCKS = ('pin', 'mark', 'hook', 'link', 'swap')
# Kapsam dışı konular (başka oyunların döngüleri, 7. sınıf) — görev metninde (feedback hariç) hata
OUT_OF_SCOPE = re.compile(
    r'sebep-sonuç|neden-sonuç|problem-çözüm|alternatif çözüm|\bserim\b|düğüm bölüm|giriş-gelişme-sonuç|giriş, gelişme|'
    r'anahtar kelime|özet(ini|i)? (çıkar|yaz)|söz sanat|kişileştirme|benzetme|\bdeyim|atasöz|\bmecaz|bakış açısı|'
    r'\böznel\b|\bnesnel\b|\bikna\b|eleştir|olumlu yargı|olumsuz yargı|yardımcı düşünce|hikâye unsur|olay örgüsü|'
    r'şahıs kadrosu|paragraf türü|düşünceyi geliştirme|yazım kural|noktalama|akıcı okuma|okuma hızı|sözde soru|'
    r'sınıflandır|karakterleri karşılaştır|görselleştir|ölçüt(e|ü)? göre grupla', re.I)
# Dinleme araçları (G06-03-19) — öğrenci metninde hata
LISTENING = re.compile(r'\bdinle(?!n)|\bdinleyici|\byayın(ı|da|a|ın)?\b|\bradyo|\bfrekans|\bspiker|\banons|\bpin\b|📌', re.I)
# Bağlantı ifadesi öğretimi (G06-03-06) — öğrenci metninde hata
TEACH_TERMS = re.compile(r'bağlaç|bağlantı ifade|bağlantı sözcü|olasılık ifade|kesinlik ifade|şart ifade|\bçip', re.I)
RUBRIC_CONNECTIVE = re.compile(r'\bbelki\b|\bgaliba\b|\bherhâlde\b|\bmuhtemelen\b|olasılık ifade|bağlantı ifade|bağlaç', re.I)
# G06-03-07'nin bütünden çıkarım türleri — T.O.6.9 görevinin öğrenci metninde hata
O7_WORDS = re.compile(r'kahraman(ın|ların)? amac|davranış(ın|ının)? (sebeb|neden)|davranış sebeb|olayın sonucu', re.I)
ROOM_RE = re.compile(r'(2\.)?(baslik|v\d+|p\d+)')


# ---- Etkileşim: SPEC.md §6 kanonik biçimi (Radyo biçimi; pin→route) ----------------------------------------
ITYPES = {'secim', 'coklu_secim', 'rota', 'siniflama', 'eslestirme', 'siralama', 'tablo', 'yazma', 'kayit', 'adimli'}
ALLOWED = {
    'secim': {'options'}, 'coklu_secim': {'options'}, 'rota': set(),
    'siniflama': {'items', 'slots', 'key', 'traps'}, 'eslestirme': {'items', 'slots', 'key', 'traps'},
    'siralama': {'items', 'key', 'traps'}, 'tablo': {'rows', 'cols', 'key', 'traps'},
    'yazma': {'slots', 'answer', 'traps'}, 'kayit': {'slots', 'answer', 'traps'}, 'adimli': {'steps'},
}
COMMON = {'type', 'route', 'shown', 'label'}
SHOWN = {'solutions', 'items', 'log', 'cards'}


def walk(it, depth=0):
    """Etkileşim ve iç içe adımları sırayla verir."""
    if isinstance(it, dict):
        yield it
        if it.get('type') == 'adimli' and depth == 0:
            for st in it.get('steps') or []:
                yield from walk(st, depth + 1)


def as_list(x):
    return x if isinstance(x, list) else ([x] if x else [])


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


def para_num(room):
    """'p3' → 3, '2.p1' → 101, diğerleri None."""
    m = re.fullmatch(r'(2\.)?p(\d+)', room or '')
    return (100 if m.group(1) else 0) + int(m.group(2)) if m else None


def check_stops(i, stops, rooms, where, errs):
    ok = isinstance(stops, list) and stops
    if not ok:
        errs.append(f'{i}: {where}: stops boş/liste değil')
        return False
    for k, s in enumerate(stops):
        w = f'{where}[{k}]'
        if not isinstance(s, dict) or set(s) - {'room', 'act', 'sentences'} or not s.get('room') or not s.get('act'):
            errs.append(f'{i}: {w}: {{room, act, sentences?}} olmalı')
            ok = False
            continue
        if s['room'] not in rooms:
            errs.append(f'{i}: {w}: oda "{s["room"]}" metinde yok (baslik, v…, p1…p{max([para_num(r) or 0 for r in rooms if para_num(r) and para_num(r) < 100] or [0])}, 2.…)')
            ok = False
            continue
        if s['act'] not in ACTS:
            errs.append(f'{i}: {w}: eylem "{s["act"]}" tanımsız ({sorted(ACTS)})')
        sn = s.get('sentences')
        if s['act'] in STONE_ACTS and not s['room'].split('.')[-1].startswith('v') and not sn:
            errs.append(f'{i}: {w}: {s["act"]} durağında sentences zorunlu')
        if sn is not None:
            if not isinstance(sn, list) or any(n not in rooms[s['room']] for n in sn):
                errs.append(f'{i}: {w}: cümle(ler) {sn} "{s["room"]}" odasında değil')
    return ok


def stop_key(s):
    return (s.get('room'), s.get('act'), tuple(s.get('sentences') or []))


def check_route(i, t, rt, rooms, where, errs):
    if not isinstance(rt, dict) or set(rt) - {'order', 'stops', 'run', 'traps', 'prompts'}:
        errs.append(f'{i}: {where}: {{order, stops, run, traps?, prompts?}} olmalı')
        return
    if rt.get('order') not in ('strict', 'set'):
        errs.append(f'{i}: {where}.order "strict" ya da "set" olmalı')
    if not rt.get('run'):
        errs.append(f'{i}: {where}.run yok (Yürü! geri bildirimi)')
    check_stops(i, rt.get('stops'), rooms, f'{where}.stops', errs)
    stops = rt.get('stops') or []
    stones = {n for s in stops if isinstance(s, dict) and s.get('act') in STONE_ACTS for n in s.get('sentences') or []}
    key = [stop_key(s) for s in stops if isinstance(s, dict)]
    for k, tr in enumerate(rt.get('traps') or []):
        w = f'{where}.traps[{k}]'
        keys = set(tr) - {'error', 'why', 'run'} if isinstance(tr, dict) else None
        if keys == {'stops'}:
            if check_stops(i, tr['stops'], rooms, f'{w}.stops', errs):
                alt = [stop_key(s) for s in tr['stops']]
                same = (alt == key) if rt.get('order') == 'strict' else (set(alt) == set(key))
                if same:
                    errs.append(f'{i}: {w}: tuzak rota doğru rotayla aynı')
        elif keys == {'stone'}:
            st = tr['stone']
            if not isinstance(st, dict) or set(st) != {'room', 'sentences'} or st.get('room') not in rooms \
                    or not st.get('sentences') or any(n not in rooms[st['room']] for n in st['sentences']):
                errs.append(f'{i}: {w}: stone {{room, sentences}} geçersiz (cümle o odada olmalı)')
            elif set(st['sentences']) & stones:
                errs.append(f'{i}: {w}: yanlış taş doğru taşlardan biri')
        else:
            errs.append(f'{i}: {w}: {{stops}} | {{stone}} + error, why, run? olmalı')
            continue
        _err(i, t, tr, w, errs)


def check_interaction(i, t, sents, rooms, errs, it=None, where='interaction', depth=0):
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
        bad = sorted(extra & set(ALIEN_BLOCKS))
        errs.append(f'{i}: {where}: {ty} için tanımsız anahtar {sorted(extra)}'
                    + (f' (başka oyunun bloğu {bad}; burada route)' if bad else ''))
    if ty == 'rota' and 'route' not in it:
        errs.append(f'{i}: {where}: rota türünde route bloğu yok')
    if 'route' in it:
        check_route(i, t, it['route'], rooms, f'{where}.route', errs)
    if 'shown' in it and (not isinstance(it['shown'], dict) or not it['shown'] or set(it['shown']) - SHOWN):
        errs.append(f'{i}: {where}.shown boş/nesne değil ya da tanımsız anahtar ({sorted(SHOWN)})')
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
            check_interaction(i, t, sents, rooms, errs, st, f'{where}.steps[{k}]', depth + 1)


def student_text(t):
    """Öğrenciye görünen metinler: soru, beceri, adımlar, seçenek/kart/yuva metinleri, etiketler, istemler."""
    out = [t.get('question') or '', t.get('skill') or ''] + list(t.get('steps') or [])
    for n in walk(t.get('interaction')):
        out += [n.get('label') or '', n.get('answer') or '']
        out += [x for x in n.get('slots') or [] if isinstance(x, str)]
        for k in ('options', 'items', 'rows', 'cols'):
            out += [x.get('text', '') for x in n.get(k) or [] if isinstance(x, dict)]
        out += [x.get('text', '') for x in n.get('slots') or [] if isinstance(x, dict)]
        out += list((n.get('route') or {}).get('prompts') or []) if isinstance(n.get('route'), dict) else []
    return '\n'.join(out)


def material_rooms(m, offset=0, prefix=''):
    """Oda → cümle numaraları; başlık cümle 0 (ikinci metinde 100)."""
    rooms = {prefix + 'baslik': {offset}}
    for v in m.get('visual') or []:
        if v.get('id'):
            rooms[prefix + v['id']] = {offset + v.get('n', 0)}
    for s in m.get('sentences') or []:
        rooms.setdefault(f'{prefix}p{s.get("p")}', set()).add(offset + s.get('n', 0))
    return rooms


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
            if t.get('phase') == 'meb_slot':  # L26 yuvası: içerik yok, yalnız kaynak/hak bekliyor
                if t.get('level') != MEB_LEVEL or t.get('source') != 'meb_pending' or t.get('question') or t.get('outcomes') \
                        or not (MEB_IDS[0] <= int(t.get('id', 0)) <= MEB_IDS[1]):
                    errs.append(f'{t.get("id")}: MEB yuvası boş olmalı (level {MEB_LEVEL}, id {MEB_IDS[0]}–{MEB_IDS[1]}, source meb_pending, soru/kod yok)')
                continue
            T.append(t)
    # ---- metinler
    for m in M.values():
        mid = m.get('id', '?')
        if not re.fullmatch(r'H\d{3}', str(mid)):
            errs.append(f'{mid}: metin kimliği H001 biçiminde değil')
        sents = m.get('sentences') or []
        if not 3 <= len(sents) <= 20:
            errs.append(f'{mid}: {len(sents)} cümle (3–20 olmalı)')
        if [s.get('n') for s in sents] != list(range(1, len(sents) + 1)):
            errs.append(f'{mid}: cümle numaraları 1..n değil')
        ps = [s.get('p') for s in sents]
        if not all(isinstance(x, int) for x in ps) or ps[:1] != [1] or any(b < a or b > a + 1 for a, b in zip(ps, ps[1:])):
            errs.append(f'{mid}: paragraf numaraları (p) 1’den başlayıp artmalı')
        if any(not s.get('text') for s in sents):
            errs.append(f'{mid}: boş cümle')
        if any(set(s) - {'n', 'p', 'text'} for s in sents):
            errs.append(f'{mid}: cümlede tanımsız alan (yalnız n, p, text)')
        words = sum(len(s.get('text', '').split()) for s in sents)
        if not 30 <= words <= 320:
            warns.append(f'{mid}: {words} kelime (40–300 hedef)')
        for k in ('kind', 'mode', 'title', 'theme', 'author'):
            if not m.get(k):
                errs.append(f'{mid}: {k} yok')
        if m.get('kind') and m['kind'] not in KINDS:
            errs.append(f'{mid}: tür "{m["kind"]}" listede yok')
        if m.get('mode') and m['mode'] not in MODES:
            errs.append(f'{mid}: mode "{m["mode"]}" tanımsız ({sorted(MODES)})')
        vids = [v.get('id') for v in m.get('visual') or []]
        if len(set(vids)) != len(vids):
            errs.append(f'{mid}: görsel kimliği tekrar')
        for v in m.get('visual') or []:
            if not re.fullmatch(r'v\d+', str(v.get('id'))) or v.get('n') not in {0} | {s.get('n') for s in sents} or not v.get('desc'):
                errs.append(f'{mid}: görsel {v} geçersiz (id v1…, n 0 ya da cümle numarası, desc dolu)')
        if 'events' in m:
            errs.append(f'{mid}: "events" Olay Zinciri alanı; bu oyunda yok')
        blob = json.dumps(m, ensure_ascii=False)
        if OUT_OF_SCOPE.search(blob):
            warns.append(f'{mid}: metinde kapsam dışı terim geçiyor ({OUT_OF_SCOPE.search(blob).group(0)}; öğretmen kontrolü)')
    # ---- görevler
    used_before = {}
    seen_ids, by_level = set(), {}
    route_tasks = 0
    strat_seen = set()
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
        llo, lhi = LEVEL_IDS[L]
        if not (re.fullmatch(r'\d{3}', str(i)) and lo <= int(i) <= hi):
            errs.append(f'{i}: kimlik bölüm {part} aralığında değil ({lo:03}–{hi:03})')
        elif not llo <= int(i) <= lhi:
            errs.append(f'{i}: kimlik L{L} aralığında değil ({llo:03}–{lhi:03})')
        for k in ('question', 'solution', 'skill', 'mechanic', 'phase', 'outcomes', 'components', 'material', 'routeCue',
                  'help', 'source', 'interaction', 'steps', 'evidence'):
            if not t.get(k):
                errs.append(f'{i}: {k} yok')
        for alien in ALIEN:
            if alien in t:
                errs.append(f'{i}: başka oyunun alanı "{alien}" — routeCue/meanings/strategies kullan')
        if t.get('source') != 'original':
            errs.append(f'{i}: source original değil')
        mech = t.get('mechanic')
        if mech not in MECH:
            errs.append(f'{i}: mechanic {mech}')
        phase = t.get('phase')
        outs = t.get('outcomes') or []
        for c in outs:
            if c not in ALL_CODES:
                note = {'T.O.6.23': ' (G06-03-11’in; bu oyunda kullanılmaz)', 'T.O.6.8': ' (G06-03-07’nin)',
                        'T.O.6.13': ' (G06-03-07’nin)', 'T.O.6.14': ' (G06-03-12’nin)'}.get(c, '')
                errs.append(f'{i}: kapsam dışı/yetkisiz kod {c}{note}')
            elif kind in ('full', 'combined', 'repair', 'exam') and c not in codes:
                errs.append(f'{i}: {c} bu seviyenin kodu değil {codes}')
            elif kind == 'case' and c not in CASE_CODES[L]:
                errs.append(f'{i}: {c} VAKA L{L} kodlarında yok {sorted(CASE_CODES[L])}')
        if O6 in outs and (L not in O6_LEVELS or O9 not in outs):
            errs.append(f'{i}: T.O.6.6 (ikincil) yalnız L{sorted(O6_LEVELS)} ve T.O.6.9 ile birlikte')
        comps = t.get('components') or []
        for comp in comps:
            mm = re.fullmatch(r'(T\.[OKY]\.6\.\d+)\.([a-zç])', comp)
            if not mm or mm.group(1) not in outs or mm.group(2) not in COMPONENTS.get(mm.group(1), ''):
                errs.append(f'{i}: geçersiz bileşen {comp}')
        for c in outs:
            if c in COMPONENTS and not any(x.startswith(c + '.') for x in comps):
                errs.append(f'{i}: {c} için bileşen yok')
        # derin anlam türleri ve stratejiler
        means = t.get('meanings') or []
        if not isinstance(means, list):
            errs.append(f'{i}: meanings liste değil')
            means = []
        if O9 in outs and not means:
            errs.append(f'{i}: T.O.6.9 görevinde meanings boş')
        if means and O9 not in outs:
            errs.append(f'{i}: meanings yalnız T.O.6.9 görevinde')
        for mn in means:
            if mn in O7_MEANINGS:
                errs.append(f'{i}: anlam türü "{mn}" G06-03-07 Olay Zinciri’nin (bütünden sonuç/amaç/davranış sebebi)')
            elif mn not in MEANING_INTRO:
                errs.append(f'{i}: anlam türü "{mn}" tanımsız ({sorted(MEANING_INTRO)})')
            elif L <= 23 and L < MEANING_INTRO[mn]:
                errs.append(f'{i}: "{mn}" L{MEANING_INTRO[mn]}’de açılır; L{L}’de öğretilemez/ölçülemez')
        strats = t.get('strategies') or []
        if not isinstance(strats, list):
            errs.append(f'{i}: strategies liste değil')
            strats = []
        if O3 in outs and not strats:
            errs.append(f'{i}: T.O.6.3 görevinde strategies boş')
        if strats and O3 not in outs:
            errs.append(f'{i}: strategies yalnız T.O.6.3 görevinde')
        for s in strats:
            if s not in STRAT_INTRO:
                errs.append(f'{i}: strateji/yöntem "{s}" envanterde yok' + (' (7. sınıf)' if 'gorsel' in s else '')
                            + (' (eleştiri G06-03-11)' if 'elestir' in s else ''))
            elif L <= 23 and L < STRAT_INTRO[s]:
                errs.append(f'{i}: "{s}" L{STRAT_INTRO[s]}’de açılır; L{L}’de öğretilemez/ölçülemez')
        strat_seen |= set(strats)
        # metin(ler)
        mat = M.get(t.get('material'))
        sents, paras, rooms, alltext = {}, {}, {}, ''
        P = 0
        if not mat:
            errs.append(f'{i}: metin {t.get("material")} yok')
        else:
            mn = int(mat['id'][1:]) if re.fullmatch(r'H\d{3}', str(mat['id'])) else -1
            mlo, mhi = H_RANGE[part]
            if not mlo <= mn <= mhi:
                errs.append(f'{i}: metin {mat["id"]} bölüm {part} aralığında değil (H{mlo:03}–H{mhi:03})')
            if theme and mat.get('theme') != theme:
                warns.append(f'{i}: metin {mat["id"]} teması {mat.get("theme")}, seviye teması {theme}')
            sents = {0: mat.get('title', '')}
            sents.update({s['n']: s.get('text', '') for s in mat.get('sentences', [])})
            paras = {0: 0}
            paras.update({s['n']: s.get('p') for s in mat.get('sentences', [])})
            P = len({s.get('p') for s in mat.get('sentences', [])})
            rooms = material_rooms(mat)
            alltext = ' '.join(sents.values())
            if phase in FRESH and mat['id'] in used_before and used_before[mat['id']] != i:
                errs.append(f'{i}: {phase} görevi daha önce kullanılan metni kullanıyor ({mat["id"]}, ilk {used_before[mat["id"]]})')
            used_before.setdefault(mat['id'], i)
            if O9 in outs and P < 3:
                errs.append(f'{i}: T.O.6.9 metni en az 3 paragraf olmalı ({mat["id"]}: {P})')
            if O9 in outs and sum(len(s.get('text', '').split()) for s in mat.get('sentences', [])) < 100:
                warns.append(f'{i}: T.O.6.9 metni 100 kelimeden kısa ({mat["id"]})')
        m2s = as_list(t.get('material2'))
        if len(m2s) > 1:
            warns.append(f'{i}: birden çok material2; rota odaları yalnız ilk ikinci metin için (2.)')
        for k2, m2 in enumerate(m2s):
            if m2 not in M:
                errs.append(f'{i}: ikinci metin {m2} yok')
                continue
            if phase in FRESH and m2 in used_before and used_before[m2] != i:
                errs.append(f'{i}: {phase} görevi daha önce kullanılan ikinci metni kullanıyor ({m2})')
            used_before.setdefault(m2, i)
            if k2 == 0:
                sents[100] = M[m2].get('title', '')
                paras[100] = 100
                sents.update({s['n'] + 100: s.get('text', '') for s in M[m2].get('sentences', [])})
                paras.update({s['n'] + 100: 100 + s.get('p', 0) for s in M[m2].get('sentences', [])})
                rooms.update(material_rooms(M[m2], 100, '2.'))
            alltext += ' ' + M[m2].get('title', '') + ' ' + ' '.join(s.get('text', '') for s in M[m2].get('sentences', []))
        # kanıt
        ev = t.get('evidence')
        evs = []
        if ev:
            if set(ev) - {'sentences', 'quote', 'visual'} or not ev.get('sentences') or not ev.get('quote'):
                errs.append(f'{i}: evidence {{sentences, quote, visual?}} olmalı')
            evs = ev.get('sentences', [])
            for n in evs:
                if n not in sents:
                    errs.append(f'{i}: kanıt cümlesi {n} metinde yok (0 = başlık)')
            q = ev.get('quote')
            if q and not any(q in sents.get(n, '') for n in evs):
                errs.append(f'{i}: kanıt alıntısı cümle/başlık metninde birebir yok: "{q[:50]}"')
            if 'visual' in ev and mat and ev['visual'] not in {v.get('id') for v in mat.get('visual') or []}:
                errs.append(f'{i}: evidence.visual {ev["visual"]} metnin görseli değil')
            evs = [n for n in evs if n in sents]
            if evs and O9 in outs:
                need = max(2, math.ceil(P / 2))
                got = len({paras.get(n) for n in evs if n < 100 and n > 0})
                if got < need:
                    errs.append(f'{i}: T.O.6.9 kanıtı metnin bütününe yayılmalı: {got} paragraf (en az {need}; s.39 "bütününden")')
        # etkileşim
        try:
            check_interaction(i, t, sents, rooms, errs)
        except (TypeError, KeyError, AttributeError, ValueError) as ex:
            errs.append(f'{i}: interaction kanonik biçimde değil ({type(ex).__name__}: {ex})')
        nodes = list(walk(t.get('interaction')))
        types = {n.get('type') for n in nodes}
        labels = {n.get('label') for n in nodes}
        routes = [n['route'] for n in nodes if isinstance(n.get('route'), dict)]
        route_tasks += bool(routes)
        # bileşen → zorunlu etiket
        for comp in comps:
            want = COMP_LABEL.get(comp)
            if want and want not in labels:
                errs.append(f'{i}: {comp} için "{want}" adımı yok')
        if O9 in outs and 'Anahtar' not in labels:
            errs.append(f'{i}: T.O.6.9 görevinde "Anahtar" (çıkarım) adımı yok')
        if O6 in outs and 'Yazılı mı' not in labels:
            errs.append(f'{i}: T.O.6.6 karşıtlık görevinde "Yazılı mı" adımı yok')
        if O9 in outs:
            for n in nodes:
                if n.get('label') != 'Anahtar':
                    continue
                cands = [o['text'] for o in n.get('options') or [] if isinstance(o, dict) and o.get('correct') is True]
                cands += [n['answer']] if n.get('answer') else []
                for c in cands:
                    cc = c.strip().rstrip('.!?').strip()
                    if len(cc) >= 12 and cc.lower() in alltext.lower():
                        errs.append(f'{i}: Anahtar cevabı metinde birebir yazılı ("{cc[:40]}") — çıkarım değil yüzey anlam (T.O.6.6)')
        # rota kuralları
        need_route = (set(outs) & {O4, O9} and phase != 'exam') or \
                     (phase == 'model' and codes and set(codes) & {O3, O4, O9})
        if need_route and not routes:
            errs.append(f'{i}: route (Fener Rotası) zorunlu — T.O.6.4/T.O.6.9 görevi ya da T.O.6.3/6.4/6.9 seviyesi model görevi')
        for rt in routes:
            stops = [s for s in rt.get('stops') or [] if isinstance(s, dict)]
            stone_sents = {n for s in stops if s.get('act') in STONE_ACTS for n in s.get('sentences') or []}
            if O3 in outs and len({s.get('act') for s in stops}) < 2:
                errs.append(f'{i}: T.O.6.3 rotası en az 2 farklı eylem içermeli (strateji eylemde görünür)')
            if O4 in outs:
                acts = [s.get('act') for s in stops]
                if rt.get('order') != 'strict' or 'tahmin' not in acts:
                    errs.append(f'{i}: T.O.6.4 rotası sıralı (strict) olmalı ve "tahmin" durağı içermeli')
                else:
                    k = acts.index('tahmin')
                    before, after = stops[:k], stops[k + 1:]
                    pb = [para_num(s['room']) for s in before if para_num(s.get('room'))]
                    pa = [para_num(s['room']) for s in after if para_num(s.get('room')) and para_num(s['room']) not in pb]
                    pt = para_num(stops[k].get('room'))
                    if pt:
                        pb.append(pt)
                    if not before:
                        errs.append(f'{i}: tahminden önce ipucu durağı (levha, vitray ya da bir oda) yok — T.O.6.4.a')
                    if not pa:
                        errs.append(f'{i}: tahminden sonra okunacak yeni oda yok — tahmin edilen bölüm rotada görünmüyor (T.O.6.4.b)')
                    elif pb and max(pb) >= min(pa):
                        errs.append(f'{i}: tahmin edilen bölüm tahminden önce aydınlatılmış (E_PEEK kuralı)')
                    seen_rooms = {s.get('room') for s in before} | {stops[k].get('room')}
                    lit = set().union(*[rooms.get(r, set()) for r in seen_rooms]) if seen_rooms else set()
                    bad = [n for n in evs if n not in lit]
                    if bad:
                        errs.append(f'{i}: T.O.6.4 kanıt cümlesi {bad} tahminden önce aydınlanan odalarda değil')
            if O9 in outs:
                sp = {paras.get(n) for n in stone_sents if 0 < n < 100}
                need = max(2, math.ceil(P / 2))
                if len(sp) < need:
                    errs.append(f'{i}: T.O.6.9 rotasındaki taşlar {len(sp)} paragrafa yayılıyor (en az {need}; "dar anahtar")')
                bad = [n for n in evs if n not in stone_sents]
                if bad:
                    errs.append(f'{i}: kanıt cümlesi {bad} rotadaki taşlardan değil')
        # mekanik → etkileşim
        mreq = {'fener': ('route', bool(routes)), 'vaka_raporu': ('yazma', 'yazma' in types),
                'sesli_rapor': ('kayit', 'kayit' in types), 'anahtar_dokumhanesi': ('"Anahtar" adımı', 'Anahtar' in labels),
                'kapi_araligi': ('"Tahmin" adımı', 'Tahmin' in labels), 'okuma_cantasi': ('"Materyal" adımı', 'Materyal' in labels),
                'strateji_tezgahi': ('"Strateji" adımı', 'Strateji' in labels), 'sis_pusulasi': ('"Strateji" adımı', 'Strateji' in labels),
                'okur_gunlugu': ('"Yön" ya da "Tedbir" adımı', bool(labels & {'Yön', 'Tedbir'})),
                'bilgi_haritasi': ('siniflama/eslestirme/tablo', bool(types & {'siniflama', 'eslestirme', 'tablo'}))}
        if mech in mreq and not mreq[mech][1]:
            errs.append(f'{i}: {mech} aracı {mreq[mech][0]} ister')
        # üretim, rubrik, gizlilik
        q = t.get('question') or ''
        if Y6 in outs:
            if 'yazma' not in types and 'Taslak' not in labels:
                errs.append(f'{i}: T.Y.6.6 görevi yazılı üretim içermiyor (yazma ya da "Taslak" adımı) — yalnız tanıma bu kodu alamaz')
            if phase in FRESH and 'yazma' not in types:
                errs.append(f'{i}: {phase} aşamasında T.Y.6.6 görevi yazma ister')
        if K10 in outs:
            if 'kayit' not in types and 'Konuşma planı' not in labels:
                errs.append(f'{i}: T.K.6.10 görevi sözlü üretim içermiyor (kayit ya da "Konuşma planı" adımı)')
            if phase in FRESH and 'kayit' not in types:
                errs.append(f'{i}: {phase} aşamasında T.K.6.10 görevi kayit ister')
        if types & {'yazma', 'kayit'} and not 3 <= len(t.get('rubric') or []) <= 5:
            errs.append(f'{i}: yazma/kayıt görevinde 3–5 maddelik rubric yok')
        rub = ' '.join(t.get('rubric') or [])
        if rub and RUBRIC_CONNECTIVE.search(rub):
            errs.append(f'{i}: rubrik bağlantı/olasılık ifadesini ölçüyor ("{RUBRIC_CONNECTIVE.search(rub).group(0)}") — G06-03-06')
        if set(outs) & {Y6, K10} and types & {'yazma', 'kayit'}:
            low = rub.lower()
            if 'ön bilgi' not in low or 'tahmin' not in low:
                errs.append(f'{i}: T.Y.6.6/T.K.6.10 rubriği "ön bilgi" ve "tahmin" ölçütlerini adıyla içermeli')
        if ('kayit' in types or ('yazma' in types and set(outs) & {Y6, O25})) and 'cihazda' not in q:
            errs.append(f'{i}: üretim görevinin sorusu kaydın/yazının yalnız "cihazda" kaldığını söylemeli')
        if t.get('ownLog'):
            if O25 not in outs or 'yazma' not in types:
                errs.append(f'{i}: ownLog yalnız T.O.6.25 + yazma görevinde')
        # onarım: hiçbir zaman ileri seviye değil
        for e, lv in (t.get('repair') or {}).items():
            if e not in ERRORS:
                errs.append(f'{i}: repair bilinmeyen kod {e}')
            elif not isinstance(lv, int) or lv not in TEACH_LEVELS:
                errs.append(f'{i}: repair {e}→{lv} öğretim seviyesi değil (tam/birleşik/onarım)')
            elif lv > L:
                errs.append(f'{i}: repair {e}→L{lv} görevin seviyesinden (L{L}) ileride; önceki öğretim seviyesini göster')
        for e in (t.get('feedback') or {}):
            if e not in ERRORS:
                errs.append(f'{i}: feedback bilinmeyen kod {e}')
        want_help = HELP.get(phase, 'none')
        if t.get('help') != want_help:
            errs.append(f'{i}: help {t.get("help")} (beklenen {want_help})')
        if phase in FRESH and t.get('hints'):
            warns.append(f'{i}: {phase} görevinde ipucu var ama yardım "none"')
        blob = json.dumps({k: v for k, v in t.items() if k not in ('feedback',)}, ensure_ascii=False)
        hit = OUT_OF_SCOPE.search(blob)
        if hit:
            errs.append(f'{i}: kapsam dışı içerik ({hit.group(0)})')
        st = student_text(t)
        for rx, msg in ((LISTENING, 'dinleme aracı (G06-03-19)'), (TEACH_TERMS, 'bağlantı ifadesi öğretimi (G06-03-06)')):
            hit = rx.search(st)
            if hit:
                errs.append(f'{i}: öğrenci metninde {msg}: "{hit.group(0)}"')
        if O9 in outs:
            hit = O7_WORDS.search(st)
            if hit:
                errs.append(f'{i}: T.O.6.9 görevinde G06-03-07’nin anlam türü soruluyor ("{hit.group(0)}")')
        if re.search(r'MEB sorusu|ÖDSGM|LGS', json.dumps(t, ensure_ascii=False)):
            errs.append(f'{i}: özgün görevde MEB/LGS etiketi')
    # ---- seviye toplam denetimleri
    parts = set() if partial else {LEVELS[L][3] for L in by_level if L in LEVELS}
    for L, (codes, kind, n, part, _) in LEVELS.items():
        if part not in parts:
            continue
        ts = sorted(by_level.get(L, []), key=lambda x: str(x.get('id')))
        if len(ts) != n:
            errs.append(f'L{L}: {len(ts)} görev (beklenen {n})')
        if not ts:
            continue
        ph = [t.get('phase') for t in ts]
        got = {c for t in ts for c in t.get('outcomes') or []}
        comps = {c for t in ts for c in t.get('components') or []}
        means = {m for t in ts for m in t.get('meanings') or []}
        labels_any = lambda lab: any(lab in {x.get('label') for x in walk(t.get('interaction'))} for t in ts)
        if kind == 'full' and ph != PHASES_FULL:
            errs.append(f'L{L}: aşama sırası {ph}')
        for k2 in ('case', 'exam', 'repair'):
            if kind == k2 and set(ph) != {k2}:
                errs.append(f'L{L}: {k2} aşamaları {ph}')
        if kind == 'combined':
            if not set(ph) <= set(PHASES_FULL):
                errs.append(f'L{L}: birleşik seviyede geçersiz aşama {ph}')
            for c in codes:
                cp = [t.get('phase') for t in ts if c in (t.get('outcomes') or [])]
                if not any(p in ('model', 'guided') for p in cp) or not any(p in ('independent', 'transfer') for p in cp):
                    errs.append(f'L{L}: {c} için model/rehberli ve bağımsız görev yok ({cp})')
            ref = COMBINED_REF.get(L)
            if ref and ref not in (ts[0].get('question') or ''):
                errs.append(f'L{L}: birleşik seviyenin ilk görevi {ref}’ne atıf yapmalı')
        if kind in ('full', 'combined'):
            if len({t.get('material') for t in ts}) < 3:
                errs.append(f'L{L}: 3’ten az farklı metin')
            for c in codes:
                if c not in got:
                    errs.append(f'L{L}: {c} hiç kullanılmamış')
                miss = [f'{c}.{x}' for x in COMPONENTS[c] if f'{c}.{x}' not in comps]
                if miss and kind == 'full':
                    errs.append(f'L{L}: tam seviye {c} bileşenlerini kapsamıyor: {miss}')
            if set(codes) & {O4, O9, K10, Y6} and not labels_any('Ön bilgi'):
                errs.append(f'L{L}: hiçbir görevde "Ön bilgi" adımı yok (bileşen a/b’nin açık adımı)')
        intro = {m for m, lv in MEANING_INTRO.items() if lv == L}
        if intro - means:
            errs.append(f'L{L}: bu seviyede açılan anlam türü görevlerde yok: {sorted(intro - means)}')
        if kind == 'case':
            if len(got) < CASE_MIN_CODES[L]:
                errs.append(f'L{L}: vaka yalnız {len(got)} kod karıştırıyor (en az {CASE_MIN_CODES[L]})')
            for c, ty in CASE_REQUIRE.get(L, []):
                hit = [t for t in ts if c in (t.get('outcomes') or [])]
                if not hit or (ty and not any(ty in {x.get('type') for x in walk(t.get('interaction'))} for t in hit)):
                    errs.append(f'L{L}: vaka {c}' + (f' ({ty})' if ty else '') + ' içermeli')
            for g in CASE_MEANING_GROUPS.get(L, []):
                if not g & means:
                    errs.append(f'L{L}: vaka temanın anlam türünü kapsamıyor: {sorted(g)}')
            if L in CASE_MIN_MEANINGS and len(means) < CASE_MIN_MEANINGS[L]:
                errs.append(f'L{L}: vaka en az {CASE_MIN_MEANINGS[L]} farklı anlam türü karıştırmalı ({sorted(means)})')
        if kind == 'exam':
            if set(PRIMARY) - got:
                errs.append(f'L{L}: sınav yedi birincil kodun hepsini ölçmeli (eksik {sorted(set(PRIMARY) - got)})')
            ty_all = {x.get('type') for t in ts for x in walk(t.get('interaction'))}
            if 'yazma' not in ty_all or 'kayit' not in ty_all:
                errs.append(f'L{L}: sınavda en az bir yazma ve bir kayıt görevi olmalı')
            if len(means) < 3:
                errs.append(f'L{L}: sınav en az 3 derin anlam türü ölçmeli ({sorted(means)})')
    if partial:
        print('UYARI --partial: seviye sayısı/aşama sırası/bileşen ve vaka kapsamı/rota oranı denetlenmedi; bölüm kabulü için --partial olmadan çalıştır')
    if T and route_tasks < len(T) / 2:
        (warns if partial else errs).append(f'Fener Rotası (route) taşıyan görev {route_tasks}/{len(T)} (en az yarısı olmalı)')
    if not partial and {LEVELS[L][3] for L in LEVELS} <= parts and STRATS_G6 - strat_seen:
        errs.append(f'6. sınıf bilişsel stratejileri görevlerde yok: {sorted(STRATS_G6 - strat_seen)} (s.38)')
    for w in warns:
        print('UYARI', w)
    for e in errs:
        print('HATA ', e)
    print(f'{len(M)} metin, {len(T)} görev, {route_tasks} rotalı görev, {len(errs)} hata, {len(warns)} uyarı')
    return 1 if errs else 0


if __name__ == '__main__':
    sys.stdout.reconfigure(encoding='utf-8')
    sys.exit(main(sys.argv[1:]))
