"""part-A/B/C.json → tasks.json + LEVELS.md (tam) + LEVEL_LISTESI.md (kısa) + 15 MEB yuvası.

Kullanım: python build.py            (üç bölüm de olmalı)
         python build.py --allow-missing   (deneme: eksik bölümü atlar, çıktıya "eksik" yazar)
"""
import json
import sys
from pathlib import Path

HERE = Path(__file__).parent
TITLES = {
    1: 'Kalıp Rafı: Amaca Göre Paragraf Türü', 2: 'Açıklayıcı Paragrafı Diz: Neden ve Nasıl', 3: 'VAKA 1 — Dil Şenliği Panosu',
    4: 'Hece Cetveli: Mısra, Dörtlük, Ölçü', 5: 'Biçim ve Söyleyiş: Ahenk Metronomu', 6: 'Tanıtıcı Metni Diz: Paragraftan Metne',
    7: 'VAKA 2 — Cumhuriyet Köşesi',
    8: 'Destek Çekmecesi: Tanımlama, Karşılaştırma, Benzetme, Örneklendirme', 9: 'Tanık ve Sayı: Yeni Çekmeceler',
    10: 'Prova Kürsüsü: Konuşmayı Tanık ve Sayıyla Kur', 11: 'Öykü Kalıbı: Gezide Olanı Anlat', 12: 'VAKA 3 — Dünya Mutfakları Fuarı',
    13: 'Yazıyı Tanık ve Sayıyla Kur', 14: 'Karşılaştırma-Zıtlık Metnini Diz', 15: 'VAKA 4 — İletişim Haftası Bülteni',
    16: 'Hangi Kalıp? Amaca Göre Yapı Seç', 17: 'Tanıtıcı Metnin İskeleti: Önemli Bilgiler',
    18: 'Karşılaştırma-Zıtlık Metninin İskeleti', 19: 'Sök ve Kur: Aynı Kalıpla Yaz', 20: 'VAKA 5 — Genç Mucitler Yıllığı',
    21: 'Onarım Atölyesi: Telaş ile Süs’ün Sayfaları', 22: 'Bağımsız Akademik Sınav', 23: 'MEB Değerlendirme Yuvaları',
}
THEME = {1: '1 Dilimizin Zenginliği', 2: '1 Dilimizin Zenginliği', 3: '1 Dilimizin Zenginliği',
         **{l: '2 Bağımsızlık Yolu' for l in range(4, 8)}, **{l: '3 Farklı Dünyalar' for l in range(8, 13)},
         **{l: '4 İletişim ve Sosyal İlişkiler' for l in range(13, 16)}, 16: '5 Bilim ve Teknoloji',
         17: '6 Lider Ruhlar', 18: '6 Lider Ruhlar', 19: '6 Lider Ruhlar', 20: '6 Lider Ruhlar (+5)',
         21: 'tekrar', 22: 'sınav', 23: 'değerlendirme'}
PAT_TR = {'betimleme': 'betimleme paragrafı', 'tanitma': 'tanıtma paragrafı', 'oykuleme': 'öyküleme paragrafı',
          'aciklama': 'açıklama paragrafı', 'tanitici': 'tanıtıcı yapı', 'karsilastirma_zitlik': 'karşılaştırma-zıtlık yapısı',
          'sirali_kronolojik': 'sıralı-kronolojik yapı', 'oykuleyici': 'öyküleyici yapı', 'gelistirme': 'düşünceyi geliştirme',
          'siir': 'şiir biçimi'}
WAY_TR = {'tanik': 'tanık gösterme', 'sayisal': 'sayısal veri', 'tanimlama': 'tanımlama', 'karsilastirma': 'karşılaştırma',
          'benzetme': 'benzetme', 'orneklendirme': 'örneklendirme'}
ROLE_TR = {'konu': 'konu', 'ozellik': 'özellik', 'nitelik': 'nitelik', 'aciklama': 'açıklama', 'olay': 'olay', 'ayrinti': 'ayrıntı (kırpıntı)',
           'birim': 'birim', 'bilgi': 'bilgi', 'adim': 'adım', 'kisi': 'kişi', 'mekan': 'mekân', 'zaman': 'zaman', 'serim': 'serim',
           'dugum': 'düğüm', 'cozum': 'çözüm', 'dusunce': 'düşünce', 'destek': 'destek'}
