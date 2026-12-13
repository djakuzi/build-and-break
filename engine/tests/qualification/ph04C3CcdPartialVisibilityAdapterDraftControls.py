"""Replay observed read-only projections and test synthetic adapter bindings."""
import copy
import json
import pathlib
from ph04C3CcdAdmissionObserverModelDraftControls import SCOPE,NOW,snapshot,request
from ph04C3CcdAdmissionObserverModelDraft import verify_snapshot
from ph04C3CcdPartialVisibilityAdapterDraft import project_visible,bind_fixture,IDENTITY,JOBS
count=0
def check(ok):
    global count
    if not ok:raise AssertionError('adapter control '+str(count+1))
    count+=1
def deny(fn):
    try:fn()
    except ValueError:check(True)
    else:raise AssertionError('unexpected adapter acceptance')

def raw(s):
    r=dict(id=int(s['run_id']),path=s['workflow'],head_sha=s['head'],
           head_branch=s['ref'].removeprefix('refs/heads/'),run_attempt=int(s['attempt']),
           event=s['event'],status=s['status'],conclusion=s['conclusion'],
           repository={'full_name':s['repo']},head_repository={'full_name':s['repo']},
           head_commit={'id':s['head']})
    p={'total_count':len(s['jobs']),'jobs':[dict(name=j['name'],id=int(j['id']),run_id=int(j['run_id']),
       head_sha=s['head'],run_attempt=int(j['attempt']),status=j['status'],conclusion=j['conclusion'])
       for j in s['jobs']]}
    return r,p

expected={k:SCOPE[k] for k in IDENTITY}
source={k:SCOPE[k] for k in ('before','head','workflow_blob')}
s=snapshot();s['jobs']=s['jobs'][:1]
r,p=raw(s);req=request(s,'inventory');bindings={req['job_id']:req['instance']}
facts=project_visible(r,p,expected,JOBS,NOW)
check(facts['unknown']==sorted(set(JOBS)-{'inventory'}))
check('instance' not in facts['jobs'][0] and 'before' not in facts and 'workflow_blob' not in facts)
check(bind_fixture(SCOPE,r,p,source,bindings,NOW)==s)
check(set(verify_snapshot(SCOPE,bind_fixture(SCOPE,r,p,source,bindings,NOW),req,NOW))=={'inventory'})
deny(lambda:verify_snapshot(SCOPE,bind_fixture(SCOPE,r,p,source,{},NOW),req,NOW))
for k,v in [('id',True),('id',124),('path','other'),('head_sha','f'*40),('head_branch','main'),
            ('run_attempt',2),('event','workflow_dispatch'),('status','queued'),('conclusion','failure'),
            ('repository',{'full_name':'other/repo'}),('head_repository',{'full_name':'other/repo'}),
            ('head_commit',{'id':'f'*40}),('repository',None)]:
    deny(lambda k=k,v=v:project_visible({**r,k:v},p,expected,JOBS,NOW))
for k in r:
    x=dict(r);x.pop(k);deny(lambda x=x:project_visible(x,p,expected,JOBS,NOW))
for bad in (0,2,True,'1'):
    deny(lambda bad=bad:project_visible(r,{**p,'total_count':bad},expected,JOBS,NOW))
for k,v in [('id',True),('id',0),('name','unexpected'),('run_id',124),
            ('head_sha','f'*40),('run_attempt',2),('status','completed'),
            ('conclusion','failure'),('head_branch','main')]:
    x=copy.deepcopy(p);x['jobs'][0][k]=v
    deny(lambda x=x:project_visible(r,x,expected,JOBS,NOW))
for k in p['jobs'][0]:
    x=copy.deepcopy(p);x['jobs'][0].pop(k)
    deny(lambda x=x:project_visible(r,x,expected,JOBS,NOW))
x=copy.deepcopy(p);x['jobs'].append(dict(x['jobs'][0]));x['total_count']=2
deny(lambda:project_visible(r,x,expected,JOBS,NOW))
x['jobs'][1]['name']='custody'
deny(lambda:project_visible(r,x,expected,JOBS,NOW))
deny(lambda:project_visible({**r,'status':'completed','conclusion':'success'},p,expected,JOBS,NOW))
for k in source:
    deny(lambda k=k:bind_fixture(SCOPE,r,p,{**source,k:'f'*40},bindings,NOW))
    x=dict(source);x.pop(k);deny(lambda x=x:bind_fixture(SCOPE,r,p,x,bindings,NOW))
for bad in ({'999':'a'*64},{req['job_id']:'0'*64},{req['job_id']:None},None):
    deny(lambda bad=bad:bind_fixture(SCOPE,r,p,source,bad,NOW))
s=snapshot();r,p=raw(s)
deny(lambda:bind_fixture(SCOPE,r,p,source,{'200':'a'*64,'201':'a'*64},NOW))
bound=bind_fixture(SCOPE,r,p,source,bindings,NOW)
check(bound['jobs'][1]['instance'] is None)
check(set(verify_snapshot(SCOPE,bound,req,NOW))==set(JOBS))
# Retained projections are not raw HTTP bodies or live authentication.
records=json.loads(pathlib.Path(__file__).with_name('ph04C3CcdPartialVisibilityObservedDraft.json').read_text())
check(records['scope']=='HISTORICAL_READ_ONLY_LOG_PROJECTION_NOT_AUTHORITY')
check(records['run_id']==49172137550 and len(records['observations'])==3)
for entry in records['observations']:
    d=entry['data'];v=d['run'];label=entry['label']
    # Restore only the recorded nesting; no new evidence fields or instance values.
    rr={k:v[k] for k in ('id','path','head_sha','head_branch','run_attempt','event','status','conclusion')}
    rr.update(repository={'full_name':v['repository']},head_repository={'full_name':v['head_repository']},
              head_commit={'id':v['head_commit_id']})
    pp={'total_count':d['total'],'jobs':d['jobs']}
    identity={'repo':v['repository'],'ref':'refs/heads/'+v['head_branch'],'workflow':v['path'],
              'head':v['head_sha'],'run_id':str(v['id']),'attempt':str(v['run_attempt'])}
    planned=JOBS if label=='HISTORICAL_MOCK' else ('observe-root','observe-dependent')
    result=project_visible(rr,pp,identity,planned,NOW)
    check(len(result['jobs'])==d['total'] and all('instance' not in j for j in result['jobs']))
    check(result['unknown']==(['observe-dependent'] if label=='observe-root' else []))
    if label=='observe-dependent':
        check({j['name']:j['status'] for j in result['jobs']}=={'observe-root':'completed','observe-dependent':'in_progress'})
    deny(lambda:bind_fixture(SCOPE,rr,pp,source,{},NOW))
print('CCD_PARTIAL_VISIBILITY_ADAPTER_CONTROLS PASS',count,flush=True)
print('CCD_PARTIAL_VISIBILITY_SCOPE retainedProjectionOnly=true authentication=NOT_ESTABLISHED admissionEligible=false nativeExecuted=false',flush=True)
