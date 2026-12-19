"""Deyimler Ülkesi (G06-03-04) görev dosyalarını SPEC.md'ye göre denetler.

Kullanım: python validate.py part-A.json [part-B.json ...]   (ya da tasks.json)
         python validate.py --partial taslak.json   (yazım sırasında: seviye toplam denetimleri atlanır)
Çıkış kodu 0 = hata yok. Bölüm kabulü yalnız --partial OLMADAN, bütün bölümler birlikte verilip 0 hatayla.
Taze aşamaların (bağımsız, transfer, vaka, sınav) metin/konu tekeli ve bölümler arası metin, konu ve
başlık tekrarı yalnız bütün bölümler birlikte verildiğinde tam denetlenir.
"""
import json
import re
import sys

K21, Y16 = 'T.K.6.21', 'T.Y.6.16'
PRIMARY = [Y16, K21]
THEME = 5   # iki kod da yalnız 5. tema tablosunda (s. 115)
LEVELS = {  # L: (kodlar, tür, görev sayısı, bölüm)
    1: ([Y16], 'full', 6, 'A'), 2: ([Y16], 'full', 6, 'A'), 3: ([Y16], 'full', 6, 'A'), 4: ([Y16], 'full', 6, 'A'),
    5: ([Y16], 'full', 6, 'A'),
    6: ([Y16], 'full', 6, 'B'), 7: (None, 'case', 5, 'B'), 8: ([Y16], 'full', 6, 'B'), 9: ([K21], 'full', 6, 'B'),
    10: ([K21], 'full', 6, 'B'),
    11: ([K21, Y16], 'combined', 6, 'C'), 12: (None, 'case', 5, 'C'), 13: (PRIMARY, 'repair', 6, 'C'),
    14: (PRIMARY, 'exam', 10, 'C'),
}
LEVEL_IDS, _n = {}, 1
for _L in sorted(LEVELS):
    LEVEL_IDS[_L] = (_n, _n + LEVELS[_L][2] - 1)
    _n += LEVELS[_L][2]
N_ORIGINAL = _n - 1                       # 86
MEB_LEVEL, MEB_IDS = 15, (N_ORIGINAL + 1, N_ORIGINAL + 15)
TEACH_LEVELS = sorted(L for L, v in LEVELS.items() if v[1] in ('full', 'combined', 'repair'))
COMPONENTS = {Y16: 'ab', K21: 'ab'}
ALL_CODES = set(COMPONENTS)
# Bileşenin açıldığı seviye: tam seviye yalnız açılmış bileşenleri kapsamak zorundadır (SPEC §2.1, §5)
COMP_OPEN = {f'{Y16}.b': 1, f'{Y16}.a': 2, f'{K21}.b': 9, f'{K21}.a': 10}
CASE_CODES = {7: {Y16}, 12: {K21, Y16}}
ID_RANGE = {'A': (1, 30), 'B': (31, 59), 'C': (60, 86)}
D_RANGE = {'A': (1, 99), 'B': (100, 199), 'C': (200, 299)}
LEVEL_REF = {2: 'İki Anlamlı Dünya', 5: 'Bilgelik Hazinesi'}
REF_TEXT = {
    2: "Söz sanatlarını okuduğun metinde bulmayı İki Anlamlı Dünya'da çalışırsın; burada onları kendi yazında kullanırsın.",
    5: "Atasözlerini konuşmanda kullanmayı Bilgelik Hazinesi'nde çalışırsın; burada deyimleri kendi yazında kullanırsın.",
}

# Örtük ileti unsurları (SPEC §2.1, §3) ve kodlamada (açık → örtük) açılış seviyeleri. Çözmede (örtük → açık) hepsi L1'den.
DEVICE_OPEN = {'benzetme': 2, 'kisilestirme': 3, 'konusturma': 3, 'abartma': 4, 'karsitlik': 4, 'deyim': 5, 'mecaz': 5}
DEVICE_KINDS = set(DEVICE_OPEN)
DEVICE_PARTS = {'benzetme': ({'benzetilen', 'benzeyen', 'yon'}, {'edat'}), 'kisilestirme': ({'varlik', 'insani'}, set()),
                'konusturma': ({'varlik', 'soz'}, set()), 'abartma': ({'abarti', 'gercekte'}, set()),
                'karsitlik': ({'kutup1', 'kutup2'}, set()), 'deyim': ({'idiom', 'meaning'}, set()),
                'mecaz': ({'word', 'gercek', 'mecaz'}, set())}
IN_TEXT = {'benzetme': ('benzetilen', 'benzeyen'), 'kisilestirme': ('varlik', 'insani'), 'konusturma': ('varlik', 'soz'),
           'abartma': ('abarti',), 'karsitlik': ('kutup1', 'kutup2'), 'mecaz': ('word',), 'deyim': ()}
# Açık ifadede kalmaması gereken (örtüklüğü taşıyan) parçalar
FIG_PARTS = {'benzetme': ('benzeyen',), 'kisilestirme': ('insani',), 'konusturma': ('soz',), 'abartma': ('abarti',),
             'karsitlik': (), 'mecaz': ('word',)}
EDAT = {'gibi', 'kadar', 'sanki', 'misali', '-ce', '-ca', '-çe', '-ça'}
CONNECTIVES = {'ama', 'fakat', 'ancak', 'lakin', 'oysa', 'oysaki', 'hâlbuki', 'halbuki', 'tersine', 'aksine', 'ise', 've', 'ya da'}

# Deyim Kesesi (SPEC §3): yalnız bu deyimler kullanılır. Anlamlar özgün sözlerle yazıldı (sözlük maddesi kopyalanmadı),
# yaygın kullanımla karşılaştırıldı; öğretmen incelemesi zorunlu. regex çekimli biçimleri yakalar (küçük harf metinde).
IDIOMS = {
    'ağzı kulaklarına varmak': (r'ağz\w* kulakların\w* var', 'çok sevinip geniş geniş gülümsemek'),
    'etekleri zil çalmak': (r'etekleri\w* zil\w* çal', 'çok sevindiği için yerinde duramamak (eski ve seyrek kullanımda: çok telaşlanmak)'),
    'dört gözle beklemek': (r'dört gözle bekl', 'bir şeyi büyük bir istekle beklemek'),
    'içi içine sığmamak': (r'\biç(i|im|in|imiz|iniz|leri)\s+iç\w*\s+sığ(ma|mı)', 'heyecandan ya da sabırsızlıktan rahat duramamak'),
    'dili tutulmak': (r'\bdil(i|im|in|imiz|leri)\s+tutul', 'şaşkınlıktan ya da heyecandan konuşamaz olmak'),
    'ağzı açık kalmak': (r'ağz(ı|ım|ın|ımız|ları)\s+açık\s+kal', 'çok şaşırıp hayran kalmak'),
    'kulak vermek': (r'\bkulak\s+ver', 'söylenene dikkatini vermek'),
    'kulak kesilmek': (r'\bkulak\s+kesil', 'bütün dikkatini toplayıp söyleneni izlemek'),
    'kulak asmamak': (r'\bkulak\s+as(ma|mı)', 'söyleneni önemsememek, dikkate almamak'),
    'göz atmak': (r'\bgöz\s+at', 'bir şeye kısaca, hızlıca bakmak'),
    'göz kulak olmak': (r'\bgöz\s+kulak\s+ol', 'birini ya da bir şeyi gözetip korumak'),
    'gözünü dört açmak': (r'göz(ünü|lerini|ümüzü|ümü|ünüzü)\s+dört\s+aç', 'çok dikkatli olmak, her şeyi gözden geçirmek'),
    'el ele vermek': (r'\bel\s+ele\s+ver', 'bir işi birlikte, yardımlaşarak yapmak'),
    'baş başa vermek': (r'\bbaş\s+başa\s+ver', 'bir konuyu birlikte düşünüp konuşmak'),
    'kolları sıvamak': (r'koll(arı|arını|arımızı|arımı)\s+sıv', 'bir işe başlamak için hazırlanıp işe girişmek'),
    'ter dökmek': (r'\bter\s+dök', 'bir iş için çok emek harcamak'),
    'kafa yormak': (r'\bkafa\s+yor', 'bir konu üzerinde uzun uzun düşünmek'),
    'ipe un sermek': (r'\bipe\s+un\s+ser', 'istemediği bir işi yapmamak için bahaneler bulmak'),
    'yerinde saymak': (r'\byerinde\s+say', 'hiç ilerleme gösterememek'),
    'eli kulağında olmak': (r'\bel(i|leri)\s+kulağında', 'olmasına çok az kalmış olmak'),
    'gözden düşmek': (r'\bgözden\s+düş', 'eskiden gördüğü ilgiyi ve değeri yitirmek'),
    'göze girmek': (r'\bgöz(e|üne|lerine|ümüze|ünüze)\s+gir', 'birinin beğenisini ve güvenini kazanmak'),
    'pabucu dama atılmak': (r'pabuc\w*\s+dama\s+atıl', 'yeni çıkan bir şey yüzünden eski önemini yitirmek'),
    'kılı kırk yarmak': (r'\bkılı\s+kırk\s+yar', 'en küçük ayrıntıya kadar titiz davranmak'),
    'burnu havada olmak': (r'\bburn(u|um|un|ları)\s+havada', 'kendini başkalarından üstün görmek'),
    'diken üstünde olmak': (r'\bdiken\s+üstünde', 'kaygıyla bekleyip rahat edememek'),
    'sabrı taşmak': (r'\bsab(rı|rım|rın|rımız)\s+taş', 'artık dayanamaz duruma gelmek'),
    'kafası çalışmak': (r'\bkafa(sı|m|n|mız|ları)\s+çalış', 'akıllı olmak, bir şeyi çabuk kavramak'),
    'gözünde büyütmek': (r'\bgöz(ünde|ümde|ünüzde|lerinde)\s+büyüt', 'bir şeyi olduğundan daha zor ya da önemli sanmak'),
    'ayak uydurmak': (r'\bayak\s+uydur', 'bir duruma ya da topluluğa uyum sağlamak'),
    'işin içinden çıkmak': (r'\bişin\s+içinden\s+çık', 'zor bir işi sonuçlandırmak, sorunu çözmek'),
    'kendini dev aynasında görmek': (r'\bdev\s+aynasında\s+gör', 'kendini olduğundan çok daha büyük ve önemli sanmak'),
    'dut yemiş bülbüle dönmek': (r'\bdut\s+yemiş\s+bülbüle\s+dön', 'üzüntü, korku, şaşkınlık ya da utanç yüzünden birden susup hiç konuşmaz olmak'),
    'ağzından kaçırmak': (r'\bağzından\s+kaçır', 'söylememesi gereken bir şeyi istemeden söylemek'),
    'hevesi kırılmak': (r'\bheves(i|im|in|imiz|leri)\s+kırıl', 'bir işe olan isteği azalmak'),
    'bir çırpıda': (r'\bbir\s+çırpıda', 'hiç duraksamadan, çabucak'),
    'çığır açmak': (r'\bçığır\s+aç', 'bir alanda yeni bir yol, yeni bir dönem başlatmak'),
    'iz bırakmak': (r'\biz\s+bırak', 'unutulmayacak bir etki yapmak'),
    'ayakları yere basmak': (r'\bayakları\s+yere\s+bas', 'gerçekçi düşünmek, hayallere kapılmamak'),
    'havadan sudan konuşmak': (r'\bhavadan\s+sudan', 'önemsiz, gelişigüzel konulardan söz etmek'),
}
IDIOM_RX = {k: re.compile(v[0]) for k, v in IDIOMS.items()}

