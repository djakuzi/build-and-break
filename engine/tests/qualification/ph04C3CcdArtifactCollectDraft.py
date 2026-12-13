"""Disabled CCD aggregate collector. Authenticated read-only Actions GETs.
Execution belongs exclusively in the future reviewed aggregate job.
"""
import json
import math
import shutil
import signal
import time
from contextlib import contextmanager, nullcontext
import os
import pathlib
import resource
import subprocess
import tempfile
from ph04C3CcdArtifactInventoryDraft import bind_inventory, REPOSITORY, MAX_LOG
from ph04C3CcdRawLogTransportDraft import ENDPOINT, get_job_log
from ph04C3CcdZipCustodyDraft import need, stage_campaign, hexstr, positive

MAX_API = 2 * 1024 * 1024
COLLECT_SECONDS = 720
REQUEST_SECONDS = 60


class Deadline:
    def __init__(self, clock):
        self.clock=clock
        self.last=clock()
        need(math.isfinite(self.last),'aggregate-clock')
        self.end=self.last+COLLECT_SECONDS

    def remaining(self):
        now=self.clock()
        need(math.isfinite(now) and now>=self.last,'aggregate-clock')
        self.last=now
        remaining=self.end-now
        need(remaining>0,'aggregate-deadline')
        return remaining

    def request_timeout(self):
        return min(REQUEST_SECONDS,self.remaining())


@contextmanager
def hard_deadline(seconds):
    # Trusted Linux runner, main thread only. Refuse to overwrite another timer.
    need(type(seconds) in (int,float) and math.isfinite(seconds) and 0<seconds<=COLLECT_SECONDS,'aggregate-alarm')
    need(signal.getitimer(signal.ITIMER_REAL)==(0.0,0.0),'aggregate-alarm-in-use')
    previous=signal.getsignal(signal.SIGALRM)
    def expired(signum,frame):
        raise TimeoutError('aggregate-deadline')
    signal.signal(signal.SIGALRM,expired)
    try:
        signal.setitimer(signal.ITIMER_REAL,seconds)
        yield
    finally:
        signal.setitimer(signal.ITIMER_REAL,0)
        signal.signal(signal.SIGALRM,previous)


def get(endpoint, target, cap, *, timeout=REQUEST_SECONDS):
    need(type(timeout) in (int,float) and math.isfinite(timeout) and 0<timeout<=REQUEST_SECONDS,'api-timeout')
    # All endpoints are constructed from validated numeric IDs or fixed strings.
    # Enforce an actual write limit in the child, not only after downloading.
    def limit():
        resource.setrlimit(resource.RLIMIT_FSIZE, (cap, cap))
        resource.setrlimit(resource.RLIMIT_CORE, (0, 0))
    # Acquire ownership before entering cleanup; never unlink an existing target.
    with target.open('xb') as f:
        try:
            subprocess.run(['gh', 'api', '--method', 'GET', endpoint], stdin=subprocess.DEVNULL,
                           stdout=f, stderr=subprocess.DEVNULL, timeout=timeout, check=True,
                           preexec_fn=limit)
            need(0 < os.fstat(f.fileno()).st_size <= cap, 'api-file-bound')
        except BaseException:
            target.unlink(missing_ok=True)
            raise


def decode_json(raw):
    def pairs(items):
        result = {}
        for k, v in items:
            need(k not in result, 'duplicate-api-key')
            result[k] = v
        return result
    return json.loads(raw.decode('utf-8', 'strict'), object_pairs_hook=pairs)


def complete_list(payload, key):
    need(type(payload.get('total_count')) is int and isinstance(payload.get(key), list)
         and payload['total_count'] == len(payload[key]) and len(payload[key]) <= 100,
         'api-pagination')
    return payload[key]


def fetch_aggregate(endpoint, target, cap, *, timeout=REQUEST_SECONDS):
    # All job logs use original REST bytes. A malformed job route or failure
    # must never fall back to the legacy CLI acquisition.
    need(type(endpoint) is str, 'aggregate-endpoint')
    if endpoint.startswith('repos/'+REPOSITORY+'/actions/jobs/'):
        need(ENDPOINT.fullmatch(endpoint) is not None and cap==MAX_LOG,'aggregate-log-route')
        return get_job_log(endpoint,target,cap,timeout=timeout)
    return get(endpoint,target,cap,timeout=timeout)


