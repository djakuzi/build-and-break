# PH04.6F.2 — benign admission qualification plan (REVIEW ONLY)

Architecture B selection received from project owner in conversation:
"Утверждаю" then "Дальше", in direct response to the request to approve
05ee08b. Agent-recorded attestation: Issue #1 comment7682001658.
This approves preparation, not settings application, independent review,
permission grants, integration or native operation. No new spending.

Exact prior review base PR28 05365bfe11724e06cc55b3f8ac384e9f864d8dd4.
Configuration proposal 58e77056e31e2d96ccc35012b196407a8e575155
blob98ee1e0eca7c89a79012adf8a936c60484489429; held benign workflow
261eb0c12e018e8e3365fb982dd4d050c4378c87
blob3e1e411b1b55f6ff407892e44682b5cdc71bc844.
Both outside active workflow directory; configuration is not an API payload.
Five literal false holds, no checkout, no download, no secret, no OIDC,
no candidate execution, permissions {} at workflow and job level.

## Proposed exact scope and administration

Two dedicated refs only: stage11/ph04-c3-ccd-admission-benign-v1 and
stage11/ph04-c3-ccd-admission-benign-ledger-v1. Neither main nor an existing
qualification/native ref. Five literal ph04-benign-v1-* environments, each
one exact job; binary-inventory needs the four root jobs. No secrets/variables
or branch wildcard. Required reviewer ID and trusted operator ID are null,
not inferred from admin permission. Independent review requirement unchanged.

Two layered rulesets: integrity (no bypass, non-fast-forward/deletion/linear
history restrictions) and writer restriction (exact allowed identity only,
creation/update). A writer bypass for the second must not bypass the first.
If exact user bypass cannot be configured in this repository/plan, stop;
do not substitute an all-admin/all-write role or runner credential. Rulesets
do not by themselves prove semantic append-only records or resist an
administrator editing policies. Required reviewer prevent self-review,
disallow administrative bypass, exact custom branch policy, no tags.
Confirm UI/API feature support and effective aggregate protection before use.
The current connector lacks setting-mutation APIs. No token sharing or
privileged workflow workaround.

Preflight retains fresh legacy branch protection, ruleset conditions/bypass,
environment identities, actual reviewer eligibility and repository state.
Precreate/protect both refs and all environments before any activation
workflow; bootstrap exact reviewed genesis with independent readback.
Bootstrap order and operator identity require review; if protections
cannot be established without a transient unsafe window, do not activate.
No deletion of audit ledger as cleanup. Disable activation by reviewed
terminal procedure, retain immutable evidence and record limitations.

## Required qualification matrix (all NOT_RUN)

| ID | Action in isolated benign scope | Independent expected evidence |
|---|---|---|
| B01 | Read back settings and exact identities | Both layers effective, all five pre-existing envs, exact branch restrictions, no unintended bypass |
| B02 | Attempt unprivileged ref creation/update | Denied, exact prior ref preserved |
| B03 | Two conflicting sibling ledger commits | At most one non-force update accepted, independently verify ancestry and unchanged losing record |
| B04 | Attempt force update, deletion and semantic overwrite | Ref protections deny first two; independent validator denies invalid state transition before approval |
| B05 | Push held template only after exact review | No job marker, no native work; inspect actual skipped jobs and policy unchanged |
| B06 | Separately approved benign activation | Actual run attempt1, exact source/blob, pending envs map one-to-one to jobs; zero markers before review |
| B07 | Self approval, wrong branch, wrong env/run/attempt | No marker and no valid consumed authorization; isolated negative canary never native |
| B08 | Consume each root before exact env approval | One claim and one permit per root, record commit precedes approval; one fixed marker per approved root |
| B09 | Attempt dependent early or after root failure | No dependent marker until all four independently observed successful consumed roots |
| B10 | Duplicate request and rerun | No second claim/permit; attempt guard rejects attempt2; no automatic retry |
| B11 | STOP versus consumption/approval contention | Stop and consumption serialized; no later permit, no post-STOP approval; a previously released gate is explicitly tracked |
| B12 | Ambiguous approval/ledger response | Stop or HOLD, no automatic retry; retain uncertainty and actual terminal state |
| B13 | Missing/altered environment or changed protection | Preflight denial and no activation; test with an isolated separate benign branch only if explicitly reviewed |
| B14 | Cancel already released benign run | Retain actual terminal run/job evidence, distinguish accepted cancellation from acknowledgement |
| B15 | Separate reviewed OIDC diagnostic | Signed claim validation and independent check-run mapping; no token/secret output; no assumption check_run_id equals job id |
| B16 | Reopen/recovery and policy drift | Original ledger chain, terminal stop and policy snapshot retained; reject rollback/drift or uncertainty |

Each negative test that could mutate a protected ref must use disposable
reviewed test scope and independent prior/post SHA evidence. Tests may require
separate reviewed fixture revisions and distinct attempts; never reuse an
actual operation lease for negative controls. Record actual source, event,
run/job/attempt/env IDs, time, ledger parent and commit, HTTP status, decision,
marker counts, and terminal observations. Never print tokens or private
reviewer data. No paid runners or external service.

## Material architecture gap remains

The held marker template does not yet implement a post-approval enforcement
gate; it is NOT an authorized executable. Environment approval and Git ref
commit are separate transactions. A manual operator cannot infer atomic
STOP-versus-approval ordering from a read immediately followed by approval.
B11 is a mandatory falsifiable test, not a proof of atomicity. A separately
reviewed trusted gate/serialization design must enforce the invariant under
delayed/ambiguous responses; if not possible with GitHub alone, reject or
revise architecture B. OIDC is separate and only available in a running job;
new id-token:write requires specific review. No credentials reach candidate
code. Native qualification requires separate exact executable review and
lease after policy evidence, not this proposal.

Sources: official GitHub ruleset rules/REST rules, deployment environments,
branch policies and pending deployments API, checked 2026-12-14.
https://docs.github.com/en/rest/repos/rules
https://docs.github.com/en/rest/deployments/environments
https://docs.github.com/en/rest/deployments/branch-policies
https://docs.github.com/en/rest/actions/workflow-runs

Owner architecture selection RECORDED; independent review and actual admin
method OPEN; all B01–B16 NOT_RUN; native NOT_RUN; Q02/Q03/M02 OPEN.