NEEDS = {'acik', 'ortuk', 'ikisi'}
MODE_OF = {'acik': 'acik', 'ortuk': 'ortuk', 'ikisi': 'karma'}
MEDIA = {'konuşma balonu', 'afiş', 'slogan', 'yönerge', 'rapor', 'ölçüm kaydı', 'güvenlik notu', 'tanıtım yazısı',
         'buluş defteri', 'mektup', 'fuar konuşması', 'duyuru', 'sunum notu', 'haber', 'günlük', 'davetiye'}
ACIK_MEDIA = {'yönerge', 'rapor', 'ölçüm kaydı', 'güvenlik notu'}
NO_CONTEXT_STEP = {9}            # L9: dinleyen hep Harfi, ihtiyaç sabit (açık)
BALANCE_LEVELS = {6, 11}         # bağlam seçen öğretim seviyeleri: en az bir açık ve bir örtük ihtiyaç
PRODUCTS = {'acik': 'Açık İfade', 'ortuk': 'Örtük İfade', 'karma': 'Paragraf'}
# Özellik açılışları (SPEC §5; tuzaklar dahil)
INTRO = {'decode': 1, 'benzetme': 2, 'kisilestirme': 3, 'konusturma': 3, 'abartma': 4, 'karsitlik': 4, 'deyim': 5,
         'mecaz': 5, 'context_choice': 6, 'ikisi': 8, 'paragraph': 8, 'kayit': 9}
MECH_OPEN = {'harfi_ekrani': 1, 'modul_rafi': 2, 'devre_tezgahi': 2, 'deyim_kesesi': 5, 'baglam_kadrani': 6,
             'bulus_defteri': 8, 'fuar_standi': 9, 'sinav_sayfasi': 14}
MECH = set(MECH_OPEN)
ERRORS = {'E_LITERAL': 1, 'E_KERNEL': 1, 'E_STILLFIG': 1, 'E_PARTS': 2, 'E_DEVICE': 2, 'E_DRIFT': 2, 'E_FLAT': 2,
          'E_HUMAN': 3, 'E_SPEAK': 3, 'E_FACTBEND': 4, 'E_OPPOSE': 4, 'E_MISUSE': 5, 'E_FORM': 5, 'E_CONTEXT': 6,
          'E_OVERLOAD': 8}
ERR_OPEN = dict(ERRORS)
PHASES_FULL = ['model', 'guided', 'guided_faded', 'diagnostic', 'independent', 'transfer']
FRESH = {'independent', 'transfer', 'case', 'exam'}
HELPED = {'model', 'guided', 'guided_faded', 'diagnostic', 'repair'}
HELP = {'model': 'full', 'guided': 'full', 'guided_faded': 'on_request', 'diagnostic': 'on_request', 'repair': 'on_request'}
KINDS = {'diyalog', 'hikâye', 'günlük', 'mektup', 'afiş taslağı', 'buluş defteri', 'yönerge', 'bilgi metni', 'haber',
         'röportaj', 'duyuru', 'tanıtım yazısı', 'blog yazısı', 'fuar kartı', 'bilgi kartı'}
HEAD_KINDS = {'diyalog', 'röportaj'}
SHORT_KINDS = {'afiş taslağı', 'fuar kartı', 'bilgi kartı'}
MAT_KEYS = {'id', 'kind', 'title', 'theme', 'author', 'topic', 'fiction', 'facts', 'sentences'}
ALIEN = ('audioCue', 'broadcast', 'swapCue', 'functions', 'chainCue', 'relations', 'routeCue', 'meanings', 'strategies',
         'ownLog', 'stageCue', 'senses', 'figures', 'sketchCue', 'clueKinds', 'frameCue', 'patterns', 'bottleCue', 'digCue')
ALIEN_BLOCKS = ('pin', 'mark', 'swap', 'hook', 'link', 'route', 'stage', 'sketch', 'frame', 'bottle', 'dig')
OTHER_CODE_NOTE = {
    'T.O.6.19': ' (defterde ikincil ama kullanılmaz — SPEC §2.2; söz sanatını okuyup belirleme G06-03-02’nin)',
    'T.O.6.20': ' (defterde ikincil ama kullanılmaz — SPEC §2.2; gerçek/mecaz/terim G06-03-02’nin)',
    'T.K.6.20': ' (defterde ikincil ama kullanılmaz — SPEC §2.2; konuşmada söz varlığı G06-03-05’in)',
    'T.Y.6.15': ' (defterde ikincil ama kullanılmaz — SPEC §2.2; yazıda söz varlığı G06-03-03’ün)',
    'T.O.6.5': ' (G06-03-01’in; bilinmeyen sözcük tahmini)', 'T.D.6.16': ' (G06-03-19’un; dinlemede söz sanatı)',
    'T.K.5.18': ' (5. sınıf)', 'T.Y.5.14': ' (5. sınıf)', 'T.O.5.20': ' (5. sınıf; deyim tanıma)',
    'T.K.7.22': ' (7. sınıf)', 'T.Y.7.17': ' (7. sınıf)', 'DYS.KY.6.8': ' (DYS ölçülmez, s. 8; G06-03-06’nın)'}
# Kapsam dışı (görev metninin bütünü; why/feedback ve izinli atıf cümlesi hariç)
OUT_OF_SCOPE = re.compile(
    r'hangi söz sanat|söz sanatı (hangisi|nedir)|sanatı(nı)? (bul|belirle|göster|işaretle)|anlatıma katkı|katkısı nedir|'
    r'(gerçek|mecaz|terim) anlamlı (kelime|sözcük)\w* (hangisi|bul|göster|işaretle)|terim anlam|\beş anlam|zıt anlam|'
    r'yakın anlam|eş sesli|atasöz|ikileme|pekiştirme|kalıp söz|deyimin anlamı (nedir|hangisi)|anlamı hangisidir|'
    r'deyim mi|deyimin kökeni|deyimin hikâyesi|teşbih|istiare|tezat|mübalağa|teşhis|intak|sebep-sonuç|neden-sonuç|'
    r'bağlantı ifade|bağlaç|\bözet|anahtar kelime|metin türü|türü nedir|ikna|düşünceyi geliştirme|paragraf tür|'
    r'ana fikir|ana düşünce|yardımcı düşünce|olay örgüsü|hikâye unsur|yazım kural|noktalama|\bsözlük|yan anlam|'
    r'çok anlamlı|doğaçlama|yanlış kullanılan (sözcük|kelime|deyim)', re.I)
PRODUCTION = re.compile(r'hikâye(ni|yi)? yaz|hikaye(ni|yi)? yaz|öykü(nü|yü)? yaz|şiir(ini|i)? yaz|masal(ını|ı)? yaz|'
                        r'taslak|gözden geçir|yayımla', re.I)
LISTEN_TOOLS = re.compile(r'\bradyo|\bfrekans|\bspiker|\banons|\bpin\b|📌|geri sar|podcast', re.I)
MIC = re.compile(r'ses kaydı|\bkaydet|\bkayded|mikrofon|kaydın', re.I)
OTHER_TOOLS = re.compile(r'\bfener|\bkonak|\bvagon|\bçip\b|\bmercek|\bkanca|\bzincir|Çift Perde|Sade Perde|\bkukla|'
                         r'Gerçek Yaka|Mecaz Yaka|bağlam ipi|anlam köprüsü|\beşk[âa]l|tanık turu|\bterazi|\bmühür|\bmührü|'
                         r'söküm|\bdizgi|kalıp gözü|menteşe|\bşişe|şamandıra|\biskele|kum eleği|\belek\b|bayrak direği|'
                         r'posta kulesi|ters rüzgâr|prova kürsüsü|kulüp dergisi|fabrika bandı|\bkroki|ölçüt cetveli|'
                         r'kazı fırçası|kazı alanı|kıyas tepsisi|sonuç levhası|başlık tabelası|sahte buluntu|kamp panosu|'
                         r'akşam meydanı|savunma kartı|katkı kartı', re.I)
GAME_NAMES = re.compile(r'Kelime Dedektifi|İki Anlamlı Dünya|Kelime Eşleştirme|Deyimler Ülkesi|Bilgelik Hazinesi|'
                        r'Mesaj Dedektifi|Olay Zinciri|Görev Planlayıcısı|Hikâye Dedektifi|Gizli Mesaj|Yazarlar Kulübü|'
                        r'Sözcük Şehri|Karakter Tasarımcısı|Kim Kimdir|Kelime Fabrikası|Editör Masal|Noktalama Polisi|'
                        r'Radyo Dedektifi|Hikâye Stüdyosu|Kanıt Avcısı')
NET = re.compile(r'internette ara|google|arama motoru|e-posta (gönder|yaz|at)|sohbet (odası|uygulaması)|canlı sohbet|'
                 r'whatsapp|instagram|tiktok|youtube|https?://|www\.|chatgpt|yapay zekâ uygulamasına (sor|yaz)', re.I)
NET_MAT = re.compile(r'https?://|www\.|@\w+\.(com|net|org)|whatsapp|instagram|tiktok|youtube|google|facebook|chatgpt|'
                     r'gemini|siri\b|alexa', re.I)
PERSONAL = re.compile(r'\b(adın|adını|soyad|okulunun adı|adresin|telefon)|kendi anı(nı|n)\b|senin başından geçen|'
                      r'ailenden biri', re.I)
SHOP = re.compile(r'satın al|sepete|indirim|fiyatı|kampanya kodu|abone ol|\bTL\b|lira', re.I)
TIME_PRESSURE = re.compile(r'süren (doluyor|bitiyor)|saniye içinde|hızlı ol|zamana karşı|geri sayım', re.I)
RUBRIC_BAD = re.compile(r'yazım|noktalama|bağlaç|bağlantı ifade|dil yapı|\bvurgu|tonlama|ses tonu|telaffuz|diksiyon|'
                        r'beden dili|yaratıcı|güzel yazı|akıcı|süslü', re.I)
HEALTH_SAFETY = re.compile(r'ilaç|zehir|tedavi|hastalı|\başı(lar|sı|yı|ya)?\b|vitamin|diyet|alerji|\byanık|elektrik|\bpriz|'
                           r'\bgaz\b|doğalgaz|yüzme|boğul|güneşe bak|\byenir\b|içilir|yutul|trafik|\bkask|emniyet kemeri|'
                           r'deprem|yangın|bıçak|kibrit|çakmak|şifre|parola|mantar|ateş|batarya|pil\b|lazer', re.I)
