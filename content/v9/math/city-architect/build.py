"""part-A/B/C.json → tasks.json + LEVELS.md (tam) + LEVEL_LISTESI.md (kısa) + 15 MEB yuvası.

Kullanım: python build.py   (önce validate.py üç bölümle 0 hata vermeli; build yeniden denetler)
"""
import json
import sys
from pathlib import Path

HERE = Path(__file__).parent
sys.path.insert(0, str(HERE))
import validate as V  # noqa: E402

gameId = 'G06-01-17'
TITLES = {
    1: 'Çim Döşe: Alan = Sıra × Sıradaki Kare', 2: 'Sipariş Defteri: Gereken Bilgi, Doğru Birim', 3: 'Ters Parsel: Eksik Kenarı Bul',
    4: 'Kesme Bandı: L ve U Parseller', 5: 'Havuzlu Park: Bütünden Çıkar', 6: 'VAKA 1 — Çınar Mahallesi Açılış Günü',
    7: 'Karo Atölyesi: 1 m² = 100 dm²', 8: 'Birim Merdiveni: Basamak Basamak', 9: 'Eğik Parsel: Paralelkenarı Kaydır',
    10: 'Üçgen Parsel: İkizini Ekle, Yarısını Al', 11: 'Paralel Yollar: Aynı Yükseklik', 12: 'VAKA 2 — Rıhtım Günü',
    13: 'İki Yol Masası: Topla mı, Çıkar mı?', 14: 'Kaplama Siparişi: Kaç Kutu, Kaç Rulo?', 15: 'Yöntem Atlası: Stratejiyi Taşı',
    16: 'Genelleme Kulesi: Her Zaman mı, Bazen mi?', 17: 'VAKA 3 — Kasaba Festivali Meydanı', 18: 'Onarım Atölyesi',
    19: 'Bağımsız Akademik Sınav', 20: 'MEB Değerlendirme Yuvaları', 21: 'Atölye 1 — Depo ve Otopark', 22: 'Atölye 2 — Bahçe Siparişleri',
    23: 'Atölye 3 — Çiçeklik ve Sebze Tarhı', 24: 'Atölye 4 — Çadır ve Köşe Yolu', 25: 'Atölye 5 — Rampa ve Girinti',
    26: 'Atölye 6 — Kıyı Siparişleri', 27: 'Atölye 7 — Teras ve Kale', 28: 'Atölye 8 — Flama ve Son Hazırlık'}
KIND_TR = {'atolye': 'Yeni iş atölyesi', 'tam': 'tam seviye', 'vaka': 'vaka', 'onarim': 'onarım', 'sinav': 'sınav', 'yuva': 'yuva'}
PHASE_TR = {'model': 'Model (Ayla gösterir)', 'guided': 'Rehberli', 'guided_faded': 'Azalan yardım', 'diagnostic': 'Denetim Masası',
            'independent': 'Bağımsız', 'transfer': 'Transfer (Proje Masası)', 'case': 'Vaka', 'repair': 'Onarım', 'exam': 'Sınav',
            'meb_slot': 'MEB yuvası'}
MECH_TR = {'cizim_masasi': 'Çizim Masası', 'sinir_ipi': 'Sınır İpi', 'iki_usta': 'İki Usta', 'doseme_arabasi': 'Döşeme Arabası', 'siparis_defteri': 'Sipariş Defteri', 'ters_parsel': 'Ters Parsel', 'kesme_bandi': 'Kesme Bandı',
           'havuz_vinci': 'Havuz Vinci', 'karo_atolyesi': 'Karo Atölyesi', 'birim_merdiveni': 'Birim Merdiveni',
           'kaydirma_kizagi': 'Kaydırma Kızağı', 'ikiz_ucgen': 'İkiz Üçgen Vinci', 'paralel_yollar': 'Paralel Yollar',
           'iki_yol_masasi': 'İki Yol Masası', 'kaplama_deposu': 'Kaplama Deposu', 'yontem_atlasi': 'Yöntem Atlası',
           'genelleme_kulesi': 'Genelleme Kulesi', 'denetim_masasi': 'Denetim Masası', 'sinav_sayfasi': 'Sınav Sayfası'}
