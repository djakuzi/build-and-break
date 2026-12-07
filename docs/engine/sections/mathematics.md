# Mathematics and geometry

**Status:** Stage 10 consolidation of reviewed design. Historical decisions remain normative until explicitly mapped supersession; named APIs and files below are design candidates unless identified as actual. Runtime not implemented or qualified.

**Owner:** Engine Math (ARCH-MATH01–20). gl-matrix@3.4.4 selected design pin, private to Math, absent from actual manifest. No renderer or other Engine sibling dependency. Use semantic functions and structural values; no global vector class, mutable numeric settings or universal wrappers.

## Frames and units (ARCH-MATH03–05,07–10)

| Concept | Design contract |
| --- | --- |
| Basis | Right-handed X×Y=Z, +Y up, horizontal XZ; local gravity may differ |
| Model orientation | +Z forward, -X model right when facing +Z with +Y up |
| Camera | Local -Z forward, +X right; Presentation only |
| Units | One world unit = 1 m; SI (m, kg, s, rad, m/s, m/s², rad/s, N, N·s, N·m, kg·m², J, W, kg/m³) |
| Rotation | Unit quaternion XYZW, identity (0,0,0,1), active local rotation |
| Matrices | Column-major tuples, column vectors; translation indices 12,13,14 in mat4 |
| Rigid transform | Local-to-parent translation and rotation; no scale/shear/reflection |

Candidate iVector2 {x,y}, iVector3 {x,y,z}, iQuaternion {x,y,z,w}, iRigidTransform {position,rotation}, tMatrix3/tMatrix4 fixed tuples, iAabb3 {min,max}, iRay3 {origin,direction}. Read/retained values readonly-by-contract; writable outputs distinct. Semantic parameter names identify units and frames, not generic brands on every number. Domain axes for ports/joints/grids explicit in Game definitions.

Compose qAC=qAB⊗qBC (Hamilton), M_AC=M_AB·M_BC, rigid (R_A R_B,t_A+R_A t_B); inverse (R⁻¹,−R⁻¹t). Points translate, directions do not. q and -q represent the same orientation; use absolute normalized dot or angular distance. Axis-angle radians, valid normalized axis; no implicit Euler convention. Singular inversion and degenerate normalization reject; no invented fallback direction. TRS=T·R·S only where relevant outside rigid physics.

## Numeric and geometry contracts (ARCH-MATH06,11–15,17–19)

Canonical finite JS number (binary64); glMatrix output storage precision must be verified, no assumed default create() precision or global ARRAY_TYPE mutation. Private SDK conversion, explicit representable range and tolerances by quantity. Absolute/relative comparison reference |a−b| ≤ max(absTol,relTol·max(|a|,|b|)); nonnegative finite tolerances and bounded/overflow-safe inputs. No universal EPSILON or final gameplay tolerance. Guard nonfinite, zero/near-zero quaternion, overflow and ill-conditioned inverses before mutation. Distinguish invalid inputs and expected geometric absence; prefer validate-before-write.

AABB min≤max with explicit touching semantics; unit ray direction for distance, parallel slab/inside behavior as applicable. Positive physical shape dimensions are Physics policy. Grid rounding nearest ties away from zero remains candidate, finite positive step and safe integer index; Game owns snap increment, socket compatibility and clearance. Local point = inverse(worldFromGrid)·worldPoint. Use explicit frames in socket alignment, no gameplay graph in Math.

Mass-property references: weighted COM with positive finite total mass; tensor rotation R I Rᵀ; parallel-axis I+m[(d·d)I₃−ddᵀ]; point velocity v+ω×r. Use common frame and physically admissible symmetric tensor. Actual mass/inertia authority and merge/split decisions belong to Physics/Game, not Math. Optional neutral lerp/slerp only when needed: t in [0,1], shortest quaternion path, stable near-parallel normalization; Presentation owns interpolation buffers and discontinuities.

## Ownership and evidence (ARCH-MATH01–02,16,20)

Independent value-returning output by default. Explicit writable out/scratch only with measured need and alias/lifetime contract; no shared mutable scratch or retained alias. Layouts are not final checkpoint/Blueprint JSON schema; Game owns versions. No cross-platform bitwise guarantee; compare physical values with justified tolerances. Candidate thresholds in 6.6 §9 are test-only, not snap/contact policy.

Verify analytical vector/quaternion/frame/matrix cases, degenerate/finite ranges, q/-q, signed grid ties, alias safety, tensor/COM and independent scalar reference; actual glMatrix types/precision and native adapter conversion before production. PHY-A03/04/13/14 tie mathematical references to actual native observations.

## Source trace

- [6.6 ARCH-MATH01–20, risk register and test candidates](../../stages/06-architecture/06-mathematics-and-geometry.md)
- [5.8 TS-MA decisions](../../stages/05-tech-stack/08-mathematics.md)
- [5.22 selected math pin](../../stages/05-tech-stack/22-tech-stack-review.md)
- [8.11 native analytical comparisons](../../stages/08-roadmap/11-physics-and-structural-feasibility-plan.md)
- [Engine boundary](engine-flow.md)
- [Verification](verification.md)
