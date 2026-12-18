"""İki Anlamlı Dünya görev dosyalarını SPEC.md'ye göre denetler.

Kullanım: python validate.py part-A.json [part-B.json ...]   (ya da tasks.json)
         python validate.py --partial taslak.json   (yazım sırasında: seviye toplam denetimleri atlanır)
Çıkış kodu 0 = hata yok. Bölüm kabulü yalnız --partial OLMADAN 0 hatayla.
"""
import json
import re
import sys

O19, O20, O5 = 'T.O.6.19', 'T.O.6.20', 'T.O.6.5'
PRIMARY = [O19, O20]
LEVELS = {  # L: (kodlar, tür, görev sayısı, bölüm, tema)
    1: ([O20], 'full', 6, 'A', 1), 2: ([O20], 'full', 6, 'A', 1), 3: ([O20], 'full', 6, 'A', 1),
    4: ([O20], 'full', 6, 'A', 1), 5: ([O19], 'full', 6, 'A', 1), 6: ([O19], 'full', 6, 'A', 1),
    7: ([O19], 'full', 6, 'A', 1), 8: ([O19], 'full', 6, 'A', 1),
    9: ([O19, O20], 'full', 6, 'B', 1), 10: (None, 'case', 5, 'B', 1),
    11: ([O20], 'full', 6, 'B', 2), 12: (None, 'case', 5, 'B', 2),
    13: ([O20], 'full', 6, 'B', 3),
    14: ([O20], 'full', 6, 'B', 4), 15: (None, 'case', 5, 'B', 4),
    16: ([O20], 'full', 6, 'C', 5), 17: ([O20, O5], 'combined', 6, 'C', 5), 18: (None, 'case', 5, 'C', 5),
    19: ([O20], 'full', 6, 'C', 6), 20: (None, 'case', 5, 'C', 6),
    21: ([O19, O20, O5], 'repair', 6, 'C', None), 22: ([O19, O20], 'exam', 10, 'C', None),
}
LEVEL_IDS, _n = {}, 1
for _L in sorted(LEVELS):
    LEVEL_IDS[_L] = (_n, _n + LEVELS[_L][2] - 1)
    _n += LEVELS[_L][2]
MEB_LEVEL, MEB_IDS = 23, (132, 146)
TEACH_LEVELS = {L for L, v in LEVELS.items() if v[1] in ('full', 'combined', 'repair')}
COMPONENTS = {O19: 'ab', O20: 'ab', O5: 'a'}
LEVEL_COMPS = {9: {O19: 'ab', O20: 'b'}, 17: {O20: 'ab', O5: 'a'}}  # yoksa kodların bütün bileşenleri
ALL_CODES = set(COMPONENTS)
CASE_CODES = {L: {O19, O20} for L in (10, 12, 15, 18, 20)}
CASE_MIN_FIGURES = {10: 4}
CASE_MIN_SENSES = {10: 2, 12: 2, 15: 2, 18: 2, 20: 2}
CASE_NEED_SENSE = {12: 'mecaz', 15: 'mecaz', 18: 'terim', 20: 'mecaz'}
O5_LEVELS = {17, 21}
COMBINED_REF = {17: 'Kelime Dedektifi'}
ID_RANGE = {'A': (1, 48), 'B': (49, 87), 'C': (88, 131)}
D_RANGE = {'A': (1, 49), 'B': (50, 99), 'C': (100, 149)}
SENSE_INTRO = {'gercek': 1, 'mecaz': 1, 'terim': 3}
FIG_INTRO = {'kisilestirme': 5, 'konusturma': 5, 'benzetme': 6, 'abartma': 7, 'karsitlik': 8}
FIG_LEVEL = {5: {'kisilestirme', 'konusturma'}, 6: {'benzetme'}, 7: {'abartma'}, 8: {'karsitlik'}}
FIELDS = {'fen bilimleri', 'matematik', 'müzik', 'spor', 'bilişim', 'tiyatro', 'coğrafya', 'sağlık', 'resim',
          'denizcilik', 'tarım', 'askerlik'}
EFFECTS = {'somutlastirir', 'duygu_guclendirir', 'vurgular', 'canlilik_katar', 'karsilastirir', 'merak_uyandirir', 'mizah_katar'}
# sanat → (metinde birebir öğeler, açıklama öğeleri, isteğe bağlı metin öğeleri)
FIG_PARTS = {'benzetme': ({'benzetilen', 'benzeyen'}, {'yon'}, {'edat'}),
             'karsitlik': ({'kutup1', 'kutup2'}, set(), set()),
             'kisilestirme': ({'varlik', 'insani'}, set(), set()),
             'konusturma': ({'varlik', 'soz'}, set(), set()),
             'abartma': ({'abarti'}, {'gercekte'}, set())}
CONNECTIVES = {'ama', 'fakat', 'ancak', 'lakin', 'oysa', 'oysaki', 'hâlbuki', 'halbuki', 'ise', 'rağmen', 'aksine',
               'yoksa', 'aslında', 'meğer', 'tam tersine', 've', 'de', 'da'}
ERRORS = {'E_LITERAL': 1, 'E_OVERFIG': 1, 'E_WORDONLY': 1, 'E_CLUE': 1, 'E_THEME': 1, 'E_TARGET': 2, 'E_BRIDGE': 2,
          'E_ASSUME': 2, 'E_TERM': 3, 'E_FIELD': 3, 'E_SENSE': 4, 'E_PERSON': 5, 'E_SPEAK': 5, 'E_SIMILE': 6,
          'E_GIBI': 6, 'E_HYPER': 7, 'E_ANTONYM': 8, 'E_FIGURE': 9, 'E_EFFECT': 9, 'E_ONLYONE': 9, 'E_NEWWORD': 17}
PHASES_FULL = ['model', 'guided', 'guided_faded', 'diagnostic', 'independent', 'transfer']
FRESH = {'independent', 'transfer', 'case', 'exam'}
HELP = {'model': 'full', 'guided': 'full', 'guided_faded': 'on_request', 'diagnostic': 'on_request', 'repair': 'on_request'}
MECH = {'cift_perde', 'baglam_ipi', 'anlam_koprusu', 'terim_adalari', 'sozluk_rafi', 'tema_hasadi', 'sanat_kuklalari',
        'etki_terazisi', 'iki_anlam_defteri'}
