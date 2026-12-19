"""Kelime Dedektifi görev dosyalarını SPEC.md'ye göre denetler.

Kullanım: python validate.py part-A.json [part-B.json ...]   (ya da tasks.json)
         python validate.py --partial taslak.json   (yazım sırasında: seviye toplam denetimleri atlanır)
Çıkış kodu 0 = hata yok. Bölüm kabulü yalnız --partial OLMADAN 0 hatayla.
"""
import json
import re
import sys

O5, O20 = 'T.O.6.5', 'T.O.6.20'
LEVELS = {  # L: (kodlar, tür, görev sayısı, bölüm, tema)
    1: ([O5], 'full', 6, 'A', 1), 2: ([O5], 'full', 6, 'A', 1), 3: ([O5], 'full', 6, 'A', 1),
    4: (None, 'case', 5, 'A', 1), 5: ([O5], 'full', 6, 'A', 2),
    6: ([O5], 'full', 6, 'B', 3), 7: (None, 'case', 5, 'B', 3), 8: ([O5], 'full', 6, 'B', 4),
    9: ([O5], 'full', 6, 'B', 5), 10: ([O5, O20], 'combined', 6, 'B', 5),
    11: (None, 'case', 5, 'C', 5), 12: ([O5], 'full', 6, 'C', 6), 13: (None, 'case', 5, 'C', 6),
    14: ([O5, O20], 'repair', 6, 'C', None), 15: ([O5], 'exam', 10, 'C', None),
}
LEVEL_IDS, _n = {}, 1
for _L in sorted(LEVELS):
    LEVEL_IDS[_L] = (_n, _n + LEVELS[_L][2] - 1)
    _n += LEVELS[_L][2]
MEB_LEVEL, MEB_IDS = 16, (91, 105)
THEME_ALT = {7: {2}, 11: {4}}  # vakalar iki temanın metnini birleştirir
TEACH_LEVELS = {L for L, v in LEVELS.items() if v[1] in ('full', 'combined', 'repair')}
COMPONENTS = {O5: 'abc', O20: 'b'}
ALL_CODES = set(COMPONENTS)
CASE_CODES = {4: {O5}, 7: {O5}, 11: {O5, O20}, 13: {O5}}
O20_LEVELS = {10, 11, 14}
LEVEL_REF = {9: 'İki Anlamlı Dünya', 10: 'Kelime Eşleştirme'}  # seviyenin ilk görevi bu oyuna atıf yapar
ID_RANGE = {'A': (1, 29), 'B': (30, 58), 'C': (59, 90)}
K_RANGE = {'A': (1, 79), 'B': (80, 159), 'C': (160, 239)}
KIND_INTRO = {'tanim': 1, 'aciklama': 1, 'ornek': 2, 'durum': 2, 'ters': 5}
SOURCE_INTRO = {'sozluk': 1, 'basvuru': 8, 'ag': 8, 'yetiskin': 8}
SOURCE_KIND = {'sozluk': 'sözlük maddesi', 'basvuru': 'başvuru kartı', 'ag': 'güvenli sayfa', 'yetiskin': 'danışma notu'}
CERT_INTRO, SEND_INTRO, COUNTER_INTRO = 6, 9, 10
SEND_TO = 'İki Anlamlı Dünya'
FEATURES = {'tur', 'islev', 'ozellik', 'yer'}
TUR = {'nesne', 'canli', 'kisi', 'yer', 'eylem', 'nitelik', 'duygu', 'olay', 'kavram'}
VERDICTS = {'dogrulandi', 'kismen', 'yanlis'}
CONNECTIVES = {'ama', 'fakat', 'ancak', 'lakin', 'oysa', 'oysaki', 'hâlbuki', 'halbuki', 'ise', 'rağmen', 'aksine',
               'yoksa', 'aslında', 'meğer', 'tam tersine', 've', 'de', 'da', 'yani', 'başka bir deyişle', 'örneğin',
               'mesela', 'gibi', 'çünkü', 'bu yüzden'}
ERRORS = {'E_TARGET': 1, 'E_NOEVIDENCE': 1, 'E_CLUE': 1, 'E_CLUEKIND': 1, 'E_FEATURE': 1, 'E_ASSUME': 1,
          'E_ILLOGICAL': 1, 'E_SKIPGUESS': 1, 'E_WINDOW': 2, 'E_FIRSTSENSE': 3, 'E_VERDICT': 3, 'E_NOCORRECT': 3,
          'E_SCOPE': 3, 'E_COUNTER': 5, 'E_OVERCLAIM': 6, 'E_SOURCE': 8, 'E_NEWSENSE': 9, 'E_COUNTERPART': 10,
          'E_CHAIN': 12}
PHASES_FULL = ['model', 'guided', 'guided_faded', 'diagnostic', 'independent', 'transfer']
FRESH = {'independent', 'transfer', 'case', 'exam'}
HELP = {'model': 'full', 'guided': 'full', 'guided_faded': 'on_request', 'diagnostic': 'on_request', 'repair': 'on_request'}
MECH = {'eskal_panosu', 'okuma_penceresi', 'tanik_turu', 'on_bilgi_rafi', 'tahmin_kalibi', 'sozluk_arsivi',
        'basvuru_masasi', 'posta_ayrimi', 'karsilik_rafi', 'kimlik_karti'}
SOURCE_KINDS = set(SOURCE_KIND.values())
KINDS = {'mektup', 'günlük', 'anı', 'gezi yazısı', 'hikâye', 'masal', 'fabl', 'haber', 'bilgi metni', 'deney günlüğü',
         'biyografi', 'konuşma metni', 'afiş', 'ilan', 'duyuru', 'diyalog', 'şiir', 'cümle kartları'} | SOURCE_KINDS
MODES = {'öyküleyici', 'bilgilendirici', 'şiir', 'işlevsel', 'kaynak'}
MAT_KEYS = {'id', 'kind', 'mode', 'title', 'theme', 'author', 'fiction', 'facts', 'sentences', 'entry'}
ALIEN = ('audioCue', 'broadcast', 'swapCue', 'functions', 'dys', 'chainCue', 'relations', 'routeCue', 'meanings',
         'strategies', 'ownLog', 'stageCue', 'senses', 'figures')
ALIEN_BLOCKS = ('pin', 'mark', 'hook', 'link', 'swap', 'route', 'stage')
OTHER_CODE_NOTE = {'T.O.6.19': ' (G06-03-02’nin)', 'T.O.6.1': ' (G06-03-10’un; kaynak yalnız kontrol adımı)',
                   'T.O.6.4': ' (G06-03-10’un; içerik tahmini)', 'T.D.6.4': ' (G06-03-19’un; dinleme ikizi)',
                   'T.Y.6.15': ' (G06-03-03’ün)', 'T.O.6.8': ' (G06-03-07’nin)', 'T.O.6.15': ' (G06-03-09’un)',
                   'T.K.6.21': ' (G06-03-04’ün)', 'T.K.6.20': ' (G06-03-05’in)'}