SRC = 'https://tymm.meb.gov.tr/assets/pdf/ortaokul-matematik-dersi_20260902_111111_630.pdf'
SHA = '75f52f93672c8991eabe102adb37ab4d16de63f35fe8488fc29cdedae9155734'
FIRST_SLOT, N_SLOTS, SLOT_LEVEL = V.MEB_IDS[0], V.MEB_IDS[1] - V.MEB_IDS[0] + 1, V.MEB_LEVEL
CODES = [V.O1, V.O2, V.O3]


def short(s, n=170):
    s = ' '.join(str(s).split())
    return s if len(s) <= n else s[:n - 1].rstrip() + '…'


def comps(t):
    return ', '.join(''.join(c.split('.')[3:]) for c in t['components'])


def plot_s(p):
    s = p['shape']
    if s == 'rect':
        return f"{p['w']} × {p['h']} dikdörtgen"
    if s == 'L':
        return f"L: {p['w']} × {p['h']}, eksik köşe {p['nw']} × {p['nh']}"
    if s == 'U':
        return f"U: {p['w']} × {p['h']}, girinti {p['nw']} × {p['nh']} (soldan {p['nx']})"
    if s == 'pool':
        return f"{p['w']} × {p['h']}, havuz {p['nw']} × {p['nh']}"
    if s == 'para':
        return f"paralelkenar taban {p['b']}, yükseklik {p['h']}, eğik kenar {p['s']}"
    if s == 'tri':
        return f"üçgen taban {p['b']}, yükseklik {p['h']}" + (f", kenarlar {p['s']}" if p.get('s') else '')
    return s


def traps_s(node):
    return '; '.join(f'{x["value"]} `{x["error"]}`' for x in node.get('traps', []))


