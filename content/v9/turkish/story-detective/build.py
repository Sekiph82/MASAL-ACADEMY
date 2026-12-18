"""part-A/B/C.json → tasks.json + LEVELS.md (tam) + LEVEL_LISTESI.md (kısa) + 15 MEB yuvası.

Kullanım: python build.py            (üç bölüm de olmalı)
         python build.py --allow-missing   (deneme: eksik bölümü atlar, çıktıya "eksik" yazar)
"""
import json
import sys
from pathlib import Path

HERE = Path(__file__).parent
TITLES = {
    1: 'Fener Planı: Strateji ve Yöntem Seçimi', 2: 'Kapı Levhası: Başlık ve Görselden Tahmin',
    3: 'Mühürlü Oda: Bölümden Tahmin, Sonra Kontrol', 4: 'Tahmin Mektubu: Yazıda Tahminlerden Yararlan',
    5: 'VAKA 1 — Kayıp Sözlük Konağı', 6: 'Okuma Çantası: Materyal Seçimi', 7: 'Sis Pusulası: Okurken Stratejiyi Değiştir',
    8: 'Sesli Vaka Notu: Konuşmada Tahmin', 9: 'Okur Günlüğü: Güçlü Yön ve Tedbir', 10: 'VAKA 2 — Cephe Mektupları Arşivi',
    11: 'Dünya Kitaplığı: Erişim ve Yardımcı Materyal', 12: 'Ana Anahtar: Metnin Konusu', 13: 'Söylenen mi, Sezdirilen mi?',
    14: 'Gizli Öz: Ana Fikir', 15: 'Konağın Rengi: Ana Duygu', 16: 'Soru Feneri: Derin Anlam için Strateji',
    17: 'VAKA 3 — Mahalle Dayanışma Panosu', 18: 'Mucidin İzi: Karakter Özellikleri', 19: 'Yazarın Pusulası: Kaynağın Amacı',
    20: 'Bilgi Haritası: Yapıya Göre Strateji', 21: 'VAKA 4 — Bilim Fuarı Okuma Masası', 22: 'Okur Kimliği: Arşiv ve Tedbir',
    23: 'VAKA 5 — Liderin Defteri', 24: 'Onarım Atölyesi: Levha mı, Oda mı, Bütün mü?', 25: 'Bağımsız Akademik Sınav',
    26: 'MEB Değerlendirme Yuvaları',
}
THEME = {**{l: '1 Dilimizin Zenginliği' for l in range(1, 6)}, **{l: '2 Bağımsızlık Yolu' for l in range(6, 11)},
         11: '3 Farklı Dünyalar', **{l: '4 İletişim ve Sosyal İlişkiler' for l in range(12, 18)},
         **{l: '5 Bilim ve Teknoloji' for l in range(18, 22)}, 22: '6 Lider Ruhlar', 23: '6 Lider Ruhlar',
         24: 'tekrar', 25: 'sınav', 26: 'değerlendirme'}
MEANING_TR = {'konu': 'konu', 'ana_fikir': 'ana fikir', 'ana_duygu': 'ana duygu', 'karakter_ozelligi': 'karakter özellikleri',
              'kaynagin_amaci': 'kaynağın amacı'}
STRAT_TR = {'cikarim_yapma': 'çıkarım yapma', 'soru_sorma': 'soru sorma', 'yapi_organize': 'metin yapısını analiz edip bilgileri organize etme',
            'on_bilgi': 'ön bilgileri harekete geçirme', 'tahmin_etme': 'tahmin etme', 'ozetleme': 'özetleme',
            'goz_atarak': 'göz atarak', 'tahmin_ederek': 'tahmin ederek', 'not_alarak': 'not alarak', 'isaretleyerek': 'işaretleyerek',
            'ozetleyerek': 'özetleyerek', 'sessiz': 'sessiz', 'sesli': 'sesli', 'hizli': 'hızlı', 'tekrarli': 'tekrarlı', 'esli': 'eşli',
            'grup': 'grup hâlinde', 'koro': 'koro hâlinde', 'ezberleyerek': 'ezberleyerek', 'okuma_tiyatrosu': 'okuma tiyatrosu',
            'soru_sorarak': 'soru sorarak', 'tartisarak': 'tartışarak'}
ACT_TR = {'bak': 'bak', 'goz_at': 'göz at', 'oku': 'oku', 'isaretle': 'işaretle', 'not_al': 'not al', 'soru_sor': 'soru sor',
          'tahmin': 'TAHMİN', 'kontrol': 'kontrol', 'geri_don': 'geri dön', 'ara': 'ara (yardımcı materyal)', 'degistir': 'stratejiyi değiştir',
          'tas_al': 'iz taşı al'}
