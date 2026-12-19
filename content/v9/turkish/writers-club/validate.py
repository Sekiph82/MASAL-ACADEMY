"""Yazarlar Kulübü görev dosyalarını SPEC.md'ye göre denetler.

Kullanım: python validate.py part-A.json [part-B.json ...]   (ya da tasks.json)
         python validate.py --partial taslak.json   (yazım sırasında: seviye toplam denetimleri atlanır)
Çıkış kodu 0 = hata yok. Bölüm kabulü yalnız --partial OLMADAN 0 hatayla.
Bölümler arası tekrar (metin, ikinci metin, konu, yazı konusu, metin kopyası, soru) yalnız bütün bölümler
birlikte verildiğinde tam denetlenir.
"""
import json
import re
import sys

O13, O14, O16, O17, O18 = 'T.O.6.13', 'T.O.6.14', 'T.O.6.16', 'T.O.6.17', 'T.O.6.18'
K19, Y3, Y14 = 'T.K.6.19', 'T.Y.6.3', 'T.Y.6.14'
PRIMARY = [O14, O17, O18, K19, Y3, Y14]
SECONDARY = {O13, O16}
LEVELS = {  # L: (kodlar, tür, görev sayısı, bölüm, tema)
    1: ([Y3], 'full', 6, 'A', 1), 2: ([Y3], 'full', 6, 'A', 1), 3: (None, 'case', 5, 'A', 1),
    4: ([O17], 'full', 6, 'A', 2), 5: ([O17], 'full', 6, 'A', 2), 6: ([Y3], 'full', 6, 'A', 2), 7: (None, 'case', 5, 'A', 2),
    8: ([O18], 'full', 6, 'B', 3), 9: ([O18], 'full', 6, 'B', 3), 10: ([K19], 'full', 6, 'B', 3),
    11: ([Y3, O13, O16], 'combined', 6, 'B', 3), 12: (None, 'case', 5, 'B', 3),
    13: ([Y14], 'full', 6, 'B', 4), 14: ([Y3], 'full', 6, 'B', 4), 15: (None, 'case', 5, 'B', 4),
    16: ([Y3], 'full', 6, 'C', 5), 17: ([O14], 'full', 6, 'C', 6), 18: ([O14], 'full', 6, 'C', 6),
    19: ([O14, Y3], 'combined', 6, 'C', 6), 20: (None, 'case', 5, 'C', 6),
    21: (PRIMARY + [O13, O16], 'repair', 6, 'C', None), 22: (PRIMARY, 'exam', 12, 'C', None),
}
LEVEL_IDS, _n = {}, 1
for _L in sorted(LEVELS):
    LEVEL_IDS[_L] = (_n, _n + LEVELS[_L][2] - 1)
    _n += LEVELS[_L][2]
MEB_LEVEL, MEB_IDS = 23, (134, 148)
THEME_ALT = {20: {5}}
TEACH_LEVELS = {L for L, v in LEVELS.items() if v[1] in ('full', 'combined', 'repair')}
COMPONENTS = {O14: 'ab', O17: 'ab', O18: 'ab', K19: 'ab', Y3: 'ab', Y14: 'ab', O13: 'a', O16: 'a'}
ALL_CODES = set(COMPONENTS)
CASE_CODES = {3: {Y3}, 7: {O17, Y3}, 12: {O18, K19, Y3}, 15: {Y14, Y3}, 20: {O14, Y3}}
SECONDARY_LEVELS = {11, 21}
LEVEL_REF = {11: 'Gizli Mesaj', 14: 'Karakter Tasarımcısı', 17: 'Hikâye Dedektifi'}
ID_RANGE = {'A': (1, 40), 'B': (41, 86), 'C': (87, 133)}
Y_RANGE = {'A': (1, 99), 'B': (100, 199), 'C': (200, 299)}

PARA_TYPES = {'betimleme', 'tanitma', 'oykuleme', 'aciklama'}
STRUCTS = {'tanitici', 'karsilastirma_zitlik', 'sirali_kronolojik', 'oykuleyici'}
PATTERNS = PARA_TYPES | STRUCTS | {'gelistirme', 'siir'}
PATTERN_INTRO = {'betimleme': 1, 'tanitma': 1, 'oykuleme': 1, 'aciklama': 1, 'siir': 4, 'tanitici': 6, 'gelistirme': 8,
                 'oykuleyici': 11, 'karsilastirma_zitlik': 14, 'sirali_kronolojik': 16}
ROLES = {'betimleme': {'konu', 'nitelik'}, 'tanitma': {'konu', 'ozellik'}, 'oykuleme': {'olay'}, 'aciklama': {'konu', 'aciklama'},
         'tanitici': {'konu', 'ozellik', 'ayrinti'}, 'karsilastirma_zitlik': {'birim', 'bilgi', 'ayrinti'},
         'sirali_kronolojik': {'konu', 'adim', 'ayrinti'}, 'oykuleyici': {'kisi', 'mekan', 'zaman', 'serim', 'dugum', 'cozum'},
         'gelistirme': {'dusunce', 'destek'}, 'siir': set()}
WAYS = {'tanik', 'sayisal', 'tanimlama', 'karsilastirma', 'benzetme', 'orneklendirme'}
WAY_INTRO = {'tanimlama': 8, 'karsilastirma': 8, 'benzetme': 8, 'orneklendirme': 8, 'tanik': 9, 'sayisal': 9}
SUPPORT_INTRO = KAYIT_INTRO = 10
SENSES = {'gorme', 'isitme', 'koku', 'tat', 'dokunma'}
RELS = {'ozellik', 'benzer', 'farkli', 'destek'}
FORMS = {'misra', 'dortluk', 'olcu'}
VOWELS = set('aeıioöuüâîûAEIİOÖUÜÂÎÛ')

ERRORS = {'E_PURPOSE': 1, 'E_PTYPE': 1, 'E_SLOT': 2, 'E_OFFTOPIC': 2, 'E_COPY': 2, 'E_LINE': 4, 'E_STANZA': 4,
          'E_SYLLABLE': 4, 'E_METER': 5, 'E_FORMLINK': 5, 'E_STRUCT': 6, 'E_ASPECT': 6, 'E_WAY': 8, 'E_EFFECT': 8,
          'E_TESTIMONY': 9, 'E_NUMBER': 9, 'E_FIT': 10, 'E_STORYFRAME': 11, 'E_CRITERION': 14, 'E_RELATION': 14,
          'E_MAINSTRUCT': 16, 'E_DETAIL': 17}
PHASES_FULL = ['model', 'guided', 'guided_faded', 'diagnostic', 'independent', 'transfer']
FRESH = {'independent', 'transfer', 'case', 'exam'}
HELP = {'model': 'full', 'guided': 'full', 'guided_faded': 'on_request', 'diagnostic': 'on_request', 'repair': 'on_request'}
STARTER_OK = {'model', 'guided', 'guided_faded', 'diagnostic', 'repair'}
MECH = {'sokum_masasi', 'mentese', 'katki_muhru', 'hece_cetveli', 'ahenk_metronomu', 'kalip_rafi', 'destek_cekmecesi',
        'alinti_kutusu', 'veri_panosu', 'dizgi_tezgahi', 'prova_kursusu', 'kulup_dergisi', 'sinav_sayfasi'}
CARD_KINDS = {'sipariş kartı', 'tanık kartı', 'veri kartı'}
POEM_KINDS = {'şiir', 'mâni', 'türkü'}
KINDS = {'bilgi metni', 'tanıtım yazısı', 'gezi yazısı', 'haber', 'makale', 'blog yazısı', 'anı', 'mektup', 'günlük',
         'biyografi', 'röportaj', 'afiş', 'duyuru', 'hikâye', 'konuşma metni'} | POEM_KINDS | CARD_KINDS
MODES = {'öyküleyici', 'bilgilendirici', 'şiir', 'işlevsel', 'kaynak'}
MAT_KEYS = {'id', 'kind', 'mode', 'title', 'theme', 'author', 'topic', 'pattern', 'fiction', 'facts', 'sentences', 'speaker'}
ALIEN = ('audioCue', 'broadcast', 'swapCue', 'functions', 'dys', 'chainCue', 'relations', 'routeCue', 'meanings',
         'strategies', 'ownLog', 'stageCue', 'senses', 'figures', 'sketchCue', 'clueKinds')
ALIEN_BLOCKS = ('pin', 'mark', 'hook', 'link', 'swap', 'route', 'stage', 'sketch')
OTHER_CODE_NOTE = {'T.O.6.3': ' (G06-03-10’un; strateji/organize edici seçimi)', 'T.K.6.3': ' (G06-03-08’in; anlatım biçimi)',
                   'T.Y.6.7': ' (G06-03-14’ün; yazıda karşılaştırma içeriği)', 'T.O.6.15': ' (G06-03-09’un)',
                   'T.O.6.19': ' (G06-03-02’nin)', 'T.D.6.12': ' (G06-03-19’un; dinleme ikizi)', 'T.D.6.15': ' (G06-03-19’un; dinleme ikizi)',
                   'T.O.6.22': ' (G06-03-11’in)', 'T.O.6.23': ' (G06-03-11’in)', 'T.Y.6.5': ' (G06-03-20’nin)',
                   'T.Y.6.19': ' (G06-03-20’nin)', 'T.O.6.11': ' (G06-03-15’in)', 'T.Y.6.4': ' (G06-03-13’ün)',
                   'T.O.7.13': ' (7. sınıf)', 'T.O.7.16': ' (7. sınıf)', 'T.Y.7.3': ' (7. sınıf)'}
