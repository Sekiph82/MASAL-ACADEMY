import json, sys
OUT = 'C:/Users/sekip/Desktop/MASAL-ACADEMY/content/v9/math/factor-factory/part-A.json'
REPAIR = {'E_ROW_COL': 1, 'E_REMAINDER': 2, 'E_FACTOR_MULTIPLE': 2, 'E_NOT_FACTOR': 2, 'E_MISSING_PAIR': 3, 'E_STOP_EARLY': 3,
          'E_ONE_SELF': 3, 'E_DOUBLE_ROOT': 3, 'E_INVERSE': 4}
HELP = {'model': 'full', 'guided': 'full', 'guided_faded': 'on_request', 'diagnostic': 'on_request',
        'independent': 'none', 'transfer': 'none', 'case': 'none'}


def codes_in(x, out=None):
    out = set() if out is None else out
    if isinstance(x, dict):
        for k, v in x.items():
            if k == 'error' and isinstance(v, str):
                out.add(v)
            elif k == 'errors' and isinstance(v, dict):
                out.update(v.values())
            elif k == 'traps':
                for t in v:
                    out.add(t['error'])
            elif k != 'solutions':
                codes_in(v, out)
    elif isinstance(x, list):
        for v in x:
            codes_in(v, out)
    return out


TASKS = []


def T(id, level, phase, comps, skill, context, numbers, mechanic, cue, question, steps, inter, solution, hints, feedback,
      rubric=None):
    codes = codes_in(inter)
    assert set(feedback) == codes, (id, sorted(codes), sorted(feedback))
    TASKS.append({
        'id': id, 'level': level, 'phase': phase, 'outcomes': ['MAT.6.1.1'],
        'components': ['MAT.6.1.1.' + c for c in comps], 'skill': skill, 'context': context, 'numbers': numbers,
        'mechanic': mechanic, 'factoryCue': cue, 'question': question, 'steps': steps, 'interaction': inter,
        'solution': solution, 'rubric': rubric or [], 'hints': hints if HELP[phase] != 'none' else [],
        'feedback': feedback, 'repair': {c: REPAIR[c] for c in sorted(codes)}, 'help': HELP[phase], 'source': 'original'})


def A(*steps):
    return {'type': 'adimli', 'steps': list(steps)}


def C(text, expr=None):
    o = {'text': text, 'correct': True}
    if expr:
        o['expr'] = expr
    return o


def W(text, error, expr=None):
    o = {'text': text, 'error': error}
    if expr:
        o['expr'] = expr
    return o


exec(open(sys.argv[1], encoding='utf-8').read())

json.dump({'tasks': TASKS}, open(OUT, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
# uzunluk raporu
flags = []
for t in TASKS:
    def walk(n):
        yield n
        if n.get('type') == 'adimli':
            for s in n['steps']:
                yield s
    for n in walk(t['interaction']):
        if n.get('type') == 'secim':
            lens = [len(o['text']) for o in n['options']]
            ci = next(i for i, o in enumerate(n['options']) if o.get('correct'))
            f = lens[ci] == max(lens) and lens.count(max(lens)) == 1
            flags.append(f)
            print(t['id'], 'pos', ci, 'lens', lens, 'LONGEST' if f else '')
print(f'{sum(flags)}/{len(flags)} longest')
