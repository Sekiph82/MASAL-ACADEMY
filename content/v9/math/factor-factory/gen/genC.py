# -*- coding: utf-8 -*-
import json, sys
OUT = sys.argv[1]
ERR = {'E_ROW_COL': 1, 'E_REMAINDER': 2, 'E_FACTOR_MULTIPLE': 2, 'E_NOT_FACTOR': 2, 'E_MISSING_PAIR': 3, 'E_STOP_EARLY': 3,
       'E_ONE_SELF': 3, 'E_DOUBLE_ROOT': 3, 'E_INVERSE': 4, 'E_ONE_EXAMPLE': 6, 'E_SOMETIMES': 6, 'E_BIGGER_MORE': 6,
       'E_COUNTEREX': 7, 'E_PROPOSITION': 8, 'E_SYMBOL': 8, 'E_PERIMETER': 10, 'E_CONSTRAINT': 11, 'E_ODD_COUNT': 12,
       'E_METHOD_SCOPE': 13}
HELP = {'model': 'full', 'guided': 'full', 'guided_faded': 'on_request', 'diagnostic': 'on_request', 'repair': 'on_request',
        'independent': 'none', 'transfer': 'none', 'case': 'none', 'exam': 'none'}
TASKS = []


def T(id, level, phase, comps, skill, context, numbers, mechanic, cue, question, steps, inter, solution, hints, feedback, rubric=None):
    t = {'id': id, 'level': level, 'phase': phase, 'outcomes': ['MAT.6.1.1'],
         'components': ['MAT.6.1.1.' + c for c in comps], 'skill': skill, 'context': context, 'numbers': numbers,
         'mechanic': mechanic}
    if cue:
        t['factoryCue'] = cue
    t.update({'question': question, 'steps': steps, 'interaction': inter, 'solution': solution, 'rubric': rubric or [],
              'hints': hints if HELP[phase] != 'none' else [], 'feedback': feedback,
              'repair': {c: ERR[c] for c in feedback}, 'help': HELP[phase], 'source': 'original'})
    TASKS.append(t)


def A(*steps):
    return {'type': 'adimli', 'steps': list(steps)}


def S(label, opts, role=None, multi=False):
    d = {'type': 'coklu_secim' if multi else 'secim', 'label': label}
    if role:
        d['role'] = role
    out = []
    for o in opts:
        text, tag = o[0], o[1]
        x = {'text': text}
        if tag is True:
            x['correct'] = True
        else:
            x['error'] = tag
        if len(o) > 2 and o[2]:
            x['expr'] = o[2]
        out.append(x)
    d['options'] = out
    return d

# ============================================================ L11 Sipariş Planlayıcı (d, e)
T('060', 11, 'model', 'de', '72 sandıklık siparişte koşulu (5–15) çarpan listesine uygulayarak uygun kutu boylarını bulma', 'fabrika', [72, 10],
  'siparis_planlayici',
  "Sipariş Planlayıcı'da 72 sandık bekler; Usta Nehir 5 ile 15 arasındaki kutu boylarını yeşil çerçeveye alır. 10'luk kutu denenince 7 kutu dolar, 2 sandık banttan düşer.",
  "Sipariş: 72 sandık eşit kutulara konacak; forklift yalnız en az 5, en çok 15 sandıklık kutuyu taşıyabiliyor. Usta Nehir önce 72'nin bütün çarpan çiftlerini yazıyor, sonra koşulu her çarpana uyguluyor. Sen de koşula uyan kutu boylarını seç; sonra 10'luk kutunun neden listede olmadığını seç.",
  ["Usta Nehir'in çarpan çiftlerini izle: 1 × 72, 2 × 36, 3 × 24, 4 × 18, 6 × 12, 8 × 9.",
   "Koşulu (en az 5, en çok 15) her çarpana tek tek uygula.",
   "Uygun kutu boylarını Sipariş Planlayıcı'da işaretle.",
   "10'luk kutuyu bantta dene ve sonucu açıkla."],
  A({'type': 'plan', 'label': 'Koşula uyan kutu boyları', 'n': 72, 'when': '5 <= x <= 15', 'ask': 'all', 'answer': [6, 8, 9, 12]},
    S("10'luk kutu neden yok?", [
        ("72 = 10 × 7 + 2; 10'luk kutularla 7 kutu dolar, 2 sandık kutusuz kalır. Yani 10 çarpan değil", True, 'rem(72, 10) == 2'),
        ("10, 72'nin çarpanıdır; Usta Nehir onu yalnızca unutmuştur, listeye hemen eklenmeli", 'E_REMAINDER', 'is_factor(10, 72)'),
        ("10 koşula uymaz; çünkü 5 ile 15 arasındaki sayılardan biri değildir, dışarıda kalır", 'E_CONSTRAINT', 'not (5 <= 10 <= 15)')], role='gerekce')),
  "Uygun kutu boyları: 6, 8, 9, 12. 72'nin çarpanları 1, 2, 3, 4, 6, 8, 9, 12, 18, 24, 36, 72; bunlardan yalnız 6, 8, 9, 12 koşulu (5–15) sağlar. 10 koşulu sağlar ama 72 = 10 × 7 + 2 olduğundan çarpan değildir. Pratik yol: önce çarpan, sonra koşul.",
  ["Kural: kutu boyu hem 72'nin çarpanı olmalı hem de siparişteki koşulu sağlamalı.",
   "Yöntem: önce bütün çarpan çiftlerini yaz, sonra koşulu her sayıya sırayla uygula.",
   "Çalışılmış adım: 6 × 12 = 72; 6 ve 12, 5 ile 15 arasında, ikisi de uygun. 18 çarpandır ama 15'ten büyük, elenir."],
  {'E_REMAINDER': "Bantta 10'luk kutularla 7 kutu dolar, 2 sandık açıkta kalır. Kalan bırakan sayı çarpan değildir; koşula uyması onu çarpan yapmaz.",
   'E_CONSTRAINT': "10 aslında 5 ile 15 arasındadır, yani koşulu sağlar. Onu eleyen koşul değil, 72'yi kalansız bölmemesidir."})

T('061', 11, 'guided', 'de', '60 sandıkta iki koşulu (çift ve en az 10) çarpanlara uygulama, kutu sayısını bölmeyle bulma', 'fabrika', [60, 12, 4],
  'siparis_planlayici',
  "Planlayıcı rafında 60'ın çarpanları dizilir; 'çift ve en az 10' süzgeci inince 2, 4, 6 sarı yanar ve geri çekilir. 12 seçilince forklift 5 kutu yükler.",
  "Sipariş: 60 sandık. Kutular iki sıralı rafa yerleşeceği için kutu boyu çift sayı olmalı ve kutu en az 10 sandık almalı. 1. adım: koşula uyan bütün kutu boylarını seç. 2. adım: 4'lük kutunun neden elendiğini seç. 3. adım: 12'lik kutu seçilirse kaç kutu gerekir?",
  ["60'ın çarpan çiftlerini yaz: 1 × 60, 2 × 30, 3 × 20, 4 × 15, 5 × 12, 6 × 10.",
   "Her çarpana 'çift mi?' diye sor.",
   "Çift olanlara 'en az 10 mu?' diye sor.",
   "12'lik kutu için kutu sayısını bölmeyle bul."],
  A({'type': 'plan', 'label': 'Çift ve en az 10 olan kutu boyları', 'n': 60, 'when': 'x % 2 == 0 and x >= 10', 'ask': 'all', 'answer': [10, 12, 20, 30, 60]},
    S("4'lük kutu neden elendi?", [
        ("4, 60'ın çarpanı değil; 60 ÷ 4 işleminde kalan çıkar, sandık artar", 'E_REMAINDER', 'not is_factor(4, 60)'),
        ("4 çift ve 60'ın çarpanı ama 10'dan küçük", True, 'is_factor(4, 60) and 4 % 2 == 0 and 4 < 10'),
        ("4 elenmemeli; çift ve 60'ın çarpanı olduğu için ikinci koşula bakmaya gerek yok", 'E_CONSTRAINT', '4 >= 10')]),
    {'type': 'sayi', 'label': '12\'lik kutuyla kaç kutu?', 'expr': '60 // 12', 'answer': 5,
     'traps': [{'value': 48, 'error': 'E_INVERSE', 'expr': '60 - 12'}]}),
  "Uygun boylar: 10, 12, 20, 30, 60 (60'ın çift çarpanları 2, 4, 6, 10, 12, 20, 30, 60; 10'dan küçük olan 2, 4, 6 elenir). 4, 60'ın çarpanıdır ama ikinci koşulu sağlamaz. 12'lik kutuyla 60 ÷ 12 = 5 kutu gerekir.",
  ["Kural: iki koşul varsa bir çarpan ikisini birden sağlamalı.",
   "Yöntem: çarpanları yaz; önce çift olanları ayır, sonra bunlardan 10 ve üstünü bırak.",
   "Çalışılmış adım: 6 çift ve 60'ın çarpanı ama 6 < 10, elenir. 10 çift ve 60 = 10 × 6, kalır. 60 ÷ 12 = 5."],
  {'E_REMAINDER': "60 = 4 × 15; 4'lük kutularla 15 kutu dolar, hiç sandık artmaz. 4 çarpandır; onu eleyen 'en az 10' koşuludur.",
   'E_CONSTRAINT': "Siparişte iki koşul var. 4 birincisini (çift) sağlıyor ama ikincisini (en az 10) sağlamıyor; koşullardan biri atlanınca yanlış kutu seçilir.",
   'E_INVERSE': "60 − 12 = 48 kalan sandık sayısıdır, kutu sayısı değil. Kaç kutu dolduğunu bölme verir: 60 ÷ 12 = 5, çünkü 12 × 5 = 60."})

T('062', 11, 'guided_faded', 'de', '48 sandıkta kalansız kutu boylarını bulup "4\'ten büyük, 24\'ten küçük" koşuluyla sayma', 'fabrika', [48, 5, 6, 7, 8],
  'siparis_planlayici',
  "Kalan Bandı 48 sandığı 5'lik kutulara böler: 9 kutu dolar, 3 sandık banttan düşer. 6'lık kutuda hiç sandık düşmez ve yeşil ışık yanar.",
  "Sipariş: 48 sandık. Kutu boyu 4'ten büyük, 24'ten küçük olmalı. Önce Kalan Bandı'nda 5, 6, 7, 8'i dene ve kalansız olanları seç. Sonra koşula uyan kaç farklı kutu boyu olduğunu bul. En son, koşulun hangi çarpanı dışarıda bıraktığını seç.",
  ["Bantta 5, 6, 7, 8'lik kutuları dene; kalanı oku.",
   "48'in bütün çarpanlarını çift çift düşün.",
   "'4'ten büyük' ve '24'ten küçük' sözlerinde 4 ve 24'ün dahil olmadığını unutma.",
   "Uygun kutu boylarını say."],
  A({'type': 'kalan', 'label': 'Kalansız kutu boyları', 'n': 48, 'tries': [5, 6, 7, 8], 'answer': [6, 8], 'errors': {'remainder': 'E_REMAINDER'}},
    {'type': 'plan', 'label': 'Koşula uyan kutu boyu sayısı', 'n': 48, 'when': '4 < x < 24', 'ask': 'count', 'answer': 4},
    S('Koşul hangi çarpanı dışarıda bıraktı?', [
        ("24; 24 × 2 = 48 olduğu için çarpandır ama '24'ten küçük' değildir", True, 'is_factor(24, 48) and not (24 < 24)'),
        ("Hiçbirini; 4 de uyar, çünkü '4'ten büyük' denince 4'ün kendisi de sayılır", 'E_CONSTRAINT', '4 < 4'),
        ("16; 3 × 16 çiftinde 3 elendiği için eşi 16 da onunla birlikte elenir", 'E_CONSTRAINT', 'not (4 < 16 < 24)')])),
  "Kalansız: 6 ve 8 (48 = 5 × 9 + 3, 48 = 7 × 6 + 6). 48'in çarpanları 1, 2, 3, 4, 6, 8, 12, 16, 24, 48; 4'ten büyük ve 24'ten küçük olanlar 6, 8, 12, 16: 4 kutu boyu. 24 çarpandır ama 'küçük' koşulu onu dışarıda bırakır; 4 de 'büyük' koşuluyla elenir.",
  ["Kural: '4'ten büyük' 4'ü, '24'ten küçük' 24'ü kapsamaz.",
   "Yöntem: önce bütün çarpanları yaz, sonra her birini koşulun iki ucuyla karşılaştır.",
   "Çalışılmış adım: 4 × 12 = 48. 4, '4'ten büyük' değil, elenir; 12 ise 4 ile 24 arasında, kalır."],
  {'E_REMAINDER': "Bantta 5'lik ve 7'lik kutularda sandık düştü (48 = 5 × 9 + 3, 48 = 7 × 6 + 6). Sandık düşüren kutu boyu çarpan değildir.",
   'E_CONSTRAINT': "Koşulun her sözcüğü önemli: '4'ten büyük' 4'ü almaz. Bir çiftteki iki sayı ayrı ayrı denetlenir; 3 elenince 16 elenmez, 16 kendi başına 4 ile 24 arasındadır."})

T('063', 11, 'diagnostic', 'de', '"6\'dan büyük" koşulunu yanlış okuyan çözümü bulma', 'fabrika', [24, 6],
  'ariza_masasi',
  "Arıza Masası'nda iki çalışma kâğıdı yan yana yanar; Tork'un listesindeki 6'lık kutu koşul ışığının altına girince kırmızıya döner.",
  "Sipariş: 24 sandık; kutu boyu 6'dan büyük olmalı. Pırıl 'Uygun 3 kutu boyu var.' diyor, Tork '4 kutu boyu var.' diyor. İkisinin çalışmasını incele: hangisi hatalı? Sonra hatanın nedenini seç.",
  ["İki çalışmadaki çarpan listelerini karşılaştır.",
   "Koşulu ('6'dan büyük') her sayıya uygula.",
   "Hatalı çözümü seç.",
   "Hatanın nedenini seç."],
  A({'type': 'tanilama', 'label': 'Hatalı çözümü bul', 'expr': 'len([x for x in divisors(24) if x > 6])',
     'solutions': [{'by': 'Pırıl', 'value': 3, 'work': "24'ün çarpanları: 1, 2, 3, 4, 6, 8, 12, 24. 6'dan büyük olanlar: 8, 12, 24. Toplam 3 kutu boyu."},
                   {'by': 'Tork', 'value': 4, 'work': "24'ün çarpanları: 1, 2, 3, 4, 6, 8, 12, 24. Uygun olanlar: 6, 8, 12, 24. Toplam 4 kutu boyu."}],
     'wrong': 'Tork', 'error': 'E_CONSTRAINT'},
    S("Tork'un hatası ne?", [
        ("Tork '6'dan büyük' koşulunu '6 ya da daha büyük' diye okudu; 6 çarpandır ama 6'dan büyük değildir", True, 'not (6 > 6)'),
        ("Tork 6'yı yanlış aldı; 6, 24'ün çarpanı değildir, çünkü 24 ÷ 6 kalan bırakır", 'E_REMAINDER', 'not is_factor(6, 24)'),
        ("Tork 1'i de saymalıydı; 1 her sayının çarpanı olduğu için her siparişte uygundur", 'E_ONE_SELF', '1 > 6')])),
  "Hatalı: Tork. 24'ün çarpanlarından 6'dan büyük olanlar 8, 12, 24'tür; 3 kutu boyu. Tork 6'yı da saydı; 6, 24'ün çarpanıdır (24 = 6 × 4) ama '6'dan büyük' değildir. Koşul atlanmış (E_CONSTRAINT).",
  ["Kural: '6'dan büyük' 6'yı içine almaz.",
   "Yöntem: iki listede de çarpanlar doğru mu, sonra koşul doğru uygulanmış mı, ayrı ayrı bak.",
   "Çalışılmış adım: 6 = 6; 6 > 6 yanlış. O hâlde 6 listeye girmemeli."],
  {'E_CONSTRAINT': "Tork'un çarpanları doğru ama koşulu uygularken 6'yı da aldı. '6'dan büyük' 6'nın kendisini kapsamaz; doğru sayı 3'tür.",
   'E_REMAINDER': "24 = 6 × 4, kalan yok; 6 gerçekten 24'ün çarpanıdır. Tork'un sorunu çarpan bulmakta değil, koşulu uygulamakta.",
   'E_ONE_SELF': "1 her sayının çarpanıdır ama 1 > 6 değildir. Siparişte koşul varken 1 de koşula göre elenir."})

