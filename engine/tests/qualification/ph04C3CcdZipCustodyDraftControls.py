"""Real ZIP bytes from authored synthetic case files. No native candidate or VM."""
import copy
import io
import json
import pathlib
import shutil
import stat
import sys
import warnings
import zipfile
from ph04C3CcdZipCustodyDraft import (
    check_inventory, digest, expected, stage_one, stage_campaign, MAX_ARCHIVE
)


def run(source, work, supplied):
    identity, original = supplied['identity'], supplied['anchors']
    archives = work / 'archives'
    archives.mkdir(mode=0o700)
    rows, checks = [], []

    def check(name, ok):
        if not ok:
            raise AssertionError(name)
        checks.append({'name': name, 'pass': True})

    def deny(name, f):
        try:
            f()
        except (ValueError, OSError, RuntimeError, zipfile.BadZipFile):
            check(name, True)
            return
        raise AssertionError('accepted: ' + name)

    for a in original:
        shard = a['shard']
        name = f'ph04-ccd-shard-{shard}'
        files, dirs = expected(shard)
        p = archives / (name + '.zip')
        with zipfile.ZipFile(p, 'x', compression=zipfile.ZIP_DEFLATED) as z:
            for d in sorted(dirs):
                z.writestr(d, b'')
            for n in sorted(files):
                z.write(source / name / n, n)
        raw = p.read_bytes()
        rows.append({**a, 'archiveSha256': digest(raw), 'archiveBytes': len(raw),
                     'name': name, 'runId': identity['runId'],
                     'headSha': identity['headSha'], 'expired': False})
    staging = work / 'staged'
    result = stage_campaign(archives, staging, identity, rows)
    check('campaign', result['status'] == 'ZIP_STAGING_PASS' and result['shards'] == 23 and result['files'] == 874)
    for row in rows:
        names, _ = expected(row['shard'])
        check('exact-bytes/' + row['name'], all(
            (staging / row['name'] / n).read_bytes() == (source / row['name'] / n).read_bytes()
            for n in names))
    for label, fn in [
        ('missing-shard', lambda r: r.pop()),
        ('duplicate-id', lambda r: r[1].update(artifactId=r[0]['artifactId'])),
        ('duplicate-digest', lambda r: r[1].update(archiveSha256=r[0]['archiveSha256'])),
        ('wrong-run', lambda r: r[0].update(runId='42')),
        ('wrong-head', lambda r: r[0].update(headSha='f'*40)),
        ('expired', lambda r: r[0].update(expired=True)),
        ('wrong-name', lambda r: r[0].update(name='other')),
        ('zero-size', lambda r: r[0].update(archiveBytes=0)),
        ('over-cap', lambda r: r[0].update(archiveBytes=MAX_ARCHIVE+1)),
        ('wrong-index', lambda r: r[0]['receipts'][0].update(caseIndex=1)),
        ('missing-receipt', lambda r: r[0]['receipts'].pop()),
        ('bad-receipt', lambda r: r[0]['receipts'][0].update(sha256='x'*64)),
        ('extra-field', lambda r: r[0].update(extra=1)),
    ]:
        bad = copy.deepcopy(rows)
        fn(bad)
        deny('inventory/'+label, lambda: check_inventory(identity, bad))
    deny('wrong-attempt', lambda: check_inventory({**identity, 'runAttempt': '2'}, rows))
    row = rows[0]
    files, dirs = expected(0)
    content = [(n, (source / row['name'] / n).read_bytes()) for n in sorted(files)]
    test_out = work / 'negative'
    def variant(label, items, *, compression=zipfile.ZIP_DEFLATED):
        b = io.BytesIO()
        with warnings.catch_warnings():
            warnings.simplefilter('ignore', UserWarning)
            with zipfile.ZipFile(b, 'w', compression=compression) as z:
                for n, data in items:
                    z.writestr(n, data)
        raw = b.getvalue()
        altered = {**row, 'archiveBytes': len(raw), 'archiveSha256': digest(raw)}
        try:
            deny('zip/'+label, lambda: stage_one(raw, altered, test_out))
        finally:
            if test_out.exists():
                shutil.rmtree(test_out)
    variant('missing', content[:-1])
    variant('duplicate', content + [content[0]])
    variant('extra', content + [('extra.txt', b'x')])
    variant('traversal', content + [('../escape', b'x')])
    variant('absolute', content + [('/escape', b'x')])
    variant('backslash', content + [('case-000\\escape', b'x')])
    variant('foreign-dir', content + [('case-999/', b'')])
    variant('nonempty-dir', content + [('case-000/', b'x')])
    variant('empty', [(n, b'' if n == 'manifest.json' else b) for n,b in content])
    variant('oversize', [(n, b'x'*(files[n]+1) if n == 'manifest.json' else b) for n,b in content])
    variant('anchor-drift', [(n, b'{}' if n == 'manifest.json' else b) for n,b in content])
    variant('unsupported-compression', content, compression=zipfile.ZIP_BZIP2)
    for label, kind in [('symlink',stat.S_IFLNK),('fifo',stat.S_IFIFO),('directory-as-file',stat.S_IFDIR)]:
        zi = zipfile.ZipInfo('manifest.json')
        zi.create_system = 3
        zi.external_attr = (kind | 0o600) << 16
        variant(label, [(zi if n=='manifest.json' else n,b) for n,b in content])
    # Deliberately corrupt a stored member without updating its CRC, but bind
    # the modified outer ZIP digest so the test reaches the ZIP reader.
    buf=io.BytesIO()
    with zipfile.ZipFile(buf,'w',compression=zipfile.ZIP_STORED) as z:
        for n,b in content:
            z.writestr(n,b)
    raw=bytearray(buf.getvalue())
    with zipfile.ZipFile(io.BytesIO(raw)) as z:
        m=z.getinfo(content[0][0])
        at=m.header_offset
        name_len=int.from_bytes(raw[at+26:at+28],'little')
        extra_len=int.from_bytes(raw[at+28:at+30],'little')
        raw[at+30+name_len+extra_len]^=1
    raw=bytes(raw)
    try:
        deny('zip/crc', lambda:stage_one(raw,{**row,'archiveBytes':len(raw),'archiveSha256':digest(raw)},test_out))
    finally:
        if test_out.exists():
            shutil.rmtree(test_out)
    last=archives/(rows[-1]['name']+'.zip')
    before=last.read_bytes()
    failed=work/'failed'
    try:
        last.write_bytes(before[:-1]+bytes([before[-1]^1]))
        deny('late-corruption',lambda:stage_campaign(archives,failed,identity,rows))
        check('failed-staging-cleanup',not failed.exists())
    finally:
        last.write_bytes(before)
    extra=archives/'extra.zip'
    extra.write_bytes(b'x')
    try:
        deny('archive-extra',lambda:stage_campaign(archives,failed,identity,rows))
    finally:
        extra.unlink()
    last.unlink()
    try:
        last.symlink_to(archives/(rows[0]['name']+'.zip'))
        deny('archive-symlink',lambda:stage_campaign(archives,failed,identity,rows))
        check('symlink-cleanup',not failed.exists())
    finally:
        last.unlink()
        last.write_bytes(before)
    check('no-escape',not (work/'escape').exists())
    return {'status':'PASS','checks':checks,'anchors':result['anchors'],
            'staged':str(staging),'scope':'SYNTHETIC_ZIP_ONLY','nativeQualification':'NOT_RUN'}


if __name__ == '__main__':
    source, work, supplied = map(pathlib.Path, sys.argv[1:])
    print(json.dumps(run(source,work,json.loads(supplied.read_text(encoding='ascii'))),separators=(',',':')))
