# PH02.4 — Native spatial query evidence (open)

FAIL: zero-step World query path, not PHY-A05 acceptance. Candidate 88f779d71baa04532fdc49974c0d0cb1dc3baf18; workflow 16252293edc8dd8008afa12565792b4b16f5c299; [CI 48011111040](https://github.com/djakuzi/build-and-break/actions/runs/48011111040), job147289023377. 25/26 gates exit0; spatial-query exit1; format and all prior regression gates pass.

Node and Chromium159.0.8154.6 both return null ray and empty overlap at x=-2,2,6 before and after World.propagateModifiedBodyPositionsToColliders(), zero simulation steps. First assertion A ray fails (expected label A, TOI4.5). No later mutation/mask assertions executed. updateSceneQueries absent at runtime and not found in scanned declarations. Cleanup remaining0, errors empty; browser errors/external requests empty. World.castRay and intersectionsWithShape declared, backed by broad-phase query APIs. Do not infer universal SDK behavior from this fixture.

## Follow-up bounded alternative

Retain original failed probe and exact run. Investigate direct collider ray and shape intersection calls against current collider poses, explicitly enumerated current fixture registry, manual bilateral membership/filter masks and sensor predicate. No broad-phase performance claim; deterministic tie policy required before production. Observe actual installed declarations and behavior. No hidden step; no raw WASM workaround; no dependency changes. Distinguish native world-query failure from alternative algorithm qualification. Original acceptance criterion may require contract amendment if alternative passes, not silent substitution. Main unchanged.
