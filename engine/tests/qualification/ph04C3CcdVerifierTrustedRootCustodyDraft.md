# PH04.6F.2 — explicit trusted root custody (bounded PASS, activation HOLD)

Owner preparation authorization Issue #1 comment7682372417. Prior PR29
head5369c790bde6ae014476450c88a9ec0ad5d0c92c confirmed at entry,
with zero independent reviews. No independent review waiver.

## Exact source and acquisition

cli/cli v2.107.0 source402901daf95f1035868ff9b3ca73ed4e5a9c9e5c
go.mod identifies sigstore/sigstore-go v1.4.1.
Resolved that tag to e32b6a8dac17630abe38781c64dc4da6ec3a7e1b and fetched
pkg/tuf/repository/root.json blobd5d75f6b4866d85a61e468aa3dc737ac2a7c934b.
Source options.go blob26ca487bab1bd8f03a575b94123235bcdb65574b identifies
the embedded public-good bootstrap and mirror https://tuf-repo-cdn.sigstore.dev.
CLI trustedroot.go blob242ebcd1fb34e247c30f53b1b8f50a04cf37c814
documents custom TUF root and mirror, refresh and compact target output.
Initial anchor is an explicit reviewed-source candidate, not independently
approved merely because it appears in the upstream dependency.

Actual read-only CI49179138789 job151287589513 SUCCESS; workflow
.github/workflows/ph04-c3-ccd-verifier-root-readonly.yml
commit2191fb6b93bb03dd4fce6d6a2efa5ec9e32ad2c3
blobf2dfb8a86835547d8511a83cf9fa4680745fe8a8; dedicated branch from main.
Observed 2026-12-13T23:30:42–44Z (2026-12-14 Helsinki).
Pinned existing hosted verifier gh2.106.0 binary SHA256
8b9e0e460b7373a42296b83d2683b12af7f2c6e0c7007d01252fc066acbf83cb.
Exact public anchor bytes embedded in diagnostic, verified Git blob,
root version16 and expiry2027-04-22T19:27:31Z; SHA256
f1560a649c25d2f0495780da557facfdf2b612493acc45fdd95d8bbf2c26b96c.
Anchor not expired according to runner clock at observation.

Executed gh attestation trusted-root with explicit --tuf-url public-good
mirror and --tuf-root exact bootstrap bytes, no token supplied.
Exit0. One JSONL root, 5748 bytes; 2 transparency logs, 2 certificate
authorities, 2 certificate transparency logs. SHA256
3c2cc7f357dc064ec527fdcd78da6e9245c21a381e1abaa0f2b62b186bcac1a1.
Retained exact public target bytes (not secrets) in
ph04C3CcdSigstorePublicTrustedRootEvidenceDraft.jsonl
commitd1d474375c5b2b5dcf4f146934c31c6c86332c54
blob7fa44c8fde4afb1dc889c4284245b1dbcf30525d. Reassembled 16 ordered
base64 chunks from actual log, recomputed SHA256 in separate tool runtime
with an SHA256 implementation checked against the abc known-answer vector,
and exact content readback after writing. This is custody of public bytes,
not a new trust authorization or an independent TUF implementation.

## Actual strict replay with explicit target

Exact prior archive length15217140 and SHA256
3ff57ee1d323cf8ccb836f8fa4e59b9490aec0ebf596478e90f2ddd796bbb270
rechecked. Existing job token with permissions {} supplied only to official
public-read attestation download subprocess as in prior successful diagnostic.
Two bundles, JSONL SHA256
09a95d21c84ed8ae78fddcc80d31fee4bc737b1b96fa9f44d7f25d69d29c4d43.
Strict original identity/source/signer/issuer/hosted/SLSA verification
with additional --custom-trusted-root retained target exit0.
Exactly one verified result with timestamps and exact subject name/digest,
verified JSON SHA256
060de0630947d11b5297d84ee84a72a8b2aedc3d6a6d7d677101d9bd0788faff.
No downloaded binary extraction or execution; no new dependencies,
privileges or settings changes; no candidate/native code.

## Evidence boundary

Explicit TUF acquisition and strict custom-root replay PASS under
existing pinned hosted verifier, chosen upstream bootstrap and runner
clock assumptions. Independent bootstrap authenticity/trust approval,
independent verifier provenance, TUF state retention/anti-rollback,
current trusted time and root refresh policy remain open. Anchor expiry
is not an expiry guarantee for every verification key or target.
Do not reuse this historical root blindly for newly signed material.
Raw bundles and verified JSON remain temporary, only hashes retained;
network isolation was not tested, so do not claim independent offline
replay. Actual certified field and repository ID checks not yet separately
established. Actual independent reviewer/operator, admin readiness and
B11/B15 unchanged. No A01-A10 or B01-B16 tests completed here; prior3577
qualification controls and 8 mock VM boots unchanged. One additional
read-only diagnostic recorded separately. Q02/Q03/M02 OPEN; native NOT_RUN.
