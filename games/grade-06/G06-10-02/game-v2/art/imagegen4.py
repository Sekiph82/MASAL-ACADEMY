"""Ara poz sayfaları (python art/imagegen4.py > art/imagegen4.json). Yalnız özgün sanat istemleri."""
import json
exec(open(__file__.replace('imagegen4.py', 'imagegen.py'), encoding='utf-8').read().split('KID = (')[0])  # STYLE, KEY
PLAIN = ('The sneakers are completely plain, one colour panel with plain laces: NO swoosh, NO curved side mark, NO side stripe, NO brand-like shape anywhere. Socks and clothes are plain. ')
SAME = ('Character sprite sheet for a BASKETBALL game, strict grid of 4 columns x 4 rows of equal square cells, the SAME child as in the reference sheet in all 16 cells: identical face, hair, skin, '
        'teal sleeveless jersey, navy shorts, white socks and the same drawing style, line, light and body scale. Full body, feet near the bottom of each cell, wide empty gaps, nothing crosses a cell border, '
        'do not draw cell border lines. IMPORTANT: NO BALL drawn anywhere; hands are empty but shaped exactly as if holding or pushing a basketball. Every pose seen from the side, facing RIGHT, unless said otherwise. ')
MOVE = ('Row 1: a four-frame sprint run cycle WITHOUT a ball, arms swinging: right contact, passing, left contact, passing. '
        'Row 2: a four-frame dribbling run, legs striding, body low, the near arm working a ball in front of the hip: (1) hand high at waist height on top of the ball, (2) arm extending downward, (3) arm fully down, hand at knee height, (4) hand coming back up. '
        'Row 3: defensive slide steps facing right: (1) low wide stance hands low and out, (2) low stance with feet close together mid-slide, (3) wide stance both arms raised high, (4) feet close together mid-slide with arms raised. '
        'Row 4: (1) lunging steal attempt, long step, one hand stretched far forward at waist height; (2) jumping block, both feet clearly off the floor, one arm stretched straight up high; '
        '(3) off balance after being faked, weight on the wrong leg, arms flailing; (4) standing like a wall to set a screen: upright, feet wide, arms crossed on the chest, FRONT view. ')
ACT = ('Row 1: (1) chest pass wind-up: both hands pulling the ball into the chest, elbows out, weight back; (2) bounce pass wind-up: crouched, both hands holding the ball low at the hip, weight back; '
       '(3) overhead pass wind-up: both hands holding the ball just behind the head; (4) overhead pass release: both arms stretched forward above head height, stepping forward. '
       'Row 2: (1) relaxing after a pass: arms half lowered beside the body, balanced, knees slightly bent; (2) securing a catch: both hands bringing the ball to the chest, elbows bent, knees bent; '
       '(3) pivot stance protecting the ball: wide low stance, ball held with both hands at the back hip, shoulder and elbow forward; (4) pivot step: one foot stepped far backward, ball still held at the back hip. '
       'Row 3: jump shot in four steps: (1) deep knee bend, ball at chest; (2) ball raised above the forehead, shooting elbow under it; (3) legs straight, up on the toes, shooting arm fully extended up and forward, wrist flicking; (4) holding the follow-through, wrist bent down, arm still high. '
       'Row 4: (1) first lay-up step: very long running stride, ball in both hands at the waist; (2) second lay-up step: short planted step, other knee starting to rise, ball at chest; (3) rebound jump: airborne, both arms straight up reaching high; (4) landing with the ball held firmly under the chin, legs wide. ')
kids = {'a': ('The child is a boy with tousled dark brown hair and light olive skin. ', 'kid_a'), 'b': ('The child is a girl with a high black ponytail tied with a yellow band and warm brown skin. ', 'kid_b3'),
        'c': ('The child is a boy with short curly sandy-ginger hair, freckles and fair skin. ', 'kid_c2')}
D = 'games/grade-06/G06-10-02/game-v2/art/drafts/'
jobs = [{'name': 'kid_b3.png', 'prompt': STYLE + KEY + 'Edit the reference sprite sheet: keep the same sheet layout, every pose, the child, clothes and colours exactly, but redraw the sneakers in all 16 cells as completely plain white sneakers. ' + PLAIN, 'references': [D + 'kid_b2.png']}]
for k, (who, ref) in kids.items():
    for tag, body in (('move', MOVE), ('act', ACT)):
        jobs.append({'name': f'{tag}_{k}.png', 'prompt': STYLE + KEY + SAME + body + who + PLAIN, 'references': [D + ref + '.png']})
print(json.dumps({'project_root': '.', 'project': 'MASAL-ACADEMY', 'output': D.rstrip('/'), 'jobs': jobs, 'max_jobs': 7}, indent=1))
