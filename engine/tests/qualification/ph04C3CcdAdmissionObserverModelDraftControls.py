"""Local synthetic observer and instance-bound permit controls."""
import copy
import multiprocessing as mp
import pathlib
import tempfile
from ph04C3CcdOneShotLeaseModelDraft import (
    BASE,BRANCH,JOBS,OPERATION,REPO,WORKFLOW,claim,initialize_fixture,
    inspect_fixture,revoke_fixture,
)
from ph04C3CcdAdmissionObserverModelDraft import (
    attach_fixture,verify_snapshot,issue_fixture,consume_fixture,
)
SCOPE={'operation':OPERATION,'repo':REPO,'ref':BRANCH,'workflow':WORKFLOW,
       'before':BASE,'head':'a'*40,'workflow_blob':'b'*40,
       'owner_decision_sha256':'c'*64,'review_sha256':'d'*64,'run_id':'123','attempt':'1'}
NOW=1000
NONCE='e'*64
count=0


def check(ok):
    global count
    if not ok:raise AssertionError('observer control '+str(count+1))
    count+=1


def deny(fn):
    try:fn()
    except ValueError:check(True)
    else:raise AssertionError('unexpected observer acceptance')


def snapshot(job='inventory',now=NOW,completed=()):
    s={k:SCOPE[k] for k in ('repo','ref','workflow','before','head','workflow_blob','run_id','attempt')}
    s.update(event='push',status='in_progress',conclusion=None,observed_at=now)
    s['jobs']=[dict(name=n,id=str(200+i),run_id='123',attempt='1',
                    status='completed' if n in completed else 'in_progress' if n==job else 'queued',
                    conclusion='success' if n in completed else None,instance=format(i+1,'064x'))
               for i,n in enumerate(JOBS)]
    return s


def request(s,job):
    row=next(x for x in s['jobs'] if x['name']==job)
    return dict(run_id=row['run_id'],attempt=row['attempt'],job=job,job_id=row['id'],instance=row['instance'])


def contender(path,s,r,receipt,barrier,q):
    try:
        barrier.wait(timeout=15)
        if receipt is None:issue_fixture(path,SCOPE,s,r,NONCE,NOW)
        else:consume_fixture(path,SCOPE,s,r,receipt,NOW)
        q.put('WIN')
    except ValueError:q.put('DENIED')
    except BaseException:q.put('ERROR')


def race(path,s,r,receipt):
    ctx=mp.get_context('spawn');b=ctx.Barrier(8);q=ctx.Queue()
    ps=[ctx.Process(target=contender,args=(path,s,r,receipt,b,q)) for _ in range(8)]
    try:
        for p in ps:p.start()
        answers=[q.get(timeout=20) for p in ps]
        for p in ps:p.join(10)
        check(all(p.exitcode==0 for p in ps))
        check(answers.count('WIN')==1 and answers.count('DENIED')==7)
    finally:
        for p in ps:
            if p.is_alive():p.terminate();p.join()
        q.close();q.join_thread()


