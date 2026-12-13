# PH04.6F.2 — artifact attestation qualification readiness (BLOCKED)

Base PR29 aa26f1b7d2a648fcca3b3b3fd2c49cd70874db47. Architecture B approved
for preparation only, Issue #1 comment7682001658. Existing B11/B15 and
all native holds preserved. No workflow activation or new privilege.

## Independent upstream evidence, read-only

Fulcio issue #2204 requested check_run_id support on 2025-11-13; closed
as not planned on 2026-10-18. As observed 2026-12-14, the published OID
mapping for GitHub Actions has no certified check_run_id. GitHub's OIDC
token itself does carry check_run_id. Do not equate the two.

Fulcio documents Deployment Environment at OID 1.3.6.1.4.1.57264.1.23
(environment claim), Token Subject at .24, Run Invocation URI at .21,
and independent signer/source/config identities. Environment is a name,
not an immutable environment ID or proof of its protection state.
The CLI documentation distinguishes certified identity and verified
timestamps from workflow-controlled predicate fields.

Observed public upstream attestation page actions/attest/attestations/33971076
(created 2026-07-06T01:47:12Z). Displayed source/config/signer digest
a1948c3f048ba23858d222213b7c278aabede763; invocation
actions/attest/actions/runs/28762646863/attempts/1, signer prober.yml
and initiating config prober-public-good.yml; source repository identifier
760701061; subject sha256:a555a93097f679b324ee77849fdeb2537cf350720cf3887d6f207e9688cbba9b.
No Deployment Environment or check_run_id displayed. This is inspection
of an upstream public summary, NOT independent bundle/signature verification,
not a repository-specific attestation or proof of field absence in every
certificate.

## Alternative identity contract to review, not approved

For each of the five existing jobs, pin one literal distinct protected
Environment, exact source and signer workflow, run and attempt1. Require
the certificate's authenticated environment name and source repository ID,
source/ref/digest, config/signer identity, runner environment and invocation.
Independently map the environment name to its actual ID and protection
snapshot, and the reviewed static job graph to one actual job/check run.
Reject unknown, missing, duplicated, mismatching or ambiguous records.
A public attested challenge/key does not establish exclusive physical
runner identity or durable local consumption. A signed statement cannot
supply an absent certified check_run_id. This alternative needs explicit
reviewed disposition of B15, not merely a passing signature check.

## Minimal diagnostic proposal (no workflow created)

Use only a dedicated stage11/ph04-c3-ccd-attestation-benign-v1 ref and
.github/workflows/ph04-c3-ccd-attestation-benign-v1.yml in a later exact
reviewed activation revision. Two independent jobs A/B, each a distinct
pre-created protected test Environment ph04-attest-benign-a-v1 and
ph04-attest-benign-b-v1; fixed one-job mapping, no matrix/reusable caller
variation or untrusted inputs. Both remain disabled until review and policy
readback. No checkout or execution of candidate or project code. Each
creates a tiny canonical nonsecret fixture (format, literal A/B label,
fresh public challenge, no credentials) and attests its digest. Public
fixture bytes may be retained for independent verification, never any
token/private key. No native lease or actual FINAL_RELEASE from these facts.

Proposed minimum job permissions: id-token:write, attestations:write,
contents:read only if exact reviewed action requires it. No repository-wide
permission change, secrets, packages write or provider deployment. The
actions/attest action and verifier CLI must have exact source/binary pins
and custody review before execution; no floating tag. No pin approved or
dependency installed by this document. Independent verifier receives exact
bytes and bundle, verifies trust chain, subject digest, timestamps, repo,
signer workflow/digest, source ref/digest, hosted runner and explicit
certificate field values; compare with independently fetched job/run/env
metadata. Use fixed command argument construction, no executing predicates.
Never log raw OIDC tokens. Retain only public evidence and verified
certificate summary with appropriate retention disposition.

| Case | Expected independent disposition |
|---|---|
| A01 exact two certificates | Both cryptographically valid; compare certified environment and invocation with actual jobs |
| A02 tampered subject bytes | Cryptographic verification denied |
| A03 wrong pinned repository ID/ref/digest or signer | Denied |
| A04 A receipt/request presented as B | Denied by independently certified environment mapping |
| A05 predicate claims B but certificate says A | Denied; predicate cannot override identity |
| A06 missing or ambiguous environment extension/mapping | Denied, no fallback to self-attestation |
| A07 old invocation/attempt or reused challenge | Denied; separately retained expected scope |
| A08 wrong protection snapshot or absent required reviewer | Denied before activation |
| A09 certificate valid but no certified check_run_id | Record limitation, B15 not PASS |
| A10 duplicate or conflicting actual job/check-run mapping | Denied; no guessed association |

A01–A10 NOT_RUN. These are diagnostic acceptance cases, not completed tests.
Do not attempt live negative protection mutations until specifically reviewed.
Two-job diagnostic is evidence for feasibility only, not a five-job gate
or a substitute for B01–B16. B11 cross-resource STOP effect remains BLOCKED.

## Material next decision

The upstream check_run_id proposal is closed; waiting for upstream or
adding local fixtures is not qualification. Either authorize review of
the distinct-environment identity alternative with equivalent security
and the exact benign diagnostic permissions, or retain B15 and reject
attestation-only relay. Independent reviewer/operator and actual admin
method are still missing. No unapproved setting changes, token grants,
paid resources or native launch. Existing 3577 cumulative controls and
8 mock VM boots unchanged. No CI or cryptographic test executed here.

Sources checked 2026-12-14:
https://github.com/sigstore/fulcio/issues/2204
https://github.com/sigstore/fulcio/blob/main/docs/oid-info.md
https://docs.github.com/en/actions/reference/security/oidc
https://cli.github.com/manual/gh_attestation_verify
https://github.com/actions/attest/attestations/33971076
https://github.com/actions/attest
https://docs.github.com/en/actions/how-tos/secure-your-work/use-artifact-attestations/use-artifact-attestations
