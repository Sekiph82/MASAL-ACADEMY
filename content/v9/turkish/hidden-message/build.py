"""part-A/B/C.json → tasks.json + LEVELS.md (tam) + LEVEL_LISTESI.md (kısa) + 15 MEB yuvası.

Kullanım: python build.py            (üç bölüm de olmalı)
         python build.py --allow-missing   (deneme: eksik bölümü atlar, çıktıya "eksik" yazar)
"""
import json
import sys
from pathlib import Path

HERE = Path(__file__).parent
TITLES = {
    1: 'Bayrak Direği: İçeriği Taşıyan Sözcük', 2: 'Flama Bağı: Sözcük ile Metin Arasındaki Bağ',
    3: 'Boş Bayrak: Metinde Geçmeyen Anahtar', 4: 'VAKA 1 — Dil Şenliği Arşivi',
    5: 'Şamandıralar: Giriş, Gelişme, Sonuç', 6: 'Serim, Düğüm, Çözüm: Türüne Göre Takım',
    7: 'İskele Tahtaları: Bölümler Arası Geçiş', 8: 'Dağılmış Sayfalar ve Çürük Tahta',
    9: 'VAKA 2 — Kültürler Limanı Seyir Defterleri', 10: 'Kum Eleği: Çözümle ve Ayıkla',
    11: 'Akış Şeridi: Kendi Cümlelerinle', 12: 'Koy Defteri: Olayı, Bilgiyi, Durumu Çözümle',
    13: 'Şişe Masası: Yazılı Özet', 14: 'Bayraktan Şişeye: Özet Planı', 15: 'VAKA 3 — İletişim Haftası Şişeleri',
    16: 'Bölüm Bölüm Şişe', 17: 'VAKA 4 — Büyük Teslimat', 18: 'Onarım Koyu: Biriktir ile Kırp’ın Şişeleri',
    19: 'Bağımsız Akademik Sınav', 20: 'MEB Değerlendirme Yuvaları',
}
THEME = {**{l: '1 Dilimizin Zenginliği' for l in range(1, 5)}, **{l: '3 Farklı Dünyalar' for l in range(5, 10)},
         **{l: '4 İletişim ve Sosyal İlişkiler' for l in range(10, 16)}, 14: '4 İletişim ve Sosyal İlişkiler (+1)',
         16: '4 İletişim ve Sosyal İlişkiler (+3)', 17: 'tekrar (1, 3, 4)', 18: 'tekrar', 19: 'sınav', 20: 'değerlendirme'}
LABEL_TR = {'giris': 'giriş', 'gelisme': 'gelişme', 'sonuc': 'sonuç', 'serim': 'serim', 'dugum': 'düğüm', 'cozum': 'çözüm'}
KIND_TR = {'bilgi': 'bilgi', 'olay': 'olay', 'ayrinti': 'ayrıntı', 'ornek': 'örnek', 'aciklama': 'açıklama', 'tekrar': 'tekrar'}
FLOW_TR = {'kronolojik': 'kronolojik akış', 'dusunce': 'düşünce akışı', 'olay': 'olay akışı'}
SRC = 'https://tymm.meb.gov.tr/assets/pdf/ortaokul-turkce-dersi_20260902_111157_977.pdf'
PHASE_TR = {'model': 'Model (Mavi gösterir)', 'guided': 'Rehberli', 'guided_faded': 'Azalan yardım', 'diagnostic': 'Hatalı şişe',
            'independent': 'Bağımsız', 'transfer': 'Transfer', 'case': 'Vaka', 'repair': 'Onarım', 'exam': 'Sınav', 'meb_slot': 'MEB yuvası'}
FIRST_SLOT, N_SLOTS, N_LEVELS = 117, 15, 20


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


def trap_text(tr, bt):
    if 'flag' in tr:
        return f'“{tr["flag"]["word"]}” bayrak yapılır' + ('' if tr['flag']['inText'] else ' (metinde geçmeyen)')
    if 'tie' in tr:
        w = ((bt.get('flags') or [{}] * (tr['tie']['flag'] + 1))[tr['tie']['flag']] or {}).get('word', '?')
        return f'“{w}” bayrağı cümle {tr["tie"]["sentence"]}’e bağlanır'
    if 'set' in tr:
        return f'{tr["set"]} metin takımı seçilir'
    if 'boundary' in tr:
        return f'bölüm [{tr["boundary"]["buoy"]}] cümle {tr["boundary"]["start"]}’de başlatılır'
    if 'label' in tr:
        return f'bölüm [{tr["label"]["buoy"]}] {LABEL_TR.get(tr["label"]["value"], tr["label"]["value"])} sanılır'
    if 'plank' in tr:
        return f'geçiş [{tr["plank"]["after"]}] ' + ('uygun' if tr['plank']['ok'] else 'kopuk') + ' sanılır'
    if 'clue' in tr:
        return f'geçiş [{tr["clue"]["after"]}] ipucu “{tr["clue"]["text"]}” sanılır'
    if 'kind' in tr:
        return f'cümle {tr["kind"]["sentence"]} {KIND_TR.get(tr["kind"]["value"], tr["kind"]["value"])} sanılır'
    if 'keep' in tr:
        return f'cümle {tr["keep"]["sentence"]} ' + ('şişeye konur' if tr['keep']['value'] else 'kuma dökülür')
    if 'note' in tr:
        return f'not: “{tr["note"]}”'
    if 'order' in tr:
        return 'notlar ' + ' → '.join(str(k + 1) for k in tr['order']) + ' sırasıyla dizilir'
    if 'core' in tr:
        return f'öz satırı: “{tr["core"]}”'
    return '?'


