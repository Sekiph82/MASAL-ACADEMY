# -*- coding: utf-8 -*-
"""Kuvvet Arenası: her görevi 3D arenadaki bir dünya eylemine bağlar (act / obj / does / phase).

Kullanım: python -X utf8 content/v9/science/force-arena/world.py   (idempotent; tasks.json'u yerinde günceller)
Soru/çözüm metnine dokunmaz; yalnız dünya alanlarını ve görev aşamasını yazar. Kurallar validate.py'de.
"""
import json
import re
from pathlib import Path

HERE = Path(__file__).resolve().parent
SRC = HERE / 'tasks.json'

# seviye → (dünya nesnesi, varsayılan eylem, [(anahtar sözcük, eylem[, başka nesne])])
LEVEL_WORLD = {
    1: ('sandik', 'push', [(r'çek', 'pull')]),
    2: ('kizak_arabasi', 'accelerate', [(r'yavaş|durdur|fren', 'brake'), (r'yön|dön|sap', 'turn'), (r'şekl|ez|bük|yay|sünger|hamur', 'squash', 'sekil_tezgahi')]),
    3: ('yay_dinamometre', 'read', [(r'ayarla|sıfırla|kalibr', 'calibrate'), (r'as|ası|tak', 'hang')]),
    4: ('halat_kancasi', 'attach', []),
    5: ('robot_cekici', 'assign', []),
    6: ('kuvvet_oku', 'drag_arrow', [(r'sınıfla|ayır|grupla', 'sort')]),
    7: ('kuvvet_oku', 'drag_arrow', []),
    8: ('sema_tahtasi', 'fix_arrow', []),
    9: ('halat_takimi', 'set_team', [(r'yukarı|aşağı|vinç|kaldır', 'hoist')]),
    10: ('robot_cekici', 'assign', [(r'kaldır|çıkar', 'remove')]),
    11: ('halat_takimi', 'pair', [(r'yukarı|aşağı', 'hoist')]),
    12: ('halat_takimi', 'pair', [(r'yukarı|aşağı', 'hoist')]),
    13: ('robot_cekici', 'assign', []),
    14: ('kuvvet_oku', 'drag_arrow', []),
    15: ('robot_cekici', 'assign', [(r'kaldır|çıkar', 'remove')]),
    16: ('denge_tablasi', 'balance', []),
    17: ('denge_tablasi', 'balance', []),
    18: ('sandik', 'push', [(r'kaldır|çıkar', 'remove', 'robot_cekici')]),
    19: ('kizak_arabasi', 'run', []),
    20: ('sandik', 'push', [(r'kaldır|çıkar', 'remove', 'robot_cekici')]),
    21: ('kizak_arabasi', 'accelerate', [(r'yavaş', 'brake')]),
    22: ('kizak_arabasi', 'brake', [(r'yön|dön|geri', 'turn')]),
    23: ('tahmin_bayragi', 'flag', []),
    24: ('hipotez_panosu', 'pin', []),
    25: ('deney_duzenegi', 'set_variable', []),
    26: ('deney_duzenegi', 'run_trial', [(r'kaydet|tablo|veri|grafik', 'record')]),
    27: ('hipotez_panosu', 'conclude', []),
    28: ('muhendis_tezgahi', 'design', []),
    29: ('yanilgi_kapisi', 'test_claim', []),
}
EXAM_LEVELS = {30, 31}


def phase_for(pos, n, level):
    if level in EXAM_LEVELS:
        return 'exam'
    if level == 29:
        return 'repair' if pos < n - 2 else 'independent'
    order = ['model', 'guided', 'guided', 'partial']
    if pos < len(order) and pos < n - 2:
        return order[pos]
    return 'transfer' if pos == n - 1 else 'independent'


def main():
    from validate import OBJ3D  # tek kaynak: etki metinleri validatördeki nesne tablosunda
    data = json.loads(SRC.read_text(encoding='utf-8'))
    by_id = {t['id']: t for t in data['tasks']}
    for lv in data['levels']:
        n = len(lv['taskIds'])
        lv['phase'] = 'exam' if lv['level'] in EXAM_LEVELS else 'learn'
        for pos, tid in enumerate(lv['taskIds']):
            t = by_id[tid]
            t['phase'] = phase_for(pos, n, lv['level'])
            for k in ('act', 'obj', 'does'):
                t.pop(k, None)
            if lv['level'] in EXAM_LEVELS:
                continue
            obj, act, rules = LEVEL_WORLD[lv['level']]
            for pat, a, *o in rules:
                if re.search(pat, t['question'], re.I):
                    act, obj = a, (o[0] if o else obj)
                    break
            t['act'], t['obj'], t['does'] = act, obj, OBJ3D[obj][1]
    # anahtar sırası sabit: okunabilir fark
    order = ['id', 'level', 'phase', 'question', 'solution', 'skill', 'mode', 'source', 'act', 'obj', 'does']
    data['tasks'] = [{k: t[k] for k in order if k in t} | {k: v for k, v in t.items() if k not in order} for t in data['tasks']]
    SRC.write_text(json.dumps(data, ensure_ascii=False, indent=2) + '\n', encoding='utf-8', newline='\n')
    print('dünya alanları yazıldı:', sum(1 for t in data['tasks'] if 'act' in t), 'görev;', sum(1 for t in data['tasks'] if t['phase'] == 'exam'), 'sınav görevi')


if __name__ == '__main__':
    main()
