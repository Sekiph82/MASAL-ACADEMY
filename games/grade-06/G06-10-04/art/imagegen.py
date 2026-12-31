"""Codex ImageGen iş listesini yazar (python art/imagegen.py > art/imagegen.json). Yalnız özgün sanat istemleri."""
import json
from pathlib import Path
root = Path(__file__).resolve().parents[4]
STYLE = ('Original designs only: do not imitate or reference any existing game, film, studio, character or brand. '
         'Style: premium hand-painted 2D animation-film look, lush painterly backgrounds, warm late-afternoon summer sun from upper right, '
         'deep saturated greens, warm orange roofs, clear blue sky, soft long shadows. Friendly, not babyish. '
         'No text, no letters, no numbers, no logos, no flags, no watermark. ')
KEY = ('Background must be one perfectly flat solid magenta #FF00FF everywhere outside the subjects: no shadow, no ground, no gradient, no vignette. '
       'No magenta, pink or purple anywhere inside the subjects. ')
KID = ('Character sprite sheet for a football game, strict grid of 4 columns x 4 rows of equal square cells, the SAME child in all 16 cells with identical '
       'face, hair, clothes and scale, full body, feet near the bottom of each cell, wide empty gaps, nothing crosses a cell border, no ball drawn anywhere. '
       'Cel-shaded animation-film character with thin dark outline, natural 11-year-old proportions (small head, long legs, about 5.5 heads tall). '
       'The child wears a plain solid TEAL (#149b9b) short-sleeved T-shirt, plain dark navy shorts, white socks, sneakers. No other teal anywhere. '
       'Row 1: running fast to the RIGHT, pure side view, four successive frames of one running cycle (contact, passing, contact with the other leg, passing). '
       'Row 2: (1) standing relaxed, side view facing right; (2) side view facing right, kicking leg swung far back; (3) side view facing right, kicking leg swung forward high after the kick; (4) sliding tackle on the hip to the right, one leg stretched forward. '
       'Row 3: (1) and (2) two running frames seen from BEHIND (running away from viewer), left leg then right leg; (3) and (4) two running frames seen from the FRONT (running towards viewer). '
       'Row 4: (1) standing seen from behind; (2) standing seen from the front; (3) cheering with both arms raised, front view; (4) goalkeeper ready crouch with both hands open, three-quarter view facing right. ')
kids = {
 'kid_a': 'The child is a boy with tousled dark brown hair and light olive skin.',
 'kid_b': 'The child is a girl with a high black ponytail tied with a yellow band and warm brown skin.',
 'kid_c': 'The child is a boy with short curly sandy-ginger hair, freckles and fair skin.',
 'kid_d': 'The child is a girl with a short chestnut bob haircut, fair-olive skin.',
}
jobs = [{'name': n + '.png', 'prompt': STYLE + KEY + KID + d} for n, d in kids.items()]
jobs += [
 {'name': 'title.png', 'prompt': STYLE + 'Wide cinematic landscape illustration, 3:2. Three children aged eleven seen from behind and slightly from the side, walking together along a sunny park path in a Turkish neighbourhood after school: one boy with tousled dark hair carrying a red backpack, one girl with a black ponytail and yellow T-shirt and blue backpack pushing an orange bicycle, one curly ginger boy with a green backpack. A football is in the air above them. On the right a small cafe with a red-and-white striped awning, trees overhead, street lamp, flowers, a sleeping street cat. Keep the lowest quarter calm and darker (grass and path only) for menu text, keep the upper left quite open sky and leaves.'},
 {'name': 'sky.png', 'prompt': STYLE + 'Very wide painted summer sky only, 3:2: deep blue at the top, huge towering sunlit cumulus clouds with warm peach highlights, thin wisps, a soft distant green hill line only at the very bottom edge. No buildings, no trees, no birds.'},
 {'name': 'street_l.png', 'prompt': STYLE + KEY + 'Wide horizontal strip for a game background: a continuous row of two- and three-storey Mediterranean-Turkish neighbourhood houses with orange tile roofs, green shutters, small grocery shop, garden walls with flowers, a pale stone sidewalk with benches and a street running along the very bottom edge, thin electricity poles and wires, a few small cypress trees behind. Straight front view at eye level, flat bottom edge, the strip fills the full image width from the left edge to the right edge and occupies the lower 60 percent; everything above the rooflines is flat magenta. No people.'},
 {'name': 'street_r.png', 'prompt': STYLE + KEY + 'Wide horizontal strip for a game background: a continuous row of Mediterranean-Turkish neighbourhood buildings with orange tile roofs, one cafe with a red-and-white striped awning and little tables, a bakery, a street climbing up a small hill between houses in the middle, a parked small old orange car, a pale stone sidewalk along the very bottom edge. Straight front view at eye level, flat bottom edge, fills the full image width edge to edge and occupies the lower 65 percent; everything above the rooflines is flat magenta. No people.'},
 {'name': 'props.png', 'prompt': STYLE + KEY + 'Prop sheet, strict grid of 3 columns x 3 rows, one subject per cell, wide gaps, nothing crosses cells, each seen from the side at eye level. Row 1: (1) a large leafy green plane tree with trunk, (2) a large leafy green linden tree with trunk, round crown, (3) an autumn orange-leaved tree with trunk. Row 2: (1) a low flowering bush hedge, (2) a wooden park bench with two children sitting and watching, (3) a checked red picnic rug on grass with two children sitting seen from behind. Row 3: (1) a parked blue small old car side view, (2) two school backpacks and a water bottle lying together, (3) an overhanging leafy branch hanging from the top of the cell.'},
 {'name': 'grass.png', 'prompt': STYLE + 'Perfectly seamless tileable square texture of a lush park football lawn seen straight from above: many short painterly grass blades, gentle patches of lighter and darker green, a few tiny white daisies and clover, very even overall lighting, no cast shadows, no lines, no objects, no perspective.'},
]
print(json.dumps({'project_root': str(root).replace('\\', '/'), 'project': 'MASAL-ACADEMY', 'output': 'games/grade-06/G06-10-04/art/drafts', 'jobs': jobs, 'max_jobs': 12}, indent=1))
