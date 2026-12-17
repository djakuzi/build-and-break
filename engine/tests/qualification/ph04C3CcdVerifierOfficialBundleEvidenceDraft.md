# PH04.6F.2 — official bundle acquisition and strict provenance diagnostic (bounded PASS)

Base PR29 f8b6dacd236286f8029f55a01a56e29733addc2d.
Owner preparation authorization Issue #1 comment7682372417.
This supersedes only the failed public bundle/provenance acquisition
observation, not earlier failure records or independent review criteria.

## Cause and revised acquisition

Read official cli/cli source at 402901daf95f1035868ff9b3ca73ed4e5a9c9e5c,
pkg/cmd/attestation/api/client.go blob7ad342d03bb9253c5c56dd4e26526250daf27c6c.
fetchBundleFromAttestations resolves bundle_url when present and falls
back to embedded bundle when URL absent; getBundle decodes Snappy.
A null inline bundle can be legitimate. Prior diagnostic wrongly assumed
inline bundle only. Actual previous response URL fields were not retained,
so this is a confirmed client contract mismatch, not a reconstruction
of the prior HTTP body or proof of a specific HTTP403 cause.
Use official gh attestation download rather than custom URL/decompression.
Immutable release attestation and SLSA build provenance are different
evidence; gh release verify-asset was not run.

## Actual read-only diagnostic

Dedicated branch stage11/ph04-c3-ccd-verifier-bundle-readonly-v1 from
main 86b15242199ac0449ed605e9e72b3d3aad590a19; workflow
.github/workflows/ph04-c3-ccd-verifier-bundle-readonly.yml
commit33573b466f9fc080ef11f08b746e401aaa7916a7,
blob2b38d00b14d6632d318c073716c46d5ab5026ebd.
CI49178643991 job151285973344 completed SUCCESS.
Observed 2026-12-13T23:25:48–52Z (2026-12-14 Helsinki).
Pinned existing hosted image gh2.106.0 binary SHA256
8b9e0e460b7373a42296b83d2683b12af7f2c6e0c7007d01252fc066acbf83cb.
Exact archive 15217140B SHA256
3ff57ee1d323cf8ccb836f8fa4e59b9490aec0ebf596478e90f2ddd796bbb270.

Workflow permissions {}. Deliberate change from previous anonymous
diagnostic: existing job token supplied only to official public-read
gh attestation download subprocess; no elevated permission, new token
scope, secret creation or repository settings change. Token absent from
curl and verification subprocess environment and argv. Outputs captured
privately; token not printed. No checkout or downloaded binary execution.
Official download exit0; two structured bundles acquired, JSONL SHA256
09a95d21c84ed8ae78fddcc80d31fee4bc737b1b96fa9f44d7f25d69d29c4d43.
Strict verify exit0 with original exact expected SAN
https://github.com/cli/cli/.github/workflows/deployment.yml@refs/heads/trunk,
OIDC issuer, source ref refs/heads/trunk, source and signer digest
402901daf95f1035868ff9b3ca73ed4e5a9c9e5c, hosted-runner restriction,
SLSA v1 predicate. Exactly one successful verified result, nonempty
verified timestamps and exact subject name/digest checked.
Verified JSON SHA256
060de0630947d11b5297d84ee84a72a8b2aedc3d6a6d7d677101d9bd0788faff.
No install, extraction, execution of downloaded archive or native run.

## Evidence boundary and remaining gates

Bounded cryptographic archive build provenance PASS under the existing
hosted image verifier and its trust acquisition. No custom independently
pinned trusted root, independently qualified hosted verifier provenance,
separate case-sensitive certified field extraction or repository ID
readback; these are still required for final verifier custody.
Bundle bytes and verified JSON were temporary, not retained beyond
digest and log markers; cannot claim independent offline replay.
Binary payload digest NOT_ESTABLISHED. Future extraction must recheck
archive pin, use strict bounded member selection without executing.
One successful read-only diagnostic, not A01-A10 or B01-B16 tests.
Prior 3577 cumulative qualification controls and 8 mock VM boots
unchanged. Independent review/operator/admin readiness, actual protection
and B11/B15 remain open. No new routine owner approval requested.
Native NOT_RUN; Q02/Q03/M02 OPEN.

Sources:
https://github.com/cli/cli/blob/402901daf95f1035868ff9b3ca73ed4e5a9c9e5c/pkg/cmd/attestation/api/client.go
https://cli.github.com/manual/gh_attestation_download
https://cli.github.com/manual/gh_attestation_verify
https://docs.github.com/en/code-security/concepts/supply-chain-security/immutable-releases
