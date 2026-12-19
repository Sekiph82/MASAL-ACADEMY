"""part-A/B/C.json → tasks.json + LEVELS.md (tam) + LEVEL_LISTESI.md (kısa) + 15 MEB yuvası.

Kullanım: python build.py            (üç bölüm de olmalı)
         python build.py --allow-missing   (deneme: eksik bölümü atlar, çıktıya "eksik" yazar)
         python build.py --dir KLASÖR      (bölümleri ve çıktıları başka klasörde okur/yazar; depo dışı deneme için)
"""
import json
import sys
from pathlib import Path

HERE = Path(__file__).parent
sys.path.insert(0, str(HERE))
from validate import IDIOMS  # noqa: E402  (Kese anlamları; kese.json ile birlikte tasks.json'a)
TITLES = {
    1: 'Harfi’nin Ekranı: Örtük İletiyi Açık Söyle', 2: 'Benzetme Modülü: İki Şeyi Ortak Yönle Bağla',
    3: 'Canlanan Makineler: Kişileştirme ve Konuşturma', 4: 'Abartma ve Karşıtlık Modülleri',
    5: 'Deyim Kesesi ve Mecaz Modülü', 6: 'Bağlam Kadranı: Açık mı, Örtük mü?', 7: 'VAKA 1 — Robot Fuarı Afişleri',
    8: 'Buluş Defteri: Paragrafta Açık ve Örtük', 9: 'Fuar Standı: Harfi’ye Sesli Açıkla',
    10: 'Fuar Standı: Konuşmanda Örtük İleti', 11: 'Söz Mühendisliği: Yaz ve Söyle', 12: 'VAKA 2 — Yapay Zekâ Günü Sunumu',
    13: 'Onarım Atölyesi: Harfi ile Kıvılcım’ın Devreleri', 14: 'Bağımsız Akademik Sınav', 15: 'MEB Değerlendirme Yuvaları',
}
THEME = {**{l: '5 Bilim ve Teknoloji' for l in range(1, 13)}, 13: '5 (tekrar)', 14: 'sınav', 15: 'değerlendirme'}
KIND_TR = {'benzetme': 'benzetme', 'kisilestirme': 'kişileştirme', 'konusturma': 'konuşturma', 'abartma': 'abartma',
           'karsitlik': 'karşıtlık', 'deyim': 'deyim', 'mecaz': 'mecaz'}
PART_TR = {'benzetilen': 'benzetilen', 'benzeyen': 'benzeyen', 'yon': 'ortak yön', 'edat': 'edat', 'varlik': 'varlık',
           'insani': 'insana özgü', 'soz': 'söz', 'abarti': 'abartı', 'gercekte': 'gerçekte', 'kutup1': 'kutup 1',
           'kutup2': 'kutup 2', 'idiom': 'deyim', 'meaning': 'anlam', 'word': 'sözcük', 'gercek': 'gerçek anlam',
           'mecaz': 'mecaz anlam'}
NEED_TR = {'acik': 'açık', 'ortuk': 'örtük', 'ikisi': 'hem açık hem örtük'}
MODE_TR = {'acik': 'açık', 'ortuk': 'örtük', 'karma': 'karma (paragraf)'}
SRC = 'https://tymm.meb.gov.tr/assets/pdf/ortaokul-turkce-dersi_20260902_111157_977.pdf'
PHASE_TR = {'model': 'Model (Ilgın gösterir)', 'guided': 'Rehberli', 'guided_faded': 'Azalan yardım', 'diagnostic': 'Hatalı devre',
            'independent': 'Bağımsız', 'transfer': 'Transfer', 'case': 'Vaka', 'repair': 'Onarım', 'exam': 'Sınav', 'meb_slot': 'MEB yuvası'}
FIRST_SLOT, N_SLOTS, N_LEVELS = 87, 15, 15


def error_codes(x, out=None):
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


def dev_text(d):
    if not isinstance(d, dict):
        return '?'
    parts = ', '.join(f'{PART_TR.get(k, k)}: “{v}”' for k, v in d.items() if k != 'kind')
    return f'{KIND_TR.get(d.get("kind"), d.get("kind"))} ({parts})'


def trap_text(tr):
    if 'need' in tr:
        return f'bağlam “{NEED_TR.get(tr["need"], tr["need"])}” sanılır'
    if 'device' in tr:
        return f'unsur {dev_text(tr["device"])} seçilir'
    if 'part' in tr:
        p = tr['part']
        return f'{KIND_TR.get(p["kind"], p["kind"])} parçası {PART_TR.get(p["field"], p["field"])} “{p["text"]}” yapılır'
    if 'drop' in tr:
        p = tr['drop']
        return f'{KIND_TR.get(p["kind"], p["kind"])} parçası {PART_TR.get(p["field"], p["field"])} unutulur'
    if 'output' in tr:
        return f'ürün: “{tr["output"]}”'
    return '?'


