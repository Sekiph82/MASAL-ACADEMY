"""Bilgelik Hazinesi (G06-03-05) görev dosyalarını SPEC.md'ye göre denetler.

Kullanım: python validate.py part-A.json [part-B.json ...]   (ya da tasks.json)
         python validate.py --partial taslak.json   (yazım sırasında: seviye toplam denetimleri atlanır)
         python validate.py --root KLASÖR ...       (oyunlar arası denetim için Türkçe oyunlarının kök klasörü;
                                                     varsayılan: bu dosyanın üst klasörü; --root - ile kapatılır)
Çıkış kodu 0 = hata yok. Bölüm kabulü yalnız --partial OLMADAN, bütün bölümler birlikte verilip 0 hatayla.
Bölümler arası metin/konu/başlık/NESNE (subject) tekrarı ve taze metin tekeli yalnız bütün bölümler birlikte
verildiğinde tam denetlenir. Uzunluk ipucu bölüm başına her çalıştırmada denetlenir.
"""
import importlib.util
import json
import re
import sys
from pathlib import Path

K1, K7, K20, K21 = 'T.K.6.1', 'T.K.6.7', 'T.K.6.20', 'T.K.6.21'
PRIMARY = [K20, K1, K7]
SECONDARY = [K21]                                  # defterde ikincil; yalnız atasözüyle, yalnız 5. tema (s. 115)
COMPONENTS = {K1: 'ab', K7: 'ab', K20: 'ab', K21: 'ab'}
ALL_CODES = set(COMPONENTS)
# Kodun geçtiği tema tabloları (PDF s. 91, 97, 109, 115, 121): görev metninin teması görev kodlarının kesişiminde olmalı
CODE_THEMES = {K1: {1, 2}, K7: {1}, K20: {1, 2, 4, 6}, K21: {5}}
LEVELS = {  # L: (kodlar, tür, görev sayısı, bölüm)
    1: ([K20], 'full', 6, 'A'), 2: ([K20], 'full', 6, 'A'), 3: ([K20], 'full', 6, 'A'), 4: (None, 'case', 5, 'A'),
    5: ([K1], 'full', 6, 'B'), 6: ([K1], 'full', 6, 'B'), 7: ([K7], 'full', 6, 'B'),
    8: ([K7, K20, K1], 'combined', 8, 'B'), 9: (None, 'case', 5, 'B'),
    10: ([K21], 'combined', 6, 'C'), 11: (PRIMARY, 'repair', 6, 'C'), 12: (PRIMARY, 'exam', 10, 'C'),
}
LEVEL_THEMES = {1: {1}, 2: {4}, 3: {6}, 5: {2}, 6: {2}, 7: {1}, 8: {1}, 9: {1}, 10: {5}}
LEVEL_IDS, _n = {}, 1
for _L in sorted(LEVELS):
    LEVEL_IDS[_L] = (_n, _n + LEVELS[_L][2] - 1)
    _n += LEVELS[_L][2]
N_ORIGINAL = _n - 1                                # 76
MEB_LEVEL, MEB_IDS = 13, (N_ORIGINAL + 1, N_ORIGINAL + 15)
TEACH_LEVELS = sorted(L for L, v in LEVELS.items() if v[1] in ('full', 'combined', 'repair'))
COMP_OPEN = {f'{K20}.a': 1, f'{K20}.b': 1, f'{K1}.a': 5, f'{K1}.b': 6, f'{K7}.a': 7, f'{K7}.b': 7,
             f'{K21}.a': 10, f'{K21}.b': 10}
CASE_CODES = {4: {K20}, 9: {K1, K7, K20}}
ID_RANGE = {'A': (1, 23), 'B': (24, 54), 'C': (55, 76)}
D_RANGE = {'A': (1, 99), 'B': (100, 199), 'C': (200, 299)}
REF_TEXT = {
    1: "Deyimleri yazında kullanmayı Deyimler Ülkesi'nde çalışırsın; burada atasözlerini konuşmanda kullanırsın.",
    10: "Örtük ifadenin bütün türlerini Deyimler Ülkesi'nde çalışırsın; burada yalnız atasözüyle ima etmeyi ve gerektiğinde iletiyi açıkça söylemeyi çalışırsın.",
}

# ---- Anahtar Sandığı (SPEC §3): yalnız bu atasözleri kullanılır. Anlamlar ÖZGÜN sözlerle yazıldı (TDK ya da başka
# sözlükten madde kopyalanmadı); ÖĞRETMEN ONAYI BEKLİYOR (SPEC §8.3). Grup: anlamca birbirinin yerine geçebilenler —
# aynı gruptan iki atasözü aynı seçimde doğru + çeldirici olamaz (tek savunulabilir cevap).
SANDIK = {
    'Damlaya damlaya göl olur.': ('Küçük küçük biriktirilen şeyler zamanla büyük bir birikime dönüşür.', 'birikim'),
    'Ak akçe kara gün içindir.': ('Bugün biriktirilen para, ileride gelebilecek zor günlerde işe yarar.', 'birikim'),
    'Sakla samanı, gelir zamanı.': ('Şimdi gereksiz görünen bir şeyi atmamalısın; bir gün ona ihtiyaç duyabilirsin.', 'birikim'),
    'Bugünün işini yarına bırakma.': ('Yapılması gereken işi ertelemeden, zamanında yapmalısın.', 'erteleme'),
    'Sona kalan dona kalır.': ('İşini geciktiren ya da en sona bırakan kişi fırsatı kaçırır.', 'erteleme'),
    'Geç olsun da güç olmasın.': ('Bir işin geç de olsa yapılması, hiç yapılmamasından iyidir.', None),
    'Bir elin nesi var, iki elin sesi var.': ('İnsanlar el birliği yapınca iş kolaylaşır ve daha iyi sonuç verir.', 'isbirligi'),
    'Birlikten kuvvet doğar.': ('Bir araya gelen insanlar, tek tek olduklarından çok daha güçlü olur.', 'isbirligi'),
    'Yalnız taş duvar olmaz.': ('Tek başına büyük bir iş başarılamaz; başkalarının katkısı gerekir.', 'isbirligi'),
    'Emek olmadan yemek olmaz.': ('Çaba göstermeden, çalışmadan bir kazanç elde edilemez.', 'emek'),
    'İşleyen demir ışıldar.': ('Sürekli çalışan ve becerisini kullanan kişi, o beceriyi canlı ve parlak tutar.', 'emek'),
    'Lafla peynir gemisi yürümez.': ('Yalnız konuşarak iş yapılmaz; iş için harekete geçmek gerekir.', None),
    'Akıl akıldan üstündür.': ('Bir kişinin düşünemediğini başkası düşünebilir; bu yüzden fikir almak gerekir.', 'danisma'),
    'Danışan dağı aşmış, danışmayan düz yolda şaşmış.': ('Fikir alarak hareket eden zorlukları aşar; danışmayan kolay işte bile yanılır.', 'danisma'),
    'Bin bilsen de bir bilene danış.': ('Ne kadar çok şey bilirsen bil, işi bilen birine danışmalısın.', 'danisma'),
    'Bilmemek ayıp değil, öğrenmemek ayıptır.': ('Bir şeyi bilmemek utanılacak bir durum değildir; asıl kusur öğrenmeye çalışmamaktır.', None),
    'Ağaç yaşken eğilir.': ('İyi alışkanlıklar ve beceriler en kolay küçük yaşta kazanılır.', None),
    'Akıl yaşta değil, baştadır.': ('Akıllıca düşünmek yaşa bağlı değildir; genç biri de akıllıca davranabilir.', None),
    'Bin işit, bir söyle.': ('Çok dinlemeli, az ve düşünerek konuşmalısın.', 'dinleme'),
    'Söz gümüşse sükût altındır.': ('Bazı durumlarda konuşmak yerine susmak daha değerlidir.', 'dinleme'),
    'Tatlı dil yılanı deliğinden çıkarır.': ('Yumuşak ve kibar konuşma, en zor insanı bile yola getirir.', None),
    'Söz uçar, yazı kalır.': ('Söylenen söz zamanla unutulur; yazıya geçirilen bilgi ise kalıcıdır.', None),
    'Dost kara günde belli olur.': ('Gerçek dost, insanın zor gününde yanında olan kişidir.', None),
    'Bir fincan kahvenin kırk yıl hatırı vardır.': ('Küçük bir iyilik ya da ikram bile uzun yıllar unutulmaz.', None),
    'Komşu komşunun külüne muhtaçtır.': ('İnsanlar en küçük şeyler için bile birbirine ihtiyaç duyar; komşular yardımlaşmalıdır.', None),
    'Üzüm üzüme baka baka kararır.': ('İnsanlar birlikte vakit geçirdikleri kişilerin davranışlarından etkilenir.', None),
    'Gülme komşuna, gelir başına.': ('Başkasının başına gelen kötü duruma gülmemelisin; aynısı senin başına da gelebilir.', 'karsilik'),
    'Ne ekersen onu biçersin.': ('İnsan, yaptığı davranışların karşılığını er geç görür.', 'karsilik'),
    'İyilik eden iyilik bulur.': ('Başkalarına iyilik yapan kişi, bir gün kendisi de iyilik görür.', 'karsilik'),
    'Ayağını yorganına göre uzat.': ('Harcamalarını ve isteklerini elindeki imkâna göre ayarlamalısın.', None),
    'Keskin sirke küpüne zarar.': ('Çabuk öfkelenen kişi, en çok kendine zarar verir.', None),
    'El elden üstündür.': ('Hiç kimse kendini en iyi sanmamalı; ondan daha becerikli biri her zaman çıkabilir.', None),
    'Yalancının mumu yatsıya kadar yanar.': ('Yalan uzun süre gizli kalmaz, kısa sürede ortaya çıkar.', None),
    'Sabrın sonu selamettir.': ('Sabırla bekleyip vazgeçmeyen kişi sonunda iyi bir sonuca ulaşır.', 'sabir'),
    'Her yokuşun bir inişi vardır.': ('Zor günlerin ardından mutlaka daha kolay günler gelir.', 'sabir'),
    'Bir çiçekle yaz olmaz.': ('Tek bir iyi belirti, bir işin tamamen iyiye gittiğini göstermez.', None),
    'Kervan yolda düzülür.': ('İşe başlamak için her şeyin hazır olmasını beklemek gerekmez; eksikler yolda tamamlanır.', None),
    'Görünen köy kılavuz istemez.': ('Apaçık ortada olan bir durumu ayrıca kanıtlamaya ya da açıklamaya gerek yoktur.', None),
    'Taşıma su ile değirmen dönmez.': ('Bir iş, dışarıdan gelen geçici yardımlarla uzun süre yürütülemez; kalıcı bir kaynak gerekir.', None),
    'Misafir umduğunu değil, bulduğunu yer.': ('Konuk, istediğini değil, kendisine sunulanı hoş karşılamalıdır.', None),
}
# Sandıkta olmayan yaygın atasözleri: metinde/üründe geçemez (anlamı oyun kartında verilmeyen atasözü kullanılmaz)
NON_SANDIK = re.compile(
    r'acele işe şeytan|su testisi su yolunda|ağlamayan çocuğa|ateş düştüğü yeri|bal tutan parmağını|'
    r'bir musibet bin nasihat|doğru söyleyeni dokuz köy|dost acı söyler|eşek hoşaftan|güvenme varlığa|'
    r'iyilik yap denize at|kaz gelecek yerden|körle yatan şaşı|meyve veren ağacı taşlarlar|mum dibine ışık|'
    r'perşembenin gelişi|sakla samanı gelir zamanı değil|sütten ağzı yanan|tilkinin dönüp dolaşıp|yuvayı dişi kuş|'
    r'dil kılıçtan keskin|söz ola kese savaşı|zaman her şeyin ilacı|aç tavuk kendini|ayinesi iştir|'
    r'çok bilen çok yanılır|her işte bir hayır|sabır acıdır|erken kalkan yol alır|ak koyunun kara kuzusu|'
    r'az olsun öz olsun|kuş kanadıyla|işten artmaz|demir tavında dövülür|üzüm ye bağını sorma', re.I)

PHASES_FULL = ['model', 'guided', 'guided_faded', 'diagnostic', 'independent', 'transfer']
FRESH = {'independent', 'transfer', 'case', 'exam'}
HELPED = {'model', 'guided', 'guided_faded', 'diagnostic', 'repair'}
HELP = {'model': 'full', 'guided': 'full', 'guided_faded': 'on_request', 'diagnostic': 'on_request', 'repair': 'on_request'}
MECH_OPEN = {'anahtar_sandigi': 1, 'hazine_kapisi': 1, 'pasli_anahtar': 2, 'selam_kapisi': 5, 'soz_yumagi': 6,
             'plan_boncugu': 7, 'soz_halkasi': 7, 'acik_not': 10, 'sinav_sayfasi': 12}
