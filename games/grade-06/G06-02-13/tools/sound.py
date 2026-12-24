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
# Sakin saray ezgisi: üç adet 8 saniyelik cümle, oyun sırayla çalar. Vuruş ve hız baskısı yok.
notes=[293.66,349.23,392,440,523.25,587.33,698.46]
for part,(line,root) in enumerate([([0,3,4,2],146.83),([1,3,5,4],116.54),([5,4,2,0],130.81)],1):
 pluck=[dict(type='tone',wave='triangle',freq=notes[n],start=round(.1+i*1.5,2),dur=1.9,gain=.3,harmonics=[[2,.18],[3,.06]],filter={'type':'lowpass','f0':2600,'f1':900},env=dict(a=.006,d=1.7,s=0,r=.15)) for i,n in enumerate(line)]
 pluck+=[dict(type='tone',wave='sine',freq=notes[n]*2,start=.85+k*3,dur=1.6,gain=.09,env=dict(a=.02,d=1.4,s=0,r=.15)) for k,n in enumerate([line[2],line[1]])]
 pluck.append(dict(type='tone',wave='sine',freq=root,start=0,dur=7.6,gain=.15,vib_rate=.2,vib_depth=.002,harmonics=[[1.5,.5],[2,.25]],env=dict(a=1.6,d=.5,s=.8,r=2.6)))
 songs.append(dict(name=f'music-{part}',category='music',dur=8,note='sakin saray ezgisi, cümle '+str(part),layers=pluck,fx={'echo':{'time':.375,'fb':.3,'mix':.22}}))
songs.append(dict(name='ambience-palace',category='ambience',dur=6.6,loop=True,loop_xfade=1.2,note='taş salon, uzak ışık tınısı',layers=[
 dict(type='noise',color='brown',gain=.45,filter={'type':'lowpass','f0':320},env=dict(a=.001,d=0,s=1,r=.001)),
 dict(type='tone',wave='sine',freq=98,gain=.09,vib_rate=.2,vib_depth=.01,env=dict(a=.001,d=0,s=1,r=.001)),
 dict(type='tone',wave='sine',freq=1174.7,start=2.1,dur=2.4,gain=.02,env=dict(a=.7,d=1.4,s=0,r=.3)),
 dict(type='tone',wave='sine',freq=1568,start=4.2,dur=2.2,gain=.016,env=dict(a=.7,d=1.2,s=0,r=.3))]))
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