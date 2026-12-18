"""part-A/B/C.json → tasks.json + LEVELS.md (tam) + LEVEL_LISTESI.md (kısa) + 15 MEB yuvası.

Kullanım: python build.py            (üç bölüm de olmalı)
         python build.py --allow-missing   (deneme: eksik bölümü atlar, çıktıya "eksik" yazar)
"""
import json
import sys
from pathlib import Path

HERE = Path(__file__).parent
TITLES = {
    1: 'Çift Perde: Gerçek mi, Mecaz mı?', 2: 'Anlam Köprüsü: Mecaz Nereden Doğar?', 3: 'Terim Adaları: Bir Alanın Özel Anlamı',
    4: 'Sözlük Rafı: Üç Anlamdan Bağlama Uyanı', 5: 'Can Veren Kuklalar: Kişileştirme ve Konuşturma', 6: 'Ayna Kukla: Benzetme',
    7: 'Dev Kukla: Abartma', 8: 'İkiz Kuklalar: Karşıtlık', 9: 'Etki Terazisi: Sanat Anlatıma Ne Katar?', 10: 'VAKA 1 — Mâni Pazarı',
    11: 'Kavram Ağı: Bağımsızlık Yolunun Sözleri', 12: 'VAKA 2 — Cepheden Gelen Defter', 13: 'Bağlam Değişince: Aynı Söz, İki Yolculuk',
    14: 'Yanlış Anlaşılan Sözler: İletişimde Mecaz', 15: 'VAKA 3 — Mahalle Mektuplaşması',
    16: 'İki Ada, Bir Kelime: Bilimde ve Teknolojide Terim', 17: 'Yeni Kelime mi, Yeni Anlam mı?', 18: 'VAKA 4 — Bilim Şenliği Sözlüğü',
    19: 'Liderin Kelime Defteri', 20: 'VAKA 5 — Söz Ustası Kaptan', 21: 'Onarım Atölyesi: Tam ile Hayal’in Karışık Perdeleri',
    22: 'Bağımsız Akademik Sınav', 23: 'MEB Değerlendirme Yuvaları',
}
THEME = {**{l: '1 Dilimizin Zenginliği' for l in range(1, 11)}, 11: '2 Bağımsızlık Yolu', 12: '2 Bağımsızlık Yolu',
         13: '3 Farklı Dünyalar', 14: '4 İletişim ve Sosyal İlişkiler', 15: '4 İletişim ve Sosyal İlişkiler (+3)',
         **{l: '5 Bilim ve Teknoloji' for l in range(16, 19)}, 19: '6 Lider Ruhlar', 20: '6 Lider Ruhlar',
         21: 'tekrar', 22: 'sınav', 23: 'değerlendirme'}
SENSE_TR = {'gercek': 'gerçek', 'mecaz': 'mecaz', 'terim': 'terim'}
FIG_TR = {'kisilestirme': 'kişileştirme', 'konusturma': 'konuşturma', 'benzetme': 'benzetme', 'abartma': 'abartma',
          'karsitlik': 'karşıtlık'}
PART_TR = {'benzetilen': 'benzetilen', 'benzeyen': 'benzeyen', 'yon': 'benzetme yönü', 'edat': 'edat', 'kutup1': '1. kutup',
           'kutup2': '2. kutup', 'varlik': 'varlık', 'insani': 'insana özgü özellik', 'soz': 'konuşması', 'abarti': 'abartılı söz',
           'gercekte': 'gerçekte'}
EFFECT_TR = {'somutlastirir': 'somutlaştırır', 'duygu_guclendirir': 'duyguyu güçlendirir', 'vurgular': 'vurgular',
             'canlilik_katar': 'canlılık katar', 'karsilastirir': 'karşılaştırarak belirginleştirir',
             'merak_uyandirir': 'merak uyandırır', 'mizah_katar': 'mizah katar'}
