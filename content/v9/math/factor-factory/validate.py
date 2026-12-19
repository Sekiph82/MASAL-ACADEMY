"""Faktör Fabrikası görev denetleyicisi (SPEC.md §6).

Kullanım:
  python validate.py part-A.json                 # tek bölüm
  python validate.py part-A.json part-B.json part-C.json   # birlikte (havuz, imza tekrarı)
  python validate.py --selftest                  # matematik kütüphanesi kendi testleri

Bütün matematik cevapları burada hesaplanır; elle yazılan cevap hesaplananla eşleşmezse hata.
Çıkış kodu: hata varsa 1. Uyarı da kabul ölçütünde 0 olmalı (SPEC §6.6).
"""
import json
import math
import re
import sys
from pathlib import Path

# ---------------------------------------------------------------- matematik

def divisors(n):
    if not isinstance(n, int) or n < 1:
        raise ValueError(f'divisors: n={n!r}')
    return [d for d in range(1, n + 1) if n % d == 0]


def pairs(n):
    return [[a, n // a] for a in divisors(n) if a * a <= n]


def nd(n):
    return len(divisors(n))


def is_factor(a, n):
    return isinstance(a, int) and a >= 1 and n % a == 0


def per(a, b):
    return 2 * (a + b)


def per_min(n):
    return min(per(a, b) for a, b in pairs(n))


def per_max(n):
    return max(per(a, b) for a, b in pairs(n))


def rem(n, k):
    return n % k


SAFE = {'divisors': divisors, 'pairs': pairs, 'nd': nd, 'is_factor': is_factor, 'per': per,
        'per_min': per_min, 'per_max': per_max, 'rem': rem, 'abs': abs, 'min': min, 'max': max,
        'len': len, 'sorted': sorted, 'all': all, 'any': any, 'range': range, 'sum': sum,
        'True': True, 'False': False}
NAME_RE = re.compile(r'[A-Za-z_][A-Za-z_0-9]*')
ALLOWED_NAMES = set(SAFE) | {'x', 'l', 'r', 'if', 'else', 'and', 'or', 'not', 'in', 'for'}


def ev(expr, **vars_):
    for name in NAME_RE.findall(re.sub(r"'[^']*'", '', expr)):
        if name not in ALLOWED_NAMES:
            raise ValueError(f'ifadede izinsiz ad: {name}')
    return eval(expr, {'__builtins__': {}, **SAFE}, dict(vars_))  # noqa: S307 (yalnız yazar içeriği)


# ---------------------------------------------------------------- varsayım kütüphanesi

def _all_n(lo, hi, f):
    return [f(n) for n in range(lo, hi + 1)]


def _pairs_mn(lo, hi, f):
    return [f(m, n) for n in range(lo, hi + 1) for m in range(lo, n)]


def _triples(lo, hi, f):
    out = []
    for n in range(lo, hi + 1):
        ds = divisors(n)
        for i, a in enumerate(ds):
            for b in ds[i + 1:]:
                out.append(f(a, b, n))
    return out


CLAIMS = {
    'C_ONE': ('1, her doğal sayının (sıfır hariç) çarpanıdır.', lambda lo, hi: _all_n(lo, hi, lambda n: is_factor(1, n))),
    'C_SELF': ('Sıfır hariç her doğal sayı kendisinin çarpanıdır.', lambda lo, hi: _all_n(lo, hi, lambda n: is_factor(n, n))),
    'C_MAX_SELF': ('Bir sayının en büyük çarpanı kendisidir.', lambda lo, hi: _all_n(lo, hi, lambda n: max(divisors(n)) == n)),
    'C_MIN_ONE': ('Bir sayının en küçük çarpanı 1\'dir.', lambda lo, hi: _all_n(lo, hi, lambda n: min(divisors(n)) == 1)),
    'C_PAIR': ('a × b = n ise a ve b, n\'nin çarpanıdır.',
               lambda lo, hi: [is_factor(a, a * b) and is_factor(b, a * b) for a in range(1, hi + 1) for b in range(1, hi + 1) if lo <= a * b <= hi]),
    'C_DIV_EQ': ('Bir sayıyı kalansız bölen her sayı o sayının çarpanıdır.',
                 lambda lo, hi: [(n % k == 0) == is_factor(k, n) for n in range(lo, hi + 1) for k in range(1, n + 1)]),
    'C_PRODUCT2': ('Her doğal sayı iki doğal sayının çarpımı olarak yazılabilir.', lambda lo, hi: _all_n(lo, hi, lambda n: len(pairs(n)) >= 1)),
    'C_FINITE': ('Bir sayının çarpanları o sayıdan büyük olamaz; bu yüzden çarpanların sayısı sınırlıdır.',
                 lambda lo, hi: _all_n(lo, hi, lambda n: all(d <= n for d in divisors(n)))),
    'C_EVEN_2': ('Her çift sayının çarpanları arasında 2 vardır.', lambda lo, hi: [is_factor(2, n) for n in range(lo, hi + 1) if n % 2 == 0]),
    'C_ODD_NO_EVEN': ('Tek sayıların çift çarpanı yoktur.', lambda lo, hi: [all(d % 2 for d in divisors(n)) for n in range(lo, hi + 1) if n % 2]),
    'C_FACTOR_OF_FACTOR': ('a, b\'nin çarpanı ve b, n\'nin çarpanıysa a da n\'nin çarpanıdır.',
                           lambda lo, hi: [is_factor(a, n) for n in range(lo, hi + 1) for b in divisors(n) for a in divisors(b)]),
    'C_MULTIPLE_FACTOR': ('n, a\'nın katıysa a, n\'nin çarpanıdır.',
                          lambda lo, hi: [is_factor(a, n) for a in range(1, hi + 1) for n in range(a, hi + 1, a) if n >= lo]),
    'C_HALF_GAP': ('Bir sayının yarısı ile kendisi arasında başka çarpanı yoktur.',
                   lambda lo, hi: _all_n(lo, hi, lambda n: not any(n / 2 < d < n for d in divisors(n)))),
    'C_SMALL_PARTNER': ('Her çarpan çiftinde küçük sayının kendisiyle çarpımı n\'yi geçmez.',
                        lambda lo, hi: [min(a, n // a) ** 2 <= n for n in range(lo, hi + 1) for a in divisors(n)]),
    'C_DOUBLE_MORE': ('2 × n\'nin çarpan sayısı n\'nin çarpan sayısından fazladır.', lambda lo, hi: _all_n(lo, hi, lambda n: nd(2 * n) > nd(n))),
    'C_ODD_COUNT_SQUARE': ('Çarpan sayısı tek olan her sayı bir sayının kendisiyle çarpımıdır (a × a).',
                           lambda lo, hi: [math.isqrt(n) ** 2 == n for n in range(lo, hi + 1) if nd(n) % 2]),
    'C_BIGGER_MORE': ('Büyük sayının çarpanı daha çoktur.', lambda lo, hi: _pairs_mn(lo, hi, lambda m, n: nd(n) > nd(m))),
    'C_AT_LEAST_2': ('Her doğal sayının en az iki çarpanı vardır.', lambda lo, hi: _all_n(lo, hi, lambda n: nd(n) >= 2)),
    'C_EVEN_COUNT': ('Her sayının çarpan sayısı çifttir.', lambda lo, hi: _all_n(lo, hi, lambda n: nd(n) % 2 == 0)),
    'C_EVEN_MORE': ('Bir çift sayının çarpan sayısı, ondan küçük her tek sayının çarpan sayısından fazladır.',
                    lambda lo, hi: [all(nd(n) > nd(m) for m in range(1, n, 2)) for n in range(lo, hi + 1) if n % 2 == 0]),
    'C_HALF_IS_MAX': ('Bir sayının kendisi hariç en büyük çarpanı o sayının yarısıdır.',
                      lambda lo, hi: [max(d for d in divisors(n) if d < n) * 2 == n for n in range(max(lo, 2), hi + 1)]),
    'C_SUM_FACTOR': ('a ve b, n\'nin çarpanıysa a + b de n\'nin çarpanıdır.', lambda lo, hi: _triples(lo, hi, lambda a, b, n: is_factor(a + b, n))),
    'C_PRODUCT_FACTOR': ('a ve b, n\'nin çarpanıysa a × b de n\'nin çarpanıdır.', lambda lo, hi: _triples(lo, hi, lambda a, b, n: is_factor(a * b, n))),
    'C_DOUBLE_DOUBLE': ('Bir sayıyı 2 ile çarparsak çarpan sayısı da 2 katına çıkar.', lambda lo, hi: _all_n(lo, hi, lambda n: nd(2 * n) == 2 * nd(n))),
    'C_ODD_ODD_COUNT': ('Tek sayıların çarpan sayısı tektir.', lambda lo, hi: [nd(n) % 2 == 1 for n in range(lo, hi + 1) if n % 2]),
    'C_ZERO_FACTOR': ('0, her doğal sayının (sıfır hariç) çarpanıdır.', lambda lo, hi: _all_n(lo, hi, lambda n: False)),
    'C_BIGGER_FACTOR': ('Bir sayının kendisinden büyük bir çarpanı olabilir.', lambda lo, hi: _all_n(lo, hi, lambda n: any(d > n for d in divisors(n)))),
    'C_EVEN_ODD_ONLY': ('Bir çift sayının bütün çarpanları çifttir.', lambda lo, hi: [all(d % 2 == 0 for d in divisors(n)) for n in range(lo, hi + 1) if n % 2 == 0]),
}

# Tek sayı (n) üzerinde sınanabilen varsayımlar: karşı örnek/destek seçimi için
CLAIM_AT = {
    'C_AT_LEAST_2': lambda n: nd(n) >= 2,
    'C_EVEN_COUNT': lambda n: nd(n) % 2 == 0,
    'C_HALF_IS_MAX': lambda n: n >= 2 and max(d for d in divisors(n) if d < n) * 2 == n,
    'C_DOUBLE_DOUBLE': lambda n: nd(2 * n) == 2 * nd(n),
    'C_ODD_ODD_COUNT': lambda n: n % 2 == 1 and nd(n) % 2 == 1,
    'C_EVEN_MORE': lambda n: n % 2 == 0 and all(nd(n) > nd(m) for m in range(1, n, 2)),
    'C_EVEN_2': lambda n: n % 2 == 0 and is_factor(2, n),
    'C_ODD_NO_EVEN': lambda n: n % 2 == 1 and all(d % 2 for d in divisors(n)),
    'C_ODD_COUNT_SQUARE': lambda n: nd(n) % 2 == 1 and math.isqrt(n) ** 2 == n,
    'C_DOUBLE_MORE': lambda n: nd(2 * n) > nd(n),
    'C_MAX_SELF': lambda n: max(divisors(n)) == n,
    'C_ONE': lambda n: is_factor(1, n),
    'C_SELF': lambda n: is_factor(n, n),
    'C_MIN_ONE': lambda n: min(divisors(n)) == 1,
    'C_PRODUCT2': lambda n: len(pairs(n)) >= 1,
    'C_HALF_GAP': lambda n: not any(n / 2 < d < n for d in divisors(n)),
    'C_EVEN_ODD_ONLY': lambda n: n % 2 == 0 and all(d % 2 == 0 for d in divisors(n)),
}


def verdict(claim, lo=1, hi=100):
    vals = CLAIMS[claim][1](lo, hi)
    if not vals:
        raise ValueError(f'{claim}: alan boş')
    if all(vals):
        return 'her_zaman'
    if not any(vals):
        return 'hicbir_zaman'
    return 'bazen'


# ---------------------------------------------------------------- şartname sabitleri
PHASES_FULL = ['model', 'guided', 'guided_faded', 'diagnostic', 'independent', 'transfer']
LEVELS = {  # level: (tür, ilk id, görev sayısı, izinli bileşenler, bölüm)
    1: ('tam', 1, 6, 'bc', 'A'), 2: ('tam', 7, 6, 'abc', 'A'), 3: ('tam', 13, 6, 'bce', 'A'), 4: ('tam', 19, 6, 'bçe', 'A'),
    5: ('vaka', 25, 5, 'abcçe', 'A'),
    6: ('tam', 30, 6, 'ab', 'B'), 7: ('tam', 36, 6, 'abce', 'B'), 8: ('tam', 42, 6, 'çe', 'B'), 9: ('birlesik', 48, 6, 'bçe', 'B'),
    10: ('tam', 54, 6, 'cd', 'B'),
    11: ('tam', 60, 6, 'de', 'C'), 12: ('tam', 66, 6, 'abce', 'C'), 13: ('tam', 72, 6, 'cf', 'C'),
    14: ('vaka', 78, 5, 'abcçdef', 'C'), 15: ('onarim', 83, 6, 'abcçdef', 'C'), 16: ('sinav', 89, 12, 'abcçdef', 'C'),
}
COMP_OPEN = {'b': 1, 'c': 1, 'a': 2, 'e': 3, 'ç': 4, 'd': 10, 'f': 13}
TEACHING = {l for l, v in LEVELS.items() if v[0] in ('tam', 'birlesik', 'onarim')}
ERRORS = {'E_ROW_COL': 1, 'E_REMAINDER': 2, 'E_FACTOR_MULTIPLE': 2, 'E_NOT_FACTOR': 2, 'E_MISSING_PAIR': 3, 'E_STOP_EARLY': 3,
          'E_ONE_SELF': 3, 'E_DOUBLE_ROOT': 3, 'E_INVERSE': 4, 'E_ONE_EXAMPLE': 6, 'E_SOMETIMES': 6, 'E_BIGGER_MORE': 6,
          'E_COUNTEREX': 7, 'E_PROPOSITION': 8, 'E_SYMBOL': 8, 'E_PERIMETER': 10, 'E_CONSTRAINT': 11, 'E_ODD_COUNT': 12,
          'E_METHOD_SCOPE': 13}
MECHANICS = {'palet_presi', 'kalan_bandi', 'carpan_defteri', 'ters_siparis', 'varsayim_panosu', 'karsi_ornek', 'onerme_plakasi',
             'kat_koprusu', 'cevre_tezgahi', 'siparis_planlayici', 'tek_raf', 'yontem_masasi', 'ariza_masasi', 'sinav_sayfasi'}
CONTEXTS = {'fabrika', 'okul bahçesi', 'sınıf düzeni', 'fidan dikimi', 'fotoğraf albümü', 'kitaplık', 'karo döşeme', 'takım kurma',
            'koro dizilişi', 'otopark', 'kütüphane', 'bahçe', 'spor salonu', 'pazar tezgâhı', 'sergi', 'matematik'}
HELP = {'model': 'full', 'guided': 'full', 'guided_faded': 'on_request', 'diagnostic': 'on_request', 'repair': 'on_request',
        'independent': 'none', 'transfer': 'none', 'case': 'none', 'exam': 'none'}
FRESH_PHASES = {'independent', 'transfer', 'case', 'exam'}
POOLS = {'A': {18, 20, 28, 30, 40, 42, 45, 50, 52, 54, 66, 70, 75, 76},
         'B': {26, 32, 44, 56, 63, 64, 78, 80, 81, 88, 98, 99},
         'C': {34, 38, 46, 49, 51, 57, 58, 65, 68, 69, 77, 84, 85, 90, 91, 92, 95, 96, 100, 105, 108, 110, 112, 120, 126, 132, 135, 144}}
ALL_POOL = set().union(*POOLS.values())
BANNED = [r'\basal', r'\bEBOB\b', r'\bEKOK\b', r'ortak bölen', r'ortak kat', r'bölünebilme', r'rakamları(nın)? toplamı', r'çarpan ağacı',
          r'\bkesir', r'sadeleştir', r'\büslü', r'kare sayı', r'\bjeton', r'\bsaniye', r'\bsüre\b', r'hızlı ol', r'\bacele',
          r'katlarını (yaz|listele|sırala)', r'ilk \d+ katı']
FACTORY_WORDS = [r'\bfabrika', r'\bpalet', r'\bpres', r'\bbant', r'Usta Nehir', r'\bPırıl', r'\bTork']
PRIVACY = 'Yazın yalnız bu cihazda kalır.'
H_TYPES = {'palet', 'kalan', 'liste', 'sayi', 'siniflama', 'eslestirme', 'varsayim', 'onerme', 'cevre', 'plan', 'sayim', 'tanilama'}
ALL_TYPES = H_TYPES | {'secim', 'coklu_secim', 'siralama', 'yazma', 'adimli'}
LONGEST_MAX = 0.45  # tek doğrulu seçimde doğru seçenek "tek başına en uzun" oranı üst sınırı (koordinatör QA kuralı)


class Report:
    def __init__(self):
        self.errors, self.warnings = [], []

    def e(self, tid, msg):
        self.errors.append(f'[{tid}] {msg}')

    def w(self, tid, msg):
        self.warnings.append(f'[{tid}] {msg}')


def walk(inter):
    """Etkileşim ağacındaki her düğüm (adimli içi dahil)."""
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
                for t in v:
                    if isinstance(t, dict) and isinstance(t.get('error'), str):
                        out.add(t['error'])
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
            if k in ('text', 'label', 'prompt', 'example', 'work', 'sentence') and isinstance(v, str):
                out.append(v)
            else:
                texts_in(v, out)
    elif isinstance(x, list):
        for v in x:
            texts_in(v, out)
    return out


def classify_list(n, lst):
    """Hatalı çarpan listesinin türü (SPEC §6.5)."""
    true = divisors(n)
    if any(not is_factor(v, n) for v in lst):
        return 'E_NOT_FACTOR'
    if len(lst) != len(set(lst)):
        return 'E_DOUBLE_ROOT'
    missing = sorted(set(true) - set(lst))
    if not missing:
        return None
    if 1 in missing or n in missing:
        return 'E_ONE_SELF'
    smalls = sorted({min(m, n // m) for m in missing})
    present_smalls = {min(v, n // v) for v in lst}
    if all(s > max(present_smalls) for s in smalls) and all(s in missing and n // s in missing for s in smalls):
        return 'E_STOP_EARLY'
    return 'E_MISSING_PAIR'


def check_node(r, tid, node, ctx):
    t = node.get('type')
    if t not in ALL_TYPES:
        r.e(tid, f'bilinmeyen etkileşim türü {t!r}')
        return
    if ctx['in_steps'] and not node.get('label'):
        r.e(tid, f'adimli adımında label yok ({t})')
    if t in H_TYPES:
        ctx['computed'] += 1
    try:
        if t == 'palet':
            n, mode, ans = node['n'], node['mode'], node['answer']
            ctx['sig'].append(('palet', n, mode, node.get('rows')))
            ps = pairs(n)
            if mode == 'all':
                if sorted(map(list, ans)) != ps:
                    r.e(tid, f'palet all: cevap {ans} ≠ hesap {ps}')
            elif mode == 'one':
                if len(ans) != 1 or ans[0][0] * ans[0][1] != n:
                    r.e(tid, f'palet one: {ans} n={n} için geçersiz')
            elif mode == 'rows':
                rows = node['rows']
                if not is_factor(rows, n) or ans != [[rows, n // rows]]:
                    r.e(tid, f'palet rows: rows={rows} n={n} cevap {ans}')
            else:
                r.e(tid, f'palet mode {mode!r}')
        elif t == 'kalan':
            n, tries, ans = node['n'], node['tries'], node['answer']
            ctx['sig'].append(('kalan', n, tuple(tries)))
            want = sorted(k for k in tries if n % k == 0)
            if sorted(ans) != want:
                r.e(tid, f'kalan: cevap {ans} ≠ hesap {want}')
            if len(tries) < 3 or all(n % k == 0 for k in tries) or not want:
                r.e(tid, 'kalan: en az 3 deneme, en az bir kalanlı ve bir kalansız')
        elif t == 'liste':
            n, ans = node['n'], node['answer']
            ctx['sig'].append(('liste', n))
            if sorted(ans) != divisors(n):
                r.e(tid, f'liste: cevap {ans} ≠ hesap {divisors(n)}')
        elif t == 'sayi':
            val = ev(node['expr'])
            if val != node['answer']:
                r.e(tid, f'sayi: expr {node["expr"]} = {val} ≠ answer {node["answer"]}')
            ctx['sig'].append(('sayi', node['expr']))
            for tr in node.get('traps', []):
                if tr['value'] == node['answer']:
                    r.e(tid, f'sayi: tuzak doğru cevapla aynı ({tr["value"]})')
                if 'expr' in tr and ev(tr['expr']) != tr['value']:
                    r.e(tid, f'sayi: tuzak expr {tr["expr"]} = {ev(tr["expr"])} ≠ {tr["value"]}')
        elif t in ('secim', 'coklu_secim'):
            opts = node['options']
            if len(opts) < 3:
                r.e(tid, f'{t}: en az 3 seçenek')
            oids = [o.get('id') for o in opts]
            if None in oids or len(set(oids)) != len(oids):
                r.e(tid, f'{t}: seçenek kimliği (id) eksik ya da tekrar')
            nc = sum(1 for o in opts if o.get('correct'))
            if t == 'secim' and nc != 1:
                r.e(tid, f'secim: tam 1 doğru seçenek olmalı ({nc})')
            if t == 'coklu_secim' and nc < 2:
                r.e(tid, 'coklu_secim: en az 2 doğru seçenek')
            if t == 'secim' and nc == 1:
                lens = [len(o.get('text', '')) for o in opts]
                ci = next(i for i, o in enumerate(opts) if o.get('correct'))
                ctx['choices'].append(lens[ci] == max(lens) and lens.count(max(lens)) == 1)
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
                    if bool(ev(o['expr'])) != bool(o.get('correct')):
                        r.e(tid, f'{t}: seçenek "{o["text"]}" expr={o["expr"]} → {bool(ev(o["expr"]))}, correct={bool(o.get("correct"))}')
            if has_expr:
                ctx['computed'] += 1
            if node.get('role') == 'gerekce':
                ctx['gerekce'] += 1
            ctx['sig'].append((t, tuple(o['text'] for o in opts)))
        elif t == 'siniflama':
            bins = {b['id'] for b in node['bins']}
            rule = node['rule']
            if len(node['items']) < 4:
                r.e(tid, 'siniflama: en az 4 öğe')
            for it in node['items']:
                if it['bin'] not in bins:
                    r.e(tid, f'siniflama: bilinmeyen bin {it["bin"]}')
                got = verdict(it['claim']) if rule == 'claim' else ev(rule, x=it['value'])
                if got != it['bin']:
                    r.e(tid, f'siniflama: "{it["text"]}" bin={it["bin"]} ama hesap {got}')
            if len({it['bin'] for it in node['items']}) < 2:
                r.e(tid, 'siniflama: öğeler en az iki kutuya düşmeli')
            ctx['sig'].append(('siniflama', tuple(it['text'] for it in node['items'])))
        elif t == 'eslestirme':
            L, R, ans, rule = node['left'], node['right'], node['answer'], node['rule']
            want = sorted([i, j] for i, lv in enumerate(L) for j, rv in enumerate(R) if ev(rule, l=lv['value'], r=rv['value']))
            if sorted(map(list, ans)) != want:
                r.e(tid, f'eslestirme: cevap {ans} ≠ hesap {want}')
            if len({i for i, _ in want}) != len(L) or len(want) != len(L):
                r.e(tid, 'eslestirme: her sol öğe tam bir eşleşmeli')
            ctx['sig'].append(('eslestirme', tuple(x['text'] for x in L)))
        elif t == 'varsayim':
            c = node['claim']
            lo, hi = node.get('domain', [1, 100])
            got = verdict(c, lo, hi)
            if got != node['verdict']:
                r.e(tid, f'varsayim {c}: verdict {node["verdict"]} ama hesap {got} ({lo}–{hi})')
            pk = node.get('pick')
            if pk:
                f = CLAIM_AT.get(c)
                if not f:
                    r.e(tid, f'varsayim {c}: tek sayıyla sınanamaz, pick kullanılamaz')
                else:
                    want = sorted(v for v in pk['from'] if (f(v) if pk['want'] == 'support' else not f(v)))
                    if sorted(pk['answer']) != want:
                        r.e(tid, f'varsayim {c} pick({pk["want"]}): cevap {pk["answer"]} ≠ hesap {want}')
                    if not want or len(want) == len(pk['from']):
                        r.e(tid, f'varsayim {c} pick: seçilecek ve seçilmeyecek sayı olmalı')
            ctx['sig'].append(('varsayim', c, tuple((pk or {}).get('from', []))))
        elif t == 'onerme':
            c = node['claim']
            if verdict(c) != 'her_zaman':
                r.e(tid, f'onerme {c}: önerme her zaman doğru değil ({verdict(c)})')
            chips = {ch['id']: ch['text'] for ch in node['chips']}
            for d in node.get('decoys', []):
                chips[d['id']] = d['text']
                if d['id'] in node['answer']:
                    r.e(tid, f'onerme: tuzak çip cevapta ({d["id"]})')
                if not d.get('error'):
                    r.e(tid, 'onerme: tuzak çipte error yok')
            if any(a not in chips for a in node['answer']):
                r.e(tid, 'onerme: cevapta bilinmeyen çip')
            else:
                s = ' '.join(chips[a] for a in node['answer'])
                if s != node['sentence']:
                    r.e(tid, f'onerme: dizgi "{s}" ≠ sentence "{node["sentence"]}"')
            if len(node.get('decoys', [])) < 2:
                r.e(tid, 'onerme: en az 2 tuzak çip')
            ctx['sig'].append(('onerme', c, node['sentence']))
        elif t == 'cevre':
            n, ask, ans = node['n'], node['ask'], node['answer']
            ps = pairs(n)
            best = per_min(n) if ask == 'min' else per_max(n)
            ok_pairs = [p for p in ps if per(*p) == best]
            if ans['perimeter'] != best or sorted(ans['pair']) not in ok_pairs:
                r.e(tid, f'cevre {ask}: cevap {ans} ≠ hesap {ok_pairs} {best}')
            ctx['sig'].append(('cevre', n, ask))
        elif t == 'plan':
            n = node['n']
            want = [x for x in divisors(n) if ev(node['when'], x=x)]
            got = node['answer']
            if node['ask'] == 'all' and sorted(got) != want:
                r.e(tid, f'plan all: cevap {got} ≠ hesap {want}')
            if node['ask'] == 'count' and got != len(want):
                r.e(tid, f'plan count: cevap {got} ≠ hesap {len(want)}')
            if not want or len(want) == nd(n):
                r.e(tid, 'plan: koşul bazı çarpanları elemeli ve en az birini bırakmalı')
            ctx['sig'].append(('plan', n, node['when']))
        elif t == 'sayim':
            if node['answer'] != nd(node['n']):
                r.e(tid, f'sayim: cevap {node["answer"]} ≠ hesap {nd(node["n"])}')
            ctx['sig'].append(('sayim', node['n']))
        elif t == 'tanilama':
            sols = node['solutions']
            if sorted(s['by'] for s in sols) != ['Pırıl', 'Tork']:
                r.e(tid, 'tanilama: çözümler Pırıl ve Tork')
            wrongs = []
            for s in sols:
                if 'list' in s:
                    cls = classify_list(node['n'], s['list'])
                    if cls:
                        wrongs.append((s['by'], cls))
                elif 'pairs' in s:
                    ps = sorted(sorted(p) for p in s['pairs'])
                    if any(a * b != node['n'] for a, b in ps):
                        wrongs.append((s['by'], 'E_NOT_FACTOR'))
                    elif len(ps) != len({tuple(p) for p in ps}):
                        wrongs.append((s['by'], 'E_ROW_COL'))
                    elif ps != pairs(node['n']):
                        flat = sorted({v for p in ps for v in p})
                        wrongs.append((s['by'], classify_list(node['n'], flat) or 'E_MISSING_PAIR'))
                elif 'value' in s:
                    if s['value'] != ev(node['expr']):
                        wrongs.append((s['by'], node['error']))
                else:
                    r.e(tid, 'tanilama: çözümde list/pairs/value yok')
                if not s.get('work'):
                    r.e(tid, 'tanilama: çözümde work (görünen çalışma) yok')
            if len(wrongs) != 1:
                r.e(tid, f'tanilama: tam bir hatalı çözüm olmalı, hesap {wrongs}')
            elif wrongs[0][0] != node['wrong'] or wrongs[0][1] != node['error']:
                r.e(tid, f'tanilama: hatalı {node["wrong"]}/{node["error"]} ama hesap {wrongs[0]}')
            ctx['sig'].append(('tanilama', node.get('n'), node.get('expr'), tuple(map(str, (s.get('list') or s.get('pairs') or s.get('value') for s in sols)))))
        elif t == 'siralama':
            if sorted(node['answer']) != list(range(len(node['items']))):
                r.e(tid, 'siralama: answer bir sıra (0..n-1) olmalı')
        elif t == 'yazma':
            ctx['yazma'] += 1
            if node.get('role') == 'gerekce':
                ctx['gerekce'] += 1
            if not node.get('prompt') or not node.get('example'):
                r.e(tid, 'yazma: prompt ve example zorunlu')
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
    except (KeyError, TypeError, ValueError, ZeroDivisionError, SyntaxError, NameError, StopIteration) as ex:
        r.e(tid, f'{t}: alan/ifade hatası {type(ex).__name__}: {ex}')


REQUIRED = ('id', 'level', 'phase', 'outcomes', 'components', 'skill', 'context', 'numbers', 'mechanic', 'question', 'steps',
            'interaction', 'solution', 'rubric', 'hints', 'feedback', 'repair', 'help', 'source')


def check_task(r, t, part):
    tid = t.get('id', '?')
    if t.get('phase') == 'meb_slot':  # build.py yuvası: boş kalmalı
        if t.get('level') != 17 or t.get('source') != 'meb_pending' or t.get('question') is not None or not 101 <= int(tid) <= 115:
            r.e(tid, 'MEB yuvası boş olmalı (L17, 101–115, source meb_pending, question null)')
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
    if not re.fullmatch(r'\d{3}', tid) or not (0 <= int(tid) - first < count):
        r.e(tid, f'id seviye {lvl} aralığında değil ({first:03d}–{first + count - 1:03d})')
        return None
    idx = int(tid) - first
    if part and lpart != part:
        r.e(tid, f'seviye {lvl} bölüm {lpart}, dosya {part}')
    ph = t['phase']
    if ph not in HELP:
        r.e(tid, f'phase {ph!r}')
        return None
    if kind in ('tam', 'birlesik') and ph != PHASES_FULL[idx]:
        r.e(tid, f'phase {ph} ≠ {PHASES_FULL[idx]}')
    if (kind == 'vaka' and ph != 'case') or (kind == 'onarim' and ph != 'repair') or (kind == 'sinav' and ph != 'exam'):
        r.e(tid, f'phase {ph} seviye türü {kind} ile uyumsuz')
    if t['outcomes'] != ['MAT.6.1.1']:
        r.e(tid, 'outcomes yalnız ["MAT.6.1.1"]')
    if not t['components']:
        r.e(tid, 'components boş')
    for c in t['components']:
        m = re.fullmatch(r'MAT\.6\.1\.1\.([abcçdef])', c)
        if not m:
            r.e(tid, f'bileşen biçimi {c}')
            continue
        letter = m.group(1)
        if letter not in comps:
            r.e(tid, f'bileşen {letter} seviye {lvl}\'de izinli değil ({comps})')
        if COMP_OPEN[letter] > lvl:
            r.e(tid, f'bileşen {letter} L{COMP_OPEN[letter]}\'de açılır')
    if t['context'] not in CONTEXTS:
        r.e(tid, f'context {t["context"]!r} listede yok')
    if ph in ('transfer', 'exam') and t['context'] == 'fabrika':
        r.e(tid, f'{ph} görevi fabrika bağlamında olamaz')
    nums = t['numbers']
    if not nums or any(not isinstance(v, int) or not 1 <= v <= 150 for v in nums):
        r.e(tid, f'numbers 1–150 tam sayı olmalı: {nums}')
        return None
    main = nums[0]
    if ph in FRESH_PHASES:
        if main not in POOLS[lpart]:
            r.e(tid, f'{ph} ana sayısı {main} bölüm {lpart} havuzunda değil')
    elif main in ALL_POOL:
        r.e(tid, f'ana sayı {main} taze havuzda; {ph} görevi kullanamaz')
    if t['mechanic'] not in MECHANICS:
        r.e(tid, f'mechanic {t["mechanic"]!r}')
    if (ph == 'exam') != (t['mechanic'] == 'sinav_sayfasi'):
        r.e(tid, 'sinav_sayfasi yalnız sınavda ve sınavda yalnız o')
    cue = t.get('factoryCue')
    if ph == 'exam':
        if cue:
            r.e(tid, 'sınavda factoryCue yasak')
    elif not cue or len(cue) < 30:
        r.e(tid, 'factoryCue zorunlu (≥30 karakter)')
    if not 2 <= len(t['steps']) <= 6:
        r.e(tid, 'steps 2–6 madde')
    if len(t['question']) > 420:
        r.e(tid, f'question çok uzun ({len(t["question"])})')
    if len(t['solution']) > 500:
        r.e(tid, f'solution çok uzun ({len(t["solution"])})')
    if t['help'] != HELP[ph]:
        r.e(tid, f'help {t["help"]} ≠ {HELP[ph]}')
    if HELP[ph] == 'none':
        if t['hints']:
            r.e(tid, 'yardımsız aşamada hints boş olmalı')
    elif len(t['hints']) != 3:
        r.e(tid, 'hints tam 3 basamak')
    if t['source'] != 'original':
        r.e(tid, 'source "original"')

    inter = t['interaction']
    ctx = {'computed': 0, 'gerekce': 0, 'yazma': 0, 'in_steps': False, 'sig': [], 'choices': []}
    check_node(r, tid, inter, ctx)
    if ctx['computed'] == 0:
        r.e(tid, 'hesaplanan öğe yok (SPEC §6.1)')
    if ph in FRESH_PHASES:
        if inter.get('type') != 'adimli':
            r.e(tid, f'{ph}: etkileşim adimli olmalı')
        if ctx['gerekce'] == 0:
            r.e(tid, f'{ph}: gerekçe adımı (role=gerekce) yok')
    if ctx['yazma']:
        if not 3 <= len(t['rubric']) <= 5:
            r.e(tid, 'yazma görevinde rubric 3–5 madde')
        if PRIVACY not in t['question']:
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
            r.e(tid, f'repair {c}→L{lv}: öğretim seviyesi ve ≤ L{lvl} olmalı')
        elif c in ERRORS and lv != ERRORS[c]:
            r.w(tid, f'repair {c}→L{lv} varsayılan L{ERRORS[c]} değil')
    if not codes and ph != 'model':
        r.e(tid, 'model dışı görevde en az bir hata kodu olmalı')

    student = [t['question'], cue or '', *t['steps'], *t['hints'], *t['feedback'].values(), *texts_in(inter)]
    blob = '\n'.join(student)
    for pat in BANNED:
        if re.search(pat, blob, re.IGNORECASE):
            r.e(tid, f'yasak ifade: {pat}')
    if ph in ('transfer', 'exam'):
        tb = '\n'.join([t['question'], *t['steps'], *texts_in(inter)])
        for pat in FACTORY_WORDS:
            if re.search(pat, tb, re.IGNORECASE):
                r.e(tid, f'{ph} metninde fabrika sözcüğü: {pat}')
    return {'id': tid, 'level': lvl, 'phase': ph, 'main': main, 'sig': ctx['sig'], 'codes': codes, 'part': lpart,
            'components': t['components'], 'types': {n.get('type') for n in walk(inter)}, 'choices': ctx['choices']}


def part_of(path):
    m = re.search(r'part-([ABC])', Path(path).name)
    return m.group(1) if m else None


def longest_rate(infos):
    flags = [f for i in infos for f in i['choices']]
    return (sum(flags) / len(flags) if flags else 0.0), sum(flags), len(flags)


def validate(paths):
    r = Report()
    infos = []
    for p in paths:
        data = json.loads(Path(p).read_text(encoding='utf-8'))
        part = part_of(p)
        tasks = data.get('tasks', [])
        slots = [t for t in tasks if t.get('phase') == 'meb_slot']
        if Path(p).name == 'tasks.json' and len(slots) != 15:
            r.e('L17', f'tasks.json içinde 15 MEB yuvası olmalı ({len(slots)})')
        for t in tasks:
            info = check_task(r, t, part)
            if info:
                infos.append(info)
    ids = [i['id'] for i in infos]
    for d in sorted({x for x in ids if ids.count(x) > 1}):
        r.e(d, 'yinelenen id')
    infos.sort(key=lambda i: i['id'])
    seen_main = {}
    for i in infos:
        if i['phase'] in FRESH_PHASES:
            if i['main'] in seen_main:
                r.e(i['id'], f'taze ana sayı {i["main"]} {seen_main[i["main"]]} görevinde de var')
            seen_main[i['main']] = i['id']
    sigs = {}
    for i in infos:
        for s in i['sig']:
            if s in sigs and sigs[s] != i['id']:
                r.e(i['id'], f'etkileşim imzası {sigs[s]} ile aynı: {s}')
            sigs.setdefault(s, i['id'])
    # doğru seçenek uzunluk ipucu (bölüm başına ve toplam)
    for part in sorted({i['part'] for i in infos}) + ['TOPLAM']:
        sub = infos if part == 'TOPLAM' else [i for i in infos if i['part'] == part]
        rate, k, n = longest_rate(sub)
        if n and rate > LONGEST_MAX:
            r.e(f'uzunluk-{part}', f'doğru seçenek {k}/{n} = %{rate * 100:.0f} tek başına en uzun (sınır %{LONGEST_MAX * 100:.0f})')
    present = {p for p in map(part_of, paths) if p} or {'A', 'B', 'C'}
    for lvl, (kind, first, count, comps, lpart) in LEVELS.items():
        if lpart not in present:
            continue
        li = [i for i in infos if i['level'] == lvl]
        if len(li) != count:
            r.e(f'L{lvl}', f'görev sayısı {len(li)} ≠ {count}')
            continue
        combos = {tuple(sorted(i['types'] - {'adimli'})) for i in li}
        if kind in ('tam', 'birlesik'):
            mains = [i['main'] for i in li]
            rest = mains[3:]
            if len(set(rest)) != len(rest) or set(rest) & set(mains[:3]):
                r.e(f'L{lvl}', f'ana sayılar tekrar ediyor (yalnız model→guided zinciri aynı olabilir): {mains}')
            if len(combos) < 3:
                r.e(f'L{lvl}', 'en az 3 farklı etkileşim bileşimi')
        got = {c[-1] for i in li for c in i['components']}
        if kind in ('vaka', 'sinav') and got != set(comps):
            r.e(f'L{lvl}', f'bileşen kapsamı {sorted(got)} ≠ {sorted(comps)}')
        if kind == 'tam':
            opened = {k for k, v in COMP_OPEN.items() if v == lvl}
            if not opened <= got:
                r.e(f'L{lvl}', f'bu seviyede açılan bileşen kullanılmadı: {opened - got}')
            opened_codes = {c for c, v in ERRORS.items() if v == lvl}
            used = set().union(*(i['codes'] for i in li))
            if not opened_codes <= used:
                r.e(f'L{lvl}', f'bu seviyede açılan hata kodu kullanılmadı: {opened_codes - used}')
        if kind == 'sinav':
            yz = sum(1 for i in li if 'yazma' in i['types'])
            if yz < 2:
                r.e(f'L{lvl}', f'sınavda ≥2 yazma ({yz})')
            if len(combos) < 4:
                r.e(f'L{lvl}', 'sınavda ≥4 farklı etkileşim bileşimi')
    return r, infos


def selftest():
    assert divisors(36) == [1, 2, 3, 4, 6, 9, 12, 18, 36]
    assert pairs(36) == [[1, 36], [2, 18], [3, 12], [4, 9], [6, 6]]
    assert per_min(36) == 24 and per_max(36) == 74
    assert nd(1) == 1 and nd(16) == 5
    want = {'C_ONE': 'her_zaman', 'C_SELF': 'her_zaman', 'C_MAX_SELF': 'her_zaman', 'C_MIN_ONE': 'her_zaman', 'C_PAIR': 'her_zaman',
            'C_DIV_EQ': 'her_zaman', 'C_PRODUCT2': 'her_zaman', 'C_FINITE': 'her_zaman', 'C_EVEN_2': 'her_zaman',
            'C_ODD_NO_EVEN': 'her_zaman', 'C_FACTOR_OF_FACTOR': 'her_zaman', 'C_MULTIPLE_FACTOR': 'her_zaman',
            'C_HALF_GAP': 'her_zaman', 'C_SMALL_PARTNER': 'her_zaman', 'C_DOUBLE_MORE': 'her_zaman',
            'C_ODD_COUNT_SQUARE': 'her_zaman', 'C_BIGGER_MORE': 'bazen', 'C_AT_LEAST_2': 'bazen', 'C_EVEN_COUNT': 'bazen',
            'C_EVEN_MORE': 'bazen', 'C_HALF_IS_MAX': 'bazen', 'C_SUM_FACTOR': 'bazen', 'C_PRODUCT_FACTOR': 'bazen',
            'C_DOUBLE_DOUBLE': 'bazen', 'C_ODD_ODD_COUNT': 'bazen', 'C_ZERO_FACTOR': 'hicbir_zaman',
            'C_BIGGER_FACTOR': 'hicbir_zaman', 'C_EVEN_ODD_ONLY': 'hicbir_zaman'}
    for c, v in want.items():
        got = verdict(c)
        assert got == v, (c, got, v)
    assert set(want) == set(CLAIMS)
    assert classify_list(36, [1, 2, 3, 4, 6, 9, 12, 18, 36]) is None
    assert classify_list(36, [1, 2, 3, 12, 18, 36]) == 'E_STOP_EARLY'
    assert classify_list(36, [1, 2, 3, 4, 6, 12, 18, 36]) == 'E_MISSING_PAIR'
    assert classify_list(36, [2, 3, 4, 6, 9, 12, 18]) == 'E_ONE_SELF'
    assert classify_list(36, [1, 2, 3, 4, 6, 6, 9, 12, 18, 36]) == 'E_DOUBLE_ROOT'
    assert classify_list(36, [1, 2, 3, 4, 5, 6, 9, 12, 18, 36]) == 'E_NOT_FACTOR'
    print(f'selftest: OK ({len(want)} varsayım, liste sınıflayıcı 6 durum)')


def main(argv):
    if '--selftest' in argv:
        selftest()
        return 0
    paths = [a for a in argv if not a.startswith('--')]
    if not paths:
        paths = [str(p) for p in sorted(Path(__file__).parent.glob('part-*.json'))]
    r, infos = validate(paths)
    for e in r.errors:
        print('HATA', e)
    for w in r.warnings:
        print('UYARI', w)
    rate, k, n = longest_rate(infos)
    print(f'{len(infos)} görev · {len(r.errors)} hata · {len(r.warnings)} uyarı · doğru=en uzun {k}/{n} (%{rate * 100:.0f}) · '
          f'dosyalar: {", ".join(Path(p).name for p in paths)}')
    return 1 if r.errors else 0


if __name__ == '__main__':
    sys.stdout.reconfigure(encoding='utf-8')
    sys.exit(main(sys.argv[1:]))
