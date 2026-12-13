"""Static inverse diff and synthetic admission context controls. No candidate execution."""
import copy
import hashlib
import json
import pathlib
import re
import subprocess
import sys
import tempfile

root=pathlib.Path(__file__).resolve().parent
held=(root/'ph04C3CcdEnumExecutionDraft.yml').read_bytes()
candidate=(root/'ph04C3CcdEnumAdmissionCandidateDraft.yml').read_bytes()
def blob(data):
    return hashlib.sha1(b'blob '+str(len(data)).encode('ascii')+b'\0'+data).hexdigest()
count=0
def check(ok):
    global count
    if not ok:raise AssertionError('admission control '+str(count+1))
    count+=1
check(blob(held)=='9efeba42305a2403044df9e5c0b8fe1db17abfe2')
check(blob(candidate)=='e7949268c319e3317346b518075fe5dc763db567')
text=candidate.decode('utf-8','strict')
before='8f8c2b7a04b61078675b79e1055d875dd44749d3'
repo='djakuzi/build-and-break'
branch='stage11/ph04-c3-ccd-enum-native-v1'
workflow='.github/workflows/ph04-c3-ccd-enum-native-v1.yml'
ref='refs/heads/'+branch
head='a'*40
lease='PH04-ENUM-'+before
jobs=('inventory','custody','signed-index','binary-inventory','chromium-custody')
guard_expr=("github.repository == 'djakuzi/build-and-break' && github.event_name == 'push' && "
            "github.ref == 'refs/heads/stage11/ph04-c3-ccd-enum-native-v1' && github.run_attempt == '1' && "
            "github.event.before == '"+before+"' && github.event.after == github.sha && "
            "github.event.created == false && github.event.deleted == false && github.event.forced == false")
holds=re.findall(r'^    if: \$\{\{ false && (.*?) \}\} # hard hold: review only$',text,re.M)
check(holds==[guard_expr]*5)
check(text.count("PH04_CCD_ENUM_EXECUTION_LEASE: '' # intentionally absent; no owner approval recorded")==1)
check('  workflow_dispatch:' not in text and '  push:\n    branches: ['+branch+']\n    paths: ['+workflow+']\n' in text)
check(tuple(re.findall(r'^  ([a-z][a-z-]+):$',text.split('\njobs:\n',1)[1],re.M))==jobs)
blocks=re.findall(r"^      - name: Nonactive admission context guard\n        id: admission-context\n        shell: bash\n        run: \|\n          set -Eeuo pipefail\n          python3 - <<'PH04_ADMISSION_GUARD'\n(.*?)^          PH04_ADMISSION_GUARD\n",text,re.M|re.S)
check(len(blocks)==5 and all(b==blocks[0] for b in blocks))
check(text.count('    steps:\n      - name: Nonactive admission context guard\n')==5)
guard='\n'.join(line[10:] for line in blocks[0].splitlines())+'\n'
compile(guard,'<admission-guard>','exec')
check(True)
shell="set -Eeuo pipefail\npython3 - <<'PH04_ADMISSION_GUARD'\n"+guard+"PH04_ADMISSION_GUARD\n"
check(subprocess.run(['/bin/bash','-n'],input=shell,text=True,capture_output=True,timeout=10).returncode==0)
# Invert only enumerated admission edits; require byte equality of
# everything else, including embedded helpers, package pins and VM body.
old=text.replace('name: PH04 CCD initializer enum admission NONACTIVE REVIEW TEMPLATE',
                 'name: PH04 CCD initializer enum evidence DISABLED REVIEW DRAFT',1)
old=old.replace("  push:\n    branches: ["+branch+"]\n    paths: ["+workflow+"]\npermissions: {}\nenv:\n  PH04_CCD_ENUM_EXECUTION_LEASE: '' # intentionally absent; no owner approval recorded",
                '  workflow_dispatch:\npermissions: {}',1)
old,n=re.subn(r"^      - name: Nonactive admission context guard\n        id: admission-context\n        shell: bash\n        run: \|\n          set -Eeuo pipefail\n          python3 - <<'PH04_ADMISSION_GUARD'\n.*?^          PH04_ADMISSION_GUARD\n",'',old,flags=re.M|re.S)
check(n==5)
old,n=re.subn(r'^    if: \$\{\{ false && .*? \}\} # hard hold: review only$',lambda m:'    if: ${{ false }} # hard hold',old,flags=re.M)
check(n==5)
old=old.replace('    needs: [inventory, custody, signed-index, chromium-custody]\n    if: ${{ false }} # hard hold\n',
                '    needs: [inventory, custody, signed-index, chromium-custody]\n    if: ${{ false }} # hard hold: not an execution lease\n',1)
