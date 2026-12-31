# design/LEVEL_PLAN.md'yi seviyelerden ve metinlerden üretir. python qa/plan.py
import json, subprocess
js = "global.window={};for(const f of ['shapes','levels','rules'])require('./game/'+f+'.js');process.stdout.write(JSON.stringify(window.GOLGE_LEVELS.LEVELS))"
L = json.loads(subprocess.check_output(['node', '-e', js]).decode('utf-8'))
tr = json.load(open('game/i18n/tr.json', encoding='utf-8'))
m = json.load(open('masal.json', encoding='utf-8'))
mech = {'turn': 'Asılı parçayı çevirir (gerekirse taşır)', 'light': 'Lambayı taşır', 'place': 'Nesneleri masaya/rafa sürükler'}
own = [i + 1 for i, l in enumerate(L) if any((t['mech'] == 'place' and len(t['items']) >= 3) or (t['mech'] == 'turn' and 'rule' in t) for t in l['tasks'])]
o = ['# Seviye planı: 20 oynanır seviye', '', 'Kod GS.6.4.1 = G6-GS-6 (s.150). Lamba görevleri ve ton/ışık programda bu çıktıda yoktur: zenginleştirme.', '',
     '| # | Seviye | Çocuk ne yapar | Görev sayısı | Hata kodları | GS.6.4.1 yerleştirme |', '|---|---|---|---|---|---|']
for i, l in enumerate(L):
    codes = ', '.join(m['levels'][i]['errorCodes']) or '—'
    o.append(f"| {i + 1} | {tr[f'L{i + 1}.title']} | {tr[f'goal.L{i + 1}']} ({', '.join(sorted({mech[t['mech']] for t in l['tasks']}))}) | {len(l['tasks'])} | {codes} | {'✔' if i + 1 in own else ''} |")
o += ['', f'Simetrik üçgeni öğrencinin kendi yerleştirmesiyle kurduğu seviye: {len(own)}/20 ({", ".join(map(str, own))}).', '',
      'Kabul: gölge örtüşmesi ≥0,76 ve parmak kaldırıldıktan sonra 1 sn tutulur; parmak kayması hata sayılmaz. Kompozisyon görevlerinde "Bak" ile ölçülür, yanlışta neden kodu ve çizgi gösterilir.', '',
      'Kalan 160 seviye: design/KALAN_LEVELLER.md.', '']
open('design/LEVEL_PLAN.md', 'w', encoding='utf-8').write('\n'.join(o))
