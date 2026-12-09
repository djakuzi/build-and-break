# DC03.3 — Complete held-level and semantic neutral candidate contract

**Status:** DESIGN CANDIDATE / NOT_RUN. Stage11 IT04/M02/Q05, WP-DOMAIN-HELD-BINDING, L03, S01/S09/S11, AC06/07/13. Exact integrated baseline f80a8d3e5703b00bd5a18853ebe2bd561538b478, working head b1237ed818d04cb747052be75b4b3191fe4698cb, branch stage11/dc03-held-binding-work; sole documentary write, remote-only. [Entry](dc03-implementation-plan.md), [Binding contract](dc03-control-binding-contract.md), [ARCH-PCE14](../../../stages/06-architecture/13-participants-commands-and-events.md), [Character](../../../stages/06-architecture/15-character-and-world-interaction.md), [ARCH-MACH05/17/18](../../../stages/06-architecture/18-machines-and-mechanical-systems.md), [Automation](../../../stages/06-architecture/20-signals-and-automation.md), [NET-INP08/14/15](../../../stages/07-networking/29-command-results-and-input-recovery.md), [8.13 L03](../../../stages/08-roadmap/13-domain-contract-and-input-safety-plan.md). Participants owns retained held intent; Character/Machines own actual interpretation; Automation owns arbitration. Qualification labels and ranges below are internal fixture choices, not final gameplay configuration, actual actuator capability or C2 public approval.

## 1. Closed complete levels

The complete held level is a closed discriminated union; each accepted input replaces the entire previous level for the current binding, not an incremental patch or merged channel map. All keys required exactly for their alternative, all axes dimensionless numbers, finite, no strings/coercion/defaults. Input and retained records are plain own enumerable string-key data; use existing readDefinitionRecord/hasExactDefinitionKeys, reject accessor/symbol/inherited/extra keys and unsupported variants. Null-prototype plain data allowed. No arbitrary executable object or hostile Proxy isolation guarantee. Use positive zero for any accepted signed zero, no epsilon dead zone. No hidden rounding or time-dependent normalization.

| Interface | Exact complete held-level shape | Bounds and interpretation |
| --- | --- | --- |
| locomotion | {kind:'locomotion',forward,right} | Each axis finite [-1,1]; signed local planar movement request, forward positive forward, right positive right. No world pose, velocity, aim or camera. |
| driveA / driveB | {kind:'drive',mode:'coast'} | Explicit release of direct drive demand; no axis or brake field retained. |
| driveA / driveB | {kind:'drive',mode:'drive',throttle,steer} | Each finite [-1,1]; signed desired drive/steering input, not physical force or angle. |
| driveA / driveB | {kind:'drive',mode:'brake',strength} | Finite (0,1]; distinct nonneutral braking request candidate, not proof of available brake or energy. |

Locomotion retains canonical validated raw axes. For pure sample only, compute h=Math.hypot(forward,right), d=Math.max(1,h), sample {kind:'locomotion',forward:forward/d,right:right/d} (canonical +0); no diagonal gain beyond unit disk, norm tolerance <=1+1e-12 solely for floating evaluation. Do not store sample back into held state or normalize twice. Bounded inputs make h finite; zero uses d=1; no angle/world basis or physical speed conversion. Exact same formula and sign/order used in both environments, independently expected rational/axis/diagonal fixture values with 1e-12 absolute tolerance for nonexact samples; exact comparisons for stored values and other fields. Repeated sample is side-effect free, does not consume input or advance tick. Actual Character derives movement basis from current orientation/effective up later.

Drive sample is the unchanged complete tagged semantic request, not wheel mapping or actuator output. No throttle/steer mixing, brake torque, motor controller, grant, actual stopping or direct native state mutation here. A brake request can require energy and remains an active request even if motion is zero. Explicit brake alternative retained only as a semantic qualification control to distinguish neutral from other numeric/tagged values; real supported profile requires actual owner approval and device/energy proof. No claim all machines coast by default. Aim direction, jump, run/crouch, grab, tool activation, seat entry/exit and additional channel schemas remain separate owner obligations; jump stays discrete. Do not enable arbitrary input keys or map DC02 drive|aim probe labels into real interface authority.

## 2. Neutral and unavailable semantics

| Current interface | Canonical initial and explicit neutral level | Neutral predicate |
| --- | --- | --- |
| locomotion | {kind:'locomotion',forward:0,right:0} | Both canonical axes exactly zero |
| driveA / driveB | {kind:'drive',mode:'coast'} | Exact coast variant only |

