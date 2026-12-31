# Gerekli sesleri build klasöründen oyuna alır: python collect.py <build-klasörü>
import json, shutil, sys, os
src=sys.argv[1]; here=os.path.dirname(os.path.abspath(__file__)); out=os.path.join(here,'..','game','assets','audio')
m=json.load(open(os.path.join(src,'audio-manifest.json'),encoding='utf-8'))
want=['cut','join','press','correct','try-again','hint','level-complete']
keep={k:m['sounds'][k] for k in want}
for s in keep.values():
    for v in s['variants']:
        v.pop('master',None); shutil.copy(os.path.join(src,v['ogg']['path']),out)
json.dump({'version':1,'sounds':keep},open(os.path.join(out,'audio-manifest.json'),'w',encoding='utf-8'),ensure_ascii=False,indent=1)
print('ok',len(keep))
