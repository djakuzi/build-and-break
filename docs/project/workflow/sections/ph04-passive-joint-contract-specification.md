# PH04.7P.3 — Passive joint contract specification

**Status:** DESIGN REVIEW COMPLETE / PROPOSED CONTRACT / PUBLIC IMPLEMENTATION BLOCKED. Exact baseline 839ab3d71e64faab38ba282c6d5e693c8aac50b4; main ce7abafdd575cbbaa64195dcd4cad5d7b46fcab0. Stage11 IT03/M02/Q02, Engine Physics / Project Architecture / Game Machines consumer. [PH04 work](ph04-constraints-motors-work-plan.md), [native lifetime PASS](ph04-passive-joint-lifetime-plan.md), [consumer inventory PASS](ph04-passive-joint-consumer-inventory.md), [candidate readiness](ph04-passive-joint-readiness.md), [ARCH-PHY05/11/19](../../../stages/06-architecture/08-physics-architecture.md), [ARCH-MACH03/04](../../../stages/06-architecture/18-machines-and-mechanical-systems.md), [PHY-A09–11](../../../stages/08-roadmap/11-physics-and-structural-feasibility-plan.md), [change control](../rules/changeRule.md). Exact write leaf this document only. Remote-only. Proposal refines the earlier candidate, not an approved normative supersession or permission to edit the seam. No production, generated output, lock, CI or main changes.

## 1. Scope and alternatives

Select independent ph04-passive-joint-v1 with separate registry and a new factory, reusing neutral Geometry vector/quaternion/pose types only. Reject extending PH03 (its zero-joint invariant and event semantics are already qualified), extending PH01 (x-axis and snapshot contract), generic joint/motor wrappers and public SDK handle access. Keep PH01–03 byte-for-byte unchanged where possible; preserve their profile literal unions. This is a technical qualification leaf, not Game Construction/Mechanics production, not a feature reduction. Fixed/dynamic, supported/free, initial rest or bounded authored initial rates, passive revolute/prismatic, contacts disabled on the joined pair, frozen limits only. No variable effort operation, active motors, energy, gravity change, contact observations, arbitrary shape, queries, snapshot, post-step topology edits, or generalized loop/collision claim.

## 2. Exact proposed neutral types and signatures

Append these ten exported types to world.types.ts, not imports or aliases to native/generated types. Reuse existing iGeometryVector/iGeometryQuaternion/iGeometryPose. Return objects and arrays are deeply frozen copies except references, which are the original frozen identity tokens. A null collider means fixed body without collider, never a failed allocation. Readback is a copied observation, not a setter.

