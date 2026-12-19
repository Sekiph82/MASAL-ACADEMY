"""Kanıt Avcısı görev dosyalarını SPEC.md'ye göre denetler.

Kullanım: python validate.py part-A.json [part-B.json ...]   (ya da tasks.json)
         python validate.py --partial taslak.json   (yazım sırasında: seviye toplam denetimleri atlanır)
Çıkış kodu 0 = hata yok. Bölüm kabulü yalnız --partial OLMADAN 0 hatayla.
Taze aşamaların (bağımsız, transfer, vaka, sınav) metin/ikinci metin/konu tekeli ve bölümler arası konu
tekrarı yalnız bütün bölümler birlikte verildiğinde tam denetlenir.
"""
import json
import re
import sys

O22, O23, K16, Y11, Y12, Y13 = 'T.O.6.22', 'T.O.6.23', 'T.K.6.16', 'T.Y.6.11', 'T.Y.6.12', 'T.Y.6.13'
PRIMARY = [O22, Y11, O23, Y13, Y12, K16]
EVAL_CODES = {O22, Y11, O23, Y13}
CRIT_CODES = {O23, Y13}
DEBATE_CODES = {Y12, K16}
LEVELS = {  # L: (kodlar, tür, görev sayısı, bölüm, tema)
    1: ([O22], 'full', 6, 'A', 2), 2: ([O22], 'full', 6, 'A', 2), 3: ([O22], 'full', 6, 'A', 2),
    4: ([Y11], 'full', 6, 'A', 2), 5: (None, 'case', 5, 'A', 2),
    6: ([O23], 'full', 6, 'A', 4), 7: ([O23], 'full', 6, 'A', 4),
    8: ([O23], 'full', 6, 'B', 4), 9: ([Y13], 'full', 6, 'B', 4), 10: ([O22, O23, Y13], 'combined', 6, 'B', 4),
    11: (None, 'case', 5, 'B', 4), 12: ([Y12], 'full', 6, 'B', 6), 13: ([Y12], 'full', 6, 'B', 6),
    14: ([K16], 'full', 6, 'B', 6),
    15: ([K16], 'full', 6, 'C', 6), 16: ([K16, Y12, O22], 'combined', 6, 'C', 6), 17: (None, 'case', 5, 'C', 6),
    18: (None, 'case', 5, 'C', None), 19: (PRIMARY, 'repair', 6, 'C', None), 20: (PRIMARY, 'exam', 12, 'C', None),
}
LEVEL_IDS, _n = {}, 1
for _L in sorted(LEVELS):
    LEVEL_IDS[_L] = (_n, _n + LEVELS[_L][2] - 1)
    _n += LEVELS[_L][2]
MEB_LEVEL, MEB_IDS = 21, (123, 137)
THEME_ALT = {10: {2}, 16: {2}}
TEACH_LEVELS = sorted(L for L, v in LEVELS.items() if v[1] in ('full', 'combined', 'repair'))
COMPONENTS = {O22: 'abcç', Y11: 'abcç', O23: 'abc', Y13: 'abc', Y12: 'abc', K16: 'abc'}
ALL_CODES = set(COMPONENTS)
# Bileşenin açıldığı seviye: tam seviye yalnız açılmış bileşenleri kapsamak zorundadır (SPEC §2.1, §5)
COMP_OPEN = {f'{O22}.a': 1, f'{O22}.b': 1, f'{O22}.c': 2, f'{O22}.ç': 2,
             f'{Y11}.a': 4, f'{Y11}.b': 4, f'{Y11}.c': 4, f'{Y11}.ç': 4,
             f'{O23}.a': 6, f'{O23}.b': 6, f'{O23}.c': 7, f'{Y13}.a': 9, f'{Y13}.b': 9, f'{Y13}.c': 9,
             f'{Y12}.a': 12, f'{Y12}.b': 13, f'{Y12}.c': 13, f'{K16}.a': 14, f'{K16}.b': 14, f'{K16}.c': 14}
CASE_CODES = {5: {O22, Y11}, 11: {O23, Y13}, 17: {K16, Y12}, 18: set(PRIMARY)}
LEVEL_REF = {3: 'Olay Zinciri', 8: 'Hikâye Dedektifi', 12: 'Yazarlar Kulübü'}
ID_RANGE = {'A': (1, 41), 'B': (42, 82), 'C': (83, 122)}
K_RANGE = {'A': (1, 99), 'B': (100, 199), 'C': (200, 299)}
DYS_OK = {'DYS.KY.6.7': {1, 2, 3, 4, 5, 10, 16, 19}, 'DYS.DO.6.10': {6, 7, 8, 9, 10, 11, 19},
          'DYS.KY.6.6': {6, 7, 8, 9, 10, 11, 19}}

# Kazı özelliklerinin açılış seviyeleri (tuzaklar dahil)
INTRO = {'element_story': 1, 'criterion': 1, 'finds': 1, 'fits': 2, 'verdict': 2, 'element_idea': 3, 'karma': 3,
         'dossier': 4, 'report': 4, 'query': 6, 'reason': 7, 'alternative': 7, 'title': 8, 'critique': 9,
         'own': 12, 'claims': 13, 'pano': 13, 'kayit': 14}
ERRORS = {'E_CRITERION': 1, 'E_TASTE': 1, 'E_ELEMENT': 1, 'E_INVENT': 1, 'E_IRRELEVANT': 1, 'E_COMPARE': 2,
          'E_ONESIDED': 2, 'E_LEAP': 2, 'E_REPORT': 4, 'E_QUERY': 6, 'E_HARSH': 6, 'E_NOREASON': 7, 'E_ALT': 7,
          'E_TITLE': 8, 'E_GROUND': 12, 'E_MISSFLAW': 13, 'E_FALSEFLAW': 13, 'E_FLAWTYPE': 13, 'E_REFUTE': 13}
ERR_OPEN = dict(ERRORS)
PHASES_FULL = ['model', 'guided', 'guided_faded', 'diagnostic', 'independent', 'transfer']
FRESH = {'independent', 'transfer', 'case', 'exam'}
TEACH_PHASES = {'model', 'guided', 'guided_faded', 'diagnostic', 'repair'}
HELP = {'model': 'full', 'guided': 'full', 'guided_faded': 'on_request', 'diagnostic': 'on_request', 'repair': 'on_request'}
HELPED = TEACH_PHASES
MECH = {'olcut_cetveli', 'kazi_fircasi', 'kiyas_tepsisi', 'sonuc_levhasi', 'sorgu_defteri', 'restorasyon_masasi',
        'baslik_tabelasi', 'kazi_raporu', 'kamp_gazetesi', 'savunma_karti', 'sahte_buluntu', 'kamp_panosu',
        'aksam_meydani', 'sinav_sayfasi'}
KINDS = {'bilgi metni', 'makale', 'deneme', 'haber', 'blog yazısı', 'mektup', 'okur mektubu', 'hikâye', 'masal', 'fabl',
         'anı', 'günlük', 'röportaj', 'duyuru', 'tanıtım yazısı', 'durum dosyası', 'pano yazışması', 'bilgi kartı'}
CARD_KINDS = {'durum dosyası', 'pano yazışması'}
MODES = {'bilgilendirici', 'öyküleyici'}
MAT_KEYS = {'id', 'kind', 'mode', 'title', 'theme', 'author', 'topic', 'fiction', 'facts', 'sentences', 'misinfo'}
STORY_EL, IDEA_EL = {'davranis', 'karakter'}, {'gorus', 'ana_dusunce', 'yardimci_dusunce', 'ornek'}
ELEMENT_KINDS = STORY_EL | IDEA_EL | {'olay', 'baslik'}
CRIT_SRC = {'ahlak', 'toplumsal', 'kural', 'uzmanlik'}
VERDICTS = {'olumlu', 'olumsuz', 'karma'}
STATUS = {'dogru', 'tutarsiz', 'gecersiz'}
ALIEN = ('audioCue', 'broadcast', 'swapCue', 'functions', 'chainCue', 'relations', 'routeCue', 'meanings',
         'strategies', 'ownLog', 'stageCue', 'senses', 'figures', 'sketchCue', 'clueKinds', 'frameCue', 'patterns',
         'bottleCue')
ALIEN_BLOCKS = ('pin', 'mark', 'swap', 'hook', 'link', 'route', 'stage', 'sketch', 'frame', 'bottle')
OTHER_CODE_NOTE = {
    'T.O.6.8': ' (defterde ikincil ama kullanılmaz — SPEC §2.2; yardımcı düşünceyi bulma G06-03-07’nin)',
    'T.O.6.18': ' (defterde ikincil ama kullanılmaz — SPEC §2.2; yalnız 3. tema, G06-03-12’nin)',
    'T.D.6.20': ' (G06-03-19’un; dinleme ikizi)', 'T.D.6.21': ' (G06-03-19’un; dinleme ikizi)',
    'T.K.6.15': ' (G06-03-19’un; sözlü değerlendirme)', 'T.K.6.17': ' (G06-03-19’un; sözlü eleştiri)',
    'T.O.6.24': ' (G06-03-08’in; alternatif çözüm)', 'T.O.6.11': ' (G06-03-15’in; sınıflandırma ölçütü)',
    'T.O.6.10': ' (G06-03-14’ün)', 'T.O.6.12': ' (G06-03-14’ün; T.Y.6.12 ön öğrenmesi, kodlanmaz)',
    'T.O.6.14': ' (G06-03-12’nin; metin yapısı)', 'T.Y.6.3': ' (G06-03-12’nin)', 'T.O.6.9': ' (G06-03-10’un)',
    'T.O.6.6': ' (G06-03-06’nın)', 'T.K.5.14': ' (5. sınıf)', 'T.Y.5.11': ' (5. sınıf)',
    'T.O.7.19': ' (7. sınıf; ikna teknikleri)', 'T.O.7.22': ' (7. sınıf; dil)', 'T.O.7.23': ' (7. sınıf; medya)',
    'T.O.7.24': ' (7. sınıf)', 'DYS.DO.6.10': ' (DYS ölçülmez, s. 8 — yalnız "dys" etiketi)',
    'DYS.KY.6.6': ' (DYS ölçülmez, s. 8 — yalnız "dys" etiketi)', 'DYS.KY.6.7': ' (DYS ölçülmez, s. 8 — yalnız "dys" etiketi)'}