# Kapsam dışı: 7. sınıf yapı/paragraf ve ses tekrarları, ayrıntılı ölçü, metin türü sorusu, başka oyunların konuları
OUT_OF_SCOPE = re.compile(
    r'\buyak|kafiye|\bredif|ses tekrar|aliterasyon|asonans|\bdurak(lar|ı)?\b|serbest ölçü|serbest şiir|\baruz|'
    r'sebep-sonuç|neden-sonuç|problem-çözüm|ikna (edici )?(paragraf|metin)|tartışma(cı)? (paragraf|metin)|söz sanat|'
    r'kişileştirme|konuşturma|\babartma\b|karşıtlık sanat|metin türü|türü nedir|hangi türde|anahtar kelime|ana fikir|'
    r'ana duygu|yardımcı düşünce|özet(ini|i)? (çıkar|yaz)|\bmecaz|terim anlam|gerçek anlam|\bdeyim|atasöz|sınıflandır|'
    r'ölçüt(e|ü)? göre grupla|okuma stratejisi|organize edici|grafiği? oku|olumlu yargı|olumsuz yargı|eleştir|\bjüri|'
    r'anlatım biçimi|bakış açısı', re.I)
PRODUCTION = re.compile(r'hikâye(ni|yi)? yaz|hikaye(ni|yi)? yaz|öykü(nü|yü)? yaz|şiir(ini|i)? yaz|masal(ını|ı)? yaz|taslak|'
                        r'gözden geçir|yaratıcı yaz|planla(yıp)? yaz|yayımla|paylaş(ım)? (sayfası|panosu)', re.I)
LISTENING = re.compile(r'\bdinle(?!yici|sin)|\bradyo|\byayın(ı|da|a|ın)?\b|\bfrekans|\bspiker|\banons|\bpin\b|📌|geri sar', re.I)
OTHER_TOOLS = re.compile(r'\bfener|\bkonak|\bvagon|\bçip\b|iz taşı|\bmercek|\bkanca|Çift Perde|\bkukla|Gerçek Yaka|Mecaz Yaka|'
                         r'Terim Ada|bağlam ipi|anlam köprü|\beşk[âa]l|silüet|\bterazi|fabrika bandı|\bkroki', re.I)
TEACH_TERMS = re.compile(r'bağlaç|bağlantı ifade|bağlantı sözcü|geçiş ifade|geçiş sözcü', re.I)
NET = re.compile(r'internette ara|google|arama motoru|e-posta|\bsohbet|mesaj (gönder|at)|whatsapp|https?://|www\.', re.I)
RUBRIC_BAD = re.compile(r'yazım|noktalama|bağlaç|bağlantı ifade|geçiş sözcü|söz varlığı|kelime seçimi|sözcük seçimi|'
                        r'\bvurgu|tonlama|ses tonu|sesini|beden dili|jest|yaratıcı|özgün(lük)?|güzel yazı|akıcı', re.I)
FAMOUS = re.compile(r'Atatürk|Mustafa Kemal|İsmet İnönü|Kâzım Karabekir|Halide Edib|Nene Hatun|Yunus Emre|Mevlana|Mevlânâ|'
                    r'Nasreddin|Fatih Sultan|Mimar Sinan|Kaşgarlı|Dede Korkut|Aziz Sancar|Barış Manço|Âşık Veysel|Aşık Veysel|'
                    r'Mehmet Akif|Cahit Arf|Cahit Sıtkı|Nazım Hikmet|Orhan Veli|Necip Fazıl|Ziya Gökalp|Ömer Seyfettin|'
                    r'Faruk Nafiz|Behçet Necatigil|Piri Reis|Uluğ Bey|İbn-i Sina|Hezarfen|Naim Süleymanoğlu|Einstein|Edison|'
                    r'Tesla|Newton|Marie Curie', re.I)
COPY_GUARD = re.compile(r'Korkma,? sönmez|Dağ başını duman almış|ceviz ağacıyım|Uzun ince bir yoldayım|Çanakkale içinde|'
                        r'Yaşamak bir ağaç gibi|Gel gör beni aşk|bir tepeden baktım|Ne mutlu Türk[’\']?üm diyene|'
                        r'Bu toprak için toprağa düşmüş|Bastığın yerleri toprak|Memleketimi seviyorum|Sakarya', re.I)
QUOTE = re.compile(r'[“”"]')
NUMBER = re.compile(r'\b\d{3,}\b')
ANY_NUM = re.compile(r'\d+(?:[.,]\d+)?')


def low(s):
    return str(s).replace('I', 'ı').replace('İ', 'i').lower().strip()


def syllables(text):
    """Hece sayısı = ünlü sayısı (Türkçe; ünlü kaynaşması olan mısra şiirde kullanılmaz, SPEC §8.9)."""
    return sum(1 for ch in text if ch in VOWELS)


def fingerprint(m):
    return re.sub(r'[^\wçğıöşüâîû]+', ' ', low(' '.join(s.get('text', '') for s in m.get('sentences') or []))).strip()


# ---- Etkileşim: SPEC.md §6 kanonik biçimi (Radyo biçimi; pin→frame) ----------------------------------------
ITYPES = {'secim', 'coklu_secim', 'kalip', 'siniflama', 'eslestirme', 'siralama', 'tablo', 'yazma', 'kayit', 'adimli'}
ALLOWED = {
    'secim': {'options'}, 'coklu_secim': {'options'}, 'kalip': set(),
    'siniflama': {'items', 'slots', 'key', 'traps'}, 'eslestirme': {'items', 'slots', 'key', 'traps'},
    'siralama': {'items', 'key', 'traps'}, 'tablo': {'rows', 'cols', 'key', 'traps'},
    'yazma': {'slots', 'answer', 'traps'}, 'kayit': {'slots', 'answer', 'traps'}, 'adimli': {'steps'},
}
COMMON = {'type', 'frame', 'shown', 'label'}
SHOWN = {'solutions', 'items', 'cards'}
FRAME_KEYS = {'pattern', 'pieces', 'links', 'verse', 'build', 'play', 'traps'}
PIECE_KEYS = {'sentence', 'text', 'role', 'aspect', 'side', 'criterion', 'way', 'of'}
BUILD_KEYS = {'topic', 'purpose', 'choice', 'channel', 'size', 'slots', 'supports'}
TRAP_KINDS = {'pattern', 'piece', 'role', 'aspect', 'way', 'link', 'effect', 'syllables', 'stanzas', 'meter', 'choice', 'support'}
MIN3_LABELS = ('Kalıp seçimi', 'Yol', 'Destek seçimi')


def walk(it, depth=0):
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
    return isinstance(ref, dict) and isinstance(ref.get('text'), str) and ref['text'] \
        and ref.get('sentence') in sents and ref['text'] in sents[ref['sentence']]


def check_piece(i, p, pattern, sents, where, errs, n_pieces):
    if not isinstance(p, dict) or set(p) - PIECE_KEYS or not {'sentence', 'text', 'role'} <= set(p):
        errs.append(f'{i}: {where}: parça {{sentence, text, role, aspect?, side?, criterion?, way?, of?}} olmalı')
        return
    if not is_sub(sents, p):
        errs.append(f'{i}: {where}: "{p.get("text")}" cümle {p.get("sentence")} içinde birebir yok')
    role = p['role']
    if role not in ROLES.get(pattern, set()):
        errs.append(f'{i}: {where}: rol "{role}" {pattern} kalıbında yok ({sorted(ROLES.get(pattern, set()))})')
        return
    need = set()
    if role in ('ozellik', 'nitelik', 'aciklama'):
        need = {'aspect'}
    elif role == 'birim':
        need = {'side'}
    elif role == 'bilgi':
        need = {'side', 'criterion'}
    elif role == 'destek':
        need = {'way', 'of'}
    extra = set(p) - {'sentence', 'text', 'role'} - need
    if extra or any(not p.get(k) and p.get(k) != 0 for k in need):
        errs.append(f'{i}: {where}: rol {role} yalnız {sorted(need) or "ek alan yok"} taşır (fazla {sorted(extra)})')
    if role == 'nitelik' and p.get('aspect') not in SENSES:
        errs.append(f'{i}: {where}: nitelik aspect duyu olmalı ({sorted(SENSES)})')
    if role == 'aciklama' and p.get('aspect') not in ('neden', 'nasil'):
        errs.append(f'{i}: {where}: aciklama aspect neden|nasil olmalı')
    if 'side' in need and p.get('side') not in ('A', 'B'):
        errs.append(f'{i}: {where}: side A|B olmalı')
    if role == 'destek':
        if p.get('way') not in WAYS:
            errs.append(f'{i}: {where}: way "{p.get("way")}" tanımsız ({sorted(WAYS)})')
        if not isinstance(p.get('of'), int) or not 0 <= p['of'] < n_pieces:
            errs.append(f'{i}: {where}: of düşünce parçasının dizini olmalı')


