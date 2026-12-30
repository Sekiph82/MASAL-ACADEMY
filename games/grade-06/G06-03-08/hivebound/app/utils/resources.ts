import type { Tile } from './world'

/*
 * Resources, the tiles that yield them, hive buildings and upgrades.
 * Pure data + small helpers; state lives in stores/hive.ts.
 */

export type RawResource = 'nectar' | 'pollen' | 'water' | 'resin'
export type Product = 'honey' | 'beebread' | 'wax'
/** Rare finds only the player's own bee can pick up (never helpers, never a pouch). */
export type Treasure = 'golden'
export type Resource = RawResource | Product | Treasure
export type Amounts = Partial<Record<Resource, number>>

export const RAW_RESOURCES: RawResource[] = ['nectar', 'pollen', 'water', 'resin']
export const PRODUCTS: Product[] = ['honey', 'beebread', 'wax']
export const TREASURES: Treasure[] = ['golden']
export const ALL_RESOURCES: Resource[] = [...RAW_RESOURCES, ...PRODUCTS, ...TREASURES]

export const RESOURCE_INFO: Record<Resource, { name: string, color: string, blurb: string }> = {
  nectar: { name: 'nektar', color: '#ff9fb8', blurb: 'Çayır çiçeklerinden toplanan tatlı öz.' },
  pollen: { name: 'polen', color: '#ffc933', blurb: 'Çiçeklerden toplanan altın renkli toz.' },
  water: { name: 'su', color: '#6fb8ff', blurb: 'Göletlerden ve nilüferlerden gelen serin damlalar.' },
  resin: { name: 'reçine', color: '#c9803a', blurb: 'Ormandaki ağaçlardan akan yapışkan öz.' },
  honey: { name: 'bal', color: '#ffae1f', blurb: 'Bal Presi’nde nektardan üretilir.' },
  beebread: { name: 'arı ekmeği', color: '#e0a15a', blurb: 'Polen ve suyla pişen yumuşacık yiyecek.' },
  wax: { name: 'balmumu', color: '#fff0b8', blurb: 'Kovanı onarmak ve genişletmek için.' },
  golden: { name: 'altın polen', color: '#ffd84a', blurb: 'Uzak çiçeklerde ışıldayan, bulunması zor polen.' },
}

export function formatAmounts(a: Amounts) {
  return ALL_RESOURCES.filter(r => a[r]).map(r => `${a[r]} ${RESOURCE_INFO[r].name}`).join(', ')
}

/* ------------------------------------------------------------------ */
/* Where resources come from                                          */
/* ------------------------------------------------------------------ */

export interface TileSource {
  resource: RawResource
  /** Units the tile holds when full. */
  max: number
  /** Seconds to regrow one unit. */
  regen: number
}

export function tileSource(tile: Tile | undefined): TileSource | null {
  if (!tile || !tile.walkable) return null
  switch (tile.poi) {
    case 'sunflower': return { resource: 'nectar', max: 8, regen: 25 }
    case 'dandelion': return { resource: 'pollen', max: 8, regen: 25 }
    case 'pond': return { resource: 'water', max: 10, regen: 20 }
    case 'stump': return { resource: 'resin', max: 6, regen: 40 }
    case 'cottage': return { resource: 'nectar', max: 10, regen: 25 }
    case 'hollowoak': return { resource: 'resin', max: 8, regen: 35 }
    case 'moonwell': return { resource: 'water', max: 12, regen: 20 }
  }
  switch (tile.terrain) {
    case 'meadow': return { resource: 'nectar', max: 3, regen: 60 }
    case 'flowers': return { resource: 'pollen', max: 3, regen: 60 }
    case 'water': return { resource: 'water', max: 4, regen: 45 }
    case 'forest': return { resource: 'resin', max: 2, regen: 90 }
    // Beyond the mist, the land is richer.
    case 'lavender': return { resource: 'nectar', max: 5, regen: 50 }
    case 'amber': return { resource: 'resin', max: 4, regen: 60 }
    default: return null
  }
}

