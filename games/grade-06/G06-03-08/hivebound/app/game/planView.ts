import * as THREE from 'three'
import { buildBeeVariant } from '~/game/beeVariants'
import { type Hex, hexToWorld } from '~/utils/hex'

/*
 * The planning task in the world: the task's flowers, the two flight paths as dotted trails,
 * the friend bee that flies the tried plan, and the flight itself along a list of stops.
 */

const SPEED = 2.9 // world units per second
export const FLIGHT_ALT = 1.0
const HIVE_TOP_Y = 1.55

const LOOKS = {
  daisy: { petal: '#ffffff', centre: '#ffc933', petals: 9, size: 1 },
  clover: { petal: '#c98be8', centre: '#8e56b5', petals: 6, size: 0.95 },
  poppy: { petal: '#ff6b5e', centre: '#4a2a24', petals: 5, size: 1.05 },
  sunflower: { petal: '#ffcf2e', centre: '#7a4a1e', petals: 14, size: 1.65 },
} as const

const mat = (color: string) => new THREE.MeshStandardMaterial({ color, roughness: 0.75 })

/** Frees the GPU buffers of everything under a node (flowers and props are built per task). */
function disposeTree(root: THREE.Object3D) {
  root.traverse((o) => {
    if (!(o instanceof THREE.Mesh)) return
    o.geometry.dispose()
    ;(o.material as THREE.Material).dispose()
  })
}

/** What a step of the plan does to its place, so a wrong plan shows its own consequence. */
export type PlanEffect = 'done' | 'spill' | 'tumble' | 'wilt' | 'shake'
interface Running { target: THREE.Object3D, kind: PlanEffect, t: number, wait: number, extra: THREE.Mesh | null, x: number }

function buildFlower(look: keyof typeof LOOKS): THREE.Group {
  const style = LOOKS[look]
  const group = new THREE.Group()
  const height = look === 'sunflower' ? 0.95 : 0.45
  const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.06, height, 10), mat('#5da84f'))
  stem.position.y = height / 2
  group.add(stem)
  for (const side of [-1, 1]) {
    const leaf = new THREE.Mesh(new THREE.SphereGeometry(0.16, 12, 8), mat('#6fbb5c'))
    leaf.scale.set(1.3, 0.25, 0.7)
    leaf.position.set(side * 0.19, height * 0.35, 0)
    leaf.rotation.z = side * 0.45
    group.add(leaf)
  }
  const head = new THREE.Group()
  head.position.y = height
  head.rotation.x = 0.35 // tipped towards the camera
  const petalGeo = new THREE.SphereGeometry(0.17, 14, 10)
  const petalMat = mat(style.petal)
  for (let i = 0; i < style.petals; i++) {
    const a = (i / style.petals) * Math.PI * 2
    const petal = new THREE.Mesh(petalGeo, petalMat)
    petal.scale.set(1.25, 0.3, style.petals > 7 ? 0.55 : 0.95)
    petal.position.set(Math.cos(a) * 0.23, 0, Math.sin(a) * 0.23)
    petal.rotation.y = -a
    head.add(petal)
  }
  const centre = new THREE.Mesh(new THREE.SphereGeometry(0.17, 16, 12), mat(style.centre))
  centre.scale.y = 0.6
  centre.position.y = 0.04
  head.add(centre)
  head.scale.setScalar(style.size)
  group.add(head)
  group.traverse((o) => { if (o instanceof THREE.Mesh) o.castShadow = true })
  return group
}

