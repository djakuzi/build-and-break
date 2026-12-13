"""Synthetic one-shot ledger controls, including real local competing processes."""
import contextlib
import multiprocessing as mp
import os
import pathlib
import sqlite3
import tempfile
from ph04C3CcdOneShotLeaseModelDraft import (
    BASE,BRANCH,JOBS,OPERATION,REPO,WORKFLOW,canonical,claim,connect,
    initialize_fixture,inspect_fixture,permit_job,revoke_fixture,transaction,
)

SCOPE={'operation':OPERATION,'repo':REPO,'ref':BRANCH,'workflow':WORKFLOW,
       'before':BASE,'head':'a'*40,'workflow_blob':'b'*40,
       'owner_decision_sha256':'c'*64,'review_sha256':'d'*64,'run_id':'123','attempt':'1'}
NOW=1000
count=0


def check(ok):
    global count
    if not ok:raise AssertionError('lease control '+str(count+1))
    count+=1


def deny(fn,kind=ValueError):
    try:fn()
    except kind:check(True)
    else:raise AssertionError('unexpected lease acceptance')


def contender(path,scope,job,barrier,queue):
    try:
        barrier.wait(timeout=15)
        if job is None:claim(path,scope,NOW)
        else:permit_job(path,scope,job,NOW)
        queue.put('WIN')
    except ValueError:queue.put('DENIED')
    except BaseException:queue.put('ERROR')


def crash(path,mode):
    if mode=='claim-after':
        claim(path,SCOPE,NOW)
    elif mode=='permit-after':
        permit_job(path,SCOPE,'inventory',NOW)
    elif mode=='claim-before':
        c=connect(path);c.execute('BEGIN IMMEDIATE')
        c.execute('INSERT INTO claim_record VALUES(?,?,?)',(OPERATION,canonical(SCOPE),NOW))
    else:raise AssertionError('bad fixture')
    os._exit(73)


def race(path,job):
    ctx=mp.get_context('spawn')
    barrier=ctx.Barrier(8);q=ctx.Queue()
    ps=[ctx.Process(target=contender,args=(path,SCOPE,job,barrier,q)) for _ in range(8)]
    try:
        for p in ps:p.start()
        answers=[q.get(timeout=20) for _ in ps]
        for p in ps:p.join(10)
        check(all(p.exitcode==0 for p in ps))
        check(answers.count('WIN')==1 and answers.count('DENIED')==7)
    finally:
        for p in ps:
            if p.is_alive():p.terminate();p.join()
        q.close();q.join_thread()


def killed(path,mode):
    p=mp.get_context('spawn').Process(target=crash,args=(path,mode))
    p.start();p.join(15)
    try:check(p.exitcode==73)
    finally:
        if p.is_alive():p.terminate();p.join()