/* ------------------------------------------------------------------ */
/* Hive buildings                                                     */
/* ------------------------------------------------------------------ */

export type BuildingId = 'press' | 'kitchen' | 'waxworks' | 'larder' | 'room'

export interface Recipe {
  in: Amounts
  out: Amounts
  seconds: number
}

export interface BuildingDef {
  name: string
  blurb: string
  cost: Amounts
  recipe?: Recipe
  /** Extra storage per resource. */
  storage?: number
  /** Helper bees it can house. */
  housing?: number
}

export const BUILDINGS: Record<BuildingId, BuildingDef> = {
  press: {
    name: 'Bal Presi',
    blurb: 'Nektarı yavaşça sıkıp altın sarısı bala dönüştürür.',
    cost: { nectar: 6 },
    recipe: { in: { nectar: 3 }, out: { honey: 1 }, seconds: 20 },
  },
  kitchen: {
    name: 'Arı Ekmeği Fırını',
    blurb: 'Polen ve suyu yumuşacık arı ekmeğine dönüştürür.',
    cost: { honey: 4, pollen: 4 },
    recipe: { in: { pollen: 2, water: 1 }, out: { beebread: 1 }, seconds: 40 },
  },
  waxworks: {
    name: 'Balmumu Atölyesi',
    blurb: 'Reçineyi biraz balla eritip yapı balmumuna dönüştürür.',
    cost: { honey: 6, resin: 3 },
    recipe: { in: { resin: 2, honey: 1 }, out: { wax: 1 }, seconds: 50 },
  },
  larder: {
    name: 'Kiler Peteği',
    blurb: 'Her üründen daha fazlasını saklamak için ek petek gözü.',
    cost: { wax: 4 },
    storage: 40,
  },
  room: {
    name: 'Arı Yatakhanesi',
    blurb: 'Yardımcı arılar için dört sıcacık yatak.',
    cost: { wax: 3, honey: 4 },
    housing: 4,
  },
}

export const BUILDING_LIST = Object.keys(BUILDINGS) as BuildingId[]

/** Finished goods a building can hold before someone collects them. */
export const TRAY_CAP = 10
/** Buildings catch up at most this long while the game is closed. */
export const OFFLINE_CAP_MS = 8 * 60 * 60 * 1000
export const BASE_STORAGE = 40
export const UNLOCK_CELL_COST: Amounts = { wax: 1 }

/* ------------------------------------------------------------------ */
/* Upgrades                                                           */
/* ------------------------------------------------------------------ */

export type UpgradeId = 'pouch' | 'wings' | 'gathering'

export interface UpgradeDef {
  name: string
  /** Describes the value at a level, e.g. "Holds 15". */
  describe: (value: number) => string
  /** Value at each level; level 0 is the start. */
  values: number[]
  /** Cost to go from level i to i + 1. */
  costs: Amounts[]
}

export const UPGRADES: Record<UpgradeId, UpgradeDef> = {
  pouch: {
    name: 'Daha büyük kese',
    describe: v => `${v} birim taşı`,
    values: [10, 15, 20, 30],
    costs: [{ honey: 4 }, { honey: 8, beebread: 2 }, { honey: 15, beebread: 5, wax: 3 }],
  },
  wings: {
    name: 'Daha güçlü kanatlar',
    describe: v => `%${Math.round(v * 100)} uçuş hızı`,
    values: [1, 1.15, 1.3, 1.5],
    costs: [{ beebread: 3 }, { beebread: 6, honey: 4 }, { beebread: 10, wax: 4 }],
  },
  gathering: {
    name: 'Seri toplama',
    describe: v => `Birim başına ${v.toFixed(2).replace(/0$/, '')} sn`,
    values: [1.2, 0.95, 0.75, 0.55],
    costs: [{ honey: 3 }, { honey: 6, beebread: 3 }, { honey: 10, wax: 3 }],
  },
}

export const UPGRADE_LIST = Object.keys(UPGRADES) as UpgradeId[]
