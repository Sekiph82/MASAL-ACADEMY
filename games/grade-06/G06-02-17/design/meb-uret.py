# apps/academy eşlemesinden game/meb.js üretir. Yalnız kimlik, görsel yolu, cevap harfi ve konu yazılır:
# MEB soru metni ve görseli depoya girmez. Çalıştırma (depo kökünden): python games/grade-06/G06-02-17/design/meb-uret.py
import json
from pathlib import Path

root = Path(__file__).resolve().parents[4]
giris = root / 'apps/academy/public/giris'
read = lambda p: json.loads(p.read_text(encoding='utf-8'))
units, linked = read(giris / 'meb-eslesme.json')['G06-02-17'], read(giris / 'meb-baglanti.json')['G06-02-17']
index = {q['id']: q for q in read(root / 'yerel/MEB-kaynak/sorular/index.json')['questions']}
out = []


def add(meb_id, img, answer, repair, topic, source, solved):
    out.append({'id': 'MEB-' + meb_id, 'levelId': 'G06-02-17-L23', 'phase': 'partial', 'kind': 'meb', 'mebId': meb_id, 'img': img,
                'answer': answer, 'repair': repair, 'topic': topic, 'source': source, 'solved': solved, 'rights': 'MEB; yalnız sınıf girişiyle görsel olarak açılır'})


for u in units:
    for i in u['ids']:
        add(i, index[i]['img'], index[i]['answer'], u['repair'][i], u['title'], f"MEB 6. Sınıf Beceri Temelli Sorular 2022-2023, soru {index[i]['no']}", False)
for s in linked:
    for q in s['questions']:
        add(f"{s['source']}:{s.get('section') or ''}:{q['no']}", f"EK/{s['source']}/{s['section']}-{q['no']:02d}.webp", q['answer'], q['repair'], q['topic'],
            f"MEB {s['title']}, soru {q['no']}", q['keySource'] == 'solved')
assert all(q['answer'] in 'ABCD' and (root / 'yerel/MEB-kaynak/sorular' / q['img']).exists() for q in out)
(root / 'games/grade-06/G06-02-17/game/meb.js').write_text(
    '// Üretildi: design/meb-uret.py — elle düzenleme. Soru metni yoktur.\nwindow.SINK_TASKS.push(...' + json.dumps(out, ensure_ascii=False, indent=1) + ');\n', encoding='utf-8', newline='\n')
print(len(out), sum(q['solved'] for q in out), sorted({q['repair'][-3:] for q in out}))
