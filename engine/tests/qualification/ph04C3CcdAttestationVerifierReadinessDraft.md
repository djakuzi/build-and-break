# PH04.6F.2 — independent attestation verifier readiness (HOLD)

Exact prior PR29 head bf3c05609f8d0f39c8f02849d85435571881ba11.
Owner approval recorded at Issue #1 comment7682372417; no further
routine owner approvals requested. Independent review remains required.

## Verifier candidate and security constraints

Select for review GitHub CLI v2.107.0, immutable release dated 2026-12-10,
source commit 402901daf95f1035868ff9b3ca73ed4e5a9c9e5c, displayed
verified signature by GitHub. Not a binary pin or independent provenance
verification. Published advisory GHSA-4mq3-hpgx-9cx8 affected source-ref
case comparisons and GHSA-wjmr-j3rp-mh2g affected signer-workflow
prefix matching; both fixed in v2.102.0. v2.106.0 additionally fixed
terminal escape/debug logging issues. Choose the newer exact release
candidate; do not rely on arbitrary preinstalled gh or a floating tag.
No guarantee against unknown vulnerabilities.

Release expanded asset listing, release API and checksum file could not
be retrieved through the available web tool. Exact Linux amd64 archive
digest, binary digest, independently validated release provenance,
trust root acquisition/custody and execution environment are UNVERIFIED.
Do not install or run this candidate on the basis of tag/commit alone.
Do not bootstrap binary trust solely using the unverified candidate itself.

## Required independent verification procedure

Obtain reviewed release bytes and expected digest via independently
trusted official provenance, verify before extraction or execution; use
a private isolated directory, fixed file names, no symlinks or archive
path traversal, no inherited credentials or extensions, bounded runtime
and output, no debug logs or rendering untrusted text to a terminal.
Retain pinned verifier version/digest and trust-root digest with verified
freshness and acquisition source. Exact public fixture bytes and bundle
from independent acquisition must be bound to the reviewed scope.

Use exact cert SAN (not regex or workflow prefix), source ref and digest,
signer digest, OIDC issuer, repository and predicate type, hosted-runner
restriction, verified timestamps, with independently known expected values.
For offline verification use reviewed bundle and custom trusted root.
Use the documented JSON output only after successful cryptographic
verification, enforce bounded strict parsing, exactly one unambiguous
matching attestation. Offline name comparison alone cannot establish
current repository identity; separately bind certified repository ID
1484670982 to actual independent repository metadata. Require exact
case-sensitive comparison of the certified ref and SAN even with patched
CLI. Enforce certified environment, source/config/signer, invocation,
timestamps and independent job mapping; reject unknown/duplicate/missing
values. Never allow a predicate field to override a certified identity.
Actual output schema and extensions still need real diagnostic evidence.

Negative acceptance additions to A03: case-variant ref, workflow prefix
or suffixed identity, incorrect exact SAN; reject even with otherwise
valid signature. Include wrong repository ID despite matching name,
ambiguous multiple bundles and wrong trust root. These are proposed
controls, NOT_RUN. No new executable verifier or activation revision.

## Actual current readiness readback

Held template exact blob b174387f72f56d8f22e25484dc558cede5181866.
Eight read-only structural assertions passed on fetched text: expected
blob metadata, two false holds, exact job names, exact environments,
exact action pins, no checkout, empty top-level permissions, registry
push disabled. These are text assertions, not a YAML parser, workflow
execution, dependency security review or A01-A10 tests. Keep prior 3577
cumulative qualification controls unchanged; no new CI or VM.
PR29 draft/unmerged with zero independent reviews. Available GitHub
connector has reviewer request and per-user permission lookup but no
collaborator enumeration or direct environment/ruleset administration.
No eligible independent reviewer/operator established; do not guess one
or self-approve. Existing holds, main, permissions and settings unchanged.

Status: owner consent RECORDED; verifier release candidate SELECTED;
binary custody NOT_ESTABLISHED; external review/admin readiness BLOCKED;
A01-A10/B01-B16 NOT_RUN; B11/B15 OPEN; native NOT_RUN.
No further local synthetic fixture substitutes for these prerequisites.

Sources checked 2026-12-14:
https://github.com/cli/cli/releases/tag/v2.107.0
https://github.com/cli/cli/commit/402901daf95f1035868ff9b3ca73ed4e5a9c9e5c
https://github.com/cli/cli/security/advisories/GHSA-4mq3-hpgx-9cx8
https://github.com/cli/cli/security/advisories/GHSA-wjmr-j3rp-mh2g
https://github.com/cli/cli/releases/tag/v2.106.0
https://cli.github.com/manual/gh_attestation_verify