T('064', 11, 'independent', 'de', '84 sandıkta 10–30 koşulunu uygulayıp gerekçelendirme', 'fabrika', [84, 42],
  'siparis_planlayici',
  "Planlayıcı 84'ün çarpan çiftlerini gökkuşağı yaylarıyla bağlar; 10–30 süzgeci inince yalnız dört kutu yeşil kalır, 42'lik kutu süzgecin üstünde takılır.",
  "Sipariş: 84 sandık eşit kutulara konacak. Kutu boyu en az 10, en çok 30 sandık olmalı. Uygun bütün kutu boylarını seç; sonra 42'lik kutunun neden seçilmediğini gerekçesiyle belirt.",
  ["84'ün çarpan çiftlerini bul.", "Koşulu her çarpana uygula.", "Uygun kutu boylarını seç.", "42 için gerekçeyi seç."],
  A({'type': 'plan', 'label': 'Uygun kutu boyları', 'n': 84, 'when': '10 <= x <= 30', 'ask': 'all', 'answer': [12, 14, 21, 28]},
    S('42\'lik kutu için gerekçe', [
        ("42, 84'ün çarpanı değildir; 84 ÷ 42 işleminde kalan vardır, sandık artar", 'E_REMAINDER', 'not is_factor(42, 84)'),
        ("42 = 84 ÷ 2 olduğundan 84'ün çarpanıdır ama 30'dan büyük", True, 'is_factor(42, 84) and 42 > 30'),
        ("42, 84'ten küçük olduğu için 84'ün katıdır; katlar kutu boyu olarak kullanılamaz", 'E_FACTOR_MULTIPLE', 'is_factor(84, 42)')], role='gerekce')),
  "Uygun boylar: 12, 14, 21, 28. 84'ün çarpanları 1, 2, 3, 4, 6, 7, 12, 14, 21, 28, 42, 84; 10–30 arasındakiler bu dördüdür. 42, 84'ün çarpanıdır (84 = 42 × 2) ama en çok 30 koşulunu bozar.",
  [],
  {'E_REMAINDER': "84 = 42 × 2, kalan 0; 42 çarpandır. Onu eleyen, kutu boyunun en çok 30 olması koşuludur.",
   'E_FACTOR_MULTIPLE': "42, 84'ün katı değil çarpanıdır: 84, 42'nin katıdır. Kat sayıdan büyük ya da ona eşittir; 42 < 84 olduğu için kat olamaz."})

T('065', 11, 'transfer', 'de', 'Koro dizilişinde iki koşulu (sıradaki kişi 6–20, en az 6 sıra) çarpanlara uygulama', 'koro dizilişi', [90, 18, 6, 20],
  'siparis_planlayici',
  "Sahne çiziminde 18'li sıralar denenir: 5 sıra oluşur, sahne kenarındaki 'en az 6 sıra' tabelası kırmızı yanar; 15'li sıralarda 6 sıra tam dolar.",
  "Okul korosunda 90 öğrenci var ve eşit sıralara dizilecekler. Her sırada en az 6, en çok 20 öğrenci olmalı; sahnede de en az 6 sıra bulunmalı. Bir sıradaki öğrenci sayısı kaç olabilir? Hepsini seç; sonra 18'in neden olmadığını gerekçesiyle belirt.",
  ["90'ın çarpanlarını çift çift bul.", "Birinci koşulu (6–20) uygula.", "Kalan her sayı için sıra sayısını (90 ÷ sayı) hesapla ve ikinci koşulu uygula.", "18 için gerekçeyi seç."],
  A({'type': 'plan', 'label': 'Bir sıradaki öğrenci sayısı', 'n': 90, 'when': '6 <= x <= 20 and 90 // x >= 6', 'ask': 'all', 'answer': [6, 9, 10, 15]},
    S('18 neden olmaz?', [
        ("18, 90'ın çarpanı değildir; çünkü 90'ı 18'e bölünce kalan çıkar", 'E_REMAINDER', 'not is_factor(18, 90)'),
        ("90 ÷ 18 = 5 sıra eder; ikinci koşul en az 6 sıra ister", True, '90 // 18 == 5 and 5 < 6'),
        ("18 olur; 6 ile 20 arasında olduğu için koşullardan birini sağlaması yeterlidir", 'E_CONSTRAINT', '6 <= 18 <= 20 and 90 // 18 >= 6')], role='gerekce')),
  "Olası sayılar: 6, 9, 10, 15. 90'ın çarpanlarından 6–20 arasında olanlar 6, 9, 10, 15, 18; sıra sayıları 15, 10, 9, 6, 5. 18'li sıralarda yalnız 5 sıra olur, ikinci koşul bozulur. 18 çarpandır (90 = 18 × 5) ama iki koşulu birden sağlamaz.",
  [],
  {'E_REMAINDER': "90 = 18 × 5, kalan 0; 18 çarpandır. Sorun kalanda değil, 5 sıranın 'en az 6 sıra' koşulunu sağlamamasında.",
   'E_CONSTRAINT': "Sorudaki iki koşulun ikisi de sağlanmalı. 18 birincisini sağlıyor ama yalnız 5 sıra oluşturuyor; ikinci koşul atlanmış."})

# ============================================================ L12 Tek Kalan Raf (a, b, c, e)
T('066', 12, 'model', 'bce', 'Çarpanları eş eş bağlayarak 36\'nın çarpan sayısını bulma; a × a çiftinde sayıyı bir kez sayma', 'fabrika', [36, 6],
  'tek_raf',
  "Tek Kalan Raf'ta 36'nın çarpanları yaylarla bağlanır; 1–36, 2–18, 3–12, 4–9 raflara çift olarak oturur, 6 tek başına ortadaki rafta kalır.",
  "Usta Nehir 36'nın çarpanlarını sayıyor: 'Her çarpanı eşiyle bağlarım: 1 ile 36, 2 ile 18, 3 ile 12, 4 ile 9. 6'nın eşi yine 6; onu bir kez sayarım.' 36'nın kaç çarpanı var? Sonra ortadaki rafta tek başına kalan sandığın neden tek kaldığını seç.",
  ["Usta Nehir'in bağladığı dört çifti izle.", "6 × 6 çiftinde 6'yı yalnız bir kez say.", "Toplam çarpan sayısını gir.", "Tek kalan rafın nedenini seç."],
  A({'type': 'sayim', 'label': "36'nın çarpan sayısı", 'n': 36, 'answer': 9, 'errors': {'odd': 'E_ODD_COUNT'}},
    S('Neden bir sandık tek kaldı?', [
        ("Çünkü 6 × 6 = 36; 6'nın eşi kendisi, ayrı bir eşi yok", True, '6 * 6 == 36'),
        ("Çünkü 18, 36'nın yarısıdır; yarı olan çarpanın eşi bulunmaz, o yüzden 18 tek kalır", 'E_ODD_COUNT', '18 * 18 == 36'),
        ("Hiçbir sandık tek kalmaz; her çarpanın farklı bir eşi vardır, 36'nın 10 çarpanı olur", 'E_DOUBLE_ROOT', 'nd(36) == 10')])),
  "36'nın 9 çarpanı var: 1, 2, 3, 4, 6, 9, 12, 18, 36. Dört çift 8 çarpan verir; 6 × 6 çiftinde 6 bir kez sayılır: 8 + 1 = 9. Çarpan sayısının tek çıkması, bir çarpanın kendisiyle eşleşmesinden gelir.",
  ["Kural: her çarpan çifti iki çarpan verir; ama a × a çiftinde a bir kez sayılır.",
   "Yöntem: 1'den başlayarak çiftleri bul, çift sayısını 2 ile çarp, a × a varsa 1 çıkar.",
   "Çalışılmış adım: 1–36, 2–18, 3–12, 4–9 → 8 çarpan; 6–6 → 1 çarpan; toplam 9."],
  {'E_ODD_COUNT': "18'in eşi 2'dir (2 × 18 = 36); 18 eşsiz değildir. Eşi kendisi olan sayı 6'dır, çünkü 6 × 6 = 36.",
   'E_DOUBLE_ROOT': "6 × 6 çiftinde 6 iki ayrı çarpan değildir; aynı sayıdır. 6'yı iki kez sayınca 10 çıkar, doğrusu 9'dur."})

T('067', 12, 'guided', 'bc', '24\'ün çarpan çiftlerini sayıp çarpan sayısına geçme; a × a çifti olmayınca sayının çift çıktığını görme', 'fabrika', [24, 5],
  'tek_raf',
  "Raf yaylarıyla 24'ün dört çifti bağlanır: 1–24, 2–12, 3–8, 4–6. 5'lik kutu 24'te 4 sandık düşürür, orta raf boş kalır ve sayaç 8'de durur.",
  "24'ün çarpan sayısını adım adım bulalım. 1. adım: 24'ün kaç çarpan çifti var? 2. adım: 24'ün çarpan sayısını gir. 3. adım: 24 için orta rafın neden boş kaldığını seç.",
  ["1'den başlayarak çiftleri bul: 1 × 24, 2 × 12, 3 × 8, 4 × 6.", "5 × 5 = 25 > 24 olduğu için aramayı durdur.", "Her çift 2 çarpan verir: çift sayısını 2 ile çarp.", "Orta rafın boş kalmasının nedenini seç."],
  A({'type': 'sayi', 'label': 'Çarpan çifti sayısı', 'expr': 'len([x for x in divisors(24) if x * x < 24])', 'answer': 4, 'traps': [{'value': 3, 'error': 'E_STOP_EARLY'}]},
    {'type': 'sayim', 'label': "24'ün çarpan sayısı", 'n': 24, 'answer': 8, 'errors': {'odd': 'E_ODD_COUNT'}},
    S('Orta raf neden boş?', [
        ("Orta raf dolar: 24'te bir çarpan kendisiyle eşleşir, bu yüzden 24'ün çarpan sayısı tektir", 'E_ODD_COUNT', 'any(x[0] == x[1] for x in pairs(24))'),
        ("24 hiçbir sayının kendisiyle çarpımı değil; her çarpanın ayrı bir eşi var", True, 'not any(x[0] == x[1] for x in pairs(24))'),
        ("24 çift sayı olduğu için orta raf boştur; tek sayılarda orta raf hep dolu olur", 'E_ODD_COUNT', 'nd(15) % 2 == 1 and nd(21) % 2 == 1')])),
  "24'ün 4 çarpan çifti var (1 × 24, 2 × 12, 3 × 8, 4 × 6), yani 8 çarpanı var. 4 × 4 = 16 ve 5 × 5 = 25 olduğu için 24 hiçbir sayının kendisiyle çarpımı değildir; orta raf boş kalır, çarpan sayısı çifttir. 15 ve 21 gibi tek sayılarda da orta raf boştur.",
  ["Kural: çarpan sayısı = 2 × (çift sayısı), a × a çifti yoksa.",
   "Yöntem: küçük sayıyı 1'den başlat; kendisiyle çarpımı 24'ü geçince dur.",
   "Çalışılmış adım: 4 × 6 = 24 bulundu; 5 kalan bırakır; 5 × 5 = 25 > 24, dur. 4 çift → 8 çarpan."],
  {'E_STOP_EARLY': "3 × 8'den sonra durunca 4 × 6 çifti kaçar. Küçük sayının kendisiyle çarpımı 24'ü geçene kadar (5 × 5 = 25) aramaya devam et.",
   'E_ODD_COUNT': "Orta rafa ancak a × a çifti iner. 24 için 4 × 4 = 16, 5 × 5 = 25; böyle bir çift yok, bu yüzden 24'ün çarpan sayısı çifttir (8). Tek sayı olmak da orta rafı doldurmaz: 15'in 4 çarpanı var."})

T('068', 12, 'guided_faded', 'abc', 'Çarpan sayısını tek/çift diye sınıflama ve "tek ise a × a" varsayımını destekleyen örneklerle sınama', 'fabrika', [12, 16, 9, 21, 25, 10],
  'tek_raf',
  "Tek Kalan Raf'ta sandık yığınları eş eş eşleşir; 9, 16 ve 25'te ortadaki raf ışığı yanar, 10, 12 ve 21'de ışık sönük kalır.",
  "Çarpan sayısı tek mi, çift mi? 12, 16, 9, 21, 25, 10 sayılarını raflara ayır. Sonra varsayımı sına: 'Çarpan sayısı tek olan her sayı bir sayının kendisiyle çarpımıdır (a × a).' 4, 6, 36, 15, 81 arasından bu varsayımı destekleyen sayıları seç ve varsayımın neden doğru olduğunu seç.",
  ["Her sayının çarpanlarını eş eş bağla.", "Ortada eşsiz kalan çarpan var mı, bak.", "Sayıları raflara ayır.", "Varsayımı örneklerle sına ve gerekçeyi seç."],
  A({'type': 'siniflama', 'label': 'Çarpan sayısı tek mi çift mi?',
     'bins': [{'id': 'tek', 'label': 'Çarpan sayısı tek'}, {'id': 'cift', 'label': 'Çarpan sayısı çift'}],
     'items': [{'text': '12', 'value': 12, 'bin': 'cift'}, {'text': '16', 'value': 16, 'bin': 'tek'}, {'text': '9', 'value': 9, 'bin': 'tek'},
               {'text': '21', 'value': 21, 'bin': 'cift'}, {'text': '25', 'value': 25, 'bin': 'tek'}, {'text': '10', 'value': 10, 'bin': 'cift'}],
     'rule': "'tek' if nd(x) % 2 == 1 else 'cift'"},
    {'type': 'varsayim', 'label': 'Varsayımı sına', 'claim': 'C_ODD_COUNT_SQUARE', 'domain': [1, 100], 'verdict': 'her_zaman',
     'pick': {'from': [4, 6, 36, 15, 81], 'answer': [4, 36, 81], 'want': 'support'}},
    S('Varsayım neden doğru?', [
        ("Her zaman doğru: çarpanlar eş eş gelir, tek kalan ancak eşi kendisi olan çarpandır", True),
        ("Bazen doğru: 9 ile 25 uydu ama 21'in çarpan sayısı da tektir", 'E_ODD_COUNT', 'nd(21) % 2 == 1'),
        ("Her zaman doğru, çünkü 9, 16 ve 25'te tuttu; üç örnek tutunca başka gerekçe gerekmez", 'E_ONE_EXAMPLE')])),
  "Tek: 16 (5), 9 (3), 25 (3). Çift: 12 (6), 21 (4), 10 (4). Destekleyenler: 4 = 2 × 2, 36 = 6 × 6, 81 = 9 × 9 (çarpan sayıları 3, 9, 5). Gerekçe: çarpanlar eş eş eşlenir; eşsiz kalan ancak a × a'daki a olabilir. Örnekler destek verir, kanıt eşleme gerekçesidir.",
  ["Kural: çarpan sayısı tekse bir çarpan eşsiz kalmıştır.",
   "Yöntem: 21'i dene: 1–21, 3–7; eşsiz çarpan yok, 4 çarpan.",
   "Çalışılmış adım: 16: 1–16, 2–8, 4–4 → 4 bir kez sayılır, 5 çarpan (tek); 16 = 4 × 4."],
  {'E_ODD_COUNT': "21'in çarpanları 1, 3, 7, 21: iki çift, 4 çarpan; sayı çifttir. 21'in tek sayı olması çarpan sayısını tek yapmaz.",
   'E_ONE_EXAMPLE': "Üç örnek varsayımı destekler ama 100 sayının hepsini göstermez. Kanıt, eşleme gerekçesidir: çarpanlar eş eş gelir, eşsiz kalan yalnız a × a'daki a olabilir."})

