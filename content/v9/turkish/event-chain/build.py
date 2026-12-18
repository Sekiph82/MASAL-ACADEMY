"""part-A/B/C.json → tasks.json + LEVELS.md (tam) + LEVEL_LISTESI.md (kısa) + 15 MEB yuvası.

Kullanım: python build.py            (üç bölüm de olmalı)
         python build.py --allow-missing   (deneme: eksik bölümü atlar, çıktıya "eksik" yazar)
"""
import json
import sys
from pathlib import Path

HERE = Path(__file__).parent
TITLES = {
    1: 'Kadro ve Sahne İstasyonu', 2: 'Olay Örgüsü Rayı', 3: 'Zaman Makarası: Geri Saran Anlatıcı',
    4: 'Kopma Testi: Unsurlar Arası Bağ', 5: 'VAKA 1 — Saat Kulesi Durağı',
    6: 'Çıkarım Köprüsü: Yazıyor mu, Çıkarıyor muyum?', 7: 'Gizli Neden', 8: 'Önce Oldu Diye Neden Olmaz',
    9: 'Görünmeyen Sonuç', 10: 'Kahramanın Amacı ve Davranış Sebebi', 11: 'Kahraman Penceresi: Anlık Duygu ve Düşünce',
    12: 'VAKA 2 — Kayıp Mektup Hattı', 13: 'Amaç İzi', 14: 'Gizli Koşul', 15: 'İhtimal Dalları',
    16: 'Destek İskelesi: Yardımcı Düşünce', 17: 'VAKA 3 — Bilim Fuarı Hattı', 18: 'Parçadan Bütüne',
    19: 'VAKA 4 — Liderin Uzun Yolu', 20: 'Onarım Atölyesi: Yazılan mı, Çıkardığım mı?', 21: 'Bağımsız Akademik Sınav',
    22: 'MEB Değerlendirme Yuvaları',
}
THEME = {**{l: '3 Farklı Dünyalar' for l in range(1, 6)}, **{l: '4 İletişim ve Sosyal İlişkiler' for l in range(6, 13)},
         **{l: '5 Bilim ve Teknoloji' for l in range(13, 18)}, **{l: '6 Lider Ruhlar' for l in (18, 19)},
         20: 'tekrar', 21: 'sınav', 22: 'değerlendirme'}
REL_TR = {'sonra': 'sonra (yalnız sıra)', 'zaman': 'zaman', 'mekan': 'mekân', 'sahis': 'şahıs', 'neden': 'neden',
          'sonuc': 'sonuç', 'kahraman_amaci': 'kahramanın amacı', 'davranis_sebebi': 'davranış sebebi', 'duygu': 'anlık duygu',
          'dusunce': 'anlık düşünce', 'ozellik': 'belirli özellik', 'amac': 'amaç', 'kosul': 'koşul', 'ihtimal': 'ihtimal',
          'yardimci_dusunce': 'yardımcı düşünce'}
SRC = 'https://tymm.meb.gov.tr/assets/pdf/ortaokul-turkce-dersi_20260902_111157_977.pdf'
PHASE_TR = {'model': 'Model (Makas gösterir)', 'guided': 'Rehberli', 'guided_faded': 'Azalan yardım', 'diagnostic': 'Hata atölyesi',
            'independent': 'Bağımsız', 'transfer': 'Transfer', 'case': 'Vaka', 'repair': 'Onarım', 'exam': 'Sınav', 'meb_slot': 'MEB yuvası'}
FIRST_SLOT, N_SLOTS, N_LEVELS = 129, 15, 22


def error_codes(x, out=None):
    """Etkileşimdeki bütün hata kodları (iç içe adımlar, kanca ve bağ tuzakları dahil), sırayla."""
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


def sent_label(n):
    return f'Metin 2 / {n - 100}' if n > 100 else str(n)


def node_label(n, ev):
    return f'[hayalet vagon {n}]' if n.startswith('x') else f'“{ev.get(n, n)}”'


