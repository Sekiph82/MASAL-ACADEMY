"""part-A/B/C.json → tasks.json + LEVELS.md (tam) + LEVEL_LISTESI.md (kısa) + 15 MEB yuvası.

Kullanım: python build.py   (önce validate.py üç bölümle 0 hata vermeli; build yeniden denetler)
"""
import json
import sys
from pathlib import Path

HERE = Path(__file__).parent
sys.path.insert(0, str(HERE))
import validate as V  # noqa: E402

gameId = 'G06-01-01'
TITLES = {
    1: 'Palet Presi: Çarpan Çifti Bir Dikdörtgendir', 2: 'Kalan Bandı: Çarpan = Kalansız Bölen', 3: 'Çarpan Defteri: Hiçbirini Kaçırma',
    4: 'Ters Sipariş: Eksik Çarpanı Bul', 5: 'VAKA 1 — Açılış Haftası', 6: 'Varsayım Panosu: Her Zaman mı, Bazen mi?',
    7: 'Karşı Örnek Tezgâhı', 8: 'Önerme Plakası: Sözle ve Sembolle', 9: 'Kat Köprüsü: Çarpan ile Kat Aynı İlişkinin İki Yüzü',
    10: 'Çevre Tezgâhı: En Kısa ve En Uzun Çit', 11: 'Sipariş Planlayıcı: Koşullu Siparişler', 12: 'Tek Kalan Raf: Kaç Çarpan Var?',
    13: 'Yöntem Masası: Bu Doğrulama Başka Yerde İşe Yarar mı?', 14: 'VAKA 2 — Büyük Fabrika Fuarı',
    15: 'Onarım Atölyesi: Pırıl ile Tork\'un Arızaları', 16: 'Bağımsız Akademik Sınav', 17: 'MEB Değerlendirme Yuvaları',
}
KIND_TR = {'tam': 'tam seviye', 'birlesik': 'birleşik', 'vaka': 'vaka', 'onarim': 'onarım', 'sinav': 'sınav', 'yuva': 'yuva'}
PHASE_TR = {'model': 'Model (Usta Nehir gösterir)', 'guided': 'Rehberli', 'guided_faded': 'Azalan yardım', 'diagnostic': 'Arıza Masası',
            'independent': 'Bağımsız', 'transfer': 'Transfer', 'case': 'Vaka', 'repair': 'Onarım', 'exam': 'Sınav', 'meb_slot': 'MEB yuvası'}
MECH_TR = {'palet_presi': 'Palet Presi', 'kalan_bandi': 'Kalan Bandı', 'carpan_defteri': 'Çarpan Defteri', 'ters_siparis': 'Ters Sipariş',
           'varsayim_panosu': 'Varsayım Panosu', 'karsi_ornek': 'Karşı Örnek Tezgâhı', 'onerme_plakasi': 'Önerme Plakası',
           'kat_koprusu': 'Kat Köprüsü', 'cevre_tezgahi': 'Çevre Tezgâhı', 'siparis_planlayici': 'Sipariş Planlayıcı',
           'tek_raf': 'Tek Kalan Raf', 'yontem_masasi': 'Yöntem Masası', 'ariza_masasi': 'Arıza Masası', 'sinav_sayfasi': 'Sınav Sayfası'}
SRC = 'https://tymm.meb.gov.tr/assets/pdf/ortaokul-matematik-dersi_20260902_111111_630.pdf'
SHA = '75f52f93672c8991eabe102adb37ab4d16de63f35fe8488fc29cdedae9155734'
FIRST_SLOT, N_SLOTS, SLOT_LEVEL = 101, 15, 17


def short(s, n=170):
    s = ' '.join(str(s).split())
    return s if len(s) <= n else s[:n - 1].rstrip() + '…'


def comps(t):
    return ', '.join(c.rsplit('.', 1)[1] for c in t['components'])