# Kapsam dışı (görev metninin bütünü; why/feedback hariç)
OUT_OF_SCOPE = re.compile(
    r'sebep-sonuç|neden-sonuç|problem-çözüm|ikna teknik|ikna edici|münazara|tartışma paragraf|metin yapı|paragraf tür|'
    r'düşünceyi geliştirme|tanık gösterme|sayısal verilerden|söz sanat|\bmecaz|\bdeyim|atasöz|hikâye unsur|hikaye unsur|'
    r'olay örgüsü|serim, düğüm|anahtar kelime|özetle|özetini|özet çıkar|metin türü|türü nedir|hangi türde|bağlaç|'
    r'bağlantı ifade|medya metni|reklam tekni|dilini değerlendir|dilini eleştir|kelime seçimi|cümle uzunluğu|organizasyon|'
    r'yazarın bakış açısı|yazarın tutumu|bakış açısıyla|ölçüte göre grupla|grupları adlandır|\böznel|\bnesnel|'
    r'okuma stratejisi|organize edici|sözlük|yaratıcı yaz|alternatif çözüm|probleme çözüm|\bjüri|eleştirmen masası|'
    r'gerçek anlam|terim anlam|\binanç|ana düşünce\w* (hangisi|nedir|bul|yaz)|ana fikr?\w* (hangisi|nedir|bul|yaz)|'
    r'yardımcı düşünce\w* (bul|yaz|hangisi)|konusu (nedir|ne)\b', re.I)
PRODUCTION = re.compile(r'hikâye(ni|yi)? yaz|hikaye(ni|yi)? yaz|öykü(nü|yü)? yaz|şiir(ini|i)? yaz|masal(ını|ı)? yaz|taslak|'
                        r'gözden geçir|yayımla', re.I)
LISTENING = re.compile(r'\bdinle(?!yici|sin)|\bradyo|\byayın(ı|da|a|ın)?\b|\bfrekans|\bspiker|\banons|\bpin\b|📌|geri sar|'
                       r'podcast', re.I)
MIC = re.compile(r'ses kaydı|\bkaydet|\bkayded|mikrofon|kaydın', re.I)
OTHER_TOOLS = re.compile(r'\bfener|\bkonak|\bvagon|\bçip\b|\bmercek|\bkanca|\bzincir|Çift Perde|\bkukla|Gerçek Yaka|'
                         r'Mecaz Yaka|bağlam ipi|\beşk[âa]l|tanık turu|\bterazi|\bmühür|\bmührü|söküm|\bdizgi|kalıp gözü|'
                         r'menteşe|\bşişe|şamandıra|\biskele|kum eleği|\belek\b|bayrak direği|posta kulesi|ters rüzgâr|'
                         r'prova kürsüsü|kulüp dergisi|fabrika bandı|\bkroki', re.I)
GAME_NAMES = re.compile(r'Kelime Dedektifi|İki Anlamlı Dünya|Kelime Eşleştirme|Deyimler Ülkesi|Bilgelik Hazinesi|'
                        r'Mesaj Dedektifi|Olay Zinciri|Görev Planlayıcısı|Hikâye Dedektifi|Gizli Mesaj|Yazarlar Kulübü|'
                        r'Sözcük Şehri|Karakter Tasarımcısı|Kim Kimdir|Kelime Fabrikası|Editör Masal|Noktalama Polisi|'
                        r'Radyo Dedektifi|Hikâye Stüdyosu')
NET = re.compile(r'internette ara|google|arama motoru|e-posta (gönder|yaz|at)|sohbet (odası|uygulaması)|canlı sohbet|'
                 r'whatsapp|instagram|tiktok|youtube|https?://|www\.', re.I)
NET_MAT = re.compile(r'https?://|www\.|@\w+\.(com|net|org)|whatsapp|instagram|tiktok|youtube|google|facebook', re.I)
PERSONAL = re.compile(r'\b(adın|adını|soyad|okulunun adı|adresin|telefon)|kendi anı(nı|n)\b|senin başından geçen', re.I)
RUBRIC_BAD = re.compile(r'yazım|noktalama|bağlaç|bağlantı ifade|geçiş sözcü|söz varlığı|kelime seçimi|sözcük seçimi|'
                        r'dil yapı|\bvurgu|tonlama|ses tonu|sesini|telaffuz|diksiyon|beden dili|yaratıcı|güzel yazı|akıcı', re.I)
HARSH = re.compile(r'sen hep|aptal|saçma|cahil|hiçbir şey bilmiyor|salak|beceriksiz|utanmalı|gülünç|zavallı', re.I)
HEALTH_SAFETY = re.compile(r'ilaç|zehir|tedavi|hastalı|\başı(lar|sı|yı|ya)?\b|vitamin|diyet|alerji|\byanık|elektrik|\bpriz|'
                           r'\bgaz\b|doğalgaz|yüzme|boğul|güneşe bak|\byenir\b|içilir|yutul|trafik|\bkask|emniyet kemeri|'
                           r'deprem|yangın|bıçak|kibrit|çakmak|şifre|parola|mantar|ateş', re.I)
FAMOUS = re.compile(r'Atatürk|Mustafa Kemal|İsmet İnönü|Kâzım Karabekir|Halide Edib|Nene Hatun|Yunus Emre|Mevlana|Mevlânâ|'
                    r'Nasreddin|Fatih Sultan|Mimar Sinan|Kaşgarlı|Dede Korkut|Aziz Sancar|Barış Manço|Âşık Veysel|Aşık Veysel|'
                    r'Mehmet Akif|Cahit Arf|Nazım Hikmet|Orhan Veli|Ziya Gökalp|Ömer Seyfettin|Karacaoğlan|Evliya Çelebi|'
                    r'Piri Reis|Uluğ Bey|İbn-i Sina|Hezarfen|Naim Süleymanoğlu|Mete Gazoz|Nuri Demirağ|Vecihi|Sabiha Gökçen|'
                    r'Einstein|Edison|Tesla|Newton|Marie Curie|Graham Bell', re.I)
NATIONAL = re.compile(r'Atatürk|Mustafa Kemal|Mill[îi] Mücadele|Kurtuluş Savaşı|İstikl[âa]l Marşı|TBMM|Büyük Millet Meclisi|'
                      r'Çanakkale', re.I)
NATIONAL_SOFT = re.compile(r'bayra[kğ]|şehit|\bgazi\b|gaziler|Cumhuriyet', re.I)
COPY_GUARD = re.compile(r'Korkma,? sönmez|Dağ başını duman almış|Dandini dandini|Ninni de bebeğim|Evvel zaman içinde,? kalbur|'
                        r'Çanakkale içinde|Bahçelerde börülce|Mâni mâni|Uzun ince bir yoldayım|Ne mutlu Türk[’\']?üm diyene|'
                        r'Memleketimi seviyorum|Bir elin nesi var', re.I)
QUOTE = re.compile(r'[“”"]')
NUMBER = re.compile(r'\b\d{3,}\b')
CARD_HEAD = re.compile(r'^[^:]{2,30}:\s')
RATING = re.compile(r'\(1[–-]3\)')

LABEL_OF = {f'{O22}.a': 'Ölçüt', f'{O22}.b': 'İnceleme', f'{O22}.c': 'Kıyas', f'{O22}.ç': 'Yargı',
            f'{Y11}.a': 'Ölçüt', f'{Y11}.b': 'İnceleme', f'{Y11}.c': 'Kıyas', f'{Y11}.ç': 'Rapor',
            f'{O23}.a': 'Sorgu', f'{O23}.b': 'Yargı', f'{O23}.c': None,
            f'{Y13}.a': 'Sorgu', f'{Y13}.b': 'Yargı', f'{Y13}.c': 'Eleştiri',
            f'{Y12}.a': 'Savunma', f'{Y12}.b': 'Tespit', f'{Y12}.c': 'Çürütme',
            f'{K16}.a': 'Savunma', f'{K16}.b': 'Tespit', f'{K16}.c': 'Çürütme'}
LABEL_ORDER = [('Ölçüt', 'İnceleme'), ('İnceleme', 'Kıyas'), ('Kıyas', 'Yargı'), ('Ölçüt', 'Yargı'), ('Sorgu', 'Yargı'),
               ('Yargı', 'Gerekçe'), ('Yargı', 'Alternatif'), ('Yargı', 'Rapor'), ('Yargı', 'Eleştiri'), ('Tespit', 'Çürütme')]
