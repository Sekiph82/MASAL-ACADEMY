import { fbm, hash2, mulberry32 } from './noise'
import { type Hex, hexDistance, hexKey, hexesInRange, hexToWorld } from './hex'

export type Terrain = 'hive' | 'clearing' | 'grass' | 'meadow' | 'flowers' | 'forest' | 'water' | 'edge' | 'lavender' | 'amber'

export interface Tile {
  q: number
  r: number
  key: string
  terrain: Terrain
  /** Top surface height in world units. */
  height: number
  /** 0..1 stable per-tile random, used for colour jitter and props. */
  rand: number
  poi?: PoiId
  walkable: boolean
  /** The ring of mist round the first island: impassable until chapter two lifts it. */
  gate?: boolean
  /** Beyond the mist (chapter two's land): hidden and closed until the mist lifts. */
  beyond?: boolean
}

export type PoiId =
  | 'signpost'
  | 'sunflower'
  | 'pond'
  | 'stump'
  | 'dandelion'
  | 'nest'
  | 'honeycomb'
  | 'mist'
  | 'cottage'
  | 'hollowoak'
  | 'moonwell'

export interface PoiDef {
  id: PoiId
  name: string
  terrain: Terrain[]
  ring: [number, number]
  journal: { title: string, body: string }
}

export const WORLD_SEED = 1337
/** The first island ends in a ring of mist at this distance. */
export const WORLD_RADIUS = 24
/** Chapter two's land lies between the mist and the far edge of the world. */
export const OUTER_RADIUS = 32
export const HOME: Hex = { q: 0, r: 0 }
/** Doorstep of the home hive: where the bee starts and returns to. */
export const DOORSTEP: Hex = { q: 0, r: 1 }
export const REVEAL_RADIUS = 2

export const TERRAIN_LABEL: Record<Terrain, string> = {
  hive: 'Vızır Vızır Merkez Kovan',
  clearing: 'Arıların Uçuş Garajı',
  grass: 'Pofuduk Çimen Pisti',
  meadow: 'Bal Kokulu Şenlik Çayırı',
  flowers: 'Nektar Büfesi',
  forest: 'Gıdıklayan Dallar Ormanı',
  water: 'Kurbağa Konserli Nilüfer Göleti',
  edge: '“Buradan Ötesi Sis!” Sınırı',
  lavender: 'Mor Mor Uçuş Tepeleri',
  amber: 'Çıtır Çıtır Kehribar Korusu',
}