def node_md(node, depth=0):
    pad = '  ' * depth
    t = node['type']
    lab = f'**{node["label"]}** · ' if node.get('label') else ''
    role = ' _(gerekçe)_' if node.get('role') == 'gerekce' else ''
    act = f' [{node["act"]}]' if node.get('act') else ''
    out = []
    if t == 'adimli':
        for s in node['steps']:
            out += node_md(s, depth)
        return out
    head = f'{pad}- {lab}`{t}`{act}{role}'
    tp = traps_s(node)
    tps = f' · tuzak: {tp}' if tp else ''
    if t in ('secim', 'coklu_secim'):
        out.append(head + (f' · nesne `{node["obj"]}`' if node.get('obj') else ''))
        if node.get('does'):
            out.append(f'{pad}  - _dünyada: {node["does"]}_')
        for o in node['options']:
            mark = '✔' if o.get('correct') else f'✘ `{o.get("error")}`'
            out.append(f'{pad}  - {o["id"]}) {o["text"]} — {mark}')
    elif t == 'doseme':
        out.append(f'{head}: {node["rows"]} sıra × {node["perRow"]} → **{node["answer"]}**')
    elif t == 'karo':
        cnt = node.get('count', 1)
        out.append(f'{head}: 1 {node["big"]} kenara {node["perSide"]} × 1 {node["small"]}, {cnt} çerçeve → **{node["answer"]}**{tps}')
    elif t == 'kesim':
        out.append(head)
        for o in node['options']:
            mark = f'✔ parçalar {o["pieces"]}' if o.get('correct') else f'✘ `{o.get("error")}`'
            out.append(f'{pad}  - {o["text"]} — {mark}')
    elif t == 'alan':
        out.append(f'{head}: {node["plot"]} → **{node["answer"]}**{tps}')
    elif t == 'sayi':
        out.append(f'{head}: **{node["answer"]}** (`{node["expr"]}`){tps}')
    elif t == 'donusum':
        out.append(f'{head}: {node["value"]} {node["from"]} → **{node["answer"]}** {node["to"]}{tps}')
    elif t == 'islem':
        p = 'parça kenarları' if node.get('pieces') else 'alan ÷ bilinen kenar' if node['goal'] == 'side' else 'parsel ölçüleri'
        ex = ''.join(f' · fazla ölçü {x["name"]} {x["value"]} `{x["error"]}`' for x in node.get('extra', []))
        er = '; '.join(f'{f} `{c}`' for f, c in node['errors'].items())
        out.append(f'{head}: öğrenci işlemi {p} ile kurar → **{node["answer"]}**{ex} · yanlış kalıplar: {er}')
    elif t == 'uzat':
        out.append(f'{head}: {node["plot"]} kenarı sürüklenir → ' + ', '.join(f'{k} = {v}' for k, v in node['to'].items()))
    elif t in ('kaydir', 'ikiz'):
        out.append(f'{head}: {node["plot"]} → taban {node["answer"][0]}, yükseklik {node["answer"][1]}')
    elif t == 'siniflama':
        bins = {b['id']: b['label'] for b in node['bins']}
        out.append(f'{head}: ' + '; '.join(f'{it["text"]} → {bins[it["bin"]]}' for it in node['items']))
    elif t == 'eslestirme':
        out.append(f'{head}: ' + '; '.join(f'{node["left"][i]["text"]} ↔ {node["right"][j]["text"]}' for i, j in node['answer']))
    elif t == 'genelleme':
        pk = node.get('pick')
        extra = f' · {"karşı örnek" if pk["want"] == "counter" else "destek"} {pk["from"]} → {pk["answer"]}' if pk else ''
        out.append(f'{head}: “{V.CLAIMS[node["claim"]][0]}” → **{node["verdict"].replace("_", " ")}**{extra}')
    elif t == 'tanilama':
        out.append(f'{head}: hatalı **{node["wrong"]}** `{node["error"]}` (doğru `{node["expr"]}`)')
        for s in node['solutions']:
            out.append(f'{pad}  - {s["by"]} ({s["value"]}): {s["work"]}')
    elif t == 'siralama':
        out.append(f'{head}: ' + ' → '.join(node['items'][i] for i in node['answer']))
    elif t == 'yazma':
        out.append(f'{head}: {node["prompt"]} _(örnek: {node["example"]})_')
    else:
        out.append(head)
    return out


