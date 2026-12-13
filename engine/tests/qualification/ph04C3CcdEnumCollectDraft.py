"""Read-only custody for a completed, separately admitted enum-only run.
No candidate execution. Trusted expected run/job/head/path are external inputs.
Failed/mismatched runs are diagnostic only, never produce an admission anchor.
"""
import ast
import io
import json
import os
import pathlib
import re
import shutil
import stat
import tempfile
import zipfile
from ph04C3CcdArtifactCollectDraft import get, decode_json, complete_list, MAX_API
from ph04C3CcdRawLogTransportDraft import get_job_log, ENDPOINT
from ph04C3CcdZipCustodyDraft import need, digest, hexstr, positive, read_archive

REPO = 'djakuzi/build-and-break'
CAPS = {'manifest.json':4096,'guest-node.log':2097152,'guest-chromium.log':2097152,
        'node-report.json':4096,'chromium-report.json':4096,'observations.json':8192,
        'verdict.json':8192,'receipt.json':8192}
MAX_ZIP = 5 * 1024 * 1024
MAX_LOG = 4 * 1024 * 1024
STAMP = r'\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d(?:\.\d{1,9})?Z '
HEX = r'[a-f0-9]{64}'
MODES = ('node','chromium')
JOBS = {'inventory','custody','signed-index','chromium-custody','binary-inventory'}


def bind_log(raw, expected):
    need(isinstance(raw,bytes) and 0<len(raw)<=MAX_LOG,'log-cap')
    lines=raw.decode('utf-8','strict').splitlines()
    def one(prefix):
        hits=[(i,re.sub('^'+STAMP,'',s,count=1)) for i,s in enumerate(lines)
              if re.match('^'+STAMP+re.escape(prefix),s)]
        need(len(hits)==1,'log-count:'+prefix)
        return hits[0]
    ri,ram=one('GUEST_INITRAMFS_SHA256')
    m=re.fullmatch(r'GUEST_INITRAMFS_SHA256 ('+HEX+r') ([1-9][0-9]{0,9})',ram)
    need(m is not None and int(m[2])<=512*1024*1024,'ramdisk')
    anchor={'runId':expected['runId'],'headSha':expected['headSha'],'ramdiskSha256':m[1],'serial':{}}
    last=ri
    for mode in MODES:
        si,security=one('QEMU_HOST_SECURITY '+mode)
        prefix='QEMU_HOST_SECURITY '+mode+' '
        need(security.startswith(prefix),'security-prefix')
        s=ast.literal_eval(security[len(prefix):])
        need(isinstance(s,dict) and set(s)=={'Seccomp','Seccomp_filters','NoNewPrivs','CapEff'} and
             s['Seccomp']=='2' and s['NoNewPrivs']=='1' and isinstance(s['CapEff'],str) and
             re.fullmatch(r'0+',s['CapEff']) and isinstance(s['Seccomp_filters'],str) and
             re.fullmatch(r'[1-9][0-9]*',s['Seccomp_filters']),'host-security')
        ei,exit_line=one('GUEST_EXIT '+mode)
        e=re.fullmatch(r'GUEST_EXIT '+mode+r' 0 elapsed ([0-9]+(?:\.[0-9]{1,3})?) bytes ([1-9][0-9]{0,7})',exit_line)
        li,log=one('GUEST_LOG_SHA256 '+mode)
        l=re.fullmatch(r'GUEST_LOG_SHA256 '+mode+r' ('+HEX+r') ([1-9][0-9]{0,7})',log)
        wi,worker=one('B02_ROOT_WORKER '+mode)
        w=re.fullmatch(r'B02_ROOT_WORKER '+mode+r' 0 0 0 0 ([1-9][0-9]{0,11})',worker)
        ci,canary=one('GUEST_HOST_FILE_CANARY PASS '+mode)
        need(e and l and w and 0<float(e[1])<=120 and int(e[2])==int(l[2])<=2097152 and
             int(w[1])<=536870912 and canary=='GUEST_HOST_FILE_CANARY PASS '+mode and
             last<si<ei<li<wi<ci,'host-observation')
        anchor['serial'][mode]={'sha256':l[1],'bytes':int(l[2]),'peakBytes':int(w[1])}
        last=ci
    vi,receipt=one('CCD_ENUM_RECEIPT')
    v=re.fullmatch(r'CCD_ENUM_RECEIPT ('+HEX+r') ENUM_OBSERVATIONS_MATCH_SOURCE',receipt)
    ki,cleanup=one('ELF_CLEANUP')
    need(v and cleanup=='ELF_CLEANUP PASS' and last<vi<ki,'receipt-or-cleanup')
    anchor['receiptSha256']=v[1]
    return anchor


