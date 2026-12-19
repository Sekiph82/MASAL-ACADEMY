"""part-A/B/C.json → tasks.json + LEVELS.md (tam) + LEVEL_LISTESI.md (kısa) + 15 MEB yuvası.

Kullanım: python build.py            (üç bölüm de olmalı)
         python build.py --allow-missing   (deneme: eksik bölümü atlar, çıktıya "eksik" yazar)
"""
import json
import sys
from pathlib import Path

HERE = Path(__file__).parent
TITLES = {
    1: 'Ölçüt Cetveli: Neye Göre Değerlendireceğim?', 2: 'Kıyas Tepsisi: Uyar mı, Uymaz mı?', 3: 'Görüş ve Örnek Kazısı',
    4: 'Kazı Raporu: Değerlendirmeni Yaz', 5: 'VAKA 1 — Bayram Hazırlığı Kazısı',
    6: 'Sorgu Defteri: Hangi Yönü Soracağım?', 7: 'Restorasyon Masası: Gerekçe ya da Alternatif',
    8: 'Başlık Tabelası: Başlığı Eleştir', 9: 'Kamp Gazetesi: Eleştirini Yaz', 10: 'Ölçütten Eleştiriye',
    11: 'VAKA 2 — İletişim Haftası Kazısı', 12: 'Savunma Kartı: Önerme, Dayanak, Kanıt',
    13: 'Sahte Buluntu: Tutarsız ve Geçersiz', 14: 'Akşam Meydanı: Sözlü Savunma', 15: 'Kabul Et, Çürüt',
    16: 'Ölçütlü Tartışma', 17: 'VAKA 3 — Kamp Pazarı Tartışması', 18: 'VAKA 4 — Büyük Kazı Sergisi',
    19: 'Onarım Kampı: Kestirme ile Parıltı’nın Buluntuları', 20: 'Bağımsız Akademik Sınav', 21: 'MEB Değerlendirme Yuvaları',
}
THEME = {**{l: '2 Bağımsızlık Yolu' for l in range(1, 6)}, **{l: '4 İletişim ve Sosyal İlişkiler' for l in range(6, 12)},
         10: '4 İletişim ve Sosyal İlişkiler (+2)', **{l: '6 Lider Ruhlar' for l in range(12, 18)},
         16: '6 Lider Ruhlar (+2)', 18: 'tekrar (2, 4, 6)', 19: 'tekrar', 20: 'sınav', 21: 'değerlendirme'}
EL_TR = {'davranis': 'davranış', 'karakter': 'karakter özelliği', 'olay': 'olay', 'gorus': 'görüş', 'ana_dusunce': 'ana düşünce',
         'yardimci_dusunce': 'yardımcı düşünce', 'ornek': 'seçilen örnek', 'baslik': 'başlık'}
SRC_TR = {'ahlak': 'ahlak ilkesi', 'toplumsal': 'toplumsal kural', 'kural': 'kural', 'uzmanlik': 'uzmanlık kabulü'}
VD_TR = {'olumlu': 'olumlu', 'olumsuz': 'olumsuz', 'karma': 'hem olumlu hem olumsuz'}
ST_TR = {'dogru': 'doğru', 'tutarsiz': 'tutarsız', 'gecersiz': 'geçersiz'}
SRC = 'https://tymm.meb.gov.tr/assets/pdf/ortaokul-turkce-dersi_20260902_111157_977.pdf'
PHASE_TR = {'model': 'Model (Toprak gösterir)', 'guided': 'Rehberli', 'guided_faded': 'Azalan yardım', 'diagnostic': 'Hatalı tepsi',
            'independent': 'Bağımsız', 'transfer': 'Transfer', 'case': 'Vaka', 'repair': 'Onarım', 'exam': 'Sınav', 'meb_slot': 'MEB yuvası'}
FIRST_SLOT, N_SLOTS, N_LEVELS = 123, 15, 21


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


def ref(r):
    return f'“{r.get("text", "")}” (cümle {r.get("sentence")})' if isinstance(r, dict) and 'text' in r else str(r)