# Kapsam dışı: anlam türü sınıflama (02), 5. sınıf söz varlığı, söz sanatları, DYS kök-ek (16), başka oyunların konuları
OUT_OF_SCOPE = re.compile(
    r'\bmecaz|gerçek anlam|terim anlam|\bterim(i|dir|ler)?\b|yan anlam|çok anlamlı|eş anlam|yakın anlam|zıt anlam|'
    r'karşıt anlam|eş sesli|sesteş|anlamdaş|\bdeyim|atasöz|kalıp söz|ikileme|pekiştirme|söz sanat|kişileştirme|'
    r'konuşturma|benzetme|\babartma\b|karşıtlık sanat|\bkök(ü|ünü|ten|leri)?\b|yapım eki|çekim eki|\beki\b|\bekler(i)?\b|'
    r'ses olay|anahtar kelime|ana fikir|ana duygu|yardımcı düşünce|özet(ini|i)? (çıkar|yaz)|neden-sonuç|sebep-sonuç|'
    r'düşünceyi geliştirme|sınıflandır|ölçüt(e|ü)? göre grupla|yazım kural|noktalama|akıcı okuma|eleştir|olumlu yargı|'
    r'olumsuz yargı|içerik tahmini|okuma stratejisi', re.I)
PRODUCTION = re.compile(
    r'cümle kur|cümlede kullan|kendi (cümle|yazı)\w* .*kullan|(türkçe )?karşılı(k|ğını) (oluştur|üret|türet|uydur)|'
    r'yazına (yerleştir|ekle)|sözcüğü değiştir', re.I)
LISTENING = re.compile(r'\bdinle(?!n)|\bdinleyici|\byayın(ı|da|a|ın)?\b|\bradyo|\bfrekans|\bspiker|\banons|\bpin\b|📌|geri sar', re.I)
OTHER_TOOLS = re.compile(r'\bfener|\bkonak|\bvagon|\bçip\b|iz taşı|\bmercek|\bkanca|Çift Perde|\bkukla|Gerçek Yaka|'
                         r'Mecaz Yaka|Terim Ada|bağlam ipi|anlam köprü', re.I)
TEACH_TERMS = re.compile(r'bağlaç|bağlantı ifade|bağlantı sözcü|olasılık ifade|kesinlik ifade|şart ifade|zıtlık ifade', re.I)
NET = re.compile(r'internette ara|google|arama motoru|e-posta|\bsohbet|mesaj (gönder|at)|whatsapp|https?://|www\.', re.I)
SOURCE_LABEL = re.compile(r'\bmec\.|\(mecaz|\bterim\b|gerçek anlam|\bmecaz\b', re.I)
RUBRIC_BAD = re.compile(r'cümle kur|cümlede kullan|yazım|noktalama|deyim|atasöz|mecaz|terim anlam', re.I)
DEYIM_GUARD = re.compile(
    r'kalbi(ni)? kır|gönlü(nü)? kır|gözden düş|göz(ü|ünü) yum|kulak (ver|as|kabart)|ağzı kulaklarında|burnu havada|'
    r'eli açık|eli sıkı|içi içine sığma|dili tutul|kulağına küpe|başı göğe|ayakları yere bas|yüreği ağzına|ödü kop|'
    r'gözü tut|göz(ünü)? dik|taş kesil|buz kesil|etekleri zil|dört gözle|ipe un|pabucu dama|aklı(na)? es|yüzü kızar|'
    r'ağır bas|ateş püskür|diken üstünde|kılı kıpırdama|parmak ısır|dilinde tüy|gözü kara|eli kulağında|kanı kayna|'
    r'gözüne gir|dili uzun|başı(nı)? dinle|içi rahatla|yüreği yan|soğuk terle|ateşe at|ağzı sıkı|kulak misafiri|el ele ver', re.I)
FAMOUS = re.compile(r'Atatürk|Mustafa Kemal|Yunus Emre|Mevlana|Mevlânâ|Nasreddin|Fatih Sultan|Mimar Sinan|Kaşgarlı|'
                    r'Dede Korkut|Aziz Sancar|Barış Manço|Âşık Veysel|Aşık Veysel|Mehmet Akif', re.I)
NUMBER = re.compile(r'\b\d{3,}\b')


def low(s):
    return str(s).replace('I', 'ı').replace('İ', 'i').lower().strip()


def stem_ok(target, word):
    """Hedef, madde başının çekimli biçimi mi? (ünsüz yumuşamasına izin: kitap → kitabı)"""
    t, w = low(target), low(word)
    return bool(w) and (t.startswith(w) or (len(w) >= 4 and t.startswith(w[:-1])))


# ---- Etkileşim: SPEC.md §6 kanonik biçimi (Radyo biçimi; pin→sketch) ----------------------------------------
ITYPES = {'secim', 'coklu_secim', 'eskal', 'siniflama', 'eslestirme', 'siralama', 'tablo', 'yazma', 'adimli'}
ALLOWED = {
    'secim': {'options'}, 'coklu_secim': {'options'}, 'eskal': set(),
    'siniflama': {'items', 'slots', 'key', 'traps'}, 'eslestirme': {'items', 'slots', 'key', 'traps'},
    'siralama': {'items', 'key', 'traps'}, 'tablo': {'rows', 'cols', 'key', 'traps'},
    'yazma': {'slots', 'answer', 'traps'}, 'adimli': {'steps'},
}
COMMON = {'type', 'sketch', 'shown', 'label'}
SHOWN = {'solutions', 'items', 'cards'}
WORD_KEYS = {'target', 'unknown', 'window', 'witnesses', 'prior', 'features', 'guess', 'certainty', 'check', 'final',
             'counterpart', 'send'}
TRAP_KINDS = {'witness', 'kind', 'feature', 'guess', 'sense', 'verdict', 'source', 'window', 'certainty', 'unknown',
              'counterpart', 'target'}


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


