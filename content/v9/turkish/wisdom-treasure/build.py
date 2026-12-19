"""part-A/B/C.json → tasks.json + LEVELS.md (tam) + LEVEL_LISTESI.md (kısa) + 15 MEB yuvası.

Kullanım: python build.py            (üç bölüm de olmalı)
         python build.py --allow-missing   (deneme: eksik bölümü atlar, çıktıya "eksik" yazar)
         python build.py --dir KLASÖR      (bölümleri ve çıktıları başka klasörde okur/yazar; depo dışı deneme için)
"""
import json
import sys
from pathlib import Path

HERE = Path(__file__).parent
TITLES = {
    1: 'Anahtar Sandığı: Durumun İletisine Uyan Atasözü', 2: 'Paslı Anahtarlar: Yanlış Anlamda Kullanılan Atasözü',
    3: 'Yerinde Söz: Dinleyene ve Duruma Uygun Kullanım', 4: 'VAKA 1 — Çarşı Günü Danışmaları',
    5: 'Selam Kapısı: Konuşmayı Başlatma ve Bitirme', 6: 'Söz Yumağı: Söz Sırası Alma ve Verme',
    7: 'Plan Boncuğu: Çıkış Noktasından Kısa Plan', 8: 'Söz Halkası: Atasözlü Doğaçlama',
    9: 'VAKA 2 — Dilbahçe Söz Şenliği', 10: 'Merak Kulübü: Atasözüyle İma Et, Gerekirse Açıkça Söyle',
    11: 'Onarım Atölyesi: Ezber ile Fıstık’ın Anahtarları', 12: 'Bağımsız Akademik Sınav', 13: 'MEB Değerlendirme Yuvaları',
}
THEME = {1: '1 Dilimizin Zenginliği', 2: '4 İletişim ve Sosyal İlişkiler', 3: '6 Lider Ruhlar', 4: '1/2/4/6 (karma)',
         5: '2 Bağımsızlık Yolu', 6: '2 Bağımsızlık Yolu', 7: '1 Dilimizin Zenginliği', 8: '1 Dilimizin Zenginliği',
         9: '1 Dilimizin Zenginliği', 10: '5 Bilim ve Teknoloji', 11: 'tekrar (koda göre)', 12: 'sınav', 13: 'değerlendirme'}
REL_TR = {'buyuk': 'büyük', 'akran': 'akran', 'kucuk': 'küçük', 'grup': 'grup'}
NEED_TR = {'acik': 'açıkça söyle', 'ima': 'atasözüyle ima et', 'ikisi': 'atasözü + açık ekleme'}
SRC = 'https://tymm.meb.gov.tr/assets/pdf/ortaokul-turkce-dersi_20260902_111157_977.pdf'
PHASE_TR = {'model': 'Model (Nurhan Hanım gösterir)', 'guided': 'Rehberli', 'guided_faded': 'Azalan yardım',
            'diagnostic': 'Hatalı anahtar', 'independent': 'Bağımsız', 'transfer': 'Transfer', 'case': 'Vaka',
            'repair': 'Onarım', 'exam': 'Sınav', 'meb_slot': 'MEB yuvası'}
FIRST_SLOT, N_SLOTS, N_LEVELS = 77, 15, 13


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


def trap_text(tr):
    for k in ('proverb', 'speech', 'open', 'close'):
        if k in tr:
            return {'proverb': 'anahtar', 'speech': 'konuşma', 'open': 'açılış', 'close': 'kapanış'}[k] + f': “{tr[k]}”'
    if 'take' in tr:
        return f'söz {tr["take"] + 1}. satırın ortasında alınır'
    if 'give' in tr:
        return 'söz verilmez' if tr['give'] is None else f'söz {tr["give"].get("to")}’ye verilir'
    if 'plan' in tr:
        return 'plan: ' + ' | '.join(map(str, tr['plan']))
    if 'mode' in tr:
        return f'ileti yolu “{NEED_TR.get(tr["mode"], tr["mode"])}” sanılır'
    return '?'


