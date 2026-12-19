#!/usr/bin/env python3
"""MASAL SFX generator: JSON recipes -> layered, game-ready sound files.

Only numpy + ffmpeg. Deterministic (seeded). No network, no paid service.

Usage:
  python sfxgen.py build RECIPES.json OUT_DIR [--only name,name] [--formats ogg,wav] [--seed 1]
  python sfxgen.py list RECIPES.json
  python sfxgen.py preview OUT_DIR          # spectrograms + index.html for listening review

Recipe file: {"version": 1, "defaults": {...}, "sounds": [ {name, category, dur, layers[], fx{}, variations, vary{}, caption?} ]}
See ../SKILL.md "Tarif biçimi".
"""
from __future__ import annotations

import argparse
import hashlib
import html
import json
import math
import shutil
import subprocess
import sys
import wave
from pathlib import Path

import numpy as np

SR = 48000
TOOL_VERSION = "masal-sfx 0.1"

# Loudness targets (RMS dBFS over the active part) per category; peak ceiling -1 dBFS.
CATEGORY_RMS = {"ui": -26.0, "feedback": -21.0, "world": -22.0, "reward": -19.0, "ambience": -30.0, "music": -24.0}
PEAK_CEIL = 10 ** (-1.0 / 20)


# ----------------------------------------------------------------- primitives
def _t(n: int) -> np.ndarray:
    return np.arange(n) / SR


def freq_curve(n: int, f0: float, f1: float | None, curve: str = "exp") -> np.ndarray:
    if f1 is None or f1 == f0:
        return np.full(n, float(f0))
    x = np.linspace(0.0, 1.0, n)
    if curve == "lin":
        return f0 + (f1 - f0) * x
    return f0 * (f1 / f0) ** x


def osc(wave_: str, freqs: np.ndarray, vib_rate: float = 0.0, vib_depth: float = 0.0, rng=None) -> np.ndarray:
    n = len(freqs)
    if vib_rate and vib_depth:
        freqs = freqs * (1.0 + vib_depth * np.sin(2 * math.pi * vib_rate * _t(n)))
    phase = 2 * math.pi * np.cumsum(freqs) / SR
    if wave_ == "sine":
        return np.sin(phase)
    frac = (phase / (2 * math.pi)) % 1.0
    if wave_ == "square":
        return np.where(frac < 0.5, 1.0, -1.0) * 0.6
    if wave_ == "saw":
        return (2.0 * frac - 1.0) * 0.6
    if wave_ == "triangle":
        return 2.0 * np.abs(2.0 * frac - 1.0) - 1.0
    raise ValueError(f"bilinmeyen dalga: {wave_}")


def fm(freqs: np.ndarray, ratio: float, index: float, index_decay: float = 0.0) -> np.ndarray:
    n = len(freqs)
    t = _t(n)
    idx = index * np.exp(-index_decay * t) if index_decay else index
    mod = np.sin(2 * math.pi * np.cumsum(freqs * ratio) / SR)
    return np.sin(2 * math.pi * np.cumsum(freqs) / SR + idx * mod)


def noise(n: int, color: str, rng: np.random.Generator) -> np.ndarray:
    w = rng.standard_normal(n)
    if color == "white":
        return w / 3.0
    spec = np.fft.rfft(w)
    f = np.fft.rfftfreq(n, 1 / SR)
    f = np.maximum(f, 40.0)  # flatten below 40 Hz: no slow DC-like wander
    spec = spec / (np.sqrt(f) if color == "pink" else f)  # pink = 1/sqrt(f), brown = 1/f
    out = np.fft.irfft(spec, n)
    return out / (np.max(np.abs(out)) + 1e-12) * 0.7


