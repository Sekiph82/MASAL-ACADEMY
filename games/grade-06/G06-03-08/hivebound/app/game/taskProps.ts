import * as THREE from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'

/*
 * The things the tasks talk about, each its own small object built from primitives, so a
 * honey jar looks like a honey jar and a broom like a broom. `look` comes from public/tasks.js.
 */

export const mat = (color: string, glow?: string) => new THREE.MeshStandardMaterial({ color, roughness: 0.72, ...(glow ? { emissive: new THREE.Color(glow), emissiveIntensity: 0.7 } : {}) })

type Put = (geo: THREE.BufferGeometry, color: string, x: number, y: number, z: number, glow?: string) => THREE.Mesh

const cyl = (rt: number, rb: number, h: number, n = 16) => new THREE.CylinderGeometry(rt, rb, h, n)
const ball = (r: number) => new THREE.SphereGeometry(r, 16, 12)
const box = (w: number, h: number, d: number) => new THREE.BoxGeometry(w, h, d)
const cone = (r: number, h: number, n = 14) => new THREE.ConeGeometry(r, h, n)
const ring = (r: number, t: number, arc = Math.PI * 2) => new THREE.TorusGeometry(r, t, 8, 28, arc)
const hex = (r: number, h: number) => cyl(r, r, h, 6)

const FLOWERS: Record<string, [string, string, number, number, number]> = {
  daisy: ['#ffffff', '#ffc933', 9, 1, 0.45],
  clover: ['#c98be8', '#8e56b5', 6, 0.95, 0.45],
  poppy: ['#ff6b5e', '#4a2a24', 5, 1.05, 0.45],
  sunflower: ['#ffcf2e', '#7a4a1e', 14, 1.65, 0.95],
  rose: ['#e8356d', '#a11245', 7, 1.1, 0.55],
}

function flower(put: Put, g: THREE.Group, style: [string, string, number, number, number]) {
  const [petal, centre, petals, size, height] = style
  put(cyl(0.045, 0.06, height, 10), '#5da84f', 0, height / 2, 0)
  for (const side of [-1, 1]) {
    const leaf = put(ball(0.16), '#6fbb5c', side * 0.19, height * 0.35, 0)
    leaf.scale.set(1.3, 0.25, 0.7)
    leaf.rotation.z = side * 0.45
  }
  const head = new THREE.Group()
  head.position.y = height
  head.rotation.x = 0.35
  const geo = ball(0.17)
  const skin = mat(petal)
  for (let i = 0; i < petals; i++) {
    const a = (i / petals) * Math.PI * 2
    const p = new THREE.Mesh(geo, skin)
    p.scale.set(1.25, 0.3, petals > 7 ? 0.55 : 0.95)
    p.position.set(Math.cos(a) * 0.23, 0, Math.sin(a) * 0.23)
    p.rotation.y = -a
    head.add(p)
  }
  const c = new THREE.Mesh(ball(0.17), mat(centre))
  c.scale.y = 0.6
  c.position.y = 0.04
  head.add(c)
  head.scale.setScalar(size)
  g.add(head)
}

/** A bunch of thin stems, for herbs and straw. */
function tuft(put: Put, stem: string, tip: string, height: number, tips: number) {
  for (let i = 0; i < 9; i++) {
    const a = i * 2.4
    const r = 0.06 + (i % 3) * 0.09
    const s = put(cyl(0.02, 0.03, height, 6), stem, Math.cos(a) * r, height / 2, Math.sin(a) * r)
    s.rotation.set(Math.sin(a) * 0.3, 0, -Math.cos(a) * 0.3)
    for (let k = 0; k < tips; k++) put(ball(0.05), tip, Math.cos(a) * (r + 0.07), height - k * 0.11, Math.sin(a) * (r + 0.07))
  }
}

function leaves(put: Put, colors: string[], y = 0.1) {
  for (let i = 0; i < 4; i++) {
    const l = put(ball(0.3), colors[i % colors.length]!, Math.cos(i * 1.7) * 0.22, y + i * 0.05, Math.sin(i * 1.7) * 0.22)
    l.scale.set(1.25, 0.16, 0.62)
    l.rotation.y = -i * 1.7
  }
}

function jar(put: Put, fill: string, lid: string) {
  put(cyl(0.3, 0.27, 0.5, 20), fill, 0, 0.26, 0)
  put(cyl(0.32, 0.32, 0.1, 20), lid, 0, 0.56, 0)
  put(ball(0.07), lid, 0, 0.66, 0)
  put(box(0.3, 0.2, 0.02), '#fff6df', 0, 0.27, 0.29)
}

function bucket(put: Put, side: string, water: string) {
  put(cyl(0.32, 0.23, 0.42, 20), side, 0, 0.21, 0)
  put(cyl(0.29, 0.29, 0.03, 20), water, 0, 0.43, 0)
  put(ring(0.31, 0.025, Math.PI), '#6d6257', 0, 0.42, 0)
}

function post(put: Put, color: string, height: number) {
  return put(cyl(0.045, 0.06, height, 8), color, 0, height / 2, 0)
}

