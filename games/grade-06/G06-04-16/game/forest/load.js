// Out on a limb (MIT, (c) 2026 the opus-demos authors; wood from Squirrel View, MIT, (c) 2026 Zambrini).
// Reads the forest's data files, reporting real download progress. They come from this folder, (MASAL: binary pack, see art/pack.py).
import * as THREE from '../vendor/three.module.js';

const SIZES = { 'data/forest.bin': 7.0e6, 'data/steps.bin': 8.4e5, 'img/bark.webp': 5.0e5, 'img/bark_n.webp': 1.02e6, 'img/leaf.webp': 1.3e5, 'img/litter.webp': 1.8e5, 'img/litter_n.webp': 3.2e5, 'img/moss.webp': 4.4e4, 'img/moss_n.webp': 1.5e5, 'img/fern.webp': 5.9e4 };
const total = Object.values(SIZES).reduce((a, b) => a + b, 0);
const got = {};

async function bytes(path, onProgress) {
  const res = await fetch(path);
  if (!res.ok) throw new Error(`${path} (${res.status})`);
  const chunks = [];
  if (res.body?.getReader) {
    const reader = res.body.getReader(); let n = 0;
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      chunks.push(value); n += value.length;
      got[path] = Math.min(n, SIZES[path]);
      onProgress(Object.values(got).reduce((a, b) => a + b, 0) / total);
    }
  } else chunks.push(await res.arrayBuffer());
  got[path] = SIZES[path];
  return new Blob(chunks);
}

const TYPES = { u16: Uint16Array, u32: Uint32Array, u8: Uint8Array, i8: Int8Array, i16: Int16Array };

// İkili paket (art/pack.py): 4 bayt başlık uzunluğu, JSON başlık, 4'e hizalı ham diziler.
function unpack(buffer) {
  const n = new DataView(buffer).getUint32(0, true), base = 4 + n;
  return JSON.parse(new TextDecoder().decode(new Uint8Array(buffer, 4, n))).map((r) => ({ ...r, raw: r.len !== undefined ? buffer.slice(base + r.at, base + r.at + r.len) : null }));
}

export async function loadAll(onProgress) {
  const data = {}, img = {}, steps = {};
  const jobs = Object.keys(SIZES).map(async (path) => {
    const blob = await bytes(path, onProgress);
    if (path.endsWith('.bin')) {
      for (const r of unpack(await blob.arrayBuffer())) {
        if (path.includes('steps')) { steps[r.n] = { rate: r.r, pcm: new Int16Array(r.raw) }; continue; }
        if (r.j) { data[r.n] = r.j; continue; }
        const raw = new TYPES[r.t](r.raw);
        if (r.o === 0 && r.s === 1) { data[r.n] = raw; continue; }
        const out = new Float32Array(raw.length), c = r.c;
        for (let i = 0; i < raw.length; i++) out[i] = raw[i] * (Array.isArray(r.s) ? r.s[i % c] : r.s) + (Array.isArray(r.o) ? r.o[i % c] : r.o);
        data[r.n] = out;
      }
    } else {
      const bmp = await createImageBitmap(blob, { imageOrientation: 'flipY', premultiplyAlpha: 'none', colorSpaceConversion: 'none' });
      img[path.slice(4, -5)] = bmp;
    }
  });
  await Promise.all(jobs);
  return { data, img, steps };
}

export function texture(bmp, { srgb = false, wrap = true, aniso = 8 } = {}) {
  const t = new THREE.Texture(bmp);
  t.flipY = false;
  t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  t.wrapS = t.wrapT = wrap ? THREE.RepeatWrapping : THREE.ClampToEdgeWrapping;
  t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter;
  t.anisotropy = aniso; t.needsUpdate = true;
  return t;
}
