"""Dört ezgi cümlesini üretip tek 32 saniyelik döngüde birleştirir. Kullanım: python audio/make_music.py <geçici klasör>"""
import hashlib, json, subprocess, sys
from pathlib import Path
here = Path(__file__).resolve().parent; tmp = Path(sys.argv[1]); aud = here.parent / 'game/assets/audio'
subprocess.run([sys.executable, str(here.parents[3] / '.claude/skills/masal-sfx/scripts/sfxgen.py'), 'build', str(here / 'music.json'), str(tmp)], check=True)
parts = [next(tmp.rglob(f'music-{i}.wav')) for i in range(4)]; dst = aud / 'music-market.ogg'
cut = ';'.join(f'[{i}]afade=t=in:d=0.01,afade=t=out:st=7.985:d=0.015[a{i}]' for i in range(4))  # ek yerinde çıt sesi kalmasın
subprocess.run(['ffmpeg', '-v', 'error', '-y', *[x for p in parts for x in ('-i', str(p))], '-filter_complex', cut + ';[a0][a1][a2][a3]concat=n=4:v=0:a=1', '-c:a', 'libopus', '-b:a', '64k', str(dst)], check=True)
m = json.loads((aud / 'audio-manifest.json').read_text(encoding='utf-8')); v = m['sounds']['music-market']['variants'][0]
v['dur_s'] = 32.0; v['ogg'].update({'path': dst.name, 'sha256': hashlib.sha256(dst.read_bytes()).hexdigest()}); v['ogg'].update({k: dst.stat().st_size for k in ('bytes', 'size') if k in v['ogg']})
(aud / 'audio-manifest.json').write_text(json.dumps(m, ensure_ascii=False, indent=1), encoding='utf-8'); print(dst.name, dst.stat().st_size)
