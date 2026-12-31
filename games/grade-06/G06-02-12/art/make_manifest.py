import json
STYLE = ("Art style: polished hand-painted 2D game illustration (gouache and soft digital paint), chunky readable shapes, "
 "rich night palette of deep indigo and teal shadows with warm amber lamp light and brass details, gentle rim light from upper left, "
 "cosy seaside-mystery mood for age 11-12, not babyish. Original designs only. No text, no letters, no numbers, no logos, "
 "no flags, no religious symbols, no watermark, no UI.")
MAG = ("The whole background is one perfectly flat uniform pure magenta #FF00FF with no gradient, no shadows and no texture; "
 "never use magenta or pink-purple inside the objects. Every object is fully inside its own grid cell with a clear magenta margin "
 "around it and touches nothing else. No grid lines, no frames. ")
jobs = [
 {"name":"town.png","prompt":
  "One wide landscape game background 1536x960: an old seaside lighthouse town at night seen STRAIGHT FROM ABOVE (true top-down map view, no horizon, no perspective tilt). "
  "The large central area (about the middle 65 percent of width and 75 percent of height) is an empty, calm, evenly paved town square of dark blue-grey cobblestones with nothing on it, so a game board can be drawn over it. "
  "Around the edges only: slate and terracotta rooftops with small chimneys, a few tiny warm windows and skylights, narrow alleys, washing lines, barrels, a wooden pier with two small boats and dark rippled sea along the right edge, "
  "and a round lighthouse tower seen from above in the upper right corner. "+STYLE},
 {"name":"props.png","prompt":
  "One image 1536x1024: an exact grid of 3 equal columns and 2 equal rows of game sprites, every object seen STRAIGHT FROM ABOVE (true top-down view). "
  "Row 1: (1) a heavy round brass swivel base of a mirror stand with a small toothed turning rim and rivets, seen from directly above, with NO mirror on it, just the round brass plate; "
  "(2) a big brass lighthouse signal lamp lying horizontally with its round glass lens nozzle pointing to the RIGHT, unlit; "
  "(3) the same signal lamp pointing RIGHT with its lens glowing bright warm yellow. "
  "Row 2: (1) a square block of old mossy stone wall seen from above; (2) a stack of two weathered wooden fish crates with a coiled rope seen from above; (3) a small black cat curled up asleep seen from above. "+MAG+STYLE},
 {"name":"places.png","prompt":
  "One image 1536x1024: an exact grid of 4 equal columns and 2 equal rows of small round town vignettes (each a circular medallion, three-quarter view). "
  "Columns: (1) a bakery shop window with bread and a round loaf sign without letters; (2) a small stone town clock tower with a plain clock face without numbers; (3) a wooden rowing boat tied to a dock post with an unlit ship lantern; (4) a wicker basket with three sleeping kittens on a doorstep. "
  "Row 1: all four places DARK at night, deep blue, barely visible, lanterns and windows off. "
  "Row 2: exactly the same four places in the same composition, now LIT by warm golden light, windows glowing, cheerful. "+MAG+STYLE},
 {"name":"cast.png","prompt":
  "One image 1536x1024: an exact grid of 4 equal columns and 2 equal rows of character portraits (head and shoulders, facing the viewer), original characters. "
  "Row 1: the same young detective girl of about 12, short curly dark-auburn hair, round brass-rimmed magnifying monocle on a cord, mustard-yellow raincoat with deep teal scarf, small brass hand lantern: (1) curious friendly smile; (2) thinking with a finger on chin; (3) joyful, eyes bright; (4) puzzled, one eyebrow raised. "
  "Row 2: (1) the old lighthouse keeper, a sturdy grandfather with a white moustache, navy knitted cap and striped sweater, smiling; (2) the same keeper surprised, mouth open; (3) a clever black cat with a tiny teal bandana and amber eyes, smug; (4) the same cat startled, fur puffed. "+MAG+STYLE},
]
json.dump({"project_root":"C:/Users/sekip/Desktop/MASAL-ACADEMY","project":"MASAL-ACADEMY","output":"games/grade-06/G06-02-12/art/drafts","max_jobs":1,
  "jobs":[dict(j,references=[]) for j in jobs]}, open("games/grade-06/G06-02-12/art/imagegen-1.json","w"), indent=1)