MIN3_LABELS = ('Ölçüt', 'Tespit')
PRODUCT = {f'{Y11}.ç': ('Rapor', 'yazma'), f'{Y13}.c': ('Eleştiri', 'yazma'), f'{Y12}.a': ('Savunma', 'yazma'),
           f'{Y12}.c': ('Çürütme', 'yazma'), f'{K16}.a': ('Savunma', 'kayit'), f'{K16}.c': ('Çürütme', 'kayit')}


def low(s):
    return str(s).replace('I', 'ı').replace('İ', 'i').lower().strip()


def tokens(s):
    return re.findall(r'[0-9a-zçğıöşüâîû]+', low(s))


def grams(s, n=5):
    t = tokens(s)
    return {tuple(t[k:k + n]) for k in range(len(t) - n + 1)}


def nwords(s):
    return len(tokens(s))


def fingerprint(m):
    return ' '.join(tokens(' '.join(s.get('text', '') for s in m.get('sentences') or [])))


def as_list(x):
    return x if isinstance(x, list) else ([x] if x else [])


def is_sub(sents, ref, allowed=None):
    return isinstance(ref, dict) and isinstance(ref.get('text'), str) and bool(ref['text']) \
        and ref.get('sentence') in sents and (allowed is None or ref['sentence'] in allowed) \
        and ref['text'] in sents[ref['sentence']]


def computed_verdict(fits):
    s = set(fits)
    if s == {'uyar'}:
        return 'olumlu'
    if s == {'uymaz'}:
        return 'olumsuz'
    return 'karma' if s == {'uyar', 'uymaz'} else None


# ---- Etkileşim: SPEC.md §6 kanonik biçimi (Radyo biçimi; pin→dig) --------------------------------------------
ITYPES = {'secim', 'coklu_secim', 'kazi', 'siniflama', 'eslestirme', 'siralama', 'tablo', 'yazma', 'kayit', 'adimli'}
ALLOWED = {
    'secim': {'options'}, 'coklu_secim': {'options'}, 'kazi': set(),
    'siniflama': {'items', 'slots', 'key', 'traps'}, 'eslestirme': {'items', 'slots', 'key', 'traps'},
    'siralama': {'items', 'key', 'traps'}, 'tablo': {'rows', 'cols', 'key', 'traps'},
    'yazma': {'slots', 'answer', 'traps'}, 'kayit': {'slots', 'answer', 'traps'}, 'adimli': {'steps'},
}
COMMON = {'type', 'dig', 'shown', 'label'}
SHOWN = {'solutions', 'items', 'cards'}
DIG_KEYS = {'element', 'criterion', 'finds', 'verdict', 'reason', 'alternative', 'query', 'debate', 'starters', 'play', 'traps'}
TRAP_KINDS = {'criterion', 'element', 'find', 'drop', 'fit', 'verdict', 'query', 'reason', 'alternative', 'status',
              'refute', 'ground'}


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
    """Görev bağlamı: ana metnin cümleleri + başlık (0) + ilk ikinci metin (100+)."""
    def __init__(self, mat, sents):
        self.mat = mat or {}
        ss = self.mat.get('sentences') or []
        self.N = len(ss)
        self.text = {s.get('n'): s.get('text', '') for s in ss}
        self.title = self.mat.get('title', '')
        self.sents = sents
        self.mode = self.mat.get('mode')
        self.kind = self.mat.get('kind')
        self.grams = grams(' '.join([self.title] + list(self.text.values())))

    def copies(self, s):
        return bool(grams(s) & self.grams)


