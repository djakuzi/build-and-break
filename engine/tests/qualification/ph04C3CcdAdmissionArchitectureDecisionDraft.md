# PH04.6F.2 — minimal practical admission architecture decision proposal (HOLD)

Decision-ready engineering recommendation, not owner approval or an executable
lease. Base PR27 bc553ed39464edad528048e56575230df157a9d8; consolidated source
PR26 8f8c2b7a04b61078675b79e1055d875dd44749d3. Preserve all five holds in the
nonactive candidate and six campaign holds. No production changes.

## Options and recommendation

A. GitHub environment approvals only: low implementation cost, but approval
alone is not a durable operation-level consume-once ledger. Reject as a
sufficient substitute for the reviewed one-shot requirement.

B. GitHub-native protected reference ledger plus independent trusted operator
(or short-lived controller running outside candidate runners), with distinct
protected environment for each of the five existing jobs. Recommended for
further review and feasibility validation. No always-on service or additional
cloud provider assumed. No new credential granted to a candidate runner.
Requires a reviewed replacement of the earlier hypothetical external database
architecture; the previous local models remain reference requirements.

C. Dedicated external authenticated service and durable database. Potentially
automatable and independently auditable, but adds provider, access, cost,
retention, recovery, anti-rollback and operations burden. Defer unless B
cannot meet the requirements or repeated campaigns justify that investment.

## Proposed option B boundary and protocol

The trusted operator is external to candidate runners and distinct from the
initiator wherever independent review is required. Existing repository
administrators and GitHub platform are explicit trust assumptions, not an
adversarially immutable authority. Define fixed operation claim, five named
job-consumption records and irreversible STOPPED evidence in a protected,
append-only Git record namespace. Compare-and-create/update semantics and
ruleset enforcement must be demonstrated, not assumed from REST status codes.
No force-push/reset/delete, no bypass granted to runner identities; verify actual
rulesets and privileges. Prefer a single serialized monotonic state transition
authority so STOP and job consumption cannot independently race on disjoint
refs. Git refs are not yet a qualified transaction store or anti-rollback
boundary against repository administrators. Use no public record for secrets.

Separate the approved source identity, actual queued run ID/attempt, and
per-job authorization. Source proof must bind exact parent, executable
commit, blob and allowed paths; static DAG and real visible records must
agree under the partial-visibility rules. Distinct environment per job,
branch restriction, required reviewers and no self-approval/bypass where
applicable; environment names are not secrets. Pre-create and verify actual
protected environments: referencing a missing environment can create one
without intended protection. Never rely on a dynamic environment name.

The operator verifies pending deployment's run, exact environment/job
mapping, source, prior grants and predecessor status. Record irreversible
claim/permit consumption before approving that exact pending deployment,
fail closed on any ambiguous response, no automatic retry. Approval and Git
record writes are separate operations, not an atomic distributed transaction.
Concurrent STOP versus approval, timeout after approval, delayed approval and
unprotected environment are material failure cases. A candidate must not
execute merely because a record exists. Require an effective enforcement
mechanism and negative live benign tests; if STOP ordering or actual job
binding cannot be proven, reject B or redesign with a qualified gate.
External cancellation must be confirmed by actual terminal run/job evidence;
a cancellation request alone is not acknowledgement.

GitHub OIDC documentation now lists check_run_id (current job check run),
repository_id, actor_id, run_id, run_attempt, workflow_ref, workflow_sha,
environment and jti. check_run_id is a useful candidate for independently
mapping a signed claim to the actual job check_run_url; it is not assumed
equal to Actions job ID. jti identifies a token, not a durable job instance.
Validate issuer, signature, audience, expiry and all pinned claims, reconcile
with independently acquired run/job/check-run metadata. OIDC is available
within an authorized running job, not proof before environment approval.
Requesting it requires id-token:write; that permission is NOT granted here.
No credential should reach candidate code. If a separate on-demand verifier
or new runtime network route is needed, review its authority and costs first.
Actual token claims, job mapping, challenge delivery and timing are NOT_RUN.

## Cost and actual repository observations

Connector read-only repository metadata: public, default branch main,
repository ID 1484670982. Current documented standard GitHub-hosted runner
compute is free for public repositories; additional storage, larger runners,
other services and operator time are separate. Target no recurring external
service charge, not a guaranteed zero total cost. No paid resource or provider
selected. Connected tools do not expose live environment/ruleset configuration
or deployment approval APIs for this task; no current protection configuration
or eligible reviewer was verified. Repository visibility must not change.

## Required material disposition before implementation

1. Owner explicitly selects B (or another architecture), exact proposal
   revision, role mapping and consumer impact, confirms allowable control
   plane, operator independence, branch/ruleset authority, retention, recovery,
   no additional spending unless separately approved.
2. Applicable independent human review and exact scoped benign diagnostic
   plan; earlier one-time exceptions are not reusable. No native launch.
3. Verify current GitHub settings and exact protected refs/environments; test
   duplicate claim, concurrent stop versus approval, missing/unprotected env,
   wrong run/job/attempt, OIDC claim-to-check-run binding, ambiguous approval,
   cancellation and anti-rollback limitations using benign fixtures.
4. Only after these pass, separately review exact executable revision and
   narrow initializer-only two-VM operation, with original safety/custody/
   cleanup thresholds retained. No separate CCD campaign until native enum
   evidence and subsequent decision.

If the owner cannot establish an independent eligible reviewer or enforce
the required trusted boundary, HOLD is the correct state. Do not equate
general development delegation with this material authorization. No additional
speculative local model work can substitute for this decision.

## Sources (official GitHub documentation, checked 2026-12-14)

- https://docs.github.com/en/actions/reference/workflows-and-actions/deployments-and-environments
- https://docs.github.com/en/actions/how-tos/deploy/configure-and-manage-deployments/manage-environments
- https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/managing-rulesets/available-rules-for-rulesets
- https://docs.github.com/en/rest/git/refs
- https://docs.github.com/en/rest/actions/workflow-runs
- https://docs.github.com/en/actions/reference/security/oidc
- https://docs.github.com/en/actions/concepts/billing-and-usage

Owner disposition NOT RECORDED; architecture B NOT QUALIFIED; native NOT_RUN.
PR23–27 unchanged, main unchanged, Q02/Q03/M02 OPEN.
