import json
from fractions import Fraction
from pathlib import Path

def validate():
    source = json.loads(Path(__file__).with_name('tasks.json').read_text(encoding='utf-8'))
    tasks = source['tasks']
    assert len(tasks) == len({t['obj'] for t in tasks}) == len({t['id'] for t in tasks}) == 6
    for t in tasks:
        assert t['act'][-3:] == ['flag','release','observe'] and t['does'] and t['rights']=='original'
        assert t['levelId'] == source['gameId']+'-L01'
        assert 0 < t['v'] <= 160 and t['v']%10==0 and t['m']>0
        assert Fraction(t['m'],t['v']) == Fraction(str(t['d']))
        assert t['result'] == ('float' if t['m']<t['v'] else 'sink' if t['m']>t['v'] else 'stay')
    assert tasks[0]['m']==tasks[1]['m'] and tasks[0]['v']>tasks[1]['v']
    assert {t['result'] for t in tasks if t['phase']=='independent'}=={'float','sink'}
    return tasks

if __name__ == '__main__':
    print('OK',len(validate()),'özgün görev')