MEASURE = re.compile(r'\d|derece|metre|kilogram|\bgram|saniye|dakika|\bvolt|\bwatt|kilometre|santim|ışık yılı|yüzde', re.I)
FAMOUS = re.compile(r'Atatürk|Mustafa Kemal|İsmet İnönü|Kâzım Karabekir|Halide Edib|Nene Hatun|Yunus Emre|Mevlana|Mevlânâ|'
                    r'Nasreddin|Fatih Sultan|Mimar Sinan|Kaşgarlı|Dede Korkut|Aziz Sancar|Barış Manço|Âşık Veysel|Aşık Veysel|'
                    r'Mehmet Akif|Cahit Arf|Nazım Hikmet|Orhan Veli|Ziya Gökalp|Ömer Seyfettin|Karacaoğlan|Evliya Çelebi|'
                    r'Piri Reis|Uluğ Bey|İbn-i Sina|Hezarfen|Cezeri|Naim Süleymanoğlu|Mete Gazoz|Nuri Demirağ|Vecihi|'
                    r'Sabiha Gökçen|Canan Dağdeviren|Einstein|Edison|Tesla|Newton|Marie Curie|Graham Bell', re.I)
COPY_GUARD = re.compile(r'Korkma,? sönmez|Dağ başını duman almış|Dandini dandini|Ninni de bebeğim|Evvel zaman içinde,? kalbur|'
                        r'Çanakkale içinde|Bahçelerde börülce|Mâni mâni|Uzun ince bir yoldayım|Ne mutlu Türk[’\']?üm diyene|'
                        r'Memleketimi seviyorum|Bir elin nesi var|Damlaya damlaya göl olur|Ayağını yorganına göre', re.I)
CATCH_ALL = re.compile(r'^(hepsi|hiçbiri|yukarıdaki|her ikisi|tümü|a ve b|b ve c)\b', re.I)
NEG_STEM = re.compile(r'(hangisi|hangileri)[^?]*\b(değildir|yoktur|olamaz)\b', re.I)
QUOTE_CH = re.compile(r'[“”"«»]')
NUMBER = re.compile(r'\b\d{3,}\b')
CARD_HEAD = re.compile(r'^[^:]{2,30}:\s')
PRIVACY = re.compile(r'[^.!?]*cihazda[^.!?]*[.!?]?', re.I)
STOP = {'ve', 'ile', 'bir', 'bu', 'şu', 'o', 'da', 'de', 'mi', 'mı', 'mu', 'mü', 'için', 'gibi', 'ama', 'çok', 'en', 'ne',
        'ki', 'ya', 'daha', 'her', 'olan', 'olarak'}

LABELS = {'Bağlam', 'Unsur', 'Açık İfade', 'Örtük İfade', 'Paragraf'}
LABEL_ORDER = [('Bağlam', 'Unsur'), ('Bağlam', 'Açık İfade'), ('Bağlam', 'Örtük İfade'), ('Bağlam', 'Paragraf'),
               ('Unsur', 'Örtük İfade'), ('Unsur', 'Paragraf')]
RUBRIC_REQ = {'Açık İfade': ('ileti', 'açık', 'bağlam'), 'Örtük İfade': ('unsur', 'ileti', 'bağlam'),
              'Paragraf': ('açık', 'örtük', 'ileti', 'bağlam')}


def low(s):
    return str(s).replace('’', "'").replace('I', 'ı').replace('İ', 'i').lower().strip()


def tokens(s):
    return re.findall(r'[0-9a-zçğıöşüâîû]+', low(s))


def stems(s):
    return {w[:5] for w in tokens(s) if w not in STOP and len(w) > 1}


def jaccard(a, b):
    a, b = stems(a), stems(b)
    return len(a & b) / len(a | b) if a and b else 0.0


def grams(s, n=5):
    t = tokens(s)
    return {tuple(t[k:k + n]) for k in range(len(t) - n + 1)}


def nwords(s):
    return len(tokens(s))


def fingerprint(m):
    return ' '.join(tokens(' '.join(s.get('text', '') for s in m.get('sentences') or [])))


def as_list(x):
    return x if isinstance(x, list) else ([x] if x else [])


def has(text, part):
    return isinstance(part, str) and bool(part.strip()) and low(part) in low(text)


def idiom_hit(text, key=None):
    """key verilirse o deyim; verilmezse Kesedeki herhangi bir deyim metinde geçiyor mu (anahtar döner)."""
    lt = low(text)
    if key:
        return bool(IDIOM_RX[key].search(lt)) if key in IDIOM_RX else False
    for k, rx in IDIOM_RX.items():
        if rx.search(lt):
            return k
    return None


def device_hits(dev, text):
    """Unsurun metinde görünmesi gereken bütün parçaları metinde mi?"""
    if not isinstance(dev, dict) or dev.get('kind') not in DEVICE_KINDS:
        return False
    k = dev['kind']
    if k == 'deyim':
        return idiom_hit(text, dev.get('idiom'))
    return all(has(text, dev.get(p)) for p in IN_TEXT[k])


def figurative_in(text, devices):
    """Metinde verilen unsurlardan birinin metin parçası ya da Kesedeki bir deyim kalmış mı?"""
    for d in devices:
        if not isinstance(d, dict):
            continue
        if d.get('kind') == 'deyim':
            if idiom_hit(text, d.get('idiom')):
                return True
        elif d.get('kind') in FIG_PARTS and any(has(text, d.get(p)) for p in FIG_PARTS[d['kind']]):
            return True   # benzetilen, varlık adı, karşıtlık kutupları açık ifadede de geçebilir; benzeyen/abartı/insana özgü söz geçemez
    return bool(idiom_hit(text))


def decision_of(text):
    t = low(text)
    if t.startswith('hem açık hem örtük'):
        return 'ikisi'
    if t.startswith('açık'):
        return 'acik'
    if t.startswith('örtük'):
        return 'ortuk'
    return None


def check_device(i, dev, L, where, errs, encode=True, trap=False):
    """Unsur sözlüğü geçerli mi? encode: kodlamada kullanılıyorsa açılış seviyesi denetlenir."""
    if not isinstance(dev, dict) or dev.get('kind') not in DEVICE_KINDS:
        errs.append(f'{i}: {where}: unsur {{kind ∈ {sorted(DEVICE_KINDS)}, parçalar}} olmalı')
        return False
    k = dev['kind']
    req, opt = DEVICE_PARTS[k]
    keys = set(dev) - {'kind'}
    if not req <= keys or keys - req - opt:
        errs.append(f'{i}: {where}: {k} parçaları {sorted(req)}' + (f' (+ isteğe bağlı {sorted(opt)})' if opt else '')
                    + f' olmalı; gelen {sorted(keys)}')
        return False
    if any(not isinstance(dev[p], str) or not dev[p].strip() for p in keys):
        errs.append(f'{i}: {where}: {k} parçaları boş olamaz')
        return False
    if encode and L is not None and DEVICE_OPEN[k] > L:
        errs.append(f'{i}: {where}: {k} kodlaması L{DEVICE_OPEN[k]}’de açılır; L{L}’de kullanılamaz')
    if k == 'benzetme':
        if nwords(dev['yon']) < 2 or low(dev['benzetilen']) == low(dev['benzeyen']):
            errs.append(f'{i}: {where}: benzetmede yön ≥2 sözcük, benzetilen ≠ benzeyen olmalı')
        if 'edat' in dev and dev['edat'] not in EDAT:
            errs.append(f'{i}: {where}: benzetme edatı {sorted(EDAT)} olmalı')
    elif k == 'abartma':
        if nwords(dev['gercekte']) < 3:
            errs.append(f'{i}: {where}: abartmada "gerçekte olan" ≥3 sözcük olmalı')
        if MEASURE.search(dev['abarti']):
            errs.append(f'{i}: {where}: abartı sayı/ölçü birimi içeremez (bilimsel bilgi bükülmez — E_FACTBEND)')
    elif k == 'karsitlik':
        if low(dev['kutup1']) in CONNECTIVES or low(dev['kutup2']) in CONNECTIVES or low(dev['kutup1']) == low(dev['kutup2']):
            errs.append(f'{i}: {where}: karşıtlık kutupları iki ayrı kavram/görüntü olmalı, bağlantı ifadesi olamaz')
    elif k == 'deyim':
        if dev['idiom'] not in IDIOMS:
            errs.append(f'{i}: {where}: "{dev["idiom"]}" Deyim Kesesi’nde yok (SPEC §3; yalnız doğrulanmış deyimler)')
            return False
        if dev['meaning'] != IDIOMS[dev['idiom']][1]:
            errs.append(f'{i}: {where}: "{dev["idiom"]}" anlamı Kesedekiyle aynı olmalı: "{IDIOMS[dev["idiom"]][1]}"')
    elif k == 'mecaz':
        if nwords(dev['gercek']) < 2 or nwords(dev['mecaz']) < 2 or low(dev['gercek']) == low(dev['mecaz']):
            errs.append(f'{i}: {where}: mecazda gerçek ve mecaz anlam ≥2 sözcük ve farklı olmalı')
        if nwords(dev['word']) > 2:
            errs.append(f'{i}: {where}: mecaz unsuru bir sözcük (en çok iki sözcüklük öbek) olmalı; uzun kalıp deyimdir')
    elif k in ('kisilestirme', 'konusturma'):
        if low(dev['varlik']) in ('insan', 'çocuk', 'öğretmen', 'mühendis', 'kız', 'oğlan'):
            errs.append(f'{i}: {where}: {k} insan dışı bir varlık ister (E_HUMAN)')
    return True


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
    if not o.get('why') or nwords(o.get('why', '')) < 4:
        errs.append(f'{i}: {where}: why yok ya da 4 sözcükten kısa')