def signature(i, fr, comps, where, errs):
    """Kalıbın imza gözleri dolu mu? (yalnız kalıp adını seçmek yetmez)"""
    pat, ps = fr.get('pattern'), [p for p in fr.get('pieces') or [] if isinstance(p, dict)]
    roles = [p.get('role') for p in ps]
    c = roles.count
    bad = None
    if pat == 'tanitici':
        if c('konu') != 1 or c('ozellik') < 3 or len({p.get('aspect') for p in ps if p.get('role') == 'ozellik'}) < 2:
            bad = '1 konu + ≥3 özellik, ≥2 farklı yön'
    elif pat == 'karsilastirma_zitlik':
        sides = sorted(p.get('side') for p in ps if p.get('role') == 'birim')
        crit = {}
        for p in ps:
            if p.get('role') == 'bilgi':
                crit.setdefault(p.get('criterion'), set()).add(p.get('side'))
        if sides != ['A', 'B'] or len(crit) < 2 or any(v != {'A', 'B'} for v in crit.values()):
            bad = '2 birim (A, B) + ≥2 ölçüt, her ölçütte A ve B bilgisi'
    elif pat == 'betimleme' and (c('konu') != 1 or c('nitelik') < 2):
        bad = '1 konu + ≥2 nitelik'
    elif pat == 'tanitma' and (c('konu') != 1 or c('ozellik') < 2):
        bad = '1 konu + ≥2 özellik'
    elif pat == 'oykuleme' and c('olay') < 2:
        bad = '≥2 olay'
    elif pat == 'aciklama' and (c('konu') != 1 or c('aciklama') < 2):
        bad = '1 konu + ≥2 açıklama'
    elif pat == 'sirali_kronolojik' and c('adim') < 3:
        bad = '≥3 adım'
    elif pat == 'gelistirme' and (c('dusunce') < 1 or c('destek') < 1):
        bad = '≥1 düşünce + ≥1 destek'
    elif pat == 'oykuleyici':
        if f'{O13}.a' in comps and len({'kisi', 'mekan', 'zaman'} & set(roles)) < 2:
            bad = 'T.O.6.13.a: kişi/mekân/zamandan ≥2'
        elif f'{O16}.a' in comps and not {'serim', 'dugum', 'cozum'} <= set(roles):
            bad = 'T.O.6.16.a: serim + düğüm + çözüm'
        elif len(set(roles)) < 2:
            bad = '≥2 farklı göz'
    if bad:
        errs.append(f'{i}: {where}: {pat} imza gözleri eksik — {bad}')


def check_build(i, t, b, M, where, errs):
    phase = t.get('phase')
    if not isinstance(b, dict) or set(b) - BUILD_KEYS or not {'topic', 'purpose', 'choice', 'channel', 'size', 'slots'} <= set(b):
        errs.append(f'{i}: {where}: build {{topic, purpose, choice, channel, size, slots, supports?}} olmalı')
        return
    ch = b.get('choice')
    if ch not in PATTERNS - {'siir'}:
        errs.append(f'{i}: {where}: choice "{ch}" tanımsız ya da şiir (şiir yazılmaz — G06-03-20)')
        return
    if b.get('channel') not in ('yazi', 'konusma'):
        errs.append(f'{i}: {where}: channel yazi|konusma olmalı')
    want = 'paragraf' if ch in PARA_TYPES else ('metin' if ch in STRUCTS else None)
    if b.get('size') not in ('paragraf', 'metin') or (want and b.get('size') != want):
        errs.append(f'{i}: {where}: size {want or "paragraf|metin"} olmalı ({ch})')
    for k in ('topic', 'purpose'):
        if not isinstance(b.get(k), str) or not b[k].strip():
            errs.append(f'{i}: {where}: {k} boş')
    slots = b.get('slots') if isinstance(b.get('slots'), list) else []
    sroles = []
    for k, s in enumerate(slots):
        if not isinstance(s, dict) or set(s) - {'role', 'starter'} or s.get('role') not in ROLES[ch] - {'ayrinti'}:
            errs.append(f'{i}: {where}.slots[{k}]: {{role ∈ {sorted(ROLES[ch] - {"ayrinti"})}, starter?}} olmalı')
            continue
        sroles.append(s['role'])
        if 'starter' in s and phase not in STARTER_OK:
            errs.append(f'{i}: {where}.slots[{k}]: {phase} aşamasında cümle başlangıcı (starter) yok — yardım azalır')
    c = sroles.count
    need = {'tanitici': c('konu') >= 1 and c('ozellik') >= 2, 'karsilastirma_zitlik': c('birim') >= 1 and c('bilgi') >= 2,
            'betimleme': c('konu') >= 1 and c('nitelik') >= 1, 'tanitma': c('konu') >= 1 and c('ozellik') >= 1,
            'oykuleme': c('olay') >= 2, 'aciklama': c('konu') >= 1 and c('aciklama') >= 1, 'sirali_kronolojik': c('adim') >= 3,
            'oykuleyici': {'serim', 'dugum', 'cozum'} <= set(sroles), 'gelistirme': c('dusunce') >= 1 and c('destek') >= 1}
    if not need[ch]:
        errs.append(f'{i}: {where}.slots: {ch} kalıbının imza gözleri yok ({sroles})')
    sup = b.get('supports')
    if sup is not None and not isinstance(sup, list):
        errs.append(f'{i}: {where}.supports liste olmalı')
        sup = []
    sup = sup or []
    if ch == 'gelistirme' and not any(isinstance(s, dict) and s.get('way') in ('tanik', 'sayisal') for s in sup):
        errs.append(f'{i}: {where}: gelistirme kurulumunda en az bir tanık/sayısal destek (supports) olmalı')
    for k, s in enumerate(sup):
        w = f'{where}.supports[{k}]'
        if not isinstance(s, dict) or set(s) != {'way', 'material', 'sentence'} or s.get('way') not in WAYS:
            errs.append(f'{i}: {w}: {{way, material, sentence}} olmalı')
            continue
        if s['material'] not in as_list(t.get('material2')):
            errs.append(f'{i}: {w}: material {s["material"]} görevin material2 listesinde yok')
        m = M.get(s['material']) or {}
        if s['way'] == 'tanik' and m.get('kind') != 'tanık kartı':
            errs.append(f'{i}: {w}: tanık desteği bir tanık kartından gelmeli ({m.get("kind")})')
        if s['way'] == 'sayisal' and m.get('kind') != 'veri kartı':
            errs.append(f'{i}: {w}: sayısal destek bir veri kartından gelmeli ({m.get("kind")})')
        if s['sentence'] not in {x.get('n') for x in m.get('sentences') or []}:
            errs.append(f'{i}: {w}: sentence {s["sentence"]} kartta yok')
        if s['way'] == 'sayisal' and not ANY_NUM.search(next((x.get('text', '') for x in m.get('sentences') or []
                                                               if x.get('n') == s['sentence']), '')):
            errs.append(f'{i}: {w}: sayısal destek cümlesinde sayı yok')


