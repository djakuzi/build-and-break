# PH04.6F.2 — GitHub-native admission policy readiness (BLOCKED)

Read-only audit of existing settings, not an authorization or deployment.
Exact architecture proposal 05ee08b5d02d2b4a84f2bb6e671bdeac95f053c5
(blob 69a8b635192a9f24974d336bbc73f1acb8a9431e).

## Actual observation

Dedicated diagnostic branch stage11/ph04-c3-ccd-policy-readonly-v1
from main86b15242199ac0449ed605e9e72b3d3aad590a19.
Workflow commit53ba7591c6230eaf8df183a77532a2b2fdcae07d,
blob1aff590a705b2b1a57fd18df4d4ad87a25f332c1.
Actual run49173778449 job151270451409 SUCCESS, observation
2026-12-13T22:39:30Z to 22:39:31Z. Three fixed GET requests, existing
contents/actions read permissions, no checkout, no candidate downloads,
no write or administration permission, no OIDC permission. Token only
sent to api.github.com, redirects refused, response bounded, no credential
or reviewer identity printed.

| Endpoint | HTTP | Pagination | Observation |
|---|---|---|---|
| environments?per_page=100 | 200 | no next page | 0 environments |
| rulesets?includes_parents=true&per_page=100 | 200 | no next page | 1 branch ruleset, disabled |
| rules/branches/main?per_page=100 | 200 | no next page | 0 active ruleset rules |

This is a point-in-time read-only API observation. Legacy branch protection,
full administrator bypass policy, exact future ledger/activation branch
rules, eligibility and independence of a human reviewer, and effective
permissions outside this read-only job are NOT VERIFIED. Do not equate
absence of active ruleset rules with proof of no legacy branch protection.

The required protected environments and active ledger ruleset are absent
from the observed state. GitHub-native option B remains unqualified and
cannot be used for native admission now. Successful audit does not mean
the policy is ready. No new synthetic checks, no VM boots, native NOT_RUN.

## Minimal decision and implementation boundary

Before any material settings changes, the owner must explicitly decide
on architecture B at exact reviewed proposal revision above, identify
applicable owner/reviewer/operator role mapping, authorize only a
separately reviewed benign qualification scope, and resolve independent
review requirements (previous one-time exceptions do not transfer).
No paid provider, credentials, secret or token sharing, existing branch
protection weakening, repository visibility change, or native execution
is included.

After the applicable decision and independent review, prepare a separate
exact settings diff and diagnostic plan:
1. Read and retain current legacy protection and full relevant ruleset
   conditions, bypass actors and effective permissions. Establish reviewer
   independence and operator authority. No inference from account admin.
2. Restrict a dedicated test-only activation ref and serialized append-only
   ledger ref; prohibit force-push/delete and runner writes. Verify all
   rules, bypass restrictions, compare-and-update behavior, rollback
   boundary, and denial for duplicate and conflicting operations.
3. Pre-create and verify dedicated protected benign environments; require
   reviewer, prevent self-review and disallow bypass where required.
   Restrict exact diagnostic branch. No dynamic environment names.
4. Benign-only test plan: pending deployment mapping, exact source/run/job
   and attempt, OIDC claim-to-check-run binding (new id-token:write would
   require specific reviewed scope), concurrent STOP/approval, ambiguous
   response, missing protection, cancelled run acknowledgement. No candidate
   execution and no credential handed to untrusted code.
5. If any requirement cannot be enforced, do not approve native activation.
   Keep the existing held templates and revisit the architecture explicitly.

The settings APIs are not exposed by the currently connected GitHub tools.
Direct public API access through the web lookup failed; the isolated CI
read-only audit established only the above three observations. A real
settings change requires the owner's approved method of administration,
not an improvised privileged workflow.

PR23–27/main unchanged. Both native launcher drafts and blank lease
unchanged. Architecture owner disposition NOT RECORDED; policy BLOCKED;
Q02/Q03/M02 OPEN. Do not create additional synthetic models as a substitute
for a material decision.

## Read-only refresh — 2026-12-17

[Actual run 50001932067](https://github.com/djakuzi/build-and-break/actions/runs/50001932067), job 154130068728, workflow commit fe04d01a43d0f13a2d07ea4682643d9787797514, blob b241c26a4f499f08da2bf6088356c0ff4f00ffc7. Seven fixed read-only GETs, all HTTP 200 without further pages; no checkout, native execution, OIDC, new privilege or settings mutation. Observed 07:34:37–07:34:38 UTC. Environments still 0. One active branch ruleset 29065334, default branch only, with deletion/non_fast_forward/pull_request/update rules. This differs from earlier disabled state; no dedicated ledger/activation protection observed. Connected integration readback of same rule reports RepositoryRole actor_id 5 always bypass and current_user_can_bypass always; read-only workflow's view omitted bypass entries. Visibility differs, do not infer no bypass. Legacy branch protection GET returned 403 via integration; effective legacy protection remains unknown. No admin mutation capability established.

Completed pure-reference run 50001351553 attempt 1, job 154128186623, check-run 154128186623, workflow source 5b4bd41434d76397e8d60e528a8a9ab0c3c44847: exact REST run/job/check-suite and check-run cross-link PASS, completed/success. This is post-completion REST linkage for one benign job, not signed current-instance proof. B15 remains NOT_ESTABLISHED; no OIDC requested. B11 unchanged, strict remote STOP ordering unresolved. The owner previously selected architecture B and Solo Developer Mode; historical NOT RECORDED language above is superseded for those organizational decisions only. Separate runtime authorization, exact administrative method, protected environments/ledger and live B01–B16 remain unqualified. No candidate activation, no changes to held templates, no native PASS. Do not retry policy audits solely to accumulate evidence absent a material configuration change.
