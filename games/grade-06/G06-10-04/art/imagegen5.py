"""Alçak ve geniş uzak katman: üstünde gökyüzü ve bulut görünsün (python art/imagegen5.py > art/imagegen5.json)."""
import json
exec(open(__file__.replace('imagegen5.py', 'imagegen.py'), encoding='utf-8').read().split('jobs = [')[0])
P = ('Painted background element for a side-view game set in a Turkish hillside neighbourhood on a summer afternoon. A VERY LOW and VERY WIDE panorama strip of a distant hillside town, proportions about 6 to 1 (six times wider than tall), '
     'drawn as one horizontal band across the middle of the image from the left edge to the right edge: in the centre a narrow cobbled street climbs gently uphill away from the viewer between small receding houses with orange tile roofs, '
     'on both sides small distant houses, round treetops and dark cypresses on low rolling hills, one small minaret, soft atmospheric haze, lighter and bluer with distance. Uneven natural skyline, every building different, flat straight bottom edge. '
     'The band is only about one quarter of the image height; everything above and below the band is flat magenta.')
print(json.dumps({'project_root': '.', 'project': 'MASAL-ACADEMY', 'output': 'games/grade-06/G06-10-04/art/drafts', 'jobs': [{'name': 'far_low.png', 'prompt': STYLE + KEY + P, 'references': ['games/grade-06/G06-10-04/art/drafts/far_v2.png']}], 'max_jobs': 1}, indent=1))
