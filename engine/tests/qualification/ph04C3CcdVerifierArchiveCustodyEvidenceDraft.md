# PH04.6F.2 — verifier archive custody evidence (bounded PASS, activation HOLD)

Supersedes only the unavailable archive digest observation in
ph04C3CcdAttestationVerifierReadinessDraft.md, commit
ed5deeddd36c8e2a9dc20e119af3044601f00562. Owner approval for preparation
recorded in Issue #1 comment7682372417. No independent review waiver.

## Actual read-only diagnostic

Dedicated branch stage11/ph04-c3-ccd-verifier-custody-readonly-v1 from
main 86b15242199ac0449ed605e9e72b3d3aad590a19; workflow
.github/workflows/ph04-c3-ccd-verifier-custody-readonly.yml
commit 1c511fe4c2ee18cd8403d319ad7ef1274139fb26,
blob 8ee1c5dcfe7ca87f5c12f96559de2ea5d60813e9.
CI 49177977568 job151283842199 completed SUCCESS. Actual marker output
2026-12-13T23:19:25Z (2026-12-14 in Helsinki).

Official release API returned exact v2.107.0, release ID477394049,
immutable=true, not draft/prerelease. Exact named assets were unique,
uploaded, size-bounded and matched official download URLs. Actual
downloaded byte size and SHA-256 matched API for both assets:

- gh_2.107.0_checksums.txt: asset ID862566808, 1971 bytes,
  SHA256 2c8e0db538feb4f30477e1b160738de183f792a881cc646f07f2de64d1d244e7.
- gh_2.107.0_linux_amd64.tar.gz: asset ID862566893, 15217140 bytes,
  SHA256 3ff57ee1d323cf8ccb836f8fa4e59b9490aec0ebf596478e90f2ddd796bbb270.

Checksum manifest contained exactly one matching archive entry and
that digest matched the actual archive. HTTPS-only bounded downloads,
fixed public URLs, no authentication header, no checkout, permissions
{}, no dependency installation, no extraction or binary execution.
Temporary archive and manifest are not retained; exact observed digest
and CI evidence retained. Web tool could not fetch release API/checksum,
and local container DNS lookup failed; isolated public-read CI resolved
the specific digest retrieval blocker.

## Evidence boundary

Archive bytes/digest consistency PASS. API digest and release checksum
are from the same upstream publisher, not two independent trust roots.
No cryptographic verification of release provenance, signer identity,
trusted root or binary payload. No claim of independent binary custody.
Binary digest NOT_ESTABLISHED; any later extraction must verify archive
digest again, apply strict archive path/type/size checks and be separately
reviewed. No use of unverified binary to bootstrap its own trust.
No A01-A10 or B01-B16 test performed. Prior 3577 cumulative qualification
controls and 8 mock VM boots unchanged; one read-only diagnostic recorded
separately. No changes to settings, environment protection, privileges,
native leases or active qualification workflows.

Actual independent reviewer/operator, approved administration method,
effective protection, trusted verifier provenance and independent review
remain unresolved. B11/B15 OPEN, native NOT_RUN, Q02/Q03/M02 OPEN.
