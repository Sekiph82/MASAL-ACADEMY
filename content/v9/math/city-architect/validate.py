"""Şehir Mimarı (G06-01-17) görev denetleyicisi (SPEC.md §6).

Kullanım:
  python validate.py part-A.json part-B.json part-C.json   # birlikte (kabul ölçütü: 0 hata, 0 uyarı)
  python validate.py --partial part-A.json                 # yazım sırasında: seviye toplamı/kapsam/bölümler arası denetim atlanır
  python validate.py tasks.json                            # build çıktısı (15 MEB yuvası dahil)
  python validate.py --selftest                            # geometri ve genelleme kütüphanesi kendi testleri

Bütün alan, dönüşüm, kesim, kaydırma ve sayı cevapları burada GÖREVİN KENDİ ÖLÇÜLERİNDEN (plots) yeniden hesaplanır;
elle yazılan cevap hesapla eşleşmezse hata. Çıkış kodu: hata varsa 1.
"""
import json
import re
import sys
from pathlib import Path

# ---------------------------------------------------------------- geometri ve birimler
LEN_MM = {'mm': 1, 'cm': 10, 'dm': 100, 'm': 1000, 'km': 1000000}
AREA_UNITS = {'mm²': 'mm', 'cm²': 'cm', 'dm²': 'dm', 'm²': 'm', 'km²': 'km'}
SHAPES = {'rect', 'L', 'U', 'pool', 'para', 'tri'}


def rect(w, h):
    return w * h


def para(b, h):
    return b * h


def tri(b, h):
    if (b * h) % 2:
        raise ValueError(f'tri({b},{h}) tam sayı değil')
    return b * h // 2


def per(w, h):  # yalnız E_PERIMETER tuzağı için
    return 2 * (w + h)


