"""Kaleci sayfaları (python art/imagegen4.py > art/imagegen4.json)."""
import json
exec(open(__file__.replace('imagegen4.py', 'imagegen.py'), encoding='utf-8').read().split('jobs = [')[0])
GK = ('Goalkeeper sprite sheet for a football game, strict grid of 4 columns x 2 rows of equal cells, wide 2:1 image. The child is EXACTLY the same child as in the reference image: identical face, hair, clothes, art style, thin outline and scale in all 8 cells, '
      'but wearing big white goalkeeper gloves with yellow trim. Plain solid TEAL (#149b9b) short-sleeved T-shirt, dark navy shorts, white socks, sneakers. Full body, wide empty gaps, nothing crosses a cell border, no ball, no goal, no ground drawn. '
      'Row 1: (1) goalkeeper ready crouch, facing the viewer in three-quarter view turned to the right, knees bent, gloves open; (2) push-off: body tipping to the RIGHT, one leg driving off, arms swinging right; '
      '(3) LOW full-stretch diving save to the RIGHT: whole body horizontal and close to the ground, both arms fully stretched to the right, hands open, legs trailing to the left; '
      '(4) HIGH full-stretch flying save to the RIGHT: whole body airborne and stretched diagonally upward to the right, both arms reaching high up to the right. '
      'Row 2: (1) landing after a dive: lying on the side on the ground, body horizontal, head to the right, arms stretched forward; '
      '(2) lying on the ground propped on one elbow, head to the right, turning the face to look back over the shoulder to the LEFT, disappointed but not crying; '
      '(3) getting up: kneeling on one knee with one glove on the ground; (4) standing with hands on hips, turned to the left, looking back over the shoulder, disappointed. ')
jobs = [{'name': f'gk_{k}.png', 'prompt': STYLE + KEY + GK, 'references': [f'games/grade-06/G06-10-04/art/drafts/kid_{k}.png']} for k in 'ac']
print(json.dumps({'project_root': '.', 'project': 'MASAL-ACADEMY', 'output': 'games/grade-06/G06-10-04/art/drafts', 'jobs': jobs, 'max_jobs': 2}, indent=1))
