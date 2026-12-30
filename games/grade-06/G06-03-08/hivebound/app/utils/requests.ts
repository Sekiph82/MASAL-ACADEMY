import type { KeepsakeId } from './keepsakes'
import { hash2 } from './noise'
import type { Amounts, BuildingId } from './resources'
import type { SpeciesId } from './species'
import type { PoiId } from './world'

/*
 * The Queen's requests: a hand-written 180-request story across the existing Hivebound
 * gathering, production, friendship, exploration and colony loops, then endless small wishes.
 */

export type Goal =
  /** Fly this much home yourself (counted as you unload, not taken from the store). */
  | { kind: 'bring', amounts: Amounts }
  /** Hand this much over from the store. */
  | { kind: 'deliver', amounts: Amounts }
  | { kind: 'build', building: BuildingId }
  | { kind: 'friends', count: number }
  /** Have this many helpers of one species. */
  | { kind: 'species', species: SpeciesId, count: number }
  | { kind: 'visit', poi: PoiId }

export interface Reward {
  /** Extra room in the store for every resource. */
  storage?: number
  /** Resources handed over. */
  gift?: Amounts
  keepsake?: KeepsakeId
}

export interface RequestDef {
  id: string
  title: string
  /** What the Queen says when asking. */
  ask: string
  goals: Goal[]
  reward: Reward
  /** Her thank-you, kept as a journal entry. */
  thanks: string
  /** Marked on the map when the request starts: a place, or the nearest golden pollen. */
  reveal?: PoiId | 'golden'
  /** Request the learner's own alternative plan and reason before handing in. */
  askForPlan?: boolean
}

export const CHAPTER_ONE: RequestDef[] = [
  {
    id: 'sweet-start',
    title: 'İlk bal damlaları',
    ask: 'Kovanın balı azaldı; altı damla nektara ihtiyacımız var. Yakında nektarı az olan birkaç çiçeklik, biraz ötede ise tek başına altı damladan fazlası olan ayçiçeği var. Seç: kısa uçuşlarla iki çiçeklikten topla ya da daha uzağa gidip ayçiçeğinden topla. Seçtiğin yolu dene, nektarı kovana getir; sonra Arı Günlüğü’ndeki seçeneklerde oyun kanıtını ve karar gerekçeni işaretle.',
    goals: [{ kind: 'bring', amounts: { nectar: 6 } }],
    reward: { gift: { honey: 2 } },
    askForPlan: true,
    reveal: 'sunflower',
    thanks: 'Nektarı kovana ulaştırdın. Bal Presi onu bala dönüştürmeye başladı; ilk adımın için sana iki kavanoz bal.',
  },
  {
    id: 'first-honey',
    title: 'İlk bal kavanozlarımız',
    ask: 'Bal Presi nektarı bala çeviriyor. Üretimin sürmesi için presi besle ve bana üç kavanoz bal getir.',
    goals: [{ kind: 'deliver', amounts: { honey: 3 } }],
    reward: { storage: 10 },
    thanks: 'Kendi presimizde üretilen mis gibi bal! Depoyu büyüttüm; artık daha çok ürün sığar.',
  },
  {
    id: 'first-friend',
    title: 'Kovana yeni bir dost',
    ask: 'Kovanda birden fazla arıya yer var. Dışarıda çekingen yabani arılar dolaşıyor. Haritada Komşu Arıların Biraz Dağınık Yuvası’nı işaretledim; biriyle arkadaşlık dansı yapıp onu eve getir.',
    goals: [{ kind: 'friends', count: 1 }],
    reward: { gift: { wax: 3 } },
    thanks: 'Yeni bir dost! Koloni bölümünde ona bir iş verebilirsin. İnşaat için biraz balmumu da benden.',
    reveal: 'nest',
  },
  {
    id: 'bee-bread',
    title: 'Herkese arı ekmeği',
    ask: 'Bir Arı Ekmeği Fırını kurup bana iki somun pişir. Polen çiçekliklerde, su göletlerde.',
    goals: [{ kind: 'build', building: 'kitchen' }, { kind: 'deliver', amounts: { beebread: 2 } }],
    reward: { storage: 10 },
    thanks: 'Mis gibi, sıcacık arı ekmeği! Kovanın her yanı güzel koktu. Depoyu yine biraz büyüttüm.',
  },
  {
    id: 'wax-walls',
    title: 'Duvarlara balmumu',
    ask: 'Balmumu Atölyesi ağaç reçinesiyle balı balmumuna dönüştürür. Bir atölye kurup bana dört balmumu getir. Balını saklamak istediğinde atölyeyi kendi panelinden duraklatabilirsin.',
    goals: [{ kind: 'build', building: 'waxworks' }, { kind: 'deliver', amounts: { wax: 4 } }],
    reward: { gift: { honey: 4, wax: 2 } },
    thanks: 'Çakıl taşı gibi pürüzsüz balmumu! Eski petek gözlerini açmak için birazını sakla; bu bal da senin.',
  },
  {
    id: 'room-to-grow',
    title: 'Büyümek için yer aç',
    ask: 'Dostlarımızın uyuyacak bir yere ihtiyacı var. Dört rahat yataklı bir Arı Yatakhanesi kur.',
    goals: [{ kind: 'build', building: 'room' }],
    reward: { storage: 10 },
    thanks: 'Ne rahat yataklar! Artık yeni dostlara yer var; depoyu da genişlettim.',
  },
  {
    id: 'more-friends',
    title: 'Kovanda şenlik var',
    ask: 'Üç yeni dostla kovan tam bir yuvaya dönüşür. Karahindiba tepelerinde, göletlerde ve ormanda başka arılar var.',
    goals: [{ kind: 'friends', count: 3 }],
    reward: { gift: { beebread: 3, honey: 3 } },
    thanks: 'Şu neşeli vızıltıyı duydun mu? Hepimizden sana küçük bir ikram.',
  },
  {
    id: 'golden',
    title: 'Işıldayan altın polen',
    ask: 'Uzaklardaki bazı çiçeklerde altın polen ışıldıyor; onu yalnızca sen taşıyabilirsin. Haritada bir tanesini işaretledim. Bana bir tanecik getir.',
    goals: [{ kind: 'deliver', amounts: { golden: 1 } }],
    reward: { keepsake: 'ribbon' },
    thanks: 'Altın polen! Ben minicik bir arıyken görmüştüm. Bu kurdele de sana; teşekkürümün fiyongu olsun.',
    reveal: 'golden',
  },
  {
    id: 'old-stories',
    title: 'Eski petek, eski hikâye',
    ask: 'Büyükannem ormanın ötesindeki kocaman, eski bir petekten söz ederdi. Nerede olabileceğini haritada işaretledim. Gidip bakar mısın?',
    goals: [{ kind: 'visit', poi: 'honeycomb' }],
    reward: { storage: 10 },
    thanks: 'Bizimkinden daha büyük petek gözleri, öyle mi? Demek arılar bir zamanlar çayırın ötesinde de yaşamış. Ne harika!',
    reveal: 'honeycomb',
  },
  {
    id: 'feast',
    title: 'Kovanda büyük şölen',
    ask: 'Yaptığın her şeyi kutlayalım! Kovan şöleni için on iki bal, dört arı ekmeği ve üç altın polen getir.',
    goals: [{ kind: 'deliver', amounts: { honey: 12, beebread: 4, golden: 3 } }],
    reward: { storage: 20, gift: { wax: 6 } },
    thanks: 'Ne şölendi ama! Lambalar sönene kadar dans ettik. Bir de dinle: çayırın ucundaki sis inceliyor. Ötesinde bizi bekleyen bir şey var, küçük kâşif.',
  },
]

/** Chapter two: past the mist. Unlocked by the feast, which lifts the mist ring. */
export const CHAPTER_TWO: RequestDef[] = [
  {
    id: 'past-the-mist',
    title: 'Sisin ötesinde',
    ask: 'Sis aradan uçabileceğimiz kadar inceldi! Eski hikâyelerde öte taraftaki lavantaların içinde minik bir evden söz ediliyor. Nerede olabileceğini işaretledim.',
    goals: [{ kind: 'visit', poi: 'cottage' }],
    reward: { storage: 10 },
    thanks: '“Arılar, hoş geldiniz!” yazan bir ev mi? Demek bu topraklar da bir zamanlar bizimmiş. Bekleniyor olmak ne güzel.',
    reveal: 'cottage',
  },
  {
    id: 'lavender-friend',
    title: 'Morlar içinden bir dost',
    ask: 'Ötedeki mor tepelerde Lavanta Arıları vızıldıyor. Biriyle dans edip onu eve getirir misin?',
    goals: [{ kind: 'species', species: 'lavender', count: 1 }],
    reward: { gift: { honey: 5, beebread: 2 } },
    thanks: 'Ne sakin, mis kokulu bir dost! Yatakhaneye huzur geldi bile.',
  },
  {
    id: 'amber-resin',
    title: 'Kehribar korusunun reçinesi',
    ask: 'Kehribar Korusu’nda en güzel reçine ağaçlardan damlıyor. On birim reçineyi kovana taşı; Balmumu Atölyesi üretime koyulsun.',
    goals: [{ kind: 'bring', amounts: { resin: 10 } }],
    reward: { gift: { wax: 5 } },
    thanks: 'Minik güneşler gibi ışıldıyor! Bu reçineyle yaptığımız balmumu en iyisi olacak.',
  },
  {
    id: 'hollow-oak',
    title: 'İçi vızıldayan koca meşe',
    ask: 'Kehribar Korusu’nun derinliklerinde, içine koca bir kovanın sığacağı kadar büyük bir ağaç var. Haritada işaretledim. Gidip bakar mısın?',
    goals: [{ kind: 'visit', poi: 'hollowoak' }],
    reward: { storage: 10 },
    thanks: 'Kendi kendine vızıldayan, ağaç içindeki bir kovan mı? Demek burada hiç yalnız değilmişiz.',
    reveal: 'hollowoak',
  },
  {
    id: 'moonwell',
    title: 'Ay kuyusunun dileği',
    ask: 'Ay Kuyusu’nda aydan bir parça saklı derler. Orayı ziyaret et; bir dilek tutmam için üç altın polen getir.',
    goals: [{ kind: 'visit', poi: 'moonwell' }, { kind: 'deliver', amounts: { golden: 3 } }],
    reward: { storage: 10, gift: { honey: 6 } },
    thanks: 'Dileğimi tuttum. Ne dilediğimi söyleyemem ama bence sen de seveceksin.',
    reveal: 'moonwell',
  },
  {
    id: 'big-family',
    title: 'Kocaman bir arı ailesi',
    ask: 'Bizim kovan, yabani arılar, meşedeki eski kovan… Herkesi bir araya getirelim: sekiz yardımcı arı, yirmi bal ve on balmumuyla bir şölen!',
    goals: [{ kind: 'friends', count: 8 }, { kind: 'deliver', amounts: { honey: 20, wax: 10 } }],
    reward: { storage: 20, keepsake: 'starpin' },
    thanks: 'Şu kalabalık aileye bak! Yüz yazdır hiçbir arının uçmadığı kadar uzağa gittin. Bu yıldız senin, küçük kâşif. Küçük isteklerimiz de canın ne zaman isterse sürecek.',
  },
]

