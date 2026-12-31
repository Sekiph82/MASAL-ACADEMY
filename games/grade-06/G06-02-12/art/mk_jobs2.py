"""İz 2-6 için liman mekânları ve karakter figürleri: imagegen iş dosyaları."""
import json
STYLE = ("Art style: polished hand-painted 2D game illustration (gouache and soft digital paint), chunky readable shapes with strong relief and cast shadows, rich night palette of deep indigo and teal with warm amber lamp light and brass details, gentle rim light from upper left, cosy seaside-mystery mood for age 11-12, not babyish. Original designs only. No text, no letters, no numbers, no logos, no flags, no religious symbols, no watermark, no UI.")
VIEW = ("One wide landscape game level background 1536x960, seen STRAIGHT FROM ABOVE (true top-down map view, no horizon, no perspective tilt). The central area (about the middle 72 percent of width and 80 percent of height) is open walkable ground with visible relief and texture and NO objects standing on it, so light beams and mirrors can be drawn over it; all the props are around the edges and lavishly detailed. Place: ")
P = {
 'bridge': "an old stone footbridge over a narrow sea canal seen from above: ground is the broad flat bridge deck of worn stone slabs; low parapets along the edges with lamp posts, moored little boats and dark rippled water at both sides.",
 'clockyard': "a walled yard behind a clock tower: ground of herringbone brick paving; around the edges high stone walls with ivy, a wooden gate, barrels, a sundial, climbing roses.",
 'cellar': "a smugglers' old stone cellar used as a store: ground of large uneven flagstones; around the edges arched brick niches, wine casks, sacks, hanging lanterns, a wooden ladder.",
 'engine': "the machine room under a lighthouse lamp: ground of riveted dark iron and brass floor plates; around the edges big gear wheels, pipes, gauges without numbers, oil cans, a ladder.",
 'roof': "a flat roof terrace above the harbour town: ground of pale square roof tiles; around the edges a low railing, chimneys, a pigeon coop, laundry lines, flower pots.",
 'archive': "the town archive room: ground of wide dark wooden floorboards with a worn round rug only at the very edge; around the edges tall bookshelves, rolled maps, a desk with a green lamp, a globe.",
 'glassworks': "a glass and metal polishing workshop: ground of smooth grey cement with fine scratches; around the edges furnaces with orange glow, racks of glass panes, polishing wheels, sheets of metal.",
 'smokehouse': "a net drying shed on the quay: ground of pale sandy planks; around the edges hanging fishing nets, cork floats, crates, a drying rack, coils of rope.",
 'pond': "the calm stone harbour basin seen from above: the large central area is dark still water with very gentle soft reflections; around the edges a stone quay with bollards, steps, lamps and small boats.",
 'gate': "the town gate square: ground of fan patterned cobblestones; around the edges three small watch booths, a stone archway, benches, lanterns, hanging baskets.",
 'street': "a shopping street at night: ground of smooth rectangular paving stones; along the top edge small shop fronts with striped awnings and glowing windows, along the bottom edge benches and planters.",
 'garden': "a small town garden: ground of fine light gravel; around the edges hedges, a small round pool, a stone statue of a fish, a garden shed, flower beds.",
 'library': "a detective's case room: ground of polished dark parquet; around the edges a large pinboard with blank cards and red string, filing drawers, a coat stand, a window with rain.",
 'attic': "an inventor's bright attic laboratory: ground of clean pale wooden boards with faint inlaid brass grid lines; around the edges workbenches, mirrors on stands, jars, a round window with stars.",
}
jobs = {k: VIEW + v + ' ' + STYLE for k, v in P.items()}
jobs['things'] = ("One image 1536x1024: an exact grid of 4 equal columns and 2 rows of separate single objects and characters seen from a high three-quarter top view, no cast shadows: (1) a wooden signpost with one blank square board; (2) a night watchman with cap and lantern standing; (3) a kind elderly woman with a shawl standing and looking; (4) a child walking with a basket of bread; (5) a shop window with a wooden frame and toys on display; (6) a small toy sailing boat; (7) a brass hand torch lantern; (8) a wicker basket, empty. The whole background is one perfectly flat uniform pure magenta #FF00FF with no gradient and no texture; never use magenta inside objects. Each item fully inside its own cell with a clear magenta margin. " + STYLE)
for name, prompt in jobs.items():
    json.dump({"project_root": "C:/Users/sekip/Desktop/MASAL-ACADEMY", "project": "MASAL-ACADEMY", "output": "games/grade-06/G06-02-12/art/drafts", "max_jobs": 1,
               "jobs": [{"name": f"{name}.png", "prompt": prompt, "references": (["games/grade-06/G06-02-12/art/drafts/cast.png"] if name == 'figures' else [])}]},
              open(f'job-{name}.json', 'w', encoding='utf8'), indent=1)