def node_md(node, depth=0):
    pad = '  ' * depth
    t = node['type']
    lab = f'**{node["label"]}** · ' if node.get('label') else ''
    role = ' _(gerekçe)_' if node.get('role') == 'gerekce' else ''
    out = []
    if t == 'adimli':
        for s in node['steps']:
            out += node_md(s, depth)
        return out
    head = f'{pad}- {lab}`{t}`{role}'
    if t in ('secim', 'coklu_secim'):
        out.append(head)
        for o in node['options']:
            mark = '✔' if o.get('correct') else f'✘ `{o.get("error")}`'
            out.append(f'{pad}  - {o["id"]}) {o["text"]} — {mark}')
    elif t == 'palet':
        out.append(f'{head}: n = {node["n"]}, mod {node["mode"]} → {node["answer"]}')
    elif t == 'kalan':
        out.append(f'{head}: n = {node["n"]}, denenen {node["tries"]} → kalansız {node["answer"]}')
    elif t == 'liste':
        out.append(f'{head}: {node["n"]} → {node["answer"]}')
    elif t == 'sayi':
        traps = '; '.join(f'{x["value"]} `{x["error"]}`' for x in node.get('traps', []))
        out.append(f'{head}: cevap **{node["answer"]}** (`{node["expr"]}`)' + (f' · tuzak: {traps}' if traps else ''))
    elif t == 'siniflama':
        bins = {b['id']: b['label'] for b in node['bins']}
        out.append(f'{head}: ' + '; '.join(f'{it["text"]} → {bins[it["bin"]]}' for it in node['items']))
    elif t == 'eslestirme':
        out.append(f'{head}: ' + '; '.join(f'{node["left"][i]["text"]} ↔ {node["right"][j]["text"]}' for i, j in node['answer']))
    elif t == 'varsayim':
        pk = node.get('pick')
        extra = f' · {"karşı örnek" if pk["want"] == "counter" else "destek"} {pk["from"]} → {pk["answer"]}' if pk else ''
        out.append(f'{head}: “{V.CLAIMS[node["claim"]][0]}” → **{node["verdict"].replace("_", " ")}**{extra}')
    elif t == 'onerme':
        dec = '; '.join(f'“{d["text"]}” `{d["error"]}`' for d in node.get('decoys', []))
        out.append(f'{head}: “{node["sentence"]}” · tuzak çipler: {dec}')
    elif t == 'cevre':
        out.append(f'{head}: alan {node["n"]}, {"en kısa" if node["ask"] == "min" else "en uzun"} → {node["answer"]["pair"][0]} × {node["answer"]["pair"][1]}, çevre {node["answer"]["perimeter"]}')
    elif t == 'plan':
        out.append(f'{head}: {node["n"]}, koşul `{node["when"]}` → {node["answer"]}')
    elif t == 'sayim':
        out.append(f'{head}: {node["n"]} → {node["answer"]} çarpan')
    elif t == 'tanilama':
        out.append(f'{head}: hatalı **{node["wrong"]}** `{node["error"]}`')
        for s in node['solutions']:
            out.append(f'{pad}  - {s["by"]}: {s["work"]}')
    elif t == 'siralama':
        out.append(f'{head}: ' + ' → '.join(node['items'][i] for i in node['answer']))
    elif t == 'yazma':
        out.append(f'{head}: {node["prompt"]} _(örnek: {node["example"]})_')
    else:
        out.append(head)
    return out