/** A place of a task: a flower, or a thing the task talks about. */
function buildSite(look: string): THREE.Group {
  if (look in LOOKS) return buildFlower(look as keyof typeof LOOKS)
  const group = new THREE.Group()
  const add = (geo: THREE.BufferGeometry, color: string, x: number, y: number, z: number) => {
    const m = new THREE.Mesh(geo, mat(color))
    m.position.set(x, y, z)
    m.castShadow = true
    group.add(m)
    return m
  }
  const hex = (r: number, h: number) => new THREE.CylinderGeometry(r, r, h, 6)
  if (look === 'water') {
    add(new THREE.CylinderGeometry(0.42, 0.3, 0.22, 24), '#c9a06a', 0, 0.11, 0)
    add(new THREE.CylinderGeometry(0.36, 0.36, 0.04, 24), '#58b7ea', 0, 0.23, 0)
    add(new THREE.SphereGeometry(0.12, 16, 12), '#8fd3f7', 0.05, 0.48, 0).scale.y = 1.35
  }
  else if (look === 'comb') {
    for (const [x, y] of [[-0.22, 0.2], [0.22, 0.2], [0, 0.55]] as const) {
      add(hex(0.24, 0.22), '#f2b233', x, y, 0).rotation.x = Math.PI / 2
      add(hex(0.13, 0.24), '#a9691c', x, y, 0).rotation.x = Math.PI / 2
    }
  }
  else if (look === 'wax') {
    add(hex(0.34, 0.24), '#ffd873', 0, 0.12, 0)
    add(hex(0.26, 0.22), '#f6c65a', 0.06, 0.35, 0.02)
    add(hex(0.16, 0.2), '#efb84a', 0, 0.56, 0)
  }
  else if (look === 'leaf') {
    for (let i = 0; i < 3; i++) {
      const leaf = add(new THREE.SphereGeometry(0.34, 16, 10), ['#6fbb5c', '#8ccc63', '#5da84f'][i]!, Math.cos(i * 2.1) * 0.2, 0.12 + i * 0.07, Math.sin(i * 2.1) * 0.2)
      leaf.scale.set(1.2, 0.18, 0.62)
      leaf.rotation.y = -i * 2.1
    }
  }
  else if (look === 'lantern') {
    add(new THREE.CylinderGeometry(0.05, 0.07, 0.5, 10), '#8a5a34', 0, 0.25, 0)
    const glow = add(new THREE.SphereGeometry(0.22, 20, 14), '#ffd34d', 0, 0.66, 0)
    ;(glow.material as THREE.MeshStandardMaterial).emissive.set('#ff9f1a')
    add(new THREE.ConeGeometry(0.22, 0.18, 12), '#c8462b', 0, 0.94, 0)
  }
  else if (look === 'note') {
    add(new THREE.CylinderGeometry(0.05, 0.05, 0.55, 10), '#8a5a34', 0, 0.27, 0)
    const board = add(new THREE.BoxGeometry(0.66, 0.46, 0.07), '#f7e6c4', 0, 0.7, 0)
    board.rotation.x = -0.25
    for (const y of [0.8, 0.7, 0.6]) add(new THREE.BoxGeometry(0.44, 0.035, 0.02), '#8a6a4a', 0, y, 0.06 - (y - 0.7) * 0.25)
  }
  else {
    add(new THREE.DodecahedronGeometry(0.34), '#b9b2a6', -0.08, 0.26, 0)
    add(new THREE.DodecahedronGeometry(0.22), '#9d968c', 0.27, 0.17, 0.12)
    add(new THREE.DodecahedronGeometry(0.16), '#cfc8bb', 0.05, 0.56, -0.02)
  }
  group.scale.setScalar(1.12)
  return group
}

/** A trail of round dots on the ground along a list of points. */
function buildTrail(color: string, size: number) {
  const mesh = new THREE.InstancedMesh(
    new THREE.CircleGeometry(size, 14).rotateX(-Math.PI / 2),
    new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.95, depthTest: false, depthWrite: false }),
    160,
  )
  mesh.count = 0
  mesh.renderOrder = 4
  mesh.frustumCulled = false
  return mesh
}

const m4 = new THREE.Matrix4()
function layTrail(mesh: THREE.InstancedMesh, points: THREE.Vector3[], shift: number) {
  let n = 0
  for (let i = 1; i < points.length; i++) {
    const a = points[i - 1]!
    const b = points[i]!
    const dx = b.x - a.x
    const dz = b.z - a.z
    const len = Math.hypot(dx, dz)
    // Each direction keeps to its own side, so going and coming back stay two visible trails.
    const sx = (-dz / len) * shift
    const sz = (dx / len) * shift
    for (let d = 0.6; d < len - 0.5 && n < 160; d += 0.34) {
      const u = d / len
      m4.makeTranslation(a.x + dx * u + sx, THREE.MathUtils.lerp(a.y, b.y, u) + 0.12, a.z + dz * u + sz)
      mesh.setMatrixAt(n++, m4)
    }
  }
  mesh.count = n
  mesh.instanceMatrix.needsUpdate = true
}

