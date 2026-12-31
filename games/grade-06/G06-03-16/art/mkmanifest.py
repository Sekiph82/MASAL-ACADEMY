import os, json, hashlib
base=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','game','assets'); out=[]
for d,_,fs in os.walk(base):
    for f in sorted(fs):
        if f=='manifest.json': continue
        p=os.path.join(d,f); rel=os.path.relpath(p,base).replace(os.sep,'/')
        if rel.startswith('fonts/'): kind,src='font',{"kind":"reuse","url":"https://fontsource.org/fonts/atkinson-hyperlegible-next/about","author":"Braille Institute of America","license":"OFL-1.1"}
        elif rel.startswith('audio/'): kind,src='audio',{"kind":"generated","tool":"masal-sfx sfxgen.py","recipes":"audio/recipes.json","license":"owner"}
        elif f in ("p-kar.webp","p-su.webp","p-at.webp","p-kitap.webp","p-agac.webp","p-kanat.webp","p-top.webp","p-kopek.webp","p-corap.webp","p-sepet.webp","p-cocuk.webp"): kind,src='image',{"kind":"generated","tool":"codex-imagegen","manifest":"art/imagegen-3.json","license":"codex-imagegen-owner"}
        elif f.startswith("p-yolcu"): kind,src='image',{"kind":"generated","tool":"codex-imagegen","manifest":"art/imagegen-5.json","license":"codex-imagegen-owner"}
        elif f.startswith(("yutak-","koruk","p-kase")): kind,src='image',{"kind":"generated","tool":"codex-imagegen","manifest":"art/imagegen-4.json","license":"codex-imagegen-owner"}
        else: kind,src='image',{"kind":"generated","tool":"codex-imagegen","manifest":"art/imagegen-2.json" if f.startswith(("bg-","p-gozlukcu","p-kitapci","p-kitaplik")) else "art/imagegen-1.json","license":"codex-imagegen-owner"}
        out.append({"path":rel,"kind":kind,"source":{**src,"sha256":hashlib.sha256(open(p,'rb').read()).hexdigest()}})
json.dump({"version":1,"assets":out},open(os.path.join(base,'manifest.json'),'w'),indent=1)
print(len(out))