/** Chapter three: the hive and its neighbours work together across the known island. */
export const CHAPTER_THREE: RequestDef[] = [
  {
    id: 'three-arrows',
    title: 'Üç okun gösterdiği yer',
    ask: 'Sağa Sola Şaşıran Direk yine kafaları karıştırmış. Önce direğin yanına uğra, sonra kovanın kahvaltısı için altı damla nektar getir.',
    goals: [{ kind: 'visit', poi: 'signpost' }, { kind: 'bring', amounts: { nectar: 6 } }],
    reward: { gift: { honey: 3 } },
    thanks: 'Direğin okları hâlâ anlaşamıyor ama kahvaltı hazır. Bir sonraki harita işaretini birlikte çözeriz.',
    reveal: 'signpost',
  },
  {
    id: 'pond-symphony',
    title: 'Nilüfer göletinde konser',
    ask: 'Kurbağa Korosu prova yapacakmış; nilüferlerin arasında su kalmamış. Gölete uğra ve sekiz birim temiz suyu kovana taşı.',
    goals: [{ kind: 'visit', poi: 'pond' }, { kind: 'bring', amounts: { water: 8 } }],
    reward: { gift: { beebread: 2 } },
    thanks: 'Kurbağalar suyu görünce en gür sesleriyle şarkıya başladı. Kovanın korosu da arı ekmeğiyle güçlenecek.',
    reveal: 'pond',
  },
  {
    id: 'parachute-seeds',
    title: 'Paraşütlü tohumların dönüşü',
    ask: 'Tohum Tepesi’nden uçuşan paraşütler çiçeklere ulaşsın diye yol açmamız gerek. Tepeyi ziyaret et ve altı birim polen getir.',
    goals: [{ kind: 'visit', poi: 'dandelion' }, { kind: 'bring', amounts: { pollen: 6 } }],
    reward: { gift: { wax: 2 } },
    thanks: 'Tohumlar rüzgârı yakaladı, polen de depoya ulaştı. Bahar için küçük bir balmumu payı ayırdım.',
    reveal: 'dandelion',
  },
  {
    id: 'humming-stump',
    title: 'Mırıldayan kütüğe sıcak yuva',
    ask: 'İçinde minik biri yaşayan kütüğün kapısı gıcırdıyor. Kütüğü bul, sonra onarım için altı birim reçineyi kovana getir.',
    goals: [{ kind: 'visit', poi: 'stump' }, { kind: 'bring', amounts: { resin: 6 } }],
    reward: { gift: { honey: 3, wax: 2 } },
    thanks: 'Kütüğün kapısı artık sessizce açılıyor. İçeriden gelen mırıltı daha da neşeli.',
    reveal: 'stump',
  },
  {
    id: 'pantry-petals',
    title: 'Kiler peteğinde yer aç',
    ask: 'Kuruttuğumuz çiçeklerin poleni için yeni bir göz lazım. Bir Kiler Peteği kur ve altı birim poleni depoya teslim et.',
    goals: [{ kind: 'build', building: 'larder' }, { kind: 'deliver', amounts: { pollen: 6 } }],
    reward: { storage: 10 },
    thanks: 'Yeni petek gözü çiçek kokusuyla doldu. Depoya biraz daha yer ekledim.',
  },
  {
    id: 'night-lanterns',
    title: 'Gece uçuşuna ışık',
    ask: 'Ay Arısı yalnızca gece uçar ve yolu yıldızlardan bulur. Bir Ay Arısı dost edin; gece uçuşu için altı damla nektar da hazırla.',
    goals: [{ kind: 'species', species: 'moon', count: 1 }, { kind: 'bring', amounts: { nectar: 6 } }],
    reward: { gift: { honey: 4 } },
    thanks: 'Ay Arısı yıldızların arasından yolunu buldu. Nektar da sabaha dek dinlenecek.',
  },
  {
    id: 'mason-polish',
    title: 'Duvarcı Arı’nın polen taşları',
    ask: 'Duvarcı Arı poleni yuvarlayıp küçük yapı taşları yapıyor. Bir Duvarcı Arı’yı koloniye kat ve altı birim poleni kovana getir.',
    goals: [{ kind: 'species', species: 'mason', count: 1 }, { kind: 'bring', amounts: { pollen: 6 } }],
    reward: { gift: { wax: 3 } },
    thanks: 'Yuvarlak polen taşları hazır. Duvarcı Arı onları güvenli bir yerde saklıyor.',
  },
  {
    id: 'dew-keepers',
    title: 'Çiy damlalarının bekçisi',
    ask: 'Çiy Arısı göletlerin suyunu tanır. Bir Çiy Arısı dost edin ve fırın için altı birim su taşı.',
    goals: [{ kind: 'species', species: 'dew', count: 1 }, { kind: 'bring', amounts: { water: 6 } }],
    reward: { gift: { beebread: 2 } },
    thanks: 'Çiy Arısı suyu taze tuttu; fırın da yeniden çalışabilir.',
  },
  {
    id: 'carpenter-resin',
    title: 'Marangoz Arı’nın reçine çantası',
    ask: 'Marangoz Arı ormanın dallarını tanıyor. Bir Marangoz Arı dost edin, atölyenin kullanması için sekiz birim reçineyi eve getir.',
    goals: [{ kind: 'species', species: 'carpenter', count: 1 }, { kind: 'bring', amounts: { resin: 8 } }],
    reward: { gift: { wax: 3, honey: 2 } },
    thanks: 'Reçine çantası doldu, atölye de üretime devam edebilir.',
  },
  {
    id: 'fresh-water-line',
    title: 'Göletten fırına su yolu',
    ask: 'Fırınla gölet arasındaki su sırası uzadı. Sekiz birim suyu bizzat kovana taşı ve iki somun arı ekmeği teslim et.',
    goals: [{ kind: 'bring', amounts: { water: 8 } }, { kind: 'deliver', amounts: { beebread: 2 } }],
    reward: { gift: { honey: 3 } },
    thanks: 'Su taşındı, fırın da sıcak somunları çıkardı. Sıra artık daha kısa.',
  },
  {
    id: 'flower-board',
    title: 'Çiçeklik panosu',
    ask: 'Kovanın girişine çiçeklikleri gösteren bir pano hazırlıyoruz. Yedi poleni kovana getir ve panoyu cilalamak için üç balmumu teslim et.',
    goals: [{ kind: 'bring', amounts: { pollen: 7 } }, { kind: 'deliver', amounts: { wax: 3 } }],
    reward: { gift: { beebread: 2 } },
    thanks: 'Pano renkli polen izleriyle doldu. Artık hangi çiçekliğe gideceğimizi konuşabiliriz.',
  },
  {
    id: 'hollowoak-shelter',
    title: 'Koca meşede yağmur molası',
    ask: 'Koca meşenin içi yağmurdan kaçan arılara sığınak olmuş. Meşeye uğra, on reçineyi eve getir ve üç bal kavanozu teslim et.',
    goals: [{ kind: 'visit', poi: 'hollowoak' }, { kind: 'bring', amounts: { resin: 10 } }, { kind: 'deliver', amounts: { honey: 3 } }],
    reward: { gift: { beebread: 3 } },
    thanks: 'Meşedeki sığınak kuru kaldı. Bal da yağmur sonrası yolculuğa enerji verecek.',
    reveal: 'hollowoak',
  },
  {
    id: 'moonwell-refill',
    title: 'Ay kuyusunun serin suyu',
    ask: 'Ay Kuyusu’nun çevresindeki küçük kaplar boşalmış. Kuyuya uğra ve on iki birim suyu kovana taşı.',
    goals: [{ kind: 'visit', poi: 'moonwell' }, { kind: 'bring', amounts: { water: 12 } }],
    reward: { gift: { honey: 4, wax: 2 } },
    thanks: 'Kaplar yeniden doldu. Ay ışığı suyun üstünde daha parlak görünüyor.',
    reveal: 'moonwell',
  },
  {
    id: 'helping-hands',
    title: 'Yardım sırası',
    ask: 'Dostlarımız aynı anda iki işi yetiştiremiyor. On yardımcı arıyı koloniye kat ve herkese yetecek dört somun arı ekmeği teslim et.',
    goals: [{ kind: 'friends', count: 10 }, { kind: 'deliver', amounts: { beebread: 4 } }],
    reward: { gift: { wax: 3 } },
    thanks: 'İşler artık sırayla ilerliyor. Hiçbir arı tek başına her şeye yetişmek zorunda değil.',
  },
  {
    id: 'seed-trail',
    title: 'Tohumların bıraktığı iz',
    ask: 'Tohum Tepesi’nden esen rüzgâr, çayıra sarı bir iz çizmiş. Tepeye tekrar uğra; poleni ve suyu kovana taşıyıp fırına teslim et.',
    goals: [{ kind: 'visit', poi: 'dandelion' }, { kind: 'bring', amounts: { pollen: 5, water: 4 } }, { kind: 'deliver', amounts: { beebread: 3 } }],
    reward: { gift: { honey: 3 } },
    thanks: 'Tohum izi kaybolmadı; fırın da yeni malzemeleri kullandı.',
    reveal: 'dandelion',
  },
  {
    id: 'wax-window',
    title: 'Balmumu penceresi',
    ask: 'Yatakhanede karanlık bir köşe var. Biraz reçineyi eve taşı ve pencerenin çerçevesi için yedi balmumu teslim et.',
    goals: [{ kind: 'bring', amounts: { resin: 6 } }, { kind: 'deliver', amounts: { wax: 7 } }],
    reward: { gift: { honey: 4 } },
    thanks: 'Balmumu çerçevesinden gün ışığı süzülüyor. Oda artık daha aydınlık.',
  },
  {
    id: 'pond-picnic',
    title: 'Gölet kıyısında piknik',
    ask: 'Gölet kıyısında çalışan arılar için piknik hazırlayalım. Sekiz suyu eve getir ve sofraya beş bal ile üç somun arı ekmeği teslim et.',
    goals: [{ kind: 'bring', amounts: { water: 8 } }, { kind: 'deliver', amounts: { honey: 5, beebread: 3 } }],
    reward: { gift: { wax: 2 } },
    thanks: 'Kurbağalar da pikniğe katıldı; şarkıları tatlıya karıştı.',
    reveal: 'pond',
  },
  {
    id: 'hive-library',
    title: 'Kovanın hikâye rafı',
    ask: 'Büyükannemin hikâyeleri için petek parçalarından bir raf yapıyoruz. Eski peteğe uğra, sekiz balmumu ve dört bal teslim et.',
    goals: [{ kind: 'visit', poi: 'honeycomb' }, { kind: 'deliver', amounts: { wax: 8, honey: 4 } }],
    reward: { storage: 10 },
    thanks: 'Hikâyeler artık kuru ve güvenli bir rafta duruyor. Her akşam birini okuyacağız.',
    reveal: 'honeycomb',
  },
  {
    id: 'mist-message',
    title: 'Sis ötesinden gelen mektup',
    ask: 'Mor çatılı evden teşekkür mektubu geldi. Eve bir arı ekmeği sepeti yolla; bunun için dört somun teslim et ve nektarı da kovanına taşı.',
    goals: [{ kind: 'deliver', amounts: { beebread: 4 } }, { kind: 'bring', amounts: { nectar: 7 } }],
    reward: { gift: { honey: 4 } },
    thanks: 'Mektuba yanıtımız yola çıktı. Kovanın presi de yeni nektarla çalışacak.',
    reveal: 'cottage',
  },
  {
    id: 'ember-candle',
    title: 'Kıvılcım Arısı’nın ışığı',
    ask: 'Kıvılcım Arısı korudaki karanlık yolu aydınlatabilir. Bir Kıvılcım Arısı dost edin ve fener gövdesi için altı balmumu teslim et.',
    goals: [{ kind: 'species', species: 'ember', count: 1 }, { kind: 'deliver', amounts: { wax: 6 } }],
    reward: { gift: { honey: 3 } },
    thanks: 'Fener yanınca koru yolu belli oldu. Kıvılcım Arısı da ışığıyla gurur duyuyor.',
    reveal: 'hollowoak',
  },
  {
    id: 'lavender-roof',
    title: 'Lavanta çatısının onarımı',
    ask: 'Minik kovan evinin çatısından birkaç çiçek düşmüş. Eve bir uğra, çatıyı onarmak için dokuz balmumu ve beş bal teslim et.',
    goals: [{ kind: 'visit', poi: 'cottage' }, { kind: 'deliver', amounts: { wax: 9, honey: 5 } }],
    reward: { gift: { beebread: 3 } },
    thanks: 'Lavanta çatısı yeniden sağlam. Evdeki paspas da yerinde kaldı.',
    reveal: 'cottage',
  },
  {
    id: 'woodland-workshop',
    title: 'Orman atölyesine malzeme',
    ask: 'Orman atölyesi reçineyi balmumuna çevirecek. Sekiz reçineyi eve taşı ve üretimden çıkan balmumundan altı birim teslim et.',
    goals: [{ kind: 'bring', amounts: { resin: 8 } }, { kind: 'deliver', amounts: { wax: 6 } }],
    reward: { gift: { beebread: 2 } },
    thanks: 'Reçine atölyeye gitti, balmumu da duvar ustalarına ulaştı.',
  },
  {
    id: 'stump-secrets',
    title: 'Kütüğün küçük sırrı',
    ask: 'Kütüğün içindeki misafir, eski petek gözlerini merak ediyor. Önce kütüğe uğra, sonra eski petek parçalarına bak ve dört balmumu teslim et.',
    goals: [{ kind: 'visit', poi: 'stump' }, { kind: 'visit', poi: 'honeycomb' }, { kind: 'deliver', amounts: { wax: 4 } }],
    reward: { gift: { honey: 4 } },
    thanks: 'İki eski yerin hikâyesi birbirine bağlandı. Kütükteki misafir artık yalnız değil.',
    reveal: 'stump',
  },
  {
    id: 'moon-and-mason',
    title: 'Ay ışığında petek taşı',
    ask: 'Duvarcı Arı ay ışığında çalışmak istiyor. Bir Duvarcı Arı dost edin ve Ay Kuyusu’na uğrayıp altı suyu kovana getir.',
    goals: [{ kind: 'species', species: 'mason', count: 2 }, { kind: 'visit', poi: 'moonwell' }, { kind: 'bring', amounts: { water: 6 } }],
    reward: { gift: { wax: 3 } },
    thanks: 'Duvarcı Arı suyu kalıba döktü; ay ışığı da çalışma yerini aydınlattı.',
    reveal: 'moonwell',
  },
  {
    id: 'three-habitats',
    title: 'Üç yaşam alanına selam',
    ask: 'Önce Arı Günlüğü’nde araştırma sorusu seç. Sonra çayır, gölet ve ormanda Bombus, Çiy Arısı ve Marangoz Arısı’nı bulup nerede karşılaştığını gözlemle ve üçünü kovana davet et. Ardından altı bal ile dört arı ekmeği teslim et.',
    goals: [
      { kind: 'species', species: 'bumble', count: 1 },
      { kind: 'species', species: 'dew', count: 1 },
      { kind: 'species', species: 'carpenter', count: 1 },
      { kind: 'deliver', amounts: { honey: 6, beebread: 4 } },
    ],
    reward: { gift: { wax: 3 } },
    thanks: 'Çayır, gölet ve ormandan gelen üç oyun dostu birbirlerine yeni uçuş yolları anlattı.',
  },
  {
    id: 'amber-and-nectar',
    title: 'Kehribar korusu ve çayır',
    ask: 'Atölye reçine bekliyor, pres de nektar. Sekiz reçineyi ve altı nektarı eve taşı; üretim için dört bal teslim et.',
    goals: [{ kind: 'bring', amounts: { resin: 8, nectar: 6 } }, { kind: 'deliver', amounts: { honey: 4 } }],
    reward: { gift: { wax: 4 } },
    thanks: 'İki üretim yeri de malzeme aldı. Kovanın işleri yeniden akıyor.',
  },
  {
    id: 'pond-to-cottage',
    title: 'Göletten mor eve hediye',
    ask: 'Mor çatılı evde su kabı ve çiçek sepeti boş. Eve uğra; altı su ve altı nektarı kovana taşı, sonra iki somun arı ekmeği teslim et.',
    goals: [{ kind: 'visit', poi: 'cottage' }, { kind: 'bring', amounts: { water: 6, nectar: 6 } }, { kind: 'deliver', amounts: { beebread: 2 } }],
    reward: { gift: { honey: 4 } },
    thanks: 'Hediye sepeti tamamlandı. Mor evin kapısında yeni bir teşekkür notu var.',
    reveal: 'cottage',
  },
  {
    id: 'larder-for-pollen',
    title: 'Polen için ikinci raf',
    ask: 'Çiçek mevsimi uzadı; polen kavanozları çoğaldı. Bir Kiler Peteği kur ve sekiz poleni kovana getir.',
    goals: [{ kind: 'build', building: 'larder' }, { kind: 'bring', amounts: { pollen: 8 } }],
    reward: { storage: 10 },
    thanks: 'Yeni göz polenleri kuru tuttu. Mevsim boyunca yetecek yerimiz var.',
  },
  {
    id: 'water-for-wax',
    title: 'Atölyeye serin mola',
    ask: 'Balmumu Atölyesi uzun süredir çalışıyor. Ustalar için yedi su ve üç arı ekmeği getir; iş bitince sekiz balmumu teslim et.',
    goals: [{ kind: 'bring', amounts: { water: 7 } }, { kind: 'deliver', amounts: { beebread: 3, wax: 8 } }],
    reward: { gift: { honey: 4 } },
    thanks: 'Ustalar dinlendi, son balmumu da tam vaktinde çıktı.',
  },
  {
    id: 'moon-bee-journey',
    title: 'Ay Arısı’nın uzun rotası',
    ask: 'Ay Arısı uzak çiçeklerden nektar getirecek. İkinci bir Ay Arısı dost edin; dönüşte sekiz nektarı eve taşı.',
    goals: [{ kind: 'species', species: 'moon', count: 2 }, { kind: 'bring', amounts: { nectar: 8 } }],
    reward: { gift: { honey: 5, wax: 2 } },
    thanks: 'İki Ay Arısı aynı yıldız çizgisini izledi. Nektar güvenle eve geldi.',
  },
  {
    id: 'honeycomb-garden',
    title: 'Eski peteğin yanındaki bahçe',
    ask: 'Eski petek parçalarının çevresinde küçük bir bahçe büyümüş. Oraya uğra, altı polen ve altı nektarı kovana getir.',
    goals: [{ kind: 'visit', poi: 'honeycomb' }, { kind: 'bring', amounts: { pollen: 6, nectar: 6 } }],
    reward: { gift: { beebread: 3 } },
    thanks: 'Eski petek şimdi çiçeklerle çevrili. Bahçenin ürünleri fırına gitti.',
    reveal: 'honeycomb',
  },
  {
    id: 'carpenter-and-ember',
    title: 'İki reçine ustası',
    ask: 'Marangoz Arı ile Kıvılcım Arısı reçineyi birlikte işleyecek. Bir Kıvılcım Arısı dost edin, dokuz reçineyi eve taşı ve altı balmumu teslim et.',
    goals: [{ kind: 'species', species: 'ember', count: 2 }, { kind: 'bring', amounts: { resin: 9 } }, { kind: 'deliver', amounts: { wax: 6 } }],
    reward: { gift: { honey: 5 } },
    thanks: 'İki usta aynı kalıbı kullandı. Balmumu parçaları birbirine tam uydu.',
  },
  {
    id: 'three-sources',
    title: 'Üç kaynaktan tek sefer',
    ask: 'Fırın ve atölye aynı gün malzeme istedi. Sekiz polen, altı su ve altı reçineyi kovana taşı; çıkan ürünlerden dört arı ekmeği teslim et.',
    goals: [{ kind: 'bring', amounts: { pollen: 8, water: 6, resin: 6 } }, { kind: 'deliver', amounts: { beebread: 4 } }],
    reward: { gift: { honey: 5 } },
    thanks: 'Üç kaynak aynı uçuş gününde eve ulaştı. Kovanın üretimi durmadı.',
  },
  {
    id: 'stargazer-pond',
    title: 'Gölette yıldız sayımı',
    ask: 'Ay Kuyusu’ndaki yıldız yansımalarını gölet kurbağaları da görmek istiyor. İki yeri ziyaret et ve sekiz suyu kovana getir.',
    goals: [{ kind: 'visit', poi: 'moonwell' }, { kind: 'visit', poi: 'pond' }, { kind: 'bring', amounts: { water: 8 } }],
    reward: { gift: { wax: 3, honey: 3 } },
    thanks: 'Göletin suyu durulunca yıldızlar daha net göründü. Kurbağalar bu gece uyumayacak.',
    reveal: 'moonwell',
  },
  {
    id: 'old-hive-repair',
    title: 'Eski kovanı onarma günü',
    ask: 'Koca meşedeki eski kovanın bir köşesi dökülmüş. Meşeye uğra, yedi reçineyi eve getir ve dokuz balmumu teslim et.',
    goals: [{ kind: 'visit', poi: 'hollowoak' }, { kind: 'bring', amounts: { resin: 7 } }, { kind: 'deliver', amounts: { wax: 9 } }],
    reward: { gift: { beebread: 4 } },
    thanks: 'Eski kovan artık yağmur almıyor. İki kovan arasındaki dostluk da sağlamlaştı.',
    reveal: 'hollowoak',
  },
  {
    id: 'lavender-and-dew',
    title: 'Mor tepelerde sabah çiyi',
    ask: 'Lavanta Arısı sabah çiçeklerini sulamak istiyor. İkinci bir Çiy Arısı dost edin ve altı suyu kovana taşı.',
    goals: [{ kind: 'species', species: 'dew', count: 2 }, { kind: 'bring', amounts: { water: 6 } }],
    reward: { gift: { honey: 4, beebread: 2 } },
    thanks: 'Çiy Arıları suyu çiçeklere paylaştırdı. Lavanta kokusu bütün tepeye yayıldı.',
    reveal: 'cottage',
  },
  {
    id: 'resin-map',
    title: 'Reçine yolları haritası',
    ask: 'Kovanın haritasında reçine kaynaklarını işaretleyeceğiz. Kütüğe ve meşeye uğra, on reçineyi kovana getir.',
    goals: [{ kind: 'visit', poi: 'stump' }, { kind: 'visit', poi: 'hollowoak' }, { kind: 'bring', amounts: { resin: 10 } }],
    reward: { gift: { wax: 4 } },
    thanks: 'Haritadaki iki reçine yolu tamamlandı. Artık hangi ormana gideceğimizi biliyoruz.',
    reveal: 'stump',
  },
  {
    id: 'moonwell-lantern',
    title: 'Ay Kuyusu feneri',
    ask: 'Ay Kuyusu’na giden patikaya bir fener koyacağız. Kuyuyu ziyaret et, sekiz suyu kovana taşı ve yedi balmumu teslim et.',
    goals: [{ kind: 'visit', poi: 'moonwell' }, { kind: 'bring', amounts: { water: 8 } }, { kind: 'deliver', amounts: { wax: 7 } }],
    reward: { gift: { honey: 5 } },
    thanks: 'Fenerin ışığı patikayı gösteriyor. Gece uçuşları artık daha rahat başlayacak.',
    reveal: 'moonwell',
  },
  {
    id: 'old-stories-evening',
    title: 'Eski petekte hikâye akşamı',
    ask: 'Eski petek parçalarının yanında hikâye akşamı yapacağız. Petek alanına uğra ve konuklara yetecek altı bal ile altı arı ekmeği teslim et.',
    goals: [{ kind: 'visit', poi: 'honeycomb' }, { kind: 'deliver', amounts: { honey: 6, beebread: 6 } }],
    reward: { gift: { wax: 3 } },
    thanks: 'Büyükannenin hikâyesi bu kez bütün komşulara anlatıldı.',
    reveal: 'honeycomb',
  },
  {
    id: 'colony-workshop',
    title: 'Koloninin ortak atölyesi',
    ask: 'Fırın, pres ve atölye aynı anda çalışıyor. On sekiz yardımcı arıya ulaş; atölye için on reçine ve sekiz balmumu teslim et.',
    goals: [{ kind: 'friends', count: 18 }, { kind: 'bring', amounts: { resin: 10 } }, { kind: 'deliver', amounts: { wax: 8 } }],
    reward: { storage: 10, gift: { honey: 4 } },
    thanks: 'Üç iş kolu sıraya girdi. Herkes kendi becerisini kullanabildi.',
  },
  {
    id: 'kindness-route',
    title: 'Komşuya giden iyilik rotası',
    ask: 'Mor çatılı evdeki komşulara yiyecek götürelim. Eve uğra, on nektarı kovana taşı ve beş bal ile dört somun arı ekmeğini teslim et.',
    goals: [{ kind: 'visit', poi: 'cottage' }, { kind: 'bring', amounts: { nectar: 10 } }, { kind: 'deliver', amounts: { honey: 5, beebread: 4 } }],
    reward: { gift: { wax: 4 } },
    thanks: 'Hediye kapıya ulaştı. Komşular da bize lavanta tohumu gönderdi.',
    reveal: 'cottage',
  },
  {
    id: 'bright-hive',
    title: 'Aydınlık ve sıcak kovan',
    ask: 'Kış akşamlarında kovan hem aydınlık hem sıcak olsun. Yedi suyu eve taşı; dokuz balmumu ve altı bal teslim et.',
    goals: [{ kind: 'bring', amounts: { water: 7 } }, { kind: 'deliver', amounts: { wax: 9, honey: 6 } }],
    reward: { gift: { beebread: 4 } },
    thanks: 'Lambalar yandı, sıcak içecekler hazırlandı. Uzun akşamlar artık daha keyifli.',
  },
  {
    id: 'last-supply-run',
    title: 'Son büyük erzak uçuşu',
    ask: 'Bütün komşular ortak bir kiler kuruyor. Yirmi yardımcı arıya ulaş; on nektar, on polen, sekiz su ve sekiz reçineyi kovana taşı.',
    goals: [{ kind: 'friends', count: 20 }, { kind: 'bring', amounts: { nectar: 10, pollen: 10, water: 8, resin: 8 } }],
    reward: { gift: { honey: 8, beebread: 5, wax: 5 } },
    thanks: 'Son erzak uçuşu tamamlandı. Kovan ve komşular artık ortak çalışmaya hazır.',
  },
  {
    id: 'sixty-wishes-festival',
    title: 'Altmış isteğin şenliği',
    ask: 'Birlikte tamamladığımız bütün hikâyeleri kutlayalım. Yirmi bir yardımcı arıyı bir araya getir ve ortak sofraya on bal, sekiz arı ekmeği, sekiz balmumu ile üç altın polen teslim et.',
    goals: [{ kind: 'friends', count: 21 }, { kind: 'deliver', amounts: { honey: 10, beebread: 8, wax: 8, golden: 3 } }],
    reward: { keepsake: 'starpin', gift: { honey: 6 } },
    thanks: 'Altmış isteğin hepsi tamamlandı! Bu şenlikte her dostun emeği var. Bir sonraki dilek hazır olduğunda Özlem Hoca’ya uğrayabilirsin.',
  },
]