# ---- Etkileşim: SPEC.md §6 kanonik biçimi (Radyo biçimi; pin→circuit) ----------------------------------------
ITYPES = {'secim', 'coklu_secim', 'devre', 'siniflama', 'eslestirme', 'siralama', 'yazma', 'kayit', 'adimli'}
ALLOWED = {
    'secim': {'options', 'answerCheck'}, 'coklu_secim': {'options', 'answerCheck'}, 'devre': set(),
    'siniflama': {'items', 'slots', 'key', 'traps'}, 'eslestirme': {'items', 'slots', 'key', 'traps'},
    'siralama': {'items', 'key', 'traps'}, 'yazma': {'slots', 'answer', 'traps'}, 'kayit': {'slots', 'answer', 'traps'},
    'adimli': {'steps'},
}
COMMON = {'type', 'circuit', 'shown', 'label', 'act', 'obj', 'does'}
# ---- 3D dünya bağı (GDD §2, §5, §7; sahip yönü 2026-12-19: "oynanır, test değil") ------------------------------
# Sınav dışı her yaprak adım (adimli kabı hariç) 3D Deyimler Ülkesi'nde bir nesneye yapılan eylemdir:
# obj → (izinli eylemler, izinli etkileşim türleri, dünyadaki temel etki). Seçenek listesi yalnız nesne seçiminin
# içeriğidir (hangi balon, hangi Kese kartı, kadranın hangi konumu), metin düğmesi değildir. L14 sınavı düzdür (bağ yok).
OBJ3D = {
    'harfi_ekrani': ({'send', 'type'}, {'secim', 'yazma'},
                     "Harfi'nin göğsündeki ekrana söz balonu gönderilir ya da cümle yazılır; ileti açık ve tamsa harfiyen resim "
                     "0,6 sn'de gerçek sahneye çözülür, öğe ışıkları (kim/ne/nasıl) yanar, test lambası yeşil yanar."),
    'harfi_gozlugu': ({'tap'}, {'coklu_secim'},
                      "Harfi Gözlüğü açıkken öğrenci sahnedeki parçalara dokunur; dokunulan parça parlar ve kendi açıklamasını söyler."),
    'meydan_panosu': ({'hang', 'type'}, {'secim', 'yazma'},
                      "Cümle Fuar Meydanı'nın panosuna asılır ya da yazılır; söz panoda canlanır, ziyaretçiler durup bakar ve "
                      "mahalleye renk dalgası yayılır."),
    'baglam_kadrani': ({'turn'}, {'secim'},
                       "Öğrenci Bağlam Kadranı'nı açık / örtük / ikisi konumuna çevirir ve gerekçe çarkını göbeğe takar; kadranın "
                       "ucu sahnedeki okura dokunur, pano o kipe göre yeniden kurulur."),
    'modul_rafi': ({'mount'}, {'secim'},
                   "Öğrenci Modül Rafı'ndan bir modül alıp Devre Tezgâhı'na takar; modül iletiye uyarsa sahne o unsurla canlanır."),
    'devre_tezgahi': ({'plug', 'type'}, {'secim', 'eslestirme', 'yazma'},
                      "Parçalar Devre Tezgâhı'nın yuvalarına takılır ya da yazılır; yuvalar dolunca devre kıvılcım çıkarır ve "
                      "lamba yanar."),
    'kopru_ayagi': ({'connect'}, {'eslestirme'},
                    "Benzetme Köprüsü'nde benzetilen bir ayağa, benzeyen öbür ayağa konur, ortak yön köprü tahtası olur; "
                    "köprü kurulunca Harfi karşıya yürür."),
    'sokak_ucu': ({'place'}, {'eslestirme'},
                  "Gece-Gündüz Sokağı'nın iki ucuna kutuplar konur; karşıtsa bir uç gece, öbürü gündüz olur ve sokak aydınlanır."),
    'tabela': ({'carry'}, {'siniflama'},
               "Avatar her sözü taşıyıp ilgili mahalle tabelasının dibine bırakır; doğru tabelada söz tabelaya yapışıp ışır."),
    'kese_karti': ({'give'}, {'secim'},
                   "Öğrenci Deyim Çarşısı'ndan bir Kese kartını sahnedeki karaktere verir; kart takılınca deyim Harfi "
                   "Gözlüğü'nde canlanır (kese.json literal), gözlük kapanınca gerçek durum görünür (real)."),
    'kalip_kilidi': ({'lock'}, {'secim'},
                     "Söz taşları Kalıp Kilidi'ne dizilir; kalıp ve anlam doğruysa kilit tık diye oturur, söz sahnede canlanır."),
    'test_lambasi': ({'test'}, {'secim', 'coklu_secim'},
                     "Öğrenci test lambasını Harfi'nin ya da Kıvılcım'ın devresine tutar; hatalı devrede lamba kırmızı yanıp "
                     "bozuk yuvayı gösterir, sağlam devrede yeşil yanar."),
    'bulus_defteri': ({'pin', 'write'}, {'secim', 'yazma'},
                      "Paragraf Buluş Evi'ndeki Buluş Defteri'ne sayfa olarak takılır ya da yazılır; açık kalması gereken satırlar "
                      "net görünür, örtük satır küçük bir canlanma çizer."),
    'fuar_mikrofonu': ({'speak'}, {'kayit'},
                       "Öğrenci Fuar Standı'ndaki mikrofona konuşur (kayıt yalnız cihazda); ziyaretçiler ve Harfi dinleyip tepki verir, "
                       "yetişkin rubrikle onaylar."),
}
# GDD §7: hata → dünyadaki tepki (does alanında "Yanlışta:" ile yazılır)
ERR_WORLD = {
    'E_LITERAL': 'Harfi harfiyen resmi büyütür ve başını kaşır',
    'E_KERNEL': 'öğe ışıklarından biri sönük kalır, resim yarım döner',
    'E_STILLFIG': "örtük parça kaldığı için Harfi'nin ekranına yine harfiyen resim düşer",
    'E_PARTS': 'tezgâhta boş yuva kalır, devre kıvılcım çıkarmaz',
    'E_DEVICE': 'modül takılır ama iletiyle uyuşmaz, karakter tuhaf bir tepki verir',
    'E_DRIFT': 'canlanan sahne başka bir olayı gösterir',
    'E_FLAT': 'ziyaretçiler panoya bakıp geçer, sahne renklenmez',
    'E_HUMAN': "zaten insan olan karakter Canlı Bahçe'de hiç değişmez",
    'E_SPEAK': 'nesne davranır ama konuşma balonu boş kalır',
    'E_FACTBEND': 'ölçüm panosu titreşir, kırmızı uyarı yanar',
    'E_OPPOSE': 'sokağın iki ucu aynı renkte kalır',
    'E_MISUSE': 'Kese kartı yanlış resmi canlandırır, karakter itiraz eder',
    'E_FORM': 'Kalıp Kilidi oturmaz, kelime taşı geri düşer',
    'E_CONTEXT': 'kadran ısınır, panodaki ziyaretçiler yanlış yöne yürür',
    'E_OVERLOAD': "Buluş Defteri'nde ölçüm satırı sise gömülür",
}
PAPER_OBJECTS = {'secenek_karti', 'metin_dugmesi', 'sik', 'kart', 'gerekce_karti', 'cevap_karti', 'liste', 'buton'}
CHOOSE_WORD = re.compile(r'\b(seç|işaretle)\w*', re.I)   # sınav dışı öğrenci yönergesi dünya eylemiyle yazılır
SHOWN = {'solutions', 'items', 'cards'}
CIRCUIT_KEYS = {'context', 'kernel', 'keep', 'source', 'devices', 'output', 'plain', 'starters', 'play', 'traps'}
TRAP_KINDS = {'need', 'device', 'part', 'drop', 'output'}


def walk(it, depth=0):
    if isinstance(it, dict):
        yield it
        if it.get('type') == 'adimli' and depth == 0:
            for st in it.get('steps') or []:
                yield from walk(st, depth + 1)


class Ctx:
    def __init__(self, mat, sents):
        self.mat = mat or {}
        self.sents = sents
        self.fiction = self.mat.get('fiction')