KINDS = {'mâni', 'ninni', 'tekerleme', 'türkü', 'masal', 'fabl', 'hikâye', 'anı', 'mektup', 'günlük', 'gezi yazısı',
         'haber', 'bilgi metni', 'deney günlüğü', 'biyografi', 'konuşma metni', 'afiş', 'diyalog', 'şiir',
         'tiyatro metni', 'söyleşi', 'sözlük maddesi', 'cümle kartları'}
MODES = {'öyküleyici', 'bilgilendirici', 'şiir', 'işlevsel'}
ALIEN = ('audioCue', 'broadcast', 'swapCue', 'functions', 'dys', 'chainCue', 'relations', 'routeCue', 'meanings',
         'strategies', 'ownLog')
ALIEN_BLOCKS = ('pin', 'mark', 'hook', 'link', 'swap', 'route')
# Kapsam dışı (5. sınıf söz varlığı, yan anlam, programda olmayan sanatlar/Osmanlıca adlar, başka oyunların konuları)
OUT_OF_SCOPE = re.compile(
    r'eş anlam|yakın anlam|zıt anlam|karşıt anlam|eş sesli|sesteş|anlamdaş|\bdeyim|atasöz|kalıp söz|ikileme|pekiştirme|'
    r'yan anlam|çok anlamlı|istiare|eğretileme|teşbih|teşhis|intak|tezat|mübalağa|kinaye|tariz|tevriye|cinas|tecahül|'
    r'hüsn-i talil|telmih|irsal-i mesel|\bnida\b|istifham|tekrir|aliterasyon|asonans|ad aktarması|mecaz-ı mürsel|dolaylama|\bironi|'
    r'ikna teknik|neden-sonuç|sebep-sonuç|anahtar kelime|ana fikir|ana duygu|yardımcı düşünce|özet(ini|i)? (çıkar|yaz)|'
    r'hikâye unsur|olay örgüsü|bakış açısı|düşünceyi geliştirme|paragraf türü|\bmısra|dörtlük|hece ölçüsü|\buyak|redif|'
    r'sınıflandır|ölçüt(e|ü)? göre grupla|yazım kural|noktalama|akıcı okuma|\böznel\b|\bnesnel\b|eleştir|olumlu yargı|'
    r'olumsuz yargı|yapım eki|çekim eki|ses olay', re.I)
# Üretim talimatı (G06-03-03/04) — öğrenci metninde hata
PRODUCTION = re.compile(
    r'cümle kur|(mecaz|terim|gerçek) anlam(lı|ıyla|ında) (bir )?(cümle|metin|söz) (yaz|oluştur|söyle)|benzetme (yap|kur|yaz|oluştur)|'
    r'kişileştir(erek|en bir)|sanat(ı|ını|ları|larını)? kullanarak|açık ifadeye (çevir|dönüştür)|örtük ifade|kendi benzetme', re.I)
LISTENING = re.compile(r'\bdinle(?!n)|\bdinleyici|\byayın(ı|da|a|ın)?\b|\bradyo|\bfrekans|\bspiker|\banons|\bpin\b|📌', re.I)
OTHER_TOOLS = re.compile(r'\bfener|\bkonak|\bvagon|\bçip\b|iz taşı|\bmercek|\bkanca', re.I)
TEACH_TERMS = re.compile(r'bağlaç|bağlantı ifade|bağlantı sözcü|olasılık ifade|kesinlik ifade|şart ifade|zıtlık ifade', re.I)
SANKI = re.compile(r'\bsanki\b', re.I)
RUBRIC_BAD = re.compile(r'deyim|atasöz|(kendi|öğrencinin) (cümle|yazı)\w* .*(mecaz|sanat|benzetme)|sanat(ı)? kullan|mecaz kullan|yazım|noktalama', re.I)
# Sık deyim kalıpları: hedef sözcük bunların içinde olamaz (G06-03-04/05). Liste kapsayıcı değildir; öğretmen kontrolü sürer.
DEYIM_GUARD = re.compile(
    r'kalbi(ni)? kır|gönlü(nü)? kır|gözden düş|göz(ü|ünü) yum|kulak (ver|as|kabart)|ağzı kulaklarında|burnu havada|'
    r'eli açık|eli sıkı|içi içine sığma|dili tutul|kulağına küpe|başı göğe|ayakları yere bas|yüreği ağzına|ödü kop|'
    r'gözü tut|göz(ünü)? dik|taş kesil|buz kesil|etekleri zil|dört gözle|ipe un|pabucu dama|aklı(na)? es|yüzü kızar|'
    r'ağır bas|ateş püskür|diken üstünde|kılı kıpırdama|parmak ısır|dilinde tüy|gözü kara|eli kulağında|kanı kayna|'
    r'gözüne gir|dili uzun|başı(nı)? dinle|içi rahatla|yüreği yan|soğuk terle|ateşe at|ağzı sıkı|kulak misafiri|el ele ver', re.I)
# Yan anlam kalıpları (programda yok; tartışmalı sınıflama) — hedef olamaz
YAN_ANLAM = re.compile(r'masa(nın)? ayağı|sandalye(nin)? ayağı|dağ(ın)? eteği|kapı(nın)? kolu|şişe(nin)? ağzı|'
                       r'iğne(nin)? (deliği|gözü)|saat(in)? kolu|yolun ağzı|ırmağın ağzı|sayfa(nın)? başı|dağ(ın)? başı|'
                       r'tencere(nin)? kulpu|bardak (kulpu|ağzı)|çaydanlık ağzı|ayakkabı(nın)? (dili|burnu)', re.I)
FAMOUS = re.compile(r'Atatürk|Mustafa Kemal|Yunus Emre|Mevlana|Mevlânâ|Nasreddin|Fatih Sultan|Mimar Sinan|Kaşgarlı|'
                    r'Dede Korkut|Aziz Sancar|Barış Manço|Âşık Veysel|Aşık Veysel|Mehmet Akif', re.I)
NUMBER = re.compile(r'\b\d{3,}\b')


