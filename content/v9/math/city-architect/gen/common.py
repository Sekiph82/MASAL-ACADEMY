"""Görev yazım yardımcıları (Şehir Mimarı). Görevler gen/part_*.py içinde TEK TEK elle yazılır; bu modül yalnız
tekrarlanan alanları (yardım düzeyi, onarım seviyesi, seçenek kimliği, kazanım kodu) doldurur ve JSON'a yazar."""
import json
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(HERE))
import validate as V  # noqa: E402

TASKS = []
LET = 'abcçdefgh'

# varsayılan geri bildirim (görev özel cümle verilmezse) — yanlışın NEDENİNİ açıklar
FB = {
    'E_PERIMETER': "Bu sayı parselin kenarlarını dolaşan çit, yani çevre. Alan, parselin içini kaplayan birim karelerin sayısıdır.",
    'E_ADD_SIDES': "İki kenarı toplamak yalnız bir sıra ile bir sütunu sayar. Parselde sıra sayısı kadar sıra var; her sırada aynı sayıda kare.",
    'E_CALC': "Yöntem doğru, çarpım yanlış. Sıra × sıradaki kare çarpımını yeniden yap; istersen sıraları tek tek döşeyip say.",
    'E_EXTRA_DATA': "Sorudaki her sayı alana girmez. Yalnız parselin tabanını kaplayan iki kenar gerekir; yükseklik, eski çit ya da adet bilgisi alanı değiştirmez.",
    'E_UNIT_NAME': "Alan kare birimle yazılır (m², dm², cm²). 'm' bir uzunluk birimidir; sipariş fişi kare birim ister.",
    'E_INVERSE': "Alan = kenar × kenar. Bir kenar bilinirken diğerini bulmak için alanı bilinen kenara BÖLERSİN; çıkarmak ya da yarıya bölmek kenarı vermez.",
    'E_BAD_CUT': "Bu kesim parçalardan birini yine L ya da köşeli bırakıyor. Kesim, her parçayı dikdörtgen yapmalı.",
    'E_BOUNDING_BOX': "Eksik köşeyi de saydın; orası yol. Parseli çevreleyen büyük dikdörtgen, parselden büyüktür.",
    'E_PIECE_ONLY': "Yalnız bir parçanın alanını sipariş ettin. Kesimden çıkan bütün parçaların alanlarını topla.",
    'E_OVERLAP': "Seçtiğin iki dikdörtgen bir bölgede üst üste biniyor; o bölge iki kez sayıldı. Parçalar örtüşmemeli.",
    'E_ESTIMATE': "Tahmin, sonucun nerede olacağını gösteren bir kontroldür. Parseli çevreleyen dikdörtgenin alanından büyük ya da çok küçük bir tahmin işe yaramaz.",
    'E_HOLE_IGNORED': "Havuzun üstü çim olmaz. Bütün alandan havuzun (ya da çim olmayan bölümün) alanını çıkar.",
    'E_HOLE_ADDED': "Havuzu ekledin; çıkarman gerekiyordu. Çim, havuzun dışında kalan bölümdür.",
    'E_UNIT_LENGTH': "Uzunlukta 1 m = 10 dm'dir ama alanda kare birim iki yönde ölçülür: 10 × 10 = 100. Yani 1 m² = 100 dm².",
    'E_UNIT_DIRECTION': "Dönüşümün yönü ters. Büyük birimden küçük birime geçerken sayı büyür (× 100), küçükten büyüğe geçerken küçülür (÷ 100).",
    'E_UNIT_MIX': "Farklı birimlerdeki alanlar doğrudan toplanmaz ya da karşılaştırılmaz. Önce hepsini aynı alan birimine çevir.",
    'E_SLANT_SIDE': "Eğik kenar yükseklik değildir. Yükseklik, tabana dik inen kazığın uzunluğudur; eğik kenar ondan hep uzundur.",
    'E_NO_HALF': "Üçgen, aynı taban ve yükseklikli paralelkenarın yarısıdır. Taban × yükseklik paralelkenarı verir; ikiye bölmeyi unuttun.",
    'E_HEIGHT_PAIR': "Yükseklik, seçtiğin tabana ait olmalı: o tabana dik inen uzunluk. Başka kenara ait yüksekliği ya da eğik kenarı kullanma.",
    'E_ONE_WAY': "İki doğru yol aynı alanı verir. Sonuçlar farklıysa birini doğru saymadan önce ikisini de kontrol et; hatalı adımı bul.",
    'E_ROUND_DOWN': "Aşağı yuvarlarsan bir parça çıplak kalır. Kalan küçük bölge için de bir kutu (rulo) daha gerekir; yukarı yuvarla.",
    'E_STRATEGY_SCOPE': "Bu strateji o probleme uymuyor. Bir stratejiyi taşımadan önce koşullarını kontrol et: parçalar dikdörtgen mi, yükseklik tabana dik mi?",
    'E_ONE_EXAMPLE': "Bir-iki örnekte doğru çıkması genellemeyi kanıtlamaz. Farklı örnekler dene; tek bir karşı örnek 'her zaman' iddiasını çürütür.",
}