interface SupplyStorySeed {
  id: string
  title: string
  ask: string
  amounts: Amounts
  reward: Reward
  thanks: string
}

/** Resource deliveries are counted only after each story starts. */
function supplyStory(seed: SupplyStorySeed): RequestDef {
  return {
    id: seed.id,
    title: seed.title,
    ask: seed.ask,
    goals: [{ kind: 'bring', amounts: seed.amounts }],
    reward: seed.reward,
    thanks: seed.thanks,
  }
}

/** Chapter four: rebuilding little paths between the hive and its neighbours. */
export const CHAPTER_FOUR: RequestDef[] = [
  supplyStory({ id: 'rain-roof', title: 'Yağmur çatısı', ask: 'Gece yağmuru mor çatılı evin girişine damlamış. Saçağı onarmak için yedi reçineyi kovana taşı.', amounts: { resin: 7 }, reward: { gift: { wax: 3 } }, thanks: 'Saçak damlaları dışarı yönlendirdi; evin kapısı kuru kaldı.' }),
  supplyStory({ id: 'pond-colors', title: 'Göletin renkleri', ask: 'Nilüfer yaprakları soluk görünmesin diye kıyıdaki arılar çiçekleri besleyecek. Altı poleni eve getir.', amounts: { pollen: 6 }, reward: { gift: { honey: 3 } }, thanks: 'Kıyı yeniden renklenince kurbağa korosu yeni bir ezgi buldu.' }),
  supplyStory({ id: 'sunflower-shade', title: 'Ayçiçeği gölgesindeki serinlik', ask: 'Uzak ayçiçeğinin dibinde çalışan dostlar sıcaktan yoruldu. Onlara serin içecek hazırlamak için yedi suyu kovana taşı.', amounts: { water: 7 }, reward: { gift: { beebread: 2 } }, thanks: 'Su kapları gölgeye dizildi; mola uzayınca herkesin kanadı dinlendi.' }),
  supplyStory({ id: 'stump-doorbell', title: 'Kütük kapısının çıngırağı', ask: 'Kütükte yaşayan minik komşu, ziyaretçileri duymak için reçineden bir çıngırak istiyor. Beş reçineyi getir.', amounts: { resin: 5 }, reward: { gift: { honey: 2, wax: 2 } }, thanks: 'Kapıdaki çıngırak artık hafifçe tınlıyor; misafirler gelince ev sahibi gülümsüyor.' }),
  supplyStory({ id: 'dandelion-sails', title: 'Tohum yelkenleri', ask: 'Karahindiba tohumları rüzgârı yakalayınca çayırın öte yanına ulaşacak. Tohumların yanına serpmek için beş nektarı eve taşı.', amounts: { nectar: 5 }, reward: { gift: { pollen: 2 } }, thanks: 'Tohumlar uçuşa geçti; çayırda yeni çiçeklerin çıkacağı yerler belli oldu.' }),
  supplyStory({ id: 'nest-bedding', title: 'Yuvaya yumuşak yatak', ask: 'Dağınık komşu yuvadaki yavruların yatağı sertleşmiş. Yeni polen yastıkları için sekiz poleni getir.', amounts: { pollen: 8 }, reward: { gift: { wax: 2 } }, thanks: 'Yavrular yumuşacık yatağa kıvrıldı; yuvadaki telaş dindi.' }),
  supplyStory({ id: 'old-comb-window', title: 'Eski peteğe pencere', ask: 'Eski petek parçalarının yanındaki arşiv odası karanlık kalıyor. Işığı yansıtacak ince bir düzenek için altı reçine ve dört su getir.', amounts: { resin: 6, water: 4 }, reward: { gift: { honey: 3 } }, thanks: 'Gün ışığı odaya vurunca unutulmuş çizimler görünür oldu.' }),
  supplyStory({ id: 'mist-bell', title: 'Sise seslenen çan', ask: 'Sisli yolun girişinde çan sesi duyulmaz olmuş. Direğe asılacak yeni çan için beş reçine ile altı poleni eve getir.', amounts: { resin: 5, pollen: 6 }, reward: { gift: { wax: 3 } }, thanks: 'Çan bir kez çaldı; sisin öte yanındaki komşular da sesi duydu.' }),
  supplyStory({ id: 'hollowoak-rain', title: 'Meşedeki yağmur izi', ask: 'Koca meşenin kabuğunda su birikiyor ve eski kovana sızıyor. Drenaj yolunu hazırlamak için sekiz su ve beş reçine getir.', amounts: { water: 8, resin: 5 }, reward: { gift: { beebread: 2 } }, thanks: 'Su kabuktan güvenle aktı; meşedeki eski kovanın içi kuru kaldı.' }),
  supplyStory({ id: 'moonwell-reflection', title: 'Ay kuyusunun yansıması', ask: 'Ay Kuyusu’ndaki yansıma bulanmış. Taşların çevresini durulamak için dokuz suyu kovana taşı.', amounts: { water: 9 }, reward: { gift: { honey: 3, wax: 2 } }, thanks: 'Yansıma berraklaştı; Ay Arısı gökyüzündeki ince hilali seçebildi.' }),
  supplyStory({ id: 'cottage-supper', title: 'Mor evde akşam yemeği', ask: 'Mor çatılı evin komşuları uzun bir gün geçirdi. Ortak çorba ve masa örtüsü için altı nektar ile dört polen getir.', amounts: { nectar: 6, pollen: 4 }, reward: { gift: { beebread: 3 } }, thanks: 'Sofrada herkes günün en komik uçuşunu anlattı.' }),
  supplyStory({ id: 'signpost-paint', title: 'Yön direğine yeni renk', ask: 'Üç ok aynı renkte olduğu için yolcular karıştırıyor. İşaret boyasına katmak üzere beş nektar ve beş reçine getir.', amounts: { nectar: 5, resin: 5 }, reward: { gift: { wax: 2 } }, thanks: 'Oklar artık farklı tonlarda; kâşifler doğru yola gülerek uçuyor.' }),
  supplyStory({ id: 'first-frost', title: 'İlk kırağı nöbeti', ask: 'Sabah kırağısı çiçekliklerin üstüne çökmüş. Nöbetçiler çiçekleri yıkayıp fırına hazırlayacak; sekiz su ve altı polen getir.', amounts: { water: 8, pollen: 6 }, reward: { gift: { honey: 3 } }, thanks: 'Kırağı eridi, çiçekler yeniden açıldı; fırın için de taze polen kaldı.' }),
  supplyStory({ id: 'bee-bath', title: 'Arı banyosu', ask: 'Uzun uçuşlardan dönen arıların kanatlarında toz birikmiş. Küçük yıkama köşesi için on suyu kovana taşı.', amounts: { water: 10 }, reward: { gift: { wax: 2, beebread: 2 } }, thanks: 'Kanatlar temizlenince gece uçuşu ekibi kendini hafiflemiş hissetti.' }),
  supplyStory({ id: 'amber-footbridge', title: 'Kehribar deresi üstündeki geçit', ask: 'Reçine toplayanlar dereyi geçemeyince vardiyalar uzuyor. Kaygan taşları sabitlemek için yedi reçine getir.', amounts: { resin: 7 }, reward: { gift: { honey: 4 } }, thanks: 'Geçit sağlam duruyor; toplayıcılar artık sırayla ve güvenle geçiyor.' }),
  supplyStory({ id: 'flower-map', title: 'Çiçeklerin kokulu haritası', ask: 'Yeni arılar hangi çiçeklerin ne zaman açtığını öğrenmek istiyor. Haritadaki örnekleri işaretlemek için yedi nektar ve beş polen getir.', amounts: { nectar: 7, pollen: 5 }, reward: { gift: { wax: 3 } }, thanks: 'Kokulu haritada her çiçeğin mevsimi ayrı renkte gösterildi.' }),
  supplyStory({ id: 'pond-mud', title: 'Gölet kıyısındaki çamur', ask: 'Yağmur kıyı yolunu çamura çevirdi. Arıların patikayı yeniden düzeltmesi için altı su ve altı reçine getir.', amounts: { water: 6, resin: 6 }, reward: { gift: { beebread: 3 } }, thanks: 'Kıyı patikası yeniden tutundu; nilüferlere giden yol açıldı.' }),
  supplyStory({ id: 'moon-lantern-glass', title: 'Ay fenerinin saydamlığı', ask: 'Ay Arısı’nın feneri reçine tozuyla matlaşmış. Camı silmek ve menteşeyi onarmak için dört su ile yedi reçine getir.', amounts: { water: 4, resin: 7 }, reward: { gift: { honey: 4 } }, thanks: 'Fenerin ışığı göletin öbür kıyısına kadar uzandı.' }),
  supplyStory({ id: 'lavender-seed-bank', title: 'Lavanta tohumu sandığı', ask: 'Mor tepelerdeki tohumlar gelecek mevsime saklanacak. Sandığın içini kurutmak için altı polen ve beş su getir.', amounts: { pollen: 6, water: 5 }, reward: { gift: { wax: 3 } }, thanks: 'Tohumlar kuru ve güvende; lavanta tepesi gelecek bahara hazır.' }),
  supplyStory({ id: 'carpenter-tool-wrap', title: 'Marangoz Arı’nın alet bohçası', ask: 'Marangoz Arı’nın aletleri uçuşta dağılıyor. Bohçayı bağlayıp yağmurdan korumak için sekiz reçine ve üç su getir.', amounts: { resin: 8, water: 3 }, reward: { gift: { honey: 3 } }, thanks: 'Aletler tek tek yerinde; marangoz arı artık işini aramıyor.' }),
  supplyStory({ id: 'morning-dew-route', title: 'Sabah çiyinin yolu', ask: 'Çiy Arısı sabah damlalarını fırına ulaştırmak istiyor. İlk sepet için beş su ve yedi nektar getir.', amounts: { water: 5, nectar: 7 }, reward: { gift: { beebread: 2 } }, thanks: 'Damlalar zamanında geldi; fırın ilk somunları erkenden çıkardı.' }),
  supplyStory({ id: 'hive-song-sheet', title: 'Kovan şarkısının notası', ask: 'Koloni korosu yeni bir şarkı yazıyor ama kâğıtları çiçek kokmuyor. Notaları sabitlemek için altı nektar ve dört reçine getir.', amounts: { nectar: 6, resin: 4 }, reward: { gift: { pollen: 3 } }, thanks: 'Yeni şarkının ilk notası duyuldu; bütün arılar aynı ritimde kanat çırptı.' }),
  supplyStory({ id: 'golden-dawn', title: 'Altın şafak işareti', ask: 'Uzak çayırda altın polen parlayınca kâşifler sabahın başladığını anlıyor. İşaret için bir altın polen ve altı nektar getir.', amounts: { golden: 1, nectar: 6 }, reward: { gift: { honey: 3 } }, thanks: 'Altın parıltı sabah rotasını gösterdi; ekip tam zamanında yola çıktı.' }),
  supplyStory({ id: 'nest-water-jars', title: 'Komşu yuvanın su kapları', ask: 'Dağınık yuvanın küçük kapları çatlamış. Yenilerini yapmak için sekiz su ve dört reçine getir.', amounts: { water: 8, resin: 4 }, reward: { gift: { beebread: 2 } }, thanks: 'Kaplar sızdırmıyor; yavruların içme suyu artık hazır.' }),
  supplyStory({ id: 'dandelion-dye', title: 'Karahindiba boyası', ask: 'Karahindiba tohumları için hazırlanan bez torbalar birbirine benziyor. Doğal boya için yedi polen ve beş nektar getir.', amounts: { pollen: 7, nectar: 5 }, reward: { gift: { wax: 2 } }, thanks: 'Her torbanın rengi ayrı; tohumlar yanlış çayıra gitmeyecek.' }),
  supplyStory({ id: 'honeycomb-labels', title: 'Eski peteğin etiketleri', ask: 'Eski petekte bulunan parçaları karıştırmamak için etiketleyeceğiz. Yapışkan karışım için altı reçine ve dört nektar getir.', amounts: { resin: 6, nectar: 4 }, reward: { gift: { honey: 3 } }, thanks: 'Her parça adını aldı; arşivde aradığımız şeyi bulmak kolaylaştı.' }),
  supplyStory({ id: 'mist-path-markers', title: 'Sis yolunun taşları', ask: 'Sis yeniden alçaldığında dönüş yolu kaybolmasın. Taşların üzerindeki işaretleri tazelemek için beş su, beş reçine getir.', amounts: { water: 5, resin: 5 }, reward: { gift: { beebread: 3 } }, thanks: 'İşaretli taşlar sisin içinden seçiliyor; dönüş ekibi güvende.' }),
  supplyStory({ id: 'hollowoak-sapling', title: 'Meşe yanındaki fidan', ask: 'Koca meşenin gölgesinde yeni bir fidan büyümeye çalışıyor. Kök çevresini sulayıp toprağını beslemek için yedi su ve altı polen getir.', amounts: { water: 7, pollen: 6 }, reward: { gift: { honey: 3 } }, thanks: 'Fidanın yaprakları dikleşti; gölgesinde ileride yeni bir yuva olabilir.' }),
  supplyStory({ id: 'moonwell-starguide', title: 'Ay kuyusunun yıldız rehberi', ask: 'Ay Kuyusu’na ilk kez gelenler yıldızları tanımak istiyor. Rehber panosuna örnek olacak bir altın polen ve beş su getir.', amounts: { golden: 1, water: 5 }, reward: { gift: { wax: 3 } }, thanks: 'Yıldız çizgileri panoya işlendi; gece yolcuları göğe bakarak yön bulacak.' }),
  supplyStory({ id: 'cottage-welcome-basket', title: 'Mor eve hoş geldin sepeti', ask: 'Yeni komşular kapıya gelen her misafire küçük bir sepet veriyor. İçine koymak için beş nektar, beş polen ve dört su getir.', amounts: { nectar: 5, pollen: 5, water: 4 }, reward: { gift: { honey: 4 } }, thanks: 'Sepetler hazır; mor evin kapısında artık kimse eli boş dönmüyor.' }),
]