function fire(put: Put, y: number) {
  put(cone(0.14, 0.34), '#ff8a1f', 0, y + 0.1, 0, '#ff5a00')
  put(cone(0.08, 0.22), '#ffe04d', 0, y + 0.05, 0.06, '#ffb000')
}

const BUILD: Record<string, (put: Put, g: THREE.Group) => void> = {
  lavender: put => tuft(put, '#6c9a55', '#9b6fd8', 0.6, 4),
  thyme: put => tuft(put, '#5e8c4a', '#e9a8d8', 0.3, 2),
  sage: (put) => {
    for (let i = 0; i < 8; i++) {
      const a = i * 0.8
      const l = put(ball(0.18), i % 2 ? '#9fc1a0' : '#86ad8c', Math.cos(a) * 0.19, 0.15 + i * 0.05, Math.sin(a) * 0.19)
      l.scale.set(1.2, 0.35, 0.6)
      l.rotation.set(0, -a, 0.6)
    }
  },
  straw: put => tuft(put, '#d9b24c', '#ecd27a', 0.5, 1),
  wool: (put) => { for (let i = 0; i < 9; i++) put(ball(0.16), i % 2 ? '#ffffff' : '#ece6da', Math.cos(i * 2.4) * 0.2 * (i % 3), 0.2 + (i % 4) * 0.08, Math.sin(i * 2.4) * 0.2 * (i % 3)) },
  moss: (put) => { for (let i = 0; i < 10; i++) put(ball(0.17), i % 2 ? '#4f8f3a' : '#6aa84b', Math.cos(i * 2.4) * 0.25, 0.08 + (i % 3) * 0.04, Math.sin(i * 2.4) * 0.25).scale.y = 0.55 },
  leaf: put => leaves(put, ['#5da84f', '#8ccc63', '#3f8f48']),
  dryleaf: put => leaves(put, ['#c98a3a', '#a86a2c', '#e0ab4e']),
  jar: put => jar(put, '#f4a51d', '#a95a2a'),
  oil: (put) => {
    jar(put, '#cfd96a', '#5f6b2a')
    put(cyl(0.05, 0.08, 0.2), '#cfd96a', 0.24, 0.55, 0).rotation.z = -0.8
  },
  comb: (put) => {
    for (const [x, y] of [[-0.23, 0.22], [0.23, 0.22], [0, 0.6]] as const) {
      put(hex(0.25, 0.24), '#f2b233', x, y, 0).rotation.x = Math.PI / 2
      put(hex(0.14, 0.26), '#8a5312', x, y, 0).rotation.x = Math.PI / 2
    }
  },
  lid: (put) => {
    put(hex(0.36, 0.2), '#e7a32c', 0, 0.1, 0)
    put(hex(0.22, 0.04), '#8a5312', 0, 0.22, 0)
    const top = put(hex(0.34, 0.09), '#fff0c2', 0.05, 0.52, 0)
    top.rotation.z = -0.35
    put(ball(0.07), '#c8462b', 0.07, 0.62, 0)
  },
  egg: (put) => {
    put(ring(0.27, 0.09), '#c9a06a', 0, 0.09, 0).rotation.x = Math.PI / 2
    put(ball(0.21), '#fffbe9', 0, 0.34, 0).scale.y = 1.4
  },
  broom: (put) => {
    const stick = put(cyl(0.035, 0.035, 0.9, 8), '#9b6b3c', 0.12, 0.62, 0)
    stick.rotation.z = -0.35
    put(cyl(0.11, 0.27, 0.34, 10), '#e7c04f', -0.07, 0.17, 0)
    put(cyl(0.12, 0.12, 0.06, 10), '#c8462b', -0.04, 0.34, 0)
  },
  wax: (put) => {
    put(hex(0.34, 0.24), '#ffd873', 0, 0.12, 0)
    put(hex(0.26, 0.22), '#f6c65a', 0.06, 0.35, 0.02)
    put(hex(0.16, 0.2), '#efb84a', 0, 0.56, 0)
  },
  pollen: (put) => {
    put(cyl(0.34, 0.26, 0.2, 18), '#b8793f', 0, 0.1, 0)
    for (let i = 0; i < 11; i++) put(ball(0.11), i % 2 ? '#ffd12e' : '#ff9f1a', Math.cos(i * 2.4) * 0.07 * (i % 4), 0.27 + (i % 3) * 0.08, Math.sin(i * 2.4) * 0.07 * (i % 4))
  },
  bowl: (put) => {
    put(cyl(0.36, 0.2, 0.24, 22), '#5fa8d8', 0, 0.12, 0)
    put(ball(0.29), '#f3d9a0', 0, 0.22, 0).scale.y = 0.45
    const spoon = put(cyl(0.025, 0.025, 0.5, 8), '#8a5a34', 0.18, 0.46, 0)
    spoon.rotation.z = -0.6
  },
  pool: (put) => {
    put(cyl(0.55, 0.55, 0.1, 6), '#d8d2c4', 0, 0.05, 0)
    put(cyl(0.45, 0.45, 0.03, 6), '#9fc7d6', 0, 0.11, 0)
    put(ring(0.45, 0.05), '#ffffff', 0, 0.12, 0).rotation.x = Math.PI / 2
    for (const x of [-0.08, 0.08]) post(put, '#8c9aa6', 0.4), put(box(0.02, 0.02, 0.2), '#8c9aa6', x + 0.32, 0.3, 0.2)
  },
  tap: (put) => {
    post(put, '#8c9aa6', 0.7)
    put(cyl(0.05, 0.05, 0.3, 10), '#8c9aa6', 0.13, 0.7, 0).rotation.z = Math.PI / 2
    put(box(0.14, 0.04, 0.04), '#c8462b', 0, 0.8, 0)
    put(ball(0.07), '#58b7ea', 0.28, 0.5, 0).scale.y = 1.4
    put(cyl(0.3, 0.22, 0.14, 18), '#a7b4bd', 0.2, 0.07, 0)
  },
  bucket: put => bucket(put, '#8fa3b5', '#58b7ea'),
  tub: (put) => {
    bucket(put, '#b8793f', '#bfe6fa')
    for (let i = 0; i < 6; i++) put(ball(0.08), '#ffffff', Math.cos(i) * 0.16, 0.48 + (i % 2) * 0.06, Math.sin(i) * 0.16)
  },
  saucer: (put) => {
    put(cyl(0.45, 0.28, 0.08, 24), '#e8e2f4', 0, 0.06, 0)
    put(cyl(0.32, 0.32, 0.02, 24), '#58b7ea', 0, 0.11, 0)
    put(ring(0.43, 0.03), '#8a6fd1', 0, 0.11, 0).rotation.x = Math.PI / 2
  },
  flask: (put) => {
    put(ball(0.28), '#7fc8e8', 0, 0.28, 0)
    put(cyl(0.1, 0.12, 0.22, 12), '#7fc8e8', 0, 0.6, 0)
    put(cyl(0.12, 0.12, 0.09, 12), '#c8462b', 0, 0.74, 0)
    put(ring(0.2, 0.025, Math.PI), '#c8462b', 0, 0.62, 0)
  },
  pot: put => jar(put, '#c9764a', '#8a4a2a'),
  potred: put => bucket(put, '#d6452f', '#f4a51d'),
  potyellow: put => bucket(put, '#ffcf2e', '#f4a51d'),
  guard: (put) => {
    post(put, '#8a5a34', 1.1)
    put(box(0.5, 0.3, 0.03), '#d6452f', 0.27, 0.93, 0)
    put(cyl(0.3, 0.34, 0.14, 8), '#b9b2a6', 0, 0.07, 0)
    put(cone(0.09, 0.16), '#ffd34d', 0, 1.18, 0)
  },
  stone: (put) => {
    put(new THREE.DodecahedronGeometry(0.34), '#b9b2a6', -0.08, 0.26, 0)
    put(new THREE.DodecahedronGeometry(0.22), '#9d968c', 0.27, 0.17, 0.12)
    put(new THREE.DodecahedronGeometry(0.16), '#cfc8bb', 0.05, 0.56, -0.02)
  },
  cup: (put) => {
    put(box(0.8, 0.07, 0.5), '#b8793f', 0, 0.3, 0)
    for (const x of [-0.33, 0.33]) put(box(0.07, 0.3, 0.4), '#8a5a34', x, 0.14, 0)
    for (const x of [-0.18, 0.18]) {
      put(cyl(0.1, 0.08, 0.2, 14), '#ffffff', x, 0.44, 0)
      put(ring(0.06, 0.02, Math.PI), '#ffffff', x + 0.1, 0.45, 0).rotation.z = -Math.PI / 2
    }
  },
  ribbon: (put) => {
    for (const x of [-0.4, 0.4]) post(put, '#8a5a34', 0.75).position.x = x
    const colors = ['#e8356d', '#ffcf2e', '#4fb548', '#58b7ea', '#c98be8']
    colors.forEach((c, i) => put(cone(0.09, 0.18, 3), c, -0.32 + i * 0.16, 0.6 - Math.sin((i + 0.5) / 5 * Math.PI) * 0.14, 0).rotation.x = Math.PI)
  },
  drum: (put) => {
    put(cyl(0.33, 0.33, 0.36, 24), '#c8462b', 0, 0.24, 0)
    for (const y of [0.07, 0.42]) put(cyl(0.35, 0.35, 0.06, 24), '#ffd34d', 0, y, 0)
    put(cyl(0.31, 0.31, 0.02, 24), '#fff1d0', 0, 0.46, 0)
    for (const s of [-1, 1]) {
      const stick = put(cyl(0.022, 0.022, 0.45, 6), '#8a5a34', s * 0.12, 0.66, 0)
      stick.rotation.z = s * 0.9
      put(ball(0.06), '#fff1d0', s * 0.3, 0.8, 0)
    }
  },
  bouquet: (put) => {
    put(cone(0.3, 0.55), '#f7e6c4', 0, 0.28, 0).rotation.x = Math.PI
    const colors = ['#ff6b5e', '#ffffff', '#c98be8', '#ffcf2e']
    for (let i = 0; i < 12; i++) put(ball(0.13), colors[i % 4]!, Math.cos(i * 2.4) * 0.1 * (i % 4), 0.64 + (i % 3) * 0.1, Math.sin(i * 2.4) * 0.1 * (i % 4))
  },
  blanket: (put) => {
    for (let i = 0; i < 3; i++) put(box(0.66 - i * 0.05, 0.13, 0.46), ['#e8657f', '#ffd9a0', '#e8657f'][i]!, i * 0.02, 0.08 + i * 0.14, 0)
    put(box(0.12, 0.45, 0.48), '#8a6fd1', 0.1, 0.22, 0)
  },
  ball: (put) => {
    put(ball(0.3), '#d6452f', 0, 0.3, 0)
    put(ring(0.3, 0.035), '#ffffff', 0, 0.3, 0)
    put(ring(0.3, 0.035), '#ffd34d', 0, 0.3, 0).rotation.y = Math.PI / 2
  },
  pillow: (put) => {
    put(ball(0.42), '#c9c3f5', 0, 0.25, 0).scale.set(1.3, 0.55, 0.95)
    for (const x of [-0.48, 0.48]) put(cone(0.07, 0.16), '#8a6fd1', x, 0.26, 0).rotation.z = x > 0 ? -1.57 : 1.57
  },
  paint: (put) => {
    post(put, '#8a5a34', 0.45)
    put(box(0.62, 0.42, 0.06), '#f7e6c4', 0, 0.62, 0)
    put(box(0.3, 0.2, 0.02), '#4fa6e0', -0.08, 0.68, 0.045)
    put(cyl(0.12, 0.12, 0.2, 14), '#d6452f', 0.36, 0.1, 0.16)
    put(cyl(0.03, 0.03, 0.34, 6), '#8a5a34', 0.36, 0.3, 0.16).rotation.z = 0.4
  },
  sponge: (put) => {
    put(box(0.5, 0.24, 0.36), '#ffd34d', 0, 0.14, 0)
    put(box(0.5, 0.09, 0.36), '#4f9d5c', 0, 0.31, 0)
    for (let i = 0; i < 4; i++) put(ball(0.07), '#e8f7ff', -0.2 + i * 0.14, 0.45 + (i % 2) * 0.12, 0.1)
  },
  crack: (put) => {
    put(hex(0.4, 0.18), '#f2b233', 0, 0.42, 0).rotation.x = Math.PI / 2
    ;[[-0.1, 0.62, 0.7], [0, 0.46, -0.6], [-0.06, 0.3, 0.7], [0.05, 0.18, -0.5]].forEach(([x, y, a]) => {
      put(box(0.05, 0.2, 0.04), '#3d2108', x!, y!, 0.11).rotation.z = a!
    })
  },
  hammer: (put) => {
    put(box(0.7, 0.12, 0.3), '#b8793f', 0, 0.08, 0)
    put(cyl(0.04, 0.04, 0.55, 8), '#8a5a34', 0, 0.42, 0).rotation.z = -0.5
    put(box(0.34, 0.17, 0.17), '#6d7378', 0.15, 0.66, 0).rotation.z = -0.5
    put(cyl(0.02, 0.02, 0.16, 6), '#6d7378', -0.22, 0.2, 0)
  },
  spatula: (put) => {
    put(box(0.36, 0.04, 0.3), '#a7b4bd', -0.12, 0.3, 0).rotation.z = 0.4
    put(cyl(0.05, 0.05, 0.36, 8), '#c8462b', 0.19, 0.46, 0).rotation.z = -1.15
    put(hex(0.3, 0.14), '#ffd873', -0.1, 0.07, 0)
  },
  bed: (put) => {
    put(box(0.75, 0.2, 0.45), '#b8793f', 0, 0.14, 0)
    put(box(0.08, 0.5, 0.45), '#8a5a34', -0.4, 0.28, 0)
    put(ball(0.17), '#ffd34d', -0.18, 0.36, 0)
    put(box(0.44, 0.13, 0.47), '#7fb7e8', 0.14, 0.3, 0)
    for (const x of [-0.21, -0.14]) put(ball(0.025), '#2d2b63', x, 0.42, 0.15)
  },
  can: (put) => {
    put(cyl(0.24, 0.24, 0.36, 18), '#4fb5a8', 0, 0.3, 0)
    const spout = put(cyl(0.03, 0.06, 0.45, 8), '#4fb5a8', 0.35, 0.42, 0)
    spout.rotation.z = -0.9
    put(cone(0.09, 0.09), '#3a8d83', 0.54, 0.57, 0).rotation.z = -0.9
    put(ring(0.2, 0.03, Math.PI), '#3a8d83', -0.05, 0.48, 0)
  },
  door: (put) => {
    for (const x of [-0.34, 0.34]) put(box(0.1, 0.85, 0.12), '#8a5a34', x, 0.43, 0)
    put(box(0.78, 0.1, 0.12), '#8a5a34', 0, 0.9, 0)
    put(box(0.5, 0.78, 0.06), '#d89a54', -0.1, 0.42, 0.14).rotation.y = 0.7
    put(ball(0.04), '#ffd34d', 0.02, 0.42, 0.34)
  },
  gate: (put) => {
    for (const x of [-0.36, 0.36]) {
      put(box(0.14, 0.8, 0.14), '#b9b2a6', x, 0.4, 0)
      put(cone(0.12, 0.16, 4), '#c8462b', x, 0.89, 0)
    }
    for (const y of [0.22, 0.44]) put(box(0.6, 0.07, 0.05), '#8a5a34', 0, y, 0)
  },
  fence: (put) => {
    for (const x of [-0.34, -0.11, 0.11, 0.34]) {
      put(box(0.11, 0.55, 0.07), '#4fa6e0', x, 0.28, 0)
      put(cone(0.08, 0.13, 4), '#4fa6e0', x, 0.62, 0)
    }
    put(box(0.85, 0.08, 0.05), '#3a7fb0', 0, 0.34, 0.06)
  },
  lantern: (put) => {
    post(put, '#8a5a34', 0.5)
    put(ball(0.22), '#ffd34d', 0, 0.66, 0, '#ff9f1a')
    put(cone(0.22, 0.18), '#c8462b', 0, 0.94, 0)
  },
  soil: (put) => {
    put(cyl(0.45, 0.52, 0.16, 7), '#a5713f', 0, 0.08, 0)
    for (let i = 0; i < 7; i++) put(new THREE.DodecahedronGeometry(0.08), '#7a4f2a', Math.cos(i * 2.4) * 0.25, 0.2, Math.sin(i * 2.4) * 0.25)
  },
  puddle: (put) => {
    put(cyl(0.45, 0.45, 0.04, 18), '#d9920f', 0, 0.03, 0)
    for (const [x, z, r] of [[0.35, 0.25, 0.2], [-0.33, -0.2, 0.17], [-0.2, 0.32, 0.12]]) put(cyl(r!, r!, 0.05, 14), '#e8a91c', x!, 0.04, z!)
  },
  drip: (put) => {
    put(box(0.7, 0.1, 0.2), '#8a5a34', 0, 0.95, 0)
    for (const [y, r] of [[0.82, 0.14], [0.55, 0.1], [0.3, 0.08]]) put(ball(r!), '#f4a51d', 0, y!, 0).scale.y = 1.5
    put(cyl(0.25, 0.25, 0.04, 16), '#e8a91c', 0, 0.03, 0)
  },
  hose: (put) => {
    put(ring(0.32, 0.07, Math.PI * 1.7), '#4f9d5c', 0, 0.09, 0).rotation.x = Math.PI / 2
    put(cyl(0.09, 0.09, 0.16, 10), '#c8462b', 0.32, 0.09, -0.14).rotation.x = Math.PI / 2
    for (let i = 0; i < 4; i++) put(ball(0.06), '#58b7ea', -0.3 - i * 0.06, 0.25 + Math.sin(i) * 0.18, 0.1 * i)
  },
  wilted: (put) => {
    put(cyl(0.045, 0.06, 0.45, 8), '#9a8a4a', 0, 0.22, 0)
    put(cyl(0.035, 0.035, 0.34, 8), '#9a8a4a', 0.13, 0.46, 0).rotation.z = -1.1
    for (let i = 0; i < 5; i++) put(ball(0.11), '#b08a6a', 0.3 + Math.cos(i * 1.25) * 0.09, 0.36, Math.sin(i * 1.25) * 0.09).scale.y = 0.5
    put(ball(0.07), '#6a4a2a', 0.3, 0.38, 0)
  },
  rope: (put) => {
    post(put, '#8a5a34', 0.9)
    put(cyl(0.025, 0.025, 0.4, 6), '#e0c48a', 0.12, 0.72, 0).rotation.z = 0.5
    put(cyl(0.025, 0.025, 0.3, 6), '#e0c48a', 0.34, 0.14, 0).rotation.z = 1.2
    for (const [x, y] of [[0.24, 0.52], [0.44, 0.22]]) put(ball(0.05), '#c8462b', x!, y!, 0)
  },
  sun: (put) => {
    put(ball(0.25), '#ffd12e', 0, 0.55, 0, '#ff9f1a')
    for (let i = 0; i < 8; i++) {
      const a = i * Math.PI / 4
      put(cone(0.06, 0.18), '#ffb01f', Math.cos(a) * 0.38, 0.55 + Math.sin(a) * 0.38, 0, '#ff8a00').rotation.z = a - Math.PI / 2
    }
  },
  moon: (put) => {
    put(ring(0.25, 0.11, Math.PI * 1.25), '#cdd8ff', 0, 0.55, 0, '#8fa0ff').rotation.z = Math.PI * 0.4
    put(new THREE.OctahedronGeometry(0.09), '#fff3a0', 0.3, 0.82, 0, '#ffd34d')
  },
  stool: (put) => {
    put(cyl(0.28, 0.28, 0.09, 16), '#d89a54', 0, 0.4, 0)
    for (const [x, z] of [[-0.17, -0.12], [0.17, -0.12], [0, 0.18]]) put(cyl(0.035, 0.04, 0.38, 8), '#8a5a34', x!, 0.19, z!)
    put(box(0.18, 0.04, 0.14), '#c8462b', 0, 0.47, 0)
  },
  sign: (put) => {
    post(put, '#8a5a34', 0.55)
    put(box(0.66, 0.46, 0.07), '#f7e6c4', 0, 0.72, 0)
    for (const y of [0.83, 0.72, 0.61]) put(box(0.44, 0.035, 0.02), '#8a6a4a', 0, y, 0.05)
  },
  paper: (put) => {
    put(box(0.5, 0.66, 0.04), '#ffffff', 0, 0.42, 0).rotation.x = -0.3
    for (let i = 0; i < 4; i++) put(box(0.32, 0.03, 0.02), '#6a5a8a', 0, 0.62 - i * 0.12, -0.02 + i * 0.037)
    put(cyl(0.025, 0.025, 0.4, 6), '#d6452f', 0.3, 0.14, 0.2).rotation.z = 1.2
  },
  tree: (put) => {
    put(cyl(0.11, 0.15, 0.55, 8), '#8a5a34', 0, 0.27, 0)
    for (const [x, y, r] of [[0, 0.92, 0.38], [-0.27, 0.72, 0.26], [0.27, 0.73, 0.25]]) put(new THREE.IcosahedronGeometry(r!, 1), '#4f9d4c', x!, y!, 0)
  },
  willow: (put) => {
    put(cyl(0.09, 0.14, 0.7, 8), '#8a5a34', 0, 0.35, 0)
    put(ball(0.42), '#9fcf5c', 0, 0.9, 0).scale.y = 0.7
    for (let i = 0; i < 10; i++) put(cyl(0.02, 0.02, 0.55, 5), '#8cc04c', Math.cos(i * 0.63) * 0.38, 0.62, Math.sin(i * 0.63) * 0.38)
  },
  scope: (put) => {
    post(put, '#6d6257', 0.55)
    put(cyl(0.1, 0.14, 0.62, 12), '#c8462b', 0, 0.66, 0).rotation.z = 1.2
    put(cyl(0.16, 0.16, 0.08, 14), '#ffd34d', -0.31, 0.77, 0).rotation.z = 1.2
  },
  cape: (put) => {
    post(put, '#8a5a34', 0.8)
    put(cone(0.38, 0.66, 10), '#8a3f5c', 0, 0.45, 0)
    put(ring(0.13, 0.05), '#ffd34d', 0, 0.76, 0).rotation.x = Math.PI / 2
  },
  hat: (put) => {
    put(cyl(0.45, 0.45, 0.05, 20), '#6fbb5c', 0, 0.28, 0)
    put(cyl(0.2, 0.26, 0.26, 16), '#8ccc63', 0, 0.42, 0)
    put(cyl(0.27, 0.27, 0.06, 16), '#e8356d', 0, 0.33, 0)
    put(cyl(0.05, 0.08, 0.26, 8), '#8a5a34', 0, 0.13, 0)
  },
  bush: (put) => {
    for (let i = 0; i < 7; i++) put(new THREE.IcosahedronGeometry(0.22, 1), i % 2 ? '#3f8f48' : '#57a84f', Math.cos(i * 2.4) * 0.24, 0.2 + (i % 3) * 0.12, Math.sin(i * 2.4) * 0.2)
  },
  hollow: (put) => {
    put(cyl(0.34, 0.42, 0.85, 10), '#9b6b3c', 0, 0.43, 0)
    put(ball(0.19), '#2e1a0a', 0, 0.36, 0.3).scale.set(1, 1.4, 0.4)
    put(cyl(0.36, 0.34, 0.08, 10), '#d8b07a', 0, 0.89, 0)
  },
  stream: (put) => {
    for (let i = 0; i < 4; i++) put(cyl(0.22, 0.22, 0.05, 14), '#58b7ea', -0.42 + i * 0.28, 0.04, Math.sin(i * 1.8) * 0.16)
    put(new THREE.DodecahedronGeometry(0.12), '#b9b2a6', 0, 0.1, 0.22)
    for (let i = 0; i < 3; i++) post(put, '#6c9a55', 0.4).position.set(-0.2 + i * 0.08, 0.2, -0.25)
  },
  hill: (put) => {
    put(cone(0.55, 0.65, 12), '#7fb069', 0, 0.32, 0)
    post(put, '#8a5a34', 0.3).position.y = 0.75
    put(box(0.22, 0.13, 0.02), '#d6452f', 0.11, 0.85, 0)
  },
  shelf: (put) => {
    for (const x of [-0.36, 0.36]) put(box(0.08, 0.95, 0.3), '#8a5a34', x, 0.48, 0)
    for (const y of [0.42, 0.9]) put(box(0.8, 0.07, 0.32), '#d89a54', 0, y, 0)
    put(cyl(0.12, 0.12, 0.2, 12), '#f4a51d', 0, 1.04, 0)
  },
  shelflow: (put) => {
    for (const x of [-0.36, 0.36]) put(box(0.08, 0.95, 0.3), '#8a5a34', x, 0.48, 0)
    for (const y of [0.28, 0.9]) put(box(0.8, 0.07, 0.32), '#d89a54', 0, y, 0)
    put(cyl(0.12, 0.12, 0.2, 12), '#f4a51d', 0, 0.42, 0)
  },
  roof: (put) => {
    put(cyl(0.34, 0.34, 0.3, 6), '#e7c07a', 0, 0.15, 0)
    put(cone(0.55, 0.45, 6), '#f2b233', 0, 0.52, 0)
    put(ball(0.07), '#58b7ea', 0.2, 0.62, 0.2).scale.y = 1.5
  },
  bridge: (put) => {
    put(cyl(0.45, 0.45, 0.04, 6), '#58b7ea', 0, 0.02, 0)
    for (let i = 0; i < 5; i++) put(box(0.16, 0.07, 0.42), '#b8793f', -0.34 + i * 0.17, 0.14 + Math.sin((i + 0.5) / 5 * Math.PI) * 0.16, 0)
    for (const x of [-0.4, 0.4]) for (const z of [-0.2, 0.2]) post(put, '#8a5a34', 0.4).position.set(x, 0.2, z)
  },
  bend: (put) => {
    put(ring(0.34, 0.11, Math.PI * 0.6), '#d8c49a', 0, 0.05, 0).rotation.x = Math.PI / 2
    post(put, '#8a5a34', 0.6)
    put(box(0.34, 0.14, 0.04), '#ffd34d', 0.14, 0.58, 0)
    put(cone(0.1, 0.14, 3), '#ffd34d', 0.36, 0.58, 0).rotation.z = -Math.PI / 2
  },
  tent: (put) => {
    for (const x of [-0.34, 0.34]) post(put, '#8a5a34', 0.6).position.x = x
    put(cone(0.55, 0.3, 4), '#8ccc63', 0, 0.74, 0).rotation.y = Math.PI / 4
  },
  fan: (put) => {
    for (const s of [-1, 1]) {
      const wing = put(ball(0.28), '#dbe6ff', s * 0.27, 0.62, 0)
      wing.scale.set(1.1, 0.5, 0.18)
      wing.rotation.z = s * 0.45
    }
    put(ball(0.14), '#ffd34d', 0, 0.45, 0)
    for (let i = 0; i < 3; i++) put(ring(0.16 + i * 0.07, 0.012, Math.PI * 0.6), '#9fc7ff', 0, 0.2 - i * 0.02, 0.2 + i * 0.05)
  },
  hole: (put) => {
    put(box(0.8, 0.7, 0.14), '#e7b860', 0, 0.35, 0)
    put(ring(0.17, 0.05), '#8a5312', 0, 0.38, 0.09)
    put(cyl(0.15, 0.15, 0.04, 16), '#1d1006', 0, 0.38, 0.07).rotation.x = Math.PI / 2
  },
  groove: (put) => {
    put(box(0.95, 0.12, 0.34), '#a5713f', 0, 0.06, 0)
    put(box(0.95, 0.04, 0.13), '#58b7ea', 0, 0.14, 0)
    put(cyl(0.025, 0.025, 0.5, 6), '#8a5a34', 0.25, 0.4, 0.15).rotation.z = -0.5
    put(box(0.14, 0.18, 0.03), '#a7b4bd', 0.14, 0.2, 0.15)
  },
  firefly: (put) => {
    post(put, '#6c9a55', 0.45)
    for (const [x, y] of [[0, 0.75], [-0.26, 0.55], [0.25, 0.62]]) {
      put(ball(0.09), '#4a3a2a', x!, y!, 0)
      put(ball(0.1), '#d9ff5c', x!, y! - 0.11, 0, '#b8ff00')
      for (const s of [-1, 1]) put(ball(0.07), '#eef4ff', x! + s * 0.09, y! + 0.08, 0).scale.y = 0.35
    }
  },
  torch: (put) => {
    tuft(put, '#d9b24c', '#ecd27a', 0.25, 1)
    put(cyl(0.04, 0.05, 0.5, 8), '#8a5a34', 0, 0.4, 0)
    fire(put, 0.66)
  },
  sickbee: (put) => {
    put(box(0.8, 0.2, 0.5), '#b8793f', 0, 0.12, 0)
    put(ball(0.25), '#ffd34d', -0.12, 0.42, 0)
    put(box(0.4, 0.17, 0.52), '#7fb7e8', 0.2, 0.32, 0)
    for (const x of [-0.19, -0.04]) put(box(0.08, 0.02, 0.02), '#3d2108', x, 0.47, 0.23)
    put(cyl(0.015, 0.015, 0.3, 6), '#ffffff', -0.1, 0.38, 0.32).rotation.z = 1.2
    put(ball(0.035), '#d6452f', 0.04, 0.33, 0.32)
    post(put, '#8a5a34', 1.2).position.set(0.42, 0.6, -0.2)
    put(box(0.36, 0.3, 0.03), '#ffffff', 0.6, 1.08, -0.2)
    put(box(0.2, 0.06, 0.02), '#d6452f', 0.6, 1.08, -0.18)
    put(box(0.06, 0.2, 0.02), '#d6452f', 0.6, 1.08, -0.175)
  },
}