T('069', 12, 'diagnostic', 'bc', '16\'nın çarpanlarında 4 × 4 çiftinde 4\'ü iki kez yazan çözümü bulma ve doğru sayma', 'fabrika', [16, 4],
  'ariza_masasi',
  "Arıza Masası'nda 16 sandık 4 × 4 kare palete dizilir; Pırıl'ın listesinde 4 iki kez parlar, Tork'un listesi raflara tam oturur.",
  "16'nın çarpanlarını Pırıl ve Tork yazdı. Pırıl: 1, 2, 4, 4, 8, 16 (6 çarpan). Tork: 1, 2, 4, 8, 16 (5 çarpan). Hangisi hatalı, hatası ne? Sonra 16'nın çarpan sayısını gir.",
  ["İki listeyi çarpan çiftleriyle karşılaştır.", "Bir sayının iki kez yazılıp yazılmadığına bak.", "Hatalı çözümü ve hata türünü seç.", "Doğru çarpan sayısını gir."],
  A({'type': 'tanilama', 'label': 'Hatalı çözümü bul', 'n': 16,
     'solutions': [{'by': 'Pırıl', 'list': [1, 2, 4, 4, 8, 16], 'work': "1 × 16, 2 × 8, 4 × 4 → 1, 16, 2, 8, 4, 4. Toplam 6 çarpan."},
                   {'by': 'Tork', 'list': [1, 2, 4, 8, 16], 'work': "1 × 16, 2 × 8, 4 × 4. 4 × 4'te 4 bir kez yazılır. Toplam 5 çarpan."}],
     'wrong': 'Pırıl', 'error': 'E_DOUBLE_ROOT'},
    {'type': 'sayim', 'label': "16'nın çarpan sayısı", 'n': 16, 'answer': 5, 'errors': {'odd': 'E_ODD_COUNT'}}),
  "Hatalı: Pırıl. 4 × 4 çiftinde 4 tek bir çarpandır; iki kez yazılmaz. 16'nın çarpanları 1, 2, 4, 8, 16: 5 çarpan (tek), çünkü 16 = 4 × 4.",
  ["Kural: bir listede aynı sayı iki kez yer almaz.",
   "Yöntem: her çifti yaz; iki sayısı aynı olan çifti bul.",
   "Çalışılmış adım: 2 × 8 iki çarpan verir (2 ve 8); 4 × 4 yalnız bir çarpan verir (4)."],
  {'E_DOUBLE_ROOT': "Pırıl 4 × 4 çiftindeki 4'ü iki kez yazdı. 4 aynı sayıdır, bir kez sayılır; 16'nın 6 değil 5 çarpanı vardır.",
   'E_ODD_COUNT': "16'nın çarpanları 1, 2, 4, 8, 16'dır. 4 × 4'teki 4'ü iki kez saymak ya da 'çarpan sayısı hep çifttir' demek yanlış sonuç verir; doğrusu 5."})

T('070', 12, 'independent', 'be', '100\'ün çarpan sayısını bulma ve tek çıkmasını 10 × 10 çiftiyle gerekçelendirme', 'fabrika', [100, 10],
  'tek_raf',
  "Tek Kalan Raf'ta 100'ün çiftleri yaylarla bağlanır; 10 × 10 çifti ortadaki rafa tek sandık olarak iner, sayaç tek sayıda durur.",
  "Sipariş: 100 sandık. 100'ün kaç çarpanı var (kaç farklı kutu boyuyla kalansız paketlenebilir)? Bulduğun sayının tek mi çift mi olduğunu gerekçesiyle seç.",
  ["100'ün çarpan çiftlerini bul.", "a × a çifti var mı, bak.", "Çarpan sayısını gir.", "Gerekçeyi seç."],
  A({'type': 'sayim', 'label': "100'ün çarpan sayısı", 'n': 100, 'answer': 9, 'errors': {'odd': 'E_ODD_COUNT'}},
    S('Çarpan sayısı tek mi çift mi?', [
        ("Tek; çünkü 100 çift sayıdır ve çift sayıların çarpan sayısı hep tektir", 'E_SOMETIMES', 'nd(12) % 2 == 1 and nd(100) % 2 == 1'),
        ("Çift; 1 × 100, 2 × 50, 4 × 25, 5 × 20, 10 × 10 beş çift eder, 5 × 2 = 10 çarpan", 'E_ODD_COUNT', 'nd(100) == 10'),
        ("Tek; 10 × 10 çiftinde 10 bir kez sayılır, diğer dört çift 8 çarpan verir: 8 + 1 = 9", True, 'nd(100) == 9 and 10 * 10 == 100')], role='gerekce')),
  "100'ün 9 çarpanı var: 1, 2, 4, 5, 10, 20, 25, 50, 100. Dört çift (1–100, 2–50, 4–25, 5–20) 8 çarpan verir; 10 × 10'da 10 bir kez sayılır: 9, tek. Çift sayı olmak tek yapmaz (12'nin 6 çarpanı var).",
  [],
  {'E_SOMETIMES': "Çift sayıların çarpan sayısı her zaman tek değildir: 12'nin 6 çarpanı var. 100'ünki tek, çünkü 100 = 10 × 10.",
   'E_ODD_COUNT': "10 × 10 çiftinde 10 iki ayrı çarpan değildir. 4 çift × 2 = 8, artı 10: 9 çarpan."})

T('071', 12, 'transfer', 'abe', 'Sergide 120 fotoğrafın dikdörtgen düzenlerini çarpan sayısıyla bulma ve çift çıkmasını açıklama', 'sergi', [120, 10, 11],
  'tek_raf',
  "Sergi duvarında 120 çerçeve eş eş yerleşir; hiçbir çerçeve kendi eşiyle üst üste binmez, sayaç 16'da durur.",
  "Bir sergide 120 fotoğraf, her sırada eşit sayıda olacak biçimde dikdörtgen düzende asılacak. Bir sıradaki fotoğraf sayısı kaç farklı değer alabilir? Sonra bu sayının neden çift çıktığını çarpanları eşleyerek kendi cümlelerinle açıkla. Yazın yalnız bu cihazda kalır.",
  ["120'nin çarpan çiftlerini bul.", "Çarpan sayısını gir.", "120'nin bir sayının kendisiyle çarpımı olup olmadığını denetle.", "Açıklamanı yaz."],
  A({'type': 'sayim', 'label': 'Bir sıradaki fotoğraf sayısı kaç farklı değer alır?', 'n': 120, 'answer': 16, 'errors': {'odd': 'E_ODD_COUNT'}},
    {'type': 'yazma', 'label': 'Neden çift?', 'role': 'gerekce',
     'prompt': "120'nin çarpan sayısının neden çift olduğunu, çarpanları eşleyerek açıkla.",
     'example': "120'nin çarpanları 1–120, 2–60, 3–40, 4–30, 5–24, 6–20, 8–15, 10–12 diye eş eş gider. 10 × 10 = 100, 11 × 11 = 121; 120 bir sayının kendisiyle çarpımı değil, eşsiz çarpan kalmaz. 8 çift × 2 = 16, çift."}),
  "16 değer: 1, 2, 3, 4, 5, 6, 8, 10, 12, 15, 20, 24, 30, 40, 60, 120. Sekiz çift (1–120 … 10–12) var; 10 × 10 = 100 ve 11 × 11 = 121 olduğundan 120 = a × a değildir, eşsiz çarpan yoktur; 8 × 2 = 16 çifttir.",
  [],
  {'E_ODD_COUNT': "120'de eşi kendisi olan çarpan yok (10 × 10 = 100, 11 × 11 = 121). Sekiz çiftin her biri 2 çarpan verir: 16."},
  rubric=["Çarpanları eş eş eşlediğini en az iki çift örnekle gösterir.",
          "120'nin bir sayının kendisiyle çarpımı olmadığını gerekçelendirir (10 × 10 = 100, 11 × 11 = 121).",
          "Çift sayısı ile çarpan sayısı arasındaki ilişkiyi kurar (8 çift → 16 çarpan).",
          "Sonucu açık bir cümleyle söyler."])

# ============================================================ L13 Yöntem Masası (c, f)
T('072', 13, 'model', 'cf', 'Alan modeli (palet) yönteminin hangi önermeyi doğrulamaya uyduğunu değerlendirme', 'fabrika', [39, 3, 13],
  'yontem_masasi',
  "Usta Nehir 3 satır seçer; pres 13 sütun doldurur, boş göz kalmaz. Yöntem Masası'nda 'alan modeli' kartı yanar ve önerme kartlarına doğru kayar.",
  "Usta Nehir 39 sandığı 3 satıra dizdi ve paletin tam dolduğunu gösterdi: '3 × 13 = 39, demek ki 3 ve 13 çarpan.' Sonra soruyor: 'Bu palet yöntemi başka hangi önermeyi doğrulamaya yarar?' Önce paleti kur, sonra yöntemin uyduğu önermeyi seç.",
  ["3 satırı seç; presin kaç sütun doldurduğunu izle.", "Usta Nehir'i dinle: tam dolu dikdörtgen, bir çarpan çiftidir.", "Önerme kartlarını oku; palet her birinde neyi gösterebilir, düşün.", "Yöntemin uyduğu önermeyi seç."],
  A({'type': 'palet', 'label': '39 sandık, 3 satır', 'n': 39, 'mode': 'rows', 'rows': 3, 'answer': [[3, 13]], 'errors': {'remainder': 'E_REMAINDER'}},
    S('Palet yöntemi hangi önermeye uyar?', [
        ("'a × b = n ise a ve b, n'nin çarpanıdır.' Her a × b paleti tam dolu dikdörtgen olur", True),
        ("'Her sayının çarpan sayısı çifttir.' Bir palet iki çarpan gösterdiği için bunu da kanıtlar", 'E_METHOD_SCOPE', 'nd(36) % 2 == 0'),
        ("'Büyük sayının çarpanı daha çoktur.' 39'un paletini 36'nınkiyle karşılaştırmak bunu her sayı için gösterir", 'E_METHOD_SCOPE', 'nd(39) > nd(36)')])),
  "3 × 13 = 39 paleti tam dolar. Alan modeli 'a × b = n ise a ve b çarpandır' önermesine uyar: a satır, b sütunluk her palet n sandıkla tam dolar. Çarpan sayısının çift olduğunu göstermez (36'nın 9 çarpanı var); iki sayıyı karşılaştırmak da 'her sayı' için kanıt olmaz (39'un 4, 36'nın 9 çarpanı var).",
  ["Kural: bir yöntem, gösterdiği ilişki önermedeki ilişkiyle aynıysa o önermeye uyar.",
   "Yöntem: önce paletin ne gösterdiğini söyle (tam dolu dikdörtgen = çarpan çifti), sonra önermenin ne istediğine bak.",
   "Çalışılmış adım: 'a × b = n' bir dikdörtgendir, palet bunu doğrudan gösterir. 'Çarpan sayısı' ise bütün çiftleri saymayı ister; tek palet yetmez."],
  {'E_REMAINDER': "39 = 3 × 13; 3 satırla pres 13 sütun doldurur, boş göz kalmaz. Kalan yoksa satır sayısı çarpandır.",
   'E_METHOD_SCOPE': "Bir palet yalnız bir çarpan çiftini gösterir. Çarpan sayısı hakkında ya da bütün sayıları karşılaştıran bir önerme için tek palet yetmez; 36'nın 9 çarpanı var ve 39'dan çok."})

T('073', 13, 'guided', 'cf', 'Tek karşı örnek yönteminin yalnız çürütmeye yaradığını, kanıtlamaya yaramadığını değerlendirme', 'fabrika', [10, 9, 14, 16, 15],
  'yontem_masasi',
  "Karşı Örnek Tezgâhı'nda 9 sandık 3 × 3 dizilir; 'çarpan sayısı çift' kartı kırmızı damga yer. Yöntem Masası'nda 'tek karşı örnek' kartı açılır.",
  "Varsayım: 'Her sayının çarpan sayısı çifttir.' 1. adım: 10, 9, 14, 16, 15 arasından karşı örnekleri seç. 2. adım: Tek bir karşı örnek bu varsayımı çürütmeye yetti. Aynı 'tek karşı örnek' yöntemi, 'Bir sayının en büyük çarpanı kendisidir.' önermesini kanıtlamaya yarar mı?",
  ["Her sayının çarpanlarını eş eş say.", "Çarpan sayısı tek olanları karşı örnek olarak seç.", "Yöntemin ne işe yaradığını düşün: çürütmek mi, kanıtlamak mı?", "Kararını seç."],
  A({'type': 'varsayim', 'label': 'Karşı örnekleri seç', 'claim': 'C_EVEN_COUNT', 'domain': [1, 100], 'verdict': 'bazen',
     'pick': {'from': [10, 9, 14, 16, 15], 'answer': [9, 16], 'want': 'counter'}},
    S('Yöntem başka önermeye uyar mı?', [
        ("Evet; birkaç sayı dener, karşı örnek bulamazsak önerme bütün sayılar için kanıtlanmış olur", 'E_METHOD_SCOPE'),
        ("Hayır; karşı örnek yalnız çürütür. Bu önerme hep doğru, genel gerekçe ister", True, 'max(divisors(9)) == 9 and max(divisors(100)) == 100'),
        ("Evet; 9 burada da karşı örnek olur, çünkü 9'un en büyük çarpanı 9 değil 3'tür ve önerme çürür", 'E_COUNTEREX', 'max(divisors(9)) == 3')])),
  "Karşı örnekler: 9 (3 çarpan) ve 16 (5 çarpan); 10, 14, 15'in 4'er çarpanı var. Tek karşı örnek bir 'her zaman' iddiasını çürütür ama hiçbir önermeyi kanıtlamaz. 'En büyük çarpan kendisidir' her zaman doğrudur (9'un en büyük çarpanı 9); gerekçe: çarpan sayıdan büyük olamaz ve sayı kendisinin çarpanıdır.",
  ["Kural: bir karşı örnek 'her zaman' iddiasını çürütür; karşı örnek bulamamak kanıt değildir.",
   "Yöntem: yeni önermede karşı örnek var mı, bak; yoksa genel bir gerekçe ara.",
   "Çalışılmış adım: 9'un çarpanları 1, 3, 9; en büyüğü 9. Önerme 9'da da tutuyor; yani 9 burada karşı örnek değil."],
  {'E_METHOD_SCOPE': "Karşı örnek bulamamak, bütün sayılara bakılmadan kanıt sayılmaz. Bu yöntem yalnız çürütmeye yarar; kanıt için genel bir gerekçe gerekir.",
   'E_COUNTEREX': "9'un çarpanları 1, 3, 9; en büyüğü 9'un kendisi. Önerme 9'da tutuyor, yani 9 onu destekler, çürütmez."})

