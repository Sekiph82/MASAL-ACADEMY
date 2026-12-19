# -*- coding: utf-8 -*-
"""Kuvvet Arenası (G06-02-04) içerik denetimi.

Kullanım: python -X utf8 content/v9/science/force-arena/validate.py   → 0 hata ise çıkış 0.
Kurallar (city-architect / idiom-land ile aynı ilke):
  * Sınav dışı her görev 3D arenadaki bir nesneye yapılan dünya eylemidir: act ∈ WORLD_ACTIONS, obj ∈ OBJ3D,
    act nesnenin izinli eylemlerinden biri, does (dünyadaki etkisi) dolu. Kâğıt kart / düz seçenek listesi yasak.
  * Sınav (phase=exam) görevlerinde dünya eylemi/nesnesi olmaz; mode=independent_assessment olmalı.
  * Her öğrenme seviyesinde en az bir bağımsız (independent/transfer) görev; aşama sırası destekten bağımsıza azalır.
  * Kimlikler tekil, seviye listeleri görevlerle birebir, kaynak 'original'; özgün soru 'MEB' diye etiketlenmez.
"""
import json
import re
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent

# Seçim/eylem düğümleri yalnız arenadaki 3D nesneye yapılır: nesne → (izinli eylemler, seçimin dünyadaki etkisi)
OBJ3D = {
    'sandik': ({'push', 'pull'}, 'Öğrencinin kurduğu kuvvet okuyla sandık buzda itilir ya da çekilir; izi buzda kalır, durduğu yer işaretlenir.'),
    'kizak_arabasi': ({'accelerate', 'brake', 'turn', 'run'}, 'Kızak arabası seçilen net kuvvetle hızlanır, yavaşlar ya da yön değiştirir; hız izi ve hayalet tahmin yan yana görünür.'),
    'sekil_tezgahi': ({'squash'}, 'Öğrenci sünger, hamur ya da yaya kuvvet uygular; şekil değişimi görünür, kuvvet kalkınca kalıcı mı geçici mi olduğu izlenir.'),
    'yay_dinamometre': ({'read', 'calibrate', 'hang'}, 'Dinamometre yayı uzar, ibre kadranda döner; öğrenci ibreyi okur ya da sıfırını ayarlar.'),
    'halat_kancasi': ({'attach'}, 'Halat seçilen noktaya kancalanır; kuvvet oku o noktadan başlar ve sandık o noktadan çekilir.'),
    'robot_cekici': ({'assign', 'remove'}, 'Çekici robot halata bağlanır ya da çıkarılır; her robotun bloğu (1 blok = 1 N) okta görünür.'),
    'kuvvet_oku': ({'drag_arrow', 'sort'}, 'Öğrenci okun ucunu sürükler; blok sayısı büyüklüğü, ok yönü doğrultu ve yönü gösterir; ölçek çizgisi okunur.'),
    'sema_tahtasi': ({'fix_arrow'}, 'Hatalı şemadaki ok seçilip düzeltilir; düzeltilen şemaya göre sandık arenada yeniden hareket eder.'),
    'halat_takimi': ({'set_team', 'pair', 'hoist'}, 'Takımların blokları halatta dizilir; zıt bloklar çift çift silinir, kalan sarı bloklar bileşkeyi oluşturur ve sandık o yöne gider.'),
    'denge_tablasi': ({'balance'}, 'Öğrenci dengeleyici kuvveti tablaya ekler; bileşke 0 N olunca tabla durur, olmazsa kayar.'),
    'tahmin_bayragi': ({'flag'}, 'Öğrenci tahmin bayrağını pistte bir noktaya diker; araba koşunca gerçek durak bayrağın yanında yanar.'),
    'hipotez_panosu': ({'pin', 'conclude'}, 'Öğrenci hipotez/sonuç kartını panoya iğneler; pano kartı deney kayıtlarıyla karşılaştırır.'),
    'deney_duzenegi': ({'set_variable', 'run_trial', 'record'}, 'Öğrenci düzenekte tek değişkeni ayarlar, denemeyi koşturur; sonuç veri tablosuna satır olarak düşer.'),
    'muhendis_tezgahi': ({'design'}, 'Öğrenci tezgâhta parçaları seçer; tasarım arenada sınanır ve net kuvveti okla gösterilir.'),
    'yanilgi_kapisi': ({'test_claim'}, 'Yanılgı kapısındaki iddia arenada deneyle sınanır; deney iddiayı çürütürse kapı açılır.'),
}
WORLD_ACTIONS = set().union(*(a for a, _ in OBJ3D.values()))
PAPER_OBJECTS = {'kart', 'secenek_listesi', 'test_kagidi', 'cevap_karti'}
PHASES = {'model', 'guided', 'partial', 'independent', 'transfer', 'repair', 'exam'}
SUPPORT = {'model': 0, 'guided': 1, 'repair': 1, 'partial': 2, 'independent': 3, 'transfer': 3, 'exam': 4}
INDEPENDENT = {'independent', 'transfer'}