MECH = set(MECH_OPEN)
ERRORS = {'E_MISUSE': 1, 'E_SURFACE': 1, 'E_NOLINK': 1, 'E_FORM': 2, 'E_TONE': 3, 'E_STACK': 3,
          'E_OPEN': 5, 'E_HITAP': 5, 'E_CLOSE': 5, 'E_INTERRUPT': 6, 'E_HOG': 6,
          'E_PLAN': 7, 'E_DRIFT': 7, 'E_GAP': 7, 'E_FILLER': 7, 'E_HIDE': 10, 'E_BLUNT': 10}
INTRO = {'proverb': 1, 'rusty': 2, 'tone': 3, 'open_close': 5, 'turns': 6, 'plan': 7, 'improv': 7, 'ima': 10}
RELATIONS = {'buyuk', 'akran', 'kucuk', 'grup'}
START_KINDS = {'cümle', 'görsel', 'rol kartı', 'örnek olay', 'nesne'}     # T.K.6.7 ortak açıklama, s. 46
NEEDS = {'acik', 'ima', 'ikisi'}
KINDS = {'diyalog', 'durum kartı', 'rol kartı', 'örnek olay', 'mektup', 'günlük', 'haber', 'duyuru', 'bilgi kartı',
         'sohbet notu', 'kulüp defteri'}
HEAD_KINDS = {'diyalog'}
SHORT_KINDS = {'durum kartı', 'rol kartı', 'bilgi kartı'}
MAT_KEYS = {'id', 'kind', 'title', 'theme', 'author', 'topic', 'subject', 'fiction', 'facts', 'sentences'}
LABELS = {'Anahtar', 'Söyle', 'Paslı Anahtar', 'Açılış', 'Kapanış', 'Söz Sırası', 'Plan', 'İleti Yolu'}
LABEL_ORDER = [('Plan', 'Söyle'), ('Anahtar', 'Söyle'), ('Paslı Anahtar', 'Anahtar'), ('Açılış', 'Kapanış'),
               ('İleti Yolu', 'Söyle'), ('Açılış', 'Söyle')]
ALIEN = ('audioCue', 'broadcast', 'swapCue', 'functions', 'chainCue', 'relations', 'routeCue', 'meanings', 'strategies',
         'ownLog', 'stageCue', 'senses', 'figures', 'sketchCue', 'clueKinds', 'frameCue', 'patterns', 'bottleCue', 'digCue',
         'circuitCue')
ALIEN_BLOCKS = ('pin', 'mark', 'swap', 'hook', 'link', 'route', 'stage', 'sketch', 'frame', 'bottle', 'dig', 'circuit')
OTHER_CODE_NOTE = {
    'T.O.6.20': ' (defterde ikincil ama kullanılmaz — SPEC §2.2; 6. sınıf notu gerçek/mecaz/terim, G06-03-02’nin)',
    'T.Y.6.15': ' (G06-03-03’ün; yazıda söz varlığı)', 'T.Y.6.16': ' (G06-03-04’ün)', 'T.O.6.5': ' (G06-03-01’in)',
    'T.K.6.4': ' (G06-03-19’un; soru sorabilme)', 'T.K.6.6': ' (G06-03-20’nin; yaratıcı konuşma)',
    'T.K.6.8': ' (G06-03-18’in; ses)', 'T.K.6.23': ' (G06-03-08’in; beden dili)', 'T.K.6.9': ' (G06-03-08’in; sunum)',
    'T.K.6.16': ' (G06-03-11’in; tartışma)', 'T.K.6.18': ' (G06-03-20’nin; hazırlıklı konuşma)',
    'T.K.6.22': ' (G06-03-06’nın; bağlantı ifadeleri)', 'T.O.5.20': ' (5. sınıf; atasözü tanıma)',
    'T.K.5.17': ' (5. sınıf)', 'T.K.7.21': ' (7. sınıf)'}

GREET = re.compile(r'merhaba|\bselam|günaydın|iyi günler|iyi akşamlar|kolay gelsin|hoş geldin|hoş bulduk|'
                   r'nasılsın|nasılsınız|affedersin|müsaadenizle|izninizle|izin verirsen', re.I)
CLOSE = re.compile(r'görüşmek üzere|hoşça kal|güle güle|iyi günler|iyi akşamlar|teşekkür ederim|teşekkürler|'
                   r'\bsağ ol|kendine iyi bak|kendinize iyi bak|sonra görüşürüz|esen kal|iyi çalışmalar', re.I)
FILLER = re.compile(r'\bşey\b|\byani\b|\bfalan\b|\bfilan\b|\bişte\b|\bhani\b', re.I)
OUT_OF_SCOPE = re.compile(
    r'anlamı nedir|ne anlama gel|anlamını (yaz|söyle|açıkla|tahmin)|atasözü mü|deyim mi|\bdeyim|kökeni|'
    r'atasözünün hikâyesi|\beş anlam|zıt anlam|yakın anlam|eş sesli|gerçek anlam|mecaz anlam|terim anlam|söz sanat|'
    r'benzetme|kişileştirme|konuşturma|abartma|karşıtlık|ikileme|pekiştirme|kalıp söz|\bsözlük|tartışma|çürüt|\bikna|'
    r'sunum|beden dili|ses tonu|tonlama|soru türü|sözde soru|\bözet|ana fikir|ana düşünce|bağlantı ifade|'
    r'yazım kural|noktalama|kurgula|yabancı (kelime|sözcük)|türkçe karşılığ|yanlış (anlamda )?kullanılan (sözcük|kelime)', re.I)
RUBRIC_BAD = re.compile(r'yazım|noktalama|bağlaç|bağlantı ifade|dil yapı|\bvurgu|tonlama|ses tonu|telaffuz|diksiyon|'
                        r'beden dili|yaratıcı|güzel yazı|akıcı|süslü|sunum|soru türü|sözde soru|ikna', re.I)
RUBRIC_REQ = {'K20': ('anlam', 'durum', r'kalı[pb]'), 'K7': ('plan', 'konu', 'eksik', r'doğal'),
              'K1': (r'açılı[şs]', 'hitap', r'kapanı[şs]'), 'K21': ('açık', 'atasöz', 'bağlam')}   # regex (ünsüz yumuşaması: kalıp/kalıbı)
LISTEN_TOOLS = re.compile(r'\bradyo|\bfrekans|\bspiker|\banons|\bpin\b|📌|geri sar|podcast', re.I)
OTHER_TOOLS = re.compile(
    r'\bfener|\bkonak|\bvagon|\bçip\b|\bmercek|\bkanca|\bzincir|Çift Perde|Sade Perde|\bkukla|Gerçek Yaka|Mecaz Yaka|'
    r'bağlam ipi|anlam köprüsü|\beşk[âa]l|tanık turu|\bterazi|\bmühür|\bmührü|söküm|\bdizgi|kalıp gözü|menteşe|'
    r'\bşişe|şamandıra|\biskele|kum eleği|\belek\b|bayrak direği|posta kulesi|ters rüzgâr|prova kürsüsü|kulüp dergisi|'
    r'fabrika bandı|\bkroki|ölçüt cetveli|kazı fırçası|kazı alanı|kıyas tepsisi|sonuç levhası|başlık tabelası|'
    r'sahte buluntu|kamp panosu|akşam meydanı|savunma kartı|katkı kartı|\bHarfi\b|Kıvılcım|\bdevre|Deyim Kesesi|'
    r'Modül Rafı|Bağlam Kadranı|Buluş Defteri|Fuar Standı|Test Lambası|Söz Defteri', re.I)
GAME_NAMES = re.compile(r'Kelime Dedektifi|İki Anlamlı Dünya|Kelime Eşleştirme|Deyimler Ülkesi|Bilgelik Hazinesi|'
                        r'Mesaj Dedektifi|Olay Zinciri|Görev Planlayıcısı|Hikâye Dedektifi|Gizli Mesaj|Yazarlar Kulübü|'
                        r'Sözcük Şehri|Karakter Tasarımcısı|Kim Kimdir|Kelime Fabrikası|Editör Masal|Noktalama Polisi|'
                        r'Radyo Dedektifi|Hikâye Stüdyosu|Kanıt Avcısı')
PRODUCTION = re.compile(r'hikâye(ni|yi)? (yaz|anlat|kur)|öykü(nü|yü)? (yaz|kur)|şiir(ini|i)? yaz|masal(ını|ı)? (yaz|kur)|'
                        r'hayal et(ip)? anlat|taslak|gözden geçir|yayımla|metin yaz', re.I)
NET = re.compile(r'internette ara|google|arama motoru|e-posta (gönder|yaz|at)|sohbet (odası|uygulaması)|canlı sohbet|'
                 r'whatsapp|instagram|tiktok|youtube|https?://|www\.|chatgpt|yapay zekâ uygulamasına (sor|yaz)', re.I)
NET_MAT = re.compile(r'https?://|www\.|@\w+\.(com|net|org)|whatsapp|instagram|tiktok|youtube|google|facebook|chatgpt|'
                     r'gemini|siri\b|alexa', re.I)
PERSONAL = re.compile(r'\b(adın|adını|soyad|okulunun adı|adresin|telefon)|kendi anı(nı|n)\b|senin başından geçen|'
                      r'ailenden biri|ailen(i|in)\b', re.I)
SHOP = re.compile(r'satın al|sepete|indirim|fiyatı|kampanya kodu|abone ol|\bTL\b|\blira\b', re.I)
TIME_PRESSURE = re.compile(r'süren (doluyor|bitiyor)|saniye içinde|hızlı ol|zamana karşı|geri sayım|süre sınırı', re.I)
HEALTH_SAFETY = re.compile(r'ilaç|zehir|tedavi|hastalı|\başı(lar|sı|yı|ya)?\b|vitamin|alerji|\byanık|elektrik|\bpriz|'
                           r'\bgaz\b|yüzme|boğul|güneşe bak|trafik|\bkask|emniyet kemeri|deprem|yangın|bıçak|kibrit|'
                           r'çakmak|şifre|parola|batarya|lazer', re.I)
MEASURE = re.compile(r'\d|derece|metre|kilogram|\bgram|saniye|dakika|\bvolt|\bwatt|kilometre|santim|ışık yılı|yüzde', re.I)
FAMOUS = re.compile(r'Atatürk|Mustafa Kemal|İsmet İnönü|Kâzım Karabekir|Halide Edib|Nene Hatun|Yunus Emre|Mevlana|Mevlânâ|'
                    r'Nasreddin|Fatih Sultan|Mimar Sinan|Kaşgarlı|Dede Korkut|Aziz Sancar|Barış Manço|Âşık Veysel|Aşık Veysel|'
                    r'Mehmet Akif|Cahit Arf|Nazım Hikmet|Orhan Veli|Ziya Gökalp|Ömer Seyfettin|Karacaoğlan|Evliya Çelebi|'
                    r'Piri Reis|Uluğ Bey|İbn-i Sina|Hezarfen|Cezeri|Naim Süleymanoğlu|Mete Gazoz|Nuri Demirağ|Vecihi|'
                    r'Sabiha Gökçen|Canan Dağdeviren|Einstein|Edison|Tesla|Newton|Marie Curie|Graham Bell', re.I)
COPY_GUARD = re.compile(r'Korkma,? sönmez|Dağ başını duman almış|Dandini dandini|Ninni de bebeğim|Çanakkale içinde|'
                        r'Bahçelerde börülce|Mâni mâni|Uzun ince bir yoldayım|Ne mutlu Türk[’\']?üm diyene', re.I)
CATCH_ALL = re.compile(r'^(hepsi|hiçbiri|yukarıdaki|her ikisi|tümü|a ve b|b ve c|ikisi de)\b', re.I)
NEG_STEM = re.compile(r'(hangisi|hangileri)[^?]*\b(değildir|yoktur|olamaz)\b', re.I)
NUMBER = re.compile(r'\b\d{3,}\b')
CARD_HEAD = re.compile(r'^[^:]{2,30}:\s')
PRIVACY = re.compile(r'[^.!?]*cihazda[^.!?]*[.!?]?', re.I)
STOP = {'ve', 'ile', 'bir', 'bu', 'şu', 'o', 'da', 'de', 'mi', 'mı', 'mu', 'mü', 'için', 'gibi', 'ama', 'çok', 'en', 'ne',
        'ki', 'ya', 'daha', 'her', 'olan', 'olarak', 'sen', 'ben', 'biz', 'siz', 'onu', 'bunu', 'şimdi', 'bugün'}
LENGTH_CUE_MAX, LENGTH_CUE_MIN_N = 0.45, 4
SUBJECT_SIM = TOPIC_SIM = TITLE_SIM = 0.6


def low(s):
    return str(s).replace('’', "'").replace('I', 'ı').replace('İ', 'i').lower().strip()


def tokens(s):
    return re.findall(r'[0-9a-zçğıöşüâîû]+', low(s))