old=old.replace('      - name: Held CCD initializer enum observations\n        shell: bash\n',
                "      - name: Held CCD initializer enum observations\n        shell: bash\n        env:\n          PH04_CCD_ENUM_EXECUTION_LEASE: '' # intentionally absent; exact reviewed decision required\n",1)
old=old.replace("      - name: Preserve initializer-only evidence even on failure\n        if: ${{ always() && steps.admission-context.outcome == 'success' }}",
                "      - name: Preserve initializer-only evidence even on failure\n        if: ${{ always() }}",1)
check(old.encode('utf-8')==held)
event={'ref':ref,'before':before,'after':head,'created':False,'deleted':False,'forced':False,
       'repository':{'full_name':repo},'head_commit':{'id':head},'commits':[{'id':head}]}
with tempfile.TemporaryDirectory() as td:
    p=pathlib.Path(td)/'event.json'
    env={'GITHUB_REPOSITORY':repo,'GITHUB_EVENT_NAME':'push','GITHUB_REF':ref,
         'GITHUB_WORKFLOW_REF':repo+'/'+workflow+'@'+ref,'GITHUB_WORKFLOW_SHA':head,
         'GITHUB_RUN_ATTEMPT':'1','GITHUB_RUN_ID':'123','GITHUB_JOB':'binary-inventory',
         'GITHUB_SHA':head,'PH04_CCD_ENUM_EXECUTION_LEASE':lease,'GITHUB_EVENT_PATH':str(p)}
    def invoke(override=None,evt=None,raw=None,success=False):
        e=dict(env)
        for k,v in (override or {}).items():
            if v is None:e.pop(k,None)
            else:e[k]=v
        p.write_bytes(raw if raw is not None else json.dumps(event if evt is None else evt).encode())
        r=subprocess.run([sys.executable,'-I','-B','-c',guard],env=e,
                         stdin=subprocess.DEVNULL,stdout=subprocess.PIPE,stderr=subprocess.PIPE,timeout=5)
        check((r.returncode==0 and r.stdout==b'CCD_ENUM_ADMISSION_CONTEXT PASS\n' and not r.stderr)
              if success else (r.returncode!=0 and b'CCD_ENUM_ADMISSION_CONTEXT PASS' not in r.stdout))
    for job in jobs:invoke({'GITHUB_JOB':job},success=True)
    for k,v in [('GITHUB_REPOSITORY','other/repo'),('GITHUB_EVENT_NAME','workflow_dispatch'),
                ('GITHUB_EVENT_NAME','pull_request'),('GITHUB_REF','refs/heads/main'),
                ('GITHUB_WORKFLOW_REF',repo+'/'+workflow+'@refs/heads/main'),
                ('GITHUB_WORKFLOW_SHA',before),('GITHUB_RUN_ATTEMPT','2'),('GITHUB_RUN_ATTEMPT','01'),
                ('GITHUB_RUN_ID','0'),('GITHUB_RUN_ID','01'),('GITHUB_RUN_ID','x'),
                ('GITHUB_JOB','aggregate'),('GITHUB_SHA',before),('GITHUB_SHA','A'*40),
                ('GITHUB_SHA','a'*39),('PH04_CCD_ENUM_EXECUTION_LEASE',''),
                ('PH04_CCD_ENUM_EXECUTION_LEASE','PH04-ENUM-'+head),
                ('GITHUB_EVENT_PATH',str(pathlib.Path(td)/'absent'))]:
        invoke({k:v})
    for k in env:invoke({k:None})
    for k,v in [('ref','refs/heads/main'),('before','b'*40),('after','b'*40),
                ('created',True),('deleted',True),('forced',True),('forced',0),
                ('repository',{'full_name':'other/repo'}),('head_commit',None),
                ('head_commit',{'id':before}),('commits',[]),
                ('commits',[{'id':head},{'id':before}]),('commits',[{'id':before}]),
                ('commits',{}),('repository',[])]:
        altered=copy.deepcopy(event);altered[k]=v;invoke(evt=altered)
    for k in ('before','after','created','deleted','forced','commits','repository','head_commit','ref'):
        altered=copy.deepcopy(event);altered.pop(k);invoke(evt=altered)
    for raw in (b'',b'\xff',b'{',b'[]',b'{"ref":"a","ref":"b"}',b' '*(2*1024*1024+1)):
        invoke(raw=raw)
    # Documented limitation, not replay prevention: an identical synthetic
    # event passes again. A durable external one-shot decision is required.
    invoke(success=True);invoke(success=True)
print('CCD_ENUM_ADMISSION_GUARD_CONTROLS PASS',count,flush=True)
print('CCD_ENUM_ADMISSION_SCOPE staticOnly=true nativeExecuted=false replayResistance=NOT_ESTABLISHED',flush=True)
