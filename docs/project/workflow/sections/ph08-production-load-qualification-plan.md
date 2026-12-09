# PH08.4F — Production load qualification packet

**Status:** PREPARED / NOT_RUN. Work branch stage11/ph08-load-model-work exact baseline c23bf5ca85740f7a12aecaf57551d54677dc715b verified identical. Five production leaves implemented, not qualified. [Contract](ph08-production-load-contract.md), [synthetic plan](ph08-load-model-qualification-plan.md), [synthetic evidence](ph08-load-model-execution-evidence.md), [bounded native evidence](ph08-native-freefall-execution-evidence.md). Current write leaf this document only. Game Construction/Structural Load, ARCH-STRUCT19–22/25–26, PHY-A16/A17 partial, Q03 OPEN. Remote-only, no local worktree claim.

## Independent oracle replay

Retain historical ph08LoadModel.mjs and ph08LoadModelSubject.mjs unchanged. New game/tests/qualification/ph08ProductionLoad.mjs may copy the fixture and independent oracle definitions from exact ph08LoadModel.mjs at baseline (including direct scalar endpoint evaluator, KKT saddle-point partial pivot Gaussian solve, objective and analytical expectations); replace only subject dispatch with new owner-local test adapter. Do not import old subject or use its result as expected value. All 30 ordered historical names and numerical assertions preserved. Actual registry via createRigidGroupRegistry + prepareRigidGroupChange with exact delta {addedPartIds,removedPartIds:[],addedEdges,removedEdgeIds:[],updatedEdges:[]} and bounds {maxParts:64,maxEdges:128,maxEdits:192}; semantic endpoints from topology only. Build capture with required residual and zero external for synthetic replay, reference/dt preserved, stepIndex1, provenance synthetic, representationRevision from selected group, actual registry graphRevision matched unless deliberate stale case. Unsupported global DOF mapped to each edge record; missing complete maps to missing coverage. Adapter maps production rejected to historical invalid only for compatibility of historical assertions, stale to revision, unsupported to dof; record actual production reason separately in additional direct contract cases. Invalid topology rejected by real graph admission, disconnected fixture rejected by adapter because no single complete group, not a collector failure; do not claim production solver invoked for these. Capacity17 singleton fixture must also reach direct capture capacity control with a connected 17-part group. Nonrigid legacy case fails complete group admission or extra edge capture, not because articulated edges are universally invalid topology. Preserve all original assertions, case order and immutable result isolation. No tolerance change.

## Additional direct contract cases (exact ordered names, 24 per environment)

Use real registry, default two parts1/2, rigid edge1 oriented1->2 at O, required forces -10Y/+10Y, external zero, moments zero, dt1/60, step1, provenance synthetic, actual group/revisions. Check exact result kind/reason, frozen failure and absence of loads on each negative. All cases independent unless deliberately testing revision or isolation.

| Name | Oracle |
| --- | --- |
| metadata and provenance | success tree, force10Y moment0, quality approximate, group/revisions/step7/dt1/120/reference(2,3,4) and provenance attributed copied, anchor equal reference; not native validation |
| required minus external | required -14Y/+14Y, external -4Y/+4Y; moments required -9Z/+9Z external -3Z/+3Z; expected cut10Y/6Z at O |
| missing part record | remove part2 -> uncertain coverage |
| missing edge record | remove edge1 -> uncertain coverage |
| extra part record | add id3 -> rejected invalid |
| extra edge record | add id9 -> rejected invalid |
| duplicate part record | duplicate part1 -> rejected invalid |
| duplicate edge record | duplicate edge1 -> rejected invalid |
| stale graph revision | graphRevision+1 -> uncertain stale |
| stale representation revision | representationRevision+1 -> uncertain stale |
| stale group identity | capture.groupId+1 -> uncertain stale |
| absent group | request and capture same nonexistent positive ID -> uncertain stale |
| unsupported coverage | coverage unsupported -> uncertain unsupported |
| unsupported edge DOF | dof scalar -> uncertain unsupported |
| invalid provenance | provenance native-verified -> rejected invalid |
| sparse part records | delete slot0 -> rejected invalid |
| accessor record | required accessor throws if invoked; reject invalid without invoking getter |
| nonfinite external wrench | NaN external component -> rejected invalid |
| residual overflow | required 10000X external -10000X -> rejected invalid |
| anchor envelope | anchor(11,0,0) -> rejected invalid |
| connected part capacity | actual 17-part chain, matching capture -> rejected capacity |
| connected edge capacity | actual two-part 33 parallel rigid edges, matching capture -> rejected capacity |
| nonrigid and unrelated isolation | selected group1/2 plus part3, articulated 2->3 and inactive 1->3, unrelated singleton; selected edge1 only succeeds; extra nonrigid edge record rejected invalid; unrelated singleton evaluation unchanged |
| capture and result isolation | deep freeze capture/registry, evaluate twice, equal values distinct nested results/reference, frozen recursively, unchanged inputs; mutate fresh caller capture after evaluation and verify prior result unchanged |

## Execution and next leaves

54 cases per environment (30 replay +24 direct), 108 total; separate native production replay 18 per environment (36 total) using existing PH08.3 consumer and adapter translating measured residual input to actual registry/evaluator, preserving bounded-freefall provenance, same numeric checks and uncertainty reason compatibility. Native replay is fixture-local measured-residual adapter, not new general attribution. New leaves game/tests/qualification/ph08ProductionLoadAdapter.ts, game/tests/qualification/ph08ProductionLoad.mjs, engine/tests/qualification/ph08ProductionLoad.mjs. Adapter accepts unknown legacy input, returns actual production success or explicit legacy compatibility rejection; no fabricated successful result or silent topology repair. Direct matrix bypasses compatibility adapter. Runner strictly compiles actual production and typed adapter/consumer, public Engine seam only in native consumer, Vite Node/Chromium, loopback only, private compiler check, exact ordered flags, no cleanup failures. Freeze exact runner/commands and hosted branch before execution. Separate fresh full regression PH08.5 includes root typechecks, actual architecture, lint/format/check/e2e/build/artifact and prior native/graph gates, no skipping failures. Native T1/T3 and motor attribution remain BLOCKED; no Damage/P7/P8/P11 or general Q03 closure.