def run(root):
    def fresh(name,expires=1100,claimed=True):
        p=root/(name+'.sqlite');initialize_fixture(p,SCOPE,expires);attach_fixture(p)
        if claimed:claim(p,SCOPE,NOW)
        return p
    s=snapshot();r=request(s,'inventory')
    check(set(verify_snapshot(SCOPE,s,r,NOW))==set(JOBS))
    check(set(verify_snapshot(SCOPE,s,r,NOW+15))==set(JOBS))
    for k,v in [('repo','other/repo'),('ref','refs/heads/main'),('workflow',WORKFLOW+'x'),
                ('before','f'*40),('head','f'*40),('workflow_blob','f'*40),
                ('run_id','124'),('attempt','2'),('event','workflow_dispatch'),
                ('status','completed'),('conclusion','success'),('observed_at',NOW+1),
                ('observed_at',NOW-16),('observed_at',True),('jobs',[]),('jobs',{})]:
        deny(lambda k=k,v=v:verify_snapshot(SCOPE,{**s,k:v},r,NOW))
    for k in s:
        x=dict(s);x.pop(k);deny(lambda x=x:verify_snapshot(SCOPE,x,r,NOW))
    deny(lambda:verify_snapshot(SCOPE,{**s,'extra':0},r,NOW))
    for k,v in [('run_id','124'),('attempt','2'),('job','aggregate'),('job','custody'),
                ('job_id','201'),('job_id','0200'),('instance','f'*64),('instance','0'*64)]:
        deny(lambda k=k,v=v:verify_snapshot(SCOPE,s,{**r,k:v},NOW))
    for k in r:
        x=dict(r);x.pop(k);deny(lambda x=x:verify_snapshot(SCOPE,s,x,NOW))
    deny(lambda:verify_snapshot(SCOPE,s,{**r,'extra':0},NOW))
    for k,v in [('name','custody'),('id','201'),('id','0'),('run_id','124'),
                ('attempt','2'),('status','queued'),('status','completed'),
                ('status','waiting'),('conclusion','failure'),('instance',format(2,'064x'))]:
        x=copy.deepcopy(s);x['jobs'][0][k]=v
        deny(lambda x=x:verify_snapshot(SCOPE,x,r,NOW))
    for k in s['jobs'][0]:
        x=copy.deepcopy(s);x['jobs'][0].pop(k)
        deny(lambda x=x:verify_snapshot(SCOPE,x,r,NOW))
    x=copy.deepcopy(s);x['jobs'].append(dict(x['jobs'][0]))
    deny(lambda:verify_snapshot(SCOPE,x,r,NOW))
    x=copy.deepcopy(s);x['jobs'].pop(0)
    deny(lambda:verify_snapshot(SCOPE,x,r,NOW))
    for status,conclusion in [('completed','failure'),('completed','cancelled'),('completed','skipped'),
                              ('completed','timed_out'),('queued','success')]:
        x=copy.deepcopy(s);x['jobs'][1].update(status=status,conclusion=conclusion)
        deny(lambda x=x:verify_snapshot(SCOPE,x,r,NOW))
    p=fresh('unclaimed',claimed=False)
    deny(lambda:issue_fixture(p,SCOPE,s,r,NONCE,NOW))
    p=fresh('normal')
    for bad in ('0'*64,'e'*63,None):deny(lambda bad=bad:issue_fixture(p,SCOPE,s,r,bad,NOW))
    check(inspect_fixture(p)==(1,(),0))
    receipt=issue_fixture(p,SCOPE,s,r,NONCE,NOW)
    check(receipt=={'nonce':NONCE,'expires':NOW+10})
    deny(lambda:issue_fixture(p,SCOPE,s,r,NONCE,NOW))
    for bad in ({},None,{'nonce':'f'*64,'expires':NOW+10},
                {'nonce':NONCE,'expires':NOW+11},{'nonce':NONCE,'expires':True},
                {'nonce':NONCE,'expires':NOW+10,'extra':0}):
        deny(lambda bad=bad:consume_fixture(p,SCOPE,s,r,bad,NOW))
    deny(lambda:consume_fixture(p,SCOPE,s,r,receipt,NOW+10))
    x=copy.deepcopy(s);x['jobs'][0]['instance']='f'*64
    deny(lambda:consume_fixture(p,SCOPE,x,request(x,'inventory'),receipt,NOW))
    consume_fixture(p,SCOPE,s,r,receipt,NOW+1);check(True)
    deny(lambda:consume_fixture(p,SCOPE,s,r,receipt,NOW+1))
    x=snapshot('custody',NOW)
    deny(lambda:issue_fixture(p,SCOPE,x,request(x,'custody'),NONCE,NOW))
    p=fresh('revoked');receipt=issue_fixture(p,SCOPE,s,r,NONCE,NOW);revoke_fixture(p)
    deny(lambda:consume_fixture(p,SCOPE,s,r,receipt,NOW))
    deny(lambda:issue_fixture(p,SCOPE,snapshot('custody'),request(snapshot('custody'),'custody'),NONCE,NOW))
    p=fresh('short',expires=NOW+3);receipt=issue_fixture(p,SCOPE,s,r,NONCE,NOW)
    check(receipt['expires']==NOW+3)
    deny(lambda:consume_fixture(p,SCOPE,s,r,receipt,NOW+3))
    # Every predecessor must have completed successfully AND consumed its exact permit.
    roots=tuple(n for n in JOBS if n!='binary-inventory')
    p=fresh('dependencies')
    b=snapshot('binary-inventory',completed=roots);br=request(b,'binary-inventory')
    deny(lambda:issue_fixture(p,SCOPE,b,br,NONCE,NOW))
    for n in roots:
        x=snapshot('binary-inventory',completed=tuple(k for k in roots if k!=n))
        deny(lambda x=x:verify_snapshot(SCOPE,x,request(x,'binary-inventory'),NOW))
    for i,n in enumerate(roots):
        x=snapshot(n,completed=roots[:i]);rr=request(x,n);permit=issue_fixture(p,SCOPE,x,rr,NONCE,NOW)
        if n==roots[-1]:
            deny(lambda:issue_fixture(p,SCOPE,b,br,NONCE,NOW))
        consume_fixture(p,SCOPE,x,rr,permit,NOW)
    for k,v in [('id','999'),('instance','f'*64)]:
        x=copy.deepcopy(b);x['jobs'][0][k]=v
        deny(lambda x=x:issue_fixture(p,SCOPE,x,br,NONCE,NOW))
    receipt=issue_fixture(p,SCOPE,b,br,NONCE,NOW)
    x=copy.deepcopy(b);x['jobs'][0]['instance']='f'*64
    deny(lambda:consume_fixture(p,SCOPE,x,br,receipt,NOW))
    consume_fixture(p,SCOPE,b,br,receipt,NOW);check(True)
    check(inspect_fixture(p)==(1,tuple(sorted(JOBS)),0))
    deny(lambda:consume_fixture(p,SCOPE,b,br,receipt,NOW))
    # Partial inventories: only visible records are returned, never invented.
    for n in roots:
        x=snapshot(n);rr=request(x,n)
        x['jobs']=[row for row in x['jobs'] if row['name']==n]
        check(set(verify_snapshot(SCOPE,x,rr,NOW))=={n})
        p=fresh('partial-'+n);permit=issue_fixture(p,SCOPE,x,rr,NONCE,NOW)
        consume_fixture(p,SCOPE,x,rr,permit,NOW);check(True)
        deny(lambda:issue_fixture(p,SCOPE,x,rr,NONCE,NOW))
        deny(lambda:consume_fixture(p,SCOPE,x,rr,permit,NOW))
    for n in roots:
        x=snapshot('binary-inventory',completed=roots)
        x['jobs']=[row for row in x['jobs'] if row['name']!=n]
        deny(lambda x=x:verify_snapshot(SCOPE,x,request(x,'binary-inventory'),NOW))
        p=fresh('missing-dependency-'+n)
        deny(lambda x=x:issue_fixture(p,SCOPE,x,request(x,'binary-inventory'),NONCE,NOW))
    p=fresh('known-visibility');x=snapshot();x['jobs']=x['jobs'][:1]
    first=issue_fixture(p,SCOPE,x,request(x,'inventory'),NONCE,NOW)
    consume_fixture(p,SCOPE,x,request(x,'inventory'),first,NOW)
    y=snapshot('custody',completed=('inventory',))
    y['jobs']=[row for row in y['jobs'] if row['name']=='custody']
    deny(lambda:issue_fixture(p,SCOPE,y,request(y,'custody'),NONCE,NOW))
    y=snapshot('custody',completed=('inventory',))
    y['jobs']=[row for row in y['jobs'] if row['name'] in ('inventory','custody')]
    for k,v in [('id','999'),('instance',None),('instance','f'*64)]:
        z=copy.deepcopy(y);z['jobs'][0][k]=v
        deny(lambda z=z:issue_fixture(p,SCOPE,z,request(z,'custody'),NONCE,NOW))
    second=issue_fixture(p,SCOPE,y,request(y,'custody'),NONCE,NOW)
    z=copy.deepcopy(y);z['jobs'].pop(0)
    deny(lambda:consume_fixture(p,SCOPE,z,request(z,'custody'),second,NOW))
    consume_fixture(p,SCOPE,y,request(y,'custody'),second,NOW);check(True)
    # An unissued unrelated visible job need not yet have an instance binding.
    x=snapshot();x['jobs'][1]['instance']=None
    check(verify_snapshot(SCOPE,x,r,NOW)['custody']['instance'] is None)
    x['jobs'][0]['instance']=None
    deny(lambda:verify_snapshot(SCOPE,x,r,NOW))
    x=snapshot('binary-inventory',completed=roots);x['jobs'][0]['instance']=None
    deny(lambda:verify_snapshot(SCOPE,x,request(x,'binary-inventory'),NOW))
    for state,conclusion in [('in_progress',None),('completed','success')]:
        x=snapshot();row=next(row for row in x['jobs'] if row['name']=='binary-inventory')
        row.update(status=state,conclusion=conclusion)
        deny(lambda x=x:verify_snapshot(SCOPE,x,r,NOW))
    # All accepted observations are monotonic, including unissued jobs.
    p=fresh('journal');x=snapshot()
    x['jobs'][1]['instance']=None
    first=issue_fixture(p,SCOPE,x,request(x,'inventory'),NONCE,NOW)
    for k,v in [('id','999'),('status','in_progress')]:
        z=copy.deepcopy(x);z['jobs'][1][k]=v
        if k=='id':deny(lambda z=z:consume_fixture(p,SCOPE,z,request(z,'inventory'),first,NOW))
        else:
            consume_fixture(p,SCOPE,z,request(z,'inventory'),first,NOW);check(True)
    y=snapshot('custody',NOW+1,completed=('inventory',))
    y['jobs'][1]['instance']='f'*64
    second=issue_fixture(p,SCOPE,y,request(y,'custody'),NONCE,NOW+1)
    for mode in ('missing','id','instance','status','timestamp','completed-regression','binding-loss'):
        z=copy.deepcopy(y)
        if mode=='missing':z['jobs'].pop(2)
        elif mode=='id':z['jobs'][2]['id']='999'
        elif mode=='instance':z['jobs'][2]['instance']='a'*64
        elif mode=='status':z['jobs'][1]['status']='queued'
        elif mode=='timestamp':z['observed_at']=NOW
        elif mode=='completed-regression':z['jobs'][0].update(status='in_progress',conclusion=None)
        else:z['jobs'][2]['instance']=None
        deny(lambda z=z:consume_fixture(p,SCOPE,z,request(y,'custody'),second,NOW+1))
    # Failed writes did not modify the last committed observation.
    consume_fixture(p,SCOPE,y,request(y,'custody'),second,NOW+1);check(True)
    p=fresh('journal-unissued');x=snapshot()
    x['jobs'][2]['status']='in_progress'
    first=issue_fixture(p,SCOPE,x,request(x,'inventory'),NONCE,NOW)
    z=copy.deepcopy(x);z['jobs'][2]['status']='queued'
    deny(lambda:consume_fixture(p,SCOPE,z,request(x,'inventory'),first,NOW))
    consume_fixture(p,SCOPE,x,request(x,'inventory'),first,NOW);check(True)
    p=fresh('race-issue');race(p,s,r,None)
    check(inspect_fixture(p)==(1,('inventory',),0))
    p=fresh('race-consume');receipt=issue_fixture(p,SCOPE,s,r,NONCE,NOW);race(p,s,r,receipt)
    deny(lambda:consume_fixture(p,SCOPE,s,r,receipt,NOW))


if __name__=='__main__':
    with tempfile.TemporaryDirectory(prefix='ph04-observer-fixture-') as td:run(pathlib.Path(td))
    print('CCD_ENUM_OBSERVER_MODEL_CONTROLS PASS',count,flush=True)
    print('CCD_ENUM_OBSERVER_SCOPE syntheticOnly=true authentication=NOT_ESTABLISHED externalLedger=NOT_PROVISIONED nativeExecuted=false',flush=True)
