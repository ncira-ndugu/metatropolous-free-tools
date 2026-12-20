"""Independent deterministic spatial fixture; not a game engine or CCE."""
import json, math
from pathlib import Path
HERE=Path(__file__).resolve().parent
MODES={
 '1d-line':(1,[1,0,0]),
 '2d-side':(2,[0.8,-0.6,0]),
 '2d-top-down':(2,[0.6,0.8,0]),
 '2d-grid':(2,[0,1,0]),
 '2d-isometric-world':(2,[-0.6,0.8,0]),
 '2.5d-plane':(3,[0.6,0,0.8]),
 '3d-spatial':(3,[2/3,1/3,2/3]),
 '3d-vertical':(3,[0,1,0])
}
def observe(f, direction):
    o=dict.fromkeys(('sight','sound','hearing','touch','smell','taste','awareness'),'unknown')
    if not f['authorized']:return o
    o['awareness']='yes' if f['mission_done'] else 'no'
    if not f['available']:return o
    p=[f['distance']*x for x in direction]
    d=math.sqrt(sum(x*x for x in p))
    # Wall occupies a narrow interval along the line to the target; no global truth fed to result.
    pos=d/2 if f['wall'] else -3000
    blocked=pos+5>0 and pos-5<d
    gaze=direction if f['facing'] else [-x for x in direction]
    dot=sum(a*b for a,b in zip(p,gaze))
    contact=d<=20
    def yn(v):return 'yes' if v else 'no'
    o.update(sight=yn(d<=240 and dot>0 and f['light']>=.25 and not blocked),sound=yn(f['emission']>0),
      hearing=yn(f['emission']/(1+d/60)*(.2 if blocked else 1)>=.30) if f['hear_allowed'] else 'unknown',
      smell=yn(f['odor']/(1+d/65)*(1 if f['downwind'] else .2)*(.2 if blocked else 1)>=.25),touch=yn(contact))
    if contact and f['sampled'] and f['sample_actor']=='Scout' and f['sample_revision']==f['material_revision']:o['taste']='sweet'
    return o
def run():
    cases=json.loads((HERE/'cases.json').read_text())['cases']
    out=[]
    for mode,(dim,vec) in MODES.items():
        for c in cases:
            o=observe(c['input'],vec)
            out.append({'mode':mode,'id':c['id'],'observed':o,'passed':o==c['expected']})
    return {'schema':'metatropolous-dimensional-qa-v1','engine':'python-analytic-reference','results':out}
if __name__=='__main__':
    r=run();print(json.dumps(r));raise SystemExit(0 if all(x['passed'] for x in r['results']) else 1)
