import * as THREE from 'three'
import { HONEY_BEE, buildBee, type BeeRig } from '~/game/bee'
import { HELPERS, buildHat, buildProp, mat } from '~/game/taskProps'
import { type Hex, hexToWorld } from '~/utils/hex'

/*
 * The planning task in the world: the task's flowers, the two flight paths as dotted trails,
 * the friend bee that flies the tried plan, and the flight itself along a list of stops.
 */

const SPEED = 2.9 // world units per second
export const FLIGHT_ALT = 1.0
const HIVE_TOP_Y = 1.55

/** Frees the GPU buffers of everything under a node (flowers and props are built per task). */
function disposeTree(root: THREE.Object3D) {
  root.traverse((o) => {
    if (!(o instanceof THREE.Mesh)) return
    o.geometry.dispose()
    ;(o.material as THREE.Material).dispose()
  })
}

/** What a step of the plan does to its place, so a wrong plan shows its own consequence. */
export type PlanEffect = 'done' | 'spill' | 'tumble' | 'wilt' | 'shake' | 'sneeze' | 'tear' | 'dark' | 'wake'
const LONG = 2.4 // seconds a consequence plays

interface Bit { mesh: THREE.Mesh, v: THREE.Vector3, gravity: number, grow: number, floor: number }
interface Running { target: THREE.Object3D, kind: PlanEffect, t: number, wait: number, bits: Bit[], home: THREE.Vector3, size: number }

/** A small helper bee with its own colour, size and hat, so the four are never mixed up. */
function helperBee(id: string): BeeRig {
  const h = HELPERS[id]!
  const rig = buildBee({ ...HONEY_BEE, colors: { ...HONEY_BEE.colors, body: h.color, belly: '#fff1c9' } })
  const hat = buildHat(h.hat)
  hat.scale.setScalar(1.15)
  rig.anchors.head.add(hat)
  rig.root.scale.setScalar(h.size)
  rig.root.visible = false
  return rig
}

