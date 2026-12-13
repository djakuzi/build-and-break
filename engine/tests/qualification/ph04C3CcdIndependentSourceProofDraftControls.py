"""Read-only proof controls on exact historical diagnostic checkout."""
import sys
from ph04C3CcdIndependentSourceProofDraft import prove_local,object_id
from ph04C3CcdOneShotLeaseModelDraft import BASE,WORKFLOW
from ph04C3CcdPartialVisibilityAdapterDraft import bind_fixture
from ph04C3CcdAdmissionObserverModelDraftControls import SCOPE,NOW,snapshot
from ph04C3CcdPartialVisibilityAdapterDraftControls import raw

EXPECTED={'before':'86b15242199ac0449ed605e9e72b3d3aad590a19',
          'head':'b82325610170aaf0f7ab313ecd2347b54c6d9d0c',
          'workflow_blob':'e473d5be1034607962f00c5ac82f5fe4cd9a1b6f',
          'path':'.github/workflows/ph04-c3-ccd-evidence-observe.yml'}
count=0
def check(ok):
    global count
    if not ok:raise AssertionError('source proof '+str(count+1))
    count+=1
def deny(fn):
    try:fn()
    except ValueError:check(True)
    else:raise AssertionError('unexpected source acceptance')

repo=sys.argv[1]
proof=prove_local(repo,EXPECTED)
check(proof=={k:EXPECTED[k] for k in ('before','head','workflow_blob')})
check(object_id('blob',b'hello\n')=='ce013625030ba8dba906f756967f9e9ca394464a')
for k,v in [('before',BASE),('before',EXPECTED['head']),('head',EXPECTED['before']),
            ('head','f'*40),('workflow_blob','f'*40),('path',WORKFLOW),
            ('path','../workflow.yml'),('head','HEAD'),('workflow_blob',None)]:
    deny(lambda k=k,v=v:prove_local(repo,{**EXPECTED,k:v}))
for k in EXPECTED:
    x=dict(EXPECTED);x.pop(k);deny(lambda x=x:prove_local(repo,x))
deny(lambda:prove_local(repo,{**EXPECTED,'extra':0}))
for kind,data in [('tree',b'x'),('blob',b''),('commit','text'),('blob',b'x'*(512*1024+1))]:
    deny(lambda kind=kind,data=data:object_id(kind,data))
r,p=raw(snapshot())
deny(lambda:bind_fixture(SCOPE,r,p,proof,{},NOW))
print('CCD_INDEPENDENT_SOURCE_PROOF_CONTROLS PASS',count,flush=True)
print('CCD_INDEPENDENT_SOURCE_SCOPE historicalDiagnosticOnly=true originalPushAuthenticated=false admissionEligible=false nativeExecuted=false',flush=True)