def render_vault(v, ind):
    L = [f'{ind}- 🗝 **Hazine kapısı:**']
    s = v.get('situation') or {}
    L.append(f'{ind}  - durum: {s.get("audience")} ({REL_TR.get(s.get("relation"), s.get("relation"))})'
             + (f', hitap “{s["hitap"]}”' if s.get('hitap') else '') + f' · {s.get("setting")} · amaç: {s.get("purpose")}')
    L.append(f'{ind}  - ileti: “{s.get("message")}” · korunacak: ' + ' | '.join(s.get('keep') or []))
    if s.get('start'):
        L.append(f'{ind}  - çıkış noktası ({s["start"].get("kind")}): {s["start"].get("text")}')
    if s.get('need'):
        L.append(f'{ind}  - ileti yolu: **{NEED_TR.get(s["need"], s["need"])}** _({s.get("why")})_')
    if v.get('proverb'):
        L.append(f'{ind}  - anahtar: **{v["proverb"].get("text")}** — kart: {v["proverb"].get("meaning")}')
    if v.get('rusty'):
        r = v['rusty']
        L.append(f'{ind}  - paslı anahtar (cümle {r.get("sentence")}): “{r.get("said")}” → doğrusu “{r.get("fix")}”')
    if v.get('plan'):
        L.append(f'{ind}  - plan boncukları: ' + ' · '.join(v['plan']))
    if v.get('turns'):
        tu = v['turns']
        for k, ln in enumerate(tu.get('lines', [])):
            L.append(f'{ind}  - {k + 1}. {ln.get("who")}: {ln.get("text")}' + (' ⟲' if ln.get('yields') else ''))
        L.append(f'{ind}  - söz alınır: {tu.get("take", 0) + 1}. satırdan sonra'
                 + (f' · söz verilir: {tu["give"].get("to")} — “{tu["give"].get("text")}”' if tu.get('give') else ''))
    sp = v.get('speech') or {}
    if sp:
        L.append(f'{ind}  - örnek konuşma: “{sp.get("text")}”' + (f' (bağlama: “{sp["link"]}”)' if sp.get('link') else ''))
    if v.get('starters'):
        L.append(f'{ind}  - başlangıçlar: ' + ' | '.join(v['starters']))
    L.append(f'{ind}  - Kapıda: {v.get("play", "")}')
    for tr in v.get('traps') or []:
        L.append(f'{ind}  - ✘ {trap_text(tr)} — `{tr["error"]}`: {tr["why"]}')
    return L