# ---- Etkileşim: SPEC.md §6 kanonik biçimi (Radyo biçimi; pin→stage) ----------------------------------------
ITYPES = {'secim', 'coklu_secim', 'sahne', 'siniflama', 'eslestirme', 'siralama', 'tablo', 'yazma', 'adimli'}
ALLOWED = {
    'secim': {'options'}, 'coklu_secim': {'options'}, 'sahne': set(),
    'siniflama': {'items', 'slots', 'key', 'traps'}, 'eslestirme': {'items', 'slots', 'key', 'traps'},
    'siralama': {'items', 'key', 'traps'}, 'tablo': {'rows', 'cols', 'key', 'traps'},
    'yazma': {'slots', 'answer', 'traps'}, 'adimli': {'steps'},
}
COMMON = {'type', 'stage', 'shown', 'label'}
SHOWN = {'solutions', 'items', 'cards'}
SCENE_KEYS = {'sentence', 'target', 'sense', 'clues', 'bridge', 'field', 'fieldSense', 'figures', 'parts', 'effect'}
TRAP_KINDS = {'sense', 'clue', 'bridge', 'field', 'figure', 'part', 'effect', 'target'}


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


def is_sub(sents, ref):
    """{sentence, text} birebir alt dizge mi?"""
    return isinstance(ref, dict) and set(ref) == {'sentence', 'text'} and isinstance(ref.get('text'), str) \
        and ref['text'] and ref.get('sentence') in sents and ref['text'] in sents[ref['sentence']]


def check_scene(i, sc, sents, paras, where, errs):
    if not isinstance(sc, dict) or set(sc) - SCENE_KEYS:
        errs.append(f'{i}: {where}: sahne {sorted(SCENE_KEYS)} dışında anahtar taşıyor')
        return
    n, tg = sc.get('sentence'), sc.get('target')
    if n not in sents or not isinstance(tg, str) or not tg or tg not in sents[n]:
        errs.append(f'{i}: {where}: hedef "{tg}" cümle {n} içinde birebir yok')
        return
    sense, figs = sc.get('sense'), sc.get('figures')
    if sense is None and not figs:
        errs.append(f'{i}: {where}: sahne ya sense ya figures taşımalı')
    if sense is not None:
        if sense not in SENSE_INTRO:
            errs.append(f'{i}: {where}: sense "{sense}" tanımsız ({sorted(SENSE_INTRO)})')
        if re.search(r'\s', tg):
            errs.append(f'{i}: {where}: anlam türü hedefi tek sözcük olmalı ("{tg}"); kelime grubu/deyim hedef olamaz')
        for rx, msg in ((DEYIM_GUARD, 'deyim kalıbı içinde (G06-03-04/05)'), (YAN_ANLAM, 'yan anlam kalıbı (programda yok)')):
            for m in rx.finditer(sents[n]):
                if m.start() <= sents[n].find(tg) < m.end() or tg.lower() in m.group(0).lower():
                    errs.append(f'{i}: {where}: hedef "{tg}" {msg}: "{m.group(0)}"')
        clues = sc.get('clues')
        if not isinstance(clues, list) or not clues:
            errs.append(f'{i}: {where}: bağlam ipi (clues) yok — karar ipucuna dayanmalı')
        if sense == 'mecaz':
            br = sc.get('bridge')
            if not isinstance(br, dict) or set(br) != {'literal', 'shared'} or not all(br.values()):
                errs.append(f'{i}: {where}: mecaz sahnesinde bridge {{literal, shared}} zorunlu (T.O.6.20.b anlam ilişkisi)')
        elif 'bridge' in sc:
            errs.append(f'{i}: {where}: bridge yalnız mecaz sahnesinde')
        if sense == 'terim':
            if sc.get('field') not in FIELDS or not sc.get('fieldSense'):
                errs.append(f'{i}: {where}: terim sahnesinde field (listeden) + fieldSense zorunlu'
                            + (' (dil bilgisi alanı yok — G06-03-16)' if 'dil' in str(sc.get('field')) else ''))
        elif 'field' in sc or 'fieldSense' in sc:
            errs.append(f'{i}: {where}: field/fieldSense yalnız terim sahnesinde')
    for k, c in enumerate(sc.get('clues') or []):
        if not is_sub(sents, c):
            errs.append(f'{i}: {where}.clues[{k}]: {{sentence, text}} birebir alt dizge olmalı')
        elif c['text'] == tg:
            errs.append(f'{i}: {where}.clues[{k}]: ip hedefin kendisi olamaz')
        elif abs(c['sentence'] - n) > 1 and paras.get(c['sentence']) != paras.get(n):
            errs.append(f'{i}: {where}.clues[{k}]: ip hedefle aynı paragrafta ya da bitişik cümlede olmalı')
    if figs is not None:
        if not isinstance(figs, list) or not figs or any(f not in FIG_INTRO for f in figs):
            errs.append(f'{i}: {where}: figures {figs} geçersiz ({sorted(FIG_INTRO)})')
            return
        if 'konusturma' in figs and 'kisilestirme' not in figs:
            errs.append(f'{i}: {where}: konuşturma her zaman kişileştirmeyi de içerir (SPEC §2.1) — figures\'a kisilestirme ekle')
        parts = sc.get('parts') if isinstance(sc.get('parts'), dict) else {}
        need_sub, need_txt, opt_sub = set(), set(), set()
        for f in figs:
            a, b, c = FIG_PARTS[f]
            need_sub |= a; need_txt |= b; opt_sub |= c
        for k in sorted(need_sub | opt_sub):
            if k in parts and (not isinstance(parts[k], str) or parts[k] not in sents[n]):
                errs.append(f'{i}: {where}.parts.{k} "{parts.get(k)}" cümle {n} içinde birebir yok')
        for k in sorted(need_sub | need_txt):
            if not parts.get(k):
                errs.append(f'{i}: {where}: {"/".join(figs)} için parts.{k} zorunlu')
        extra = set(parts) - need_sub - need_txt - opt_sub
        if extra:
            errs.append(f'{i}: {where}.parts: bu sanatlara ait olmayan öğe {sorted(extra)}')
        if 'benzetme' in figs and parts.get('benzetilen') and parts.get('benzetilen') == parts.get('benzeyen'):
            errs.append(f'{i}: {where}: benzetilen ve benzeyen aynı olamaz')
        if str(parts.get('edat', '')).strip().lower() == 'sanki':
            errs.append(f'{i}: {where}: "sanki" benzetme edatı olarak kullanılmaz (G06-03-06 olasılık ifadesi)')
        if 'karsitlik' in figs:
            k1, k2 = str(parts.get('kutup1', '')).strip().lower(), str(parts.get('kutup2', '')).strip().lower()
            if k1 and k1 == k2:
                errs.append(f'{i}: {where}: karşıtlığın iki kutbu aynı olamaz')
            if k1 in CONNECTIVES or k2 in CONNECTIVES:
                errs.append(f'{i}: {where}: karşıtlık kutbu bağlantı ifadesi olamaz (zıtlık ifadesi G06-03-06)')
        ef = sc.get('effect')
        if not isinstance(ef, dict) or set(ef) != {'card', 'text'} or ef.get('card') not in EFFECTS or not ef.get('text'):
            errs.append(f'{i}: {where}: sanat sahnesinde effect {{card ∈ {sorted(EFFECTS)}, text}} zorunlu (T.O.6.19.b)')
    elif 'parts' in sc or 'effect' in sc:
        errs.append(f'{i}: {where}: parts/effect yalnız sanat sahnesinde')


