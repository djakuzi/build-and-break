# PH04.6F.2 — verifier binary payload custody (bounded PASS)

Base PR29 3e69f85909ccbba7657afc4f94aa6103f0e50ff0.
Owner preparation authorization Issue #1 comment7682372417.
Prior archive digest and bounded build provenance evidence retained.

## Actual read-only diagnostic

Dedicated branch stage11/ph04-c3-ccd-verifier-payload-readonly-v1
from main 86b15242199ac0449ed605e9e72b3d3aad590a19; workflow
.github/workflows/ph04-c3-ccd-verifier-payload-readonly.yml
commit2ba43e806b9edfa9f74d04e4499bf29a84a18584
blobf1b67a2f8b717f4154bf5f8befb50936270ca145.
CI49178839886 job151286616716 SUCCESS; observed 2026-12-13T23:27:45Z
(2026-12-14 Helsinki). Permissions {}, no checkout, no token supplied
to download subprocess, no new privileges or settings changes.

Pinned gh_2.107.0_linux_amd64.tar.gz, 15217140 bytes, SHA256
3ff57ee1d323cf8ccb836f8fa4e59b9490aec0ebf596478e90f2ddd796bbb270.
Rechecked exact byte length and digest before member parsing.
Streaming tar parser checked bounded member count and total member sizes,
relative paths under exact prefix, unique member names, regular file or
directory types only, no sparse/link members, no special mode bits,
exact streamed file lengths. No filesystem extraction. Selected exact
unique regular executable member, checked ELF64 little-endian x86-64
header, executable type and bounded program header table metadata.
No executable loader or instruction execution.

Observed 245 members, 42091064 total uncompressed member bytes.
Canonical sorted member manifest SHA256
fccf0e826a4f054d4579679da5d04f00e04209ec7cc051f4848ec954adfaf6dc.
Selected gh_2.107.0_linux_amd64/bin/gh:
41676960 bytes; ELF class64, machine62, type2 (ET_EXEC);
SHA256 65e098a13a11574c11336202c5fb2bf7dea32988af63786a9f70ce9e12ac7514.

## Evidence boundary

Archive-member byte identity PASS in this bounded diagnostic. Not a
general-purpose safe extraction implementation or complete ELF validation.
Manifest bytes and binary payload not retained, only observed digests
and log evidence. No installation or invocation of the selected binary.
Prior provenance verification trusted existing hosted runner verifier
and its trust acquisition; independently pinned trust root, independent
certified-field comparison/repository ID binding and offline replay remain
unestablished. Actual operator/admin readiness, independent human review,
pre-existing protected environments and B11/B15 remain unresolved.
No A01-A10 or B01-B16 qualification tests completed here; prior 3577
controls and 8 mock VM boots unchanged. One additional read-only
diagnostic recorded separately. Native NOT_RUN; Q02/Q03/M02 OPEN.
Do not promote this byte pin into activation authority.
