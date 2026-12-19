"""Gizli Mesaj görev dosyalarını SPEC.md'ye göre denetler.

Kullanım: python validate.py part-A.json [part-B.json ...]   (ya da tasks.json)
         python validate.py --partial taslak.json   (yazım sırasında: seviye toplam denetimleri atlanır)
Çıkış kodu 0 = hata yok. Bölüm kabulü yalnız --partial OLMADAN 0 hatayla.
Taze aşamaların (bağımsız, transfer, vaka, sınav) metin/ikinci metin/konu tekeli yalnız bütün bölümler
birlikte verildiğinde tam denetlenir (bölümler arası, önce ve sonra).
"""
import json
import math
import re
import sys

O6, O9, O15, O16, O21, Y10 = 'T.O.6.6', 'T.O.6.9', 'T.O.6.15', 'T.O.6.16', 'T.O.6.21', 'T.Y.6.10'
PRIMARY = [O15, O16, O21, Y10]
SECONDARY = {O6, O9}
LEVELS = {  # L: (kodlar, tür, görev sayısı, bölüm, tema)
    1: ([O15], 'full', 6, 'A', 1), 2: ([O15], 'full', 6, 'A', 1), 3: ([O15], 'full', 6, 'A', 1), 4: (None, 'case', 5, 'A', 1),
    5: ([O16], 'full', 6, 'A', 3), 6: ([O16], 'full', 6, 'A', 3), 7: ([O16], 'full', 6, 'A', 3),
    8: ([O16], 'full', 6, 'B', 3), 9: (None, 'case', 5, 'B', 3),
    10: ([O21], 'full', 6, 'B', 4), 11: ([O21], 'full', 6, 'B', 4), 12: ([Y10], 'full', 6, 'B', 4), 13: ([Y10], 'full', 6, 'B', 4),
    14: ([O15, O21, Y10, O9], 'combined', 6, 'C', 4), 15: (None, 'case', 5, 'C', 4),
    16: ([O16, Y10, O6], 'combined', 6, 'C', 4), 17: (None, 'case', 5, 'C', None),
    18: (PRIMARY + [O6, O9], 'repair', 6, 'C', None), 19: (PRIMARY, 'exam', 12, 'C', None),
}
LEVEL_IDS, _n = {}, 1
for _L in sorted(LEVELS):
    LEVEL_IDS[_L] = (_n, _n + LEVELS[_L][2] - 1)
    _n += LEVELS[_L][2]
MEB_LEVEL, MEB_IDS = 20, (117, 131)
THEME_ALT = {14: {1}, 16: {3}}
TEACH_LEVELS = sorted(L for L, v in LEVELS.items() if v[1] in ('full', 'combined', 'repair'))
COMPONENTS = {O15: 'ab', O16: 'ab', O21: 'abc', Y10: 'abc', O6: 'b', O9: 'b'}
ALL_CODES = set(COMPONENTS)
CASE_CODES = {4: {O15}, 9: {O16}, 15: {O21, Y10}, 17: {O15, O16, O21, Y10}}
SECONDARY_LEVELS = {O9: {14, 18}, O6: {16, 18}}
LEVEL_REF = {6: 'Olay Zinciri', 14: 'Hikâye Dedektifi', 16: 'Mesaj Dedektifi'}
ID_RANGE = {'A': (1, 41), 'B': (42, 76), 'C': (77, 116)}
G_RANGE = {'A': (1, 99), 'B': (100, 199), 'C': (200, 299)}

# Şişe özelliklerinin açılış seviyeleri (tuzaklar dahil)
INTRO = {'flags': 1, 'inText_false': 3, 'buoys': 5, 'story_set': 6, 'planks': 7, 'shuffle': 8, 'flaw': 8,
         'sieve': 10, 'notes': 11, 'dossier': 12, 'core': 14}
ERRORS = {'E_KEY_DETAIL': 1, 'E_KEY_VAGUE': 1, 'E_TIE': 2, 'E_KEY_LITERAL': 3, 'E_SECTION': 5, 'E_BOUNDARY': 5,
          'E_SECTIONSET': 6, 'E_STORYPART': 6, 'E_SEAM': 7, 'E_ORDER': 8, 'E_ANALYZE': 10, 'E_DETAIL': 10,
          'E_MISSING': 10, 'E_FLOW': 11, 'E_COPY': 11, 'E_DISTORT': 11, 'E_SOURCEMIX': 12, 'E_CORE': 14}
ERR_OPEN = dict(ERRORS, E_TIE=1)
PHASES_FULL = ['model', 'guided', 'guided_faded', 'diagnostic', 'independent', 'transfer']
FRESH = {'independent', 'transfer', 'case', 'exam'}
HELP = {'model': 'full', 'guided': 'full', 'guided_faded': 'on_request', 'diagnostic': 'on_request', 'repair': 'on_request'}
HELPED = {'model', 'guided', 'guided_faded', 'diagnostic', 'repair'}
MECH = {'bayrak_diregi', 'flama_bagi', 'bos_bayrak', 'samandira', 'iskele', 'dagilmis_sayfalar', 'kum_elegi',
        'akis_seridi', 'sise_masasi', 'koy_defteri', 'karsi_kiyi_postasi', 'sinav_sayfasi'}
KINDS = {'bilgi metni', 'tanıtım yazısı', 'gezi yazısı', 'haber', 'makale', 'blog yazısı', 'anı', 'mektup', 'günlük',
         'seyir defteri', 'röportaj', 'duyuru', 'hikâye', 'masal', 'fabl', 'durum dosyası'}
MODES = {'bilgilendirici', 'öyküleyici'}
MAT_KEYS = {'id', 'kind', 'mode', 'title', 'theme', 'author', 'topic', 'fiction', 'facts', 'sentences', 'timeline', 'seamFlaw'}
INFO_SET, STORY_SET = ('giris', 'gelisme', 'sonuc'), ('serim', 'dugum', 'cozum')
SIEVE_KINDS = {'bilgi', 'olay', 'ayrinti', 'ornek', 'aciklama', 'tekrar'}
DROP_ALWAYS = {'ayrinti', 'ornek', 'aciklama', 'tekrar'}
ALIEN = ('audioCue', 'broadcast', 'swapCue', 'functions', 'dys', 'chainCue', 'relations', 'routeCue', 'meanings',
         'strategies', 'ownLog', 'stageCue', 'senses', 'figures', 'sketchCue', 'clueKinds', 'frameCue', 'patterns')
ALIEN_BLOCKS = ('pin', 'mark', 'hook', 'link', 'swap', 'route', 'stage', 'sketch', 'frame')
OTHER_CODE_NOTE = {'T.Y.6.3': ' (defterde ikincil ama bu oyunda kullanılmaz — SPEC §2.2; G06-03-12’nin)',
                   'T.O.6.14': ' (G06-03-12’nin; metin yapısı)', 'T.O.6.13': ' (G06-03-07’nin; hikâye unsurları)',
                   'T.O.6.8': ' (G06-03-07’nin)', 'T.O.6.3': ' (G06-03-10’un; strateji seçimi)',
                   'T.D.6.13': ' (G06-03-19’un; dinleme ikizi)', 'T.D.6.14': ' (G06-03-19’un; dinleme ikizi)',
                   'T.D.6.19': ' (G06-03-19’un; dinleme ikizi)', 'T.K.6.14': ' (G06-03-19’un; sözlü özet)',
                   'T.O.6.11': ' (G06-03-15’in)', 'T.O.6.20': ' (G06-03-02’nin)', 'T.O.6.5': ' (G06-03-01’in)',
                   'T.O.6.22': ' (G06-03-11’in)', 'T.O.6.23': ' (G06-03-11’in)', 'T.Y.6.2': ' (G06-03-20’nin)',
                   'T.O.7.13': ' (7. sınıf)', 'T.Y.7.10': ' (7. sınıf)'}
# Kapsam dışı (görev metninin bütünü; why/feedback hariç)
_OOS = (r'sebep-sonuç|neden-sonuç|problem-çözüm|\bikna|tartışma (paragraf|metin)|metin yapı|paragraf tür|'
        r'tanıtıcı (yapı|metin)|karşılaştırma-zıtlık|sıralı-kronolojik|düşünceyi geliştirme|söz sanat|kişileştirme|'
        r'\bbenzetme|\bmecaz|terim anlam|gerçek anlam|\bdeyim|atasöz|tema sözü|kavram alanı|hikâye unsur|hikaye unsur|'
        r'olay örgüsü|ana duygu|yardımcı düşünce|konusu (nedir|ne)\b|metin türü|türü nedir|hangi türde|bağlaç|'
        r'bağlantı ifade|eleştir|olumlu yargı|olumsuz yargı|\bjüri|bakış açısı|ölçüte göre grupla|grupları adlandır|'
        r'okuma stratejisi|organize edici|ilgisiz cümle|akışı bozan cümle|sözlü özet|sesli özet|mikrofon|ses kaydı|'
        r'\bkaydet|yaratıcı yaz')