def stems(s):
    return {w[:5] for w in tokens(s) if w not in STOP and len(w) > 1}


def jaccard(a, b):
    a, b = stems(a), stems(b)
    return len(a & b) / len(a | b) if a and b else 0.0


PROV_TOK = {p: tokens(p) for p in SANDIK}


def strip_proverbs(s):
    t = ' ' + ' '.join(tokens(s)) + ' '
    for p, tk in PROV_TOK.items():
        t = t.replace(' ' + ' '.join(tk) + ' ', ' § ')
    return t


def grams(s, n=5):
    t = strip_proverbs(s).split()
    return {tuple(t[k:k + n]) for k in range(len(t) - n + 1) if '§' not in t[k:k + n]}


def surface_overlap(a, b):
    """Yüzey benzerliği: bir sözcük ötekinin başı (≥3 harf; ekli biçim: söz ~ sözü, taşıma ~ taşımaya)."""
    A = {w for w in tokens(a) if w not in STOP and len(w) >= 3}
    B = {w for w in tokens(b) if w not in STOP and len(w) >= 3}
    return {x for x in A for y in B if x.startswith(y) or y.startswith(x)}


def nwords(s):
    return len(tokens(s))


def fingerprint(m):
    return ' '.join(tokens(' '.join(s.get('text', '') for s in m.get('sentences') or [])))


def as_list(x):
    return x if isinstance(x, list) else ([x] if x else [])


def has(text, part):
    return isinstance(part, str) and bool(part.strip()) and low(part) in low(text)


def proverbs_in(text):
    """Metinde birebir (noktalama/büyük harf hariç) geçen Sandık atasözleri."""
    t = ' ' + ' '.join(tokens(text)) + ' '
    return [p for p, tk in PROV_TOK.items() if ' ' + ' '.join(tk) + ' ' in t]


def near(p):
    g = SANDIK.get(p, (None, None))[1]
    return {q for q, v in SANDIK.items() if g and v[1] == g} | {p}


def form_broken(text, p):
    """Atasözünün bozulmuş kalıbı: sözcüklerinin en az yarısını paylaşır ama birebir değil."""
    if p in proverbs_in(text):
        return False
    ps = {w[:5] for w in PROV_TOK[p] if w not in STOP}
    return bool(ps) and len(ps & stems(text)) * 2 >= len(ps)


def first_sentence(text):
    return re.split(r'(?<=[.!?])\s+', text.strip())[0] if text else ''


def last_sentence(text):
    return re.split(r'(?<=[.!?])\s+', text.strip())[-1] if text else ''


# 04 Deyimler Ülkesi'nin Deyim Kesesi: bu oyunda deyim kullanılmaz (sınır) — kardeş klasörden okunur
def load_idioms(root):
    p = Path(root) / 'idiom-land' / 'validate.py' if root else None
    if not p or not p.exists():
        return None
    spec = importlib.util.spec_from_file_location('_idiom_land_validate', p)
    mod = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(mod)
    return getattr(mod, 'IDIOM_RX', None)


IDIOM_RX = None


def idiom_in(text):
    if not IDIOM_RX:
        return None
    lt = low(text)
    for k, rx in IDIOM_RX.items():
        if rx.search(lt):
            return k
    return None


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
    elif L is not None and ERRORS[e] > L:
        errs.append(f'{i}: {where}: {e} L{ERRORS[e]}’de açılır; L{L}’de kullanılamaz')
    if e not in (t.get('feedback') or {}):
        errs.append(f'{i}: {where}: {e} için feedback yok')
    if e not in (t.get('repair') or {}):
        errs.append(f'{i}: {where}: {e} için repair yok')
    if not o.get('why') or nwords(o.get('why', '')) < 4:
        errs.append(f'{i}: {where}: why yok ya da 4 sözcükten kısa')


ITYPES = {'secim', 'coklu_secim', 'hazine', 'siniflama', 'eslestirme', 'siralama', 'yazma', 'kayit', 'adimli'}
ALLOWED = {'secim': {'options', 'answerCheck'}, 'coklu_secim': {'options'}, 'hazine': set(),
           'siniflama': {'items', 'slots', 'key', 'traps'}, 'eslestirme': {'items', 'slots', 'key', 'traps'},
           'siralama': {'items', 'key', 'traps'}, 'yazma': {'slots', 'answer', 'traps'}, 'kayit': {'slots', 'answer', 'traps'},
           'adimli': {'steps'}}
COMMON = {'type', 'vault', 'shown', 'label'}
SHOWN = {'solutions', 'items', 'cards'}
VAULT_KEYS = {'situation', 'proverb', 'speech', 'rusty', 'turns', 'plan', 'starters', 'play', 'traps'}
SIT_KEYS = {'audience', 'relation', 'hitap', 'setting', 'purpose', 'message', 'keep', 'start', 'need', 'why'}
SPEECH_KEYS = {'text', 'open', 'close', 'link', 'mode', 'plain'}
TRAP_KINDS = {'proverb', 'speech', 'open', 'close', 'take', 'give', 'plan', 'mode'}


def walk(it, depth=0):
    if isinstance(it, dict):
        yield it
        if it.get('type') == 'adimli' and depth == 0:
            for st in it.get('steps') or []:
                yield from walk(st, depth + 1)


def check_proverb_obj(i, pv, where, errs):
    if not isinstance(pv, dict) or set(pv) != {'text', 'meaning'}:
        errs.append(f'{i}: {where} {{text, meaning}} olmalı')
        return None
    if pv['text'] not in SANDIK:
        errs.append(f'{i}: {where}: "{pv["text"]}" Anahtar Sandığı’nda yok (SPEC §3; anlamı oyun kartında verilmeyen atasözü kullanılmaz)')
        return None
    if pv['meaning'] != SANDIK[pv['text']][0]:
        errs.append(f'{i}: {where}: "{pv["text"]}" anlamı Sandık kartındakiyle birebir aynı olmalı: "{SANDIK[pv["text"]][0]}"')
    return pv['text']


def quietest(lines):
    cnt = {}
    for ln in lines:
        cnt[ln.get('who')] = cnt.get(ln.get('who'), 0) + 1
    m = min(cnt.values()) if cnt else 0
    return {w for w, c in cnt.items() if c == m}, set(cnt)