def trap_text(tr):
    if 'criterion' in tr:
        return f'ölçüt “{tr["criterion"]["text"]}” ({SRC_TR.get(tr["criterion"]["source"], "?")}) seçilir'
    if 'element' in tr:
        return f'unsur cümle {tr["element"]["sentence"]} {EL_TR.get(tr["element"]["kind"], tr["element"]["kind"])} sanılır'
    if 'find' in tr:
        return f'buluntu {ref(tr["find"])} çıkarılır'
    if 'drop' in tr:
        return f'cümle {tr["drop"]} buluntusu dışarıda bırakılır'
    if 'fit' in tr:
        return f'cümle {tr["fit"]["sentence"]} buluntusu “{tr["fit"]["value"]}” gözüne konur'
    if 'verdict' in tr:
        return f'levha “{VD_TR.get(tr["verdict"], tr["verdict"])}” dikilir'
    if 'query' in tr:
        return f'sorgu: “{tr["query"]}”'
    if 'reason' in tr:
        return f'gerekçe: “{tr["reason"]}”'
    if 'alternative' in tr:
        return f'alternatif: “{tr["alternative"]}”'
    if 'status' in tr:
        return f'söz {tr["status"]["claim"]} {ST_TR.get(tr["status"]["value"], tr["status"]["value"])} sanılır'
    if 'refute' in tr:
        return f'söz {tr["refute"]["claim"]} şöyle çürütülür: “{tr["refute"]["text"]}”'
    if 'ground' in tr:
        return f'dayanak: “{tr["ground"]}”'
    return '?'