def envelope(n: int, a=0.005, d=0.08, s=0.0, r=0.05, hold=0.0, shape="exp") -> np.ndarray:
    """ADSR over n samples; sustain lasts until release starts at the end."""
    env = np.zeros(n)
    ia, idd, ih, ir = (int(x * SR) for x in (a, d, hold, r))
    i = 0
    seg = min(ia, n - i)
    if seg > 0:
        env[i:i + seg] = np.linspace(0, 1, seg, endpoint=False)
        i += seg
    seg = min(ih, n - i)
    if seg > 0:
        env[i:i + seg] = 1.0
        i += seg
    seg = min(idd, n - i)
    if seg > 0:
        x = np.linspace(0, 1, seg, endpoint=False)
        dec = (1 - x) ** 3 if shape == "exp" else 1 - x
        env[i:i + seg] = s + (1 - s) * dec
        i += seg
    rel_start = max(i, n - ir)
    if rel_start > i:
        env[i:rel_start] = s
    seg = n - rel_start
    if seg > 0:
        start_level = env[rel_start - 1] if rel_start > 0 else s
        x = np.linspace(0, 1, seg)
        env[rel_start:] = start_level * ((1 - x) ** 2 if shape == "exp" else 1 - x)
    return env


def biquad(x: np.ndarray, kind: str, f0: float, f1: float | None = None, q: float = 0.707, block: int = 64) -> np.ndarray:
    """RBJ biquad with optional exponential cutoff sweep f0->f1 (coefficients updated per block)."""
    n = len(x)
    y = np.zeros(n)
    x1 = x2 = y1 = y2 = 0.0
    fc_curve = freq_curve(n, f0, f1)
    for s in range(0, n, block):
        fc = min(max(fc_curve[s], 20.0), SR * 0.45)
        w0 = 2 * math.pi * fc / SR
        cw, sw = math.cos(w0), math.sin(w0)
        al = sw / (2 * q)
        if kind == "lowpass":
            b0, b1, b2 = (1 - cw) / 2, 1 - cw, (1 - cw) / 2
        elif kind == "highpass":
            b0, b1, b2 = (1 + cw) / 2, -(1 + cw), (1 + cw) / 2
        elif kind == "bandpass":
            b0, b1, b2 = al, 0.0, -al
        else:
            raise ValueError(f"bilinmeyen filtre: {kind}")
        a0, a1, a2 = 1 + al, -2 * cw, 1 - al
        b0, b1, b2, a1, a2 = b0 / a0, b1 / a0, b2 / a0, a1 / a0, a2 / a0
        for i in range(s, min(s + block, n)):
            xi = x[i]
            yi = b0 * xi + b1 * x1 + b2 * x2 - a1 * y1 - a2 * y2
            x2, x1, y2, y1 = x1, xi, y1, yi
            y[i] = yi
    return y


def _comb(x: np.ndarray, delay: int, fb: float, damp: float) -> np.ndarray:
    buf = np.zeros(delay)
    y = np.zeros(len(x))
    lp = 0.0
    idx = 0
    for i in range(len(x)):
        out = buf[idx]
        lp = out * (1 - damp) + lp * damp
        buf[idx] = x[i] + lp * fb
        idx = (idx + 1) % delay
        y[i] = out
    return y


def _allpass(x: np.ndarray, delay: int, g: float = 0.5) -> np.ndarray:
    buf = np.zeros(delay)
    y = np.zeros(len(x))
    idx = 0
    for i in range(len(x)):
        b = buf[idx]
        out = -x[i] + b
        buf[idx] = x[i] + b * g
        idx = (idx + 1) % delay
        y[i] = out
    return y


def reverb(x: np.ndarray, mix: float, size: float = 0.7, damp: float = 0.4) -> np.ndarray:
    """Small Schroeder room. Tail is appended (caller decides final length)."""
    if mix <= 0:
        return x
    tail = int(SR * (0.25 + 1.2 * size))
    xin = np.concatenate([x, np.zeros(tail)])
    fb = 0.70 + 0.25 * size
    wet = sum(_comb(xin, int(d * SR / 44100), fb, damp) for d in (1557, 1617, 1491, 1422)) / 4
    for d in (225, 556):
        wet = _allpass(wet, int(d * SR / 44100))
    return (1 - mix) * xin + mix * wet