SRC = 'https://tymm.meb.gov.tr/assets/pdf/ortaokul-turkce-dersi_20260902_111157_977.pdf'
PHASE_TR = {'model': 'Model (Defne gösterir)', 'guided': 'Rehberli', 'guided_faded': 'Azalan yardım', 'diagnostic': 'Hata atölyesi',
            'independent': 'Bağımsız', 'transfer': 'Transfer', 'case': 'Vaka', 'repair': 'Onarım', 'exam': 'Sınav', 'meb_slot': 'MEB yuvası'}
FIRST_SLOT, N_SLOTS, N_LEVELS = 134, 15, 23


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


def sent_label(n):
    return ('ikinci metin / ' if n >= 100 else '') + ('başlık' if n % 100 == 0 else f'cümle {n % 100}')


def piece_text(k, p):
    extra = [x for x in (p.get('aspect'), p.get('side'), p.get('criterion')) if x]
    if p.get('way'):
        extra.append(f'{WAY_TR.get(p["way"], p["way"])} → [{p.get("of")}]')
    return f'[{k}] {ROLE_TR.get(p["role"], p["role"])}' + (f' ({", ".join(map(str, extra))})' if extra else '') + \
        f': “{p["text"]}” ({sent_label(p["sentence"])})'


def trap_text(tr, fr):
    if 'pattern' in tr:
        return f'kalıp {PAT_TR.get(tr["pattern"], tr["pattern"])} sanılır'
    if 'choice' in tr:
        return f'kalıp rafından {PAT_TR.get(tr["choice"], tr["choice"])} seçilir'
    if 'piece' in tr:
        p = tr['piece']
        return f'“{p["text"]}” {ROLE_TR.get(p["role"], p["role"])} gözüne konur'
    for k in ('role', 'aspect', 'way'):
        if k in tr:
            v = tr[k]
            val = WAY_TR.get(v['value'], v['value']) if k == 'way' else ROLE_TR.get(v['value'], v['value'])
            return f'parça [{v["piece"]}] için {k} = {val}'
    if 'link' in tr:
        return f'bağ [{tr["link"]["from"]}]→[{tr["link"]["to"]}] {tr["link"]["rel"]}'
    if 'effect' in tr:
        return f'bağ [{tr["effect"]["link"]}] katkısı “{tr["effect"]["value"]}”'
    if 'syllables' in tr:
        ln = ((fr.get('verse') or {}).get('lines') or [{}] * (tr['syllables']['line'] + 1))[tr['syllables']['line']]
        return f'mısra {ln.get("sentence", "?")} {tr["syllables"]["value"]} hece sayılır'
    if 'stanzas' in tr:
        return f'dörtlükler {tr["stanzas"]}'
    if 'meter' in tr:
        return 'ölçü yok sanılır' if tr['meter'] is None else f'{tr["meter"]}’li hece ölçüsü sanılır'
    if 'support' in tr:
        s = tr['support']
        return f'destek {WAY_TR.get(s["way"], s["way"])} {s["material"]} cümle {s["sentence"]}'
    return '?'


