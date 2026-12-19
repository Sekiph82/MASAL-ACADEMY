"""part-A/B/C.json → tasks.json + LEVELS.md (tam) + LEVEL_LISTESI.md (kısa) + 15 MEB yuvası.

Kullanım: python build.py            (üç bölüm de olmalı)
         python build.py --allow-missing   (deneme: eksik bölümü atlar, çıktıya "eksik" yazar)
"""
import json
import sys
from pathlib import Path

HERE = Path(__file__).parent
TITLES = {
    1: 'Eşkâl Bürosu: Tanık Aynı Cümlede', 2: 'Önce ve Sonra: Komşu Cümleyi Yeniden Oku',
    3: 'Arşiv Kapısı: Tahmini Doğrula, Gerekirse Düzelt', 4: 'VAKA 1 — Hattatın Kayıp Defteri',
    5: 'Ters Tanık ve Ön Bilgi: Eski Mektupların Sözcükleri', 6: 'Bağlam Yetmezse: Geçici Tahmin',
    7: 'VAKA 2 — Uzak Diyar Gezi Defteri', 8: 'Sözlükte Yoksa: Başvuru Kartı, Güvenli Sayfa, Yetişkine Danış',
    9: 'Bilim Postası: Bilinmeyen mi, Tanıdık mı?', 10: 'Yabancı Sözcük, Türkçe Karşılık',
    11: 'VAKA 3 — Bilim Şenliği Bülteni', 12: 'Bir Metin, Üç Bilinmeyen: Çözülen Sözcük Tanık Olur',
    13: 'VAKA 4 — Gönüllüler Kampının Lideri', 14: 'Onarım Atölyesi: Atak ile Ezber’in Dosyaları',
    15: 'Bağımsız Akademik Sınav', 16: 'MEB Değerlendirme Yuvaları',
}
THEME = {**{l: '1 Dilimizin Zenginliği' for l in range(1, 5)}, 5: '2 Bağımsızlık Yolu', 6: '3 Farklı Dünyalar',
         7: '3 Farklı Dünyalar (+2)', 8: '4 İletişim ve Sosyal İlişkiler', 9: '5 Bilim ve Teknoloji', 10: '5 Bilim ve Teknoloji',
         11: '5 Bilim ve Teknoloji (+4)', 12: '6 Lider Ruhlar', 13: '6 Lider Ruhlar', 14: 'tekrar', 15: 'sınav', 16: 'değerlendirme'}
KIND_TR = {'tanim': 'Tanım', 'aciklama': 'Açıklama', 'ornek': 'Örnek', 'durum': 'Durum', 'ters': 'Ters'}
FEAT_TR = {'tur': 'Ne?', 'islev': 'Ne işe yarar / ne yapar?', 'ozellik': 'Nasıl bir şey?', 'yer': 'Nerede / kimde?'}
SRC_TR = {'sozluk': 'Sözlük Arşivi', 'basvuru': 'başvuru kartı', 'ag': 'güvenli sayfa', 'yetiskin': 'Hacer Hanım’a danışma'}
VERDICT_TR = {'dogrulandi': 'DOĞRULANDI', 'kismen': 'KISMEN', 'yanlis': 'YANLIŞ'}
SRC = 'https://tymm.meb.gov.tr/assets/pdf/ortaokul-turkce-dersi_20260902_111157_977.pdf'
PHASE_TR = {'model': 'Model (Selvi gösterir)', 'guided': 'Rehberli', 'guided_faded': 'Azalan yardım', 'diagnostic': 'Hata atölyesi',
            'independent': 'Bağımsız', 'transfer': 'Transfer', 'case': 'Vaka', 'repair': 'Onarım', 'exam': 'Sınav', 'meb_slot': 'MEB yuvası'}
FIRST_SLOT, N_SLOTS, N_LEVELS = 91, 15, 16


def error_codes(x, out=None):
    """Etkileşimdeki bütün hata kodları (iç içe adımlar, eşkâl tuzakları dahil), sırayla."""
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
    return ('Kaynak / ' if n >= 100 else '') + ('başlık' if n % 100 == 0 else f'cümle {n % 100}')


