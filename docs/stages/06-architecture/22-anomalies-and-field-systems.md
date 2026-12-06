# 6.22 — Anomalies & Field Systems

**Проект:** Rivet Paradox.
**Блок:** Gameplay Systems Architecture, 8/10.
**Дата:** 2026-12-07.
**Статус:** проектирование, не реализация. Local gravity and compound sampling candidates; real solver feasibility open.
**План:** [Architecture Plan](00-architecture-plan.md).
**Основания:** [Anomalies GDD](../02-game-design/12-anomalies.md), [Environment GDD](../02-game-design/13-environment.md), [MVP](../02-game-design/17-mvp.md), [Math](06-mathematics-and-geometry.md), [Physics](08-physics-architecture.md), [World](11-game-world-and-entities.md), [Definitions](12-game-definitions-and-catalog.md), [Systems](14-game-systems-and-execution.md), [Character](15-character-and-world-interaction.md), [Structural Graph](17-structural-graph-and-assemblies.md), [Machines](18-machines-and-mechanical-systems.md), [Energy](19-energy-architecture.md), [Automation](20-signals-and-automation.md), [Damage](21-combat-damage-and-destruction.md).
**Reference:** [Blind feature/engine-math at 3e3d64f](https://github.com/djakuzi/blind/tree/3e3d64f432d3e6e10d171dac9931103df0db9dd5), read-only.

## 1. Scope and evidence

GD-A01–14 approve controlled anomalies, hybrid sources, extensible families, spatial/object/global fields, gravity/inertia modifiers, spatial and temporal effects, material/device capabilities, explicit combination, constraints, conditional stability and diagnostics. Concrete formulas and catalog in GDD are proposals. GD-MVP13 explicitly limits MVP to one basic local gravity field, postpones spatial and temporal anomalies. GD-ENV09 permits global/local/object gravity conditions. ARCH-PHY20 reserves effective acceleration and compound force/torque for this step; ARCH-CHAR06 reserves local up and zero-g handling. Blind [game-flow](https://github.com/djakuzi/blind/blob/3e3d64f432d3e6e10d171dac9931103df0db9dd5/docs/game/sections/game-flow.md) confirms source-agnostic Game rules, technical Engine, no UI/network dependency; no implemented RP anomaly/field runtime established. Adopt boundaries, not invented reference code.

Alternatives: replace physics laws globally, set native gravity independently per device, generic programmable modifiers, or typed semantic fields evaluated by Game with technical effect aggregation. Selected last. MVP candidate one environmental local gravity field first; powered device and material sources conditional on catalog and feasibility, not additional mandatory categories.

## 2. Invariants

Base vs effective properties distinct, no permanent definition mutation. Gravity response separate from inertia and resources. One logical time and one technical force aggregation owner. No native gravity counted twice. Compound effects attributed to actual mass contributions, not collider count. Explicit bounded combination per quantity; no recursive live eligibility feedback. Energy exchanges and exceptional anomaly inputs explicit, ordinary conversion cannot create free energy by hidden multiplier. Scope-safe observations, no hidden source assumptions, no network/renderer dependency.

## 3. Decision register

| ID | Direction |
| --- | --- |
| ARCH-ANOM01 | Ownership & scope |
| ARCH-ANOM02 | Base vs effective properties |
| ARCH-ANOM03 | Source identity and lifecycle |
| ARCH-ANOM04 | Field region and frames |
| ARCH-ANOM05 | Intensity and falloff |
| ARCH-ANOM06 | Field sampling and spatial search |
| ARCH-ANOM07 | MVP gravity combination |
| ARCH-ANOM08 | Gravity response contract |
| ARCH-ANOM09 | Compound mass sampling |
| ARCH-ANOM10 | Moving fields and substep schedule |
| ARCH-ANOM11 | Force integration and wake |
| ARCH-ANOM12 | Character and attachment |
| ARCH-ANOM13 | Energy demand and anomaly work |
| ARCH-ANOM14 | Work evidence and accounting |
| ARCH-ANOM15 | Inertia modifier extension |
| ARCH-ANOM16 | Spatial effects extension |
| ARCH-ANOM17 | Temporal effects extension |
| ARCH-ANOM18 | Anomalous materials and device configuration |
| ARCH-ANOM19 | Stability, overlap and protection |
| ARCH-ANOM20 | Damage, structural load and lifecycle |
| ARCH-ANOM21 | State and diagnostics |
| ARCH-ANOM22 | Tick and file layout |
| ARCH-ANOM23 | Verification and feasibility |

### 6.22.1. Ownership & scope (ARCH-ANOM01)

Alternatives: Anomaly solver in Engine; global mutable physics laws; arbitrary script.

**Принято:** Anomalies owns semantic effect descriptors, active source state, spatial membership/field evaluation and modifier combination. Environment owns base world conditions and authored zone placement, Definitions immutable capabilities/materials, World identity/mapping, Physics actual motion, Character locomotion, Energy balances, Damage condition. Game systems coordinate explicit effect requests; no raw SDK or source role. Blind game-flow establishes headless Game rules and Engine technical boundary, not a finished RP field system. GD-MVP13 one local gravity field, other mechanisms conditional.

Основания: GD-A01/02/03/04; GD-ENV09; GD-MVP13; ARCH-GAME20; ARCH-SYS19.

### 6.22.2. Base vs effective properties (ARCH-ANOM02)

Alternatives: Mutate definition while effect active; single universal multiplier.

**Принято:** Keep nominal material/configuration, base environmental conditions, runtime condition and resolved effective values distinct. Compute effective properties from immutable or canonical base inputs plus active typed modifiers each evaluation; do not compound previous effective value on next tick. Gravity response, inertial mass, material quantity, friction, strength and process speed separate quantities. Effective properties are derived not a second editable canonical store. Only supported quantity with owner-approved contract can be modified. Removal recomputes from remaining effects, not inverse operation on previous rounded value.

Основания: GD-A01/05/06/09/11; ARCH-DEF10; ARCH-MATH04/06; ARCH-DMG11.

### 6.22.3. Source identity and lifecycle (ARCH-ANOM03)

Alternatives: Every field is body/entity; source ID equals aggregate body handle.

**Принято:** Sources environment zone, installed device capability, material property, or explicit object-bound effect. Stable typed source identity by environment zone key or entityId+capabilityKey+effectKey; if multiple runtime instances needed use dedicated safe-integer effect ID and checkpointed allocator. Distinguish source, region, activation state and resulting effect. Registry scoped to Game, exact definition revision; source need not own collider or independent entity. Active state enabled/eligible/granted and optional bounded duration/timer; no inferred effect from rendered aura. Stable surviving part identity across rebuild, source eligibility rechecked P2/P8.

Основания: GD-A02/10/12/13; ARCH-WORLD03/12; ARCH-STRUCT07/18; ARCH-DEF07.

### 6.22.4. Field region and frames (ARCH-ANOM04)

Alternatives: Only global zones; use mesh transform; region coordinate equals COM.

**Принято:** Candidate MVP sphere with finite positive radius and world or semantic source-local rigid transform. Source frame resolves through current World part pose and local anchor; no visual mesh or raw body ID. Global, spatial and explicit object-target selectors distinguished. Sphere membership evaluated by distance to center; future box/other shapes only supported descriptors and validated geometry. World base RH Y-up unchanged even when gravity direction changes. Finite coordinates, extent limits, range boundary and units explicit. Object-bound source eligibility separate from spatial membership; no implicit influence on entire machine because source installed there.

Основания: GD-A04/05; ARCH-MATH03/10/11; ARCH-WORLD10/11; ARCH-BUILD03.

### 6.22.5. Intensity and falloff (ARCH-ANOM05)

Alternatives: All effects use inverse square; discontinuity not documented.

**Принято:** MVP candidate uniform or linear radial falloff chosen per authored field profile: w(d)=1 inside radius for uniform, or max(0,1−d/R) for linear; zero outside. Sphere boundary convention d<=R, uniform edge discontinuity explicit; linear reaches zero continuously. Direction is explicit world/source-local vector transformed as direction, not position. Radial inward/outward direction only separate supported profile; center singularity handled explicitly, not normalize zero. Weight dimensionless, intensity unit belongs effect. No final numerical radii, acceleration caps or transition times. Prefer linear candidate for first stability tests; uniform useful analytical fixture.

Основания: GD-A04/05/12; ARCH-MATH06/07/10; GD-MVP13.

### 6.22.6. Field sampling and spatial search (ARCH-ANOM06)

Alternatives: All-pairs forever; body COM is universal target; visual bounds decide.

**Принято:** Baseline bounded source list plus per eligible mass sample/target broadphase; source AABB candidate cull followed by exact supported region sample check. Use simple iteration for small admitted workloads; optional measured world-local spatial index if needed, not mandatory new library or Physics collider for each field. No missing targets at edges from center-only cull: group bounds must conservatively contain sample positions. Stable source/target order where outcome relevant. Complexity worst-case source count times eligible samples; bound authored/live source count, sample count and total evaluation workload, measure W1–W3, no arbitrary wall-time cutoff. Broadphase cache only derived with freshness and revision checks.

Основания: GD-A04/12; GD-ENV15; ARCH-SYS20; ARCH-PHY15; ARCH-STRUCT09.

### 6.22.7. MVP gravity combination (ARCH-ANOM07)

Alternatives: Universal multiply; sum full gravity vectors repeatedly; arbitrary override order.

**Принято:** Select additive acceleration deviations for initial local gravity field: g_eff(x)=g_base+sum(w_i(x)*deltaG_i) over eligible supported sources, with explicit bounded resultant policy per definition/mode. deltaG is acceleration m/s², not full gravity. A field authored to replace base in isolation can use deltaG=g_desired−g_base only under defined base reference semantics; if base changes recompute if authored relative. MVP candidate vector magnitude cap after summation (preserve direction, zero safe), cap and numeric tolerance not chosen. Stable source order for floating sum; finite bounds prevalidation. No per-field cap that conceals unsupported resultant. Overrides/multipliers/exclusive profiles future explicit per-quantity policies; if supported, declare stages, priority/ties and incompatible combination before activation, no generic all-modifier composition. Runtime overlap cannot be rejected after partial physics mutation: resolve by declared bounded policy. No global optimum or exact associativity claim.

Основания: GD-A05/11; GD-ENV09; ARCH-PHY20; ARCH-SYS14; ARCH-MATH06.

### 6.22.8. Gravity response contract (ARCH-ANOM08)

Alternatives: Set gravityScale to vector; add full base gravity twice; treat mass change as gravity change.

**Принято:** Physics World has base g_world and scalar gravityScale s per dynamic body. Game computes desired gravity acceleration per sample in world coordinates including permitted target-specific gravity response. Apply supplemental force only: F_extra=m*(g_eff−s*g_world) for uniform effective acceleration and same actual inertial mass. Normal baseline uses matching g_base/g_world and s=1, no extra when unchanged. Alternative s=0 plus entire desired gravity force only if explicitly one consistent technical policy. Use actual body mass and consistent mass decomposition; no second gravity application in Character or Machines. Fixed/kinematic not force-driven under this contract. No claim exact solver integration or arbitrary direction gravityScale support.

Основания: ARCH-PHY20; ARCH-SYS14; GD-A05; ARCH-STRUCT10/11.

### 6.22.9. Compound mass sampling (ARCH-ANOM09)

Alternatives: Evaluate at group center only; one force per collider regardless of mass.

**Принято:** For dynamic rigid group use mass contributions already defined by Construction and verified against actual solver mass properties, not collider count. Candidate one sample at world COM of each part/explicit payload contribution; each contribution counted exactly once, including seated mass where represented. F_i=m_i*(g_eff(c_i)−s*g_world); sum force and torque about actual group COM C: F=sum F_i, tau=sum((c_i−C)×F_i). Apply aggregate once through P6 force owner; alternatively point forces if verified equivalent, never both. This approximates spatial integration, ignores gradients within individual sample volumes; large parts/steep gradients require measured error and optional bounded additional quadrature samples preserving mass/first moments. Uniform field gives zero net supplemental torque about correct COM. If solver mass properties do not agree with decomposition, gate fails for compound field, not arbitrary normalization. No changing material mass or inertia to simulate gravity.

Основания: ARCH-STRUCT08–13/19; ARCH-MATH13; ARCH-PHY08/20; GD-A04/05.

### 6.22.10. Moving fields and substep schedule (ARCH-ANOM10)

Alternatives: Recompute full Energy/controller graph each substep; use body positions updated during iteration.

**Принято:** P3 sample coherent initial source/target facts and P4 resolve controls/eligibility and bounded demand. P5 grant freezes authorized field parameters/intensity envelope for tick; P6 at each safe pre-substep boundary sample source transforms and target positions from same current physical state, evaluate and aggregate before any step. No source effect observes another body's just-mutated pose mid-pass. Moving source follows semantic anchor; resample geometry only, not regrant energy or new configuration. P7 settle actual supported consumption and work evidence, P8 invalid source/links cleanup, next tick absence. Candidate prior committed signals per ARCH-AUTO05; direct controls only authorized path. Any supported immediate safety inhibit suppresses not creates unbudgeted effects. Bound work for N substeps.

Основания: ARCH-SYS10–17/20; ARCH-ENER13/22; ARCH-AUTO05/15; ARCH-PHY10.

### 6.22.11. Force integration and wake (ARCH-ANOM11)

Alternatives: Reset solver force from field independently; wake every body every tick; sleeping bodies ignore fields.

**Принято:** Return typed per-body supplemental force/torque plus per-contribution evidence to single P6 force aggregation owner. Continuous force replaced each substep once alongside other requests; never multiply one-shot impulse by N. Field transitions (enter/exit, direction/intensity change, source movement) can require waking affected dynamic bodies, even when sleeping. Select threshold/wake policy after real solver tests, do not disable sleeping globally or rely only on native collision callbacks. Evaluate potential effect changes for sleeping bodies using valid spatial bounds; no hidden permanent stale force. For fixed bodies no force-motion update; kinematic/controlled actor uses explicit own effect response, no simultaneous physical and kinematic gravity.

Основания: ARCH-PHY09/10/20/22; ARCH-SYS14/15; ARCH-TIME07.

### 6.22.12. Character and attachment (ARCH-ANOM12)

Alternatives: Rotate global axes; normalize zero; apply gravity twice to seated actor.

**Принято:** Character receives effective gravity at authored actor sample and local up opposite nonzero vector when eligible. Preserve RH world basis; near-zero gravity uses last valid orientation/configured fallback, explicit limited zero-g locomotion behavior. Ground support relative to current local up, recheck after change, avoid assuming global Y-up. Dynamic character uses aggregate force path; kinematic candidate controller integrates declared effective acceleration via Character, no duplicate solver force. Seated actor follows attachment, mass contribution counted by group, no independent locomotion/gravity writer while seated. Arbitrary gravity direction, transitions, support and collision stability unresolved real solver/controller gate.

Основания: ARCH-CHAR06/07/21; ARCH-PHY20/21; ARCH-STRUCT10; GD-A05.

### 6.22.13. Energy demand and anomaly work (ARCH-ANOM13)

Alternatives: Field powered by nominal watts proves physical work bound; hidden free motor-generator loop.

**Принято:** Distinguish device operating cost from net physical work delivered/extracted by field. P4 bounded demand for powered source per definition (fixed activation/interval, intensity/range profile if supported), P5 grant enables/derates according to defined rule, P7 settlement once. A powered ordinary mechanical conversion must obey ARCH-ENER14 total-variation/work envelope incl external disturbances; nominal operating cost alone is not proof. For fictional environmental anomaly MVP select explicit external field reservoir/rule provenance (not electrical store), mechanical work may exchange with that world condition; no claim closed energy conservation of body+electrical ledger. Any powered anomaly that injects extra work beyond operating budget must explicitly declare and bound exceptional external input by approved game rule, or prove budget envelope; otherwise unavailable. No blanket free energy exception or implicit eta>1; actual powered generator catalog conditional. Energy receives only verified bounded conversion output per ARCH-ENER16.

Основания: GD-A12; GD-E14; ARCH-ENER14–17/20; ARCH-MACH09/10; GD-MVP13.

### 6.22.14. Work evidence and accounting (ARCH-ANOM14)

Alternatives: Treat zero net force as zero work; use final speed only; recover energy from field activation label.

**Принято:** For each force contribution collect known requested/applied effort quality, sample point/frame, interval and supported point displacement/rate. Mechanical power reference F·v_point, aggregate F·v_COM+tau·omega for rigid body at common time; integral estimate must document error, distinguish positive and negative work, not use signed endpoint displacement as bound. Field work may change kinetic/potential energy or be exchanged with external anomaly reservoir, no automatic electrical credit. Static field potential model only if demonstrably supported; moving/time-varying fields have explicit external work provenance. Generator can use verified extracted work with bounded route/buffer per Energy; no same-tick feedback. Ordinary conversion ledger not silently adjusted by anomaly effect. Work feedback and external input limits remain open.

Основания: ARCH-ENER14–17; ARCH-STRUCT19; ARCH-MATH13; GD-A12.

### 6.22.15. Inertia modifier extension (ARCH-ANOM15)

Alternatives: Use negative or zero mass; change all resource quantities; instantaneous mass swap free work.

**Принято:** Deferred beyond MVP. Explicit inertial mass/tensor modifiers distinct from real material quantity and gravity response. Positive finite admissible effective tensor/mass and ratio limits, supported degrees, native mass API and constraint stability required. Transition policy explicitly chooses preserved momentum, velocity or other rule and accounts external impulse/work and energy change. Cannot universally preserve both momentum and kinetic energy while changing inertia; no implicit conservation claim. Apply at safe structural boundary with updated mass mapping, joint/support validation; no midstep solver mass mutation by field. No automatic inventory value change. No final transition policy or inertia implementation selected.

Основания: GD-A06; ARCH-PHY08/18; ARCH-STRUCT10–14; GD-MVP13.

### 6.22.16. Spatial effects extension (ARCH-ANOM16)

Alternatives: Teleport one constrained body independently; ignore collision and velocity; use snapshot restore.

**Принято:** Deferred beyond MVP. Explicit semantic transition request with eligibility, source/target frames, affected group/constraint closure, destination geometry clearance, motion mapping and external work policy. Must validate participant/seat/attachment and functional link constraints before safe P2/P8 operation; no dangling joint, partial transfer or hidden collision. Preserve surviving identities; no automatic deletion/duplication or generic teleport API. Velocity orientation change and momentum exchange explicit. No arbitrary topology-of-space engine, no portal mechanics selected, not a replacement for Game restore.

Основания: GD-A07; ARCH-BUILD16; ARCH-STRUCT15–18; ARCH-GAME14; GD-MVP13.

### 6.22.17. Temporal effects extension (ARCH-ANOM17)

Alternatives: Per-object dt; rewinding live combat; faster timers grant extra power.

**Принято:** Deferred beyond MVP. Game retains one fixed logical tick and physical substep contract. Future effect modifies specifically supported process progress/rate under explicit bounded accumulator semantics, not local solver clock. Timer clock type and rounding per ARCH-AUTO18; scaled process work still requires corresponding energy/resource budget. Physical slowing via explicit bounded forces/constraints, not alternate simulation time. No independent timeline, free live rewind, duplicated cooldown or time-dependent source APIs. Preserve process progress in snapshot if supported.

Основания: GD-A08; ARCH-TIME03–09; ARCH-AUTO18; ARCH-ENER13; GD-MVP13.

### 6.22.18. Anomalous materials and device configuration (ARCH-ANOM18)

Alternatives: Material name changes physics; arbitrary runtime functions; every component creates field.

**Принято:** Definitions declares known typed capability/profile, local anchor, compatible controls and energy ports, configuration bounds, allowed targets and effect family. Anomalies runtime resolves source state and condition from owner facts, no mutable definition or second health store. Passive material effect only if authored, active device requires grant; material quantity unaffected by gravity modifiers. Configuration P2 validated per definition and mode, no arbitrary scripts or user-defined fundamental physics. Blueprint stores authored description and remappable references, not active grant/field membership by default. Exact catalog beyond basic local field unselected.

Основания: GD-A09/10/12; ARCH-DEF07/12/13; ARCH-AUTO20; ARCH-GAME17.

### 6.22.19. Stability, overlap and protection (ARCH-ANOM19)

Alternatives: Random glitches as mechanic; hidden cap per renderer quality; recursive field affects its own budget.

**Принято:** Conditional stability derives from explicit availability, control, condition, grant and combination rules. All effect ranges, resultant cap, source count and numerical bounds validated; no NaN/infinity, no unbounded recursion or FPS-dependent physics. Baseline evaluates one gravity quantity from fixed prior control/owner facts per substep; effects do not change own eligibility or supply mid-pass. Additional modifier dependency across quantities requires explicit acyclic stage ordering or registered next-tick feedback. Boundary jitter mitigated by authored smooth falloff or measured hysteresis if needed; hysteresis state persisted, no invisible random smoothing. Any stochastic rule requires Game-owned seeded state per ARCH-SYS20, not mandatory. Invalid config rejection pre-mutation; unsupported numerical/integrity fault follows Game contract.

Основания: GD-A11/12/13; ARCH-SYS20/21; ARCH-CO10; ARCH-AUTO05.

### 6.22.20. Damage, structural load and lifecycle (ARCH-ANOM20)

Alternatives: Treat gravity as hit damage; net body force erases part load; break source midstep.

**Принято:** Per-part actual modeled gravity/external force contribution supplied to Construction load evidence, including base and supplemental once; differential acceleration can create structural load even if net torque/force cancels. No direct damage from membership unless authored effect family; Damage evaluates loads/thermal/condition via P7. P8 destruction, disconnect or removal invalidates source eligibility and any target-specific effect; preserve surviving source condition/config and re-resolve frame after rebuild. No retroactive cancellation of valid previous substep force, no stale field next tick. Mandatory cleanup completes before commit; explicit secondary effects scheduled only if supported. Fixed source not assumed indestructible unless environment rule.

Основания: ARCH-STRUCT18–22; ARCH-DMG15–19; ARCH-ENER21; GD-A13.

### 6.22.21. State and diagnostics (ARCH-ANOM21)

Alternatives: Serialize cached force array as canonical; reveal hidden source; unknown equals zero.

**Принято:** Full checkpoint captures source identity/config/activation, required duration/progress, explicit external reservoir state if finite, persisted hysteresis/RNG only when used, owner grants settled and required control/condition/physical continuation. Derived spatial bounds, field memberships, effective values/force caches recomputed from coherent facts, unless explicit history-dependent rule requires persisted memory. No native handle or visual effect. Scope-safe diagnostics show available base/effective gravity vector, field status/intensity/limit/quality, energy availability and combination reason where authorized; hidden sources cannot be inferred via unauthorized detail. Limited state cannot assume absence of unobserved field; unknown or unsupported computation explicit. No client renderer writes or physical update from visualization.

Основания: GD-A14; ARCH-GAME13–16; ARCH-CO17; ARCH-SYS22; ARCH-AUTO23.

### 6.22.22. Tick and file layout (ARCH-ANOM22)

Alternatives: Field module owns independent loop; circular imports with Environment/Physics; one global modifier engine.

**Принято:** P1/P2 mode/config/source changes, P3 observations, P4 demand, P5 grant, P6 bounded per-substep evaluation and effect aggregation, P7 settlement/load evidence, P8 invalidation, P9–11 coherent verification/publication. Project owner-local sources/regions/sampling/modifiers/gravity/effects/diagnostics; no mandatory future inertia/portal/time directories. Lower definition/identity/value contracts and narrow @engine technical values; Environment supplies base conditions and source facts through composition, no reverse runtime import. Character/Construction/Energy/Damage consume typed outputs/facts via coordinator, no direct writes from field evaluator. Abstract DAG below, actual file closure 6.41.

Основания: ARCH-SYS04–23; ARCH-GAME19/20; ARCH-MD14/18.

### 6.22.23. Verification and feasibility (ARCH-ANOM23)

Alternatives: Analytic examples prove Rapier; promise exact stress; expand all anomaly categories.

**Принято:** MVP one basic local gravity field remains. Select environmental sphere vector-deviation/linear profile candidate for first feasibility fixture, not final catalog or powered device requirement. Verify base compensation, direction, compound torque and mass mapping, crossing, overlapping fields, moving/sleeping sources, character up/support, energy exception provenance and load evidence, restore/scope and W1–W3 cost. Actual Rapier force/gravity/sleep API, arbitrary gravity character backend, sampling accuracy, load approximation and work feedback unresolved; stage 8/9/11/13 gates. No final thresholds, field power costs, bounds or numerical solver validation. No source/config/dependency/install/tests/Blind changes.

Основания: GD-MVP13/18; GD-A01–14; ARCH-PR17/18; ARCH-PHY20–22.

## 4. File layout and dependencies

Projected paths; no source files created.

```text
game/src/anomalies/
├── sources/
│   ├── anomalySource.types.ts
│   ├── anomalySourceRegistry.ts
│   ├── resolveAnomalyAvailability.ts
│   └── prepareAnomalyDemand.ts
├── regions/
│   ├── fieldRegion.types.ts
│   ├── resolveFieldFrame.ts
│   ├── containsFieldPoint.ts
│   └── resolveFieldWeight.ts
├── sampling/
│   ├── fieldSample.types.ts
│   ├── findFieldCandidates.ts
│   └── sampleActiveFields.ts
├── modifiers/
│   ├── anomalyModifier.types.ts
│   ├── validateAnomalyModifier.ts
│   └── resolveEffectiveModifiers.ts
├── gravity/
│   ├── gravityField.types.ts
│   ├── resolveEffectiveGravity.ts
│   ├── resolveGravitySamples.ts
│   └── prepareGravityEffects.ts
├── effects/
│   ├── anomalyEffect.types.ts
│   ├── collectAnomalyWork.ts
│   └── invalidateAnomalyEffects.ts
├── diagnostics/
│   ├── anomalyDiagnostic.types.ts
│   └── getAnomalyDiagnostics.ts
└── index.ts
```

24 candidate TS paths. No empty inertia/spatial/temporal extension directories. resolveGravitySamples consumes existing mass contribution facts from Construction/World via narrow port, not a second mass model. effects emits typed supplemental requests and evidence, does not step solver or mutate other owners. Source registry canonical activation/config association, not duplicate energy/condition. Environment owns placement and base world settings; Definitions owns immutable profile. No generic arbitrary modifier runtime.

| Importer | Providers (abstract) |
| --- | --- |
| internal index | approved source/gravity/effect/diagnostic operations |
| gravity | sampling, modifiers, region/field contract leaves, lower ports |
| sampling | regions, source read facts, contract leaves |
| regions | lower value/identity contracts and Math |
| modifiers | typed leaves and lower definition facts |
| sources | lower definition/permission/energy facts, own leaves |
| effects | effect contracts and supplied observations, lower ports |
| diagnostics | read-only owner facts and leaves |
| contract leaves | lower semantic IDs/neutral value contracts |

```mermaid
flowchart TD
 I[Anomalies index] --> G[Gravity]
 I --> S[Sources]
 I --> E[Effects]
 I --> D[Diagnostics]
 G --> Q[Sampling]
 G --> M[Modifiers]
 G --> L[Contract leaves]
 Q --> R[Regions]
 Q --> L
 R --> L
 M --> L
 S --> L
 E --> L
 D --> L
 L --> B[Lower owner contracts / Engine]
```

Abstract DAG, not blanket permission for runtime sibling dependencies. Composition provides base Environment facts, current World/Construction mass mapping, Energy grants, Character/Damage eligibility and technical observations. No Environment→Anomalies→Environment, Construction→Anomalies→Construction or Engine→Game reverse dependency. Actual combined file/type graph 6.41. No new library or native API claim.

## 5. Canonical and derived models

| Data | Owner |
| --- | --- |
| Base gravity, world configuration, zone placement | Environment |
| Immutable material/capability/field profile | Definitions |
| Source activation, duration, exceptional reservoir if authored | Anomalies |
| Semantic entity / technical bindings | World |
| Mass contribution, structural topology | Construction |
| Actual mass, COM, pose, velocity, inertia | Physics |
| Energy grants/settlement, charge/temperature | Energy |
| Condition / failure | Damage |
| Locomotion frame / attachment | Character |
| Effective gravity and field memberships | Derived by Anomalies, no duplicate editable state |

Illustrative candidates, not final TypeScript:
```ts
type tAnomalySourceRef =
  | { readonly kind: 'environment'; readonly zoneKey: string }
  | { readonly kind: 'capability'; readonly entityId: tEntityId;
      readonly capabilityKey: string; readonly effectKey: string };

interface iGravityFieldProfile {
  readonly radiusM: number;
  readonly falloff: 'uniform' | 'linear';
  readonly deltaAcceleration: iVector3; // m/s² in declared field frame
  // Region frame, eligibility, activation and bounds explicit.
}
```

Source reference is semantic and stable across physical remap; multiple runtime effect instances use separate scoped identity if needed. No arbitrary callbacks in definitions. Region transforms use semantic world/source-local anchors; direction transform excludes translation. Sphere candidate; additional shapes only supported when needed. Source need not be a body or collider.

## 6. Spatial sampling and combination

For sphere center o, sample c, d=norm(c−o), finite R>0:
- uniform candidate: w=1 for d<=R, else 0;
- linear candidate: w=max(0,1−d/R).
Linear reaches zero continuously at boundary; uniform discontinuity explicit. Direction of delta vector in declared frame, rotate to world. Radial direction optional separate profile, center degeneracy explicit. Region weight does not itself specify physical quantity.

MVP candidate additive deviations:
```
g_eff(c) = bound(g_base + sum_i(w_i(c) * deltaG_i))
```
All deltaG_i world acceleration vectors in m/s²; base added once. A source intending full cancellation in isolation supplies deltaG=-g_base under defined base-reference policy. Overlap may change result, not claim one source always cancels others. Candidate bound preserves direction under magnitude cap; explicit finite cap and precision tolerance unselected. Stable summation order for reproducible logical policy, not cross-platform bitwise guarantee. No universal additive rule for every modifier type. If override/exclusive/multiplier later supported, define quantity-specific stage order, priority and tie/incompatibility handling. Runtime overlaps resolved by supported policy, not partial mutation rejection. Example g_base=(0,-10,0), fully weighted deltas (0,6,0) and (4,0,0) -> (4,-4,0) m/s² before cap. Illustrative only.

Simple bounded source iteration and AABB cull before exact region sample tests. Group candidate bounds include all sample points, no COM-only rejection. Worst-case O(sources*samples) plus sorting/aggregation and N substeps. Optional measured spatial index only if needed. No field collider requirement, no renderer bounds. Explicit admitted workload and result/capacity bounds; no time-based skipping. Refresh moving source and target sample transforms coherently pre-substep, hold granted envelope, do not rerun allocation/control.

## 7. Physical effect mapping

### Uniform gravity

Technical solver base g_world, body scalar gravityScale s, actual body mass M:
```
F_extra = M * (g_eff - s*g_world)
```
Normal base equals solver gravity, s=1, so ordinary motion has zero extra gravity. If technical alternative s=0 selected, use full desired gravity once; never combine both policies. No mass/inertia change from modifying gravity alone. Fixed and kinematic bodies do not respond as ordinary dynamic forces; Character controls kinematic behavior with explicit contract.

### Compound fields

For contribution i with mass m_i and world COM c_i, group actual COM C, evaluate effective gravity at c_i:
```
F_i = m_i * (g_eff(c_i) - s*g_world)
F_extra = sum_i(F_i)
tau_extra = sum_i((c_i - C) cross F_i)
```
Use actual verified mass decomposition including payload/operator if represented. Count each contribution once; never each collider. Sum mass and first moments agree with actual solver M,C within tested tolerance; inertia agreement per 6.17. Uniform g_eff gives zero net extra torque about C with consistent decomposition. One point sample per part/payload is approximate quadrature, not exact volume integral; large parts and steep gradient may require bounded refinement with conserved mass/first moments. If actual mapping/accuracy fails, revisit model rather than silently hide mismatch.

Analytical fixture: equal 2 kg contributions at x=-1 and x=+1 m, group COM origin, base=(0,-10,0), left g_eff=(0,0,0), right unchanged. Supplemental F_left=(0,20,0) N, F_right=0, total extra=(0,20,0) N, torque=(0,0,-20) N·m. Total gravity force=(0,-20,0) N including solver base (0,-40,0). Uniform cancellation on both gives F_extra=(0,40,0), torque zero. No physical test implied.

P6 single aggregation owner applies force/torque once per substep, alongside other requests; alternatively equivalent point force application if verified, not both. Preserve per-contribution base+extra evidence for structural load estimate; net body force alone not enough. Field-driven differential loads may exist even when resultant cancels. Wake on meaningful field change candidate, sample sleeping bodies against eligible field bounds; actual threshold/native sleep API validation required. Remove stale effect on exit/destruction, no independent resetForce calls.

Character: local up opposite valid nonzero effective gravity where rule permits; near-zero fallback last valid/configured frame, no normalize zero, zero-g locomotion unresolved. Dynamic vs kinematic controller feasibility remains. Support recalculated on changes, no change to global world basis. Seated actor follows attachment, mass counted once, no second gravity/locomotion writer.

## 8. Energy and anomalous work

```mermaid
flowchart TD
 A[P3 source facts and field geometry] --> B[P4 demand]
 B --> C[P5 grant and authorized envelope]
 C --> D[P6 sample and apply supplemental effect]
 D --> F[P7 work and consumption evidence]
 F --> G[Energy settlement / structural load]
 G --> H[P8 failure and invalidation]
```

Operating cost is not proof of bounded mechanical work. Ordinary powered conversion must satisfy ARCH-ENER14 and ARCH-MACH09: verified bound on total variation/displacement and actual effort/work, including external disturbances. No retroactive clipping. For first environmental field fixture, explicit fictional external anomaly rule is provenance for mechanical energy exchange, distinct from electrical stores. If finite reservoir authored, maintain canonical bound and depletion; no silently unlimited field if rule promises finite resource. Powered source either prove ordinary work envelope or explicitly declare bounded exceptional external energy input under approved rule. No implicit efficiency >1, no automatic generator credit from movement. Concrete exceptions, device costs and physical work bounds pending, not freely exploitable mechanics by default.

Known contribution power P_i=F_i dot v_point_i; aggregate rigid-body power at common time P=F dot v_COM+tau dot omega. Work integration requires supported actual effort and rate/displacement with documented numerical quality; net endpoint displacement not total variation. Positive/negative work separate, time-dependent fields may exchange external work. No exact potential or energy conservation claim for arbitrary fields. Generation from verified extraction enters Energy buffer next boundary, no same-tick self-power. Environmental reservoir term and ordinary conversion ledger separate; do not charge same work twice or invent heat from numeric residual.

## 9. Extension and lifecycle

Inertia effects deferred: positive admissible effective mass/tensor, explicit transition invariant (momentum OR velocity or other authorized rule) and external impulse/work; cannot universally preserve both momentum and kinetic energy. Must coordinate mass properties and constraints at safe boundary, no arbitrary zero/negative inertia. Material inventory quantity unchanged. Spatial transition deferred: semantic closure of affected group/joints, destination collision validation and explicit motion/resource policy; no arbitrary teleport or Game snapshot rollback. Temporal effects deferred: one Game clock, process-rate modifiers only with explicit budget and accumulator, never local dt or live rewind.

Anomalous materials/devices are declared capabilities with supported configuration and local ports. No label-driven effect or executable arbitrary law. P2 validate source configuration, permission and limits; P8 disable destroyed/invalid source and refresh frame mappings. Surviving source identity and authored condition persist; no free reset. Prior valid effects are not retroactively canceled. Conditional stability explicit, smooth falloff candidate, hysteresis only when measured need and persisted state. No recursive eligibility/energy feedback; future inter-property dependencies explicit ordered or registered stages. Source removal and target removal distinct from scope revocation. No field membership by UI effect.

## 10. Tick, checkpoint and scope

| Phase | Anomalies |
| --- | --- |
| P1/P2 | Mode, configure/enable/disable and source lifecycle |
| P3 | Current source and target facts |
| P4 | Resolved control / bounded field demand |
| P5 | Grant, authorized envelope |
| P5b | New logic outputs staged for next boundary |
| P6 | Coherent pre-substep sample, combination, supplemental effect |
| P7 | Work/energy evidence, structural loads and damage evaluation |
| P8 | Disable/destroy/remap, invalidate affected sources/targets |
| P9/P10/P11 | Validate final facts, coherent publication |

Full checkpoint includes source state/config, identity/allocator, relevant duration/activation, explicit reservoir state if finite, hysteresis/RNG only when required, other owners' continuation. Derived region bounds, field membership and effective force caches rebuilt (history-dependent facts persisted explicitly). No pending tick-local grant at boundary baseline. Scoped read diagnostic base/effective vector, source/intensity/limit/quality/energy where permitted. Limited world cannot assume absence of unseen field or infer hidden source from diagnostic reason; unsupported computation explicit. Presentation shows permitted field geometry/effect information, not canonical physics. Blueprint contains description/config, not live activation/grant/memory by default.

## 11. Verification gates

| Planned test | Expected result |
| --- | --- |
| No active field | Base gravity once, zero supplemental force |
| Uniform cancellation / reversal / lateral field | Correct vector compensation, actual solver behavior |
| Sphere center / edge / outside | Finite and declared weight, no singularity |
| Overlap / reordered candidates / cap | Explicit stable policy, bounded finite result |
| Two-part asymmetric gravity | Analytical total force and torque; actual mass mapping |
| Uniform compound field | No spurious torque; payload mass once |
| Large part / steep gradient | Measured approximation error, justified refinement |
| Moving source / crossing / N=1/2/4 | Coherent samples and no duplicated force or grant |
| Sleep and source disable/destroy/remap | Correct wake/invalidation; no stale acceleration |
| Character changing up / near-zero / seated | Stable support and no duplicate effect |
| Fixed/kinematic eligibility | No unsupported dynamic force application |
| Powered device denial / work accounting | No unbudgeted ordinary conversion or hidden exception |
| External anomaly and generator feedback | Explicit provenance, bounded supported credit next boundary |
| Structural load evidence | Per-part contribution retained, no double base force |
| Restore / limited state | Required source continuation, no fabricated hidden field |
| W1/W2/W3 and many overlapping fields | Measured bounded work and resource cost |
| Dependency / fault tests | No reverse runtime imports or false coherent commit |

Planned only. Real solver API/force/gravity/sleep and character capability tests stages 8/9/11, performance 13. Load distribution and mechanical work gate still critical. No final numerical field profile/limits, ordinary powered anomaly implementation, new solver or experimental evidence. 6.23 environment/modes/resources, 6.24 Blueprint, 6.25–27 state and scope, 6.30 Presentation, 6.39/41/42 verification.

## 12. Risk register

| ID | Risk | Priority | Gate |
| --- | --- | --- | --- |
| ARCH-ANOMR01 | Field mutates nominal properties or leaks into Engine rules | Critical | 6.41/12 |
| ARCH-ANOMR02 | Source identity tied to stale aggregate handle | Critical | 11 |
| ARCH-ANOMR03 | World/local frame or acceleration direction wrong | Critical | 11 |
| ARCH-ANOMR04 | Unbounded overlapping field resultant or nonfinite values | Critical | 11 |
| ARCH-ANOMR05 | Base gravity counted twice or incorrect scalar correction | Critical | 8/11 |
| ARCH-ANOMR06 | Compound mass decomposition differs from solver | Critical | 8/11 |
| ARCH-ANOMR07 | Collider count or seated payload duplicates force | Critical | 11 |
| ARCH-ANOMR08 | Torque about wrong point or gradient approximation inadequate | Critical | 8/11 |
| ARCH-ANOMR09 | Moving field samples inconsistent poses within substep | Critical | 11 |
| ARCH-ANOMR10 | Sleep/exit leaves stale physical effect | Critical | 11 |
| ARCH-ANOMR11 | Character local up/support invalid or zero vector normalized | Critical | 8/11 |
| ARCH-ANOMR12 | Kinematic and dynamic gravity applied simultaneously | Critical | 11 |
| ARCH-ANOMR13 | Powered anomaly injects unbudgeted ordinary mechanical work | Critical | 8/11 |
| ARCH-ANOMR14 | Exceptional external energy input hidden or unbounded against rule | Critical | 6.23/11 |
| ARCH-ANOMR15 | Generation feedback creates same-tick free supply | Critical | 11 |
| ARCH-ANOMR16 | Structural loads omit per-part effects or count base twice | Critical | 6.17/11 |
| ARCH-ANOMR17 | Source destruction/remap leaves stale eligibility | Critical | 11 |
| ARCH-ANOMR18 | Unbounded spatial workload or wall-time skipped effects | Critical | 8/11/13 |
| ARCH-ANOMR19 | Limited/restore fabricates unseen field or continuation | Critical | 6.25–27 |
| ARCH-ANOMR20 | Inertia/spatial/temporal expansion breaks agreed MVP | High | 6.42 |
| ARCH-ANOMR21 | Boundary jitter and wake policy destabilize solver | High | 8/11 |
| ARCH-ANOMR22 | Field profile/caps/thermal or operating costs uncalibrated | High | 11 |
| ARCH-ANOMR23 | Cross-owner dependency cycles or duplicated source store | High | 6.41/12 |
| ARCH-ANOMR24 | Analytical formula mistaken for verified solver behavior | High | 9/11 |
| ARCH-ANOMR25 | Spatial index or diagnostics cost exceeds budget | High | 13 |

25 records, 19 critical and 6 high, all open; overlaps prior design risks possible.

## 13. Result

23 decisions ARCH-ANOM01–23. Independent candidates: environmental spherical local gravity field first, linear/uniform weighting (linear first stability test), additive acceleration deviations with bounded resultant, mass-contribution sampling and supplemental force/torque, coherent pre-substep resampling, explicit external anomaly work provenance, separate deferred inertia/spatial/temporal mechanisms. Actual solver mass mapping, sleep and controller response, sampling error, bounded ordinary powered work, structural loads and performance remain unresolved. No source/config/dependency/install/tests/Blind changes. Next: 6.23 Environment, Modes & Resources.