An explicit drive-mode zero throttle and zero steer is deliberately NOT equivalent to coast: unknown device setpoint/braking semantics must not be inferred from numbers. Brake strength >0 likewise nonneutral. No conversion of drive zero, brake, missing or invalid data to coast; explicit neutral request supplies the owner-declared alternative. Locomotion small nonzero axes remain nonneutral, no tolerance in safety predicate. Neutral means no retained direct movement/drive request in this fixture; not zero physical velocity, zero kinetic energy, a brake effect, no pending activation, authorization for step, or global safety. Unbound and ineligible are distinct from neutral: unbound has no retained level, and an ineligible active binding must not be sampled as an allowed current request; no fabricated neutral proof or mutation on read. Only trusted explicit revoke transitions remove binding and old level; actual affected device release before effect remains owner duty.

## 3. State coupling and semantic intent

Refine DC03.2 slot representation using a single frozen discriminated state record per actor: unbound retains exactly {kind:'unbound',participantId,bindingRevision}; bound retains the six original binding fields plus required heldLevel. Correlate interfaceKey locomotion with locomotion level, driveA|driveB with drive variants in the type and runtime invariant. State is readonly dense roster-aligned array of one or two slots, ascending actor ID, no parallel authoritative held map. Factory starts unbound1. Grant/rebind prepares new bound slot with exact canonical initial neutral before any candidate is returned; revoke returns unbound at incremented revision with no heldLevel. Old immutable state not modified or reused as authorization. No public state setter, no candidate commit helper hidden inside validators. Trusted boundary invariant failure is an integrity fault; no partial candidate.

Proposed internal HeldLeaf: two separate exact kinds, setHeldLevel and neutralizeHeld, common {kind,participantId,payload}, with payload setHeldLevel={targetId,interfaceKey,expectedInterfaceRevision,expectedBindingRevision,level}, neutralizeHeld={targetId,interfaceKey,expectedInterfaceRevision,expectedBindingRevision}. Payload keys all required, IDs/revisions positive safe integer. No caller-supplied neutral mode, partial axes, rule/permission flag, cost, lease, input revision, wall time, queue ID or context token in the record. Current eligibility fact of DC03.2 supplies mode/owner policy; no new rule revision field fabricated for this fixture. Both require exact current binding, actor membership, owner eligibility and genuine originating opaque context at precheck. Structural interface/level mismatch rejected invalidValue before owner reads. Neutralize uses exact interface neutral constructor; does not revoke binding, consume binding revision or automatically refresh context. Same complete normalized held level (exact variant+fields after signed-zero canonicalization) returns a successful unchanged candidate; no revision increment, event or actual result inferred. Changed level creates new frozen slot/state, all other slots unchanged. Exact binding checks repeated at pure transition boundary even after earlier precheck; no proof of actual enqueue/commit or safe resume. DC03.4 freezes order, candidate result and sample eligibility/copy semantics.

## 4. Independent literal oracle seeds

| Case | Expected |
| --- | --- |
| locomotion forward1/right0 | Retained and sampled (1,0), nonneutral |
| locomotion forward1/right1 | Retained (1,1), sample (0.7071067811865475,0.7071067811865475), tolerance1e-12 |
| locomotion forward-0/right0 | Retained and sampled positive zeros, neutral |
| locomotion forward0.000001/right0 | Nonneutral, no dead-zone coercion |
| locomotion forward0.6/right0.8 | Retained/sample (0.6,0.8) within1e-12 |
| drive coast | Neutral, no throttle/steer/strength fields |
| drive mode drive throttle0/steer0 | Nonneutral, not converted to coast |
| drive mode drive throttle-1/steer1 | Exact retained/sample values, nonneutral |
| drive mode brake strength0.5 | Nonneutral, no actual powered effect inferred |
| brake strength0, axis outside [-1,1], NaN/Infinity, string numbers | invalidValue, unchanged current state |
| missing field, extra axis on coast, accessor, unknown record shape | invalidShape, no getter execution or owner read |
| valid level with mismatched interface | invalidValue, no eligibility read |
| neutralize current drive binding | Exact coast, revision unchanged, unrelated actor unchanged |
| neutralize previous binding after rebind | notPermitted; new binding unaffected |
| revoke active drive while actor2 active | Only actor1 slot becomes unbound at next revision; actor2 and autonomous fixture unchanged |

No numeric tolerance for identity, revision, discriminants, neutral classification, stored values or drive samples. Exact copy/freeze and full before/after retained state oracle; explicit owner trace and context denial before payload reads; exercise prior candidate snapshot unchanged after later transition, equality/no-op, both axis boundaries, signed zero, full level replacement across modes, stale eligibility, trusted reader faults and no sample for unbound/ineligible. DC03.5 assigns unique named scenario IDs/counts, exact test and source paths and executable gate; no runtime evidence now. Actual DC-A03/DC04, DC-A11/DC08, Q05/Q06 and PH04/Q02/Q03 remain open; no 502/503/605 enable, wire encoding or actual physical release proof.

Next DC03.4 — contextual precheck, ordered pure held/control transition and current eligible sample contract. No production, dependency, public export, main, permanent CI or release change.
