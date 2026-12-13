"""Local fixture tests of persistent fail-stop; no real control-plane authentication."""
import contextlib
import multiprocessing as mp
import os
import pathlib
import sqlite3
import tempfile
from ph04C3CcdOneShotLeaseModelDraft import (
    OPERATION,claim,connect,initialize_fixture,inspect_fixture,permit_job,
    revoke_fixture,stop_fixture,inspect_stop_fixture,STOP_REASONS,canonical,
)
from ph04C3CcdAdmissionObserverModelDraft import attach_fixture,issue_fixture,consume_fixture
from ph04C3CcdAdmissionObserverModelDraftControls import SCOPE,NOW,NONCE,snapshot,request

REASON='confirmed-observation-conflict'
EVIDENCE='f'*64
count=0

def check(ok):
    global count
    if not ok:raise AssertionError('stop control '+str(count+1))
    count+=1

def deny(fn,kind=ValueError):
    try:fn()
    except kind:check(True)
    else:raise AssertionError('unexpected acceptance')

def stop(path,now=NOW):
    stop_fixture(path,SCOPE,REASON,EVIDENCE,now)

def crash(path,mode):
    if mode=='after':
        stop(path)
    else:
        c=connect(path);c.execute('BEGIN IMMEDIATE')
        c.execute('INSERT INTO stop_record VALUES(?,?,?,?,?)',
                  (OPERATION,canonical(SCOPE),REASON,EVIDENCE,NOW))
    os._exit(73)

def contender(path,mode,s,r,receipt,barrier,q):
    try:
        barrier.wait(timeout=15)
        if mode=='stop':stop(path)
        elif mode=='issue':issue_fixture(path,SCOPE,s,r,NONCE,NOW)
        else:consume_fixture(path,SCOPE,s,r,receipt,NOW)
        q.put((mode,'WIN'))
    except ValueError:q.put((mode,'DENIED'))
    except BaseException:q.put((mode,'ERROR'))

def race(path,mode,s,r,receipt=None):
    ctx=mp.get_context('spawn');b=ctx.Barrier(8);q=ctx.Queue()
    ps=[ctx.Process(target=contender,args=(path,m,s,r,receipt,b,q))
        for m in ['stop']*4+[mode]*4]
    try:
        for p in ps:p.start()
        answers=[q.get(timeout=20) for p in ps]
        for p in ps:p.join(10)
        check(all(p.exitcode==0 for p in ps))
        check(answers.count(('stop','WIN'))==1 and answers.count(('stop','DENIED'))==3)
        check(all(status in ('WIN','DENIED') for _,status in answers))
        check(answers.count((mode,'WIN'))<=1)
        check(inspect_stop_fixture(path)==(REASON,EVIDENCE,NOW))
        return answers.count((mode,'WIN'))
    finally:
        for p in ps:
            if p.is_alive():p.terminate();p.join()
        q.close();q.join_thread()