OUT_OF_SCOPE = re.compile(_OOS + r'|ana fik(ir|r)|ana düşünce', re.I)
OUT_OF_SCOPE_SEC = re.compile(_OOS, re.I)   # T.O.6.6/T.O.6.9 görevinde öğretmen metni "ana fikir" diyebilir
MAIN_IDEA_Q = re.compile(r'ana fik(ir|r)|ana düşünce|konusu (nedir|ne)\b', re.I)
PRODUCTION = re.compile(r'hikâye(ni|yi)? yaz|hikaye(ni|yi)? yaz|öykü(nü|yü)? yaz|şiir(ini|i)? yaz|masal(ını|ı)? yaz|taslak|'
                        r'gözden geçir|yaratıcı yaz|yayımla|paylaş(ım)? (sayfası|panosu)', re.I)
LISTENING = re.compile(r'\bdinle(?!yici|sin)|\bradyo|\byayın(ı|da|a|ın)?\b|\bfrekans|\bspiker|\banons|\bpin\b|📌|geri sar|'
                       r'ses kaydı|\bkaydet|mikrofon|sesli özet|sözlü özet', re.I)
OTHER_TOOLS = re.compile(r'\bfener|\bkonak|\bvagon|\bçip\b|iz taşı|\bmercek|\bkanca|\bzincir|Çift Perde|\bkukla|Gerçek Yaka|'
                         r'Mecaz Yaka|Terim Ada|bağlam ipi|anlam köprü|\beşk[âa]l|silüet|\bterazi|fabrika bandı|\bkroki|'
                         r'\bmühür|\bmührü|söküm|\bdizgi|kalıp gözü|menteşe|hece cetveli|anahtar döküm|öz odası|'
                         r'özet makinesi|ip panosu|posta kulesi', re.I)
GAME_NAMES = re.compile(r'Kelime Dedektifi|İki Anlamlı Dünya|Kelime Eşleştirme|Deyimler Ülkesi|Bilgelik Hazinesi|'
                        r'Mesaj Dedektifi|Olay Zinciri|Görev Planlayıcısı|Hikâye Dedektifi|Kanıt Avcısı|Yazarlar Kulübü|'
                        r'Sözcük Şehri|Karakter Tasarımcısı|Kim Kimdir|Kelime Fabrikası|Editör Masal|Noktalama Polisi|'
                        r'Radyo Dedektifi|Hikâye Stüdyosu')
TEACH_TERMS = re.compile(r'bağlaç|bağlantı ifade|bağlantı sözcü|geçiş ifade|geçiş sözcü', re.I)
NET = re.compile(r'internette ara|google|arama motoru|e-posta (gönder|yaz|at)|sohbet (odası|uygulaması)|canlı sohbet|'
                 r'whatsapp|instagram|tiktok|youtube|https?://|www\.', re.I)
NET_MAT = re.compile(r'https?://|www\.|@\w+\.(com|net|org)|whatsapp|instagram|tiktok|youtube|google|facebook', re.I)
PERSONAL = re.compile(r'\b(adın|adını|soyad|okulunun adı|adresin|telefon)|kendi anı(nı|n)\b|senin başından geçen', re.I)
RUBRIC_BAD = re.compile(r'yazım|noktalama|bağlaç|bağlantı ifade|geçiş sözcü|söz varlığı|kelime seçimi|sözcük seçimi|'
                        r'\bvurgu|tonlama|ses tonu|sesini|beden dili|yaratıcı|güzel yazı|akıcı', re.I)
FAMOUS = re.compile(r'Atatürk|Mustafa Kemal|İsmet İnönü|Kâzım Karabekir|Halide Edib|Nene Hatun|Yunus Emre|Mevlana|Mevlânâ|'
                    r'Nasreddin|Fatih Sultan|Mimar Sinan|Kaşgarlı|Dede Korkut|Aziz Sancar|Barış Manço|Âşık Veysel|Aşık Veysel|'
                    r'Mehmet Akif|Cahit Arf|Nazım Hikmet|Orhan Veli|Ziya Gökalp|Ömer Seyfettin|Karacaoğlan|Evliya Çelebi|'
                    r'Piri Reis|Uluğ Bey|İbn-i Sina|Hezarfen|Einstein|Edison|Tesla|Newton|Marie Curie|Graham Bell', re.I)
COPY_GUARD = re.compile(r'Korkma,? sönmez|Dağ başını duman almış|Dandini dandini|Ninni de bebeğim|Evvel zaman içinde,? kalbur|'
                        r'Çanakkale içinde|Bahçelerde börülce|Mâni mâni|Uzun ince bir yoldayım|Ne mutlu Türk[’\']?üm diyene|'
                        r'Memleketimi seviyorum|Bir elin nesi var', re.I)
QUOTE = re.compile(r'[“”"]')
NUMBER = re.compile(r'\b\d{3,}\b')
CARD_HEAD = re.compile(r'^[^:]{2,30}:\s')

LABEL_OF = {f'{O15}.a': 'Anahtar', f'{O15}.b': 'Bağ', f'{O16}.a': 'Bölüm', f'{O16}.b': 'Geçiş',
            f'{O21}.a': 'Çözümleme', f'{O21}.b': 'Ayıklama', f'{O21}.c': 'Kapsül',
            f'{Y10}.a': 'Çözümleme', f'{Y10}.b': 'Ayıklama', f'{Y10}.c': 'Kapsül', f'{O6}.b': 'Öz', f'{O9}.b': 'Öz'}
LABEL_ORDER = [('Anahtar', 'Bağ'), ('Bölüm', 'Geçiş'), ('Çözümleme', 'Ayıklama'), ('Ayıklama', 'Kapsül')]
MIN3_LABELS = ('Anahtar', 'Bölüm', 'Kapsül')


def low(s):
    return str(s).replace('I', 'ı').replace('İ', 'i').lower().strip()


def tokens(s):
    return re.findall(r'[0-9a-zçğıöşüâîû]+', low(s))


def grams(s, n=5):
    t = tokens(s)
    return {tuple(t[k:k + n]) for k in range(len(t) - n + 1)}


def has_stem(word, text):
    w = low(word)
    if ' ' in w:
        return w in low(text)
    return bool(w) and any(tok.startswith(w) for tok in tokens(text))


def stem_absent(word, text):
    w = low(word)
    if ' ' in w:
        return w not in low(text)
    st = w[:max(4, len(w) - 2)] if len(w) > 4 else w
    return not any(tok.startswith(st) for tok in tokens(text))


def nwords(s):
    return len(tokens(s))


def fingerprint(m):
    return ' '.join(tokens(' '.join(s.get('text', '') for s in m.get('sentences') or [])))


def as_list(x):
    return x if isinstance(x, list) else ([x] if x else [])


def is_sub(sents, ref, allowed=None):
    return isinstance(ref, dict) and isinstance(ref.get('text'), str) and ref['text'] \
        and ref.get('sentence') in sents and (allowed is None or ref['sentence'] in allowed) \
        and ref['text'] in sents[ref['sentence']]


# ---- Etkileşim: SPEC.md §6 kanonik biçimi (Radyo biçimi; pin→bottle) ----------------------------------------
ITYPES = {'secim', 'coklu_secim', 'sise', 'siniflama', 'eslestirme', 'siralama', 'tablo', 'yazma', 'adimli'}
ALLOWED = {
    'secim': {'options'}, 'coklu_secim': {'options'}, 'sise': set(),
    'siniflama': {'items', 'slots', 'key', 'traps'}, 'eslestirme': {'items', 'slots', 'key', 'traps'},
    'siralama': {'items', 'key', 'traps'}, 'tablo': {'rows', 'cols', 'key', 'traps'},
    'yazma': {'slots', 'answer', 'traps'}, 'adimli': {'steps'},
}
COMMON = {'type', 'bottle', 'shown', 'label'}
SHOWN = {'solutions', 'items', 'cards'}
BOTTLE_KEYS = {'mode', 'flags', 'buoys', 'planks', 'shuffle', 'sieve', 'notes', 'flow', 'paper', 'core', 'starters',
               'receiver', 'play', 'traps'}
TRAP_KINDS = {'flag', 'tie', 'set', 'boundary', 'label', 'plank', 'clue', 'kind', 'keep', 'note', 'order', 'core'}


def walk(it, depth=0):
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


def _err(i, t, o, where, errs, L):
    e = o.get('error')
    if not e:
        errs.append(f'{i}: {where}: error yok')
        return
    if e not in ERRORS:
        errs.append(f'{i}: {where}: bilinmeyen hata kodu {e}')
    elif L is not None and ERR_OPEN[e] > L:
        errs.append(f'{i}: {where}: {e} L{ERR_OPEN[e]}’de açılır; L{L}’de kullanılamaz')
    if e not in (t.get('feedback') or {}):
        errs.append(f'{i}: {where}: {e} için feedback yok')
    if e not in (t.get('repair') or {}):
        errs.append(f'{i}: {where}: {e} için repair yok')
    if not o.get('why'):
        errs.append(f'{i}: {where}: why yok')


class Ctx:
    """Görev bağlamı: metin cümleleri, paragraflar, kaynak 5'lileri."""
    def __init__(self, mat):
        self.mat = mat or {}
        ss = self.mat.get('sentences') or []
        self.N = len(ss)
        self.nums = [s.get('n') for s in ss]
        self.text = {s.get('n'): s.get('text', '') for s in ss}
        self.para = {s.get('n'): s.get('p') for s in ss}
        self.paras = sorted({p for p in self.para.values() if isinstance(p, int)})
        self.all = ' '.join([self.mat.get('title', '')] + [s.get('text', '') for s in ss])
        self.grams = grams(self.all)
        self.words = nwords(' '.join(s.get('text', '') for s in ss))
        self.mode = self.mat.get('mode')

    def copies(self, s):
        return bool(grams(s) & self.grams)


