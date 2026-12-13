"""Read-only trusted Actions metadata/log binding for CCD review.
No candidate execution. API responses are trusted only in the authenticated
repository/run context; no claims about native semantics are derived here.
"""
import json
import re
from ph04C3CcdZipCustodyDraft import check_inventory, need, MAX_ARCHIVE, SHARDS

REPOSITORY = 'djakuzi/build-and-break'
STATUS = ('SCOPED_OBSERVATIONS_PASS', 'SCOPED_KINEMATIC_FAIL',
          'SCOPED_CACHE_DISCREPANCY', 'SCOPED_INCONCLUSIVE')
HEX = r'[a-f0-9]{64}'
STAMP = r'\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d(?:\.\d{1,9})?Z '
JOBS = {'inventory', 'custody', 'signed-index', 'chromium-custody'}
MAX_LOG = 4 * 1024 * 1024


def bind_logs(shard, raw):
    need(isinstance(raw, bytes) and 0 < len(raw) <= MAX_LOG, 'log-bound')
    lines = raw.decode('utf-8', 'strict').splitlines()
    def markers(prefix):
        # Only actual timestamp-prefixed output; the echoed shell source is
        # deliberately excluded. Malformed reserved output is rejected below.
        return [re.sub('^'+STAMP, '', line, count=1) for line in lines
                if re.match('^'+STAMP+re.escape(prefix), line)]
    header = markers('CCD_SHARD_ANCHOR')
    need(len(header) == 1, 'shard-anchor-count')
    m = re.fullmatch(r'CCD_SHARD_ANCHOR (\d{1,2}) ('+HEX+r') ('+HEX+r')', header[0])
    need(m and int(m[1]) == shard, 'shard-anchor')
    order = [re.sub('^'+STAMP, '', line, count=1) for line in lines
             if re.match('^'+STAMP+r'(?:CCD_SHARD_ANCHOR|CCD_CASE_RECEIPT|CCD_SHARD_COMPLETE|ELF_CLEANUP)', line)]
    receipts = []
    for line in markers('CCD_CASE_RECEIPT'):
        r = re.fullmatch(r'CCD_CASE_RECEIPT (\d{1,3}) (node|chromium) ('+
                         '|'.join(STATUS)+r') ('+HEX+r')', line)
        need(r is not None, 'case-line')
        i = int(r[1])
        need(i == shard*6+len(receipts) and r[2] == ('node' if i < 69 else 'chromium'),
             'case-order')
        receipts.append({'caseIndex': i, 'sha256': r[4]})
    need(len(receipts) == 6, 'case-count')
    need(markers('CCD_SHARD_COMPLETE') ==
         [f'CCD_SHARD_COMPLETE {shard} 6/6; physical and aggregate acceptance NOT established'],
         'shard-complete')
    need(markers('ELF_CLEANUP') == ['ELF_CLEANUP PASS'], 'cleanup')
    need(order == header + markers('CCD_CASE_RECEIPT') + markers('CCD_SHARD_COMPLETE') + markers('ELF_CLEANUP'), 'log-order')
    return {'manifestSha256': m[2], 'planSha256': m[3], 'receipts': receipts}


def bind_inventory(identity, run, jobs, artifacts, read_log):
    """Callers must fetch unpaginated complete lists and exact attempt-one logs."""
    rid, head = identity['runId'], identity['headSha']
    need(run.get('id') == int(rid) and run.get('head_sha') == head and
         run.get('run_attempt') == 1 and run.get('event') == 'push' and
         run.get('repository', {}).get('full_name') == REPOSITORY and
         run.get('head_repository', {}).get('full_name') == REPOSITORY,
         'run-binding')
    need(isinstance(jobs, list) and len(jobs) == 28, 'jobs-count')
    expected = JOBS | {f'binary-inventory ({i})' for i in range(SHARDS)} | {'aggregate'}
    need({j.get('name') for j in jobs} == expected and
         len({j.get('id') for j in jobs}) == len(jobs), 'job-inventory')
    by_name = {j['name']: j for j in jobs}
    for name, j in by_name.items():
        need(type(j.get('id')) is int and j['id'] > 0 and
             j.get('run_id') == int(rid) and j.get('head_sha') == head and
             j.get('run_attempt') == 1, 'job-binding')
        if name == 'aggregate':
            need(j.get('status') == 'in_progress' and
                 j.get('conclusion') is None, 'aggregate-binding')
        else:
            need(j.get('status') == 'completed' and j.get('conclusion') == 'success', 'job-status')
    need(isinstance(artifacts, list) and len(artifacts) == SHARDS, 'artifact-count')
    need({a.get('name') for a in artifacts} ==
         {f'ph04-ccd-shard-{i}' for i in range(SHARDS)}, 'artifact-names')
    by_art = {a['name']: a for a in artifacts}
    rows = []
    for i in range(SHARDS):
        name = f'ph04-ccd-shard-{i}'
        a = by_art[name]
        d = a.get('digest')
        need(type(a.get('id')) is int and a['id'] > 0 and a.get('expired') is False and
             type(a.get('size_in_bytes')) is int and 0 < a['size_in_bytes'] <= MAX_ARCHIVE and
             isinstance(d, str) and re.fullmatch('sha256:'+HEX, d) and
             a.get('workflow_run', {}).get('id') == int(rid) and
             a.get('workflow_run', {}).get('head_sha') == head, 'artifact-binding')
        anchors = bind_logs(i, read_log(by_name[f'binary-inventory ({i})']['id']))
        rows.append({'shard': i, 'artifactId': str(a['id']), 'name': name,
                     'archiveSha256': d[7:], 'archiveBytes': a['size_in_bytes'],
                     'runId': rid, 'headSha': head, 'expired': False, **anchors})
    check_inventory(identity, rows)
    return rows
