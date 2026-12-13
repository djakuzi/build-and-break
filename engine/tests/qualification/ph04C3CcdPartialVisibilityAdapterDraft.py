"""Read-only evidence projection and synthetic binding; never an authorization API."""
from ph04C3CcdOneShotLeaseModelDraft import canonical,need,valid_time
from ph04C3CcdAdmissionObserverModelDraft import identifier,instance,JOBS

IDENTITY={'repo','ref','workflow','head','run_id','attempt'}
JOB_FIELDS=('name','id','run_id','head_sha','run_attempt','status','conclusion')
def numeric(value):
    need(type(value) is int and identifier(str(value)))
    return str(value)


def project_visible(run,payload,expected,planned,observed_at):
    """Project complete *visible* REST inventory, not the complete static DAG."""
    valid_time(observed_at)
    need(type(expected) is dict and set(expected)==IDENTITY)
    need(type(planned) in (tuple,list) and 0<len(planned)<=100 and
         all(type(n) is str and n for n in planned) and len(set(planned))==len(planned))
    need(type(run) is dict and type(payload) is dict)
    need({'id','path','head_sha','head_branch','run_attempt','event','status','conclusion',
          'repository','head_repository','head_commit'}<=run.keys())
    need(all(type(run[k]) is dict for k in ('repository','head_repository','head_commit')))
    need(run['repository'].get('full_name')==expected['repo'] and
         run['head_repository'].get('full_name')==expected['repo'] and
         run['head_commit'].get('id')==expected['head'])
    need(numeric(run['id'])==expected['run_id'] and numeric(run['run_attempt'])==expected['attempt']=='1' and
         run['path']==expected['workflow'] and run['head_sha']==expected['head'] and
         type(run['head_branch']) is str and 'refs/heads/'+run['head_branch']==expected['ref'] and run['event']=='push')
    need((run['status']=='in_progress' and run['conclusion'] is None) or
         (run['status']=='completed' and run['conclusion']=='success'))
    rows=payload.get('jobs');total=payload.get('total_count')
    need(type(rows) is list and type(total) is int and 0<total==len(rows)<=len(planned))
    seen=set();ids=set();result=[]
    for row in rows:
        need(type(row) is dict and set(JOB_FIELDS)<=row.keys())
        name=row['name'];jid=numeric(row['id'])
        need(type(name) is str and name in planned and name not in seen and jid not in ids)
        need(numeric(row['run_id'])==expected['run_id'] and numeric(row['run_attempt'])=='1' and
             row['head_sha']==expected['head'])
        need('head_branch' not in row or row['head_branch']==run['head_branch'])
        need((row['status'] in ('queued','in_progress') and row['conclusion'] is None) or
             (row['status']=='completed' and row['conclusion']=='success'))
        seen.add(name);ids.add(jid)
        result.append(dict(name=name,id=jid,run_id=expected['run_id'],attempt='1',
                           status=row['status'],conclusion=row['conclusion']))
    if run['status']=='completed':
        need(seen==set(planned) and all(j['status']=='completed' for j in result))
    return {**expected,'event':'push','status':run['status'],'conclusion':run['conclusion'],
            'observed_at':observed_at,'jobs':result,'unknown':sorted(set(planned)-seen)}


def bind_fixture(scope,run,payload,source,bindings,observed_at):
    """Only for synthetic tests. Source/bindings are assumed independently verified.

    This does NOT verify authenticity or permit a real caller to self-attest.
    """
    canonical(scope)
    need(type(source) is dict and set(source)=={'before','head','workflow_blob'} and
         all(source[k]==scope[k] for k in source))
    facts=project_visible(run,payload,{k:scope[k] for k in IDENTITY},JOBS,observed_at)
    need(type(bindings) is dict and set(bindings)<= {j['id'] for j in facts['jobs']} and
         all(instance(v) for v in bindings.values()) and len(set(bindings.values()))==len(bindings))
    facts.pop('unknown')
    facts.update(before=source['before'],workflow_blob=source['workflow_blob'])
    for row in facts['jobs']:
        row['instance']=bindings.get(row['id'])
    return facts