T('074', 13, 'guided_faded', 'cf', 'Kalan bandının tek sayıyı sınamaya yaradığını, genel önermeyi tek başına kanıtlamadığını değerlendirme', 'fabrika', [74, 2, 3, 4, 37],
  'yontem_masasi',
  "Kalan Bandı 74 sandığı 3'lük kutulara böler: 24 kutu dolar, 2 sandık banttan düşer. 37'lik kutuda bant boş kalır ve yeşil ışık yanar.",
  "Kalan Bandı ile 74'ü 2, 3, 4, 37'lik kutulara böl ve çarpanları seç. Sonra karar ver: Kalan bandı, 'Her çift sayının çarpanları arasında 2 vardır.' önermesini doğrulamak için tek başına yeter mi?",
  ["Bantta her kutu boyunu dene; kalanı oku.", "Kalansız olanları seç.", "Bantın tek seferde kaç sayıyı sınadığını düşün.", "Kararını seç."],
  A({'type': 'kalan', 'label': '74 için kalansız kutu boyları', 'n': 74, 'tries': [2, 3, 4, 37], 'answer': [2, 37], 'errors': {'remainder': 'E_REMAINDER'}},
    S('Kalan bandı bu önerme için yeter mi?', [
        ("Yeter; 74'te 2 kalansız çıktı, 2 ile bölünen bir çift sayı bulunca bütün çift sayılar için de gösterilmiş olur", 'E_ONE_EXAMPLE'),
        ("Tek başına yetmez; bant sayıları tek tek dener. Çift sayı 2 × (bir sayı) diye yazılır", True),
        ("Yetmez; kalan bandı yalnız tek sayılarda çalışır, çift sayılarda kalan hep 0 çıkar", 'E_METHOD_SCOPE', 'rem(74, 4) == 0')])),
  "Kalansız: 2 ve 37 (74 = 3 × 24 + 2, 74 = 4 × 18 + 2). Kalan bandı bir sayıyı bir kutu boyuyla sınar; bütün çift sayılar için tek başına yetmez. Genel gerekçe: çift sayı tanım gereği 2 × (bir doğal sayı) biçimindedir, bu yüzden 2 her çift sayının çarpanıdır. Bant çift sayılarda da kalan gösterir (74'te 4'lük kutuda 2 kalır).",
  ["Kural: bir sayıda yapılan sınama yalnız o sayı için bilgi verir.",
   "Yöntem: önermede 'her' sözcüğü varsa, tek tek denemek yerine bütün sayılara uyan bir neden ara.",
   "Çalışılmış adım: 74 = 2 × 37, 58 = 2 × 29; her çift sayı 2 × (bir sayı) diye yazılır. Neden budur, bant yalnız örnek verir."],
  {'E_REMAINDER': "Bantta 3'lük ve 4'lük kutularda 2 sandık düştü. Sandık düşüren kutu boyu 74'ün çarpanı değildir.",
   'E_ONE_EXAMPLE': "74 tek bir örnektir. Bir örnekte tutması, bütün çift sayılar için gösterildiği anlamına gelmez; genel gerekçe gerekir.",
   'E_METHOD_SCOPE': "Bant çift sayılarda da çalışır: 74'ü 4'lük kutulara bölünce 2 sandık kalır. Sorun bantın çalışması değil, tek seferde yalnız bir sayıyı sınaması."})

T('075', 13, 'diagnostic', 'cf', 'Çift eşleme yöntemini a × a sayısına uyarlamadan taşıyan çözümü bulma', 'fabrika', [36, 48, 6],
  'ariza_masasi',
  "Arıza Masası'nda 36'nın çarpan yayları çizilir; 6 × 6 yayı kendi üstüne kıvrılır, Tork'un sayacı 10'da, Pırıl'ın sayacı 9'da durur.",
  "Pırıl ile Tork 48'in çarpanlarını 'her çarpanın ayrı bir eşi var, çift sayısını 2 ile çarp' yöntemiyle saymıştı (5 çift → 10 çarpan). Şimdi aynı yöntemi 36'ya uyguladılar. Pırıl: 9 çarpan. Tork: 10 çarpan. Hangisi hatalı? Sonra yöntemin 36'ya nasıl uyarlanacağını seç.",
  ["İki çalışmayı oku.", "36'nın çiftlerinde iki sayısı aynı olan çifti bul.", "Hatalı çözümü seç.", "Yöntemin uyarlamasını seç."],
  A({'type': 'tanilama', 'label': 'Hatalı çözümü bul', 'expr': 'nd(36)',
     'solutions': [{'by': 'Pırıl', 'value': 9, 'work': "1 × 36, 2 × 18, 3 × 12, 4 × 9, 6 × 6 → 5 çift. 6 × 6'da 6 bir kez sayılır: 4 × 2 + 1 = 9."},
                   {'by': 'Tork', 'value': 10, 'work': "1 × 36, 2 × 18, 3 × 12, 4 × 9, 6 × 6 → 5 çift. 48'deki gibi 5 × 2 = 10."}],
     'wrong': 'Tork', 'error': 'E_METHOD_SCOPE'},
    S('Yöntem 36\'ya nasıl uyar?', [
        ("Yöntem 36'ya hiç uymaz; 36 için çarpanları tek tek bölerek baştan bulmak gerekir", 'E_METHOD_SCOPE'),
        ("Yöntem uyar ama değişir: a × a çiftinde aynı sayı bir kez sayılır; 4 çift × 2 + 1 = 9 çarpan", True, 'nd(36) == 2 * len(pairs(36)) - 1'),
        ("Yöntem aynen uyar; 6 iki kez yazılınca 10 çarpan çıkar, Pırıl 6'yı unutmuştur", 'E_DOUBLE_ROOT', 'nd(36) == 2 * len(pairs(36))')])),
  "Hatalı: Tork. Çift eşleme yöntemi 36'ya uyar ama bir uyarlama ister: 6 × 6 çiftinde iki ayrı çarpan yoktur. 4 çift × 2 + 1 = 9. Tork, 48'de doğru olan '× 2' adımını 36'ya olduğu gibi taşıdı.",
  ["Kural: bir yöntem yeni sayıya taşınırken adımlarının orada da doğru olup olmadığı denetlenir.",
   "Yöntem: 48'in çiftlerinde aynı sayı iki kez var mı? 36'nınkinde var mı? Karşılaştır.",
   "Çalışılmış adım: 48'de 6 × 8 farklı sayılar; 36'da 6 × 6 aynı sayı. '× 2' adımı 36'da 1 fazla sayar."],
  {'E_METHOD_SCOPE': "Yöntem 36'da da işe yarar; yalnız 6 × 6 çifti tek çarpan verir. Yöntemi atmak da, olduğu gibi taşımak da yanlıştır; uyarlamak gerekir.",
   'E_DOUBLE_ROOT': "6 × 6'daki 6 tek bir sayıdır; iki kez yazılırsa 10 çıkar. 36'nın çarpanları 1, 2, 3, 4, 6, 9, 12, 18, 36: 9 tane."})

T('076', 13, 'independent', 'cf', '77\'nin bütün palet düzenlerini kurma ve tek paletin "başka çarpan yok" demeye yetmediğini gerekçelendirme', 'fabrika', [77, 7, 11],
  'yontem_masasi',
  "Palet Presi 77 sandığı 7 satıra dizer, 11 sütun dolar. Yöntem Masası'nda 'başka çarpan yok' kartı gri kalır, 2'den 8'e satır düğmeleri yanıp söner.",
  "77 sandığın bütün palet düzenlerini (çarpan çiftlerini) kur. Bir çırak diyor: '7 × 11 paleti tam doldu; bu yöntemle 77'nin başka çarpanı olmadığını da göstermiş oldum.' Bu görüş doğru mu? Gerekçeni seç.",
  ["77'nin çarpan çiftlerini bul.", "Bütün paletleri kur.", "Tek paletin neyi gösterdiğini düşün.", "Gerekçeyi seç."],
  A({'type': 'palet', 'label': "77'nin bütün paletleri", 'n': 77, 'mode': 'all', 'answer': [[1, 77], [7, 11]], 'errors': {'remainder': 'E_REMAINDER', 'rotated': 'E_ROW_COL'}},
    S('Çırağın görüşü doğru mu?', [
        ("Doğru; tam dolan bir palet bulunca sayının bütün çarpanları ortaya çıkmış olur", 'E_METHOD_SCOPE'),
        ("Yanlış; bir palet yalnız iki çarpanı gösterir. 'Başka yok' için 8'e kadar her satır denenmeli", True, '[x for x in [2, 3, 4, 5, 6, 8] if 77 % x == 0] == []'),
        ("Yanlış; 11 × 7 paleti ayrı bir düzen olduğu için 77'nin en az üç farklı çarpan çifti vardır, bu da yeni çarpan demektir", 'E_ROW_COL', 'len(pairs(77)) >= 3')], role='gerekce')),
  "Paletler: 1 × 77 ve 7 × 11. Tek bir palet yalnız o iki çarpanı gösterir; 'başka çarpan yok' demek için 1'den 8'e kadar her satır denenmeli (8 × 8 = 64 ≤ 77, 9 × 9 = 81 > 77). 2, 3, 4, 5, 6, 8 kalan bırakır; 11 × 7 aynı çiftin döndürülmüşüdür.",
  [],
  {'E_REMAINDER': "Kalan bırakan satır sayısıyla palet tam dolmaz; o satır sayısı çarpan değildir. 77'de yalnız 1 ve 7 satırla palet tam dolar (küçük sayı olarak).",
   'E_ROW_COL': "11 × 7, 7 × 11 paletinin döndürülmüşüdür; yeni çarpan getirmez. 77'nin yalnız iki çifti var: 1 × 77, 7 × 11.",
   'E_METHOD_SCOPE': "Bir palet yalnız kendi çiftini gösterir. 'Başka çarpan yok' gibi bir önerme için bütün olası satırları (8'e kadar) denemek gerekir."})

T('077', 13, 'transfer', 'cf', 'Fidan dikiminde bölme yönteminin genel bir önermeyi kanıtlamaya yetmediğini değerlendirme', 'fidan dikimi', [105, 63, 35],
  'yontem_masasi',
  "Bahçe planında 105 fidan 7'li sıralara dizilir, 15 sıra tam dolar; 2'li sıralarda bir fidan açıkta kalır ve bahçe kapısında soru işareti belirir.",
  "Okul bahçesine 105 fidan eşit sıralar hâlinde dikilecek. Önce 105'i 2, 3, 5, 7, 9'a bölerek kalansız olanları seç. Bir öğrenci bu bölme yöntemiyle 'Tek sayıların çift çarpanı yoktur.' önermesini kanıtlamak istiyor. Önermeyi destekleyen örnekleri seç ve yöntemin yetip yetmediğine karar ver.",
  ["105'i her sayıya böl; kalanı yaz.", "Kalansız olanları seç.", "Önermeyi destekleyen tek sayıları seç.", "Yöntem hakkında kararını seç."],
  A({'type': 'kalan', 'label': '105 için kalansız sayılar', 'n': 105, 'tries': [2, 3, 5, 7, 9], 'answer': [3, 5, 7], 'errors': {'remainder': 'E_REMAINDER'}},
    {'type': 'varsayim', 'label': 'Destekleyen örnekleri seç', 'claim': 'C_ODD_NO_EVEN', 'domain': [1, 100], 'verdict': 'her_zaman',
     'pick': {'from': [105, 63, 50, 35, 44], 'answer': [35, 63, 105], 'want': 'support'}},
    S('Bölme yöntemi yeter mi?', [
        ("Yeter; 105, 63 ve 35'te çift çarpan çıkmadı, üç örnek bütün tek sayılar için kanıttır", 'E_ONE_EXAMPLE'),
        ("Yetmez; örnekler yalnız destekler. Genel gerekçe: çift bir çarpan olsaydı sayının kendisi de çift olurdu", True),
        ("Yetmez; 50 ve 44'ün çift çarpanları var, bu iki sayı önermeye karşı örnektir", 'E_COUNTEREX', 'any(x % 2 == 1 for x in [50, 44])')], role='gerekce')),
  "Kalansız: 3, 5, 7 (105 = 2 × 52 + 1, 105 = 9 × 11 + 6). Destekleyenler: 35, 63, 105. Bölme yöntemi her seferinde bir sayıyı sınar; örnekler destek verir ama kanıt değildir. Genel gerekçe: çift bir sayı bir sayının çarpanıysa o sayı (çift) × (bir sayı) olur, yani çifttir. 50 ve 44 çift olduğu için önermenin konusu değildir.",
  [],
  {'E_REMAINDER': "105'i 2'ye bölünce 1, 9'a bölünce 6 kalır; kalan bırakan sayı çarpan değildir.",
   'E_ONE_EXAMPLE': "Üç örnek önermeyi destekler ama sonsuz sayıda tek sayı var. Kanıt için bütün tek sayılara uyan bir gerekçe gerekir.",
   'E_COUNTEREX': "50 ve 44 çift sayılardır; önerme yalnız tek sayılardan söz eder. Çift sayılar bu önermenin ne karşı örneği ne destekleyicisidir."})

# ============================================================ L14 VAKA 2 — Büyük Fabrika Fuarı (a–f)
T('078', 14, 'case', 'cde', 'Fuarda 96 sandık için koşullu kutu boyu ve 96 m² stant için en kısa çit', 'fabrika', [96, 8, 12],
  'cevre_tezgahi',
  "Fuar alanında Planlayıcı 96 sandık için 10–30 süzgecini açar; yanında 96 m²'lik stant Çevre Tezgâhı'nda 8 × 12 düzenine oturunca çit makarası en az açılır.",
  "Fuar siparişi: 96 sandık eşit kutulara konacak; kutu boyu 10 ile 30 arasında olmalı. Ayrıca 96 m² alanlı dikdörtgen bir stant kurulacak; kenarlar tam sayı metre, çevresine en kısa çit çekilecek. Uygun kutu boylarını seç, en kısa çiti bul ve gerekçeni seç.",
  ["96'nın çarpan çiftlerini bul.", "Kutu koşulunu uygula.", "Her çiftin çevresini hesapla, en kısasını seç.", "Gerekçeyi seç."],
  A({'type': 'plan', 'label': 'Uygun kutu boyları', 'n': 96, 'when': '10 <= x <= 30', 'ask': 'all', 'answer': [12, 16, 24]},
    {'type': 'cevre', 'label': 'En kısa çit', 'n': 96, 'ask': 'min', 'answer': {'pair': [8, 12], 'perimeter': 40},
     'errors': {'area': 'E_PERIMETER', 'wrong_pair': 'E_PERIMETER'}},
    S('En kısa çitin gerekçesi', [
        ("8 × 12: kenarlar birbirine en yakın çift; çevre 2 × (8 + 12) = 40 m", True, 'per_min(96) == per(8, 12) == 40'),
        ("1 × 96: 1 m'lik kenar en kısa kenar olduğu için çit de en kısa olur, çevre en azdır", 'E_PERIMETER', 'per(1, 96) == per_min(96)'),
        ("Hepsi aynı: alan 96 m² olduğu sürece her dikdörtgenin çevresi de 96 m olur", 'E_PERIMETER', 'per(8, 12) == 96')], role='gerekce')),
  "Kutu boyları: 12, 16, 24 (96'nın 10–30 arasındaki çarpanları). Çiftler 1 × 96, 2 × 48, 3 × 32, 4 × 24, 6 × 16, 8 × 12; çevreleri 194, 100, 70, 56, 44, 40. En kısa çit 8 × 12, 40 m: kenarlar birbirine yaklaştıkça çevre kısalır.",
  [],
  {'E_PERIMETER': "Alan aynı kalsa da çevre değişir: 1 × 96'nın çevresi 194 m, 8 × 12'ninki 40 m. Kısa bir kenar uzun bir eş ister; en kısa çit kenarları birbirine en yakın çiftte olur."})