def bind_metadata(expected,run,jobs,artifacts):
    need(isinstance(expected,dict) and set(expected)=={'runId','headSha','jobId','workflow','branch'} and
         positive(expected['runId']) and positive(expected['jobId']) and hexstr(expected['headSha'],40) and
         isinstance(expected['workflow'],str) and re.fullmatch(r'\.github/workflows/ph04-c3-ccd-enum-[a-z0-9-]+\.yml',expected['workflow']) and
         isinstance(expected['branch'],str) and re.fullmatch(r'stage11/ph04-c3-ccd-enum-[a-z0-9-]+',expected['branch']),'expected')
    rid=int(expected['runId']);head=expected['headSha']
    need(run.get('id')==rid and run.get('head_sha')==head and run.get('run_attempt')==1 and
         run.get('event')=='push' and run.get('status')=='completed' and run.get('conclusion')=='success' and
         run.get('path')==expected['workflow'] and run.get('head_branch')==expected['branch'] and
         run.get('repository',{}).get('full_name')==REPO and run.get('head_repository',{}).get('full_name')==REPO,'run')
    need(isinstance(jobs,list) and len(jobs)==5 and {j.get('name') for j in jobs}==JOBS and
         len({j.get('id') for j in jobs})==5,'jobs')
    for j in jobs:
        need(type(j.get('id')) is int and j['id']>0 and j.get('run_id')==rid and
             j.get('head_sha')==head and j.get('run_attempt')==1 and
             j.get('status')=='completed' and j.get('conclusion')=='success','job')
        if j['name']=='binary-inventory':need(j['id']==int(expected['jobId']),'job-id')
    need(isinstance(artifacts,list) and len(artifacts)==1,'artifact-count')
    a=artifacts[0]
    need(a.get('name')=='ph04-ccd-enum-evidence' and type(a.get('id')) is int and a['id']>0 and
         a.get('expired') is False and type(a.get('size_in_bytes')) is int and 0<a['size_in_bytes']<=MAX_ZIP and
         isinstance(a.get('digest'),str) and re.fullmatch('sha256:'+HEX,a['digest']) and
         a.get('workflow_run',{}).get('id')==rid and a.get('workflow_run',{}).get('head_sha')==head,'artifact')
    return {'id':str(a['id']),'bytes':a['size_in_bytes'],'sha256':a['digest'][7:]}


def stage(raw,meta,anchor,out):
    need(len(raw)==meta['bytes'] and 0<len(raw)<=MAX_ZIP and digest(raw)==meta['sha256'],'zip-digest')
    out=pathlib.Path(out)
    with zipfile.ZipFile(io.BytesIO(raw)) as z:
        members=z.infolist()
        need(len(members)==len(CAPS) and {m.filename for m in members}==set(CAPS),'zip-inventory')
        for m in members:
            n=m.filename
            need(n==m.orig_filename and not m.is_dir() and stat.S_IFMT(m.external_attr>>16) in (0,stat.S_IFREG) and
                 m.compress_type in (zipfile.ZIP_STORED,zipfile.ZIP_DEFLATED) and
                 not m.flag_bits&(1|32|64|8192) and 0<m.file_size<=CAPS[n] and m.compress_size<=len(raw),'zip-member')
        out.mkdir(mode=0o700,exist_ok=False)
        try:
            for m in members:
                with z.open(m) as f:
                    b=f.read(m.file_size+1)
                    need(len(b)==m.file_size and not f.read(1),'zip-length')
                if m.filename=='receipt.json':need(digest(b)==anchor['receiptSha256'],'receipt-anchor')
                for mode in MODES:
                    if m.filename=='guest-'+mode+'.log':
                        a=anchor['serial'][mode]
                        need(len(b)==a['bytes'] and digest(b)==a['sha256'],'serial-anchor')
                fd=os.open(out/m.filename,os.O_WRONLY|os.O_CREAT|os.O_EXCL|os.O_NOFOLLOW,0o600)
                with os.fdopen(fd,'wb') as f:f.write(b)
        except BaseException:
            shutil.rmtree(out)
            raise


def fetch_enum(endpoint,target,cap):
    # Raw logs only; metadata and ZIP acquisition retain their existing contract.
    # A raw acquisition failure never retries via the transforming CLI log view.
    if ENDPOINT.fullmatch(endpoint):
        return get_job_log(endpoint,target,cap)
    return get(endpoint,target,cap)


def collect(work,expected,fetch=fetch_enum):
    # No network requests before validating numeric run/job IDs and exact pins.
    need(positive(expected.get('runId')) and positive(expected.get('jobId')) and hexstr(expected.get('headSha'),40),'context')
    work=pathlib.Path(work);work.mkdir(mode=0o700,exist_ok=False)
    try:
        prefix='repos/'+REPO+'/actions'
        url=prefix+'/runs/'+expected['runId']
        def data(endpoint,cap=MAX_API):
            with tempfile.TemporaryDirectory(dir=work,prefix='api-') as td:
                p=pathlib.Path(td)/'response';fetch(endpoint,p,cap)
                need(0<p.stat().st_size<=cap,'response-cap')
                return p.read_bytes()
        run=decode_json(data(url))
        jobs=complete_list(decode_json(data(url+'/attempts/1/jobs?per_page=100')),'jobs')
        artifacts=complete_list(decode_json(data(url+'/artifacts?per_page=100')),'artifacts')
        meta=bind_metadata(expected,run,jobs,artifacts)
        anchor=bind_log(data(prefix+'/jobs/'+expected['jobId']+'/logs',MAX_LOG),expected)
        p=work/'artifact.zip';fetch(prefix+'/artifacts/'+meta['id']+'/zip',p,meta['bytes'])
        raw=read_archive(p,meta['bytes'],meta['sha256'])
        stage(raw,meta,anchor,work/'staged')
        (work/'bound.json').write_text(json.dumps({'anchor':anchor,'artifact':meta},separators=(',',':')),encoding='ascii')
        return {'status':'ENUM_ZIP_CUSTODY_PASS','files':8,'nativeQualification':'NOT_ESTABLISHED'}
    except BaseException:
        shutil.rmtree(work)
        raise


if __name__=='__main__':
    import sys
    if len(sys.argv)!=3:raise SystemExit(2)
    print(json.dumps(collect(sys.argv[1],decode_json(pathlib.Path(sys.argv[2]).read_bytes())),separators=(',',':')))