def check_stage(i, t, st, sents, paras, where, errs):
    if not isinstance(st, dict) or set(st) - {'scenes', 'play', 'traps', 'prompts'}:
        errs.append(f'{i}: {where}: {{scenes, play, traps?, prompts?}} olmalı')
        return
    if not st.get('play'):
        errs.append(f'{i}: {where}.play yok (perde açılınca ne görünür)')
    scenes = st.get('scenes')
    if not isinstance(scenes, list) or not scenes:
        errs.append(f'{i}: {where}.scenes boş')
        return
    for k, sc in enumerate(scenes):
        check_scene(i, sc, sents, paras, f'{where}.scenes[{k}]', errs)
    traps = st.get('traps') or []
    if t.get('phase') != 'model' and not traps:
        errs.append(f'{i}: {where}: model dışındaki aşamada en az bir sahne tuzağı olmalı')
    for k, tr in enumerate(traps):
        w = f'{where}.traps[{k}]'
        if not isinstance(tr, dict):
            errs.append(f'{i}: {w}: nesne değil')
            continue
        kinds = set(tr) & TRAP_KINDS
        if len(kinds) != 1 or set(tr) - TRAP_KINDS - {'scene', 'error', 'why', 'play'}:
            errs.append(f'{i}: {w}: tek bir alternatif ({sorted(TRAP_KINDS)}) + scene, error, why, play? olmalı')
            continue
        kind = kinds.pop()
        if kind == 'target':
            ref = tr['target']
            if 'scene' in tr:
                errs.append(f'{i}: {w}: target tuzağı scene taşımaz')
            if not is_sub(sents, ref):
                errs.append(f'{i}: {w}: target {{sentence, text}} birebir alt dizge olmalı')
            elif any(isinstance(s, dict) and s.get('sentence') == ref['sentence'] and s.get('target') == ref['text'] for s in scenes):
                errs.append(f'{i}: {w}: yanlış hedef doğru hedeflerden biri')
            _err(i, t, tr, w, errs)
            continue
        si = tr.get('scene')
        if not isinstance(si, int) or not 0 <= si < len(scenes) or not isinstance(scenes[si], dict):
            errs.append(f'{i}: {w}: scene dizini geçersiz')
            continue
        sc, v = scenes[si], tr[kind]
        same = False
        if kind == 'sense':
            if sc.get('sense') is None or v not in SENSE_INTRO:
                errs.append(f'{i}: {w}: sense tuzağı anlam türü sahnesinde ve geçerli değerle olmalı')
            same = v == sc.get('sense')
        elif kind == 'clue':
            if not is_sub(sents, v):
                errs.append(f'{i}: {w}: clue {{sentence, text}} birebir alt dizge olmalı')
            same = isinstance(v, dict) and any(isinstance(c, dict) and c.get('text') == v.get('text') and c.get('sentence') == v.get('sentence')
                                               for c in sc.get('clues') or [])
        elif kind == 'bridge':
            same = not isinstance(v, str) or not v or (isinstance(sc.get('bridge'), dict) and v == sc['bridge'].get('shared'))
        elif kind == 'field':
            if v not in FIELDS:
                errs.append(f'{i}: {w}: field "{v}" alan listesinde yok')
            same = v == sc.get('field')
        elif kind == 'figure':
            if v not in FIG_INTRO:
                errs.append(f'{i}: {w}: figure "{v}" tanımsız')
            same = v in (sc.get('figures') or [])
            if v == 'kisilestirme' and 'konusturma' in (sc.get('figures') or []):
                same = True
        elif kind == 'part':
            ok = isinstance(v, dict) and set(v) == {'name', 'text'}
            if not ok:
                errs.append(f'{i}: {w}: part {{name, text}} olmalı')
            same = ok and (sc.get('parts') or {}).get(v['name']) == v['text']
        elif kind == 'effect':
            if v not in EFFECTS:
                errs.append(f'{i}: {w}: effect "{v}" kart listesinde yok')
            same = v == (sc.get('effect') or {}).get('card')
        if same:
            errs.append(f'{i}: {w}: tuzak doğru cevapla aynı')
        _err(i, t, tr, w, errs)


def check_interaction(i, t, sents, paras, errs, it=None, where='interaction', depth=0):
    it = t.get('interaction') if it is None else it
    if not isinstance(it, dict):
        errs.append(f'{i}: {where} nesne değil')
        return
    ty = it.get('type')
    if ty not in ITYPES or (ty == 'adimli' and depth):
        errs.append(f'{i}: {where}: geçersiz type {ty}' + (' (kayit yok: konuşma kodu yok)' if ty == 'kayit' else ''))
        return
    extra = set(it) - COMMON - ALLOWED[ty]
    if extra:
        bad = sorted(extra & set(ALIEN_BLOCKS))
        errs.append(f'{i}: {where}: {ty} için tanımsız anahtar {sorted(extra)}'
                    + (f' (başka oyunun bloğu {bad}; burada stage)' if bad else ''))
    if ty == 'sahne' and 'stage' not in it:
        errs.append(f'{i}: {where}: sahne türünde stage bloğu yok')
    if 'stage' in it:
        check_stage(i, t, it['stage'], sents, paras, f'{where}.stage', errs)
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
            check_interaction(i, t, sents, paras, errs, st, f'{where}.steps[{k}]', depth + 1)


