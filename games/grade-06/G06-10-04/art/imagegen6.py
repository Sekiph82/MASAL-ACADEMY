"""Boyalı tehlike nesneleri: huni, su birikintisi, kırık cam (python art/imagegen6.py > art/imagegen6.json)."""
import json
exec(open(__file__.replace('imagegen6.py', 'imagegen.py'), encoding='utf-8').read().split('jobs = [')[0])
P = ('Three separate game props painted for a children football pitch, in one row of 3 equal cells, wide 3:1 image, wide empty gaps, nothing crosses a cell border, no ground, no grass, no cast shadow. '
     'Cell 1: an orange plastic traffic training cone with one white band, seen slightly from above, standing upright. '
     'Cell 2: a puddle of muddy rain water seen from directly above, irregular soft organic shape with a dark wet mud rim, glossy water reflecting blue sky and white clouds, one or two small ripples and a splash drop. '
     'Cell 3: broken glass seen from directly above: a broken clear green glass bottle, its neck and many sharp jagged transparent shards with bright white glints and crisp pointed edges, clearly glass, scattered loosely; no liquid. ')
print(json.dumps({'project_root': '.', 'project': 'MASAL-ACADEMY', 'output': 'games/grade-06/G06-10-04/art/drafts', 'jobs': [{'name': 'hazards.png', 'prompt': STYLE + KEY + P, 'references': ['games/grade-06/G06-10-04/art/drafts/props2.png']}], 'max_jobs': 1}, indent=1))