class Report:
    def __init__(self):
        self.errors, self.warnings = [], []

    def e(self, where, msg):
        self.errors.append(f'{where}: {msg}')

    def w(self, where, msg):
        self.warnings.append(f'{where}: {msg}')


def validate(data):
    r = Report()
    tasks = data.get('tasks', [])
    ids = [t['id'] for t in tasks]
    if len(ids) != len(set(ids)):
        r.e('tasks', 'yinelenen görev kimliği')
    by_id = {t['id']: t for t in tasks}
    listed = [tid for lv in data['levels'] for tid in lv['taskIds']]
    if sorted(listed) != sorted(ids):
        r.e('levels', 'seviye görev listeleri görevlerle birebir değil')
    if data.get('taskCount') != len(tasks) or data.get('levelCount') != len(data['levels']):
        r.e('meta', 'taskCount/levelCount tutarsız')
    for lv in data['levels']:
        L = f"L{lv['level']:02d}"
        phases = [by_id[t].get('phase') for t in lv['taskIds'] if t in by_id]
        exam = lv.get('phase') == 'exam'
        if exam and any(p != 'exam' for p in phases):
            r.e(L, 'sınav seviyesinde sınav dışı görev var')
        if not exam:
            if not any(p in INDEPENDENT for p in phases):
                r.e(L, 'bağımsız (independent/transfer) görev yok')
            if lv['level'] != 29 and phases and phases[0] != 'model':
                r.e(L, 'seviye model (örnek gösterme) göreviyle başlamıyor')
            sup = [SUPPORT.get(p, -1) for p in phases]
            if sup != sorted(sup):
                r.e(L, f'destek aşamalı azalmıyor: {phases}')
        for tid in lv['taskIds']:
            t = by_id.get(tid)
            if not t:
                continue
            check_task(r, t, exam)
    return r


def check_task(r, t, exam_level):
    tid = t['id']
    if t.get('level') is None:
        r.e(tid, 'level yok')
    if t.get('source') != 'original':
        r.e(tid, f"kaynak {t.get('source')!r}: izinli MEB sorusu ayrı hak doğrulamasıyla eklenir")
    if re.search(r'\bMEB\b', t.get('question', '') + t.get('solution', '')):
        r.e(tid, 'özgün görev metninde MEB etiketi')
    if not t.get('question') or not t.get('solution'):
        r.e(tid, 'soru/çözüm boş')
    ph = t.get('phase')
    if ph not in PHASES:
        r.e(tid, f'geçersiz aşama {ph!r}')
    if exam_level or ph == 'exam':
        if t.get('act') or t.get('obj') or t.get('does'):
            r.e(tid, 'sınavda dünya eylemi/nesnesi olmaz')
        if t.get('mode') != 'independent_assessment':
            r.e(tid, 'sınav görevi independent_assessment modunda olmalı')
        return
    act, ob = t.get('act'), t.get('obj')
    if act not in WORLD_ACTIONS:
        r.e(tid, f'act (dünya eylemi) {act!r} geçersiz')
    if ob in PAPER_OBJECTS:
        r.e(tid, f'kâğıt kart nesnesi {ob!r} yasak; eylem 3D arena nesnesine yapılmalı')
    elif ob not in OBJ3D:
        r.e(tid, f'dünyadaki 3D nesne (obj) yok ya da geçersiz: {ob!r}')
    elif act not in OBJ3D[ob][0]:
        r.e(tid, f'{ob!r} nesnesiyle eylem {act!r} olmaz (izinli: {sorted(OBJ3D[ob][0])})')
    if not t.get('does'):
        r.e(tid, 'eylemin dünyadaki etkisi (does) yok')
    if t.get('mode') == 'independent_assessment':
        r.e(tid, 'öğrenme seviyesinde sınav modu')


def main():
    data = json.loads((HERE / 'tasks.json').read_text(encoding='utf-8'))
    r = validate(data)
    for x in r.warnings:
        print('UYARI', x)
    for x in r.errors:
        print('HATA', x)
    n_world = sum(1 for t in data['tasks'] if t.get('act'))
    print(f"force-arena: {len(data['tasks'])} görev, {n_world} dünya eylemi, {len(r.errors)} hata, {len(r.warnings)} uyarı")
    return 1 if r.errors else 0


if __name__ == '__main__':
    sys.exit(main())