def check_dig(i, t, dg, C, L, where, errs, warns):
    outs = set(t.get('outcomes') or [])
    phase = t.get('phase')
    if not isinstance(dg, dict) or set(dg) - DIG_KEYS:
        errs.append(f'{i}: {where}: {sorted(DIG_KEYS)} dışında anahtar')
        return
    if not dg.get('play'):
        errs.append(f'{i}: {where}.play yok (kazıda ne olur)')
    S = C.sents
    # ---- unsur
    el = dg.get('element')
    if el is not None:
        if not outs & EVAL_CODES:
            errs.append(f'{i}: {where}.element yalnız T.O.6.22/T.Y.6.11/T.O.6.23/T.Y.6.13 görevinde')
        if not isinstance(el, dict) or set(el) != {'kind', 'sentence', 'text'} or el.get('kind') not in ELEMENT_KINDS:
            errs.append(f'{i}: {where}.element {{kind ∈ {sorted(ELEMENT_KINDS)}, sentence, text}} olmalı')
            el = None
    if el is not None:
        k = el['kind']
        if k == 'baslik':
            if L < INTRO['title']:
                errs.append(f'{i}: {where}.element başlık L{INTRO["title"]}’de açılır')
            if not outs & CRIT_CODES:
                errs.append(f'{i}: {where}.element başlık yalnız T.O.6.23/T.Y.6.13 görevinde (6. sınıf notu, s. 43)')
            if el['sentence'] != 0 or el['text'] not in C.title:
                errs.append(f'{i}: {where}.element başlık: sentence 0 ve başlığın birebir parçası olmalı')
        else:
            if not is_sub(C.text, el):
                errs.append(f'{i}: {where}.element ana metnin bir cümlesinde (1..{C.N}) birebir değil')
            if k in STORY_EL and C.mode != 'öyküleyici' and C.kind != 'durum dosyası':
                errs.append(f'{i}: {where}.element "{k}" yalnız öyküleyici metinde ya da durum dosyasında')
            if k in IDEA_EL:
                if L < INTRO['element_idea']:
                    errs.append(f'{i}: {where}.element "{k}" (düşünce unsuru) L{INTRO["element_idea"]}’te açılır')
                if C.mode != 'bilgilendirici':
                    errs.append(f'{i}: {where}.element "{k}" yalnız bilgilendirici metinde')
    if outs & EVAL_CODES and el is None:
        errs.append(f'{i}: değerlendirme/eleştiri görevi kazıda işaretli unsur (element) ister')
    # ---- ölçüt
    cr = dg.get('criterion')
    if cr is not None:
        if not outs & EVAL_CODES:
            errs.append(f'{i}: {where}.criterion yalnız değerlendirme/eleştiri görevinde')
        if not isinstance(cr, dict) or set(cr) != {'source', 'text', 'basis'} or cr.get('source') not in CRIT_SRC \
                or nwords(cr.get('text', '')) < 5 or not str(cr.get('basis', '')).strip():
            errs.append(f'{i}: {where}.criterion {{source ∈ {sorted(CRIT_SRC)}, text (≥5 sözcük), basis}} olmalı')
            cr = None
        elif cr['source'] in ('kural', 'uzmanlik') and not low(cr['basis']).startswith('kurmaca'):
            warns.append(f'{i}: {where}.criterion gerçek {cr["source"]} kabulü — dayanağı öğretmen kontrol etmeli')
    # ---- buluntular ve kıyas
    finds = dg.get('finds')
    fits = []
    if finds is not None:
        if not outs & EVAL_CODES:
            errs.append(f'{i}: {where}.finds yalnız değerlendirme/eleştiri görevinde')
        if not isinstance(finds, list) or len(finds) < 2:
            errs.append(f'{i}: {where}.finds en az 2 buluntu olmalı')
            finds = finds if isinstance(finds, list) else []
        ns = [f.get('sentence') for f in finds if isinstance(f, dict)]
        if len(set(ns)) != len(ns):
            errs.append(f'{i}: {where}.finds: aynı cümle iki kez')
        for k, f in enumerate(finds):
            w = f'{where}.finds[{k}]'
            if not isinstance(f, dict) or not {'sentence', 'text'} <= set(f) or set(f) - {'sentence', 'text', 'fit'}:
                errs.append(f'{i}: {w}: {{sentence, text, fit?}} olmalı')
                continue
            if not is_sub(S, f):
                errs.append(f'{i}: {w}: "{str(f.get("text"))[:40]}" cümle {f.get("sentence")} içinde birebir değil')
            if 'fit' in f:
                if L < INTRO['fits']:
                    errs.append(f'{i}: {w}: kıyas (fit) L{INTRO["fits"]}’de açılır')
                if f['fit'] not in ('uyar', 'uymaz'):
                    errs.append(f'{i}: {w}: fit "uyar" ya da "uymaz"')
                else:
                    fits.append(f['fit'])
    # ---- yargı
    vd = dg.get('verdict')
    if vd is not None:
        if L < INTRO['verdict']:
            errs.append(f'{i}: {where}.verdict L{INTRO["verdict"]}’de açılır')
        if vd not in VERDICTS:
            errs.append(f'{i}: {where}.verdict {sorted(VERDICTS)} olmalı')
        if vd == 'karma' and L < INTRO['karma']:
            errs.append(f'{i}: {where}.verdict karma L{INTRO["karma"]}’te açılır')
        if cr is None:
            errs.append(f'{i}: {where}.verdict ölçüt (criterion) olmadan verilemez')
        if not finds or len(fits) != len(finds):
            errs.append(f'{i}: {where}.verdict her buluntunun kıyası (fit) olmadan verilemez')
        elif computed_verdict(fits) != vd:
            errs.append(f'{i}: {where}.verdict "{vd}" tepsiyle çelişiyor (kıyastan çıkan: {computed_verdict(fits)})')
    # ---- gerekçe ve alternatif
    for key in ('reason', 'alternative'):
        v = dg.get(key)
        if v is None:
            continue
        if L < INTRO[key]:
            errs.append(f'{i}: {where}.{key} L{INTRO[key]}’de açılır')
        if not outs & CRIT_CODES:
            errs.append(f'{i}: {where}.{key} yalnız T.O.6.23/T.Y.6.13 görevinde')
        if not isinstance(v, str):
            errs.append(f'{i}: {where}.{key} metin olmalı')
            continue
        need = ('olumlu', 'karma') if key == 'reason' else ('olumsuz', 'karma')
        if vd not in need:
            errs.append(f'{i}: {where}.{key} yalnız {"/".join(need)} yargıda')
        if HARSH.search(v):
            errs.append(f'{i}: {where}.{key} kırıcı ifade ("{HARSH.search(v).group(0)}") — eleştiri içeriğe yönelik, yapıcı')
        if key == 'alternative' and el and el.get('kind') == 'baslik':
            if not 2 <= nwords(v) <= 8 or low(v) == low(C.title):
                errs.append(f'{i}: {where}.alternative yeni başlık 2–8 sözcük ve eskisinden farklı olmalı')
        elif nwords(v) < 5:
            errs.append(f'{i}: {where}.{key} en az 5 sözcük')
        if key == 'alternative' and el and low(v) == low(el.get('text', '')):
            errs.append(f'{i}: {where}.alternative eleştirilen unsurla aynı')
    if vd is not None and outs & CRIT_CODES and L >= INTRO['reason']:
        comps = set(t.get('components') or [])
        if comps & {f'{O23}.c', f'{Y13}.c'}:
            if vd in ('olumlu', 'karma') and not dg.get('reason'):
                errs.append(f'{i}: {where}: {vd} yargıda gerekçe (reason) zorunlu')
            if vd in ('olumsuz', 'karma') and not dg.get('alternative'):
                errs.append(f'{i}: {where}: {vd} yargıda alternatif zorunlu')
    # ---- sorgu
    qr = dg.get('query')
    if qr is not None:
        if L < INTRO['query']:
            errs.append(f'{i}: {where}.query L{INTRO["query"]}’da açılır')
        if not outs & CRIT_CODES:
            errs.append(f'{i}: {where}.query yalnız T.O.6.23/T.Y.6.13 görevinde')
        if not isinstance(qr, dict) or set(qr) != {'aspect', 'question', 'answer'} or not qr.get('aspect') \
                or not str(qr.get('question', '')).strip().endswith('?') or nwords(qr.get('question', '')) < 4 \
                or not is_sub(S, qr.get('answer')):
            errs.append(f'{i}: {where}.query {{aspect, question (≥4 sözcük, "?"), answer: metinden/karttan birebir {{sentence, text}}}} olmalı')
    # ---- tartışma
    db = dg.get('debate')
    claims, own = [], None
    if db is not None:
        if not outs & DEBATE_CODES:
            errs.append(f'{i}: {where}.debate yalnız T.Y.6.12/T.K.6.16 görevinde')
        if not isinstance(db, dict) or not db or set(db) - {'claims', 'own'}:
            errs.append(f'{i}: {where}.debate {{claims?, own?}} olmalı')
            db = {}
        own = db.get('own')
        if own is not None:
            if L < INTRO['own']:
                errs.append(f'{i}: {where}.debate.own L{INTRO["own"]}’de açılır')
            ok = isinstance(own, dict) and set(own) == {'claim', 'grounds', 'evidence'} and nwords(own.get('claim', '')) >= 4 \
                and isinstance(own.get('grounds'), list) and own['grounds'] \
                and all(isinstance(g, str) and nwords(g) >= 4 for g in own['grounds']) \
                and isinstance(own.get('evidence'), list) and own['evidence'] and all(is_sub(S, e) for e in own['evidence'])
            if not ok:
                errs.append(f'{i}: {where}.debate.own {{claim (≥4 sözcük), grounds (≥1, her biri ≥4 sözcük), '
                            f'evidence (≥1 birebir {{sentence, text}})}} olmalı')
                own = None
            elif any(low(g) == low(own['claim']) for g in own['grounds']):
                errs.append(f'{i}: {where}.debate.own: dayanak önermenin tekrarı (döngüsel)')
        cl = db.get('claims')
        if cl is not None:
            if L < INTRO['claims']:
                errs.append(f'{i}: {where}.debate.claims L{INTRO["claims"]}’te açılır')
            if not isinstance(cl, list) or len(cl) < 3:
                errs.append(f'{i}: {where}.debate.claims en az 3 söz olmalı')
                cl = cl if isinstance(cl, list) else []
            ids = [c.get('id') for c in cl if isinstance(c, dict)]
            if len(set(ids)) != len(ids) or not all(isinstance(x, str) and x for x in ids):
                errs.append(f'{i}: {where}.debate.claims: id tekil ve dolu olmalı')
            for k, c in enumerate(cl):
                w = f'{where}.debate.claims[{k}]'
                if not isinstance(c, dict) or not {'id', 'by', 'text', 'status'} <= set(c) \
                        or set(c) - {'id', 'by', 'text', 'status', 'support', 'clash', 'refute'} \
                        or c.get('status') not in STATUS or not c.get('by') or nwords(c.get('text', '')) < 4:
                    errs.append(f'{i}: {w}: {{id, by, text (≥4 sözcük), status ∈ {sorted(STATUS)}, support|clash|refute}} olmalı')
                    continue
                claims.append(c)
                stt = c['status']
                if stt == 'dogru':
                    if not is_sub(S, c.get('support')) or 'refute' in c or 'clash' in c:
                        errs.append(f'{i}: {w}: doğru söz metinden birebir support ister; clash/refute olmaz')
                    continue
                if FAMOUS.search(c['text']) or NATIONAL.search(c['text']) or NATIONAL_SOFT.search(c['text']):
                    errs.append(f'{i}: {w}: kusurlu söz gerçek kişi/ulusal sembol/tarihî olay içeremez')
                if HEALTH_SAFETY.search(c['text']):
                    errs.append(f'{i}: {w}: kusurlu söz sağlık/güvenlik konusunda olamaz ("{HEALTH_SAFETY.search(c["text"]).group(0)}")')
                if 'support' in c:
                    errs.append(f'{i}: {w}: kusurlu sözde support olmaz')
                if stt == 'tutarsiz':
                    cs = c.get('clash')
                    okc = isinstance(cs, dict) and ((set(cs) == {'claim'} and cs['claim'] in ids and cs['claim'] != c['id'])
                                                     or is_sub(S, cs))
                    if not okc:
                        errs.append(f'{i}: {w}: tutarsız söz neyle çeliştiğini gösterir: clash {{claim: başka id}} ya da birebir {{sentence, text}}')
                elif 'clash' in c:
                    errs.append(f'{i}: {w}: clash yalnız tutarsız sözde')
                rf = c.get('refute')
                if not isinstance(rf, dict) or set(rf) != {'text', 'evidence'} or nwords(rf.get('text', '')) < 6 \
                        or not is_sub(S, rf.get('evidence')):
                    errs.append(f'{i}: {w}: refute {{text (≥6 sözcük), evidence (birebir)}} olmalı')
                elif HARSH.search(rf['text']):
                    errs.append(f'{i}: {w}: çürütme kırıcı ("{HARSH.search(rf["text"]).group(0)}")')
            if claims and (not any(c['status'] == 'dogru' for c in claims) or all(c['status'] == 'dogru' for c in claims)):
                errs.append(f'{i}: {where}.debate.claims en az 1 doğru ve en az 1 kusurlu söz içermeli')
    # ---- başlangıçlar
    if 'starters' in dg:
        if phase not in HELPED:
            errs.append(f'{i}: {where}.starters yalnız yardım alan aşamalarda ({sorted(HELPED)})')
        if not isinstance(dg['starters'], list) or not all(isinstance(x, str) and x for x in dg['starters']):
            errs.append(f'{i}: {where}.starters metin listesi olmalı')
    # ---- tuzaklar
    traps = dg.get('traps') or []
    if not isinstance(traps, list):
        errs.append(f'{i}: {where}.traps liste olmalı')
        traps = []
    if phase != 'model' and not traps:
        errs.append(f'{i}: {where}: model dışındaki aşamalarda en az bir kazı tuzağı olmalı')
    fsent = {f.get('sentence'): f for f in (finds or []) if isinstance(f, dict)}
    cmap = {c['id']: c for c in claims}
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
        if kind == 'criterion':
            ok = cr is not None and isinstance(v, dict) and set(v) == {'source', 'text'} and v.get('source') in CRIT_SRC \
                and nwords(v.get('text', '')) >= 3
            same = ok and low(v['text']) == low(cr['text'])
        elif kind == 'element':
            ok = el is not None and isinstance(v, dict) and set(v) == {'kind', 'sentence'} and v.get('kind') in ELEMENT_KINDS \
                and (v.get('sentence') in C.text or v.get('sentence') == 0)
            same = ok and v['kind'] == el['kind'] and v['sentence'] == el['sentence']
        elif kind == 'find':
            ok = finds is not None and isinstance(v, dict) and set(v) == {'sentence', 'text'} and v.get('sentence') in S \
                and isinstance(v.get('text'), str) and v['text']
            if ok:
                same = v['sentence'] in fsent
                if tr.get('error') == 'E_INVENT':
                    if v['text'] in S[v['sentence']]:
                        errs.append(f'{i}: {w}: E_INVENT tuzağının metni cümlede birebir geçmemeli (uydurma/çarpıtma)')
                    same = False
                elif not is_sub(S, v):
                    errs.append(f'{i}: {w}: ilgisiz buluntu tuzağı da metinden birebir olmalı')
        elif kind == 'drop':
            ok = isinstance(v, int) and v in fsent
        elif kind == 'fit':
            ok = isinstance(v, dict) and set(v) == {'sentence', 'value'} and v.get('sentence') in fsent \
                and v.get('value') in ('uyar', 'uymaz') and 'fit' in fsent[v['sentence']]
            same = ok and fsent[v['sentence']].get('fit') == v['value']
        elif kind == 'verdict':
            ok = vd is not None and v in VERDICTS
            same = v == vd
            if ok and v == 'karma' and L < INTRO['karma']:
                errs.append(f'{i}: {w}: karma yargı tuzağı L{INTRO["karma"]}’ten önce olmaz')
        elif kind == 'query':
            ok = isinstance(qr, dict) and isinstance(v, str) and nwords(v) >= 3
            same = ok and low(v) == low(qr.get('question', ''))
        elif kind in ('reason', 'alternative'):
            ok = dg.get(kind) is not None and isinstance(v, str) and nwords(v) >= 2
            same = ok and low(v) == low(dg.get(kind))
        elif kind == 'status':
            ok = isinstance(v, dict) and set(v) == {'claim', 'value'} and v.get('claim') in cmap and v.get('value') in STATUS
            same = ok and cmap[v['claim']]['status'] == v['value']
        elif kind == 'refute':
            ok = isinstance(v, dict) and set(v) == {'claim', 'text'} and v.get('claim') in cmap \
                and 'refute' in cmap[v['claim']] and isinstance(v.get('text'), str) and v['text']
            same = ok and low(v['text']) == low((cmap[v['claim']].get('refute') or {}).get('text', ''))
        elif kind == 'ground':
            ok = own is not None and isinstance(v, str) and v.strip()
            same = ok and low(v) in [low(g) for g in own['grounds']]
        if not ok:
            errs.append(f'{i}: {w}: {kind} tuzağı geçersiz biçimde ya da kazıda karşılığı yok (SPEC §6)')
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
        errs.append(f'{i}: {where}: geçersiz type {ty}')
        return
    extra = set(it) - COMMON - ALLOWED[ty]
    if extra:
        bad = sorted(extra & set(ALIEN_BLOCKS))
        errs.append(f'{i}: {where}: {ty} için tanımsız anahtar {sorted(extra)}' + (f' (başka oyunun bloğu {bad}; burada dig)' if bad else ''))
    if ty == 'kazi' and 'dig' not in it:
        errs.append(f'{i}: {where}: kazi türünde dig bloğu yok')
    if 'dig' in it:
        check_dig(i, t, it['dig'], C, L, f'{where}.dig', errs, warns)
    sh = it.get('shown')
    if 'shown' in it and (not isinstance(sh, dict) or not sh or set(sh) - SHOWN):
        errs.append(f'{i}: {where}.shown boş/nesne değil ya da tanımsız anahtar ({sorted(SHOWN)})')
    if ty in ('secim', 'coklu_secim'):
        opts = it.get('options') or []
        _ids(opts, f'{where}.options', errs, i)
        need = 3 if it.get('label') in MIN3_LABELS else 2
        if it.get('label') == 'Ölçüt' and t.get('phase') in FRESH:
            need = 4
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
                if HARSH.search(str(o.get('text', ''))):
                    errs.append(f'{i}: {w}: doğru seçenek kırıcı ifade içeriyor')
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
    elif ty in ('yazma', 'kayit'):
        if not it.get('answer') or not isinstance(it.get('slots'), list) or not it['slots']:
            errs.append(f'{i}: {where}: {ty} {{slots: [istem], answer: örnek cevap}} ister')
        if ty == 'kayit':
            if K16 not in (t.get('outcomes') or []):
                errs.append(f'{i}: {where}: kayit (sözlü ürün) yalnız T.K.6.16 görevinde')
            if L < INTRO['kayit']:
                errs.append(f'{i}: {where}: kayit L{INTRO["kayit"]}’te açılır')
        if HARSH.search(str(it.get('answer') or '')):
            errs.append(f'{i}: {where}: örnek cevap kırıcı ifade içeriyor')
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