def run(root):
    def fresh(name,expires=1100):
        p=root/(name+'.sqlite');initialize_fixture(p,SCOPE,expires);return p
    p=fresh('normal')
    check(inspect_fixture(p)==(0,(),0))
    check(canonical(SCOPE)==canonical(dict(reversed(list(SCOPE.items())))))
    deny(lambda:permit_job(p,SCOPE,'inventory',NOW))
    for k,v in [('operation',OPERATION+'-other'),('repo','other/repo'),('ref','refs/heads/main'),
                ('workflow',WORKFLOW+'x'),('before','f'*40),('head',BASE),
                ('head','A'*40),('head','a'*39),('head','e'*40),
                ('workflow_blob','e'*40),('owner_decision_sha256','0'*64),
                ('owner_decision_sha256','e'*64),('review_sha256','e'*64),
                ('review_sha256',None),('run_id','124'),('run_id','01'),
                ('run_id',123),('attempt','2'),('attempt',1)]:
        deny(lambda k=k,v=v:claim(p,{**SCOPE,k:v},NOW))
    for k in SCOPE:
        s=dict(SCOPE);s.pop(k);deny(lambda s=s:claim(p,s,NOW))
    deny(lambda:claim(p,{**SCOPE,'extra':'value'},NOW))
    for t in (0,-1,True,1000.0,2**53,None):
        deny(lambda t=t:claim(p,SCOPE,t))
    deny(lambda:claim(p,SCOPE,1100))
    deny(lambda:claim(p,SCOPE,1101))
    check(inspect_fixture(p)==(0,(),0))
    claim(p,SCOPE,NOW);check(inspect_fixture(p)==(1,(),0))
    deny(lambda:claim(p,SCOPE,NOW))
    deny(lambda:claim(p,SCOPE,NOW+1))
    deny(lambda:claim(p,{**SCOPE,'run_id':'124'},NOW))
    for job in ('aggregate','',None,1):
        deny(lambda job=job:permit_job(p,SCOPE,job,NOW))
    deny(lambda:permit_job(p,SCOPE,'inventory',NOW-1))
    deny(lambda:permit_job(p,SCOPE,'inventory',1100))
    deny(lambda:permit_job(p,{**SCOPE,'run_id':'124'},'inventory',NOW))
    for job in JOBS:
        permit_job(p,SCOPE,job,NOW)
        deny(lambda job=job:permit_job(p,SCOPE,job,NOW))
    check(inspect_fixture(p)==(1,tuple(sorted(JOBS)),0))
    # Reopen the same durable fixture; no permit or claim is regenerated.
    deny(lambda:claim(pathlib.Path(str(p)),SCOPE,NOW))
    deny(lambda:permit_job(pathlib.Path(str(p)),SCOPE,JOBS[0],NOW))
    revoke_fixture(p);check(inspect_fixture(p)==(1,tuple(sorted(JOBS)),1))
    deny(lambda:claim(p,SCOPE,NOW))
    p=fresh('revoked-before');revoke_fixture(p)
    deny(lambda:claim(p,SCOPE,NOW));check(inspect_fixture(p)==(0,(),1))
    p=fresh('revoked-after');claim(p,SCOPE,NOW);revoke_fixture(p)
    deny(lambda:permit_job(p,SCOPE,'inventory',NOW));check(inspect_fixture(p)==(1,(),1))
    p=fresh('expired');claim(p,SCOPE,NOW)
    deny(lambda:permit_job(p,SCOPE,'inventory',1100));check(inspect_fixture(p)==(1,(),0))
    p=fresh('concurrent-claim');race(p,None);check(inspect_fixture(p)==(1,(),0))
    p=fresh('concurrent-job');claim(p,SCOPE,NOW);race(p,'inventory')
    check(inspect_fixture(p)==(1,('inventory',),0))
    p=fresh('lost-claim-response');killed(p,'claim-after')
    check(inspect_fixture(p)==(1,(),0));deny(lambda:claim(p,SCOPE,NOW))
    p=fresh('lost-permit-response');claim(p,SCOPE,NOW);killed(p,'permit-after')
    check(inspect_fixture(p)==(1,('inventory',),0));deny(lambda:permit_job(p,SCOPE,'inventory',NOW))
    p=fresh('crash-before-commit');killed(p,'claim-before')
    check(inspect_fixture(p)==(0,(),0))
    # A rollback proves no committed claim, but orchestration must still stop
    # rather than retry an ambiguous operation automatically.
    p=fresh('transaction-rollback')
    def fail(c):
        c.execute('INSERT INTO claim_record VALUES(?,?,?)',(OPERATION,canonical(SCOPE),NOW))
        raise RuntimeError('fixture fault')
    deny(lambda:transaction(p,fail),RuntimeError)
    check(inspect_fixture(p)==(0,(),0))
    # Unique operation and job constraints are independent of request validation.
    p=fresh('constraints');claim(p,SCOPE,NOW);permit_job(p,SCOPE,'inventory',NOW)
    with contextlib.closing(connect(p)) as c:
        deny(lambda:c.execute('INSERT INTO claim_record VALUES(?,?,?)',(OPERATION,canonical(SCOPE),NOW)),sqlite3.IntegrityError)
        deny(lambda:c.execute('INSERT INTO job_record VALUES(?,?,?)',(OPERATION,'inventory',NOW)),sqlite3.IntegrityError)
        deny(lambda:c.execute('INSERT INTO grant_record(operation,scope,expires) VALUES(?,?,?)',(OPERATION,canonical(SCOPE),1100)),sqlite3.IntegrityError)
    check(inspect_fixture(p)==(1,('inventory',),0))


if __name__=='__main__':
    with tempfile.TemporaryDirectory(prefix='ph04-lease-fixture-') as td:run(pathlib.Path(td))
    print('CCD_ENUM_ONE_SHOT_MODEL_CONTROLS PASS',count,flush=True)
    print('CCD_ENUM_ONE_SHOT_SCOPE localSyntheticOnly=true externalLedger=NOT_PROVISIONED nativeExecuted=false',flush=True)