def check_word(i, t, w, sents, M, where, errs):
    if not isinstance(w, dict) or set(w) - WORD_KEYS:
        errs.append(f'{i}: {where}: sözcük {sorted(WORD_KEYS)} dışında anahtar taşıyor')
        return
    tg = w.get('target')
    if not is_sub(sents, tg):
        errs.append(f'{i}: {where}: target {{sentence, text}} cümlede birebir yok')
        return
    n, txt = tg['sentence'], tg['text']
    if len(txt.split()) > 2:
        errs.append(f'{i}: {where}: hedef "{txt}" en çok iki sözcük olmalı (deyimleşmemiş grup)')
    for m in DEYIM_GUARD.finditer(sents[n]):
        if m.start() <= sents[n].find(txt) < m.end() or low(txt) in low(m.group(0)):
            errs.append(f'{i}: {where}: hedef "{txt}" deyim kalıbı içinde (G06-03-04/05): "{m.group(0)}"')
    unk = w.get('unknown')
    if not isinstance(unk, bool):
        errs.append(f'{i}: {where}: unknown true/false olmalı')
        return
    if not unk:
        if set(w) - {'target', 'unknown', 'send'} or w.get('send') != SEND_TO:
            errs.append(f'{i}: {where}: tanıdık sözcük yalnız {{target, unknown:false, send:"{SEND_TO}"}} taşır (sınıflama yok)')
        return
    for k in ('window', 'witnesses', 'features', 'guess', 'check', 'final'):
        if not w.get(k):
            errs.append(f'{i}: {where}: bilinmeyen sözcükte {k} zorunlu')
    win = w.get('window') or []
    if win:
        if not all(isinstance(x, int) and x in sents and x < 100 for x in win) or n not in win \
                or sorted(win) != list(range(min(win), max(win) + 1)) or max(abs(x - n) for x in win) > 2:
            errs.append(f'{i}: {where}: window {win} hedef cümleyi ({n}) içeren, ardışık, en çok ±2 cümlelik ana metin parçası olmalı')
    wits = w.get('witnesses') if isinstance(w.get('witnesses'), list) else []
    for k, c in enumerate(wits):
        ww = f'{where}.witnesses[{k}]'
        if not isinstance(c, dict) or set(c) != {'sentence', 'text', 'kind'}:
            errs.append(f'{i}: {ww}: {{sentence, text, kind}} olmalı')
            continue
        if not is_sub(sents, {'sentence': c['sentence'], 'text': c['text']}):
            errs.append(f'{i}: {ww}: "{c.get("text")}" cümle {c.get("sentence")} içinde birebir yok')
        elif c['sentence'] not in win:
            errs.append(f'{i}: {ww}: tanık okuma penceresi {win} dışında')
        if c.get('text') == txt:
            errs.append(f'{i}: {ww}: tanık hedefin kendisi olamaz')
        if low(c.get('text', '')).strip(' ,;:.()') in CONNECTIVES:
            errs.append(f'{i}: {ww}: tanık bağlantı ifadesinin kendisi olamaz (G06-03-06)')
        if c.get('kind') not in KIND_INTRO:
            errs.append(f'{i}: {ww}: kind "{c.get("kind")}" tanımsız ({sorted(KIND_INTRO)})')
    pr = w.get('prior')
    if pr is not None and (not isinstance(pr, dict) or set(pr) != {'text', 'witness'} or not pr.get('text')
                           or not isinstance(pr.get('witness'), int) or not 0 <= pr['witness'] < len(wits)):
        errs.append(f'{i}: {where}.prior {{text, witness: tanık dizini}} olmalı')
    feats = w.get('features') if isinstance(w.get('features'), dict) else {}
    if feats:
        if set(feats) - FEATURES or 'tur' not in feats or len(feats) < 2:
            errs.append(f'{i}: {where}.features: "tur" + en az bir özellik ({sorted(FEATURES)})')
        for fk, fv in feats.items():
            if not isinstance(fv, dict) or set(fv) != {'value', 'witness'} or not fv.get('value') \
                    or not isinstance(fv.get('witness'), int) or not 0 <= fv['witness'] < len(wits):
                errs.append(f'{i}: {where}.features.{fk}: {{value, witness: tanık dizini}} olmalı (tanıksız özellik yok)')
        if isinstance(feats.get('tur'), dict) and feats['tur'].get('value') not in TUR:
            errs.append(f'{i}: {where}.features.tur "{feats["tur"].get("value")}" tanımsız ({sorted(TUR)})')
    if w.get('certainty') not in (None, 'guclu', 'gecici'):
        errs.append(f'{i}: {where}: certainty guclu|gecici olmalı')
    ck = w.get('check')
    if isinstance(ck, dict):
        if set(ck) != {'source', 'material', 'sense', 'verdict'}:
            errs.append(f'{i}: {where}.check {{source, material, sense, verdict}} olmalı')
        src, mid = ck.get('source'), ck.get('material')
        if src not in SOURCE_KIND:
            errs.append(f'{i}: {where}.check.source "{src}" tanımsız ({sorted(SOURCE_KIND)})')
        if mid not in as_list(t.get('material2')):
            errs.append(f'{i}: {where}.check.material {mid} görevin material2 listesinde yok')
        m = M.get(mid)
        if not m:
            errs.append(f'{i}: {where}.check.material {mid} yok')
        else:
            if src in SOURCE_KIND and m.get('kind') != SOURCE_KIND[src]:
                errs.append(f'{i}: {where}.check: kaynak {src} → metin türü "{SOURCE_KIND[src]}" olmalı ({m.get("kind")})')
            if not stem_ok(txt, (m.get('entry') or {}).get('word', '')):
                errs.append(f'{i}: {where}.check: madde başı "{(m.get("entry") or {}).get("word")}" hedef "{txt}" ile aynı sözcük değil')
            if ck.get('sense') not in {s.get('n') for s in m.get('sentences', [])}:
                errs.append(f'{i}: {where}.check.sense {ck.get("sense")} kaynak metninde cümle/anlam numarası değil')
            if 'counterpart' in w and w['counterpart'] != (m.get('entry') or {}).get('counterpart'):
                errs.append(f'{i}: {where}: counterpart kaynaktaki Türkçe karşılıkla aynı değil (öğrenci belirler, oluşturmaz)')
        if ck.get('verdict') not in VERDICTS:
            errs.append(f'{i}: {where}.check.verdict {sorted(VERDICTS)} olmalı')
        elif ck['verdict'] != 'dogrulandi' and low(w.get('final', '')) == low(w.get('guess', '')):
            errs.append(f'{i}: {where}: karar {ck["verdict"]} iken yargı (final) tahminden farklı olmalı (düzeltme)')
    elif 'check' in w:
        errs.append(f'{i}: {where}.check nesne değil')