def check_bottle(i, t, bt, C, L, where, errs, warns):
    outs = t.get('outcomes') or []
    phase = t.get('phase')
    if not isinstance(bt, dict) or set(bt) - BOTTLE_KEYS:
        errs.append(f'{i}: {where}: {sorted(BOTTLE_KEYS)} dışında anahtar')
        return
    if bt.get('mode') != C.mode:
        errs.append(f'{i}: {where}.mode "{bt.get("mode")}" metnin türüyle ({C.mode}) aynı olmalı')
    if not bt.get('play'):
        errs.append(f'{i}: {where}.play yok (şişede ne olur)')
    feats = [k for k in ('flags', 'buoys', 'sieve') if k in bt]
    if not feats:
        errs.append(f'{i}: {where}: şişe en az bayrak, şamandıra ya da elek taşımalı')
    rng = set(range(1, C.N + 1))
    # ---- bayraklar (T.O.6.15)
    flags = bt.get('flags')
    if flags is not None:
        if O15 not in outs:
            errs.append(f'{i}: {where}.flags yalnız T.O.6.15 görevinde')
        if not isinstance(flags, list) or not 3 <= len(flags) <= 5:
            errs.append(f'{i}: {where}.flags 3–5 bayrak olmalı')
            flags = flags if isinstance(flags, list) else []
        words = [low(f.get('word', '')) for f in flags if isinstance(f, dict)]
        if len(set(words)) != len(words):
            errs.append(f'{i}: {where}.flags: aynı sözcük iki kez')
        covered = set()
        for k, f in enumerate(flags):
            w = f'{where}.flags[{k}]'
            if not isinstance(f, dict) or set(f) != {'word', 'inText', 'ties'} or not isinstance(f.get('word'), str) \
                    or not f['word'].strip() or not isinstance(f.get('inText'), bool) or not isinstance(f.get('ties'), list):
                errs.append(f'{i}: {w}: {{word, inText, ties}} olmalı')
                continue
            ties = f['ties']
            if len(ties) < 2 or len(set(ties)) != len(ties) or not set(ties) <= rng:
                errs.append(f'{i}: {w}: ties ≥2 farklı cümle (1..{C.N}) olmalı')
                continue
            covered |= {C.para.get(n) for n in ties}
            if f['inText']:
                if not has_stem(f['word'], ' '.join(C.text[n] for n in ties)):
                    errs.append(f'{i}: {w}: "{f["word"]}" metinde geçen bayrak ama bağlı cümlelerin hiçbirinde geçmiyor')
            else:
                if L < INTRO['inText_false']:
                    errs.append(f'{i}: {w}: metinde geçmeyen bayrak L{INTRO["inText_false"]}’te açılır')
                if not stem_absent(f['word'], C.all):
                    errs.append(f'{i}: {w}: "{f["word"]}" inText false ama metinde (kökü) geçiyor')
        if flags and covered != set(C.paras):
            errs.append(f'{i}: {where}.flags: bayraksız paragraf var ({sorted(set(C.paras) - covered)}) — direk kalkmaz')
        if len(C.paras) < 2:
            errs.append(f'{i}: {where}: bayrak görevinde metin en az 2 paragraf olmalı')
    # ---- şamandıralar (T.O.6.16.a)
    buoys = bt.get('buoys')
    if buoys is not None:
        if O16 not in outs:
            errs.append(f'{i}: {where}.buoys yalnız T.O.6.16 görevinde')
        if L < INTRO['buoys']:
            errs.append(f'{i}: {where}.buoys L{INTRO["buoys"]}’te açılır')
        if C.mode == 'öyküleyici' and L < INTRO['story_set']:
            errs.append(f'{i}: {where}: öyküleyici takım (serim/düğüm/çözüm) L{INTRO["story_set"]}’da açılır')
        if len(C.paras) < 3:
            errs.append(f'{i}: {where}: bölüm görevinde metin en az 3 paragraf olmalı')
        if not isinstance(buoys, list) or any(not isinstance(b, dict) or set(b) != {'label', 'sentences', 'sign'} for b in buoys):
            errs.append(f'{i}: {where}.buoys [{{label, sentences, sign}}] olmalı')
            buoys = []
        seq = [n for b in buoys for n in (b.get('sentences') if isinstance(b.get('sentences'), list) else [])]
        if seq != list(range(1, C.N + 1)) or any(not b.get('sentences') for b in buoys):
            errs.append(f'{i}: {where}.buoys bütün cümleleri sırayla, bitişik ve bir kez kapsamalı (1..{C.N})')
        labels = [b.get('label') for b in buoys]
        if C.mode == 'bilgilendirici':
            ok = len(labels) >= 3 and labels[0] == 'giris' and labels[-1] == 'sonuc' and all(x == 'gelisme' for x in labels[1:-1])
            want = 'giris → gelisme(ler) → sonuc'
        else:
            ok = labels == list(STORY_SET)
            want = 'serim → dugum → cozum'
        if buoys and not ok:
            errs.append(f'{i}: {where}.buoys etiketleri {labels}; metnin türüne ({C.mode}) uygun takım: {want}')
        for k, b in enumerate(buoys):
            if not is_sub(C.text, b.get('sign'), set(b.get('sentences') or [])):
                errs.append(f'{i}: {where}.buoys[{k}].sign o bölümün bir cümlesinde birebir değil')
    # ---- iskele tahtaları (T.O.6.16.b)
    planks = bt.get('planks')
    flaw = C.mat.get('seamFlaw')
    if planks is not None:
        if O16 not in outs:
            errs.append(f'{i}: {where}.planks yalnız T.O.6.16 görevinde')
        if L < INTRO['planks']:
            errs.append(f'{i}: {where}.planks L{INTRO["planks"]}’de açılır')
        if not buoys:
            errs.append(f'{i}: {where}.planks şamandıra (buoys) ister')
        if not isinstance(planks, list) or not planks:
            errs.append(f'{i}: {where}.planks boş olmayan liste olmalı')
            planks = []
        afters = []
        for k, pl in enumerate(planks):
            w = f'{where}.planks[{k}]'
            if not isinstance(pl, dict) or not {'after', 'ok', 'flow'} <= set(pl) or set(pl) - {'after', 'ok', 'flow', 'clue', 'bridge'}:
                errs.append(f'{i}: {w}: {{after, ok, flow, clue?, bridge?}} olmalı')
                continue
            a = pl['after']
            afters.append(a)
            if not isinstance(a, int) or not buoys or not 0 <= a < len(buoys) - 1:
                errs.append(f'{i}: {w}: after bölüm dizini olmalı (0..{len(buoys) - 2})')
                continue
            if pl.get('flow') != ('olay' if C.mode == 'öyküleyici' else 'dusunce'):
                errs.append(f'{i}: {w}: flow öyküleyicide "olay", bilgilendiricide "dusunce"')
            first_next = (buoys[a + 1].get('sentences') or [None])[0]
            last_prev = (buoys[a].get('sentences') or [None])[-1]
            if pl.get('ok') is True:
                if 'bridge' in pl or not is_sub(C.text, pl.get('clue'), {first_next, last_prev}):
                    errs.append(f'{i}: {w}: uygun geçişte clue, sınır cümlelerinden ({last_prev}, {first_next}) birebir söz olmalı; bridge yok')
                if flaw == first_next:
                    errs.append(f'{i}: {w}: metin bu sınırda bilerek kopuk (seamFlaw {flaw}); ok false olmalı')
            elif pl.get('ok') is False:
                if L < INTRO['flaw']:
                    errs.append(f'{i}: {w}: kopuk geçiş L{INTRO["flaw"]}’de açılır')
                if 'clue' in pl or len(str(pl.get('bridge', '')).split()) < 4:
                    errs.append(f'{i}: {w}: kopuk geçişte bridge (≥4 sözcük onarım cümlesi) olmalı; clue yok')
                if flaw != first_next:
                    errs.append(f'{i}: {w}: kopuk denen sınır metnin seamFlaw cümlesi değil ({flaw} ≠ {first_next})')
            else:
                errs.append(f'{i}: {w}: ok true/false olmalı')
        if len(set(afters)) != len(afters):
            errs.append(f'{i}: {where}.planks: aynı sınır iki kez')
    if flaw and not any(isinstance(p, dict) and p.get('ok') is False for p in (planks or [])):
        errs.append(f'{i}: metin {C.mat.get("id")} bilerek kopuk (seamFlaw); yalnız kopuk tahtayı bulduran görevde kullanılır')
    # ---- dağılmış sayfalar
    sh = bt.get('shuffle')
    if sh is not None:
        if O16 not in outs or not buoys:
            errs.append(f'{i}: {where}.shuffle yalnız T.O.6.16 görevinde ve şamandırayla')
        if L < INTRO['shuffle']:
            errs.append(f'{i}: {where}.shuffle L{INTRO["shuffle"]}’de açılır')
        if not isinstance(sh, list) or sorted(sh) != C.paras or sh == C.paras:
            errs.append(f'{i}: {where}.shuffle paragraf numaralarının ({C.paras}) kimlik dışı bir permütasyonu olmalı')
    # ---- elek (T.O.6.21.a-b, T.Y.6.10.a-b)
    sieve = bt.get('sieve')
    kept = set()
    if sieve is not None:
        if not ({O21, Y10} & set(outs)):
            errs.append(f'{i}: {where}.sieve yalnız T.O.6.21/T.Y.6.10 görevinde')
        if L < INTRO['sieve']:
            errs.append(f'{i}: {where}.sieve L{INTRO["sieve"]}’da açılır')
        if not isinstance(sieve, list) or any(not isinstance(s, dict) or set(s) != {'sentence', 'kind', 'keep'} for s in sieve):
            errs.append(f'{i}: {where}.sieve [{{sentence, kind, keep}}] olmalı')
            sieve = []
        if sorted(s.get('sentence') for s in sieve if isinstance(s.get('sentence'), int)) != list(range(1, C.N + 1)) \
                or len(sieve) != C.N:
            errs.append(f'{i}: {where}.sieve her cümleyi (1..{C.N}) bir kez kapsamalı')
        for s in sieve:
            kd, kp = s.get('kind'), s.get('keep')
            if kd not in SIEVE_KINDS or not isinstance(kp, bool):
                errs.append(f'{i}: {where}.sieve[{s.get("sentence")}]: kind {sorted(SIEVE_KINDS)}, keep true/false')
                continue
            if (kd == 'olay' and C.mode != 'öyküleyici') or (kd == 'bilgi' and C.mode != 'bilgilendirici'):
                errs.append(f'{i}: {where}.sieve[{s.get("sentence")}]: "{kd}" bu metnin türünde ({C.mode}) kullanılmaz')
            if kd in DROP_ALWAYS and kp:
                errs.append(f'{i}: {where}.sieve[{s.get("sentence")}]: {kd} her zaman dökülür (keep false)')
            if kp:
                kept.add(s.get('sentence'))
        if sieve:
            if len(kept) < 2:
                errs.append(f'{i}: {where}.sieve: en az 2 önemli cümle tutulmalı')
            if 3 * len(kept) > 2 * C.N:
                errs.append(f'{i}: {where}.sieve: tutulan {len(kept)} cümle metnin 2/3’ünü aşıyor')
            if not any(s.get('kind') in ('ayrinti', 'ornek', 'aciklama') and s.get('keep') is False for s in sieve):
                errs.append(f'{i}: {where}.sieve: en az bir ayrıntı/örnek/açıklama dökülmeli')
    # ---- notlar ve akış (c)
    notes = bt.get('notes')
    if notes is not None:
        if not ({O21, Y10} & set(outs)):
            errs.append(f'{i}: {where}.notes yalnız T.O.6.21/T.Y.6.10 görevinde')
        if L < INTRO['notes']:
            errs.append(f'{i}: {where}.notes L{INTRO["notes"]}’de açılır')
        if sieve is None:
            errs.append(f'{i}: {where}.notes elek (sieve) ister — notlar elekten gelir')
        if not isinstance(notes, list) or len(notes) < 2 or any(not isinstance(x, dict) or set(x) != {'text', 'from'}
                                                                 or not isinstance(x.get('from'), list) or not x['from'] for x in notes):
            errs.append(f'{i}: {where}.notes ≥2 {{text, from}} olmalı')
            notes = [x for x in notes if isinstance(x, dict) and isinstance(x.get('from'), list) and x['from']] if isinstance(notes, list) else []
        flow = bt.get('flow')
        want_flow = 'kronolojik' if C.mode == 'öyküleyici' else 'dusunce'
        if flow != want_flow:
            errs.append(f'{i}: {where}.flow "{flow}" — {C.mode} metinde "{want_flow}"')
        used = set()
        for k, x in enumerate(notes):
            if nwords(x.get('text', '')) < 3:
                errs.append(f'{i}: {where}.notes[{k}]: not en az 3 sözcük')
            if C.copies(x.get('text', '')):
                errs.append(f'{i}: {where}.notes[{k}]: kaynakla 5 sözcük art arda aynı — kendi cümlesi değil')
            if sieve is not None and not set(x['from']) <= kept:
                errs.append(f'{i}: {where}.notes[{k}].from yalnız elekte tutulan cümlelerden ({sorted(kept)}) olmalı')
            used |= set(x['from'])
        if sieve is not None and kept and used != kept:
            errs.append(f'{i}: {where}.notes tutulan her cümleyi kapsamalı (eksik {sorted(kept - used)})')
        tl = C.mat.get('timeline') if flow == 'kronolojik' else None
        pos = (lambda n: tl.index(n) if n in tl else 999) if isinstance(tl, list) else (lambda n: n)
        keys = [min(pos(n) for n in x['from']) for x in notes]
        if keys != sorted(keys):
            errs.append(f'{i}: {where}.notes {flow} akışına göre sıralı değil' + (' (timeline)' if isinstance(tl, list) else ''))
    elif 'flow' in bt:
        errs.append(f'{i}: {where}.flow yalnız notlarla')
    pp = bt.get('paper')
    if pp is not None:
        if notes is None:
            errs.append(f'{i}: {where}.paper yalnız notlarla (kapsül)')
        if not isinstance(pp, int) or not 8 <= pp <= C.words // 2:
            errs.append(f'{i}: {where}.paper 8..{C.words // 2} (kaynak {C.words} kelimenin yarısı) olmalı')
    # ---- öz satırı (T.O.6.6.b / T.O.6.9.b sınırlı)
    core = bt.get('core')
    if core is not None:
        if L < INTRO['core']:
            errs.append(f'{i}: {where}.core L{INTRO["core"]}’te açılır')
        if O6 in outs and O9 in outs:
            errs.append(f'{i}: {where}.core: bir görevde T.O.6.6 ya da T.O.6.9, ikisi birden değil')
        if O6 in outs:
            if not isinstance(core, dict) or set(core) != {'sentence', 'text'} or not is_sub(C.text, core):
                errs.append(f'{i}: {where}.core (T.O.6.6.b): metindeki öz cümlesi {{sentence, text}} birebir')
        elif O9 in outs:
            if not isinstance(core, dict) or set(core) != {'written'} or nwords(core.get('written', '')) < 5 or C.copies(core['written']):
                errs.append(f'{i}: {where}.core (T.O.6.9.b): {{written}} ≥5 sözcük, kendi cümlesi')
        else:
            errs.append(f'{i}: {where}.core yalnız T.O.6.6/T.O.6.9 (ikincil) görevinde')
    elif O6 in outs or O9 in outs:
        errs.append(f'{i}: {where}: T.O.6.6/T.O.6.9 görevinde öz satırı (core) olmalı')
    for k in ('starters', 'receiver'):
        if k in bt:
            if not isinstance(bt[k], list) or not bt[k] or not all(isinstance(x, str) and x.strip() for x in bt[k]):
                errs.append(f'{i}: {where}.{k} boş olmayan metin listesi olmalı')
            if phase not in HELPED:
                errs.append(f'{i}: {where}.{k} yalnız yardım alan aşamalarda ({phase} değil) — yardım azalır')
    # ---- tuzaklar
    traps = bt.get('traps') or []
    if phase != 'model' and not traps:
        errs.append(f'{i}: {where}: model dışındaki aşamada en az bir şişe tuzağı olmalı')
    flags_ok = [f for f in (flags or []) if isinstance(f, dict)]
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
        ok, same = True, False
        if kind == 'flag':
            ok = flags is not None and isinstance(v, dict) and set(v) == {'word', 'inText'} and isinstance(v.get('inText'), bool)
            same = ok and low(v['word']) in [low(f.get('word', '')) for f in flags_ok]
            if ok and v['inText'] is False and L < INTRO['inText_false']:
                errs.append(f'{i}: {w}: metinde geçmeyen bayrak tuzağı L{INTRO["inText_false"]}’ten önce olmaz')
        elif kind == 'tie':
            ok = isinstance(v, dict) and set(v) == {'flag', 'sentence'} and isinstance(v.get('flag'), int) \
                and 0 <= v['flag'] < len(flags_ok) and v.get('sentence') in rng
            same = ok and v['sentence'] in (flags_ok[v['flag']].get('ties') or [])
        elif kind == 'set':
            ok = buoys is not None and v in MODES
            same = v == C.mode
            if ok and v == 'öyküleyici' and L < INTRO['story_set']:
                errs.append(f'{i}: {w}: öyküleyici takım L{INTRO["story_set"]}’dan önce tuzak olamaz')
        elif kind == 'boundary':
            ok = isinstance(v, dict) and set(v) == {'buoy', 'start'} and isinstance(v.get('buoy'), int) and buoys \
                and 0 <= v['buoy'] < len(buoys) and v.get('start') in rng
            same = ok and (buoys[v['buoy']].get('sentences') or [None])[0] == v['start']
        elif kind == 'label':
            ok = isinstance(v, dict) and set(v) == {'buoy', 'value'} and isinstance(v.get('buoy'), int) and buoys \
                and 0 <= v['buoy'] < len(buoys) and v.get('value') in INFO_SET + STORY_SET
            same = ok and buoys[v['buoy']].get('label') == v['value']
        elif kind == 'plank':
            pl = {p.get('after'): p for p in (planks or []) if isinstance(p, dict)}
            ok = isinstance(v, dict) and set(v) == {'after', 'ok'} and v.get('after') in pl and isinstance(v.get('ok'), bool)
            same = ok and pl[v['after']].get('ok') == v['ok']
        elif kind == 'clue':
            pl = {p.get('after'): p for p in (planks or []) if isinstance(p, dict)}
            ok = isinstance(v, dict) and set(v) == {'after', 'sentence', 'text'} and v.get('after') in pl and is_sub(C.text, v)
            same = ok and (pl[v['after']].get('clue') or {}) == {'sentence': v['sentence'], 'text': v['text']}
        elif kind in ('kind', 'keep'):
            sv = {s.get('sentence'): s for s in (sieve or []) if isinstance(s, dict)}
            ok = isinstance(v, dict) and set(v) == {'sentence', 'value'} and v.get('sentence') in sv
            if ok and kind == 'kind':
                ok = v['value'] in SIEVE_KINDS
            if ok and kind == 'keep':
                ok = isinstance(v['value'], bool)
            same = ok and sv[v['sentence']].get(kind) == v['value']
        elif kind == 'note':
            ok = notes is not None and isinstance(v, str) and nwords(v) >= 3
            same = ok and low(v) in [low(x.get('text', '')) for x in notes or []]
            if ok and tr.get('error') == 'E_COPY' and not C.copies(v):
                errs.append(f'{i}: {w}: E_COPY tuzağı kaynaktan gerçekten 5+ sözcük kopyalamalı')
        elif kind == 'order':
            n_notes = len(notes or [])
            ok = isinstance(v, list) and sorted(v) == list(range(n_notes)) and n_notes >= 2
            same = ok and v == list(range(n_notes))
        elif kind == 'core':
            ok = core is not None and isinstance(v, str) and v.strip()
            same = ok and isinstance(core, dict) and low(v) in (low(core.get('text', '')), low(core.get('written', '')))
        if not ok:
            errs.append(f'{i}: {w}: {kind} tuzağı geçersiz biçimde (SPEC §6)')
        elif same:
            errs.append(f'{i}: {w}: tuzak doğru cevapla aynı')
        _err(i, t, tr, w, errs, L)