def word_text(w):
    tg = w['target']
    head = f'{sent_label(tg["sentence"])}: “{tg["text"]}”'
    if w.get('unknown') is False:
        return head + f' → tanıdık sözcük, {w.get("send", "İki Anlamlı Dünya")}’ya iade (anlam türü burada sorulmaz)'
    bits = [f'pencere {w.get("window")}']
    if w.get('witnesses'):
        bits.append('tanıklar: ' + '; '.join(f'[{k}] {KIND_TR.get(c["kind"], c["kind"])} “{c["text"]}” ({sent_label(c["sentence"])})'
                                             for k, c in enumerate(w['witnesses'])))
    if w.get('prior'):
        bits.append(f'ön bilgi: “{w["prior"]["text"]}” ↔ tanık [{w["prior"]["witness"]}]')
    if w.get('features'):
        bits.append('eşkâl: ' + '; '.join(f'{FEAT_TR.get(k, k)} {v["value"]} ← [{v["witness"]}]' for k, v in w['features'].items()))
    bits.append(f'tahmin: “{w.get("guess", "")}”' + (' (geçici)' if w.get('certainty') == 'gecici' else ''))
    ck = w.get('check') or {}
    if ck:
        bits.append(f'kontrol: {SRC_TR.get(ck.get("source"), ck.get("source"))} {ck.get("material")} anlam {ck.get("sense")} → '
                    f'{VERDICT_TR.get(ck.get("verdict"), ck.get("verdict"))}')
    bits.append(f'yargı: “{w.get("final", "")}”')
    if w.get('counterpart'):
        bits.append(f'Türkçesi: “{w["counterpart"]}”')
    return head + ' · ' + ' · '.join(bits)


