"""Synthetic API/log responses and real ZIP roundtrip; no network or candidate."""
import copy
import io
import json
import pathlib
import stat
import sys
import warnings
import zipfile
from ph04C3CcdEnumCollectDraft import bind_log,bind_metadata,collect,stage,CAPS,JOBS,REPO,MAX_ZIP
from ph04C3CcdZipCustodyDraft import digest


def run(source,work,anchor):
    checks=[]
    def check(name,ok):
        if not ok:raise AssertionError(name)
        checks.append({'name':name,'pass':True})
    def deny(name,fn):
        try:fn()
        except (ValueError,TypeError,KeyError,OSError,RuntimeError,zipfile.BadZipFile):
            check(name,True);return
        raise AssertionError('accepted '+name)
    expected={'runId':anchor['runId'],'headSha':anchor['headSha'],'jobId':'1004',
              'workflow':'.github/workflows/ph04-c3-ccd-enum-fixture.yml','branch':'stage11/ph04-c3-ccd-enum-fixture'}
    rid=int(expected['runId']);head=expected['headSha']
    run_meta={'id':rid,'head_sha':head,'run_attempt':1,'event':'push','status':'completed','conclusion':'success',
              'path':expected['workflow'],'head_branch':expected['branch'],'repository':{'full_name':REPO},
              'head_repository':{'full_name':REPO}}
    jobs=[{'name':name,'id':1000+i,'run_id':rid,'head_sha':head,'run_attempt':1,'status':'completed','conclusion':'success'}
          for i,name in enumerate(sorted(JOBS-{'binary-inventory'})+['binary-inventory'])]
    items=[(n,(source/n).read_bytes()) for n in sorted(CAPS)]
    def zip_bytes(entries,compression=zipfile.ZIP_DEFLATED):
        b=io.BytesIO()
        with warnings.catch_warnings():
            warnings.simplefilter('ignore',UserWarning)
            with zipfile.ZipFile(b,'w',compression=compression) as z:
                for n,data in entries:z.writestr(n,data)
        return b.getvalue()
    raw=zip_bytes(items)
    art={'name':'ph04-ccd-enum-evidence','id':2000,'expired':False,'size_in_bytes':len(raw),
         'digest':'sha256:'+digest(raw),'workflow_run':{'id':rid,'head_sha':head}}
    lines=['GUEST_INITRAMFS_SHA256 '+anchor['ramdiskSha256']+' 186157345']
    for mode in ('node','chromium'):
        a=anchor['serial'][mode]
        lines.extend(["QEMU_HOST_SECURITY "+mode+" {'Seccomp': '2', 'Seccomp_filters': '1', 'NoNewPrivs': '1', 'CapEff': '00000000'}",
                      f'GUEST_EXIT {mode} 0 elapsed 20.0 bytes {a["bytes"]}',
                      f'GUEST_LOG_SHA256 {mode} {a["sha256"]} {a["bytes"]}',
                      f'B02_ROOT_WORKER {mode} 0 0 0 0 {a["peakBytes"]}',
                      'GUEST_HOST_FILE_CANARY PASS '+mode])
    lines.extend(['CCD_ENUM_RECEIPT '+anchor['receiptSha256']+' ENUM_OBSERVATIONS_MATCH_SOURCE','ELF_CLEANUP PASS'])
    def log(ls):
        return ('echo CCD_ENUM_RECEIPT ignored\n'+''.join('2026-12-13T21:00:00.1234567Z '+s+'\n' for s in ls)).encode()
    check('log-anchor',bind_log(log(lines),expected)==anchor)
    meta=bind_metadata(expected,run_meta,jobs,[art])
    check('metadata',meta=={'id':'2000','bytes':len(raw),'sha256':digest(raw)})
    for k,v in [('id',0),('head_sha','f'*40),('run_attempt',2),('event','workflow_dispatch'),
                ('status','in_progress'),('conclusion','failure'),('path','other'),('head_branch','other'),
                ('repository',{'full_name':'other/repo'}),('head_repository',{'full_name':'other/repo'})]:
        deny('run/'+k,lambda:bind_metadata(expected,{**run_meta,k:v},jobs,[art]))
    for k,v in [('id',9999),('name','other'),('run_id',0),('head_sha','f'*40),('run_attempt',2),('conclusion','failure')]:
        bad=copy.deepcopy(jobs);bad[-1][k]=v
        deny('job/'+k,lambda:bind_metadata(expected,run_meta,bad,[art]))
    deny('missing-job',lambda:bind_metadata(expected,run_meta,jobs[:-1],[art]))
    deny('extra-artifact',lambda:bind_metadata(expected,run_meta,jobs,[art,art]))
    for k,v in [('name','other'),('expired',True),('digest','bad'),('size_in_bytes',MAX_ZIP+1),
                ('workflow_run',{'id':0,'head_sha':head})]:
        deny('artifact/'+k,lambda:bind_metadata(expected,run_meta,jobs,[{**art,k:v}]))
    for name,fn in [
        ('missing-ramdisk',lambda x:x[1:]),('duplicate-receipt',lambda x:x+[x[-2]]),
        ('security',lambda x:[s.replace("'Seccomp': '2'","'Seccomp': '0'") for s in x]),
        ('exit',lambda x:[s.replace('node 0 elapsed','node 1 elapsed') for s in x]),
        ('size',lambda x:[s.replace('bytes '+str(anchor['serial']['node']['bytes']),'bytes 1') if s.startswith('GUEST_EXIT node') else s for s in x]),
        ('worker',lambda x:[s.replace('node 0 0 0 0','node 0 0 1 0') for s in x]),
        ('canary',lambda x:[s for s in x if s!='GUEST_HOST_FILE_CANARY PASS chromium']),
        ('order',lambda x:[x[0],x[2],x[1],*x[3:]]),
        ('mismatch',lambda x:[s.replace('ENUM_OBSERVATIONS_MATCH_SOURCE','ENUM_OBSERVATIONS_MISMATCH') for s in x]),
        ('cleanup',lambda x:x[:-1])]:
        deny('log/'+name,lambda:bind_log(log(fn(lines)),expected))
    out=work/'negative'
    def variant(name,entries,compression=zipfile.ZIP_DEFLATED):
        b=zip_bytes(entries,compression)
        deny('zip/'+name,lambda:stage(b,{'bytes':len(b),'sha256':digest(b)},anchor,out))
        if out.exists():raise AssertionError('staging leaked')
    variant('missing',items[:-1])
    variant('duplicate',items[:-1]+[items[0]])
    variant('traversal',items[:-1]+[('../escape',b'x')])
    variant('absolute',items[:-1]+[('/escape',b'x')])
    variant('empty',[(n,b'' if n=='manifest.json' else b) for n,b in items])
    variant('oversize',[(n,b'x'*(CAPS[n]+1) if n=='manifest.json' else b) for n,b in items])
    variant('receipt-drift',[(n,b'{}' if n=='receipt.json' else b) for n,b in items])
    variant('serial-drift',[(n,b'x' if n=='guest-node.log' else b) for n,b in items])
    variant('compression',items,zipfile.ZIP_BZIP2)
    zi=zipfile.ZipInfo('manifest.json');zi.create_system=3;zi.external_attr=(stat.S_IFLNK|0o777)<<16
    variant('symlink',[(zi if n=='manifest.json' else n,b) for n,b in items])
    deny('outer-digest',lambda:stage(raw,{**meta,'sha256':'0'*64},anchor,out))
    prefix='repos/'+REPO+'/actions';url=prefix+'/runs/'+expected['runId']
    enc=lambda x:json.dumps(x,separators=(',',':')).encode()
    endpoints={url:enc(run_meta),url+'/attempts/1/jobs?per_page=100':enc({'total_count':5,'jobs':jobs}),
               url+'/artifacts?per_page=100':enc({'total_count':1,'artifacts':[art]}),
               prefix+'/jobs/'+expected['jobId']+'/logs':log(lines),prefix+'/artifacts/2000/zip':raw}
    fetched=[]
    def fetch(endpoint,p,cap):
        b=endpoints[endpoint]
        if len(b)>cap:raise ValueError('cap')
        with p.open('xb') as f:f.write(b)
        fetched.append(endpoint)
    collected=work/'collected'
    result=collect(collected,expected,fetch)
    check('collect',result=={'status':'ENUM_ZIP_CUSTODY_PASS','files':8,'nativeQualification':'NOT_ESTABLISHED'} and len(fetched)==5)
    check('exact-bytes',all((collected/'staged'/n).read_bytes()==b for n,b in items))
    bound=json.loads((collected/'bound.json').read_text())
    check('bound',bound=={'anchor':anchor,'artifact':meta})
    bad=work/'bad'
    endpoints[prefix+'/artifacts/2000/zip']=raw[:-1]+bytes([raw[-1]^1])
    deny('late-corruption',lambda:collect(bad,expected,fetch))
    check('rollback',not bad.exists())
    return {'status':'PASS','checks':checks,'staged':str(collected/'staged'),'bound':str(collected/'bound.json'),
            'nativeQualification':'NOT_RUN'}


if __name__=='__main__':
    source,work,anchor=map(pathlib.Path,sys.argv[1:])
    print(json.dumps(run(source,work,json.loads(anchor.read_text())),separators=(',',':')))