def check_vault(i, t, v, mat_text, L, where, errs, warns):
    phase, outs = t.get('phase'), set(t.get('outcomes') or [])
    if not isinstance(v, dict) or set(v) - VAULT_KEYS:
        errs.append(f'{i}: {where}: {sorted(VAULT_KEYS)} dışında anahtar')
        return
    if not v.get('play'):
        errs.append(f'{i}: {where}.play yok (hazine kapısında ne olur)')
    # ---- durum
    s = v.get('situation')
    if not isinstance(s, dict) or set(s) - SIT_KEYS:
        errs.append(f'{i}: {where}.situation {sorted(SIT_KEYS)} alanlarından oluşmalı')
        s = {}
    for k in ('audience', 'relation', 'setting', 'purpose', 'message', 'keep'):
        if not s.get(k):
            errs.append(f'{i}: {where}.situation.{k} yok')
    if s.get('relation') and s['relation'] not in RELATIONS:
        errs.append(f'{i}: {where}.situation.relation {sorted(RELATIONS)} olmalı')
    if s.get('purpose') and nwords(s['purpose']) < 3:
        errs.append(f'{i}: {where}.situation.purpose ≥3 sözcük')
    msg = s.get('message') or ''
    if msg and (nwords(msg) < 4 or proverbs_in(msg)):
        errs.append(f'{i}: {where}.situation.message açık çekirdek ileti olmalı (≥4 sözcük, atasözü içermez)')
    keep = s.get('keep') if isinstance(s.get('keep'), list) else []
    if not keep or not all(isinstance(k, str) and k.strip() for k in keep):
        errs.append(f'{i}: {where}.situation.keep ≥1 korunacak öğe (metin) olmalı')
        keep = []
    for k in keep:
        if msg and not has(msg, k):
            errs.append(f'{i}: {where}.situation.keep "{k}" message içinde geçmiyor')
    need_hitap = f'{K1}.a' in (t.get('components') or [])
    if need_hitap and not s.get('hitap'):
        errs.append(f'{i}: {where}.situation.hitap (dinleyene uygun hitap) T.K.6.1.a için zorunlu')
    if K7 in outs:
        st = s.get('start')
        if not isinstance(st, dict) or set(st) != {'kind', 'text'} or st.get('kind') not in START_KINDS or not st.get('text'):
            errs.append(f'{i}: {where}.situation.start {{kind ∈ {sorted(START_KINDS)}, text}} (çıkış noktası, s. 46) olmalı')
    need = s.get('need')
    if K21 in outs:
        if need not in NEEDS or nwords(s.get('why', '')) < 5:
            errs.append(f'{i}: {where}.situation need ∈ {sorted(NEEDS)} ve why (≥5 sözcük) T.K.6.21 için zorunlu')
    elif need is not None or 'why' in s:
        errs.append(f'{i}: {where}.situation need/why yalnız T.K.6.21 görevinde')
    # ---- atasözü (anahtar)
    prov = None
    if 'proverb' in v:
        if not outs & {K20, K21}:
            errs.append(f'{i}: {where}.proverb yalnız T.K.6.20/T.K.6.21 görevinde (kod dürüstlüğü)')
        prov = check_proverb_obj(i, v['proverb'], f'{where}.proverb', errs)
    # ---- paslı anahtar (yanlış anlamda kullanılmış atasözü)
    ru = v.get('rusty')
    if ru is not None:
        if L < INTRO['rusty']:
            errs.append(f'{i}: {where}.rusty L{INTRO["rusty"]}’de açılır')
        if not isinstance(ru, dict) or set(ru) != {'said', 'sentence', 'fix'}:
            errs.append(f'{i}: {where}.rusty {{said, sentence, fix}} olmalı')
        else:
            if ru['said'] not in SANDIK or ru['fix'] not in SANDIK:
                errs.append(f'{i}: {where}.rusty: said ve fix Sandık atasözü olmalı')
            elif ru['said'] in near(ru['fix']):
                errs.append(f'{i}: {where}.rusty: yanlış kullanılan atasözü doğrusuyla aynı anlam grubunda — gerçekten yanlış değil')
            if not isinstance(ru.get('sentence'), int) or ru['said'] not in proverbs_in(mat_text.get(ru.get('sentence'), '')):
                errs.append(f'{i}: {where}.rusty: yanlış kullanılan atasözü metnin {ru.get("sentence")}. cümlesinde birebir geçmiyor')
            if prov and prov != ru['fix']:
                errs.append(f'{i}: {where}: proverb (doğru anahtar) rusty.fix ile aynı olmalı')
    # ---- konuşma (ürün)
    sp = v.get('speech')
    text = ''
    if sp is not None:
        if not isinstance(sp, dict) or not isinstance(sp.get('text'), str) or set(sp) - SPEECH_KEYS:
            errs.append(f'{i}: {where}.speech {{text, open?, close?, link?, mode?, plain?}} olmalı')
            sp = {}
        text = sp.get('text', '')
        if text and not 8 <= nwords(text) <= 120:
            errs.append(f'{i}: {where}.speech.text 8–120 sözcük olmalı ({nwords(text)})')
        for k in keep:
            if text and not has(text, k):
                errs.append(f'{i}: {where}.speech korunacak öğeyi içermiyor: "{k}" (konudan sapma)')
        found = proverbs_in(text)
        if NON_SANDIK.search(text):
            errs.append(f'{i}: {where}.speech Sandıkta olmayan atasözü içeriyor ("{NON_SANDIK.search(text).group(0)}")')
        if idiom_in(text):
            errs.append(f'{i}: {where}.speech deyim içeriyor ("{idiom_in(text)}") — deyim kullanımı G06-03-04’ün')
        if len(found) > 1:
            errs.append(f'{i}: {where}.speech birden çok atasözü içeriyor (E_STACK doğru cevap olamaz)')
        mode = sp.get('mode')
        if K21 in outs:
            if mode not in NEEDS or (need in NEEDS and mode != need):
                errs.append(f'{i}: {where}.speech.mode ∈ {sorted(NEEDS)} ve situation.need ile aynı olmalı')
            if mode == 'acik' and found:
                errs.append(f'{i}: {where}: açık iletide atasözü olmaz')
            if mode in ('ima', 'ikisi'):
                if not prov or prov not in found:
                    errs.append(f'{i}: {where}: ima/ikisi kipinde seçilen atasözü konuşmada birebir geçmeli')
                if MEASURE.search(text) and mode == 'ima':
                    errs.append(f'{i}: {where}: yalnız ima eden konuşma ölçü/sayı içeremez (ölçüm açık söylenir)')
                if HEALTH_SAFETY.search(text) and mode == 'ima':
                    errs.append(f'{i}: {where}: sağlık/güvenlik bilgisi atasözüyle ima edilmez')
                if mode == 'ima' and msg and low(msg).rstrip('.!?') in low(text):
                    errs.append(f'{i}: {where}: ima kipinde ileti aynen söylenmez')
            pl = sp.get('plain')
            if mode == 'ikisi':
                if not isinstance(pl, list) or not pl or any(not has(text, p) or proverbs_in(p) for p in pl):
                    errs.append(f'{i}: {where}.speech.plain: ikisi kipinde açıkça söylenen ≥1 parça üründe birebir ve atasözsüz olmalı')
            elif pl is not None:
                errs.append(f'{i}: {where}.speech.plain yalnız ikisi kipinde')
        else:
            if mode is not None or 'plain' in sp:
                errs.append(f'{i}: {where}.speech.mode/plain yalnız T.K.6.21 görevinde')
            if prov and text and prov not in found:
                errs.append(f'{i}: {where}: seçilen atasözü konuşmada birebir (kalıbı bozulmadan) geçmeli')
            if found and not outs & {K20}:
                errs.append(f'{i}: {where}: T.K.6.20 kodu olmayan görevin konuşmasında atasözü olmaz')
        if prov and (K20 in outs or mode in ('ima', 'ikisi')):
            ln = sp.get('link')
            if not isinstance(ln, str) or not has(text, ln) or proverbs_in(ln) or not any(has(ln, k) for k in keep):
                errs.append(f'{i}: {where}.speech.link: atasözünü duruma bağlayan, üründe birebir geçen, atasözsüz ve '
                            f'≥1 keep öğesi içeren cümle parçası olmalı (E_NOLINK)')
        if FAMOUS.search(text):
            errs.append(f'{i}: {where}: atasözü/konuşma gerçek bir kişiye yöneltilemez ({FAMOUS.search(text).group(0)})')
        if K1 in outs and f'{K1}.a' in (t.get('components') or []):
            op, cl = sp.get('open'), sp.get('close')
            if not isinstance(op, str) or not GREET.search(op) or not low(text).startswith(low(op).rstrip()):
                errs.append(f'{i}: {where}.speech.open konuşmanın başında birebir olmalı ve selam/başlatma kalıbı içermeli')
            elif s.get('hitap') and not has(op, s['hitap']):
                errs.append(f'{i}: {where}.speech.open dinleyenin hitabını ("{s["hitap"]}") içermeli')
            if not isinstance(cl, str) or not CLOSE.search(cl) or not low(text).rstrip('.!? ').endswith(low(cl).rstrip('.!? ')):
                errs.append(f'{i}: {where}.speech.close konuşmanın sonunda birebir olmalı ve kapanış kalıbı içermeli')
        elif 'open' in sp or 'close' in sp:
            if not outs & {K1}:
                errs.append(f'{i}: {where}.speech.open/close yalnız T.K.6.1.a görevinde')
        if len(FILLER.findall(text)) >= 2:
            errs.append(f'{i}: {where}.speech dolgu sözcükleri içeriyor (E_FILLER doğru cevap olamaz)')
    # ---- plan (T.K.6.7.a)
    plan = v.get('plan')
    if plan is not None:
        if L < INTRO['plan']:
            errs.append(f'{i}: {where}.plan L{INTRO["plan"]}’de açılır')
        if not isinstance(plan, list) or len(plan) != 3 or any(not isinstance(b, str) or not 1 <= nwords(b) <= 4 for b in plan):
            errs.append(f'{i}: {where}.plan 3 boncuk, her biri 1–4 sözcük (anahtar sözcük; cümle değil — hazırlıksız konuşma) olmalı')
            plan = []
        for b in plan:
            if text and not stems(b) & stems(text):
                errs.append(f'{i}: {where}.plan boncuğu "{b}" konuşmada karşılanmıyor (eksiksiz konuşma)')
    elif K7 in outs and f'{K7}.a' in (t.get('components') or []):
        errs.append(f'{i}: {where}.plan (Plan Boncuğu) T.K.6.7.a için zorunlu')
    # ---- söz sırası (T.K.6.1.b)
    tu = v.get('turns')
    qset, who = set(), set()
    if tu is not None:
        if L < INTRO['turns']:
            errs.append(f'{i}: {where}.turns L{INTRO["turns"]}’da açılır')
        lines = tu.get('lines') if isinstance(tu, dict) else None
        if not isinstance(tu, dict) or set(tu) - {'lines', 'take', 'give'} or not isinstance(lines, list) or len(lines) < 3 \
                or any(not isinstance(x, dict) or set(x) != {'who', 'text', 'yields'} or not isinstance(x['yields'], bool) for x in lines):
            errs.append(f'{i}: {where}.turns {{lines: [≥3 {{who, text, yields}}], take, give}} olmalı')
        else:
            qset, who = quietest(lines)
            if len(who) < 3:
                errs.append(f'{i}: {where}.turns en az 3 konuşmacı ister (söz sırası anlamlı olmalı)')
            tk = tu.get('take')
            if not isinstance(tk, int) or not 0 <= tk < len(lines) or not lines[tk]['yields']:
                errs.append(f'{i}: {where}.turns.take sözünü bitirip sözü bırakan (yields) bir satırın sırası olmalı')
            if all(x['yields'] for x in lines):
                errs.append(f'{i}: {where}.turns: en az bir satır sözü bırakmamalı (yoksa araya girme tuzağı anlamsız)')
            gv = tu.get('give')
            if gv is not None:
                if not isinstance(gv, dict) or set(gv) != {'to', 'text'} or gv.get('to') not in qset \
                        or not str(gv.get('text', '')).rstrip().endswith('?') or not has(gv.get('text', ''), gv.get('to', '')):
                    errs.append(f'{i}: {where}.turns.give en az konuşmuş kişiye adıyla seslenen bir soru olmalı ({sorted(qset)})')
    elif f'{K1}.b' in (t.get('components') or []):
        errs.append(f'{i}: {where}.turns (Söz Yumağı) T.K.6.1.b için zorunlu')
    # ---- başlangıçlar
    if 'starters' in v and phase not in HELPED:
        errs.append(f'{i}: {where}.starters yalnız yardım alan aşamalarda ({sorted(HELPED)})')
    # ---- tuzaklar
    traps = v.get('traps') or []
    if phase != 'model' and not traps:
        errs.append(f'{i}: {where}: model dışındaki aşamalarda en az bir kapı tuzağı olmalı')
    sit_text = ' '.join([msg, s.get('setting', '') or '', s.get('purpose', '') or ''] + list(mat_text.values()))
    for k, tr in enumerate(traps if isinstance(traps, list) else []):
        w = f'{where}.traps[{k}]'
        kk = set(tr) & TRAP_KINDS if isinstance(tr, dict) else set()
        if len(kk) != 1 or set(tr) - TRAP_KINDS - {'error', 'why'}:
            errs.append(f'{i}: {w}: tek bir alternatif ({sorted(TRAP_KINDS)}) + error, why olmalı')
            continue
        kind = kk.pop()
        val, e = tr[kind], tr.get('error')
        ok, same = True, False
        if kind == 'proverb':
            ok = val in SANDIK and prov is not None
            if ok:
                same = val == prov
                if val in near(prov) and not same:
                    errs.append(f'{i}: {w}: tuzak atasözü doğrusuyla aynı anlam grubunda — ikinci savunulabilir cevap')
                if e == 'E_SURFACE' and not surface_overlap(val, sit_text):
                    errs.append(f'{i}: {w}: E_SURFACE tuzağı durum metniyle sözcük paylaşmalı (yüzey benzerliği)')
                if e not in ('E_MISUSE', 'E_SURFACE', 'E_TONE'):
                    errs.append(f'{i}: {w}: atasözü tuzağı E_MISUSE, E_SURFACE ya da E_TONE olmalı')
        elif kind == 'speech':
            ok = isinstance(val, str) and nwords(val) >= 5 and bool(text)
            if ok:
                same = low(val) == low(text)
                fv = proverbs_in(val)
                miss_keep = any(not has(val, x) for x in keep)
                if e == 'E_FORM' and not (prov and form_broken(val, prov)):
                    errs.append(f'{i}: {w}: E_FORM tuzağı seçilen atasözünün bozulmuş kalıbı olmalı (sözcük paylaşır, birebir değil)')
                if e == 'E_NOLINK' and not (prov in fv and all(not has(val, x) for x in keep)):
                    errs.append(f'{i}: {w}: E_NOLINK tuzağı atasözünü söyleyip durumu (keep) hiç anmamalı')
                if e == 'E_STACK' and len(fv) < 2:
                    errs.append(f'{i}: {w}: E_STACK tuzağı en az iki atasözünü üst üste içermeli')
                if e == 'E_MISUSE' and not (fv and all(p not in near(prov or '') for p in fv)):
                    errs.append(f'{i}: {w}: E_MISUSE tuzağı anlamı duruma uymayan (başka gruptan) bir Sandık atasözü içermeli')
                if e == 'E_TONE' and not fv:
                    errs.append(f'{i}: {w}: E_TONE tuzağı bir atasözünü kırıcı/yersiz biçimde kullanmalı')
                if e == 'E_DRIFT' and not miss_keep:
                    errs.append(f'{i}: {w}: E_DRIFT tuzağı durumun en az bir öğesini (keep) kaybetmeli')
                if e == 'E_GAP' and not (plan and any(not stems(b) & stems(val) for b in plan)):
                    errs.append(f'{i}: {w}: E_GAP tuzağı plan boncuklarından birini karşılamamalı')
                if e == 'E_FILLER' and len(FILLER.findall(val)) < 2:
                    errs.append(f'{i}: {w}: E_FILLER tuzağı gereksiz dolgu ifadeleri (şey, yani, işte…) içermeli')
                if e == 'E_OPEN' and GREET.search(first_sentence(val)):
                    errs.append(f'{i}: {w}: E_OPEN tuzağı selam/başlatma kalıbı olmadan başlamalı')
                if e == 'E_HITAP' and s.get('hitap') and has(first_sentence(val), s['hitap']):
                    errs.append(f'{i}: {w}: E_HITAP tuzağı dinleyene uygun hitabı içermemeli')
                if e == 'E_CLOSE' and CLOSE.search(last_sentence(val)):
                    errs.append(f'{i}: {w}: E_CLOSE tuzağı kapanış kalıbı olmadan bitmeli')
                if e == 'E_HIDE' and not (need in ('acik', 'ikisi') and fv and all(not has(val, p) for p in (sp or {}).get('plain') or keep)):
                    errs.append(f'{i}: {w}: E_HIDE tuzağı açık söylenmesi gereken iletiyi yalnız atasözüyle ima etmeli')
                if e == 'E_BLUNT' and not (need == 'ima' and not fv):
                    errs.append(f'{i}: {w}: E_BLUNT tuzağı ima uygunken atasözsüz düz/sert söylemeli')
        elif kind == 'open':
            ok = isinstance(val, str) and bool(val.strip()) and need_hitap
            if ok:
                same = low(val) == low((sp or {}).get('open', ''))
                if e == 'E_OPEN' and GREET.search(val):
                    errs.append(f'{i}: {w}: E_OPEN tuzağında selam/başlatma kalıbı olmamalı')
                if e == 'E_HITAP' and (not GREET.search(val) or has(val, s.get('hitap', ''))):
                    errs.append(f'{i}: {w}: E_HITAP tuzağı selam içerip yanlış hitapla seslenmeli')
                if e not in ('E_OPEN', 'E_HITAP'):
                    errs.append(f'{i}: {w}: açılış tuzağı E_OPEN ya da E_HITAP olmalı')
        elif kind == 'close':
            ok = isinstance(val, str) and bool(val.strip()) and need_hitap
            if ok:
                same = low(val) == low((sp or {}).get('close', ''))
                if e != 'E_CLOSE' or CLOSE.search(val):
                    errs.append(f'{i}: {w}: kapanış tuzağı E_CLOSE olmalı ve kapanış kalıbı içermemeli')
        elif kind == 'take':
            lines = (tu or {}).get('lines') or []
            ok = isinstance(val, int) and 0 <= val < len(lines)
            if ok:
                same = val == (tu or {}).get('take')
                if e != 'E_INTERRUPT' or lines[val].get('yields'):
                    errs.append(f'{i}: {w}: söz alma tuzağı E_INTERRUPT olmalı ve sözünü bitirmemiş bir satırı göstermeli')
        elif kind == 'give':
            ok = tu is not None and (val is None or (isinstance(val, dict) and set(val) == {'to', 'text'}))
            if ok:
                same = val == (tu or {}).get('give')
                if e != 'E_HOG' or (val is not None and val.get('to') in qset):
                    errs.append(f'{i}: {w}: söz verme tuzağı E_HOG olmalı (söz vermemek ya da çok konuşmuş kişiye vermek)')
        elif kind == 'plan':
            ok = plan is not None and isinstance(val, list)
            if ok:
                same = val == plan
                if e == 'E_PLAN' and not (len(val) < 3 or any(nwords(b) > 4 for b in val if isinstance(b, str))):
                    errs.append(f'{i}: {w}: E_PLAN tuzağı eksik plan ya da cümle cümle yazılmış (ezber) plan olmalı')
                if e not in ('E_PLAN', 'E_GAP', 'E_DRIFT'):
                    errs.append(f'{i}: {w}: plan tuzağı E_PLAN, E_GAP ya da E_DRIFT olmalı')
        elif kind == 'mode':
            ok = K21 in outs and val in NEEDS
            if ok:
                same = val == need
                if not ((e == 'E_HIDE' and val == 'ima' and need in ('acik', 'ikisi')) or (e == 'E_BLUNT' and val == 'acik' and need == 'ima')
                        or (e == 'E_HIDE' and val == 'acik' and need == 'ikisi')):
                    errs.append(f'{i}: {w}: kip tuzağı E_HIDE (açık gerekirken ima) ya da E_BLUNT (ima uygunken düz) olmalı')
        if not ok:
            errs.append(f'{i}: {w}: {kind} tuzağı geçersiz biçimde ya da kapıda karşılığı yok (SPEC §6)')
        elif same:
            errs.append(f'{i}: {w}: tuzak doğru cevapla aynı')
        _err(i, t, tr, w, errs, L)


