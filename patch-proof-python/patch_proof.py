#!/usr/bin/env python3
"""Independent local Python unittest regression receipt tool. No repair engine or network."""
import argparse,hashlib,json,os,sys,time,unittest
from pathlib import Path
def digest(p):return hashlib.sha256(p.read_bytes()).hexdigest()
def safe(root,path):
    p=(root/path).resolve()
    if not p.is_relative_to(root) or not p.is_file():raise ValueError('File outside project or missing: '+str(path))
    return p
class Result(unittest.TestResult):
    def __init__(self):
        super().__init__();self.rows={}
    def put(self,test,status):
        name=test.id()
        if name in self.rows:raise ValueError('Duplicate test result '+name)
        self.rows[name]=status
    def addSuccess(self,t):super().addSuccess(t);self.put(t,'pass')
    def addFailure(self,t,e):super().addFailure(t,e);self.put(t,'fail')
    def addError(self,t,e):super().addError(t,e);self.put(t,'error')
    def addSkip(self,t,r):super().addSkip(t,r);self.put(t,'skip')
    def addExpectedFailure(self,t,e):super().addExpectedFailure(t,e);self.put(t,'expected_failure')
    def addUnexpectedSuccess(self,t):super().addUnexpectedSuccess(t);self.put(t,'unexpected_success')
    def addSubTest(self,t,sub,e):
        super().addSubTest(t,sub,e)
        if e is not None:self.rows[t.id()]='fail' if issubclass(e[0],t.failureException) else 'error'
def capture(project,tests,source):
    root=project.resolve();testdir=(root/tests).resolve()
    if not testdir.is_dir() or not testdir.is_relative_to(root):raise ValueError('Invalid tests directory')
    test_files={str(p.relative_to(root)):digest(safe(root,p.relative_to(root))) for p in sorted(testdir.rglob('*.py')) if p.is_file() and '__pycache__' not in p.parts}
    if not test_files:raise ValueError('No Python tests found')
    sources={n:digest(safe(root,n)) for n in source}
    if not sources or set(sources)&set(test_files):raise ValueError('Specify application sources, not tests')
    os.chdir(root);sys.path.insert(0,str(root));sys.dont_write_bytecode=True
    suite=unittest.defaultTestLoader.discover(str(testdir),pattern='test*.py')
    expected=suite.countTestCases()
    if expected<1:raise ValueError('No tests discovered')
    t0=time.monotonic();r=Result();suite.run(r)
    # Recheck the concrete tested input files. Test code can perform side effects; use disposable clones.
    if any(digest(safe(root,n))!=d for n,d in {**test_files,**sources}.items()):raise ValueError('Test execution changed a pinned source or test file')
    if len(r.rows)!=expected or r.testsRun!=expected:raise ValueError('Incomplete or ambiguous test discovery/execution')
    return {'schema':'metatropolous-patch-proof-v1','python':sys.version.split()[0],'tests_sha256':test_files,'sources_sha256':sources,'test_results':r.rows,'elapsed_seconds':round(time.monotonic()-t0,6),'scope':'locally captured unittest outcomes; not signed, not independent authentication'}
def compare(b,c,targets):
    if b.get('schema')!='metatropolous-patch-proof-v1' or c.get('schema')!=b['schema']:raise ValueError('Unexpected receipt schema')
    if b['python']!=c['python'] or b['tests_sha256']!=c['tests_sha256'] or not b['tests_sha256']:raise ValueError('Interpreter or test source identity differs')
    if set(b['sources_sha256'])!=set(c['sources_sha256']) or not b['sources_sha256']:raise ValueError('Pinned source set differs')
    a,d=b['test_results'],c['test_results']
    if set(a)!=set(d) or not a:raise ValueError('Discovered test identities differ')
    valid={'pass','fail','error','skip','expected_failure','unexpected_success'}
    if not set(a.values())<=valid or not set(d.values())<=valid:raise ValueError('Unknown test result status')
    if not targets or len(set(targets))!=len(targets) or not set(targets)<=set(a):raise ValueError('Specify exact failed baseline test ID(s)')
    target_ok=all(a[k] in ('fail','error') and d[k]=='pass' for k in targets)
    regressions=[k for k in a if a[k]=='pass' and d[k]!='pass']
    unpassed=[k for k in d if d[k]!='pass']
    source_changed=[k for k in b['sources_sha256'] if b['sources_sha256'][k]!=c['sources_sha256'][k]]
    accepted=bool(target_ok and not regressions and not unpassed and source_changed)
    return {'status':'bounded_candidate_passed' if accepted else 'not_passed','target_failures_reproduced_and_passed':target_ok,'regressions':regressions,'remaining_nonpass':unpassed,'changed_pinned_sources':source_changed,'test_count':len(a),'scope':'bounded identical unittest suite only; not proof of all bugs fixed, security, or causal correctness'}
def read(p):
    if p.stat().st_size>2_000_000:raise ValueError('Receipt exceeds size limit')
    return json.loads(p.read_text(encoding='utf-8'))
def write(p,r):
    with p.open('x',encoding='utf-8') as f:json.dump(r,f,indent=2);f.write('\n')
def main():
    p=argparse.ArgumentParser(description=__doc__,epilog="Commercial purchases: https://metatropolous.com/billing.html | 24-hour evaluation: https://metatropolous.com/evaluation.html | support: https://metatropolous.com/support.html")
    sub=p.add_subparsers(dest='cmd',required=True)
    a=sub.add_parser('capture');a.add_argument('project',type=Path);a.add_argument('--tests',default='tests');a.add_argument('--source',action='append',required=True);a.add_argument('--output',type=Path,required=True)
    b=sub.add_parser('compare');b.add_argument('baseline',type=Path);b.add_argument('candidate',type=Path);b.add_argument('--target',action='append',required=True);b.add_argument('--output',type=Path)
    v=p.parse_args()
    try:
        if v.cmd=='capture':
            out=v.output.resolve()
            if out.exists():raise ValueError('Output already exists; refusing overwrite')
            r=capture(v.project,v.tests,v.source);write(out,r);print(json.dumps(r,indent=2));return 0
        r=compare(read(v.baseline),read(v.candidate),v.target)
        if v.output:write(v.output,r)
        print(json.dumps(r,indent=2));return 0 if r['status']=='bounded_candidate_passed' else 1
    except (ValueError,OSError,KeyError,TypeError) as e:print('BLOCKED:',e,file=sys.stderr);return 2
if __name__=='__main__':sys.exit(main())