def render_frame(fr, ind):
    L = [f'{ind}- 🖨 **Kalıp** ({PAT_TR.get(fr["pattern"], fr["pattern"])}):']
    for k, p in enumerate(fr.get('pieces') or []):
        L.append(f'{ind}  - {piece_text(k, p)}')
    for ln in fr.get('links') or []:
        if 'form' in ln:
            L.append(f'{ind}  - söyleyiş: {ln["form"]} → {ln["effect"]}')
        else:
            L.append(f'{ind}  - menteşe [{ln["from"]}]→[{ln["to"]}] {ln["rel"]}' + (f' · katkı: {ln["effect"]}' if ln.get('effect') else ''))
    vs = fr.get('verse')
    if vs:
        L.append(f'{ind}  - hece: ' + ', '.join(f'm{x["sentence"]}={x["syllables"]}' for x in vs['lines'])
                 + f' · dörtlükler {vs["stanzas"]} · ölçü: ' + (f'{vs["meter"]}’li hece ölçüsü' if vs['meter'] else 'yok (sayılar eşit değil)'))
    b = fr.get('build')
    if b:
        L.append(f'{ind}  - kurulum: {PAT_TR.get(b["choice"], b["choice"])} · {b["channel"]} · {b["size"]} · konu “{b["topic"]}” · amaç: {b["purpose"]}')
        L.append(f'{ind}    gözler: ' + ' | '.join(ROLE_TR.get(s['role'], s['role']) + (f' (“{s["starter"]}”)' if s.get('starter') else '')
                                                for s in b.get('slots') or []))
        for s in b.get('supports') or []:
            L.append(f'{ind}    destek: {WAY_TR.get(s["way"], s["way"])} ← {s["material"]} cümle {s["sentence"]}')
    L.append(f'{ind}  - Gözler dolunca: {fr.get("play", "")}')
    for tr in fr.get('traps') or []:
        L.append(f'{ind}  - ✘ {trap_text(tr, fr)} — `{tr["error"]}`: {tr["why"]}')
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
            L.append(f'{ind}- _hiçbir göze girmez:_ ' + '; '.join(none))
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
            L.append(f'{ind}- 🎙 yerel kayıt (cihazda kalır)')
        if it.get('slots'):
            L.append(f'{ind}- **Alanlar:** ' + ' | '.join(it['slots']))
        if it.get('answer'):
            L.append(f'{ind}- **Örnek cevap:** {it["answer"]}')
        for tr in it.get('traps', []):
            L.append(f'{ind}- ✘ {tr["pattern"]} — `{tr["error"]}`: {tr["why"]}')
    elif ty == 'adimli':
        for k, st in enumerate(it['steps']):
            L.append(f'{ind}- Adım {k + 1}' + (f' ({st["label"]})' if st.get('label') else '') + f' · {st["type"]}')
            L += render_interaction(st, ind + '  ')
    if it.get('frame'):
        L += render_frame(it['frame'], ind)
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
        pats = sorted({p for t in ts for p in t.get('patterns', [])}, key=list(PAT_TR).index)
        levels.append({'level': L, 'title': TITLES[L], 'theme': THEME[L], 'codes': codes, 'patterns': pats,
                       'taskIds': [t['id'] for t in ts]})
    out = {
        'gameId': 'G06-03-12', 'title': 'Yazarlar Kulübü', 'version': 1, 'subject': 'Türkçe', 'grade': 6, 'schoolYear': '2026-2027',
        'taskCount': len(T), 'originalTaskCount': sum(1 for t in T if t.get('source') == 'original'), 'levelCount': len(levels),
        'curriculumSource': SRC,
        'curriculumSha256': 'f9c44b1059a0d5a7a5aa4e0de3dce6821fce3d873c256ca86219e2347f07497a',
        'scope': {'core': ['T.O.6.14', 'T.O.6.17', 'T.O.6.18', 'T.K.6.19', 'T.Y.6.3', 'T.Y.6.14'],
                  'secondaryLimited': {'T.O.6.13': 'yalnız a, kişi/mekân/zaman gözü; L11, L21 (G06-03-07 birincil)',
                                       'T.O.6.16': 'yalnız a, öyküleyici serim/düğüm/çözüm etiketi, sıralama yok; L11, L21 (G06-03-09 birincil)'},
                  'patterns': list(PAT_TR), 'ways': list(WAY_TR),
                  'excluded': 'metin türü tanımlama/sınıflandırma (s. 23); sebep-sonuç, ikna, tartışma paragrafı ve sebep-sonuç, '
                              'problem-çözüm yapısı (7. sınıf); uyak, redif, ses tekrarları, durak (T.O.7.16); şiir/öykü yazma ve yazma '
                              'süreci (G06-03-20); anlatım biçimi seçimi T.K.6.3 (G06-03-08); strateji/organize edici seçimi T.O.6.3 '
                              '(G06-03-10); yazıda karşılaştırma içeriği T.Y.6.7 (G06-03-14); bağlantı ifadeleri (G06-03-06); '
                              'dinleme ikizleri T.D.6.12/T.D.6.15 (G06-03-19); yazım, noktalama, ses (17/18)'},
        'notes': 'Bütün örnek metinler, şiirler, tanık ve veri kartları, sipariş kartları ve görevler özgündür; tanıklar kurmaca kişilerdir. '
                 'Yazılı ve sözlü ürünler yalnız cihazda kalır; otomatik puan yok, yetişkin onaylar. '
                 'L23 MEB yuvaları kaynak ve hak doğrulanana dek boştur. Ayrıntı: SPEC.md.'
                 + (f' DENEME ÇIKTISI — eksik bölüm: {", ".join(missing)}.' if missing else ''),
        'levels': levels, 'materials': Mt, 'tasks': T,
    }
    (HERE / 'tasks.json').write_text(json.dumps(out, ensure_ascii=False, indent=1) + '\n', encoding='utf-8')

    mmap = {m['id']: m for m in Mt}
    pats_of = lambda lv: [PAT_TR[p] for p in lv['patterns']]
    md = ['# Yazarlar Kulübü (G06-03-12) — Level listesi', '',
          '6. sınıf Türkçe: bilgilendirici metinde yapıdan önemli bilgi ve ilişki (T.O.6.14), şiirin biçimi ve söyleyiş (T.O.6.17), '
          'düşünceyi geliştirme yolları ve katkısı (T.O.6.18); amaca uygun paragraf türü/metin yapısıyla yazma (T.Y.6.3), '
          'tanık ve sayıyla yazı (T.Y.6.14) ve konuşma (T.K.6.19). '
          f'Kaynak: [MEB Ortaokul Türkçe Öğretim Programı]({SRC}). '
          f'{len(levels)} seviye, {out["taskCount"]} görev ({out["originalTaskCount"]} özgün + {N_SLOTS} MEB yuvası), {len(Mt)} özgün metin. '
          'Kurallar, çakışma tablosu ve biçim: [SPEC.md](SPEC.md).' + (f' **Deneme: eksik {", ".join(missing)}.**' if missing else ''), '',
          '| L | Seviye | Tema | Kodlar | Kalıplar | Görev |', '|---:|---|---|---|---|---:|']
    for lv in levels:
        md.append(f'| {lv["level"]} | {lv["title"]} | {lv["theme"]} | {", ".join(lv["codes"]) or "—"} | {", ".join(pats_of(lv)) or "—"} | {len(lv["taskIds"])} |')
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
                   f'- **Kalıp:** {t.get("frameCue", "")}',
                   f'- **Çözüm:** {t["solution"]}']
            if t.get('patterns'):
                md.append(f'- **Kalıplar:** {", ".join(PAT_TR.get(x, x) for x in t["patterns"])}')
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
        sp = m.get('speaker') or {}
        md += [f'### {m["id"]} · {m["kind"]} ({m.get("mode", "")}) · {m["title"]}', '',
               f'_Yazar/kaynak: {m.get("author", "")} · tema {m.get("theme", "—")} · konu: {m.get("topic", "")}'
               + (f' · yapı: {PAT_TR.get(m["pattern"], m["pattern"])}' if m.get('pattern') else '')
               + f' · {"kurmaca" if m.get("fiction") else "gerçek bilgi"}'
               + (f' · tanık: {sp.get("name")}, {sp.get("role")}' if sp else '') + '_', '',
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
    sh = ['# Yazarlar Kulübü — Level listesi (kısa)', '',
          f'{len(levels)} seviye · {out["taskCount"]} görev ({out["originalTaskCount"]} özgün + {N_SLOTS} MEB yuvası) · {len(Mt)} özgün metin. '
          'Ayrıntılı görevler, çözümler, kanıtlar ve metinler: [LEVELS.md](LEVELS.md). Kurallar ve çakışma tablosu: [SPEC.md](SPEC.md).'
          + (f' **Deneme: eksik {", ".join(missing)}.**' if missing else ''), '']
    for lv in levels:
        ex = pats_of(lv)
        sh += [f'## L{lv["level"]} · {lv["title"]}',
               f'_{lv["theme"]} · {", ".join(lv["codes"]) or "kaynak/hak bekliyor"}' + (f' · kalıp: {", ".join(ex)}' if ex else '') + '_', '']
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