def check_interaction(i, t, C, errs, warns, L, it=None, where='interaction', depth=0):
    it = t.get('interaction') if it is None else it
    if not isinstance(it, dict):
        errs.append(f'{i}: {where} nesne değil')
        return
    ty = it.get('type')
    if ty not in ITYPES or (ty == 'adimli' and depth):
        errs.append(f'{i}: {where}: geçersiz type {ty}' + (' (sözlü ürün/kayıt bu oyunda yok)' if ty == 'kayit' else ''))
        return
    extra = set(it) - COMMON - ALLOWED[ty]
    if extra:
        bad = sorted(extra & set(ALIEN_BLOCKS))
        errs.append(f'{i}: {where}: {ty} için tanımsız anahtar {sorted(extra)}' + (f' (başka oyunun bloğu {bad}; burada bottle)' if bad else ''))
    if ty == 'sise' and 'bottle' not in it:
        errs.append(f'{i}: {where}: sise türünde bottle bloğu yok')
    if 'bottle' in it:
        check_bottle(i, t, it['bottle'], C, L, f'{where}.bottle', errs, warns)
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
                _err(i, t, o, w, errs, L)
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
            _err(i, t, tr, w, errs, L)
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
            _err(i, t, tr, w, errs, L)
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
            _err(i, t, tr, w, errs, L)
    elif ty == 'yazma':
        if not it.get('answer') or not isinstance(it.get('slots'), list) or not it['slots']:
            errs.append(f'{i}: {where}: yazma {{slots: [istem], answer: örnek cevap}} ister')
        for k, tr in enumerate(it.get('traps') or []):
            w = f'{where}.traps[{k}]'
            if set(tr) != {'pattern', 'error', 'why'} or not tr.get('pattern'):
                errs.append(f'{i}: {w}: {{pattern, error, why}} olmalı')
            _err(i, t, tr, w, errs, L)
    elif ty == 'adimli':
        steps = it.get('steps') or []
        if len(steps) < 2:
            errs.append(f'{i}: {where}: adimli en az 2 adım ister')
        for k, st in enumerate(steps):
            check_interaction(i, t, C, errs, warns, L, st, f'{where}.steps[{k}]', depth + 1)


