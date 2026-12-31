"""İkinci tur görsel istemleri: her biri ayrı manifest (imagegen-<ad>.json). python art/gen.py"""
import json
from pathlib import Path

R = Path(__file__).parent
SHEET = ("Character sprite sheet, 1536x1024, on a perfectly flat uniform pure chroma-key green #00FF00 background with no gradient and no green anywhere on the people or instruments, an exact grid of 4 equal columns and 2 equal rows, exactly one full-body musician centred in each cell, standing or seated as said, fully inside the cell with clear margin, nothing overlapping between cells, no lines, no frames, no ground, no cast shadow. Polished modern animated-film style, clean crisp edges, warm light from upper left, friendly, lively and dignified, not babyish, original characters, a mix of women and men, adults. {outfit} Every instrument is large, clearly visible and accurately shaped. Row 1 from left: (1) {a}; (2) {b}; (3) {c}; (4) {d}. Row 2 from left: (5) {e}; (6) {f}; (7) {g}; (8) {h}. No text, no letters, no numbers, no logos, no flags, no watermark.")
EIGHT = ["playing a Turkish kos: one very large single copper kettle drum standing on a low wooden stand, struck with one big beater",
         "playing Turkish nakkare: a pair of very small copper kettle drums on a small stand, struck with two thin sticks",
         "playing a Turkish zurna: a straight conical wooden shawm with a flared bell, blown with puffed cheeks",
         "playing a Turkish davul: a big double-headed wooden bass drum on a strap, thick beater in one hand and thin stick in the other",
         "playing zil: a pair of round bronze hand cymbals held apart", "playing a brass trumpet with three piston valves",
         "playing a large brass tuba with a big upward bell", "playing a snare drum hung at the waist with two wooden sticks"]
NEUTRAL = "All eight wear the SAME plain modern rehearsal outfit: cream collared shirt, dark burgundy waistcoat, dark trousers, no hat."
SHEETS = {
    'mehter': ("All eight wear the SAME historical Ottoman mehter military band dress: long bright red robe over a cream inner robe, wide sash at the waist, red baggy trousers, flat yellow leather shoes, and a tall headdress made of a purple quilted cap wound with a white cloth turban. Men and women alike wear the full dress.", EIGHT),
    'bando': ("All eight wear the SAME modern ceremonial brass band parade uniform: navy blue high-collared tunic with gold buttons and gold shoulder cords, navy trousers with a gold side stripe, black shoes, navy peaked cap. No badges with text.", EIGHT),
    'halk': (NEUTRAL, ["playing a Turkish baglama (saz): long-necked lute with a pear-shaped wooden bowl, held across the body", "playing a Turkish cura: a very small long-necked saz, much smaller than a baglama",
              "playing a Turkish kaval: a long wooden end-blown shepherd flute held downwards", "playing a Turkish Black Sea kemence: small narrow boat-shaped three-string fiddle held upright, bowed",
              "playing a Turkish kabak kemane: a spike fiddle whose round body is a gourd, resting upright on the knee, bowed, seated on a stool", "playing a def: a large round frame drum with small metal jingles",
              "playing a darbuka: a goblet drum held under the arm", "playing an ud: fretless short-necked lute with a large round wooden back and bent-back pegbox, seated on a stool"]),
    'sanat': (NEUTRAL, ["playing a Turkish kanun: a flat trapezoid zither resting on the lap, plucked with finger picks, seated", "playing a violin (keman) upright on the shoulder",
              "playing a Turkish tambur: a lute with a very long thin neck and a round hemispherical bowl, seated", "playing a clarinet (Turkish G clarinet)",
              "playing a Turkish ney: a long end-blown reed flute held obliquely", "playing a rebap: a small round-bodied spike fiddle with a long neck held upright on the knee, bowed, seated",
              "playing a bendir: a large plain frame drum without jingles held upright", "playing Turkish kudum: a pair of small leather-covered copper kettle drums on a low cushion stand, struck with two slim sticks, seated"]),
    'modern': ("The players wear lively modern concert clothes in different warm colours, age-appropriate, no logos.",
               ["a singer singing into a stand microphone, one hand raised", "playing an electric guitar with a cable", "playing a drum kit, seated, with bass drum, snare and cymbal",
                "playing a double bass standing", "playing a golden saxophone", "playing an electric keyboard on a stand",
                "a young folk dancer in mid-step with arms raised, in simple modern clothes, no instrument", "a second young folk dancer in mid-step with a handkerchief in one hand, no instrument"]),
}
SINGERS = ["a man singing with closed eyes and one hand on his chest, plain long-sleeved charcoal shirt buttoned to the neck and dark trousers", "a woman singing calmly with hands folded, plain modest long-sleeved navy blue long dress, hair tied back", "a man singing a folk song with one hand open forward, cream collared shirt, brown waistcoat, dark trousers", "a woman singing a folk song with one hand on her chest, cream blouse with long sleeves, dark green long skirt", "a woman art-music singer standing upright with hands clasped, elegant modest long-sleeved deep purple long dress", "a man art-music singer standing upright, dark suit, white shirt and dark tie", "an older man singing gently, plain long-sleeved dark grey collarless shirt and dark trousers", "a young woman singing gently, plain long-sleeved dark teal tunic and dark trousers"]
SHEETS['singers'] = ("All eight are SINGERS only: no instrument, no microphone, no stand, no costume of any religion, no hat; calm and dignified.", SINGERS)
SCENE = ("Wide 16:9 game background, polished modern animated-film style, rich and warm, no people, no animals, no text, no letters, no numbers, no flags, no portraits, no logos, no watermark. The lower 45 percent is a calm open floor where game characters will stand. ")
SCENES = {
    'koy': "An Anatolian village square at golden evening for a folk festival: stone houses with wooden balconies, a big plane tree, a fountain, strings of lanterns, hills behind, paved open floor.",
    'fasil': "An elegant old Istanbul music salon at night: tall arched windows showing the Bosphorus and a lit skyline, patterned carpet, low cushioned benches along the back wall, brass lamps, warm wood.",
    'avlu': "A quiet, respectful stone courtyard of an old Anatolian lodge at dusk: arcade with slender columns, a small marble pool, cypress trees, soft oil lamps, plain mats on the floor. Calm and dignified. No religious figures, no writing.",
    'arsiv': "A cheerful old music archive room: tall wooden shelves with record boxes and bound notebooks without writing, a big empty cork board, a vintage gramophone, a desk lamp, wooden floor.",
    'sahne': "A lively open-air concert stage at night in a town park: colourful stage lights and beams, speakers, amplifiers, strings of bulbs, wooden stage floor, violet and teal sky.",
}
def manifest(name, prompt):
    (R / f'imagegen-{name}.json').write_text(json.dumps({'project_root': '.', 'project': 'MASAL-ACADEMY', 'output': 'games/grade-06/G06-09-07/art/drafts', 'max_jobs': 1, 'jobs': [{'name': f'{name}.png', 'prompt': prompt, 'references': []}]}, indent=1) + '\n', encoding='utf-8')
for name, (outfit, items) in SHEETS.items():
    manifest(name, SHEET.format(outfit=outfit, **dict(zip('abcdefgh', items))))
for name, text in SCENES.items():
    manifest(name, SCENE + text)
print(len(SHEETS) + len(SCENES))