def digs_of(t):
    return [n['dig'] for n in walk(t.get('interaction')) if isinstance(n.get('dig'), dict)]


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
    for dg in digs_of(t):
        if isinstance(dg.get('criterion'), dict):
            out.append(str(dg['criterion'].get('text', '')))
        if isinstance(dg.get('query'), dict):
            out.append(str(dg['query'].get('question', '')))
        out += [str(x) for x in dg.get('starters') or []]
        db = dg.get('debate') if isinstance(dg.get('debate'), dict) else {}
        out += [str(c.get('text', '')) for c in db.get('claims') or [] if isinstance(c, dict)]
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
    card = kind == 'bilgi kartı'
    lo_s, hi_s, lo_w, hi_w = (2, 6, 12, 90) if card else (3, 16, 25, 240)
    if not lo_s <= len(sents) <= hi_s:
        errs.append(f'{mid}: {len(sents)} cümle ({lo_s}–{hi_s})')
    if [s.get('n') for s in sents] != list(range(1, len(sents) + 1)):
        errs.append(f'{mid}: cümle numaraları 1..n değil')
    ps = [s.get('p') for s in sents]
    if not all(isinstance(x, int) for x in ps) or ps[:1] != [1] or any(b < a or b > a + 1 for a, b in zip(ps, ps[1:])):
        errs.append(f'{mid}: paragraf numaraları (p) 1’den başlayıp artmalı')
    if any(not s.get('text') for s in sents) or any(set(s) - {'n', 'p', 'text'} for s in sents):
        errs.append(f'{mid}: boş cümle ya da tanımsız alan (yalnız n, p, text)')
    words = sum(nwords(s.get('text', '')) for s in sents)
    if not lo_w <= words <= hi_w:
        errs.append(f'{mid}: {words} kelime ({lo_w}–{hi_w} olmalı)')
    elif not card and not 40 <= words <= 200:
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
    if card and m.get('mode') != 'bilgilendirici':
        errs.append(f'{mid}: bilgi kartı bilgilendiricidir')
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
        warns.append(f'{mid}: gerçek kişi adı ({fam.group(0)}) — alıntı yok, olgu öğretmen kontrolünde; olumsuz yargı konusu olamaz')
        for s in sents:
            if FAMOUS.search(s.get('text', '')) and QUOTE.search(s.get('text', '')):
                errs.append(f'{mid}: cümle {s.get("n")}: gerçek kişiye tırnaklı söz yakıştırılamaz')
    if NET_MAT.search(text):
        errs.append(f'{mid}: gerçek ağ adresi/marka/uygulama adı ({NET_MAT.search(text).group(0)})')
    cg = COPY_GUARD.search(text)
    if cg:
        errs.append(f'{mid}: bilinen edebî/halk metni dizesi ("{cg.group(0)}") — metinler özgün olmalı')
    mi = m.get('misinfo')
    if mi is not None:
        if m.get('fiction') is not True:
            errs.append(f'{mid}: misinfo (bilerek yanlış bilgi) yalnız kurmaca metinde (fiction true)')
        if not isinstance(mi, list) or not mi:
            errs.append(f'{mid}: misinfo [{{sentence, refutedBy}}] olmalı')
            mi = []
        tx = {s.get('n'): s.get('text', '') for s in sents}
        for k, x in enumerate(mi):
            w = f'{mid}.misinfo[{k}]'
            if not isinstance(x, dict) or set(x) != {'sentence', 'refutedBy'} or x.get('sentence') not in tx:
                errs.append(f'{w}: {{sentence (metindeki cümle), refutedBy}} olmalı')
                continue
            st = tx[x['sentence']]
            if HEALTH_SAFETY.search(st):
                errs.append(f'{w}: yanlış bilgi sağlık/güvenlik konusunda olamaz ("{HEALTH_SAFETY.search(st).group(0)}")')
            if FAMOUS.search(st) or NATIONAL.search(st) or NATIONAL_SOFT.search(st):
                errs.append(f'{w}: yanlış bilgi gerçek kişi/ulusal sembol/tarihî olay içeremez')
            rb = x['refutedBy']
            if isinstance(rb, int):
                if rb not in tx or rb == x['sentence']:
                    errs.append(f'{w}: refutedBy aynı metnin başka bir cümlesi olmalı')
            elif not (isinstance(rb, dict) and set(rb) == {'material', 'sentence'} and isinstance(rb.get('sentence'), int)):
                errs.append(f'{w}: refutedBy cümle numarası ya da {{material, sentence}} olmalı')
    if kind in CARD_KINDS:
        heads = {}
        for s in sents:
            heads.setdefault(s.get('p'), s.get('text', ''))
        if len(heads) < 3 or not all(CARD_HEAD.match(x) for x in heads.values()):
            errs.append(f'{mid}: {kind} ≥3 kart/ileti (paragraf) ve her birinin ilk cümlesi kaynağını söyler ("Kamp kurulu notu: …")')