const BIT = {
  drop: new THREE.SphereGeometry(0.09, 10, 8),
  puff: new THREE.SphereGeometry(0.2, 12, 10),
  chip: new THREE.BoxGeometry(0.17, 0.12, 0.06),
  disc: new THREE.CircleGeometry(0.5, 28).rotateX(-Math.PI / 2),
  ring: new THREE.TorusGeometry(0.6, 0.07, 8, 32).rotateX(Math.PI / 2),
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
export type PickKind = 'flag' | 'basket' | 'ring' | 'later'

export class PlanView {
  readonly group = new THREE.Group()
  readonly center = new THREE.Vector3()
  private flowers = new THREE.Group()
  private marks = new THREE.Group()
  private party = new THREE.Group()
  private partyT = -1
  readonly garden = new THREE.Group()
  private triedTrail = buildTrail('#7b5bd6', 0.085)
  private planTrail = buildTrail('#e8730c', 0.1)
  private flight: Flight | null = null
  private byId = new Map<string, THREE.Group>()
  private effects: Running[] = []
  /** The four helper bees of the stories. */
  readonly workers: Record<string, BeeRig> = Object.fromEntries(Object.keys(HELPERS).map(id => [id, helperBee(id)]))
  private errands: Record<string, { from: THREE.Vector3, to: THREE.Vector3, t: number } | null> = {}
  private slips: Record<string, number> = {}
  private top: (h: Hex) => number

  constructor(top: (h: Hex) => number) {
    this.top = top
    this.group.add(this.flowers, this.marks, this.party, this.triedTrail, this.planTrail)
    for (const w of Object.values(this.workers)) this.group.add(w.root)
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
    const looks = ['daisy', 'clover', 'poppy', 'sunflower']
    for (let i = this.garden.children.length; i < count; i++) {
      const flower = buildProp(looks[i % looks.length]!)
      const a = i * 2.4
      const r = 4.6 + (i % 5) * 0.45
      flower.position.set(Math.cos(a) * r, 0.05, Math.sin(a) * r)
      flower.scale.setScalar(0.5)
      this.garden.add(flower)
    }
  }

  private clearEffects() {
    for (const e of this.effects) for (const b of e.bits) {
      this.group.remove(b.mesh)
      ;(b.mesh.material as THREE.Material).dispose()
    }
    this.effects = []
    this.slips = {}
  }

  /** The places of the current step, plus someone far away who is only looked at. */
  setSites(list: PlanSite[], far?: { q: number, r: number }) {
    this.clearEffects()
    disposeTree(this.flowers)
    this.flowers.clear()
    this.byId.clear()
    this.setPicks([], 'ring')
    const box = new THREE.Box3().expandByPoint(this.point({ q: 0, r: 0 }))
    for (const f of list) {
      const prop = buildProp(f.look)
      this.point(f, prop.position)
      this.flowers.add(prop)
      this.byId.set(f.id, prop)
      box.expandByPoint(prop.position)
    }
    if (far) {
      const sick = buildProp('sickbee')
      this.point(far, sick.position)
      this.flowers.add(sick)
      box.expandByPoint(sick.position)
    }
    box.getCenter(this.center)
    this.center.y = 0
    box.getSize(this.size)
  }

  readonly size = new THREE.Vector3()

  /** A moved thing stands beside its new place. */
  moveTo(id: string, at: Hex) {
    const prop = this.byId.get(id)
    if (!prop) return
    this.point(at, prop.position)
    prop.position.x += 0.5
    prop.position.z += 0.45
  }

  /** World boxes of the things of the task, for the camera and for the name tags. */
  boxes() {
    const out: { id: string, box: THREE.Box3 }[] = []
    for (const [id, prop] of this.byId) out.push({ id, box: new THREE.Box3().setFromObject(prop) })
    for (const child of this.flowers.children) if (![...this.byId.values()].includes(child as THREE.Group)) out.push({ id: 'far', box: new THREE.Box3().setFromObject(child) })
    const hive = this.point({ q: 0, r: 0 })
    out.push({ id: 'hive', box: new THREE.Box3(new THREE.Vector3(-0.85, hive.y, -0.85), new THREE.Vector3(0.85, hive.y + 1.9, 0.85)) })
    return out
  }

  /** Shows the chosen things in the world: flags on closed places, a filling basket, rings. */
  setPicks(ids: string[], kind: PickKind) {
    disposeTree(this.marks)
    this.marks.clear()
    let basket: THREE.Group | null = null
    if (kind === 'basket') {
      basket = new THREE.Group()
      basket.position.set(0, 0.25, 2.2)
      const side = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 0.55, 0.35, 20, 1, true), mat('#b8793f'))
      side.material.side = THREE.DoubleSide
      const floor = new THREE.Mesh(new THREE.CylinderGeometry(0.56, 0.56, 0.05, 20), mat('#8a5a34'))
      floor.position.y = -0.15
      const handle = new THREE.Mesh(new THREE.TorusGeometry(0.7, 0.05, 8, 24, Math.PI), mat('#8a5a34'))
      handle.position.y = 0.15
      basket.add(side, floor, handle)
      this.marks.add(basket)
    }
    ids.forEach((id, i) => {
      const at = this.byId.get(id)
      if (!at) return
      if (basket) {
        const copy = at.clone(true)
        copy.traverse((o) => { if (o instanceof THREE.Mesh) { o.geometry = o.geometry.clone(); o.material = (o.material as THREE.Material).clone() } })
        copy.scale.setScalar(0.6)
        copy.position.set(((i % 3) - 1) * 0.38, -0.1 + Math.floor(i / 3) * 0.3, (i % 2) * 0.18)
        basket.add(copy)
      }
      if (kind === 'flag') {
        const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.05, 1.9, 8), mat('#5a3a22'))
        pole.position.set(at.position.x + 0.45, at.position.y + 0.95, at.position.z + 0.2)
        const cloth = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.45, 0.04), mat('#e0301e'))
        cloth.position.set(pole.position.x - 0.4, at.position.y + 1.65, pole.position.z)
        this.marks.add(pole, cloth)
      }
      else {
        const ring = new THREE.Mesh(BIT.ring.clone(), mat(kind === 'later' ? '#7b5bd6' : '#ff9f1a'))
        ring.position.set(at.position.x, at.position.y + 0.08, at.position.z)
        this.marks.add(ring)
      }
    })
  }

  private bit(e: Running, geo: THREE.BufferGeometry, color: string, offset: [number, number, number], v: [number, number, number], gravity = 0, grow = 0, opacity = 1) {
    const m = mat(color)
    if (opacity < 1) {
      m.transparent = true
      m.opacity = opacity
      m.depthWrite = false
    }
    const mesh = new THREE.Mesh(geo, m)
    mesh.position.set(e.home.x + offset[0], e.home.y + offset[1], e.home.z + offset[2])
    mesh.visible = false
    this.group.add(mesh)
    e.bits.push({ mesh, v: new THREE.Vector3(...v), gravity, grow, floor: e.home.y + 0.06 })
  }

  /** Plays the outcome of a step on its place, after the bee has had time to get there. */
  effect(id: string, kind: PlanEffect, wait = 0.7) {
    const target = this.byId.get(id)
    if (!target) return
    const e: Running = { target, kind, t: 0, wait, bits: [], home: target.position.clone(), size: target.scale.x }
    const around = (n: number) => Array.from({ length: n }, (_, i) => [Math.cos(i * Math.PI * 2 / n), Math.sin(i * Math.PI * 2 / n), i] as const)
    if (kind === 'done') {
      this.bit(e, BIT.ring, '#4fb548', [0, 0.1, 0], [0, 0, 0], 0, 0.35)
      for (const [x, z] of around(6)) this.bit(e, BIT.drop, '#ffd12e', [x * 0.3, 0.5, z * 0.3], [x * 0.5, 1.6, z * 0.5], 2.6)
    }
    else if (kind === 'spill') {
      this.bit(e, BIT.disc, '#f0a114', [0, 0.09, 0], [0, 0, 0], 0, 1.6)
      for (const [x, z, i] of around(18)) this.bit(e, BIT.drop, i % 3 ? '#f4a51d' : '#ffc94a', [0, 0.7, 0], [x * (0.7 + (i % 3) * 0.45), 1.8 + (i % 4) * 0.5, z * (0.7 + (i % 3) * 0.45)], 4.2)
    }
    else if (kind === 'sneeze') {
      for (const [x, z, i] of around(14)) this.bit(e, BIT.puff, i % 2 ? '#c6e65a' : '#f2ffd0', [0, 0.8, 0], [x * (0.8 + (i % 3) * 0.35), 0.35 + (i % 4) * 0.25, z * (0.8 + (i % 3) * 0.35)], 0, 0.9, 0.75)
    }
    else if (kind === 'tear') {
      for (const [x, z, i] of around(18)) this.bit(e, BIT.chip, ['#b8793f', '#f4a51d', '#58b7ea', '#ffffff'][i % 4]!, [0, 0.7, 0], [x * (0.8 + (i % 3) * 0.4), 2.2 + (i % 4) * 0.45, z * (0.8 + (i % 3) * 0.4)], 4.6)
    }
    else if (kind === 'wilt') {
      for (const [x, z, i] of around(9)) this.bit(e, BIT.puff, '#a79c92', [x * 0.3, 0.9 + (i % 3) * 0.2, z * 0.3], [x * 0.25, 0.35, z * 0.25], 0, 0.5, 0.7)
    }
    else if (kind === 'dark') {
      this.bit(e, new THREE.SphereGeometry(1.4, 24, 16), '#14183a', [0, 0.5, 0], [0, 0, 0], 0, 0.3, 0.45)
    }
    else {
      for (const [x, z] of around(7)) this.bit(e, BIT.drop, '#ffffff', [x * 0.45, 1.0, z * 0.45], [x * 0.9, 0.9, z * 0.9], 2.2)
    }
    this.effects.push(e)
  }

  private animateEffects(dt: number) {
    for (const e of this.effects) {
      if (e.wait > 0) {
        e.wait -= dt
        continue
      }
      const before = e.t
      e.t = Math.min(LONG, e.t + dt)
      const u = e.t / LONG
      const fast = Math.min(1, e.t / 0.9)
      for (const b of e.bits) {
        b.mesh.visible = true
        if (e.t === before) continue
        b.v.y -= b.gravity * dt
        b.mesh.position.addScaledVector(b.v, dt)
        if (b.gravity && b.mesh.position.y < b.floor) {
          b.mesh.position.y = b.floor
          b.v.set(0, 0, 0)
        }
        if (b.grow) b.mesh.scale.setScalar(0.35 + Math.min(1, u * 1.6) * b.grow * 1.6)
        if (b.gravity) b.mesh.rotation.x += dt * 5
      }
      const o = e.target
      const s = e.size
      if (e.kind === 'tumble') {
        o.rotation.z = -fast * Math.PI * 2 * 1.25
        // Rolls towards the middle of the task, so it stays on the screen.
        o.position.x = e.home.x + fast * 1.1 * (e.home.x > this.center.x ? -1 : 1)
        o.position.y = e.home.y + Math.abs(Math.sin(fast * Math.PI * 2)) * 0.7
      }
      else if (e.kind === 'wilt') {
        o.scale.y = s * (1 - 0.6 * fast)
        o.rotation.z = fast * 0.4
      }
      else if (e.kind === 'tear') o.scale.set(s * (1 + 0.45 * fast), s * (1 - 0.55 * fast), s * (1 + 0.45 * fast))
      else if (e.kind === 'sneeze') o.scale.setScalar(s * (1 + Math.max(0, Math.sin(e.t * 9)) * 0.28 * (1 - u)))
      else if (e.kind === 'done' || e.kind === 'wake') o.position.y = e.home.y + Math.abs(Math.sin(e.t * 7)) * 0.3 * (1 - u)
      else o.position.x = e.home.x + Math.sin(e.t * 30) * 0.2 * (1 - u)
    }
  }

  /** The good ending: the hive lights up and the brood jumps and eats. */
  celebrate() {
    this.calm()
    this.partyT = 0
    const glow = new THREE.Mesh(new THREE.SphereGeometry(1.5, 24, 16), new THREE.MeshBasicMaterial({ color: '#ffd34d', transparent: true, opacity: 0.35, depthWrite: false }))
    glow.position.y = 0.9
    // Yeni bir ışık eklenmez: sahnedeki bütün gölgelendiriciler yeniden derlenip oyun takılırdı.
    this.party.add(glow)
    for (let i = 0; i < 4; i++) {
      const larva = new THREE.Group()
      const body = new THREE.Mesh(new THREE.SphereGeometry(0.22, 16, 12), mat('#fff3d6'))
      body.scale.y = 1.25
      larva.add(body)
      for (const x of [-0.07, 0.07]) {
        const eye = new THREE.Mesh(new THREE.SphereGeometry(0.035, 8, 6), mat('#3d2108'))
        eye.position.set(x, 0.08, 0.2)
        larva.add(eye)
      }
      const mouth = new THREE.Mesh(new THREE.TorusGeometry(0.055, 0.018, 6, 12), mat('#c8462b'))
      mouth.position.set(0, -0.04, 0.21)
      const drop = new THREE.Mesh(BIT.drop, mat('#f4a51d'))
      drop.position.set(0, 0.45, 0.2)
      larva.add(mouth, drop)
      larva.position.set(-1.5 + i, 0.5, 1.75)
      this.party.add(larva)
    }
  }

  calm() {
    this.partyT = -1
    this.party.traverse((o) => { if (o instanceof THREE.Mesh) (o.material as THREE.Material).dispose() })
    this.party.clear()
  }

  private animateParty(dt: number) {
    if (this.partyT < 0) return
    this.partyT += dt
    const t = this.partyT
    this.party.children.forEach((o, i) => {
      if (o instanceof THREE.Group) {
        o.position.y = 0.5 + Math.abs(Math.sin(t * 6 + i)) * 0.45
        const drop = o.children[o.children.length - 1]!
        drop.position.y = 0.45 - (t % 0.8) * 0.55
        o.scale.setScalar(1 + Math.min(0.35, t * 0.15))
      }
      else if (o instanceof THREE.Mesh) o.scale.setScalar(1 + Math.sin(t * 4) * 0.09)
    })
  }

  /** Sends a helper bee from the hive (or where it is) to a place; short stops before landing. */
  send(id: string, at: Hex, short = false) {
    const bee = this.workers[id]!
    if (!bee.root.visible) this.point({ q: 0, r: 0 }, bee.root.position).y += 1.6 + Object.keys(this.workers).indexOf(id) * 0.2
    bee.root.visible = true
    const to = this.point(at).setY(this.point(at).y + 1.45)
    to.z += 0.35
    if (short) to.lerpVectors(bee.root.position, to, 0.62)
    this.errands[id] = { from: bee.root.position.clone(), to, t: 0 }
  }

  /** The bee at a bad step loses its balance: it spins and drops. */
  slip(id: string, wait = 0.9) {
    this.slips[id] = -wait
  }

  rest() {
    this.errands = {}
    this.slips = {}
    for (const w of Object.values(this.workers)) {
      w.root.visible = false
      w.root.rotation.set(0, 0, 0)
    }
  }

  /** Moves helper bees and outcomes; `dt` in seconds. */
  tick(dt: number) {
    for (const [id, e] of Object.entries(this.errands)) {
      if (!e) continue
      e.t = Math.min(1, e.t + dt / 0.8)
      const root = this.workers[id]!.root
      root.position.lerpVectors(e.from, e.to, e.t * e.t * (3 - 2 * e.t))
      root.position.y += Math.sin(Math.PI * e.t) * 0.5
      root.rotation.y = e.t < 1 ? Math.atan2(e.to.x - e.from.x, e.to.z - e.from.z) : 0
      if (e.t >= 1) this.errands[id] = null
    }
    for (const id of Object.keys(this.slips)) {
      const t = this.slips[id]! + dt
      this.slips[id] = t
      if (t <= 0 || t > LONG) continue
      const root = this.workers[id]!.root
      root.rotation.z = Math.min(1, t / 1.1) * Math.PI * 2 + (t > 1.1 ? Math.PI / 2 : 0)
      if (t > 1.1) root.position.y = Math.max(0.75, root.position.y - dt * 3)
    }
    this.animateEffects(dt)
    this.animateParty(dt)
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