export const POIS: PoiDef[] = [
  {
    id: 'signpost',
    name: 'Sağa Sola Şaşıran Direk',
    terrain: ['grass', 'meadow'],
    ring: [3, 4],
    journal: {
      title: 'Yönünü şaşırmış direk',
      body: 'Üç ok da başka yeri gösteriyor. Biri yalnızca “BAL?” diye soruyor. Bunu diken arı ya kaybolmuş ya da çok umutluymuş.',
    },
  },
  {
    id: 'sunflower',
    name: 'Kafası Bulutlara Değen Ayçiçeği',
    terrain: ['meadow', 'grass', 'flowers'],
    ring: [4, 6],
    journal: {
      title: 'Bulutlara selam veren ayçiçeği',
      body: 'Öyle kocaman ki kendi gölgesi var. Nektarı kızarmış ekmek gibi kokuyor. Kesemi boşalttım; yine dolu gelmek şart!',
    },
  },
  {
    id: 'pond',
    name: 'Kurbağa Konserli Nilüfer Göleti',
    terrain: ['water'],
    ring: [4, 9],
    journal: {
      title: 'Nilüfer minderleri',
      body: 'Nilüferler tam şekerleme boyunda. Bir kurbağa bana uzun uzun baktı, sonra hiçbir şey demedi. Galiba arkadaş olduk.',
    },
  },
  {
    id: 'dandelion',
    name: 'Hapşırınca Uçuşan Tohum Tepesi',
    terrain: ['flowers', 'meadow'],
    ring: [6, 9],
    journal: {
      title: 'Paraşütlü tohum tepesi',
      body: 'Her adımda minik paraşütler havalanıyor. Saymaya başladım; kırk ikide şaşırıp baştan başladım.',
    },
  },
  {
    id: 'stump',
    name: 'İçinde Minik Biri Yaşayan Kütük',
    terrain: ['forest'],
    ring: [5, 10],
    journal: {
      title: 'Mırıldayan kütük',
      body: 'Yastık gibi yumuşak ve hafifçe vızıldıyor. İçinde minicik biri yaşıyor; kapıya da selam niyetine bir parça balmumu bırakmış.',
    },
  },
  {
    id: 'nest',
    name: 'Komşu Arıların Biraz Dağınık Yuvası',
    terrain: ['forest', 'grass', 'meadow'],
    ring: [8, 11],
    journal: {
      title: 'Yeni arı komşular!',
      body: 'Burada tek başına duran başka bir kovan var. İçindeki arıların çizgileri değişik; bir de selam verirken komik vızıldıyorlar.',
    },
  },
  {
    id: 'honeycomb',
    name: 'Kayıp Petek Parçaları',
    terrain: ['grass', 'meadow', 'clearing', 'flowers'],
    ring: [9, 11],
    journal: {
      title: 'Çimenlerin altındaki eski petek',
      body: 'Çok eski petek parçaları yarıya kadar toprağa gömülmüş. Gözleri bizimkinden büyük. Bunu hangi dev arılar yaptı?',
    },
  },
  {
    id: 'mist',
    name: '“Dönüş Yok!” Diye Bağıran Sis',
    terrain: ['grass', 'meadow', 'flowers', 'forest', 'clearing'],
    ring: [WORLD_RADIUS - 1, WORLD_RADIUS - 1],
    journal: {
      title: 'Sis perdesinin kıyısı',
      body: 'Çayır birden bitiyor... Ötesinde ışıl ışıl bir sis var. Kanatlarım şimdilik oraya uçacak kadar güçlü değil.',
    },
  },
  // --- Beyond the mist (chapter two) ---
  {
    id: 'cottage',
    name: 'Mor Çatılı Minik Kovan Evi',
    terrain: ['lavender'],
    ring: [26, 28],
    journal: {
      title: 'Lavanta çatılı ev',
      body: 'Yuvarlakçık bir ev; lavanta çatısının altında kimsecikler yok. Paspasta eski harflerle “Arılar, hoş geldiniz!” yazıyor. Demek bizi bekleyen olmuş.',
    },
  },
  {
    id: 'hollowoak',
    name: 'İçi Vızıldayan Koca Meşe',
    terrain: ['amber'],
    ring: [27, 30],
    journal: {
      title: 'Koca meşenin sırrı',
      body: 'Gördüğüm en büyük ağaç! İçerisi sıcacık ve kovanımız gibi vızıldıyor. Burada eskiden arıların yaşadığına eminim.',
    },
  },
  {
    id: 'moonwell',
    name: 'Ay Işığı Fıskiyesi',
    terrain: ['water', 'lavender', 'grass'],
    ring: [28, 30],
    journal: {
      title: 'Ay Işığı Fıskiyesi',
      body: 'Durgun suyu göğü içine almış yuvarlak bir taş kuyu. Geceleri ayın minicik bir parçasını sakladığı söyleniyor.',
    },
  },
]

export const POI_BY_ID = Object.fromEntries(POIS.map(p => [p.id, p])) as Record<PoiId, PoiDef>

