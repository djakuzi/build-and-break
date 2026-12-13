# PH04.6F.2 — verifier provenance diagnostic (FAIL / HOLD)

Base PR29 5fb19f90156c48a081551e88865fa995d383a83e. Archive checksum
consistency previously PASS; independent provenance remains unverified.
Owner diagnostic preparation authorization Issue #1 comment7682372417.
No independent review waiver.

Official cli/cli README at source 402901daf95f1035868ff9b3ca73ed4e5a9c9e5c
blob e2d5ae54e7d03ea4268e2536ecd9cf3a08efdf47 documents public-good
Sigstore build attestations and deployment.yml@refs/heads/trunk signer.
Used separately preinstalled hosted-runner gh, not downloaded release.
This is a bounded diagnostic trusting hosted image provision and the
preinstalled verifier, not fully independently qualified verifier custody.

Dedicated read-only branch stage11/ph04-c3-ccd-verifier-provenance-readonly-v1
from main, workflow .github/workflows/ph04-c3-ccd-verifier-provenance-readonly.yml.
Permissions {}, no checkout, no credential in child environment, no install,
archive extraction or downloaded binary execution. Pinned exact archive
length15217140 and SHA256
3ff57ee1d323cf8ccb836f8fa4e59b9490aec0ebf596478e90f2ddd796bbb270.

## Actual diagnostics

1. Workflow e3217adc8a8ab34951eda07394d43bbed43ce614
   blob98361aaead22b318533a22bbc78c161cc2d96914, run49178246457
   job151284692410 FAILURE. Preinstalled gh2.106.0 SHA256
   8b9e0e460b7373a42296b83d2683b12af7f2c6e0c7007d01252fc066acbf83cb.
   Archive byte pin passed; API returned two entries, serialized bundles
   SHA25645307ca468ed3489f78e3540b2f827ad17ea9c4d5dbe9ce919db2e4192845002.
   Exact expected SAN, issuer, source ref/digest, signer digest, hosted
   runner and SLSA predicate flags; gh verification exit1. No verified
   result. Error detail not retained by first diagnostic (implementation
   limitation). Cause cannot be inferred from exit1.
2. Workflow30556453570de693efb0885cda0c4e2081854b4e
   blobfa366fac583708444df03f345a70a40a508f48f5, run49178313250
   job151284907936 FAILURE. Same preinstalled binary and bundle digest.
   Added unverified public certificate inspection; parser crashed on
   NoneType at bundle.get, before verification. Null object observed,
   not two verified cryptographic bundles. Diagnostic flaw, not proof
   of malicious or invalid publisher signature.
3. Workflow749ea2ef369ca868d42a1297fbaf2baba6e8edb9
   blobd04b451ab3af441eb3eb6b9e24738cb0aa8c7665, run49178392549
   job151285162126 FAILURE. Null-safe diagnostic inspection added,
   original verification flags unchanged. Actual public attestation
   API GET returned HTTP403, curl22. No bundle verification executed.
   Cause of HTTP403 not established. Stop repeated unauthenticated
   requests; do not infer rate limit or permission cause.

All diagnostic jobs terminal, no successful provenance result. No
trust downgrade, no fallback to unauthenticated predicate, no new
privileges or settings mutation. Further work needs valid public
attestation bundle acquisition and error evidence, independently
reviewed verifier/trust root, and strict policy. Exact binary payload
digest remains NOT_ESTABLISHED. Existing archive consistency evidence
remains scoped PASS. 3577 prior controls, 8 mock VM boots unchanged.
Three failed read-only CI attempts separately recorded; no A01-A10 or
B01-B16 completed. B11/B15 OPEN, native NOT_RUN, Q02/Q03/M02 OPEN.
Independent eligible reviewer/operator and actual admin configuration
still unresolved. No additional routine owner approval requested.