/** Chapter five: small jobs shared by the different bee neighbours. */
export const CHAPTER_FIVE: RequestDef[] = [
  supplyStory({ id: 'bumble-trail-markers', title: 'Bombus’un ağır yük rotası', ask: 'Bombus arıları ağır sepetlerle uçarken dönüş yolunu karıştırmasın. Yol işaretleri için altı reçine ve beş nektar getir.', amounts: { resin: 6, nectar: 5 }, reward: { gift: { wax: 3 } }, thanks: 'İşaretler sepet taşıyan arıların rotasını kısalttı.' }),
  supplyStory({ id: 'mason-pollen-mortar', title: 'Duvarcı Arı’nın harcı', ask: 'Duvarcı Arı küçük duvar taşlarını birleştirecek. Harcı karıştırmak için yedi polen ve dört su getir.', amounts: { pollen: 7, water: 4 }, reward: { gift: { honey: 3 } }, thanks: 'Taşlar sağlam durdu; duvarcı arı yeni bir kemer örmeye başladı.' }),
  supplyStory({ id: 'dew-sunrise-cups', title: 'Çiy Arısı’nın şafak kapları', ask: 'Çiy Arısı gün doğmadan su kaplarını dolduracak. Kapları durulamak için sekiz su ve dört nektar getir.', amounts: { water: 8, nectar: 4 }, reward: { gift: { beebread: 2 } }, thanks: 'Kaplar şafak ışığında parladı; sabah ekibi ilk yudumunu aldı.' }),
  supplyStory({ id: 'carpenter-branch-bridge', title: 'Marangoz Arı’nın dal köprüsü', ask: 'Marangoz Arı iki çalı arasına hafif bir geçit kuracak. Bağlantı yerleri için dokuz reçine getir.', amounts: { resin: 9 }, reward: { gift: { honey: 4 } }, thanks: 'İnce dallar güvenle birleşti; minik yolcular artık çalıların üstünden geçiyor.' }),
  supplyStory({ id: 'moon-bee-night-tea', title: 'Ay Arısı’na gece çayı', ask: 'Ay Arısı gece haritasını çizerken serin çay içmek istiyor. Beş su ve yedi nektarı eve taşı.', amounts: { water: 5, nectar: 7 }, reward: { gift: { wax: 2, beebread: 2 } }, thanks: 'Çayın buharı yıldızlara karıştı; gece haritası tamamlandı.' }),
  supplyStory({ id: 'lavender-perfume-path', title: 'Lavanta kokulu patika', ask: 'Lavanta Arıları yeni yavrulara çiçek kokusunu tanıtacak. Patikadaki koku taşları için sekiz polen ve beş reçine getir.', amounts: { pollen: 8, resin: 5 }, reward: { gift: { honey: 3 } }, thanks: 'Patika boyunca lavanta kokusu yayıldı; yavrular çiçekleri bulmayı öğrendi.' }),
  supplyStory({ id: 'ember-warm-stones', title: 'Kıvılcım Arısı’nın ılık taşları', ask: 'Serin akşamda yavru odasının taşları soğumuş. Kıvılcım Arısı çevreyi hazırlarken altı su ve altı nektar getir.', amounts: { water: 6, nectar: 6 }, reward: { gift: { wax: 3 } }, thanks: 'Taşlar yavaşça ısındı; yavrular akşam dinlenmesine geçti.' }),
  supplyStory({ id: 'shared-flight-banners', title: 'Ortak uçuş flamaları', ask: 'Farklı türden arılar ilk kez aynı keşif ekibinde uçacak. Flamaları renklendirmek için yedi polen, beş nektar getir.', amounts: { pollen: 7, nectar: 5 }, reward: { gift: { honey: 3 } }, thanks: 'Her kanat rengi flamaya işlendi; ekip kendini tek bir koloni gibi hissetti.' }),
  supplyStory({ id: 'forest-sap-salve', title: 'Orman ekibi için reçine merhemi', ask: 'Orman dallarına takılan kanatlar tahriş olmuş. Bakım merhemi için sekiz reçine ve üç su getir.', amounts: { resin: 8, water: 3 }, reward: { gift: { beebread: 3 } }, thanks: 'Yorgun kanatlar dinlendi; ekip yarınki uçuşa hazır.' }),
  supplyStory({ id: 'seed-counting-table', title: 'Tohum sayım masası', ask: 'Karahindiba tohumları rüzgâra çıkmadan önce sayılacak. Masayı silip sepetleri doldurmak için altı su ve altı polen getir.', amounts: { water: 6, pollen: 6 }, reward: { gift: { wax: 2 } }, thanks: 'Tohum sayımı bitti; her sepet doğru çayıra ayrıldı.' }),
  supplyStory({ id: 'pond-rescue-rope', title: 'Gölet kurtarma ipi', ask: 'Bir yaprak kıyıdan uzaklaşınca kurbağalar yavruları için endişeleniyor. İpi sağlamlaştırmak için yedi reçine ve beş su getir.', amounts: { resin: 7, water: 5 }, reward: { gift: { honey: 3 } }, thanks: 'Yaprak güvenle kıyıya çekildi; kurbağa yavruları yeniden bir arada.' }),
  supplyStory({ id: 'hive-orchestra', title: 'Kovan orkestrası', ask: 'Koro, petek yüzeyini davul gibi kullanarak yeni bir ritim deneyecek. Tokmakları hazırlamak için altı reçine, altı polen getir.', amounts: { resin: 6, pollen: 6 }, reward: { gift: { beebread: 2 } }, thanks: 'Ritim bütün kovanı doldurdu; herkes aynı anda kanat çırptı.' }),
  supplyStory({ id: 'cottage-window-box', title: 'Mor evin pencere bahçesi', ask: 'Komşular pencere önünde küçük çiçekler yetiştirmek istiyor. Saksıları nemlendirmek için yedi su ve beş nektar getir.', amounts: { water: 7, nectar: 5 }, reward: { gift: { wax: 3 } }, thanks: 'Pencere önünde ilk tomurcuk açtı; evin içi çiçek koktu.' }),
  supplyStory({ id: 'hollowoak-story-pegs', title: 'Meşe kütüğündeki hikâye mandalları', ask: 'Koca meşedeki eski çizimler rüzgârda uçuşuyor. Sayfaları tutturmak için beş reçine ve yedi polen getir.', amounts: { resin: 5, pollen: 7 }, reward: { gift: { honey: 4 } }, thanks: 'Eski çizimler yerinde kaldı; büyük arıların rotası yeniden okunabiliyor.' }),
  supplyStory({ id: 'moonwell-night-water', title: 'Ay Kuyusu’nun gece suyu', ask: 'Gece gökyüzünü izleyen arılar kuyudan küçük yudumlar alacak. Temiz kapları doldurmak için on bir su getir.', amounts: { water: 11 }, reward: { gift: { wax: 3 } }, thanks: 'Gece nöbetçileri susuz kalmadı; yıldız sayımı sabaha dek sürdü.' }),
  supplyStory({ id: 'dandelion-wind-catcher', title: 'Rüzgâr yakalayan tohum ağı', ask: 'Tohumlar çok hızlı uçunca sayım ekibi onları izleyemiyor. Hafif ağ için altı reçine ve dört nektar getir.', amounts: { resin: 6, nectar: 4 }, reward: { gift: { pollen: 3 } }, thanks: 'Ağ rüzgârı yumuşattı; tohumlar yavaşça yeni yatağa indi.' }),
  supplyStory({ id: 'signpost-rest-stop', title: 'Yön direğinin dinlenme noktası', ask: 'Uzun rotadan dönen kâşifler direğin yanında kısa mola verecek. İçme suyu ve atıştırmalık için beş su, beş polen getir.', amounts: { water: 5, pollen: 5 }, reward: { gift: { beebread: 2 } }, thanks: 'Kâşifler dinlenip yönlerini tazeledi; dönüş uçuşu daha sakindi.' }),
  supplyStory({ id: 'mist-scout-signal', title: 'Sis kâşiflerinin sinyali', ask: 'Sis içindeki ekip, geri dönerken uzaktan görülecek bir işaret istiyor. Bir altın polen ve altı reçine getir.', amounts: { golden: 1, resin: 6 }, reward: { gift: { honey: 3 } }, thanks: 'Parıltı sisin içinden seçildi; ekip güvenli dönüş yolunu buldu.' }),
  supplyStory({ id: 'sunflower-pollen-rope', title: 'Ayçiçeği sepetinin bağı', ask: 'Ayçiçeği poleni ağırlaştıkça sepetin bağı gevşiyor. Yeni bağ için yedi reçine ve beş polen getir.', amounts: { resin: 7, pollen: 5 }, reward: { gift: { wax: 3 } }, thanks: 'Sepet sağlamlaştı; ayçiçeği yükü tek parça hâlinde eve ulaştı.' }),
  supplyStory({ id: 'nest-welcome-water', title: 'Yeni yuvaya ilk su', ask: 'Komşu yuvaya taşınan arılar ilk gün kaplarını dolduramamış. Onlara ulaştırılacak sekiz su ve dört nektar getir.', amounts: { water: 8, nectar: 4 }, reward: { gift: { honey: 3 } }, thanks: 'Yeni yuvanın ilk ortak içeceği hazır; taşınma telaşı neşeye dönüştü.' }),
  supplyStory({ id: 'honeycomb-fragment-wrap', title: 'Petek parçalarının sargısı', ask: 'Eski petekten çıkan kırılgan parçalar taşınırken çatlıyor. Koruyucu tabaka için beş reçine ve altı su getir.', amounts: { resin: 5, water: 6 }, reward: { gift: { beebread: 3 } }, thanks: 'Parçalar güvenle sarıldı; arşivdeki şekiller bozulmadan kaldı.' }),
  supplyStory({ id: 'lavender-rain-garden', title: 'Lavanta yağmur bahçesi', ask: 'Yağmur suyu mor tepeden akıp gidiyor. Çiçek köklerine yönlendirmek için dokuz su ve beş polen getir.', amounts: { water: 9, pollen: 5 }, reward: { gift: { honey: 3 } }, thanks: 'Su köklere ulaştı; lavantalar rüzgârla birlikte yeniden koktu.' }),
  supplyStory({ id: 'carpenter-nest-lining', title: 'Marangoz Arı’nın yuva astarı', ask: 'Ahşap yuvanın iç yüzeyi pürüzlü kalmış. Astarı düzeltmek için sekiz reçine ve dört polen getir.', amounts: { resin: 8, pollen: 4 }, reward: { gift: { wax: 2 } }, thanks: 'Yuva içi yumuşadı; yeni misafirler rahatça yerleşti.' }),
  supplyStory({ id: 'dew-bee-cloud-cups', title: 'Bulut biçimli su kapları', ask: 'Çiy Arısı yavrular için bulut biçimli kaplar hazırlıyor. Kalıpları durulamak için yedi su ve üç nektar getir.', amounts: { water: 7, nectar: 3 }, reward: { gift: { beebread: 2 } }, thanks: 'Minik kaplar hazır; yavrular suyu dökmeden içebiliyor.' }),
  supplyStory({ id: 'ember-bee-glow-dust', title: 'Kıvılcım Arısı’nın parıltı tozu', ask: 'Akşam şenliğinde karanlık köşeleri göstermek için parıltılı iz bırakacağız. Bir altın polen ve beş nektar getir.', amounts: { golden: 1, nectar: 5 }, reward: { gift: { honey: 4 } }, thanks: 'Işıltılı izler yolu gösterdi; kimse şenlik alanında kaybolmadı.' }),
  supplyStory({ id: 'moon-bee-sky-notes', title: 'Ay Arısı’nın gök notları', ask: 'Ay Arısı bulutların yıldızları nasıl örttüğünü kaydediyor. Kâğıtları ve mürekkebi hazırlamak için altı su, beş reçine getir.', amounts: { water: 6, resin: 5 }, reward: { gift: { wax: 3 } }, thanks: 'Gök notları tamamlandı; yarınki uçuş için bulut aralığı biliniyor.' }),
  supplyStory({ id: 'bumble-pollen-cushion', title: 'Bombus için polen minderi', ask: 'Bombus ağır sepeti bırakınca sert taşta oturuyor. Dinlenme minderi için dokuz polen ve dört nektar getir.', amounts: { pollen: 9, nectar: 4 }, reward: { gift: { honey: 3 } }, thanks: 'Bombus rahatça dinlendi; yeni uçuşa gülümseyerek kalktı.' }),
  supplyStory({ id: 'mason-pond-steps', title: 'Gölet kıyısının basamakları', ask: 'Duvarcı Arı yavruların suya yaklaşması için alçak basamaklar çizecek. Karışımı hazırlamak için altı polen ve yedi su getir.', amounts: { pollen: 6, water: 7 }, reward: { gift: { wax: 3 } }, thanks: 'Basamaklar kıyıya uydu; yavrular suya güvenle yaklaştı.' }),
  supplyStory({ id: 'forest-compass-polish', title: 'Orman pusulasını parlatma', ask: 'Marangoz Arı’nın pusulası reçine lekesiyle yön göstermiyor. Temizlik için beş su ve altı nektar getir.', amounts: { water: 5, nectar: 6 }, reward: { gift: { beebread: 3 } }, thanks: 'Pusula yeniden parladı; orman yolcuları yönlerini şaşırmayacak.' }),
  supplyStory({ id: 'neighbourhood-picnic-cloth', title: 'Komşu pikniğinin örtüsü', ask: 'Çayır, gölet ve orman ekipleri ilk ortak pikniği yapacak. Örtüyü sabitlemek ve sepetleri doldurmak için beş polen, dört su ve dört nektar getir.', amounts: { pollen: 5, water: 4, nectar: 4 }, reward: { gift: { honey: 4 } }, thanks: 'Örtü rüzgârda uçmadı; farklı yuvalar aynı sofrada buluştu.' }),
]