T('079', 14, 'case', 'ab', '"Kendisi hariç en büyük çarpan yarısıdır" varsayımını 58 ve başka sayılarla sınama', 'fabrika', [58, 35, 49, 22, 27],
  'varsayim_panosu',
  "Fuarın Varsayım Panosu'nda 58 sandık 2 × 29 dizilir; 'yarısı en büyük' kartı 58'de yeşil, 35'te kırmızı yanar.",
  "Fuar ziyaretçisi bir varsayım bırakmış: 'Bir sayının kendisi hariç en büyük çarpanı o sayının yarısıdır.' Önce 58'de dene. Sonra 58, 35, 49, 22, 27 arasından karşı örnekleri seç ve varsayımın doğruluk değerini gerekçesiyle seç.",
  ["58'in kendisi hariç en büyük çarpanını bul.", "Her sayıda kendisi hariç en büyük çarpanı yarısıyla karşılaştır.", "Karşı örnekleri seç.", "Gerekçeyi seç."],
  A({'type': 'varsayim', 'label': 'Karşı örnekleri seç', 'claim': 'C_HALF_IS_MAX', 'domain': [1, 100], 'verdict': 'bazen',
     'pick': {'from': [58, 35, 49, 22, 27], 'answer': [27, 35, 49], 'want': 'counter'}},
    S('Varsayımın doğruluk değeri', [
        ("Bazen doğru: 58 ve 22 gibi çift sayılarda uyar; 35'in en büyük çarpanı 7", True, 'max([x for x in divisors(35) if x < 35]) == 7'),
        ("Her zaman doğru: 58'de 29 en büyük çarpan çıktı, 22'de de 11 çıktı; iki örnek yeterince güçlü", 'E_ONE_EXAMPLE', 'max([x for x in divisors(27) if x < 27]) * 2 == 27'),
        ("Hiçbir zaman doğru değil: 35, 49 ve 27 karşı örnek olduğuna göre varsayım hiçbir sayıda tutmaz", 'E_SOMETIMES', 'not is_factor(29, 58)')], role='gerekce')),
  "58'in kendisi hariç en büyük çarpanı 29 = 58 ÷ 2; varsayım 58'de tutar. Karşı örnekler: 35 (en büyüğü 7), 49 (7), 27 (9). 22'de tutar (11). Varsayım bazen doğrudur: çift sayılarda tutar, tek sayılarda yarısı tam sayı değildir.",
  [],
  {'E_ONE_EXAMPLE': "İki örnek 'her zaman' demeye yetmez. 27'nin kendisi hariç en büyük çarpanı 9; yarısı 13,5 bile değil, tam sayı değil.",
   'E_SOMETIMES': "Karşı örnek olması varsayımın hiçbir sayıda tutmadığını göstermez: 58'de 29, 22'de 11 tam yarıdır. Bazı sayılarda tutup bazılarında tutmuyorsa 'bazen' denir."})

T('080', 14, 'case', 'çe', 'Çarpanın çarpanı ilişkisini genel önermeye çevirme ve 68 ile destekleme', 'fabrika', [68, 4, 2],
  'onerme_plakasi',
  "Önerme Plakası'nda 68 sandık 4 × 17 dizilir; her 4'lük kasa 2 × 2 bölmeli olduğundan 2'lik kutular da 68'i boşluksuz doldurur ve plaka yeşil yanar.",
  "Fuar standında 68 sandık 4'lük kasalarla tam paketlendi; her 4'lük kasa da 2'lik kutularla tam doluyor. Bu gözlemi genel bir önermeye çevir: çipleri doğru sıraya diz. Sonra önermeyi destekleyen örneği seç.",
  ["Gözlemi oku: 4, 68'in çarpanı; 2, 4'ün çarpanı.", "Bunu herhangi bir sayı için söyleyen önermeyi kur.", "Tuzak çipleri ayıkla.", "Destekleyen örneği seç."],
  A({'type': 'onerme', 'label': 'Önermeyi diz', 'claim': 'C_FACTOR_OF_FACTOR',
     'chips': [{'id': 'c1', 'text': 'Bir sayının'}, {'id': 'c2', 'text': 'bir çarpanının'}, {'id': 'c3', 'text': 'her çarpanı'}, {'id': 'c4', 'text': 'o sayının da çarpanıdır.'}],
     'decoys': [{'id': 'd1', 'text': 'her katı', 'error': 'E_FACTOR_MULTIPLE'}, {'id': 'd2', 'text': 'o sayıdan büyüktür.', 'error': 'E_PROPOSITION'}],
     'answer': ['c1', 'c2', 'c3', 'c4'], 'sentence': 'Bir sayının bir çarpanının her çarpanı o sayının da çarpanıdır.'},
    S('Önermeyi destekleyen örnek', [
        ("68 = 4 × 17 ve 4 = 2 × 2; öyleyse 68 = 2 × 34, 2 de 68'in çarpanıdır", True, 'is_factor(4, 68) and is_factor(2, 4) and is_factor(2, 68)'),
        ("68 = 4 × 17 ve 4'ün katı olan 8 de 68'in çarpanıdır, çünkü katlar da çarpana dönüşür", 'E_FACTOR_MULTIPLE', 'is_factor(8, 68)'),
        ("68 = 4 × 17 ve 4 + 17 = 21 olduğundan 21 de 68'in çarpanıdır; toplam da çarpan olur", 'E_SYMBOL', 'is_factor(21, 68)')], role='gerekce')),
  "Önerme: 'Bir sayının bir çarpanının her çarpanı o sayının da çarpanıdır.' Destek: 68 = 4 × 17, 4 = 2 × 2, öyleyse 68 = 2 × 2 × 17 = 2 × 34. 8 çarpan değildir (68 = 8 × 8 + 4); 21 çarpan değildir (68 = 21 × 3 + 5).",
  [],
  {'E_FACTOR_MULTIPLE': "Çarpanın katı her zaman çarpan olmaz: 8, 4'ün katıdır ama 68 = 8 × 8 + 4, kalan var. Önerme çarpanın çarpanından söz eder.",
   'E_PROPOSITION': "'O sayıdan büyüktür' dersen önerme doğrulanamaz: bir sayının çarpanları o sayıdan büyük olamaz. Plaka her zaman doğru bir önerme ister.",
   'E_SYMBOL': "Çarpım ilişkisi toplamaya taşınmaz: 4 + 17 = 21 ama 68 = 21 × 3 + 5. Önermede '×' yerine '+' kullanmak yanlış sonuç verir."})

T('081', 14, 'case', 'cf', '126\'nın çarpanlarını çift eşlemeyle sayma ve aynı yöntemin a × a önermesini açıklamaya yarayıp yaramadığına karar verme', 'fabrika', [126, 15],
  'yontem_masasi',
  "Tek Kalan Raf'ta 126'nın altı çifti yaylarla bağlanır; orta raf boş kalır ve Yöntem Masası'nda 'çift eşleme' kartı ikinci önermeye uzanır.",
  "Fuarda 126 sandığın kaç farklı kutu boyuyla kalansız paketlenebileceğini çift eşlemeyle say. Sonra karar ver: aynı çift eşleme yöntemi, 'Çarpan sayısı tek olan her sayı bir sayının kendisiyle çarpımıdır.' önermesini açıklamaya yarar mı?",
  ["126'nın çarpan çiftlerini bul.", "Çarpan sayısını gir.", "Çift eşlemenin neden çift sayı verdiğini düşün.", "Yöntem kararını seç."],
  A({'type': 'sayim', 'label': "126'nın çarpan sayısı", 'n': 126, 'answer': 12, 'errors': {'odd': 'E_ODD_COUNT'}},
    S('Yöntem bu önermeye uyar mı?', [
        ("Yarar: çarpanlar eş eş gelir; tek sayıda çarpan ancak bir çarpanın eşi kendisi olunca, yani n = a × a iken kalır", True),
        ("Yaramaz: 126'nın çarpan sayısı çift çıktı, tek sayıda çarpanı olan sayılar hakkında bilgi vermez", 'E_METHOD_SCOPE', 'nd(126) % 2 == 1'),
        ("Yalnız çift sayılarda yarar; tek sayıların çarpanları eş eş gelmez, onlarda başka yöntem gerekir", 'E_METHOD_SCOPE', 'len(pairs(15)) * 2 != nd(15)')], role='gerekce')),
  "126'nın çarpanları 1–126, 2–63, 3–42, 6–21, 7–18, 9–14: 6 çift, 12 çarpan. Çift eşleme önermeyi açıklar: her çarpanın bir eşi var; sayım tek çıkıyorsa bir çarpan kendisiyle eşleşmiştir, yani n = a × a. Yöntem tek sayılarda da çalışır (15: 1–15, 3–5).",
  [],
  {'E_ODD_COUNT': "126'da eşi kendisi olan çarpan yok (11 × 11 = 121, 12 × 12 = 144). 6 çift × 2 = 12 çarpan.",
   'E_METHOD_SCOPE': "Çift eşleme bir sayıya değil, eşleme düşüncesine dayanır; her sayıda (tek ya da çift) çalışır. 15'te de 1–15, 3–5 diye eşlenir. Önermeyi açıklayan da bu düşüncedir."})

T('082', 14, 'case', 'bce', '110\'un çarpan listesinde erken durmayı bulma ve durma noktasını gerekçelendirme', 'fabrika', [110, 10, 11],
  'ariza_masasi',
  "Arıza Masası'nda 110'un çarpan yayları çizilir; Tork'un defterinde 5'ten sonra kalem kalkar, 10–11 yayı boş kalır.",
  "Fuar kataloğu için Pırıl ve Tork 110'un bütün çarpanlarını yazdı. Pırıl: 1, 2, 5, 10, 11, 22, 55, 110. Tork: 1, 2, 5, 22, 55, 110. Hangisi hatalı, hatası ne? Sonra aramanın nerede bitmesi gerektiğini gerekçesiyle seç.",
  ["İki listeyi karşılaştır.", "Eksik sayıların hangi çiftten geldiğini bul.", "Hatalı çözümü ve hata türünü seç.", "Durma noktasını seç."],
  A({'type': 'tanilama', 'label': 'Hatalı çözümü bul', 'n': 110,
     'solutions': [{'by': 'Pırıl', 'list': [1, 2, 5, 10, 11, 22, 55, 110], 'work': "1 × 110, 2 × 55, 5 × 22, 10 × 11. 11 × 11 = 121 > 110 olunca durdum."},
                   {'by': 'Tork', 'list': [1, 2, 5, 22, 55, 110], 'work': "1 × 110, 2 × 55, 5 × 22. 5'ten sonra çarpan kalmadı, durdum."}],
     'wrong': 'Tork', 'error': 'E_STOP_EARLY'},
    S('Arama nerede bitmeli?', [
        ("10 × 10 = 100 ≤ 110, 11 × 11 = 121 > 110; 10'a kadar denenmeli", True, '10 * 10 <= 110 and 11 * 11 > 110'),
        ("5'ten sonra: 5 × 22 bulununca çarpanlar biter, çünkü 6'dan sonraki sayılar hep kalan bırakır", 'E_STOP_EARLY', 'not is_factor(10, 110)'),
        ("110'a kadar: yoksa 1 ve 110 gibi en küçük ve en büyük çarpanlar listeye hiç giremez", 'E_ONE_SELF', '10 * 10 > 110')], role='gerekce')),
  "Hatalı: Tork; 5'ten sonra durdu, 10 × 11 çifti kaçtı (E_STOP_EARLY). 110'un çarpanları 1, 2, 5, 10, 11, 22, 55, 110. Küçük sayının kendisiyle çarpımı 110'u geçene kadar denenir: 10 × 10 = 100 ≤ 110, 11 × 11 = 121 > 110. 1 ve 110 ilk çiftte zaten bulunur.",
  [],
  {'E_STOP_EARLY': "110 = 10 × 11; 5'ten sonra da çarpan var. Küçük sayının kendisiyle çarpımı 110'u geçmedikçe (10 × 10 = 100) aramaya devam edilir.",
   'E_ONE_SELF': "1 ve 110, ilk çiftte (1 × 110) bulunur; onlar için 110'a kadar gitmek gerekmez. Durma noktası 11 × 11 = 121 > 110'dur."})

# ============================================================ L15 Onarım Atölyesi (repair)
T('083', 15, 'repair', 'bc', 'Kalan bırakan sayıyı ve katı çarpan sanma hatalarını onarma', 'fabrika', [93, 3, 4, 6, 31],
  'kalan_bandi',
  "Onarım Atölyesi'nde Kalan Bandı 93 sandığı 4'lük kutulara böler: 23 kutu dolar, 1 sandık banttan düşer. Tork'un '186' etiketi tezgâha sığmaz.",
  "Tork iki arıza yaptı: 4'ü 93'ün çarpanı saydı ve 186'yı da 93'ün çarpan listesine ekledi. Önce Kalan Bandı'nda 3, 4, 6, 31'i dene ve kalansız olanları seç. Sonra 186 için doğru açıklamayı seç.",
  ["Bantta her kutu boyunu dene; kalanı oku.", "Kalansız olanları seç.", "186'yı 93 ile karşılaştır.", "Doğru açıklamayı seç."],
  A({'type': 'kalan', 'label': '93 için kalansız kutu boyları', 'n': 93, 'tries': [3, 4, 6, 31], 'answer': [3, 31], 'errors': {'remainder': 'E_REMAINDER'}},
    S('186 için doğru açıklama', [
        ("186, 93'ün katıdır (93 × 2); çarpan 93'ten büyük olamaz", True, '186 == 93 * 2 and not is_factor(186, 93)'),
        ("186, 93'ün çarpanıdır; çünkü 93 ile 186 arasında kalansız bir bölme ilişkisi vardır", 'E_FACTOR_MULTIPLE', 'is_factor(186, 93)'),
        ("186 çarpan değildir çünkü 186'yı 93'e bölünce kalan çıkar", 'E_REMAINDER', 'rem(186, 93) != 0')])),
  "Kalansız: 3 ve 31 (93 = 3 × 31). 4 değil: 93 = 4 × 23 + 1; 6 değil: 93 = 6 × 15 + 3. 186 = 93 × 2; 186, 93'ün katıdır. Kalansız bölme ilişkisi var ama yönü ters: 93, 186'nın çarpanıdır; 186, 93'ün çarpanı değildir.",
  ["Kural: çarpan, sayıyı kalansız bölen ve sayıdan büyük olmayan sayıdır.",
   "Yöntem: bantta her kutu boyu için kalanı oku; 0 değilse çarpan değildir. Sonra 'hangisi hangisini böler?' diye sor.",
   "Çalışılmış adım: 93 = 3 × 31, kalan 0 → 3 çarpan. 93 = 4 × 23 + 1 → 4 değil. 186 = 93 × 2 → 186, 93'ün katı."],
  {'E_REMAINDER': "186 ÷ 93 = 2, kalan 0. 186 kalan bıraktığı için değil, 93'ten büyük olduğu için 93'ün çarpanı olamaz: 186, 93'ün katıdır.",
   'E_FACTOR_MULTIPLE': "Kalansız bölme ilişkisinin yönü önemli: 186'yı 93 böler, yani 93, 186'nın çarpanıdır. 186 ise 93'ün katıdır; 93'ten büyük bir sayı 93'ün çarpanı olamaz."})

T('084', 15, 'repair', 'bce', 'Çarpanın eşini yazmayı unutma hatasını onarma', 'fabrika', [102, 3, 34],
  'ariza_masasi',
  "Onarım Atölyesi'nde 102'nin gökkuşağı yayları çizilir; Pırıl'ın defterinde 3'ün yayı boşta sallanır, eşi 34 yerine oturmaz.",
  "Pırıl 102'nin çarpanlarını yazdı: 1, 2, 3, 6, 17, 51, 102. Tork: 1, 2, 3, 6, 17, 34, 51, 102. Hatalı olanı ve hatasını bul; sonra eksik çarpanın hangi çiftten geldiğini seç.",
  ["İki listedeki çiftleri yay yay bağla.", "Eşi olmayan sayıyı bul.", "Hatalı çözümü ve hata türünü seç.", "Eksik çarpanın çiftini seç."],
  A({'type': 'tanilama', 'label': 'Hatalı çözümü bul', 'n': 102,
     'solutions': [{'by': 'Pırıl', 'list': [1, 2, 3, 6, 17, 51, 102], 'work': "1 × 102, 2 × 51, 3 çarpan, 6 × 17. 3'ü yazdım, devam ettim."},
                   {'by': 'Tork', 'list': [1, 2, 3, 6, 17, 34, 51, 102], 'work': "1 × 102, 2 × 51, 3 × 34, 6 × 17. 10 × 10 = 100 ≤ 102, 11 × 11 = 121 > 102; durdum."}],
     'wrong': 'Pırıl', 'error': 'E_MISSING_PAIR'},
    S('Eksik çarpan hangi çiftten?', [
        ("3 × 34 = 102 çiftinden; 3'ü yazınca eşi 34 de yazılmalı", True, '3 * 34 == 102'),
        ("2 × 51 çiftinden; 51'in eşi 2 olduğu için 2 listeye iki kez yazılmalıydı", 'E_DOUBLE_ROOT', '2 * 51 == 102 and 2 == 51'),
        ("17 × 6 çiftinden; 17'ye gelince arama biter, 34 gibi büyük sayılara bakmak gerekmez", 'E_STOP_EARLY', 'not is_factor(34, 102)')])),
  "Hatalı: Pırıl; 3'ü yazdı ama eşi 34'ü yazmadı (E_MISSING_PAIR). 102'nin çarpanları 1, 2, 3, 6, 17, 34, 51, 102: dört çift. Her çarpan bulunduğunda eşi de hemen yazılır.",
  ["Kural: bir çarpan bulunduğunda eşi de çarpandır.",
   "Yöntem: her çarpanı bulduğun anda 'eşi kaç?' diye sor ve ikisini birlikte yaz.",
   "Çalışılmış adım: 102 ÷ 3 = 34, kalan 0; çift 3 × 34. Pırıl'ın listesinde 34 yok."],
  {'E_MISSING_PAIR': "Pırıl 3'ü buldu ama eşini yazmadı: 102 = 3 × 34. Her çarpan bir çiftin parçasıdır; eşi de listeye girer.",
   'E_DOUBLE_ROOT': "Bir sayı listeye bir kez yazılır. 2 × 51 çiftinde 2 ile 51 farklı sayılardır; eksik olan 34'tür.",
   'E_STOP_EARLY': "Arama küçük sayılar üzerinden yürür ve büyük eşler kendiliğinden gelir. 3 bulununca eşi 34 de gelir; 102 = 3 × 34."})

