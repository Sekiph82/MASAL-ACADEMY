"""part-A/B/C.json → tasks.json + LEVELS.md (tam) + LEVEL_LISTESI.md (kısa) + 15 MEB yuvası.

Kullanım: python build.py
"""
import json
import sys
from pathlib import Path

HERE = Path(__file__).parent
TITLES = {
    1: 'Anlam Merceği: İpucu ve Tanım', 2: 'Yönerge Postası', 3: 'Açık Mesaj: Ne Demek İstiyor?',
    4: 'VAKA 1 — Karışan Kartpostallar', 5: 'Kesinlik Ölçeri', 6: 'Vurgu Işığı', 7: 'VAKA 2 — Bayram Hazırlığı Notları',
    8: 'Sınır Çizgisi', 9: 'Şart Kapısı', 10: 'Aynı Söz, Farklı İş', 11: 'Sesli Not Stüdyosu',
    12: 'VAKA 3 — Dünya Mutfağı Panosu', 13: 'Satır Arası: Bağlantı İfadesinden Çıkarım', 14: 'VAKA 4 — Kayıp Davetiye',
    15: 'Varsayım Laboratuvarı', 16: 'Ters Ayna: Zıtlık', 17: 'Cümle Tezgâhı: Kendi Sözlerinle',
    18: 'VAKA 5 — Robot Atölyesi Mesajları', 19: 'Olasılık Pusulası', 20: 'Olumsuz Ayna',
    21: 'Lider Mektubu: Mesaj Masası', 22: 'VAKA 6 — Kulübün Yeni Başkanı',
    23: 'Onarım Laboratuvarı: Yazılan mı, Sandığım mı?', 24: 'Bağımsız Akademik Sınav', 25: 'MEB Değerlendirme Yuvaları',
}
THEME = {**{l: '1 Dilimizin Zenginliği' for l in range(1, 5)}, **{l: '2 Bağımsızlık Yolu' for l in (5, 6, 7)},
         **{l: '3 Farklı Dünyalar' for l in range(8, 13)}, **{l: '4 İletişim ve Sosyal İlişkiler' for l in (13, 14)},
         **{l: '5 Bilim ve Teknoloji' for l in range(15, 19)}, **{l: '6 Lider Ruhlar' for l in range(19, 23)},
         23: 'tekrar', 24: 'sınav', 25: 'değerlendirme'}
SRC = 'https://tymm.meb.gov.tr/assets/pdf/ortaokul-turkce-dersi_20260902_111157_977.pdf'
PHASE_TR = {'model': 'Model (Mühür gösterir)', 'guided': 'Rehberli', 'guided_faded': 'Azalan yardım', 'diagnostic': 'Hata atölyesi',
            'independent': 'Bağımsız', 'transfer': 'Transfer', 'case': 'Vaka', 'repair': 'Onarım', 'exam': 'Sınav', 'meb_slot': 'MEB yuvası'}
FIRST_SLOT, N_SLOTS = 145, 15


def error_codes(x, out=None):
    """Etkileşimdeki bütün hata kodları (iç içe adımlar, mercek tuzakları dahil), sırayla."""
    out = [] if out is None else out
    if isinstance(x, dict):
        if isinstance(x.get('error'), str):
            out.append(x['error'])
        for k, v in x.items():
            if k not in ('shown', 'swap'):
                error_codes(v, out)
    elif isinstance(x, list):
        for v in x:
            error_codes(v, out)
    return out


def sent_label(n):
    return f'Mesaj 2 / {n - 100}' if n > 100 else str(n)


