# design/LEVEL_PLAN.md'yi seviyelerden ve metinlerden üretir. python qa/plan.py
import json, subprocess
js = "global.window={};for(const f of ['shapes','levels','rules'])require('./game/'+f+'.js');process.stdout.write(JSON.stringify(window.GOLGE_LEVELS.LEVELS))"
L = json.loads(subprocess.check_output(['node', '-e', js]).decode('utf-8'))
tr = json.load(open('game/i18n/tr.json', encoding='utf-8'))
m = json.load(open('masal.json', encoding='utf-8'))
mech = lambda t: 'lambayı taşır' if 'lamp' in t else 'yürüyen gölgeyi doğru anda durdurur' if t.get('walk') else 'parçayı çevirir, iki lambayı dener' if t.get('twin') else 'asılı parçayı çevirir, gölgesini yerine koyar' if any(p.get('move') for p in t['pieces']) else 'asılı parçayı çevirir'
own = [i + 1 for i, l in enumerate(L) if any('rule' in t and not t['rule'].get('type') and any(p.get('move') and True for p in t['pieces']) for t in l['tasks'])]
o = ['# Seviye planı: 20 oynanır seviye', '', 'Kod GS.6.4.1 = G6-GS-6 (s.150). Lamba görevleri ve ton/ışık programda bu çıktıda yoktur: zenginleştirme. Yirmi seviyenin hepsinde parçalar havada asılıdır; masaya ya da rafa nesne dizme yoktur. Kâğıda çizim oyunda değil, okulda uygulanır.', '',
     '| # | Seviye | Çocuk ne yapar | Görev sayısı | Hata kodları | GS.6.4.1 yerleştirme |', '|---|---|---|---|---|---|']
for i, l in enumerate(L):
    codes = ', '.join(m['levels'][i]['errorCodes']) or '—'
    o.append(f"| {i + 1} | {tr[f'L{i + 1}.title']} | {tr[f'goal.L{i + 1}'].replace('Gölgede {name}', 'Gölgede istenen nesne').replace('{name}', 'İstenen nesne')} ({'; '.join(sorted({mech(t) for t in l['tasks']}))}) | {len(l['tasks'])} | {codes} | {'✔' if i + 1 in own else ''} |")
o += ['', f'Her seviye ayrı bir fikir sorar. Simetrik üçgeni öğrencinin kendi yerleştirmesiyle kurduğu seviye: {len(own)}/20 ({", ".join(map(str, own))}).', '',
      'Kabul: duruş örtüşmesi ≥0,93, ya da ≥0,66 ve açı farkı en çok 4°; parmak kaldırıldıktan sonra 1,3 sn tutulur (kımıldatmayan dokunuş sayacı sıfırlamaz). Çok bırakışla bulunan görev bağımsız kanıt sayılmaz; parmak kayması hata sayılmaz. Kompozisyon görevlerinde "Bak" ile ölçülür, yanlışta neden kodu ve çizgi gösterilir.', '',
      'Kalan 160 seviye: design/KALAN_LEVELLER.md.', '']
open('design/LEVEL_PLAN.md', 'w', encoding='utf-8').write('\n'.join(o))