```ts
export interface iPassiveJointConfig {
  readonly substeps: 1 | 2 | 4;
}
export interface iPassiveBodyRef { readonly kind: 'passive-body'; }
export interface iPassiveColliderRef { readonly kind: 'passive-collider'; }
export interface iPassiveJointRef { readonly kind: 'passive-joint'; }
export interface iPassiveBodyDescriptor {
  readonly kind: 'fixed' | 'dynamic';
  readonly pose: iGeometryPose;
  readonly linearVelocityMetersPerSecond: iGeometryVector;
  readonly angularVelocityRadiansPerSecond: iGeometryVector;
}
export type iPassiveJointDescriptor = {
  readonly bodyA: iPassiveBodyRef;
  readonly bodyB: iPassiveBodyRef;
  readonly bodyFromJointA: iGeometryPose;
  readonly bodyFromJointB: iGeometryPose;
  readonly contactsEnabled: false;
} & (
  | { readonly kind: 'revolute'; readonly limits: {
      readonly minRadians: -0.2; readonly maxRadians: 0.3;
    } }
  | { readonly kind: 'prismatic'; readonly limits: {
      readonly minMeters: -0.2; readonly maxMeters: 0.3;
    } }
);
export interface iPassiveBodyState {
  readonly kind: 'fixed' | 'dynamic';
  readonly pose: iGeometryPose;
  readonly linearVelocityMetersPerSecond: iGeometryVector;
  readonly angularVelocityRadiansPerSecond: iGeometryVector;
}
export interface iPassiveJointState {
  readonly descriptor: iPassiveJointDescriptor;
  readonly worldFromJointA: iGeometryPose;
  readonly worldFromJointB: iGeometryPose;
  readonly relativeRotationAFromB: iGeometryQuaternion;
  readonly axialSeparationMeters: number;
  readonly transverseSeparationMeters: number;
  readonly axisChordError: number;
  readonly relativeAngularRateRadiansPerSecond: number;
  readonly relativeAnchorRateMetersPerSecond: number;
}
export interface iPassiveStepObservation {
  readonly stepIndex: number;
  readonly dtSeconds: number;
}
export interface iPhysicsPassiveJointWorld {
  status(): 'ready' | 'faulted' | 'disposed';
  config(): iPassiveJointConfig;
  counts(): { readonly bodies: number; readonly colliders: number; readonly joints: number };
  createBody(descriptor: iPassiveBodyDescriptor): {
    readonly body: iPassiveBodyRef;
    readonly collider: iPassiveColliderRef | null;
  };
  readBodyState(body: iPassiveBodyRef): iPassiveBodyState;
  createJoint(descriptor: iPassiveJointDescriptor): iPassiveJointRef;
  readJointState(joint: iPassiveJointRef): iPassiveJointState;
  removeJoint(joint: iPassiveJointRef): void;
  removeBody(body: iPassiveBodyRef): void;
  step(): iPassiveStepObservation;
  dispose(): void;
}
export function createPhysicsPassiveJointWorld(
  profile: 'ph04-passive-joint-v1',
  config: iPassiveJointConfig,
): iPhysicsPassiveJointWorld;
```

The function declaration is illustrative of the exact factory signature, implemented in createPhysicsWorld.ts (not world.types.ts). Private factory createOwnedPassiveJointWorld(config: iPassiveJointConfig): iPhysicsPassiveJointWorld. Append corresponding neutral private structural declarations in rapier.adapter.ts, never import authored contract from private compiler root. Compiler emits both projections; compare actual declarations and public ES-only compile. No new profile union, global world, native types, hidden raw handle, overloaded legacy factory, or deep alias. Exact public seam policy grows from6 to7 Physics functions and34 to44 types; generated value import grows6 to7, authored type import8 to10 (config and return), one new annotated return, corresponding exact named reexports. No other private boundary rule or Math deny-list change.

## 3. Admission, numerical representation and observations

Config accepts only N=1/2/4, copy and freeze. Explicit immutable zero base gravity, native dt=1/(60*N), solver4, maxCCD substeps1, dynamic sleep disabled, damping/friction/restitution0, centered single cuboid half extents(.5,.5,.5), density2, expected mass2kg and COM at origin. Fixed body no collider, fixed initial rates exactly zero. Dynamic initial linear/angular norm <=.2 in respective SI units (component check and squared norm); no subsequent effect API. Position components and local anchors in [-10,10]m, local anchor norm<=5m. Quaternion finite components within +/-1.000001, norm in [.999999,1.000001]; canonicalize accepted near-unit quaternions by division by norm (explicit representation decision, not correction of invalid pose). Reject out-of-range before any native mutation. Copy plain data field values once and validate shape, finite numbers, enum and required literal flags; no accessor/proxy behavior guarantee (not a hostile executable-object sandbox). Do not use coercion. No input references retained. No user-authored material, collider, motor or shape options silently ignored. Capacity32 bodies/32 colliders/32 joints; reserve counts including dynamic body/collider together before first native create. No unbounded tombstones; stale identity fails map lookup even if handle reuse. No fixed-fixed, same-body, foreign-profile/world, stale/forged reference; reject duplicate unordered endpoint pair in this bounded leaf (regardless of order/kind), without asserting general physical cycles forbidden. Joint limits mandatory exact literal [-.2,.3] in kind-specific units; contacts false only. No unlimited-joint variant in this leaf, because lifetime fixture used bounded limits. Require authored and actual copied current body poses to reconstruct compatible initial world joint frames: anchor gap<=1e-5m; shortest quaternion chord <=.00049 (conservative sufficient condition for angle<.001rad, including q/-q). Validate before native call. No snapping bodies or reorienting invalid joint. Native setters copy local frames, limits and contact state, then verify actual anchors, type, ordered endpoints, limit flags, contacts and relative world agreement prior to publication. Native f32 conversion may alter frames; post-create discrepancy faults rather than reject after mutation. No general contact admission guarantee from this profile.