def bottles_of(t):
    return [n['bottle'] for n in walk(t.get('interaction')) if isinstance(n.get('bottle'), dict)]


def student_text(t):
    out = [t.get('question') or '', t.get('skill') or ''] + list(t.get('steps') or [])
    for n in walk(t.get('interaction')):
        out += [n.get('label') or '', n.get('answer') or '']
        out += [x for x in n.get('slots') or [] if isinstance(x, str)]
        for k in ('options', 'items', 'rows', 'cols'):
            out += [x.get('text', '') for x in n.get(k) or [] if isinstance(x, dict)]
        out += [x.get('text', '') for x in n.get('slots') or [] if isinstance(x, dict)]
        sh = n.get('shown') if isinstance(n.get('shown'), dict) else {}
        out += [str(x) for x in (sh.get('cards') or []) + (sh.get('items') or [])]
    for bt in bottles_of(t):
        out += [str(f.get('word', '')) for f in bt.get('flags') or [] if isinstance(f, dict)]
        out += [str(x.get('text', '')) for x in bt.get('notes') or [] if isinstance(x, dict)]
        out += [str(p.get('bridge', '')) for p in bt.get('planks') or [] if isinstance(p, dict)]
        out += [str(x) for x in (bt.get('starters') or []) + (bt.get('receiver') or [])]
        if isinstance(bt.get('core'), dict):
            out.append(str(bt['core'].get('written', '')))
    return '\n'.join(out)


def strip_why(x):
    if isinstance(x, dict):
        return {k: strip_why(v) for k, v in x.items() if k not in ('why', 'feedback')}
    if isinstance(x, list):
        return [strip_why(v) for v in x]
    return x


def error_codes(x, out=None):
    out = set() if out is None else out
    if isinstance(x, dict):
        if isinstance(x.get('error'), str):
            out.add(x['error'])
        for v in x.values():
            error_codes(v, out)
    elif isinstance(x, list):
        for v in x:
            error_codes(v, out)
    return out


def check_material(m, mid, errs, warns):
    kind = m.get('kind')
    sents = m.get('sentences') or []
    if not 3 <= len(sents) <= 16:
        errs.append(f'{mid}: {len(sents)} cümle (3–16)')
    if [s.get('n') for s in sents] != list(range(1, len(sents) + 1)):
        errs.append(f'{mid}: cümle numaraları 1..n değil')
    ps = [s.get('p') for s in sents]
    if not all(isinstance(x, int) for x in ps) or ps[:1] != [1] or any(b < a or b > a + 1 for a, b in zip(ps, ps[1:])):
        errs.append(f'{mid}: paragraf numaraları (p) 1’den başlayıp artmalı')
    if any(not s.get('text') for s in sents) or any(set(s) - {'n', 'p', 'text'} for s in sents):
        errs.append(f'{mid}: boş cümle ya da tanımsız alan (yalnız n, p, text)')
    words = sum(nwords(s.get('text', '')) for s in sents)
    if not 25 <= words <= 240:
        errs.append(f'{mid}: {words} kelime (25–240 olmalı)')
    elif not 40 <= words <= 200:
        warns.append(f'{mid}: {words} kelime (40–200 hedef)')
    for k in ('kind', 'mode', 'title', 'author', 'topic', 'theme'):
        if not m.get(k):
            errs.append(f'{mid}: {k} yok')
    if not isinstance(m.get('fiction'), bool):
        errs.append(f'{mid}: fiction true/false olmalı (olgu kalkanı)')
    if kind and kind not in KINDS:
        errs.append(f'{mid}: tür "{kind}" listede yok')
    if m.get('mode') and m['mode'] not in MODES:
        errs.append(f'{mid}: mode "{m["mode"]}" tanımsız ({sorted(MODES)})')
    if set(m) - MAT_KEYS:
        errs.append(f'{mid}: tanımsız alan {sorted(set(m) - MAT_KEYS)}')
    if m.get('topic') and m['topic'] != low(m['topic']):
        errs.append(f'{mid}: topic küçük harf olmalı')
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
    if NET_MAT.search(text):
        errs.append(f'{mid}: gerçek ağ adresi/marka/uygulama adı ({NET_MAT.search(text).group(0)})')
    cg = COPY_GUARD.search(text)
    if cg:
        errs.append(f'{mid}: bilinen edebî/halk metni dizesi ("{cg.group(0)}") — metinler özgün olmalı')
    tl = m.get('timeline')
    if tl is not None:
        if m.get('mode') != 'öyküleyici':
            errs.append(f'{mid}: timeline yalnız öyküleyici metinde')
        if not isinstance(tl, list) or sorted(tl) != list(range(1, len(sents) + 1)) or tl == list(range(1, len(sents) + 1)):
            errs.append(f'{mid}: timeline bütün cümlelerin kimlik dışı bir zaman sırası olmalı (metin sırası zaten kronolojikse yazma)')
    sf = m.get('seamFlaw')
    if sf is not None and (not isinstance(sf, int) or not 2 <= sf <= len(sents)):
        errs.append(f'{mid}: seamFlaw 2..{len(sents)} arasında bir cümle olmalı')
    if kind == 'durum dosyası':
        heads = {}
        for s in sents:
            heads.setdefault(s.get('p'), s.get('text', ''))
        if len(heads) < 3 or not all(CARD_HEAD.match(x) for x in heads.values()):
            errs.append(f'{mid}: durum dosyası ≥3 kart (paragraf) ve her kartın ilk cümlesi kaynağını söyler ("Liman notu: …")')