/** Chapter six: a night festival that lets every neighbour share a role. */
export const CHAPTER_SIX: RequestDef[] = [
  supplyStory({ id: 'night-festival-invitation', title: 'Gece şenliğine davet', ask: 'Kovan, gölet ve orman komşularını gece şenliğine çağırıyor. Davet sepetleri için altı nektar ile beş polen getir.', amounts: { nectar: 6, pollen: 5 }, reward: { gift: { honey: 4 } }, thanks: 'Davetler ulaştı; her yaşam alanından konuk geleceğini bildirdi.' }),
  supplyStory({ id: 'night-festival-waterline', title: 'Şenlikte su sırası', ask: 'Dans alanındaki su kapları çabucak boşalıyor. Gece boyunca yetecek on bir suyu kovana taşı.', amounts: { water: 11 }, reward: { gift: { beebread: 3 } }, thanks: 'Kaplar dolu kaldı; dans eden arılar mola vermeden serinleyebildi.' }),
  supplyStory({ id: 'night-festival-lantern-frame', title: 'Fener çerçevesi', ask: 'Ay Arısı şenlik yoluna bir fener asacak. Çerçevesini bağlamak için sekiz reçine getir.', amounts: { resin: 8 }, reward: { gift: { wax: 3 } }, thanks: 'Fener rüzgârda sallanmıyor; patika baştan sona aydınlandı.' }),
  supplyStory({ id: 'night-festival-star-dust', title: 'Yıldız tozu süsü', ask: 'Gölet kıyısındaki sahne yıldız gibi parlasın. Bir altın polen ve altı nektar getir.', amounts: { golden: 1, nectar: 6 }, reward: { gift: { honey: 3, wax: 2 } }, thanks: 'Sahne ışığı suya yansıdı; kurbağalar da gösteriye katıldı.' }),
  supplyStory({ id: 'night-festival-drum-skin', title: 'Petek davulunun yüzeyi', ask: 'Koro için hazırlanan petek davulunun yüzeyi gevşemiş. Onu germeye yarayacak altı reçine ve beş su getir.', amounts: { resin: 6, water: 5 }, reward: { gift: { beebread: 2 } }, thanks: 'Davulun sesi berraklaştı; ritim çayırın öte yanına kadar duyuldu.' }),
  supplyStory({ id: 'night-festival-petal-snow', title: 'Sahneye çiçek karı', ask: 'Bombus ekibi sahneye hafif çiçek parçaları serpecek. Yedi polen ve dört nektar getir.', amounts: { pollen: 7, nectar: 4 }, reward: { gift: { honey: 3 } }, thanks: 'Sahne çiçek karıyla kaplandı; ilk dansçılar alkışla karşılandı.' }),
  supplyStory({ id: 'night-festival-welcome-cups', title: 'Konukların ilk yudumu', ask: 'Mor evden gelen konuklar yolu uzun uçmuş. Karşılama köşesine dokuz su ve üç nektar getir.', amounts: { water: 9, nectar: 3 }, reward: { gift: { wax: 2 } }, thanks: 'Konuklar serinleyince şenlik alanına neşeyle geçti.' }),
  supplyStory({ id: 'night-festival-stage-ties', title: 'Sahne bağları', ask: 'Orman sahnesinin dalları gece rüzgârında gevşiyor. Dalları sabitlemek için yedi reçine ve altı polen getir.', amounts: { resin: 7, pollen: 6 }, reward: { gift: { honey: 4 } }, thanks: 'Sahne güvenle ayakta; marangoz arı son düğümü de sıktı.' }),
  supplyStory({ id: 'night-festival-moon-map', title: 'Ay ışığı uçuş haritası', ask: 'Gece ekibi şenlikten sonra evine dönecek. Haritayı ışıkta okuyabilmeleri için bir altın polen ve beş su getir.', amounts: { golden: 1, water: 5 }, reward: { gift: { beebread: 3 } }, thanks: 'Haritada dönüş çizgisi parlıyor; geç saate kalan konuklar da yolunu bulacak.' }),
  supplyStory({ id: 'night-festival-pollen-bowls', title: 'Dansçıların polen kaseleri', ask: 'Dans araları için küçük polen kaseleri hazırlıyoruz. Kaseleri durulamak üzere altı su ve sekiz polen getir.', amounts: { water: 6, pollen: 8 }, reward: { gift: { wax: 2 } }, thanks: 'Kaseler sırayla doldu; dansçılar enerjilerini tazeledi.' }),
  supplyStory({ id: 'night-festival-lavender-breeze', title: 'Lavanta esintisi', ask: 'Şenlikteki yoğun vızıltıdan sonra hava ağırlaştı. Lavanta köşesini sulamak için yedi su, kokulu çiçekleri beslemek için beş nektar getir.', amounts: { water: 7, nectar: 5 }, reward: { gift: { honey: 3 } }, thanks: 'Esinti hafifledi; konuklar lavanta köşesinde sakinleşti.' }),
  supplyStory({ id: 'night-festival-shadow-screen', title: 'Gölge oyunu perdesi', ask: 'Kütük komşuları çocuklara gölge oyunu gösterecek. Perdeyi gergin tutmak için altı reçine ve altı su getir.', amounts: { resin: 6, water: 6 }, reward: { gift: { beebread: 2, wax: 2 } }, thanks: 'Perdedeki gölgeler büyüdü; minikler hikâyeyi kahkahalarla izledi.' }),
  supplyStory({ id: 'night-festival-seed-ribbons', title: 'Tohumların renkli kurdeleleri', ask: 'Karahindiba tohumları şenlik sonunda komşu bahçelere dağıtılacak. Torbaları ayırmak için altı polen ve beş reçine getir.', amounts: { pollen: 6, resin: 5 }, reward: { gift: { honey: 3 } }, thanks: 'Her bahçeye ayrı renkli bir torba gitti; tohumlar karışmadı.' }),
  supplyStory({ id: 'night-festival-pond-bridge', title: 'Gölet sahnesine geçit', ask: 'Kurbağa korosu sahneye güvenle çıkmak istiyor. Tahta geçidin birleşimlerini güçlendirmek için sekiz reçine ve dört su getir.', amounts: { resin: 8, water: 4 }, reward: { gift: { wax: 3 } }, thanks: 'Kurbağa korosu sahneye sıçradı; geçit hiç sallanmadı.' }),
  supplyStory({ id: 'night-festival-sweet-song', title: 'Tatlı şarkının başlangıcı', ask: 'Koro yeni şarkısına sessiz bir başlangıç yapacak. Sesleri yumuşatacak çiçek sepetleri için yedi nektar ve altı polen getir.', amounts: { nectar: 7, pollen: 6 }, reward: { gift: { beebread: 3 } }, thanks: 'Şarkı usulca başladı; sonra bütün konuklar nakarata katıldı.' }),
  supplyStory({ id: 'night-festival-cloud-cushions', title: 'Bulut gibi oturma minderleri', ask: 'Yaşlı arılar uzun gösteriyi ayakta izleyemiyor. Minderleri doldurmak için dokuz polen ve dört nektar getir.', amounts: { pollen: 9, nectar: 4 }, reward: { gift: { honey: 3 } }, thanks: 'Yaşlı arılar rahatça oturdu; gösterinin hiçbir bölümünü kaçırmadı.' }),
  supplyStory({ id: 'night-festival-mist-beacon', title: 'Sisteki şenlik işareti', ask: 'Sis kıyıya yaklaşınca uzaktaki konuklar ışığı seçemiyor. İşaret lambası için iki altın polen ve beş reçine getir.', amounts: { golden: 2, resin: 5 }, reward: { gift: { wax: 3 } }, thanks: 'İşaret sisin üstünde parladı; geç gelen konuklar da şenliğe ulaştı.' }),
  supplyStory({ id: 'night-festival-warm-corner', title: 'Sıcak dinlenme köşesi', ask: 'Gece serinleyince yavrular üşümesin diye dinlenme köşesini hazırlıyoruz. Sekiz su ve beş reçine getir.', amounts: { water: 8, resin: 5 }, reward: { gift: { honey: 4 } }, thanks: 'Dinlenme köşesi ılık ve kuru kaldı; yavrular şenlikten keyif aldı.' }),
  supplyStory({ id: 'night-festival-flower-path', title: 'Çiçek ışıklı yol', ask: 'Şenlikten eve giden patikada karanlık noktalar var. Çiçek fenerleri için altı nektar, altı polen getir.', amounts: { nectar: 6, pollen: 6 }, reward: { gift: { wax: 2 } }, thanks: 'Patika çiçek ışıklarıyla görünür oldu; dönüşler düzenli başladı.' }),
  supplyStory({ id: 'night-festival-water-dance', title: 'Su damlası dansı', ask: 'Çiy Arısı sahnede damlaların ışık oyununu gösterecek. Temiz su ve parıltı için on su ile bir altın polen getir.', amounts: { water: 10, golden: 1 }, reward: { gift: { beebread: 3 } }, thanks: 'Damlalar yıldız gibi parladı; izleyenler sessizce hayran kaldı.' }),
  supplyStory({ id: 'night-festival-resin-masks', title: 'Orman maskeleri', ask: 'Kütük tiyatrosu oyuncularına hafif maskeler hazırlıyor. Kalıpları sabitlemek için dokuz reçine ve beş polen getir.', amounts: { resin: 9, pollen: 5 }, reward: { gift: { honey: 3 } }, thanks: 'Maskeler yüzlere uydu; oyuncular sahneye neşeyle çıktı.' }),
  supplyStory({ id: 'night-festival-quiet-zone', title: 'Sessiz dinleme alanı', ask: 'Gürültüden yorulan arılar için sakin bir köşe açacağız. Tozu bastırmak için beş su ve yedi nektar getir.', amounts: { water: 5, nectar: 7 }, reward: { gift: { wax: 2, beebread: 2 } }, thanks: 'Sakin köşede herkes istediği kadar dinlenebildi.' }),
  supplyStory({ id: 'night-festival-final-toast', title: 'Son kadeh', ask: 'Şenlik sona ererken birlikte son bir yudum içeceğiz. Herkesin bardağına yetecek dokuz su ve beş nektar getir.', amounts: { water: 9, nectar: 5 }, reward: { gift: { honey: 4 } }, thanks: 'Son kadehler kalktı; konuklar birbirine güzel geceler diledi.' }),
  supplyStory({ id: 'night-festival-echo-shells', title: 'Yankı kabukları', ask: 'Gölet kıyısındaki ses oyunu için içi boş kabuklar hazırlanıyor. Yankıyı yumuşatacak beş polen ve altı reçine getir.', amounts: { pollen: 5, resin: 6 }, reward: { gift: { wax: 3 } }, thanks: 'Kabuklardan tatlı bir yankı çıktı; çocuklar sırayla denedi.' }),
  supplyStory({ id: 'night-festival-lost-button', title: 'Kayıp fener düğmesi', ask: 'Bir fenerin düğmesi kaybolunca ışık sönmüş. Yeniden tutturmak için dört reçine ve yedi nektar getir.', amounts: { resin: 4, nectar: 7 }, reward: { gift: { beebread: 2 } }, thanks: 'Fener yeniden yandı; sahibi onu dikkatle cebine koydu.' }),
  supplyStory({ id: 'night-festival-star-queue', title: 'Yıldız seyri sırası', ask: 'Ay Kuyusu başında herkes aynı anda göğe bakmak istiyor. Bekleme sırası için içme suyu ve işaret tozu hazırla: altı su, bir altın polen getir.', amounts: { water: 6, golden: 1 }, reward: { gift: { honey: 3 } }, thanks: 'Sıra sakince ilerledi; herkes yıldızını görebildi.' }),
  supplyStory({ id: 'night-festival-rain-cover', title: 'Şenlik örtüsü', ask: 'Bulutlar yağmur getirebilir; sahnedeki yiyecekleri koruyalım. Örtüyü bağlamak için yedi reçine ve altı su getir.', amounts: { resin: 7, water: 6 }, reward: { gift: { wax: 3 } }, thanks: 'Yağmur birkaç damla düştü ama sahne ve yiyecekler kuru kaldı.' }),
  supplyStory({ id: 'night-festival-dawn-cleanup', title: 'Şafak temizliği', ask: 'Şenlikten sonra çiçek parçaları ve su kapları kaldı. Alanı temizleyip bahçeyi beslemek için yedi su, beş polen getir.', amounts: { water: 7, pollen: 5 }, reward: { gift: { beebread: 3 } }, thanks: 'Alan tertemiz; çiçeklikler de sabaha taze suyla uyandı.' }),
  supplyStory({ id: 'night-festival-farewell-seeds', title: 'Konuklara veda tohumları', ask: 'Her komşu evine dönerken bahçesine bir tohum götürecek. Son sepetleri hazırlamak için sekiz polen ve dört nektar getir.', amounts: { pollen: 8, nectar: 4 }, reward: { gift: { honey: 4 } }, thanks: 'Tohumlar evlere dağıldı; gelecek buluşma için yeni bahçeler söz verdi.' }),
  supplyStory({ id: 'night-festival-last-lantern', title: 'Son feneri söndürme', ask: 'Gecenin sonunda son fener dikkatlice indirilecek. Fitili ve askıyı güvenli biçimde kapatmak için beş su, beş reçine getir.', amounts: { water: 5, resin: 5 }, reward: { gift: { wax: 3 } }, thanks: 'Fener söndü ve yerine kaldırıldı; şenlik güzel bir anıyla tamamlandı.' }),
]

