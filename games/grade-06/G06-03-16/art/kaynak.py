import json,subprocess,sys,urllib.request,urllib.parse,time,os
items=json.loads(subprocess.check_output(['node','-e',"const w={};new Function('window',require('fs').readFileSync('game/content.js','utf8'))(w);process.stdout.write(JSON.stringify(w.KF_CONTENT.ITEMS))"]).decode('utf-8'))
rows={}
def add(w,role,key):
    r=rows.setdefault(w,{'roles':set(),'items':set()}); r['roles'].add(role); r['items'].add(key)
for k,it in items.items():
    if it.get('word'): add(it['word'],'ekranda kelime',k)
    if it.get('root'): add(it['root'],'kök',k)
    if it.get('row'): add(it['row'],'kök',k)
    if it['kind']=='letter': add(it['made'],'kurulan biçim',k)
    for c in it.get('crates') or []:
        if isinstance(c,dict) and len(c['s'])>3:
            add(c['s'],'bilerek bozuk' if k.startswith('bz') and c['ok'] else 'kasa',k)
    if it.get('parts'):
        add(it['parts'][0],'kök',k)
        for i in range(1,len(it['parts'])+1): add(''.join(it['parts'][:i]),'sökme biçimi',k)
    for c in it.get('crates') or []:
        if isinstance(c,dict):
            if it.get('family'): add(c['s'],'aile kasası',k)
            if it['kind'] in ('wish','repair') and c['ok'] is False and c.get('err')!='E_UYUM': add((it.get('root'))+c['s'],'yanlışta anlatılan',k)
    if it.get('tail') and k.startswith('kk'):
        for c in it['crates']: add(c['s'],'kök',k); add(c['s']+it['tail'],'kurulan ya da anlatılan',k)
    if it['kind']=='gate': add(it['made'],'kurulan kelime',k)
    if it.get('made') and ' ' not in it['made'] and ',' not in it['made']: add(it['made'],'kurulan kelime',k)
cache=json.load(open(sys.argv[1],encoding='utf-8'))
for w in list(rows):
    if w not in cache:
        u='https://sozluk.gov.tr/gts?ara='+urllib.parse.quote(w)
        d=json.load(urllib.request.urlopen(urllib.request.Request(u,headers={'User-Agent':'Mozilla/5.0'}),timeout=20))
        cache[w]=[{'madde':e.get('madde'),'lisan':e.get('lisan'),'anlam':[a.get('anlam') for a in (e.get('anlamlarListe') or [])[:3]]} for e in d] if isinstance(d,list) else None
        time.sleep(0.2)
json.dump(cache,open(sys.argv[1],'w',encoding='utf-8'),ensure_ascii=False)
for w,r in sorted(rows.items()):
    print(w,'HEAD' if cache.get(w) else '-',','.join(sorted(r['roles'])))

