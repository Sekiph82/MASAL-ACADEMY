# Kesme işlerinin sesleri (yordamsal, üçüncü taraf örneği yok): savurma, kesme, mürekkep lekesi. Çalıştırma: python audio/kesme-ses.py
import hashlib, json, math, os, random, struct, subprocess, wave, tempfile
HERE = os.path.dirname(os.path.abspath(__file__)); OUT = os.path.join(HERE, '..', 'game', 'assets', 'audio'); SR = 44100
def noise(n, r): return [r.uniform(-1, 1) for _ in range(n)]
def band(x, f0, f1, q=2.2):
    """Frekansı f0'dan f1'e kayan basit durum değişkenli bant süzgeci."""
    low = mid = 0.0; out = []
    for i, v in enumerate(x):
        f = 2 * math.sin(math.pi * (f0 + (f1 - f0) * i / len(x)) / SR)
        low += f * mid; high = v - low - mid / q; mid += f * high; out.append(mid)
    return out
def env(x, attack, power=2.0):
    n = len(x); a = max(1, int(attack * SR))
    return [v * min(1, i / a) * (1 - i / n) ** power for i, v in enumerate(x)]
def tone(dur, f0, f1):
    n = int(dur * SR); ph = 0; out = []
    for i in range(n):
        ph += 2 * math.pi * (f0 + (f1 - f0) * i / n) / SR; out.append(math.sin(ph))
    return out
def mix(*parts):
    n = max(len(p) + int(at * SR) for p, g, at in parts); out = [0.0] * n
    for p, g, at in parts:
        for i, v in enumerate(p): out[i + int(at * SR)] += v * g
    return out
def swish(r, k): n = int(.17 * SR); return env(band(noise(n, r), 900 + 120 * k, 4200 + 300 * k), .05, 1.6)
def slice_(r, k):
    n = int(.11 * SR)
    return mix((env(band(noise(n, r), 6500, 2600 + 200 * k, 3), .002, 3), 1, 0), (env(tone(.16, 1250 + 90 * k, 1180 + 90 * k), .002, 3), .35, .01), (env(band(noise(int(.14 * SR), r), 900, 220, 1.4), .004, 2), .8, .04))
def blot(r, k): return mix((env(tone(.26, 190 + 15 * k, 70), .004, 1.6), 1, 0), (env(band(noise(int(.18 * SR), r), 700, 180, 1.2), .003, 2), .7, 0), (env(tone(.09, 330, 210), .004, 1.5), .4, .12))
def write(name, k, data, peak_db):
    top = max(abs(v) for v in data) or 1; g = 10 ** (peak_db / 20) / top; data = [v * g for v in data]
    tmp = os.path.join(tempfile.gettempdir(), f'be-{name}{k}.wav')
    with wave.open(tmp, 'wb') as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes(b''.join(struct.pack('<h', int(v * 32767)) for v in data))
    file = f'{name}_v{k + 1}.ogg'; path = os.path.join(OUT, file)
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', tmp, '-c:a', 'libopus', '-b:a', '64k', '-fflags', '+bitexact', path], check=True)
    os.remove(tmp); raw = open(path, 'rb').read()
    rms = 20 * math.log10(math.sqrt(sum(v * v for v in data) / len(data)) or 1e-9)
    return {'dur_s': round(len(data) / SR, 3), 'peak_dbfs': peak_db, 'rms_dbfs': round(rms, 1), 'ogg': {'path': file, 'sha256': hashlib.sha256(raw).hexdigest(), 'bytes': len(raw)}}
mpath = os.path.join(OUT, 'audio-manifest.json'); man = json.load(open(mpath, encoding='utf-8'))
for name, fn, peak, caption in [('swish', swish, -14, 'Parmak savruldu'), ('slice', slice_, -8, 'Kâğıt kesildi'), ('blot', blot, -9, 'Mürekkep lekesi')]:
    r = random.Random(7 + len(name))
    man['sounds'][name] = {'category': 'world', 'caption': caption, 'loop': False, 'variants': [write(name, k, fn(r, k), peak) for k in range(3)],
                           'source': {'kind': 'generated', 'tool': 'audio/kesme-ses.py', 'seed': 7, 'license': 'MASAL-original (procedural, no third-party audio)', 'samples': []}}
json.dump(man, open(mpath, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
print('ok')
