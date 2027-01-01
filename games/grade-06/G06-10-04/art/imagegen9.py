"""Kaleci yan-derinlik pozları (python art/imagegen9.py > art/imagegen9.json).
Kale çizgisi ekranda çapraz ve derine gider: dalışlar döndürülmüş düz resim değil, kısaltımlı ayrı çizimlerdir."""
import json
exec(open(__file__.replace('imagegen9.py', 'imagegen.py'), encoding='utf-8').read().split('jobs = [')[0])
HEAD = ('Goalkeeper sprite sheet for a football game, strict grid of 4 columns x 2 rows of equal cells, wide 2:1 image. The child is EXACTLY the same child as in the reference image: identical face, hair, clothes, art style, thin outline and the same body size in all 8 cells, '
        'wearing big white goalkeeper gloves with yellow trim. Plain solid TEAL (#149b9b) short-sleeved T-shirt, dark navy shorts, white socks, sneakers. Full body, wide empty gaps, nothing crosses a cell border, no ball, no goal, no ground drawn, no shadow. '
        'Fixed camera for all cells: slightly above, looking at a goal from the side of the pitch. The goalkeeper always faces the RIGHT side of the picture (the field) in three-quarter view. The goal line runs diagonally INTO the depth of the picture: going AWAY from the viewer means toward the UPPER RIGHT and farther, coming TOWARD the viewer means toward the LOWER LEFT and nearer. '
        'Every dive is a real movement into depth with strong foreshortening, drawn as the eye would see it, never a side view turned on the paper. Anatomy natural and athletic. ')
A = HEAD + ('Row 1: (1) ready stance: on the feet, knees clearly bent, weight forward, gloves open in front, eyes forward to the right; '
            '(2) quick side step: crouched, one foot lifted moving sideways, gloves ready; '
            '(3) LOW diving save AWAY from the viewer: body just above the ground, launched into the depth toward the upper right, we see mostly the back and the soles of the shoes nearest to us, head and outstretched gloves farthest from us and smaller, compact foreshortened silhouette; '
            '(4) LOW diving save TOWARD the viewer: body just above the ground, launched toward us to the lower left, outstretched gloves and head nearest and larger, legs receding behind to the upper right, compact foreshortened silhouette. '
            'Row 2: (1) HIGH flying save AWAY from the viewer: airborne, both arms reaching up and back into the depth to the upper right, seen partly from behind, foreshortened; '
            '(2) HIGH flying save TOWARD the viewer: airborne, both arms reaching up and toward us to the upper left, chest visible, foreshortened; '
            '(3) standing catch: standing upright, both gloves together in front of the chest as if holding a ball, but no ball drawn; '
            '(4) jumping catch: standing tall on toes, both gloves together above the head as if catching a ball, no ball drawn. ')
B = HEAD + ('Row 1: (1) landed after a dive AWAY: lying flat on his side ON the ground, head and arms pointing into the depth toward the upper right, feet nearest to us at the lower left, foreshortened; '
            '(2) landed after a dive TOWARD the viewer: lying flat on his side ON the ground, head and arms nearest to us at the lower left, feet farther at the upper right, foreshortened; '
            '(3) lying on the ground on his side curled around his own gloves held together at the chest as if protecting a ball, no ball drawn; '
            '(4) getting up: one knee and one glove on the ground, pushing himself up, looking to the right. '
            'Row 2: (1) rising into a crouch, almost standing, looking to the right; '
            '(2) kneeling on both knees after conceding, gloves resting on thighs, head a little down, sad but not crying; '
            '(3) sitting on the ground after conceding, one glove on the grass, looking back over the shoulder; '
            '(4) standing relaxed on two feet, arms loose at the sides, facing right. ')
jobs = [{'name': f'gk{s}_{k}.png', 'prompt': STYLE + KEY + p, 'references': [f'games/grade-06/G06-10-04/art/drafts/kid_{k}.png']} for s, p in (('dive', A), ('down', B)) for k in 'ac']
print(json.dumps({'project_root': '.', 'project': 'MASAL-ACADEMY', 'output': 'games/grade-06/G06-10-04/art/drafts', 'jobs': jobs, 'max_jobs': 4}, indent=1))