def render_interaction(it, ev, ind='  '):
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
                (f'{I[tr["item"]]} sıraya alınır' if tr['slot'] == 'order' else f'{I[tr["item"]]} atılır')
            L.append(f'{ind}- ✘ {head} — `{tr["error"]}`: {tr["why"]}')
    elif ty == 'tablo':
        C, R = txt(it['cols']), txt(it['rows'])
        for rid, row in it['key'].items():
            L.append(f'{ind}- {R[rid]}: ' + ', '.join(f'{C[c]} {"✔" if v else "✘"}' for c, v in row.items()))
        for tr in it.get('traps', []):
            L.append(f'{ind}- ✘ {R[tr["row"]][:40]}… / {C[tr["col"]]} = {"✔" if tr["value"] else "✘"} — `{tr["error"]}`: {tr["why"]}')
    elif ty == 'yazma':
        if it.get('slots'):
            L.append(f'{ind}- **Alanlar:** ' + ' | '.join(it['slots']))
        if it.get('answer'):
            L.append(f'{ind}- **Beklenen:** {it["answer"]}')
        for tr in it.get('traps', []):
            L.append(f'{ind}- ✘ {tr["pattern"]} — `{tr["error"]}`: {tr["why"]}')
    elif ty == 'adimli':
        for k, st in enumerate(it['steps']):
            L.append(f'{ind}- Adım {k + 1}' + (f' ({st["label"]})' if st.get('label') else '') + f' · {st["type"]}')
            L += render_interaction(st, ev, ind + '  ')
    lk = it.get('link')
    for ln in (lk if isinstance(lk, list) else ([lk] if lk else [])):
        L.append(f'{ind}- 🚂 **Bağ:** {node_label(ln["from"], ev)} —[{REL_TR.get(ln["relation"], ln["relation"])}]→ '
                 f'{node_label(ln["to"], ev)} · Kalkış: {ln["run"]}')
        for tr in ln.get('traps', []):
            f, t, r = tr.get('from', ln['from']), tr.get('to', ln['to']), tr.get('relation', ln['relation'])
            L.append(f'{ind}  - ✘ {node_label(f, ev)} —[{REL_TR.get(r, r)}]→ {node_label(t, ev)} — `{tr["error"]}`: {tr["why"]}'
                     + (f' (sinyal: {tr["run"]})' if tr.get('run') else ''))
    hook = it.get('hook')
    if hook:
        L.append(f'{ind}- 🪝 **Kanca:** cümle ' + ', '.join(sent_label(n) for n in hook['targets']) +
                 (f' ({"; ".join(hook["prompts"])})' if hook.get('prompts') else ''))
        for tr in hook.get('traps', []):
            L.append(f'{ind}- ✘ 🪝 cümle {sent_label(tr["sentence"])} — `{tr["error"]}`: {tr["why"]}')
    sh = it.get('shown')
    if sh:
        for sol in sh.get('solutions', []):
            L.append(f'{ind}- _Gösterilen — {sol["by"]}:_ ' + ' '.join(sol['steps']))
        for x in sh.get('items', []):
            L.append(f'{ind}- _Gösterilen:_ {x}')
        if sh.get('swapped'):
            s = sh['swapped']
            L.append(f'{ind}- _Kopma testi:_ {s.get("element")} “{s.get("from")}” → “{s.get("to")}”')
    return L


def code_key(c):
    return int(c.split('.')[-1])


