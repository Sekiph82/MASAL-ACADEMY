"""part-A/B/C.json → tasks.json + LEVELS.md (okunur level listesi).

Kullanım: python build.py
"""
import json
from pathlib import Path

HERE = Path(__file__).parent
TITLES = {
    1: 'Dinleme Planı: Strateji ve Yöntem', 2: 'Frekans Tahmini', 3: 'Not Defteri: Anahtar Kelimeler',
    4: 'Kulak Avı: Duyduğunu Yakala', 5: 'VAKA 1 — Kayıp Kelimeler', 6: 'Yayın Seçimi', 7: 'Radyo Tiyatrosu',
    8: 'VAKA 2 — Kayıp Bayrak Yayını', 9: 'Sesli İpuçları: Çıkarım', 10: 'Görüntülü Yayın: Çoklu Ortam',
    11: 'Dinleyici Jürisi: Değerlendirme', 12: 'Dedektif Günlüğü', 13: 'VAKA 3 — Dünya Frekansı',
    14: 'Bakış Açısı Stüdyosu: Yorum', 15: 'Bilgi Dosyası: Sınıfla, Geliştir, Haritala', 16: 'VAKA 4 — Mahalle Hattı',
    17: 'İki Kanal: Karşılaştırma', 18: 'Dosya Özeti', 19: 'Eleştirmen Masası', 20: 'VAKA 5 — Bilim Bandı',
    21: 'Çözüm Ofisi', 22: 'VAKA 6 — Liderlik Yayını', 23: 'Onarım Laboratuvarı: Duyulan mı, Varsayılan mı?',
    24: 'Bağımsız Akademik Sınav', 25: 'MEB Değerlendirme Yuvaları',
}
THEME = {**{l: '1 Dilimizin Zenginliği' for l in range(1, 6)}, **{l: '2 Bağımsızlık Yolu' for l in (6, 7, 8)},
         **{l: '3 Farklı Dünyalar' for l in range(9, 14)}, **{l: '4 İletişim ve Sosyal İlişkiler' for l in (14, 15, 16)},
         **{l: '5 Bilim ve Teknoloji' for l in range(17, 21)}, **{l: '6 Lider Ruhlar' for l in (21, 22)},
         23: 'tekrar', 24: 'sınav', 25: 'değerlendirme'}
SRC = 'https://tymm.meb.gov.tr/assets/pdf/ortaokul-turkce-dersi_20260902_111157_977.pdf'
PHASE_TR = {'model': 'Model (Frekans gösterir)', 'guided': 'Rehberli', 'guided_faded': 'Azalan yardım', 'diagnostic': 'Hata atölyesi',
            'independent': 'Bağımsız', 'transfer': 'Transfer', 'case': 'Vaka', 'repair': 'Onarım', 'exam': 'Sınav', 'meb_slot': 'MEB yuvası'}


def error_codes(x, out=None):
    """Etkileşimdeki bütün hata kodları (iç içe adımlar, pin tuzakları dahil), sırayla."""
    out = [] if out is None else out
    if isinstance(x, dict):
        if isinstance(x.get('error'), str):
            out.append(x['error'])
        for k, v in x.items():
            if k != 'shown':
                error_codes(v, out)
    elif isinstance(x, list):
        for v in x:
            error_codes(v, out)
    return out


def seg_label(n):
    return f'Kanal 2 / {n - 100}' if n > 100 else str(n)


