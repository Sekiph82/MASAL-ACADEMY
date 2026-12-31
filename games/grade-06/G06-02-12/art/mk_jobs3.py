"""Yüzeyler (gerçek nesneler) ve uzun yüzey şeritleri: imagegen iş dosyaları."""
import json
from mk_style import STYLE
MAG = ("The whole background is one perfectly flat uniform pure magenta #FF00FF with no gradient and no texture; never use magenta, pink or purple inside objects. No cast shadows onto the background. ")
jobs = {
 'surfaces': "One image 1536x1152: an exact grid of 4 equal columns and 3 rows of twelve separate single objects, each seen from a high three-quarter top view, each instantly recognisable by a child without any words, every material texture strongly exaggerated: "
   "(1) a shiny polished silver serving tray that clearly reflects like a mirror; (2) a round wooden bowl full of perfectly still glassy water with one clean reflection of a lamp; (3) a polished white marble slab with grey veins and a glossy highlight; (4) a glossy lacquered red-brown wooden board with a sharp shine; "
   "(5) a polished dark granite slab, mirror smooth with a bright reflection streak; (6) a sheet of aluminium foil stretched perfectly flat and smooth on a wooden frame, one clean shine; (7) one big rough red clay brick with deep pits and grain; (8) a sheet of paper that was crumpled into a ball and half opened, many sharp creases; "
   "(9) a badly crumpled piece of silver aluminium foil, hundreds of tiny facets; (10) a frosted glass pane in a wooden frame, milky and grainy, nothing visible through it; (11) a raw unpolished grey rock, very bumpy and matte; (12) a folded piece of thick woven blue wool cloth with visible weave and folds. " + MAG + "Each object fully inside its own cell with a wide clear magenta margin. ",
 'strips': "One image 1536x1024: four long horizontal bars stacked in four equal rows, each bar spanning about 90 percent of the image width and about 60 percent of its row height, straight flat top edge, seen from the front and slightly above: "
   "(row 1) a long strip of badly crumpled silver aluminium foil with hundreds of tiny sharp facets; (row 2) a long narrow glass-sided wooden trough filled with perfectly still flat water, mirror-like surface, calm reflections; (row 3) the same long trough with the water full of clear regular ripples and small waves on its surface; "
   "(row 4) a long rough cork notice board with a very grainy bumpy surface and a thin wooden frame, nothing pinned on it. " + MAG + "A wide clear magenta gap between rows. ",
}
for name, prompt in jobs.items():
    json.dump({"project_root": "C:/Users/sekip/Desktop/MASAL-ACADEMY", "project": "MASAL-ACADEMY", "output": "games/grade-06/G06-02-12/art/drafts", "max_jobs": 1,
               "jobs": [{"name": f"{name}.png", "prompt": prompt + STYLE, "references": []}]}, open(f'job-{name}.json', 'w', encoding='utf8'), indent=1)