def option_proverbs(opts):
    return [proverbs_in(o.get('text', '')) for o in opts]


def check_options(i, t, it, where, errs, warns, L, vault, lc):
    opts = it.get('options') or []
    _ids(opts, f'{where}.options', errs, i)
    lab, phase = it.get('label'), t.get('phase')
    need_n = 3 if lab in ('Anahtar', 'Paslı Anahtar', 'İleti Yolu', 'Açılış', 'Kapanış') or phase == 'exam' else 2
    if lab == 'Anahtar' and phase in FRESH:
        need_n = 4
    if len(opts) < need_n:
        errs.append(f'{i}: {where}: en az {need_n} seçenek olmalı')
    nc = sum(1 for o in opts if o.get('correct') is True)
    if it['type'] == 'secim' and nc != 1:
        errs.append(f'{i}: {where}: secim tam 1 doğru seçenek ister ({nc})')
    if it['type'] == 'coklu_secim' and nc < 2:
        errs.append(f'{i}: {where}: coklu_secim en az 2 doğru ister ({nc})')
    if it['type'] == 'secim' and nc == 1 and len(opts) >= 3:   # uzunluk ipucu kaydı (bölüm başına)
        ln = [len(' '.join(tokens(o.get('text', '')))) for o in opts]
        c = next(k for k, o in enumerate(opts) if o.get('correct') is True)
        others = [x for k, x in enumerate(ln) if k != c]
        lc.append((ln[c] > max(others), ln[c] < min(others)))
    norm = [' '.join(tokens(o.get('text', ''))) for o in opts]
    if len(set(norm)) != len(norm):
        errs.append(f'{i}: {where}: iki seçenek aynı (normalleştirilmiş metin) — tek savunulabilir cevap yok')
    for a in range(len(opts)):
        for b in range(a + 1, len(opts)):
            if jaccard(opts[a].get('text', ''), opts[b].get('text', '')) >= 0.85 and 'E_FORM' not in (opts[a].get('error'), opts[b].get('error')):
                warns.append(f'{i}: {where}: "{opts[a].get("id")}" ile "{opts[b].get("id")}" neredeyse aynı (≥0,85)')
    whys = [low(o.get('why', '')) for o in opts if 'why' in o]
    if len(set(whys)) != len(whys):
        errs.append(f'{i}: {where}: iki yanlış seçeneğin "why" açıklaması aynı — her çeldirici kendi nedeniyle yanlış olmalı')
    for o in opts:
        w = f'{where}.options[{o.get("id")}]'
        if CATCH_ALL.search(str(o.get('text', '')).strip()):
            errs.append(f'{i}: {w}: "hepsi/hiçbiri/her ikisi" türü seçenek yasak (tek savunulabilir cevap)')
        if NON_SANDIK.search(o.get('text', '')):
            errs.append(f'{i}: {w}: Sandıkta olmayan atasözü ("{NON_SANDIK.search(o.get("text", "")).group(0)}")')
        if o.get('correct') is True:
            if set(o) != {'id', 'text', 'correct'}:
                errs.append(f'{i}: {w}: doğru seçenek yalnız {{id, text, correct}} taşır')
        else:
            if set(o) != {'id', 'text', 'error', 'why'}:
                errs.append(f'{i}: {w}: yanlış seçenek {{id, text, error, why}} olmalı')
            _err(i, t, o, w, errs, L)
    # "Anahtar": seçenekler Sandık atasözleridir; doğrusu kapıdaki anahtardır; çeldirici onunla aynı anlam grubunda olamaz
    ops = option_proverbs(opts)
    if lab == 'Anahtar':
        if any(len(p) != 1 or ' '.join(tokens(p[0])) != ' '.join(tokens(o.get('text', ''))) for p, o in zip(ops, opts) if True):
            errs.append(f'{i}: {where}: "Anahtar" seçenekleri yalnız birer Sandık atasözü olmalı (birebir kalıp)')
        cor = [p[0] for p, o in zip(ops, opts) if o.get('correct') is True and p]
        vp = ((vault or {}).get('proverb') or {}).get('text') if isinstance((vault or {}).get('proverb'), dict) else None
        if cor and vp and cor[0] != vp and phase != 'exam':
            errs.append(f'{i}: {where}: doğru Anahtar kapıdaki proverb ile aynı olmalı')
        for p, o in zip(ops, opts):
            if cor and p and o.get('correct') is not True and p[0] in near(cor[0]):
                errs.append(f'{i}: {where}.options[{o.get("id")}]: "{p[0]}" doğru anahtarla aynı anlam grubunda — ikinci savunulabilir cevap')
    if lab == 'İleti Yolu':
        dec = [decision(o.get('text', '')) for o in opts]
        if None in dec:
            errs.append(f'{i}: {where}: İleti Yolu seçenekleri "Açıkça söyle…", "Atasözüyle ima et…" ya da "Atasözünü söyle ve açıkça ekle…" ile başlamalı')
        cor = [d for d, o in zip(dec, opts) if o.get('correct') is True]
        nd = ((vault or {}).get('situation') or {}).get('need')
        if cor and nd and cor[0] != nd:
            errs.append(f'{i}: {where}: doğru İleti Yolu kararı "{cor[0]}", durumun istediği "{nd}"')
    # Sınav: answerCheck ile tek savunulabilir cevap
    ac = it.get('answerCheck')
    if ac is not None and phase != 'exam':
        errs.append(f'{i}: {where}: answerCheck yalnız sınavda')
    if phase == 'exam' and it['type'] == 'secim':
        if lab not in ('Anahtar', 'Paslı Anahtar', 'Açılış', 'Kapanış'):
            errs.append(f'{i}: {where}: sınav seçimi "Anahtar", "Paslı Anahtar", "Açılış" ya da "Kapanış" olmalı '
                        f'(Söz Sırası/Plan sınavda sıralama/eşleştirme/yazma ile ölçülür)')
            return
        if not isinstance(ac, dict):
            errs.append(f'{i}: {where}: sınavda "{lab}" seçimi answerCheck ister (tek savunulabilir cevap denetimi)')
            return
        if lab in ('Anahtar', 'Paslı Anahtar'):
            fit = ac.get('fit')
            if set(ac) != {'fit'} or not isinstance(fit, list) or not fit or any(f not in SANDIK for f in fit):
                errs.append(f'{i}: {where}.answerCheck {{fit: [duruma uyan Sandık atasözleri]}} olmalı')
                return
            fitset = set(fit)
            for f in fit:
                if near(f) - fitset:
                    errs.append(f'{i}: {where}.answerCheck.fit "{f}" ile aynı anlam grubundakiler de fit listesinde olmalı: {sorted(near(f) - fitset)}')
            for p, o in zip(ops, opts):
                if len(p) != 1:
                    errs.append(f'{i}: {where}.options[{o.get("id")}]: tam bir Sandık atasözü içermeli')
                    continue
                inside = p[0] in fitset
                want = (o.get('correct') is True) == (lab == 'Anahtar')
                if inside != want:
                    errs.append(f'{i}: {where}.options[{o.get("id")}]: "{p[0]}" fit listesine göre ' +
                                ('doğru olmalı/çeldirici olamaz — ikinci savunulabilir cevap' if inside else 'duruma uymuyor'))
        else:
            hit, mom = ac.get('hitap'), ac.get('moment')
            if set(ac) != {'hitap', 'moment'} or not isinstance(hit, str) or mom not in ('acilis', 'kapanis') \
                    or (mom == 'acilis') != (lab == 'Açılış'):
                errs.append(f'{i}: {where}.answerCheck {{hitap, moment: acilis|kapanis}} (etiketle uyumlu) olmalı')
                return
            rx = GREET if mom == 'acilis' else CLOSE
            for o in opts:
                tx = o.get('text', '')
                good = bool(rx.search(tx)) and (has(tx, hit) if mom == 'acilis' else True)
                if o.get('correct') is True and not good:
                    errs.append(f'{i}: {where}: doğru {lab} kalıbı ' + ('selam ve hitap' if mom == 'acilis' else 'kapanış ifadesi') + ' içermeli')
                if o.get('correct') is not True and good:
                    errs.append(f'{i}: {where}.options[{o.get("id")}]: çeldirici de uygun {lab} kalıbı — ikinci savunulabilir cevap')


def decision(text):
    t = low(text)
    if t.startswith('açıkça söyle'):
        return 'acik'
    if t.startswith('atasözüyle ima et'):
        return 'ima'
    if t.startswith('atasözünü söyle ve açıkça ekle'):
        return 'ikisi'
    return None


def check_interaction(i, t, mat_text, errs, warns, L, lc, vault, it=None, where='interaction', depth=0):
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
        errs.append(f'{i}: {where}: {ty} için tanımsız anahtar {sorted(extra)}' + (f' (başka oyunun bloğu {bad}; burada vault)' if bad else ''))
    if it.get('label') is not None and it['label'] not in LABELS:
        errs.append(f'{i}: {where}: tanımsız adım adı "{it["label"]}" ({sorted(LABELS)})')
    if ty == 'hazine' and 'vault' not in it:
        errs.append(f'{i}: {where}: hazine türünde vault bloğu yok')
    if 'vault' in it:
        check_vault(i, t, it['vault'], mat_text, L, f'{where}.vault', errs, warns)
    sh = it.get('shown')
    if 'shown' in it and (not isinstance(sh, dict) or not sh or set(sh) - SHOWN):
        errs.append(f'{i}: {where}.shown boş/nesne değil ya da tanımsız anahtar ({sorted(SHOWN)})')
    if ty in ('secim', 'coklu_secim'):
        check_options(i, t, it, where, errs, warns, L, vault, lc)
    elif ty in ('siniflama', 'eslestirme'):
        items, slots = it.get('items') or [], it.get('slots') or []
        iids, sids = _ids(items, f'{where}.items', errs, i), _ids(slots, f'{where}.slots', errs, i)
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
            if set(tr) - {'error', 'why'} != {'item', 'slot'} or tr['item'] not in iids or tr['slot'] not in sids:
                errs.append(f'{i}: {w}: {{item, slot}} (var olan kimlikler) + error, why olmalı')
            elif key.get(tr['item']) == tr['slot']:
                errs.append(f'{i}: {w}: tuzak doğru cevapla aynı')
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
                    errs.append(f'{i}: {w}: yanlış sıra doğru sıranın kartlarının başka bir dizilişi olmalı')
            elif keys == {'item', 'slot'}:
                want = 'discard' if tr['item'] in order else 'order'
                if tr['item'] not in iids or tr['slot'] != want:
                    errs.append(f'{i}: {w}: kart yok ya da slot "{want}" olmalı')
            else:
                errs.append(f'{i}: {w}: {{order}} | {{item, slot}} + error, why olmalı')
            _err(i, t, tr, w, errs, L)
    elif ty in ('yazma', 'kayit'):
        if not it.get('answer') or not isinstance(it.get('slots'), list) or not it['slots']:
            errs.append(f'{i}: {where}: {ty} {{slots: [istem], answer: örnek cevap}} ister')
        if ty == 'yazma' and it.get('label') != 'Plan':
            errs.append(f'{i}: {where}: bu oyunun ürünü sözlüdür; yazma yalnız "Plan" boncukları (anahtar sözcük) için')
        if ty == 'yazma' and it.get('label') == 'Plan' and any(nwords(x) > 4 for x in re.split(r'[|/;\n]', str(it.get('answer', '')))):
            errs.append(f'{i}: {where}: Plan cevabı boncuk başına ≤4 sözcük olmalı ("|" ile ayrılır)')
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
            check_interaction(i, t, mat_text, errs, warns, L, lc, vault, st, f'{where}.steps[{k}]', depth + 1)