def check_circuit(i, t, cc, C, L, where, errs, warns):
    phase = t.get('phase')
    if not isinstance(cc, dict) or set(cc) - CIRCUIT_KEYS:
        errs.append(f'{i}: {where}: {sorted(CIRCUIT_KEYS)} dışında anahtar')
        return
    if not cc.get('play'):
        errs.append(f'{i}: {where}.play yok (devrede ne olur)')
    S = C.sents
    # ---- bağlam
    cx = cc.get('context')
    need = None
    if not isinstance(cx, dict) or set(cx) != {'audience', 'medium', 'purpose', 'need', 'why'} \
            or cx.get('need') not in NEEDS or cx.get('medium') not in MEDIA or not str(cx.get('audience', '')).strip() \
            or nwords(cx.get('purpose', '')) < 3 or nwords(cx.get('why', '')) < 5:
        errs.append(f'{i}: {where}.context {{audience, medium ∈ MEDIA, purpose (≥3 sözcük), need ∈ {sorted(NEEDS)}, '
                    f'why (≥5 sözcük)}} olmalı')
    else:
        need = cx['need']
        if cx['medium'] in ACIK_MEDIA and need != 'acik':
            errs.append(f'{i}: {where}.context: {cx["medium"]} her zaman açık ister (bilgi/yönerge bükülmez)')
        if 'harfi' in low(cx['audience']) and need != 'acik':
            errs.append(f'{i}: {where}.context: Harfi her şeyi harfiyen anlar; ona yazılan/söylenen her zaman açıktır')
        if need == 'ikisi' and L < INTRO['ikisi']:
            errs.append(f'{i}: {where}.context: "ikisi" (açık + örtük birlikte) L{INTRO["ikisi"]}’de açılır')
    # ---- çekirdek ileti ve korunacak öğeler
    kernel = cc.get('kernel')
    if not isinstance(kernel, str) or nwords(kernel) < 4:
        errs.append(f'{i}: {where}.kernel açık çekirdek ileti (≥4 sözcük) olmalı')
        kernel = ''
    elif figurative_in(kernel, []):
        errs.append(f'{i}: {where}.kernel açık olmalı; Kesedeki deyim ({idiom_hit(kernel)}) içeremez')
    keep = cc.get('keep')
    if not isinstance(keep, list) or not keep or not all(isinstance(k, str) and k.strip() for k in keep):
        errs.append(f'{i}: {where}.keep ≥1 korunacak öğe (metin) olmalı')
        keep = []
    for k in keep:
        if kernel and not has(kernel, k):
            errs.append(f'{i}: {where}.keep "{k}" çekirdek iletide (kernel) geçmiyor')
    # ---- kaynak (örtük → açık çözme)
    src = cc.get('source')
    src_dev = None
    if src is not None:
        if not isinstance(src, dict) or set(src) != {'sentence', 'text', 'device'}:
            errs.append(f'{i}: {where}.source {{sentence, text, device}} olmalı')
        else:
            if src.get('sentence') not in S or src.get('sentence') == 0 or not isinstance(src.get('text'), str) \
                    or src['text'] not in S[src['sentence']]:
                errs.append(f'{i}: {where}.source metnin bir cümlesinde birebir değil')
            if check_device(i, src['device'], L, f'{where}.source.device', errs, encode=False):
                src_dev = src['device']
                if not device_hits(src_dev, src.get('text', '')):
                    errs.append(f'{i}: {where}.source: örtük ifade unsurun parçalarını içermiyor')
    # ---- kullanılan unsurlar
    devs = cc.get('devices')
    good_devs = []
    if devs is not None:
        if not isinstance(devs, list) or not devs:
            errs.append(f'{i}: {where}.devices boş olmayan liste olmalı (yoksa alanı yazma)')
            devs = []
        for k, d in enumerate(devs):
            if check_device(i, d, L, f'{where}.devices[{k}]', errs):
                good_devs.append(d)
    # ---- ürün
    out = cc.get('output')
    mode = None
    if not isinstance(out, dict) or set(out) != {'text', 'mode'} or out.get('mode') not in ('acik', 'ortuk', 'karma') \
            or not isinstance(out.get('text'), str) or nwords(out.get('text', '')) < 4:
        errs.append(f'{i}: {where}.output {{text (≥4 sözcük), mode ∈ acik|ortuk|karma}} olmalı')
        out = None
    else:
        mode, otext = out['mode'], out['text']
        if need and MODE_OF[need] != mode:
            errs.append(f'{i}: {where}.output mode "{mode}" bağlamın istediğiyle ("{need}" → {MODE_OF[need]}) çelişiyor')
        for k in keep:
            if not has(otext, k):
                errs.append(f'{i}: {where}.output korunacak öğeyi içermiyor: "{k}" (ileti değişmemeli)')
        if src is not None and mode != 'acik':
            errs.append(f'{i}: {where}: kaynaklı (örtük → açık) görevin ürünü açık olmalı')
        if mode == 'acik':
            if devs:
                errs.append(f'{i}: {where}: açık üründe devices olmaz')
            if figurative_in(otext, [src_dev] if src_dev else []):
                errs.append(f'{i}: {where}.output açık olmalı; örtük parça ya da deyim kaldı (E_STILLFIG)')
        else:
            if not good_devs:
                errs.append(f'{i}: {where}: {mode} ürün en az bir geçerli unsur (devices) ister')
            for k, d in enumerate(good_devs):
                if not device_hits(d, otext):
                    errs.append(f'{i}: {where}.devices[{k}] ({d["kind"]}) parçaları üründe birebir yok')
                if d['kind'] == 'abartma' and (MEASURE.search(otext) or has(otext, d['gercekte'])):
                    errs.append(f'{i}: {where}: abartmalı ürün sayı/ölçü içeremez ve "gerçekte olan"ı tekrar etmez')
                if d['kind'] == 'konusturma' and not QUOTE_CH.search(otext):
                    errs.append(f'{i}: {where}: konuşturmada varlığın sözü tırnak içinde olmalı')
            if kernel and low(kernel).rstrip('.!?') in low(otext):
                errs.append(f'{i}: {where}: örtük ürün çekirdek iletiyi aynen içeriyor (dönüştürme yok)')
            if mode == 'ortuk' and MEASURE.search(otext):
                errs.append(f'{i}: {where}: örtük ürün sayı/ölçü içeremez; ölçüm bilgisi açık yazılır')
            if FAMOUS.search(otext):
                errs.append(f'{i}: {where}: örtük ifade gerçek kişiye uygulanamaz ({FAMOUS.search(otext).group(0)})')
            if HEALTH_SAFETY.search(otext):
                errs.append(f'{i}: {where}: sağlık/güvenlik bilgisi örtük yazılmaz ("{HEALTH_SAFETY.search(otext).group(0)}")')
            if C.fiction is False:
                errs.append(f'{i}: {where}: gerçek bilgi veren metinde (fiction false) ürün açık olmalı')
        if mode == 'karma':
            pl = cc.get('plain')
            if L < INTRO['paragraph']:
                errs.append(f'{i}: {where}: karma ürün (paragraf) L{INTRO["paragraph"]}’de açılır')
            if not isinstance(pl, list) or not pl:
                errs.append(f'{i}: {where}.plain: karma üründe açık kalması gereken ≥1 parça olmalı')
                pl = []
            for p in pl:
                if not has(otext, p):
                    errs.append(f'{i}: {where}.plain "{str(p)[:40]}" üründe birebir yok')
                elif figurative_in(p, good_devs):
                    errs.append(f'{i}: {where}.plain "{str(p)[:40]}" açık değil (örtük parça var)')
            if len(re.findall(r'[.!?…]', otext)) < 2:
                errs.append(f'{i}: {where}: paragraf ürünü en az 2 cümle olmalı')
        elif 'plain' in cc:
            errs.append(f'{i}: {where}.plain yalnız karma üründe')
    # ---- başlangıçlar
    if 'starters' in cc:
        if phase not in HELPED:
            errs.append(f'{i}: {where}.starters yalnız yardım alan aşamalarda ({sorted(HELPED)})')
        if not isinstance(cc['starters'], list) or not all(isinstance(x, str) and x for x in cc['starters']):
            errs.append(f'{i}: {where}.starters metin listesi olmalı')
    # ---- tuzaklar
    traps = cc.get('traps') or []
    if not isinstance(traps, list):
        errs.append(f'{i}: {where}.traps liste olmalı')
        traps = []
    if phase != 'model' and not traps:
        errs.append(f'{i}: {where}: model dışındaki aşamalarda en az bir devre tuzağı olmalı')
    all_devs = good_devs + ([src_dev] if src_dev else [])
    kinds_here = {d['kind'] for d in all_devs}
    for k, tr in enumerate(traps):
        w = f'{where}.traps[{k}]'
        if not isinstance(tr, dict):
            errs.append(f'{i}: {w}: nesne değil')
            continue
        kk = set(tr) & TRAP_KINDS
        if len(kk) != 1 or set(tr) - TRAP_KINDS - {'error', 'why'}:
            errs.append(f'{i}: {w}: tek bir alternatif ({sorted(TRAP_KINDS)}) + error, why olmalı')
            continue
        kind = kk.pop()
        v = tr[kind]
        e = tr.get('error')
        ok, same = True, False
        if kind == 'need':
            ok = v in NEEDS and need is not None
            same = v == need
            if ok and v == 'ikisi' and L < INTRO['ikisi']:
                errs.append(f'{i}: {w}: "ikisi" tuzağı L{INTRO["ikisi"]}’den önce olmaz')
        elif kind == 'device':
            ok = check_device(i, v, L, f'{w}.device', errs, encode=True, trap=True)
            if ok:
                same = any(v['kind'] == d['kind'] and all(low(v.get(p, '')) == low(d.get(p, '')) for p in DEVICE_PARTS[d['kind']][0])
                           for d in all_devs)
                if e == 'E_MISUSE':
                    cor = [d for d in all_devs if d['kind'] == 'deyim']
                    if v['kind'] != 'deyim' or (cor and v['idiom'] == cor[0]['idiom']):
                        errs.append(f'{i}: {w}: E_MISUSE tuzağı Keseden başka (anlamı iletiye uymayan) bir deyim olmalı')
                if v['kind'] == 'kisilestirme' and 'konusturma' in kinds_here:
                    errs.append(f'{i}: {w}: konuşturma kişileştirmeyi de içerir; kişileştirme onun çeldiricisi olamaz')
        elif kind == 'part':
            ok = isinstance(v, dict) and set(v) == {'kind', 'field', 'text'} and v.get('kind') in kinds_here \
                and v.get('field') in DEVICE_PARTS.get(v.get('kind'), (set(), set()))[0] | DEVICE_PARTS.get(v.get('kind'), (set(), set()))[1] \
                and isinstance(v.get('text'), str) and v['text'].strip()
            if ok:
                same = any(d['kind'] == v['kind'] and low(d.get(v['field'], '')) == low(v['text']) for d in all_devs)
        elif kind == 'drop':
            ok = isinstance(v, dict) and set(v) == {'kind', 'field'} and v.get('kind') in kinds_here \
                and v.get('field') in DEVICE_PARTS.get(v.get('kind'), (set(), set()))[0]
        elif kind == 'output':
            ok = isinstance(v, str) and nwords(v) >= 3 and out is not None
            if ok:
                same = low(v) == low(out['text'])
                miss_keep = any(not has(v, x) for x in keep)
                fig = figurative_in(v, all_devs)
                if e == 'E_STILLFIG' and not fig:
                    errs.append(f'{i}: {w}: E_STILLFIG tuzağında örtük parça/deyim gerçekten kalmalı')
                if e in ('E_LITERAL', 'E_KERNEL') and not miss_keep:
                    errs.append(f'{i}: {w}: {e} tuzağı iletinin bir korunacak öğesini (keep) gerçekten kaybetmeli')
                if e == 'E_DRIFT' and not (miss_keep or (idiom_hit(v) and not any(d['kind'] == 'deyim' and idiom_hit(v, d['idiom']) for d in all_devs))):
                    errs.append(f'{i}: {w}: E_DRIFT tuzağı bir keep öğesini kaybetmeli ya da başka anlamlı bir deyim taşımalı')
                if e == 'E_FLAT' and fig:
                    errs.append(f'{i}: {w}: E_FLAT tuzağı düz olmalı; örtük parça içeriyor')
                if e == 'E_FORM':
                    dy = [d for d in all_devs if d['kind'] == 'deyim']
                    if not dy or idiom_hit(v, dy[0]['idiom']) or not (stems(v) & stems(dy[0]['idiom'])):
                        errs.append(f'{i}: {w}: E_FORM tuzağı deyimin bozulmuş kalıbı olmalı (kalıba uymaz ama sözcük paylaşır)')
                if e == 'E_FACTBEND' and not MEASURE.search(v) and not HEALTH_SAFETY.search(v):
                    errs.append(f'{i}: {w}: E_FACTBEND tuzağı ölçüm/bilgi içeren bir ifadeyi bükmeli')
                if e == 'E_OVERLOAD' and not any(not has(v, p) for p in (cc.get('plain') or [])):
                    errs.append(f'{i}: {w}: E_OVERLOAD tuzağı açık kalması gereken bir parçayı (plain) kaybetmeli')
        if not ok:
            errs.append(f'{i}: {w}: {kind} tuzağı geçersiz biçimde ya da devrede karşılığı yok (SPEC §6)')
        elif same:
            errs.append(f'{i}: {w}: tuzak doğru cevapla aynı')
        _err(i, t, tr, w, errs, L)


