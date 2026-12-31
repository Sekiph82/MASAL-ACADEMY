import json, runpy, os
STYLE=("Art style: polished hand-painted 2.5D mobile-game illustration, warm light from upper left, soft volumetric shading, clean readable silhouettes, "
 "appealing for age 11-12, not babyish. Original designs only. No text, no letters, no numbers, no flags, no logos, no watermark, no UI.")
KEY=("The whole background is one perfectly flat uniform pure magenta #FF00FF with no gradient, no shadow and no texture; never use magenta or pink-purple inside the objects. "
 "Every object is fully inside its own grid cell with a wide clear magenta margin and touches nothing else. No grid lines, no frames. ")
GRID=("One image 1536x1024 split into an exact 2x2 grid of four separate illustrations, each cell exactly 768x512, separated only by a straight thin solid white cross; each cell is a complete scene with its subjects large, centred and fully inside the cell. "
 "The four scenes: (top left) %s (top right) %s (bottom left) %s (bottom right) %s ")
DEDE="an old grandfather with a bushy white moustache, flat grey cap and green knitted vest"
GIRL="a girl with two dark braids and a yellow sweater"
def job(n,p): return {"name":n,"prompt":p+" "+STYLE,"references":[]}
jobs=[
 job("photos3.png",GRID%(
  "a small round mint-green car ALONE on a quiet evening street, asleep: cartoon closed eyelids on its headlights, a striped nightcap on its roof, sleep bubbles; no people at all.",
  "a small round ordinary mint-green car with no face, "+DEDE+" asleep INSIDE on the driver seat seen through the open window, and a bright green parrot sitting awake on the car roof.",
  "a single round red party balloon with a string flying up alone in a blue sky above a green meadow; nothing else is in the sky and no people.",
  GIRL+" standing inside the basket of a big striped hot-air balloon high in the sky, and a small brown puppy with its front paws on the basket edge beside her.")),
 job("places.png",GRID%(
  "a very wide calm turquoise lake seen from a hill, with distant mountains; no boats, no buildings.",
  "one single tall snow-capped volcanic mountain rising above green plains; no lake, no buildings.",
  "a whole provincial city seen from high above with red roofs, streets and surrounding fields.",
  "an old stone arched bridge over a wide river in a town.")),
 job("scenes.png",GRID%(
  "a grand national parliament building of pale stone with tall columns and wide steps, seen from the front, without any flag or emblem.",
  "a small friendly gathering of five grown-up villagers sitting in a circle on cushions talking in a cosy room.",
  "a large elegant white state mansion with many windows standing in formal gardens on a hill, without any flag.",
  "a tiny wooden garden gazebo kiosk with a pointed roof among flowers in a back yard.")),
 job("market.png",GRID%(
  "a wooden market crate heaped with green-kernel pistachios, very large close view.",
  "a wooden market crate full of small green brussels sprouts, very large close view.",
  "a fluffy white cat with one blue eye and one amber eye sitting on a cushion, facing the viewer.",
  "a basket of brown coconuts with one coconut cut open, very large close view.")),
 job("town.png","One wide top-down slightly tilted illustrated map of a small town 1536x1024: three clearly separate wide streets, one round square with a fountain in the middle, a stone tower, a bridge over a small river, houses and trees; wide empty flat street surfaces where signs could be placed. No labels."),
 job("people.png","One image 1536x1024: an exact grid of 3 equal columns and 1 row of original animal characters, full body, facing the viewer, same size: (1) a lively young red squirrel reporter girl with a teal scarf holding a notepad and pencil, (2) a tall young white stork reporter boy with a brown satchel holding a vintage camera, (3) a small grey rabbit printing apprentice with a too-big ink-blue apron holding a blank card. "+KEY),
]
here=os.path.dirname(os.path.abspath(__file__))
json.dump({"project_root":"C:/Users/sekip/Desktop/MASAL-ACADEMY","project":"MASAL-ACADEMY","output":"games/grade-06/G06-03-17/art/drafts","max_jobs":6,"jobs":jobs},open(os.path.join(here,'imagegen-2.json'),'w',encoding='utf-8'),indent=1)
