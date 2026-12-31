"""Su birikintisi ve yerde yatan kırık şişe (python art/imagegen8.py > art/imagegen8.json)."""
import json
exec(open(__file__.replace('imagegen8.py', 'imagegen.py'), encoding='utf-8').read().split('jobs = [')[0])
P = ('Two separate ground hazards painted for a children football pitch, side by side in 2 equal cells, wide 2:1 image, wide empty gap, nothing crosses a cell border, no grass, no cast shadow. '
     'Both are lying FLAT on the ground and seen from a high viewpoint looking down (not standing). '
     'Cell 1: a shallow muddy rain puddle: opaque dark brown-grey water, clearly a water surface with three concentric ripple rings and a few thin pale highlights, a wide rim of wet brown mud with small splashes and footprints. '
     'No sky, no clouds, no blue reflection, not a hole, nothing that looks deep. '
     'Cell 2: one broken green glass bottle lying horizontally on its side flat on the ground: the neck with cap end intact on the left, the body snapped with a jagged edge, a few small sharp shards with white glints lying close beside it. Nothing upright, nothing floating. ')
print(json.dumps({'project_root': '.', 'project': 'MASAL-ACADEMY', 'output': 'games/grade-06/G06-10-04/art/drafts', 'jobs': [{'name': 'hazards3.png', 'prompt': STYLE + KEY + P, 'references': ['games/grade-06/G06-10-04/art/drafts/hazards.png']}], 'max_jobs': 1}, indent=1))