def main():
    paths = [HERE / f'part-{p}.json' for p in 'ABCD']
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
    meb = [q for s in json.loads((HERE / 'meb.json').read_text(encoding='utf-8'))['sets'] for q in s]
    assert len(meb) <= N_SLOTS
    for i in range(N_SLOTS):
        tasks.append({'id': f'{FIRST_SLOT + i:03d}', 'level': SLOT_LEVEL, 'phase': 'meb_slot', 'outcomes': [], 'components': [],
                      'skill': 'İzinli ve doğrulanmış MEB değerlendirme sorusu (MAT.6.4.1–6.4.3, alan)', 'question': None,
                      'solution': None, 'mode': 'assessment', 'source': 'meb_pending', 'status': 'pending_source_rights',
                      'note': 'Resmî soru, kaynak ve kullanım hakkı doğrulanınca eklenir; özgün soru buraya konmaz.'})
        if i < len(meb):  # yalnız kimlik: metin ve görsel depoda tutulmaz, sitede sınıf girişiyle açılır
            tasks[-1].update({'source': 'meb_pool', 'status': 'linked_image_only', 'mebRef': meb[i]['id'],
                              'note': 'MEB havuzundaki görsele bağlı; oyun içinde MEB Masasında açılır. Kullanım: sınıf girişli özel erişim.'})
    levels = []
    for lvl in sorted({*V.LEVELS, SLOT_LEVEL}):
        kind = V.LEVELS[lvl][0] if lvl in V.LEVELS else 'yuva'
        ids = [t['id'] for t in tasks if t['level'] == lvl]
        if lvl in V.LEVELS and isinstance(V.LEVELS[lvl][1], tuple):  # karışık atölye: oynanış sırası listedeki sıra
            ids = [f'{i:03d}' for i in V.LEVELS[lvl][1]]
        levels.append({'level': lvl, 'title': TITLES[lvl], 'kind': kind, 'codes': sorted({c for t in tasks if t['level'] == lvl for c in t['outcomes']}),
                       'components': sorted({c for t in tasks if t['level'] == lvl for c in t['components']}),
                       'errorCodes': sorted({c for t in tasks if t['level'] == lvl for c in V.codes_in(t.get('interaction') or {})}),
                       'taskIds': ids})
    original = [t for t in tasks if t['phase'] != 'meb_slot']
    out = {
        'gameId': gameId, 'title': 'Şehir Mimarı', 'version': 1, 'subject': 'Matematik', 'grade': 6, 'schoolYear': '2026-2027',
        'taskCount': len(tasks), 'originalTaskCount': len(original), 'levelCount': len(levels),
        'curriculumSource': SRC, 'curriculumSha256': SHA,
        'scope': {'core': CODES, 'coreNote': 'MAT.6.4.1 a–c (alan birimleri; dönüşüm m²–km² ve m²–dm²–cm²–mm², s. 99), '
                                             'MAT.6.4.2 a–c (dikdörtgen → paralelkenar → üçgen), MAT.6.4.3 a–h (alan problemleri)',
                  'excluded': 'çevre sorusu (G06-01-18 Bahçe Tasarımcısı; yalnız E_PERIMETER çeldiricisi), çember/daire/pi (MAT.6.4.4–6), '
                              'dam²/hm²/hektar/dekar (s. 99 sınırı), uzunluk birimi dönüşümü (G06-01-19), şekil sınıflama (G06-01-16), '
                              'açı ölçme (G06-01-15), çarpan çifti/en kısa çevre (G06-01-01), para/fiyat, ondalık/kesir/yüzde, harfli cebir'},
        'world': 'Ayla, Sarı Kask, Mavi Kask; Çınar (A), Rıhtım (B), Meydan (C) mahalleleri; transfer görevleri Proje Masası maketinde; sınav sade ekran',
        'errorToLevel': V.ERRORS,
        'claims': {k: {'text': v[0], 'verdict': V.verdict(k)} for k, v in V.CLAIMS.items()},
        'notes': 'Bütün görevler özgündür; cevaplar validate.py ile parsel ölçülerinden yeniden hesaplanıp denetlendi. Yazılı ürünler yalnız cihazda kalır; '
                 'otomatik puan yok, yetişkin onaylar. L20 MEB yuvaları havuzdaki görsele kimlikle bağlıdır (meb.json); metin ve görsel depoda yoktur. Ayrıntı: SPEC.md. '
                 'Plan yazılmış içeriktir; öğretmen incelemesi ve öğrenci denemesi yapılmadı.',
        'levels': levels, 'tasks': tasks,
    }
    (HERE / 'tasks.json').write_text(json.dumps(out, ensure_ascii=False, indent=1) + '\n', encoding='utf-8')

    # LEVELS.md (tam)
    L = [f'# Şehir Mimarı (G06-01-17) — seviyeler ve görevler (tam)', '',
         f'{len(levels)} seviye · {len(tasks)} görev ({len(original)} özgün + {N_SLOTS} MEB yuvası). Kaynak: [MAT.6.4.1–6.4.3]({SRC}) s. 95–100 '
         f'(sha256 `{SHA[:12]}…`). Şartname: [SPEC.md](SPEC.md). Kısa liste: [LEVEL_LISTESI.md](LEVEL_LISTESI.md). '
         'Cevaplar `validate.py` ile hesaplandı. Öğretmen/öğrenci doğrulaması yok.', '']
    for lv in levels:
        L += [f'## L{lv["level"]} · {lv["title"]}', '',
              f'_{KIND_TR[lv["kind"]]} · bileşenler: {", ".join("".join(c.split(".")[3:]) for c in lv["components"]) or "—"} · '
              f'hata kodları: {", ".join(lv["errorCodes"]) or "—"}_', '']
        for t in [t for t in tasks if t['level'] == lv['level']]:
            if t['phase'] == 'meb_slot':
                L.append(f'- **{t["id"]}** MEB yuvası — ' + (f'havuz sorusu {t["mebRef"]} (görsel sitede, sınıf girişiyle).' if t.get('mebRef') else 'boş.'))
                continue
            L += [f'### {t["id"]} · {t["title"]} · {PHASE_TR[t["phase"]]} · {MECH_TR[t["mechanic"]]} · {t["context"]}', '',
                  f'- Beceri: {t["skill"]} (bileşen {comps(t)})',
                  f'- Soru: {t["question"]}']
            if t.get('world'):
                L.append(f'- Kasabada (`{t["world"]["action"]}`): {t["world"]["cue"]}')
            if t.get('plots'):
                L.append('- Parseller: ' + '; '.join(f'{k}: {plot_s(p)}' for k, p in t['plots'].items()))
            L.append('- Adımlar: ' + ' → '.join(t['steps']))
            L.append('- Etkileşim (cevap anahtarı):')
            L += ['  ' + x for x in node_md(t['interaction'])]
            L.append(f'- Çözüm: {t["solution"]}')
            for i, v in enumerate(t.get('variants', []), 1):
                L.append(f'- Yeniden ölçüm {i}: {v["question"]} _({v["solution"]})_')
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
    S = ['# Şehir Mimarı — Level listesi (kısa)', '',
         f'{len(levels)} seviye · {len(tasks)} görev ({len(original)} özgün + {N_SLOTS} MEB yuvası) · kazanımlar **MAT.6.4.1 a–c, MAT.6.4.2 a–c, '
         'MAT.6.4.3 a–h** (2026-2027 TYMM programı s. 95–100). Her görevin cevabı 3D kasabada bir eylemdir; düz seçenek listesi yalnız L19 sınavında. Ayrıntılı görevler, cevap anahtarları ve geri bildirimler: [LEVELS.md](LEVELS.md). '
         'Kurallar, kapsam ve çakışma tablosu: [SPEC.md](SPEC.md). Bütün cevaplar kodla hesaplandı (`validate.py`); '
         'öğretmen incelemesi ve öğrenci denemesi **yapılmadı**.', '',
         '**Sahip kontrolü için (SPEC §8):** (1) MAT.6.4.1 birincil sahipliği bu oyunda, Köprü Mühendisi uzunluk tarafında kalsın mı; '
         '(2) L13–L16 strateji/genelleme seviyeleri 6. sınıf için uygun zorlukta mı; (3) 165 özgün görevin zorluk sırası uygun mu; '
         '(4) pilot 3D dilimin 5 seviyesi L1, L4, L5, L6\'ya eşlendi — uygun mu.', '']
    for lv in levels:
        S += [f'## L{lv["level"]} · {lv["title"]}',
              f'_{KIND_TR[lv["kind"]]} · bileşen {", ".join("".join(c.split(".")[3:]) for c in lv["components"]) or "—"}_', '']
        for t in [t for t in tasks if t['level'] == lv['level']]:
            if t['phase'] == 'meb_slot':
                continue
            S.append(f'- **{t["id"]}** {t["title"]} · {PHASE_TR[t["phase"]]} · {MECH_TR[t["mechanic"]]} · _{t["context"]}_ — {short(t["question"])}')
        if lv['kind'] == 'yuva':
            S.append(f'- {lv["taskIds"][0]}–{lv["taskIds"][-1]}: 15 MEB yuvası, oyundaki MEB Masasında havuz görseliyle açılır (özgün soru konmaz)')
        S.append('')
    (HERE / 'LEVEL_LISTESI.md').write_text('\n'.join(S) + '\n', encoding='utf-8')
    print(f'build: {len(tasks)} görev ({len(original)} özgün + {N_SLOTS} yuva), {len(levels)} seviye → tasks.json, LEVELS.md, LEVEL_LISTESI.md')


if __name__ == '__main__':
    sys.stdout.reconfigure(encoding='utf-8')
    main()