def check_options(i, t, it, where, errs, warns, L, need=None):
    opts = it.get('options') or []
    _ids(opts, f'{where}.options', errs, i)
    lab = it.get('label')
    need_n = 3 if lab in ('Bağlam', 'Unsur') else 2
    if lab == 'Unsur' and t.get('phase') in FRESH:
        need_n = 4
    if t.get('phase') == 'exam':
        need_n = max(need_n, 3)
    if len(opts) < need_n:
        errs.append(f'{i}: {where}: en az {need_n} seçenek olmalı')
    nc = sum(1 for o in opts if o.get('correct') is True)
    if it['type'] == 'secim' and nc != 1:
        errs.append(f'{i}: {where}: secim tam 1 doğru seçenek ister ({nc})')
    if it['type'] == 'coklu_secim' and nc < 2:
        errs.append(f'{i}: {where}: coklu_secim en az 2 doğru ister ({nc})')
    norm = [' '.join(tokens(o.get('text', ''))) for o in opts]
    if len(set(norm)) != len(norm):
        errs.append(f'{i}: {where}: iki seçenek aynı (normalleştirilmiş metin) — tek savunulabilir cevap yok')
    for a in range(len(opts)):
        for b in range(a + 1, len(opts)):
            if jaccard(opts[a].get('text', ''), opts[b].get('text', '')) >= 0.85 \
                    and 'E_FORM' not in (opts[a].get('error'), opts[b].get('error')):
                warns.append(f'{i}: {where}: "{opts[a].get("id")}" ile "{opts[b].get("id")}" neredeyse aynı (≥0,85)')
    whys = [low(o.get('why', '')) for o in opts if 'why' in o]
    if len(set(whys)) != len(whys):
        errs.append(f'{i}: {where}: iki yanlış seçeneğin "why" açıklaması aynı — her çeldirici kendi nedeniyle yanlış olmalı')
    for o in opts:
        w = f'{where}.options[{o.get("id")}]'
        if CATCH_ALL.search(str(o.get('text', '')).strip()):
            errs.append(f'{i}: {w}: "hepsi/hiçbiri/her ikisi" türü seçenek yasak (tek savunulabilir cevap)')
        if o.get('correct') is True:
            if set(o) != {'id', 'text', 'correct'}:
                errs.append(f'{i}: {w}: doğru seçenek yalnız {{id, text, correct}} taşır')
        else:
            if set(o) != {'id', 'text', 'error', 'why'}:
                errs.append(f'{i}: {w}: yanlış seçenek {{id, text, error, why}} olmalı')
            _err(i, t, o, w, errs, L)
    # Bağlam seçenekleri: her seçenek bir kararla başlar; doğru karar bağlamın istediğidir
    if lab == 'Bağlam':
        decs = [decision_of(o.get('text', '')) for o in opts]
        if None in decs:
            errs.append(f'{i}: {where}: Bağlam seçenekleri "Açık…", "Örtük…" ya da "Hem açık hem örtük…" ile başlamalı')
        cor = [decision_of(o.get('text', '')) for o in opts if o.get('correct') is True]
        if need and cor and cor[0] != need:
            errs.append(f'{i}: {where}: doğru Bağlam kararı "{cor[0]}", bağlamın istediği "{need}"')
        if 'ikisi' in decs and L < INTRO['ikisi']:
            errs.append(f'{i}: {where}: "hem açık hem örtük" kararı L{INTRO["ikisi"]}’de açılır')
        if t.get('phase') == 'exam' and None not in decs and len(set(decs)) != len(decs):
            errs.append(f'{i}: {where}: sınavda Bağlam seçeneklerinin kararları farklı olmalı (aynı karar iki seçenekte → iki savunulabilir cevap)')
    # Sınav: answerCheck ile tek savunulabilir cevabın yapısal denetimi (SPEC §6)
    ac = it.get('answerCheck')
    if ac is not None and t.get('phase') != 'exam':
        errs.append(f'{i}: {where}: answerCheck yalnız sınavda')
    if t.get('phase') == 'exam' and lab in ('Açık İfade', 'Örtük İfade', 'Bağlam') and it['type'] == 'secim':
        if not isinstance(ac, dict):
            errs.append(f'{i}: {where}: sınavda "{lab}" seçimi answerCheck ister (tek savunulabilir cevap denetimi)')
            return
        if lab == 'Bağlam':
            if set(ac) != {'need'} or ac['need'] not in NEEDS:
                errs.append(f'{i}: {where}.answerCheck {{need}} olmalı')
            else:
                cor = [decision_of(o.get('text', '')) for o in opts if o.get('correct') is True]
                if cor and cor[0] != ac['need']:
                    errs.append(f'{i}: {where}: doğru seçenek answerCheck.need ile çelişiyor')
        elif lab == 'Açık İfade':
            kp, figs = ac.get('keep'), ac.get('figurative')
            if set(ac) != {'keep', 'figurative'} or not isinstance(kp, list) or not kp or not isinstance(figs, list) or not figs:
                errs.append(f'{i}: {where}.answerCheck {{keep: [..], figurative: [örtük parça ya da Kese deyimi]}} olmalı')
                return
            figdevs = [{'kind': 'deyim', 'idiom': f} if f in IDIOMS else None for f in figs]

            def figgy(x):
                return any((d and idiom_hit(x, d['idiom'])) or (not d and has(x, f)) for d, f in zip(figdevs, figs)) or bool(idiom_hit(x))
            for o in opts:
                tx = o.get('text', '')
                full = all(has(tx, k) for k in kp)
                if o.get('correct') is True:
                    if not full or figgy(tx):
                        errs.append(f'{i}: {where}: doğru açık ifade bütün keep öğelerini içermeli ve örtük parça içermemeli')
                elif full and not figgy(tx):
                    errs.append(f'{i}: {where}.options[{o.get("id")}]: çeldirici de iletiyi tam ve açık veriyor — ikinci savunulabilir cevap')
        elif lab == 'Örtük İfade':
            dv = ac.get('device')
            if set(ac) != {'device'} or not check_device(i, dv, None, f'{where}.answerCheck.device', errs, encode=False):
                errs.append(f'{i}: {where}.answerCheck {{device}} olmalı')
                return
            for o in opts:
                tx = o.get('text', '')
                hit = device_hits(dv, tx)
                if o.get('correct') is True and not hit:
                    errs.append(f'{i}: {where}: doğru örtük ifade answerCheck unsurunun parçalarını içermeli')
                if o.get('correct') is not True and hit and not MEASURE.search(tx):
                    errs.append(f'{i}: {where}.options[{o.get("id")}]: çeldirici aynı unsuru doğru kuruyor — ikinci savunulabilir cevap')
                if o.get('error') == 'E_DRIFT':
                    errs.append(f'{i}: {where}.options[{o.get("id")}]: sınavda E_DRIFT çeldiricisi yapısal olarak ayırt edilemez; kullanma')


def check_interaction(i, t, C, errs, warns, L, need, it=None, where='interaction', depth=0):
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
        errs.append(f'{i}: {where}: {ty} için tanımsız anahtar {sorted(extra)}' + (f' (başka oyunun bloğu {bad}; burada circuit)' if bad else ''))
    wb = [k for k in ('act', 'obj', 'does') if k in it]
    if ty == 'adimli' or t.get('phase') == 'exam':
        if wb:
            errs.append(f'{i}: {where}: {"sınav" if ty != "adimli" else "adimli kabı"} düğümünde dünya bağı ({wb}) olmaz')
    else:
        ob, does = it.get('obj'), it.get('does') or ''
        if ob in PAPER_OBJECTS:
            errs.append(f'{i}: {where}: metin kartı/düğmesi nesnesi {ob!r} yasak; adım 3D dünya nesnesine eylem olmalı')
        elif ob not in OBJ3D:
            errs.append(f'{i}: {where}: dünyadaki 3D nesne (obj) yok ya da geçersiz: {ob!r} ({sorted(OBJ3D)}); düz liste yalnız sınavda')
        elif it.get('act') not in OBJ3D[ob][0]:
            errs.append(f'{i}: {where}: {ob!r} nesnesiyle eylem {it.get("act")!r} olmaz (izinli: {sorted(OBJ3D[ob][0])})')
        elif ty not in OBJ3D[ob][1]:
            errs.append(f'{i}: {where}: {ty} adımı {ob!r} nesnesiyle yapılmaz (izinli: {sorted(OBJ3D[ob][1])})')
        if len(does.split()) < 8:
            errs.append(f'{i}: {where}: adımın dünyadaki etkisi (does) yok ya da çok kısa')
        wrong = {o.get('error') for o in it.get('options') or [] if o.get('error')} | \
                {x.get('error') for x in it.get('traps') or [] if x.get('error')}
        if wrong:
            if 'Yanlışta:' not in does:
                errs.append(f'{i}: {where}: does yanlış cevabın dünyadaki tepkisini ("Yanlışta: …", GDD §7) içermeli')
            for e in sorted(wrong & set(ERR_WORLD)):
                if ERR_WORLD[e] not in does:
                    errs.append(f'{i}: {where}: does {e} için GDD §7 dünya tepkisini içermiyor')
    if it.get('label') is not None and it['label'] not in LABELS:
        errs.append(f'{i}: {where}: tanımsız adım adı "{it["label"]}" ({sorted(LABELS)})')
    if ty == 'devre' and 'circuit' not in it:
        errs.append(f'{i}: {where}: devre türünde circuit bloğu yok')
    if 'circuit' in it:
        check_circuit(i, t, it['circuit'], C, L, f'{where}.circuit', errs, warns)
    sh = it.get('shown')
    if 'shown' in it and (not isinstance(sh, dict) or not sh or set(sh) - SHOWN):
        errs.append(f'{i}: {where}.shown boş/nesne değil ya da tanımsız anahtar ({sorted(SHOWN)})')
    if ty in ('secim', 'coklu_secim'):
        check_options(i, t, it, where, errs, warns, L, need)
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
            keys = set(tr) - {'error', 'why'}
            if keys == {'item', 'slot'}:
                if tr['item'] not in iids or tr['slot'] not in sids:
                    errs.append(f'{i}: {w}: kart/yuva kimliği yok')
                elif key.get(tr['item']) == tr['slot']:
                    errs.append(f'{i}: {w}: tuzak doğru cevapla aynı')
            else:
                errs.append(f'{i}: {w}: {{item, slot}} + error, why olmalı')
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
        if ty == 'kayit':
            if K21 not in (t.get('outcomes') or []):
                errs.append(f'{i}: {where}: kayit (sözlü ürün) yalnız T.K.6.21 görevinde')
            if L < INTRO['kayit']:
                errs.append(f'{i}: {where}: kayit L{INTRO["kayit"]}’da açılır')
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
            check_interaction(i, t, C, errs, warns, L, need, st, f'{where}.steps[{k}]', depth + 1)


def circuits_of(t):
    return [n['circuit'] for n in walk(t.get('interaction')) if isinstance(n.get('circuit'), dict)]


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
    for cc in circuits_of(t):
        out += [str(x) for x in cc.get('starters') or []]
        cx = cc.get('context') if isinstance(cc.get('context'), dict) else {}
        out += [str(cx.get('purpose', '')), str(cx.get('audience', ''))]
    return '\n'.join(out)


def strip_why(x):
    if isinstance(x, dict):
        return {k: strip_why(v) for k, v in x.items() if k not in ('why', 'feedback')}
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
    elif not short and not 40 <= words <= 200:
        warns.append(f'{mid}: {words} kelime (40–200 hedef)')
    for k in ('kind', 'title', 'author', 'topic', 'theme'):
        if not m.get(k):
            errs.append(f'{mid}: {k} yok')
    if m.get('theme') and m['theme'] != THEME:
        errs.append(f'{mid}: tema {m["theme"]}; bu oyunun kodları yalnız {THEME}. temada (s. 115)')
    if not isinstance(m.get('fiction'), bool):
        errs.append(f'{mid}: fiction true/false olmalı (olgu kalkanı)')
    if kind and kind not in KINDS:
        errs.append(f'{mid}: tür "{kind}" listede yok')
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
        warns.append(f'{mid}: gerçek kişi adı ({fam.group(0)}) — alıntı yok, olgu öğretmen kontrolünde; örtük ifade konusu olamaz')
        for s in sents:
            if FAMOUS.search(s.get('text', '')) and QUOTE_CH.search(s.get('text', '')):
                errs.append(f'{mid}: cümle {s.get("n")}: gerçek kişiye tırnaklı söz yakıştırılamaz')
    if NET_MAT.search(text):
        errs.append(f'{mid}: gerçek ağ adresi/marka/uygulama adı ({NET_MAT.search(text).group(0)})')
    if SHOP.search(text):
        errs.append(f'{mid}: satın alma/fiyat/kampanya içeriği ({SHOP.search(text).group(0)})')
    cg = COPY_GUARD.search(text)
    if cg:
        errs.append(f'{mid}: bilinen edebî/halk metni dizesi ya da atasözü ("{cg.group(0)}") — metinler özgün olmalı')
    if kind in HEAD_KINDS:
        heads = [s.get('text', '') for s in sents if CARD_HEAD.match(s.get('text', ''))]
        if len(heads) < 2 or not CARD_HEAD.match(sents[0].get('text', '') if sents else ''):
            errs.append(f'{mid}: {kind} ≥2 konuşma satırı ister ve ilk cümle konuşanı söyler ("Ece: …")')


def expected_repair(e, L):
    d = ERRORS[e]
    if d <= L:
        return d
    prior = [x for x in TEACH_LEVELS if x <= L]
    return prior[-1] if prior else None


KESE_PATH = __import__('pathlib').Path(__file__).with_name('kese.json')