YAKA = {'gercek': 'Gerçek Yaka', 'mecaz': 'Mecaz Yaka', 'terim': 'Terim Adası'}
SRC = 'https://tymm.meb.gov.tr/assets/pdf/ortaokul-turkce-dersi_20260902_111157_977.pdf'
PHASE_TR = {'model': 'Model (Nar gösterir)', 'guided': 'Rehberli', 'guided_faded': 'Azalan yardım', 'diagnostic': 'Hata atölyesi',
            'independent': 'Bağımsız', 'transfer': 'Transfer', 'case': 'Vaka', 'repair': 'Onarım', 'exam': 'Sınav', 'meb_slot': 'MEB yuvası'}
FIRST_SLOT, N_SLOTS, N_LEVELS = 132, 15, 23


def error_codes(x, out=None):
    """Etkileşimdeki bütün hata kodları (iç içe adımlar, sahne tuzakları dahil), sırayla."""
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
    return ('Metin 2 / ' if n >= 100 else '') + ('başlık' if n % 100 == 0 else f'cümle {n % 100}')


def scene_text(sc):
    head = f'{sent_label(sc["sentence"])}: “{sc["target"]}”'
    bits = []
    if sc.get('sense'):
        s = sc['sense']
        bits.append(f'→ {YAKA[s]} ({SENSE_TR[s]}' + (f', {sc["field"]}: {sc["fieldSense"]}' if s == 'terim' else '') + ')')
        if s == 'mecaz':
            bits.append(f'köprü: gerçek anlam “{sc["bridge"]["literal"]}” → ortak özellik “{sc["bridge"]["shared"]}”')
    if sc.get('clues'):
        bits.append('ip: ' + ', '.join(f'“{c["text"]}” ({sent_label(c["sentence"])})' for c in sc['clues']))
    if sc.get('figures'):
        bits.append('kukla: ' + ' + '.join(FIG_TR[f] for f in sc['figures']))
        p = sc.get('parts') or {}
        if p:
            bits.append('; '.join(f'{PART_TR.get(k, k)} “{v}”' for k, v in p.items()))
        if sc.get('effect'):
            bits.append(f'katkı: {EFFECT_TR.get(sc["effect"]["card"], sc["effect"]["card"])} — {sc["effect"]["text"]}')
    return head + ' ' + ' · '.join(bits)


def trap_text(tr, scenes):
    if 'target' in tr:
        return f'yanlış hedef “{tr["target"]["text"]}” ({sent_label(tr["target"]["sentence"])})'
    sc = scenes[tr['scene']] if isinstance(tr.get('scene'), int) and tr['scene'] < len(scenes) else {}
    pre = f'“{sc.get("target", "?")}”: '
    if 'sense' in tr:
        return pre + f'{YAKA.get(tr["sense"], tr["sense"])} seçilir'
    if 'clue' in tr:
        return pre + f'ip “{tr["clue"]["text"]}”e gerilir'
    if 'bridge' in tr:
        return pre + f'köprü kalası “{tr["bridge"]}”'
    if 'field' in tr:
        return pre + f'{tr["field"]} adasına gönderilir'
    if 'figure' in tr:
        return pre + f'{FIG_TR.get(tr["figure"], tr["figure"])} kuklası konur'
    if 'part' in tr:
        return pre + f'{PART_TR.get(tr["part"]["name"], tr["part"]["name"])} = “{tr["part"]["text"]}”'
    if 'effect' in tr:
        return pre + f'katkı kartı “{EFFECT_TR.get(tr["effect"], tr["effect"])}”'
    return pre + '?'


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
            L += render_interaction(st, ind + '  ')
    stg = it.get('stage')
    if stg:
        scenes = stg.get('scenes', [])
        L.append(f'{ind}- 🎭 **Çift Perde**:')
        for sc in scenes:
            L.append(f'{ind}  - {scene_text(sc)}')
        L.append(f'{ind}  - Perde açılınca: {stg["play"]}')
        for tr in stg.get('traps', []):
            L.append(f'{ind}  - ✘ {trap_text(tr, scenes)} — `{tr["error"]}`: {tr["why"]}' + (f' (perde: {tr["play"]})' if tr.get('play') else ''))
    sh = it.get('shown')
    if sh:
        for sol in sh.get('solutions', []):
            L.append(f'{ind}- _Gösterilen — {sol["by"]}:_ ' + ' '.join(sol['steps']))
        for x in sh.get('items', []) + sh.get('cards', []):
            L.append(f'{ind}- _Gösterilen:_ {x}')
    return L


