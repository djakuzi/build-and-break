# PH04.6F.2 — observed deployment-to-job mapping (bounded observation PASS, B15 HOLD)

Base PR29 cce5fb198db5c8122f0c8009c16f4aac1674578e.
Owner preparation authorization Issue #1 comment7682372417.
Zero independent reviews at entry. No independent review waiver.

## Actual read-only observation

Dedicated branch stage11/ph04-c3-ccd-env-job-mapping-readonly-v1
from main 86b15242199ac0449ed605e9e72b3d3aad590a19; workflow
.github/workflows/ph04-c3-ccd-env-job-mapping-readonly.yml
commit d13783dda9180f2da41357342e78308f78926c37
blob 30de3fcae2bc402436a0118ddcd84d899d20e254.
CI49180245631 job151291141008 completed SUCCESS, observed
2026-12-13T23:41:30–32Z (2026-12-14 Helsinki).
Seven bounded public REST GETs, all HTTP200, no next page.
Existing job token, permissions {}, fixed api.github.com origin,
redirects disabled, no checkout, no settings mutation or new privileges.
Only selected metadata emitted, not full raw HTTP responses.

Project environment list returned total_count=0, items=[].
The two proposed benign protected environments and five proposed
native-preparation environments do not yet exist at this observation.
No actual environment policy, reviewer or operator qualification.

Upstream cli/cli run48656664694, attempt1, exact source
402901daf95f1035868ff9b3ca73ed4e5a9c9e5c.
Attempt-specific jobs endpoint returned five completed/success jobs.
All five observed check_run_url IDs matched job IDs. This is observed
equality, not a platform-wide invariant or a certified check_run_id.

| Job name | Job ID / observed check-run ID | Deployment ID | Matching status links |
|---|---|---|---|
| validate-tag-name | 149546234494 | Not observed | 0 |
| windows | 149546335620 | 8455294864 | 5 |
| linux | 149546335628 | 8455294865 | 5 |
| macos | 149546336965 | 8455294939 | 6 |
| release | 149554037668 | 8455564762 | 5 |

Deployments filtered by exact upstream SHA and environment production.
Four deployment records. All 21 returned status records had exact
log_url links to the expected run and a known job, consistent within
each deployment. Status history included waiting, queued, in_progress,
success and, for linux/macos, inactive. Inactive deployment status does
not imply failed job. No independent historical protection snapshot or
immutable environment ID was retrieved.

## Required project mapping, still unqualified

Use literal, unique protected environment names in the reviewed static
job graph. Independently bind expected environment ID and effective
protection before activation, exact repository/ref/head/workflow, run
and attempt-specific jobs, and actual deployment records/status links.
Require unique job and check-run IDs, nonconflicting deployment-to-job
links, correct environment name and no missing or ambiguous identity.
A status URL is a server-returned observation, not a certificate claim
or proof that a particular signer held that job's exclusive credential.
Do not infer a job from shared environment, latest attempt or a
self-declared predicate. Reject unknown, stale or conflicting records.
Do not claim atomicity across protection, deployment and run resources.

Upstream uses shared production environment across four jobs. Its
observed metadata links distinguish them, but the verified certificate
does not authenticate a unique check-run ID. The proposed alternative
still needs reviewed equivalence and actual project A01-A10/B01-B16.

## Remaining gates

Observation PASS only; B15 NOT_ESTABLISHED, B11 OPEN. Project has zero
environments; no eligible independent reviewer/operator or authorized
administration mechanism established. Independent verifier/anchor trust
and protection readback remain required. Do not create or activate
environments/workflow, request a native lease or weaken existing gates.
Prior3577 qualification controls and 8 mock VM boots unchanged.
One additional read-only diagnostic separately recorded. A01-A10 and
B01-B16 NOT_RUN. Q02/Q03/M02 OPEN; native NOT_RUN.

Sources:
https://docs.github.com/en/rest/actions/workflow-jobs
https://docs.github.com/en/rest/deployments/deployments
https://docs.github.com/en/rest/deployments/statuses
