# PH04.C2 — format repair and exact export fixture amendment (DRAFT)

**Disposition: isolated verification submitted; repair and amendment NOT ACCEPTED.** Stage11 / IT03 / M02. 2026-12-11. [Retained regression outcome](ph04-c2-retained-regression-outcome.md), [decision #2](https://github.com/djakuzi/build-and-break/issues/2). Candidate 78bd96c65092b669e9c544f176a49b918bc68a72. Main 017a647a7964ad77b589b6c04957cc3269b355ac. No source or production changes in either branch from this checkpoint.

## Formatting-only scope
The five files reported by actual run 48805915408:
- engine/src/physics/backend/rapier.adapter.ts (68d7b6d2c444013ebbb4ed52676647abb8f1cf4b)
- engine/src/physics/world/world.types.ts (7b1a1cbe3db58b9a84f3fc229748bb12fc3e7eea)
- engine/tests/qualification/ph04PublicPassiveJoints.mjs (8e6811f59829502a4de7d75867d817b61b6338a6)
- game/tests/qualification/ph04PublicPassiveJointsConsumer.ts (d42a1d06bd5685de619fe5299505a52193ea0518)
- tests/architecture/private-rapier.mjs (39f2e0b025e17d650aca0522eed0ea79094b1976)

Use exact installed lock-resolved Prettier, resolved repository configuration, idempotence, TypeScript 6.0.3 structural AST fingerprint and byte custody. Format only in detached CI checkout, emit per-file before/after hashes and ordered base64 chunks for reviewed retrieval. AST fingerprint is supplementary, not exhaustive semantic/comment/anchor equivalence. Require actual compiler emission/check, format gate, typechecks and full runtime requalification on any resulting candidate. Generated files compiler-only. No commit of CI scratch edits.

## PH01 historical exact export oracle amendment proposal
Baseline and candidate file game/tests/qualification/ph01PublicPhysicsConsumer.ts both blob 6d4299bff81edc0aabacba926f3815b040f54b94, lines46–50. Preserve strict Object.keys(engine).sort().join(',') equality and all other original content. Proposed single replacement:
- before: createFixedStep,createPhysicsGeometryWorld,createPhysicsSimulationWorld,createPhysicsWorld,getNextTick,getPhysicsRuntimeStatus,preparePhysicsRuntime,restorePhysicsWorld
- after: createFixedStep,createPhysicsGeometryWorld,createPhysicsPassiveJointWorld,createPhysicsSimulationWorld,createPhysicsWorld,getNextTick,getPhysicsRuntimeStatus,preparePhysicsRuntime,restorePhysicsWorld

Proposed ninth value is the exact additive factory from the unapproved C2 contract; no wildcard or subset. Scratch experiment requires old string exactly once and byte-identical reversal, 12 controls (exact set accepted, each of nine missing exports rejected, extra export rejected, old set rejected), followed by original PH01 runner with only this draft string amendment. Do not equate experiment PASS with approved path expansion, material contract approval, or full regression; review remains required.

## Submitted CI
Isolated branch stage11/ph04-c2-format-review-hosted-v1, only .github/workflows/ph04-c2-format-review.yml, exact candidate checkout with pinned installation. Initial workflow b3861bb4af32b121186fa36b2eeeed10fa81d26b, [run 48807228947](https://github.com/djakuzi/build-and-break/actions/runs/48807228947), in_progress at observation. Corrected workflow de130ac85b25d4c9d62f961256048c48b9135728, [run 48807271975](https://github.com/djakuzi/build-and-break/actions/runs/48807271975), pending at observation. Correction excludes aggregate SourceFile.text from AST fingerprint (otherwise any formatting triggers false mismatch). Preserve initial run outcome; no result asserted. Scratch legacy Chromium launcher unchanged, no explicit sandbox qualification claimed. No approval or integration, no changes to historical file in any tracked candidate. Q02/Q03/M02 and separate C3 remain held.

## Formatter reproducibility and AST diagnostic checkpoint

Both initial runs completed/failure at format AST gate: 48807228947/job150060768147 (0/5 structural fingerprints equal) and 48807271975/job150060976656 (2/5 equal). Both actual logs emitted the same five output SHA256 values with Prettier3.10.2/TS6.0.3. Decoded every ordered base64 chunk of V2 and compared against exact candidate files via line LCS. Changed hunk counts: adapter22, world.types2, public runner30, Game consumer65, private checker2. World types and checker structural equality PASS. Adapter, runner and consumer show formatting-induced grouping, punctuation, arrow parameter wrapping and quote changes; detailed semantic equivalence remains unproved. No candidate file saved from those runs. Compiler and PH01 scratch amendment steps skipped.

V3 temporary workflow b15c593875628ae9a5460fe0300b9ed36acdbd60 [run 48807637103](https://github.com/djakuzi/build-and-break/actions/runs/48807637103) submitted; in_progress at observation. Adds normalization limited to redundant expression grouping, retaining optional-chain grouping boundaries, 13 positive/negative comparator controls (including precedence, operator, argument order, optional chaining and missing assertions), plus first structural mismatch diagnostics. This is supplementary review, not universal semantic equivalence or permission to bypass actual compiler/runtime checks. No new control outcome asserted yet. Main rechecked unchanged 017a647a7964ad77b589b6c04957cc3269b355ac. Candidate remains unpromoted; exact export amendment and full regression still held.