def echo(x: np.ndarray, time: float, fb: float, mix: float) -> np.ndarray:
    d = int(time * SR)
    reps = 6
    out = np.concatenate([x, np.zeros(d * reps)])
    for k in range(1, reps + 1):
        g = mix * fb ** (k - 1)
        if g < 0.01:
            break
        out[d * k:d * k + len(x)] += g * x
    return out


def saturate(x: np.ndarray, drive: float) -> np.ndarray:
    return np.tanh(x * (1 + drive)) / np.tanh(1 + drive) if drive > 0 else x


def load_sample(path: Path) -> np.ndarray:
    """Decode any audio file to mono float32 @ SR via ffmpeg (local file only)."""
    cmd = ["ffmpeg", "-v", "error", "-i", str(path), "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"]
    raw = subprocess.run(cmd, check=True, capture_output=True).stdout
    return np.frombuffer(raw, dtype=np.float32).astype(np.float64)


# ----------------------------------------------------------------- recipe rendering
def render_layer(L: dict, total_n: int, rng: np.random.Generator, pitch_mul: float, lib_root: Path | None) -> np.ndarray:
    start = int(L.get("start", 0.0) * SR)
    dur = L.get("dur")
    n = int(dur * SR) if dur else total_n - start
    n = max(1, min(n, total_n - start)) if start < total_n else 0
    out = np.zeros(total_n)
    if n <= 0:
        return out
    kind = L["type"]
    if kind in ("tone", "fm"):
        f = freq_curve(n, L["freq"] * pitch_mul, L.get("freq_end", L["freq"]) * pitch_mul, L.get("curve", "exp"))
        if kind == "tone":
            sig = osc(L.get("wave", "sine"), f, L.get("vib_rate", 0), L.get("vib_depth", 0))
        else:
            sig = fm(f, L.get("ratio", 2.0), L.get("index", 2.0), L.get("index_decay", 0.0))
        for h in L.get("harmonics", []):  # [multiple, gain]
            sig = sig + h[1] * osc("sine", f * h[0])
    elif kind == "noise":
        sig = noise(n, L.get("color", "white"), rng)
    elif kind == "sample":
        if lib_root is None:
            raise SystemExit("sample katmanı için --library gerekli")
        p = (lib_root / L["path"]).resolve()
        if lib_root.resolve() not in p.parents:
            raise SystemExit(f"örnek kütüphane dışında: {L['path']}")
        s = load_sample(p)
        rate = L.get("pitch", 1.0) * pitch_mul
        if rate != 1.0:
            idx = np.arange(0, len(s) - 1, rate)
            s = np.interp(idx, np.arange(len(s)), s)
        off = int(L.get("offset", 0.0) * SR)
        s = s[off:off + n]
        sig = np.zeros(n)
        sig[:len(s)] = s
    else:
        raise ValueError(f"bilinmeyen katman: {kind}")
    flt = L.get("filter")
    if flt:
        sig = biquad(sig, flt["type"], flt["f0"] * (pitch_mul if flt.get("track", False) else 1), flt.get("f1"), flt.get("q", 0.707))
    env = L.get("env", {})
    sig = sig * envelope(n, **env)
    if L.get("drive"):
        sig = saturate(sig, L["drive"])
    out[start:start + n] = sig * L.get("gain", 0.5)
    return out