def check_sketch(i, t, sk, sents, M, where, errs):
    if not isinstance(sk, dict) or set(sk) - {'words', 'play', 'traps', 'prompts'}:
        errs.append(f'{i}: {where}: {{words, play, traps?, prompts?}} olmalı')
        return
    if not sk.get('play'):
        errs.append(f'{i}: {where}.play yok (kararlar bitince silüette ne olur)')
    words = sk.get('words')
    if not isinstance(words, list) or not words:
        errs.append(f'{i}: {where}.words boş')
        return
    for k, w in enumerate(words):
        check_word(i, t, w, sents, M, f'{where}.words[{k}]', errs)
    if not any(isinstance(w, dict) and w.get('unknown') is True for w in words):
        errs.append(f'{i}: {where}: en az bir bilinmeyen sözcük (unknown: true) olmalı — yalnız posta ayrımı görev taşımaz')
    traps = sk.get('traps') or []
    if t.get('phase') != 'model' and not traps:
        errs.append(f'{i}: {where}: model dışındaki aşamada en az bir eşkâl tuzağı olmalı')
    for k, tr in enumerate(traps):
        w_ = f'{where}.traps[{k}]'
        if not isinstance(tr, dict):
            errs.append(f'{i}: {w_}: nesne değil')
            continue
        kinds = set(tr) & TRAP_KINDS
        if len(kinds) != 1 or set(tr) - TRAP_KINDS - {'word', 'error', 'why'}:
            errs.append(f'{i}: {w_}: tek bir alternatif ({sorted(TRAP_KINDS)}) + word, error, why olmalı')
            continue
        kind = kinds.pop()
        if kind == 'target':
            ref = tr['target']
            if 'word' in tr:
                errs.append(f'{i}: {w_}: target tuzağı word taşımaz')
            if not is_sub(sents, ref):
                errs.append(f'{i}: {w_}: target {{sentence, text}} birebir alt dizge olmalı')
            elif any(isinstance(w, dict) and w.get('target') == ref for w in words):
                errs.append(f'{i}: {w_}: yanlış hedef doğru hedeflerden biri')
            _err(i, t, tr, w_, errs)
            continue
        wi = tr.get('word')
        if not isinstance(wi, int) or not 0 <= wi < len(words) or not isinstance(words[wi], dict):
            errs.append(f'{i}: {w_}: word dizini geçersiz')
            continue
        w, v = words[wi], tr[kind]
        if w.get('unknown') is False and kind != 'unknown':
            errs.append(f'{i}: {w_}: tanıdık (iade edilen) sözcükte yalnız unknown tuzağı olur')
            continue
        wits = w.get('witnesses') or []
        ck = w.get('check') if isinstance(w.get('check'), dict) else {}
        same = False
        if kind == 'witness':
            if not is_sub(sents, v):
                errs.append(f'{i}: {w_}: witness {{sentence, text}} birebir alt dizge olmalı')
            same = isinstance(v, dict) and any(isinstance(c, dict) and c.get('sentence') == v.get('sentence')
                                               and c.get('text') == v.get('text') for c in wits)
        elif kind == 'kind':
            ok = isinstance(v, dict) and set(v) == {'witness', 'value'} and isinstance(v.get('witness'), int) \
                and 0 <= v['witness'] < len(wits) and v.get('value') in KIND_INTRO
            if not ok:
                errs.append(f'{i}: {w_}: kind {{witness: dizin, value}} olmalı')
            same = ok and wits[v['witness']].get('kind') == v['value']
        elif kind == 'feature':
            ok = isinstance(v, dict) and set(v) == {'name', 'value'} and v.get('name') in FEATURES
            if not ok:
                errs.append(f'{i}: {w_}: feature {{name, value}} olmalı')
            same = ok and ((w.get('features') or {}).get(v['name']) or {}).get('value') == v['value']
        elif kind == 'guess':
            same = not isinstance(v, str) or not v or low(v) in (low(w.get('guess', '')), low(w.get('final', '')))
        elif kind == 'sense':
            same = v == ck.get('sense')
            m = M.get(ck.get('material')) or {}
            if v not in {s.get('n') for s in m.get('sentences', [])}:
                errs.append(f'{i}: {w_}: sense {v} kaynakta yok')
        elif kind == 'verdict':
            if v not in VERDICTS:
                errs.append(f'{i}: {w_}: verdict tanımsız')
            same = v == ck.get('verdict')
        elif kind == 'source':
            if v not in SOURCE_KIND:
                errs.append(f'{i}: {w_}: source tanımsız')
            same = v == ck.get('source')
        elif kind == 'window':
            same = not isinstance(v, list) or sorted(v) == sorted(w.get('window') or [])
        elif kind == 'certainty':
            if v not in ('guclu', 'gecici'):
                errs.append(f'{i}: {w_}: certainty tanımsız')
            same = v == w.get('certainty', 'guclu')
        elif kind == 'unknown':
            same = v == w.get('unknown')
        elif kind == 'counterpart':
            same = not isinstance(v, str) or v == w.get('counterpart')
        if same:
            errs.append(f'{i}: {w_}: tuzak doğru cevapla aynı')
        _err(i, t, tr, w_, errs)


def check_interaction(i, t, sents, M, errs, it=None, where='interaction', depth=0):
    it = t.get('interaction') if it is None else it
    if not isinstance(it, dict):
        errs.append(f'{i}: {where} nesne değil')
        return
    ty = it.get('type')
    if ty not in ITYPES or (ty == 'adimli' and depth):
        errs.append(f'{i}: {where}: geçersiz type {ty}' + (' (kayit yok: konuşma kodu yok)' if ty == 'kayit' else '')
                    + (' (sahne 02’nin; burada eskal)' if ty == 'sahne' else ''))
        return
    extra = set(it) - COMMON - ALLOWED[ty]
    if extra:
        bad = sorted(extra & set(ALIEN_BLOCKS))
        errs.append(f'{i}: {where}: {ty} için tanımsız anahtar {sorted(extra)}'
                    + (f' (başka oyunun bloğu {bad}; burada sketch)' if bad else ''))
    if ty == 'eskal' and 'sketch' not in it:
        errs.append(f'{i}: {where}: eskal türünde sketch bloğu yok')
    if 'sketch' in it:
        check_sketch(i, t, it['sketch'], sents, M, f'{where}.sketch', errs)
    if 'shown' in it and (not isinstance(it['shown'], dict) or not it['shown'] or set(it['shown']) - SHOWN):
        errs.append(f'{i}: {where}.shown boş/nesne değil ya da tanımsız anahtar ({sorted(SHOWN)})')
    if ty in ('secim', 'coklu_secim'):
        opts = it.get('options') or []
        _ids(opts, f'{where}.options', errs, i)
        if len(opts) < (3 if it.get('label') == 'Tahmin' else 2):
            errs.append(f'{i}: {where}: en az {3 if it.get("label") == "Tahmin" else 2} seçenek olmalı'
                        + (' (Tahmin kartında her yanlış seçenek bir tanığa uymamalı)' if it.get('label') == 'Tahmin' else ''))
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
            check_interaction(i, t, sents, M, errs, st, f'{where}.steps[{k}]', depth + 1)


def student_text(t):
    """Öğrenciye görünen metinler: soru, beceri, adımlar, seçenek/kart/yuva metinleri, etiketler, istemler."""
    out = [t.get('question') or '', t.get('skill') or ''] + list(t.get('steps') or [])
    for n in walk(t.get('interaction')):
        out += [n.get('label') or '', n.get('answer') or '']
        out += [x for x in n.get('slots') or [] if isinstance(x, str)]
        for k in ('options', 'items', 'rows', 'cols'):
            out += [x.get('text', '') for x in n.get(k) or [] if isinstance(x, dict)]
        out += [x.get('text', '') for x in n.get('slots') or [] if isinstance(x, dict)]
        sk = n.get('sketch')
        if isinstance(sk, dict):
            out += [x for x in sk.get('prompts') or [] if isinstance(x, str)]
    return '\n'.join(out)


