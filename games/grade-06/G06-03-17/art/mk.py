import json
STYLE=("Art style: polished hand-painted 2.5D mobile-game illustration, warm lamp light from upper left, soft volumetric shading, rich walnut wood, brass, cream paper and deep ink-blue materials, clean readable silhouettes, "
 "appealing for age 11-12, not babyish. Original designs only. No text, no letters, no numbers, no logos, no watermark, no UI.")
KEY=("The whole background is one perfectly flat uniform pure magenta #FF00FF with no gradient, no shadow and no texture; never use magenta or pink-purple inside the objects. "
 "Every object is fully inside its own grid cell with a wide clear magenta margin and touches nothing else. No grid lines, no frames. ")
GRID=("One image 1536x1024 split into an exact 2x2 grid of four separate news illustrations, each cell exactly 768x512, separated only by a straight thin solid white cross; each cell is a complete scene with its subjects large, centred and fully inside the cell. "
 "The four scenes: (top left) %s (top right) %s (bottom left) %s (bottom right) %s ")
DEDE="an old grandfather with a bushy white moustache, flat grey cap and green knitted vest"
def job(n,p): return {"name":n,"prompt":p+" "+STYLE,"references":[]}
jobs=[
 job("bg.png","One wide landscape game background 1536x1024: the inside of a small old school-newspaper printing house at night, seen straight from the front: a tall window with a deep blue starry sky and a moon at the upper left, hanging brass lamps, wooden type cabinets with many small drawers on the left edge, a big cast-iron printing press with flywheel at the right edge, stacks of newsprint and ink pots near the floor, a long walnut workbench across the bottom fifth. The whole centre is a calm, softly blurred, evenly lit plaster wall with nothing on it. No characters."),
 job("kursun.png","One image 1536x1024: an exact grid of 4 equal columns and 1 row, the same original character in every cell, full body, facing the viewer, same size and proportions: a friendly badger printer with a black and white striped face, small round brass spectacles, a green eyeshade visor, an ink-stained dark blue work apron, rolled cream shirt sleeves. (1) standing calmly and smiling, holding a small composing stick, (2) cheering with both arms up, holding a freshly printed blank newspaper, (3) surprised and puzzled, spectacles slipping, one paw on the cheek, (4) pointing to the side with one paw and explaining. "+KEY),
 job("photos1.png",GRID%(
  "a small round mint-green car parked on a quiet street, and "+DEDE+" asleep INSIDE the car on the driver seat, visible through the open window, head resting back; the car is a perfectly ordinary car with no face.",
  DEDE+" asleep sitting on a park bench, and beside him a small round mint-green car that is ALSO asleep: cartoon closed eyelids on its headlights, a striped nightcap on its roof, little sleep bubbles.",
  "a tiny grey mouse sleeping curled up ON TOP of the back of a very big fluffy orange cat; the cat is wide awake with open eyes and a surprised look.",
  "a fluffy orange cat sleeping curled up on a rug, and next to it a brown puppy that is also sleeping; both asleep with closed eyes, nobody on top of anybody.")),
 job("photos2.png",GRID%(
  "a cheerful girl with two dark braids and a yellow sweater flying high in the sky standing inside the basket of a big striped hot-air balloon, waving, small town far below.",
  "a girl with two dark braids and a yellow sweater standing on a green hill holding a string, a colourful kite flying in the sky, and a loose red party balloon ALSO flying up beside the kite; her feet are firmly on the grass.",
  "a happy old grandmother with a white bun and a red cardigan dancing on the open deck of a calm white passenger ferry on the sea; the ferry is an ordinary boat without a face.",
  "a white passenger ferry that is itself dancing: cartoon happy face on its hull, hopping and tilting on the waves with musical swirls, while a happy old grandmother with a white bun and a red cardigan dances on the stone quay next to it.")),
 job("parts.png","One image 1536x1024: an exact grid of 3 equal columns and 1 row. (1) a compact vintage hand printing press made of black cast iron and brass, with one very large red-handled lever raised, seen straight from the front. (2) a wooden-handled black ink roller. (3) a brass desk bell with a red ribbon. "+KEY),
]
json.dump({"project_root":"C:/Users/sekip/Desktop/MASAL-ACADEMY","project":"MASAL-ACADEMY","output":"games/grade-06/G06-03-17/art/drafts","max_jobs":5,"jobs":jobs},open('games/grade-06/G06-03-17/art/imagegen-1.json','w',encoding='utf-8'),indent=1)
