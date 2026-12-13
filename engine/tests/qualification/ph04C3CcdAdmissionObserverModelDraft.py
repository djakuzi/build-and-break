"""Synthetic external observer contract; no real authentication, API or execution."""
import hashlib
import hmac
import json
from ph04C3CcdOneShotLeaseModelDraft import (
    BASE,BRANCH,JOBS,REPO,WORKFLOW,OPERATION,canonical,token,valid_time,
    active,transaction,need,
)

MAX_AGE=15
PERMIT_SECONDS=10
ROOTS=frozenset(JOBS)-{'binary-inventory'}
RUN_KEYS={'repo','ref','workflow','before','head','workflow_blob','run_id','attempt',
          'event','status','conclusion','observed_at','jobs'}
JOB_KEYS={'name','id','run_id','attempt','status','conclusion','instance'}
REQUEST_KEYS={'run_id','attempt','job','job_id','instance'}
EXTENSION="""
CREATE TABLE observer_permit(
 operation TEXT NOT NULL, job TEXT NOT NULL, job_id TEXT NOT NULL,
 instance TEXT NOT NULL, digest TEXT NOT NULL, expires INTEGER NOT NULL,
 consumed INTEGER NOT NULL DEFAULT 0 CHECK(consumed IN (0,1)),
 PRIMARY KEY(operation,job), UNIQUE(operation,job_id),
 FOREIGN KEY(operation,job) REFERENCES job_record(operation,job)
);
CREATE TABLE observer_clock(operation TEXT PRIMARY KEY, last_seen INTEGER NOT NULL);
"""


def attach_fixture(path):
    """Test-only schema extension; not an external authority."""
    from contextlib import closing
    from ph04C3CcdOneShotLeaseModelDraft import connect
    with closing(connect(path)) as c:c.executescript(EXTENSION)


def identifier(value):
    return token(value,r'[1-9][0-9]{0,19}')


def instance(value):
    return token(value,r'[a-f0-9]{64}') and value!='0'*64


def verify_snapshot(scope,snapshot,request,now):
    """Inputs represent already authenticated evidence in a hypothetical adapter.

    This function cannot establish that the caller or evidence is authentic.
    """
    canonical(scope);valid_time(now)
    need(type(snapshot) is dict and set(snapshot)==RUN_KEYS)
    need(type(request) is dict and set(request)==REQUEST_KEYS)
    for k in ('repo','ref','workflow','before','head','workflow_blob','run_id','attempt'):
        need(snapshot[k]==scope[k])
    need(snapshot['event']=='push' and snapshot['status']=='in_progress' and snapshot['conclusion'] is None)
    observed=snapshot['observed_at'];valid_time(observed)
    need(0<=now-observed<=MAX_AGE)
    need(request['run_id']==scope['run_id'] and request['attempt']=='1' and
         type(request['job']) is str and request['job'] in JOBS and
         identifier(request['job_id']) and instance(request['instance']))
    jobs=snapshot['jobs'];need(type(jobs) is list and 0<len(jobs)<=len(JOBS))
    indexed={};ids=set();instances=set()
    for row in jobs:
        need(type(row) is dict and set(row)==JOB_KEYS)
        name=row['name'];need(type(name) is str and name in JOBS and name not in indexed)
        need(identifier(row['id']) and row['id'] not in ids and
             (row['instance'] is None or (instance(row['instance']) and row['instance'] not in instances)))
        need(row['run_id']==scope['run_id'] and row['attempt']=='1')
        need((row['status'] in ('queued','in_progress') and row['conclusion'] is None) or
             (row['status']=='completed' and row['conclusion']=='success'))
        indexed[name]=row;ids.add(row['id'])
        if row['instance'] is not None:instances.add(row['instance'])
    need(request['job'] in indexed)
    current=indexed[request['job']]
    need(current['id']==request['job_id'] and current['instance']==request['instance'] and
         current['status']=='in_progress')
    if request['job']=='binary-inventory':
        need(ROOTS<=indexed.keys() and all(indexed[n]['status']=='completed' and
             indexed[n]['conclusion']=='success' and instance(indexed[n]['instance']) for n in ROOTS))
    else:
        dependent=indexed.get('binary-inventory')
        need(dependent is None or dependent['status']=='queued')
    return indexed


