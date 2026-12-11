# PH04.C2 — compiler projection custody and clean draft (DRAFT)

**Disposition: reproducible compiler output PASS; both exact projections committed to isolated unapproved draft.** 2026-12-11. [Retained regression](ph04-c2-formatted-retained-pass.md), [boundary audit](ph04-c2-formatted-candidate-boundary-audit.md), [decision #2](https://github.com/djakuzi/build-and-break/issues/2).

[Run 48808991701](https://github.com/djakuzi/build-and-break/actions/runs/48808991701), job150067002009, workflow c15a86d354fe66a413e97fa85f551bda666e5ee1: completed SUCCESS. Actual decoded log171022 characters; repeated compiler --emit/--check, expected SHA256 and Git blob/independent SHA1 verification, 24 ordered base64 chunks, protected-file and worktree checks PASS. Final PH04_PROJECTION_CUSTODY_EXIT_0. Exact formatted source ec8ac30b3585cad81be7a9f8f9088039afa5afcd.

| Projection | Bytes | Git blob | SHA256 |
| --- | ---: | --- | --- |
| rapier.generated.js | 92122 | 33c4e351bb9db5a3d139b6ead1945734dd838c25 | e4c77b664e70ea766c82eda35f701b7b0fa3079346e9950ed81e3c3166ca87d8 |
| rapier.generated.d.ts | 12029 | d1f383b9bca8851cac8d3c5af8fd66da43623f11 | b257f486ca0f0d8f7ec1296c22f2c1b16f88c20ff5b399d763dac60ae3abe120 |

Decoded all chunks, verified order/count and SHA256 against actual output, checked original blob preconditions, committed compiler bytes without manual editing. Branch stage11/ph04-c2-compiled-draft-v1, commits 12d60623c3ce4c61d9365af4fad48cc4cb6d9590 and b503fc7bb838afa5de009c2a17994b347d830070 (head). Returned new Git blobs match compiler outputs exactly. Actual compare formatted→compiled ahead2/behind0, only two generated paths, +679 JS/+79 declarations, no deletions. Main→compiled ahead27/behind0, exactly ten paths, main still 017a647a7964ad77b589b6c04957cc3269b355ac. Historical PH01 fixture unchanged; eleventh proposed path still held pending explicit decision.

Clean draft requalification submitted using existing isolated custody CI branch, workflow 04d3d4a0c4a3921c8927c4dcbea0e8d175787d7b. Pinned exact compiled checkout, initial compiler --check, repeat --emit/--check with no git diff, public PH04 qualification, formatting and foundation check; no scratch PH01 amendment. Observed run 48809541666, status in_progress; no terminal result claimed. This clean-scope run deliberately does not claim all60 retained gates, because the exact legacy export oracle still requires reviewed amendment. Earlier experimental 60/60 PASS and 55/55 MATCH preserved as scoped evidence. No approval or integration, no main edit. C3 and Q02/Q03/M02 held.