def trap_text(tr, words):
    if 'target' in tr:
        return f'yanlış hedef “{tr["target"]["text"]}” ({sent_label(tr["target"]["sentence"])})'
    w = words[tr['word']] if isinstance(tr.get('word'), int) and tr['word'] < len(words) else {}
    pre = f'“{(w.get("target") or {}).get("text", "?")}”: '
    if 'witness' in tr:
        return pre + f'tanık “{tr["witness"]["text"]}” seçilir'
    if 'kind' in tr:
        return pre + f'tanık [{tr["kind"]["witness"]}] {KIND_TR.get(tr["kind"]["value"], tr["kind"]["value"])} diye adlandırılır'
    if 'feature' in tr:
        return pre + f'{FEAT_TR.get(tr["feature"]["name"], tr["feature"]["name"])} = {tr["feature"]["value"]}'
    if 'guess' in tr:
        return pre + f'tahmin “{tr["guess"]}”'
    if 'sense' in tr:
        return pre + f'{tr["sense"]}. anlam seçilir'
    if 'verdict' in tr:
        return pre + f'karar {VERDICT_TR.get(tr["verdict"], tr["verdict"])}'
    if 'source' in tr:
        return pre + f'kaynak {SRC_TR.get(tr["source"], tr["source"])}'
    if 'window' in tr:
        return pre + f'pencere {tr["window"]}'
    if 'certainty' in tr:
        return pre + ('kesin iddia' if tr['certainty'] == 'guclu' else 'geçici sayılır')
    if 'unknown' in tr:
        return pre + ('bilinmeyen sözcük sayılır' if tr['unknown'] else 'tanıdık sayılıp iade edilir')
    if 'counterpart' in tr:
        return pre + f'Türkçesi “{tr["counterpart"]}”'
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
    sk = it.get('sketch')
    if sk:
        words = sk.get('words', [])
        L.append(f'{ind}- 🕵 **Eşkâl Panosu**:')
        for w in words:
            L.append(f'{ind}  - {word_text(w)}')
        L.append(f'{ind}  - Kararlar bitince: {sk["play"]}')
        for tr in sk.get('traps', []):
            L.append(f'{ind}  - ✘ {trap_text(tr, words)} — `{tr["error"]}`: {tr["why"]}')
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
        kinds = sorted({k for t in ts for k in t.get('clueKinds', [])}, key=list(KIND_TR).index)
        levels.append({'level': L, 'title': TITLES[L], 'theme': THEME[L], 'codes': codes, 'clueKinds': kinds,
                       'taskIds': [t['id'] for t in ts]})
    out = {
        'gameId': 'G06-03-01', 'title': 'Kelime Dedektifi', 'version': 1, 'subject': 'Türkçe', 'grade': 6, 'schoolYear': '2026-2027',
        'taskCount': len(T), 'originalTaskCount': sum(1 for t in T if t.get('source') == 'original'), 'levelCount': len(levels),
        'curriculumSource': SRC,
        'curriculumSha256': 'f9c44b1059a0d5a7a5aa4e0de3dce6821fce3d873c256ca86219e2347f07497a',
        'ownerDecision': '2026-12-18: ayrı oyun; daha az ama derin görev (60–90 özgün)',
        'scope': {'core': ['T.O.6.5'],
                  'secondaryLimited': {'T.O.6.20': 'yalnız b, L10/L11/L14: yabancı kökenli yaygınlaşmamış sözcüğün Türkçesini kaynaktan belirleme (G06-03-02 birincil)'},
                  'clueKinds': list(KIND_TR), 'sources': list(SRC_TR),
                  'excluded': 'gerçek/mecaz/terim ve çok anlamlılık (G06-03-02); eş/yakın/zıt, eş sesli, deyim, atasözü, kalıp söz, '
                              'ikileme, pekiştirme (5. sınıf / 03-05); kök-ek ve kelime türetme (DYS, G06-03-16); '
                              'materyal seçimi analizi T.O.6.1 ve içerik tahmini T.O.6.4 (G06-03-10); '
                              'Türkçe karşılık oluşturma/yazıda kullanma (zenginleştirme / G06-03-03); dinleme ikizi T.D.6.4 (G06-03-19)'},
        'notes': 'Bütün metinler, oyun içi sözlük maddeleri, başvuru kartları, güvenli sayfalar, danışma notları ve görevler özgündür; '
                 'sözcük ve anlamlar sözlükte denetlenmiş, tanım kopyalanmamıştır. Yazılı ürünler yalnız cihazda kalır; otomatik puan yok. '
                 'L16 MEB yuvaları kaynak ve hak doğrulanana dek boştur. Ayrıntı: SPEC.md.'
                 + (f' DENEME ÇIKTISI — eksik bölüm: {", ".join(missing)}.' if missing else ''),
        'levels': levels, 'materials': Mt, 'tasks': T,
    }
    (HERE / 'tasks.json').write_text(json.dumps(out, ensure_ascii=False, indent=1) + '\n', encoding='utf-8')

    mmap = {m['id']: m for m in Mt}
    kinds_of = lambda lv: [KIND_TR[k] for k in lv['clueKinds']]
    md = ['# Kelime Dedektifi (G06-03-01) — Level listesi', '',
          f'6. sınıf Türkçe: metinde geçen anlamını bilmediği söz varlığı unsurlarının anlamını bağlamdan tahmin etme, '
          f'tahmini kaynaktan kontrol edip yargıya ulaşma (T.O.6.5 a-b-c); sınırlı: yabancı kökenli sözcüğün Türkçesini belirleme (T.O.6.20.b). '
          f'Kaynak: [MEB Ortaokul Türkçe Öğretim Programı]({SRC}). '
          f'{len(levels)} seviye, {out["taskCount"]} görev ({out["originalTaskCount"]} özgün + {N_SLOTS} MEB yuvası), {len(Mt)} özgün metin. '
          'Kurallar, çakışma tablosu ve biçim: [SPEC.md](SPEC.md).' + (f' **Deneme: eksik {", ".join(missing)}.**' if missing else ''), '',
          '| L | Seviye | Tema | Kodlar | Tanık türleri | Görev |', '|---:|---|---|---|---|---:|']
    for lv in levels:
        md.append(f'| {lv["level"]} | {lv["title"]} | {lv["theme"]} | {", ".join(lv["codes"]) or "—"} | {", ".join(kinds_of(lv)) or "—"} | {len(lv["taskIds"])} |')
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
                   + (f' + kaynak {", ".join(f"{x} ({mmap.get(x, {}).get("kind", "?")})" for x in m2)}' if m2 else ''),
                   f'- **Görev:** {t["question"]}',
                   f'- **Araç:** {t["mechanic"]} · **Adımlar:** {" → ".join(t.get("steps", []))}',
                   f'- **Eşkâl:** {t.get("sketchCue", "")}',
                   f'- **Çözüm:** {t["solution"]}']
            if t.get('clueKinds'):
                md.append(f'- **Tanık türü:** {", ".join(KIND_TR.get(x, x) for x in t["clueKinds"])}')
            if t.get('evidence'):
                e = t['evidence']
                md.append(f'- **Kanıt:** cümle {e.get("sentences")} (0 = başlık; 100+ = kaynak) — “{e.get("quote", "")}”')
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
        en = m.get('entry') or {}
        md += [f'### {m["id"]} · {m["kind"]} ({m.get("mode", "")}) · {m["title"]}', '',
               f'_Yazar/kaynak: {m.get("author", "")} · tema {m.get("theme", "—")} · {"kurmaca" if m.get("fiction") else "gerçek bilgi"}'
               + (f' · madde başı: {en["word"]}' if en.get('word') else '') + (f' · Türkçesi: {en["counterpart"]}' if en.get('counterpart') else '') + '_', '',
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
    sh = ['# Kelime Dedektifi — Level listesi (kısa)', '',
          f'{len(levels)} seviye · {out["taskCount"]} görev ({out["originalTaskCount"]} özgün + {N_SLOTS} MEB yuvası) · {len(Mt)} özgün metin. '
          'Ayrıntılı görevler, çözümler, kanıtlar ve metinler: [LEVELS.md](LEVELS.md). Kurallar ve çakışma tablosu: [SPEC.md](SPEC.md).'
          + (f' **Deneme: eksik {", ".join(missing)}.**' if missing else ''), '']
    for lv in levels:
        ex = kinds_of(lv)
        sh += [f'## L{lv["level"]} · {lv["title"]}',
               f'_{lv["theme"]} · {", ".join(lv["codes"]) or "kaynak/hak bekliyor"}' + (f' · tanık: {", ".join(ex)}' if ex else '') + '_', '']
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
