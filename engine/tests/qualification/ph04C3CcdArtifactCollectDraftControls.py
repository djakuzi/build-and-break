"""Synthetic authenticated-API-shaped responses and real ZIP roundtrip.
No external API calls, candidate or VM.
"""
import copy
import hashlib
import json
import pathlib
import sys
from unittest.mock import patch
import ph04C3CcdArtifactCollectDraft as aggregate
from ph04C3CcdArtifactCollectDraft import collect, complete_list, decode_json
from ph04C3CcdArtifactInventoryDraft import bind_inventory, bind_logs, REPOSITORY, JOBS
from ph04C3CcdZipCustodyDraftControls import run as zip_controls


def run(source, work, supplied):
    checks = []
    def check(name, ok):
        if not ok:
            raise AssertionError(name)
        checks.append({'name':name,'pass':True})
    def deny(name, f):
        try:
            f()
        except (ValueError, KeyError, TypeError, OSError):
            check(name, True)
            return
        raise AssertionError('accepted: '+name)
    ident = supplied['identity']
    rid, head = int(ident['runId']), ident['headSha']
    workflow = '.github/workflows/ph04-c3-ccd-synthetic.yml'
    branch = 'stage11/ph04-c3-ccd-synthetic'
    env = {'GITHUB_REPOSITORY':REPOSITORY,'GITHUB_JOB':'aggregate','GITHUB_RUN_ATTEMPT':'1',
           'GITHUB_RUN_ID':str(rid),'GITHUB_SHA':head,'GITHUB_REF':'refs/heads/'+branch,
           'GITHUB_WORKFLOW_REF':REPOSITORY+'/'+workflow+'@refs/heads/'+branch,
           'PH04_CCD_EXPECTED_WORKFLOW':workflow,'PH04_CCD_EXPECTED_BRANCH':branch,
           'PH04_CCD_ENUM_EVIDENCE_SHA256':ident['enumEvidenceSha256'],
           'PH04_CCD_ENUM_MAP':json.dumps(supplied['enums'],separators=(',',':'))}
    zwork=work/'fixture'
    zwork.mkdir()
    z=zip_controls(source,zwork,supplied)
    run_meta={'id':rid,'head_sha':head,'run_attempt':1,'event':'push',
              'repository':{'full_name':REPOSITORY},'head_repository':{'full_name':REPOSITORY},
              'path':workflow,'head_branch':branch}
    names=sorted(JOBS)+[f'binary-inventory ({i})' for i in range(23)]+['aggregate']
    jobs=[{'name':name,'id':1000+i,'run_id':rid,'head_sha':head,'run_attempt':1,
           'status':'in_progress' if name=='aggregate' else 'completed',
           'conclusion':None if name=='aggregate' else 'success'} for i,name in enumerate(names)]
    arts, logs, blobs = [], {}, {}
    stamp='2026-12-13T21:00:00.1234567Z '
    for a in z['anchors']:
        i=a['shard']
        name=f'ph04-ccd-shard-{i}'
        raw=(zwork/'archives'/(name+'.zip')).read_bytes()
        aid=2000+i
        arts.append({'id':aid,'name':name,'expired':False,'size_in_bytes':len(raw),
                     'digest':'sha256:'+hashlib.sha256(raw).hexdigest(),
                     'workflow_run':{'id':rid,'head_sha':head}})
        lines=[f'CCD_SHARD_ANCHOR {i} {a["manifestSha256"]} {a["planSha256"]}']
        for r in a['receipts']:
            j=r['caseIndex']; mode='node' if j<69 else 'chromium'
            lines.append(f'CCD_CASE_RECEIPT {j} {mode} SCOPED_OBSERVATIONS_PASS {r["sha256"]}')
        lines.extend([f'CCD_SHARD_COMPLETE {i} 6/6; physical and aggregate acceptance NOT established','ELF_CLEANUP PASS'])
        jid=next(j['id'] for j in jobs if j['name']==f'binary-inventory ({i})')
        logs[jid]=('echo CCD_CASE_RECEIPT ignored\n'+''.join(stamp+s+'\n' for s in lines)).encode()
        blobs[aid]=raw
    def read_log(jid):return logs[jid]
    def bind(r=run_meta,j=jobs,a=arts,l=read_log):return bind_inventory(ident,r,j,a,l)
    rows=bind()
    check('bind-all',len(rows)==23 and sum(len(r['receipts']) for r in rows)==138)
    for k,v in [('id',0),('head_sha','f'*40),('run_attempt',2),('event','workflow_dispatch'),
                ('repository',{'full_name':'other/repo'}),('head_repository',{'full_name':'other/repo'})]:
        deny('run/'+k,lambda:bind(r={**run_meta,k:v}))
    for label, fn in [
        ('missing',lambda a:a.pop()),('duplicate',lambda a:a[1].update(id=a[0]['id'])),
        ('name',lambda a:a[0].update(name='other')),('attempt',lambda a:a[0].update(run_attempt=2)),
        ('run',lambda a:a[0].update(run_id=0)),('head',lambda a:a[0].update(head_sha='f'*40)),
        ('failure',lambda a:a[0].update(conclusion='failure')),
        ('aggregate-status',lambda a:a[-1].update(status='completed'))]:
        bad=copy.deepcopy(jobs);fn(bad);deny('job/'+label,lambda:bind(j=bad))
    for label,fn in [
        ('missing',lambda a:a.pop()),('name',lambda a:a[0].update(name='other')),
        ('expired',lambda a:a[0].update(expired=True)),('digest',lambda a:a[0].update(digest='bad')),
        ('size',lambda a:a[0].update(size_in_bytes=0)),('run',lambda a:a[0]['workflow_run'].update(id=0)),
        ('head',lambda a:a[0]['workflow_run'].update(head_sha='f'*40))]:
        bad=copy.deepcopy(arts);fn(bad);deny('artifact/'+label,lambda:bind(a=bad))
    jid=next(j['id'] for j in jobs if j['name']=='binary-inventory (0)')
    original=logs[jid]
    lines=original.decode().splitlines()
    for label,fn in [
        ('missing-anchor',lambda x:x[:1]+x[2:]),('duplicate-anchor',lambda x:x+[x[1]]),
        ('wrong-index',lambda x:[l.replace('CCD_CASE_RECEIPT 0 ','CCD_CASE_RECEIPT 1 ') for l in x]),
        ('wrong-runtime',lambda x:[l.replace('CCD_CASE_RECEIPT 0 node','CCD_CASE_RECEIPT 0 chromium') for l in x]),
        ('wrong-status',lambda x:[l.replace('SCOPED_OBSERVATIONS_PASS','PASS') for l in x]),
        ('missing-case',lambda x:x[:2]+x[3:]),('out-of-order',lambda x:[x[0],x[2],x[1],*x[3:]]),
        ('missing-complete',lambda x:x[:-2]+x[-1:]),('missing-cleanup',lambda x:x[:-1]),
        ('duplicate-cleanup',lambda x:x+x[-1:])]:
        deny('log/'+label,lambda:bind_logs(0,('\n'.join(fn(lines))+'\n').encode()))
    deny('log-nonutf8',lambda:bind_logs(0,b'\xff'))
    deny('duplicate-api-key',lambda:decode_json(b'{"a":1,"a":2}'))
    deny('pagination',lambda:complete_list({'total_count':2,'jobs':[{}]},'jobs'))
    prefix=f'repos/{REPOSITORY}/actions'
    run_url=prefix+'/runs/'+str(rid)
    def enc(o):return json.dumps(o,separators=(',',':')).encode()
    endpoints={run_url:enc(run_meta),
               run_url+'/attempts/1/jobs?per_page=100':enc({'total_count':len(jobs),'jobs':jobs}),
               run_url+'/artifacts?per_page=100':enc({'total_count':len(arts),'artifacts':arts})}
    endpoints.update({prefix+'/jobs/'+str(k)+'/logs':v for k,v in logs.items()})
    endpoints.update({prefix+'/artifacts/'+str(k)+'/zip':v for k,v in blobs.items()})
    fetched=[]
    def fetch(url,p,cap):
        data=endpoints[url]
        if len(data)>cap:raise ValueError('fixture-cap')
        with p.open('xb') as f:f.write(data)
        fetched.append(url)
    collected=work/'collected'
    result=collect(collected,env,fetch)
    check('collector-roundtrip',result['status']=='ZIP_STAGING_PASS' and result['files']==874 and
          result['shards']==23 and len(fetched)==49 and len(set(fetched))==49)
    bound=json.loads((collected/'bound.json').read_text())
    check('bound-identity',bound['identity']==ident and bound['enums']==supplied['enums'] and
          len(bound['anchors'])==23)
    deny('collector-wrong-repo',lambda:collect(work/'wrong-repo',{**env,'GITHUB_REPOSITORY':'other/repo'},fetch))
    deny('collector-missing-workflow',lambda:collect(work/'wrong-workflow',{**env,'PH04_CCD_EXPECTED_WORKFLOW':''},fetch))
    deny('collector-attempt',lambda:collect(work/'wrong-attempt',{**env,'GITHUB_RUN_ATTEMPT':'2'},fetch))
    # Verify the default dispatch, rather than only the injected fetch seam.
    # All data remain synthetic; no network or candidate execution.
    legacy_calls, raw_calls = [], []
    def legacy(url,p,cap):
        if '/jobs/' in url:raise AssertionError('legacy log fallback')
        legacy_calls.append(url)
        fetch(url,p,cap)
    def raw_log(url,p,cap):
        if not url.endswith('/logs') or cap!=aggregate.MAX_LOG:raise AssertionError('raw route')
        raw_calls.append(url)
        fetch(url,p,cap)
    expected_logs=[prefix+'/jobs/'+str(next(j['id'] for j in jobs if j['name']==f'binary-inventory ({i})'))+'/logs' for i in range(23)]
    expected_legacy=[run_url,run_url+'/attempts/1/jobs?per_page=100',run_url+'/artifacts?per_page=100']+[prefix+'/artifacts/'+str(2000+i)+'/zip' for i in range(23)]
    with patch.object(aggregate,'get',legacy),patch.object(aggregate,'get_job_log',raw_log):
        routed=work/'routed'
        check('default-result',collect(routed,env)==result)
        check('default-raw-order',raw_calls==expected_logs)
        check('default-legacy-order',legacy_calls==expected_legacy)
        check('default-bound', (routed/'bound.json').read_bytes()==(collected/'bound.json').read_bytes())
        check('default-files', all((routed/'staged'/p.relative_to(collected/'staged')).read_bytes()==p.read_bytes()
                                  for p in (collected/'staged').rglob('*') if p.is_file()))
        n=len(raw_calls);m=len(legacy_calls)
        deny('invalid-log-route',lambda:aggregate.fetch_aggregate(prefix+'/jobs/01/logs',work/'invalid',aggregate.MAX_LOG))
        deny('invalid-log-cap',lambda:aggregate.fetch_aggregate(expected_logs[0],work/'invalid',1))
        check('invalid-route-no-fetch',len(raw_calls)==n and len(legacy_calls)==m and not (work/'invalid').exists())
    for i in (0,11,22):
        legacy_calls.clear();raw_calls.clear()
        def fail_log(url,p,cap):
            if url==expected_logs[i]:
                raw_calls.append(url)
                raise ValueError('synthetic-raw-unavailable')
            raw_log(url,p,cap)
        failed=work/f'failed-log-{i}'
        with patch.object(aggregate,'get',legacy),patch.object(aggregate,'get_job_log',fail_log):
            deny(f'raw-failure-{i}',lambda:collect(failed,env))
        check(f'raw-no-fallback-{i}',raw_calls==expected_logs[:i+1] and legacy_calls==expected_legacy[:3])
        check(f'raw-no-anchor-{i}',not (failed/'bound.json').exists() and not (failed/'staged').exists() and
              not any((failed/'archives').iterdir()) and not list(failed.glob('api-*')))
    return {'status':'PASS','checks':checks,'staged':str(collected/'staged'),
            'bound':str(collected/'bound.json'),'nativeQualification':'NOT_RUN'}


if __name__=='__main__':
    source,work,supplied=map(pathlib.Path,sys.argv[1:])
    print(json.dumps(run(source,work,json.loads(supplied.read_text(encoding='ascii'))),separators=(',',':')))
