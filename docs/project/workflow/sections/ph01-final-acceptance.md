# PH01.4 — Final acceptance and integration conditions

**Decision:** engineering acceptance PASS for PH01 bounded native-world qualification on the isolated branch. Integration into main remains pending guarded verification. Stage11 / IT03 / M02 / WP-PHYS-NATIVE-WORLDS. Qualified source `3324d0e47d38c81b8af9a0be8a4f3c3952e97b22`; baseline `9cf22e3f272601ce7fe171282119a47bcbfb95f8`. No separate human owner sign-off claimed. Q02, Q03 and M02 remain open.

## Evidence chain

- [Artifact provenance and initial negative declaration result](ph01-artifact-evidence.md)
- [Boundary compatibility](ph01-boundary-compatibility-evidence.md)
- [F10 lock admission](ph01-f10-lock-evidence.md)
- [Private compiler integration](ph01-f10-compiler-integration-evidence.md)
- [World lifetime and controlled failures](ph01-world-lifetime-evidence.md)
- [Joint and trusted snapshot](ph01-joint-snapshot-evidence.md)
- [Handle observation](ph01-handle-reuse-evidence.md)
- [Final public qualification](ph01-public-physics-evidence.md)

Actual final hosted [run 48006337222](https://github.com/djakuzi/build-and-break/actions/runs/48006337222), job 147273352746, 23/23 command groups exit0. Node24.23.0/npm11.21.3/TS6.0.3, Ubuntu24.04 hosted, Chromium159.0.8154.6. Prior failures remain recorded. Rapier0.21.0 exact locked artifact, native WASM SHA256 17cfa80eebd8de0291b948496dbffba724b98b489687f8272ca236a7bbf1dd4b; lock SHA256 efa09cbb876ddc97635712cc82ec48b9a22ee3b2ba58f64b04e8436a0516485d. Registry metadata not independently attested.

| Assertion | Disposition | Scope |
| --- | --- | --- |
| PHY-A01 | PASS | Real Node/Chromium initialization, concurrent preparation, independent worlds, dispose/survivor, ownership counts, neutral public boundary |
| PHY-A02 | PASS | Foreign/forged/wrong-kind/stale tokens, removal cascades, restore fresh identity, observed native handle recycling and unaffected worlds |
| FT-A18 | PASS | Rapier slice only: actual WASM init/step, controlled failure orchestration and disposal; not general native failure recovery |
| Q02 | OPEN | PH02–04 still required |
| Q03 / M02 | OPEN | No structural or broader milestone acceptance |

## C2 decision mapping

CHG-PH01-PRIVATE-RAPIER-01 C2 engineering accepted for the exact qualified candidate; effective on main only after guarded integration. Maps ARCH-MD02/16–18/20 and ARCH-PHY01–05/23–26 to a single typed private Rapier adapter compiler and deterministic generated projection. Ordinary Engine/Game ES2022/types:[]/strict/skipLibCheck:false retained. Two exact projection consumers: qualification-only internal leaf and neutral public world composition leaf. No generated SDK types or native handles in public declarations, no new owner DAG edge. Generated outputs verified byte-for-byte; 23 integrated negative controls passed. No blanket platform permission or other SDK admission. Historical source and failed compatibility experiments preserved. See [C2 packet](ph01-f10-compiler-integration.md) and [public contract packet](ph01-public-physics-plan.md).

## Boundaries and integration

Only explicit ph01-x-axis-v1, zero gravity, 1/60s, fixed/dynamic, ball, fixed joint and trusted in-memory snapshot association. No general 3D descriptors, mass/inertia, query/contact, motors, structural loads, general checkpoint, memory leak or cross-device determinism guarantee. Controlled failure injection is not evidence of arbitrary upstream WASM failure; constructor-internal failure and general allocator behavior unproven. Original risk families remain open for broader scope.

Exact documentary handoff leaves: this report, README.md, docs/engine/index.md, docs/engine/sections/physics.md, docs/engine/sections/verification.md, docs/project/workflow/index.md, docs/project/architecture/sections/module-boundaries.md, ph01-native-worlds-plan.md and ph01-public-physics-plan.md. Earlier public evidence commit retained. No source, test, config, manifest, lock or workflow change after qualified source. Before integration read back documents, verify relative links, compare exact qualified source to candidate, main ancestry and guarded non-force ref update. No release or permanent CI. Next eligible PH02 only after integration.