Technical observation math: compose worldFromBody with bodyFromJoint using finite quaternion multiply, conjugate, normalized accepted readback, vector rotation and addition. Use previously established geometryRotate/simulationNorm-style arithmetic, explicit operations and exponent .5; no Math, lookup table, approximate atan2, compiler exception or arbitrary native coordinate method. Let pA,pB be world anchors; QA,QB frame rotations, eA/eB rotated +X axes, d=pB-pA. relativeRotationAFromB=conj(QA)*QB (normalize within readback norm tolerance, sign not canonical temporal continuity); axialSeparationMeters=dot(d,eA), transverseSeparationMeters=norm(d-eA*axial), axisChordError=norm(eB-eA) (dimensionless, NOT rad). Relative angular rate=dot(wB-wA,eA), relative anchor rate=dot((vB+wB cross (pB-COMB))-(vA+wA cross (pA-COMA)),eA); actual COM readback, not assume world origin. For rotating prismatic axis, projected point-rate is not general d/dt of projected separation; consumer must account for axis motion if needed. No claim of actual work or total variation. Consumer derives rotary signed wrapped coordinate 2 atan2(relativeRotation.x,relativeRotation.w) wrapped to [-pi,pi] only when near permitted twist, independently checks full orientation/axis residual and quaternion sign equivalence. This revises the earlier candidate scalar angle output: Engine returns actual technical quaternion rather than unsupported trigonometric operation inside private compiler. Game owns semantic radian coordinate, continuous unwrapping if needed and power accounting; not implemented here. No loss of normative ARCH-MACH03 requirement. Check finite bounded readbacks (pose component magnitude<=100, rate component magnitude<=100, quaternion norm [.999999,1.000001], native body mass within .00021kg, local COM<=1e-6m), copied actual states/frames and registry consistency. Envelope failures after native mutation terminal; no clamp/silent normalization beyond accepted quaternion tolerance.

## 4. Lifecycle, identity and failure

Single native World per profile, no EventQueue acquisition (no event contract). Runtime prepare shared existing path; unsupported profile/config rejected before allocation. World creation and validation failure release acquired World exactly once; no returned reference. Local maps body/collider/joint plus reverse handle maps, endpoint/parent association checks and native counts/validity/enumeration including multibody zero. No SDK wrappers, raw handle, native object references or mutable map exposed. createBody/createJoint/removeJoint/removeBody allowed until first successful step; topology permanently sealed at first published step. All normal operations require ready; read/config/counts allowed in ready even after seal, no topology edit after seal. Check safe next step ordinal before native step; step advances exactly one native step, actual readback dt validated abs1e-8, no implicit step at create/remove/read. Validate all registry and state after mutation before return; step ordinal increments only on successful coherent publication. No logical tick, external scheduler or physics event batch implied.

Expected invalid descriptor/reference/capacity/phase throws stable neutral error before native mutation; world remains ready, counts/pose/rates/step ordinal unchanged. Invalid error categories (proposed exact strings): Unsupported passive physics profile; Invalid passive config; Invalid passive body descriptor; Invalid passive joint descriptor; Invalid passive body reference; Invalid passive joint reference; Passive topology closed; Passive capacity reached; Passive step index exhausted. World not ready uses Passive world not ready. Unexpected native/registry/observation failure (including partial body/collider creation, partial joint frame setters or removal, post-step verification) faults world, throws Passive world integrity fault, no returned token/batch, no retry or fake rollback. Dispose ready/faulted once: set disposed before freeing, clear maps in finally, throw Passive world disposal failed on actual cleanup error, repeat dispose no-op. status and dispose only after fault/disposal; retained frozen outputs remain readable snapshots but confer no live authority. Native world acquisition error Passive world acquisition failed, cleanup failure Passive world acquisition and cleanup failed. No native error text exposed.