def render_interaction(it, ind='  '):
    """SPEC §6 kanonik etkileşimini okunur cevap anahtarı satırlarına çevirir."""
    L = []
    ty = it['type']
    txt = lambda lst: {x['id']: x['text'] for x in lst}
    if ty in ('secim', 'coklu_secim'):
        for o in it['options']:
            L.append(f'{ind}- ✔ {o["text"]}' if o.get('correct') else f'{ind}- ✘ {o["text"]} — `{o["error"]}`: {o["why"]}')
    elif ty in ('siniflama', 'eslestirme'):
        I, S = txt(it['items']), txt(it['slots'])
        for sid, st in S.items():
            got = [I[i] for i, v in it['key'].items() if v == sid]
            L.append(f'{ind}- **{st}** ← ' + ('; '.join(got) if got else '_(boş kalır)_'))
        none = [I[i] for i, v in it['key'].items() if v is None]
        if none:
            L.append(f'{ind}- _hiçbir yuvaya girmez:_ ' + '; '.join(none))
        for tr in it.get('traps', []):
            if 'item' in tr:
                head = f'{I[tr["item"]]} → {S[tr["slot"]]}' + (f' (“{tr["text"]}”)' if tr.get('text') else '')
            elif tr.get('empty'):
                head = f'“{S[tr["slot"]]}” boş bırakılır'
            else:
                head = tr['text']
            L.append(f'{ind}- ✘ {head} — `{tr["error"]}`: {tr["why"]}')
    elif ty == 'siralama':
        I = txt(it['items'])
        L.append(f'{ind}- **Sıra:** ' + ' → '.join(f'{k + 1}) {I[i]}' for k, i in enumerate(it['key']['order'])))
        if it['key'].get('discard'):
            L.append(f'{ind}- **Atılır:** ' + '; '.join(I[i] for i in it['key']['discard']))
        for tr in it.get('traps', []):
            head = ('sıra ' + ' → '.join(str(it['key']['order'].index(i) + 1) for i in tr['order'])) if 'order' in tr else \
                (f'{I[tr["item"]]} özete alınır' if tr['slot'] == 'order' else f'{I[tr["item"]]} atılır')
            L.append(f'{ind}- ✘ {head} — `{tr["error"]}`: {tr["why"]}')
    elif ty == 'tablo':
        C = txt(it['cols'])
        R = txt(it['rows'])
        for rid, row in it['key'].items():
            L.append(f'{ind}- {R[rid]}: ' + ', '.join(f'{C[c]} {"✔" if v else "✘"}' for c, v in row.items()))
        for tr in it.get('traps', []):
            L.append(f'{ind}- ✘ {R[tr["row"]][:40]}… / {C[tr["col"]]} = {"✔" if tr["value"] else "✘"} — `{tr["error"]}`: {tr["why"]}')
    elif ty in ('yazma', 'kayit'):
        if it.get('slots'):
            L.append(f'{ind}- **Alanlar:** ' + ' | '.join(it['slots']))
        if it.get('answer'):
            L.append(f'{ind}- **Beklenen:** {it["answer"]}')
        for tr in it.get('traps', []):
            L.append(f'{ind}- ✘ {tr["pattern"]} — `{tr["error"]}`: {tr["why"]}')
    elif ty == 'adimli':
        for k, st in enumerate(it['steps']):
            L.append(f'{ind}- Adım {k + 1}' + (f' ({st["label"]})' if st.get('label') else '') + f' · {st["type"]}')
            L += render_interaction(st, ind + '  ')
    pin = it.get('pin')
    if pin:
        L.append(f'{ind}- 📌 **Pin:** bölüm ' + ', '.join(seg_label(n) for n in pin['targets']) +
                 (f' ({"; ".join(pin["prompts"])})' if pin.get('prompts') else ''))
        for tr in pin.get('traps', []):
            L.append(f'{ind}- ✘ 📌 bölüm {seg_label(tr["segment"])} — `{tr["error"]}`: {tr["why"]}')
    sh = it.get('shown')
    if sh:
        for sol in sh.get('solutions', []):
            L.append(f'{ind}- _Gösterilen — {sol["by"]}:_ ' + ' '.join(sol['steps']))
        for x in sh.get('items', []):
            L.append(f'{ind}- _Gösterilen:_ {x}')
        if sh.get('dictionary'):
            L.append(f'{ind}- _Sözlük:_ ' + ' · '.join(sh['dictionary']))
    return L