def render_circuit(cc, ind):
    L = [f'{ind}- ⚡ **Devre:**']
    cx = cc.get('context') or {}
    if cx:
        L.append(f'{ind}  - bağlam: {cx.get("audience")} · {cx.get("medium")} · amaç: {cx.get("purpose")} → '
                 f'**{NEED_TR.get(cx.get("need"), cx.get("need"))}** _({cx.get("why")})_')
    L.append(f'{ind}  - çekirdek ileti: “{cc.get("kernel", "")}” · korunacak: ' + ' | '.join(cc.get('keep') or []))
    src = cc.get('source')
    if src:
        L.append(f'{ind}  - örtük kaynak (cümle {src.get("sentence")}): “{src.get("text")}” = {dev_text(src.get("device"))}')
    for d in cc.get('devices') or []:
        L.append(f'{ind}  - kullanılan unsur: {dev_text(d)}')
    out = cc.get('output') or {}
    if out:
        L.append(f'{ind}  - ürün ({MODE_TR.get(out.get("mode"), out.get("mode"))}): “{out.get("text")}”')
    if cc.get('plain'):
        L.append(f'{ind}  - açık kalacak parçalar: ' + ' | '.join(cc['plain']))
    if cc.get('starters'):
        L.append(f'{ind}  - başlangıçlar: ' + ' | '.join(cc['starters']))
    L.append(f'{ind}  - Devrede: {cc.get("play", "")}')
    for tr in cc.get('traps') or []:
        L.append(f'{ind}  - ✘ {trap_text(tr)} — `{tr["error"]}`: {tr["why"]}')
    return L


def render_interaction(it, ind='  '):
    L = []
    ty = it['type']
    txt = lambda lst: {x['id']: x['text'] for x in lst}
    if it.get('obj'):
        L.append(f'{ind}- _dünyada:_ `{it["act"]}` → `{it["obj"]}` — {it["does"]}')
    if ty in ('secim', 'coklu_secim'):
        for o in it['options']:
            L.append(f'{ind}- ✔ {o["text"]}' if o.get('correct') else f'{ind}- ✘ {o["text"]} — `{o["error"]}`: {o["why"]}')
        if it.get('answerCheck'):
            L.append(f'{ind}- _Tek cevap denetimi:_ {json.dumps(it["answerCheck"], ensure_ascii=False)}')
    elif ty in ('siniflama', 'eslestirme'):
        I, S = txt(it['items']), txt(it['slots'])
        for sid, st in S.items():
            got = [I[i] for i, v in it['key'].items() if v == sid]
            L.append(f'{ind}- **{st}** ← ' + ('; '.join(got) if got else '_(boş kalır)_'))
        none = [I[i] for i, v in it['key'].items() if v is None]
        if none:
            L.append(f'{ind}- _hiçbir yuvaya girmez:_ ' + '; '.join(none))
        for tr in it.get('traps', []):
            L.append(f'{ind}- ✘ {I[tr["item"]]} → {S[tr["slot"]]} — `{tr["error"]}`: {tr["why"]}')
    elif ty == 'siralama':
        I = txt(it['items'])
        L.append(f'{ind}- **Sıra:** ' + ' → '.join(f'{k + 1}) {I[i]}' for k, i in enumerate(it['key']['order'])))
        if it['key'].get('discard'):
            L.append(f'{ind}- **Atılır:** ' + '; '.join(I[i] for i in it['key']['discard']))
        for tr in it.get('traps', []):
            head = ('sıra ' + ' → '.join(str(it['key']['order'].index(i) + 1) for i in tr['order'])) if 'order' in tr else \
                (f'{I[tr["item"]]} sıraya alınır' if tr['slot'] == 'order' else f'{I[tr["item"]]} atılır')
            L.append(f'{ind}- ✘ {head} — `{tr["error"]}`: {tr["why"]}')
    elif ty in ('yazma', 'kayit'):
        if ty == 'kayit':
            L.append(f'{ind}- _Sözlü ürün: yerel kayıt (isteğe bağlı) ya da yetişkin dinler; cihazda kalır._')
        if it.get('slots'):
            L.append(f'{ind}- **Alanlar:** ' + ' | '.join(map(str, it['slots'])))
        if it.get('answer'):
            L.append(f'{ind}- **Örnek cevap:** {it["answer"]}')
        for tr in it.get('traps', []):
            L.append(f'{ind}- ✘ {tr["pattern"]} — `{tr["error"]}`: {tr["why"]}')
    elif ty == 'adimli':
        for k, st in enumerate(it['steps']):
            L.append(f'{ind}- Adım {k + 1}' + (f' ({st["label"]})' if st.get('label') else '') + f' · {st["type"]}')
            L += render_interaction(st, ind + '  ')
    if it.get('circuit'):
        L += render_circuit(it['circuit'], ind)
    sh = it.get('shown')
    if sh:
        for sol in sh.get('solutions', []):
            L.append(f'{ind}- _Gösterilen — {sol["by"]}:_ ' + ' '.join(sol['steps']))
        for x in sh.get('items', []) + sh.get('cards', []):
            L.append(f'{ind}- _Gösterilen:_ {x}')
    return L