def render(recipe: dict, variant: int, base_seed: int, lib_root: Path | None) -> np.ndarray:
    seed = int(hashlib.sha256(f"{recipe['name']}:{variant}:{base_seed}".encode()).hexdigest()[:8], 16)
    rng = np.random.default_rng(seed)
    vary = recipe.get("vary", {}) if variant > 0 else {}
    pitch_mul = 1.0 + (rng.uniform(-1, 1) * vary.get("pitch", 0.0))
    steps = recipe.get("steps")  # semitone offset per variant, e.g. [0, 4, 7] for rising star chimes
    if steps:
        pitch_mul *= 2 ** (steps[variant % len(steps)] / 12)
    loop = bool(recipe.get("loop"))
    xfade = int(recipe.get("loop_xfade", 0.5) * SR) if loop else 0
    total_n = int(recipe["dur"] * SR) + xfade
    mix = np.zeros(total_n)
    for L in recipe["layers"]:
        if vary.get("timing") and L.get("start", 0) > 0:
            L = dict(L, start=max(0.0, L["start"] + rng.uniform(-1, 1) * vary["timing"]))
        mix += render_layer(L, total_n, rng, pitch_mul, lib_root)
    fx = recipe.get("fx", {})
    if fx.get("highpass"):
        mix = biquad(mix, "highpass", fx["highpass"])
    if fx.get("lowpass"):
        mix = biquad(mix, "lowpass", fx["lowpass"])
    if fx.get("drive"):
        mix = saturate(mix, fx["drive"])
    if fx.get("echo"):
        e = fx["echo"]
        mix = echo(mix, e.get("time", 0.12), e.get("fb", 0.4), e.get("mix", 0.3))
    if fx.get("reverb"):
        r = fx["reverb"]
        r = r if isinstance(r, dict) else {"mix": r}
        mix = reverb(mix, r.get("mix", 0.2), r.get("size", 0.6), r.get("damp", 0.4))
    if loop:  # seamless loop: crossfade the extra tail into the head, drop effect tails
        mix = mix[:total_n]
        body, tail = mix[:total_n - xfade].copy(), mix[total_n - xfade:]
        ramp = np.linspace(0, 1, xfade)
        body[:xfade] = body[:xfade] * ramp + tail * (1 - ramp)
        return finish(body, recipe.get("category", "feedback"), 0.0, loop=True)
    return finish(mix, recipe.get("category", "feedback"), vary.get("gain", 0.0) * rng.uniform(-1, 1))


def finish(x: np.ndarray, category: str, gain_jitter_db: float = 0.0, loop: bool = False) -> np.ndarray:
    x = x - np.mean(x)
    if loop:  # no trim/fades: they would click at the loop point
        rms = math.sqrt(float(np.mean(x ** 2))) or 1e-9
        x = x * (10 ** (CATEGORY_RMS.get(category, -21.0) / 20) / rms)
        peak = float(np.max(np.abs(x)))
        return x * (PEAK_CEIL / peak) if peak > PEAK_CEIL else x
    # trim trailing silence below -60 dB (relative to peak), keep 20 ms, then 10 ms fade-out
    thr = 10 ** (-60 / 20) * (np.max(np.abs(x)) + 1e-12)
    nz = np.nonzero(np.abs(x) > thr)[0]
    if len(nz):
        x = x[: min(len(x), nz[-1] + int(0.02 * SR))]
    fade = min(len(x), int(0.01 * SR))
    if fade:
        x[-fade:] *= np.linspace(1, 0, fade)
    fi = min(len(x), int(0.002 * SR))  # 2 ms fade-in against clicks
    if fi:
        x[:fi] *= np.linspace(0, 1, fi)
    active = x[np.abs(x) > 10 ** (-40 / 20) * (np.max(np.abs(x)) + 1e-12)]
    rms = math.sqrt(float(np.mean(active ** 2))) if len(active) else 1e-9
    target = 10 ** ((CATEGORY_RMS.get(category, -21.0) + gain_jitter_db) / 20)
    x = x * (target / max(rms, 1e-9))
    peak = float(np.max(np.abs(x))) if len(x) else 0.0
    if peak > PEAK_CEIL:  # soft limit then hard ceiling
        x = np.tanh(x / peak * 1.5) / math.tanh(1.5) * PEAK_CEIL
    return x