def check_frame(i, t, fr, sents, M, mat, where, errs):
    if not isinstance(fr, dict) or set(fr) - FRAME_KEYS:
        errs.append(f'{i}: {where}: {sorted(FRAME_KEYS)} dışında anahtar')
        return
    pat = fr.get('pattern')
    if pat not in PATTERNS:
        errs.append(f'{i}: {where}: pattern "{pat}" tanımsız ({sorted(PATTERNS)})')
        return
    if not fr.get('play'):
        errs.append(f'{i}: {where}.play yok (gözler dolunca kalıpta ne olur)')
    comps = t.get('components') or []
    pieces = fr.get('pieces')
    if pieces is not None and not isinstance(pieces, list):
        errs.append(f'{i}: {where}.pieces liste olmalı')
        pieces = []
    pieces = pieces or []
    if not pieces and 'verse' not in fr and 'build' not in fr:
        errs.append(f'{i}: {where}: söküm (pieces/verse) ya da kurulum (build) olmalı')
    for k, p in enumerate(pieces):
        check_piece(i, p, pat, sents, f'{where}.pieces[{k}]', errs, len(pieces))
    for k, p in enumerate(pieces):
        if isinstance(p, dict) and p.get('role') == 'destek' and isinstance(p.get('of'), int) and 0 <= p['of'] < len(pieces) \
                and (pieces[p['of']] or {}).get('role') != 'dusunce':
            errs.append(f'{i}: {where}.pieces[{k}]: of bir düşünce parçasını göstermeli')
    if pieces:
        signature(i, fr, comps, where, errs)
        if mat and mat.get('pattern') and pat != mat['pattern']:
            errs.append(f'{i}: {where}: söküm kalıbı {pat}, metnin ana yapısı {mat["pattern"]} (metin materyali pattern)')
    links = fr.get('links') or []
    if not isinstance(links, list):
        errs.append(f'{i}: {where}.links liste olmalı')
        links = []
    for k, ln in enumerate(links):
        w = f'{where}.links[{k}]'
        if not isinstance(ln, dict):
            errs.append(f'{i}: {w}: nesne değil')
            continue
        if 'form' in ln:
            if pat != 'siir' or set(ln) != {'form', 'effect'} or ln['form'] not in FORMS:
                errs.append(f'{i}: {w}: şiirde {{form ∈ {sorted(FORMS)}, effect}} olmalı')
            elif len(str(ln.get('effect', '')).split()) < 3:
                errs.append(f'{i}: {w}: effect en az 3 sözcük (biçimin söyleyişe katkısı)')
            continue
        if not {'from', 'to', 'rel'} <= set(ln) or set(ln) - {'from', 'to', 'rel', 'effect'} or ln.get('rel') not in RELS:
            errs.append(f'{i}: {w}: {{from, to, rel ∈ {sorted(RELS)}, effect?}} olmalı')
            continue
        a, b = ln['from'], ln['to']
        if not all(isinstance(x, int) and 0 <= x < len(pieces) for x in (a, b)) or a == b:
            errs.append(f'{i}: {w}: from/to parça dizini olmalı')
            continue
        pa, pb, rel = pieces[a], pieces[b], ln['rel']
        if rel == 'ozellik' and not (pa.get('role') in ('ozellik', 'nitelik', 'aciklama') and pb.get('role') == 'konu'):
            errs.append(f'{i}: {w}: ozellik bağı özellik → konu olmalı')
        if rel in ('benzer', 'farkli') and not (pa.get('role') == pb.get('role') == 'bilgi' and pa.get('criterion') == pb.get('criterion')
                                               and pa.get('side') != pb.get('side')):
            errs.append(f'{i}: {w}: {rel} bağı aynı ölçütte A ve B bilgisi arasında olmalı')
        if rel == 'destek':
            if not (pa.get('role') == 'destek' and pb.get('role') == 'dusunce' and pa.get('of') == b):
                errs.append(f'{i}: {w}: destek bağı destek → bağlı olduğu düşünce olmalı')
            if len(str(ln.get('effect', '')).split()) < 3:
                errs.append(f'{i}: {w}: destek bağında effect (anlatıma katkı, ≥3 sözcük) zorunlu')
        elif 'effect' in ln:
            errs.append(f'{i}: {w}: effect yalnız destek bağında')
    vs = fr.get('verse')
    if pat == 'siir':
        if not isinstance(vs, dict) or set(vs) != {'lines', 'stanzas', 'meter'}:
            errs.append(f'{i}: {where}: siir kalıbında verse {{lines, stanzas, meter}} zorunlu')
        elif mat:
            lines = vs.get('lines') or []
            ms = mat.get('sentences') or []
            if [x.get('sentence') if isinstance(x, dict) else None for x in lines] != [s.get('n') for s in ms]:
                errs.append(f'{i}: {where}.verse.lines bütün mısraları sırayla kapsamalı (1..{len(ms)})')
            else:
                counts = []
                for x, s in zip(lines, ms):
                    real = syllables(s.get('text', ''))
                    counts.append(real)
                    if x.get('syllables') != real or set(x) != {'sentence', 'syllables'}:
                        errs.append(f'{i}: {where}.verse: mısra {s.get("n")} hece sayısı {x.get("syllables")} (hesap {real})')
                groups = {}
                for s in ms:
                    groups.setdefault(s.get('p'), []).append(s.get('n'))
                if vs.get('stanzas') != list(groups.values()):
                    errs.append(f'{i}: {where}.verse.stanzas metnin dörtlük (p) kümeleri olmalı {list(groups.values())}')
                want = counts[0] if counts and len(set(counts)) == 1 else None
                if vs.get('meter') != want:
                    errs.append(f'{i}: {where}.verse.meter {vs.get("meter")} (hesap {want}; eşit değilse null)')
    elif vs is not None:
        errs.append(f'{i}: {where}: verse yalnız siir kalıbında')
    if 'build' in fr:
        check_build(i, t, fr['build'], M, f'{where}.build', errs)
    traps = fr.get('traps') or []
    if t.get('phase') != 'model' and not traps:
        errs.append(f'{i}: {where}: model dışındaki aşamada en az bir kalıp tuzağı olmalı')
    b = fr.get('build') if isinstance(fr.get('build'), dict) else {}
    lines = (vs or {}).get('lines') or [] if isinstance(vs, dict) else []
    for k, tr in enumerate(traps):
        w = f'{where}.traps[{k}]'
        if not isinstance(tr, dict):
            errs.append(f'{i}: {w}: nesne değil')
            continue
        kinds = set(tr) & TRAP_KINDS
        if len(kinds) != 1 or set(tr) - TRAP_KINDS - {'error', 'why'}:
            errs.append(f'{i}: {w}: tek bir alternatif ({sorted(TRAP_KINDS)}) + error, why olmalı')
            continue
        kind = kinds.pop()
        v = tr[kind]
        same, ok = False, True
        if kind == 'pattern':
            ok = v in PATTERNS
            same = v == pat
        elif kind == 'choice':
            ok = bool(b) and v in PATTERNS - {'siir'}
            same = v == b.get('choice')
        elif kind == 'piece':
            ok = isinstance(v, dict) and set(v) == {'sentence', 'text', 'role'} and is_sub(sents, v)
            same = ok and any(isinstance(p, dict) and (p.get('sentence'), p.get('text'), p.get('role')) ==
                              (v['sentence'], v['text'], v['role']) for p in pieces)
        elif kind in ('role', 'aspect', 'way'):
            ok = isinstance(v, dict) and set(v) == {'piece', 'value'} and isinstance(v.get('piece'), int) \
                and 0 <= v['piece'] < len(pieces) and isinstance(pieces[v['piece']], dict)
            if ok and kind == 'way':
                ok = v['value'] in WAYS and pieces[v['piece']].get('role') == 'destek'
            same = ok and pieces[v['piece']].get(kind) == v['value']
        elif kind == 'link':
            ok = isinstance(v, dict) and set(v) == {'from', 'to', 'rel'} and v.get('rel') in RELS
            same = ok and any(isinstance(x, dict) and (x.get('from'), x.get('to'), x.get('rel')) == (v['from'], v['to'], v['rel'])
                              for x in links)
        elif kind == 'effect':
            ok = isinstance(v, dict) and set(v) == {'link', 'value'} and isinstance(v.get('link'), int) and 0 <= v['link'] < len(links)
            same = ok and low(links[v['link']].get('effect', '')) == low(v['value'])
        elif kind == 'syllables':
            ok = isinstance(v, dict) and set(v) == {'line', 'value'} and isinstance(v.get('line'), int) and 0 <= v['line'] < len(lines)
            same = ok and lines[v['line']].get('syllables') == v['value']
        elif kind == 'stanzas':
            ok = isinstance(v, list) and isinstance(vs, dict)
            same = ok and v == vs.get('stanzas')
        elif kind == 'meter':
            ok = (v is None or isinstance(v, int)) and isinstance(vs, dict)
            same = ok and v == vs.get('meter')
        elif kind == 'support':
            ok = bool(b) and isinstance(v, dict) and set(v) == {'way', 'material', 'sentence'} and v.get('way') in WAYS
            same = ok and v in (b.get('supports') or [])
        if not ok:
            errs.append(f'{i}: {w}: {kind} tuzağı geçersiz biçimde (SPEC §6)')
        elif same:
            errs.append(f'{i}: {w}: tuzak doğru cevapla aynı')
        _err(i, t, tr, w, errs)


def check_interaction(i, t, sents, M, mat, errs, it=None, where='interaction', depth=0):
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
        errs.append(f'{i}: {where}: {ty} için tanımsız anahtar {sorted(extra)}' + (f' (başka oyunun bloğu {bad}; burada frame)' if bad else ''))
    if ty == 'kalip' and 'frame' not in it:
        errs.append(f'{i}: {where}: kalip türünde frame bloğu yok')
    if 'frame' in it:
        check_frame(i, t, it['frame'], sents, M, mat, f'{where}.frame', errs)
    sh = it.get('shown')
    if 'shown' in it and (not isinstance(sh, dict) or not sh or set(sh) - SHOWN):
        errs.append(f'{i}: {where}.shown boş/nesne değil ya da tanımsız anahtar ({sorted(SHOWN)})')
    if ty in ('secim', 'coklu_secim'):
        opts = it.get('options') or []
        _ids(opts, f'{where}.options', errs, i)
        need = 3 if it.get('label') in MIN3_LABELS else 2
        if len(opts) < need:
            errs.append(f'{i}: {where}: en az {need} seçenek olmalı')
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
            errs.append(f'{i}: {where}.key her kartı tam bir kez kapsamalı')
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
        if set(key) != rids or any(not isinstance(v, dict) or set(v) != cids or not all(isinstance(x, bool) for x in v.values())
                                   for v in key.values()):
            errs.append(f'{i}: {where}.key: her satır × sütun için true/false olmalı')
        for k, tr in enumerate(it.get('traps') or []):
            w = f'{where}.traps[{k}]'
            if set(tr) - {'error', 'why'} != {'row', 'col', 'value'} or tr['row'] not in rids or tr['col'] not in cids:
                errs.append(f'{i}: {w}: {{row, col, value}} geçersiz')
            elif key.get(tr['row'], {}).get(tr['col']) == tr['value']:
                errs.append(f'{i}: {w}: tuzak doğru cevapla aynı')
            _err(i, t, tr, w, errs)
    elif ty in ('yazma', 'kayit'):
        if not it.get('answer') or not isinstance(it.get('slots'), list) or not it['slots']:
            errs.append(f'{i}: {where}: {ty} {{slots: [istem], answer: örnek cevap}} ister')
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
            check_interaction(i, t, sents, M, mat, errs, st, f'{where}.steps[{k}]', depth + 1)


def frames_of(t):
    return [n['frame'] for n in walk(t.get('interaction')) if isinstance(n.get('frame'), dict)]