def expected_repair(e, L):
    d = ERRORS[e]
    if d <= L:
        return d
    prior = [x for x in TEACH_LEVELS if x <= L]
    return prior[-1] if prior else None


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
        if not re.fullmatch(r'K\d{3}', str(mid)):
            errs.append(f'{mid}: metin kimliği K001 biçiminde değil')
        check_material(m, mid, errs, warns)
        for x in m.get('misinfo') or []:
            rb = x.get('refutedBy') if isinstance(x, dict) else None
            if isinstance(rb, dict):
                card = M.get(rb.get('material'))
                if not card or card.get('kind') != 'bilgi kartı' or rb.get('sentence') not in [s.get('n') for s in card.get('sentences') or []]:
                    errs.append(f'{mid}: misinfo refutedBy {rb} var olan bir bilgi kartı cümlesi değil')
        fp = fingerprint(m)
        if fp and fp in fps:
            errs.append(f'{mid}: metin {fps[fp]} ile aynı (başka kimlikle kopya)')
        fps.setdefault(fp, mid)
        s1 = ' '.join(tokens((m.get('sentences') or [{}])[0].get('text', '')))
        if len(s1.split()) >= 4:
            if s1 in firsts:
                errs.append(f'{mid}: ilk cümlesi {firsts[s1]} ile aynı (yalnız sonu değiştirilmiş kopya metin)')
            firsts.setdefault(s1, mid)
    # ---- kullanım haritası (taze tekel; bölümler arası tekrar)
    mat_users, topic_users, topic_parts = {}, {}, {}
    for t in T:
        part = LEVELS.get(t.get('level'), (None, None, None, None))[3]
        for x in [t.get('material')] + as_list(t.get('material2')):
            if x in M:
                mat_users.setdefault(x, set()).add(t.get('id'))
                tp = low(M[x].get('topic', ''))
                if tp:
                    topic_users.setdefault(tp, set()).add(t.get('id'))
                    if part:
                        topic_parts.setdefault(tp, set()).add(part)
    for tp, ps in sorted(topic_parts.items()):
        if len(ps) > 1:
            errs.append(f'konu "{tp}" birden çok bölümde kullanılıyor ({", ".join(sorted(ps))}) — bölümler arası tekrar yok')
    # ---- görevler
    q_seen, seen_ids, by_level, el_seen = {}, set(), {}, {}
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
        for k in ('question', 'solution', 'skill', 'mechanic', 'phase', 'outcomes', 'components', 'material', 'digCue',
                  'help', 'source', 'interaction', 'steps', 'evidence'):
            if not t.get(k):
                errs.append(f'{i}: {k} yok')
        for alien in ALIEN:
            if alien in t:
                errs.append(f'{i}: başka oyunun alanı "{alien}" — digCue kullan')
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
        if not outs:
            errs.append(f'{i}: kod yok')
        comps = t.get('components') or []
        for comp in comps:
            mm = re.fullmatch(r'(T\.[OKY]\.6\.\d+)\.([a-zç])', comp)
            if not mm or mm.group(1) not in outs or mm.group(2) not in COMPONENTS.get(mm.group(1), ''):
                errs.append(f'{i}: geçersiz bileşen {comp}')
            elif COMP_OPEN[comp] > L:
                errs.append(f'{i}: {comp} L{COMP_OPEN[comp]}’de açılır; L{L}’de kullanılamaz')
        for c in outs:
            if c in COMPONENTS and not any(x.startswith(c + '.') for x in comps):
                errs.append(f'{i}: {c} için bileşen yok')
        dys = t.get('dys')
        if dys is not None:
            if phase == 'exam' or not isinstance(dys, list):
                errs.append(f'{i}: dys etiketi sınavda olmaz; liste olmalı')
            else:
                for x in dys:
                    if x not in DYS_OK or L not in DYS_OK[x]:
                        errs.append(f'{i}: dys {x} L{L}’de izinli değil (SPEC §2.2)')
        # metin(ler)
        mat = M.get(t.get('material'))
        if not mat:
            errs.append(f'{i}: metin {t.get("material")} yok')
        sents = {0: (mat or {}).get('title', '')}
        sents.update({s.get('n'): s.get('text', '') for s in (mat or {}).get('sentences') or []})
        if mat:
            mn = int(mat['id'][1:]) if re.fullmatch(r'K\d{3}', str(mat['id'])) else -1
            klo, khi = K_RANGE[part]
            if not klo <= mn <= khi:
                errs.append(f'{i}: metin {mat["id"]} bölüm {part} aralığında değil (K{klo:03}–K{khi:03})')
            if theme and mat.get('theme') and mat.get('theme') != theme and mat.get('theme') not in THEME_ALT.get(L, set()):
                warns.append(f'{i}: metin {mat["id"]} teması {mat.get("theme")}, seviye teması {theme}')
            if mat.get('kind') == 'bilgi kartı':
                errs.append(f'{i}: bilgi kartı yalnız ikinci metin (material2) olur')
            if mat.get('kind') == 'durum dosyası' and L < INTRO['dossier']:
                errs.append(f'{i}: durum dosyası L{INTRO["dossier"]}’te açılır')
        m2s = as_list(t.get('material2'))
        for k2, m2 in enumerate(m2s):
            if m2 not in M:
                errs.append(f'{i}: ikinci metin {m2} yok')
                continue
            n2 = int(m2[1:]) if re.fullmatch(r'K\d{3}', str(m2)) else -1
            if not K_RANGE[part][0] <= n2 <= K_RANGE[part][1]:
                errs.append(f'{i}: ikinci metin {m2} bölüm {part} aralığında değil')
            if k2 == 0:
                sents[100] = M[m2].get('title', '')
                sents.update({s['n'] + 100: s.get('text', '') for s in M[m2].get('sentences', [])})
        if any((M.get(x) or {}).get('kind') == 'pano yazışması' for x in [t.get('material')] + m2s) and L < INTRO['pano']:
            errs.append(f'{i}: pano yazışması L{INTRO["pano"]}’te açılır')
        C = Ctx(mat, sents)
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
        lab_type = {}
        for n in nodes:
            if n.get('label'):
                lab_type.setdefault(n['label'], set()).add(n.get('type'))
        dgs = digs_of(t)
        dg = dgs[0] if dgs else {}
        el = dg.get('element') if isinstance(dg.get('element'), dict) else None
        cr = dg.get('criterion') if isinstance(dg.get('criterion'), dict) else None
        finds = [f for f in dg.get('finds') or [] if isinstance(f, dict)] if isinstance(dg.get('finds'), list) else []
        vd = dg.get('verdict')
        db = dg.get('debate') if isinstance(dg.get('debate'), dict) else {}
        claims = [c for c in db.get('claims') or [] if isinstance(c, dict)] if isinstance(db.get('claims'), list) else []
        own = db.get('own') if isinstance(db.get('own'), dict) else None
        qr = dg.get('query') if isinstance(dg.get('query'), dict) else None
        ex = phase == 'exam'
        if ex:
            if dgs:
                errs.append(f'{i}: sınav sade ekrandır — dig bloğu olamaz')
        else:
            if not dgs:
                errs.append(f'{i}: dig (kazı) zorunlu — sınav dışındaki her görev')
            if len(dgs) > 1:
                errs.append(f'{i}: görevde tek dig bloğu olmalı ({len(dgs)})')
            refs = {f.get('sentence') for f in finds}
            if el:
                refs.add(el.get('sentence'))
            miss = sorted(x for x in refs - set(evs) if isinstance(x, int))
            if miss:
                errs.append(f'{i}: kazıdaki unsur/buluntu cümle(leri) {miss} evidence.sentences içinde değil')
            if el and vd in ('olumsuz', 'karma'):
                et = el.get('text', '') + ' ' + C.text.get(el.get('sentence'), '')
                if FAMOUS.search(et) or NATIONAL.search(et):
                    errs.append(f'{i}: olumsuz/karma yargının unsuru gerçek kişi/ulusal değer/tarihî olay olamaz')
                elif NATIONAL_SOFT.search(et):
                    warns.append(f'{i}: olumsuz/karma yargılı unsurun cümlesinde ulusal sembol sözcüğü — hedefin kurmaca kişinin davranışı olduğunu kontrol et')
            if el and cr:
                key = (t.get('material'), el.get('kind'), el.get('sentence'), low(cr.get('text', '')))
                if key in el_seen:
                    errs.append(f'{i}: aynı metinde aynı unsur + ölçüt {el_seen[key]} görevinde de soruluyor')
                el_seen.setdefault(key, i)
        # bileşen → zorunlu kanıt, adlı adım, ürün türü
        fits_ok = bool(finds) and all(f.get('fit') in ('uyar', 'uymaz') for f in finds)
        crit_c = {'olumlu': bool(dg.get('reason')), 'olumsuz': bool(dg.get('alternative')),
                  'karma': bool(dg.get('reason')) and bool(dg.get('alternative'))}.get(vd, False)
        claims_ok = len(claims) >= 3
        ev_ok = {'a_eval': ('ölçüt (criterion)', cr is not None), 'b_eval': ('≥2 birebir buluntu', len(finds) >= 2),
                 'c_eval': ('her buluntunun kıyası (fit)', fits_ok), 'ç_eval': ('yargı (verdict)', vd in VERDICTS),
                 'query': ('sorgu (query)', qr is not None),
                 'judge': ('buluntu + kıyas + yargı', fits_ok and vd in VERDICTS),
                 'crit_c': ('yargıya göre gerekçe/alternatif', crit_c),
                 'own': ('savunma (own)', own is not None), 'claims': ('≥3 tartışma sözü', claims_ok)}
        need_ev = {f'{O22}.a': 'a_eval', f'{O22}.b': 'b_eval', f'{O22}.c': 'c_eval', f'{O22}.ç': 'ç_eval',
                   f'{Y11}.a': 'a_eval', f'{Y11}.b': 'b_eval', f'{Y11}.c': 'c_eval', f'{Y11}.ç': 'ç_eval',
                   f'{O23}.a': 'query', f'{O23}.b': 'judge', f'{O23}.c': 'crit_c',
                   f'{Y13}.a': 'query', f'{Y13}.b': 'judge', f'{Y13}.c': 'crit_c',
                   f'{Y12}.a': 'own', f'{Y12}.b': 'claims', f'{Y12}.c': 'claims',
                   f'{K16}.a': 'own', f'{K16}.b': 'claims', f'{K16}.c': 'claims'}
        for comp in comps:
            if comp not in LABEL_OF:
                continue
            lab = LABEL_OF[comp]
            if lab is None:   # T.O.6.23.c
                want = set()
                if vd in ('olumlu', 'karma'):
                    want.add('Gerekçe')
                if vd in ('olumsuz', 'karma'):
                    want.add('Alternatif')
                if ex and not ({'Gerekçe', 'Alternatif'} & set(labels)):
                    errs.append(f'{i}: {comp} için "Gerekçe" ya da "Alternatif" adımı yok')
                for w_ in want:
                    if w_ not in labels:
                        errs.append(f'{i}: {comp} ({vd}) için "{w_}" adımı yok')
                if phase in FRESH:
                    for w_ in ({'Gerekçe', 'Alternatif'} & set(labels)):
                        if 'yazma' not in lab_type.get(w_, set()):
                            errs.append(f'{i}: {phase} aşamasında "{w_}" adımı yazma olmalı')
            elif lab not in labels:
                errs.append(f'{i}: {comp} için "{lab}" adımı yok')
            if not ex and not ev_ok[need_ev[comp]][1]:
                errs.append(f'{i}: {comp} için kazıda zorunlu kanıt yok: {ev_ok[need_ev[comp]][0]}')
            if comp in PRODUCT:
                plab, ptype = PRODUCT[comp]
                if ptype == 'kayit' and phase in ('model', 'diagnostic'):
                    continue
                if ptype not in lab_type.get(plab, set()):
                    errs.append(f'{i}: {comp} "{plab}" adımı {ptype} olmalı')
            if comp in (f'{O22}.a', f'{Y11}.a') and phase in FRESH and 'Ölçüt' in lab_type:
                if not lab_type['Ölçüt'] & {'yazma', 'secim'}:
                    errs.append(f'{i}: {phase} aşamasında "Ölçüt" adımı yazma ya da ≥4 seçenekli secim olmalı')
        for a, b in LABEL_ORDER:
            if a in labels and b in labels and labels.index(a) > labels.index(b):
                errs.append(f'{i}: "{a}" adımı "{b}"dan önce gelmeli')
        if phase in FRESH - {'exam'} and not types & {'yazma', 'kayit'}:
            errs.append(f'{i}: {phase} aşamasında en az bir açık uçlu adım (yazma/kayit) olmalı')
        if phase == 'diagnostic':
            sols = [(n.get('shown') or {}).get('solutions') for n in nodes if isinstance(n.get('shown'), dict)]
            sols = [s for s in sols if s]
            if not sols or len(sols[0]) < 2 or any(not isinstance(x, dict) or set(x) != {'by', 'steps'} for x in sols[0]):
                errs.append(f'{i}: diagnostic: shown.solutions en az iki {{by, steps}} tepsi (Kestirme/Parıltı) göstermeli')
        # mekanik → etkileşim
        mats_kinds = {(M.get(x) or {}).get('kind') for x in [t.get('material')] + m2s}
        mreq = {'olcut_cetveli': ('ölçüt', cr is not None), 'kazi_fircasi': ('buluntular', bool(finds)),
                'kiyas_tepsisi': ('kıyas + "Kıyas" adımı', fits_ok and 'Kıyas' in labels),
                'sonuc_levhasi': ('yargı', vd in VERDICTS), 'sorgu_defteri': ('sorgu', qr is not None),
                'restorasyon_masasi': ('gerekçe ya da alternatif', bool(dg.get('reason') or dg.get('alternative'))),
                'baslik_tabelasi': ('başlık unsuru', bool(el) and el.get('kind') == 'baslik'),
                'kazi_raporu': ('"Rapor" yazması', 'yazma' in lab_type.get('Rapor', set())),
                'kamp_gazetesi': ('"Eleştiri" yazması', 'yazma' in lab_type.get('Eleştiri', set())),
                'savunma_karti': ('savunma (own)', own is not None), 'sahte_buluntu': ('tartışma sözleri', claims_ok),
                'kamp_panosu': ('pano yazışması + tartışma sözleri', 'pano yazışması' in mats_kinds and claims_ok),
                'aksam_meydani': ('T.K.6.16 + savunma ya da sözler', K16 in outs and (own is not None or claims_ok))}
        if mech in mreq and not ex and not mreq[mech][1]:
            errs.append(f'{i}: {mech} aracı {mreq[mech][0]} ister')
        # yazma/kayıt, rubrik, gizlilik
        q = t.get('question') or ''
        rub = t.get('rubric') or []
        lr = low(' '.join(rub))
        prod = types & {'yazma', 'kayit'}
        if prod:
            if not 3 <= len(rub) <= 5:
                errs.append(f'{i}: yazma/kayıt görevinde 3–5 maddelik rubric yok')
            req = {'Rapor': ('ölçüt', 'kanıt', 'yargı'), 'Eleştiri': ('sorgu', 'yargı', 'yapıcı'),
                   'Savunma': ('önerme', 'dayanak', 'kanıt'), 'Çürütme': ('kabul', 'çürüt', 'kanıt')}
            for lab, words in req.items():
                if lab_type.get(lab, set()) & prod and not all(w_ in lr for w_ in words):
                    errs.append(f'{i}: "{lab}" rubriği {", ".join(words)} ölçütlerini adıyla içermeli')
            if lab_type.get('Eleştiri', set()) & prod and not ('gerekçe' in lr or 'alternatif' in lr):
                errs.append(f'{i}: "Eleştiri" rubriği gerekçe ya da alternatif ölçütünü içermeli')
            if any(lab_type.get(x, set()) & prod for x in ('Ölçüt', 'Gerekçe', 'Alternatif')) and 'metinden' not in lr:
                errs.append(f'{i}: ölçüt/gerekçe/alternatif yazması rubriği "metinden" ölçütünü içermeli')
            if 'kayit' in types and not all(RATING.search(r) for r in rub):
                errs.append(f'{i}: sözlü üründe her rubrik maddesi (1–3) sayısal dereceli olmalı (s. 122)')
            if 'cihazda' not in q:
                errs.append(f'{i}: yazma/kayıt görevinin sorusu ürünün yalnız "cihazda" kaldığını söylemeli')
        elif rub:
            warns.append(f'{i}: yazma/kayıt olmayan görevde rubrik')
        if rub and RUBRIC_BAD.search(' '.join(rub)):
            errs.append(f'{i}: rubrik kapsam dışı ölçüyor ("{RUBRIC_BAD.search(" ".join(rub)).group(0)}")')
        if re.search(r'otomatik puan|yapay zekâ (puan|değerlendir)|yükle(yin|)\b|buluta|gönderilir', q, re.I):
            errs.append(f'{i}: otomatik puan/yükleme iddiası (ürün cihazda kalır, yetişkin onaylar)')
        # onarım: hiçbir zaman ileri seviye ya da öğretim dışı seviye değil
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
            elif lv < ERR_OPEN[e]:
                errs.append(f'{i}: repair {e}→L{lv}: bu hata L{ERR_OPEN[e]}’de öğretilir; daha önceki seviye onu onarmaz')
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
        hit = OUT_OF_SCOPE.search(blob)
        if hit:
            errs.append(f'{i}: kapsam dışı içerik ({hit.group(0)})')
        st = student_text(t)
        for gm in GAME_NAMES.finditer(st):
            if LEVEL_REF.get(L) != gm.group(0):
                errs.append(f'{i}: öğrenci metninde başka oyun adı "{gm.group(0)}" (izinli atıf yalnız L{[k for k, v in LEVEL_REF.items() if v == gm.group(0)] or "—"})')
        st_clean = GAME_NAMES.sub(' ', st)
        for rx, msg in ((LISTENING, 'dinleme aracı (G06-03-19)'), (OTHER_TOOLS, 'başka oyunun aracı'),
                        (PRODUCTION, 'yazma süreci/yaratıcı yazma (G06-03-20)'), (NET, 'gerçek ağ/sohbet (çocuk güvenliği)')):
            hit = rx.search(st_clean)
            if hit:
                errs.append(f'{i}: öğrenci metninde {msg}: "{hit.group(0)}"')
        if K16 not in outs and MIC.search(st_clean):
            errs.append(f'{i}: ses kaydı/mikrofon yalnız T.K.6.16 görevinde: "{MIC.search(st_clean).group(0)}"')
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
        pairs = [(t, d, M.get(t.get('material')) or {}) for t in ts for d in digs_of(t)]
        types_l = [{x.get('type') for x in walk(t.get('interaction'))} for t in ts]
        labty_l = [{(x.get('label'), x.get('type')) for x in walk(t.get('interaction'))} for t in ts]
        blob_l = [json.dumps(t, ensure_ascii=False) for t in ts]
        cnt = lambda f: sum(1 for t, d, m in pairs if f(t, d, m))
        elk = lambda d: (d.get('element') or {}).get('kind') if isinstance(d.get('element'), dict) else None
        dbt = lambda d: d.get('debate') if isinstance(d.get('debate'), dict) else {}
        has_lab = lambda lab, ty: sum(1 for s in labty_l if (lab, ty) in s)
        if kind == 'full' and ph != PHASES_FULL:
            errs.append(f'L{L}: aşama sırası {ph}')
        for k2 in ('case', 'exam', 'repair'):
            if kind == k2 and set(ph) != {k2}:
                errs.append(f'L{L}: {k2} aşamaları {ph}')
        if kind == 'combined':
            for c in codes:
                cp = [t.get('phase') for t in ts if c in (t.get('outcomes') or [])]
                if not any(p in ('model', 'guided') for p in cp) or not any(p in ('independent', 'transfer') for p in cp):
                    errs.append(f'L{L}: {c} için model/rehberli ve bağımsız/transfer görev yok ({cp})')
        ref = LEVEL_REF.get(L)
        if ref and ref not in (ts[0].get('question') or ''):
            errs.append(f'L{L}: seviyenin ilk görevi "{ref}" adıyla atıf yapmalı')
        if kind in ('full', 'combined'):
            if len({t.get('material') for t in ts}) < 3:
                errs.append(f'L{L}: 3’ten az farklı metin')
            for c in codes:   # yalnız bu seviyede ya da önce açılmış bileşenler zorunlu
                miss = [f'{c}.{x}' for x in COMPONENTS[c] if COMP_OPEN[f'{c}.{x}'] <= L and f'{c}.{x}' not in comps]
                if miss:
                    errs.append(f'L{L}: seviye {c} bileşenlerini kapsamıyor: {miss}')
            vds = [d.get('verdict') for t, d, m in pairs if d.get('verdict')]
            if len(vds) >= 3 and not ({'olumlu', 'olumsuz'} <= set(vds)):
                errs.append(f'L{L}: yargılı görevlerde en az bir olumlu ve bir olumsuz yargı olmalı ({vds}) — "hep olumsuz" stratejisi işe yaramamalı')
        # açılış seviyesinde özellik görünmeli
        intro_have = {
            'element_story': cnt(lambda t, d, m: elk(d) in STORY_EL), 'criterion': cnt(lambda t, d, m: d.get('criterion') is not None),
            'finds': cnt(lambda t, d, m: bool(d.get('finds'))),
            'fits': cnt(lambda t, d, m: any(isinstance(f, dict) and 'fit' in f for f in d.get('finds') or [])),
            'verdict': cnt(lambda t, d, m: d.get('verdict') is not None), 'element_idea': cnt(lambda t, d, m: elk(d) in IDEA_EL),
            'karma': cnt(lambda t, d, m: d.get('verdict') == 'karma'),
            'dossier': sum(1 for t in ts if (M.get(t.get('material')) or {}).get('kind') == 'durum dosyası'),
            'report': has_lab('Rapor', 'yazma'), 'query': cnt(lambda t, d, m: d.get('query') is not None),
            'reason': cnt(lambda t, d, m: bool(d.get('reason'))), 'alternative': cnt(lambda t, d, m: bool(d.get('alternative'))),
            'title': cnt(lambda t, d, m: elk(d) == 'baslik'), 'critique': has_lab('Eleştiri', 'yazma'),
            'own': cnt(lambda t, d, m: dbt(d).get('own') is not None), 'claims': cnt(lambda t, d, m: bool(dbt(d).get('claims'))),
            'pano': sum(1 for t in ts if any((M.get(x) or {}).get('kind') == 'pano yazışması'
                                             for x in [t.get('material')] + as_list(t.get('material2')))),
            'kayit': sum(1 for ty in types_l if 'kayit' in ty)}
        for f, lv in INTRO.items():
            if lv == L and not intro_have[f]:
                errs.append(f'L{L}: bu seviyede açılan özellik görevlerde yok: {f}')
        # seviye odakları (SPEC §5)
        if L == 1 and (sum(1 for b in blob_l if 'E_TASTE' in b or 'E_CRITERION' in b) < 4 or intro_have['element_story'] < 4):
            errs.append('L1: ≥4 görevde E_TASTE/E_CRITERION tuzağı ve ≥4 öyküleyici unsur olmalı')
        if L == 2:
            vds = {d.get('verdict') for t, d, m in pairs}
            if has_lab('Kıyas', 'siniflama') + has_lab('Kıyas', 'eslestirme') + has_lab('Kıyas', 'tablo') + has_lab('Kıyas', 'secim') < 4 \
                    or sum(1 for b in blob_l if 'E_COMPARE' in b or 'E_ONESIDED' in b) < 3 or not {'olumlu', 'olumsuz'} <= vds:
                errs.append('L2: ≥4 "Kıyas" adımı, ≥3 görevde E_COMPARE/E_ONESIDED, ≥1 olumlu ve ≥1 olumsuz yargı olmalı')
        if L == 3 and (intro_have['element_idea'] < 4 or intro_have['karma'] < 1):
            errs.append('L3: ≥4 düşünce unsuru (görüş/ana-yardımcı düşünce/örnek) ve ≥1 karma yargı olmalı')
        if L == 4 and (intro_have['report'] < 4 or intro_have['dossier'] < 2):
            errs.append('L4: ≥4 "Rapor" yazması ve ≥2 durum dosyası olmalı')
        if L == 6 and (intro_have['query'] < 4 or sum(1 for b in blob_l if 'E_QUERY' in b) < 2):
            errs.append('L6: ≥4 sorgu görevi ve ≥2 görevde E_QUERY tuzağı olmalı')
        if L == 7 and (cnt(lambda t, d, m: bool(d.get('reason')) and d.get('verdict') == 'olumlu') < 2
                       or cnt(lambda t, d, m: bool(d.get('alternative')) and d.get('verdict') == 'olumsuz') < 2):
            errs.append('L7: ≥2 olumlu-gerekçe ve ≥2 olumsuz-alternatif görevi olmalı')
        if L == 8 and intro_have['title'] < 4:
            errs.append('L8: ≥4 görevde unsur başlık olmalı')
        if L == 9 and (intro_have['critique'] < 4 or sum(1 for b in blob_l if 'E_HARSH' in b) < 2):
            errs.append('L9: ≥4 "Eleştiri" yazması ve ≥2 görevde E_HARSH tuzağı olmalı')
        if L == 12 and (intro_have['own'] < 4 or has_lab('Savunma', 'yazma') < 4):
            errs.append('L12: ≥4 görevde savunma kartı + "Savunma" yazması olmalı')
        if L == 13:
            sts = {c.get('status') for t, d, m in pairs for c in dbt(d).get('claims') or [] if isinstance(c, dict)}
            if intro_have['claims'] < 4 or not {'tutarsiz', 'gecersiz'} <= sts or intro_have['pano'] < 1:
                errs.append('L13: ≥4 tartışma görevi, ≥1 tutarsız ve ≥1 geçersiz söz, ≥1 pano yazışması olmalı')
        if L == 14 and has_lab('Savunma', 'kayit') < 4:
            errs.append('L14: ≥4 görevde "Savunma" kaydı olmalı')
        if L == 15 and (intro_have['claims'] < 4 or has_lab('Çürütme', 'kayit') < 1):
            errs.append('L15: ≥4 tartışma görevi ve "Çürütme" kaydı olmalı')
        if kind == 'case':
            for c in CASE_CODES[L]:
                if c not in got:
                    errs.append(f'L{L}: vaka {c} kodunu içermeli')
            if not any('yazma' in ty for ty in types_l):
                errs.append(f'L{L}: vakada en az bir yazma görevi olmalı')
            if K16 in CASE_CODES[L] and L == 17 and not any('kayit' in ty for ty in types_l):
                errs.append(f'L{L}: vakada en az bir sözlü kayıt olmalı')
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
            for lab, ty, what in (('Rapor', 'yazma', 'rapor'), ('Eleştiri', 'yazma', 'eleştiri paragrafı')):
                if not has_lab(lab, ty):
                    errs.append(f'L{L}: sınavda en az bir {what} ({lab} {ty}) olmalı')
            if not (has_lab('Savunma', 'yazma') or has_lab('Çürütme', 'yazma')):
                errs.append(f'L{L}: sınavda en az bir yazılı savunma/çürütme olmalı')
            if 'kayit' not in ty_all:
                errs.append(f'L{L}: sınavda en az bir sözlü kayıt olmalı')
            if len(ty_all) < 4:
                errs.append(f'L{L}: sınavda en az 4 farklı etkileşim türü olmalı ({sorted(ty_all)})')
    if partial:
        print('UYARI --partial: seviye sayısı/aşama sırası/bileşen, vaka, birleşik, onarım ve sınav kapsamı/açılışlar/'
              'seviye odakları/yargı dengesi denetlenmedi; bölüm kabulü için --partial olmadan (bütün bölümlerle) çalıştır')
    for w in warns:
        print('UYARI', w)
    for e in errs:
        print('HATA ', e)
    n_dg = sum(1 for t in T if digs_of(t))
    print(f'{len(M)} metin, {len(T)} görev, {n_dg} kazılı görev, {len(errs)} hata, {len(warns)} uyarı')
    return 1 if errs else 0


if __name__ == '__main__':
    sys.stdout.reconfigure(encoding='utf-8')
    sys.exit(main(sys.argv[1:]))