def main(argv):
    allow_missing = '--allow-missing' in argv
    Mt, T, missing = [], [], []
    for p in ('part-A.json', 'part-B.json', 'part-C.json'):
        if not (HERE / p).exists():
            if not allow_missing:
                print(f'HATA {p} yok (deneme için --allow-missing)')
                sys.exit(1)
            missing.append(p)
            continue
        d = json.loads((HERE / p).read_text(encoding='utf-8'))
        Mt += d['materials']; T += d['tasks']
    T.sort(key=lambda t: t['id'])
    for n in range(FIRST_SLOT, FIRST_SLOT + N_SLOTS):  # MEB yuvaları: içerik yok, kaynak/hak bekliyor
        T.append({'id': f'{n:03}', 'level': N_LEVELS, 'phase': 'meb_slot', 'outcomes': [], 'components': [],
                  'skill': 'İzinli ve doğrulanmış MEB değerlendirme sorusu', 'question': None, 'solution': None,
                  'mode': 'assessment', 'source': 'meb_pending',
                  'status': 'pending_source_rights', 'note': 'Resmî soru, kaynak ve kullanım hakkı doğrulanınca eklenir; özgün soru buraya konmaz.'})
    levels = []
    for L in range(1, N_LEVELS + 1):
        ts = [t for t in T if t['level'] == L]
        codes = sorted({c for t in ts for c in t.get('outcomes', [])}, key=code_key)
        rels = sorted({r for t in ts for r in t.get('relations', [])})
        levels.append({'level': L, 'title': TITLES[L], 'theme': THEME[L], 'codes': codes, 'relations': rels,
                       'taskIds': [t['id'] for t in ts]})
    out = {
        'gameId': 'G06-03-07', 'title': 'Olay Zinciri', 'version': 1, 'subject': 'Türkçe', 'grade': 6, 'schoolYear': '2026-2027',
        'taskCount': len(T), 'originalTaskCount': sum(1 for t in T if t.get('source') == 'original'), 'levelCount': len(levels),
        'curriculumSource': SRC,
        'curriculumSha256': 'f9c44b1059a0d5a7a5aa4e0de3dce6821fce3d873c256ca86219e2347f07497a',
        'scope': {'core': ['T.O.6.13', 'T.O.6.8'],
                  'secondaryLimited': {'T.O.6.9': 'yalnız zincirin bütününden sonuç/amaç/kahramanın amacı/davranış sebebi; '
                                                  'konu, ana fikir, ana duygu, karakter özellikleri yok (G06-03-10 birincil)'},
                  'relations': list(REL_TR),
                  'excluded': 'Sebep-sonuç ve problem-çözüm metin yapısı (T.O.7.13); sebep-sonuç bağlantı ifadeleri (T.K.7.23/T.Y.7.18, '
                              'DYS.DO.7.12); bağlantı ifadesinden çıkarım (G06-03-06); metin bölümleri T.O.6.16 (G06-03-09) kullanılmaz; '
                              'konu/ana fikir/ana duygu (G06-03-10)'},
        'notes': 'Bütün metinler ve görevler özgündür. L22 MEB yuvaları kaynak ve hak doğrulanana dek boştur. Ayrıntı: SPEC.md.'
                 + (f' DENEME ÇIKTISI — eksik bölüm: {", ".join(missing)}.' if missing else ''),
        'levels': levels, 'materials': Mt, 'tasks': T,
    }
    (HERE / 'tasks.json').write_text(json.dumps(out, ensure_ascii=False, indent=1) + '\n', encoding='utf-8')

    mmap = {m['id']: m for m in Mt}
    md = ['# Olay Zinciri (G06-03-07) — Level listesi', '',
          f'6. sınıf Türkçe, okumada hikâye unsurları ve basit çıkarım. Kaynak: [MEB Ortaokul Türkçe Öğretim Programı]({SRC}). '
          f'{len(levels)} seviye, {out["taskCount"]} görev ({out["originalTaskCount"]} özgün + {N_SLOTS} MEB yuvası), {len(Mt)} özgün metin. '
          'Kurallar, çakışma tablosu ve biçim: [SPEC.md](SPEC.md).' + (f' **Deneme: eksik {", ".join(missing)}.**' if missing else ''), '',
          '| L | Seviye | Tema | Kodlar | İlişki | Görev |', '|---:|---|---|---|---|---:|']
    for lv in levels:
        md.append(f'| {lv["level"]} | {lv["title"]} | {lv["theme"]} | {", ".join(lv["codes"]) or "—"} | '
                  f'{", ".join(REL_TR[r] for r in lv["relations"]) or "—"} | {len(lv["taskIds"])} |')
    for lv in levels:
        md += ['', f'## {lv["level"]} · {lv["title"]}', '',
               f'Tema: {lv["theme"]} · Kodlar: {", ".join(lv["codes"]) or "kaynak/hak bekliyor"}', '']
        for t in [t for t in T if t['level'] == lv['level']]:
            if t['phase'] == 'meb_slot':
                md.append(f'- **{t["id"]}** · MEB yuvası — resmî soru, kaynak ve kullanım hakkı doğrulanınca eklenir.')
                continue
            m = mmap.get(t['material'], {})
            m2 = t.get('material2')
            m2 = m2 if isinstance(m2, list) else ([m2] if m2 else [])
            ev = {e['id']: e['text'] for mid in [t['material']] + m2 for e in mmap.get(mid, {}).get('events', [])}
            wrong = error_codes(t.get('interaction') or {})
            md += [f'### {t["id"]} · {PHASE_TR.get(t["phase"], t["phase"])} · {t["skill"]}', '',
                   f'- **Metin:** {t["material"]} — {m.get("kind", "")}: “{m.get("title", "")}”' + (f' + {", ".join(m2)}' if m2 else ''),
                   f'- **Görev:** {t["question"]}',
                   f'- **Araç:** {t["mechanic"]} · **Adımlar:** {" → ".join(t.get("steps", []))}',
                   f'- **Hat:** {t.get("chainCue", "")}',
                   f'- **Çözüm:** {t["solution"]}']
            if t.get('relations'):
                md.append(f'- **İlişki:** {", ".join(REL_TR.get(r, r) for r in t["relations"])}')
            if t.get('evidence'):
                e = t['evidence']
                md.append(f'- **Kanıt:** cümle {e.get("sentences")} — “{e.get("quote", "")}”' + (f' + görsel ({e["visual"]})' if 'visual' in e else ''))
            if t.get('interaction'):
                md.append(f'- **Etkileşim ({t["interaction"]["type"]}) — cevap anahtarı:**')
                md += render_interaction(t['interaction'], ev)
            if t.get('rubric'):
                md.append(f'- **Rubrik:** {"; ".join(t["rubric"])}')
            if wrong:
                md.append('- **Yanlışta:** ' + '; '.join(f'{e} → L{t["repair"][e]}: {t["feedback"][e]}' for e in dict.fromkeys(wrong)))
            md.append(f'- **Kazanım:** {", ".join(t["components"])} · yardım: {t["help"]}')
            md.append('')
    md += ['', '## Metinler', '']
    for m in Mt:
        md += [f'### {m["id"]} · {m["kind"]} ({m.get("mode", "")}) · {m["title"]}', '',
               f'_Yazar: {m.get("author", "")} · tema {m.get("theme")}_', '']
        p_prev = None
        for s in m['sentences']:
            if p_prev is not None and s.get('p') != p_prev:
                md.append('')
            p_prev = s.get('p')
            text = s['text']
            for st in s.get('style') or []:
                text = text.replace(st['text'], f'*{st["text"]}*' if st['kind'] == 'italik' else f'**{st["text"]}**', 1)
            md.append(f'{s["n"]}. {text}')
        for v in m.get('visual') or []:
            md.append(f'   - görsel ({v["n"]}): {v["desc"]}')
        if m.get('events'):
            md.append('   - olay vagonları: ' + ' · '.join(f'{e["id"]} {e["text"]} ({e["sentences"]})' for e in m['events']))
        md.append('')
    (HERE / 'LEVELS.md').write_text('\n'.join(md) + '\n', encoding='utf-8')
    sh = ['# Olay Zinciri — Level listesi (kısa)', '',
          f'{len(levels)} seviye · {out["taskCount"]} görev ({out["originalTaskCount"]} özgün + {N_SLOTS} MEB yuvası) · {len(Mt)} özgün metin. '
          'Ayrıntılı görevler, çözümler, kanıtlar ve metinler: [LEVELS.md](LEVELS.md). Kurallar ve çakışma tablosu: [SPEC.md](SPEC.md).'
          + (f' **Deneme: eksik {", ".join(missing)}.**' if missing else ''), '']
    for lv in levels:
        sh += [f'## L{lv["level"]} · {lv["title"]}',
               f'_{lv["theme"]} · {", ".join(lv["codes"]) or "kaynak/hak bekliyor"}'
               + (f' · ilişki: {", ".join(REL_TR[r] for r in lv["relations"])}' if lv['relations'] else '') + '_', '']
        for t in [t for t in T if t['level'] == lv['level']]:
            if t['phase'] == 'meb_slot':
                sh.append(f'- {t["id"]} · MEB yuvası (boş, kaynak/hak bekliyor)'); continue
            m = mmap.get(t['material'], {})
            q = t['question'].replace('\n', ' ')
            q = q if len(q) <= 190 else q[:187].rsplit(' ', 1)[0] + '…'
            sh.append(f'- **{t["id"]}** {PHASE_TR.get(t["phase"], t["phase"])} · _{m.get("kind", "")}: {m.get("title", "")}_ · {t["mechanic"]} — {q}')
        sh.append('')
    (HERE / 'LEVEL_LISTESI.md').write_text('\n'.join(sh) + '\n', encoding='utf-8')
    print(f'tasks.json: {out["taskCount"]} görev, {len(Mt)} metin, {len(levels)} seviye; LEVELS.md + LEVEL_LISTESI.md yazıldı'
          + (f' (DENEME, eksik: {", ".join(missing)})' if missing else ''))


if __name__ == '__main__':
    sys.stdout.reconfigure(encoding='utf-8')
    main(sys.argv[1:])