## 5. Frozen candidate test plan (must be reviewed before source mutation)

New game/tests/qualification/ph04PublicPassiveJointsConsumer.ts uses @engine only, new engine/tests/qualification/ph04PublicPassiveJoints.mjs executes positive ES-only compilation, negative scratch compilation, Node/Chromium runtime and separate injected Node orchestration. Native controls use actual SDK only in separate qualification runner, no mock motion. Use actual pinned dependency/artifact/Node/browser evidence. Proposed matrix: N1/2/4 x two kinds x supported/free x sign+/- =24 motion worlds, AB chain and BC with independent body rotations/anchors as PH04.7P.1, D independent, explicitly remove AB, recreate, remove B/cascade, recreate B and both joints, initial B axial rate sign*.2 authored at initial creation and reconstruction; others zero. Use actual initial body rate inputs (no later setter). 30 logical ticks, N explicit steps/tick, 1680 native steps per environment in main matrix. Separate single-joint controls, both signs, reversed axis and swapped endpoints, quaternion q/-q compatibility, limits 120 ticks with bounded initial axial rate and supported fixed endpoint; freeze exact motion and settling oracle in execution packet (do not assume free inertia fixture settles without damping). Main matrix independent expected signed motion sign*AB>.02, sign*BC<-.02, actual coordinate near sign*.1 with abs .01 linear/.02 rotary diagnostic; peak anchor/transverse<=.01m, axis mismatch<=.02rad, prismatic full-frame<=.02rad, limit violation<=.01m/.02rad. Verify actual world frame reconstruction against independent quaternion reference using body state and retained descriptor, axial/point rates with cross products, signed wrapped rotary coordinate, D unaffected, fixed A unchanged, exact counts/step ordinal/dt, no native public handles and frozen retained reads. Compare public observations to independent math, not their own fields. No claim these are new actual results.

Independent admission worlds: wrong profile/config, wrong body kind/pose/vector/norm, nonfinite/range, fixed rate, foreign/stale/forged/cross-profile/same-body/fixed-fixed, reversed duplicate endpoints, wrong local frames/limits/contact flag, capacity exact32 and33rd denied, post-first-step topology, dispose idempotence and independent second world. Joint capacity control can use nonduplicated valid pairs over admitted bodies, without stepping unsupported large graph. For every expected reject compare complete retained public states/counts/next published ordinal and injected call counters proving no native mutator called; no actual native same-body/foreign call. Check pre-step valid operations after rejection. Negative TS diagnostics exact wrong ref/profile and hidden private import/deep alias, public declaration surface contains no SDK types. Fault controls via exact anchors in scratch projection: before World acquisition, after World acquisition, after body allocation, after collider allocation, after native joint creation, after first frame setter, after native joint removal, after native body removal, after native step, after successful native free; separate world survives; acquired/released counts exact, no publication or retry after partial mutation. Record exact denominator and anchor revisions in implementation test packet before execution; do not mark planned tests PASS. Full original32 gates plus new public qualification and prior frame/lifetime regression, actual Game barrel/headless regression, architecture/ES-only declaration checks, generated bytes, build/artifact/e2e. No gate suppression or scope expansion.

## 6. Readiness disposition

Ten implementation/test leaves as [actual inventory](ph04-passive-joint-consumer-inventory.md); separately reviewed exact lease, owner decision and test denominator required before execution. Design is now concrete, but material public contract extension and change-control approval are not established by this document. Prior user delegation permits normal technical choices, not self-approval of reviewed contract policy. PH04.7P.3 specification complete, implementation NOT_RUN/BLOCKED. No new native evidence, no risk closure. PHY-A09 bounded native only, PHY-A10/11 PARTIAL/BLOCKED, Q02/Q03/M02 OPEN; powered/CCD scope held. Next PH04.7P.4 review exact proposed contract against owner obligations and prepare decision record/acceptance packet, or proceed on independent eligible qualification if review unavailable. No integration or release.
