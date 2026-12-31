# İkinci tur taslaklarını keser (kullanım: python cut2.py)
import os, runpy
from PIL import Image
g=runpy.run_path(os.path.join(os.path.dirname(os.path.abspath(__file__)),'cut.py'))
D,OUT=g['D'],g['OUT']
g['photos']('photos3.png',['p3-araba-yalniz','p3-dede-papagan','p3-balon-yalniz','p3-kiz-kopek'])
g['photos']('places.png',['x-lake','x-mountain','x-city','x-river'])
g['photos']('scenes.png',['x-parliament','x-villagers','x-mansion','x-gazebo'])
g['photos']('market.png',['x-fistik','x-lahana','x-kedi','x-ceviz'])
g['sheet']('people.png',['sincap','leylek','pamuk'],460)
Image.open(os.path.join(D,'town.png')).convert('RGB').resize((1536,1024),Image.LANCZOS).save(os.path.join(OUT,'x-town.webp'),quality=80,method=6)
