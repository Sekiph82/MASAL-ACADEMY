export interface FreshTransferScenario {
  id: string
  destination: string
  item: string
  need: number
  nearA: number
  nearADistance: number
  nearB: number
  nearBDistance: number
  far: number
  farDistance: number
}

export const FRESH_TRANSFER_SCENARIOS: FreshTransferScenario[] = [
  {
    id: 'library-books',
    destination: 'mahallenin gezici kitaplığına',
    item: 'kitap',
    need: 10,
    nearA: 6,
    nearADistance: 1,
    nearB: 4,
    nearBDistance: 2,
    far: 10,
    farDistance: 4,
  },
  {
    id: 'school-garden-water',
    destination: 'okul bahçesine',
    item: 'suluk',
    need: 8,
    nearA: 5,
    nearADistance: 2,
    nearB: 4,
    nearBDistance: 3,
    far: 8,
    farDistance: 6,
  },
  {
    id: 'greenhouse-seeds',
    destination: 'sera bahçesine',
    item: 'tohum paketi',
    need: 7,
    nearA: 4,
    nearADistance: 2,
    nearB: 4,
    nearBDistance: 3,
    far: 7,
    farDistance: 4,
  },
  {
    id: 'schoolyard-pots',
    destination: 'okulun bitki köşesine',
    item: 'saksı',
    need: 9,
    nearA: 4,
    nearADistance: 1,
    nearB: 4,
    nearBDistance: 2,
    far: 9,
    farDistance: 4,
  },
]

export function transferResultKeys(scenario: FreshTransferScenario) {
  return {
    near: `near-${scenario.nearA + scenario.nearB}-${(scenario.nearADistance + scenario.nearBDistance) * 2}`,
    far: `far-${scenario.far}-${scenario.farDistance * 2}`,
    singleNear: `single-${scenario.nearA}-${scenario.nearADistance * 2}`,
  }
}

export function transferExpectedPlan(scenario: FreshTransferScenario): 'near' | 'far' {
  const nearEnough = scenario.nearA + scenario.nearB >= scenario.need
  const farEnough = scenario.far >= scenario.need
  const nearSteps = (scenario.nearADistance + scenario.nearBDistance) * 2
  const farSteps = scenario.farDistance * 2
  if (nearEnough && (!farEnough || nearSteps < farSteps)) return 'near'
  return 'far'
}

export function transferPrompt(scenario: FreshTransferScenario) {
  return `${scenario.destination} ${scenario.need} ${scenario.item} götürmen gerekiyor. Yakın istasyonların birinde ${scenario.nearA} ${scenario.item} var ve istasyon ${scenario.nearADistance} yol adımı uzakta; diğer yakın istasyonda ${scenario.nearB} ${scenario.item} var ve istasyon ${scenario.nearBDistance} yol adımı uzakta. Uzak istasyonda ${scenario.far} ${scenario.item} var ve istasyon ${scenario.farDistance} yol adımı uzakta. Her teslimat için hedefe gidip geri dön. İhtiyacı karşılayan en kısa plan hangisi?`
}

export function transferAnswerOptions(scenario: FreshTransferScenario, target: 'near' | 'far') {
  const keys = transferResultKeys(scenario)
  const nearCount = scenario.nearA + scenario.nearB
  const nearSteps = (scenario.nearADistance + scenario.nearBDistance) * 2
  const farSteps = scenario.farDistance * 2
  const singleSteps = scenario.nearADistance * 2
  return target === 'near'
    ? [
        { value: keys.near, label: `Toplam ${nearCount} ${scenario.item}; iki gidiş-dönüş ${nearSteps} adım.` },
        { value: keys.far, label: `${scenario.far} ${scenario.item}; gidiş-dönüş ${farSteps} adım.` },
        { value: keys.singleNear, label: `${scenario.nearA} ${scenario.item}; gidiş-dönüş ${singleSteps} adım.` },
      ]
    : [
        { value: keys.far, label: `${scenario.far} ${scenario.item}; gidiş-dönüş ${farSteps} adım.` },
        { value: keys.near, label: `Toplam ${nearCount} ${scenario.item}; iki gidiş-dönüş ${nearSteps} adım.` },
        { value: keys.singleNear, label: `${scenario.nearA} ${scenario.item}; gidiş-dönüş ${singleSteps} adım.` },
      ]
}