T('085', 15, 'repair', 'ab', 'Üç örnekten "her zaman" sonucuna atlama hatasını karşı örnekle onarma', 'fabrika', [6, 3, 5, 7, 9],
  'varsayim_panosu',
  "Varsayım Panosu'nda 3, 5, 7 paletleri ikiye katlanınca çarpan sayacı 2'den 4'e çıkar; 6'da sayaç 4'ten 6'ya çıkar ve kart kırmızı yanar.",
  "Tork 3, 5 ve 7'yi denedi: 'Sayıyı 2 ile çarpınca çarpan sayısı da 2 katına çıkıyor. Üç örnekte tuttu, her zaman doğru!' 6, 3, 5, 7, 9 arasından varsayımı çürüten sayıları seç; sonra Tork'un hatasını seç.",
  ["Her sayının ve 2 katının çarpan sayısını bul.", "Çarpan sayısı 2 katına çıkmayan sayıyı seç.", "Tork'un sonucuna nasıl ulaştığını düşün.", "Hatayı seç."],
  A({'type': 'varsayim', 'label': 'Karşı örnekleri seç', 'claim': 'C_DOUBLE_DOUBLE', 'domain': [1, 100], 'verdict': 'bazen',
     'pick': {'from': [6, 3, 5, 7, 9], 'answer': [6], 'want': 'counter'}},
    S("Tork'un hatası", [
        ("Üç örnekten 'her zaman' sonucuna atladı; 6'da 4 çarpandan 6 çarpana çıkılıyor, 8'e değil", True, 'nd(6) == 4 and nd(12) == 6'),
        ("Hata yok; 6 karşı örnek değildir, çünkü 12'nin çarpanları 6'nın çarpanlarının iki katıdır", 'E_COUNTEREX', 'nd(12) == 2 * nd(6)'),
        ("Varsayım hiçbir zaman doğru değil; 3, 5, 7'de de tutmadığı için Tork'un örnekleri yanlış hesaplanmış", 'E_SOMETIMES', 'nd(6) != 2 * nd(3)'),
        ("Her zaman doğru; 9'da da 3 çarpandan 6 çarpana çıktı, bu dördüncü örnek kesin kanıttır", 'E_ONE_EXAMPLE', 'nd(18) == 2 * nd(9) and nd(12) == 2 * nd(6)')])),
  "Karşı örnek: 6 (6'nın 4 çarpanı, 12'nin 6 çarpanı; 8 değil). 3, 5, 7, 9'da tutuyor (2 → 4, 2 → 4, 2 → 4, 3 → 6). Varsayım bazen doğrudur. Tork birkaç örnekten 'her zaman' sonucuna atladı; tek karşı örnek bu sonucu çürütür.",
  ["Kural: 'her zaman' demek için tek bir karşı örnek bile olmamalı.",
   "Yöntem: tek sayılar dışında, ör. çift bir sayıyla da dene.",
   "Çalışılmış adım: 6: 1, 2, 3, 6 → 4 çarpan. 12: 1, 2, 3, 4, 6, 12 → 6 çarpan. 6 ≠ 8, varsayım 6'da çöker."],
  {'E_ONE_EXAMPLE': "Dört örnek de 'her zaman' için yetmez; 6 bir karşı örnektir: 6'nın 4, 12'nin 6 çarpanı var.",
   'E_COUNTEREX': "12'nin çarpanları 1, 2, 3, 4, 6, 12: 6 tane; 6'nın 4 çarpanının iki katı 8 olurdu. 6 varsayımı çürütür, yani karşı örnektir.",
   'E_SOMETIMES': "3, 5, 7'de varsayım gerçekten tutuyor (2 → 4). Bazı sayılarda tutup 6'da tutmuyorsa sonuç 'bazen'dir, 'hiçbir zaman' değil."})

T('086', 15, 'repair', 'ae', 'Destekleyen örneği karşı örnek sanma hatasını onarma', 'fabrika', [7, 1, 2, 12],
  'karsi_ornek',
  "Karşı Örnek Tezgâhı'nda 1 sandık tek başına durur; pres yalnız 1 × 1 düzenini kurar ve 'en az iki çarpan' kartı kırmızı damga yer. 7'nin 1 × 7 paletinde iki çarpan yanar.",
  "Varsayım: 'Her doğal sayının en az iki çarpanı vardır.' Pırıl, 7'yi karşı örnek diye getirdi. 7, 1, 2, 12 arasından gerçek karşı örneği seç; sonra Pırıl'ın neden yanıldığını seç.",
  ["Her sayının çarpan sayısını bul.", "'En az iki' sözünün 2'yi de kapsadığını hatırla.", "Gerçek karşı örneği seç.", "Pırıl'ın hatasını seç."],
  A({'type': 'varsayim', 'label': 'Gerçek karşı örneği seç', 'claim': 'C_AT_LEAST_2', 'domain': [1, 100], 'verdict': 'bazen',
     'pick': {'from': [7, 1, 2, 12], 'answer': [1], 'want': 'counter'}},
    S('Pırıl neden yanıldı?', [
        ("7'nin çarpanları 1 ve 7; tam iki çarpanı var. 'En az iki' 2'yi de kapsar, 7 varsayımı destekler", True, 'nd(7) == 2'),
        ("7 karşı örnektir; yalnız iki çarpanı olduğu için 'en az iki' sözüne uymaz", 'E_COUNTEREX', 'nd(7) < 2'),
        ("7 karşı örnektir, çünkü 7 tek sayıdır ve tek sayıların hep tek sayıda çarpanı olur", 'E_SOMETIMES', 'nd(7) % 2 == 1')])),
  "Karşı örnek: 1 (yalnız bir çarpanı var: 1). 7'nin iki çarpanı (1, 7), 2'nin iki (1, 2), 12'nin altı çarpanı var; hepsi varsayımı destekler. 'En az iki' 2'yi de kapsar. Varsayım bazen doğru: yalnız 1'de bozulur.",
  ["Kural: karşı örnek, varsayımın söylediğini bozan sayıdır.",
   "Yöntem: her sayı için çarpan sayısını yaz ve 'en az 2 mi?' diye sor.",
   "Çalışılmış adım: 7 → 1, 7: 2 çarpan; 2 ≥ 2, varsayım tutar. 1 → yalnız 1: 1 < 2, varsayım bozulur."],
  {'E_COUNTEREX': "'En az iki' iki çarpanı da kapsar. 7'nin tam iki çarpanı var; 7 varsayımı destekler. Bozan sayı 1'dir.",
   'E_SOMETIMES': "Tek sayıların çarpan sayısı her zaman tek değildir: 7'nin 2, 15'in 4 çarpanı var. Ayrıca varsayım tek/çift çarpan sayısından değil, en az iki çarpandan söz eder."})

T('087', 15, 'repair', 'cd', 'En kısa çevrede yanlış çifti seçme hatasını onarma', 'fabrika', [104, 8, 13],
  'cevre_tezgahi',
  "Çevre Tezgâhı'nda 104 m²'lik depo için çit makarası döner; 8 × 13'te makara en az çiti açar, 1 × 104'te makara 210 m'ye kadar uzar.",
  "Tork, 104 m² alanlı dikdörtgen depoya en kısa çiti çekmek için 1 × 104'ü seçti: 'Kenarlardan biri 1 m, en kısa bu!' Kenarlar tam sayı metre. En kısa çiti veren kenarları ve çevreyi bul; sonra Tork'un hatasını seç.",
  ["104'ün çarpan çiftlerini bul.", "Her çiftin çevresini 2 × (a + b) ile hesapla.", "En kısa çevreyi seç.", "Tork'un hatasını seç."],
  A({'type': 'cevre', 'label': 'En kısa çit', 'n': 104, 'ask': 'min', 'answer': {'pair': [8, 13], 'perimeter': 42},
     'errors': {'area': 'E_PERIMETER', 'wrong_pair': 'E_PERIMETER'}},
    S("Tork'un hatası", [
        ("Tek kenara baktı; 1 × 104'te çevre 2 × (1 + 104) = 210 m, en uzun çit budur", True, 'per(1, 104) == per_max(104) == 210'),
        ("Alanı çevre sandı; 104 m² alanın çevresi de 104 m olur, hangi çifti seçtiği fark etmez", 'E_PERIMETER', 'per(8, 13) == 104'),
        ("Hata yok; kenarlardan biri ne kadar kısa olursa çit de o kadar kısa olur, 1 × 104 doğru seçimdir", 'E_PERIMETER', 'per(1, 104) == per_min(104)')])),
  "Çiftler: 1 × 104 (210 m), 2 × 52 (108 m), 4 × 26 (60 m), 8 × 13 (42 m). En kısa çit 8 × 13, 42 m. Tork yalnız bir kenara baktı; 1 m'lik kenarın eşi 104 m, toplam çit en uzun olur.",
  ["Kural: çevre iki kenarın toplamına bağlıdır: 2 × (a + b).",
   "Yöntem: bütün çiftlerin çevresini yan yana yaz, en küçüğünü seç.",
   "Çalışılmış adım: 4 × 26 → 2 × 30 = 60 m; 8 × 13 → 2 × 21 = 42 m. Kenarlar birbirine yaklaştıkça çevre kısalır."],
  {'E_PERIMETER': "Çevre tek kenara değil iki kenarın toplamına bakar: 1 × 104'te 2 × 105 = 210 m. Alan 104 m² kalsa da çevre çifte göre değişir; en kısa 8 × 13'te, 42 m."})

T('088', 15, 'repair', 'bd', 'Eksik çarpanı çıkarmayla bulma ve koşulu atlama hatalarını onarma', 'fabrika', [114, 6, 19, 38],
  'ters_siparis',
  "Ters Sipariş Masası'nda 6 satırlık palet 114 sandıkla 19 sütun doldurur; Planlayıcı '6'dan büyük, 40'tan küçük' süzgecinde yalnız 19 ve 38'i yeşil bırakır.",
  "Tork iki arıza yaptı. Birincisi: '6 × ? = 114' için 114 − 6 = 108 yazdı. İkincisi: 'kutu boyu 6'dan büyük, 40'tan küçük' koşuluna 1, 2, 3, 6'yı da ekledi. Eksik çarpanı bul; sonra koşula uyan bütün kutu boylarını seç ve Tork'un ikinci hatasını açıkla.",
  ["Eksik çarpanı bölmeyle bul.", "114'ün çarpanlarını çift çift yaz.", "Koşulu her çarpana uygula.", "Tork'un ikinci hatasını seç."],
  A({'type': 'sayi', 'label': '6 × ? = 114', 'expr': '114 // 6', 'answer': 19,
     'traps': [{'value': 108, 'error': 'E_INVERSE', 'expr': '114 - 6'}, {'value': 120, 'error': 'E_INVERSE', 'expr': '114 + 6'}]},
    {'type': 'plan', 'label': 'Koşula uyan kutu boyları', 'n': 114, 'when': '6 < x < 40', 'ask': 'all', 'answer': [19, 38]},
    S("Tork'un ikinci hatası", [
        ("1, 2, 3, 6 çarpandır ama 6'dan büyük değildir; koşul onları eler", True, 'all(x <= 6 for x in [1, 2, 3, 6])'),
        ("1, 2, 3, 6 koşula uyar; çünkü 114'ün çarpanı olan her sayı kutu boyu olarak kullanılabilir", 'E_CONSTRAINT', 'all(6 < x < 40 for x in [1, 2, 3, 6])'),
        ("1, 2, 3, 6, 114'ün çarpanı değildir; o yüzden elenirler, koşulla ilgileri yoktur", 'E_REMAINDER', 'all(114 % x != 0 for x in [1, 2, 3, 6])')])),
  "6 × 19 = 114, eksik çarpan 114 ÷ 6 = 19. 114'ün çarpanları 1, 2, 3, 6, 19, 38, 57, 114; 6'dan büyük ve 40'tan küçük olanlar 19 ve 38. 1, 2, 3, 6 çarpandır ama koşulu sağlamaz.",
  ["Kural: a × ? = n ise ? = n ÷ a; koşullu siparişte çarpan koşulu da sağlamalı.",
   "Yöntem: önce bölmeyi yap ve çarpmayla denetle; sonra çarpan listesine koşulu uygula.",
   "Çalışılmış adım: 114 ÷ 6 = 19, denetim 6 × 19 = 114. 19: 6 < 19 < 40, uygun; 57 > 40, elenir."],
  {'E_INVERSE': "6 × 108 = 648, 114 değil. Eksik çarpan çıkarma ya da toplama ile değil bölme ile bulunur: 114 ÷ 6 = 19, çünkü 6 × 19 = 114.",
   'E_CONSTRAINT': "Çarpan olmak yetmez; sipariş 6'dan büyük ve 40'tan küçük ister. 1, 2, 3, 6 bu koşulu bozar.",
   'E_REMAINDER': "114 = 1 × 114 = 2 × 57 = 3 × 38 = 6 × 19; 1, 2, 3, 6 kalansız böler, çarpandır. Onları eleyen koşuldur."})

# ============================================================ L16 Sınav (exam)
X = 'sinav_sayfasi'
T('089', 16, 'exam', 'bc', '34\'ün bütün çarpanlarını sistemli bulma ve durma noktasını gerekçelendirme', 'fidan dikimi', [34, 5, 6], X, None,
  "Okul bahçesine 34 fidan, her sırada eşit sayıda olacak biçimde dikilecek. Bir sıradaki fidan sayısı olabilecek bütün sayıları (34'ün bütün çarpanlarını) yaz. Sonra aramayı nerede bitirebileceğini gerekçesiyle seç.",
  ["34'ün çarpanlarını 1'den başlayarak çift çift bul.", "Küçük sayının kendisiyle çarpımı 34'ü geçince dur.", "Bütün çarpanları yaz.", "Durma gerekçesini seç."],
  A({'type': 'liste', 'label': "34'ün çarpanları", 'n': 34, 'answer': [1, 2, 17, 34],
     'errors': {'missing': 'E_MISSING_PAIR', 'extra': 'E_NOT_FACTOR', 'one_self': 'E_ONE_SELF'}},
    S('Arama nerede biter?', [
        ("5'ten sonra; 6 × 6 = 36 > 34 olduğu için yeni çift çıkmaz", True, '5 * 5 <= 34 and 6 * 6 > 34'),
        ("2'den sonra; 2 × 17 bulununca sonraki sayılar hep kalanlı olur, artık bakmaya gerek yoktur", 'E_STOP_EARLY', '3 * 3 > 34'),
        ("34'e kadar her sayıyı denemeden durulmaz; 17'den büyük çarpanlar da olabilir, ör. 20", 'E_NOT_FACTOR', 'is_factor(20, 34)')], role='gerekce')),
  "34'ün çarpanları: 1, 2, 17, 34 (1 × 34, 2 × 17). 3, 4, 5 kalan bırakır. 5 × 5 = 25 ≤ 34, 6 × 6 = 36 > 34; 6'dan sonra yeni küçük sayı çıkamaz, aramaya 5'te son verilir. 20 çarpan değildir (34 = 20 × 1 + 14).",
  [],
  {'E_MISSING_PAIR': "Her çarpanın eşi de yazılır: 2 bulunduysa eşi 17 de listede olmalı (2 × 17 = 34).",
   'E_NOT_FACTOR': "Listede yalnız 34'ü kalansız bölen sayılar olur. 20 ve benzerleri kalan bırakır: 34 = 20 × 1 + 14.",
   'E_ONE_SELF': "1 ve 34 her zaman çarpandır (1 × 34). Liste onlarsız eksik kalır.",
   'E_STOP_EARLY': "2'den sonra durmak bu sayıda şans eseri doğru liste verir ama gerekçe yanlıştır: 3, 4, 5 de denenmeli, çünkü 5 × 5 = 25 hâlâ 34'ten küçüktür."})