def main(argv):
    allow_missing = '--allow-missing' in argv
    base = HERE
    if '--dir' in argv:
        base = Path(argv[argv.index('--dir') + 1])
    Mt, T, missing = [], [], []
    for p in ('part-A.json', 'part-B.json', 'part-C.json'):
        if not (base / p).exists():
            if not allow_missing:
                print(f'HATA {p} yok (deneme için --allow-missing)')
                sys.exit(1)
            missing.append(p)
            continue
        d = json.loads((base / p).read_text(encoding='utf-8'))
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
        codes = sorted({c for t in ts for c in t.get('outcomes', [])})
        levels.append({'level': L, 'title': TITLES[L], 'theme': THEME[L], 'codes': codes, 'taskIds': [t['id'] for t in ts]})
    out = {
        'gameId': 'G06-03-04', 'title': 'Deyimler Ülkesi', 'version': 1, 'subject': 'Türkçe', 'grade': 6, 'schoolYear': '2026-2027',
        'taskCount': len(T), 'originalTaskCount': sum(1 for t in T if t.get('source') == 'original'), 'levelCount': len(levels),
        'curriculumSource': SRC,
        'curriculumSha256': 'f9c44b1059a0d5a7a5aa4e0de3dce6821fce3d873c256ca86219e2347f07497a',
        'scope': {'core': ['T.Y.6.16', 'T.K.6.21'],
                  'secondaryLimited': {},
                  'notUsed': {'T.O.6.19': 'defterde ikincil; söz sanatını okuyup belirleme G06-03-02’nin döngüsü (s. 42)',
                              'T.O.6.20': 'defterde ikincil; 6. sınıf notu gerçek/mecaz/terim, G06-03-02 (s. 42)',
                              'T.K.6.20': 'defterde ikincil; konuşmada söz varlığı ve yanlış anlamda kullanmama G06-03-05 (s. 50)',
                              'T.Y.6.15': 'defterde ikincil; yazıda söz varlığı ve yanlış anlamda kullanmama G06-03-03 (s. 55)'},
                  'enrichment': 'görsellerden bilinmeyen deyim/atasözü anlamı tahmin oyunu (1. tema zenginleştirme, s. 94); '
                                'öğrencinin söz dosyası (s. 8 madde 8) — zorunlu kapsam dışı',
                  'excluded': 'deyim-anlam eşleştirme/ezber ve deyim tanıma (5. sınıf T.O.5.20, s. 42); söz sanatını metinde bulma ve '
                              'katkısını açıklama (G06-03-02); atasözü kullanma (G06-03-05; varsayılan); yazıda sözcük seç-değiştir, '
                              'eş/yakın/zıt anlam (G06-03-03); bilinmeyen sözcük tahmini (G06-03-01); cümleyi kendi sözleriyle yeniden '
                              'kurma DYS.KY.6.8 (G06-03-06); yazım, noktalama, ses; hikâye yazma ve yazma süreci (G06-03-20); '
                              'bilimsel bilgi, ölçüm, sağlık/güvenlik bilgisinin örtük yazılması'},
        'notes': 'Bütün metinler, deyim anlam kartları ve görevler özgündür; kişiler ve kurumlar kurmacadır. Harfi kurmaca bir robottur; '
                 'gerçek yapay zekâ servisi kullanılmaz. Yazılı ürünler ve sözlü kayıtlar yalnız cihazda kalır; otomatik puan yok, '
                 'yetişkin onaylar. L15 MEB yuvaları kaynak ve hak doğrulanana dek boştur. Ayrıntı: SPEC.md.'
                 + (f' DENEME ÇIKTISI — eksik bölüm: {", ".join(missing)}.' if missing else ''),
        'levels': levels, 'materials': Mt, 'tasks': T,
        # Harfi Gözlüğü canlanma tarifleri (kese.json; validate.py 40 deyimin hepsini denetler)
        'kese': {k: {'meaning': IDIOMS[k][1], **v} for k, v in
                 json.loads((HERE / 'kese.json').read_text(encoding='utf-8'))['animate'].items()},
    }
    (base / 'tasks.json').write_text(json.dumps(out, ensure_ascii=False, indent=1) + '\n', encoding='utf-8')

    mmap = {m['id']: m for m in Mt}
    md = ['# Deyimler Ülkesi (G06-03-04) — Level listesi', '',
          '6. sınıf Türkçe: yazısında (T.Y.6.16) ve konuşmasında (T.K.6.21) açık ve örtük ifadeleri kullanma — örtük ileti '
          'unsurunu (benzetme, kişileştirme, konuşturma, abartma, karşıtlık, deyim, mecaz) seçip bağlama uygun yerleştirme ve '
          'örtük iletiyi açık ifade etme. '
          f'Kaynak: [MEB Ortaokul Türkçe Öğretim Programı]({SRC}). '
          f'{len(levels)} seviye, {out["taskCount"]} görev ({out["originalTaskCount"]} özgün + {N_SLOTS} MEB yuvası), {len(Mt)} özgün metin. '
          'Kurallar, çakışma tablosu ve biçim: [SPEC.md](SPEC.md).' + (f' **Deneme: eksik {", ".join(missing)}.**' if missing else ''), '',
          '| L | Seviye | Tema | Kodlar | Görev |', '|---:|---|---|---|---:|']
    for lv in levels:
        md.append(f'| {lv["level"]} | {lv["title"]} | {lv["theme"]} | {", ".join(lv["codes"]) or "—"} | {len(lv["taskIds"])} |')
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
                   f'- **Metin:** {t["material"]} — {m.get("kind", "")}: “{m.get("title", "")}”'
                   + (f' + {", ".join(f"{x} ({mmap.get(x, {}).get("kind", "?")})" for x in m2)}' if m2 else ''),
                   f'- **Görev:** {t["question"]}',
                   f'- **Araç:** {t["mechanic"]} · **Adımlar:** {" → ".join(t.get("steps", []))}',
                   f'- **Devre:** {t.get("circuitCue", "")}',
                   f'- **Çözüm:** {t["solution"]}']
            if t.get('evidence'):
                e = t['evidence']
                md.append(f'- **Kanıt:** cümle {e.get("sentences")} (0 = başlık; 100+ = ikinci metin) — “{e.get("quote", "")}”')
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
        md += [f'### {m["id"]} · {m["kind"]} · {m["title"]}', '',
               f'_Yazar/kaynak: {m.get("author", "")} · tema {m.get("theme", "—")} · konu: {m.get("topic", "")}'
               + f' · {"kurmaca" if m.get("fiction") else "gerçek bilgi"}' + '_', '',
               f'0. **{m["title"]}** (başlık)']
        p_prev = None
        for s in m['sentences']:
            if s.get('p') != p_prev:
                md.append('')
            p_prev = s.get('p')
            md.append(f'{s["n"]}. {s["text"]}')
        for f in m.get('facts') or []:
            md.append(f'   - olgu: {f["claim"]} _({f["basis"]})_')
        md.append('')
    (base / 'LEVELS.md').write_text('\n'.join(md) + '\n', encoding='utf-8')
    sh = ['# Deyimler Ülkesi — Level listesi (kısa)', '',
          f'{len(levels)} seviye · {out["taskCount"]} görev ({out["originalTaskCount"]} özgün + {N_SLOTS} MEB yuvası) · {len(Mt)} özgün metin. '
          'Ayrıntılı görevler, çözümler, kanıtlar ve metinler: [LEVELS.md](LEVELS.md). Kurallar ve çakışma tablosu: [SPEC.md](SPEC.md).'
          + (f' **Deneme: eksik {", ".join(missing)}.**' if missing else ''), '']
    for lv in levels:
        sh += [f'## L{lv["level"]} · {lv["title"]}', f'_{lv["theme"]} · {", ".join(lv["codes"]) or "kaynak/hak bekliyor"}_', '']
        for t in [t for t in T if t['level'] == lv['level']]:
            if t['phase'] == 'meb_slot':
                sh.append(f'- {t["id"]} · MEB yuvası (boş, kaynak/hak bekliyor)'); continue
            m = mmap.get(t['material'], {})
            q = t['question'].replace('\n', ' ')
            q = q if len(q) <= 190 else q[:187].rsplit(' ', 1)[0] + '…'
            sh.append(f'- **{t["id"]}** {PHASE_TR.get(t["phase"], t["phase"])} · _{m.get("kind", "")}: {m.get("title", "")}_ · {t["mechanic"]} — {q}')
        sh.append('')
    (base / 'LEVEL_LISTESI.md').write_text('\n'.join(sh) + '\n', encoding='utf-8')
    print(f'tasks.json: {out["taskCount"]} görev, {len(Mt)} metin, {len(levels)} seviye; LEVELS.md + LEVEL_LISTESI.md yazıldı'
          + (f' (DENEME, eksik: {", ".join(missing)})' if missing else ''))


if __name__ == '__main__':
    sys.stdout.reconfigure(encoding='utf-8')
    main(sys.argv[1:])
