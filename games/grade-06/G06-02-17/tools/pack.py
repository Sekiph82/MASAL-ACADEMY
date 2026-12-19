"""Pack only the named CC0 meshes, preserving source materials and licence notices.
Run after extracting the four Kenney kits under art/source/_dl/<kit>.
"""
from pathlib import Path
from hashlib import sha256
import struct, json, shutil
root = Path(__file__).resolve().parents[1]
src, assets = root/'art/source', root/'game/assets'
kits = {
 'food-kit': ('kenney_food-kit','apple carrot'),
 'survival-kit': ('kenney_survival-kit','tree-log-small resource-stone fish grass barrel workbench floor'),
 'watercraft-kit': ('kenney_watercraft_kit_0','boat-sail-a boat-tug-a buoy buoy-flag'),
 'nature-kit': ('Nature%20Kit%20%282.1%29','tree_palmBend platform_beach rock_largeB plant_bush'),
}
def digest(data): return sha256(data).hexdigest()
def chunk(data,kind,fill=b'\0'):
    data += fill*((-len(data))%4)
    return struct.pack('<I4s',len(data),kind)+data
def compact(path):
    # Repack referenced views once, dropping tangents (no normal maps) and editor metadata.
    raw=path.read_bytes()
    size=struct.unpack_from('<I',raw,12)[0]
    j=json.loads(raw[20:20+size])
    binary=raw[28+size:]
    for mesh in j['meshes']:
        for p in mesh['primitives']:
            p['attributes'].pop('TANGENT',None)
    assert not j.get('animations') and not j.get('skins')
    oldA,oldB=j['accessors'],j['bufferViews']
    aMap,bMap={},{}
    j['accessors']=[];j['bufferViews']=[];buf=bytearray()
    def view(i):
        if i not in bMap:
            v=oldB[i];o=v.get('byteOffset',0);bMap[i]=len(j['bufferViews'])
            j['bufferViews'].append(dict(v,byteOffset=len(buf)))
            buf.extend(binary[o:o+v['byteLength']]);buf.extend(bytes(-len(buf)%4))
        return bMap[i]
    def accessor(i):
        if i not in aMap:
            aMap[i]=len(j['accessors']);a=oldA[i]
            j['accessors'].append(dict(a,bufferView=view(a['bufferView'])))
        return aMap[i]
    for mesh in j['meshes']:
        for p in mesh['primitives']:
            p['attributes']={k:accessor(i) for k,i in p['attributes'].items()}
            if 'indices' in p:p['indices']=accessor(p['indices'])
    for im in j.get('images',[]):
        assert im.pop('uri')=='Textures/colormap.png'
        png=(path.parent/'Textures/colormap.png').read_bytes()
        im.update(mimeType='image/png',bufferView=len(j['bufferViews']))
        j['bufferViews'].append(dict(buffer=0,byteOffset=len(buf),byteLength=len(png)))
        buf.extend(png)
    j['buffers']=[dict(byteLength=len(buf))]
    data=chunk(json.dumps(j,separators=(',',':')).encode(),b'JSON',b' ')+chunk(bytes(buf),b'BIN\0')
    return struct.pack('<4sII',b'glTF',2,len(data)+12)+data
models={}
for kit,(zipname,names) in kits.items():
    folder=src/'_dl'/kit
    shutil.copyfile(folder/'License.txt',src/(kit+'.txt'))
    for name in names.split():
        f=next(folder.rglob(name+'.glb'))
        out=compact(f)
        (assets/'models'/(name+'.glb')).write_bytes(out)
        models[name]=dict(kit=kit,file='https://opengameart.org/sites/default/files/'+zipname+'.zip',
            packSha256=digest((folder/'pack.zip').read_bytes()),originalSha256=digest(f.read_bytes()),member=f.relative_to(folder).as_posix())
models['character-female-c']=dict(kit='mini-characters',file='https://opengameart.org/sites/default/files/kenney_mini-characters_2.0.zip',
    packSha256='add348e98ab9e23d9973c4740ef2c5cceb229c742106aca2d56b30a8f1241bb7',derivation='9af5ffb / Mini Characters 2.0, gltf-transform 4.5.1 copy, dedup, prune, webp, resize')
(src/'models.json').write_text(json.dumps(models,indent=2)+'\n')
print(sum(p.stat().st_size for p in (assets/'models').glob('*.glb')), 'bytes')
