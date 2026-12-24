"""İş listelerini tek tek codex-imagegen'e verir. Kullanım: python art/generate.py <run.py yolu> [ad ...]
Çalıştırıcı, Codex'in kopyaladığı result.png dosyasını okuyamazsa (Errno 13) aynı işin özgün çıktısı
~/.codex/generated_images/<iş kimliği>/ içinden alınır; yeni üretim yapılmaz."""
import json, re, shutil, subprocess, sys, tempfile
from pathlib import Path
here = Path(__file__).resolve().parent; home = Path.home(); runner = sys.argv[1]; only = set(sys.argv[2:])
for name in ('1', '2', '5', '3', '4', '6'):
    man = json.loads((here / f'imagegen-{name}.json').read_text(encoding='utf-8'))
    for job in man['jobs']:
        out = here / 'drafts' / job['name']
        if out.exists() or (only and job['name'][:-4] not in only): continue
        if any(not (Path(man['project_root']) / r).exists() for r in job['references']): print('REFERANS YOK', job['name'], flush=True); continue
        with tempfile.TemporaryDirectory() as d:
            p = Path(d) / 'one.json'; p.write_text(json.dumps({**man, 'jobs': [job]}), encoding='utf-8')
            logs = set((home / '.codex-imagegen').glob('*.log'))
            r = subprocess.run([sys.executable, runner, str(p)], capture_output=True, text=True)
        msg = (r.stdout + r.stderr).strip()
        if out.exists(): print('OK', job['name'], flush=True); continue
        new = [x for x in (home / '.codex-imagegen').glob('*.log') if x not in logs]
        got = None
        if 'Errno 13' in msg and len(new) == 1:
            tid = re.search(r'"thread_id":"([0-9a-f-]+)"', new[0].read_text(encoding='utf-8', errors='replace'))
            pics = sorted((home / '.codex/generated_images' / tid[1]).glob('*.png')) if tid else []
            if pics: got = pics[-1]; shutil.copyfile(got, out)
        print(('OZGUN CIKTIDAN' if got else 'BASARISIZ'), job['name'], msg[-200:], flush=True)