interface Flight { points: THREE.Vector3[], leg: number, t: number, pause: number, onStop: (i: number) => void, onEnd: () => void }

export class PlanView {
  readonly group = new THREE.Group()
  readonly friend = buildBeeVariant('nocturnal')
  readonly center = new THREE.Vector3()
  private flowers = new THREE.Group()
  readonly garden = new THREE.Group()
  private triedTrail = buildTrail('#7b5bd6', 0.085)
  private planTrail = buildTrail('#e8730c', 0.1)
  private flight: Flight | null = null
  private byId = new Map<string, THREE.Group>()
  private effects: Running[] = []
  /** Helper bees for plans where several bees work at the same time. */
  readonly workers = [buildBeeVariant('nocturnal'), buildBeeVariant('nocturnal'), buildBeeVariant('nocturnal')]
  private errands: ({ from: THREE.Vector3, to: THREE.Vector3, t: number } | null)[] = [null, null, null]
  private top: (h: Hex) => number

  constructor(top: (h: Hex) => number) {
    this.top = top
    this.friend.root.visible = false
    this.group.add(this.flowers, this.triedTrail, this.planTrail, this.friend.root)
    for (const w of this.workers) {
      w.root.visible = false
      this.group.add(w.root)
    }
  }

  /** Ground point of a place: the hive or a flower tile. */
  point(at: Hex, out = new THREE.Vector3()) {
    const { x, z } = hexToWorld(at)
    return out.set(x, at.q === 0 && at.r === 0 ? 0.2 : this.top(at), z)
  }

  /** Marks of solved tasks, on a ring round the hive: the results stay in the world. */
  setGarden(count: number) {
    while (this.garden.children.length > count) {
      const last = this.garden.children[this.garden.children.length - 1]!
      disposeTree(last)
      this.garden.remove(last)
    }
    const looks = ['daisy', 'clover', 'poppy', 'sunflower'] as const
    for (let i = this.garden.children.length; i < count; i++) {
      const flower = buildFlower(looks[i % looks.length]!)
      const a = i * 2.4
      const r = 2.1 + (i % 5) * 0.42
      flower.position.set(Math.cos(a) * r, 0.05, Math.sin(a) * r)
      flower.scale.setScalar(0.55)
      this.garden.add(flower)
    }
  }

  setSites(list: PlanSite[]) {
    this.effects = []
    disposeTree(this.flowers)
    this.flowers.clear()
    this.byId.clear()
    const box = new THREE.Box3().expandByPoint(this.point({ q: 0, r: 0 }))
    for (const f of list) {
      const flower = buildSite(f.look)
      this.point(f, flower.position)
      this.flowers.add(flower)
      this.byId.set(f.id, flower)
      box.expandByPoint(flower.position)
    }
    box.getCenter(this.center)
    this.center.y = 0
    box.getSize(this.size)
  }

  readonly size = new THREE.Vector3()

  /** Plays the outcome of a step on its place, after the bee has had time to get there. */
  effect(id: string, kind: PlanEffect, wait = 0.7) {
    const target = this.byId.get(id)
    if (!target) return
    let extra: THREE.Mesh | null = null
    if (kind === 'spill' || kind === 'done') {
      extra = kind === 'spill'
        ? new THREE.Mesh(new THREE.CircleGeometry(0.5, 24).rotateX(-Math.PI / 2), mat('#f0a114'))
        : new THREE.Mesh(new THREE.TorusGeometry(0.55, 0.07, 10, 32).rotateX(Math.PI / 2), mat('#4fb548'))
      extra.position.copy(target.position)
      extra.position.y += 0.09
      extra.scale.setScalar(0.01)
      this.flowers.add(extra)
    }
    this.effects.push({ target, kind, t: 0, wait, extra, x: target.position.x })
  }

