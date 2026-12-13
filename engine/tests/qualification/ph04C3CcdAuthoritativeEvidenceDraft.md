# PH04.6F.2 — authoritative Actions evidence observations (HOLD)

Read-only diagnostic evidence, not native admission. No real lease, authenticated
observer, external state, candidate download or execution was introduced.

## Actual observations

Diagnostic workflow commit b82325610170aaf0f7ab313ecd2347b54c6d9d0c, blob
e473d5be1034607962f00c5ac82f5fe4cd9a1b6f, run 49172137550; both jobs successful.
It used the reviewed metadata REST module and exact attempt-one job list endpoint,
with read-only contents/actions permissions, no persisted checkout credential,
no CLI, no extra provider, no downloaded evidence artifacts.

| Observation | Run status | Jobs returned/total_count | Relevant statuses | Two GETs |
|---|---|---|---|---|
| Historical mock 49165708107 | completed/success | 5/5 | all completed/success | 831 ms |
| Diagnostic root 151265155956 | in_progress/null | 1/1 | root in_progress; dependent absent | 680 ms |
| Diagnostic dependent 151265197354 | in_progress/null | 2/2 | root completed/success; dependent in_progress | 681 ms |

The dependent started only after the root completed. Full pagination does not
imply all planned jobs are visible. The earlier synthetic requirement for five
visible job records before any root permit can deadlock against real scheduling.
No production timing or full native campaign guarantee follows from these three
measurements.

Observed run fields: id, path, head_sha, head_branch, run_attempt, event, status,
conclusion, created_at, run_started_at, updated_at, repository.full_name,
head_repository.full_name, head_commit.id. Observed job fields: id, name, run_id,
head_sha, run_attempt, head_branch, status, conclusion, started_at, completed_at,
created_at, runner_id and runner metadata. The REST job names/IDs/runner metadata
do not authenticate an individual requesting execution instance.

Parent commit and workflow blob are not fields of these run/job responses.
Resolve these independently against exact approved Git revision and original
push evidence. A historical head_commit.id is not a parent SHA. The connector's
simplified metadata omits several fields present in raw REST. Do not construct
missing evidence from connector defaults. Observation time is observer-owned;
updated_at is not observation time. No authenticated instance identifier or
independent per-job permission proof was observed.

## Proposed adapter change

Preserve the exact reviewed static five-job DAG independently of observed jobs.
For a root job, require the current unique matching in-progress job and a
complete response for currently visible jobs, with no unknown job, duplicate,
wrong attempt/head, failed terminal result, or contradictory identity. Permit
absence of other not-yet-materialized expected jobs only as an explicit unknown
state; never synthesize IDs, statuses or instance bindings. A root must not wait
for the dependent job to appear. For binary-inventory, require all four known
predecessors visible, completed/success, matching their independently consumed
permits, plus the authenticated current instance. Reject absent predecessors.
No polling retries or authorization changes are implied by this proposal.

Implemented in qualification-only source e1ef7ae16ba0069b5b43769c1103918ffa4eb260.
Observer permits a subset of planned jobs, but current job must be present
with exact instance. Unrelated visible jobs may lack a binding; all issued
jobs must remain visible with unchanged identity. A root rejects an active
or completed dependent. The dependent requires all four successful and bound
predecessors plus their matching consumed permits. Existing local lease
module unchanged. The adapter projects visible facts and explicit unknown
names separately; parent/blob and instance bindings require separate assumed
trusted fixture inputs. No authority is synthesized.

Actual static CI 49172499737: 79 guard, 90 lease, 145 observer (110 prior plus
35 additional assertions), 77 adapter controls PASS. Three retained log
projections replayed; historical mock and diagnostic identities rejected by
native-scope binder. These are not raw HTTP bodies or fresh platform evidence.
No actual adapter authorization yet. Missing never-issued records remain
unknown; a full monotonic record of all earlier observations, independent
instance authentication and fresh live adapter qualification are not established. Exact provider authentication, secure
channel, durable external ledger, time policy, cancellation and material owner/
human review remain open. Five native holds and empty lease retained;
PR23–26/main unchanged; native NOT_RUN; Q02/Q03/M02 OPEN.


## Independent source and accepted-observation consistency

Actual static CI 49172811749, job151267335217, tested exact source
a61583454f6a19d7328ad3a9ecc5883556464b24. Independent read-only checkout of
historical diagnostic b82325610170aaf0f7ab313ecd2347b54c6d9d0c, direct parent
86b15242199ac0449ed605e9e72b3d3aad590a19, workflow blob
e473d5be1034607962f00c5ac82f5fe4cd9a1b6f. Recomputed commit/blob object IDs,
required exact single parent and one regular added workflow leaf. 21 controls
PASS, including native-scope substitution rejection. This establishes local
Git object relations in a trusted checkout, not authenticated original push,
actual owner decision, or native executable review.

Observer now records all accepted visible job facts and observation time within
the same SQLite transaction as issue/consume. Known jobs cannot disappear,
change ID or established binding, or regress from a later status. A previously
unknown binding can become established; never-visible jobs remain unknown.
Rejected transactions roll back their observation updates. Therefore this is
a last-accepted-state model, not an append-only record of every attempted
observation or durable halt on contradictory evidence. The external orchestrator
must stop on denial/ambiguity; no automatic retry or authorization inferred.
77 adapter controls repeated (including import-triggered repeat), 157 observer
controls (145 prior +12), 90 lease and 79 guard controls PASS.
External authentication, independent push evidence, secure instance binding,
anti-rollback storage, durable cancellation and owner/human-review disposition
remain OPEN. Native NOT_RUN.