def render_bottle(bt, ind):
    L = [f'{ind}- 🍾 **Şişe** ({bt.get("mode", "")}):']
    for f in bt.get('flags') or []:
        L.append(f'{ind}  - bayrak “{f["word"]}”' + ('' if f['inText'] else ' (metinde geçmez)') + f' ↔ cümle {f["ties"]}')
    for k, b in enumerate(bt.get('buoys') or []):
        L.append(f'{ind}  - şamandıra [{k}] {LABEL_TR.get(b["label"], b["label"])}: cümle {b["sentences"]} · işaret “{b["sign"]["text"]}” (cümle {b["sign"]["sentence"]})')
    for p in bt.get('planks') or []:
        if p.get('ok'):
            L.append(f'{ind}  - iskele [{p["after"]}→{p["after"] + 1}] uygun ({FLOW_TR.get(p["flow"], p["flow"])}) · ipucu “{p["clue"]["text"]}” (cümle {p["clue"]["sentence"]})')
        else:
            L.append(f'{ind}  - iskele [{p["after"]}→{p["after"] + 1}] KOPUK ({FLOW_TR.get(p["flow"], p["flow"])}) · onarım: “{p.get("bridge", "")}”')
    if bt.get('shuffle'):
        L.append(f'{ind}  - dağılmış sayfalar (ekran sırası): {bt["shuffle"]}')
    if bt.get('sieve'):
        L.append(f'{ind}  - elek: ' + ', '.join(f'{s["sentence"]}={KIND_TR.get(s["kind"], s["kind"])}{"✔" if s["keep"] else "✘"}' for s in bt['sieve']))
    for k, x in enumerate(bt.get('notes') or []):
        L.append(f'{ind}  - not {k + 1}: “{x["text"]}” ← cümle {x["from"]}')
    if bt.get('flow'):
        L.append(f'{ind}  - akış: {FLOW_TR.get(bt["flow"], bt["flow"])}' + (f' · kâğıt boyu {bt["paper"]} sözcük' if bt.get('paper') else ''))
    c = bt.get('core')
    if c:
        L.append(f'{ind}  - öz satırı: ' + (f'“{c["text"]}” (cümle {c["sentence"]}, işaret)' if 'sentence' in c else f'“{c.get("written", "")}” (yazılı)'))
    for k in ('starters', 'receiver'):
        if bt.get(k):
            L.append(f'{ind}  - {"başlangıçlar" if k == "starters" else "Alıcı Testi"}: ' + ' | '.join(bt[k]))
    L.append(f'{ind}  - Şişede: {bt.get("play", "")}')
    for tr in bt.get('traps') or []:
        L.append(f'{ind}  - ✘ {trap_text(tr, bt)} — `{tr["error"]}`: {tr["why"]}')
    return L


def render_interaction(it, ind='  '):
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
            head = f'{I[tr["item"]]} → {S[tr["slot"]]}' if 'item' in tr else (f'“{S[tr["slot"]]}” boş bırakılır' if tr.get('empty') else tr['text'])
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
            L.append(f'{ind}- **Alanlar:** ' + ' | '.join(map(str, it['slots'])))
        if it.get('answer'):
            L.append(f'{ind}- **Örnek cevap:** {it["answer"]}')
        for tr in it.get('traps', []):
            L.append(f'{ind}- ✘ {tr["pattern"]} — `{tr["error"]}`: {tr["why"]}')
    elif ty == 'adimli':
        for k, st in enumerate(it['steps']):
            L.append(f'{ind}- Adım {k + 1}' + (f' ({st["label"]})' if st.get('label') else '') + f' · {st["type"]}')
            L += render_interaction(st, ind + '  ')
    if it.get('bottle'):
        L += render_bottle(it['bottle'], ind)
    sh = it.get('shown')
    if sh:
        for sol in sh.get('solutions', []):
            L.append(f'{ind}- _Gösterilen — {sol["by"]}:_ ' + ' '.join(sol['steps']))
        for x in sh.get('items', []) + sh.get('cards', []):
            L.append(f'{ind}- _Gösterilen:_ {x}')
    return L


