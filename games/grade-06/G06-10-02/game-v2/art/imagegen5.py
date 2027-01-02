"""Düz beyaz ayakkabılı temel sayfalar (python art/imagegen5.py > art/imagegen5.json)."""
import json
src = open(__file__.replace('imagegen5.py', 'imagegen.py'), encoding='utf-8').read().split('jobs = [')[0]
exec(src)  # STYLE, KEY, KID, kids
move = open(__file__.replace('imagegen5.py', 'imagegen4.py'), encoding='utf-8').read().split('kids = {')[0].replace("__file__.replace('imagegen4.py', 'imagegen.py')", repr(__file__.replace('imagegen5.py', 'imagegen.py')))
exec(move)  # PLAIN, SAME, MOVE
WHITE = ('Both sneakers in every cell are plain solid WHITE with white laces and a plain white sole: no second colour panel, NO swoosh, NO curved side mark, NO side stripe, no brand-like shape. Socks are plain white. ')
D = 'games/grade-06/G06-10-02/game-v2/art/drafts/'
ONE = ('The FIRST reference image shows exactly the child to draw (same face, hair, skin, clothes, drawing style); the second reference image shows the sheet layout and poses to follow. ')
jobs = [
    {'name': 'kid_a3.png', 'prompt': STYLE + KEY + KID + kids['kid_a'] + ' ' + ONE + WHITE, 'references': [D + 'act_a.png', D + 'kid_a.png']},
    {'name': 'kid_b4.png', 'prompt': STYLE + KEY + KID + kids['kid_b'] + ' ' + ONE + WHITE, 'references': [D + 'act_b.png', D + 'kid_b2.png']},
    {'name': 'move_a2.png', 'prompt': STYLE + KEY + SAME + MOVE + kids['kid_a'] + ' ' + WHITE, 'references': [D + 'act_a.png', D + 'move_a.png']},
]
print(json.dumps({'project_root': '.', 'project': 'MASAL-ACADEMY', 'output': D.rstrip('/'), 'jobs': jobs, 'max_jobs': 3}, indent=1))
