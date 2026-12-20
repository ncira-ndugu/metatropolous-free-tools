#!/usr/bin/env python3
"""Compare actual engine-produced observations to independent public NPC QA fixtures."""
import argparse,json,sys
from pathlib import Path
FIX=Path(__file__).with_name('cases.json')
def verify(observations):
    cases=json.loads(FIX.read_text(encoding='utf-8'))
    expected={c['id']:c['expected'] for c in cases['cases']}
    if not isinstance(observations,dict) or observations.get('schema')!='metatropolous-npc-qa-results-v1' or not isinstance(observations.get('results'),list):
        raise ValueError('Expected metatropolous-npc-qa-results-v1 report')
    got={}
    for row in observations['results']:
        if not isinstance(row,dict) or not isinstance(row.get('id'),str) or row['id'] in got or row['id'] not in expected or not isinstance(row.get('observed'),dict):
            raise ValueError('Unexpected, malformed or repeated result row')
        if set(row['observed'])!=set(cases['channels']):
            raise ValueError('Each observed row must contain the seven channels')
        got[row['id']]=row['observed']
    differences=[]
    for cid,want in expected.items():
        if cid not in got:
            differences.append({'id':cid,'missing':True});continue
        for k,v in want.items():
            if got[cid].get(k)!=v:
                differences.append({'id':cid,'channel':k,'expected':v,'observed':got[cid].get(k)})
    failed={x['id'] for x in differences}
    return {'status':'passed' if not differences else 'failed','scope':'comparison only; authenticity of engine observations is not established by this tool','cases_passed':len(expected)-len(failed),'cases_total':len(expected),'differences':differences}
def main():
    p=argparse.ArgumentParser(description=__doc__,epilog="Commercial purchases: https://metatropolous.com/billing.html | 24-hour evaluation: https://metatropolous.com/evaluation.html | support: https://metatropolous.com/support.html")
    p.add_argument('report',type=Path);p.add_argument('--output',type=Path)
    a=p.parse_args()
    try:
        if a.report.stat().st_size>1_000_000:raise ValueError('Report exceeds 1 MB limit')
        r=verify(json.loads(a.report.read_text(encoding='utf-8')))
        raw=json.dumps(r,indent=2)+'\n'
        if a.output:
            with a.output.open('x',encoding='utf-8') as f:f.write(raw)
        print(raw,end='');return 0 if r['status']=='passed' else 1
    except (ValueError,OSError) as exc:print('BLOCKED:',exc,file=sys.stderr);return 2
if __name__=='__main__':sys.exit(main())
