"""Bounded CCD artifact staging. No acquisition, candidate execution or VM launch.

Inventory rows and their run identity MUST originate in separately trusted
metadata/log custody; this reader cannot authenticate that provenance.
Use a private parent directory with no concurrent writers.
"""
import hashlib
import io
import os
import pathlib
import re
import shutil
import stat
import zipfile

SHARDS = 23
CASES_PER_SHARD = 6
CAPS = {'request.json': 1024, 'serial.log': 2097152, 'report.json': 262144,
        'record.json': 528384, 'verdict.json': 65536, 'receipt.json': 4096}
MAX_ARCHIVE = 20 * 1024 * 1024
ROW_KEYS = {'shard', 'artifactId', 'archiveSha256', 'archiveBytes', 'name',
            'runId', 'headSha', 'expired', 'manifestSha256', 'planSha256', 'receipts'}


def need(ok, reason):
    if not ok:
        raise ValueError(reason)


def digest(data):
    return hashlib.sha256(data).hexdigest()


def hexstr(s, n):
    return isinstance(s, str) and len(s) == n and re.fullmatch('[a-f0-9]+', s) is not None


def positive(s):
    return isinstance(s, str) and re.fullmatch('[1-9][0-9]{0,19}', s) is not None


def expected(shard):
    need(type(shard) is int and 0 <= shard < SHARDS, 'shard')
    files = {'manifest.json': 8192, 'plan.json': 65536}
    dirs = set()
    for i in range(shard * CASES_PER_SHARD, (shard + 1) * CASES_PER_SHARD):
        d = f'case-{i:03d}/'
        dirs.add(d)
        files.update({d + n: cap for n, cap in CAPS.items()})
    return files, dirs


def check_inventory(identity, rows):
    need(isinstance(identity, dict) and set(identity) ==
         {'runId', 'runAttempt', 'headSha', 'enumEvidenceSha256'} and
         positive(identity['runId']) and identity['runAttempt'] == '1' and
         hexstr(identity['headSha'], 40) and hexstr(identity['enumEvidenceSha256'], 64),
         'identity')
    need(isinstance(rows, list) and len(rows) == SHARDS, 'inventory-count')
    ids, digests = set(), set()
    for i, row in enumerate(rows):
        need(isinstance(row, dict) and set(row) == ROW_KEYS, 'inventory-row')
        need(type(row['shard']) is int and row['shard'] == i and
             row['name'] == f'ph04-ccd-shard-{i}' and positive(row['artifactId']) and
             row['artifactId'] not in ids and hexstr(row['archiveSha256'], 64) and
             row['archiveSha256'] not in digests and
             type(row['archiveBytes']) is int and 0 < row['archiveBytes'] <= MAX_ARCHIVE and
             row['runId'] == identity['runId'] and row['headSha'] == identity['headSha'] and
             row['expired'] is False and hexstr(row['manifestSha256'], 64) and
             hexstr(row['planSha256'], 64), 'inventory-binding')
        ids.add(row['artifactId'])
        digests.add(row['archiveSha256'])
        receipts = row['receipts']
        need(isinstance(receipts, list) and len(receipts) == CASES_PER_SHARD, 'receipt-count')
        for j, r in enumerate(receipts):
            need(isinstance(r, dict) and set(r) == {'caseIndex', 'sha256'} and
                 type(r['caseIndex']) is int and r['caseIndex'] == i * CASES_PER_SHARD + j and
                 hexstr(r['sha256'], 64), 'receipt-anchor')


def read_archive(path, size, sha):
    fd = os.open(path, os.O_RDONLY | os.O_NOFOLLOW | os.O_NONBLOCK)
    with os.fdopen(fd, 'rb') as f:
        st = os.fstat(f.fileno())
        need(stat.S_ISREG(st.st_mode) and st.st_nlink == 1 and
             st.st_size == size and 0 < size <= MAX_ARCHIVE, 'archive-boundary')
        raw = f.read(size + 1)
    need(len(raw) == size and digest(raw) == sha, 'archive-digest')
    return raw


def stage_one(raw, row, out):
    """Stage exact files from a bounded ZIP. Caller owns cleanup on error."""
    need(len(raw) == row['archiveBytes'] and len(raw) <= MAX_ARCHIVE and
         digest(raw) == row['archiveSha256'], 'archive-digest')
    files, dirs = expected(row['shard'])
    anchors = {'manifest.json': row['manifestSha256'], 'plan.json': row['planSha256']}
    anchors.update({f"case-{r['caseIndex']:03d}/receipt.json": r['sha256'] for r in row['receipts']})
    with zipfile.ZipFile(io.BytesIO(raw)) as z:
        members = z.infolist()
        need(len(members) <= len(files) + len(dirs), 'member-count')
        seen = set()
        for m in members:
            n = m.filename
            need(n == m.orig_filename and n not in seen and
                 (n in files or n in dirs), 'member-name')
            seen.add(n)
            need(m.compress_type in (zipfile.ZIP_STORED, zipfile.ZIP_DEFLATED) and
                 not (m.flag_bits & (1 | 32 | 64 | 8192)) and
                 m.compress_size <= len(raw), 'member-format')
            kind = stat.S_IFMT(m.external_attr >> 16)
            if m.is_dir():
                need(n in dirs and kind in (0, stat.S_IFDIR) and
                     m.file_size == 0, 'directory-member')
            else:
                need(n in files and kind in (0, stat.S_IFREG) and
                     0 < m.file_size <= files[n], 'file-member')
        need(set(files).issubset(seen), 'missing-member')
        need(sum(m.file_size for m in members) <= sum(files.values()), 'total-cap')
        out.mkdir(mode=0o700, exist_ok=False)
        for d in sorted(dirs):
            (out / d).mkdir(mode=0o700)
        for m in members:
            if m.is_dir():
                continue
            with z.open(m, 'r') as f:
                # Read only declared bounded bytes, force EOF/CRC verification.
                data = f.read(m.file_size + 1)
                need(len(data) == m.file_size and not f.read(1), 'member-length')
            if m.filename in anchors:
                need(digest(data) == anchors[m.filename], 'member-anchor')
            p = out / m.filename
            fd = os.open(p, os.O_WRONLY | os.O_CREAT | os.O_EXCL | os.O_NOFOLLOW, 0o600)
            with os.fdopen(fd, 'wb') as f:
                f.write(data)
    return len(files)


def stage_campaign(archives, staging, identity, rows):
    """Create new private staging directory; remove incomplete output on error."""
    check_inventory(identity, rows)
    archives, staging = pathlib.Path(archives), pathlib.Path(staging)
    need(stat.S_ISDIR(archives.lstat().st_mode), 'archive-root')
    need(set(os.listdir(archives)) == {r['name'] + '.zip' for r in rows}, 'archive-inventory')
    staging.mkdir(mode=0o700, exist_ok=False)
    count = 0
    try:
        for r in rows:
            raw = read_archive(archives / (r['name'] + '.zip'), r['archiveBytes'], r['archiveSha256'])
            count += stage_one(raw, r, staging / r['name'])
        need(count == 874, 'campaign-file-count')
        return {'status': 'ZIP_STAGING_PASS', 'shards': SHARDS, 'files': count,
                'anchors': [{k: r[k] for k in ('shard', 'artifactId', 'archiveSha256',
                            'manifestSha256', 'planSha256', 'receipts')} for r in rows],
                'provenance': 'EXTERNALLY_SUPPLIED', 'nativeQualification': 'NOT_ESTABLISHED'}
    except BaseException:
        shutil.rmtree(staging)
        raise
