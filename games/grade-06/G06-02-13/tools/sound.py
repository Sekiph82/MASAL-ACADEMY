import json, pathlib, subprocess, sys, tempfile, shutil
base=pathlib.Path(__file__).resolve().parents[1]
kit=pathlib.Path('tools/skills/masal-sfx')
songs=json.loads((kit/'presets/core.json').read_text('utf8'))['sounds']
songs=[x for x in songs if x['name'] in ['select','try-again','unlock','whoosh','level-complete']]
for x in songs:
 x['variations']=3
 x['vary']={'pitch':.025,'gain':.55}
songs.append(dict(name='prism',category='world',dur=.86,variations=3,vary={'pitch':.02,'gain':.5},caption='Işın aynaya çarptı',layers=[
 dict(type='tone',wave='sine',freq=f,freq_end=f*1.015,start=i*.065,dur=.46,gain=.45/(1+i*.25),harmonics=[[2,.12]],env=dict(a=.012,d=.35,s=0,r=.06)) for i,f in enumerate([523,784,1046,1568])],fx={'echo':{'time':.12,'fb':.16,'mix':.21}}))
f=base/'audio/recipes.json'
f.write_text(json.dumps({'version':1,'sounds':songs},ensure_ascii=False,indent=2),'utf8')
with tempfile.TemporaryDirectory(dir=base/'audio') as temp:
 subprocess.run([sys.executable,'-B',str(kit/'scripts/sfxgen.py'),'build',str(f),temp,'--formats','ogg','--seed','613'],check=True)
 out=base/'game/assets/audio'
 for ogg in pathlib.Path(temp).glob('*.ogg'):shutil.copyfile(ogg,out/ogg.name)
 data=json.loads((pathlib.Path(temp)/'audio-manifest.json').read_text('utf8'))
 for sound in data['sounds'].values():
  for variant in sound['variants']:variant.pop('master',None)
 (out/'audio-manifest.json').write_text(json.dumps(data,ensure_ascii=False,indent=2),'utf8')