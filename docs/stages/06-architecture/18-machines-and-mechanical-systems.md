# 6.18 — Machines & Mechanical Systems

**Проект:** Rivet Paradox.
**Блок:** Gameplay Systems Architecture, 4/10.
**Дата:** 2026-12-06.
**Статус:** проектные контракты; motor/energy feasibility and advanced transmission candidates open. Не реализация.
**План:** [Architecture Plan](00-architecture-plan.md).
**Основания:** [Machines GDD](../02-game-design/07-machines-and-transport.md), [Energy GDD](../02-game-design/08-energy-system.md), [MVP](../02-game-design/17-mvp.md), [Physics](08-physics-architecture.md), [Definitions](12-game-definitions-and-catalog.md), [Participants](13-participants-commands-and-events.md), [Systems](14-game-systems-and-execution.md), [Character](15-character-and-world-interaction.md), [Construction](16-construction-architecture.md), [Structural Graph](17-structural-graph-and-assemblies.md).
**Reference:** [Blind feature/engine-math at 3e3d64f](https://github.com/djakuzi/blind/tree/3e3d64f432d3e6e10d171dac9931103df0db9dd5), read-only.

## 1. Purpose and evidence

GD-MT01–16 select composition-based machines, hybrid mobility/propulsion/transmission, universal configurable control, multiple operators, autonomous behavior, diagnostics and dynamic lifecycle. GD-MVP08–10 restrict first version to user-built ground vehicles, basic electrical energy/mechanical drive and basic signals/control mapping. GD-MVP06 lists a candidate catalog including wheel, motor, steering drive, linear drive, rigid connection, hinge, spring, guide and control seat. Actual catalog and native support remain conditional. Blind [game-flow](https://github.com/djakuzi/blind/blob/3e3d64f432d3e6e10d171dac9931103df0db9dd5/docs/game/sections/game-flow.md) establishes headless Game, semantic held commands and owner energy rules, not an implemented machine subsystem. Preserve these boundaries, extend RP mechanical domain. Alternatives: dedicated machine classes, purely abstract arcade motion, every mechanism a native contact chain, composition of explicit mechanical capabilities and verified specialized models. Selected last. No external SDK capability claim.

## 2. Invariants

Machine functionality emerges from actual configuration, not category. Stable part/capability and connection IDs survive technical remap. Passive constraint distinct from active drive. One authoritative mechanical effect path per interaction; no duplicate traction or motor effort. Control target != actual motion != grant != work. Energy budget before powered effect; no post-hoc hiding of excess work. Source-agnostic control and explicit arbitration, one owner per canonical field. Physical topology and control/energy/signal networks independent. No camera, input device, networking, visual state or raw SDK in Game.

## 3. Decision register

| ID | Direction |
| --- | --- |
| ARCH-MACH01 | Composition & Ownership |
| ARCH-MACH02 | Capability Descriptors & Runtime |
| ARCH-MACH03 | Mechanical Coordinate & Port |
| ARCH-MACH04 | Passive vs Active Mechanism |
| ARCH-MACH05 | Control Intent & Setpoint |
| ARCH-MACH06 | Rotary Drive |
| ARCH-MACH07 | Linear & Steering Actuators |
| ARCH-MACH08 | Energy Demand & Grant |
| ARCH-MACH09 | Enforceable Work Envelope |
| ARCH-MACH10 | Work Evidence & Settlement |
| ARCH-MACH11 | Transmission Representation |
| ARCH-MACH12 | Ratio & Backload Candidate |
| ARCH-MACH13 | Mechanical Networks & Cycles |
| ARCH-MACH14 | Ground Mobility |
| ARCH-MACH15 | Suspension & Steering Composition |
| ARCH-MACH16 | Propulsion & Future Mobility |
| ARCH-MACH17 | Control Interface & Mapping |
| ARCH-MACH18 | Multi-operator & Arbitration |
| ARCH-MACH19 | Seat & Physical Attachment |
| ARCH-MACH20 | Lifecycle & Rebuild |
| ARCH-MACH21 | Diagnostics & Recovery |
| ARCH-MACH22 | Tick Integration & Faults |
| ARCH-MACH23 | State & Scoped Projection |
| ARCH-MACH24 | File Layout & Dependencies |
| ARCH-MACH25 | Verification & MVP Handoff |

### 6.18.1. Composition & Ownership (ARCH-MACH01)

Alternatives: Dedicated vehicle class; machine owns all related components; Engine vehicle manager.

**Принято:** Machines owns mechanical capabilities, actuator state/control interfaces, mechanical transmission policy and diagnostic interpretation. Construction owns physical edges/groups; World mappings; Physics actual movement; Energy grants/balances; Signals/Automation routing and controllers; Participants active control; Character seat occupancy. No mandatory machine entity, global vehicle list or source-specific branch. Derive machine function from explicit capabilities, not graph connectivity alone. Blind headless composition is reference, no implemented machine system established.

Основания: GD-MT01/02/16; ARCH-DEF07; ARCH-STRUCT04; ARCH-SYS19.

### 6.18.2. Capability Descriptors & Runtime (ARCH-MACH02)

Alternatives: Serialize behavior classes; one hardcoded motor per part; labels grant capability.

**Принято:** Definitions/capabilities owns declarative known kinds, stable capability keys, local mechanical/control/energy port references and finite SI limits. Machines creates owner-local runtime state by (entityId, capabilityKey), exact definition/config revision. Multiple instances only if descriptor permits and unique keys validated. Candidate families rotaryDrive, linearDrive, steeringServo, wheel, passiveSpring, controlInterface, transmission; exact catalog mapping refined later. Capability changes from config/damage via validated operations; no arbitrary user executable functions. Device eligibility derives from current binding, condition, configuration and grant, no separate persistent isVehicle authority.

Основания: ARCH-DEF07/11/12; GD-MT01/07/09; GD-MVP06.

### 6.18.3. Mechanical Coordinate & Port (ARCH-MACH03)

Alternatives: Use world axis or visual wheel angle; motor attaches to arbitrary body handle.

**Принято:** Represent a mechanical degree of freedom by stable connection ID and endpoint-local axis/frame, or explicit shaft/linear port on supported device. Resolve current rigid groups and technical binding at safe boundary. Rotary coordinate q rad, rate dq rad/s; linear q m, dq m/s; efforts Nm or N. Define positive orientation, reference zero and endpoint ordering; relative angular velocity projected on agreed axis, point velocity for linear moving anchors, actual joint-coordinate semantics verified. Multi-turn angle only when needed, unwrap with documented sample limits and persist state. No infer pose from rendered mesh or raw handle identity.

Основания: ARCH-MATH04/08/10/13; ARCH-STRUCT15; ARCH-PHY11/12; GD-MT08/09.

### 6.18.4. Passive vs Active Mechanism (ARCH-MACH04)

Alternatives: Every hinge consumes power; lock automatically merges; passive spring creates free energy.

**Принято:** Separate passive physical constraint from active device. Construction connection owns attachment topology, freedom/limits/contact rules; Machines owns active effort, servo behavior and any specialized passive spring/damping model. Rigid weld aggregates, revolute/prismatic remains separate, joint lock does not merge. Spring candidate F=-k(x-x0)-c*dx with bounded travel/effort, stores potential energy; solver spring OR explicit forces, not both. Passive damping dissipates, no external energy generation without conversion model. New stored spring potential by configuration/preload requires explicit work/resource policy, no free reset. Native support for spring/limits conditional.

Основания: GD-MT09; GD-P08/12; ARCH-BUILD14/15; ARCH-STRUCT03/15.

### 6.18.5. Control Intent & Setpoint (ARCH-MACH05)

Alternatives: Throttle equals applied force; command guarantees motion; direct input reads keyboard.

**Принято:** Control values represent requested semantic action, typically normalized finite [-1,1] or bounded typed target in defined unit. Device-specific resolver maps to target speed/position/effort with explicit neutral, brake/coast behavior, rate/limit and enabled condition. Position target not teleport; motor can stall or fail to achieve target. Use participant held state and prior latched signals per 6.14, not per-render commands. Control inputs pass through Game-owned arbitration, then demand planning. Preserve source-independent API, no UI/camera/transport fields.

Основания: GD-MT07/10/11; ARCH-PCE14; ARCH-SYS10/11/13.

### 6.18.6. Rotary Drive (ARCH-MACH06)

Alternatives: Set absolute angular velocity of wheel; apply torque to one isolated body; unlimited motor.

**Принято:** Rotary drive operates between distinct eligible rigid groups on supported axis. Prefer verified bounded torque/effort mode or native motor with enforceable limits; choose after real solver tests. Equal/opposite axial torque for internal explicit drive, no hidden extra torque alongside native motor. Velocity/position servo produces bounded effort from error and actual relative motion, not overwrite motion. Define target/effort/rate saturation, zero target behavior and stall; actuator damage/thermal derating affects limits through owner facts. Constraint carries nonactuated reactions; never claim measured reaction from configured effort. Do not enable same-body motor after topology merge.

Основания: GD-MT07; TS-PE10/18; ARCH-PHY12; ARCH-STRUCT15; GD-MVP09.

### 6.18.7. Linear & Steering Actuators (ARCH-MACH07)

Alternatives: Translate part pose directly; force along arbitrary global direction; unlimited positional correction.

**Принято:** Linear actuator uses supported prismatic coordinate and local axis, bounded stroke, velocity and force. Explicit pair forces at defined anchors produce appropriate moments; native motor OR explicit effort, not both. Steering servo is rotary position-control specialization with validated angle range/rate and bounded torque; desired angle does not ensure actual angle under load. Validate actual joint degrees, mechanical end stops and collision geometry; no universal Ackermann or steering class mandatory. Mechanical power uses conjugate generalized effort and relative rate. Native motor/setter capability and contact stability unresolved.

Основания: GD-MT09; GD-MVP06; ARCH-PHY11/12; ARCH-SYS14.

### 6.18.8. Energy Demand & Grant (ARCH-MACH08)

Alternatives: Max torque times dt called energy; motor target power equals consumption; zero speed means free operation.

**Принято:** P4 submit bounded demand in J for tick or W with explicit dt and requested effort/operating envelope to Energy; P5 receive immutable scoped grant (device, interval, amount, supported availability) before enabling powered effect. Mechanical power P=effort*relativeRate (tau*omega or F*v), work integral over dt, sign separate input/output. Efficiency <=1 for ordinary conversion, idle/stall losses and auxiliary costs explicitly modeled, not inferred zero from zero motion. Grant reserves energy, not proof work achieved. Actual balance/conversion policy 6.19. Invalid/damaged/unpowered device follows defined inactive/derated/brake behavior, passive constraints still act. No direct storage mutation in Machines.

Основания: GD-E01/05/08/10; GD-MT07; ARCH-SYS12/13/16; ARCH-PHY12.

### 6.18.9. Enforceable Work Envelope (ARCH-MACH09)

Alternatives: Limit torque only; settle after exceeding grant; use target speed as true bound.

**Принято:** Critical feasibility: choose supported effort control and a conservative bound on absolute relative displacement or speed over each substep, including external disturbances/constraint coupling. Given input budget E_g, reserved auxiliary E_aux, lower verified efficiency eta_min>0 for motoring model, positive mechanical budget W_max<=eta_min*(E_g−E_aux); if |delta q|<=Dmax is actually justified, |effort|<=W_remaining/Dmax bounds positive work for constant bounded effort, or integrate |effort|*|rate| under verified envelope. With N substeps allocate remaining grant explicitly, no independent full grant per substep. Numerical zero displacement bound does not imply free stall; reserve loss policy. Merely clamping command target or measured start speed is not an actual envelope. Native servo limit alone insufficient. If envelope and work accounting cannot be verified on selected SDK, powered drive feasibility fails: investigate explicit bounded pair effort and conservative disturbance limits, or reviewed alternative mechanical model; do not silently clamp debit or claim solved. External energy exchange and negative work handled separately.

Основания: TS-PE10/24; ARCH-PHY12; ARCH-SYS12/13/16; GD-E05.

### 6.18.10. Work Evidence & Settlement (ARCH-MACH10)

Alternatives: Configured torque equals actual reaction; absolute power charged as all motoring; regen automatically credits.

**Принято:** P6 record device causal key, applied effort if known, relative displacement/rate before/after, interval, quality and supported observed reaction/effect. Explicit effort path can estimate work from known effort and actual coordinate displacement with documented integration error and axis motion; native motor needs verified actual feedback or conservative validated accounting. Distinguish positive input work, braking/negative work, passive losses, auxiliary energy and externally imposed motion; no fabricated exact work or reaction. P7 report bounded evidence to Energy for settlement; actual physical generation available next boundary baseline, no same-tick circular grant. Regeneration optional supported conversion with limits, not assumed for every motor; braking energy otherwise dissipation or explicit model. If evidence exceeds validated budget, integrity/feasibility failure rather than hide overrun.

Основания: GD-E05/08/10/12; ARCH-SYS15/16; ARCH-STRUCT19; ARCH-PHY14.

### 6.18.11. Transmission Representation (ARCH-MACH11)

Alternatives: Every gear tooth simulated; abstract power graph duplicates native shaft dynamics.

**Принято:** Support direct drive baseline; physical transmission via actual joints/contacts and mathematical transmission via explicit supported coupling model; one authoritative model for each mechanical interaction/DOF. Shaft/gear/ratio ports have stable local references, signed speed ratio, torque/power capacity, losses and coupling state where needed. Do not infer transmission from proximity or rigid group membership; rigidity transfers body motion, not arbitrary shaft power. Mathematical transmission is not automatic independent energy source, cannot simultaneously impose kinematic speed and add duplicated torque for same interaction. No full universal gearbox or contact gear simulation required for MVP.

Основания: GD-MT08; GD-P12; ARCH-STRUCT03/04; ARCH-DEF07/12; GD-MVP08/09.

### 6.18.12. Ratio & Backload Candidate (ARCH-MACH12)

Alternatives: Torque multiplied without speed reduction; no reflected load; use efficiency backwards.

**Принято:** Reference ideal forward gear ratio r=omega_out/omega_in nonzero finite with signed convention. For forward delivered power and nonzero motion, |tau_out|<=eta*|tau_in|/|r|; omega_out=r*omega_in for ideal coupling, P_out<=eta*P_in. Reaction/reflected load must enter input-side dynamics with coherent sign and loss model; zero speed/static torque needs separate force equilibrium, not division by omega. Reverse flow efficiency/backdrive/clutch/slip policy explicit if supported, not same formula blindly reversed. Example reduction r=0.25, 100 rad/s, 4 Nm input, eta=.8 → 25 rad/s, <=12.8 Nm output, <=320 W from 400 W input. Analytical not actual solver evidence. Ratio coupling feasibility and energy consistency critical; direct drive MVP avoids unsupported abstraction.

Основания: GD-MT08; GD-E08/10; ARCH-MATH04; ARCH-SYS12/16.

### 6.18.13. Mechanical Networks & Cycles (ARCH-MACH13)

Alternatives: Recursive ratio propagation until stable; union all connected ports; ignore loop constraints.

**Принято:** For optional mathematical transmissions maintain explicit owner-local mechanical port graph, separate from structural graph and Energy network. Baseline supported simple direct/acyclic transmission paths only, validate endpoint compatibility, ratio and degrees of freedom. Branching/load distribution requires explicit model; reject unsupported conflicting drives or closed mathematical loops at configuration before mutation; physical joint cycles separately permitted subject to structural/solver feasibility. No silently dropping an edge or universal ban on physical cycles. Later cycle solver needs rank/constraint consistency, backload, bounded solve and energy tests. Mechanical network topology/config changes through P2/P8 safe operations, no repeated arbitrary convergence per tick.

Основания: GD-MT08; GD-P08/12; ARCH-STRUCT04/21; ARCH-SYS20.

### 6.18.14. Ground Mobility (ARCH-MACH14)

Alternatives: Vehicle magically moves when labeled car; direct chassis forward force plus wheel torque; mandatory raycast vehicle SDK.

**Принято:** MVP candidate user-built wheels as physical entities/colliders rotating on hinges with drive torque, chassis normal contacts and material friction; no mandatory specialized vehicle controller. Verify cylinder/convex shape, friction, contact filtering, driven wheel stability and mass ratios on real solver. Ground motion emerges from wheel-ground contact, no extra free chassis traction. Alternative raycast/specialized tire/track model only if evidence and explicit replacement of contact/traction semantics; avoid double counting. Wheel radius/frame from definition, no visual mesh authority. Wheel slip observation candidate from relative contact-point motion; actual contact availability matters, no fabricated traction. Tracks/walking deferred per GD-MVP08.

Основания: GD-MT03; GD-MVP08; ARCH-PHY07/13/21; ARCH-STRUCT09.

### 6.18.15. Suspension & Steering Composition (ARCH-MACH15)

Alternatives: Special car chassis has hidden suspension; spring plus same native suspension; steering changes wheel body pose.

**Принято:** Build candidate suspension via prismatic/revolute constraints, supported spring/damper and bounded travel with geometry, per-wheel load and chassis mass. Steering controlled servo changes joint target, not teleport or rotate chassis. Use stable attachment/axis frames; ordinary forces/constraints and optional specialized suspension alternative explicitly exclusive per interaction. Differential steering maps left/right targets, does not directly set world motion. Verify contact/limit impacts, oscillation, high mass ratios, terrain, broken link. No final stiffness/damping/steering geometry; native spring/servo support conditional.

Основания: GD-MT09; GD-MVP06/08; ARCH-PHY11/22; ARCH-STRUCT15.

### 6.18.16. Propulsion & Future Mobility (ARCH-MACH16)

Alternatives: All mobility requires separate class; free thrust from input; simulate air/water now.

**Принято:** Generic capability effect vocabulary may express bounded world force at part-local anchor, internal torque/force pair or verified constraint target, with explicit environmental reaction/model and energy cost. Future propeller/jet/airfoil, buoyancy/water drag, rail/magnetic/anomaly mobility reuse owner rules and field/effect aggregation; not implement or choose equations now. No free movement for vehicle category. No mandatory future stubs, air/water/walking explicitly deferred. Anomaly/Environment own ambient fields, Machines only device request. Actual mechanical work/reaction policy per capability, not apply both thrust and equivalent drive effect.

Основания: GD-MT04–07; GD-MVP08; ARCH-SYS14; ARCH-PHY20.

### 6.18.17. Control Interface & Mapping (ARCH-MACH17)

Alternatives: Map physical key codes inside Game; generic arbitrary script; one mandatory cockpit class.

**Принято:** Machine control interface definition uses stable semantic channel keys and types/ranges/neutral. Participants binding grants interface/channel access. Configurable mapping is domain data of supported input channel→device/signal port relations, scale/invert/clamp and explicit finite combining policy; owner Signals/Automation manages routing/mapping graph and evaluation, Machines declares interfaces, validates target device semantics and consumes resolved controls. Direct control candidate same-tick through approved arbitration; signal-driven path prior latched value 6.14/20. Example normalized throttle/turn -> clamp(throttle−turn), clamp(throttle+turn) for left/right, sign convention documented; mapping is not physics. No UI bindings or arbitrary executable code.

Основания: GD-MT10/11; ARCH-PCE05/14; ARCH-SYS11; GD-MVP10.

### 6.18.18. Multi-operator & Arbitration (ARCH-MACH18)

Alternatives: Last writer wins; owner can control every device; every autonomous controller fake participant.

**Принято:** Seat/remote-in-world interface scope independent of physical connectivity and ownership. Multiple operators may control distinct allowed interfaces; conflict for same actuator channel uses explicit arbitration config/policy, not incidental iteration. Baseline exclusive effective writer per actuator channel per tick after resolution; if several eligible requests and no supported combination/priority rule, reject conflicting configuration or neutralize with explicit conflict diagnostic according to domain rule, not arbitrary winner. Arbitration belongs Automation/Signals 6.20, Machine consumes resolved authorized value. Direct/manual and autonomous requests share actuator constraints/energy; no source-specific bypass, no external connection fields. Revocation neutralizes affected held control only; other eligible sources may continue under policy.

Основания: GD-MT12/13; ARCH-PCE04–06; ARCH-CHAR21; ARCH-SYS13.

### 6.18.19. Seat & Physical Attachment (ARCH-MACH19)

Alternatives: Seat owns participant and actor duplicate; seated body disappears with mass and hitbox; UI camera enters vehicle.

**Принято:** Machines declares seat definition, local attachment/control frame, allowed operator capability/channels and occupancy read port. Character owns canonical seat attachment/occupancy; Participants binding revision; World mapping. Enter/exit from 6.15 P2, destruction P8 revokes relevant binding; use semantic seat ID through remap. Occupant mass/inertia exactly once via group mass contribution, physical damage representation mandatory if applicable; no independent locomotion pose writer while seated. Blocked exit preserves attachment; forced release policy 6.21/23. In-world remote interface only authorized game capability; not mandatory MVP or network role.

Основания: GD-MT10/12; ARCH-CHAR21/22; ARCH-STRUCT10/18; ARCH-PCE05.

### 6.18.20. Lifecycle & Rebuild (ARCH-MACH20)

Alternatives: Register machine once forever; recreate all device state on split; move motor targets to arbitrary surviving body.

**Принято:** Device state follows stable part/capability identity, not aggregate group. Structural rebuild re-resolves mechanical ports, joint refs, axis/zero/reference, load/effect mapping and actual available connectivity; retain meaningful config, condition, controller memory and charge at owners. If connection removed/invalid, device unavailable or supported reconfiguration; no automatic retarget to another part. Same group ID revision update not semantic death. Physical split may leave electrical/signal link valid, owners determine. Disable damaged actuator safely before next permitted effect; no free repair or default state reset. P2/P8 coherent change; stale pending control rejected when binding revoked.

Основания: GD-MT16; ARCH-STRUCT07/15/18; ARCH-PCE05/06; GD-DD06.

### 6.18.21. Diagnostics & Recovery (ARCH-MACH21)

Alternatives: Diagnostic always knows exact joint force; arbitrary reset vehicle restores resources.

**Принято:** Provide scoped read-only device status: requested vs resolved target, granted/settled energy, actual coordinate/rate where supported, saturation/disabled/reason, approximate load/work quality and configuration connectivity. Distinguish unavailable data from zero; no hidden group/owner info, no raw solver types. Machine category/tag advisory, no permission grant. Recovery uses physical tow/lift/repair operations or explicit mode-authorized reposition with pose/motion/resource policy; no universal unstuck teleport, health/energy refill or snapshot rewind. Repair Damage owner; restore Game maintenance separate. No per-machine mutable diagnostics authority, derive/cache with freshness.

Основания: GD-MT14/15; ARCH-BUILD17/21; ARCH-STRUCT19; ARCH-GAME13/15.

### 6.18.22. Tick Integration & Faults (ARCH-MACH22)

Alternatives: Independent update loop for vehicle; compute energy per render; use native callback to break motor.

**Принято:** P1/P2 validate mode and config/seat/control changes; P3 resolve current mechanical topology, bindings and sample coordinates; P4 resolve authorized control and demand; P5 grant; P6 per substep permitted effort plan under remaining grant, one technical effect path and copied evidence; P7 energy settlement and load/damage proposals; P8 disable/revoke and remap consequences; P9 final mode/freshness; P10/11 commit. No structural changes in P6 baseline. One-shot actions consumed once, held actuator target persists until changed/revoked. Unexpected unsupported work/partial solver mutation fault according to prior contract, not normal rejection after mutation. No skipped required work based on frame rate.

Основания: ARCH-SYS04–22; ARCH-STRUCT23; ARCH-PCE14/16.

### 6.18.23. State & Scoped Projection (ARCH-MACH23)

Alternatives: Serialize SDK motor; capture only pose; reconstruct hidden actuator from visible movement.

**Принято:** Full continuation includes semantic capability/config, device enabled/condition owner facts, mechanical port/connection state, required servo internal state/reference coordinates, multi-turn count if used, pending actions/held controls, signal memory, energy ledger and solver snapshot association at owners. Tick-local grants/evidence settled by boundary baseline; long process reservation only explicit future contract. Rebuild derived topology/mappings; don't serialize native wrappers or UI control state. Limited scope cannot invent load, contact or power supply from pose; unknown diagnostic and unsupported calculation explicit, no hidden endpoint leak. No deterministic claim from ordered step alone.

Основания: ARCH-GAME13–16; ARCH-PHY23/24; ARCH-STRUCT24; ARCH-SYS22.

### 6.18.24. File Layout & Dependencies (ARCH-MACH24)

Alternatives: Machine imports Energy/Signals/Construction implementations mutually; generic vehicle manager owns everything.

**Принято:** Owner-local devices, mechanical coordinates, actuation, transmission, mobility/ground, control, seats and diagnostics. Lower definitions/capabilities descriptor leaves, World/Participants contracts and neutral Engine public API. Machines consumes narrow semantic construction/energy/control facts and grants via ports supplied by composition, no reverse dependency or duplicate solver. Signals owns mapping evaluator; Machines control module declares/resolves interface and validates device targets, does not duplicate evaluator. Transmission advanced leaves contingent on selected supported feature, no empty scaffold. Internal group DAG below; public @game exports only approved scoped semantic types/queries/commands, not actuator mutators.

Основания: ARCH-DEF07; ARCH-GAME19/20; ARCH-SYS23; ARCH-MD14/18.

### 6.18.25. Verification & MVP Handoff (ARCH-MACH25)

Alternatives: Assert motor limits/vehicle work without SDK tests; add advanced mobility now.

**Принято:** Keep GD-MVP06 candidate catalog of 24, including rigid/hinge/spring/guide, wheel/motor/steering/linear drive and control seat; catalog not final implementation promise. GD-MVP08–10 user-built ground vehicle, basic electric drive, basic control mapping. Prioritize direct drive, validate actual motor force/torque limit and work evidence, wheel contacts, steering/linear/spring and seat cases. Mathematical transmission advanced models contingent; no air/water/walking or programming expansion. Critical work budget, native capability and stability gates remain open at 8/9/11/13. No source/config/install/tests/Blind changes; 6.19 energy model and 6.20 control arbitration next.

Основания: GD-MVP06–10/18; TS-PE10/18/24; ARCH-PR17/18.

## 4. Projected file organization and dependencies

```text
game/src/machines/
├── devices/
│   ├── device.types.ts
│   ├── deviceRegistry.ts
│   └── resolveDeviceAvailability.ts
├── mechanical/
│   ├── mechanicalPort.types.ts
│   ├── resolveMechanicalBinding.ts
│   └── sampleMechanicalCoordinate.ts
├── actuation/
│   ├── actuator.types.ts
│   ├── resolveActuatorTarget.ts
│   ├── prepareActuatorDemand.ts
│   ├── resolveActuatorEffort.ts
│   ├── prepareRotaryDrive.ts
│   ├── prepareLinearDrive.ts
│   ├── prepareSteeringServo.ts
│   ├── preparePassiveSpring.ts
│   ├── boundMechanicalWork.ts
│   └── collectMechanicalWork.ts
├── transmission/
│   ├── transmission.types.ts
│   ├── mechanicalNetwork.ts
│   ├── validateTransmission.ts
│   └── resolveTransmission.ts
├── mobility/
│   └── ground/
│       ├── wheel.types.ts
│       ├── resolveWheelBinding.ts
│       ├── sampleWheelContact.ts
│       └── prepareSuspension.ts
├── control/
│   ├── machineControl.types.ts
│   ├── resolveControlInterface.ts
│   └── validateDeviceControlTarget.ts
├── seats/
│   ├── seat.types.ts
│   └── resolveSeatInterface.ts
├── diagnostics/
│   ├── machineDiagnostic.types.ts
│   └── getMachineDiagnostics.ts
└── index.ts
```

32 candidate paths. Transmission network/solver and specialized suspension leaves conditional on selected feature; no mandatory future scaffolds. Definitions/capabilities owns lower declarative descriptor vocabulary, not duplicate runtime device state. Signals/Automation owns actual configurable mapping evaluator/arbitration, Energy owns grant allocation/settlement. Machines produces typed demand/effect/evidence, not ledger mutation. Character seat occupancy separate. Ground module uses physical wheel candidate, no dedicated vehicle class.

| Importer | Allowed providers |
| --- | --- |
| internal index | approved device/control/diagnostic/actuation/mobility operations and contract leaves |
| mobility | actuation, mechanical, device contracts, lower ports |
| actuation | mechanical operations, device contracts, work/effect contracts, lower ports |
| transmission | mechanical operations, device contracts, lower ports |
| control / seats | device and interface contract leaves, lower ports |
| diagnostics | read-only owner contracts/inputs, no mutation implementation |
| mechanical / devices | lower semantic contracts and neutral Engine API |
| lower ports/contracts | no Machines runtime import |

```mermaid
flowchart TD
 I[Machines index] --> M[Mobility]
 I --> A[Actuation]
 I --> T[Transmission]
 I --> C[Control / seats]
 I --> D[Diagnostics]
 M --> A
 M --> P[Mechanical coordinates]
 M --> L[Lower owner ports]
 A --> P
 A --> R[Device contracts]
 A --> L
 T --> P
 T --> R
 T --> L
 C --> R
 C --> L
 D --> R
 D --> L
 P --> R
 P --> L
 R --> L
 L --> E["@engine"]
```

Abstract DAG, not blanket permission for sibling runtime imports. Composition supplies narrow Construction/World/Participants/Signals/Energy capabilities and facts; no Machines→Energy implementation→Machines cycle. Transmission coupling outputs bounded requests consumed by coordinator, not direct reverse call. Owner-defined contract leaves no aggregate barrel/runtime imports. Actual combined file graph 6.41. No new packages, source files or tests.

## 5. Device model and ownership

| Data | Owner |
| --- | --- |
| Entity identity, technical binding | World |
| Physical connection and rigid group | Construction |
| Nominal capability parameters and port keys | Definitions |
| Device configuration/operation state and mechanical request | Machines |
| Physical pose/rate/contact state | Physics |
| Electrical supply/reservation/settlement | Energy |
| Signal routing, control mapping, arbitration, controller memory | Signals/Automation |
| Participant binding and held input | Participants |
| Seat occupancy/actor attachment | Character |
| Damage condition/derating evidence | Damage and designated condition owner |
| Mode permission/recovery policy | Modes |

Illustrative candidates:
```ts
interface iMechanicalDeviceRef {
  readonly entityId: tEntityId;
  readonly capabilityKey: string;
}
type tMechanicalCoordinate =
  | { readonly kind: 'rotary'; readonly angleRad: number;
      readonly rateRadPerSecond: number }
  | { readonly kind: 'linear'; readonly positionM: number;
      readonly rateMPerSecond: number };
```
Coordinate references connection/port and validated endpoint frame, exact zero/sign/axis semantics required. Actual supported joint coordinate and feedback verified later. No raw Rapier type, UI input or device source role. Distinguish authored capability and effective operating limits. No duplicate health/charge/occupancy fields.

## 6. Actuation, energy and work

```mermaid
flowchart TD
 A["Authorized control"] --> B["Target and bounded demand (P4)"]
 B --> C["Energy grant (P5)"]
 C --> D["Bounded effort / native motor plan (P6)"]
 D --> F["Physics observation"]
 F --> G["Work evidence + load evidence (P7)"]
 G --> H["Energy settlement and Damage decisions"]
 H --> J["Next boundary state"]
```

| Device | Coordinate | Conjugate effort | Example |
| --- | --- | --- | --- |
| Rotary drive | rad | N·m | wheel hinge |
| Linear drive | m | N | piston/guide |
| Steering servo | rad | N·m | bounded steering target |
| Passive spring | m or rad | N or N·m | displacement-dependent effort |

Internal explicit rotary drive applies equal/opposite torque to distinct bodies; linear pair acts at defined anchors, moment accounted once. Native motor alternative owns same effect, never both. Setpoint velocity/position != actual velocity/position. P=effort*dq/dt, W=integral effort*dq. Stalled effort may consume auxiliary/loss energy despite zero mechanical work. Sign matters for braking/backdrive. Mechanical generation is separate conversion, not automatic negative debit.

### Budget feasibility

Energy grants E_g for interval; reserve auxiliary/loss model E_aux. For validated ordinary motoring efficiency lower bound eta_min, positive mechanical work cap W_cap<=eta_min*(E_g−E_aux). If actual absolute relative displacement bounded by D_max during substep, |effort|<=W_remaining/D_max is conservative sufficient for positive work for bounded effort along that coordinate. For nonconstant effort/axis, verified integral bound needed. D_max must be justified including externally driven movement; target speed or start velocity alone is not proof. Remaining grant allocated/consumed once across N substeps. No free stall at D_max=0. Example 10 J grant, 2 J auxiliary reservation, eta_min=.75, justified D_max=.2 rad → mechanical cap 6 J, effort cap 30 N·m for that interval. Numerical example only; not final motor model.

If native motor effort/actual displacement/reaction cannot be bounded and measured adequately, investigate explicit bounded pair effort and documented integration/error/disturbance model. Critical gate remains OPEN; no promise budget enforcement from force cap alone. Energy owner settles actual or validated conservative modeled consumption; no retrospective clipping of energy accounting to conceal excessive physical work. Native motor reaction not assumed available. Work evidence contains known effort/coordinate change/interval, causal key, sign and quality; unsupported unknown explicit. Negative work may dissipate or use supported regenerative conversion, not automatic energy credit. Mechanical generation from work available next boundary baseline. 6.19 defines actual ledger and efficiency/loss/protection model.

## 7. Transmission and ground vehicle

Direct drive is initial MVP path. Optional mathematical ratio model not a replacement for actual contact without reviewed semantics. For ideal forward coupling r=omega_out/omega_in, omega_out=r*omega_in; |tau_out|<=eta*|tau_in|/|r|; P_out<=eta*P_in. At r=.25, omega_in=100 rad/s, tau_in=4 N·m, eta=.8, output 25 rad/s and at most 12.8 N·m (320 W vs 400 W). Requires load reflection, explicit loss/backdrive policy; zero speed separate equilibrium, no divide by zero. No independent imposed speed plus duplicate torque, no unbounded propagation. Mathematical network supports only explicitly validated simple paths baseline; unsupported conflicting/closed paths rejected, physical joint cycles remain separate. Branching and cyclic model contingent; direct drive no need for full gearbox.

Ground vehicle fixture: rigid chassis, distinct wheels with supported hinge constraints, motors, electrical source/storage, control interface and signal mapping. Wheel torque and contact friction move chassis; no extra force that duplicates traction. Cylinder/convex shape and friction/contact filtering, suspension/steering and stability verified on real solver. No mandatory raycast vehicle controller. Specialized traction/raycast model alternative only if it replaces relevant interaction and preserves power/accounting. Steering servo drives angle under load, suspension passive or specialized explicitly exclusive per interaction. No automatic category-based movement.

Air/water/walking deferred by GD-MVP08. Future thrust, buoyancy, rail/field devices reuse declared capability/effect/grant semantics; no algorithms or required scaffolds now.

## 8. Control & seat lifecycle

```mermaid
flowchart LR
 P[Participant binding] --> I[Control interface]
 I --> A[Mapping / arbitration]
 S[Latched signal / automation] --> A
 A --> D[Resolved device control]
 D --> E[Actuator demand]
```

Configurable semantic channels, range/neutral, scale/invert/clamp and supported combining; Signals/Automation owns evaluator, Machines validates target devices. Example throttle t and turn s in [-1,1], left=clamp(t-s), right=clamp(t+s); mapping only, not guaranteed motion. Direct control same tick if policy allows, signal-driven from prior latched state baseline. 6.20 final arbitration and signal timing. One effective writer per actuator channel after resolution; multiple operators permitted on distinct scopes. No last-writer-by-iteration or owner implicit unrestricted control. Conflict without supported policy rejected at configuration or explicit neutral/conflict result. Autonomous uses same constraints, no fake participant.

Seat local frame/interface declared Machines, canonical occupancy Character, binding Participants. Enter/exit P2, destruction/revocation P8; blocked voluntary exit preserves binding. Seated mass and damage representation once, actual solver model still open. In-world remote control semantic capability, not network role. No mandatory remote-control feature for MVP. Remap surviving device/seat by stable identity, preserve config, control reference and condition, revalidate associated ports. Broken connection unavailable; no arbitrary retarget. Functional link survival independently checked. Recovery tow/lift/repair or explicit mode reposition, not automatic health/resource refill or rewind.

## 9. Tick and continuation

| Phase | Machine operation |
| --- | --- |
| P1/P2 | Mode, configure/connect/control/seat semantic operations |
| P3 | Resolve live binding and sample coordinate/available observations |
| P4 | Resolved target, bounded demand and effect envelope |
| P5 | Grant, choose permitted plan |
| P6 | N bounded physical substeps; consume grant once; copied work/contact data |
| P7 | Report work/heat/load evidence to Energy/Damage |
| P8 | Disable/revoke/remap affected capability and joints |
| P9/P10/P11 | Final validity, coherent tick commit, scope-safe diagnostics/events |

No per-machine independent clock or native callback rule execution. Full checkpoint includes required device state, semantic mechanical coordinates/zero and multi-turn state if used, config, condition and all related owner control/signal/energy/physics continuation. Tick-local grant/evidence settled at boundary baseline. Derived mappings rebuilt, no raw handles or external UI state. Scoped diagnostics requested target vs actual response, grant/settled energy, saturation/unavailable and work/load quality; limited state cannot invent hidden contacts or available power. 6.25–27 state and scope.

## 10. Verification gates

| Future test | Expected result |
| --- | --- |
| Same device command from external sources | Same semantic operation, headless closure |
| Wheel/chassis direct drive on real solver | Motion from actual contact and bounded torque |
| Rotary/linear/servo limits, signs and axes | No pose overwrite, effort bound verified |
| Passive spring/damper and limits | Stable behavior, no duplicated force or created energy |
| Stall / external backdrive / zero rate | Explicit loss/braking policy, no free work |
| Grant with high external disturbance | Verified conservative work envelope or critical gate fails |
| Substeps N=1/2/4 | Grant not reused; consistent causal work accounting |
| Native motor vs explicit effort | No duplicate actuation, supported evidence |
| Gear ratio / reflected load / reverse motion | Coherent speed/torque/power; unsupported paths reject |
| Mathematical loop / conflicting drivers | Explicit unsupported config, no unbounded solver |
| Steering/suspension/rough terrain/high mass ratio | Real stability and meaningful load behavior |
| Multi-operator/automation/revoke | Authorized resolved channel, no incidental overwrite |
| Seat enter/exit/destruction | Correct occupancy, mass, damage and revision |
| Split/rebuild joint | Stable device state, preserved reference/target or unavailable |
| Limited data / restore | No hidden facts, valid continuation |
| W1/W2/W3 and repeated edits | Measured costs and native resource stability |

Planned only. Critical work budget, feedback and native controller/joint capabilities unresolved; actual SDK/version 9, early experiments 8 and 11/13. 6.19 energy ledger, 6.20 control mapping/arbitration, 6.21 condition/damage, 6.22/23 environment/modes, 6.25–27 state/scope, 6.39/41/42 verification. No final gear solver, vehicle parameters or catalog implementation promise.

## 11. Risk register

| ID | Risk | Priority | Gate |
| --- | --- | --- | --- |
| ARCH-MACHR01 | Machine class/category grants artificial capabilities | Critical | 6.41/12 |
| ARCH-MACHR02 | Mechanical axis/coordinate/reference incorrect | Critical | 11 |
| ARCH-MACHR03 | Actuator effort applied twice or missing reaction | Critical | 11 |
| ARCH-MACHR04 | Native motor limits/feedback unsupported | Critical | 8/9/11 |
| ARCH-MACHR05 | Actual work exceeds granted energy | Critical | 6.19/8/11 |
| ARCH-MACHR06 | Target speed assumed actual bound | Critical | 6.19/11 |
| ARCH-MACHR07 | Stall/backdrive/regen double count or free energy | Critical | 6.19/11 |
| ARCH-MACHR08 | Grant reused per substep | Critical | 6.19/11 |
| ARCH-MACHR09 | Transmission duplicates contact or loses reflected load | Critical | 8/11 |
| ARCH-MACHR10 | Cyclic mechanical coupling unbounded/inconsistent | Critical | 11/13 |
| ARCH-MACHR11 | Wheel contact/traction unstable or artificial duplicate | Critical | 8/11 |
| ARCH-MACHR12 | Spring/servo/limits create unstable or free motion | Critical | 11 |
| ARCH-MACHR13 | Physical and control/energy topology conflated | Critical | 6.19/20 |
| ARCH-MACHR14 | Unauthorized control or incidental arbitration | Critical | 6.20/23 |
| ARCH-MACHR15 | Seat occupancy/mass/hit representation inconsistent | Critical | 6.21/11 |
| ARCH-MACHR16 | Joint remap loses device reference/state | Critical | 6.17/11 |
| ARCH-MACHR17 | Disabled or revoked device continues effect | Critical | 6.21/11 |
| ARCH-MACHR18 | Diagnostic/limited calculation fabricates data | Critical | 6.27/7 |
| ARCH-MACHR19 | Recovery refills health/resources or rewinds world | Critical | 6.23/26 |
| ARCH-MACHR20 | Missing servo/control continuation after restore | Critical | 6.25/26 |
| ARCH-MACHR21 | Advanced mobility/gearbox scope expands MVP | High | 6.42 |
| ARCH-MACHR22 | Cross-domain imports become cyclic | High | 6.41/12 |
| ARCH-MACHR23 | Excessive per-device queries/allocations/solver cost | High | 13 |
| ARCH-MACHR24 | Numerical gains/efficiencies/loss limits uncalibrated | High | 6.19/11 |
| ARCH-MACHR25 | Mathematical reference mistaken for actual SDK proof | High | 9/11 |
| ARCH-MACHR26 | Unclear multi-turn/zero-rate representation | High | 11/39 |

26 records, 20 critical and 6 high, all open; overlaps prior design risks possible.

## 12. Result

25 decisions ARCH-MACH01–25. Independently selected stable part/capability device identity, direct-drive and physical wheel baseline candidates, explicit generalized mechanical coordinate and effort, grant-before-effect work envelope requirement, optional simple transmission policy, single effective control writer, owner separation for seats/mapping/energy, and local device remap. Critical blockers to implementation confidence: actual Rapier bounded actuation and work evidence, disturbance bound, wheel/contact/servo stability, mass/seat representation and energy accounting. No final numerical parameters, native capability proof or advanced mobility implementation. No source/config/install/tests or Blind changes. Next: 6.19 Energy Architecture.