def main():
    B, T = [], []
    for p in ('part-A.json', 'part-B.json', 'part-C.json'):
        d = json.loads((HERE / p).read_text(encoding='utf-8'))
        B += d['broadcasts']; T += d['tasks']
    T.sort(key=lambda t: t['id'])
    for n in range(144, 159):  # MEB yuvaları: içerik yok, kaynak/hak bekliyor
        T.append({'id': f'{n:03}', 'level': 25, 'phase': 'meb_slot', 'outcomes': [], 'components': [],
                  'skill': 'İzinli ve doğrulanmış MEB değerlendirme sorusu', 'question': None, 'solution': None,
                  'mode': 'assessment', 'source': 'meb_pending',
                  'status': 'pending_source_rights', 'note': 'Resmî soru, kaynak ve kullanım hakkı doğrulanınca eklenir; özgün soru buraya konmaz.'})
    levels = []
    for L in range(1, 26):
        ts = [t for t in T if t['level'] == L]
        codes = sorted({c for t in ts for c in t.get('outcomes', [])}, key=lambda c: (c[2], int(c.split('.')[-1])))
        levels.append({'level': L, 'title': TITLES[L], 'theme': THEME[L], 'codes': codes, 'taskIds': [t['id'] for t in ts]})
    out = {
        'gameId': 'G06-03-19', 'title': 'Radyo Dedektifi', 'version': 1, 'subject': 'Türkçe', 'grade': 6, 'schoolYear': '2026-2027',
        'taskCount': len(T), 'originalTaskCount': sum(1 for t in T if t.get('source') == 'original'), 'levelCount': len(levels),
        'curriculumSource': SRC,
        'curriculumSha256': 'f9c44b1059a0d5a7a5aa4e0de3dce6821fce3d873c256ca86219e2347f07497a',
        'scope': {'core': 'T.D.6.1–T.D.6.23 (Dinleme/İzleme, 6. sınıfın tamamı)',
                  'speaking': ['T.K.6.4', 'T.K.6.13', 'T.K.6.14', 'T.K.6.15', 'T.K.6.17', 'T.K.6.24'],
                  'excluded': 'İkna teknikleri ve medya sorgulama (7–8. sınıf), sebep-sonuç/problem-çözüm metin yapısı (7. sınıf)'},
        'notes': 'Bütün yayın metinleri ve görevler özgündür. L25 MEB yuvaları kaynak ve hak doğrulanana dek boştur. Ayrıntı: SPEC.md.',
        'levels': levels, 'broadcasts': B, 'tasks': T,
    }
    (HERE / 'tasks.json').write_text(json.dumps(out, ensure_ascii=False, indent=1) + '\n', encoding='utf-8')

    bmap = {b['id']: b for b in B}
    md = ['# Radyo Dedektifi (G06-03-19) — Level listesi', '',
          f'6. sınıf Türkçe, Dinleme/İzleme. Kaynak: [MEB Ortaokul Türkçe Öğretim Programı]({SRC}). '
          f'{len(levels)} seviye, {out["taskCount"]} görev ({out["originalTaskCount"]} özgün + 15 MEB yuvası), {len(B)} özgün yayın. '
          'Kurallar, çakışma tablosu ve biçim: [SPEC.md](SPEC.md).', '',
          '| L | Seviye | Tema | Kodlar | Görev |', '|---:|---|---|---|---:|']
    for lv in levels:
        md.append(f'| {lv["level"]} | {lv["title"]} | {lv["theme"]} | {", ".join(lv["codes"]) or "—"} | {len(lv["taskIds"])} |')
    for lv in levels:
        md += ['', f'## {lv["level"]} · {lv["title"]}', '', f'Tema: {lv["theme"]} · Kodlar: {", ".join(lv["codes"]) or "kaynak/hak bekliyor"}', '']
        for t in [t for t in T if t['level'] == lv['level']]:
            if t['phase'] == 'meb_slot':
                md.append(f'- **{t["id"]}** · MEB yuvası — resmî soru, kaynak ve kullanım hakkı doğrulanınca eklenir.')
                continue
            b = bmap.get(t['broadcast'], {})
            wrong = error_codes(t.get('interaction') or {})
            md += [f'### {t["id"]} · {PHASE_TR.get(t["phase"], t["phase"])} · {t["skill"]}', '',
                   f'- **Yayın:** {t["broadcast"]} — {b.get("kind", "")}: “{b.get("title", "")}”' + (f' + {t["broadcast2"]}' if t.get('broadcast2') else ''),
                   f'- **Görev:** {t["question"]}',
                   f'- **Araç:** {t["mechanic"]} · **Adımlar:** {" → ".join(t.get("steps", []))}',
                   f'- **Neden dinleyerek:** {t.get("audioCue", "")}',
                   f'- **Çözüm:** {t["solution"]}']
            if t.get('evidence'):
                md.append(f'- **Kanıt:** bölüm {t["evidence"].get("segments")} — “{t["evidence"].get("quote", "")}”')
            if t.get('interaction'):
                md.append(f'- **Etkileşim ({t["interaction"]["type"]}) — cevap anahtarı:**')
                md += render_interaction(t['interaction'])
            if t.get('rubric'):
                md.append(f'- **Rubrik:** {"; ".join(t["rubric"])}')
            if wrong:
                md.append(f'- **Yanlışta:** ' + '; '.join(f'{e} → L{t["repair"][e]}: {t["feedback"][e]}' for e in dict.fromkeys(wrong)))
            md.append(f'- **Kazanım:** {", ".join(t["components"])} · yardım: {t["help"]}')
            md.append('')
    md += ['', '## Yayın metinleri', '']
    for b in B:
        md += [f'### {b["id"]} · {b["kind"]} · {b["title"]}', '']
        for s in b['segments']:
            extra = ', '.join(x for x in (s.get('tone'), f'efekt: {s["sfx"]}' if s.get('sfx') else '', 'duraklama' if s.get('pause') else '') if x)
            md.append(f'{s["n"]}. **{s.get("speaker", "")}**' + (f' _({extra})_' if extra else '') + f': {s["text"]}')
        for sc in b.get('screen') or []:
            md.append(f'   - ekran ({sc["n"]}, {sc["kind"]}): {sc["desc"]}')
        md.append('')
    (HERE / 'LEVELS.md').write_text('\n'.join(md) + '\n', encoding='utf-8')
    # Kısa inceleme listesi: seviye başına görevler tek satır
    sh = ['# Radyo Dedektifi — Level listesi (kısa)', '',
          f'{len(levels)} seviye · {out["taskCount"]} görev ({out["originalTaskCount"]} özgün + 15 MEB yuvası) · {len(B)} özgün radyo yayını. '
          'Ayrıntılı görevler, çözümler, kanıtlar ve yayın metinleri: [LEVELS.md](LEVELS.md). Kurallar ve çakışma tablosu: [SPEC.md](SPEC.md).', '']
    for lv in levels:
        sh += [f'## L{lv["level"]} · {lv["title"]}', f'_{lv["theme"]} · {", ".join(lv["codes"]) or "kaynak/hak bekliyor"}_', '']
        for t in [t for t in T if t['level'] == lv['level']]:
            if t['phase'] == 'meb_slot':
                sh.append(f'- {t["id"]} · MEB yuvası (boş, kaynak/hak bekliyor)'); continue
            b = bmap.get(t['broadcast'], {})
            q = t['question'].replace('\n', ' ')
            q = q if len(q) <= 190 else q[:187].rsplit(' ', 1)[0] + '…'
            sh.append(f'- **{t["id"]}** {PHASE_TR.get(t["phase"], t["phase"])} · _{b.get("kind", "")}: {b.get("title", "")}_ · {t["mechanic"]} — {q}')
        sh.append('')
    (HERE / 'LEVEL_LISTESI.md').write_text('\n'.join(sh) + '\n', encoding='utf-8')
    print(f'tasks.json: {out["taskCount"]} görev, {len(B)} yayın, {len(levels)} seviye; LEVELS.md yazıldı')


if __name__ == '__main__':
    main()