def check_kese(errs):
    """kese.json: 40 Kese deyiminin her biri için Harfi Gözlüğü canlanma tarifi (literal + real), GDD §3/§8."""
    try:
        an = json.load(open(KESE_PATH, encoding='utf-8')).get('animate') or {}
    except (OSError, ValueError) as ex:
        errs.append(f'kese.json okunamadı: {ex}')
        return
    if set(an) != set(IDIOMS):
        errs.append(f'kese.json: eksik {sorted(set(IDIOMS) - set(an))}, fazla {sorted(set(an) - set(IDIOMS))}')
    seen = {}
    for k, v in an.items():
        if not isinstance(v, dict) or set(v) != {'literal', 'real'}:
            errs.append(f'kese.json[{k}]: yalnız {{literal, real}} olmalı')
            continue
        for f in ('literal', 'real'):
            s = v[f] or ''
            if not 6 <= len(s.split()) <= 25:
                errs.append(f'kese.json[{k}].{f}: tek satır, 6–25 sözcük')
            if s in seen:
                errs.append(f'kese.json[{k}].{f}: {seen[s]} ile aynı')
            seen[s] = k
            hit = re.search(r'\bkan\b|\bkanı|yaral|kes(er|ip|ti)\b|vur(ur|du)|döv|silah|bıçak|öl(dü|ür)|acıt|patla', s, re.I) or \
                OTHER_TOOLS.search(s) or GAME_NAMES.search(s)
            if hit:
                errs.append(f'kese.json[{k}].{f}: güvenli/özgün olmayan öğe "{hit.group(0)}" (şiddet yok, başka oyunun aracı yok)')
        if IDIOM_RX[k].search(low(v['real'])):
            errs.append(f'kese.json[{k}].real: gerçek durum deyimi tekrar etmeden anlatılmalı')