def render_interaction(it, ind='  '):
    """SPEC §6 kanonik etkileşimini okunur cevap anahtarı satırlarına çevirir."""
    L = []
    ty = it['type']
    txt = lambda lst: {x['id']: x['text'] for x in lst}
    sw = it.get('swap')
    if sw:
        L.append(f'{ind}- 🔁 **Değiştir-gör:** cümle {sent_label(sw["sentence"])}, “{sw["original"]}” yuvası')
        for c in sw['chips']:
            L.append(f'{ind}  - [{c["text"]}] ({c["function"]}) → {c["scene"]}')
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
                (f'{I[tr["item"]]} sıraya alınır' if tr['slot'] == 'order' else f'{I[tr["item"]]} atılır')
            L.append(f'{ind}- ✘ {head} — `{tr["error"]}`: {tr["why"]}')
    elif ty == 'tablo':
        C, R = txt(it['cols']), txt(it['rows'])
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
    mark = it.get('mark')
    if mark:
        L.append(f'{ind}- 🔍 **Mercek:** cümle ' + ', '.join(sent_label(n) for n in mark['targets']) +
                 (f' ({"; ".join(mark["prompts"])})' if mark.get('prompts') else ''))
        for tr in mark.get('traps', []):
            L.append(f'{ind}- ✘ 🔍 cümle {sent_label(tr["sentence"])} — `{tr["error"]}`: {tr["why"]}')
    sh = it.get('shown')
    if sh:
        for sol in sh.get('solutions', []):
            L.append(f'{ind}- _Gösterilen — {sol["by"]}:_ ' + ' '.join(sol['steps']))
        for x in sh.get('items', []):
            L.append(f'{ind}- _Gösterilen:_ {x}')
        for x in sh.get('versions', []):
            L.append(f'{ind}- _Sürüm:_ {x}')
    return L


def code_key(c):
    order = {'O': 0, 'Y': 1, 'K': 2}
    return (order.get(c[2], 9), int(c.split('.')[-1]))