  private animateEffects(dt: number) {
    for (const e of this.effects) {
      if (e.wait > 0) {
        e.wait -= dt
        continue
      }
      e.t = Math.min(1, e.t + dt / 0.9)
      const o = e.target
      if (e.kind === 'spill') e.extra!.scale.setScalar(0.2 + e.t * 1.7)
      else if (e.kind === 'done') e.extra!.scale.setScalar(e.t)
      else if (e.kind === 'tumble') {
        o.rotation.z = -e.t * 1.7
        o.position.x = e.x + e.t * 0.7
      }
      else if (e.kind === 'wilt') {
        o.scale.y = 1.12 * (1 - 0.65 * e.t)
        o.rotation.z = e.t * 0.35
      }
      else o.position.x = e.x + (e.t < 1 ? Math.sin(e.t * 40) * 0.14 : 0)
    }
  }

  /** Sends a helper bee from the hive (or where it is) to a place; short stops before landing. */
  send(n: number, at: Hex, short = false) {
    const bee = this.workers[n]!
    if (!bee.root.visible) this.point({ q: 0, r: 0 }, bee.root.position).y += 1.4 + n * 0.25
    bee.root.visible = true
    const to = this.point(at).setY(this.point(at).y + 1.0)
    if (short) to.lerpVectors(bee.root.position, to, 0.62)
    this.errands[n] = { from: bee.root.position.clone(), to, t: 0 }
  }

  rest() {
    this.errands = [null, null, null]
    for (const w of this.workers) w.root.visible = false
  }

  /** Moves helper bees and outcomes; `dt` in seconds. */
  tick(dt: number) {
    this.errands.forEach((e, n) => {
      if (!e) return
      e.t = Math.min(1, e.t + dt / 0.8)
      const root = this.workers[n]!.root
      root.position.lerpVectors(e.from, e.to, e.t * e.t * (3 - 2 * e.t))
      root.position.y += Math.sin(Math.PI * e.t) * 0.5
      root.rotation.y = Math.atan2(e.to.x - e.from.x, e.to.z - e.from.z)
      if (e.t >= 1) this.errands[n] = null
    })
    this.animateEffects(dt)
  }

  private route(stops: Hex[]) {
    return [{ q: 0, r: 0 }, ...stops].map(s => this.point(s))
  }

  showTrails(tried: Hex[] | null, plan: Hex[] | null) {
    layTrail(this.triedTrail, tried ? this.route(tried) : [], 0.2)
    layTrail(this.planTrail, plan ? this.route(plan) : [], 0.2)
  }

  fly(stops: Hex[], onStop: (i: number) => void, onEnd: () => void) {
    this.flight = { points: this.route(stops), leg: 1, t: 0, pause: 0.35, onStop, onEnd }
  }

  stop() {
    this.flight = null
  }

  get flying() {
    return !!this.flight
  }

  /** Advances the flight and writes the flying bee's position. */
  update(dt: number, fast: boolean, out: THREE.Vector3) {
    const f = this.flight
    if (!f) return false
    const a = f.points[f.leg - 1]
    const b = f.points[f.leg]
    if (!a || !b) {
      this.flight = null
      f.onEnd()
      return false
    }
    if (f.pause > 0) f.pause -= dt
    else f.t += (dt * SPEED * (fast ? 1.6 : 1)) / Math.max(0.001, a.distanceTo(b))
    const u = Math.min(1, f.t)
    const e = u * u * (3 - 2 * u)
    out.lerpVectors(a, b, e)
    const hive = (p: THREE.Vector3) => p.x === 0 && p.z === 0
    const lift = THREE.MathUtils.lerp(hive(a) ? HIVE_TOP_Y : FLIGHT_ALT, hive(b) ? HIVE_TOP_Y : FLIGHT_ALT, e)
    out.y += lift + Math.sin(Math.PI * u) * 0.35
    if (u >= 1) {
      f.onStop(f.leg - 1)
      f.leg++
      f.t = 0
      f.pause = 0.45
    }
    return true
  }
}
