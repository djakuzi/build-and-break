"""Local synthetic model of an external admission ledger. NOT a live authorization service.

No network, GitHub credentials, workflow activation or candidate execution.
Only trusted fixture inputs are accepted; caller identity is not authenticated here.
"""
import contextlib
import re
import sqlite3

REPO='djakuzi/build-and-break'
BRANCH='refs/heads/stage11/ph04-c3-ccd-enum-native-v1'
WORKFLOW='.github/workflows/ph04-c3-ccd-enum-native-v1.yml'
BASE='8f8c2b7a04b61078675b79e1055d875dd44749d3'
OPERATION='PH04.6F.2/INITIALIZER_ENUM_ONLY/v1'
JOBS=('inventory','custody','signed-index','chromium-custody','binary-inventory')
KEYS=('operation','repo','ref','workflow','before','head','workflow_blob',
      'owner_decision_sha256','review_sha256','run_id','attempt')
SCHEMA="""
CREATE TABLE grant_record(
 operation TEXT PRIMARY KEY, scope TEXT NOT NULL, expires INTEGER NOT NULL,
 revoked INTEGER NOT NULL DEFAULT 0 CHECK(revoked IN (0,1))
);
CREATE TABLE stop_record(
 operation TEXT PRIMARY KEY REFERENCES grant_record(operation),
 scope TEXT NOT NULL, reason TEXT NOT NULL, evidence_sha256 TEXT NOT NULL,
 stopped_at INTEGER NOT NULL
);
CREATE TRIGGER stop_no_replace BEFORE INSERT ON stop_record
 WHEN EXISTS(SELECT 1 FROM stop_record WHERE operation=NEW.operation)
 BEGIN SELECT RAISE(ABORT,'stop immutable'); END;
CREATE TRIGGER stop_no_update BEFORE UPDATE ON stop_record
 BEGIN SELECT RAISE(ABORT,'stop immutable'); END;
CREATE TRIGGER stop_no_delete BEFORE DELETE ON stop_record
 BEGIN SELECT RAISE(ABORT,'stop immutable'); END;
CREATE TABLE claim_record(
 operation TEXT PRIMARY KEY REFERENCES grant_record(operation),
 scope TEXT NOT NULL, claimed_at INTEGER NOT NULL
);
CREATE TABLE job_record(
 operation TEXT NOT NULL REFERENCES claim_record(operation),
 job TEXT NOT NULL, issued_at INTEGER NOT NULL, PRIMARY KEY(operation,job)
);
"""


def need(ok):
    if not ok:raise ValueError('lease-denied')


def token(value,pattern):
    return type(value) is str and re.fullmatch(pattern,value) is not None


def canonical(scope):
    need(type(scope) is dict and set(scope)==set(KEYS))
    need(scope['operation']==OPERATION and scope['repo']==REPO and
         scope['ref']==BRANCH and scope['workflow']==WORKFLOW and scope['before']==BASE)
    need(all(token(scope[k],r'[a-f0-9]{40}') for k in ('head','workflow_blob')) and
         scope['head']!=BASE and all(token(scope[k],r'[a-f0-9]{64}') and
         scope[k]!='0'*64 for k in ('owner_decision_sha256','review_sha256')))
    need(token(scope['run_id'],r'[1-9][0-9]{0,19}') and scope['attempt']=='1')
    import json
    return json.dumps(scope,sort_keys=True,separators=(',',':'),ensure_ascii=True)


def valid_time(now):
    need(type(now) is int and 0<now<=2**53-1)


def connect(path):
    c=sqlite3.connect(path,timeout=5,isolation_level=None)
    c.execute('PRAGMA foreign_keys=ON')
    c.execute('PRAGMA recursive_triggers=ON')
    c.execute('PRAGMA synchronous=FULL')
    return c


def initialize_fixture(path,scope,expires):
    """Test-only seeding; not an authorization or issuance API."""
    valid_time(expires)
    with contextlib.closing(connect(path)) as c:
        c.executescript(SCHEMA)
        c.execute('INSERT INTO grant_record(operation,scope,expires) VALUES(?,?,?)',
                  (OPERATION,canonical(scope),expires))


