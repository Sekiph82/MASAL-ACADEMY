"""Canlı basketbol görsel işleri (python art/imagegen.py > art/imagegen.json). Yalnız özgün sanat istemleri."""
import json
STYLE = ('Original designs only: do not imitate or reference any existing game, film, studio, character or brand. '
         'Style: premium hand-painted 2D animation-film look, warm afternoon light from upper right, deep saturated colours. Friendly, not babyish. '
         'No text, no letters, no numbers, no logos, no flags, no watermark. ')
KEY = ('Background must be one perfectly flat solid magenta #FF00FF everywhere outside the subjects: no shadow, no ground, no floor, no gradient, no vignette. '
       'No magenta, pink or purple anywhere inside the subjects. ')
KID = ('Character sprite sheet for a BASKETBALL game, strict grid of 4 columns x 4 rows of equal square cells, the SAME child in all 16 cells with identical face, hair and clothes '
       'and the same body scale as in the reference image. Full body, feet near the bottom of each cell, wide empty gaps, nothing crosses a cell border. IMPORTANT: NO BALL drawn anywhere; hands are empty and shaped as if holding or pushing one. '
       'Cel-shaded animation-film character with thin dark outline, natural 11-year-old proportions. Plain solid TEAL (#149b9b) sleeveless basketball jersey, plain dark navy basketball shorts, white socks, white-and-dark basketball sneakers. No other teal anywhere. '
       'Unless said otherwise every pose is seen from the side, the child facing RIGHT. '
       'Row 1: four successive frames of one dribbling run to the right: knees bent, body low, the near hand held low in front of the hip pushing down, the other arm out as protection. '
       'Row 2: (1) ready stance holding the (invisible) ball with both hands in front of the chest, knees bent; (2) chest pass follow-through: both arms fully stretched forward at chest height, one foot stepping forward; '
       '(3) bounce pass follow-through: both arms stretched forward and DOWN toward the floor, body leaning forward; (4) catching: both open hands reaching forward at chest height, fingers spread. '
       'Row 3: (1) lay-up gather: long running step, both hands holding the invisible ball at the hip; (2) lay-up take-off: jumping off one leg, other knee raised high, one arm lifting the ball up beside the head; '
       '(3) lay-up top: high in the air, knee up, one arm fully stretched straight UP and forward, wrist releasing; (4) landing with both knees bent after a jump. '
       'Row 4: (1) defensive guard HIGH: wide stance, knees slightly bent, BOTH ARMS RAISED high up and forward, hands above the head, open palms; '
       '(2) defensive guard LOW: very deep wide crouch, BOTH HANDS LOW near the shins and stretched forward, open palms, chest leaning forward; '
       '(3) standing relaxed seen from the FRONT, smiling; (4) cheering with both arms raised, front view. ')
kids = {'kid_a': 'The child is a boy with tousled dark brown hair and light olive skin.',
        'kid_b': 'The child is a girl with a high black ponytail tied with a yellow band and warm brown skin.',
        'kid_c': 'The child is a boy with short curly sandy-ginger hair, freckles and fair skin.'}
jobs = [{'name': n + '.png', 'prompt': STYLE + KEY + KID + d, 'references': [f'games/grade-06/G06-10-04/art/drafts/{n}.png']} for n, d in kids.items()]
jobs += [
 {'name': 'hall.png', 'prompt': STYLE + 'Very wide painted background, 3:2, of a bright Turkish middle-school indoor sports hall seen straight from the side at eye level: tall windows with afternoon sunlight and green trees outside, pale painted brick wall, wooden climbing bars, a low wooden spectator bench row with a few cheering children and a coach with a clipboard sitting, plain coloured pennant garlands, folded mats in a corner. The lowest 18 percent is the plain foot of the wall and a strip of wooden floor edge. No basketball hoop, no backboard, no ball, no players in the foreground. Calm, slightly soft and lower contrast so that characters in front stand out.'},
]
print(json.dumps({'project_root': '.', 'project': 'MASAL-ACADEMY', 'output': 'games/grade-06/G06-10-02/game-v2/art/drafts', 'jobs': jobs, 'max_jobs': 4}, indent=1))