def strip_why(x):
    """feedback/why/send (düzeltici açıklamalar, iade hedefi) dışındaki her şey: kapsam dışı terim denetimi için."""
    if isinstance(x, dict):
        return {k: strip_why(v) for k, v in x.items() if k not in ('why', 'feedback', 'send')}
    if isinstance(x, list):
        return [strip_why(v) for v in x]
    return x


def sketches_of(t):
    return [n['sketch'] for n in walk(t.get('interaction')) if isinstance(n.get('sketch'), dict)]


def words_of(t):
    return [w for sk in sketches_of(t) for w in sk.get('words') or [] if isinstance(w, dict)]


def unknowns_of(t):
    return [w for w in words_of(t) if w.get('unknown') is True]


def word_keys(t, M):
    """Görevin hedef sözcükleri (madde başı; tanıdık sözcükte hedef; sınavda kaynak maddeleri)."""
    keys = set()
    for w in words_of(t):
        ck = w.get('check') if isinstance(w.get('check'), dict) else {}
        m = M.get(ck.get('material')) or {}
        keys.add(low((m.get('entry') or {}).get('word') or (w.get('target') or {}).get('text', '')))
    for mid in as_list(t.get('material2')):
        m = M.get(mid) or {}
        if m.get('kind') in SOURCE_KINDS and (m.get('entry') or {}).get('word'):
            keys.add(low(m['entry']['word']))
    return keys - {''}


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
            if t.get('phase') == 'meb_slot':  # L16 yuvası: içerik yok, yalnız kaynak/hak bekliyor
                if t.get('level') != MEB_LEVEL or t.get('source') != 'meb_pending' or t.get('question') or t.get('outcomes') \
                        or not (MEB_IDS[0] <= int(t.get('id', 0)) <= MEB_IDS[1]):
                    errs.append(f'{t.get("id")}: MEB yuvası boş olmalı (level {MEB_LEVEL}, id {MEB_IDS[0]:03}–{MEB_IDS[1]:03}, source meb_pending, soru/kod yok)')
                continue
            T.append(t)
    # ---- metinler
    for m in M.values():
        mid = m.get('id', '?')
        if not re.fullmatch(r'K\d{3}', str(mid)):
            errs.append(f'{mid}: metin kimliği K001 biçiminde değil')
        sents = m.get('sentences') or []
        if not 2 <= len(sents) <= 16 and not (m.get('kind') in SOURCE_KINDS and 1 <= len(sents) <= 16):
            errs.append(f'{mid}: {len(sents)} cümle (2–16; kaynak metninde 1–16)')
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
        lo_w = 5 if m.get('kind') in SOURCE_KINDS else 10
        if not lo_w <= words <= 240:
            errs.append(f'{mid}: {words} kelime ({lo_w}–240 olmalı)')
        elif m.get('kind') not in SOURCE_KINDS and not 15 <= words <= 220:
            warns.append(f'{mid}: {words} kelime (15–220 hedef)')
        for k in ('kind', 'mode', 'title', 'theme', 'author'):
            if not m.get(k) and not (k == 'theme' and m.get('kind') in SOURCE_KINDS):
                errs.append(f'{mid}: {k} yok')
        if not isinstance(m.get('fiction'), bool):
            errs.append(f'{mid}: fiction true/false olmalı (olgu koruması)')
        if m.get('kind') and m['kind'] not in KINDS:
            errs.append(f'{mid}: tür "{m["kind"]}" listede yok')
        if m.get('mode') and m['mode'] not in MODES:
            errs.append(f'{mid}: mode "{m["mode"]}" tanımsız ({sorted(MODES)})')
        if set(m) - MAT_KEYS:
            errs.append(f'{mid}: tanımsız alan {sorted(set(m) - MAT_KEYS)}')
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
        if NET.search(text):
            errs.append(f'{mid}: gerçek ağ adresi/arama/sohbet ifadesi ({NET.search(text).group(0)}) — güvenli sayfa çevrimdışı ve özgündür')
        en = m.get('entry')
        if m.get('kind') in SOURCE_KINDS:
            if m.get('mode') != 'kaynak' or m.get('fiction') is not False:
                errs.append(f'{mid}: kaynak metni mode "kaynak" ve fiction false olmalı (olgu kalkanı)')
            if not isinstance(en, dict) or set(en) - {'word', 'counterpart'} or not en.get('word'):
                errs.append(f'{mid}: kaynak metni entry {{word, counterpart?}} ister')
            elif not any(low(en['word']) in low(f['claim']) for f in facts):
                errs.append(f'{mid}: facts içinde madde başı "{en["word"]}" için gerçek sözcük/anlam denetimi (claim) yok')
            if 'özgün' not in str(m.get('author', '')):
                errs.append(f'{mid}: kaynak metninin author alanı "özgün" demeli (TDK/başka sözlük kopyası değil)')
            hit = SOURCE_LABEL.search(text)
            if hit:
                errs.append(f'{mid}: kaynakta anlam türü etiketi "{hit.group(0)}" (gerçek/mecaz/terim 02’nin)')
        elif en is not None:
            errs.append(f'{mid}: entry yalnız kaynak metinlerinde (sözlük maddesi, başvuru kartı, güvenli sayfa, danışma notu)')
        elif m.get('mode') == 'kaynak':
            errs.append(f'{mid}: mode "kaynak" yalnız kaynak metinlerinde')
    # ---- görevler
    used_before, word_seen, word_count = {}, {}, {}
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
        for k in ('question', 'solution', 'skill', 'mechanic', 'phase', 'outcomes', 'components', 'material', 'sketchCue',
                  'help', 'source', 'interaction', 'steps', 'evidence', 'clueKinds'):
            if not t.get(k):
                errs.append(f'{i}: {k} yok')
        for alien in ALIEN:
            if alien in t:
                errs.append(f'{i}: başka oyunun alanı "{alien}" — sketchCue/clueKinds kullan')
        if t.get('source') != 'original':
            errs.append(f'{i}: source original değil')
        mech = t.get('mechanic')
        if mech not in MECH:
            errs.append(f'{i}: mechanic {mech}')
        phase = t.get('phase')
        outs = t.get('outcomes') or []
        for c in outs:
            if c not in ALL_CODES:
                errs.append(f'{i}: kapsam dışı/yetkisiz kod {c}{OTHER_CODE_NOTE.get(c, "")}')
            elif kind in ('full', 'combined', 'repair', 'exam') and c not in codes:
                errs.append(f'{i}: {c} bu seviyenin kodu değil {codes}')
            elif kind == 'case' and c not in CASE_CODES[L]:
                errs.append(f'{i}: {c} VAKA L{L} kodlarında yok {sorted(CASE_CODES[L])}')
        if O5 not in outs:
            errs.append(f'{i}: her görev T.O.6.5 taşır (birincil kod)')
        if O20 in outs and L not in O20_LEVELS:
            errs.append(f'{i}: T.O.6.20 (ikincil) yalnız L{sorted(O20_LEVELS)}')
        comps = t.get('components') or []
        for comp in comps:
            mm = re.fullmatch(r'(T\.[OKYD]\.6\.\d+)\.([a-zç])', comp)
            if not mm or mm.group(1) not in outs or mm.group(2) not in COMPONENTS.get(mm.group(1), ''):
                errs.append(f'{i}: geçersiz bileşen {comp}' + (' (T.O.6.20 a ve gerçek/mecaz/terim G06-03-02’nin)' if comp.startswith(O20 + '.') else ''))
        for c in outs:
            if c in COMPONENTS and not any(x.startswith(c + '.') for x in comps):
                errs.append(f'{i}: {c} için bileşen yok')
        if phase != 'exam' and O5 in outs and not all(f'{O5}.{x}' in comps for x in 'abc'):
            errs.append(f'{i}: sınav dışında döngü bölünmez — T.O.6.5.a, .b, .c üçü birlikte')
        ck_kinds = t.get('clueKinds') or []
        if not isinstance(ck_kinds, list):
            errs.append(f'{i}: clueKinds liste olmalı')
            ck_kinds = []
        for kk in ck_kinds:
            if kk not in KIND_INTRO:
                errs.append(f'{i}: tanık türü "{kk}" tanımsız ({sorted(KIND_INTRO)})')
            elif L < KIND_INTRO[kk] and kind != 'exam':
                errs.append(f'{i}: tanık türü "{kk}" L{KIND_INTRO[kk]}’de açılır; L{L}’de kullanılamaz')
        # metin(ler)
        mat = M.get(t.get('material'))
        sents = {}
        if not mat:
            errs.append(f'{i}: metin {t.get("material")} yok')
        else:
            mn = int(mat['id'][1:]) if re.fullmatch(r'K\d{3}', str(mat['id'])) else -1
            klo, khi = K_RANGE[part]
            if not klo <= mn <= khi:
                errs.append(f'{i}: metin {mat["id"]} bölüm {part} aralığında değil (K{klo:03}–K{khi:03})')
            if mat.get('kind') in SOURCE_KINDS:
                errs.append(f'{i}: ana metin bir kaynak metni olamaz (kaynak material2’de)')
            if theme and mat.get('theme') != theme and mat.get('theme') not in THEME_ALT.get(L, set()):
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
            n2 = int(m2[1:]) if re.fullmatch(r'K\d{3}', str(m2)) else -1
            if not K_RANGE[part][0] <= n2 <= K_RANGE[part][1]:
                errs.append(f'{i}: ikinci metin {m2} bölüm {part} aralığında değil')
            if phase in FRESH and m2 in used_before and used_before[m2] != i:
                errs.append(f'{i}: {phase} görevi daha önce kullanılan kaynak/ikinci metni kullanıyor ({m2})')
            used_before.setdefault(m2, i)
            if k2 == 0:
                sents[100] = M[m2].get('title', '')
                sents.update({s['n'] + 100: s.get('text', '') for s in M[m2].get('sentences', [])})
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
            check_interaction(i, t, sents, M, errs)
        except (TypeError, KeyError, AttributeError, ValueError) as ex:
            errs.append(f'{i}: interaction kanonik biçimde değil ({type(ex).__name__}: {ex})')
        nodes = list(walk(t.get('interaction')))
        types = {n.get('type') for n in nodes}
        labels = [n.get('label') for n in nodes if n.get('label')]
        sks = sketches_of(t)
        wd = words_of(t)
        unk = [w for w in wd if w.get('unknown') is True]
        if phase == 'exam':
            if sks:
                errs.append(f'{i}: sınav sade ekrandır — sketch bloğu olamaz')
        else:
            if not sks:
                errs.append(f'{i}: sketch (Eşkâl Panosu) zorunlu — sınav dışındaki her görev')
            if len(sks) > 1:
                errs.append(f'{i}: görevde tek sketch bloğu olmalı ({len(sks)})')
            sk_kinds = {c.get('kind') for w in unk for c in w.get('witnesses') or [] if isinstance(c, dict)}
            if sk_kinds != set(ck_kinds):
                errs.append(f'{i}: clueKinds {sorted(ck_kinds)} eşkâldeki tanık türleriyle {sorted(sk_kinds - {None})} aynı değil')
            miss = sorted({(w.get('target') or {}).get('sentence') for w in wd if (w.get('target') or {}).get('sentence') not in evs} - {None})
            if miss:
                errs.append(f'{i}: hedef cümle(leri) {miss} evidence.sentences içinde değil')
        # açılış sırası (kaynak, kesinlik, posta ayrımı, karşılık)
        for w in wd:
            tx = (w.get('target') or {}).get('text')
            if w.get('unknown') is False and L < SEND_INTRO:
                errs.append(f'{i}: "{tx}": posta ayrımı (tanıdık sözcüğü iade) L{SEND_INTRO}’da açılır')
            src = (w.get('check') or {}).get('source') if isinstance(w.get('check'), dict) else None
            if src in SOURCE_INTRO and L < SOURCE_INTRO[src]:
                errs.append(f'{i}: "{tx}": kaynak {src} L{SOURCE_INTRO[src]}’de açılır')
            if w.get('certainty') == 'gecici' and L < CERT_INTRO:
                errs.append(f'{i}: "{tx}": geçici tahmin L{CERT_INTRO}’da açılır')
            if 'counterpart' in w and O20 not in outs:
                errs.append(f'{i}: "{tx}": counterpart yalnız T.O.6.20 görevinde (L{sorted(O20_LEVELS)})')
        # bileşen → zorunlu kanıt
        if 'T.O.6.5.a' in comps and not (any(w.get('witnesses') for w in unk) or (phase == 'exam' and 'İpucu' in labels)):
            errs.append(f'{i}: T.O.6.5.a için eşkâlde tanık (sınavda "İpucu" adımı) yok')
        if 'T.O.6.5.b' in comps and not (any(w.get('guess') for w in unk) or (phase == 'exam' and 'Tahmin' in labels)):
            errs.append(f'{i}: T.O.6.5.b için eşkâlde tahmin (sınavda "Tahmin" adımı) yok')
        if 'T.O.6.5.c' in comps and not (any(w.get('check') and w.get('final') for w in unk) or (phase == 'exam' and 'Kontrol' in labels)):
            errs.append(f'{i}: T.O.6.5.c için eşkâlde kaynak kararı + yargı (sınavda "Kontrol" adımı) yok')
        if 'T.O.6.20.b' in comps:
            if 'Türkçesi' not in labels:
                errs.append(f'{i}: T.O.6.20.b için "Türkçesi" adımı yok')
            if phase != 'exam' and not any(w.get('counterpart') for w in unk):
                errs.append(f'{i}: T.O.6.20.b için eşkâlde counterpart (kaynaktaki Türkçe karşılık) yok')
        # tahmin kaynaktan önce
        if 'Kontrol' in labels and ('Tahmin' not in labels and (phase == 'exam' or not any(w.get('guess') for w in unk))):
            errs.append(f'{i}: "Kontrol" adımı var ama önce kilitlenen tahmin yok (E_SKIPGUESS yolu)')
        if 'Tahmin' in labels and 'Kontrol' in labels and labels.index('Tahmin') > labels.index('Kontrol'):
            errs.append(f'{i}: "Tahmin" adımı "Kontrol" adımından önce gelmeli')
        if phase in FRESH - {'exam'} and not any(n.get('label') in ('Tahmin', 'Yargı') and n.get('type') == 'yazma' for n in nodes):
            errs.append(f'{i}: {phase} aşamasında "Tahmin" ya da "Yargı" adımı açık uçlu (yazma) olmalı')
        # mekanik → etkileşim
        exam_src = any((M.get(x) or {}).get('kind') == 'sözlük maddesi' for x in m2s)
        mreq = {'eskal_panosu': ('sketch', bool(sks)),
                'okuma_penceresi': ('hedef cümle dışında tanık', any(c.get('sentence') != (w.get('target') or {}).get('sentence')
                                                                     for w in unk for c in w.get('witnesses') or [] if isinstance(c, dict))),
                'tanik_turu': ('tanık', any(w.get('witnesses') for w in unk) or 'İpucu' in labels),
                'on_bilgi_rafi': ('ön bilgi bağı (prior)', any(w.get('prior') for w in unk)),
                'tahmin_kalibi': ('"Tahmin" adımı', 'Tahmin' in labels),
                'sozluk_arsivi': ('sözlük kaynağı', any((w.get('check') or {}).get('source') == 'sozluk' for w in unk if isinstance(w.get('check'), dict))
                                  or (phase == 'exam' and exam_src)),
                'basvuru_masasi': ('sözlük dışı kaynak', any((w.get('check') or {}).get('source') in ('basvuru', 'ag', 'yetiskin')
                                                              for w in unk if isinstance(w.get('check'), dict))),
                'posta_ayrimi': ('iade edilen tanıdık sözcük', any(w.get('unknown') is False for w in wd)),
                'karsilik_rafi': ('counterpart + "Türkçesi"', 'Türkçesi' in labels),
                'kimlik_karti': ('yazma', 'yazma' in types)}
        if mech in mreq and not mreq[mech][1]:
            errs.append(f'{i}: {mech} aracı {mreq[mech][0]} ister')
        # yazma, rubrik, gizlilik
        q = t.get('question') or ''
        rub = ' '.join(t.get('rubric') or [])
        if 'yazma' in types:
            if not 3 <= len(t.get('rubric') or []) <= 5:
                errs.append(f'{i}: yazma görevinde 3–5 maddelik rubric yok')
            lr = low(rub)
            if 'tanık' not in lr:
                errs.append(f'{i}: yazma rubriği "tanık" ölçütünü adıyla içermeli')
            if (mech == 'kimlik_karti' or any(n.get('label') == 'Yargı' and n.get('type') == 'yazma' for n in nodes)) and 'kaynak' not in lr:
                errs.append(f'{i}: Kimlik Kartı/yargı rubriği "kaynak" ölçütünü içermeli')
            if O20 in outs and 'türkçe karşılık' not in lr:
                errs.append(f'{i}: T.O.6.20 yazma rubriği "Türkçe karşılık" ölçütünü içermeli')
            if 'cihazda' not in q:
                errs.append(f'{i}: yazma görevinin sorusu yazının yalnız "cihazda" kaldığını söylemeli')
        elif t.get('rubric'):
            warns.append(f'{i}: yazma olmayan görevde rubrik')
        if rub and RUBRIC_BAD.search(rub):
            errs.append(f'{i}: rubrik kapsam dışı ölçüyor ("{RUBRIC_BAD.search(rub).group(0)}") — cümle kurma 03’ün, yazım 17’nin')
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
        for rx, msg in ((LISTENING, 'dinleme aracı (G06-03-19)'), (OTHER_TOOLS, 'başka oyunun aracı (02/06/07/10)'),
                        (TEACH_TERMS, 'bağlantı ifadesi öğretimi (G06-03-06)'), (PRODUCTION, 'üretim talimatı (G06-03-03)'),
                        (NET, 'gerçek ağ/sohbet (çocuk güvenliği)')):
            hit = rx.search(st)
            if hit:
                errs.append(f'{i}: öğrenci metninde {msg}: "{hit.group(0)}"')
        if re.search(r'MEB sorusu|ÖDSGM|LGS', json.dumps(t, ensure_ascii=False)):
            errs.append(f'{i}: özgün görevde MEB/LGS etiketi')
        # sözcük tekrarı: taze aşamada yeni sözcük; her sözcük en çok iki görevde
        for wk in word_keys(t, M):
            word_count[wk] = word_count.get(wk, 0) + 1
            if phase in FRESH and wk in word_seen and word_seen[wk] != i:
                errs.append(f'{i}: {phase} görevinin hedef sözcüğü "{wk}" daha önce kullanıldı ({word_seen[wk]})')
            word_seen.setdefault(wk, i)
    for wk, c in word_count.items():
        if c > 2:
            errs.append(f'sözcük "{wk}" {c} görevde hedef (en çok 2) — yalnız sözcük değiştirilmiş kopya görev olmasın')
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
        kinds = {k for t in ts for k in t.get('clueKinds') or []}
        unk = [w for t in ts for w in unknowns_of(t)]
        checks = [w['check'] for w in unk if isinstance(w.get('check'), dict)]
        verdicts = [c.get('verdict') for c in checks]
        sources = {c.get('source') for c in checks}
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
        ref = LEVEL_REF.get(L)
        if ref and ref not in (ts[0].get('question') or ''):
            errs.append(f'L{L}: seviyenin ilk görevi "{ref}" adıyla atıf yapmalı')
        if kind in ('full', 'combined'):
            if len({t.get('material') for t in ts}) < 3:
                errs.append(f'L{L}: 3’ten az farklı metin')
            for c in codes:
                if c not in got:
                    errs.append(f'L{L}: {c} hiç kullanılmamış')
                miss = [f'{c}.{x}' for x in COMPONENTS[c] if f'{c}.{x}' not in comps]
                if miss:
                    errs.append(f'L{L}: seviye {c} bileşenlerini kapsamıyor: {miss}')
            if not any(v in ('kismen', 'yanlis') for v in verdicts):
                errs.append(f'L{L}: hiçbir kararda düzeltme yok — en az bir "kismen" ya da "yanlis" (hep doğrulandı örüntüsü)')
            if len(verdicts) >= 4 and verdicts.count('dogrulandi') / len(verdicts) > 0.7:
                errs.append(f'L{L}: "dogrulandi" kararların %{round(100 * verdicts.count("dogrulandi") / len(verdicts))}’i (en çok %70)')
            if not any(w.get('prior') for w in unk):
                errs.append(f'L{L}: en az bir ön bilgi bağı (prior) olmalı (T.O.6.5.a "ön bilgileriyle ilişkilendirir")')
            if kind == 'full' and len(kinds) < 2:
                errs.append(f'L{L}: en az iki tanık türü olmalı ({sorted(kinds)})')
        for kk, lv in KIND_INTRO.items():
            if lv == L and kk not in kinds:
                errs.append(f'L{L}: bu seviyede açılan tanık türü görevlerde yok: {kk}')
        for s, lv in SOURCE_INTRO.items():
            if lv == L and s not in sources:
                errs.append(f'L{L}: bu seviyede açılan kaynak görevlerde yok: {s}')
        if L == 1 and any(c.get('sentence') != (w.get('target') or {}).get('sentence') for w in unk for c in w.get('witnesses') or [] if isinstance(c, dict)):
            errs.append('L1: odak "tanık aynı cümlede" — bütün tanıklar hedef cümlede olmalı (pencere L2’de açılır)')
        if L == 2 and sum(1 for w in unk if any(c.get('sentence') != (w.get('target') or {}).get('sentence')
                                                for c in w.get('witnesses') or [] if isinstance(c, dict))) < 3:
            errs.append('L2: en az 3 sözcükte tanık hedef cümlenin öncesinde/sonrasında olmalı')
        if L == 3:
            if set(verdicts) != VERDICTS:
                errs.append(f'L3: üç karar da (dogrulandi, kismen, yanlis) bulunmalı ({sorted(set(verdicts))})')
            if not any(c.get('sense') != 1 and len((M.get(c.get('material')) or {}).get('sentences', [])) >= 2 for c in checks):
                errs.append('L3: en az bir sözcükte birden çok numaralı anlamdan 1. olmayanı seçilmeli (E_FIRSTSENSE karşıtı)')
        if L == 5:
            if sum(1 for w in unk if any(isinstance(c, dict) and c.get('kind') == 'ters' for c in w.get('witnesses') or [])) < 2:
                errs.append('L5: en az 2 sözcükte ters tanık olmalı')
            if sum(1 for w in unk if w.get('prior')) < 2:
                errs.append('L5: en az 2 sözcükte ön bilgi bağı olmalı')
        if L == CERT_INTRO:
            if sum(1 for w in unk if w.get('certainty') == 'gecici') < 2:
                errs.append(f'L{L}: en az 2 sözcükte geçici tahmin (certainty gecici) olmalı')
            if 'E_OVERCLAIM' not in json.dumps(ts, ensure_ascii=False):
                errs.append(f'L{L}: E_OVERCLAIM tuzağı yok (yanıltıcı tanık / kesin iddia)')
        if L == SEND_INTRO and sum(1 for t in ts for w in words_of(t) if w.get('unknown') is False) < 2:
            errs.append(f'L{L}: en az 2 tanıdık sözcük İki Anlamlı Dünya’ya iade edilmeli (posta ayrımı)')
        if L == COUNTER_INTRO and sum(1 for w in unk if w.get('counterpart')) < 4:
            errs.append(f'L{L}: en az 4 sözcükte Türkçe karşılık (counterpart) olmalı')
        if L == 12:
            if sum(1 for t in ts if len(unknowns_of(t)) >= 2) < 4:
                errs.append('L12: en az 4 görevde birden çok bilinmeyen sözcük olmalı')
            chained = 0
            for t in ts:
                us = unknowns_of(t)
                for a in us:
                    for b in us:
                        if a is not b and any(isinstance(c, dict) and low((b.get('target') or {}).get('text', '')) in low(c.get('text', ''))
                                              for c in a.get('witnesses') or []):
                            chained += 1
            if chained < 2:
                errs.append('L12: en az 2 sözcükte çözülen başka bir bilinmeyen tanık olmalı (zincirleme çözüm)')
        if kind == 'case':
            if O5 not in got:
                errs.append(f'L{L}: vaka T.O.6.5 içermeli')
            if not any('yazma' in {x.get('type') for x in walk(t.get('interaction'))} for t in ts):
                errs.append(f'L{L}: vakada en az bir yazma (Kimlik Kartı) görevi olmalı')
            if len(kinds) < (3 if L == 4 else 2):
                errs.append(f'L{L}: vaka en az {3 if L == 4 else 2} tanık türü karıştırmalı ({sorted(kinds)})')
            if not any(v in ('kismen', 'yanlis') for v in verdicts):
                errs.append(f'L{L}: vakada en az bir "kismen"/"yanlis" karar olmalı')
            if L == 7 and ('ters' not in kinds or not any(w.get('certainty') == 'gecici' for w in unk)):
                errs.append('L7: vaka ters tanık ve geçici tahmin içermeli')
            if L == 11 and not sources & {'basvuru', 'ag', 'yetiskin'}:
                errs.append('L11: vaka sözlük dışı bir kaynak içermeli')
            if L == 13 and sum(1 for t in ts if len(unknowns_of(t)) >= 2) < 2:
                errs.append('L13: en az 2 görevde birden çok bilinmeyen olmalı')
        if kind == 'exam':
            for x in COMPONENTS[O5]:
                if f'{O5}.{x}' not in comps:
                    errs.append(f'L{L}: sınav {O5}.{x} bileşenini ölçmeli')
            ty_all = {x.get('type') for t in ts for x in walk(t.get('interaction'))} - {'adimli'}
            if 'yazma' not in ty_all:
                errs.append(f'L{L}: sınavda en az bir yazma görevi olmalı')
            if len(ty_all) < 3:
                errs.append(f'L{L}: sınavda en az 3 farklı etkileşim türü olmalı ({sorted(ty_all)})')
            if len(kinds) < 3:
                errs.append(f'L{L}: sınav en az 3 tanık türü ölçmeli ({sorted(kinds)})')
    if partial:
        print('UYARI --partial: seviye sayısı/aşama sırası/bileşen ve vaka kapsamı/tanık ve karar dengesi denetlenmedi; bölüm kabulü için --partial olmadan çalıştır')
    for w in warns:
        print('UYARI', w)
    for e in errs:
        print('HATA ', e)
    n_sk = sum(1 for t in T if sketches_of(t))
    print(f'{len(M)} metin, {len(T)} görev, {n_sk} eşkâlli görev, {len(errs)} hata, {len(warns)} uyarı')
    return 1 if errs else 0


if __name__ == '__main__':
    sys.stdout.reconfigure(encoding='utf-8')
    sys.exit(main(sys.argv[1:]))