def run(root):
    def fresh(name,claimed=True,expires=1100):
        p=root/(name+'.sqlite');initialize_fixture(p,SCOPE,expires);attach_fixture(p)
        if claimed:claim(p,SCOPE,NOW)
        return p
    s=snapshot();r=request(s,'inventory')
    p=fresh('before-claim',claimed=False)
    check(inspect_stop_fixture(p) is None)
    stop(p)
    check(inspect_stop_fixture(p)==(REASON,EVIDENCE,NOW))
    deny(lambda:claim(p,SCOPE,NOW))
    deny(lambda:permit_job(p,SCOPE,'inventory',NOW))
    deny(lambda:issue_fixture(p,SCOPE,s,r,NONCE,NOW))
    check(inspect_fixture(p)==(0,(),0))
    p=fresh('after-issue')
    receipt=issue_fixture(p,SCOPE,s,r,NONCE,NOW)
    # A runner-supplied contradiction is denied but cannot itself create STOPPED.
    for bad in ({**r,'job_id':'999'},{**r,'instance':'a'*64}):
        deny(lambda bad=bad:consume_fixture(p,SCOPE,s,bad,receipt,NOW))
    check(inspect_stop_fixture(p) is None)
    for reason in ('',None,'untrusted-request'):
        deny(lambda reason=reason:stop_fixture(p,SCOPE,reason,EVIDENCE,NOW))
    for evidence in ('0'*64,'f'*63,None):
        deny(lambda evidence=evidence:stop_fixture(p,SCOPE,REASON,evidence,NOW))
    deny(lambda:stop_fixture(p,{**SCOPE,'run_id':'124'},REASON,EVIDENCE,NOW))
    deny(lambda:stop_fixture(p,SCOPE,REASON,EVIDENCE,True))
    check(inspect_stop_fixture(p) is None)
    stop(p,NOW+1)
    deny(lambda:consume_fixture(p,SCOPE,s,r,receipt,NOW+1))
    deny(lambda:issue_fixture(p,SCOPE,s,r,NONCE,NOW+1))
    deny(lambda:permit_job(p,SCOPE,'custody',NOW+1))
    deny(lambda:claim(p,SCOPE,NOW+1))
    deny(lambda:stop_fixture(p,SCOPE,'trusted-cancellation','a'*64,NOW+2))
    check(inspect_stop_fixture(pathlib.Path(str(p)))==(REASON,EVIDENCE,NOW+1))
    with contextlib.closing(connect(p)) as c:
        check(c.execute('SELECT consumed FROM observer_permit').fetchone()==(0,))
        deny(lambda:c.execute("UPDATE stop_record SET reason='different'"),sqlite3.IntegrityError)
        deny(lambda:c.execute("DELETE FROM stop_record"),sqlite3.IntegrityError)
        deny(lambda:c.execute('INSERT OR REPLACE INTO stop_record VALUES(?,?,?,?,?)',
              (OPERATION,canonical(SCOPE),REASON,EVIDENCE,NOW)),sqlite3.IntegrityError)
    check(inspect_stop_fixture(p)==(REASON,EVIDENCE,NOW+1))
    p=fresh('after-consume')
    receipt=issue_fixture(p,SCOPE,s,r,NONCE,NOW)
    consume_fixture(p,SCOPE,s,r,receipt,NOW)
    stop(p)
    with contextlib.closing(connect(p)) as c:
        check(c.execute('SELECT consumed FROM observer_permit').fetchone()==(1,))
    deny(lambda:consume_fixture(p,SCOPE,s,r,receipt,NOW))
    deny(lambda:permit_job(p,SCOPE,'custody',NOW))
    p=fresh('expired',claimed=False,expires=NOW)
    stop(p);check(inspect_stop_fixture(p)==(REASON,EVIDENCE,NOW))
    p=fresh('revoked');revoke_fixture(p);stop(p)
    check(inspect_stop_fixture(p)==(REASON,EVIDENCE,NOW))
    deny(lambda:permit_job(p,SCOPE,'inventory',NOW))
    for i,reason in enumerate(sorted(STOP_REASONS)):
        p=fresh('reason-'+str(i));stop_fixture(p,SCOPE,reason,EVIDENCE,NOW)
        check(inspect_stop_fixture(p)==(reason,EVIDENCE,NOW))
    for mode in ('before','after'):
        p=fresh('crash-'+mode)
        child=mp.get_context('spawn').Process(target=crash,args=(p,mode))
        child.start();child.join(15)
        try:check(child.exitcode==73)
        finally:
            if child.is_alive():child.terminate();child.join()
        if mode=='after':
            check(inspect_stop_fixture(p)==(REASON,EVIDENCE,NOW))
            deny(lambda:issue_fixture(p,SCOPE,s,r,NONCE,NOW))
        else:
            check(inspect_stop_fixture(p) is None)
            # Uncommitted crash is ambiguous externally: no automatic retry.
    p=fresh('race-issue')
    wins=race(p,'issue',s,r)
    check(inspect_fixture(p)==(1,('inventory',) if wins else (),0))
    deny(lambda:issue_fixture(p,SCOPE,s,r,NONCE,NOW))
    p=fresh('race-consume')
    receipt=issue_fixture(p,SCOPE,s,r,NONCE,NOW)
    wins=race(p,'consume',s,r,receipt)
    with contextlib.closing(connect(p)) as c:
        check(c.execute('SELECT consumed FROM observer_permit').fetchone()==(wins,))
    deny(lambda:consume_fixture(p,SCOPE,s,r,receipt,NOW))

if __name__=='__main__':
    with tempfile.TemporaryDirectory(prefix='ph04-stop-fixture-') as td:run(pathlib.Path(td))
    print('CCD_DURABLE_FAIL_STOP_CONTROLS PASS',count,flush=True)
    print('CCD_DURABLE_FAIL_STOP_SCOPE localSyntheticOnly=true externalCancellation=NOT_ESTABLISHED nativeExecuted=false',flush=True)
