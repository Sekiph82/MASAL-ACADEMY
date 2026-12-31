"""Boyalı saha eşyaları: taş, şişe, tırmık, bisiklet, seyyar kale, kum torbaları (python art/imagegen7.py > art/imagegen7.json)."""
import json
exec(open(__file__.replace('imagegen7.py', 'imagegen.py'), encoding='utf-8').read().split('jobs = [')[0])
P = ('Six separate game props painted for a children football pitch, strict grid of 3 columns x 2 rows of equal cells, wide 3:2 image, wide empty gaps, nothing crosses a cell border, no ground, no grass, no cast shadow, each seen from slightly above. '
     'Row 1: (1) one big jagged grey rock that a child could trip on; (2) one empty green glass bottle standing upright with a label, clearly glass with bright highlights; (3) a wooden garden rake lying flat with its metal teeth pointing up. '
     'Row 2: (1) a red child bicycle, side view, standing; (2) a small white portable football goal with a net, three-quarter view; (3) two tan canvas sandbags lying side by side. ')
print(json.dumps({'project_root': '.', 'project': 'MASAL-ACADEMY', 'output': 'games/grade-06/G06-10-04/art/drafts', 'jobs': [{'name': 'hazards2.png', 'prompt': STYLE + KEY + P, 'references': ['games/grade-06/G06-10-04/art/drafts/hazards.png']}], 'max_jobs': 1}, indent=1))