def student_text(t):
    """Öğrenciye görünen metinler: soru, beceri, adımlar, seçenek/kart/yuva metinleri, etiketler, istemler."""
    out = [t.get('question') or '', t.get('skill') or ''] + list(t.get('steps') or [])
    for n in walk(t.get('interaction')):
        out += [n.get('label') or '', n.get('answer') or '']
        out += [x for x in n.get('slots') or [] if isinstance(x, str)]
        for k in ('options', 'items', 'rows', 'cols'):
            out += [x.get('text', '') for x in n.get(k) or [] if isinstance(x, dict)]
        out += [x.get('text', '') for x in n.get('slots') or [] if isinstance(x, dict)]
        st = n.get('stage')
        if isinstance(st, dict):
            out += [x for x in st.get('prompts') or [] if isinstance(x, str)]
    return '\n'.join(out)


def strip_why(x):
    """feedback/why (düzeltici açıklamalar) dışındaki her şey: kapsam dışı terim denetimi için."""
    if isinstance(x, dict):
        return {k: strip_why(v) for k, v in x.items() if k not in ('why', 'feedback')}
    if isinstance(x, list):
        return [strip_why(v) for v in x]
    return x


def stages_of(t):
    return [n['stage'] for n in walk(t.get('interaction')) if isinstance(n.get('stage'), dict)]