# ----------------------------------------------------------------- output
def write_wav(path: Path, x: np.ndarray) -> None:
    pcm = np.clip(x, -1, 1)
    pcm = (pcm * 32767).astype("<i2")
    with wave.open(str(path), "wb") as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes(pcm.tobytes())


def encode(wav: Path, fmt: str) -> Path:
    out = wav.with_suffix("." + fmt)
    args = {"ogg": ["-c:a", "libopus", "-b:a", "64k"], "mp3": ["-c:a", "libmp3lame", "-q:a", "4"]}[fmt]
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(wav), *args, "-map_metadata", "-1", str(out)], check=True)
    return out


def sha256(p: Path) -> str:
    return hashlib.sha256(p.read_bytes()).hexdigest()


def stats(x: np.ndarray) -> dict:
    peak = float(np.max(np.abs(x))) if len(x) else 0.0
    rms = math.sqrt(float(np.mean(x ** 2))) if len(x) else 0.0
    return {"dur_s": round(len(x) / SR, 3), "peak_dbfs": round(20 * math.log10(peak + 1e-12), 1),
            "rms_dbfs": round(20 * math.log10(rms + 1e-12), 1)}


def validate_recipe(r: dict) -> list[str]:
    errs = []
    for k in ("name", "dur", "layers"):
        if k not in r:
            errs.append(f"{r.get('name', '?')}: '{k}' eksik")
    name = r.get("name", "")
    if not name.replace("-", "").replace("_", "").isalnum() or name != name.lower():
        errs.append(f"{name}: ad küçük harf, rakam, '-' veya '_' olmalı")
    if not (0.02 <= r.get("dur", 0) <= 8.0):
        errs.append(f"{name}: dur 0.02–8 sn olmalı")
    if r.get("category", "feedback") not in CATEGORY_RMS:
        errs.append(f"{name}: kategori {sorted(CATEGORY_RMS)} içinden olmalı")
    if not (1 <= int(r.get("variations", 1)) <= 8):
        errs.append(f"{name}: variations 1–8")
    return errs


