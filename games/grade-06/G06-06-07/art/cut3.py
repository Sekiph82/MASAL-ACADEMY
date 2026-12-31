# Bölüm 2-5 taslaklarını keser -> game/assets/*.webp (kullanım: python cut3.py). cut.py'deki anahtarlama ve kesim işlevlerini kullanır.
import os
exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'cut.py'), encoding='utf-8').read().split("for n in ['bg-street'")[0])
for n in ['bg-map', 'bg-ramp', 'bg-night', 'bg-door', 'bg-table', 'bg-hill', 'bg-library', 'bg-workshop', 'bg-living']: bg(n)
sheet('people2.png', [['sevim-sakin', 'sevim-ucurtma', 'leyla-saskin', 'leyla-gulen'], ['hasan-sepet', 'hasan-gulen', 'kemal-sakin', 'kemal-gulen']], 520)
sheet('items2.png', [['i-sandalye', 'i-cay', 'i-parca', 'i-saksi', 'i-cicek'], ['i-supurge', 'i-tahta', 'i-ince', 'i-bulut', 'i-fide']], 300, same=False)
sheet('items3.png', [['i-corba', 'i-not', 'i-tabure', 'i-anahtar', 'i-conta'], ['i-bant', 'i-boru', 'i-ayrac', 'i-cocukkitap', 'i-kalinkitap']], 260, same=False)
sheet('items4.png', [['t-corba', 't-salata', 't-meyve', 't-ekmek', 't-pilav'], ['s-kamis', 's-taban', 's-yarim', 's-sepet', 'kedi-evi']], 300, same=False)
sheet('rewards.png', [['r-lamba', 'r-agac', 'r-cesme', 'r-cicek'], ['r-komsular', 'r-bayrak', 'r-tezgah', 'r-sofra']], 360, same=False)
print(len(os.listdir(OUT)))