def scenes_of(t):
    return [sc for st in stages_of(t) for sc in st.get('scenes') or [] if isinstance(sc, dict)]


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
            if t.get('phase') == 'meb_slot':  # L23 yuvası: içerik yok, yalnız kaynak/hak bekliyor
                if t.get('level') != MEB_LEVEL or t.get('source') != 'meb_pending' or t.get('question') or t.get('outcomes') \
                        or not (MEB_IDS[0] <= int(t.get('id', 0)) <= MEB_IDS[1]):
                    errs.append(f'{t.get("id")}: MEB yuvası boş olmalı (level {MEB_LEVEL}, id {MEB_IDS[0]}–{MEB_IDS[1]}, source meb_pending, soru/kod yok)')
                continue
            T.append(t)
    # ---- metinler
    for m in M.values():
        mid = m.get('id', '?')
        if not re.fullmatch(r'D\d{3}', str(mid)):
            errs.append(f'{mid}: metin kimliği D001 biçiminde değil')
        sents = m.get('sentences') or []
        if not 2 <= len(sents) <= 16:
            errs.append(f'{mid}: {len(sents)} cümle (2–16 olmalı)')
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
        if not 10 <= words <= 240:
            errs.append(f'{mid}: {words} kelime (10–240 olmalı)')
        elif not 15 <= words <= 220:
            warns.append(f'{mid}: {words} kelime (15–220 hedef)')
        for k in ('kind', 'mode', 'title', 'theme', 'author'):
            if not m.get(k):
                errs.append(f'{mid}: {k} yok')
        if not isinstance(m.get('fiction'), bool):
            errs.append(f'{mid}: fiction true/false olmalı (olgu koruması)')
        if m.get('kind') and m['kind'] not in KINDS:
            errs.append(f'{mid}: tür "{m["kind"]}" listede yok')
        if m.get('mode') and m['mode'] not in MODES:
            errs.append(f'{mid}: mode "{m["mode"]}" tanımsız ({sorted(MODES)})')
        if set(m) - {'id', 'kind', 'mode', 'title', 'theme', 'author', 'fiction', 'facts', 'sentences', 'entry'}:
            errs.append(f'{mid}: tanımsız alan {sorted(set(m) - {"id", "kind", "mode", "title", "theme", "author", "fiction", "facts", "sentences", "entry"})}'
                        + (' ("events"/"visual" başka oyunların)' if {'events', 'visual'} & set(m) else ''))
        facts = m.get('facts') or []
        if not isinstance(facts, list) or any(not isinstance(f, dict) or set(f) != {'claim', 'basis'} or not all(f.values()) for f in facts):
            errs.append(f'{mid}: facts [{{claim, basis}}] olmalı')
            facts = []
        if m.get('fiction') is False and not facts:
            errs.append(f'{mid}: gerçek dünya bilgisi veren metinde (fiction false) facts boş olamaz')
        text = ' '.join([m.get('title', '')] + [s.get('text', '') for s in sents])
        for num in set(NUMBER.findall(text)):
            if not any(num in f['claim'] for f in facts):
                errs.append(f'{mid}: metindeki sayı/yıl {num} bir facts.claim içinde doğrulanmamış')
        if FAMOUS.search(text):
            warns.append(f'{mid}: gerçek kişi adı ({FAMOUS.search(text).group(0)}) — alıntı yok, olgu öğretmen kontrolünde')
        if m.get('kind') == 'sözlük maddesi':
            en = m.get('entry')
            if not isinstance(en, dict) or set(en) - {'word', 'senses', 'fields'} or not en.get('word') or not isinstance(en.get('senses'), dict):
                errs.append(f'{mid}: sözlük maddesi entry {{word, senses, fields?}} ister')
            else:
                if set(en['senses']) != {str(s.get('n')) for s in sents} or any(v not in SENSE_INTRO for v in en['senses'].values()):
                    errs.append(f'{mid}: entry.senses her numaralı anlamı (cümle) gercek/mecaz/terim ile etiketlemeli')
                for k2, v in en['senses'].items():
                    if v == 'terim' and (en.get('fields') or {}).get(k2) not in FIELDS:
                        errs.append(f'{mid}: terim anlamı {k2} için entry.fields alan listesinden olmalı')
            if 'özgün' not in str(m.get('author', '')):
                errs.append(f'{mid}: sözlük maddesinin author alanı "özgün" demeli (TDK/başka sözlük kopyası değil)')
        elif 'entry' in m:
            errs.append(f'{mid}: entry yalnız sözlük maddesinde')
        hit = OUT_OF_SCOPE.search(text)
        if hit:
            warns.append(f'{mid}: metinde kapsam dışı terim geçiyor ({hit.group(0)}; öğretmen kontrolü)')
    # ---- görevler
    used_before = {}
    seen_ids, by_level = set(), {}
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
        for k in ('question', 'solution', 'skill', 'mechanic', 'phase', 'outcomes', 'components', 'material', 'stageCue',
                  'help', 'source', 'interaction', 'steps', 'evidence'):
            if not t.get(k):
                errs.append(f'{i}: {k} yok')
        for alien in ALIEN:
            if alien in t:
                errs.append(f'{i}: başka oyunun alanı "{alien}" — stageCue/senses/figures kullan')
        if t.get('source') != 'original':
            errs.append(f'{i}: source original değil')
        mech = t.get('mechanic')
        if mech not in MECH:
            errs.append(f'{i}: mechanic {mech}')
        phase = t.get('phase')
        outs = t.get('outcomes') or []
        for c in outs:
            if c not in ALL_CODES:
                note = {'T.O.6.8': ' (G06-03-07’nin; bu oyunda kullanılmaz)', 'T.K.6.21': ' (G06-03-04’ün)', 'T.Y.6.16': ' (G06-03-04’ün)',
                        'T.Y.6.15': ' (G06-03-03’ün)', 'T.K.6.20': ' (G06-03-05’in)', 'T.D.6.16': ' (G06-03-19’un)',
                        'T.D.6.17': ' (G06-03-19’un)', 'T.O.6.15': ' (G06-03-09’un)', 'T.O.6.18': ' (G06-03-12’nin)'}.get(c, '')
                errs.append(f'{i}: kapsam dışı/yetkisiz kod {c}{note}')
            elif kind in ('full', 'combined', 'repair', 'exam') and c not in codes:
                errs.append(f'{i}: {c} bu seviyenin kodu değil {codes}')
            elif kind == 'case' and c not in CASE_CODES[L]:
                errs.append(f'{i}: {c} VAKA L{L} kodlarında yok {sorted(CASE_CODES[L])}')
        if O5 in outs and (L not in O5_LEVELS or O20 not in outs):
            errs.append(f'{i}: T.O.6.5 (ikincil) yalnız L{sorted(O5_LEVELS)} ve T.O.6.20 ile birlikte')
        comps = t.get('components') or []
        for comp in comps:
            mm = re.fullmatch(r'(T\.[OKY]\.6\.\d+)\.([a-zç])', comp)
            if not mm or mm.group(1) not in outs or mm.group(2) not in COMPONENTS.get(mm.group(1), ''):
                errs.append(f'{i}: geçersiz bileşen {comp}' + (' (T.O.6.5 b/c G06-03-01’in)' if comp.startswith(O5 + '.') else ''))
        for c in outs:
            if c in COMPONENTS and not any(x.startswith(c + '.') for x in comps):
                errs.append(f'{i}: {c} için bileşen yok')
        # anlam türleri ve sanatlar
        senses, figs = t.get('senses') or [], t.get('figures') or []
        if not isinstance(senses, list) or not isinstance(figs, list):
            errs.append(f'{i}: senses/figures liste olmalı')
            senses, figs = [], []
        if O20 in outs and not senses:
            errs.append(f'{i}: T.O.6.20 görevinde senses boş')
        if senses and O20 not in outs:
            errs.append(f'{i}: senses yalnız T.O.6.20 görevinde')
        if O19 in outs and not figs:
            errs.append(f'{i}: T.O.6.19 görevinde figures boş')
        if figs and O19 not in outs:
            errs.append(f'{i}: figures yalnız T.O.6.19 görevinde')
        for s in senses:
            if s not in SENSE_INTRO:
                errs.append(f'{i}: anlam türü "{s}" tanımsız ({sorted(SENSE_INTRO)})' + (' — yan anlam programda yok' if 'yan' in s else ''))
            elif L < SENSE_INTRO[s]:
                errs.append(f'{i}: "{s}" L{SENSE_INTRO[s]}’te açılır; L{L}’de öğretilemez/ölçülemez')
        for f in figs:
            if f not in FIG_INTRO:
                errs.append(f'{i}: söz sanatı "{f}" 6. sınıf listesinde yok ({sorted(FIG_INTRO)})')
            elif L < FIG_INTRO[f]:
                errs.append(f'{i}: "{f}" L{FIG_INTRO[f]}’de açılır; L{L}’de öğretilemez/ölçülemez')
        if 'konusturma' in figs and 'kisilestirme' not in figs:
            errs.append(f'{i}: figures: konuşturma her zaman kişileştirmeyi de içerir')
        # metin(ler)
        mat = M.get(t.get('material'))
        sents, paras = {}, {}
        if not mat:
            errs.append(f'{i}: metin {t.get("material")} yok')
        else:
            mn = int(mat['id'][1:]) if re.fullmatch(r'D\d{3}', str(mat['id'])) else -1
            mlo, mhi = D_RANGE[part]
            if not mlo <= mn <= mhi:
                errs.append(f'{i}: metin {mat["id"]} bölüm {part} aralığında değil (D{mlo:03}–D{mhi:03})')
            if theme and mat.get('theme') != theme and not (L == 15 and mat.get('theme') == 3):
                warns.append(f'{i}: metin {mat["id"]} teması {mat.get("theme")}, seviye teması {theme}')
            sents = {0: mat.get('title', '')}
            sents.update({s['n']: s.get('text', '') for s in mat.get('sentences', [])})
            paras = {0: 0}
            paras.update({s['n']: s.get('p') for s in mat.get('sentences', [])})
            if phase in FRESH and mat['id'] in used_before and used_before[mat['id']] != i:
                errs.append(f'{i}: {phase} görevi daha önce kullanılan metni kullanıyor ({mat["id"]}, ilk {used_before[mat["id"]]})')
            used_before.setdefault(mat['id'], i)
        for k2, m2 in enumerate(as_list(t.get('material2'))):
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
            elif k2 == 1:
                warns.append(f'{i}: birden çok material2; sahne cümleleri yalnız ilk ikinci metin için (100+)')
        # kanıt
        ev = t.get('evidence')
        evs = []
        if ev:
            if set(ev) - {'sentences', 'quote'} or not ev.get('sentences') or not ev.get('quote'):
                errs.append(f'{i}: evidence {{sentences, quote}} olmalı')
            evs = ev.get('sentences', [])
            for n in evs:
                if n not in sents:
                    errs.append(f'{i}: kanıt cümlesi {n} metinde yok (0 = başlık)')
            q = ev.get('quote')
            if q and not any(q in sents.get(n, '') for n in evs):
                errs.append(f'{i}: kanıt alıntısı cümle/başlık metninde birebir yok: "{q[:50]}"')
        # etkileşim
        try:
            check_interaction(i, t, sents, paras, errs)
        except (TypeError, KeyError, AttributeError, ValueError) as ex:
            errs.append(f'{i}: interaction kanonik biçimde değil ({type(ex).__name__}: {ex})')
        nodes = list(walk(t.get('interaction')))
        types = {n.get('type') for n in nodes}
        labels = {n.get('label') for n in nodes}
        stages = stages_of(t)
        scenes = scenes_of(t)
        if phase == 'exam':
            if stages:
                errs.append(f'{i}: sınav sade ekrandır — stage bloğu olamaz')
        else:
            if not stages:
                errs.append(f'{i}: stage (Çift Perde) zorunlu — sınav dışındaki her görev')
            if len(stages) > 1:
                errs.append(f'{i}: görevde tek stage bloğu olmalı ({len(stages)})')
            sc_senses = {sc.get('sense') for sc in scenes if sc.get('sense')}
            sc_figs = {f for sc in scenes for f in sc.get('figures') or []}
            if O20 in outs and sc_senses != set(senses):
                errs.append(f'{i}: senses {sorted(senses)} sahnelerdeki anlam türleriyle {sorted(sc_senses)} aynı değil')
            if O20 not in outs and sc_senses:
                errs.append(f'{i}: sahnede anlam türü var ama T.O.6.20 yok')
            if O19 in outs and sc_figs != set(figs):
                errs.append(f'{i}: figures {sorted(figs)} sahnelerdeki sanatlarla {sorted(sc_figs)} aynı değil')
            if O19 not in outs and sc_figs:
                errs.append(f'{i}: sahnede söz sanatı var ama T.O.6.19 yok')
            miss = sorted({sc.get('sentence') for sc in scenes if sc.get('sentence') not in evs})
            if miss:
                errs.append(f'{i}: sahne cümle(leri) {miss} evidence.sentences içinde değil')
            # rastgele deneme koruması: tek gerçek kararı görev taşıyamaz
            ss = [sc for sc in scenes if sc.get('sense')]
            if O20 in outs and len(ss) < 2 and not any(sc.get('sense') in ('mecaz', 'terim') for sc in ss):
                errs.append(f'{i}: T.O.6.20 görevi tek bir gerçek kararına dayanıyor (tahminle geçilebilir) — ≥2 sahne ya da mecaz/terim ilişkisi')
        # bileşen → zorunlu kanıt
        if 'T.O.6.20.a' in comps and 'Tema' not in labels:
            errs.append(f'{i}: T.O.6.20.a için "Tema" adımı yok')
        if 'T.O.6.20.b' in comps and not (any(sc.get('sense') for sc in scenes) or (phase == 'exam' and 'Anlam' in labels)):
            errs.append(f'{i}: T.O.6.20.b için sahnede anlam türü (sınavda "Anlam" adımı) yok')
        if 'T.O.6.19.a' in comps and not (any(sc.get('figures') for sc in scenes) or (phase == 'exam' and 'Sanat' in labels)):
            errs.append(f'{i}: T.O.6.19.a için sahnede söz sanatı (sınavda "Sanat" adımı) yok')
        if 'T.O.6.19.b' in comps:
            if 'Katkı' not in labels:
                errs.append(f'{i}: T.O.6.19.b için "Katkı" adımı yok')
            elif phase in FRESH and not any(n.get('label') == 'Katkı' and n.get('type') == 'yazma' for n in nodes):
                errs.append(f'{i}: {phase} aşamasında "Katkı" adımı açık uçlu (yazma) olmalı')
        if 'T.O.6.5.a' in comps and 'Yeni mi?' not in labels:
            errs.append(f'{i}: T.O.6.5.a için "Yeni mi?" adımı yok')
        # mekanik → etkileşim
        mreq = {'cift_perde': ('stage', bool(stages)),
                'baglam_ipi': ('ipli anlam sahnesi', any(sc.get('clues') for sc in scenes)),
                'anlam_koprusu': ('mecaz sahnesi (köprü)', any(sc.get('sense') == 'mecaz' for sc in scenes) or (phase == 'exam' and 'Köprü' in labels)),
                'terim_adalari': ('terim sahnesi', any(sc.get('sense') == 'terim' for sc in scenes) or (phase == 'exam' and 'Alan' in labels)),
                'sozluk_rafi': ('"Madde" adımı', 'Madde' in labels),
                'tema_hasadi': ('"Tema" adımı', 'Tema' in labels),
                'sanat_kuklalari': ('sanat sahnesi', any(sc.get('figures') for sc in scenes) or (phase == 'exam' and 'Sanat' in labels)),
                'etki_terazisi': ('"Katkı" adımı', 'Katkı' in labels),
                'iki_anlam_defteri': ('yazma', 'yazma' in types)}
        if mech in mreq and not mreq[mech][1]:
            errs.append(f'{i}: {mech} aracı {mreq[mech][0]} ister')
        if mech == 'sozluk_rafi':
            mats = [mat] + [M.get(x) for x in as_list(t.get('material2'))]
            if not any(x and x.get('kind') == 'sözlük maddesi' for x in mats):
                errs.append(f'{i}: sozluk_rafi görevi bir sözlük maddesi metni ister')
        # yazma, rubrik, gizlilik
        q = t.get('question') or ''
        if 'yazma' in types and not 3 <= len(t.get('rubric') or []) <= 5:
            errs.append(f'{i}: yazma görevinde 3–5 maddelik rubric yok')
        if t.get('rubric') and 'yazma' not in types:
            warns.append(f'{i}: yazma olmayan görevde rubrik')
        rub = ' '.join(t.get('rubric') or [])
        if rub and RUBRIC_BAD.search(rub):
            errs.append(f'{i}: rubrik kapsam dışı ölçüyor ("{RUBRIC_BAD.search(rub).group(0)}") — sanat/mecaz kullanma 04’ün, yazım 17’nin')
        if 'yazma' in types:
            low = rub.lower()
            if O20 in outs and ('bağlam' not in low or 'anlam türü' not in low):
                errs.append(f'{i}: T.O.6.20 yazma rubriği "bağlam" ve "anlam türü" ölçütlerini adıyla içermeli')
            if 'T.O.6.19.b' in comps and 'katkı' not in low:
                errs.append(f'{i}: T.O.6.19.b yazma rubriği "katkı" ölçütünü içermeli')
            if 'cihazda' not in q:
                errs.append(f'{i}: yazma görevinin sorusu yazının yalnız "cihazda" kaldığını söylemeli')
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
        blob = json.dumps(strip_why(t), ensure_ascii=False)
        hit = OUT_OF_SCOPE.search(blob)
        if hit:
            errs.append(f'{i}: kapsam dışı içerik ({hit.group(0)})')
        st = student_text(t)
        for rx, msg in ((LISTENING, 'dinleme aracı (G06-03-19)'), (OTHER_TOOLS, 'başka oyunun aracı (06/07/10)'),
                        (TEACH_TERMS, 'bağlantı ifadesi öğretimi (G06-03-06)'), (PRODUCTION, 'üretim talimatı (G06-03-03/04)')):
            hit = rx.search(st)
            if hit:
                errs.append(f'{i}: öğrenci metninde {msg}: "{hit.group(0)}"')
        if SANKI.search(st):
            warns.append(f'{i}: öğrenci metninde "sanki" — benzetme edatı olarak kullanılmaz, olasılık ifadesi 06’nın')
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
        senses = {s for t in ts for s in t.get('senses') or []}
        figs = {f for t in ts for f in t.get('figures') or []}
        scenes = [sc for t in ts for sc in scenes_of(t)]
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
            want = LEVEL_COMPS.get(L, {c: COMPONENTS[c] for c in codes})
            for c, letters in want.items():
                if c not in got:
                    errs.append(f'L{L}: {c} hiç kullanılmamış')
                miss = [f'{c}.{x}' for x in letters if f'{c}.{x}' not in comps]
                if miss:
                    errs.append(f'L{L}: seviye {c} bileşenlerini kapsamıyor: {miss}')
            # anlam türü dengesi
            ss = [sc.get('sense') for sc in scenes if sc.get('sense')]
            if O20 in codes and ss and L != 9:  # L9: T.O.6.20 yalnız sanatın taşıdığı mecaz (b)
                if len(set(ss)) < 2:
                    errs.append(f'L{L}: doğru anlam türleri tek tip ({ss[0]}) — "hep aynı cevap" örüntüsü')
                top = max(ss.count(x) for x in set(ss))
                if len(ss) >= 4 and top / len(ss) > 0.7:
                    errs.append(f'L{L}: bir anlam türü sahnelerin %{round(100 * top / len(ss))}’i (en çok %70)')
            # L5: başka sanat henüz açık değil; karşıt örnek 'Kukla yok' kartlarıyla verilir
            kukla_yok = L == 5 and 'Kukla yok' in json.dumps(ts, ensure_ascii=False)
            if L in FIG_LEVEL and not kukla_yok and not any(not (set(sc.get('figures') or []) & FIG_LEVEL[L]) for sc in scenes):
                errs.append(f'L{L}: en az bir sahne bu seviyenin sanatını taşımamalı (sanatsız/başka sanatlı karşıt örnek)')
        for s, lv in SENSE_INTRO.items():
            if lv == L and s not in senses:
                errs.append(f'L{L}: bu seviyede açılan anlam türü görevlerde yok: {s}')
        for f, lv in FIG_INTRO.items():
            if lv == L and f not in figs:
                errs.append(f'L{L}: bu seviyede açılan söz sanatı görevlerde yok: {f}')
        if kind == 'case':
            for c in (O20, O19):
                if c not in got:
                    errs.append(f'L{L}: vaka {c} içermeli' + (' (sarmal)' if c == O19 and L != 10 else ''))
            if L in CASE_MIN_FIGURES and len(figs) < CASE_MIN_FIGURES[L]:
                errs.append(f'L{L}: vaka en az {CASE_MIN_FIGURES[L]} farklı söz sanatı karıştırmalı ({sorted(figs)})')
            if len(senses) < CASE_MIN_SENSES.get(L, 0):
                errs.append(f'L{L}: vaka en az {CASE_MIN_SENSES[L]} anlam türü karıştırmalı ({sorted(senses)})')
            if L in CASE_NEED_SENSE and CASE_NEED_SENSE[L] not in senses:
                errs.append(f'L{L}: vaka "{CASE_NEED_SENSE[L]}" anlam türünü içermeli')
            if not any('yazma' in {x.get('type') for x in walk(t.get('interaction'))} for t in ts):
                errs.append(f'L{L}: vakada en az bir yazma (defter ya da katkı) görevi olmalı')
        if kind == 'exam':
            for c in PRIMARY:
                for x in COMPONENTS[c]:
                    if f'{c}.{x}' not in comps:
                        errs.append(f'L{L}: sınav {c}.{x} bileşenini ölçmeli')
            ty_all = {x.get('type') for t in ts for x in walk(t.get('interaction'))} - {'adimli'}
            if 'yazma' not in ty_all:
                errs.append(f'L{L}: sınavda en az bir yazma görevi olmalı')
            if len(ty_all) < 3:
                errs.append(f'L{L}: sınavda en az 3 farklı etkileşim türü olmalı ({sorted(ty_all)})')
            if len(figs) < 4:
                errs.append(f'L{L}: sınav en az 4 söz sanatı ölçmeli ({sorted(figs)})')
            if set(SENSE_INTRO) - senses:
                errs.append(f'L{L}: sınav üç anlam türünü de ölçmeli (eksik {sorted(set(SENSE_INTRO) - senses)})')
    if partial:
        print('UYARI --partial: seviye sayısı/aşama sırası/bileşen ve vaka kapsamı/anlam türü dengesi denetlenmedi; bölüm kabulü için --partial olmadan çalıştır')
    for w in warns:
        print('UYARI', w)
    for e in errs:
        print('HATA ', e)
    n_stage = sum(1 for t in T if stages_of(t))
    print(f'{len(M)} metin, {len(T)} görev, {n_stage} sahneli görev, {len(errs)} hata, {len(warns)} uyarı')
    return 1 if errs else 0


if __name__ == '__main__':
    sys.stdout.reconfigure(encoding='utf-8')
    sys.exit(main(sys.argv[1:]))