function pickTerrain(q: number, r: number, d: number): { terrain: Terrain, height: number } {
  if (d === 0) return { terrain: 'hive', height: 0.18 }
  if (d === WORLD_RADIUS || d >= OUTER_RADIUS) return { terrain: 'edge', height: 0 }
  if (d > WORLD_RADIUS) return pickBeyond(q, r)
  const { x, z } = hexToWorld({ q, r })
  const e = fbm(x * 0.09, z * 0.09, WORLD_SEED)
  const m = fbm(x * 0.12 + 40, z * 0.12 - 17, WORLD_SEED + 7)
  if (d <= 1) return { terrain: 'clearing', height: 0.06 }

  const step = 0.14
  if (m > 0.63 && d > 3) return { terrain: 'water', height: -0.1 }
  if (e > 0.6 && d > 2) return { terrain: 'forest', height: step * 2 }
  if (m < 0.36 && d > 2) return { terrain: 'flowers', height: step * (e > 0.45 ? 1 : 0) }
  if (e > 0.47) return { terrain: 'meadow', height: step }
  return { terrain: 'grass', height: 0 }
}

/** Chapter two's land: lavender heath, amber woods, meadow and a few pools. */
function pickBeyond(q: number, r: number): { terrain: Terrain, height: number } {
  const { x, z } = hexToWorld({ q, r })
  const e = fbm(x * 0.1 + 90, z * 0.1 - 33, WORLD_SEED + 21)
  const m = fbm(x * 0.13 - 12, z * 0.13 + 71, WORLD_SEED + 29)
  const step = 0.14
  if (m > 0.66) return { terrain: 'water', height: -0.1 }
  if (e > 0.55) return { terrain: 'amber', height: step * 2 }
  if (m < 0.44) return { terrain: 'lavender', height: step }
  if (e > 0.45) return { terrain: 'meadow', height: step }
  return { terrain: 'grass', height: 0 }
}

export interface World {
  tiles: Tile[]
  byKey: Map<string, Tile>
  pois: { id: PoiId, hex: Hex }[]
}

export function generateWorld(): World {
  const tiles: Tile[] = []
  const byKey = new Map<string, Tile>()
  // The first island is generated exactly as before (same order, so the same places land in
  // the same spots), then the land beyond the mist is appended after it.
  const beyond = hexesInRange(HOME, OUTER_RADIUS).filter(h => hexDistance(HOME, h) > WORLD_RADIUS)
  for (const h of [...hexesInRange(HOME, WORLD_RADIUS), ...beyond]) {
    const d = hexDistance(HOME, h)
    const { terrain, height } = pickTerrain(h.q, h.r, d)
    const t: Tile = {
      q: h.q,
      r: h.r,
      key: hexKey(h),
      terrain,
      height,
      rand: hash2(h.q, h.r, WORLD_SEED + 99),
      walkable: terrain !== 'edge' && terrain !== 'hive',
    }
    if (d === WORLD_RADIUS) t.gate = true
    if (d > WORLD_RADIUS) t.beyond = true
    tiles.push(t)
    byKey.set(t.key, t)
  }

  // Place points of interest deterministically.
  const rng = mulberry32(WORLD_SEED)
  const pois: World['pois'] = []
  const used = new Set<string>()
  for (const def of POIS) {
    let candidates = tiles.filter((t) => {
      const d = hexDistance(HOME, t)
      return d >= def.ring[0] && d <= def.ring[1] && def.terrain.includes(t.terrain) && !used.has(t.key)
    })
    // Keep POIs from bunching up.
    candidates = candidates.filter(t => pois.every(p => hexDistance(p.hex, t) >= 3))
    if (def.id === 'mist') candidates = candidates.filter(t => t.r < 0 && t.q >= -2 && t.q <= 4)
    if (!candidates.length) continue
    const pick = candidates[Math.floor(rng() * candidates.length)]!
    pick.poi = def.id
    used.add(pick.key)
    pois.push({ id: def.id, hex: { q: pick.q, r: pick.r } })
  }
  return { tiles, byKey, pois }
}

let cached: World | null = null
/** The world is deterministic, so every consumer shares one instance. */
export function useWorldData(): World {
  if (!cached) cached = generateWorld()
  return cached
}
