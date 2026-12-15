"""Öğretmen ekranları için kazanım dizini: curriculum/grade-06/outcomes/*.json -> apps/academy/public/kazanimlar.json.
Yalnız kimlik, resmî kod, tema ve kısa konu etiketi alınır; resmî açıklama metni (text_rights doğrulanmadı) kopyalanmaz."""
import json, glob, os
out = []
for f in sorted(glob.glob('curriculum/grade-06/outcomes/*.json')):
    for x in json.load(open(f, encoding='utf-8')):
        out.append({'id': x['outcome_id'], 'code': x['official_code'], 'subject': x['subject'], 'theme': x.get('theme', ''), 'topic': x.get('topic', ''), 'verified': bool(x.get('verified'))})
json.dump({'note': 'Kaynak: curriculum/grade-06/outcomes (TYMM 2026-2027). Açıklama metinleri hak doğrulaması bekler; yalnız kod ve konu etiketi.', 'outcomes': out},
          open('apps/academy/public/kazanimlar.json', 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
print('ok', len(out))