def cmd_build(a) -> int:
    spec = json.loads(Path(a.recipes).read_text(encoding="utf-8"))
    sounds = spec["sounds"]
    if a.only:
        want = set(a.only.split(","))
        sounds = [s for s in sounds if s["name"] in want]
        missing = want - {s["name"] for s in sounds}
        if missing:
            print(f"HATA: tarif yok: {sorted(missing)}", file=sys.stderr)
            return 2
    errs = [e for s in sounds for e in validate_recipe(s)]
    if errs:
        print("\n".join("HATA: " + e for e in errs), file=sys.stderr)
        return 2
    out = Path(a.out_dir)
    (out / "master").mkdir(parents=True, exist_ok=True)
    fmts = [f for f in a.formats.split(",") if f != "wav"]
    lib = Path(a.library) if a.library else None
    manifest_path = out / "audio-manifest.json"
    manifest = json.loads(manifest_path.read_text(encoding="utf-8")) if manifest_path.exists() else {"version": 1, "sounds": {}}
    for r in sounds:
        files = []
        rhash = hashlib.sha256(json.dumps(r, sort_keys=True).encode()).hexdigest()[:16]
        for v in range(int(r.get("variations", 1))):
            x = render(r, v, a.seed, lib)
            stem = f"{r['name']}" + (f"_v{v + 1}" if int(r.get("variations", 1)) > 1 else "")
            wav = out / "master" / f"{stem}.wav"
            write_wav(wav, x)
            entry = {"master": str(wav.relative_to(out)).replace("\\", "/"), **stats(x)}
            for f in fmts:
                enc = encode(wav, f)
                dest = out / enc.name
                shutil.move(str(enc), dest)
                entry[f] = {"path": dest.name, "sha256": sha256(dest), "bytes": dest.stat().st_size}
            files.append(entry)
        uses_samples = any(L["type"] == "sample" for L in r["layers"])
        manifest["sounds"][r["name"]] = {
            "category": r.get("category", "feedback"),
            "caption": r.get("caption"),
            "loop": bool(r.get("loop")),
            "variants": files,
            "recipe_sha": rhash,
            "source": {"kind": "generated", "tool": TOOL_VERSION, "seed": a.seed,
                       "license": "see samples" if uses_samples else "MASAL-original (procedural, no third-party audio)",
                       "samples": [L["path"] for L in r["layers"] if L["type"] == "sample"]},
        }
        print(f"OK {r['name']}: {len(files)} varyant, {files[0]['dur_s']} sn, tepe {files[0]['peak_dbfs']} dBFS")
    manifest_path.write_text(json.dumps(manifest, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(f"{len(sounds)} ses, manifest: {manifest_path}")
    return 0


def cmd_list(a) -> int:
    spec = json.loads(Path(a.recipes).read_text(encoding="utf-8"))
    for s in spec["sounds"]:
        print(f"{s['name']:<18} {s.get('category', 'feedback'):<9} {s['dur']:>5}s  x{s.get('variations', 1)}  {s.get('note', '')}")
    return 0


def cmd_preview(a) -> int:
    out = Path(a.out_dir)
    man = json.loads((out / "audio-manifest.json").read_text(encoding="utf-8"))
    (out / "preview").mkdir(exist_ok=True)
    rows = []
    for name, s in sorted(man["sounds"].items()):
        v0 = s["variants"][0]
        png = out / "preview" / f"{name}.png"
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(out / v0["master"]), "-lavfi",
                        "showspectrumpic=s=480x160:legend=0:color=intensity:scale=log", str(png)], check=True)
        players = "".join(f'<audio controls preload="none" src="../{html.escape(v["master"])}"></audio>' for v in s["variants"])
        rows.append(f"<tr><td><b>{html.escape(name)}</b><br>{html.escape(s['category'])} · {v0['dur_s']} sn · "
                    f"tepe {v0['peak_dbfs']} · rms {v0['rms_dbfs']}<br>{html.escape(s.get('caption') or '')}</td>"
                    f"<td><img src='{html.escape(png.name)}' width=480></td><td>{players}</td></tr>")
    page = ("<!doctype html><meta charset=utf-8><title>MASAL SFX önizleme</title>"
            "<style>body{font:14px system-ui;background:#111;color:#eee}td{padding:6px;border-bottom:1px solid #333;vertical-align:top}"
            "audio{display:block;height:32px;margin:2px 0}</style><h1>MASAL SFX önizleme</h1><table>"
            + "".join(rows) + "</table>")
    (out / "preview" / "index.html").write_text(page, encoding="utf-8")
    print(f"önizleme: {out / 'preview' / 'index.html'}")
    return 0


def main() -> int:
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    sub = p.add_subparsers(dest="cmd", required=True)
    b = sub.add_parser("build")
    b.add_argument("recipes")
    b.add_argument("out_dir")
    b.add_argument("--only")
    b.add_argument("--formats", default="ogg,wav")
    b.add_argument("--seed", type=int, default=1)
    b.add_argument("--library", help="yerel CC0 ses kütüphanesi kök klasörü (sample katmanları için)")
    b.set_defaults(fn=cmd_build)
    l_ = sub.add_parser("list")
    l_.add_argument("recipes")
    l_.set_defaults(fn=cmd_list)
    v = sub.add_parser("preview")
    v.add_argument("out_dir")
    v.set_defaults(fn=cmd_preview)
    a = p.parse_args()
    if shutil.which("ffmpeg") is None:
        print("HATA: ffmpeg bulunamadı", file=sys.stderr)
        return 2
    return a.fn(a)


if __name__ == "__main__":
    sys.exit(main())
