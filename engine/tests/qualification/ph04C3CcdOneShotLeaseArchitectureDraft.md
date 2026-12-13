# PH04.6F.2 — one-shot admission architecture (HOLD)

Proposal only. No actual lease, authorization, external service, runner credential,
GitHub permission change, workflow activation or human review is established.

## Decision and trust boundary

Use an external trusted admission ledger with atomic create-if-absent state and
separate job permits. The current context guard is necessary but not sufficient:
the same event may validate twice, a branch can be reset and a concurrency group
only limits overlapping runs. Do not treat a public scope label as a credential.

Alternatives:
- GitHub attempt-one and branch filters only: reject replay guarantee.
- Runner-local lock or Actions cache/artifact: reject as durable shared authority.
- Protected Git ref as atomic claim: possible alternative, but requires reviewed
  contents-write authority and deletion/force-push protection; do not grant it
  to a native runner. Not provisioned or verified.
- External ledger: selected design for review, not a provider choice or deployment.
  Requires authenticated independent issuer/observer, append-only durable state,
  no reset/reissue for the same operation, auditable commit acknowledgement and
  explicit owner approval of authority, costs, retention, recovery and access.

## Proposed state and sequencing

The operation key is fixed to PH04.6F.2/INITIALIZER_ENUM_ONLY/v1, not a
caller-selected retry nonce. Owner and applicable reviewer must approve an exact
scope, including repository, ref, workflow path, parent, executable commit and
workflow blob. The trusted external observer must verify the actual queued run
identity and attempt one against that scope before binding a grant to its run ID.
A synthetic digest is not a signature or evidence of any real approval.

UNISSUED -> GRANTED -> CLAIMED (irreversible). Revocation or expiry blocks new
claims and job permits; it never resets a consumed operation. Each of the five
named jobs additionally obtains at most one permit from the claimed operation.
Before any approved work, the external gate must authenticate the run and job,
independently verify expected predecessor completion, and deliver a permit bound
to that execution instance, not a reusable bearer token. No live gate exists.
All five jobs must be blocked before their existing acquisition/VM steps until
the claim and appropriate permit are proven. Preserve the current dependency
graph, five job limit and empty launcher lease in the nonactive draft.
No extra job, provider, credential, network route, retry or scope expansion
is authorized by this document.

A successful claim/permit response follows a durable commit. Conflicts, timeout,
unknown status, malformed data, loss of response, unavailable ledger or revoked/
expired grant deny execution. Diagnostic readback cannot authorize work. Never
automatically retry, even if a failed transaction appears to have rolled back.
After a claim has been consumed, a failed job or lost permit leaves it consumed.
Revocation cannot undo already initiated work; stop/cancel procedures require
the external control plane. A complete deployment requires authenticated
transport, external durable storage and anti-rollback protection, trusted time,
strict predecessor checks, cancellation, exact activation review and negative
integration tests. A sole owner decision cannot be inferred by the agent.

## Local model and limitations

ph04C3CcdOneShotLeaseModelDraft.py uses SQLite unique constraints, BEGIN
IMMEDIATE and FULL synchronization only in temporary test fixtures. It models
atomic claim and per-job permit, exact scope equality, expiry, revocation,
and commit-before-success. Test-only seeding and local time input are not an
issuance API or trust boundary. No live workflow imports this model. Real process
contention and loss of acknowledgement after commit are tested locally; this
does not qualify remote storage, network partition, backup rollback, issuer
authentication, trusted clock or permit delivery. Restoring or deleting the
fixture DB would lose state; a real service must prevent that.
The model does not verify dependencies or authenticate GitHub job instances.
Do not place a ledger write credential inside any candidate environment.
No source, binary, resource or physical acceptance criteria changed.

## Exact state

Consolidated candidate: 8f8c2b7a04b61078675b79e1055d875dd44749d3.
Nonactive context template blob e7949268c319e3317346b518075fe5dc763db567.
Five literal false holds and blank label preserved. Existing static CI
49171364260 validates context and inverse diff but explicitly does not
establish replay resistance. PR23–26 remain draft and unmerged.
Owner disposition NOT RECORDED; external ledger NOT PROVISIONED;
actual native execution NOT_RUN; Q02/Q03/M02 OPEN.
