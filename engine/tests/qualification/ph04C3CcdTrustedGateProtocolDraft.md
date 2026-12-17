# PH04.6F.2 — Trusted Gate Protocol (design only; HOLD)

Owner selection of architecture B at 05ee08b5d02d2b4a84f2bb6e671bdeac95f053c5
recorded in Issue #1 comment7682001658. Approved preparation only. Review
base4120d74d679f0076c9debb60d9909cfe0cd00ef5 (PR29). No change to existing
policy JSON or held workflow; no administrative action, credential, service
provisioning or runnable native gate. This draft is not normative supersession.

## Verified API boundary

The GitHub pending-deployment review API takes a run ID and environment IDs;
it does not take an expected Git ledger revision, attempt-specific CAS, or
an authenticated runner instance challenge as a condition of approval.
The ref update API exposes a new SHA and force flag, not expected old SHA.
Non-force protects ancestry, not semantic state or operator identity.
Repository ruleset documentation lists User as a bypass actor type; actual
availability, IDs, effective protection and absence of unintended bypass
remain NOT_VERIFIED in this personal repository. No broad role fallback.

An unsafe sequence is read ACTIVE at revision H; independent STOP commits S;
approval POST reaches GitHub afterwards. Even an operator who serializes
local dispatch cannot ensure when an already transmitted request takes effect
on GitHub, especially when its reply is lost. No cross-resource atomic
transaction is established by documentation. Do not equate approval receipt,
pending-list disappearance, deployment state, or environment name with final
authorization.

## Proposed state machine and trust boundary

One fixed operation, one protected ledger ref, one independent trusted
serialized operator outside candidate runners; no alternative writer or
review path that can authorize execution. Pin exact scope/review/policy
digest, repository ID, ref, workflow commit/blob, original push, run ID and
attempt1, all environment IDs and five expected job identities. Every
transition appends a single direct-child commit with canonical record and
previous SHA; validate entire history from reviewed genesis and record actual
trusted-time evidence. No merge, force, deletion, reset, rewrite or reuse.
Operator verifies effective policies and current tip independently; a
stale or ambiguous write never authorizes work. Ref update must prove exact
expected tip semantics for the protocol; use direct-child non-force update
with independent pre/post readback only as a candidate for live qualification.
An already-existing identical revision is not a new successful grant.
Local update-ref CAS is not evidence that remote REST implements exact CAS.

| Transition | Required prior facts | Authorization effect |
|---|---|---|
| GENESIS | Exact reviewed identities/policy/source; no existing operation | None |
| CLAIMED | Correct first attempt, independent push/run evidence, active ledger | One claim; no candidate work |
| ENV_INTENT(job) | Exact pending environment, unused job, root/dependency rules; no unresolved intent | Irreversible intent; no final release |
| ENV_ACK(job) | Independently observed exact approval and run/job mapping | Trusted bootstrap may run; no final release |
| INSTANCE_BOUND(job) | Fresh independently authenticated job instance and request binding; unexpired scope | No final release |
| FINAL_RELEASE(job) | All required evidence; still active; unused exact instance and challenge; serialized direct-child commit | One final release only |
| OBSERVED_TERMINAL(job) | Independently observed terminal evidence tied to exact released instance | Evidence only |
| STOPPED | Trusted incident, cancellation or ambiguous outcome | Blocks every future intent, release and new claim |

ENV_INTENT, ENV_ACK, INSTANCE_BOUND and FINAL_RELEASE are proposed protocol
refinements of the current abstract PERMIT_CONSUMED record; separate review
must map the existing one-shot semantics, preserve all invariants and update
the B01–B16 plan explicitly before an executable revision. No implicit
change to approved requirements. At most one unresolved approval intent
globally; one intent and one final release per named job; binary-inventory
requires all four roots independently completed successfully with matching
consumed final release records. All other visible job identity/time/state
consistency checks retained. No partial state or unverified response accepted.

## Final gate and evidence delivery

A protected Environment only releases a minimal trusted bootstrap, not
candidate code, downloads, import, native initialization or VM execution.
Bootstrap would need an authenticated fresh challenge bound to the exact
instance and exact reviewed executable identity. Candidate has no access to
operator credentials, OIDC token, signing material or transport secrets.