def permit_digest(scope,request,nonce,expires):
    need(instance(nonce))
    value={'scope':canonical(scope),'request':request,'nonce':nonce,'expires':expires}
    return hashlib.sha256(json.dumps(value,sort_keys=True,separators=(',',':'),ensure_ascii=True).encode()).hexdigest()


def monotonic(c,now):
    row=c.execute('SELECT last_seen FROM observer_clock WHERE operation=?',(OPERATION,)).fetchone()
    need(row is None or now>=row[0])
    c.execute('INSERT INTO observer_clock VALUES(?,?) ON CONFLICT(operation) DO UPDATE SET last_seen=excluded.last_seen',(OPERATION,now))


def bind_known_permits(c,indexed):
    # Partial visibility never hides an already issued job or changes its identity.
    # An unmaterialized, never-issued job has no synthetic record.
    for name,jid,binding in c.execute('SELECT job,job_id,instance FROM observer_permit WHERE operation=?',(OPERATION,)):
        need(name in indexed and indexed[name]['id']==jid and indexed[name]['instance']==binding)


def issue_fixture(path,scope,snapshot,request,nonce,now):
    """Atomically bind permit to one execution instance; nonce is fixture-only."""
    indexed=verify_snapshot(scope,snapshot,request,now)
    value=canonical(scope);job=request['job']
    def write(c):
        active(c,value,now);monotonic(c,now);bind_known_permits(c,indexed)
        claimed=c.execute('SELECT scope,claimed_at FROM claim_record WHERE operation=?',(OPERATION,)).fetchone()
        need(claimed is not None and claimed[0]==value and now>=claimed[1])
        need(c.execute('SELECT 1 FROM job_record WHERE operation=? AND job=?',(OPERATION,job)).fetchone() is None)
        if job=='binary-inventory':
            # Successful remote predecessor evidence alone is insufficient:
            # each predecessor must also have consumed its matching permit.
            for n in ROOTS:
                row=c.execute('SELECT job_id,instance,consumed FROM observer_permit WHERE operation=? AND job=?',(OPERATION,n)).fetchone()
                need(row==(indexed[n]['id'],indexed[n]['instance'],1))
        expiry=c.execute('SELECT expires FROM grant_record WHERE operation=?',(OPERATION,)).fetchone()[0]
        expires=min(now+PERMIT_SECONDS,expiry)
        digest=permit_digest(scope,request,nonce,expires)
        c.execute('INSERT INTO job_record VALUES(?,?,?)',(OPERATION,job,now))
        c.execute('INSERT INTO observer_permit(operation,job,job_id,instance,digest,expires) VALUES(?,?,?,?,?,?)',
                  (OPERATION,job,request['job_id'],request['instance'],digest,expires))
        return expires
    result=[]
    transaction(path,lambda c:result.append(write(c)))
    return {'nonce':nonce,'expires':result[0]}


def consume_fixture(path,scope,snapshot,request,receipt,now):
    """Model a final gate on an authenticated channel. No actual channel exists."""
    indexed=verify_snapshot(scope,snapshot,request,now)
    need(type(receipt) is dict and set(receipt)=={'nonce','expires'})
    expires=receipt['expires'];valid_time(expires)
    need(now<expires)
    digest=permit_digest(scope,request,receipt['nonce'],expires)
    value=canonical(scope);job=request['job']
    def write(c):
        active(c,value,now);monotonic(c,now);bind_known_permits(c,indexed)
        row=c.execute('SELECT job_id,instance,digest,expires,consumed FROM observer_permit WHERE operation=? AND job=?',(OPERATION,job)).fetchone()
        need(row is not None and row[:2]==(request['job_id'],request['instance']) and
             hmac.compare_digest(row[2],digest) and row[3:]==(expires,0))
        if job=='binary-inventory':
            for n in ROOTS:
                predecessor=c.execute('SELECT job_id,instance,consumed FROM observer_permit WHERE operation=? AND job=?',(OPERATION,n)).fetchone()
                need(predecessor==(indexed[n]['id'],indexed[n]['instance'],1))
        need(c.execute('UPDATE observer_permit SET consumed=1 WHERE operation=? AND job=? AND consumed=0',(OPERATION,job)).rowcount==1)
    transaction(path,write)
    # No automatic retry on lost acknowledgement; a consumed gate stays consumed.