G={ # kendi sözlerimizle kısa karşılık (TDK maddesindeki ilgili anlam)
'alın':'yüzün kaşla saç arası','at':'binek ve yük hayvanı','atçı':'at yetiştiren','atkı':'boyna sarılan örtü','atlas':'bir ipekli kumaş (harita kitabı anlamı da vardır)','atlı':'atı olan','balkon':'yapının dışa çıkık bölümü','balıklı':'balığı olan','balıksız':'balığı olmayan','boyasız':'boyanmamış','demirli':'içinde demir bulunan','demirsiz':'demiri olmayan','deri':'vücudu kaplayan tabaka','derici':'deri işleyen/satan','evci':'tatil günlerini evinde geçiren yatılı öğrenci ya da er','evli':'evlenmiş; evi olan','evsiz':'evi olmayan','gemi':'su taşıtı','gemici':'gemide çalışan','gözcü':'gözetleyen kimse','gözsüz':'gözü olmayan','gül':'bir çiçek','gülcü':'gül yetiştiren veya satan','kapı':'girilip çıkılan açıklık','kapıcı':'apartman/site görevlisi','kar':'gökten yağan beyaz yağış','karlı':'üstünde kar olan','kardeş':'aynı anne babanın çocuğu','karga':'bir kuş','kavun':'bir meyve','kazan':'büyük pişirme kabı','kitaplı':'kitabı olan','kitapsız':'kitabı olmayan','köpek':'bir hayvan','masaj':'vücudu ovarak yapılan işlem','oyuncu':'oyunda yer alan','paspas':'ayak/yer silme gereci','peynir':'süt ürünü','peynirci':'peynir yapan/satan','sabun':'temizlik maddesi','sepet':'örme kap','su':'içilen sıvı','sucu':'su satan/taşıyan','sucuk':'baharatlı bir yiyecek','sulu':'suyu olan','susam':'küçük tohumlu bitki','susuz':'suyu olmayan','sütlük':'süt koyma kabı','sütsüz':'süt katılmamış','tuzak':'av yakalama düzeni','tuzcu':'tuz satan','yama':'yırtığı kapatan parça','yamacı':'ayakkabı yamayan/onaran','ayakkabılık':'ayakkabı konan yer','çocuk':'küçük yaştaki insan','araba':'tekerlekli taşıt','ayakkabı':'ayağa giyilen','ayakkabıcı':'ayakkabı yapan/satan','ağaç':'gövdesi odunlaşan bitki','ağız':'yüzdeki yeme-konuşma organı','balcı':'bal elde eden/satan','ballı':'içinde bal olan','balık':'suda yaşayan solungaçlı hayvan','balıkçı':'balık tutan/satan','bembeyaz':'çok beyaz','beyaz':'ak rengi','boya':'renk veren madde','boyacı':'boyama işini meslek edinen','boyalı':'boyanmış','boyun':'baş ile gövde arası','burun':'koku alma organı','demir':'bir metal','demirci':'demir eşya yapan/satan','diş':'ağızdaki sert organ','dişçi':'diş hekimi','dolap':'bölmeli eşya','elma':'bir meyve','göz':'görme organı','gözde':'(oyunda kullanılmıyor)','gözlük':'görmeye yardım eden, göze takılan araç','gözlükçü':'gözlük satan/onaran','halı':'yere serilen dokuma','iki':'bir sayı','ikişer':'her birine iki','kapıda':'TDK madde başı; oyunda “kapı+da” çekimli biçimi','kazak':'örme üst giysisi','kitap':'basılı yapraklar bütünü','kitaplık':'kitap konan mobilya','kitapçı':'kitap satan kişi/yer','kitapçık':'küçük kitap','kulak':'işitme organı','kulaklık':'kulağa takılan araç; kulağı koruyan şey','kıpkırmızı':'çok kırmızı','kırmızı':'kan rengi','masa':'ayaklı tabla','masal':'hayale dayanan halk anlatısı','masmavi':'her yanı mavi','mavi':'gökyüzü rengi','oda':'evin bölümü','odun':'yakacak ağaç','oduncu':'odun kesen/satan','oyun':'eğlence etkinliği','paslı':'pas tutmuş','pasta':'tatlı yiyecek','pastacı':'pasta yapan/satan','saat':'zaman ölçen araç','saatçi':'saat yapan/onaran/satan','simit':'susamlı halka çörek','simitçi':'simit yapan/satan','sokak':'yerleşimde yol','süt':'memelilerin besin sıvısı','sütlü':'süt katılmış','sütçü':'süt satan','sütçüler':'sütçü sözünün çoğulu (TDK madde başı var)','sıra':'art arda dizi','temiz':'kirsiz','tertemiz':'çok temiz','top':'yuvarlak oyun aracı','topu':'TDK madde başı; oyunda “top+u”','tuz':'yemeğe tat veren madde','tuzlu':'tuzu olan','tuzluk':'tuz konan kap','tuzsuz':'tuzu olmayan/az','yemyeşil':'çok yeşil','yeşil':'bitki rengi','yolcu':'yolculuğa çıkan','çorap':'ayağa giyilen örgü','çorba':'sulu sıcak yemek','kanat':'uçmayı sağlayan organ','bardak':'içme kabı','defter':'yazı yazılan yapraklar','ev':'içinde yaşanan yapı','kaz':'bir su kuşu','yol':'bir yerden bir yere gidilen geçit','pas':'metaldeki paslanma lekesi','bal':'arının yaptığı tatlı',
}
lines=['# Kaynak: her kelime, kök ve anlam','','Sorgu: TDK Güncel Türkçe Sözlük (https://sozluk.gov.tr/gts?ara=<madde>), 2026-12-31. Anlamlar TDK maddesindeki ilgili anlamın kendi sözlerimizle kısa karşılığıdır (alıntı değildir).',
 'TDK çekimli biçimleri ve ekleri madde başı yapmaz: çekimli biçim satırında kök maddesi dayanaktır; ek görevleri program (DYS.DO.6.2, 6.3, 6.6) ve okul dil bilgisine dayanır, ayrı TDK maddesi yoktur. Öğretmen incelemesi yapılmadı.','',
 '## Kelimeler ve kökler','','| Biçim | Oyundaki yeri | Dayanak ve anlam |','|---|---|---|']