def expected_repair(e, L):
    d = ERRORS[e]
    if d <= L:
        return d
    prior = [x for x in TEACH_LEVELS if x <= L]
    return prior[-1] if prior else None


def misaligned(bt, C):
    """Bir bölüm paragraf sınırıyla örtüşmüyor mu? (konumdan tahmin engeli)"""
    for b in bt.get('buoys') or []:
        ss = b.get('sentences') or []
        if not ss:
            continue
        ps = {C.para.get(n) for n in ss}
        first_of_p = all(C.para.get(ss[0] - 1) != C.para.get(ss[0]) for _ in [0]) if ss[0] > 1 else True
        last_of_p = C.para.get(ss[-1] + 1) != C.para.get(ss[-1]) if ss[-1] < C.N else True
        if len(ps) > 1 or not first_of_p or not last_of_p:
            return True
    return False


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
        if not re.fullmatch(r'G\d{3}', str(mid)):
            errs.append(f'{mid}: metin kimliği G001 biçiminde değil')
        check_material(m, mid, errs, warns)
        fp = fingerprint(m)
        if fp and fp in fps:
            errs.append(f'{mid}: metin {fps[fp]} ile aynı (başka kimlikle kopya)')
        fps.setdefault(fp, mid)
        s1 = ' '.join(tokens((m.get('sentences') or [{}])[0].get('text', '')))
        if len(s1.split()) >= 4:
            if s1 in firsts:
                errs.append(f'{mid}: ilk cümlesi {firsts[s1]} ile aynı (yalnız sonu değiştirilmiş kopya metin)')
            firsts.setdefault(s1, mid)
    # ---- kullanım haritası (taze aşamaların tekeli: önce ve sonra, bölümler arası)
    mat_users, topic_users = {}, {}
    for t in T:
        for x in [t.get('material')] + as_list(t.get('material2')):
            if x in M:
                mat_users.setdefault(x, set()).add(t.get('id'))
                tp = low(M[x].get('topic', ''))
                if tp:
                    topic_users.setdefault(tp, set()).add(t.get('id'))
    # ---- görevler
    q_seen, seen_ids, by_level = {}, set(), {}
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
        for k in ('question', 'solution', 'skill', 'mechanic', 'phase', 'outcomes', 'components', 'material', 'bottleCue',
                  'help', 'source', 'interaction', 'steps', 'evidence'):
            if not t.get(k):
                errs.append(f'{i}: {k} yok')
        for alien in ALIEN:
            if alien in t:
                errs.append(f'{i}: başka oyunun alanı "{alien}" — bottleCue kullan')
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
            if c in SECONDARY and L not in SECONDARY_LEVELS[c]:
                errs.append(f'{i}: {c} (ikincil) yalnız L{sorted(SECONDARY_LEVELS[c])}')
        if not any(c in PRIMARY for c in outs):
            errs.append(f'{i}: her görev en az bir birincil kod taşır {PRIMARY}')
        comps = t.get('components') or []
        for comp in comps:
            mm = re.fullmatch(r'(T\.[OKY]\.6\.\d+)\.([a-z])', comp)
            if not mm or mm.group(1) not in outs or mm.group(2) not in COMPONENTS.get(mm.group(1), ''):
                errs.append(f'{i}: geçersiz bileşen {comp}' + (' (ikincil kodlarda yalnız b)' if comp[:-2] in SECONDARY else ''))
        for c in outs:
            if c in COMPONENTS and not any(x.startswith(c + '.') for x in comps):
                errs.append(f'{i}: {c} için bileşen yok')
        # metin(ler)
        mat = M.get(t.get('material'))
        if not mat:
            errs.append(f'{i}: metin {t.get("material")} yok')
        C = Ctx(mat)
        sents = {0: (mat or {}).get('title', '')}
        sents.update(C.text)
        if mat:
            mn = int(mat['id'][1:]) if re.fullmatch(r'G\d{3}', str(mat['id'])) else -1
            glo, ghi = G_RANGE[part]
            if not glo <= mn <= ghi:
                errs.append(f'{i}: metin {mat["id"]} bölüm {part} aralığında değil (G{glo:03}–G{ghi:03})')
            if theme and mat.get('theme') and mat.get('theme') != theme and mat.get('theme') not in THEME_ALT.get(L, set()):
                warns.append(f'{i}: metin {mat["id"]} teması {mat.get("theme")}, seviye teması {theme}')
            if mat.get('kind') == 'durum dosyası' and L < INTRO['dossier']:
                errs.append(f'{i}: durum dosyası L{INTRO["dossier"]}’de açılır')
        m2s = as_list(t.get('material2'))
        for k2, m2 in enumerate(m2s):
            if m2 not in M:
                errs.append(f'{i}: ikinci metin {m2} yok')
                continue
            n2 = int(m2[1:]) if re.fullmatch(r'G\d{3}', str(m2)) else -1
            if not G_RANGE[part][0] <= n2 <= G_RANGE[part][1]:
                errs.append(f'{i}: ikinci metin {m2} bölüm {part} aralığında değil')
            if k2 == 0:
                sents[100] = M[m2].get('title', '')
                sents.update({s['n'] + 100: s.get('text', '') for s in M[m2].get('sentences', [])})
        if phase in FRESH:
            for x in [t.get('material')] + m2s:
                others = sorted(mat_users.get(x, set()) - {i})
                if x in M and others:
                    errs.append(f'{i}: {phase} görevinin metni {x} başka görevlerde de kullanılıyor ({", ".join(others)}) — taze metin tekeldir')
                tp = low((M.get(x) or {}).get('topic', ''))
                others = sorted(topic_users.get(tp, set()) - mat_users.get(x, set()) - {i}) if tp else []
                if others:
                    errs.append(f'{i}: {phase} görevinin konusu "{tp}" başka görevlerde de var ({", ".join(others)})')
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
            evs = ev.get('sentences', []) or []
            for n in evs:
                if n not in sents:
                    errs.append(f'{i}: kanıt cümlesi {n} metinde yok (0 = başlık; 100+ = ilk ikinci metin)')
            q = ev.get('quote')
            if q and not any(q in sents.get(n, '') for n in evs):
                errs.append(f'{i}: kanıt alıntısı cümle/başlık metninde birebir yok: "{str(q)[:50]}"')
        # etkileşim
        try:
            check_interaction(i, t, C, errs, warns, L)
        except (TypeError, KeyError, AttributeError, ValueError, IndexError) as ex:
            errs.append(f'{i}: interaction kanonik biçimde değil ({type(ex).__name__}: {ex})')
        nodes = list(walk(t.get('interaction')))
        types = {n.get('type') for n in nodes}
        labels = [n.get('label') for n in nodes if n.get('label')]
        bts = bottles_of(t)
        bt = bts[0] if bts else {}
        flags = [f for f in bt.get('flags') or [] if isinstance(f, dict)] if isinstance(bt.get('flags'), list) else []
        buoys = [b for b in bt.get('buoys') or [] if isinstance(b, dict)] if isinstance(bt.get('buoys'), list) else []
        planks = [p for p in bt.get('planks') or [] if isinstance(p, dict)] if isinstance(bt.get('planks'), list) else []
        sieve = bt.get('sieve') if isinstance(bt.get('sieve'), list) else None
        notes = [x for x in bt.get('notes') or [] if isinstance(x, dict)] if isinstance(bt.get('notes'), list) else []
        core = bt.get('core') if isinstance(bt.get('core'), dict) else {}
        kaps = [n for n in nodes if n.get('label') == 'Kapsül']
        kaps_w = [n for n in kaps if n.get('type') == 'yazma']
        if phase == 'exam':
            if bts:
                errs.append(f'{i}: sınav sade ekrandır — bottle bloğu olamaz')
        else:
            if not bts:
                errs.append(f'{i}: bottle (şişe) zorunlu — sınav dışındaki her görev')
            if len(bts) > 1:
                errs.append(f'{i}: görevde tek bottle bloğu olmalı ({len(bts)})')
            refs = {b['sign'].get('sentence') for b in buoys if isinstance(b.get('sign'), dict)}
            refs |= {p['clue'].get('sentence') for p in planks if isinstance(p.get('clue'), dict)}
            if core.get('sentence'):
                refs.add(core['sentence'])
            miss = sorted(refs - set(evs) - {None})
            if miss:
                errs.append(f'{i}: şişedeki işaret/ipucu/öz cümle(leri) {miss} evidence.sentences içinde değil')
            # kod → şişe özelliği
            if O15 in outs and not flags:
                errs.append(f'{i}: T.O.6.15 görevi bayrak (flags) ister')
            if O16 in outs and not buoys:
                errs.append(f'{i}: T.O.6.16 görevi şamandıra (buoys) ister')
            if ({O21, Y10} & set(outs)) and sieve is None:
                errs.append(f'{i}: T.O.6.21/T.Y.6.10 görevi elek (sieve) ister')
            for n in kaps_w:
                if bt.get('paper') is None:
                    errs.append(f'{i}: "Kapsül" yazması kâğıt boyu (paper) ister')
                else:
                    a = n.get('answer') or ''
                    if isinstance(bt.get('paper'), int) and nwords(a) > bt['paper']:
                        errs.append(f'{i}: kapsül örnek cevabı {nwords(a)} sözcük, kâğıt boyu {bt["paper"]}')
                if C.copies(n.get('answer') or ''):
                    errs.append(f'{i}: kapsül örnek cevabı kaynakla 5 sözcük art arda aynı — kendi cümlesi değil')
            if 'siralama' in types and not (bt.get('shuffle') or notes):
                errs.append(f'{i}: siralama yalnız dağılmış sayfalar (shuffle) ya da akış şeridi notlarında')
            if bt.get('shuffle') and not any(n.get('type') == 'siralama' and len(n.get('items') or []) == len(C.paras) for n in nodes):
                errs.append(f'{i}: dağılmış sayfalar paragraf kartlarını ({len(C.paras)}) dizen bir siralama adımı ister')
        # bileşen → zorunlu kanıt
        ex = phase == 'exam'
        ev_ok = {
            f'{O15}.a': ('≥3 bayrak', len(flags) >= 3), f'{O15}.b': ('bayrak bağları', bool(flags)),
            f'{O16}.a': ('şamandıralar', bool(buoys)), f'{O16}.b': ('≥1 iskele tahtası', bool(planks)),
            f'{O21}.a': ('elek türleri', sieve is not None), f'{O21}.b': ('elek ayrımı', sieve is not None),
            f'{O21}.c': ('notlar + akış', len(notes) >= 2 and bool(bt.get('flow'))),
            f'{Y10}.a': ('elek türleri', sieve is not None), f'{Y10}.b': ('elek ayrımı', sieve is not None),
            f'{Y10}.c': ('notlar + kâğıt boyu', len(notes) >= 2 and bt.get('paper') is not None),
            f'{O6}.b': ('öz cümlesi işareti', bool(core.get('sentence'))), f'{O9}.b': ('yazılı öz satırı', bool(core.get('written'))),
        }
        for comp in comps:
            if comp not in LABEL_OF:
                continue
            lab = LABEL_OF[comp]
            if lab not in labels:
                errs.append(f'{i}: {comp} için "{lab}" adımı yok')
            if not ex and not ev_ok[comp][1]:
                errs.append(f'{i}: {comp} için şişede zorunlu kanıt yok: {ev_ok[comp][0]}')
            if comp == f'{Y10}.c' and not kaps_w:
                errs.append(f'{i}: T.Y.6.10.c "Kapsül" adımı yazma olmalı (yazılı özet)')
            if comp == f'{O21}.c' and phase in FRESH and not kaps_w:
                errs.append(f'{i}: {phase} aşamasında T.O.6.21.c "Kapsül" adımı yazma olmalı (kendi cümleleri)')
            if comp == f'{O9}.b' and not any(n.get('label') == 'Öz' and n.get('type') == 'yazma' for n in nodes):
                errs.append(f'{i}: T.O.6.9.b "Öz" adımı yazma olmalı')
        for a, b in LABEL_ORDER:
            if a in labels and b in labels and labels.index(a) > labels.index(b):
                errs.append(f'{i}: "{a}" adımı "{b}"dan önce gelmeli')
        if phase in FRESH - {'exam'} and 'yazma' not in types:
            errs.append(f'{i}: {phase} aşamasında en az bir açık uçlu adım (yazma) olmalı')
        if phase == 'diagnostic':
            sols = [(n.get('shown') or {}).get('solutions') for n in nodes if isinstance(n.get('shown'), dict)]
            sols = [s for s in sols if s]
            if not sols or len(sols[0]) < 2 or any(not isinstance(x, dict) or set(x) != {'by', 'steps'} for x in sols[0]):
                errs.append(f'{i}: diagnostic: shown.solutions en az iki {{by, steps}} şişe (Biriktir/Kırp) göstermeli')
        # mekanik → etkileşim
        mreq = {'bayrak_diregi': ('bayraklar', bool(flags)),
                'flama_bagi': ('bayrak + "Bağ" adımı', bool(flags) and 'Bağ' in labels),
                'bos_bayrak': ('metinde geçmeyen bayrak', any(f.get('inText') is False for f in flags)),
                'samandira': ('şamandıralar', bool(buoys)), 'iskele': ('iskele tahtaları', bool(planks)),
                'dagilmis_sayfalar': ('dağılmış sayfalar (shuffle)', bool(bt.get('shuffle'))),
                'kum_elegi': ('elek', sieve is not None), 'akis_seridi': ('notlar', bool(notes)),
                'sise_masasi': ('"Kapsül" yazması', bool(kaps_w)),
                'koy_defteri': ('durum dosyası + elek', (mat or {}).get('kind') == 'durum dosyası' and sieve is not None),
                'karsi_kiyi_postasi': ('vaka/transfer yazma', phase in ('case', 'transfer') and 'yazma' in types)}
        if mech in mreq and not mreq[mech][1]:
            errs.append(f'{i}: {mech} aracı {mreq[mech][0]} ister')
        # yazma, rubrik, gizlilik
        q = t.get('question') or ''
        rub = t.get('rubric') or []
        lr = low(' '.join(rub))
        if 'yazma' in types:
            if not 3 <= len(rub) <= 5:
                errs.append(f'{i}: yazma görevinde 3–5 maddelik rubric yok')
            if kaps_w and not ('öz' in lr.split() or lr.startswith('öz') or ' öz' in lr) :
                errs.append(f'{i}: kapsül rubriği "öz" ölçütünü adıyla içermeli')
            if kaps_w and not ('kendi cümle' in lr and 'akış' in lr):
                errs.append(f'{i}: kapsül rubriği "kendi cümleleri" ve "akış" ölçütlerini içermeli')
            if any(n.get('type') == 'yazma' and n.get('label') in ('Bağ', 'Geçiş', 'Gerekçe', 'Öz') for n in nodes) and 'metinden' not in lr:
                errs.append(f'{i}: gerekçe/öz yazması rubriği "metinden" ölçütünü içermeli')
            if 'cihazda' not in q:
                errs.append(f'{i}: yazma görevinin sorusu ürünün yalnız "cihazda" kaldığını söylemeli')
        elif rub:
            warns.append(f'{i}: yazma olmayan görevde rubrik')
        if rub and RUBRIC_BAD.search(' '.join(rub)):
            errs.append(f'{i}: rubrik kapsam dışı ölçüyor ("{RUBRIC_BAD.search(" ".join(rub)).group(0)}")')
        if re.search(r'otomatik puan|yapay zekâ (puan|değerlendir)|yükle(yin|)\b|buluta', q, re.I):
            errs.append(f'{i}: otomatik puan/yükleme iddiası (ürün cihazda kalır, yetişkin onaylar)')
        # onarım: hiçbir zaman ileri seviye ya da öğretim dışı seviye değil
        used_errs = error_codes(t.get('interaction') or {})
        for e in used_errs - set(t.get('feedback') or {}):
            pass  # _err zaten bildirir
        for e, lv in (t.get('repair') or {}).items():
            if e not in ERRORS:
                errs.append(f'{i}: repair bilinmeyen kod {e}')
                continue
            if ERR_OPEN[e] > L:
                errs.append(f'{i}: repair {e}: hata kodu L{ERR_OPEN[e]}’de açılır; L{L} görevinde olamaz')
            if not isinstance(lv, int) or lv not in TEACH_LEVELS:
                errs.append(f'{i}: repair {e}→{lv} öğretim seviyesi değil (tam/birleşik/onarım: {TEACH_LEVELS})')
            elif lv > L:
                errs.append(f'{i}: repair {e}→L{lv} görevin seviyesinden (L{L}) ileride; önceki öğretim seviyesini göster')
            elif lv != expected_repair(e, L):
                warns.append(f'{i}: repair {e}→L{lv}, varsayılan L{expected_repair(e, L)}')
        for e in (t.get('feedback') or {}):
            if e not in ERRORS:
                errs.append(f'{i}: feedback bilinmeyen kod {e}')
        want_help = HELP.get(phase, 'none')
        if t.get('help') != want_help:
            errs.append(f'{i}: help {t.get("help")} (beklenen {want_help})')
        if phase in FRESH and t.get('hints'):
            warns.append(f'{i}: {phase} görevinde ipucu var ama yardım "none"')
        blob = json.dumps(strip_why(t), ensure_ascii=False)
        sec = bool(SECONDARY & set(outs))
        hit = (OUT_OF_SCOPE_SEC if sec else OUT_OF_SCOPE).search(blob)
        if hit:
            errs.append(f'{i}: kapsam dışı içerik ({hit.group(0)})')
        st = student_text(t)
        if sec and MAIN_IDEA_Q.search(st):
            errs.append(f'{i}: öğrenci metninde "ana fikir/konu" sorusu — burada yalnız "öz cümlesi" (10/06’nın döngüsü)')
        for gm in GAME_NAMES.finditer(st):
            if LEVEL_REF.get(L) != gm.group(0):
                errs.append(f'{i}: öğrenci metninde başka oyun adı "{gm.group(0)}" (izinli atıf yalnız L{[k for k, v in LEVEL_REF.items() if v == gm.group(0)] or "—"})')
        st_clean = GAME_NAMES.sub(' ', st)
        for rx, msg in ((LISTENING, 'dinleme/ses kaydı aracı (G06-03-19)'), (OTHER_TOOLS, 'başka oyunun aracı'),
                        (TEACH_TERMS, 'bağlantı ifadesi öğretimi (G06-03-06)'),
                        (PRODUCTION, 'yazma süreci/yaratıcı yazma (G06-03-20)'), (NET, 'gerçek ağ/sohbet (çocuk güvenliği)')):
            hit = rx.search(st_clean)
            if hit:
                errs.append(f'{i}: öğrenci metninde {msg}: "{hit.group(0)}"')
        if PERSONAL.search(q):
            errs.append(f'{i}: kişisel bilgi/anı istenemez (takma ad; çocuk güvenliği)')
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
        pairs = [(t, b, Ctx(M.get(t.get('material')))) for t in ts for b in bottles_of(t)]
        types_l = [{x.get('type') for x in walk(t.get('interaction'))} for t in ts]
        labs_l = [[x.get('label') for x in walk(t.get('interaction'))] for t in ts]
        blob_l = [json.dumps(t, ensure_ascii=False) for t in ts]
        cnt = lambda f: sum(1 for t, b, C in pairs if f(t, b, C))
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
                # Açılış sırası: T.O.6.21.c (notlar) L11'de, T.O.6.16.b (köprüler) L7'de açılır
                miss = [f'{c}.{x}' for x in COMPONENTS[c] if f'{c}.{x}' not in comps and not (L == 10 and f'{c}.{x}' == 'T.O.6.21.c') and not (L in (5, 6) and f'{c}.{x}' == 'T.O.6.16.b')]
                if miss:
                    errs.append(f'L{L}: seviye {c} bileşenlerini kapsamıyor: {miss}')
        # açılış seviyesinde özellik görünmeli
        intro_have = {'flags': cnt(lambda t, b, C: bool(b.get('flags'))),
                      'inText_false': cnt(lambda t, b, C: any(isinstance(f, dict) and f.get('inText') is False for f in b.get('flags') or [])),
                      'buoys': cnt(lambda t, b, C: bool(b.get('buoys'))),
                      'story_set': cnt(lambda t, b, C: bool(b.get('buoys')) and C.mode == 'öyküleyici'),
                      'planks': cnt(lambda t, b, C: bool(b.get('planks'))),
                      'shuffle': cnt(lambda t, b, C: bool(b.get('shuffle'))),
                      'flaw': cnt(lambda t, b, C: any(isinstance(p, dict) and p.get('ok') is False for p in b.get('planks') or [])),
                      'sieve': cnt(lambda t, b, C: b.get('sieve') is not None),
                      'notes': cnt(lambda t, b, C: bool(b.get('notes'))),
                      'dossier': sum(1 for t in ts if (M.get(t.get('material')) or {}).get('kind') == 'durum dosyası'),
                      'core': cnt(lambda t, b, C: b.get('core') is not None)}
        for f, lv in INTRO.items():
            if lv == L and not intro_have[f]:
                errs.append(f'L{L}: bu seviyede açılan özellik görevlerde yok: {f}')
        # seviye odakları (SPEC §5)
        if L == 1 and sum(1 for b in blob_l if 'E_KEY_DETAIL' in b or 'E_KEY_VAGUE' in b) < 4:
            errs.append('L1: en az 4 görevde ayrıntı/genel bayrak tuzağı (E_KEY_DETAIL/E_KEY_VAGUE) olmalı')
        if L == 2 and (sum(1 for lb in labs_l if 'Bağ' in lb) < 4 or sum(1 for b in blob_l if 'E_TIE' in b) < 3):
            errs.append('L2: en az 4 görevde "Bağ" adımı ve en az 3 görevde E_TIE tuzağı olmalı')
        if L == 3 and intro_have['inText_false'] < 4:
            errs.append('L3: en az 4 görevde metinde geçmeyen bayrak (inText false) olmalı')
        if L in (5, 6, 8) and cnt(lambda t, b, C: bool(b.get('buoys')) and misaligned(b, C)) < 3:
            errs.append(f'L{L}: en az 3 görevde bir bölüm paragraf sınırıyla örtüşmemeli (konumdan tahmin engeli)')
        if L == 5 and cnt(lambda t, b, C: bool(b.get('buoys')) and C.mode != 'bilgilendirici'):
            errs.append('L5: bütün bölüm görevleri bilgilendirici (giriş/gelişme/sonuç)')
        if L == 6 and (intro_have['story_set'] < 4 or cnt(lambda t, b, C: bool(b.get('buoys')) and C.mode == 'bilgilendirici') < 1
                       or sum(1 for b in blob_l if 'E_SECTIONSET' in b) < 2):
            errs.append('L6: ≥4 öyküleyici, ≥1 bilgilendirici bölüm görevi ve ≥2 görevde E_SECTIONSET tuzağı olmalı')
        if L == 7 and cnt(lambda t, b, C: any(isinstance(p, dict) and p.get('ok') is True for p in b.get('planks') or [])) < 4:
            errs.append('L7: en az 4 görevde ipuçlu (uygun) iskele tahtası olmalı')
        if L == 8 and (intro_have['shuffle'] < 3 or intro_have['flaw'] < 3):
            errs.append('L8: en az 3 görevde dağılmış sayfa ve en az 3 görevde kopuk tahta olmalı')
        if L == 10:
            dropped = {s.get('kind') for t, b, C in pairs for s in b.get('sieve') or [] if isinstance(s, dict) and s.get('keep') is False}
            if intro_have['sieve'] < 4 or not {'ayrinti', 'ornek', 'aciklama'} <= dropped:
                errs.append(f'L10: ≥4 elek görevi ve ayrıntı, örnek, açıklama türlerinin her biri dökülmeli ({sorted(dropped)})')
        if L == 11 and (intro_have['notes'] < 4 or not cnt(lambda t, b, C: bool(b.get('notes')) and bool(C.mat.get('timeline')))
                        or not cnt(lambda t, b, C: b.get('flow') == 'dusunce')):
            errs.append('L11: ≥4 not görevi, ≥1 geriye dönüşlü (timeline) metin ve ≥1 düşünce akışı olmalı')
        if L == 12 and (intro_have['dossier'] < 4 or sum(1 for b in blob_l if 'E_SOURCEMIX' in b) < 2):
            errs.append('L12: ≥4 durum dosyası görevi ve ≥2 görevde E_SOURCEMIX tuzağı olmalı')
        if L == 13 and sum(1 for t in ts if Y10 in (t.get('outcomes') or []) and any(
                x.get('label') == 'Kapsül' and x.get('type') == 'yazma' for x in walk(t.get('interaction')))) < 4:
            errs.append('L13: en az 4 görevde T.Y.6.10 yazılı kapsül olmalı')
        if L == 14 and cnt(lambda t, b, C: bool(b.get('flags')) and bool(b.get('notes'))) < 3:
            errs.append('L14: en az 3 görevde bayrak + not birlikte (özet planı) olmalı')
        if L == 16 and cnt(lambda t, b, C: bool(b.get('buoys')) and bool(b.get('notes'))) < 3:
            errs.append('L16: en az 3 görevde şamandıra + not birlikte (bölümden özete) olmalı')
        if kind == 'case':
            for c in CASE_CODES[L]:
                if c not in got:
                    errs.append(f'L{L}: vaka {c} kodunu içermeli')
            if not any('yazma' in ty for ty in types_l):
                errs.append(f'L{L}: vakada en az bir yazma görevi olmalı')
        if kind == 'repair':
            for c in PRIMARY:
                if c not in got:
                    errs.append(f'L{L}: onarım {c} kodunu içermeli')
        if kind == 'exam':
            for c in PRIMARY:
                for x in COMPONENTS[c]:
                    if f'{c}.{x}' not in comps:
                        errs.append(f'L{L}: sınav {c}.{x} bileşenini ölçmeli')
            ty_all = set().union(*types_l) - {'adimli'}
            if not any(Y10 in (t.get('outcomes') or []) and any(x.get('label') == 'Kapsül' and x.get('type') == 'yazma'
                                                               for x in walk(t.get('interaction'))) for t in ts):
                errs.append(f'L{L}: sınavda en az bir yazılı özet (T.Y.6.10 "Kapsül" yazma) olmalı')
            if len(ty_all) < 4:
                errs.append(f'L{L}: sınavda en az 4 farklı etkileşim türü olmalı ({sorted(ty_all)})')
    if partial:
        print('UYARI --partial: seviye sayısı/aşama sırası/bileşen, vaka, birleşik ve sınav kapsamı/açılışlar/seviye odakları '
              'denetlenmedi; bölüm kabulü için --partial olmadan (bütün bölümlerle) çalıştır')
    for w in warns:
        print('UYARI', w)
    for e in errs:
        print('HATA ', e)
    n_bt = sum(1 for t in T if bottles_of(t))
    print(f'{len(M)} metin, {len(T)} görev, {n_bt} şişeli görev, {len(errs)} hata, {len(warns)} uyarı')
    return 1 if errs else 0


if __name__ == '__main__':
    sys.stdout.reconfigure(encoding='utf-8')
    sys.exit(main(sys.argv[1:]))