def cdiv(a, b):
    return -(-a // b)


def conv(v, frm, to):
    """Alan değerini birimden birime çevirir: conv(3, 'm2', 'dm2') = 300. Sonuç tam sayı olmalı."""
    f = LEN_MM[frm.rstrip('2²')] ** 2
    t = LEN_MM[to.rstrip('2²')] ** 2
    if (v * f) % t:
        raise ValueError(f'conv({v},{frm},{to}) tam sayı değil')
    return v * f // t


def plot_area(p):
    s = p['shape']
    if s == 'rect':
        return rect(p['w'], p['h'])
    if s in ('L', 'U', 'pool'):
        return p['w'] * p['h'] - p['nw'] * p['nh']
    if s == 'para':
        return para(p['b'], p['h'])
    if s == 'tri':
        return tri(p['b'], p['h'])
    raise ValueError(f'şekil {s!r}')


def plot_ok(p):
    """Geometrik geçerlilik; sorun varsa açıklama döndürür."""
    s = p.get('shape')
    if s not in SHAPES:
        return f'bilinmeyen şekil {s!r}'
    if p.get('unit', 'm') not in LEN_MM:
        return f'birim {p.get("unit")!r}'
    nums = [v for k, v in p.items() if k not in ('shape', 'unit', 'label')]
    flat = [x for v in nums for x in (v if isinstance(v, list) else [v])]
    if any(not isinstance(x, int) or x < 1 for x in flat):
        return 'ölçüler pozitif tam sayı olmalı'
    if s == 'L' and not (p['nw'] < p['w'] and p['nh'] < p['h']):
        return 'L çentiği parselden küçük olmalı'
    if s == 'U' and not (p['nx'] + p['nw'] < p['w'] and p['nh'] < p['h']):
        return 'U çentiği iki kolu bırakmalı (nx + nw < w, nh < h)'
    if s == 'pool' and not (p['nw'] <= p['w'] - 2 and p['nh'] <= p['h'] - 2):
        return 'havuz parselin içinde kalmalı (her yanda ≥1 birim çim)'
    if s in ('para', 'tri'):
        sides = p.get('s', [])
        sides = sides if isinstance(sides, list) else [sides]
        if (s == 'para' and not sides) or any(x < p['h'] for x in sides) or (s == 'para' and any(x == p['h'] for x in sides)):
            return 'kenar(lar) yükseklikten kısa olamaz (paralelkenarda eğik kenar > h; üçgende dik kenar = h olabilir)'
    try:
        plot_area(p)
    except ValueError as ex:
        return str(ex)
    return None


def valid_cuts(p):
    """Parseli dikdörtgenlere ayıran doğru kesimler: parça [a, b] listeleri (yön bağımsız, sıralı)."""
    w, h, nw, nh = p['w'], p['h'], p['nw'], p['nh']
    if p['shape'] == 'L':
        cuts = [[[w - nw, h], [nw, h - nh]], [[w, h - nh], [w - nw, nh]]]
    elif p['shape'] == 'U':
        nx = p['nx']
        rw = w - nx - nw
        cuts = [[[nx, h], [nw, h - nh], [rw, h]], [[w, h - nh], [nx, nh], [rw, nh]]]
    else:
        return []
    return [norm_pieces(c) for c in cuts]


def norm_pieces(pcs):
    return sorted(tuple(sorted(x)) for x in pcs)


def sig_of(p):
    return tuple(sorted((k, tuple(v) if isinstance(v, list) else v) for k, v in p.items() if k != 'label'))


# ---------------------------------------------------------------- genelleme kütüphanesi (SPEC §6.4)
R = range(1, 13)


def _rects():
    return [(w, h) for w in R for h in R]


def _paras():
    return [(b, h, s) for b in R for h in R for s in R if s >= h]


def _Ls():
    return [(w, h, a, b) for w in range(2, 13) for h in range(2, 13) for a in range(1, w) for b in range(1, h)]


CLAIMS = {
    'G_RECT_ROWS': ('Bir dikdörtgen parselin alanı, sıra sayısı ile bir sıradaki birim kare sayısının çarpımıdır.',
                    lambda: [sum(w for _ in range(h)) == rect(w, h) for w, h in _rects()]),
    'G_ONE_SIDE_DOUBLE': ('Dikdörtgenin yalnız bir kenarı 2 katına çıkarsa alanı da 2 katına çıkar.',
                          lambda: [rect(2 * w, h) == 2 * rect(w, h) for w, h in _rects()]),
    'G_BOTH_DOUBLE': ('Dikdörtgenin iki kenarı da 2 katına çıkarsa alanı da 2 katına çıkar.',
                      lambda: [rect(2 * w, 2 * h) == 2 * rect(w, h) for w, h in _rects()]),
    'G_ADD_ONE': ('Dikdörtgenin bir kenarı 1 m uzatılırsa alanı 1 m² artar.',
                  lambda: [rect(w + 1, h) - rect(w, h) == 1 for w, h in _rects()]),
    'G_AREA_GT_SIDES': ('Bir dikdörtgenin alanının sayı değeri, iki kenar uzunluğunun sayı değerlerinin toplamından büyüktür.',
                        lambda: [rect(w, h) > w + h for w, h in _rects()]),
    'G_CUT_SAME': ('Bir L parseli hangi doğru kesimle iki dikdörtgene ayırırsan ayır, parçaların alanları toplamı aynı çıkar.',
                   lambda: [len({sum(a * b for a, b in c) for c in valid_cuts({'shape': 'L', 'w': w, 'h': h, 'nw': a, 'nh': b})}) == 1
                            for w, h, a, b in _Ls()]),
    'G_PARA_RECT': ('Bir paralelkenarın alanı, tabanı ve yüksekliği onunla aynı olan dikdörtgenin alanına eşittir.',
                    lambda: [para(b, h) == rect(b, h) for b, h, s in _paras()]),
    'G_PARA_SIDES': ('Bir paralelkenarın alanı, iki komşu kenarının uzunluklarının çarpımıdır.',
                     lambda: [para(b, h) == b * s for b, h, s in _paras()]),
    'G_TRI_HALF': ('Bir üçgenin alanı, tabanı ve yüksekliği onunla aynı olan paralelkenarın alanının yarısıdır.',
                   lambda: [2 * tri(b, h) == para(b, h) for b, h in _rects() if b * h % 2 == 0]),
    'G_TRI_SAME_BH': ('Tabanları eşit ve aynı iki paralel yol arasında kalan üçgenlerin alanları eşittir.',
                      lambda: [tri(b, h) == tri(b, h) for b, h in _rects() if b * h % 2 == 0]),
    'G_TRI_SIDES': ('Bir üçgenin alanı, iki kenarının uzunluklarının çarpımının yarısıdır.',
                    lambda: [b * s % 2 == 0 and tri(b, h) == b * s // 2 for b, h, s in _paras() if b * h % 2 == 0]),
    'G_TRI_HALF_HEIGHT': ('Tabanı aynı kalan bir üçgenin yüksekliği yarıya inerse alanı da yarıya iner.',
                          lambda: [tri(b, 2 * h) == 2 * tri(b, h) for b, h in _rects() if b * h % 2 == 0]),
    'G_UNIT_100': ('m², dm², cm², mm² sırasında her alan birimi, bir sonraki küçük birimin 100 katıdır.',
                   lambda: [conv(1, a + '2', b + '2') == 100 for a, b in (('m', 'dm'), ('dm', 'cm'), ('cm', 'mm'))]),
    'G_UNIT_10': ('Uzunlukta olduğu gibi alanda da her birim, bir sonraki küçük birimin 10 katıdır.',
                  lambda: [conv(1, a + '2', b + '2') == 10 for a, b in (('m', 'dm'), ('dm', 'cm'), ('cm', 'mm'))]),
    'G_HOLE_SUB': ('İçinde havuz olan dikdörtgen parkın çim alanı, parkın alanından havuzun alanı çıkarılarak bulunur.',
                   lambda: [plot_area({'shape': 'pool', 'w': w, 'h': h, 'nw': a, 'nh': b}) == rect(w, h) - rect(a, b)
                            for w, h in _rects() for a in range(1, w - 1) for b in range(1, h - 1)]),
}

# tek örnek üzerinde sınanabilen genellemeler (karşı örnek / destek seçimi için). Örnek = ölçü listesi.
CLAIM_AT = {
    'G_ADD_ONE': lambda w, h: rect(w + 1, h) - rect(w, h) == 1,
    'G_AREA_GT_SIDES': lambda w, h: rect(w, h) > w + h,
    'G_PARA_SIDES': lambda b, h, s: para(b, h) == b * s,
    'G_BOTH_DOUBLE': lambda w, h: rect(2 * w, 2 * h) == 2 * rect(w, h),
    'G_ONE_SIDE_DOUBLE': lambda w, h: rect(2 * w, h) == 2 * rect(w, h),
    'G_TRI_SIDES': lambda b, h, s: b * s % 2 == 0 and tri(b, h) == b * s // 2,
}


def verdict(claim):
    vals = CLAIMS[claim][1]()
    if not vals:
        raise ValueError(f'{claim}: alan boş')
    return 'her_zaman' if all(vals) else 'hicbir_zaman' if not any(vals) else 'bazen'


# ---------------------------------------------------------------- şartname sabitleri
O1, O2, O3 = 'MAT.6.4.1', 'MAT.6.4.2', 'MAT.6.4.3'
OUTCOMES = (O1, O2, O3)
LETTERS = {O1: 'abc', O2: 'abc', O3: 'abcçdefgğh'}
ALL_COMPS = {f'{o}.{l}' for o in OUTCOMES for l in LETTERS[o]}
# açılış seviyesi (SPEC §2.1)
COMP_OPEN = {f'{O2}.a': 1, f'{O3}.a': 1, f'{O3}.c': 1, f'{O3}.b': 2, f'{O3}.ç': 2, f'{O3}.e': 3, f'{O3}.d': 4, f'{O3}.f': 5,
             f'{O1}.a': 7, f'{O1}.b': 7, f'{O1}.c': 8, f'{O2}.b': 9, f'{O2}.c': 10, f'{O3}.g': 13, f'{O3}.ğ': 15, f'{O3}.h': 16}
PHASES_FULL = ['model', 'guided', 'guided_faded', 'diagnostic', 'independent', 'transfer']


def _c(spec):
    """'2a 3ac' → {'MAT.6.4.2.a', 'MAT.6.4.3.a', 'MAT.6.4.3.c'}"""
    out = set()
    for tok in spec.split():
        o = {'1': O1, '2': O2, '3': O3}[tok[0]]
        out |= {f'{o}.{l}' for l in tok[1:]}
    return out


ALLC = '1abc 2abc 3abcçdefgğh'
LEVELS = {  # level: (tür, ilk id, görev sayısı, izinli bileşenler, bölüm)
    1: ('tam', 1, 6, _c('2a 3ac'), 'A'), 2: ('tam', 7, 6, _c('2a 3abcç'), 'A'), 3: ('tam', 13, 6, _c('2a 3abce'), 'A'),
    4: ('tam', 19, 6, _c('3abcde'), 'A'), 5: ('tam', 25, 6, _c('3acdef'), 'A'),
    6: ('vaka', 31, 5, _c('2a 3abcçdef'), 'A'),
    7: ('tam', 36, 6, _c('1ab'), 'B'), 8: ('tam', 42, 6, _c('1abc 3a'), 'B'), 9: ('tam', 48, 6, _c('2ab 3c'), 'B'),
    10: ('tam', 54, 6, _c('2bc 3ce'), 'B'), 11: ('tam', 60, 6, _c('2bc 3be'), 'B'),
    12: ('vaka', 66, 5, _c('1abc 2abc 3ace'), 'B'),
    13: ('tam', 71, 6, _c('3cdefg'), 'C'), 14: ('tam', 77, 6, _c('1c 3acdef'), 'C'), 15: ('tam', 83, 6, _c('3çegğ'), 'C'),
    16: ('tam', 89, 6, _c('2c 3ğh'), 'C'),
    17: ('vaka', 95, 5, _c('1c 2b 3abcçdefgğh'), 'C'), 18: ('onarim', 100, 6, _c(ALLC), 'C'), 19: ('sinav', 106, 12, _c(ALLC), 'C'),
    # yeni iş atölyeleri (design/YENI_ISLER.md): oyunda sınavdan önce oynanır
    # atölyeler karışıktır: görev kimlikleri sıralı değil, listeyle verilir
    **{lvl: ('atolye', ids, 6, _c(ALLC), 'D') for lvl, ids in {
        21: (133, 145, 175, 134, 146, 176), 22: (135, 147, 136, 148, 177, 137), 23: (157, 150, 169, 140, 158, 154), 24: (159, 151, 170, 143, 180, 160),
        25: (161, 155, 171, 139, 162, 152), 26: (163, 156, 172, 142, 178, 164), 27: (165, 153, 173, 144, 179, 166), 28: (167, 149, 174, 138, 168, 141)}.items()},
}
MEB_LEVEL, MEB_IDS = 20, (118, 132)
TEACHING = {l for l, v in LEVELS.items() if v[0] in ('tam', 'onarim')}
ERRORS = {'E_PERIMETER': 1, 'E_ADD_SIDES': 1, 'E_CALC': 1, 'E_ROTATE': 1, 'E_SETUP': 1, 'E_EXTRA_DATA': 2, 'E_UNIT_NAME': 2, 'E_INVERSE': 3,
          'E_BAD_CUT': 4, 'E_BOUNDING_BOX': 4, 'E_PIECE_ONLY': 4, 'E_OVERLAP': 4, 'E_ESTIMATE': 4,
          'E_HOLE_IGNORED': 5, 'E_HOLE_ADDED': 5, 'E_UNIT_LENGTH': 7, 'E_UNIT_DIRECTION': 8, 'E_UNIT_MIX': 8,
          'E_SLANT_SIDE': 9, 'E_NO_HALF': 10, 'E_HEIGHT_PAIR': 11, 'E_ONE_WAY': 13, 'E_ROUND_DOWN': 14,
          'E_STRATEGY_SCOPE': 15, 'E_ONE_EXAMPLE': 16}
PILOT_CODES = {'E_PERIMETER', 'E_ADD_SIDES', 'E_CALC', 'E_BAD_CUT', 'E_BOUNDING_BOX', 'E_PIECE_ONLY', 'E_HOLE_IGNORED', 'E_HOLE_ADDED'}
MECHANICS = {'doseme_arabasi', 'siparis_defteri', 'ters_parsel', 'kesme_bandi', 'havuz_vinci', 'karo_atolyesi', 'birim_merdiveni',
             'kaydirma_kizagi', 'ikiz_ucgen', 'cizim_masasi', 'sinir_ipi', 'iki_usta', 'paralel_yollar', 'iki_yol_masasi', 'kaplama_deposu', 'yontem_atlasi',
             'genelleme_kulesi', 'denetim_masasi', 'sinav_sayfasi'}
# dünya eylemleri (öğrencinin 3D kasabada yaptığı) ve seçeneklerin dünyadaki nesneleri
WORLD_ACTIONS = {'lay_rows', 'lay_tiles', 'cut', 'shear', 'twin', 'stake', 'place', 'resize', 'rotate', 'tag', 'order', 'ladder', 'crate',
                 'inspect', 'record', 'sort', 'lamp', 'flag', 'stamp', 'fly', 'load', 'walk'}
# Sınav dışı seçim düğümleri yalnız 3D dünya nesnesine yapılan bir eylemdir: nesne → izinli eylemler ve seçimin dünyadaki etkisi.
OBJ3D = {
    'kesim_cizgisi': ({'cut'}, 'Seçilen çizgi boyunca Kesme Bandı parseli keser; parçalar aralanır.'),
    'yukseklik_kazigi': ({'stake'}, 'Seçilen kazık parsele çakılır; tabana dikse yeşil, eğikse sarı yanar.'),
    'olcu_etiketi': ({'tag'}, 'Dokunulan ölçü etiketi parsel kenarında yanar ve Döşeme Arabası\'na yüklenir.'),
    'birim_karosu': ({'lay_tiles', 'ladder'}, 'Seçilen ilişkiye göre karolar çerçeveye dizilir; boş ya da taşan bölüm görünür.'),
    'kule_lambasi': ({'lamp'}, 'Seçilen gerekçe kulede lambayı yakar; kule örnek parselleri ona göre yeniden kurar.'),
    'parsel': ({'rotate', 'shear', 'twin'}, 'Parsel seçilen biçimde döner, kayar ya da ikizlenir; sayaç kareleri yeniden sayar.'),
    'gosteri_kalibi': ({'stamp'}, 'Ayla seçilen gösteri kalıbını parsele basar; kalıp parseli o akıl yürütmeyle yeniden kurar. '
                                  'Yanlış kalıpta çit dizilir, çim taşar ya da boşluk kalır.'),
    'kontrol_dronu': ({'fly'}, 'Kontrol dronu seçilen kontrol rotasında parselin üstünden uçar ve kareleri yeniden sayar; '
                               'tutmayan rotada sayaç kırmızı yanar.'),
    'kamyon': ({'load'}, 'Kamyon seçilen yükle yüklenir, parsele gider ve boşaltır; eksik yükte köşe çıplak kalır, fazla yük taşar.'),
    'atolye_kapisi': ({'walk'}, 'Ayla seçilen atölyenin kapısına yürür; atölye kendi yöntemini parsel üstünde adım adım uygular.'),
    'olcum_seridi': ({'flag'}, 'Öğrenci tahmin bayrağını 3D ölçüm şeridinde bir aralığa diker; hesap bitince gerçek değer şeritte yanar.'),
}
PAPER_OBJECTS = {'mimar_notu', 'siparis_fisi', 'plan_karti', 'tahmin_bayragi'}
WORLD_OBJECTS = set(OBJ3D)
MANIP_TYPES = {'doseme', 'karo', 'kesim', 'alan', 'sayi', 'donusum', 'kaydir', 'ikiz', 'tanilama', 'siralama', 'eslestirme',
               'siniflama', 'genelleme', 'islem', 'uzat', 'tasarla', 'bol'}
CONTEXTS = {'kasaba', 'sınıf', 'ev', 'okul', 'spor salonu', 'tarla', 'sera', 'kütüphane', 'müze', 'kamp alanı', 'pazar yeri',
            'tiyatro', 'harita', 'atölye', 'çiftlik', 'liman', 'hastane', 'otel', 'matematik', 'sergi', 'stadyum', 'havalimanı'}
HELP = {'model': 'full', 'guided': 'full', 'guided_faded': 'on_request', 'diagnostic': 'on_request', 'repair': 'on_request',
        'independent': 'none', 'transfer': 'none', 'case': 'none', 'exam': 'none'}
FRESH = {'independent', 'transfer', 'case', 'exam'}
CHAIN = {'model', 'guided', 'guided_faded'}
CREW = {'Sarı Kask', 'Mavi Kask'}
OK_CONST = {1, 2, 10, 100, 1000, 10000, 1000000}
BANNED = [r'\bpi\b', r'π', r'çember', r'\bdaire', r'\byay\b', r'merkez açı', r'ondalık', r'\d,\d', r'%', r'\byüzde\b', r'\bkesir',
          r'\d/\d', r'\bTL\b', r'\blira', r'\bfiyat', r'\bpara\b', r'hektar', r'\bdekar', r'dam²', r'hm²', r'\bha\b', r'\bsüre\b',
          r'\bsaniye', r'\bjeton', r'\bacele', r'hızlı ol', r'açıölçer', r'\bderece', r'°', r'\bpuan\b', r'satın al']
TOWN_WORDS = [r'\bAyla\b', r'Sarı Kask', r'Mavi Kask', r'\bkasaba', r'Sipariş Defteri', r'Kesme Bandı', r'Çınar Mahalle',
              r'Rıhtım Mahalle', r'Meydan Mahalle', r'Genelleme Kulesi', r'Yöntem Atlası', r'İki Yol Masası', r'Döşeme Arabası',
              r'Proje Masası']
PRIVACY = 'Yazın yalnız bu cihazda kalır.'
ALL_TYPES = MANIP_TYPES | {'secim', 'coklu_secim', 'yazma', 'adimli'}
LONGEST_MAX = 0.45


class Report:
    def __init__(self):
        self.errors, self.warnings = [], []

    def e(self, tid, msg):
        self.errors.append(f'[{tid}] {msg}')

    def w(self, tid, msg):
        self.warnings.append(f'[{tid}] {msg}')


BOARD_X0 = {'rect': 0, 'tri': 4, 'para': 4}  # çizim tahtasında tabanın sol ucu (tepe sola da taşabilsin)


def sketch_of(p):
    if p['shape'] == 'rect':
        return (p['w'], p['h'], 0)
    return (p['b'], p['h'], 1 if p['shape'] == 'tri' else round((p['s'] ** 2 - p['h'] ** 2) ** 0.5) if p['s'] > p['h'] else 0)


def design_solutions(p, area, cons, board):
    """Tahtadaki bütün köşe yerleşimleri taranır; alan köşe koordinatlarından (ayakkabı bağı) hesaplanır."""
    shape, (W, H), x0 = p['shape'], board, BOARD_X0[p['shape']]
    out = set()
    for b in range(1, W - x0 + 1):
        for h in range(1, H + 1):
            shifts = [0] if shape == 'rect' else range(-x0, W - x0 + 1 - (b if shape == 'para' else 0))
            for sh in shifts:
                if shape == 'rect':
                    pts = [(0, 0), (b, 0), (b, h), (0, h)]
                elif shape == 'tri':
                    pts = [(0, 0), (b, 0), (sh, h)]
                else:
                    pts = [(0, 0), (b, 0), (sh + b, h), (sh, h)]
                got = abs(sum(x1 * y2 - x2 * y1 for (x1, y1), (x2, y2) in zip(pts, pts[1:] + pts[:1]))) / 2
                if got != area:
                    continue
                lock = cons.get('lock')
                if lock and (b if lock in ('w', 'b') else h) != p[lock]:
                    continue
                checks = {'square': b == h, 'twice': max(b, h) == 2 * min(b, h), 'maxSide': max(b, h) <= cons.get('maxSide', 0),
                          'minSide': min(b, h) >= cons.get('minSide', 0), 'maxDiff': abs(b - h) <= cons.get('maxDiff', 0),
                          'notSame': sorted((b, h)) != sorted(cons.get('notSame', [])), 'differ': True, 'lock': True,
                          'right': sh in (0, b) or sh * (sh - b) + h * h == 0, 'obtuse': sh < 0 or sh > b, 'slanted': sh != 0}
                if all(checks[k] for k in cons):
                    out.add((b, h, sh))
    return out


def check_variants(r, t):
    """Yeniden ölçüm varyantları asıl görevle aynı işi yapar: aynı adım türleri ve koşullar, yeni sayılar, çözülebilir."""
    tid, seen = t['id'], {norm(t['question'])}
    shape_of = lambda inter: [(n['type'], n.get('line'), tuple(sorted(n.get('cons', {}))), bool(n.get('other'))) for n in walk(inter) if n['type'] != 'adimli']
    for k, v in enumerate(t.get('variants', []), 1):
        name = f'{tid}-v{k}'
        if shape_of(v['interaction']) != shape_of(t['interaction']):
            r.e(name, 'varyant asıl görevle aynı işi ölçmüyor')
        if norm(v['question']) in seen:
            r.e(name, 'varyant sorusu yinelenmiş')
        seen.add(norm(v['question']))
        if len(v['question'].split()) > 40:
            r.e(name, 'soru 40 sözcükten uzun')
        for b in BANNED:
            if re.search(b, v['question'] + ' ' + v['solution']):
                r.e(name, f'yasaklı ifade {b}')
        for n in walk(v['interaction']):
            p = v['plots'].get(n.get('plot'))
            if n['type'] == 'tasarla':
                sols = design_solutions(p, n['area'], n.get('cons', {}), n['board'])
                if not sols or sketch_of(p) in sols:
                    r.e(name, 'tasarla: çözüm yok ya da taslak zaten doğru')
            elif n['type'] == 'bol':
                part, span = part_fn(p, n['line'])
                sols = [q for q in range(1, span) if part(q) == n['area']]
                if len(sols) != 1 or sols == [1]:
                    r.e(name, f'bol: tek ip yeri yok ({sols})')
            elif n['type'] == 'sayi' and ev(n['expr'], make_env(v['plots'])) != n['answer']:
                r.e(name, f"sayi: {n['expr']} ≠ {n['answer']}")


def part_fn(p, line):
    if line == 'slant':
        return (lambda k: k * p['h']), p['b']
    if line == 'apex':
        return (lambda k: k * p['h'] / 2), p['b']

    def col(i):
        low = p['shape'] == 'L' and i >= p['w'] - p['nw'] or p['shape'] == 'U' and p['nx'] <= i < p['nx'] + p['nw']
        return p['h'] - p['nh'] if low else p['h']

    def row(j):
        return p['w'] if p['shape'] == 'rect' or j < p['h'] - p['nh'] else p['w'] - p['nw']
    if line == 'v':
        return (lambda k: sum(col(i) for i in range(k))), p['w']
    return (lambda k: sum(row(j) for j in range(k))), p['h']


def walk(inter):
    yield inter
    if isinstance(inter, dict) and inter.get('type') == 'adimli':
        for s in inter.get('steps', []):
            yield from walk(s)


def codes_in(x, out=None):
    out = set() if out is None else out
    if isinstance(x, dict):
        for k, v in x.items():
            if k == 'error' and isinstance(v, str):
                out.add(v)
            elif k == 'errors' and isinstance(v, dict):
                out.update(c for c in v.values() if isinstance(c, str))
            elif k == 'traps' and isinstance(v, list):
                out.update(t['error'] for t in v if isinstance(t, dict) and isinstance(t.get('error'), str))
            elif k != 'solutions':
                codes_in(v, out)
    elif isinstance(x, list):
        for v in x:
            codes_in(v, out)
    return out


def texts_in(x, out=None):
    out = [] if out is None else out
    if isinstance(x, dict):
        for k, v in x.items():
            if k in ('text', 'label', 'prompt', 'example', 'work') and isinstance(v, str):
                out.append(v)
            else:
                texts_in(v, out)
    elif isinstance(x, list):
        for v in x:
            texts_in(v, out)
    return out


NAME_RE = re.compile(r'[A-Za-z_][A-Za-z_0-9]*')
INT_RE = re.compile(r'(?<![\w.])\d+(?![\w.])')


def make_env(plots):
    def A(pid):
        return plot_area(plots[pid])
    return {'rect': rect, 'tri': tri, 'para': para, 'per': per, 'cdiv': cdiv, 'conv': conv, 'A': A,
            'abs': abs, 'min': min, 'max': max, 'sum': sum, 'len': len, 'all': all, 'any': any, 'True': True, 'False': False}


ALLOWED = {'rect', 'tri', 'para', 'per', 'cdiv', 'conv', 'A', 'abs', 'min', 'max', 'sum', 'len', 'all', 'any', 'True', 'False',
           'and', 'or', 'not', 'in', 'if', 'else', 'x', 'l', 'r'}


def ev(expr, env, **vars_):
    bare = re.sub(r"'[^']*'", '', expr)
    for name in NAME_RE.findall(bare):
        if name not in ALLOWED:
            raise ValueError(f'ifadede izinsiz ad: {name}')
    return eval(expr, {'__builtins__': {}, **env}, dict(vars_))  # noqa: S307 (yalnız yazar içeriği)


def literals(expr):
    return {int(x) for x in INT_RE.findall(re.sub(r"'[^']*'", '', expr))}


def norm(s):
    return ' '.join(re.sub(r'[^\wçğıöşüâî²]+', ' ', s.lower()).split())


def stems(s):
    return {w[:5] for w in norm(s).split() if len(w) > 2}


def jacc(a, b):
    a, b = stems(a), stems(b)
    return len(a & b) / len(a | b) if a and b else 0.0


def islem_vars(p, node):
    """İşlem kurma adımının simgeleri: parselin ölçüleri; kesimden sonra parçaların kenarları; ters parselde alan A ve bilinen kenar k."""
    if node.get('goal') == 'side':
        return {'A': plot_area(p), 'k': p[node['known']]}
    if node.get('pieces'):
        w, h, nw, nh = p['w'], p['h'], p['nw'], p['nh']
        pcs = [(w - nw, h), (nw, h - nh)] if p['shape'] == 'L' else [(p['nx'], h), (nw, h - nh), (w - p['nx'] - nw, h)]
        return {f'p{i}{c}': v for i, pc in enumerate(pcs) for c, v in zip('wh', pc)}
    v = {k: x for k, x in p.items() if isinstance(x, int) and k != 'nx'}
    if isinstance(p.get('s'), list):
        v.update({f's{i}': x for i, x in enumerate(p['s'])})
    return v


def islem_formula(p, node):
    if node.get('goal') == 'side':
        return 'A/k'
    if node.get('pieces'):
        return '+'.join(f'p{i}w*p{i}h' for i in range(3 if p['shape'] == 'U' else 2))
    return {'rect': 'w*h', 'L': 'w*h-nw*nh', 'U': 'w*h-nw*nh', 'pool': 'w*h-nw*nh', 'para': 'b*h', 'tri': 'b*h/2'}[p['shape']]


def check_numeric(r, tid, node, ctx, value, label):
    if not isinstance(node.get('answer'), int) or node['answer'] < 1:
        r.e(tid, f'{label}: answer pozitif tam sayı olmalı')
    elif value != node['answer']:
        r.e(tid, f'{label}: cevap {node["answer"]} ≠ hesap {value}')
    seen = {node.get('answer')}
    for tr in node.get('traps', []):
        if tr.get('value') in seen:
            r.e(tid, f'{label}: tuzak değeri tekrar ya da doğru cevapla aynı ({tr.get("value")})')
        seen.add(tr.get('value'))
        if 'expr' in tr:
            if not literals(tr['expr']) <= ctx['dims'] | OK_CONST:
                r.e(tid, f'{label}: tuzak ifadesinde görevde olmayan sayı {sorted(literals(tr["expr"]) - ctx["dims"] - OK_CONST)}')
            if ev(tr['expr'], ctx['env']) != tr['value']:
                r.e(tid, f'{label}: tuzak expr {tr["expr"]} = {ev(tr["expr"], ctx["env"])} ≠ {tr["value"]}')
        if not tr.get('error'):
            r.e(tid, f'{label}: tuzakta error yok')


def check_node(r, tid, node, ctx):
    t = node.get('type')
    if t not in ALL_TYPES:
        r.e(tid, f'bilinmeyen etkileşim türü {t!r}')
        return
    if ctx['in_steps'] and not node.get('label'):
        r.e(tid, f'adimli adımında label yok ({t})')
    if t != 'adimli':
        if ctx['exam']:
            if node.get('act') or node.get('obj'):
                r.e(tid, f'sınavda dünya eylemi/nesnesi olmaz ({t})')
        else:
            if node.get('act') not in WORLD_ACTIONS:
                r.e(tid, f'{t}: act (dünya eylemi) {node.get("act")!r} geçersiz')
            ctx['acts'].add(node.get('act'))
            if t in ('secim', 'coklu_secim'):
                ob = node.get('obj')
                if ob in PAPER_OBJECTS:
                    r.e(tid, f'{t}: kâğıt kart nesnesi {ob!r} yasak; seçim 3D dünya nesnesine eylem olmalı')
                elif ob not in OBJ3D:
                    r.e(tid, f'{t}: dünyadaki 3D nesne (obj) yok ya da geçersiz: {ob!r}; düz seçenek listesi yalnız sınavda')
                elif node.get('act') not in OBJ3D[ob][0]:
                    r.e(tid, f'{t}: {ob!r} nesnesiyle eylem {node.get("act")!r} olmaz (izinli: {sorted(OBJ3D[ob][0])})')
                elif not node.get('does'):
                    r.e(tid, f'{t}: seçimin dünyadaki etkisi (does) yok')
        if t in MANIP_TYPES:
            ctx['manip'] += 1
    env, P = ctx['env'], ctx['plots']
    try:
        if t == 'doseme':
            p = P[node['plot']]
            if p['shape'] != 'rect':
                r.e(tid, 'doseme yalnız dikdörtgen parselde')
            if node['rows'] != p['h'] or node['perRow'] != p['w']:
                r.e(tid, f'doseme: rows/perRow {node["rows"]}/{node["perRow"]} ≠ parsel {p["h"]}/{p["w"]}')
            check_numeric(r, tid, node, ctx, plot_area(p), 'doseme')
            ctx['sig'].append(('doseme', sig_of(p)))
        elif t == 'karo':
            k = LEN_MM[node['big']] // LEN_MM[node['small']]
            if node['perSide'] != k:
                r.e(tid, f'karo: bir kenara {k} küçük karo sığar ({node["perSide"]} yazılmış)')
            check_numeric(r, tid, node, ctx, k * k * node.get('count', 1), 'karo')
            ctx['sig'].append(('karo', node['big'], node['small'], node.get('count', 1)))
        elif t == 'kesim':
            p = P[node['plot']]
            vc = valid_cuts(p)
            if not vc:
                r.e(tid, 'kesim yalnız L ya da U parselde')
            opts = node['options']
            ctx['choice_nodes'].append(node)
            ncor = 0
            for o in opts:
                pcs = o.get('pieces')
                matches = pcs is not None and norm_pieces(pcs) in vc
                if o.get('correct'):
                    ncor += 1
                    if not matches:
                        r.e(tid, f'kesim: doğru seçeneğin parçaları {pcs} geçerli kesim değil ({vc})')
                else:
                    if matches:
                        r.e(tid, f'kesim: yanlış seçenek "{o.get("text")}" de geçerli kesim (cevap tek değil)')
                    if not o.get('error'):
                        r.e(tid, f'kesim: yanlış seçenekte error yok')
                    if pcs is None and o.get('error') != 'E_BAD_CUT':
                        r.e(tid, 'kesim: dikdörtgen olmayan parça bırakan kesimin kodu E_BAD_CUT olmalı')
            if ncor != 1:
                r.e(tid, f'kesim: tam 1 doğru kesim ({ncor})')
            if len(opts) < 3:
                r.e(tid, 'kesim: en az 3 kesim çizgisi')
            ctx['sig'].append(('kesim', sig_of(p), tuple(o.get('text') for o in opts)))
        elif t == 'alan':
            p = P[node['plot']]
            to = node.get('unit', p.get('unit', 'm') + '²')
            val = conv(plot_area(p), p.get('unit', 'm') + '2', AREA_UNITS[to] + '2')
            check_numeric(r, tid, node, ctx, val, 'alan')
            ctx['sig'].append(('alan', sig_of(p), to))
        elif t == 'sayi':
            lits = literals(node['expr'])
            if not lits <= ctx['dims'] | OK_CONST:
                r.e(tid, f'sayi: ifadede görevin ölçülerinde olmayan sayı {sorted(lits - ctx["dims"] - OK_CONST)}')
            if not (lits & ctx['dims']) and 'A(' not in node['expr']:
                r.e(tid, 'sayi: ifade görevin ölçülerinden hesaplanmalı (ölçü sayısı ya da A(parsel))')
            check_numeric(r, tid, node, ctx, ev(node['expr'], env), 'sayi')
            ctx['sig'].append(('sayi', node['expr']))
        elif t == 'donusum':
            if node['from'] not in AREA_UNITS or node['to'] not in AREA_UNITS or node['from'] == node['to']:
                r.e(tid, 'donusum: birimler mm², cm², dm², m², km² ve farklı olmalı')
            if node['value'] not in ctx['dims']:
                r.e(tid, 'donusum: value görevin numbers listesinde olmalı')
            check_numeric(r, tid, node, ctx, conv(node['value'], AREA_UNITS[node['from']] + '2', AREA_UNITS[node['to']] + '2'), 'donusum')
            ctx['sig'].append(('donusum', node['value'], node['from'], node['to']))
        elif t == 'kaydir':
            p = P[node['plot']]
            if p['shape'] != 'para':
                r.e(tid, 'kaydir yalnız paralelkenar parselde')
            if list(node['answer']) != [p['b'], p['h']]:
                r.e(tid, f'kaydir: dikdörtgen {node["answer"]} ≠ [taban, yükseklik] {[p["b"], p["h"]]}')
            ctx['sig'].append(('kaydir', sig_of(p)))
        elif t == 'ikiz':
            p = P[node['plot']]
            if p['shape'] != 'tri':
                r.e(tid, 'ikiz yalnız üçgen parselde')
            if list(node['answer']) != [p['b'], p['h']]:
                r.e(tid, f'ikiz: paralelkenar {node["answer"]} ≠ [taban, yükseklik] {[p["b"], p["h"]]}')
            ctx['sig'].append(('ikiz', sig_of(p)))
        elif t in ('secim', 'coklu_secim'):
            opts = node['options']
            ctx['choice_nodes'].append(node)
            if len(opts) < 3:
                r.e(tid, f'{t}: en az 3 seçenek')
            nc = sum(1 for o in opts if o.get('correct'))
            if t == 'secim' and nc != 1:
                r.e(tid, f'secim: tam 1 doğru ({nc})')
            if t == 'coklu_secim' and (nc < 2 or nc == len(opts)):
                r.e(tid, 'coklu_secim: en az 2 doğru ve en az 1 yanlış')
            has_expr = False
            for o in opts:
                if not o.get('text'):
                    r.e(tid, f'{t}: seçenek metni yok')
                if not o.get('correct') and not o.get('error'):
                    r.e(tid, f'{t}: yanlış seçenekte error yok: {o.get("text")}')
                if o.get('correct') and o.get('error'):
                    r.e(tid, f'{t}: doğru seçenekte error var')
                if 'expr' in o:
                    has_expr = True
                    okset = ctx['dims'] | ctx['answers'] | OK_CONST | {int(x) for x in re.findall(r'\d+', o.get('text', ''))}
                    if not literals(o['expr']) <= okset:
                        r.e(tid, f'{t}: seçenek ifadesinde görevde olmayan sayı {sorted(literals(o["expr"]) - okset)}')
                    if bool(ev(o['expr'], env)) != bool(o.get('correct')):
                        r.e(tid, f'{t}: "{o["text"][:50]}" expr → {bool(ev(o["expr"], env))}, correct={bool(o.get("correct"))}')
            if has_expr:
                ctx['computed'] += 1
            if node.get('role') == 'gerekce':
                ctx['gerekce'] += 1
            ctx['sig'].append((t, tuple(norm(o['text']) for o in opts)))
        elif t == 'islem':
            p = P[node['plot']]
            vs = islem_vars(p, node)
            val = eval(islem_formula(p, node), {'__builtins__': {}}, vs)  # noqa: S307
            want = plot_area(p) if node['goal'] == 'area' else plot_area(p) // p[node['known']]
            if val != want or node.get('answer') != want:
                r.e(tid, f'islem: cevap {node.get("answer")} ≠ hesap {val}')
            for f, c in node['errors'].items():
                if f != '*' and eval(f, {'__builtins__': {}}, vs) == want:  # noqa: S307
                    r.e(tid, f'islem: yanlış kalıp {f} de doğru değeri veriyor ({c})')
            if node['errors'].get('*') != 'E_SETUP':
                r.e(tid, "islem: errors['*'] E_SETUP olmalı")
            for f in node.get('accept', []):  # eşdeğer doğru yol (ör. öbür kenar × ona ait yükseklik)
                vx = {**vs, **{f'x{i}': x['value'] for i, x in enumerate(node.get('extra', []))}}
                if eval(f, {'__builtins__': {}}, vx) != want:  # noqa: S307
                    r.e(tid, f'islem: accept {f} alanı vermiyor')
            for x in node.get('extra', []):
                if x['value'] not in ctx['dims'] or not x.get('error') or not x.get('name'):
                    r.e(tid, f'islem: fazla ölçü {x} görevin numbers listesinde olmalı; ad ve error zorunlu')
            if node.get('role') == 'gerekce':
                ctx['gerekce'] += 1
            ctx['sig'].append(('islem', sig_of(p), node['goal'], bool(node.get('pieces'))))
        elif t == 'uzat':
            p = P[node['plot']]
            keys = ('w', 'h') if p['shape'] == 'rect' else ('b', 'h')
            if p['shape'] not in ('rect', 'tri') or set(node['to']) != set(keys) or any(node['to'][k] < 1 for k in keys):
                r.e(tid, 'uzat: yalnız dikdörtgen {w,h} ya da üçgen {b,h}')
            if all(node['to'][k] == p[k] for k in keys):
                r.e(tid, 'uzat: hedef ölçü parselle aynı')
            ctx['sig'].append(('uzat', sig_of(p), tuple(node['to'][k] for k in keys)))
        elif t == 'tasarla':  # ölçüye ve koşula göre çizim: en az bir doğru ölçü var, taslak doğru değil
            p = P[node['plot']]
            A, cons = node['area'], node.get('cons', {})
            sols = design_solutions(p, A, cons, node['board'])
            if not sols:
                r.e(tid, f'tasarla: {A} m² ve koşulları veren çizim yok')
            if sketch_of(p) in sols:
                r.e(tid, 'tasarla: taslak zaten doğru çizim')
            if cons.get('differ') and len({tuple(sorted(d[:2])) for d in sols}) < 2:
                r.e(tid, 'tasarla differ: iki farklı biçim yok')
            if 'expr' in node and ev(node['expr'], env) != A:
                r.e(tid, f'tasarla: expr {node["expr"]} ≠ {A}')
            if 'expr' not in node and A not in ctx['dims']:
                r.e(tid, 'tasarla: alan görevin numbers listesinde olmalı')
            if node['errors'].get('*') != 'E_CALC':
                r.e(tid, "tasarla: errors['*'] E_CALC olmalı")
            ctx['sig'].append(('tasarla', p['shape'], A, tuple(sorted((k, str(v)) for k, v in cons.items())), node.get('expr'), node['label']))
        elif t == 'bol':  # sınır ipi: istenen parça alanını tam olarak bir ip yeri verir
            p = P[node['plot']]
            line, A = node['line'], node['area']
            part, span = part_fn(p, line)
            sols = [k for k in range(1, span) if part(k) == A]
            if len(sols) != 1 or sols == [1]:
                r.e(tid, f'bol: tek ve başlangıçtan farklı bir ip yeri olmalı ({sols})')
            if node['errors'].get('*') != 'E_CALC':
                r.e(tid, "bol: errors['*'] E_CALC olmalı")
            ctx['sig'].append(('bol', sig_of(p), line, A))
        elif t == 'tanilama':
            sols = node['solutions']
            if {s['by'] for s in sols} != CREW or len(sols) != 2:
                r.e(tid, 'tanilama: çözümler Sarı Kask ve Mavi Kask')
            want = ev(node['expr'], env)
            wrongs = [s['by'] for s in sols if s['value'] != want]
            if wrongs != [node['wrong']]:
                r.e(tid, f'tanilama: hatalı {node["wrong"]} yazılmış, hesap {wrongs} (doğru değer {want})')
            if not literals(node['expr']) <= ctx['dims'] | OK_CONST:
                r.e(tid, 'tanilama: ifadede görevde olmayan sayı')
            if not node.get('error'):
                r.e(tid, 'tanilama: error yok')
            for s in sols:
                if not s.get('work'):
                    r.e(tid, 'tanilama: work (görünen çalışma) yok')
            ctx['sig'].append(('tanilama', node['expr'], tuple(s['value'] for s in sols)))
        elif t == 'siralama':
            if sorted(node['answer']) != list(range(len(node['items']))) or len(node['items']) < 3:
                r.e(tid, 'siralama: en az 3 öğe; answer 0..n-1 sırası')
            ctx['sig'].append(('siralama', tuple(node['items'])))
        elif t == 'eslestirme':
            L, Rr, rule = node['left'], node['right'], node['rule']
            want = sorted([i, j] for i, lv in enumerate(L) for j, rv in enumerate(Rr) if ev(rule, env, l=lv['value'], r=rv['value']))
            if sorted(map(list, node['answer'])) != want:
                r.e(tid, f'eslestirme: cevap {node["answer"]} ≠ hesap {want}')
            if len(want) != len(L) or len({i for i, _ in want}) != len(L) or len({j for _, j in want}) != len(L):
                r.e(tid, 'eslestirme: her sol öğe tam bir sağ öğeyle eşleşmeli (tek cevap)')
            for side in (L, Rr):
                for v in side:
                    vals = v['value'] if isinstance(v['value'], list) else [v['value']]
                    if any(isinstance(x, int) and x not in ctx['dims'] | OK_CONST for x in vals):
                        r.e(tid, f'eslestirme: değer {v["value"]} görevin numbers listesinde yok')
            ctx['sig'].append(('eslestirme', tuple(x['text'] for x in L)))
        elif t == 'siniflama':
            bins = {b['id'] for b in node['bins']}
            if len(node['items']) < 4:
                r.e(tid, 'siniflama: en az 4 öğe')
            for it in node['items']:
                if it['bin'] not in bins:
                    r.e(tid, f'siniflama: bilinmeyen kutu {it["bin"]}')
                got = verdict(it['claim']) if node['rule'] == 'claim' else ev(node['rule'], env, x=it['value'])
                if got != it['bin']:
                    r.e(tid, f'siniflama: "{it["text"][:40]}" kutu {it["bin"]} ama hesap {got}')
            if len({it['bin'] for it in node['items']}) < 2:
                r.e(tid, 'siniflama: öğeler en az iki kutuya düşmeli')
            ctx['sig'].append(('siniflama', tuple(it['text'] for it in node['items'])))
        elif t == 'genelleme':
            c = node['claim']
            got = verdict(c)
            if got != node['verdict']:
                r.e(tid, f'genelleme {c}: verdict {node["verdict"]} ama hesap {got}')
            pk = node.get('pick')
            if pk:
                f = CLAIM_AT.get(c)
                if not f:
                    r.e(tid, f'genelleme {c}: tek örnekle sınanamaz, pick kullanılamaz')
                else:
                    want = sorted(map(list, (v for v in pk['from'] if (f(*v) if pk['want'] == 'support' else not f(*v)))))
                    if sorted(map(list, pk['answer'])) != want:
                        r.e(tid, f'genelleme {c} pick({pk["want"]}): cevap {pk["answer"]} ≠ hesap {want}')
                    if not want or len(want) == len(pk['from']):
                        r.e(tid, f'genelleme {c} pick: seçilecek ve seçilmeyecek örnek olmalı')
                    if any(x not in ctx['dims'] for v in pk['from'] for x in v):
                        r.e(tid, f'genelleme {c} pick: örnek ölçüleri numbers listesinde olmalı')
            ctx['sig'].append(('genelleme', c, tuple(map(tuple, (pk or {}).get('from', [])))))
        elif t == 'yazma':
            ctx['yazma'] += 1
            if node.get('role') == 'gerekce':
                ctx['gerekce'] += 1
            if not node.get('prompt') or not node.get('example'):
                r.e(tid, 'yazma: prompt ve example zorunlu')
            if 'order' in node:  # serbest yazı yerine yöntem adımlarını sıralama: 3 adım + 1 yanlış kart
                ctx['sirala'] += 1
                w = node.get('wrong') or {}
                if not 3 <= len(node['order']) == len(set(node['order'])) <= 4 or not w.get('text') or w.get('error') not in ERRORS:
                    r.e(tid, 'yazma/order: 3–4 ayrı adım ve hata kodlu bir yanlış kart zorunlu')
        elif t == 'adimli':
            if len(node.get('steps', [])) < 2:
                r.e(tid, 'adimli: en az 2 adım')
            prev = ctx['in_steps']
            ctx['in_steps'] = True
            for s in node.get('steps', []):
                if s.get('type') == 'adimli':
                    r.e(tid, 'adimli içinde adimli olmaz')
                    continue
                check_node(r, tid, s, ctx)
            ctx['in_steps'] = prev
        if t in MANIP_TYPES - {'siralama'}:
            ctx['computed'] += 1
        if t in ('sayi', 'donusum') and node.get('role') == 'gerekce':  # yöntemi gösteren ara basamak (seçilmez, üretilir)
            ctx['gerekce'] += 1
    except (KeyError, TypeError, ValueError, ZeroDivisionError, SyntaxError, NameError, StopIteration, IndexError) as ex:
        r.e(tid, f'{t}: alan/ifade hatası {type(ex).__name__}: {ex}')


REQUIRED = ('id', 'level', 'phase', 'outcomes', 'components', 'title', 'topic', 'skill', 'context', 'plots', 'numbers', 'mechanic',
            'question', 'steps', 'interaction', 'solution', 'rubric', 'hints', 'feedback', 'repair', 'help', 'source')


def choice_flags(node):
    """Tek doğrulu seçimde (longest, shortest) — doğru seçenek tek başına en uzun / en kısa mı?"""
    opts = node['options']
    if node.get('type') == 'coklu_secim' or sum(1 for o in opts if o.get('correct')) != 1:
        return None
    lens = [len(o.get('text', '')) for o in opts]
    ci = next(i for i, o in enumerate(opts) if o.get('correct'))
    return (lens[ci] == max(lens) and lens.count(max(lens)) == 1, lens[ci] == min(lens) and lens.count(min(lens)) == 1)


def check_task(r, t, part):
    tid = t.get('id', '?')
    if t.get('phase') == 'meb_slot':
        lo, hi = MEB_IDS
        if t.get('level') != MEB_LEVEL or t.get('source') != 'meb_pending' or t.get('question') is not None or not lo <= int(tid) <= hi:
            r.e(tid, f'MEB yuvası boş olmalı (L{MEB_LEVEL}, {lo}–{hi}, source meb_pending, question null)')
        return None
    missing = [k for k in REQUIRED if k not in t]
    if missing:
        r.e(tid, f'alan eksik: {missing}')
        return None
    lvl = t['level']
    if lvl not in LEVELS:
        r.e(tid, f'seviye {lvl} yok')
        return None
    kind, first, count, comps, lpart = LEVELS[lvl]
    allowed = first if isinstance(first, tuple) else range(first, first + count)
    if not re.fullmatch(r'\d{3}', tid) or int(tid) not in allowed:
        r.e(tid, f'id seviye {lvl} görev listesinde değil')
        return None
    idx = list(allowed).index(int(tid))
    if part and lpart != part:
        r.e(tid, f'seviye {lvl} bölüm {lpart}, dosya {part}')
    ph = t['phase']
    if ph not in HELP:
        r.e(tid, f'phase {ph!r}')
        return None
    if kind == 'atolye' and ph not in ('guided', 'guided_faded', 'independent'):
        r.e(tid, f'phase {ph} atölyede olmaz')
    if kind == 'tam' and ph != PHASES_FULL[idx]:
        r.e(tid, f'phase {ph} ≠ {PHASES_FULL[idx]}')
    if (kind == 'vaka' and ph != 'case') or (kind == 'onarim' and ph != 'repair') or (kind == 'sinav' and ph != 'exam'):
        r.e(tid, f'phase {ph} seviye türü {kind} ile uyumsuz')
    exam = ph == 'exam'
    # kazanım ve bileşen (açılış sırası)
    if not t['components']:
        r.e(tid, 'components boş')
    for c in t['components']:
        if c not in ALL_COMPS:
            r.e(tid, f'bileşen {c} tanımsız')
            continue
        if c not in comps:
            r.e(tid, f'bileşen {c} L{lvl}\'de izinli değil')
        if COMP_OPEN[c] > lvl:
            r.e(tid, f'bileşen {c} L{COMP_OPEN[c]}\'de açılır')
    want_out = sorted({c.rsplit('.', 1)[0] for c in t['components'] if c in ALL_COMPS})
    if sorted(t['outcomes']) != want_out:
        r.e(tid, f'outcomes {t["outcomes"]} bileşenlerle uyumsuz ({want_out})')
    # bağlam
    if t['context'] not in CONTEXTS:
        r.e(tid, f'context {t["context"]!r} listede yok')
    if ph in ('transfer', 'exam') and t['context'] == 'kasaba':
        r.e(tid, f'{ph} görevi kasaba bağlamında olamaz')
    if ph not in ('transfer', 'exam') and t['context'] != 'kasaba':
        r.e(tid, f'{ph} görevi kasaba bağlamında olmalı (kasaba dışı yalnız transfer ve sınav)')
    for k in ('title', 'topic', 'skill'):
        if not isinstance(t[k], str) or len(t[k]) < 4:
            r.e(tid, f'{k} boş')
    # parseller ve ölçüler
    plots = t['plots']
    if not isinstance(plots, dict):
        r.e(tid, 'plots sözlük olmalı')
        return None
    dims = set(x for x in t['numbers'] if isinstance(x, int))
    if any(not isinstance(x, int) or x < 1 for x in t['numbers']):
        r.e(tid, 'numbers pozitif tam sayı')
    for pid, p in plots.items():
        bad = plot_ok(p)
        if bad:
            r.e(tid, f'parsel {pid}: {bad}')
            return None
        for k, v in p.items():
            if k not in ('shape', 'unit', 'label'):
                dims.update(v if isinstance(v, list) else [v])
    if t['mechanic'] not in MECHANICS:
        r.e(tid, f'mechanic {t["mechanic"]!r}')
    if exam != (t['mechanic'] == 'sinav_sayfasi'):
        r.e(tid, 'sinav_sayfasi yalnız sınavda ve sınavda yalnız o')
    world = t.get('world')
    if exam:
        if world:
            r.e(tid, 'sınavda world (dünya eylemi) yasak; sade ekran')
    elif not isinstance(world, dict) or world.get('action') not in WORLD_ACTIONS or len(world.get('cue', '')) < 30:
        r.e(tid, 'world {action, cue ≥30 karakter} zorunlu')
        world = None
    if not 2 <= len(t['steps']) <= 6:
        r.e(tid, 'steps 2–6 madde')
    if len(t['question']) > 460:
        r.e(tid, f'question çok uzun ({len(t["question"])})')
    if len(t['solution']) > 520:
        r.e(tid, f'solution çok uzun ({len(t["solution"])})')
    if t['help'] != HELP[ph]:
        r.e(tid, f'help {t["help"]} ≠ {HELP[ph]}')
    if HELP[ph] == 'none':
        if t['hints']:
            r.e(tid, 'yardımsız aşamada hints boş olmalı')
    elif len(t['hints']) != 3:
        r.e(tid, 'hints tam 3 basamak (kural, yöntem, çalışılmış adım)')
    if t['source'] != 'original':
        r.e(tid, 'source "original"')

    inter = t['interaction']
    ctx = {'computed': 0, 'gerekce': 0, 'yazma': 0, 'sirala': 0, 'manip': 0, 'in_steps': False, 'sig': [], 'choice_nodes': [],
           'acts': set(), 'exam': exam, 'plots': plots, 'env': make_env(plots), 'dims': dims,
           'answers': {n['answer'] for n in walk(inter) if isinstance(n.get('answer'), int)}}
    check_node(r, tid, inter, ctx)
    if ctx['computed'] == 0:
        r.e(tid, 'hesaplanan öğe yok (SPEC §6.1)')
    if not exam:
        if ctx['manip'] == 0:
            r.e(tid, 'oyun görevi yalnız seçenek/yazma olamaz: en az bir dünya etkileşimi (döşe, kes, kaydır, sipariş…) gerekir')
        if world and world['action'] not in ctx['acts']:
            r.e(tid, f'world.action {world["action"]} hiçbir adımda yok ({sorted(a for a in ctx["acts"] if a)})')
    if ph in FRESH:
        if inter.get('type') != 'adimli':
            r.e(tid, f'{ph}: etkileşim adimli olmalı')
        if ctx['gerekce'] == 0:
            r.e(tid, f'{ph}: gerekçe adımı (role=gerekce) yok')
    if ctx['yazma']:
        if not 3 <= len(t['rubric']) <= 5:
            r.e(tid, 'yazma görevinde rubric 3–5 madde')
        if PRIVACY not in t['question'] and ctx['yazma'] != ctx['sirala']:
            r.e(tid, f'yazma görevinin sorusu "{PRIVACY}" içermeli')
    elif t['rubric']:
        r.e(tid, 'rubric yalnız yazma görevinde')

    codes = codes_in(inter)
    for c in codes:
        if c not in ERRORS:
            r.e(tid, f'bilinmeyen hata kodu {c}')
            continue
        if ERRORS[c] > lvl:
            r.e(tid, f'{c} L{ERRORS[c]}\'de açılır')
        if c not in t['feedback']:
            r.e(tid, f'{c} için feedback yok')
        if c not in t['repair']:
            r.e(tid, f'{c} için repair yok')
    for c in set(t['feedback']) | set(t['repair']):
        if c not in codes:
            r.e(tid, f'{c} feedback/repair\'de ama görevde kullanılmıyor')
    for c, lv in t['repair'].items():
        if lv not in TEACHING or lv > lvl:
            r.e(tid, f'repair {c}→L{lv}: öğretim seviyesi (tam/onarım) ve ≤ L{lvl} olmalı')
        elif c in ERRORS and lv != ERRORS[c]:
            r.w(tid, f'repair {c}→L{lv} varsayılan L{ERRORS[c]} değil')
    if not codes and ph != 'model':
        r.e(tid, 'model dışı görevde en az bir hata kodu olmalı')

    student = [t['question'], *t['steps'], *t['hints'], *t['feedback'].values(), *texts_in(inter), (world or {}).get('cue', '')]
    blob = '\n'.join(student)
    for pat in BANNED:
        if re.search(pat, blob, re.IGNORECASE):
            r.e(tid, f'yasak ifade: {pat}')
    if ph in ('transfer', 'exam'):
        tb = '\n'.join([t['question'], *t['steps'], *texts_in(inter)])
        for pat in TOWN_WORDS:
            if re.search(pat, tb):
                r.e(tid, f'{ph} metninde kasaba/oyun sözcüğü: {pat}')
    flags = [f for f in (choice_flags(n) for n in ctx['choice_nodes'] if n.get('type') != 'kesim') if f]
    return {'id': tid, 'level': lvl, 'phase': ph, 'part': lpart, 'sig': ctx['sig'], 'codes': codes, 'components': set(t['components']),
            'types': {n.get('type') for n in walk(inter)}, 'flags': flags,
            # çizim görevinin boş taslağı (küçük başlangıç parseli) ölçü tekrarı sayılmaz
            'plots': [sig_of(p) for k, p in plots.items() if k not in {n.get('plot') for n in walk(inter) if n.get('type') == 'tasarla'}],
            'title': t['title'], 'topic': t['topic'], 'question': norm(t['question'])}


def part_of(path):
    m = re.search(r'part-([ABCD])', Path(path).name)
    return m.group(1) if m else None


def cue_rates(infos):
    fl = [f for i in infos for f in i['flags']]
    n = len(fl)
    lo = sum(1 for a, _ in fl if a)
    sh = sum(1 for _, b in fl if b)
    return n, lo, sh


def validate(paths, partial=False):
    r = Report()
    infos = []
    for p in paths:
        data = json.loads(Path(p).read_text(encoding='utf-8'))
        part = part_of(p)
        tasks = data.get('tasks', [])
        if Path(p).name == 'tasks.json':
            slots = [t for t in tasks if t.get('phase') == 'meb_slot']
            if len(slots) != MEB_IDS[1] - MEB_IDS[0] + 1:
                r.e(f'L{MEB_LEVEL}', f'tasks.json içinde 15 MEB yuvası olmalı ({len(slots)})')
        for t in tasks:
            info = check_task(r, t, part)
            if t.get('variants'):
                check_variants(r, t)
            if info:
                infos.append(info)
    ids = [i['id'] for i in infos]
    for d in sorted({x for x in ids if ids.count(x) > 1}):
        r.e(d, 'yinelenen id')
    infos.sort(key=lambda i: i['id'])
    # tekrar: etkileşim imzası, soru metni, parsel (taze aşama), başlık, konu
    sigs, qs = {}, {}
    for i in infos:
        for s in i['sig']:
            if s in sigs and sigs[s] != i['id']:
                r.e(i['id'], f'etkileşim imzası {sigs[s]} ile aynı: {str(s)[:90]}')
            sigs.setdefault(s, i['id'])
        if i['question'] in qs:
            r.e(i['id'], f'soru metni {qs[i["question"]]} ile aynı')
        qs.setdefault(i['question'], i['id'])
    plot_users = {}
    for i in infos:
        for ps in set(i['plots']):
            plot_users.setdefault(ps, []).append(i)
    for ps, us in plot_users.items():
        if len(us) < 2:
            continue
        chain_ok = len({u['level'] for u in us}) == 1 and all(u['phase'] in CHAIN for u in us)
        if not chain_ok:
            r.e(us[1]['id'], f'parsel ölçüsü {us[0]["id"]} ile aynı (yalnız aynı seviyenin model→guided→guided_faded zinciri paylaşabilir): '
                             f'{dict(ps)}')
    titles = {}
    for i in infos:
        k = norm(i['title'])
        if k in titles:
            r.e(i['id'], f'başlık {titles[k]} ile aynı: {i["title"]}')
        titles.setdefault(k, i['id'])
    for a_i, a in enumerate(infos):
        for b in infos[a_i + 1:]:
            same_chain = a['level'] == b['level'] and a['phase'] in CHAIN and b['phase'] in CHAIN
            ta, tb = norm(a['topic']), norm(b['topic'])
            if a['part'] != b['part']:
                if ta == tb or jacc(a['topic'], b['topic']) >= 0.6:
                    r.e(b['id'], f'bölümler arası aynı/benzer konu: {a["id"]} "{a["topic"]}" ~ "{b["topic"]}"')
                if jacc(a['title'], b['title']) >= 0.6:
                    r.e(b['id'], f'bölümler arası benzer başlık: {a["id"]} "{a["title"]}" ~ "{b["title"]}"')
            elif ta == tb and not same_chain:
                r.e(b['id'], f'konu {a["id"]} ile aynı ("{a["topic"]}"); konu yalnız seviye içi model→guided zincirinde paylaşılır')
    # uzunluk ipucu (bölüm başına ve toplam)
    for part in sorted({i['part'] for i in infos}) + ['TOPLAM']:
        sub = infos if part == 'TOPLAM' else [i for i in infos if i['part'] == part]
        n, lo, sh = cue_rates(sub)
        if n and lo / n > LONGEST_MAX:
            r.e(f'uzunluk-{part}', f'doğru seçenek {lo}/{n} = %{lo / n * 100:.0f} tek başına en uzun (sınır %45)')
        if n and sh / n > LONGEST_MAX:
            r.e(f'uzunluk-{part}', f'doğru seçenek {sh}/{n} = %{sh / n * 100:.0f} tek başına en kısa (sınır %45)')
    if partial:
        return r, infos
    present = {p for p in map(part_of, paths) if p} or {'A', 'B', 'C', 'D'}
    for lvl, (kind, first, count, comps, lpart) in LEVELS.items():
        if lpart not in present:
            continue
        li = [i for i in infos if i['level'] == lvl]
        if len(li) != count:
            r.e(f'L{lvl}', f'görev sayısı {len(li)} ≠ {count}')
            continue
        combos = {tuple(sorted(i['types'] - {'adimli'})) for i in li}
        got = set().union(*(i['components'] for i in li))
        if kind == 'tam':
            if len(combos) < 3:
                r.e(f'L{lvl}', 'en az 3 farklı etkileşim bileşimi')
            opened = {c for c, v in COMP_OPEN.items() if v == lvl}
            if not opened <= got:
                r.e(f'L{lvl}', f'bu seviyede açılan bileşen kullanılmadı: {sorted(opened - got)}')
            ocodes = {c for c, v in ERRORS.items() if v == lvl}
            used = set().union(*(i['codes'] for i in li))
            if not ocodes <= used:
                r.e(f'L{lvl}', f'bu seviyede açılan hata kodu kullanılmadı: {sorted(ocodes - used)}')
        if kind in ('vaka', 'sinav') and got != comps:
            r.e(f'L{lvl}', f'bileşen kapsamı eksik/fazla: eksik {sorted(comps - got)}, fazla {sorted(got - comps)}')
        if kind == 'sinav':
            if sum(1 for i in li if 'yazma' in i['types']) < 2:
                r.e(f'L{lvl}', 'sınavda ≥2 yazma')
            if len(combos) < 4:
                r.e(f'L{lvl}', 'sınavda ≥4 farklı etkileşim bileşimi')
        if kind == 'onarim':
            used = set().union(*(i['codes'] for i in li))
            if len(used) < 8:
                r.e(f'L{lvl}', f'onarım seviyesi en az 8 farklı hata kodunu çalıştırmalı ({len(used)})')
    if present >= {'A', 'B', 'C'}:
        allc = set().union(*(i['components'] for i in infos)) if infos else set()
        if allc != ALL_COMPS:
            r.e('KAPSAM', f'bileşen hiç kullanılmadı: {sorted(ALL_COMPS - allc)}')
        fresh_c = set().union(*(i['components'] for i in infos if i['phase'] in ('independent', 'transfer', 'case')))
        if ALL_COMPS - fresh_c:
            r.e('KAPSAM', f'bağımsız/transfer/vaka görevinde ölçülmeyen bileşen: {sorted(ALL_COMPS - fresh_c)}')
        used = set().union(*(i['codes'] for i in infos))
        if set(ERRORS) - used:
            r.e('KAPSAM', f'hiç kullanılmayan hata kodu: {sorted(set(ERRORS) - used)}')
    return r, infos


def selftest():
    L = {'shape': 'L', 'w': 8, 'h': 6, 'nw': 3, 'nh': 2}
    assert plot_area(L) == 42 and sorted(sum(a * b for a, b in c) for c in valid_cuts(L)) == [42, 42]
    U = {'shape': 'U', 'w': 10, 'h': 6, 'nx': 3, 'nw': 4, 'nh': 3}
    assert plot_area(U) == 48 and all(sum(a * b for a, b in c) == 48 for c in valid_cuts(U))
    assert conv(3, 'm2', 'dm2') == 300 and conv(5, 'km2', 'm2') == 5000000 and conv(700, 'mm2', 'cm2') == 7
    assert tri(6, 5) == 15 and cdiv(41, 4) == 11
    want = {'G_RECT_ROWS': 'her_zaman', 'G_ONE_SIDE_DOUBLE': 'her_zaman', 'G_BOTH_DOUBLE': 'hicbir_zaman', 'G_ADD_ONE': 'bazen',
            'G_AREA_GT_SIDES': 'bazen', 'G_CUT_SAME': 'her_zaman', 'G_PARA_RECT': 'her_zaman', 'G_PARA_SIDES': 'bazen',
            'G_TRI_HALF': 'her_zaman', 'G_TRI_SAME_BH': 'her_zaman', 'G_TRI_SIDES': 'bazen', 'G_TRI_HALF_HEIGHT': 'her_zaman',
            'G_UNIT_100': 'her_zaman', 'G_UNIT_10': 'hicbir_zaman', 'G_HOLE_SUB': 'her_zaman'}
    for c, v in want.items():
        assert verdict(c) == v, (c, verdict(c), v)
    assert set(want) == set(CLAIMS)
    print(f'selftest: OK ({len(want)} genelleme, L/U kesim, birim, üçgen)')


def main(argv):
    if '--selftest' in argv:
        selftest()
        return 0
    partial = '--partial' in argv
    paths = [a for a in argv if not a.startswith('--')]
    if not paths:
        paths = [str(p) for p in sorted(Path(__file__).parent.glob('part-*.json'))]
    r, infos = validate(paths, partial)
    for e in r.errors:
        print('HATA', e)
    for w in r.warnings:
        print('UYARI', w)
    n, lo, sh = cue_rates(infos)
    pct = (lambda k: f'%{k / n * 100:.0f}' if n else '—')
    print(f'{len(infos)} görev · {len(r.errors)} hata · {len(r.warnings)} uyarı · doğru=tek en uzun {lo}/{n} ({pct(lo)}) · '
          f'doğru=tek en kısa {sh}/{n} ({pct(sh)}) · dosyalar: {", ".join(Path(p).name for p in paths)}'
          + (' · --partial: seviye sayısı/kapsam/açılış/onarım denetlenmedi' if partial else ''))
    return 1 if r.errors else 0


if __name__ == '__main__':
    sys.stdout.reconfigure(encoding='utf-8')
    sys.exit(main(sys.argv[1:]))