def code_key(c):
    order = {'O': 0, 'D': 1, 'K': 2, 'Y': 3}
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
        levels.append({'level': L, 'title': TITLES[L], 'theme': THEME[L], 'codes': codes, 'taskIds': [t['id'] for t in ts]})
    out = {
        'gameId': 'G06-03-09', 'title': 'Gizli Mesaj', 'version': 1, 'subject': 'Türkçe', 'grade': 6, 'schoolYear': '2026-2027',
        'taskCount': len(T), 'originalTaskCount': sum(1 for t in T if t.get('source') == 'original'), 'levelCount': len(levels),
        'curriculumSource': SRC,
        'curriculumSha256': 'f9c44b1059a0d5a7a5aa4e0de3dce6821fce3d873c256ca86219e2347f07497a',
        'scope': {'core': ['T.O.6.15', 'T.O.6.16', 'T.O.6.21', 'T.Y.6.10'],
                  'secondaryLimited': {'T.O.6.9': 'yalnız b, özetin yazılı öz satırı; L14, L18 (G06-03-10 birincil)',
                                       'T.O.6.6': 'yalnız b, açık söylenen öz cümlesini işaretleme; L16, L18 (G06-03-06 birincil)'},
                  'notUsed': {'T.Y.6.3': 'defterde ikincil; bu oyunun yasak mekaniği (paragraf türü/metin yapısı seçme) — G06-03-12'},
                  'excluded': 'konu/ana düşünce ana döngüsü (06/10); paragraf düzeyinde ilgisiz cümle; metin yapısı ve paragraf türü '
                              '(G06-03-12); hikâye unsurları, olay örgüsü, neden-sonuç (G06-03-07); dinleyerek/sözlü özet ve dinleme '
                              'ikizleri T.D.6.13/6.14/6.19, T.K.6.14 (G06-03-19); öğrencinin kendi anısı (gizlilik); tema sözü/kavram '
                              'alanı (G06-03-02); bağlantı ifadeleri (G06-03-06); değerlendirme (G06-03-11); ölçüte göre gruplama '
                              '(G06-03-15); yazma süreci (G06-03-20); 7. sınıf yapıları; yazım, noktalama, ses (17/18); DYS (s. 8)'},
        'notes': 'Bütün metinler (mektuplar, seyir defterleri, durum dosyaları, hikâyeler, bilgi metinleri) ve görevler özgündür; kişiler kurmacadır. '
                 'Yazılı özetler yalnız cihazda kalır; ses kaydı yok; otomatik puan yok, yetişkin onaylar. '
                 'L20 MEB yuvaları kaynak ve hak doğrulanana dek boştur. Ayrıntı: SPEC.md.'
                 + (f' DENEME ÇIKTISI — eksik bölüm: {", ".join(missing)}.' if missing else ''),
        'levels': levels, 'materials': Mt, 'tasks': T,
    }
    (HERE / 'tasks.json').write_text(json.dumps(out, ensure_ascii=False, indent=1) + '\n', encoding='utf-8')

    mmap = {m['id']: m for m in Mt}
    md = ['# Gizli Mesaj (G06-03-09) — Level listesi', '',
          '6. sınıf Türkçe: anahtar kelimeleri belirleme ve metinle ilişkisi (T.O.6.15), metnin bölümleri ve bölümler arası bağlantı '
          '(T.O.6.16), okuduğunu özetleme (T.O.6.21) ve yazılı özet (T.Y.6.10). '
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
                   f'- **Metin:** {t["material"]} — {m.get("kind", "")} ({m.get("mode", "")}): “{m.get("title", "")}”'
                   + (f' + {", ".join(f"{x} ({mmap.get(x, {}).get("kind", "?")})" for x in m2)}' if m2 else ''),
                   f'- **Görev:** {t["question"]}',
                   f'- **Araç:** {t["mechanic"]} · **Adımlar:** {" → ".join(t.get("steps", []))}',
                   f'- **Şişe:** {t.get("bottleCue", "")}',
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
        md += [f'### {m["id"]} · {m["kind"]} ({m.get("mode", "")}) · {m["title"]}', '',
               f'_Yazar/kaynak: {m.get("author", "")} · tema {m.get("theme", "—")} · konu: {m.get("topic", "")}'
               + f' · {"kurmaca" if m.get("fiction") else "gerçek bilgi"}'
               + (f' · zaman sırası: {m["timeline"]}' if m.get('timeline') else '')
               + (f' · bilerek kopuk geçiş: cümle {m["seamFlaw"]}' if m.get('seamFlaw') else '') + '_', '',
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
    (HERE / 'LEVELS.md').write_text('\n'.join(md) + '\n', encoding='utf-8')
    sh = ['# Gizli Mesaj — Level listesi (kısa)', '',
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
    (HERE / 'LEVEL_LISTESI.md').write_text('\n'.join(sh) + '\n', encoding='utf-8')
    print(f'tasks.json: {out["taskCount"]} görev, {len(Mt)} metin, {len(levels)} seviye; LEVELS.md + LEVEL_LISTESI.md yazıldı'
          + (f' (DENEME, eksik: {", ".join(missing)})' if missing else ''))


if __name__ == '__main__':
    sys.stdout.reconfigure(encoding='utf-8')
    main(sys.argv[1:])