roots={}
for k,it in items.items():
    base=it.get('root') or it.get('row')
    for f in [it.get('word'),it.get('made'),*[c['s'] for c in (it.get('crates') or []) if isinstance(c,dict)]]:
        if f and base and f.startswith(base[:-1]): roots.setdefault(f,base)
FIX={'alnı':'alın','ağzı':'ağız','burnu':'burun','boynu':'boyun','bardaklar':'bardak','defterler':'defter','evde':'ev','evler':'ev','kazdan':'kaz','kazlar':'kaz','yolda':'yol','yoldan':'yol','yollar':'yol','kitabı':'kitap','ağacı':'ağaç','kanadı':'kanat','çorabı':'çorap','masada':'masa','masalar':'masa','paslar':'pas','gözden':'göz','gözler':'göz','kitaplar':'kitap','halılar':'halı','halının':'halı','dişler':'diş','tuzdan':'tuz','sütler':'süt','sütten':'süt','balıklar':'balık','simitte':'simit','simitçiler':'simit','arabaya':'araba','odası':'oda','oyunu':'oyun','dolapta':'dolap','sokaklar':'sokak','sokaktan':'sokak','boyacılar':'boya','gözlükçüler':'göz','kitaplıklar':'kitap','kitapçılar':'kitap','tuzluklar':'tuz','tuzlukta':'tuz','oduncular':'odun'}
def stem(w):
    if w in FIX: return FIX[w]
    if w in roots: return roots[w]
    c=[h for h in G if len(h)>1 and w.startswith(h[:-1])]
    return max(c,key=len) if c else None
missing=[]
for w,r in sorted(rows.items()):
    role=', '.join(sorted(r['roles']))
    if 'bilerek bozuk' in role: note='Bilerek yanlış kurulmuş biçim (ünlü uyumu bozuk); sözlükte yoktur.'
    elif cache.get(w) and w in G: note=f'TDK madde “{w}”: {G[w]}.'
    else:
        s=stem(w)
        if not s: missing.append(w); s='?'
        note=f'Çekimli/ekli biçim; kök TDK madde “{s}”: {G.get(s,"?")}.'
    lines.append(f'| {w} | {role} | {note} |')
lines+=['','## Ekler (oyunda yalnız görevleriyle; ezber yok)','','| Ek | Görev | Örnek (yukarıdaki satırlar) |','|---|---|---|',
'| -lik/-lık/-luk/-lük | yapım: eşya, kap, araç adı | kitaplık, kulaklık, tuzluk, gözlük |','| -ci/-cı/-cu/-çi/-çı/-çü | yapım: meslek/kişi adı | dişçi, boyacı, oduncu, sütçü |','| -siz/-suz | yapım: yokluk | tuzsuz |','| -li/-lü | yapım: bulunma | sütlü, ballı, tuzlu |','| -çık | yapım: küçültme | kitapçık |','| -lar/-ler | çekim: çokluk | kitaplar, gözler |','| -de/-da/-te/-ta | çekim: bulunma | evde, dolapta, simitte |','| -den/-dan/-tan | çekim: ayrılma | yoldan, sokaktan |','| -ı/-i/-u/-ü, -a/-e, -ın, -m | çekim: belirtme, yönelme, ilgi, iyelik | kitabı, arabaya, halının, gözüm |','| -er/-şer | üleştirme (ikişer) | ikişer |',
'','## Pekiştirme (m p r s), kaynaştırma (y ş s n), ses olayları','','Kural: DYS.DO.6.6 / KY.6.2 (program s.199). Pekiştirmeli biçimlerin her biri yukarıda TDK madde başıdır (masmavi, kıpkırmızı, bembeyaz, tertemiz, yemyeşil).']
open('design/KAYNAK.md','w',encoding='utf-8').write('\n'.join(lines)+'\n')
print('eksik',missing, [w for w in rows if cache.get(w) and w not in G])
