# masal.json seviye listesi, design/levels.json ve knowledge.json'u kurallardan üretir. python qa/meta.py
import json, subprocess
js = "global.window={};for(const f of ['shapes','levels','rules'])require('./game/'+f+'.js');const R=window.GAME_RULES;process.stdout.write(JSON.stringify({L:R.LEVELS,E:R.ERROR_TO_LEVEL}))"
d = json.loads(subprocess.check_output(['node', '-e', js]).decode('utf-8'))
tr = json.load(open('game/i18n/tr.json', encoding='utf-8'))
m = json.load(open('masal.json', encoding='utf-8'))
errors = {}
for code, level in d['E'].items():
    errors.setdefault(level, []).append(code)
m['levels'] = [{'levelId': l['id'], 'title': tr[f'L{i + 1}.title'], 'phase': l['phase'], 'outcomeIds': ['G6-GS-6'], 'errorCodes': errors.get(l['id'], [])} for i, l in enumerate(d['L'])]
m['errorToLevel'] = d['E']
m['rulesDeps'] = ['shapes.js', 'levels.js']
m['curriculumNote'] = "GS.6.4.1 (TYMM Görsel Sanatlar programı s.150-151, 2026-12-31'de okundu) kapsamın kaynağıdır. 1-4, 8 ve 11. seviyeler nesne biçimi ve oran hazırlığıdır; 5, 13, 14 ve 20. seviyelerde öğrenci simetrik üçgeni, 9-10, 12 ve 15-19. seviyelerde boşluk, örtme, ritim, derinlik, oran, ayna, yarım ve taslak düzenlerini havadaki parçaların gölgeleriyle kendisi kurar. Kâğıda nesne çizimi oyunda yapılmaz; okulda uygulanır. Lamba görevleri (6, 7) ve ışık yönü seçimi zenginleştirmedir (bu çıktıda yoktur). Öğretmen incelemesi yapılmadı. MEB sorusu yok."
json.dump(m, open('masal.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
k = json.load(open('design/knowledge.json', encoding='utf-8'))
k['rules'] = k['rules'][:2]
k['rules'][1]['mechanic'] = "Öğrenci gölgeleri kendisi yerleştirir; tepe, eşit aralık, örtme, boşluk, ritim, derinlik, oran ve ayna ölçülür, yanlışın nedeni çizgiyle gösterilir."
k['rules'][1]['verification'] = "rules.js judge() birim testleri"
extra = lambda i, s, mech: {'id': i, 'kind': 'skill', 'statement': s, 'source': 'TYMM Görsel Sanatlar, GS.6.4.1, s.150-151', 'boundary': 'approximate', 'misconception': 'Kompozisyon rastgele dizmektir.', 'misconceptionSource': 'tasarım varsayımı', 'mechanic': mech, 'verification': 'rules.js birim testleri'}
k['rules'] += [extra('K3', 'Denge ve simetri ekseni yerleştirmeyle kurulur ve onarılır.', 'Gölgelerle üçgen kurma ve kayan parçayı onarma görevlerinde neden kodlu geri bildirim.'),
               extra('K4', 'Oran-orantı ve yerleştirme kurallarıyla kendi natürmortunu tasarlar.', 'Oran, eksen, sipariş ve galeri görevleri (hepsi asılı parçalarla).')]
json.dump(k, open('design/knowledge.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
beat = lambda i, kind, diff, rules, goal: {'id': f'unit-{i}', 'kind': kind, 'intendedDifficulty': diff, 'rules': rules, 'newConcepts': [], 'goal': goal, 'minutes': 8}
json.dump({'version': 1, 'beats': [beat(1, 'teach', 1, ['K1'], 'Gölgedeki natürmort nesnelerini bul'), beat(2, 'practice', 2, ['K1', 'K2'], 'Işık, biçim ve boşlukla düzen kur'),
           beat(3, 'practice', 3, ['K2', 'K3'], 'Ritim, denge ve derinliği kendin kur'), beat(4, 'test', 4, ['K3', 'K4'], 'Kendi natürmortunu tasarla')]},
          open('design/levels.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
print(len(m['levels']), 'seviye')