/** Chapter seven: a new season, and a map that belongs to the whole colony. */
export const CHAPTER_SEVEN: RequestDef[] = [
  supplyStory({ id: 'spring-map-table', title: 'Bahar haritası masası', ask: 'Yeni mevsimde hangi çiçeklerin önce açacağını birlikte işaretleyeceğiz. Masayı silmek ve örnekleri koymak için altı su ile altı polen getir.', amounts: { water: 6, pollen: 6 }, reward: { gift: { honey: 3 } }, thanks: 'İlk tomurcuklar haritada yerini aldı; kâşifler rota konuşmaya başladı.' }),
  supplyStory({ id: 'spring-seed-letters', title: 'Tohumlardan gelen mektuplar', ask: 'Komşu bahçeler yeni tohumların filizlendiğini haber verdi. Mektup sepetlerine eşlik edecek yedi nektar ve beş polen getir.', amounts: { nectar: 7, pollen: 5 }, reward: { gift: { wax: 2 } }, thanks: 'Her bahçeden güzel haber geldi; çayırda yeni bir buluşma planlandı.' }),
  supplyStory({ id: 'spring-brook-crossing', title: 'Bahar deresini geçmek', ask: 'Erime suyu küçük derenin akışını hızlandırdı. Geçiş taşlarını sabitlemek için sekiz reçine ve beş su getir.', amounts: { resin: 8, water: 5 }, reward: { gift: { beebread: 3 } }, thanks: 'Geçiş güvenli; iki kıyıdaki çiçekler artık aynı rota üzerinde.' }),
  supplyStory({ id: 'spring-first-bloom', title: 'İlk çiçeğin kutlaması', ask: 'Kıştan sonra açan ilk çiçeği herkes görmek istiyor. Kutlama sepeti için dokuz nektar ve dört polen getir.', amounts: { nectar: 9, pollen: 4 }, reward: { gift: { honey: 4 } }, thanks: 'İlk çiçeğin çevresinde sessizce toplandık; bahar resmen başladı.' }),
  supplyStory({ id: 'spring-hollowoak-drip', title: 'Meşedeki damla sesi', ask: 'Koca meşenin içinden damlayan su, eski kovanda yankı yapıyor. Sızıntı yolunu bulmak için yedi su ve altı reçine getir.', amounts: { water: 7, resin: 6 }, reward: { gift: { wax: 3 } }, thanks: 'Damla sesi kesildi; meşe içindeki arılar huzurla dinleniyor.' }),
  supplyStory({ id: 'spring-pollen-post', title: 'Polen postası', ask: 'Karahindiba tepesinden mor eve polen örnekleri yollayacağız. Posta kutularını hazırlamak için sekiz polen ve dört reçine getir.', amounts: { pollen: 8, resin: 4 }, reward: { gift: { honey: 3 } }, thanks: 'Örnekler yola çıktı; komşular hangi çiçeğin ne zaman açtığını karşılaştıracak.' }),
  supplyStory({ id: 'spring-pond-mirror', title: 'Gölet aynası', ask: 'Gölet yüzeyine yapraklar düşmüş; yıldızları göremiyoruz. Kıyıyı durulayıp suyu yenilemek için on iki su getir.', amounts: { water: 12 }, reward: { gift: { beebread: 2 } }, thanks: 'Gölet yeniden ayna gibi oldu; gündüz bulutları bile seçiliyor.' }),
  supplyStory({ id: 'spring-wildflower-cups', title: 'Yabani çiçek kapları', ask: 'Yeni açan çiçeklerin yanında küçük su kapları bırakacağız. Çiçekleri beslemek için altı su, yedi nektar getir.', amounts: { water: 6, nectar: 7 }, reward: { gift: { wax: 3 } }, thanks: 'Kaplar çiçeklerin yakınına yerleşti; küçük ziyaretçiler su bulabilecek.' }),
  supplyStory({ id: 'spring-moonwell-calendar', title: 'Ay kuyusunun mevsim çizelgesi', ask: 'Ay Arısı gecelerin kısalıp uzamasını çizelgeye işleyecek. Mürekkebi hazırlamak için bir altın polen ve altı su getir.', amounts: { golden: 1, water: 6 }, reward: { gift: { honey: 4 } }, thanks: 'Çizelge tamamlandı; gece uçuşları için doğru vakitler belli oldu.' }),
  supplyStory({ id: 'spring-tree-ring-story', title: 'Ağaç halkalarının hikâyesi', ask: 'Meşe halkaları geçen mevsimlerin izini taşıyor. Çizimleri sabitlemek için beş reçine ve altı nektar getir.', amounts: { resin: 5, nectar: 6 }, reward: { gift: { beebread: 3 } }, thanks: 'Halkaların her biri ayrı bir hikâye anlattı; çocuklar dikkatle dinledi.' }),
  supplyStory({ id: 'spring-petal-sorting', title: 'Taç yaprağı ayırma günü', ask: 'Farklı çiçeklerden düşen yapraklar birbirine karışmış. Renkleri ayırıp korumak için dokuz polen ve dört su getir.', amounts: { pollen: 9, water: 4 }, reward: { gift: { wax: 2 } }, thanks: 'Yapraklar renk renk dizildi; kurutulacak olanlar doğru rafa gitti.' }),
  supplyStory({ id: 'spring-stump-porch', title: 'Kütük evin ön basamağı', ask: 'Kütükteki komşular bahar misafirleri için küçük bir basamak istiyor. Zemini tutturmak için yedi reçine getir.', amounts: { resin: 7 }, reward: { gift: { honey: 3 } }, thanks: 'Basamak yerinde; gelen yavrular kapıya kolayca çıkıyor.' }),
  supplyStory({ id: 'spring-nest-nursery', title: 'Komşu yuvanın fidanlığı', ask: 'Yuvaya yeni taşınan arılar küçük bir fidan köşesi kuracak. Toprağı ıslatmak ve beslemek için sekiz su, beş polen getir.', amounts: { water: 8, pollen: 5 }, reward: { gift: { beebread: 3 } }, thanks: 'Fidan köşesi hazır; yavrular filizlerin her gün nasıl değiştiğini izleyecek.' }),
  supplyStory({ id: 'spring-lavender-windbreak', title: 'Lavanta tepesine rüzgâr siperi', ask: 'Bahar rüzgârı lavanta saplarını yatırıyor. Hafif bir siper kurmak için altı reçine ve yedi nektar getir.', amounts: { resin: 6, nectar: 7 }, reward: { gift: { honey: 3 } }, thanks: 'Siper rüzgârı kesti; çiçek sapları yeniden doğruldu.' }),
  supplyStory({ id: 'spring-sunflower-compass', title: 'Ayçiçeği pusulası', ask: 'Genç kâşifler güneşin yönünü ayçiçeğine bakarak öğrenecek. İşaretleri parlatmak için bir altın polen ve beş nektar getir.', amounts: { golden: 1, nectar: 5 }, reward: { gift: { wax: 3 } }, thanks: 'Ayçiçeği sabah yönünü gösterdi; kâşifler gölgeyi de not etti.' }),
  supplyStory({ id: 'spring-cloud-garden', title: 'Bulut bahçesi', ask: 'Gölgeli çayırda bulut biçimli çiçek adaları yapacağız. Yataklarını nemlendirmek için yedi su ve altı polen getir.', amounts: { water: 7, pollen: 6 }, reward: { gift: { honey: 3 } }, thanks: 'Çiçek adaları büyüdü; bulutlar geçerken altlarında serin gölgeler bıraktı.' }),
  supplyStory({ id: 'spring-hive-compass', title: 'Kovanın yön pusulası', ask: 'Koloni her yeni uçuşta kovanın yerini aynı açıdan bulsun. Pusula yuvasını hazırlamak için sekiz reçine ve bir altın polen getir.', amounts: { resin: 8, golden: 1 }, reward: { gift: { beebread: 2 } }, thanks: 'Pusula kovan yönünü işaret ediyor; uzun dönüşlerde herkes onu kullanacak.' }),
  supplyStory({ id: 'spring-pond-lily-cushion', title: 'Nilüfer yaprağı minderi', ask: 'Kurbağa korosunun dinlenme yaprakları incelmiş. Yeni yaprak yatakları için altı su ve sekiz polen getir.', amounts: { water: 6, pollen: 8 }, reward: { gift: { honey: 4 } }, thanks: 'Koro dinlenip sesini tazeledi; akşam ezgisi daha güçlü çıktı.' }),
  supplyStory({ id: 'spring-map-corners', title: 'Haritanın dört köşesi', ask: 'Yeni ada haritasının köşeleri kıvrılıp kapanıyor. Sabitlemek için yedi reçine, beş su ve dört nektar getir.', amounts: { resin: 7, water: 5, nectar: 4 }, reward: { gift: { wax: 3 } }, thanks: 'Harita düz durdu; çayır, orman, gölet ve tepe aynı sayfaya sığdı.' }),
  supplyStory({ id: 'spring-pollen-window', title: 'Polen penceresi', ask: 'Kilerde saklanan polenlerin mevsim değişimini görmek istiyoruz. Pencereyi temizlemek için altı su ve altı reçine getir.', amounts: { water: 6, resin: 6 }, reward: { gift: { honey: 3 } }, thanks: 'Cam parladı; raflardaki renkler yeniden ayırt ediliyor.' }),
  supplyStory({ id: 'spring-nectar-kite', title: 'Nektar uçurtması', ask: 'Yavrular rüzgârı gözlemek için çiçek biçimli uçurtma hazırlıyor. Kuyruğu hafif tutmak için sekiz nektar ve beş polen getir.', amounts: { nectar: 8, pollen: 5 }, reward: { gift: { beebread: 2 } }, thanks: 'Uçurtma yükseldi; yavrular rüzgârın yönünü dikkatle izledi.' }),
  supplyStory({ id: 'spring-rain-catcher', title: 'İlk yağmur yakalayıcıları', ask: 'Bahar yağmuru kısa sürüyor; her damlayı saklamak istiyoruz. Kapları sabitlemek için altı reçine, yağmur sonrası durulamak için sekiz su getir.', amounts: { resin: 6, water: 8 }, reward: { gift: { wax: 2 } }, thanks: 'Yağmur suyu boşa akmadı; kuru günler için biriktirildi.' }),
  supplyStory({ id: 'spring-bee-portrait', title: 'Koloni portresi', ask: 'Her arı kendi kanat izini ortak portreye bırakacak. Renk karışımı için yedi polen ve altı nektar getir.', amounts: { pollen: 7, nectar: 6 }, reward: { gift: { honey: 4 } }, thanks: 'Portrede her kanat izi ayrı; kovanın kalabalık ailesi bir arada görünüyor.' }),
  supplyStory({ id: 'spring-storm-shelter', title: 'Bahar fırtınası sığınağı', ask: 'Uzakta yağmur bulutları birikiyor. Çiçeklikte çalışanları koruyacak sığınağın bağlantıları için dokuz reçine, su kapları için beş su getir.', amounts: { resin: 9, water: 5 }, reward: { gift: { beebread: 3 } }, thanks: 'Fırtına geçti; çalışan arılar sığınaktan sağlam kanatlarla çıktı.' }),
  supplyStory({ id: 'spring-golden-seed', title: 'Altın polenli tohum', ask: 'Bir altın polen tanesi özel bir tohumun yanına konacak. Tohum yatağını hazırlamak için altı su ve beş polen getir.', amounts: { golden: 1, water: 6, pollen: 5 }, reward: { gift: { honey: 3 } }, thanks: 'Tohum güvenli yatağına bırakıldı; çiçek açana dek her gün izlenecek.' }),
  supplyStory({ id: 'spring-hive-library', title: 'Kovan kitaplığının yeni rafı', ask: 'Uçuş haritaları ve eski hikâyeler için bir raf daha gerekiyor. Rafı cilalamak için sekiz reçine ve dört nektar getir.', amounts: { resin: 8, nectar: 4 }, reward: { gift: { wax: 3 } }, thanks: 'Haritalar ve hikâyeler aynı rafta buluştu; kâşifler sırayla okumaya başladı.' }),
  supplyStory({ id: 'spring-cottage-porch', title: 'Mor evin çiçekli verandası', ask: 'Mor evin verandasında misafirler için çiçekli bir köşe yapılacak. Saksıları sulamak için yedi su ve yedi nektar getir.', amounts: { water: 7, nectar: 7 }, reward: { gift: { honey: 3 } }, thanks: 'Verandada renkler açtı; komşular gelenleri orada karşılıyor.' }),
  supplyStory({ id: 'spring-last-frost-bell', title: 'Son kırağı çanı', ask: 'Son kırağı gecesi yaklaşırsa çiçekleri erkenden örteceğiz. Uyarı çanını asmak için altı reçine, işaret boyası için altı polen getir.', amounts: { resin: 6, pollen: 6 }, reward: { gift: { beebread: 3 } }, thanks: 'Çan hazır; çiçek nöbetçileri son soğuk geceyi kaçırmayacak.' }),
  supplyStory({ id: 'spring-route-baskets', title: 'Bahar rotalarının sepetleri', ask: 'Dört yaşam alanına gidecek ekipler farklı erzak alacak. Ortak başlangıç stoğu için altı nektar, beş polen ve beş su getir.', amounts: { nectar: 6, pollen: 5, water: 5 }, reward: { gift: { wax: 3 } }, thanks: 'Sepetler rotalara göre ayrıldı; her ekip ihtiyacını önceden biliyor.' }),
  supplyStory({ id: 'spring-meadow-thanks', title: 'Çayıra teşekkür işareti', ask: 'Bahar çiçekleri bütün kovanı besledi. Çayırın ortasına teşekkür işareti koymak için bir altın polen, altı nektar ve dört reçine getir.', amounts: { golden: 1, nectar: 6, resin: 4 }, reward: { gift: { honey: 5 } }, thanks: 'İşaret güneşte parladı; çayırın emeği herkesçe hatırlandı.' }),
]