def main():
    paths = [HERE / f'part-{p}.json' for p in 'ABC']
    missing = [p.name for p in paths if not p.exists()]
    if missing:
        sys.exit(f'eksik bölüm: {missing}')
    r, _ = V.validate([str(p) for p in paths])
    if r.errors or r.warnings:
        for m in r.errors + r.warnings:
            print(m)
        sys.exit('validate temiz değil; build durdu')
    tasks = []
    for p in paths:
        tasks += json.loads(p.read_text(encoding='utf-8'))['tasks']
    tasks.sort(key=lambda t: t['id'])
    for i in range(N_SLOTS):
        tasks.append({'id': f'{FIRST_SLOT + i:03d}', 'level': SLOT_LEVEL, 'phase': 'meb_slot', 'outcomes': [], 'components': [],
                      'skill': 'İzinli ve doğrulanmış MEB değerlendirme sorusu (MAT.6.1.1, çarpanlar)', 'question': None,
                      'solution': None, 'mode': 'assessment', 'source': 'meb_pending', 'status': 'pending_source_rights',
                      'note': 'Resmî soru, kaynak ve kullanım hakkı doğrulanınca eklenir; özgün soru buraya konmaz.'})
    levels = []
    for lvl in range(1, SLOT_LEVEL + 1):
        kind = V.LEVELS[lvl][0] if lvl in V.LEVELS else 'yuva'
        ids = [t['id'] for t in tasks if t['level'] == lvl]
        levels.append({'level': lvl, 'title': TITLES[lvl], 'kind': kind, 'codes': ['MAT.6.1.1'] if lvl in V.LEVELS else [],
                       'components': sorted({c for t in tasks if t['level'] == lvl for c in t['components']}),
                       'errorCodes': sorted({c for t in tasks if t['level'] == lvl for c in V.codes_in(t.get('interaction') or {})}),
                       'taskIds': ids})
    original = [t for t in tasks if t['phase'] != 'meb_slot']
    out = {
        'gameId': gameId, 'title': 'Faktör Fabrikası', 'version': 1, 'subject': 'Matematik', 'grade': 6, 'schoolYear': '2026-2027',
        'taskCount': len(tasks), 'originalTaskCount': len(original), 'levelCount': len(levels),
        'curriculumSource': SRC, 'curriculumSha256': SHA,
        'scope': {'core': ['MAT.6.1.1'], 'coreNote': 'çarpan yönü (bileşen a–f); kat yönü G06-01-02, yalnız ilişki (L9)',
                  'excluded': 'MAT.6.1.2 bölünebilme ölçütleri (G06-01-03); MAT.6.1.3 asal, asal çarpan, çarpan ağacı (G06-01-04); '
                              'MAT.6.1.4 ortak bölen/kat (G06-01-05/06); katları listeleme (G06-01-02); kesir sadeleştirme (G06-01-07/08); '
                              'üslü gösterim, "kare sayı" terimi'},
        'errorToLevel': V.ERRORS,
        'claims': {k: {'text': v[0], 'verdict': V.verdict(k)} for k, v in V.CLAIMS.items()},
        'notes': 'Bütün görevler özgündür; cevaplar validate.py ile hesaplanıp denetlendi. Yazılı ürünler yalnız cihazda kalır; '
                 'otomatik puan yok, yetişkin onaylar. L17 MEB yuvaları kaynak ve hak doğrulanana dek boştur. Ayrıntı: SPEC.md. '
                 'Plan yazılmış içeriktir; öğretmen incelemesi ve öğrenci denemesi yapılmadı.',
        'levels': levels, 'tasks': tasks,
    }
    (HERE / 'tasks.json').write_text(json.dumps(out, ensure_ascii=False, indent=1) + '\n', encoding='utf-8')

    # LEVELS.md (tam)
    L = [f'# Faktör Fabrikası (G06-01-01) — seviyeler ve görevler (tam)', '',
         f'{len(levels)} seviye · {len(tasks)} görev ({len(original)} özgün + {N_SLOTS} MEB yuvası). Kaynak: [MAT.6.1.1]({SRC}) s. 67–69 '
         f'(sha256 `{SHA[:12]}…`). Şartname: [SPEC.md](SPEC.md). Kısa liste: [LEVEL_LISTESI.md](LEVEL_LISTESI.md). '
         'Cevaplar `validate.py` ile hesaplandı. Öğretmen/öğrenci doğrulaması yok.', '']
    for lv in levels:
        L += [f'## L{lv["level"]} · {lv["title"]}', '',
              f'_{KIND_TR[lv["kind"]]} · bileşenler: {", ".join(c.rsplit(".", 1)[1] for c in lv["components"]) or "—"} · '
              f'hata kodları: {", ".join(lv["errorCodes"]) or "—"}_', '']
        for t in [t for t in tasks if t['level'] == lv['level']]:
            if t['phase'] == 'meb_slot':
                L.append(f'- **{t["id"]}** MEB yuvası — kaynak ve kullanım hakkı bekleniyor (boş).')
                continue
            L += [f'### {t["id"]} · {PHASE_TR[t["phase"]]} · {MECH_TR[t["mechanic"]]} · {t["context"]}', '',
                  f'- Beceri: {t["skill"]} (bileşen {comps(t)})',
                  f'- Soru: {t["question"]}']
            if t.get('factoryCue'):
                L.append(f'- Fabrikada: {t["factoryCue"]}')
            L.append('- Adımlar: ' + ' → '.join(t['steps']))
            L.append('- Etkileşim (cevap anahtarı):')
            L += ['  ' + x for x in node_md(t['interaction'])]
            L.append(f'- Çözüm: {t["solution"]}')
            if t['rubric']:
                L.append('- Rubrik: ' + ' · '.join(t['rubric']))
            if t['hints']:
                L.append('- İpuçları: ' + ' / '.join(t['hints']))
            for c, fb in t['feedback'].items():
                L.append(f'- `{c}` → L{t["repair"][c]}: {fb}')
            L.append(f'- Yardım: {t["help"]}')
            L.append('')
        L.append('')
    (HERE / 'LEVELS.md').write_text('\n'.join(L) + '\n', encoding='utf-8')

    # LEVEL_LISTESI.md (kısa, sahip için)
    S = ['# Faktör Fabrikası — Level listesi (kısa)', '',
         f'{len(levels)} seviye · {len(tasks)} görev ({len(original)} özgün + {N_SLOTS} MEB yuvası) · kazanım **MAT.6.1.1** (çarpan yönü, bileşen a–f; '
         '2026-2027 TYMM programı s. 67–69). Ayrıntılı görevler, cevap anahtarları ve geri bildirimler: [LEVELS.md](LEVELS.md). '
         'Kurallar, kapsam ve çakışma tablosu: [SPEC.md](SPEC.md). Bütün cevaplar kodla hesaplandı (`validate.py`); '
         'öğretmen incelemesi ve öğrenci denemesi **yapılmadı**.', '',
         '**Sahip kontrolü için:** (1) kapsam — bölünebilme, asal, ortak bölen/kat ve katları listeleme başka oyunlarda; '
         '(2) L6–L8 ve L13 muhakeme seviyeleri 6. sınıf için uygun zorlukta mı; (3) 100 özgün görev yeterli mi (SPEC §8).', '']
    for lv in levels:
        S += [f'## L{lv["level"]} · {lv["title"]}',
              f'_{KIND_TR[lv["kind"]]} · bileşen {", ".join(c.rsplit(".", 1)[1] for c in lv["components"]) or "—"}_', '']
        for t in [t for t in tasks if t['level'] == lv['level']]:
            if t['phase'] == 'meb_slot':
                continue
            S.append(f'- **{t["id"]}** {PHASE_TR[t["phase"]]} · {MECH_TR[t["mechanic"]]} · _{t["context"]}_ — {short(t["question"])}')
        if lv['kind'] == 'yuva':
            S.append(f'- {lv["taskIds"][0]}–{lv["taskIds"][-1]}: 15 boş yuva (kaynak ve kullanım hakkı doğrulanınca; özgün soru konmaz)')
        S.append('')
    (HERE / 'LEVEL_LISTESI.md').write_text('\n'.join(S) + '\n', encoding='utf-8')
    print(f'build: {len(tasks)} görev ({len(original)} özgün + {N_SLOTS} yuva), {len(levels)} seviye → tasks.json, LEVELS.md, LEVEL_LISTESI.md')


if __name__ == '__main__':
    sys.stdout.reconfigure(encoding='utf-8')
    main()