def vaults_of(t):
    return [n['vault'] for n in walk(t.get('interaction')) if isinstance(n.get('vault'), dict)]


def student_text(t):
    out = [t.get('question') or '', t.get('skill') or ''] + list(t.get('steps') or [])
    for n in walk(t.get('interaction')):
        out += [n.get('label') or '', n.get('answer') or '']
        out += [x for x in n.get('slots') or [] if isinstance(x, str)]
        for k in ('options', 'items'):
            out += [x.get('text', '') for x in n.get(k) or [] if isinstance(x, dict)]
        out += [x.get('text', '') for x in n.get('slots') or [] if isinstance(x, dict)]
        sh = n.get('shown') if isinstance(n.get('shown'), dict) else {}
        out += [str(x) for x in (sh.get('cards') or []) + (sh.get('items') or [])]
    for v in vaults_of(t):
        out += [str(x) for x in v.get('starters') or []]
        s = v.get('situation') if isinstance(v.get('situation'), dict) else {}
        out += [str(s.get('purpose', '')), str(s.get('audience', '')), str(s.get('setting', ''))]
    return '\n'.join(out)


def strip_why(x):
    if isinstance(x, dict):
        return {k: strip_why(v) for k, v in x.items() if k not in ('why', 'feedback', 'meaning')}
    if isinstance(x, list):
        return [strip_why(v) for v in x]
    return x


def drop_refs(s):
    s = s.replace('’', "'")
    for r in REF_TEXT.values():
        s = s.replace(r, ' ')
    return s


def check_material(m, mid, errs, warns):
    kind = m.get('kind')
    sents = m.get('sentences') or []
    short = kind in SHORT_KINDS
    lo_s, hi_s, lo_w, hi_w = (2, 8, 8, 90) if short else (3, 16, 25, 240)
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
    for k in ('kind', 'title', 'author', 'topic', 'subject', 'theme'):
        if not m.get(k):
            errs.append(f'{mid}: {k} yok')
    if m.get('theme') not in (1, 2, 4, 5, 6):
        errs.append(f'{mid}: tema {m.get("theme")}; bu oyunun kodları yalnız 1, 2, 4, 5 (T.K.6.21) ve 6. temalarda')
    if not isinstance(m.get('fiction'), bool):
        errs.append(f'{mid}: fiction true/false olmalı (olgu kalkanı)')
    if kind and kind not in KINDS:
        errs.append(f'{mid}: tür "{kind}" listede yok')
    if set(m) - MAT_KEYS:
        errs.append(f'{mid}: tanımsız alan {sorted(set(m) - MAT_KEYS)}')
    for k in ('topic', 'subject'):
        if m.get(k) and m[k] != low(m[k]):
            errs.append(f'{mid}: {k} küçük harf olmalı')
    if m.get('subject') and nwords(m['subject']) < 2:
        errs.append(f'{mid}: subject (metindeki nesne/durum: ne?) en az 2 sözcük olmalı')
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
        warns.append(f'{mid}: gerçek kişi adı ({FAMOUS.search(text).group(0)}) — alıntı yok, olgu öğretmen kontrolünde; atasözü ona yöneltilemez')
        for s in sents:
            if FAMOUS.search(s.get('text', '')) and re.search(r'[“”"«»]', s.get('text', '')):
                errs.append(f'{mid}: cümle {s.get("n")}: gerçek kişiye tırnaklı söz yakıştırılamaz')
    for rx, msg in ((NET_MAT, 'gerçek ağ adresi/marka/uygulama adı'), (SHOP, 'satın alma/fiyat'),
                    (COPY_GUARD, 'bilinen edebî/halk metni dizesi'), (NON_SANDIK, 'Sandıkta olmayan atasözü')):
        if rx.search(text):
            errs.append(f'{mid}: {msg} ("{rx.search(text).group(0)}") — metinler özgün, atasözleri yalnız Sandıktan')
    if len(proverbs_in(text)) > 2:
        errs.append(f'{mid}: metinde ikiden çok atasözü — metin atasözü listesine dönüşmemeli')
    if idiom_in(text):
        warns.append(f'{mid}: Deyim Kesesi deyimi ("{idiom_in(text)}") — deyim bu oyunda hedef değildir; gerekmiyorsa çıkar')
    if kind in HEAD_KINDS:
        heads = [s.get('text', '') for s in sents if CARD_HEAD.match(s.get('text', ''))]
        if len(heads) < 2 or not CARD_HEAD.match(sents[0].get('text', '') if sents else ''):
            errs.append(f'{mid}: {kind} ≥2 konuşma satırı ister ve ilk cümle konuşanı söyler ("Ece: …")')


def expected_repair(e, L):
    d = ERRORS[e]
    if d <= L and d in TEACH_LEVELS:
        return d
    prior = [x for x in TEACH_LEVELS if ERRORS[e] <= x <= L]
    return prior[0] if prior else None


def load_siblings(root, own):
    """Diğer Türkçe oyunlarının metinleri (oyunlar arası konu/başlık/nesne denetimi)."""
    out = []
    if not root or not Path(root).is_dir():
        return out
    for g in sorted(Path(root).iterdir()):
        if not g.is_dir() or g.resolve() == own.resolve():
            continue
        files = [g / 'tasks.json'] if (g / 'tasks.json').exists() else sorted(g.glob('part-*.json'))
        for f in files:
            try:
                d = json.loads(f.read_text(encoding='utf-8'))
            except (OSError, ValueError):
                continue
            for m in d.get('materials') or d.get('broadcasts') or d.get('messages') or []:
                if isinstance(m, dict):
                    out.append((g.name, m))
    return out