/**
 * Joins the many small pieces of a thing into one mesh per kind (plain, glowing) with the
 * colours kept on the corners: one draw call instead of dozens, so weak devices keep up.
 */
function bake(group: THREE.Group) {
  group.updateMatrixWorld(true)
  const plain: THREE.BufferGeometry[] = []
  const lit: THREE.BufferGeometry[] = []
  let glow: THREE.Color | null = null
  const old: THREE.Mesh[] = []
  group.traverse((o) => { if (o instanceof THREE.Mesh) old.push(o) })
  for (const m of old) {
    const skin = m.material as THREE.MeshStandardMaterial
    const geo = m.geometry.index ? m.geometry.toNonIndexed() : m.geometry.clone()
    geo.applyMatrix4(m.matrixWorld)
    const n = geo.attributes.position!.count
    const colors = new Float32Array(n * 3)
    for (let i = 0; i < n; i++) skin.color.toArray(colors, i * 3)
    geo.setAttribute('color', new THREE.BufferAttribute(colors, 3))
    for (const name of Object.keys(geo.attributes)) if (name !== 'position' && name !== 'normal' && name !== 'color') geo.deleteAttribute(name)
    if (skin.emissive.getHex()) {
      lit.push(geo)
      glow = skin.emissive.clone()
    }
    else plain.push(geo)
  }
  for (const m of old) m.geometry.dispose()
  for (const m of old) (m.material as THREE.Material).dispose()
  group.clear()
  for (const list of [plain, lit]) {
    if (!list.length) continue
    const skin = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.72, ...(list === lit ? { emissive: glow!, emissiveIntensity: 0.7 } : {}) })
    const mesh = new THREE.Mesh(mergeGeometries(list)!, skin)
    mesh.castShadow = true
    group.add(mesh)
    for (const g of list) g.dispose()
  }
}