def transaction(path,operation):
    with contextlib.closing(connect(path)) as c:
        try:
            c.execute('BEGIN IMMEDIATE')
            operation(c)
            c.execute('COMMIT')
        except BaseException:
            if c.in_transaction:c.execute('ROLLBACK')
            raise


def active(c,scope,now):
    need(c.execute('SELECT 1 FROM stop_record WHERE operation=?',(OPERATION,)).fetchone() is None)
    row=c.execute('SELECT scope,expires,revoked FROM grant_record WHERE operation=?',
                  (OPERATION,)).fetchone()
    need(row is not None and row[0]==scope and now<row[1] and row[2]==0)


def claim(path,scope,now):
    """One successful claim per operation, even for an identical request."""
    value=canonical(scope);valid_time(now)
    def write(c):
        active(c,value,now)
        need(c.execute('SELECT 1 FROM claim_record WHERE operation=?',(OPERATION,)).fetchone() is None)
        c.execute('INSERT INTO claim_record VALUES(?,?,?)',(OPERATION,value,now))
    transaction(path,write)
    # No success until durable commit. An ambiguous caller outcome is not retryable.


def permit_job(path,scope,job,now):
    """At most one permit per named job; no candidate work is done here."""
    value=canonical(scope);valid_time(now);need(type(job) is str and job in JOBS)
    def write(c):
        active(c,value,now)
        row=c.execute('SELECT scope,claimed_at FROM claim_record WHERE operation=?',(OPERATION,)).fetchone()
        need(row is not None and row[0]==value and now>=row[1])
        need(c.execute('SELECT 1 FROM job_record WHERE operation=? AND job=?',(OPERATION,job)).fetchone() is None)
        # Permits do not prove predecessor success. The external trusted
        # observer must separately verify GitHub job dependency status.
        c.execute('INSERT INTO job_record VALUES(?,?,?)',(OPERATION,job,now))
    transaction(path,write)


def revoke_fixture(path):
    """Test-only monotonic revocation, with no reset or reissue operation."""
    def write(c):
        need(c.execute('UPDATE grant_record SET revoked=1 WHERE operation=?',(OPERATION,)).rowcount==1)
    transaction(path,write)


def inspect_fixture(path):
    """Diagnostic readback only: never returns an authorization."""
    with contextlib.closing(connect(path)) as c:
        return (c.execute('SELECT count(*) FROM claim_record').fetchone()[0],
                tuple(r[0] for r in c.execute('SELECT job FROM job_record ORDER BY job')),
                c.execute('SELECT revoked FROM grant_record WHERE operation=?',(OPERATION,)).fetchone()[0])


STOP_REASONS=frozenset(('confirmed-source-conflict','confirmed-observation-conflict',
    'confirmed-boundary-failure','ambiguous-gate-outcome','trusted-cancellation'))


def stop_fixture(path,scope,reason,evidence_sha256,now):
    """Trusted-control-plane test seam only, NOT callable by a real runner.

    The caller is assumed to have independently established the incident.
    A digest identifies evidence; it does not authenticate it. Untrusted
    request rejection must never be wired directly to this function.
    """
    value=canonical(scope);valid_time(now)
    need(type(reason) is str and reason in STOP_REASONS and
         token(evidence_sha256,r'[a-f0-9]{64}') and evidence_sha256!='0'*64)
    def write(c):
        row=c.execute('SELECT scope FROM grant_record WHERE operation=?',(OPERATION,)).fetchone()
        need(row is not None and row[0]==value)
        need(c.execute('SELECT 1 FROM stop_record WHERE operation=?',(OPERATION,)).fetchone() is None)
        c.execute('INSERT INTO stop_record VALUES(?,?,?,?,?)',(OPERATION,value,reason,evidence_sha256,now))
    # Do not require an active grant: even an expired/revoked operation can be stopped.
    transaction(path,write)


def inspect_stop_fixture(path):
    """Diagnostic readback only, not a resume or authorization mechanism."""
    with contextlib.closing(connect(path)) as c:
        return c.execute('SELECT reason,evidence_sha256,stopped_at FROM stop_record WHERE operation=?',
                         (OPERATION,)).fetchone()
