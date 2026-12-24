"""masal.json, ga.json, knowledge.json ve levels.json'u tek yerden yazar: python design/make.py <iskele masal.json>"""
import json, sys
from pathlib import Path
R = Path(__file__).resolve().parents[1]; w = lambda p, o: (R / p).write_text(json.dumps(o, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
G = 'G06-02-23-L0'; EV = ['E_RESULT_AS_CAUSE', 'E_UNCHANGED_AS_CAUSE']; M = ['E_WRONG_MEASURE', 'E_FOOD_LINK', 'E_ONE_FIX']
LV = [('Göl nöbeti', 'model', EV + M), ('İki iz birden', 'guided', EV + M + ['E_PLACE', 'E_ORDER']), ('Üç alan, tek ekip', 'independent', EV + ['E_TIMING'] + M + ['E_PLACE', 'E_ORDER']), ('Kıyıya çağrı', 'transfer', EV + ['E_TIMING'] + M)]
OUT = ['G6-FEN-33', 'G6-FEN-34', 'G6-FEN-36']
m = json.loads((R / 'masal.json').read_text(encoding='utf-8')) if (R / 'masal.json').exists() else json.loads(Path(sys.argv[1]).read_text(encoding='utf-8'))
m.pop('scaffold', None)
m.update(title='Yeşil Dünya', topic='Biyoçeşitliliği tehdit eden nedeni bul, uygun önlemi al', status='in_development', outcomeIds=OUT,
  curriculumNote='TYMM 2026-2027 Fen Bilimleri s.142: FB.6.7.1, FB.6.7.2, FB.6.7.4. Bilim içeriği öğretmen onayı bekliyor.',
  levels=[{'levelId': G + str(i + 1), 'title': t, 'phase': p, 'outcomeIds': OUT, 'errorCodes': e} for i, (t, p, e) in enumerate(LV)],
  errorToLevel={'E_RESULT_AS_CAUSE': G + '1', 'E_UNCHANGED_AS_CAUSE': G + '1', 'E_TIMING': G + '3', 'E_WRONG_MEASURE': G + '1', 'E_ONE_FIX': G + '2', 'E_PLACE': G + '2', 'E_ORDER': G + '2', 'E_FOOD_LINK': G + '1'},
  rulesDeps=['content.js'],
  upstream={'commit': '6f511d44e692e95e66f89361a54db726387dbc5b', 'components': ['plain / ga-kernel.js', 'flat-vector', 'ga validate', 'Latent Legends 734473a602e068587880fa2e7c44ad71e76a6fc5 (MIT, Ilker Izgi): engine/rules.js tur akışı, olay günlüğü ve şerit kapanması; engine/rng.js; bots/greedy.js yaklaşımı'],
    'customCodeRationale': 'Şeritli kart oyunu upstream şablonlarında yok; kural çekirdeği Latent Legends’tan uyarlandı (game/rules.js, lisans: game/LICENSE-latent-legends.txt). Görsel ve ses alınmadı.'},
  assetLicenses=['project-original', 'MIT', 'OFL-1.1'])
w('masal.json', m)
g = json.loads((R / 'ga.json').read_text(encoding='utf-8'))
g.update(id='g06-02-23', title='Yeşil Dünya', tagline='Nedeni bul, doğayı koru', knowledgeGoal='Veriden biyoçeşitliliği azaltan nedeni bul ve ona uyan önlemi seç.', genre='kart', minutes=8, viewport={'width': 1400, 'height': 876},
  playtest={'episodes': 6, 'randomEpisodes': 12, 'idleEpisodes': 3, 'maxSteps': 1200, 'minWinSteps': 8, 'rollouts': 2, 'rolloutDepth': 6}, version='0.1.0', onboarding={'firstAction': 'open-1'},
  firstlook={'tr': {'about': ['sazan'], 'goal': ['nedenini bul'], 'firstAction': ['soru işaretine dokun'], 'confirmed': ['satıra dokun'], 'nextAction': ['satıra dokun']}},
  anim={'cases': [{'id': 'first-open', 'seed': 1, 'prefix': [], 'action': 'open-1'}]}, art={'line': 'painted', 'staging': {'cases': [{'id': 'card', 'actor': 'sazan', 'seed': 1, 'prefix': [], 'action': 'card-sazan'}]}}, life={'cast': 'ensemble'},
  look={'dimension': '2d', 'style': 'painterly', 'stylisation': 'Doğa rehberi gibi guaj ve kuru boya resimler.', 'palette': ['#0f3b36', '#fdf6e3', '#f2b134', '#2f8f5b', '#b4492a', '#25677a'], 'camera': 'Sabit, yüksekten üç çeyrek görünüm', 'conceit': 'Üç yaşam alanını koruyan kart tahtası'},
  domain='Biyoçeşitlilik', platforms=['tablet'], orientation='landscape', claims={'knowledge': True, 'agents': False}, ux={'loss': 'none', 'numericMeters': False, 'turnLimits': False, 'consequences': 'reaction'}, notext={'textDriven': True, 'endings': 'single'})
w('ga.json', g)
src = 'TYMM Fen Bilimleri 2026-2027 s.142'
K = [('K1', 'Neden, sonuçtan önce ya da onunla birlikte değişir; değişmeyen etken düşüşü açıklamaz.', 'Azalan ya da sabit satırı neden sanmak', 'Defterde nedeni gösteren satır işaretlenir; bulut dağılır.'),
     ('K2', 'Önlem, tehdidin nedenini durdurursa işe yarar; bazı sorunlar birden çok önlem ister.', 'Her çevre sorununa aynı çözüm', 'Uymayan kart geri döner, tehdit sürer.'),
     ('K3', 'Bir türün kaybı onunla beslenen türü de etkiler; çeşitlilik alanı dirençli yapar.', 'Türler birbirinden bağımsızdır', 'Besini olmayan tüketici gider; besin bağı direnç biriktirir.'),
     ('K4', 'Onarım, neden durduktan sonra ve o alana uygun türle yapılır.', 'Her yere ağaç dikmek iyidir', 'Fidan bozkırda ve kesim sürerken tutmaz.')]
w('design/knowledge.json', {'version': 1, 'goal': g['knowledgeGoal'], 'learner': '6. sınıf', 'rules': [{'id': i, 'kind': 'skill', 'statement': s, 'misconception': c, 'mechanic': h, 'boundary': 'exact', 'source': src, 'misconceptionSource': 'design/GDD.md', 'verification': 'tests/unit/games/G06-02-23.test.ts'} for i, s, c, h in K]})
B = [(['K1', 'K2', 'K3'], 'teach', 2), (['K2', 'K4'], 'practice', 2), (['K1', 'K2', 'K3', 'K4'], 'test', 3), (['K1', 'K2', 'K3'], 'practice', 2)]
w('design/levels.json', {'version': 1, 'beats': [{'id': G + str(i + 1), 'kind': k, 'intendedDifficulty': i + 1, 'rules': r, 'newConcepts': [LV[i][0]], 'goal': LV[i][0], 'minutes': n} for i, (r, k, n) in enumerate(B)]})
