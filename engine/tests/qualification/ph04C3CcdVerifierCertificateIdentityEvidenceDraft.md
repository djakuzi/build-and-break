# PH04.6F.2 — independent exact certificate identity checks (bounded PASS)

Owner preparation authorization Issue #1 comment7682372417. Base PR29
f30e0c1eb9dee80111d5018530ba44e1e186453b, zero independent reviews at
entry. Existing technical and human review requirements unchanged.

## Independent upstream observations

Exact retained bundle blobd90099842c80265b896da4af75eb38516fbff328
contains two structured bundles. Separate tool-runtime DER inspection
identified entry0 as release attestation v0.2 (SAN
https://dotcom.releases.github.com), entry1 as SLSA provenance v1.
Inspection alone did not establish cryptographic validity. GitHub API
repository metadata for cli/cli returned ID212613049, owner ID59704711,
public, default trunk. Public Fulcio OID directory blob
b90ee4cb51b3a8766f066093e333b711376cc16d documents DER UTF8String
extensions .8 through .24, including .23 Deployment Environment.

At exact source402901daf95f1035868ff9b3ca73ed4e5a9c9e5c, upstream
.github/workflows/deployment.yml blob6f3ef659be35724be9e34cd2589c68db08b4d8e2
shows linux, macos, windows and release all reference inputs.environment;
release job contains pinned actions/attest. Independently fetched commit
workflow runs includes run48656664694 completed/success. Latest attempt
job-list connector returned five completed/success jobs: validate-tag-name
149546234494, windows149546335620, linux149546335628,
macos149546336965, release149554037668. Connector did not expose actual
check_run_url, environment IDs or attempt-specific job fields.
Do not infer a cryptographic job binding from static step placement,
a shared environment name or these five job records.

## Actual independent identity diagnostic

Dedicated read-only branch from main, workflow
.github/workflows/ph04-c3-ccd-verifier-cert-identity.yml
commit192b2738d93f01e68680aaacb9bc1bd0ba8f0ef9
blob23f092af810c22e877f5cea2a116d3d11ba6d232.
Actual CI49180012625 job151290396235 SUCCESS, observed
2026-12-13T23:39:18Z (2026-12-14 Helsinki).
Pinned existing gh2.106.0, exact retained root/bundles, archive pin and
previous scoped Seccomp socket-denial guard unchanged; verified exit0
and output SHA256060de0630947d11b5297d84ee84a72a8b2aedc3d6a6d7d677101d9bd0788faff.
No token supplied. Archive fetched before process socket denial.
No downloaded binary extraction or execution.

Verification JSON attestation.bundle was matched by exact certificate
DER bytes and DSSE envelope to exactly retained bundle index1 (zero
based). Selected DER SHA256
0aa66f57ac15d69fa4d4ce01df6ff5008b7f21516a8fff6fb5dff26f701408af.
Independent bounded strict DER reader compared exact URI SAN and all
17 modern Fulcio extension values, no case-folding or prefix matching:
- .8 issuer https://token.actions.githubusercontent.com
- .9/.18 signer/config URI and SAN:
  https://github.com/cli/cli/.github/workflows/deployment.yml@refs/heads/trunk
- .10/.13/.19 signer/source/config digest:
  402901daf95f1035868ff9b3ca73ed4e5a9c9e5c
- .11 runner github-hosted; .12 https://github.com/cli/cli
- .14 refs/heads/trunk; .15 212613049
- .16 https://github.com/cli; .17 59704711
- .20 workflow_dispatch
- .21 https://github.com/cli/cli/actions/runs/48656664694/attempts/1
- .22 public; .23 production
- .24 repository_owner_id:59704711:repository_id:212613049:environment:production

All 18 exact value comparisons passed. Independent DER parsing is not
a separate cryptographic signature/path validator; those checks rely on
the existing pinned hosted verifier and chosen trust material. Parser
scope is this retained certificate, not a fully qualified X.509 parser.

## Implication for B15 and remaining limitations

Certified deployment environment exists in an actual verified public
GitHub attestation. This supports investigating the proposed distinct
environment mapping. But this upstream workflow shares its environment
input across four jobs, demonstrating why environment identity is not
automatically a job-instance identifier. No authenticated check_run_id
observed, no actual project-specific protected environment, actual job
instance mapping, independent reviewer/operator or administration method
established. B15 remains NOT_ESTABLISHED; B11 remains OPEN. Independent
anchor/verifier trust, freshness and reviewed equivalent contract still
required. Do not equate signed predicate fields or upstream observations
with actual project qualification.

No A01-A10 or B01-B16 completed. Prior 3577 cumulative qualification
controls and 8 mock VM boots unchanged; one read-only diagnostic
with 18 field comparisons separately recorded. No permission/settings
changes, new dependency installation or native activation.
Q02/Q03/M02 OPEN; native NOT_RUN.
