# SS01 — Scoped state fixture preparation (draft)

**Disposition: preparatory analysis only; SS01 BLOCKED, Q09 NOT_RUN.** Stage 11 / IT07 / M02. Baseline `86b15242199ac0449ed605e9e72b3d3aad590a19`. Owners Game State/Definitions; later Game Projection, Match/Verification consume. Exact draft leaf: this document only, isolated branch, one writer, no runtime, public contract, historical fixture, CI or main changes. [8.15](../../../stages/08-roadmap/15-state-sync-and-performance-feasibility-plan.md), [8.29](../../../stages/08-roadmap/29-complete-roadmap-and-milestone-register.md), [Participant State](../../../game/sections/participant-state.md), [DC12](dc12-residual-gate-and-owner-handoff.md). Root/Game AGENTS and canonical game-architecture skill read. Q03 and Q05 are actual required evidence predecessors to SS01 in 8.29, although the internal SS package table lists no SS predecessor. This draft is not an execution lease or a waiver.

## Existing evidence and concrete gap

- Existing [DC05 fixture](../../../../game/tests/qualification/dc05ScopedStateFixture.mjs), blob ecfcd043abb93aeb82bb9b546ab3dde174af0cb6: literal independent A/B DTOs, synthetic owner callbacks, known zero/false, unavailable, omitted fields and closure. Preserve historical fixture exactly.
- [Projector](../../../../game/src/state/scoped/prepareScopedProjection.ts), blob f5b47a244912da590ff28f3f0f2ee664bae9214f: copied coherent candidate document only; no actual P11 publication. [Private types](../../../../game/src/state/scoped/scopedState.types.ts) explicitly not public or wire schema. Public [Game](../../../../game/src/index.ts) blob 21eeff2be88f3c03d9225e0976488f8c668f20db exports headless qualification only, no public scoped read/apply or actual live owner.
- [Part resolver](../../../../game/src/definitions/parts/resolvePartDefinition.ts), blob 9cbf877f961c1347c208d7019e8b774c22d48444: axial mount offsets ±length/2, nominal cuboid mass from volume and density. DC05 centers x=0,2,4, lengths 2,3,1 produce signed axial residuals -0.5m and 0m for edges31/32. The overlap is legitimate for a structure-of-data fixture, not evidence of physical construction. Do not edit DC05 to hide this distinction.

## Proposed exact authored minimal geometry (not actual physics)

Reuse the same qualification definitions, material density1000 kg/m³, identity XYZW rotation, y=z=0, explicit enumerated beam length and rigid axial mounts. Distinct SS fixture; not a new game catalog or gameplay balance decision.

| Part | Definition/revision | Dimensions L×W×H m | Center x m | Nominal mass kg | World minusX / plusX m |
| --- | --- | --- | ---: | ---: | --- |
| 11 | qualification:part/beam@2 | 2×0.5×0.5 | 0 | 500 | -1 / 1 |
| 12 | qualification:part/beam@2 | 3×0.5×0.5 | 2.5 | 750 | 1 / 4 |
| 21 | qualification:part/block@1 | 1×1×1 | 4.5 | 1000 | 4 / 5 |

Edge31: 11.plusX→12.minusX; edge32: 12.plusX→21.minusX. Both endpoints coincide in authored coordinates, no longitudinal interior overlap. Total nominal mass2250kg; mass-weighted center x=17/6 m (~2.8333333333). Actual inertial frames, assembly admission, collider contacts, mass properties, rigid group identity, dynamic behavior and construction policy remain unqualified. Center arithmetic is not a native physics oracle.

## Recipient facts and independent expectations

Use participant1 A, participant2 B and identical coherent boundary (candidate tick7; live P11 owner remains future requirement). Explicit scope grants must be authored separately from production projection; the following is a test policy hypothesis, not a normative permission rule.

| Phase | A part IDs / edge IDs | B part IDs / edge IDs | Additional literal expectations |
| --- | --- | --- | --- |
| Baseline | 11,12 / 31 | 11,21 / none | A11 energy known 0/100J, logic known false. B11 energy omitted, logic unavailable. Every other optional group omitted. |
| A revocation | 11 / none | 11,21 / none | A11 optional groups omitted. B unchanged except explicitly advanced coherent tick if applicable. No A tombstone or hidden edge. |
| A restoration | 11,12 / 31 | 11,21 / none | A11 known facts restored by authorized fresh owner evidence only. No cached input replay. |
| B definition permission denied (21) | 11,12 / 31 | 11 / none | B21 entirely omitted, including geometry and incident edge. No fabricated zero, destruction or refund. |
| Whole-document denial | reject notPermitted for denied recipient | independently authorized recipient unaffected | No owner header/catalog read before permission, no scoped publication. |

The expected record fields are exact existing DC05 internal candidate leaves, with only the new authored centers above. Compare literal IDs, record/field keys, values and closure. Independently assert no references to omitted endpoint IDs, no global allocator/custody or native data, deeply copied/frozen data, no getter invocation, no input-triggered owner facts. Use separate fixture source and literal oracle, never derive expected output by invoking projector. Revocation is knowledge withdrawal, not canonical removal. Keep full vs Limited vs Blueprint and wire identity distinct; no proposed public API or protocol IDs.

## Actual arithmetic-only check

Executed in conversation JavaScript runtime against explicit coordinates above; literal expected residuals: old edge31 -0.5, old edge32 0, draft edge31 0, draft edge32 0, +0.125m displacement positive gap, -0.125m displacement overlap. 6/6 PASS. Formula: `b.x - b.length/2 - (a.x + a.length/2)`. No native library, Game, build or actual repo test executed. Exact binary fractions used in these controls; no new native tolerance selected. These are preparation results, not SS01 acceptance.

## Entry and next action

Actual readiness still requires Q03/Q05, exact owner/consumer review and authoritative coherent Full owner facts with qualified construction admission and supported leaves. Freeze fixture/version/config, commands and literal per-recipient documents; distinguish expected denial from integrity fault; retain existing 60-gate regression denominator and source-specific SS-A01–05. SS02 actual P11 capture and immutable/revocation proof cannot be established by the private DC05 projection. No SS03 codec/SS04 Limited runtime, Q09 or Q04 closure. PH04.C3 and independent B01 review remain open; do not infer solver admission or skip safety gates. Stop speculative implementation until actual predecessor evidence changes.