SRC = 'https://tymm.meb.gov.tr/assets/pdf/ortaokul-turkce-dersi_20260902_111157_977.pdf'
PHASE_TR = {'model': 'Model (Kandil gösterir)', 'guided': 'Rehberli', 'guided_faded': 'Azalan yardım', 'diagnostic': 'Hata atölyesi',
            'independent': 'Bağımsız', 'transfer': 'Transfer', 'case': 'Vaka', 'repair': 'Onarım', 'exam': 'Sınav', 'meb_slot': 'MEB yuvası'}
FIRST_SLOT, N_SLOTS, N_LEVELS = 150, 15, 26


def error_codes(x, out=None):
    """Etkileşimdeki bütün hata kodları (iç içe adımlar, rota tuzakları dahil), sırayla."""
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


def room_label(r):
    pre, _, base = r.rpartition('.')
    pre = 'Metin 2 / ' if pre else ''
    if base == 'baslik':
        return pre + 'levha'
    if base.startswith('p'):
        return f'{pre}{base[1:]}. oda'
    return pre + 'vitray ' + base


def stops_text(stops):
    return ' → '.join(f'{room_label(s["room"])}: {ACT_TR.get(s["act"], s["act"])}'
                      + (f' (cümle {", ".join(map(str, s["sentences"]))})' if s.get('sentences') else '') for s in stops)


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
    elif ty in ('yazma', 'kayit'):
        if ty == 'kayit':
            L.append(f'{ind}- 🎙️ _Sesli kayıt (yalnız cihazda)_')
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
    rt = it.get('route')
    if rt:
        L.append(f'{ind}- 🏮 **Fener Rotası** ({"sıra önemli" if rt.get("order") == "strict" else "taş kümesi"}): {stops_text(rt["stops"])}')
        L.append(f'{ind}  - Yürü!: {rt["run"]}')
        for tr in rt.get('traps', []):
            head = ('rota ' + stops_text(tr['stops'])) if 'stops' in tr else \
                f'taş {room_label(tr["stone"]["room"])} cümle {", ".join(map(str, tr["stone"]["sentences"]))}'
            L.append(f'{ind}  - ✘ {head} — `{tr["error"]}`: {tr["why"]}' + (f' (Yürü!: {tr["run"]})' if tr.get('run') else ''))
    sh = it.get('shown')
    if sh:
        for sol in sh.get('solutions', []):
            L.append(f'{ind}- _Gösterilen — {sol["by"]}:_ ' + ' '.join(sol['steps']))
        for x in sh.get('items', []) + sh.get('cards', []):
            L.append(f'{ind}- _Gösterilen:_ {x}')
        for x in sh.get('log', []):
            L.append(f'{ind}- _Rota kaydı:_ {x}')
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
        means = sorted({m for t in ts for m in t.get('meanings', [])})
        strats = sorted({s for t in ts for s in t.get('strategies', [])})
        levels.append({'level': L, 'title': TITLES[L], 'theme': THEME[L], 'codes': codes, 'meanings': means,
                       'strategies': strats, 'taskIds': [t['id'] for t in ts]})
    out = {
        'gameId': 'G06-03-10', 'title': 'Hikâye Dedektifi', 'version': 1, 'subject': 'Türkçe', 'grade': 6, 'schoolYear': '2026-2027',
        'taskCount': len(T), 'originalTaskCount': sum(1 for t in T if t.get('source') == 'original'), 'levelCount': len(levels),
        'curriculumSource': SRC,
        'curriculumSha256': 'f9c44b1059a0d5a7a5aa4e0de3dce6821fce3d873c256ca86219e2347f07497a',
        'scope': {'core': ['T.O.6.1', 'T.O.6.3', 'T.O.6.4', 'T.O.6.9', 'T.O.6.25', 'T.K.6.10', 'T.Y.6.6'],
                  'secondaryLimited': {'T.O.6.6': 'yalnız L13/L24: ana fikir yazılı mı, sezdiriliyor mu karşıtlığı (G06-03-06 birincil)'},
                  'meanings': list(MEANING_TR),
                  'excluded': 'T.O.6.9 bütünden sonuç/kahramanın amacı/davranış sebebi (G06-03-07); T.O.6.8 sınırlı bölümden çıkarım (G06-03-07); '
                              'T.O.6.23 başlık eleştirisi (G06-03-11); metin yapısını belirleme T.O.6.14 (G06-03-12); dinleme ikizleri '
                              'T.D.6.1/6.2/6.3/6.7/6.23 (G06-03-19); bağlantı/olasılık ifadesi öğretimi (G06-03-06); görselleştirme stratejisi (7. sınıf)'},
        'notes': 'Bütün metinler ve görevler özgündür. Yazılı ve sözlü ürünler yalnız cihazda kalır; otomatik puan yok. '
                 'L26 MEB yuvaları kaynak ve hak doğrulanana dek boştur. Ayrıntı: SPEC.md.'
                 + (f' DENEME ÇIKTISI — eksik bölüm: {", ".join(missing)}.' if missing else ''),
        'levels': levels, 'materials': Mt, 'tasks': T,
    }
    (HERE / 'tasks.json').write_text(json.dumps(out, ensure_ascii=False, indent=1) + '\n', encoding='utf-8')

    mmap = {m['id']: m for m in Mt}
    md = ['# Hikâye Dedektifi (G06-03-10) — Level listesi', '',
          f'6. sınıf Türkçe: okuma süreci (materyal, strateji, tahmin, süreç değerlendirme), üst düzey çıkarım ve tahminden yararlanan yazılı/sözlü ürün. '
          f'Kaynak: [MEB Ortaokul Türkçe Öğretim Programı]({SRC}). '
          f'{len(levels)} seviye, {out["taskCount"]} görev ({out["originalTaskCount"]} özgün + {N_SLOTS} MEB yuvası), {len(Mt)} özgün metin. '
          'Kurallar, çakışma tablosu ve biçim: [SPEC.md](SPEC.md).' + (f' **Deneme: eksik {", ".join(missing)}.**' if missing else ''), '',
          '| L | Seviye | Tema | Kodlar | Anlam / strateji | Görev |', '|---:|---|---|---|---|---:|']
    for lv in levels:
        ms = ', '.join([MEANING_TR[m] for m in lv['meanings']] + [STRAT_TR.get(s, s) for s in lv['strategies']]) or '—'
        md.append(f'| {lv["level"]} | {lv["title"]} | {lv["theme"]} | {", ".join(lv["codes"]) or "—"} | {ms} | {len(lv["taskIds"])} |')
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
                   f'- **Rota:** {t.get("routeCue", "")}',
                   f'- **Çözüm:** {t["solution"]}']
            if t.get('meanings'):
                md.append(f'- **Derin anlam:** {", ".join(MEANING_TR.get(x, x) for x in t["meanings"])}')
            if t.get('strategies'):
                md.append(f'- **Strateji/yöntem:** {", ".join(STRAT_TR.get(x, x) for x in t["strategies"])}')
            if t.get('evidence'):
                e = t['evidence']
                md.append(f'- **Kanıt:** cümle {e.get("sentences")} (0 = levha) — “{e.get("quote", "")}”' + (f' + görsel {e["visual"]}' if 'visual' in e else ''))
            if t.get('interaction'):
                md.append(f'- **Etkileşim ({t["interaction"]["type"]}) — cevap anahtarı:**')
                md += render_interaction(t['interaction'])
            if t.get('rubric'):
                md.append(f'- **Rubrik (otomatik puan yok; öğretmen/ebeveyn onayı):** {"; ".join(t["rubric"])}')
            if t.get('ownLog'):
                md.append('- **Kendi rota kaydı:** oyun öğrencinin yerel kaydını gösterir (yüklenmez).')
            if wrong:
                md.append('- **Yanlışta:** ' + '; '.join(f'{e} → L{t["repair"][e]}: {t["feedback"][e]}' for e in dict.fromkeys(wrong)))
            md.append(f'- **Kazanım:** {", ".join(t["components"])} · yardım: {t["help"]}')
            md.append('')
    md += ['', '## Metinler', '']
    for m in Mt:
        md += [f'### {m["id"]} · {m["kind"]} ({m.get("mode", "")}) · {m["title"]}', '',
               f'_Yazar/kaynak: {m.get("author", "")} · tema {m.get("theme")}_', '', f'0. **{m["title"]}** (levha)']
        p_prev = None
        for s in m['sentences']:
            if s.get('p') != p_prev:
                md.append('')
                md.append(f'_[{s.get("p")}. oda]_')
            p_prev = s.get('p')
            md.append(f'{s["n"]}. {s["text"]}')
        for v in m.get('visual') or []:
            md.append(f'   - görsel {v["id"]} ({"levha/kapak" if v["n"] == 0 else "cümle " + str(v["n"])}): {v["desc"]}')
        md.append('')
    (HERE / 'LEVELS.md').write_text('\n'.join(md) + '\n', encoding='utf-8')
    sh = ['# Hikâye Dedektifi — Level listesi (kısa)', '',
          f'{len(levels)} seviye · {out["taskCount"]} görev ({out["originalTaskCount"]} özgün + {N_SLOTS} MEB yuvası) · {len(Mt)} özgün metin. '
          'Ayrıntılı görevler, çözümler, kanıtlar ve metinler: [LEVELS.md](LEVELS.md). Kurallar ve çakışma tablosu: [SPEC.md](SPEC.md).'
          + (f' **Deneme: eksik {", ".join(missing)}.**' if missing else ''), '']
    for lv in levels:
        extra = [MEANING_TR[m] for m in lv['meanings']] + [STRAT_TR.get(s, s) for s in lv['strategies']]
        sh += [f'## L{lv["level"]} · {lv["title"]}',
               f'_{lv["theme"]} · {", ".join(lv["codes"]) or "kaynak/hak bekliyor"}' + (f' · {", ".join(extra)}' if extra else '') + '_', '']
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