def main(argv):
    global IDIOM_RX
    partial = '--partial' in argv
    root = str(Path(__file__).resolve().parent.parent)
    if '--root' in argv:
        root = argv[argv.index('--root') + 1]
        argv = [a for k, a in enumerate(argv) if a != '--root' and (k == 0 or argv[k - 1] != '--root')]
    if root == '-':
        root = None
    paths = [p for p in argv if p != '--partial']
    errs, warns = [], []
    IDIOM_RX = load_idioms(root)
    if IDIOM_RX is None:
        warns.append('Deyim Kesesi (../idiom-land/validate.py) bulunamadı; deyim sınırı denetlenmedi')
    M, T, mat_part, task_file = {}, [], {}, {}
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
        if not re.fullmatch(r'D\d{3}', str(mid)):
            errs.append(f'{mid}: metin kimliği D001 biçiminde değil')
        else:
            n = int(mid[1:])
            mat_part[mid] = next((p for p, (a, b) in D_RANGE.items() if a <= n <= b), None)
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
    # ---- bölümler arası metin, başlık, konu ve NESNE (subject) tekrarı — her aşamada yasak
    ml = sorted(M.values(), key=lambda m: str(m.get('id')))
    mg = {m.get('id'): grams(' '.join(s.get('text', '') for s in m.get('sentences') or [])) for m in ml}
    for a in range(len(ml)):
        for b in range(a + 1, len(ml)):
            x, y = ml[a], ml[b]
            xi, yi = x.get('id'), y.get('id')
            cross = mat_part.get(xi) and mat_part.get(yi) and mat_part[xi] != mat_part[yi]
            jt = jaccard(x.get('title', ''), y.get('title', ''))
            jp = jaccard(x.get('topic', ''), y.get('topic', ''))
            js = jaccard(x.get('subject', ''), y.get('subject', ''))
            same_subj = bool(x.get('subject')) and low(x.get('subject', '')) == low(y.get('subject', ''))
            shared = len(mg[xi] & mg[yi])
            if cross:
                if jt >= TITLE_SIM or low(x.get('title', '')) == low(y.get('title', '')):
                    errs.append(f'{xi}/{yi}: bölümler arası aynı/neredeyse aynı başlık (sözcük örtüşmesi {jt:.2f})')
                if low(x.get('topic', '')) == low(y.get('topic', '')) or jp >= TOPIC_SIM:
                    errs.append(f'{xi}/{yi}: bölümler arası aynı/benzer konu ("{x.get("topic")}" ~ "{y.get("topic")}")')
                if same_subj or js >= SUBJECT_SIM:
                    errs.append(f'{xi}/{yi}: bölümler arası aynı/benzer nesne-durum (subject: "{x.get("subject")}" ~ "{y.get("subject")}")')
                if shared:
                    errs.append(f'{xi}/{yi}: bölümler arası metin parçası tekrarı ({shared} ortak 5’li sözcük dizisi; atasözleri hariç)')
            else:
                if same_subj:
                    warns.append(f'{xi}/{yi}: aynı bölümde aynı nesne-durum ("{x.get("subject")}") — yalnız öğretim aşamaları paylaşabilir')
                if jt >= 0.8:
                    warns.append(f'{xi}/{yi}: başlıklar çok benzer ({jt:.2f})')
    # ---- oyunlar arası konu/başlık/nesne
    sib = load_siblings(root, Path(__file__).resolve().parent) if root else []
    for m in ml:
        for g, o in sib:
            if low(m.get('title', '')) == low(o.get('title', '')) or jaccard(m.get('title', ''), o.get('title', '')) >= TITLE_SIM:
                errs.append(f'{m.get("id")}: başlık {g}/{o.get("id")} başlığına çok benziyor ("{o.get("title")}") — oyunlar arası tekrar')
            ot = o.get('topic', '')
            for k in ('topic', 'subject'):
                v = m.get(k, '')
                if v and ot and (low(v) == low(ot) or jaccard(v, ot) >= TOPIC_SIM):
                    errs.append(f'{m.get("id")}: {k} "{v}" {g}/{o.get("id")} konusuna ("{ot}") çok benziyor — oyunlar arası tekrar')
            if m.get('subject') and o.get('subject') and (low(m['subject']) == low(o['subject']) or jaccard(m['subject'], o['subject']) >= SUBJECT_SIM):
                errs.append(f'{m.get("id")}: subject {g}/{o.get("id")} ile aynı/benzer — oyunlar arası tekrar')
    # ---- kullanım haritası (taze tekel)
    mat_users, topic_users, subj_users = {}, {}, {}
    for t in T:
        for x in [t.get('material')] + as_list(t.get('material2')):
            if x in M:
                mat_users.setdefault(x, set()).add(t.get('id'))
                for key, reg in (('topic', topic_users), ('subject', subj_users)):
                    v = low(M[x].get(key, ''))
                    if v:
                        reg.setdefault(v, set()).add(t.get('id'))
    # ---- görevler
    q_seen, seen_ids, by_level, exam_q, lc_part = {}, set(), {}, [], {}
    for t in sorted(T, key=lambda x: str(x.get('id'))):
        i, L = t.get('id'), t.get('level')
        if i in seen_ids:
            errs.append(f'{i}: kimlik tekrar')
        seen_ids.add(i)
        by_level.setdefault(L, []).append(t)
        if L not in LEVELS:
            errs.append(f'{i}: bilinmeyen seviye {L}')
            continue
        codes, kind, _, part = LEVELS[L]
        lo, hi = ID_RANGE[part]
        llo, lhi = LEVEL_IDS[L]
        if not (re.fullmatch(r'\d{3}', str(i)) and lo <= int(i) <= hi):
            errs.append(f'{i}: kimlik bölüm {part} aralığında değil ({lo:03}–{hi:03})')
        elif not llo <= int(i) <= lhi:
            errs.append(f'{i}: kimlik L{L} aralığında değil ({llo:03}–{lhi:03})')
        phase = t.get('phase')
        for k in ('question', 'solution', 'skill', 'mechanic', 'phase', 'outcomes', 'components', 'material', 'vaultCue',
                  'help', 'source', 'interaction', 'steps', 'evidence'):
            if not t.get(k):
                errs.append(f'{i}: {k} yok')
        for alien in ALIEN:
            if alien in t:
                errs.append(f'{i}: başka oyunun alanı "{alien}" — vaultCue kullan')
        if 'dys' in t:
            errs.append(f'{i}: dys etiketi yok — DYS ölçülmez (s. 8)')
        if t.get('source') != 'original':
            errs.append(f'{i}: source original değil')
        mech = t.get('mechanic')
        if mech not in MECH:
            errs.append(f'{i}: mechanic {mech}')
        elif MECH_OPEN[mech] > L:
            errs.append(f'{i}: {mech} aracı L{MECH_OPEN[mech]}’de açılır; L{L}’de kullanılamaz')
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
        if K21 in outs and len(outs) > 1:
            errs.append(f'{i}: T.K.6.21 (yalnız 5. tema) başka kodla aynı görevde olamaz (tema kesişimi boş)')
        comps = t.get('components') or []
        for comp in comps:
            mm = re.fullmatch(r'(T\.K\.6\.\d+)\.([ab])', comp)
            if not mm or mm.group(1) not in outs or mm.group(2) not in COMPONENTS.get(mm.group(1), ''):
                errs.append(f'{i}: geçersiz bileşen {comp}')
            elif COMP_OPEN[comp] > L:
                errs.append(f'{i}: {comp} L{COMP_OPEN[comp]}’de açılır; L{L}’de kullanılamaz (bileşen açılış sırası)')
        for c in outs:
            if c in COMPONENTS and not any(x.startswith(c + '.') for x in comps):
                errs.append(f'{i}: {c} için bileşen yok')
        # metin(ler) ve tema
        mat = M.get(t.get('material'))
        if not mat:
            errs.append(f'{i}: metin {t.get("material")} yok')
        sents = {0: (mat or {}).get('title', '')}
        sents.update({s.get('n'): s.get('text', '') for s in (mat or {}).get('sentences') or []})
        if mat:
            if mat_part.get(mat['id']) != part:
                errs.append(f'{i}: metin {mat["id"]} bölüm {part} aralığında değil (D{D_RANGE[part][0]:03}–D{D_RANGE[part][1]:03})')
            if mat.get('kind') == 'bilgi kartı':
                errs.append(f'{i}: bilgi kartı yalnız ikinci metin (material2) olur')
            okth = set.intersection(*[CODE_THEMES[c] for c in outs if c in CODE_THEMES]) if any(c in CODE_THEMES for c in outs) else set()
            if mat.get('theme') not in okth:
                errs.append(f'{i}: metin teması {mat.get("theme")}; görev kodlarının ortak tema tablosu {sorted(okth)} (s. 91, 97, 109, 115, 121)')
            if L in LEVEL_THEMES and mat.get('theme') not in LEVEL_THEMES[L]:
                errs.append(f'{i}: L{L} metinleri {sorted(LEVEL_THEMES[L])}. temadan olmalı (SPEC §5)')
        m2s = as_list(t.get('material2'))
        for k2, m2 in enumerate(m2s):
            if m2 not in M:
                errs.append(f'{i}: ikinci metin {m2} yok')
                continue
            if mat_part.get(m2) != part:
                errs.append(f'{i}: ikinci metin {m2} bölüm {part} aralığında değil')
            if k2 == 0:
                sents[100] = M[m2].get('title', '')
                sents.update({s['n'] + 100: s.get('text', '') for s in M[m2].get('sentences', [])})
        if phase in FRESH:
            for x in [t.get('material')] + m2s:
                if x not in M:
                    continue
                others = sorted(mat_users.get(x, set()) - {i})
                if others:
                    errs.append(f'{i}: {phase} görevinin metni {x} başka görevlerde de kullanılıyor ({", ".join(others)}) — taze metin tekeldir')
                for key, reg in (('topic', topic_users), ('subject', subj_users)):
                    v = low(M[x].get(key, ''))
                    others = sorted(reg.get(v, set()) - mat_users.get(x, set()) - {i}) if v else []
                    if others:
                        errs.append(f'{i}: {phase} görevinin {key} değeri "{v}" başka görevlerde de var ({", ".join(others)})')
                for y, mo in M.items():
                    if y == x or not mat_users.get(y):
                        continue
                    if jaccard(M[x].get('title', ''), mo.get('title', '')) >= TITLE_SIM:
                        errs.append(f'{i}: taze metin {x} başlığı {y} başlığına çok benziyor')
                    if jaccard(M[x].get('subject', ''), mo.get('subject', '')) >= SUBJECT_SIM:
                        errs.append(f'{i}: taze metin {x} nesnesi (subject) {y} nesnesine çok benziyor')
                    if len(mg.get(x, set()) & mg.get(y, set())) >= 2:
                        errs.append(f'{i}: taze metin {x} ile {y} arasında metin parçası tekrarı')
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
        vs = vaults_of(t)
        vault = vs[0] if vs else {}
        lc = lc_part.setdefault(part, [])
        try:
            check_interaction(i, t, sents, errs, warns, L, lc, vault)
        except (TypeError, KeyError, AttributeError, ValueError, IndexError) as ex:
            errs.append(f'{i}: interaction kanonik biçimde değil ({type(ex).__name__}: {ex})')
        nodes = list(walk(t.get('interaction')))
        types = {n.get('type') for n in nodes}
        labels = [n.get('label') for n in nodes if n.get('label')]
        lab_type = {}
        for n in nodes:
            if n.get('label'):
                lab_type.setdefault(n['label'], set()).add(n.get('type'))
        ex = phase == 'exam'
        sp = vault.get('speech') if isinstance(vault.get('speech'), dict) else {}
        ru = vault.get('rusty') if isinstance(vault.get('rusty'), dict) else None
        if ex:
            if vs:
                errs.append(f'{i}: sınav sade ekrandır — vault bloğu olamaz')
        else:
            if not vs:
                errs.append(f'{i}: vault (hazine kapısı) zorunlu — sınav dışındaki her görev')
            if len(vs) > 1:
                errs.append(f'{i}: görevde tek vault bloğu olmalı ({len(vs)})')
            if ru and ru.get('sentence') not in evs:
                errs.append(f'{i}: paslı anahtarın cümlesi ({ru.get("sentence")}) evidence.sentences içinde değil')
        # bileşen → zorunlu kapı kanıtı, adlı adım, ürün türü
        fresh_open = phase in ('guided_faded', 'independent', 'transfer', 'case')
        for comp in comps:
            code, letter = comp.rsplit('.', 1)
            if code in (K20, K21) and letter == 'a':
                if 'Anahtar' not in labels:
                    errs.append(f'{i}: {comp} için "Anahtar" adımı yok')
                if not ex and 'proverb' not in vault:
                    errs.append(f'{i}: {comp} (kullanacağı atasözünü belirler) kapıda proverb ister')
                if phase in FRESH and 'Anahtar' in lab_type and not lab_type['Anahtar'] & {'secim', 'kayit'}:
                    errs.append(f'{i}: {phase} aşamasında "Anahtar" ≥4 seçenekli secim ya da kayit olmalı')
            if code == K20 and letter == 'b':
                if not {'Söyle', 'Paslı Anahtar'} & set(labels):
                    errs.append(f'{i}: {comp} için "Söyle" ya da "Paslı Anahtar" adımı yok')
                if not ex and not (sp.get('text') or ru):
                    errs.append(f'{i}: {comp} (bağlama uygun yer verme) kapıda speech ya da rusty ister')
            if code == K21 and letter == 'b':
                if 'İleti Yolu' not in labels and phase not in ('model',):
                    errs.append(f'{i}: {comp} için "İleti Yolu" adımı yok')
                if not ex and not sp.get('mode'):
                    errs.append(f'{i}: {comp} kapıda speech.mode ister')
            if code == K1 and letter == 'a':
                if not {'Açılış', 'Kapanış', 'Söyle'} & set(labels):
                    errs.append(f'{i}: {comp} için "Açılış"/"Kapanış" ya da "Söyle" adımı yok')
                if not ex and not (sp.get('open') and sp.get('close')):
                    errs.append(f'{i}: {comp} kapıda speech.open + speech.close ister')
            if code == K1 and letter == 'b':
                if 'Söz Sırası' not in labels:
                    errs.append(f'{i}: {comp} için "Söz Sırası" adımı yok')
                if ex and 'Söz Sırası' in lab_type and lab_type['Söz Sırası'] - {'siralama', 'eslestirme', 'kayit'}:
                    errs.append(f'{i}: sınavda "Söz Sırası" sıralama/eşleştirme/kayıt ile ölçülür')
            if code == K7 and letter == 'a':
                if 'Plan' not in labels:
                    errs.append(f'{i}: {comp} için "Plan" adımı yok')
                if ex and 'Plan' in lab_type and lab_type['Plan'] - {'yazma', 'siralama'}:
                    errs.append(f'{i}: sınavda "Plan" yazma (anahtar sözcük) ya da sıralama ile ölçülür')
            if code == K7 and letter == 'b':
                if 'kayit' not in lab_type.get('Söyle', set()) and phase not in ('model', 'diagnostic'):
                    errs.append(f'{i}: {comp} (doğaçlama) için sözlü "Söyle" (kayit) adımı olmalı')
                if not ex and not sp.get('text'):
                    errs.append(f'{i}: {comp} kapıda speech ister')
            if fresh_open and code in (K20, K21) and letter == 'b' and 'kayit' not in lab_type.get('Söyle', set()) and not ru:
                errs.append(f'{i}: {comp}: {phase} aşamasında ürün sözlü "Söyle" (kayit) olmalı')
        if 'Paslı Anahtar' in labels and L < INTRO['rusty']:
            errs.append(f'{i}: "Paslı Anahtar" adımı L{INTRO["rusty"]}’de açılır')
        if {'Açılış', 'Kapanış'} & set(labels) and L < INTRO['open_close']:
            errs.append(f'{i}: "Açılış/Kapanış" adımı L{INTRO["open_close"]}’te açılır')
        for a, b in LABEL_ORDER:
            if a in labels and b in labels and labels.index(a) > labels.index(b):
                errs.append(f'{i}: "{a}" adımı "{b}"dan önce gelmeli')
        if phase in FRESH - {'exam'} and 'kayit' not in types:
            errs.append(f'{i}: {phase} aşamasında en az bir açık uçlu sözlü adım (kayit) olmalı')
        if phase == 'diagnostic':
            sols = [(n.get('shown') or {}).get('solutions') for n in nodes if isinstance(n.get('shown'), dict)]
            sols = [x for x in sols if x]
            if not sols or len(sols[0]) < 2 or any(not isinstance(x, dict) or set(x) != {'by', 'steps'} for x in sols[0]):
                errs.append(f'{i}: diagnostic: shown.solutions en az iki {{by, steps}} çözüm (Ezber/Fıstık) göstermeli')
            elif not {'Ezber', 'Fıstık'} & {x['by'] for x in sols[0]}:
                errs.append(f'{i}: diagnostic: çözümlerden biri Papağan Ezber ya da Sincap Fıstık’ın olmalı (by: "Ezber"/"Fıstık")')
        # mekanik → etkileşim
        mreq = {'anahtar_sandigi': ('"Anahtar" adımı + proverb', 'Anahtar' in labels and 'proverb' in vault),
                'hazine_kapisi': ('atasözlü sözlü ürün', 'proverb' in vault and bool(sp.get('text'))),
                'pasli_anahtar': ('rusty + "Paslı Anahtar" adımı', ru is not None and 'Paslı Anahtar' in labels),
                'selam_kapisi': ('açılış + kapanış', bool(sp.get('open') and sp.get('close'))),
                'soz_yumagi': ('turns + "Söz Sırası"', 'turns' in vault and 'Söz Sırası' in labels),
                'plan_boncugu': ('plan + "Plan"', 'plan' in vault and 'Plan' in labels),
                'soz_halkasi': ('T.K.6.7 + sözlü doğaçlama', K7 in outs and 'kayit' in types),
                'acik_not': ('T.K.6.21 + İleti Yolu', K21 in outs and 'İleti Yolu' in labels)}
        if mech in mreq and not ex and not mreq[mech][1] and not (phase in ('model', 'diagnostic') and mech in ('soz_halkasi', 'hazine_kapisi')):
            errs.append(f'{i}: {mech} aracı {mreq[mech][0]} ister')
        # sözlü ürün, rubrik, gizlilik
        q = t.get('question') or ''
        rub = t.get('rubric') or []
        lr = low(' '.join(rub))
        if 'kayit' in types:
            if not 3 <= len(rub) <= 5:
                errs.append(f'{i}: kayıt görevinde 3–5 maddelik rubric yok')
            req = []
            if 'kayit' in lab_type.get('Söyle', set()):
                if K20 in outs or (K21 in outs and sp.get('mode') != 'acik'):
                    req.append(('K20', RUBRIC_REQ['K20']))
                if K7 in outs:
                    req.append(('K7', RUBRIC_REQ['K7']))
                if f'{K1}.a' in comps:
                    req.append(('K1', RUBRIC_REQ['K1']))
                if K21 in outs:
                    req.append(('K21', RUBRIC_REQ['K21']))
            for name, words in req:
                miss = [w_ for w_ in words if not re.search(w_, lr)]
                if miss:
                    errs.append(f'{i}: rubrik {name} ölçütlerini adıyla içermeli: eksik {miss}')
            if 'cihazda' not in q:
                errs.append(f'{i}: kayıt görevinin sorusu ürünün yalnız "cihazda" kaldığını söylemeli')
        elif rub and 'yazma' not in types:
            warns.append(f'{i}: kayıt olmayan görevde rubrik')
        if rub and RUBRIC_BAD.search(' '.join(rub)):
            errs.append(f'{i}: rubrik kapsam dışı ölçüyor ("{RUBRIC_BAD.search(" ".join(rub)).group(0)}")')
        if re.search(r'otomatik puan|yapay zekâ (puan|değerlendir)|yükle(yin|)\b|buluta|gönderilir|ses tanıma', q, re.I):
            errs.append(f'{i}: otomatik puan/yükleme/ses tanıma iddiası (ürün cihazda kalır, yetişkin onaylar)')
        # onarım: hiçbir zaman ileri ya da öğretimden önceki seviye değil
        for e, lv in (t.get('repair') or {}).items():
            if e not in ERRORS:
                errs.append(f'{i}: repair bilinmeyen kod {e}')
                continue
            if ERRORS[e] > L:
                errs.append(f'{i}: repair {e}: hata kodu L{ERRORS[e]}’de açılır; L{L} görevinde olamaz')
            if not isinstance(lv, int) or lv not in TEACH_LEVELS:
                errs.append(f'{i}: repair {e}→{lv} öğretim seviyesi değil (tam/birleşik/onarım: {TEACH_LEVELS})')
            elif lv > L:
                errs.append(f'{i}: repair {e}→L{lv} görevin seviyesinden (L{L}) ileride; önceki öğretim seviyesini göster')
            elif lv < ERRORS[e]:
                errs.append(f'{i}: repair {e}→L{lv}: bu hata L{ERRORS[e]}’de öğretilir; daha önceki seviye onu onarmaz')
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
        blob = drop_refs(json.dumps(strip_why(t), ensure_ascii=False))
        hit = OUT_OF_SCOPE.search(blob)
        if hit:
            errs.append(f'{i}: kapsam dışı içerik ({hit.group(0)})')
        st = drop_refs(student_text(t))
        for gm in GAME_NAMES.finditer(st):
            errs.append(f'{i}: öğrenci metninde başka oyun adı "{gm.group(0)}" (izinli atıf yalnız SPEC’teki cümleyle: L{list(REF_TEXT)})')
        for rx, msg in ((LISTEN_TOOLS, 'dinleme aracı (G06-03-19)'), (OTHER_TOOLS, 'başka oyunun aracı'),
                        (PRODUCTION, 'yaratıcı/hazırlıklı üretim (G06-03-20)'), (NET, 'gerçek ağ/sohbet/AI servisi (çocuk güvenliği)'),
                        (SHOP, 'satın alma'), (TIME_PRESSURE, 'süre baskısı'), (NON_SANDIK, 'Sandıkta olmayan atasözü')):
            hit = rx.search(st)
            if hit:
                errs.append(f'{i}: öğrenci metninde {msg}: "{hit.group(0)}"')
        if idiom_in(st):
            errs.append(f'{i}: öğrenci metninde Deyim Kesesi deyimi "{idiom_in(st)}" — deyim kullanımı G06-03-04’ün')
        if PERSONAL.search(q):
            errs.append(f'{i}: kişisel bilgi/anı istenemez (takma ad; çocuk güvenliği)')
        if re.search(r'MEB sorusu|ÖDSGM|LGS', json.dumps(t, ensure_ascii=False)):
            errs.append(f'{i}: özgün görevde MEB/LGS etiketi')
        if ex:
            if NEG_STEM.search(q):
                warns.append(f'{i}: sınavda olumsuz soru kökü — tek savunulabilir cevabı öğretmen denetlemeli')
            exam_q.append((i, PRIVACY.sub(' ', q)))
    for a in range(len(exam_q)):
        for b in range(a + 1, len(exam_q)):
            if jaccard(exam_q[a][1], exam_q[b][1]) >= 0.8:
                errs.append(f'{exam_q[a][0]}/{exam_q[b][0]}: sınav soruları neredeyse aynı')
    # ---- uzunluk ipucu (bölüm başına; her çalıştırmada)
    for part, lst in sorted(lc_part.items()):
        if len(lst) < LENGTH_CUE_MIN_N:
            if lst:
                warns.append(f'bölüm {part}: uzunluk ipucu için {len(lst)} tek doğrulu ≥3 seçenekli seçim (≥{LENGTH_CUE_MIN_N} gerekir; denetlenmedi)')
            continue
        lg = sum(1 for x, _ in lst if x) / len(lst)
        sh = sum(1 for _, y in lst if y) / len(lst)
        if lg > LENGTH_CUE_MAX:
            errs.append(f'bölüm {part}: doğru seçenek {lg:.0%} oranında tek başına EN UZUN (≤%45) — çeldiricileri doğru kadar ayrıntılı yaz')
        if sh > LENGTH_CUE_MAX:
            errs.append(f'bölüm {part}: doğru seçenek {sh:.0%} oranında tek başına EN KISA (≤%45)')
    # ---- seviye toplam denetimleri
    parts = set() if partial else {LEVELS[L][3] for L in by_level if L in LEVELS}
    for L, (codes, kind, n, part) in LEVELS.items():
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
        vl = [(t, v) for t in ts for v in vaults_of(t)]
        types_l = [{x.get('type') for x in walk(t.get('interaction'))} for t in ts]
        labty_l = [{(x.get('label'), x.get('type')) for x in walk(t.get('interaction'))} for t in ts]
        blob_l = [json.dumps(t, ensure_ascii=False) for t in ts]
        has_lab = lambda lab: sum(1 for s in labty_l if any(lb == lab for lb, _ in s))
        errc = lambda *codes_: sum(1 for b in blob_l if any(f'"{c}"' in b for c in codes_))
        vcount = lambda key: sum(1 for t, v in vl if v.get(key))
        themes_here = {M.get(t.get('material'), {}).get('theme') for t in ts}
        if kind == 'full' and ph != PHASES_FULL:
            errs.append(f'L{L}: aşama sırası {ph}')
        if kind == 'combined':
            order = [PHASES_FULL.index(p) for p in ph if p in PHASES_FULL]
            if order != sorted(order) or ph[0] != 'model' or set(PHASES_FULL) - set(ph):
                errs.append(f'L{L}: birleşik seviye model ile başlar, her aşamayı içerir ve aşama sırası bozulmaz ({ph})')
            for c in codes:
                cp = [t.get('phase') for t in ts if c in (t.get('outcomes') or [])]
                if not any(p in ('model', 'guided') for p in cp) or not any(p in ('independent', 'transfer') for p in cp):
                    errs.append(f'L{L}: {c} için model/rehberli ve bağımsız/transfer görev yok ({cp})')
        for k2 in ('case', 'exam', 'repair'):
            if kind == k2 and set(ph) != {k2}:
                errs.append(f'L{L}: {k2} aşamaları {ph}')
        if L in REF_TEXT and REF_TEXT[L] not in (ts[0].get('question') or '').replace('’', "'"):
            errs.append(f'L{L}: seviyenin ilk görevi şu atıf cümlesini içermeli: "{REF_TEXT[L]}"')
        if kind in ('full', 'combined'):
            if len({t.get('material') for t in ts}) < 3:
                errs.append(f'L{L}: 3’ten az farklı metin')
            for c in codes:   # açılış sırasına göre bileşen kapsamı: bu seviyede ya da önce açılmış bütün bileşenler
                miss = [f'{c}.{x}' for x in COMPONENTS[c] if COMP_OPEN[f'{c}.{x}'] <= L and f'{c}.{x}' not in comps]
                if miss:
                    errs.append(f'L{L}: seviye {c} bileşenlerini kapsamıyor: {miss}')
        for comp, lv in COMP_OPEN.items():   # bileşen açılış seviyesinde gerçekten öğretilir
            if lv == L and comp not in comps:
                errs.append(f'L{L}: bu seviyede açılan bileşen {comp} görevlerde yok')
        intro_have = {'proverb': vcount('proverb'), 'rusty': vcount('rusty'), 'tone': errc('E_TONE', 'E_STACK'),
                      'open_close': sum(1 for t, v in vl if isinstance(v.get('speech'), dict) and v['speech'].get('open')),
                      'turns': vcount('turns'), 'plan': vcount('plan'),
                      'improv': sum(1 for t, ty in zip(ts, types_l) if K7 in (t.get('outcomes') or []) and 'kayit' in ty),
                      'ima': sum(1 for t, v in vl if isinstance(v.get('speech'), dict) and v['speech'].get('mode') in ('ima', 'ikisi'))}
        for f, lv in INTRO.items():
            if lv == L and not intro_have[f]:
                errs.append(f'L{L}: bu seviyede açılan özellik görevlerde yok: {f}')
        # seviye odakları (SPEC §5)
        provs = {v['proverb'].get('text') for t, v in vl if isinstance(v.get('proverb'), dict)}
        if L == 1 and (has_lab('Anahtar') < 4 or errc('E_SURFACE') < 2 or errc('E_MISUSE') < 2 or len(provs) < 5):
            errs.append('L1: ≥4 "Anahtar" adımı, ≥2 görevde E_SURFACE, ≥2 görevde E_MISUSE, ≥5 farklı atasözü olmalı')
        if L == 2 and (vcount('rusty') < 4 or errc('E_FORM') < 2):
            errs.append('L2: ≥4 paslı anahtar (yanlış anlamda kullanılmış atasözü) ve ≥2 görevde E_FORM olmalı')
        if L == 3 and (errc('E_TONE') < 2 or errc('E_STACK') < 1 or errc('E_NOLINK') < 2):
            errs.append('L3: ≥2 görevde E_TONE, ≥1 E_STACK, ≥2 E_NOLINK olmalı')
        if L == 5:
            rels = {v['situation'].get('relation') for t, v in vl if isinstance(v.get('situation'), dict)}
            if intro_have['open_close'] < 4 or len(rels) < 3 or errc('E_HITAP') < 2:
                errs.append('L5: ≥4 açılış+kapanışlı konuşma, ≥3 farklı dinleyici ilişkisi, ≥2 görevde E_HITAP olmalı')
        if L == 6 and (vcount('turns') < 4 or errc('E_INTERRUPT') < 2 or errc('E_HOG') < 2):
            errs.append('L6: ≥4 söz yumağı, ≥2 görevde E_INTERRUPT, ≥2 görevde E_HOG olmalı')
        if L == 7:
            sk = {v['situation']['start'].get('kind') for t, v in vl if isinstance(v.get('situation'), dict) and isinstance(v['situation'].get('start'), dict)}
            if vcount('plan') < 4 or errc('E_PLAN') < 2 or errc('E_GAP', 'E_DRIFT') < 2 or len(sk) < 3:
                errs.append('L7: ≥4 plan, ≥2 görevde E_PLAN, ≥2 görevde E_GAP/E_DRIFT, ≥3 farklı çıkış noktası türü olmalı')
        if L == 8 and sum(1 for t, v in vl if v.get('plan') and v.get('proverb')) < 4:
            errs.append('L8: ≥4 görevde plan + atasözü birlikte (doğaçlamada atasözü) olmalı')
        if L == 10:
            ns = {v['situation'].get('need') for t, v in vl if isinstance(v.get('situation'), dict)}
            if not NEEDS <= ns or errc('E_HIDE') < 2:
                errs.append('L10: açık, ima ve ikisi ihtiyaçlarının hepsi ve ≥2 görevde E_HIDE olmalı — "hep atasözü" stratejisi işe yaramamalı')
        if kind == 'case':
            for c in CASE_CODES[L]:
                if c not in got:
                    errs.append(f'L{L}: vaka {c} kodunu içermeli')
            if not all('kayit' in ty for ty in types_l):
                errs.append(f'L{L}: vakadaki her görevde sözlü ürün (kayit) olmalı')
            if L == 4 and len(themes_here - {None}) < 2:
                errs.append('L4: vaka en az iki farklı temadan (1, 2, 4, 6) metin kullanmalı')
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
            for lab in ('Anahtar', 'Paslı Anahtar', 'Söz Sırası', 'Plan'):
                if not has_lab(lab):
                    errs.append(f'L{L}: sınavda en az bir "{lab}" maddesi olmalı')
            if not (has_lab('Açılış') or has_lab('Kapanış')):
                errs.append(f'L{L}: sınavda en az bir "Açılış" ya da "Kapanış" maddesi olmalı')
            if sum(1 for ty in types_l if 'kayit' in ty) < 2:
                errs.append(f'L{L}: sınavda en az iki sözlü kayıt maddesi olmalı')
            if len(ty_all) < 4:
                errs.append(f'L{L}: sınavda en az 4 farklı etkileşim türü olmalı ({sorted(ty_all)})')
    if partial:
        print('UYARI --partial: seviye sayısı/aşama sırası/bileşen kapsamı, açılışlar, seviye odakları, vaka, birleşik, onarım ve '
              'sınav kapsamı denetlenmedi; bölüm kabulü için --partial olmadan (bütün bölümlerle) çalıştır')
    for w in warns:
        print('UYARI', w)
    for e in errs:
        print('HATA ', e)
    n_v = sum(1 for t in T if vaults_of(t))
    print(f'{len(M)} metin, {len(T)} görev, {n_v} kapılı görev, {len(errs)} hata, {len(warns)} uyarı')
    return 1 if errs else 0


if __name__ == '__main__':
    sys.stdout.reconfigure(encoding='utf-8')
    sys.exit(main(sys.argv[1:]))