def main(paths):
    partial = '--partial' in paths
    paths = [p for p in paths if p != '--partial']
    errs, warns = [], []
    M, T, mat_part = {}, [], {}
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
    # ---- bölümler arası metin, başlık ve konu tekrarı (her aşamada yasak)
    ml = sorted(M.values(), key=lambda m: str(m.get('id')))
    mg = {m.get('id'): grams(' '.join(s.get('text', '') for s in m.get('sentences') or [])) for m in ml}
    for a in range(len(ml)):
        for b in range(a + 1, len(ml)):
            x, y = ml[a], ml[b]
            xi, yi = x.get('id'), y.get('id')
            cross = mat_part.get(xi) and mat_part.get(yi) and mat_part[xi] != mat_part[yi]
            jt = jaccard(x.get('title', ''), y.get('title', ''))
            jp = jaccard(x.get('topic', ''), y.get('topic', ''))
            shared = len(mg[xi] & mg[yi])
            if cross:
                if jt >= 0.6:
                    errs.append(f'{xi}/{yi}: bölümler arası neredeyse aynı başlık (sözcük örtüşmesi {jt:.2f})')
                if low(x.get('topic', '')) == low(y.get('topic', '')) or jp >= 0.6:
                    errs.append(f'{xi}/{yi}: bölümler arası aynı/benzer konu ("{x.get("topic")}" ~ "{y.get("topic")}")')
                if shared:
                    errs.append(f'{xi}/{yi}: bölümler arası metin parçası tekrarı ({shared} ortak 5’li sözcük dizisi)')
            elif jt >= 0.8:
                warns.append(f'{xi}/{yi}: başlıklar çok benzer ({jt:.2f})')
    # ---- kullanım haritası (taze tekel)
    mat_users, topic_users = {}, {}
    for t in T:
        for x in [t.get('material')] + as_list(t.get('material2')):
            if x in M:
                mat_users.setdefault(x, set()).add(t.get('id'))
                tp = low(M[x].get('topic', ''))
                if tp:
                    topic_users.setdefault(tp, set()).add(t.get('id'))
    # ---- görevler
    q_seen, seen_ids, by_level, exam_q = {}, set(), {}, []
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
        for k in ('question', 'solution', 'skill', 'mechanic', 'phase', 'outcomes', 'components', 'material', 'circuitCue',
                  'help', 'source', 'interaction', 'steps', 'evidence'):
            if not t.get(k):
                errs.append(f'{i}: {k} yok')
        for alien in ALIEN:
            if alien in t:
                errs.append(f'{i}: başka oyunun alanı "{alien}" — circuitCue kullan')
        if 'dys' in t:
            errs.append(f'{i}: dys etiketi yok — 5. temanın DYS kalemleri başka oyunlarındır ve ölçülmez (s. 8)')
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
        comps = t.get('components') or []
        for comp in comps:
            mm = re.fullmatch(r'(T\.[KY]\.6\.\d+)\.([ab])', comp)
            if not mm or mm.group(1) not in outs or mm.group(2) not in COMPONENTS.get(mm.group(1), ''):
                errs.append(f'{i}: geçersiz bileşen {comp}')
            elif COMP_OPEN[comp] > L:
                errs.append(f'{i}: {comp} L{COMP_OPEN[comp]}’de açılır; L{L}’de kullanılamaz')
        for c in outs:
            if c in COMPONENTS and not any(x.startswith(c + '.') for x in comps):
                errs.append(f'{i}: {c} için bileşen yok')
        # metin(ler)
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
                for y, mo in M.items():   # taze metnin başlığı/konusu başka metinlerinkine benzemez
                    if y == x or x not in M:
                        continue
                    if jaccard(M[x].get('title', ''), mo.get('title', '')) >= 0.6 and mat_users.get(y):
                        errs.append(f'{i}: taze metin {x} başlığı {y} başlığına çok benziyor')
                    if len(mg.get(x, set()) & mg.get(y, set())) >= 2 and mat_users.get(y):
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
        ccs = circuits_of(t)
        cc = ccs[0] if ccs else {}
        cx = cc.get('context') if isinstance(cc.get('context'), dict) else {}
        need = cx.get('need')
        # etkileşim
        try:
            check_interaction(i, t, C, errs, warns, L, need)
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
        out = cc.get('output') if isinstance(cc.get('output'), dict) else {}
        devs = [d for d in cc.get('devices') or [] if isinstance(d, dict)] if isinstance(cc.get('devices'), list) else []
        src = cc.get('source') if isinstance(cc.get('source'), dict) else None
        if ex:
            if ccs:
                errs.append(f'{i}: sınav sade ekrandır — circuit bloğu olamaz')
        else:
            if not ccs:
                errs.append(f'{i}: circuit (devre) zorunlu — sınav dışındaki her görev')
            if len(ccs) > 1:
                errs.append(f'{i}: görevde tek circuit bloğu olmalı ({len(ccs)})')
            if src and src.get('sentence') not in evs:
                errs.append(f'{i}: kaynak örtük ifadenin cümlesi ({src.get("sentence")}) evidence.sentences içinde değil')
        # bileşen → zorunlu devre kanıtı, adlı adım, ürün türü
        for comp in comps:
            code, letter = comp.rsplit('.', 1)
            if letter == 'a':
                if 'Unsur' not in labels:
                    errs.append(f'{i}: {comp} için "Unsur" adımı yok')
                if not ex and not devs:
                    errs.append(f'{i}: {comp} (örtük ileti unsurunu belirleme) devrede kullanılan unsur (devices) ister')
                if phase in FRESH and 'Unsur' in lab_type and not lab_type['Unsur'] & {'yazma', 'secim', 'kayit'}:
                    errs.append(f'{i}: {phase} aşamasında "Unsur" adımı yazma ya da ≥4 seçenekli secim olmalı')
            else:
                prods = [x for x in ('Açık İfade', 'Örtük İfade', 'Paragraf') if x in labels]
                if not prods:
                    errs.append(f'{i}: {comp} için ürün adımı ("Açık İfade", "Örtük İfade" ya da "Paragraf") yok')
                if not ex:
                    want = PRODUCTS.get(out.get('mode'))
                    if want and want not in labels:
                        errs.append(f'{i}: {comp}: devre ürünü {out.get("mode")} → "{want}" adımı olmalı')
                    if not cx or not out:
                        errs.append(f'{i}: {comp} (bağlama uygun yer verme) devrede bağlam + ürün ister')
                ptype = 'kayit' if code == K21 else 'yazma'
                if phase not in ('model', 'diagnostic', 'guided', 'repair', 'exam') and not any(ptype in lab_type.get(p, set()) for p in prods):
                    errs.append(f'{i}: {comp}: ürün adımı {ptype} olmalı ({phase})')
                if code == Y16 and K21 not in outs and 'kayit' in types:
                    errs.append(f'{i}: yazma görevinde kayit olmaz')
        if not ex and L >= INTRO['context_choice'] and L not in NO_CONTEXT_STEP and kind not in ('case', 'repair') \
                and any(c.endswith('.b') for c in comps) and phase != 'model' and 'Bağlam' not in labels:
            errs.append(f'{i}: L{INTRO["context_choice"]}’dan itibaren .b görevinde "Bağlam" adımı zorunlu (model, vaka, onarım, L9 hariç)')
        if not ex and L < INTRO['context_choice'] and 'Bağlam' in labels:
            errs.append(f'{i}: "Bağlam" adımı L{INTRO["context_choice"]}’da açılır')
        if 'Paragraf' in labels and L < INTRO['paragraph']:
            errs.append(f'{i}: "Paragraf" adımı L{INTRO["paragraph"]}’de açılır')
        for a, b in LABEL_ORDER:
            if a in labels and b in labels and labels.index(a) > labels.index(b):
                errs.append(f'{i}: "{a}" adımı "{b}"dan önce gelmeli')
        if phase in FRESH - {'exam'} and not types & {'yazma', 'kayit'}:
            errs.append(f'{i}: {phase} aşamasında en az bir açık uçlu adım (yazma/kayit) olmalı')
        if phase == 'diagnostic':
            sols = [(n.get('shown') or {}).get('solutions') for n in nodes if isinstance(n.get('shown'), dict)]
            sols = [s for s in sols if s]
            if not sols or len(sols[0]) < 2 or any(not isinstance(x, dict) or set(x) != {'by', 'steps'} for x in sols[0]):
                errs.append(f'{i}: diagnostic: shown.solutions en az iki {{by, steps}} devre (Harfi/Kıvılcım) göstermeli')
            elif not {'Harfi', 'Kıvılcım'} & {x['by'] for x in sols[0]}:
                errs.append(f'{i}: diagnostic: devrelerden biri Harfi ya da Kıvılcım’ın olmalı')
        # mekanik → etkileşim
        mreq = {'harfi_ekrani': ('örtük kaynak + açık ürün', src is not None and out.get('mode') == 'acik'),
                'modul_rafi': ('"Unsur" adımı + unsur', 'Unsur' in labels and bool(devs)),
                'devre_tezgahi': ('unsur + örtük/karma ürün', bool(devs) and out.get('mode') in ('ortuk', 'karma')),
                'deyim_kesesi': ('deyim unsuru', any(d.get('kind') == 'deyim' for d in devs + ([src['device']] if src and isinstance(src.get('device'), dict) else []))),
                'baglam_kadrani': ('"Bağlam" adımı', 'Bağlam' in labels),
                'bulus_defteri': ('"Paragraf" yazması', 'yazma' in lab_type.get('Paragraf', set())),
                'fuar_standi': ('T.K.6.21 + kayıt', K21 in outs and 'kayit' in types)}
        if mech in mreq and not ex and not mreq[mech][1] and not (mech == 'fuar_standi' and phase in ('model', 'diagnostic')):
            errs.append(f'{i}: {mech} aracı {mreq[mech][0]} ister')
        # yazma/kayıt, rubrik, gizlilik
        q = t.get('question') or ''
        rub = t.get('rubric') or []
        lr = low(' '.join(rub))
        prod = types & {'yazma', 'kayit'}
        if prod:
            if not 3 <= len(rub) <= 5:
                errs.append(f'{i}: yazma/kayıt görevinde 3–5 maddelik rubric yok')
            for lab, words in RUBRIC_REQ.items():
                if lab_type.get(lab, set()) & prod and not all(w_ in lr for w_ in words):
                    errs.append(f'{i}: "{lab}" rubriği {", ".join(words)} ölçütlerini adıyla içermeli')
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
        blob = drop_refs(json.dumps(strip_why(t), ensure_ascii=False))
        hit = OUT_OF_SCOPE.search(blob)
        if hit:
            errs.append(f'{i}: kapsam dışı içerik ({hit.group(0)})')
        st = drop_refs(student_text(t))
        for gm in GAME_NAMES.finditer(st):
            errs.append(f'{i}: öğrenci metninde başka oyun adı "{gm.group(0)}" (izinli atıf yalnız SPEC’teki cümleyle: L{list(LEVEL_REF)})')
        for rx, msg in ((LISTEN_TOOLS, 'dinleme aracı (G06-03-19)'), (OTHER_TOOLS, 'başka oyunun aracı'),
                        (PRODUCTION, 'yazma süreci/yaratıcı yazma (G06-03-20)'), (NET, 'gerçek ağ/sohbet/AI servisi (çocuk güvenliği)'),
                        (SHOP, 'satın alma'), (TIME_PRESSURE, 'süre baskısı')):
            hit = rx.search(st)
            if hit:
                errs.append(f'{i}: öğrenci metninde {msg}: "{hit.group(0)}"')
        if phase != 'exam':
            for k, s in [('question', q)] + [(f'steps[{n}]', x) for n, x in enumerate(t.get('steps') or [])]:
                hit = CHOOSE_WORD.search(s or '')
                if hit:
                    errs.append(f'{i}: {k}: "{hit.group(0)}" — sınav dışında yönerge dünya eylemiyle yazılır (gönder, çevir, tak, ver…)')
        if K21 not in outs and MIC.search(st):
            errs.append(f'{i}: ses kaydı/mikrofon yalnız T.K.6.21 görevinde: "{MIC.search(st).group(0)}"')
        if PERSONAL.search(q):
            errs.append(f'{i}: kişisel bilgi/anı istenemez (takma ad; çocuk güvenliği)')
        if re.search(r'MEB sorusu|ÖDSGM|LGS', json.dumps(t, ensure_ascii=False)):
            errs.append(f'{i}: özgün görevde MEB/LGS etiketi')
        if ex:
            if NEG_STEM.search(q):
                warns.append(f'{i}: sınavda olumsuz soru kökü — tek savunulabilir cevabı öğretmen denetlemeli')
            exam_q.append((i, PRIVACY.sub(' ', q)))
    # sınav maddeleri birbirinin kopyası olamaz
    for a in range(len(exam_q)):
        for b in range(a + 1, len(exam_q)):
            if jaccard(exam_q[a][1], exam_q[b][1]) >= 0.8:
                errs.append(f'{exam_q[a][0]}/{exam_q[b][0]}: sınav soruları neredeyse aynı')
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
        ccl = [(t, c) for t in ts for c in circuits_of(t)]
        types_l = [{x.get('type') for x in walk(t.get('interaction'))} for t in ts]
        labty_l = [{(x.get('label'), x.get('type')) for x in walk(t.get('interaction'))} for t in ts]
        blob_l = [json.dumps(t, ensure_ascii=False) for t in ts]
        has_lab = lambda lab, ty: sum(1 for s in labty_l if (lab, ty) in s)
        errc = lambda *codes_: sum(1 for b in blob_l if any(f'"{c}"' in b for c in codes_))
        devk = lambda k: sum(1 for t, c in ccl if any(isinstance(d, dict) and d.get('kind') == k for d in c.get('devices') or []))
        needc = lambda v: sum(1 for t, c in ccl if isinstance(c.get('context'), dict) and c['context'].get('need') == v)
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
        if L in REF_TEXT and REF_TEXT[L] not in (ts[0].get('question') or '').replace('’', "'"):
            errs.append(f'L{L}: seviyenin ilk görevi şu atıf cümlesini içermeli: "{REF_TEXT[L]}"')
        if kind in ('full', 'combined'):
            if len({t.get('material') for t in ts}) < 3:
                errs.append(f'L{L}: 3’ten az farklı metin')
            for c in codes:   # yalnız bu seviyede ya da önce açılmış bileşenler zorunlu
                miss = [f'{c}.{x}' for x in COMPONENTS[c] if COMP_OPEN[f'{c}.{x}'] <= L and f'{c}.{x}' not in comps]
                if miss:
                    errs.append(f'L{L}: seviye {c} bileşenlerini kapsamıyor: {miss}')
        # açılış seviyesinde özellik görünmeli
        intro_have = {'decode': sum(1 for t, c in ccl if c.get('source')),
                      **{k: devk(k) for k in DEVICE_OPEN},
                      'context_choice': sum(1 for s in labty_l if any(lb == 'Bağlam' for lb, _ in s)),
                      'ikisi': needc('ikisi'), 'paragraph': has_lab('Paragraf', 'yazma'),
                      'kayit': sum(1 for ty in types_l if 'kayit' in ty)}
        for f, lv in INTRO.items():
            if lv == L and not intro_have[f]:
                errs.append(f'L{L}: bu seviyede açılan özellik görevlerde yok: {f}')
        # seviye odakları (SPEC §5)
        if L == 1:
            sk = {c['source']['device'].get('kind') for t, c in ccl if isinstance(c.get('source'), dict) and isinstance(c['source'].get('device'), dict)}
            if intro_have['decode'] < 5 or errc('E_LITERAL') < 3 or len(sk) < 3 or 'deyim' not in sk:
                errs.append('L1: ≥5 çözme (örtük → açık) görevi, ≥3 görevde E_LITERAL, ≥3 farklı kaynak unsur (deyim dahil) olmalı')
        if L == 2 and (devk('benzetme') < 4 or errc('E_PARTS') < 2):
            errs.append('L2: ≥4 benzetme kodlaması ve ≥2 görevde E_PARTS olmalı')
        if L == 3 and (devk('kisilestirme') < 2 or devk('konusturma') < 2 or errc('E_HUMAN', 'E_SPEAK') < 2):
            errs.append('L3: ≥2 kişileştirme, ≥2 konuşturma, ≥2 görevde E_HUMAN/E_SPEAK olmalı')
        if L == 4 and (devk('abartma') < 2 or devk('karsitlik') < 2 or errc('E_FACTBEND') < 1 or errc('E_OPPOSE') < 1):
            errs.append('L4: ≥2 abartma, ≥2 karşıtlık, ≥1 E_FACTBEND, ≥1 E_OPPOSE olmalı')
        if L == 5 and (devk('deyim') < 3 or devk('mecaz') < 2 or errc('E_MISUSE') < 2):
            errs.append('L5: ≥3 deyim, ≥2 mecaz, ≥2 görevde E_MISUSE olmalı')
        if L == 6 and (needc('acik') < 2 or needc('ortuk') < 2 or intro_have['context_choice'] < 5 or errc('E_CONTEXT') < 3):
            errs.append('L6: ≥2 açık-gerekli ve ≥2 örtük-uygun bağlam, ≥5 "Bağlam" adımı, ≥3 görevde E_CONTEXT olmalı — "hep örtük" stratejisi işe yaramamalı')
        if L == 8 and (intro_have['paragraph'] < 4 or needc('ikisi') < 4 or errc('E_OVERLOAD') < 2):
            errs.append('L8: ≥4 "Paragraf" yazması, ≥4 karma bağlam, ≥2 görevde E_OVERLOAD olmalı')
        if L == 9 and has_lab('Açık İfade', 'kayit') < 4:
            errs.append('L9: ≥4 görevde sözlü "Açık İfade" (kayit) olmalı')
        if L == 10 and has_lab('Örtük İfade', 'kayit') < 4:
            errs.append('L10: ≥4 görevde sözlü "Örtük İfade" (kayit) olmalı')
        if L in BALANCE_LEVELS:
            ns = {c['context'].get('need') for t, c in ccl if isinstance(c.get('context'), dict)}
            if not {'acik', 'ortuk'} <= ns:
                errs.append(f'L{L}: bağlamlar arasında en az bir açık ve bir örtük ihtiyaç olmalı ({sorted(x for x in ns if x)})')
        if kind == 'case':
            for c in CASE_CODES[L]:
                if c not in got:
                    errs.append(f'L{L}: vaka {c} kodunu içermeli')
            if not any('yazma' in ty for ty in types_l):
                errs.append(f'L{L}: vakada en az bir yazma görevi olmalı')
            if K21 in CASE_CODES[L] and not any('kayit' in ty for ty in types_l):
                errs.append(f'L{L}: vakada en az bir sözlü kayıt olmalı')
            if not ({'acik', 'ortuk'} <= {c['context'].get('need') for t, c in ccl if isinstance(c.get('context'), dict)}):
                errs.append(f'L{L}: vakada hem açık hem örtük ihtiyaçlı bağlam olmalı')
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
            for lab, ty, what in (('Açık İfade', 'yazma', 'yazılı açık ifade'), ('Örtük İfade', 'yazma', 'yazılı örtük ifade'),
                                  ('Paragraf', 'yazma', 'paragraf yazma (s. 116)')):
                if not has_lab(lab, ty):
                    errs.append(f'L{L}: sınavda en az bir {what} ({lab} {ty}) olmalı')
            if 'kayit' not in ty_all:
                errs.append(f'L{L}: sınavda en az bir sözlü kayıt olmalı')
            if len(ty_all) < 4:
                errs.append(f'L{L}: sınavda en az 4 farklı etkileşim türü olmalı ({sorted(ty_all)})')
    check_kese(errs)
    if partial:
        print('UYARI --partial: seviye sayısı/aşama sırası/bileşen, vaka, birleşik, onarım ve sınav kapsamı/açılışlar/'
              'seviye odakları/bağlam dengesi denetlenmedi; bölüm kabulü için --partial olmadan (bütün bölümlerle) çalıştır')
    for w in warns:
        print('UYARI', w)
    for e in errs:
        print('HATA ', e)
    n_cc = sum(1 for t in T if circuits_of(t))
    print(f'{len(M)} metin, {len(T)} görev, {n_cc} devreli görev, {len(errs)} hata, {len(warns)} uyarı')
    return 1 if errs else 0


if __name__ == '__main__':
    sys.stdout.reconfigure(encoding='utf-8')
    sys.exit(main(sys.argv[1:]))
