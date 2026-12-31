# Üçüncü tur: cümle resimleri (n-*), yanlış baskı sahneleri (o-*), büyük araçlar (t-*). Kesim: cut3.py
import json, os
STYLE=("Art style: polished hand-painted 2.5D mobile-game illustration, warm light from upper left, soft volumetric shading, clean readable silhouettes, "
 "appealing for age 11-12, not babyish. Original designs only. Absolutely no text, no letters, no numbers, no flags, no logos, no watermark, no UI.")
KIDS="Recurring characters where a scene needs them: a girl with two dark braids and a yellow sweater, a boy with curly brown hair and a green hoodie, a grandfather with white moustache, flat grey cap and green vest, a young red squirrel reporter with a teal scarf, a tall white stork photographer with a brown satchel, a badger printer with green visor and ink-blue apron, a small grey rabbit apprentice."
# her satır: ad=sahne
NEWS="""2-kitap-bag=the girl buying one book at a bookshop counter, a new pencil already sticking out of her bag
2-kitap-ek=the boy pointing at a line inside a very large open book on a table
2-dolap-ek=a red winter coat hanging inside an open wooden wardrobe
2-agac-bag=a blossoming fruit tree standing behind blooming rose bushes
2-simit-bag=the boy buying a sesame bread ring from a street cart while holding a glass of yogurt drink
2-sokak-ek=the boy kicking a ball in a cobbled town street
3-ev=the girl studying at a desk in a cosy living room at home
3-okul=children playing ball in a schoolyard
3-sen=the girl in a garden holding up her palm asking the boy to wait
3-park=a small band of three musicians playing in a park
3-dayim=a moustached man resting on the porch of a village house
4-bilmem=the girl chewing a pencil in front of a completely blank sheet of paper
4-sanki=the boy in a scarf looking surprised at sudden snow and frost outside a window
4-duydum=the squirrel whispering news into the girl's ear with festival bunting and lanterns behind
4-cunku=a football lying in a puddle on an empty pitch in heavy rain
4-belki=the girl waiting at a window looking down an empty road in the evening
4-demek=the boy reading a newspaper with blank columns and nodding, eyebrows raised
4-oysa=a bright sunny picnic meadow with a closed umbrella lying unused
6-mac=a young team captain holding a football and a phone receiver
6-kitap=a librarian woman at a desk full of books holding a phone receiver
6-odev=a school class president boy with a notebook holding a phone receiver
6-takim=a coach with a whistle holding a phone receiver
6-hava=a gardener with a watering can looking up at clouds, phone receiver in hand
6-sut=a veterinarian woman with a kitten and a bowl of milk
6-yol=a school bus driver at the wheel of a yellow bus on a mountain road
7-hazir=a children's sports team in a huddle at a starting line
7-gelecek=the girl asking the boy a question at a garden gate
7-okuyor=a classroom of children quietly reading books
7-miydi=the girl and the boy looking puzzled over a plan map with pins
7-yorgun=a young runner bent over panting after a race
7-uzgun=a sad young goalkeeper sitting by the goalpost
14-suc=an old leather novel beside balance scales and a candle
14-leyla=two silhouettes of lovers from an old tale under a big desert moon with a camel caravan
14-milliyet=the grandfather reading a morning newspaper with blank columns with a glass of tea
14-mai=a blue inkwell and a black inkwell beside a closed novel on a windowsill
14-ben=the girl proudly writing in her own notebook at a desk
14-dergi=a library table covered with colourful magazines with blank covers
15-cumhuriyet=a school ceremony in a yard with red and white bunting and children holding flowers
15-anneler=the boy giving a wrapped present to his smiling mother
15-kurtulus=a museum hall exhibition with old swords, a military greatcoat and framed sepia photographs
15-ilkcag=a huge ancient parchment map hanging on a museum wall
15-lale=a garden full of red and yellow tulips with an old pavilion
15-kurban=the grandfather awake at a window at sunrise dressed in his best clothes
16-konyali=a new student boy waving shyly in front of a classroom
16-hicaz=a children's choir singing with a conductor
16-turkce=a teacher and children in a lesson in front of an empty green blackboard
16-amper=an electrician fitting a fuse into an open electrical box
16-avrupali=a group of visiting guests with cameras touring a school corridor
16-lira=a sesame bread ring on a canteen counter with a few plain coins
16-nihavent=a musician playing an oud in a warm room
17-tdk=a grand reading room filled with thick dictionaries
17-kg=a market scale weighing a heap of red apples
17-tbmm=a grand pale stone assembly building with tall columns
17-cm=the girl measuring a large leaf with a plain wooden ruler
17-abd=a large desk globe in a geography room
17-km=a long road winding to the horizon with small blank milestones
18-tdk=a courier delivering a very thick new dictionary to the badger
18-nato=an old radio on a desk beside a globe broadcasting news
18-cm=a carpenter's folding rule and a measuring stick on a workbench
18-unesco=ancient stone heritage ruins with tourists
18-kg=a baker looking into a nearly empty small flour sack
18-trt=a television crew with a big camera arriving at a school gate
18-vb=a handful of erasers and rulers on a school desk next to a box
18-m2=two children measuring a garden plot with a long tape
19-vb=a teacher handing out pencils and erasers to children
19-m2=a freshly painted square playing area in a schoolyard seen from above
19-cm=a ruler, a notebook and a pencil with the boy working out a measurement
19-alm=an open old bilingual dictionary with blank pages and a magnifying glass
19-tdk=a young paper seller holding up a newspaper with blank columns
19-cm3=a glass measuring jug of blue water beside small wooden cubes
5-aksam=the two football teams celebrating under floodlights in the evening
5-yarin=chairs and a small stage being set up in a school garden"""
OOPS="""kitap-bag=the girl standing INSIDE a gigantic open book as if it were a shop, paying at a tiny counter between the giant pages
kitap-ek=a surprised book with eyes and little arms holding a pencil and writing by itself
dolap=a sad wooden wardrobe with eyes left behind alone on a pavement next to a forgotten coat, people walking away
simit=the boy and a seller sitting inside the hole of a gigantic sesame bread ring as if it were a shop
sokak=a cobbled street that has grown two legs and is dancing, houses wobbling, the boy astonished
ev=a little house with a face wearing round glasses studying a book at a giant desk
gemi=a ship sawn exactly into two halves floating apart, a puzzled stork captain standing on one half
kale=a small stone castle with legs running away across a field, a child chasing it
okul=a school building with arms and legs playing football with the children
tabela=villagers bursting into laughter and pointing at a crooked blank wooden sign that a painter has just hung
postaci=a postman completely lost, scratching his head among many blank signposts pointing in all directions
pazar=a market customer scratching her head and staring at a crate with a blank dangling label
harfler=a doorman in uniform juggling blank shiny brass tiles falling off a grand door plate
kutuphane=a flustered librarian searching wildly through tall shelves with books flying
takvim=blank calendar pages blowing away in a gust from a wall while the girl tries to catch them
koro=a choir singer holding sheet music upside down while the others look shocked
leylek=the stork photographer proudly photographing the back end of a duck while a football match happens behind him
telefon=the squirrel reporter hopelessly tangled in a long curly telephone cord
daktilo=an old typewriter exploding its round keys into the air while the squirrel ducks
lehim=a soldering iron smoking and sparking wildly while the badger coughs and waves the smoke
okur=a reader in an armchair scratching his head, holding a newspaper upside down
mercek=an old owl reader squinting through a huge magnifying glass at a tiny slip of paper
kulak=the stork covering its ears with both wings, wincing
basmurettip=a stern old tortoise chief proofreader in spectacles frowning and holding up a giant red pencil
kalabalik=a town crowd in a square pointing at a giant newspaper with blank columns and laughing
kagit=the rabbit apprentice buried up to the ears in a mountain of crumpled printed paper
boya=a sign painter who has painted a big red stripe across his own nose, looking cross-eyed"""
TOOLS="""cark=one huge brass selector wheel on a walnut stand seen straight from the front, filling the frame, its large round face completely plain and blank
lehim=a long steel soldering rail on a workbench seen straight from above, spanning the full width, with a soldering iron and a small flame at one side, the middle of the rail empty
telefon=a huge old black-and-brass rotary telephone seen straight from the front, filling the frame, its large round dial face completely plain without holes or numbers
daktilo=a big old typewriter seen straight from the front, a tall completely blank sheet of paper standing in the top half, the bottom half a wide flat dark empty key bed with no keys
raf=a wooden library bookshelf seen straight from the front with books with plain spines at both sides and a wide empty gap in the middle of the middle shelf
takvim=a big wooden desk calendar machine seen straight from the front with a wide empty cream panel in the middle and brass rings on top
kasa=a printer's lead type tray seen straight from above, a wide empty dark walnut bed in the middle with small metal type pieces in little compartments around the edges
zimba=a huge cast-iron hand stamping press seen straight from the front, with a wide empty flat steel bed in the lower half
cetvel=a newspaper layout board seen straight from above, a wide completely blank cream column in the middle and a long brass measuring ruler along the bottom edge
prova=a proofreader's slanted desk seen from above with one big completely blank sheet of paper in the middle, a red pencil and a lamp at the edges"""
def lines(t): return [l.split('=',1) for l in t.strip().split('\n')]
def chunk(a,n): return [a[i:i+n] for i in range(0,len(a),n)]
def sheet(name,cells,cols,extra):
    rows=cols; cw,ch=1536//cols,1024//rows
    pad=cells+[['bos','a calm empty wall of the print shop']]*(cols*rows-len(cells))
    scenes=' '.join(f"(row {i//cols+1}, column {i%cols+1}) {d}." for i,(_,d) in enumerate(pad))
    return {"name":name,"prompt":f"One image 1536x1024 split into an exact {cols}x{rows} grid of {cols*rows} separate illustrations, each cell exactly {cw}x{ch}, separated only by thin straight solid white grid lines; each cell is a complete scene with its subject large, centred and fully inside the cell. {extra} The scenes: {scenes} {STYLE}","references":[]}
jobs=[];index={}
for pre,table,cols,extra in (('n',NEWS,3,KIDS),('o',OOPS,3,KIDS+' These are comic, exaggerated, friendly moments.'),('t',TOOLS,2,'Each cell shows one printing-house tool as a large real object against a dark walnut wall, strictly frontal with no perspective tilt.')):
    for i,c in enumerate(chunk(lines(table),cols*cols)):
        nm=f'{pre}{i+1}.png'; jobs.append(sheet(nm,c,cols,extra)); index[nm]=[f'{pre}-{k}' for k,_ in c]
here=os.path.dirname(os.path.abspath(__file__))
json.dump({"project_root":"C:/Users/sekip/Desktop/MASAL-ACADEMY","project":"MASAL-ACADEMY","output":"games/grade-06/G06-03-17/art/drafts","max_jobs":len(jobs),"jobs":jobs},open(os.path.join(here,'imagegen-3.json'),'w',encoding='utf-8'),indent=1)
json.dump(index,open(os.path.join(here,'sheets3.json'),'w'),indent=1)
print(len(jobs),[j['name'] for j in jobs])