def render_interaction(it, ind='  '):
    L = []
    ty = it['type']
    txt = lambda lst: {x['id']: x['text'] for x in lst}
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
    if it.get('vault'):
        L += render_vault(it['vault'], ind)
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
                  'mode': 'assessment', 'source': 'meb_pending', 'status': 'pending_source_rights',
                  'note': 'Resmî soru, kaynak ve kullanım hakkı doğrulanınca eklenir; özgün soru buraya konmaz.'})
    levels = []
    for L in range(1, N_LEVELS + 1):
        ts = [t for t in T if t['level'] == L]
        codes = sorted({c for t in ts for c in t.get('outcomes', [])})
        levels.append({'level': L, 'title': TITLES[L], 'theme': THEME[L], 'codes': codes, 'taskIds': [t['id'] for t in ts]})
    out = {
        'gameId': 'G06-03-05', 'title': 'Bilgelik Hazinesi', 'version': 1, 'subject': 'Türkçe', 'grade': 6, 'schoolYear': '2026-2027',
        'taskCount': len(T), 'originalTaskCount': sum(1 for t in T if t.get('source') == 'original'), 'levelCount': len(levels),
        'curriculumSource': SRC,
        'curriculumSha256': 'f9c44b1059a0d5a7a5aa4e0de3dce6821fce3d873c256ca86219e2347f07497a',
        'scope': {'core': ['T.K.6.20', 'T.K.6.1', 'T.K.6.7'],
                  'secondaryLimited': {'T.K.6.21': 'yalnız atasözü örtük ileti unsuru olarak; yalnız 5. tema (s. 115); L10'},
                  'notUsed': {'T.O.6.20': 'defterde ikincil; 6. sınıf notu gerçek/mecaz/terim (s. 42), atasözü 5. sınıf odağı; G06-03-02'},
                  'enrichment': 'görsellerden bilinmeyen deyim/atasözü anlamı tahmin oyunu (1. tema zenginleştirme, s. 94); '
                                'öğrencinin söz dosyası (s. 8 madde 8) — zorunlu kapsam dışı',
                  'excluded': 'atasözü-anlam eşleştirme/ezber ve "anlamı nedir" (5. sınıf T.O.5.20, s. 42); deyim kullanımı (G06-03-04); '
                              'konuşmada sözcüğün yanlış anlamda kullanılması (varsayılan kapsam dışı, SPEC §8.2); yaratıcı/hazırlıklı '
                              'konuşma, sunum, tartışma, soru türleri, ses ve beden dili (G06-03-20/08/11/19/18); yazma'},
        'notes': 'Bütün metinler, Sandık anlam kartları ve görevler özgündür; kişiler ve kurumlar kurmacadır. Atasözü anlamları '
                 'öğretmen onayı bekliyor. Sözlü ürünler yalnız cihazda kalır; otomatik puan ya da ses tanıma yok, yetişkin onaylar. '
                 'L13 MEB yuvaları kaynak ve hak doğrulanana dek boştur. Ayrıntı: SPEC.md.'
                 + (f' DENEME ÇIKTISI — eksik bölüm: {", ".join(missing)}.' if missing else ''),
        'levels': levels, 'materials': Mt, 'tasks': T,
    }
    (base / 'tasks.json').write_text(json.dumps(out, ensure_ascii=False, indent=1) + '\n', encoding='utf-8')

    mmap = {m['id']: m for m in Mt}
    md = ['# Bilgelik Hazinesi (G06-03-05) — Level listesi', '',
          '6. sınıf Türkçe: konuşmasında atasözünü bağlama uygun ve doğru anlamda kullanma (T.K.6.20), konuşmayı başlatma-'
          'sürdürme-bitirme kalıpları ve söz sırası (T.K.6.1), çıkış noktasından kısa planla hazırlıksız konuşma (T.K.6.7); '
          'sınırlı ikincil: atasözüyle ima etme ve gerektiğinde açık söyleme (T.K.6.21, 5. tema). '
          f'Kaynak: [MEB Ortaokul Türkçe Öğretim Programı]({SRC}). '
          f'{len(levels)} seviye, {out["taskCount"]} görev ({out["originalTaskCount"]} özgün + {N_SLOTS} MEB yuvası), {len(Mt)} özgün metin. '
          'Kurallar, çakışma tablosu ve biçim: [SPEC.md](SPEC.md).' + (f' **Deneme: eksik {", ".join(missing)}.**' if missing else ''), '',
          '| L | Seviye | Tema | Kodlar | Görev |', '|---:|---|---|---|---:|']
    for lv in levels:
        md.append(f'| {lv["level"]} | {lv["title"]} | {lv["theme"]} | {", ".join(lv["codes"]) or "—"} | {len(lv["taskIds"])} |')
    for lv in levels:
        md += ['', f'## {lv["level"]} · {lv["title"]}', '', f'Tema: {lv["theme"]} · Kodlar: {", ".join(lv["codes"]) or "kaynak/hak bekliyor"}', '']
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
                   f'- **Hazine kapısı:** {t.get("vaultCue", "")}',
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
               f'_Yazar/kaynak: {m.get("author", "")} · tema {m.get("theme", "—")} · konu: {m.get("topic", "")} · nesne: {m.get("subject", "")}'
               + f' · {"kurmaca" if m.get("fiction") else "gerçek bilgi"}' + '_', '', f'0. **{m["title"]}** (başlık)']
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
    sh = ['# Bilgelik Hazinesi — Level listesi (kısa)', '',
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