def student_text(t):
    out = [t.get('question') or '', t.get('skill') or ''] + list(t.get('steps') or [])
    for n in walk(t.get('interaction')):
        out += [n.get('label') or '', n.get('answer') or '']
        out += [x for x in n.get('slots') or [] if isinstance(x, str)]
        for k in ('options', 'items', 'rows', 'cols'):
            out += [x.get('text', '') for x in n.get(k) or [] if isinstance(x, dict)]
        out += [x.get('text', '') for x in n.get('slots') or [] if isinstance(x, dict)]
        for x in (n.get('shown') or {}).get('cards') or [] if isinstance(n.get('shown'), dict) else []:
            out.append(str(x))
    for fr in frames_of(t):
        b = fr.get('build') if isinstance(fr.get('build'), dict) else {}
        out += [str(b.get('purpose', '')), str(b.get('topic', ''))]
        out += [str(s.get('starter', '')) for s in b.get('slots') or [] if isinstance(s, dict)]
    return '\n'.join(out)


def strip_why(x):
    if isinstance(x, dict):
        return {k: strip_why(v) for k, v in x.items() if k not in ('why', 'feedback')}
    if isinstance(x, list):
        return [strip_why(v) for v in x]
    return x


def check_material(m, mid, errs, warns):
    kind = m.get('kind')
    sents = m.get('sentences') or []
    lo_s = 1 if kind in CARD_KINDS else 2
    hi_s = 8 if kind in CARD_KINDS else 16
    if not lo_s <= len(sents) <= hi_s:
        errs.append(f'{mid}: {len(sents)} cümle ({lo_s}–{hi_s})')
    if [s.get('n') for s in sents] != list(range(1, len(sents) + 1)):
        errs.append(f'{mid}: cümle numaraları 1..n değil')
    ps = [s.get('p') for s in sents]
    if not all(isinstance(x, int) for x in ps) or ps[:1] != [1] or any(b < a or b > a + 1 for a, b in zip(ps, ps[1:])):
        errs.append(f'{mid}: paragraf/dörtlük numaraları (p) 1’den başlayıp artmalı')
    if any(not s.get('text') for s in sents) or any(set(s) - {'n', 'p', 'text'} for s in sents):
        errs.append(f'{mid}: boş cümle ya da tanımsız alan (yalnız n, p, text)')
    words = sum(len(s.get('text', '').split()) for s in sents)
    if not 5 <= words <= 240:
        errs.append(f'{mid}: {words} kelime (5–240 olmalı)')
    elif kind not in CARD_KINDS and kind not in POEM_KINDS and not 15 <= words <= 220:
        warns.append(f'{mid}: {words} kelime (15–220 hedef)')
    for k in ('kind', 'mode', 'title', 'author', 'topic'):
        if not m.get(k):
            errs.append(f'{mid}: {k} yok')
    if kind not in CARD_KINDS and not m.get('theme'):
        errs.append(f'{mid}: theme yok')
    if not isinstance(m.get('fiction'), bool):
        errs.append(f'{mid}: fiction true/false olmalı (olgu kalkanı)')
    if kind and kind not in KINDS:
        errs.append(f'{mid}: tür "{kind}" listede yok')
    if m.get('mode') and m['mode'] not in MODES:
        errs.append(f'{mid}: mode "{m["mode"]}" tanımsız')
    if set(m) - MAT_KEYS:
        errs.append(f'{mid}: tanımsız alan {sorted(set(m) - MAT_KEYS)}')
    if m.get('pattern') is not None and m['pattern'] not in PATTERNS:
        errs.append(f'{mid}: pattern "{m["pattern"]}" tanımsız')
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
    fam = FAMOUS.search(text)
    if fam:
        warns.append(f'{mid}: gerçek kişi adı ({fam.group(0)}) — alıntı yok, olgu öğretmen kontrolünde')
        for s in sents:
            if FAMOUS.search(s.get('text', '')) and QUOTE.search(s.get('text', '')):
                errs.append(f'{mid}: cümle {s.get("n")}: gerçek kişiye tırnaklı söz yakıştırılamaz')
    if NET.search(text):
        errs.append(f'{mid}: gerçek ağ adresi/arama/sohbet ifadesi ({NET.search(text).group(0)})')
    cg = COPY_GUARD.search(text)
    if cg:
        errs.append(f'{mid}: bilinen edebî eser/marş dizesi ("{cg.group(0)}") — metinler özgün olmalı')
    if kind in POEM_KINDS:
        if m.get('mode') != 'şiir':
            errs.append(f'{mid}: şiir/mâni/türkü mode "şiir" olmalı')
        if re.search(r'\d', text):
            errs.append(f'{mid}: şiirde rakam olmaz (hece sayımı)')
        if 'özgün' not in str(m.get('author', '')):
            errs.append(f'{mid}: şiirin author alanı "özgün" demeli (gerçek şair adı yok)')
    elif m.get('mode') == 'şiir':
        errs.append(f'{mid}: mode "şiir" yalnız şiir/mâni/türküde')
    sp = m.get('speaker')
    if kind == 'tanık kartı':
        if m.get('mode') != 'kaynak' or m.get('fiction') is not True:
            errs.append(f'{mid}: tanık kartı mode "kaynak", fiction true olmalı (kurmaca uzman)')
        if not isinstance(sp, dict) or set(sp) != {'name', 'role'} or not all(sp.values()):
            errs.append(f'{mid}: tanık kartı speaker {{name, role}} ister')
        elif FAMOUS.search(' '.join(sp.values())):
            errs.append(f'{mid}: tanık gerçek/ünlü kişi olamaz ({FAMOUS.search(" ".join(sp.values())).group(0)})')
        if fam:
            errs.append(f'{mid}: tanık kartında gerçek kişi adı ({fam.group(0)})')
        if 'kurmaca' not in str(m.get('author', '')):
            errs.append(f'{mid}: tanık kartının author alanı "kurmaca" demeli')
    elif sp is not None:
        errs.append(f'{mid}: speaker yalnız tanık kartında')
    if kind == 'veri kartı':
        if m.get('mode') != 'kaynak':
            errs.append(f'{mid}: veri kartı mode "kaynak" olmalı')
        nums = ANY_NUM.findall(' '.join(s.get('text', '') for s in sents))
        if not nums:
            errs.append(f'{mid}: veri kartında sayı yok')
        if m.get('fiction') is True and 'kurmaca' not in str(m.get('author', '')):
            errs.append(f'{mid}: kurmaca veri kartının author alanı "kurmaca" demeli')
        if m.get('fiction') is False:
            for num in set(nums):
                if not any(num in f['claim'] for f in facts):
                    errs.append(f'{mid}: gerçek veri kartındaki {num} bir facts.claim içinde değil')
    if kind == 'sipariş kartı' and m.get('mode') != 'işlevsel':
        errs.append(f'{mid}: sipariş kartı mode "işlevsel" olmalı')
    if m.get('mode') == 'kaynak' and kind not in ('tanık kartı', 'veri kartı'):
        errs.append(f'{mid}: mode "kaynak" yalnız tanık/veri kartında')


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
            if t.get('phase') == 'meb_slot':
                if t.get('level') != MEB_LEVEL or t.get('source') != 'meb_pending' or t.get('question') or t.get('outcomes') \
                        or not (MEB_IDS[0] <= int(t.get('id', 0)) <= MEB_IDS[1]):
                    errs.append(f'{t.get("id")}: MEB yuvası boş olmalı (level {MEB_LEVEL}, id {MEB_IDS[0]:03}–{MEB_IDS[1]:03}, source meb_pending, soru/kod yok)')
                continue
            T.append(t)
    # ---- metinler
    fps, firsts = {}, {}
    for m in M.values():
        mid = m.get('id', '?')
        if not re.fullmatch(r'Y\d{3}', str(mid)):
            errs.append(f'{mid}: metin kimliği Y001 biçiminde değil')
        check_material(m, mid, errs, warns)
        fp = fingerprint(m)
        if fp and fp in fps:
            errs.append(f'{mid}: metin {fps[fp]} ile aynı (başka kimlikle kopya)')
        fps.setdefault(fp, mid)
        s1 = low((m.get('sentences') or [{}])[0].get('text', ''))
        if m.get('kind') not in CARD_KINDS and len(s1.split()) >= 4:
            if s1 in firsts:
                errs.append(f'{mid}: ilk cümlesi {firsts[s1]} ile aynı (yalnız sonu değiştirilmiş kopya metin)')
            firsts.setdefault(s1, mid)
    # ---- görevler
    used_before, topic_seen, q_seen = {}, {}, {}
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
        phase = t.get('phase')
        for k in ('question', 'solution', 'skill', 'mechanic', 'phase', 'outcomes', 'components', 'material', 'frameCue',
                  'help', 'source', 'interaction', 'steps', 'evidence', 'patterns'):
            if not t.get(k):
                errs.append(f'{i}: {k} yok')
        for alien in ALIEN:
            if alien in t:
                errs.append(f'{i}: başka oyunun alanı "{alien}" — frameCue/patterns kullan')
        if t.get('source') != 'original':
            errs.append(f'{i}: source original değil')
        mech = t.get('mechanic')
        if mech not in MECH:
            errs.append(f'{i}: mechanic {mech}')
        if (mech == 'sinav_sayfasi') != (phase == 'exam'):
            errs.append(f'{i}: sinav_sayfasi yalnız ve her zaman sınav (exam) görevinde')
        allowed_phase = {'full': PHASES_FULL, 'combined': PHASES_FULL, 'case': ['case'], 'repair': ['repair'], 'exam': ['exam']}[kind]
        if phase not in allowed_phase:
            errs.append(f'{i}: aşama {phase} L{L} ({kind}) seviyesinde yok')
        outs = t.get('outcomes') or []
        for c in outs:
            if c not in ALL_CODES:
                errs.append(f'{i}: kapsam dışı/yetkisiz kod {c}{OTHER_CODE_NOTE.get(c, "")}')
            elif kind in ('full', 'combined', 'repair', 'exam') and c not in codes:
                errs.append(f'{i}: {c} bu seviyenin kodu değil {codes}')
            elif kind == 'case' and c not in CASE_CODES[L]:
                errs.append(f'{i}: {c} VAKA L{L} kodlarında yok {sorted(CASE_CODES[L])}')
        if not any(c in PRIMARY for c in outs):
            errs.append(f'{i}: her görev en az bir birincil kod taşır {PRIMARY}')
        if set(outs) & SECONDARY and L not in SECONDARY_LEVELS:
            errs.append(f'{i}: T.O.6.13/T.O.6.16 (ikincil) yalnız L{sorted(SECONDARY_LEVELS)}')
        comps = t.get('components') or []
        for comp in comps:
            mm = re.fullmatch(r'(T\.[OKY]\.6\.\d+)\.([a-z])', comp)
            if not mm or mm.group(1) not in outs or mm.group(2) not in COMPONENTS.get(mm.group(1), ''):
                errs.append(f'{i}: geçersiz bileşen {comp}' + (' (ikincil kodlarda yalnız a)' if comp[:-2] in SECONDARY else ''))
        for c in outs:
            if c in COMPONENTS and not any(x.startswith(c + '.') for x in comps):
                errs.append(f'{i}: {c} için bileşen yok')
        # metin(ler)
        mat = M.get(t.get('material'))
        sents = {}
        if not mat:
            errs.append(f'{i}: metin {t.get("material")} yok')
        else:
            mn = int(mat['id'][1:]) if re.fullmatch(r'Y\d{3}', str(mat['id'])) else -1
            ylo, yhi = Y_RANGE[part]
            if not ylo <= mn <= yhi:
                errs.append(f'{i}: metin {mat["id"]} bölüm {part} aralığında değil (Y{ylo:03}–Y{yhi:03})')
            if mat.get('kind') in ('tanık kartı', 'veri kartı'):
                errs.append(f'{i}: ana metin tanık/veri kartı olamaz (kartlar material2’de)')
            if theme and mat.get('theme') and mat.get('theme') != theme and mat.get('theme') not in THEME_ALT.get(L, set()):
                warns.append(f'{i}: metin {mat["id"]} teması {mat.get("theme")}, seviye teması {theme}')
            sents = {0: mat.get('title', '')}
            sents.update({s['n']: s.get('text', '') for s in mat.get('sentences', [])})
            if phase in FRESH and mat['id'] in used_before and used_before[mat['id']] != i:
                errs.append(f'{i}: {phase} görevi daha önce kullanılan metni kullanıyor ({mat["id"]}, ilk {used_before[mat["id"]]})')
            used_before.setdefault(mat['id'], i)
        m2s = as_list(t.get('material2'))
        for k2, m2 in enumerate(m2s):
            if m2 not in M:
                errs.append(f'{i}: ikinci metin {m2} yok')
                continue
            n2 = int(m2[1:]) if re.fullmatch(r'Y\d{3}', str(m2)) else -1
            if not Y_RANGE[part][0] <= n2 <= Y_RANGE[part][1]:
                errs.append(f'{i}: ikinci metin {m2} bölüm {part} aralığında değil')
            if phase in FRESH and m2 in used_before and used_before[m2] != i:
                errs.append(f'{i}: {phase} görevi daha önce kullanılan ikinci metni/kartı kullanıyor ({m2}, ilk {used_before[m2]})')
            used_before.setdefault(m2, i)
            if k2 == 0:
                sents[100] = M[m2].get('title', '')
                sents.update({s['n'] + 100: s.get('text', '') for s in M[m2].get('sentences', [])})
        # konu tekrarı (bölümler arası): taze aşamada metin konusu ve yazı konusu yeni olmalı
        frs = frames_of(t)
        builds = [fr['build'] for fr in frs if isinstance(fr.get('build'), dict)]
        topics = {low(mat.get('topic', ''))} if mat else set()
        topics |= {low((M.get(x) or {}).get('topic', '')) for x in m2s if (M.get(x) or {}).get('kind') not in CARD_KINDS}
        topics |= {low(b.get('topic', '')) for b in builds}
        topics -= {''}
        for tp in sorted(topics):
            if phase in FRESH and tp in topic_seen and topic_seen[tp] != i:
                errs.append(f'{i}: {phase} görevinin konusu "{tp}" daha önce kullanıldı ({topic_seen[tp]})')
            topic_seen.setdefault(tp, i)
        qn = low(re.sub(r'\s+', ' ', t.get('question') or ''))
        if qn and qn in q_seen:
            errs.append(f'{i}: soru metni {q_seen[qn]} ile aynı')
        q_seen.setdefault(qn, i)
        # kanıt
        ev = t.get('evidence')
        evs = []
        if ev:
            if set(ev) - {'sentences', 'quote'} or not ev.get('sentences') or not ev.get('quote'):
                errs.append(f'{i}: evidence {{sentences, quote}} olmalı')
            evs = ev.get('sentences', [])
            for n in evs:
                if n not in sents:
                    errs.append(f'{i}: kanıt cümlesi {n} metinde yok (0 = başlık; 100+ = ilk ikinci metin)')
            q = ev.get('quote')
            if q and not any(q in sents.get(n, '') for n in evs):
                errs.append(f'{i}: kanıt alıntısı cümle/başlık metninde birebir yok: "{q[:50]}"')
        # etkileşim
        try:
            check_interaction(i, t, sents, M, mat, errs)
        except (TypeError, KeyError, AttributeError, ValueError, IndexError) as ex:
            errs.append(f'{i}: interaction kanonik biçimde değil ({type(ex).__name__}: {ex})')
        nodes = list(walk(t.get('interaction')))
        types = {n.get('type') for n in nodes}
        labels = [n.get('label') for n in nodes if n.get('label')]
        fr = frs[0] if frs else {}
        b = builds[0] if builds else {}
        pieces = [p for p in fr.get('pieces') or [] if isinstance(p, dict)] if isinstance(fr.get('pieces'), list) else []
        links = [x for x in fr.get('links') or [] if isinstance(x, dict)] if isinstance(fr.get('links'), list) else []
        sups = [s for s in b.get('supports') or [] if isinstance(s, dict)] if isinstance(b.get('supports'), list) else []
        pat, choice = fr.get('pattern'), b.get('choice')
        ways = {p.get('way') for p in pieces if p.get('role') == 'destek'} | {s.get('way') for s in sups}
        pats = t.get('patterns') or []
        if not isinstance(pats, list) or set(pats) - PATTERNS:
            errs.append(f'{i}: patterns {sorted(PATTERNS)} listesi olmalı')
            pats = []
        if phase == 'exam':
            if frs:
                errs.append(f'{i}: sınav sade ekrandır — frame bloğu olamaz')
        else:
            if not frs:
                errs.append(f'{i}: frame (kalıp) zorunlu — sınav dışındaki her görev')
            if len(frs) > 1:
                errs.append(f'{i}: görevde tek frame bloğu olmalı ({len(frs)})')
            want = {x for x in (pat, choice) if x}
            if set(pats) != want:
                errs.append(f'{i}: patterns {sorted(pats)} kalıp kümesiyle {sorted(want)} aynı değil')
            miss = sorted({p.get('sentence') for p in pieces if p.get('sentence') not in evs}
                          | {x.get('sentence') for x in ((fr.get('verse') or {}).get('lines') or []) if isinstance(x, dict)
                             and x.get('sentence') not in evs} - {None})
            if miss and pieces:
                errs.append(f'{i}: söküm parçalarının cümle(leri) {miss} evidence.sentences içinde değil')
            if isinstance(fr.get('verse'), dict) and not set(evs) & {s for s in sents if 0 < s < 100}:
                errs.append(f'{i}: şiir görevinde evidence en az bir mısrayı göstermeli')
        # açılış sırası (kalıp, yol, destek, kayıt) — tuzaklar dahil
        if phase != 'exam':
            tr_pats = {tr.get('pattern') for tr in fr.get('traps') or [] if isinstance(tr, dict)} | \
                      {tr.get('choice') for tr in fr.get('traps') or [] if isinstance(tr, dict)}
            for pp in (set(pats) | tr_pats) - {None}:
                if pp in PATTERN_INTRO and L < PATTERN_INTRO[pp]:
                    errs.append(f'{i}: kalıp "{pp}" L{PATTERN_INTRO[pp]}’de açılır; L{L}’de kullanılamaz (tuzakta da)')
            tr_ways = {(tr.get('way') or {}).get('value') for tr in fr.get('traps') or [] if isinstance(tr, dict) and isinstance(tr.get('way'), dict)} | \
                      {(tr.get('support') or {}).get('way') for tr in fr.get('traps') or [] if isinstance(tr, dict) and isinstance(tr.get('support'), dict)}
            for wy in (ways | tr_ways) - {None}:
                if wy in WAY_INTRO and L < WAY_INTRO[wy]:
                    errs.append(f'{i}: yol "{wy}" L{WAY_INTRO[wy]}’de açılır')
            if sups and L < SUPPORT_INTRO:
                errs.append(f'{i}: kendi üründe destek (build.supports) L{SUPPORT_INTRO}’da açılır')
            if 'kayit' in types and L < KAYIT_INTRO:
                errs.append(f'{i}: kayıt (konuşma) L{KAYIT_INTRO}’da açılır')
        # kod → kalıp
        if phase != 'exam':
            if O14 in outs:
                if pat not in ('tanitici', 'karsilastirma_zitlik') or not pieces:
                    errs.append(f'{i}: T.O.6.14 söküm kalıbı tanitici ya da karsilastirma_zitlik olmalı (parçalarla)')
                if mat and max([s.get('p', 1) for s in mat.get('sentences') or []] or [1]) < 2:
                    errs.append(f'{i}: T.O.6.14 metin düzeyinde çalışır — metin en az 2 paragraf (s. 41)')
            if O17 in outs and pat != 'siir':
                errs.append(f'{i}: T.O.6.17 kalıbı siir olmalı')
            if O17 in outs and mat and mat.get('kind') not in POEM_KINDS:
                errs.append(f'{i}: T.O.6.17 metni şiir/mâni/türkü olmalı')
            if O18 in outs and (pat != 'gelistirme' or not any(p.get('role') == 'destek' for p in pieces)):
                errs.append(f'{i}: T.O.6.18 kalıbı gelistirme + destek parçası olmalı')
            if (O13 in outs or O16 in outs) and pat != 'oykuleyici':
                errs.append(f'{i}: T.O.6.13/T.O.6.16 kalıbı oykuleyici olmalı')
            if O16 in outs and 'siralama' in types:
                errs.append(f'{i}: T.O.6.16 bölümleri sıralanmaz (G06-03-09)')
            if (Y3 in outs or Y14 in outs or K19 in outs) and not b:
                errs.append(f'{i}: üretim kodu (T.Y.6.3/T.Y.6.14/T.K.6.19) build ister')
            if Y14 in outs and (b.get('channel') != 'yazi' or not any(s.get('way') in ('tanik', 'sayisal') for s in sups)):
                errs.append(f'{i}: T.Y.6.14: channel yazi + en az bir tanık/sayısal destek')
            if K19 in outs and (b.get('channel') != 'konusma' or not any(s.get('way') in ('tanik', 'sayisal') for s in sups)):
                errs.append(f'{i}: T.K.6.19: channel konusma + en az bir tanık/sayısal destek')
            if b.get('channel') == 'konusma' and 'kayit' not in types:
                errs.append(f'{i}: konuşma kurulumunda kayit adımı olmalı')
            if b.get('channel') == 'konusma' and K19 not in outs:
                errs.append(f'{i}: konuşma kurulumu yalnız T.K.6.19 görevinde (anlatım biçimi T.K.6.3 G06-03-08’in)')
            if 'siralama' in types and 'sirali_kronolojik' not in pats:
                errs.append(f'{i}: siralama yalnız sıralı-kronolojik adımlarda')
        if 'kayit' in types and K19 not in outs:
            errs.append(f'{i}: kayit yalnız T.K.6.19 görevinde')
        # bileşen → zorunlu kanıt
        ex = phase == 'exam'
        req = {
            f'{O14}.a': ('≥3 önemli bilgi parçası / "Önemli bilgi"', sum(1 for p in pieces if p.get('role') in ('ozellik', 'bilgi')) >= 3, 'Önemli bilgi'),
            f'{O14}.b': ('≥2 ilişki bağı / "İlişki"', sum(1 for x in links if x.get('rel') in ('ozellik', 'benzer', 'farkli')) >= 2, 'İlişki'),
            f'{O17}.a': ('verse / "Biçim"', isinstance(fr.get('verse'), dict), 'Biçim'),
            f'{O17}.b': ('form bağı / "Söyleyiş"', any('form' in x for x in links), 'Söyleyiş'),
            f'{O18}.a': ('yol etiketli destek parçası / "Yol"', any(p.get('role') == 'destek' and p.get('way') for p in pieces), 'Yol'),
            f'{O18}.b': ('destek bağı + effect / "Katkı"', any(x.get('rel') == 'destek' and x.get('effect') for x in links), 'Katkı'),
            f'{Y3}.a': ('build.choice + purpose + "Kalıp seçimi"', bool(choice and b.get('purpose')) and 'Kalıp seçimi' in labels, 'Kalıp seçimi'),
            f'{Y3}.b': ('build.slots + yazma "Dizgi"', bool(b.get('slots')) and any(n.get('type') == 'yazma' and n.get('label') == 'Dizgi' for n in nodes), 'Dizgi'),
            f'{Y14}.a': ('tanık/sayısal supports + "Destek seçimi"', any(s.get('way') in ('tanik', 'sayisal') for s in sups) and 'Destek seçimi' in labels, 'Destek seçimi'),
            f'{Y14}.b': ('channel yazi + yazma "Dizgi"', b.get('channel') == 'yazi' and any(n.get('type') == 'yazma' and n.get('label') == 'Dizgi' for n in nodes), 'Dizgi'),
            f'{K19}.a': ('channel konusma + supports + "Destek seçimi"', b.get('channel') == 'konusma' and bool(sups) and 'Destek seçimi' in labels, 'Destek seçimi'),
            f'{K19}.b': ('kayit "Prova"', any(n.get('type') == 'kayit' and n.get('label') == 'Prova' for n in nodes), 'Prova'),
            f'{O13}.a': ('kişi/mekân/zaman gözleri', len({'kisi', 'mekan', 'zaman'} & {p.get('role') for p in pieces}) >= 2, None),
            f'{O16}.a': ('serim/düğüm/çözüm gözleri', {'serim', 'dugum', 'cozum'} <= {p.get('role') for p in pieces}, None),
        }
        for comp in comps:
            if comp not in req:
                continue
            msg, ok, lab = req[comp]
            if ex:
                if lab and lab not in labels:
                    errs.append(f'{i}: sınavda {comp} için "{lab}" adımı yok')
            elif not ok:
                errs.append(f'{i}: {comp} için kalıpta zorunlu kanıt yok: {msg}')
        if 'Kalıp seçimi' in labels and 'Dizgi' in labels and labels.index('Kalıp seçimi') > labels.index('Dizgi'):
            errs.append(f'{i}: "Kalıp seçimi" adımı "Dizgi"den önce gelmeli')
        if 'Destek seçimi' in labels:
            for lb in ('Dizgi', 'Prova'):
                if lb in labels and labels.index('Destek seçimi') > labels.index(lb):
                    errs.append(f'{i}: "Destek seçimi" adımı "{lb}"dan önce gelmeli')
        if phase in FRESH - {'exam'} and not types & {'yazma', 'kayit'}:
            errs.append(f'{i}: {phase} aşamasında en az bir açık uçlu adım (yazma/kayit) olmalı')
        if phase == 'diagnostic':
            sols = [(n.get('shown') or {}).get('solutions') for n in nodes if isinstance(n.get('shown'), dict)]
            sols = [s for s in sols if s]
            if not sols or len(sols[0]) < 2 or any(not isinstance(x, dict) or set(x) != {'by', 'steps'} for x in sols[0]):
                errs.append(f'{i}: diagnostic: shown.solutions en az iki {{by, steps}} sayfa (Telaş/Süs) göstermeli')
        # mekanik → etkileşim
        mreq = {'sokum_masasi': ('söküm parçaları', bool(pieces)),
                'mentese': ('menteşe bağları', any(x.get('rel') for x in links)),
                'katki_muhru': ('katkı (effect) bağı', any(x.get('effect') for x in links)),
                'hece_cetveli': ('verse', isinstance(fr.get('verse'), dict)),
                'ahenk_metronomu': ('form bağı', any('form' in x for x in links)),
                'kalip_rafi': ('"Kalıp seçimi" adımı', 'Kalıp seçimi' in labels),
                'destek_cekmecesi': ('destek parçası ya da supports', bool(ways)),
                'alinti_kutusu': ('tanık gösterme', 'tanik' in ways),
                'veri_panosu': ('sayısal veri', 'sayisal' in ways),
                'dizgi_tezgahi': ('yazma "Dizgi"', any(n.get('type') == 'yazma' and n.get('label') == 'Dizgi' for n in nodes)),
                'prova_kursusu': ('kayit', 'kayit' in types),
                'kulup_dergisi': ('vaka/transfer yazma ya da kayıt', phase in ('case', 'transfer') and bool(types & {'yazma', 'kayit'}))}
        if mech in mreq and not mreq[mech][1]:
            errs.append(f'{i}: {mech} aracı {mreq[mech][0]} ister')
        # yazma/kayıt, rubrik, gizlilik
        q = t.get('question') or ''
        rub = t.get('rubric') or []
        lr = low(' '.join(rub))
        if types & {'yazma', 'kayit'}:
            if not 3 <= len(rub) <= 5:
                errs.append(f'{i}: yazma/kayıt görevinde 3–5 maddelik rubric yok')
            if Y3 in outs and 'Dizgi' in labels and 'kalıp' not in lr:
                errs.append(f'{i}: T.Y.6.3 rubriği "kalıp" ölçütünü adıyla içermeli')
            if (Y14 in outs or K19 in outs) and not ('destek' in lr and 'kaynak' in lr):
                errs.append(f'{i}: T.Y.6.14/T.K.6.19 rubriği "destek" ve "kaynak" ölçütlerini içermeli')
            if any(n.get('type') == 'yazma' and n.get('label') in ('Gerekçe', 'İlişki', 'Katkı', 'Söyleyiş', 'Önemli bilgi', 'Yol', 'Biçim')
                   for n in nodes) and 'metinden' not in lr:
                errs.append(f'{i}: okuma gerekçesi rubriği "metinden" ölçütünü içermeli')
            if 'cihazda' not in q:
                errs.append(f'{i}: yazma/kayıt görevinin sorusu ürünün yalnız "cihazda" kaldığını söylemeli')
        elif rub:
            warns.append(f'{i}: yazma/kayıt olmayan görevde rubrik')
        if rub and RUBRIC_BAD.search(' '.join(rub)):
            errs.append(f'{i}: rubrik kapsam dışı ölçüyor ("{RUBRIC_BAD.search(" ".join(rub)).group(0)}")')
        if re.search(r'otomatik puan|yapay zekâ (puan|değerlendir)|yükle(yin|)\b|buluta', q, re.I):
            errs.append(f'{i}: otomatik puan/yükleme iddiası (ürün cihazda kalır, yetişkin onaylar)')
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
        for rx, msg in ((LISTENING, 'dinleme aracı (G06-03-19)'), (OTHER_TOOLS, 'başka oyunun aracı'),
                        (TEACH_TERMS, 'bağlantı ifadesi öğretimi (G06-03-06)'),
                        (PRODUCTION, 'yazma süreci/yaratıcı yazma (G06-03-20)'), (NET, 'gerçek ağ/sohbet (çocuk güvenliği)')):
            hit = rx.search(st)
            if hit:
                errs.append(f'{i}: öğrenci metninde {msg}: "{hit.group(0)}"')
        if re.search(r'\b(adın|adını|soyad|okulunun adı|adresin|telefon)', q, re.I):
            errs.append(f'{i}: kişisel bilgi istenemez (takma ad; çocuk güvenliği)')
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
        frs = [f for t in ts for f in frames_of(t)]
        blds = [f['build'] for f in frs if isinstance(f.get('build'), dict)]
        choices = [b.get('choice') for b in blds]
        pats = [f.get('pattern') for f in frs]
        allp = [p for f in frs for p in f.get('pieces') or [] if isinstance(p, dict)]
        allways = {p.get('way') for p in allp if p.get('role') == 'destek'} | \
                  {s.get('way') for b in blds for s in b.get('supports') or [] if isinstance(s, dict)}
        types_l = [{x.get('type') for x in walk(t.get('interaction'))} for t in ts]
        dizgi = sum(1 for t in ts if any(x.get('label') == 'Dizgi' and x.get('type') == 'yazma' for x in walk(t.get('interaction'))))
        if kind == 'full' and ph != PHASES_FULL:
            errs.append(f'L{L}: aşama sırası {ph}')
        for k2 in ('case', 'exam', 'repair'):
            if kind == k2 and set(ph) != {k2}:
                errs.append(f'L{L}: {k2} aşamaları {ph}')
        if kind == 'combined':
            for c in codes:
                if c in SECONDARY:
                    if c not in got:
                        errs.append(f'L{L}: ikincil kod {c} hiç kullanılmamış')
                    continue
                cp = [t.get('phase') for t in ts if c in (t.get('outcomes') or [])]
                if not any(p in ('model', 'guided') for p in cp) or not any(p in ('independent', 'transfer') for p in cp):
                    errs.append(f'L{L}: {c} için model/rehberli ve bağımsız/transfer görev yok ({cp})')
        ref = LEVEL_REF.get(L)
        if ref and ref not in (ts[0].get('question') or ''):
            errs.append(f'L{L}: seviyenin ilk görevi "{ref}" adıyla atıf yapmalı')
        if kind in ('full', 'combined'):
            if len({t.get('material') for t in ts}) < 3:
                errs.append(f'L{L}: 3’ten az farklı metin')
            for c in codes:
                if c in SECONDARY:
                    continue
                miss = [f'{c}.{x}' for x in COMPONENTS[c] if f'{c}.{x}' not in comps]
                if miss:
                    errs.append(f'L{L}: seviye {c} bileşenlerini kapsamıyor: {miss}')
        for pp, lv in PATTERN_INTRO.items():
            if lv == L and pp not in set(pats) | set(choices):
                errs.append(f'L{L}: bu seviyede açılan kalıp görevlerde yok: {pp}')
        for wy, lv in WAY_INTRO.items():
            if lv == L and wy not in allways:
                errs.append(f'L{L}: bu seviyede açılan yol görevlerde yok: {wy}')
        # seviye odakları (SPEC §5)
        if L in (1, 16):
            pool = PARA_TYPES if L == 1 else STRUCTS
            cs = [c for c in choices if c in pool]
            if len(set(cs)) < 3:
                errs.append(f'L{L}: en az 3 farklı doğru kalıp seçimi olmalı ({sorted(set(cs))})')
            if cs and max(cs.count(x) for x in set(cs)) / len(cs) > 0.7:
                errs.append(f'L{L}: bir kalıp seçimlerin %70’inden fazlası')
        if L == 2 and (choices.count('aciklama') < 4 or dizgi < 3):
            errs.append('L2: en az 4 görevde aciklama kurulumu ve en az 3 "Dizgi" olmalı (2. Tablo T1)')
        if L == 4 and not any(isinstance(f.get('verse'), dict) and f['verse'].get('meter') is None for f in frs):
            errs.append('L4: en az bir ölçüsüz karşı örnek (meter null) olmalı')
        if L == 5 and sum(1 for f in frs if any(isinstance(x, dict) and 'form' in x for x in f.get('links') or [])) < 3:
            errs.append('L5: en az 3 görevde biçim ↔ söyleyiş (form) bağı olmalı')
        if L in (4, 5) and any(p != 'siir' for p in pats):
            errs.append(f'L{L}: bütün görevler siir kalıbında olmalı')
        if L == 6 and (pats.count('tanitici') + choices.count('tanitici') < 4 or sum(1 for b in blds if b.get('size') == 'metin') < 3):
            errs.append('L6: en az 4 görevde tanitici ve en az 3 metin düzeyinde kurulum olmalı (paragraftan metne)')
        if L == 8 and not {'tanimlama', 'karsilastirma', 'benzetme', 'orneklendirme'} <= allways:
            errs.append(f'L8: dört yolun hepsi görevlerde olmalı ({sorted(allways - {None})})')
        if L == 9 and not {'tanik', 'sayisal'} <= {p.get('way') for p in allp}:
            errs.append('L9: tanık ve sayısal yol söküm parçalarında olmalı')
        if L == 10 and (any(b.get('channel') != 'konusma' for b in blds) or sum(1 for ty in types_l if 'kayit' in ty) < 3):
            errs.append('L10: bütün kurulumlar konuşma ve en az 3 kayıt olmalı')
        if L == 13 and sum(1 for b in blds if any(isinstance(s, dict) and s.get('way') in ('tanik', 'sayisal') for s in b.get('supports') or [])) < 4:
            errs.append('L13: en az 4 görevde tanık/sayısal destekli yazı olmalı')
        if L == 14 and pats.count('karsilastirma_zitlik') + choices.count('karsilastirma_zitlik') < 4:
            errs.append('L14: en az 4 görevde karsilastirma_zitlik olmalı')
        if L == 16 and 'E_MAINSTRUCT' not in json.dumps(ts, ensure_ascii=False):
            errs.append('L16: ana yapı (E_MAINSTRUCT) tuzağı yok')
        if L == 17 and pats.count('tanitici') < 4:
            errs.append('L17: en az 4 tanıtıcı söküm olmalı')
        if L == 18 and pats.count('karsilastirma_zitlik') < 4:
            errs.append('L18: en az 4 karşılaştırma-zıtlık söküm olmalı')
        if L == 19 and sum(1 for f in frs if f.get('pieces') and isinstance(f.get('build'), dict)) < 3:
            errs.append('L19: en az 3 görevde aynı kalıpta söküm + kurulum birlikte olmalı')
        if kind == 'case':
            for c in CASE_CODES[L]:
                if c not in got:
                    errs.append(f'L{L}: vaka {c} kodunu içermeli')
            if not any(ty & {'yazma', 'kayit'} for ty in types_l):
                errs.append(f'L{L}: vakada en az bir yazma/kayıt görevi olmalı')
        if kind == 'exam':
            for c in PRIMARY:
                for x in COMPONENTS[c]:
                    if f'{c}.{x}' not in comps:
                        errs.append(f'L{L}: sınav {c}.{x} bileşenini ölçmeli')
            ty_all = set().union(*types_l) - {'adimli'}
            for need in ('yazma', 'kayit'):
                if need not in ty_all:
                    errs.append(f'L{L}: sınavda en az bir {need} görevi olmalı')
            if len(ty_all) < 4:
                errs.append(f'L{L}: sınavda en az 4 farklı etkileşim türü olmalı ({sorted(ty_all)})')
    if partial:
        print('UYARI --partial: seviye sayısı/aşama sırası/bileşen ve vaka kapsamı/açılışlar/seviye odakları denetlenmedi; '
              'bölüm kabulü için --partial olmadan (bütün bölümlerle) çalıştır')
    for w in warns:
        print('UYARI', w)
    for e in errs:
        print('HATA ', e)
    n_fr = sum(1 for t in T if frames_of(t))
    print(f'{len(M)} metin, {len(T)} görev, {n_fr} kalıplı görev, {len(errs)} hata, {len(warns)} uyarı')
    return 1 if errs else 0


if __name__ == '__main__':
    sys.stdout.reconfigure(encoding='utf-8')
    sys.exit(main(sys.argv[1:]))