/** A place of a task: a flower, or a thing the task talks about. */
export function buildProp(look: string): THREE.Group {
  const group = new THREE.Group()
  const put: Put = (geo, color, x, y, z, glow) => {
    const m = new THREE.Mesh(geo, mat(color, glow))
    m.position.set(x, y, z)
    m.castShadow = true
    group.add(m)
    return m
  }
  const style = FLOWERS[look]
  if (style) flower(put, group, style)
  else (BUILD[look] ?? BUILD.stone!)(put, group)
  bake(group)
  group.scale.setScalar(1.45)
  return group
}

export const LOOK_NAMES = [...Object.keys(FLOWERS), ...Object.keys(BUILD)]

/** The four helper bees: told apart by size, colour and hat. */
export const HELPERS: Record<string, { name: string, color: string, size: number, hat: string }> = {
  tombik: { name: 'Tombik', color: '#c8762a', size: 1.35, hat: 'straw' },
  pitir: { name: 'Pıtır', color: '#4fa6e0', size: 0.85, hat: 'beanie' },
  minnos: { name: 'Minnoş', color: '#e8657f', size: 0.72, hat: 'bow' },
  vizviz: { name: 'Vızvız', color: '#4fb548', size: 1.05, hat: 'cone' },
}

export function buildHat(kind: string): THREE.Group {
  const group = new THREE.Group()
  const put = (geo: THREE.BufferGeometry, color: string, x: number, y: number) => {
    const m = new THREE.Mesh(geo, mat(color))
    m.position.set(x, y, 0)
    group.add(m)
    return m
  }
  if (kind === 'straw') {
    put(cyl(0.3, 0.3, 0.04, 20), '#e7c04f', 0, 0.02)
    put(cyl(0.15, 0.18, 0.15, 16), '#e7c04f', 0, 0.11)
    put(cyl(0.185, 0.185, 0.04, 16), '#c8462b', 0, 0.06)
  }
  else if (kind === 'beanie') {
    put(ball(0.19), '#2f6fb5', 0, 0.02).scale.y = 0.75
    put(ball(0.07), '#ffffff', 0, 0.19)
  }
  else if (kind === 'bow') {
    for (const s of [-1, 1]) put(cone(0.11, 0.2, 10), '#d6215a', s * 0.11, 0.08).rotation.z = s * Math.PI / 2
    put(ball(0.06), '#ffd34d', 0, 0.08)
  }
  else {
    put(cone(0.15, 0.34), '#8a6fd1', 0, 0.17)
    put(ball(0.06), '#ffd34d', 0, 0.36)
  }
  return group
}