Candidate design: short-lived independent operator/controller verifies an
OIDC token over an authenticated confidential channel, validates signature,
issuer, audience, freshness, unique token/challenge, workflow SHA/ref,
repository ID, run/attempt, environment and check_run_id against independent
metadata; never equate check_run_id with job ID without actual mapping.
After durable FINAL_RELEASE and exact readback the operator returns a signed,
short-lived, single-instance receipt bound to the final commit, scope and
fresh challenge. The trusted bootstrap validates it with a pinned verifier
key, exact context, clock and one-time local gate before handing off to the
separate candidate boundary. Neither a public ledger record nor a reusable
signed receipt alone constitutes authorization. Replays, lost responses,
incorrect instance, expired scope, policy drift or missing independent
evidence deny. No automatic retry of any mutating or release call. Do not
persist/log tokens or secrets in the public ledger.

The channel, endpoint, credential custody, trusted time and local
enforcement/cleanup boundary are NOT SELECTED or provisioned. They require
a separate reviewed design and proof; an on-demand controller is a possible
way to avoid a permanent service, not a demonstrated cost-free deployment.
No id-token:write or operator privilege requested here. Do not replace these
requirements with self-attested runner variables or public artifact tokens.

## STOP linearization and explicit limitation

Serialize FINAL_RELEASE and STOPPED on the same ledger head. STOPPED wins:
no later final release or approval dispatch. FINAL_RELEASE wins: that
specific release already authorized work, even if delivery or physical
start is delayed. STOP cannot undo it; request cancellation and obtain
independent terminal run/job evidence. Preserve release history. If a
remote approval was in flight at STOPPED, it may still take effect; trusted
bootstrap must deny final release on stopped/uncertain state. Record
ambiguous approval and late effect, retain STOPPED, no retry/resume.
STOPPED is a gate fence, not proof all external processes terminated.

The strict existing B11 predicate "no post-STOP approval" (including remote
effect) is NOT_ESTABLISHED, and is not weakened by this draft. This protocol
can target no new final authorization after STOP, but cannot promise atomic
GitHub environment effect ordering. Either demonstrate a real authoritative
fence and pass B11 as written, or obtain an explicit reviewed contract
disposition separating bootstrap approval from final release, including late
effect and cancellation obligations. If neither is feasible, option B remains
rejected for native admission. No activation on an engineering inference.

## Actual local Git experiment, limited scope

Source ph04C3CcdTrustedGateGitPrimitiveDraftControls.py at
2704d237365eafea16427e9c3d88b412b2a0f6f9
(blob44555a9378cbf10babc530b6ce44e4e43f55fb3f).
Actual isolated local bare repository, Git 2.47.3 / Python 3.13.5, 12/12:
duplicate creation and stale expected parent denied, one of two concurrent
sibling STOP/release CAS operations wins; losing ref unchanged; siblings
not fast-forward; a semantically invalid descendant is fast-forward and
raw CAS accepts it; a local administrator can roll back. Expected negative
observations are PASS as controls, not security guarantees. No remote
request, no project ref, no workflow or candidate execution. Source retained
for reproducibility; no new GitHub Actions run claimed.

Required live acceptance remains B01–B16 NOT_RUN, especially B03/B04
actual remote update protection, B08/B09 final release proof, B11/B12
delayed/ambiguous approval and release ordering, B14 cancellation ack,
B15 independent signed instance mapping, B16 recovery/rollback. Additional
mandatory cases: replayed/misbound receipt, STOP wins and late bootstrap
denied, release wins and cancellation tracked, unauthorized operator
rejected, stale policy/clock and missing channel denied. Exact diagnostic
protocol, settings diff and independent review remain prerequisites.

Sources checked 2026-12-14:
https://docs.github.com/en/rest/actions/workflow-runs
https://docs.github.com/en/rest/git/refs
https://docs.github.com/en/rest/repos/rules
https://docs.github.com/en/actions/reference/security/oidc
https://git-scm.com/docs/git-update-ref

Architecture selection recorded; protocol PROPOSED; B11 BLOCKED;
native NOT_RUN; Q02/Q03/M02 OPEN.