def collect(work, env, fetch=None, *, clock=time.monotonic):
    budget=Deadline(clock)
    need(env.get('GITHUB_REPOSITORY') == REPOSITORY and env.get('GITHUB_JOB') == 'aggregate'
         and env.get('GITHUB_RUN_ATTEMPT') == '1' and positive(env.get('GITHUB_RUN_ID'))
         and hexstr(env.get('GITHUB_SHA'), 40)
         and hexstr(env.get('PH04_CCD_ENUM_EVIDENCE_SHA256'), 64), 'collector-context')
    # Exact workflow path and branch must be frozen during future admission.
    workflow = env.get('PH04_CCD_EXPECTED_WORKFLOW', '')
    branch = env.get('PH04_CCD_EXPECTED_BRANCH', '')
    need(workflow.startswith('.github/workflows/ph04-c3-ccd-') and workflow.endswith('.yml')
         and '/' not in workflow[len('.github/workflows/'): ]
         and branch.startswith('stage11/ph04-c3-ccd-') and
         env.get('GITHUB_REF') == 'refs/heads/'+branch
         and env.get('GITHUB_WORKFLOW_REF') == REPOSITORY+'/'+workflow+'@refs/heads/'+branch,
         'workflow-context')
    enums = decode_json(env.get('PH04_CCD_ENUM_MAP','').encode('ascii'))
    identity = {'runId':env['GITHUB_RUN_ID'], 'runAttempt':'1', 'headSha':env['GITHUB_SHA'],
                'enumEvidenceSha256':env['PH04_CCD_ENUM_EVIDENCE_SHA256']}
    prefix = f"repos/{REPOSITORY}/actions"
    run_url = prefix+'/runs/'+identity['runId']
    work = pathlib.Path(work)
    work.mkdir(mode=0o700, exist_ok=False)
    try:
        # Keep the alarm through local staging and anchor publication, not
        # only network calls. Injected fixture transports use the fake clock.
        with hard_deadline(budget.remaining()) if fetch is None else nullcontext():
            archives = work/'archives'
            archives.mkdir(mode=0o700)
            def acquire(endpoint,target,cap):
                timeout=budget.request_timeout()
                if fetch is None:
                    fetch_aggregate(endpoint,target,cap,timeout=timeout)
                else:
                    fetch(endpoint,target,cap)
                budget.remaining()
            def data(endpoint, cap=MAX_API):
                with tempfile.TemporaryDirectory(dir=work, prefix='api-') as td:
                    p = pathlib.Path(td)/'response'
                    acquire(endpoint,p,cap)
                    need(0<p.stat().st_size<=cap,'api-response-cap')
                    return p.read_bytes()
            run = decode_json(data(run_url))
            need(run.get('path') == workflow and run.get('head_branch') == branch, 'workflow-binding')
            jobs = complete_list(decode_json(data(run_url+'/attempts/1/jobs?per_page=100')), 'jobs')
            artifacts = complete_list(decode_json(data(run_url+'/artifacts?per_page=100')), 'artifacts')
            rows = bind_inventory(identity,run,jobs,artifacts,
                                  lambda job_id:data(prefix+'/jobs/'+str(job_id)+'/logs',MAX_LOG))
            for row in rows:
                # Metadata and digest checked again by the independent staging reader.
                acquire(prefix+'/artifacts/'+row['artifactId']+'/zip',archives/(row['name']+'.zip'),row['archiveBytes'])
            budget.remaining()
            staged = stage_campaign(archives,work/'staged',identity,rows)
            budget.remaining()
            with (work/'bound.json').open('x',encoding='ascii') as f:
                json.dump({'identity':identity,'enums':enums,'anchors':staged['anchors']},f,separators=(',',':'))
            budget.remaining()
            return {'status':staged['status'],'shards':staged['shards'],'files':staged['files'],
                    'scope':'RETAINED_ONLY','nativeQualification':'NOT_ESTABLISHED'}
    except BaseException:
        # Never leave consumable partial evidence. Private archives remain
        # diagnostic-only for the existing workflow's always-cleanup step.
        (work/'bound.json').unlink(missing_ok=True)
        if (work/'staged').exists():
            shutil.rmtree(work/'staged')
        raise



if __name__ == '__main__':
    import sys
    if len(sys.argv)!=2:
        raise SystemExit(2)
    print('CCD_EXTERNAL_ARCHIVE_CUSTODY '+json.dumps(collect(sys.argv[1],os.environ),separators=(',',':')))