def comps(spec):
    return sorted(V._c(spec))


def T(id, level, phase, comp, title, topic, skill, plots, numbers, mechanic, world, question, steps, inter, solution, hints,
      fb=None, context='kasaba', rubric=None):
    codes = V.codes_in(inter)
    feedback = {c: (fb or {}).get(c, FB[c]) for c in sorted(codes)}
    extra = set(fb or {}) - codes
    assert not extra, (id, 'fb fazla', extra)
    cs = comps(comp)
    help_ = V.HELP[phase]
    ids_fill(inter)
    t = {'id': id, 'level': level, 'phase': phase, 'outcomes': sorted({c.rsplit('.', 1)[0] for c in cs}), 'components': cs,
         'title': title, 'topic': topic, 'skill': skill, 'context': context, 'plots': plots, 'numbers': numbers,
         'mechanic': mechanic}
    if world:
        t['world'] = {'action': world[0], 'cue': world[1]}
    t.update({'question': question, 'steps': steps, 'interaction': inter, 'solution': solution, 'rubric': rubric or [],
              'hints': hints if help_ != 'none' else [], 'feedback': feedback,
              'repair': {c: V.ERRORS[c] for c in sorted(codes)}, 'help': help_, 'source': 'original'})
    assert help_ == 'none' or len(hints) == 3, (id, 'hints')
    assert help_ != 'none' or not hints, (id, 'yardımsızda ipucu')
    TASKS.append(t)


def ids_fill(x):
    if isinstance(x, dict):
        if isinstance(x.get('options'), list):
            for i, o in enumerate(x['options']):
                o.setdefault('id', LET[i])
        for v in x.values():
            ids_fill(v)
    elif isinstance(x, list):
        for v in x:
            ids_fill(v)


def A(*steps):
    return {'type': 'adimli', 'steps': list(steps)}


def N(type_, label, act=None, **kw):
    d = {'type': type_, 'label': label}
    if act:
        d['act'] = act
    d.update(kw)
    if type_ in ('secim', 'coklu_secim') and d.get('obj') in V.OBJ3D and 'does' not in d:
        d['does'] = V.OBJ3D[d['obj']][1]
    return d


def C(text, expr=None):
    o = {'text': text, 'correct': True}
    if expr:
        o['expr'] = expr
    return o


def W(text, error, expr=None):
    o = {'text': text, 'error': error}
    if expr:
        o['expr'] = expr
    return o


def tr(value, error, expr=None):
    d = {'value': value, 'error': error}
    if expr:
        d['expr'] = expr
    return d


# parseller
def R(w, h, u='m'):
    return {'shape': 'rect', 'w': w, 'h': h, 'unit': u}


def Lp(w, h, nw, nh, u='m'):
    return {'shape': 'L', 'w': w, 'h': h, 'nw': nw, 'nh': nh, 'unit': u}


def Up(w, h, nx, nw, nh, u='m'):
    return {'shape': 'U', 'w': w, 'h': h, 'nx': nx, 'nw': nw, 'nh': nh, 'unit': u}


def Pool(w, h, nw, nh, u='m'):
    return {'shape': 'pool', 'w': w, 'h': h, 'nw': nw, 'nh': nh, 'unit': u}


def Pa(b, h, s, u='m'):
    return {'shape': 'para', 'b': b, 'h': h, 's': s, 'unit': u}


def Tr(b, h, s=None, u='m'):
    d = {'shape': 'tri', 'b': b, 'h': h, 'unit': u}
    if s:
        d['s'] = s
    return d


def write(name):
    out = HERE / name
    TASKS.sort(key=lambda t: t['id'])
    out.write_text(json.dumps({'tasks': TASKS}, ensure_ascii=False, indent=1) + '\n', encoding='utf-8')
    print(f'{name}: {len(TASKS)} görev yazıldı')