T('090', 16, 'exam', 'ab', '"Tek sayıların çarpan sayısı tektir" cümlesine doğru/yanlış/bazen kararı verme', 'matematik', [49, 15, 25, 21], X, None,
  "Doğru mu, yanlış mı, bazen mi? 'Tek sayıların çarpan sayısı tektir.' 49'un çarpanları 1, 7, 49'dur. 49, 15, 25, 21 arasından bu cümleyi destekleyen sayıları seç; sonra cümle için kararını gerekçesiyle seç.",
  ["Her sayının çarpanlarını bul ve say.", "Çarpan sayısı tek olanları seç.", "Hem tutan hem tutmayan sayı var mı, bak.", "Kararını seç."],
  A({'type': 'varsayim', 'label': 'Destekleyen sayıları seç', 'claim': 'C_ODD_ODD_COUNT', 'domain': [1, 100], 'verdict': 'bazen',
     'pick': {'from': [49, 15, 25, 21], 'answer': [25, 49], 'want': 'support'}},
    S('Karar', [
        ("Doğru: 49 ve 25'te çarpan sayısı 3, tek sayılarda hep böyle olur", 'E_ONE_EXAMPLE', 'nd(15) % 2 == 1'),
        ("Yanlış: 15 ile 21'in 4'er çarpanı var; hiçbir tek sayıda tutmaz", 'E_SOMETIMES', 'nd(49) % 2 == 0'),
        ("Bazen doğru: 49 ve 25'te tutar (7 × 7, 5 × 5), 15 ve 21'de tutmaz", True, 'nd(49) % 2 == 1 and nd(15) % 2 == 0')], role='gerekce')),
  "Destekleyenler: 49 (1, 7, 49) ve 25 (1, 5, 25). 15 (1, 3, 5, 15) ve 21 (1, 3, 7, 21) tutmaz. Cümle bazen doğrudur: tutan da tutmayan da tek sayı var.",
  [],
  {'E_ONE_EXAMPLE': "İki örnek 'her zaman' için yetmez: 15'in çarpanları 1, 3, 5, 15; 4 tane, çift.",
   'E_SOMETIMES': "Tutmayan örnek bulmak cümlenin hiçbir sayıda tutmadığını göstermez: 49'un 3 çarpanı var. Bazı sayılarda tutuyorsa sonuç 'bazen'dir."})

T('091', 16, 'exam', 'c', '108 karoluk dikdörtgen düzenlerde sıra ve sütun sayılarını eşleştirme', 'karo döşeme', [108, 4, 9, 12, 6], X, None,
  "Bir salonun zemini 108 kare karoyla, boşluk kalmadan dikdörtgen biçiminde döşenecek. Soldaki sıra sayılarını, sağdaki bir sıradaki karo sayısıyla eşleştir. Sonra 9 × 12 ile 12 × 9 düzenleri hakkında doğru cümleyi seç.",
  ["Her sıra sayısı için 108 ÷ sıra sayısını hesapla.", "Sonucu sağdaki karo sayısıyla eşleştir.", "Döndürülmüş düzenleri karşılaştır.", "Doğru cümleyi seç."],
  A({'type': 'eslestirme', 'label': 'Sıra – karo eşleştirmesi',
     'left': [{'text': '4 sıra', 'value': 4}, {'text': '9 sıra', 'value': 9}, {'text': '12 sıra', 'value': 12}, {'text': '6 sıra', 'value': 6}],
     'right': [{'text': 'sırada 18 karo', 'value': 18}, {'text': 'sırada 9 karo', 'value': 9}, {'text': 'sırada 27 karo', 'value': 27}, {'text': 'sırada 12 karo', 'value': 12}],
     'answer': [[0, 2], [1, 3], [2, 1], [3, 0]], 'rule': 'l * r == 108'},
    S('9 × 12 ile 12 × 9', [
        ("Aynı çarpan çiftidir; 9 ile 12 yer değiştirir ama döndürülmüş düzen yeni bir çarpan getirmez", True, 'sorted([9, 12]) == sorted([12, 9])'),
        ("İki farklı çarpan çiftidir; bu yüzden 108'in çarpan sayısı bu ikisiyle iki artar", 'E_ROW_COL'),
        ("Yalnız 9 × 12 geçerlidir; 12 sıra 9 karo ile zemin tam dolmaz, boşluk kalır", 'E_REMAINDER', '12 * 9 != 108')], role='gerekce')),
  "4 sıra → 27 karo, 9 sıra → 12 karo, 12 sıra → 9 karo, 6 sıra → 18 karo (hepsinde çarpım 108). 9 × 12 ile 12 × 9 aynı çarpan çiftidir; düzen döndürülünce çarpanlar değişmez.",
  [],
  {'E_ROW_COL': "9 × 12 ile 12 × 9 aynı iki sayıdır: 9 ve 12. Döndürmek yeni bir çarpan getirmez; çarpan sayısı değişmez.",
   'E_REMAINDER': "12 × 9 = 108; 12 sıra, sırada 9 karo ile zemin tam dolar, boşluk kalmaz."})

T('092', 16, 'exam', 'd', '144 m² alanlı tarha en kısa çevreyi bulma ve gerekçelendirme', 'okul bahçesi', [144, 12], X, None,
  "Okul bahçesinde 144 m² alanlı dikdörtgen bir sebze tarhı yapılacak; kenarlar tam sayı metre olacak. Tarhın çevresine en az tel çekmek için kenarlar ne olmalı, kaç metre tel gerekir? Sonra seçiminin gerekçesini seç.",
  ["144'ün çarpan çiftlerini bul.", "Her çiftin çevresini 2 × (a + b) ile hesapla.", "En kısa çevreyi seç.", "Gerekçeyi seç."],
  A({'type': 'cevre', 'label': 'En az tel', 'n': 144, 'ask': 'min', 'answer': {'pair': [12, 12], 'perimeter': 48},
     'errors': {'area': 'E_PERIMETER', 'wrong_pair': 'E_PERIMETER'}},
    S('Gerekçe', [
        ("Kenarlar birbirine ne kadar yakınsa çevre o kadar kısalır; 12 × 12'de kenarlar eşit", True, 'per(12, 12) == per_min(144)'),
        ("Bir kenar ne kadar kısaysa çevre de o kadar kısalır; 1 × 144'te bir kenar yalnız 1 m olduğu için tel azalır", 'E_PERIMETER', 'per(1, 144) == per_min(144)'),
        ("Alan 144 m² olduğu için her durumda tel de 144 m gerekir; kenar seçimi çevreyi değiştirmez", 'E_PERIMETER', 'per(12, 12) == 144')], role='gerekce')),
  "En az tel: 12 m × 12 m, çevre 2 × (12 + 12) = 48 m. Karşılaştırma: 9 × 16 → 50 m, 8 × 18 → 52 m, 1 × 144 → 290 m. Kenarlar birbirine yaklaştıkça çevre kısalır; en yakın çift 12 × 12.",
  [],
  {'E_PERIMETER': "Alan aynı kalsa da çevre çifte göre değişir: 1 × 144'ün çevresi 290 m, 12 × 12'ninki 48 m. Çevre iki kenarın toplamına bağlıdır; kısa kenarın eşi çok uzun olur."})

T('093', 16, 'exam', 'ç', '91 = 7 × 13 eşitliğinden sembolik önerme kurma', 'matematik', [91, 7, 13], X, None,
  "91 = 7 × 13 eşitliğinden yola çıkarak her sayı için geçerli genel bir önerme kur: kartları doğru sıraya diz (sembolik gösterim). Sonra kurduğun önermeye uygun bir örnek seç.",
  ["Eşitlikte hangi sayının hangilerinin çarpımı olduğunu belirle.", "Sayıların yerine n, a, b koy.", "Kartları sırala; tuzak kartları kullanma.", "Uygun örneği seç."],
  A({'type': 'onerme', 'label': 'Önermeyi diz', 'claim': 'C_PAIR',
     'chips': [{'id': 'k1', 'text': 'Eğer'}, {'id': 'k2', 'text': 'n = a × b'}, {'id': 'k3', 'text': 'ise'}, {'id': 'k4', 'text': "a ve b, n'nin çarpanıdır."}],
     'decoys': [{'id': 't1', 'text': 'n = a + b', 'error': 'E_SYMBOL'}, {'id': 't2', 'text': "n, a'nın çarpanıdır.", 'error': 'E_FACTOR_MULTIPLE'}],
     'answer': ['k1', 'k2', 'k3', 'k4'], 'sentence': "Eğer n = a × b ise a ve b, n'nin çarpanıdır."},
    S('Önermeye uygun örnek', [
        ("91 = 7 × 13 olduğundan 7 ve 13, 91'in çarpanıdır", True, 'is_factor(7, 91) and is_factor(13, 91)'),
        ("91 = 90 + 1 olduğundan 90 ve 1, 91'in çarpanıdır", 'E_SYMBOL', 'is_factor(90, 91)'),
        ("91 = 7 × 13 olduğundan 91, 7'nin ve 13'ün çarpanıdır", 'E_FACTOR_MULTIPLE', 'is_factor(91, 7)')], role='gerekce')),
  "Önerme: 'Eğer n = a × b ise a ve b, n'nin çarpanıdır.' Örnek: 91 = 7 × 13 → 7 ve 13, 91'in çarpanıdır. Toplam çarpan vermez (90, 91'in çarpanı değil); yön ters çevrilemez (91, 7'nin katıdır, çarpanı değil).",
  [],
  {'E_SYMBOL': "Çarpan ilişkisi çarpımla kurulur: n = a × b. 91 = 90 + 1 yazmak 90'ı çarpan yapmaz; 91 = 90 × 1 + 1, kalan var.",
   'E_FACTOR_MULTIPLE': "91 = 7 × 13 ise 7, 91'in çarpanıdır; 91 ise 7'nin katıdır. 91, 7'den büyük olduğu için 7'nin çarpanı olamaz."})

T('094', 16, 'exam', 'e', '"Tek sayıların çift çarpanı yoktur" önermesine kapsayıcı destek örnekleri seçme', 'matematik', [95, 21, 30, 45, 12], X, None,
  "Önerme: 'Tek sayıların çift çarpanı yoktur.' 95'in çarpanları 1, 5, 19, 95'tir. 95, 21, 30, 45, 12 arasından bu önermeyi destekleyen örnekleri seç. Sonra 30 ve 12'nin neden seçilmediğini gerekçesiyle belirt.",
  ["Önermenin hangi sayılardan söz ettiğini belirle.", "Bu sayıların çarpanlarını yaz.", "Destekleyen örnekleri seç.", "Seçilmeyenlerin gerekçesini seç."],
  A({'type': 'varsayim', 'label': 'Destekleyen örnekleri seç', 'claim': 'C_ODD_NO_EVEN', 'domain': [1, 100], 'verdict': 'her_zaman',
     'pick': {'from': [95, 21, 30, 45, 12], 'answer': [21, 45, 95], 'want': 'support'}},
    S('30 ve 12 neden seçilmedi?', [
        ("30 ve 12 karşı örnektir; çift çarpanları (2, 6, 10 gibi) olduğu için önermeyi çürütürler", 'E_COUNTEREX', 'any(x % 2 == 1 for x in [30, 12])'),
        ("30 ve 12 çift; önerme yalnız tek sayılardan söz eder, bunlar ne destekler ne çürütür", True, 'all(x % 2 == 0 for x in [30, 12])'),
        ("30 ile 12'nin çarpanı azdır; çarpanı az olan sayılar örnek olarak seçilemez", 'E_BIGGER_MORE', 'nd(30) < nd(95)')], role='gerekce')),
  "Destekleyenler: 95 (1, 5, 19, 95), 21 (1, 3, 7, 21), 45 (1, 3, 5, 9, 15, 45); hiçbirinde çift çarpan yok. 30 ve 12 çift sayıdır; önerme yalnız tek sayılardan söz ettiği için bunlar ne destekler ne çürütür. 30'un 8 çarpanı var, 95'in 4.",
  [],
  {'E_COUNTEREX': "Karşı örnek, önermenin söz ettiği sayılar arasından çıkmalı: tek bir sayı olup çift çarpanı olmalı. 30 ve 12 çift sayıdır; karşı örnek olamazlar.",
   'E_BIGGER_MORE': "30'un 8 çarpanı var, 95'in 4; çarpanı az değil. Seçilmemelerinin nedeni çift sayı olmaları."})

T('095', 16, 'exam', 'bf', 'Çift eşleme yönteminin "her sayının çarpan sayısı çifttir" genellemesine uygulanabilirliğini değerlendirme', 'matematik', [132, 121, 60, 25, 48], X, None,
  "Bir öğrenci 132'nin çarpanlarını eş eş bağladı (1–132, 2–66, …) ve 'Çarpanlar hep eş eş gelir; öyleyse her sayının çarpan sayısı çifttir.' dedi. 132'nin çarpan sayısını bul. 132, 121, 60, 25, 48 arasından bu cümleye karşı örnekleri seç. Sonra öğrencinin vardığı sonuç için kararını seç.",
  ["132'nin çarpan çiftlerini bul ve say.", "Diğer sayılarda eşi kendisi olan çarpan var mı, bak.", "Karşı örnekleri seç.", "Kararını seç."],
  A({'type': 'sayim', 'label': "132'nin çarpan sayısı", 'n': 132, 'answer': 12, 'errors': {'odd': 'E_ODD_COUNT'}},
    {'type': 'varsayim', 'label': 'Karşı örnekleri seç', 'claim': 'C_EVEN_COUNT', 'domain': [1, 100], 'verdict': 'bazen',
     'pick': {'from': [132, 121, 60, 25, 48], 'answer': [25, 121], 'want': 'counter'}},
    S('Öğrencinin sonucu', [
        ("Doğru: eş eş bağlama yöntemi her sayıda aynı sonucu verir, çarpan sayısı hep çifttir", 'E_METHOD_SCOPE', 'nd(121) % 2 == 0'),
        ("Bazen doğru: yöntem uyar ama 121 = 11 × 11 gibi sayılarda bir çarpanın eşi kendisidir", True, 'nd(121) == 3 and nd(132) == 12'),
        ("Yanlış: 132'nin çarpan sayısı tektir, çünkü çarpanlardan biri hep eşsiz kalır", 'E_ODD_COUNT', 'nd(132) % 2 == 1')], role='gerekce')),
  "132'nin 12 çarpanı var (1–132, 2–66, 3–44, 4–33, 6–22, 11–12). Karşı örnekler: 121 (1, 11, 121) ve 25 (1, 5, 25). 60 ve 48'in 12 ve 10 çarpanı var. Yöntem doğru ama a × a sayılarında bir çarpan kendisiyle eşleşir; 'her sayının' genellemesi bazen doğrudur.",
  [],
  {'E_ODD_COUNT': "132'de eşsiz çarpan yok: 11 × 12 = 132, 11 × 11 = 121. Altı çift × 2 = 12, çift.",
   'E_METHOD_SCOPE': "Eşleme yöntemi her sayıda çalışır ama sonucu her sayıda aynı değildir: 121'de 11 kendi eşidir, 3 çarpan çıkar. Bir sayıda doğru olan sonuç bütün sayılara taşınamaz."})