def main():
    Mt, T = [], []
    for p in ('part-A.json', 'part-B.json', 'part-C.json'):
        d = json.loads((HERE / p).read_text(encoding='utf-8'))
        Mt += d['materials']; T += d['tasks']
    T.sort(key=lambda t: t['id'])
    for n in range(FIRST_SLOT, FIRST_SLOT + N_SLOTS):  # MEB yuvaları: içerik yok, kaynak/hak bekliyor
        T.append({'id': f'{n:03}', 'level': 25, 'phase': 'meb_slot', 'outcomes': [], 'components': [],
                  'skill': 'İzinli ve doğrulanmış MEB değerlendirme sorusu', 'question': None, 'solution': None,
                  'mode': 'assessment', 'source': 'meb_pending',
                  'status': 'pending_source_rights', 'note': 'Resmî soru, kaynak ve kullanım hakkı doğrulanınca eklenir; özgün soru buraya konmaz.'})
    levels = []
    for L in range(1, 26):
        ts = [t for t in T if t['level'] == L]
        codes = sorted({c for t in ts for c in t.get('outcomes', [])}, key=code_key)
        dys = sorted({d for t in ts for d in t.get('dys', [])})
        funcs = sorted({f for t in ts for f in t.get('functions', [])})
        levels.append({'level': L, 'title': TITLES[L], 'theme': THEME[L], 'codes': codes, 'dys': dys, 'functions': funcs,
                       'taskIds': [t['id'] for t in ts]})
    out = {
        'gameId': 'G06-03-06', 'title': 'Mesaj Dedektifi', 'version': 1, 'subject': 'Türkçe', 'grade': 6, 'schoolYear': '2026-2027',
        'taskCount': len(T), 'originalTaskCount': sum(1 for t in T if t.get('source') == 'original'), 'levelCount': len(levels),
        'curriculumSource': SRC,
        'curriculumSha256': 'f9c44b1059a0d5a7a5aa4e0de3dce6821fce3d873c256ca86219e2347f07497a',
        'scope': {'core': ['T.O.6.6', 'T.Y.6.17', 'T.K.6.22'],
                  'languageStructuresNotAssessed': ['DYS.DO.6.7', 'DYS.KY.6.3', 'DYS.DO.6.8', 'DYS.KY.6.4', 'DYS.KY.6.8'],
                  'secondaryLimited': {'T.O.6.8': 'yalnız bağlantı ifadesinin mantıksal sonucundan çıkarım (G06-03-07 birincil)'},
                  'functions': ['kesinlik', 'vurgulama', 'sınırlandırma', 'şart', 'varsayım', 'zıtlık', 'olasılık'],
                  'excluded': 'Sebep-sonuç, ayrıntılandırma, çıkarım, sonuca geldiğini, seçenek, yeniden ifade bağlantı ifadeleri (7. sınıf); '
                              'ekleme/örnek/zaman/duygu, amaç ve karşılaştırma dil yapıları (5. sınıf, yalnız tekrar); öznel-nesnel ayırma (G06-03-15); '
                              'T.O.6.11 kullanılmaz'},
        'notes': 'Bütün mesaj metinleri ve görevler özgündür. DYS kodları ölçmeye dâhil değildir (PDF s.8). L25 MEB yuvaları kaynak ve hak '
                 'doğrulanana dek boştur. Ayrıntı: SPEC.md.',
        'levels': levels, 'materials': Mt, 'tasks': T,
    }
    (HERE / 'tasks.json').write_text(json.dumps(out, ensure_ascii=False, indent=1) + '\n', encoding='utf-8')

    mmap = {m['id']: m for m in Mt}
    md = ['# Mesaj Dedektifi (G06-03-06) — Level listesi', '',
          f'6. sınıf Türkçe, okumada yüzey anlam ve bağlantı ifadeleri. Kaynak: [MEB Ortaokul Türkçe Öğretim Programı]({SRC}). '
          f'{len(levels)} seviye, {out["taskCount"]} görev ({out["originalTaskCount"]} özgün + {N_SLOTS} MEB yuvası), {len(Mt)} özgün mesaj. '
          'Kurallar, çakışma tablosu ve biçim: [SPEC.md](SPEC.md).', '',
          '| L | Seviye | Tema | Kodlar | İşlev | Görev |', '|---:|---|---|---|---|---:|']
    for lv in levels:
        extra = (' + ' + ', '.join(lv['dys']) + ' (ölçülmez)') if lv['dys'] else ''
        md.append(f'| {lv["level"]} | {lv["title"]} | {lv["theme"]} | {", ".join(lv["codes"]) or "—"}{extra} | '
                  f'{", ".join(lv["functions"]) or "—"} | {len(lv["taskIds"])} |')
    for lv in levels:
        md += ['', f'## {lv["level"]} · {lv["title"]}', '',
               f'Tema: {lv["theme"]} · Kodlar: {", ".join(lv["codes"]) or "kaynak/hak bekliyor"}'
               + (f' · DYS (ölçülmez): {", ".join(lv["dys"])}' if lv['dys'] else ''), '']
        for t in [t for t in T if t['level'] == lv['level']]:
            if t['phase'] == 'meb_slot':
                md.append(f'- **{t["id"]}** · MEB yuvası — resmî soru, kaynak ve kullanım hakkı doğrulanınca eklenir.')
                continue
            m = mmap.get(t['material'], {})
            m2 = t.get('material2')
            m2 = m2 if isinstance(m2, list) else ([m2] if m2 else [])
            wrong = error_codes(t.get('interaction') or {})
            md += [f'### {t["id"]} · {PHASE_TR.get(t["phase"], t["phase"])} · {t["skill"]}', '',
                   f'- **Mesaj:** {t["material"]} — {m.get("kind", "")}: “{m.get("title", "")}”' + (f' + {", ".join(m2)}' if m2 else ''),
                   f'- **Görev:** {t["question"]}',
                   f'- **Araç:** {t["mechanic"]} · **Adımlar:** {" → ".join(t.get("steps", []))}',
                   f'- **Değiştir-gör:** {t.get("swapCue", "")}',
                   f'- **Çözüm:** {t["solution"]}']
            if t.get('functions'):
                md.append(f'- **İşlev:** {", ".join(t["functions"])}')
            if t.get('evidence'):
                md.append(f'- **Kanıt:** cümle {t["evidence"].get("sentences")} — “{t["evidence"].get("quote", "")}”')
            if t.get('interaction'):
                md.append(f'- **Etkileşim ({t["interaction"]["type"]}) — cevap anahtarı:**')
                md += render_interaction(t['interaction'])
            if t.get('rubric'):
                md.append(f'- **Rubrik:** {"; ".join(t["rubric"])}')
            if wrong:
                md.append('- **Yanlışta:** ' + '; '.join(f'{e} → L{t["repair"][e]}: {t["feedback"][e]}' for e in dict.fromkeys(wrong)))
            md.append(f'- **Kazanım:** {", ".join(t["components"])}' + (f' · DYS (ölçülmez): {", ".join(t["dys"])}' if t.get('dys') else '')
                      + f' · yardım: {t["help"]}')
            md.append('')
    md += ['', '## Mesaj metinleri', '']
    for m in Mt:
        md += [f'### {m["id"]} · {m["kind"]} · {m["title"]}', '',
               f'_Gönderen: {m.get("from", "")}' + (f' → {m["to"]}' if m.get('to') else '') + f' · tema {m.get("theme")}_', '']
        for s in m['sentences']:
            md.append(f'{s["n"]}. {s["text"]}')
        for v in m.get('visual') or []:
            md.append(f'   - görsel ({v["n"]}): {v["desc"]}')
        if m.get('scene'):
            md.append(f'   - sahne: {m["scene"]}')
        md.append('')
    (HERE / 'LEVELS.md').write_text('\n'.join(md) + '\n', encoding='utf-8')
    sh = ['# Mesaj Dedektifi — Level listesi (kısa)', '',
          f'{len(levels)} seviye · {out["taskCount"]} görev ({out["originalTaskCount"]} özgün + {N_SLOTS} MEB yuvası) · {len(Mt)} özgün mesaj. '
          'Ayrıntılı görevler, çözümler, kanıtlar ve mesaj metinleri: [LEVELS.md](LEVELS.md). Kurallar ve çakışma tablosu: [SPEC.md](SPEC.md).', '']
    for lv in levels:
        sh += [f'## L{lv["level"]} · {lv["title"]}',
               f'_{lv["theme"]} · {", ".join(lv["codes"]) or "kaynak/hak bekliyor"}'
               + (f' · DYS (ölçülmez): {", ".join(lv["dys"])}' if lv['dys'] else '')
               + (f' · işlev: {", ".join(lv["functions"])}' if lv['functions'] else '') + '_', '']
        for t in [t for t in T if t['level'] == lv['level']]:
            if t['phase'] == 'meb_slot':
                sh.append(f'- {t["id"]} · MEB yuvası (boş, kaynak/hak bekliyor)'); continue
            m = mmap.get(t['material'], {})
            q = t['question'].replace('\n', ' ')
            q = q if len(q) <= 190 else q[:187].rsplit(' ', 1)[0] + '…'
            sh.append(f'- **{t["id"]}** {PHASE_TR.get(t["phase"], t["phase"])} · _{m.get("kind", "")}: {m.get("title", "")}_ · {t["mechanic"]} — {q}')
        sh.append('')
    (HERE / 'LEVEL_LISTESI.md').write_text('\n'.join(sh) + '\n', encoding='utf-8')
    print(f'tasks.json: {out["taskCount"]} görev, {len(Mt)} mesaj, {len(levels)} seviye; LEVELS.md + LEVEL_LISTESI.md yazıldı')


if __name__ == '__main__':
    sys.stdout.reconfigure(encoding='utf-8')
    main()