def render_dig(dg, ind):
    L = [f'{ind}- ⛏ **Kazı:**']
    el = dg.get('element')
    if el:
        L.append(f'{ind}  - unsur ({EL_TR.get(el["kind"], el["kind"])}): {ref(el)}')
    cr = dg.get('criterion')
    if cr:
        L.append(f'{ind}  - ölçüt ({SRC_TR.get(cr["source"], cr["source"])}): “{cr["text"]}” _({cr["basis"]})_')
    for f in dg.get('finds') or []:
        L.append(f'{ind}  - buluntu {ref(f)}' + (f' → {f["fit"]}' if 'fit' in f else ''))
    if dg.get('verdict'):
        L.append(f'{ind}  - yargı: {VD_TR.get(dg["verdict"], dg["verdict"])}')
    q = dg.get('query')
    if q:
        L.append(f'{ind}  - sorgu ({q["aspect"]}): “{q["question"]}” → {ref(q["answer"])}')
    if dg.get('reason'):
        L.append(f'{ind}  - gerekçe: {dg["reason"]}')
    if dg.get('alternative'):
        L.append(f'{ind}  - alternatif: {dg["alternative"]}')
    db = dg.get('debate') or {}
    own = db.get('own')
    if own:
        L.append(f'{ind}  - savunma: önerme “{own["claim"]}” · dayanak: ' + ' | '.join(own['grounds'])
                 + ' · kanıt: ' + '; '.join(ref(e) for e in own['evidence']))
    for c in db.get('claims') or []:
        line = f'{ind}  - söz {c["id"]} ({c["by"]}): “{c["text"]}” → **{ST_TR.get(c["status"], c["status"])}**'
        if c.get('support'):
            line += f' · destek {ref(c["support"])}'
        if c.get('clash'):
            line += f' · çelişki: ' + (f'söz {c["clash"]["claim"]}' if 'claim' in c['clash'] else ref(c['clash']))
        if c.get('refute'):
            line += f' · çürütme: “{c["refute"]["text"]}” ← {ref(c["refute"]["evidence"])}'
        L.append(line)
    if dg.get('starters'):
        L.append(f'{ind}  - başlangıçlar: ' + ' | '.join(dg['starters']))
    L.append(f'{ind}  - Kazıda: {dg.get("play", "")}')
    for tr in dg.get('traps') or []:
        L.append(f'{ind}  - ✘ {trap_text(tr)} — `{tr["error"]}`: {tr["why"]}')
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
    if it.get('dig'):
        L += render_dig(it['dig'], ind)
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
        'gameId': 'G06-03-11', 'title': 'Kanıt Avcısı', 'version': 1, 'subject': 'Türkçe', 'grade': 6, 'schoolYear': '2026-2027',
        'taskCount': len(T), 'originalTaskCount': sum(1 for t in T if t.get('source') == 'original'), 'levelCount': len(levels),
        'curriculumSource': SRC,
        'curriculumSha256': 'f9c44b1059a0d5a7a5aa4e0de3dce6821fce3d873c256ca86219e2347f07497a',
        'scope': {'core': ['T.O.6.22', 'T.O.6.23', 'T.K.6.16', 'T.Y.6.11', 'T.Y.6.12', 'T.Y.6.13'],
                  'secondaryLimited': {},
                  'notUsed': {'T.O.6.8': 'defterde ikincil; unsur işaretli verilir, yardımcı düşünceyi bulma G06-03-07 (s. 39, 43)',
                              'T.O.6.18': 'defterde ikincil; yalnız 3. tema (s. 41, 103), yol adlandırma G06-03-12’nin yasak mekaniği',
                              'DYS.DO.6.10/DYS.KY.6.6/DYS.KY.6.7': 'ölçülmez (s. 8); yalnız "dys" etiketi ve cümle başlangıcı'},
                  'excluded': 'ana/yardımcı düşünce ve konuyu bulma (06/07/10); metnin dilini ve organizasyonunu, yazarın bakış açısını '
                              'değerlendirme (7–8. sınıf, s. 43); medya ve ikna teknikleri (7. sınıf, s. 42–43); ölçüt olarak inançlar '
                              '(varsayılan, §8.3); dinlediğini değerlendirme/eleştirme ve sözlü değerlendirme/eleştiri T.D.6.20/6.21, '
                              'T.K.6.15/6.17 (G06-03-19); düşünceyi geliştirme yolları, metin yapısı, tartışma paragrafı (G06-03-12); '
                              'alternatif çözüm üretme (G06-03-08); sınıflandırma ölçütü, öznel/nesnel (G06-03-15); karakter '
                              'karşılaştırma/yorum (G06-03-14); söz sanatı, deyim, atasözü; bağlantı ifadeleri; özet; yazma süreci; '
                              'yazım, noktalama, ses; gerçek kişi/ulusal sembol hakkında olumsuz yargı; sağlık/güvenlik yanlış bilgisi'},
        'notes': 'Bütün metinler (hikâyeler, kulüp yazıları, durum dosyaları, pano yazışmaları, bilgi kartları) ve görevler özgündür; '
                 'kişiler, kaynaklar ve kulüpler kurmacadır. Yanlış bilgi örnekleri yalnız kurmaca, zararsız ve metinden çürütülebilir. '
                 'Yazılı ürünler ve sözlü kayıtlar yalnız cihazda kalır; otomatik puan yok, yetişkin onaylar. '
                 'L21 MEB yuvaları kaynak ve hak doğrulanana dek boştur. Ayrıntı: SPEC.md.'
                 + (f' DENEME ÇIKTISI — eksik bölüm: {", ".join(missing)}.' if missing else ''),
        'levels': levels, 'materials': Mt, 'tasks': T,
    }
    (HERE / 'tasks.json').write_text(json.dumps(out, ensure_ascii=False, indent=1) + '\n', encoding='utf-8')

    mmap = {m['id']: m for m in Mt}
    md = ['# Kanıt Avcısı (G06-03-11) — Level listesi', '',
          '6. sınıf Türkçe: okuduğunu değerlendirme (T.O.6.22) ve yazılı ifadesi (T.Y.6.11), metni eleştirme (T.O.6.23) ve '
          'yazılı ifadesi (T.Y.6.13), yazılı (T.Y.6.12) ve sözlü (T.K.6.16) tartışma. '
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
                   f'- **Kazı:** {t.get("digCue", "")}',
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
            md.append(f'- **Kazanım:** {", ".join(t["components"])} · yardım: {t["help"]}'
                      + (f' · DYS etiketi (ölçülmez): {", ".join(t["dys"])}' if t.get('dys') else ''))
            md.append('')
    md += ['', '## Metinler', '']
    for m in Mt:
        md += [f'### {m["id"]} · {m["kind"]} ({m.get("mode", "")}) · {m["title"]}', '',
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
        for x in m.get('misinfo') or []:
            rb = x['refutedBy']
            md.append(f'   - bilerek yanlış (kurmaca): cümle {x["sentence"]} ← çürüten: '
                      + (f'cümle {rb}' if isinstance(rb, int) else f'{rb["material"]} cümle {rb["sentence"]}'))
        md.append('')
    (HERE / 'LEVELS.md').write_text('\n'.join(md) + '\n', encoding='utf-8')
    sh = ['# Kanıt Avcısı — Level listesi (kısa)', '',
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
