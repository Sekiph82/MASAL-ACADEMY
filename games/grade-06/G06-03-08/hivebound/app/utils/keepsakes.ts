import type { PoiId } from './world'

/*
 * Keepsakes: little things to wear, found at each place on the island (and one from the
 * Queen). One per slot can be worn at a time.
 */

export type KeepsakeSlot = 'head' | 'face' | 'neck' | 'side' | 'back' | 'tail'

export type KeepsakeId =
  | 'specs'
  | 'sunflower'
  | 'lilypad'
  | 'dandelion'
  | 'acorn'
  | 'satchel'
  | 'oldcrown'
  | 'mistscarf'
  | 'ribbon'
  | 'sprig'
  | 'leafcape'
  | 'locket'
  | 'starpin'

export interface KeepsakeDef {
  name: string
  blurb: string
  slot: KeepsakeSlot
  /** Where it's found: a place, or a gift from the Queen. */
  from: PoiId | 'queen'
}

export const KEEPSAKES: Record<KeepsakeId, KeepsakeDef> = {
  specs: { name: 'Kaşif Gözlüğü', blurb: 'Eski yön direğinde asılı duran yuvarlak gözlük. Her şeyi bulmak biraz daha kolay görünüyor.', slot: 'face', from: 'signpost' },
  sunflower: { name: 'Ayçiçeği Tokası', blurb: 'Kocaman ayçiçeğinden minicik bir çiçek; anteninin yanına takmalık.', slot: 'head', from: 'sunflower' },
  lilypad: { name: 'Nilüfer Şapkası', blurb: 'Üstünde çiçek açmış, minicik ve yaylanan bir nilüfer yaprağı. Kurbağa ısrar etti.', slot: 'head', from: 'pond' },
  dandelion: { name: 'Karahindiba Püfü', blurb: 'Ne hikmetse hiç uçup gitmeyen koca bir karahindiba pufu.', slot: 'head', from: 'dandelion' },
  acorn: { name: 'Meşe Palamudu Şapkası', blurb: 'Yosunlu kütüğün kapısının önünde duruyordu. Tam üstüme oldu.', slot: 'head', from: 'stump' },
  satchel: { name: 'Yaban Arısı Çantası', blurb: 'Güzel düşünceler taşımak için yaban arılarının ördüğü minicik çanta.', slot: 'side', from: 'nest' },
  oldcrown: { name: 'Eski Petek Tacı', blurb: 'Eski peteğin içinden çıktı. Takmış olan kişi minicik ama çok önemliymiş.', slot: 'head', from: 'honeycomb' },
  mistscarf: { name: 'Sis Fuları', blurb: 'Dünyanın kıyısındaki ışıltıdan dokunmuş; serin ve yumuşacık.', slot: 'neck', from: 'mist' },
  ribbon: { name: 'Kraliçenin Kurdeleciği', blurb: 'Çok yardımsever bir arıya Kraliçe’nin teşekkür hediyesi.', slot: 'tail', from: 'queen' },
  sprig: { name: 'Lavanta Dalı', blurb: 'Kulübenin pencere saksısından. Anteninin arkasına takınca uyku gibi kokuyor.', slot: 'head', from: 'cottage' },
  leafcape: { name: 'Kehribar Yaprak Pelerini', blurb: 'Oyuk Meşe’den koca, ışıl ışıl bir yaprak; minicik pelerin gibi.', slot: 'back', from: 'hollowoak' },
  locket: { name: 'Ay Kuyusu Madalyonu', blurb: 'Ay Kuyusu’ndan minicik gümüş madalyon. Hava karardıktan sonra usulca parlar.', slot: 'neck', from: 'moonwell' },
  starpin: { name: 'Yıldız İğnesi', blurb: 'En uzağa uçan arıya Kraliçe’nin yıldızı.', slot: 'head', from: 'queen' },
}

export const KEEPSAKE_LIST = Object.keys(KEEPSAKES) as KeepsakeId[]

export const KEEPSAKE_BY_POI: Partial<Record<PoiId, KeepsakeId>> = Object.fromEntries(
  KEEPSAKE_LIST.filter(id => KEEPSAKES[id].from !== 'queen').map(id => [KEEPSAKES[id].from, id]),
)