/** Chapters one through seven, back to back. */
export const STORY: RequestDef[] = [...CHAPTER_ONE, ...CHAPTER_TWO, ...CHAPTER_THREE, ...CHAPTER_FOUR, ...CHAPTER_FIVE, ...CHAPTER_SIX, ...CHAPTER_SEVEN]

const WISH_TITLES = ['Küçük bir dilek', 'Tatlı bir şey', 'Yatakhaneye', 'Rahat bir akşam', 'Bahar temizliği', 'Özlem Hoca’yla çay', 'İçimden geldi']
const WISH_ASKS = [
  'Acele yok; vaktin olunca bunları getirebilir misin?',
  'Minikler yine acıkmış. Getirmen mümkün mü?',
  'Koloniye küçük bir ikram hazırlıyorum.',
  'Depoya birkaç şey ekleyebilir misin?',
]

/** Endless requests after chapter one: modest asks that slowly grow, with a gift back. */
export function littleWish(n: number): RequestDef {
  const step = Math.min(10, Math.floor(n / 2))
  const pick = (salt: number) => hash2(n, salt, 4242)
  const amounts: Amounts = { honey: 5 + step }
  if (pick(1) < 0.6) amounts.beebread = 2 + Math.floor(step / 2)
  if (pick(2) < 0.5) amounts.wax = 2 + Math.floor(step / 3)
  if (pick(3) < 0.4) amounts.golden = 1 + Math.floor(step / 5)
  return {
    id: `wish-${n}`,
    title: WISH_TITLES[Math.floor(pick(4) * WISH_TITLES.length)]!,
    ask: WISH_ASKS[Math.floor(pick(5) * WISH_ASKS.length)]!,
    goals: [{ kind: 'deliver', amounts }],
    reward: pick(6) < 0.5 ? { storage: 5 } : { gift: { wax: 2 + Math.floor(step / 2), beebread: 1 } },
    thanks: 'Teşekkür ederim, canım. Kovan neşeyle vızıldıyor.',
  }
}

/** The request at position `i` in the whole sequence. */
export function requestAt(i: number): RequestDef {
  return i < STORY.length ? STORY[i]! : littleWish(i - STORY.length)
}