def code_key(c):
    order = {'O': 0, 'K': 1, 'Y': 2}
    return (order.get(c.split('.')[1], 9), int(c.split('.')[-1]))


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
        senses = sorted({s for t in ts for s in t.get('senses', [])})
        figs = sorted({f for t in ts for f in t.get('figures', [])})
        levels.append({'level': L, 'title': TITLES[L], 'theme': THEME[L], 'codes': codes, 'senses': senses,
                       'figures': figs, 'taskIds': [t['id'] for t in ts]})
    out = {
        'gameId': 'G06-03-02', 'title': 'İki Anlamlı Dünya', 'version': 1, 'subject': 'Türkçe', 'grade': 6, 'schoolYear': '2026-2027',
        'taskCount': len(T), 'originalTaskCount': sum(1 for t in T if t.get('source') == 'original'), 'levelCount': len(levels),
        'curriculumSource': SRC,
        'curriculumSha256': 'f9c44b1059a0d5a7a5aa4e0de3dce6821fce3d873c256ca86219e2347f07497a',
        'scope': {'core': ['T.O.6.19', 'T.O.6.20'],
                  'secondaryLimited': {'T.O.6.5': 'yalnız bileşen a, L17/L21: yeni sözcük mü, yeni anlam mı karşıtlığı (G06-03-01 birincil)'},
                  'senses': list(SENSE_TR), 'figures': list(FIG_TR),
                  'excluded': 'T.O.6.8 (G06-03-07; kullanılmaz); T.O.6.5 b/c tahmin ve sözlükten doğrulama (G06-03-01); '
                              '5. sınıf söz varlığı: eş/yakın/zıt, eş sesli, deyim, atasözü, kalıp söz, ikileme, pekiştirme; yan anlam (programda yok); '
                              'programda olmayan söz sanatları; sanat/mecaz kullanarak üretim T.K.6.21/T.Y.6.16 (G06-03-04); '
                              'yazıda sözcük seç-değiştir T.Y.6.15 (G06-03-03); dinleme ikizleri T.D.6.16/6.17 (G06-03-19)'},
        'notes': 'Bütün metinler, oyun içi sözlük maddeleri ve görevler özgündür. Yazılı ürünler yalnız cihazda kalır; otomatik puan yok. '
                 'L23 MEB yuvaları kaynak ve hak doğrulanana dek boştur. Ayrıntı: SPEC.md.'
                 + (f' DENEME ÇIKTISI — eksik bölüm: {", ".join(missing)}.' if missing else ''),
        'levels': levels, 'materials': Mt, 'tasks': T,
    }
    (HERE / 'tasks.json').write_text(json.dumps(out, ensure_ascii=False, indent=1) + '\n', encoding='utf-8')

    mmap = {m['id']: m for m in Mt}
    extra_of = lambda lv: [SENSE_TR[s] for s in lv['senses']] + [FIG_TR[f] for f in lv['figures']]
    md = ['# İki Anlamlı Dünya (G06-03-02) — Level listesi', '',
          f'6. sınıf Türkçe: metindeki söz sanatlarını belirleme ve anlatıma katkısını açıklama (T.O.6.19); metinden hareketle '
          f'gerçek, mecaz ve terim anlamlı kelimeleri çözümleme (T.O.6.20). Kaynak: [MEB Ortaokul Türkçe Öğretim Programı]({SRC}). '
          f'{len(levels)} seviye, {out["taskCount"]} görev ({out["originalTaskCount"]} özgün + {N_SLOTS} MEB yuvası), {len(Mt)} özgün metin. '
          'Kurallar, çakışma tablosu ve biçim: [SPEC.md](SPEC.md).' + (f' **Deneme: eksik {", ".join(missing)}.**' if missing else ''), '',
          '| L | Seviye | Tema | Kodlar | Anlam türü / sanat | Görev |', '|---:|---|---|---|---|---:|']
    for lv in levels:
        md.append(f'| {lv["level"]} | {lv["title"]} | {lv["theme"]} | {", ".join(lv["codes"]) or "—"} | {", ".join(extra_of(lv)) or "—"} | {len(lv["taskIds"])} |')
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
            wrong = error_codes(t.get('interaction') or {})
            md += [f'### {t["id"]} · {PHASE_TR.get(t["phase"], t["phase"])} · {t["skill"]}', '',
                   f'- **Metin:** {t["material"]} — {m.get("kind", "")}: “{m.get("title", "")}”' + (f' + {", ".join(m2)}' if m2 else ''),
                   f'- **Görev:** {t["question"]}',
                   f'- **Araç:** {t["mechanic"]} · **Adımlar:** {" → ".join(t.get("steps", []))}',
                   f'- **Sahne:** {t.get("stageCue", "")}',
                   f'- **Çözüm:** {t["solution"]}']
            if t.get('senses'):
                md.append(f'- **Anlam türü:** {", ".join(SENSE_TR.get(x, x) for x in t["senses"])}')
            if t.get('figures'):
                md.append(f'- **Söz sanatı:** {", ".join(FIG_TR.get(x, x) for x in t["figures"])}')
            if t.get('evidence'):
                e = t['evidence']
                md.append(f'- **Kanıt:** cümle {e.get("sentences")} (0 = başlık) — “{e.get("quote", "")}”')
            if t.get('interaction'):
                md.append(f'- **Etkileşim ({t["interaction"]["type"]}) — cevap anahtarı:**')
                md += render_interaction(t['interaction'])
            if t.get('rubric'):
                md.append(f'- **Rubrik (otomatik puan yok; öğretmen/ebeveyn onayı):** {"; ".join(t["rubric"])}')
            if wrong:
                md.append('- **Yanlışta:** ' + '; '.join(f'{e} → L{t["repair"][e]}: {t["feedback"][e]}' for e in dict.fromkeys(wrong)))
            md.append(f'- **Kazanım:** {", ".join(t["components"])} · yardım: {t["help"]}')
            md.append('')
    md += ['', '## Metinler', '']
    for m in Mt:
        md += [f'### {m["id"]} · {m["kind"]} ({m.get("mode", "")}) · {m["title"]}', '',
               f'_Yazar/kaynak: {m.get("author", "")} · tema {m.get("theme")} · {"kurmaca" if m.get("fiction") else "gerçek bilgi"}_', '',
               f'0. **{m["title"]}** (başlık)']
        p_prev = None
        senses = (m.get('entry') or {}).get('senses', {})
        for s in m['sentences']:
            if s.get('p') != p_prev:
                md.append('')
            p_prev = s.get('p')
            tag = f' _[{SENSE_TR.get(senses[str(s["n"])], "")}]_' if str(s['n']) in senses else ''
            md.append(f'{s["n"]}. {s["text"]}{tag}')
        for f in m.get('facts') or []:
            md.append(f'   - olgu: {f["claim"]} _({f["basis"]})_')
        md.append('')
    (HERE / 'LEVELS.md').write_text('\n'.join(md) + '\n', encoding='utf-8')
    sh = ['# İki Anlamlı Dünya — Level listesi (kısa)', '',
          f'{len(levels)} seviye · {out["taskCount"]} görev ({out["originalTaskCount"]} özgün + {N_SLOTS} MEB yuvası) · {len(Mt)} özgün metin. '
          'Ayrıntılı görevler, çözümler, kanıtlar ve metinler: [LEVELS.md](LEVELS.md). Kurallar ve çakışma tablosu: [SPEC.md](SPEC.md).'
          + (f' **Deneme: eksik {", ".join(missing)}.**' if missing else ''), '']
    for lv in levels:
        ex = extra_of(lv)
        sh += [f'## L{lv["level"]} · {lv["title"]}',
               f'_{lv["theme"]} · {", ".join(lv["codes"]) or "kaynak/hak bekliyor"}' + (f' · {", ".join(ex)}' if ex else '') + '_', '']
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