T('096', 16, 'exam', 'ae', '135 ile "kendisi hariç en büyük çarpan yarısıdır" varsayımını sınama', 'sergi', [135, 45, 67], X, None,
  "Bir sergide 135 resim eşit gruplara ayrılacak. Bir öğrencinin varsayımı: 'Bir sayının kendisi hariç en büyük çarpanı o sayının yarısıdır.' 135'in kendisi hariç en büyük çarpanını bul. Sonra varsayım için doğru seçeneği işaretle.",
  ["135'in çarpanlarını bul.", "Kendisi hariç en büyüğünü seç.", "Bunu 135'in yarısıyla karşılaştır.", "Varsayım için kararını seç."],
  A({'type': 'sayi', 'label': "135'in kendisi hariç en büyük çarpanı", 'expr': 'max([x for x in divisors(135) if x < 135])', 'answer': 45,
     'traps': [{'value': 67, 'error': 'E_REMAINDER'}, {'value': 135, 'error': 'E_CONSTRAINT'}]},
    S('Varsayım için doğru seçenek', [
        ("Varsayım her zaman doğrudur; 135'in yarısı yaklaşık 67'dir ve en büyük çarpan odur", 'E_REMAINDER', 'is_factor(67, 135)'),
        ("Bazen doğrudur; 135 tek, yarısı tam sayı değil; en büyük çarpanı 135 ÷ 3 = 45", True, '135 % 2 == 1 and 135 // 3 == 45'),
        ("Varsayım hiçbir zaman doğru değildir; 135'te tutmadığına göre başka hiçbir sayıda da tutmaz", 'E_SOMETIMES', 'max([x for x in divisors(20) if x < 20]) * 2 != 20')], role='gerekce')),
  "135'in çarpanları 1, 3, 5, 9, 15, 27, 45, 135; kendisi hariç en büyüğü 45 = 135 ÷ 3. 67 çarpan değildir (135 = 67 × 2 + 1). Varsayım bazen doğrudur: 20'de tutar (10), 135'te tutmaz.",
  [],
  {'E_REMAINDER': "135 = 67 × 2 + 1; 67 kalan bırakır, çarpan değildir. Tek sayının yarısı tam sayı olmaz.",
   'E_CONSTRAINT': "Soru 'kendisi hariç' diyor; 135'in kendisi sayılmaz. Kalan çarpanların en büyüğü 45'tir.",
   'E_SOMETIMES': "Bir sayıda tutmaması bütün sayılarda tutmadığını göstermez: 20'nin kendisi hariç en büyük çarpanı 10, yani yarısı. Sonuç 'bazen'dir."})

T('097', 16, 'exam', 'bc', '112\'nin bütün çarpanlarını yazma ve listenin eksiksizliğini açıklama', 'kütüphane', [112, 10, 11], X, None,
  "Kütüphanede 112 kitap, her rafta eşit sayıda olacak biçimde raflara dizilecek. Bir raftaki kitap sayısı olabilecek bütün sayıları yaz. Sonra listenin eksiksiz olduğunu nasıl bildiğini açıkla. Yazın yalnız bu cihazda kalır.",
  ["112'nin çarpanlarını 1'den başlayarak çift çift bul.", "Kalan bırakan sayıları ele.", "Durma noktasını belirle.", "Listeyi yaz ve açıklamanı yaz."],
  A({'type': 'liste', 'label': "112'nin çarpanları", 'n': 112, 'answer': [1, 2, 4, 7, 8, 14, 16, 28, 56, 112],
     'errors': {'missing': 'E_MISSING_PAIR', 'extra': 'E_NOT_FACTOR', 'one_self': 'E_ONE_SELF'}},
    {'type': 'yazma', 'label': 'Liste neden eksiksiz?', 'role': 'gerekce',
     'prompt': 'Listenin eksiksiz olduğunu, çiftleri ve durma noktasını kullanarak açıkla.',
     'example': "1'den başladım: 1 × 112, 2 × 56, 4 × 28, 7 × 16, 8 × 14. 3, 5, 6, 9, 10 kalan bıraktı. 11 × 11 = 121 > 112 olduğu için 10'dan sonra yeni çift çıkamaz; her çiftin iki sayısını da yazdım."}),
  "112'nin çarpanları: 1, 2, 4, 7, 8, 14, 16, 28, 56, 112 (5 çift). 3, 5, 6, 9, 10 kalan bırakır. 10 × 10 = 100 ≤ 112, 11 × 11 = 121 > 112; 10'a kadar denemek yeter. Her çarpanın eşi yazılmıştır.",
  [],
  {'E_MISSING_PAIR': "Her çarpanın eşi de listede olmalı: 7 varsa 16 da (7 × 16 = 112), 8 varsa 14 de (8 × 14 = 112).",
   'E_NOT_FACTOR': "Listede yalnız 112'yi kalansız bölen sayılar olur: 112 = 6 × 18 + 4, 6 çarpan değildir.",
   'E_ONE_SELF': "1 ve 112 her zaman çarpandır (1 × 112); liste onlarsız eksiktir."},
  rubric=["1'den başlayarak sistemli deneme yaptığını gösterir.",
          "Bulduğu her çarpanın eşini de yazar (ör. 7 × 16, 8 × 14).",
          "Kalan bırakan sayıları (ör. 3, 5, 6) çarpan saymadığını belirtir.",
          "Durma noktasını gerekçelendirir (11 × 11 = 121 > 112)."])

T('098', 16, 'exam', 'de', '85 öğrenciyi koşullu takımlara ayırma ve seçimi gerekçelendirme', 'takım kurma', [85, 10, 3, 20], X, None,
  "Spor şenliğinde 85 öğrenci eşit takımlara ayrılacak. Her takımda en az 3, en çok 20 öğrenci olmalı. Bir takımdaki öğrenci sayısı kaç olabilir? Hepsini seç. Sonra bir arkadaşın '10 kişilik takımlar da olur.' diyor; ona kısa bir cevap yaz. Yazın yalnız bu cihazda kalır.",
  ["85'in çarpanlarını bul.", "Koşulu (3–20) her çarpana uygula.", "Koşulun hangi çarpanları elediğini seç.", "Arkadaşına cevabını yaz."],
  A({'type': 'plan', 'label': 'Bir takımdaki öğrenci sayısı', 'n': 85, 'when': '3 <= x <= 20', 'ask': 'all', 'answer': [5, 17]},
    S('Koşul hangi çarpanları eler?', [
        ("1 ve 85; ikisi de 85'in çarpanı ama 3–20 aralığının dışında", True, 'is_factor(1, 85) and is_factor(85, 85) and not (3 <= 85 <= 20)'),
        ("Hiçbirini; 85'in çarpanı olan her sayı takım büyüklüğü olabilir", 'E_CONSTRAINT', '3 <= 85 <= 20'),
        ("5 ve 17'yi; ikisi de tek sayı olduğu için öğrenciler eşit bölünemez", 'E_REMAINDER', 'rem(85, 5) != 0')]),
    {'type': 'yazma', 'label': 'Arkadaşına cevap', 'role': 'gerekce',
     'prompt': '10 kişilik takımların neden olmayacağını ve senin seçtiğin sayıların iki koşulu da nasıl sağladığını açıkla.',
     'example': "85 = 10 × 8 + 5; 5 öğrenci takımsız kalır, 10, 85'in çarpanı değil. 85'in çarpanları 1, 5, 17, 85. Bunlardan 3 ile 20 arasında olanlar 5 ve 17: 17 takım × 5 kişi ya da 5 takım × 17 kişi."}),
  "Olası sayılar: 5 ve 17. 85'in çarpanları 1, 5, 17, 85; 1 ve 85 koşulun dışında kalır. 10 olmaz: 85 = 10 × 8 + 5, 5 öğrenci açıkta kalır. Düzenler: 17 takım × 5 kişi ya da 5 takım × 17 kişi.",
  [],
  {'E_CONSTRAINT': "Takım büyüklüğü hem 85'in çarpanı olmalı hem de 3–20 arasında kalmalı. 1 kişilik ya da 85 kişilik takım koşulu bozar.",
   'E_REMAINDER': "Tek sayı olmak bölmeyi bozmaz: 85 = 5 × 17, kalan 0. 5 ve 17 tam takım oluşturur."},
  rubric=["10'un 85'i kalansız bölmediğini gösterir (85 = 10 × 8 + 5).",
          "85'in çarpanlarını eksiksiz kullanır (1, 5, 17, 85).",
          "Koşulu (3–20) her çarpana uygular; 1 ve 85'i eler.",
          "Sonucu en az bir takım düzeniyle örnekler."])

T('099', 16, 'exam', 'ab', 'Üç cümle için doğru/yanlış/bazen kararı verme ve gerekçelendirme', 'matematik', [57, 12, 16, 7], X, None,
  "Her cümle için Doğru, Yanlış ya da Bazen doğru kararını ver. 1) '57'nin çarpan sayısı çifttir.' 2) 'Bir çift sayının bütün çarpanları çifttir.' 3) 'Büyük sayının çarpanı daha çoktur.' 57'nin çarpanları 1, 3, 19, 57'dir; kararlarında başka sayılarla da deneyebilirsin.",
  ["57'nin çarpanlarını eş eş bağla ve say.", "İkinci cümleyi 12 ve 16 ile dene; 1'i unutma.", "Üçüncü cümleyi farklı sayı çiftleriyle dene.", "Her cümle için kararını seç."],
  A(S("1) '57'nin çarpan sayısı çifttir.'", [
        ("Doğru: 1–57 ve 3–19 iki çift, 4 çarpan eder", True, 'nd(57) == 4'),
        ("Yanlış: 57 tek sayı, tek sayının çarpan sayısı da tektir", 'E_SOMETIMES', 'nd(57) % 2 == 1'),
        ("Bazen doğru: 57 bazen 3 çarpanlı, bazen 4 çarpanlı sayılır", 'E_ODD_COUNT')]),
    S("2) 'Bir çift sayının bütün çarpanları çifttir.'", [
        ("Doğru: 4, 8, 16 gibi sayılarda çarpanlar 2, 4, 8 gibi hep çifttir", 'E_ONE_EXAMPLE', 'all(x % 2 == 0 for x in divisors(16))'),
        ("Yanlış: 1 her sayının çarpanı ve tektir; hiçbir çift sayıda tutmaz", True, 'is_factor(1, 12) and 1 % 2 == 1'),
        ("Bazen doğru: 12'de 3 tek çarpan ama 16'nın çarpanları hep çift", 'E_SOMETIMES', 'all(x % 2 == 0 for x in divisors(16))')]),
    S("3) 'Büyük sayının çarpanı daha çoktur.'", [
        ("Doğru: 57, 12'den büyük olduğu için daha çok çarpanı vardır", 'E_BIGGER_MORE', 'nd(57) > nd(12)'),
        ("Bazen doğru: 57'nin 4, 12'nin 6 çarpanı var; ama 12'nin çarpanı 7'ninkinden çok", True, 'nd(57) < nd(12) and nd(12) > nd(7)'),
        ("Yanlış: küçük sayının çarpanı her zaman daha çoktur; 12 ile 57'yi karşılaştırmak bunu gösterir", 'E_SOMETIMES', 'nd(7) > nd(12)')], role='gerekce')),
  "1) Doğru: 57 = 1 × 57 = 3 × 19, 4 çarpan. 2) Yanlış: 1 her sayının çarpanıdır ve tektir; 16'nın çarpanlarında da 1 var. 3) Bazen doğru: 57 > 12 ama 57'nin 4, 12'nin 6 çarpanı var; 12 > 7 ve 12'nin 6, 7'nin 2 çarpanı var.",
  [],
  {'E_SOMETIMES': "Kararı bir-iki örnekle genelleme: tek sayıların çarpan sayısı tek olmak zorunda değil (57'nin 4); 16'nın çarpanları arasında 1 var; küçük sayının çarpanı her zaman çok değil (7 < 12).",
   'E_ODD_COUNT': "Bir sayının çarpan sayısı sabittir: 57'nin çarpanları 1, 3, 19, 57, yani 4. 'Bazen' yalnız birden çok sayı hakkındaki cümleler için anlamlıdır.",
   'E_ONE_EXAMPLE': "16'nın çarpanları 1, 2, 4, 8, 16; 1 tektir. Örnek seçerken 1'i unutmak yanlış genelleme doğurur.",
   'E_BIGGER_MORE': "Büyük sayının çarpanı daha çok olmak zorunda değil: 57 > 12 ama 57'nin 4, 12'nin 6 çarpanı var."})

T('100', 16, 'exam', 'bc', '65 elmayı eşit poşetlere bölme ve 5\'in çarpan olduğunu gerekçelendirme', 'pazar tezgâhı', [65, 4, 5, 6, 13], X, None,
  "Pazar tezgâhında 65 elma, boşta elma kalmadan eşit poşetlere konacak. 4, 5, 6 ve 13'lük poşetleri dene; kalansız olanları seç. Sonra '5, 65'in çarpanıdır.' sonucunu destekleyen bütün doğru gerekçeleri işaretle.",
  ["65'i her poşet boyuna böl; kalanı yaz.", "Kalansız olanları seç.", "Gerekçeleri tek tek denetle.", "Doğru olanların hepsini işaretle."],
  A({'type': 'kalan', 'label': 'Kalansız poşet boyları', 'n': 65, 'tries': [4, 5, 6, 13], 'answer': [5, 13], 'errors': {'remainder': 'E_REMAINDER'}},
    S('Doğru gerekçeler (birden çok)', [
        ("65 = 5 × 13; 5'lik poşetlerle 13 poşet dolar, elma artmaz", True, '5 * 13 == 65'),
        ("65 ÷ 5 işleminde kalan 0'dır", True, 'rem(65, 5) == 0'),
        ("5, 65'ten küçük olduğu için 65'in çarpanıdır", 'E_REMAINDER', 'all(65 % x == 0 for x in range(1, 65))'),
        ("65, 5'in bir katı olduğundan 65 de 5'in çarpanıdır", 'E_FACTOR_MULTIPLE', 'is_factor(65, 5)')], role='gerekce', multi=True)),
  "Kalansız: 5 ve 13 (65 = 4 × 16 + 1, 65 = 6 × 10 + 5). Doğru gerekçeler: 65 = 5 × 13 ve 65 ÷ 5'te kalan 0. Küçük olmak çarpan yapmaz (4 < 65 ama kalan 1); 65, 5'in katıdır, çarpanı değildir.",
  [],
  {'E_REMAINDER': "Küçük olmak çarpan olmaya yetmez: 4 de 65'ten küçük ama 65 = 4 × 16 + 1. Çarpanı kalansız bölme belirler.",
   'E_FACTOR_MULTIPLE': "65, 5'in katıdır; bu yüzden 5, 65'in çarpanıdır. 65 ise 5'ten büyük olduğu için 5'in çarpanı olamaz."})

MOVE = {'062': [2], '066': [1], '078': [2], '079': [1], '080': [2], '082': [1], '083': [2], '084': [1], '086': [2], '087': [1],
        '088': [2], '089': [2], '091': [1], '092': [2], '093': [1], '098': [2], '099': [2, None, 0], '064': [0], '065': [0], '073': [0], '076': [0], '095': [0]}
for t in TASKS:
    if t['id'] not in MOVE:
        continue
    nodes = [n for n in t['interaction']['steps'] if n['type'] == 'secim']
    for n, pos in zip(nodes, MOVE[t['id']]):
        if pos is None:
            continue
        c = next(o for o in n['options'] if o.get('correct'))
        n['options'].remove(c)
        n['options'].insert(pos, c)

json.dump({'tasks': TASKS}, open(OUT, 'w', encoding='utf-8'), ensure_ascii=False, indent=2)
print(len(TASKS), 'görev yazıldı')
