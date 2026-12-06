# 6.20 — Signals & Automation

**Проект:** Rivet Paradox.
**Блок:** Gameplay Systems Architecture, 6/10.
**Дата:** 2026-12-07.
**Статус:** проектирование, не реализация. MVP declarative configuration; programmable runtime deferred.
**План:** [Architecture Plan](00-architecture-plan.md).
**Основания:** [Logic & Automation GDD](../02-game-design/09-logic-and-automation.md), [MVP](../02-game-design/17-mvp.md), [Definitions](12-game-definitions-and-catalog.md), [Participants](13-participants-commands-and-events.md), [Systems](14-game-systems-and-execution.md), [Character](15-character-and-world-interaction.md), [Structural Graph](17-structural-graph-and-assemblies.md), [Machines](18-machines-and-mechanical-systems.md), [Energy](19-energy-architecture.md).
**Reference:** [Blind feature/engine-math at 3e3d64f](https://github.com/djakuzi/blind/tree/3e3d64f432d3e6e10d171dac9931103df0db9dd5), read-only.

## 1. Scope and evidence

GD-LA01–16 approve hybrid logic, typed signals, hybrid transmission, multi-level logic/programming, sensors/controllers, controlled execution, bounded memory, triggers/timers, feedback, arbitration, isolation, diagnostics and reusability. GD-MVP10 explicitly defers full visual/text programming. Blind [game-flow](https://github.com/djakuzi/blind/blob/3e3d64f432d3e6e10d171dac9931103df0db9dd5/docs/game/sections/game-flow.md) establishes headless rules, semantic commands/held actions, bounded state/history and scoped information. No implemented RP logic runtime established. Adopt boundaries, not an imaginary existing controller implementation. Alternatives: immediate recursive propagation, universal script engine, only manual mappings, typed registered graph with declarative capabilities and explicit arbitration. Select last. Signal kinds/timing and policies below are architectural choices, not previously approved numerical balancing.

## 2. Invariants

Signal data != authorization != physical effect != energy. Independent physical, energy and signal networks. No same-tick recursive evaluation. Frozen prior output reads, staged next output writes, coherent commit. Explicit source/channel eligibility and one effective actuator request. Bounded memory and computation, logical time only. No UI, external input devices, transport, arbitrary scripts or direct world mutation from logic. Unknown input not zero/false. Full state distinct from reusable config and scoped projection.

## 3. Decision register

| ID | Direction |
| --- | --- |
| ARCH-AUTO01 | Owner boundaries |
| ARCH-AUTO02 | Signal value model |
| ARCH-AUTO03 | Endpoint and link identity |
| ARCH-AUTO04 | Signal graph and transport |
| ARCH-AUTO05 | Registered execution |
| ARCH-AUTO06 | Cycles and causality |
| ARCH-AUTO07 | Sample validity and lifetime |
| ARCH-AUTO08 | Fan-in and signal conversion |
| ARCH-AUTO09 | Sensor capability |
| ARCH-AUTO10 | Controller capabilities |
| ARCH-AUTO11 | Direct control mapping |
| ARCH-AUTO12 | Control request identity |
| ARCH-AUTO13 | Arbitration policies |
| ARCH-AUTO14 | Revocation and stale signals |
| ARCH-AUTO15 | Energy handshake |
| ARCH-AUTO16 | Memory and reset |
| ARCH-AUTO17 | Trigger semantics |
| ARCH-AUTO18 | Game-time timers |
| ARCH-AUTO19 | Feedback candidate |
| ARCH-AUTO20 | Bounded execution and program scope |
| ARCH-AUTO21 | Failure and topology lifecycle |
| ARCH-AUTO22 | Diagnostics and reusability |
| ARCH-AUTO23 | Tick, state and recovery |
| ARCH-AUTO24 | File organization and dependencies |
| ARCH-AUTO25 | Verification and handoff |

### 6.20.1. Owner boundaries (ARCH-AUTO01)

Alternatives: Signals mutates actuators; universal automation engine.

**Принято:** Signals owns typed ports, links, committed output samples and transport validity. Automation owns sensor sampling, controller evaluation, memory, timers, triggers, mapping and arbitration. Participants owns bindings/held intent, Machines owns actuator semantics, Energy owns grants/settlement, World/Physics own technical observations, Construction physical topology, Damage condition. Composition passes narrow owner facts/operations. Signals never imports Automation runtime; no direct access to Game internals from a controller. Blind headless semantic commands and scope are reference, not a ready programmable runtime.

Основания: GD-LA01/03/06/14; ARCH-SYS19; ARCH-MACH17/18; Blind game-flow.

### 6.20.2. Signal value model (ARCH-AUTO02)

Alternatives: Untyped numbers; JavaScript truthiness; arbitrary object payload.

**Принято:** Select Boolean and finite bounded Number as initial MVP candidates, with explicit port semantic quantity/unit and range (including dimensionless normalized control). Distinguish value false/0 from unavailable. No implicit boolean-number/unit conversion; explicit supported converter/mapping with documented normalization. Vector, Event, Reference and Structured Data are future typed capability families, not required generic payload support. References never confer access; bounded copied semantic values only, no native refs/functions. Reject NaN, infinity, unknown kind and invalid range at boundary; internal overflow handled explicitly as device fault or Game invariant fault according to provenance.

Основания: GD-LA02; GD-MVP10; ARCH-DEF12/13; ARCH-MATH04/06.

### 6.20.3. Endpoint and link identity (ARCH-AUTO03)

Alternatives: Array index port; mount is signal link; group ID identifies controller.

**Принято:** Stable endpoint (entityId, capabilityKey, portKey), exact descriptor revision, input/output direction, kind/quantity/range, supported fan-out/fan-in and transmission policy. Canonical directed signal edge with independent stable tSignalLinkId and timeline allocator. No automatic signal connection through physical or electrical links. Validate source/target existence and active capability, direction, compatibility, occupancy, geometry if link requires it, and authorized configuration. Stable port keys survive reorder, reconfiguration removing an occupied port rejects or explicit migration. No blanket prohibition of self-feedback: valid distinct input/output endpoints on same device supported by registered delay.

Основания: GD-LA03; ARCH-DEF12; ARCH-BUILD13/16; ARCH-STRUCT18.

### 6.20.4. Signal graph and transport (ARCH-AUTO04)

Alternatives: Recursive forwarding through arbitrary cable nodes; wireless is multiplayer networking.

**Принято:** Directed multigraph of semantic output→input links, adjacency derived. Baseline direct and wired logical links are passive logical delivery within a tick from frozen previous committed output; cable geometry/length/condition only if declared, no delay per passive segment by default. A splitter/fan-out can be explicit output links within limits; internal pass-through that transforms or evaluates is a registered block. If passive junction routing is later needed, define bounded path semantics; no recursive live propagation. In-world transmitter/receiver later explicit range/channel/access/power/delay; no external socket or transport semantics. Link fan-out does not create physical work or energy.

Основания: GD-LA03; ARCH-DEF12; ARCH-SYS11; GD-E06.

### 6.20.5. Registered execution (ARCH-AUTO05)

Alternatives: Evaluate until stable; topological immediate updates; delay every wire.

**Принято:** For logical tick k from boundary k−1, P3/P4 reads committed outputs S[k−1] and coherent eligible topology/config after P2. Each eligible block evaluates at most once in P5b from frozen inputs/observations and prior memory, writes candidate S[k] and memory M[k] privately. No downstream reading pending outputs until next logical tick. One tick delay per evaluated block, not per passive link; direct authorized held control mapping may drive current P6 without graph delay only through explicitly configured direct path. Commit at P11, discard pending on uncommitted fault. Order independent of other block writes; stable IDs for diagnostics and bounded processing. No bitwise determinism guarantee.

Основания: GD-LA08/12; ARCH-SYS10/11/13; ARCH-TIME08; ARCH-MACH17.

### 6.20.6. Cycles and causality (ARCH-AUTO06)

Alternatives: Reject every feedback loop; infinite same-tick convergence; mutate read buffer in place.

**Принято:** Cycles in registered graph including self-feedback are valid since all reads use old boundary samples, no algebraic recursion. Initialize explicit typed reset/unavailable sample, memory and timer defaults, no fabricated sensor measurement. Feedback may oscillate or be unstable; architecture ensures bounded evaluation, not physical stability. Acyclic combinational optimization deferred: would change latency/power/causal contract and requires explicit approved revision, not opportunistic skip of delay. Example NOT feedback initialized false toggles each evaluated tick when powered.

Основания: GD-LA08/09/12; ARCH-SYS11; ARCH-PR17.

### 6.20.7. Sample validity and lifetime (ARCH-AUTO07)

Alternatives: Use zero for no signal; keep actuator command forever after producer loss.

**Принято:** Sample contains discriminated available value or unavailable reason, producedTick and validity contract. Baseline powered computed outputs valid for next consumption tick only unless device explicitly defines persistent passive output or bounded lease; every active tick renews or publishes unavailable. Disconnection, source destruction, revoked capability/control or invalid semantic target invalidates affected route immediately at safe boundary, even with old sample. Power grant shortage in current P5b prevents new powered output; previously earned valid sample may be consumed this tick under registered contract, unless explicit owner safety inhibition suppresses current actuation. No reallocation from suppression. Current power loss never silently holds stale output indefinitely. Distinguish no connection, unavailable measurement, disabled, stale and insufficient scope; public reasons scope safe.

Основания: GD-LA02/05/09/13; ARCH-SYS10–13; ARCH-ENER13; ARCH-MACH18.

### 6.20.8. Fan-in and signal conversion (ARCH-AUTO08)

Alternatives: Last writer wins; arithmetic coercion; merge by arbitrary edge order.

**Принято:** Default one incoming link per input; output fan-out allowed within bounded limit. Multi-input combining only explicit supported capability or combiner block, not implicit wire mixing. Boolean OR/AND or numeric sum/min/max candidates with typed ranges/units and defined unavailable-input rule; numeric sum finite with explicit saturation only where contract allows. Stable ordering for nonassociative floating computation. Control arbitration separate from generic signal combining. Source link identity and provenance preserved for diagnostics, not raw pointers.

Основания: GD-LA02/03/04/13; ARCH-DEF12; ARCH-MACH18.

### 6.20.9. Sensor capability (ARCH-AUTO09)

Alternatives: Universal query world; visual raycast; hidden data treated as absent.

**Принято:** Sensor descriptor declares measurement kind, local pose/frame, range/filter/accuracy, period, input energy requirement and output contract. P3 sample coherent semantic/physical observations via owner ports, not renderer or arbitrary ECS access; candidate speed, distance, energy/temperature/condition sensors where MVP requires. Missing target vs out-of-scope vs unsupported observation distinct internally; detection false only when sufficient information establishes absence. No measurement grants authority or reveals hidden data beyond Game sensor rule. Observation retained as private candidate, powered output only after grant, no free publication. Expensive sensor queries bounded by admitted workload, no every-frame execution.

Основания: GD-LA05; ARCH-SYS10; ARCH-PHY15; ARCH-PCE17; ARCH-ENER09.

### 6.20.10. Controller capabilities (ARCH-AUTO10)

Alternatives: User JS function stored in definition; dedicated class for each machine.

**Принято:** Built-in trusted evaluators registered by explicit supported kind, typed immutable config and bounded state; evaluate inputs/observation/prior memory/tick context to candidate outputs and next memory, no direct side effects. Initial configurable mapping, switch/threshold or simple logic only as actual MVP catalog needs; arithmetic/comparator/timer/feedback blocks candidates. Stateless operation ordinary function, stateful owner-local record; no mandatory base Controller inheritance or universal VM. Definition descriptor not executable user function, config validation owner-owned. Validate output type/range and candidate memory before commit.

Основания: GD-LA01/04/06/07; GD-MVP10; ARCH-DEF07/13; ARCH-SYS13.

### 6.20.11. Direct control mapping (ARCH-AUTO11)

Alternatives: Keyboard binding in Game; direct path secretly bypasses configured graph.

**Принято:** Mapping is bounded semantic source channel→target actuator or signal input/output relation, configured scale/invert/offset/deadzone/clamp where supported with explicit units and finite parameters. Direct path uses final held value after P2 and current binding revision in P4, no graph delay; signal path must pass registered block semantics. Do not automatically create direct bypass when linked control unavailable. Example signed throttle/steering mapping left=clamp(t−s), right=clamp(t+s) is candidate configuration only; actual motion belongs Machines. Game validates scope/permissions on configuration and every effective use, no physical key codes or input events. Discrete tap separate from continuous channel.

Основания: GD-LA06/13; ARCH-PCE14/15; ARCH-MACH17; ARCH-CHAR21.

### 6.20.12. Control request identity (ARCH-AUTO12)

Alternatives: Fake participant for autonomous controller; trust source label; command equals effect.

**Принято:** Control request carries stable target entity/capability/channel, typed target value, semantic source identity (participant binding revision or configured controller/capability plus valid publication), tick and valid lifetime; source metadata is gameplay identity, not transport role. Validate source authorization, active device/capability, current topology and mode before arbitration; controller may address only configured allowed channels/ports. Stale/invalid request cannot win. Safety inhibition from explicit game rule is separate constraint, cannot be forged via ordinary signal priority. No unrestricted execute arbitrary command interface.

Основания: GD-LA01/06/13/14; ARCH-PCE04–06; ARCH-MACH18; ARCH-DEF07.

### 6.20.13. Arbitration policies (ARCH-AUTO13)

Alternatives: Last writer wins; always manual override; universal emergency priority.

**Принято:** After filtering eligible requests, resolve one effective value per actuator channel per tick. Baseline single source; multiple sources only explicit policy: exclusive, configured priority, or bounded supported mixing. Exclusive conflict rejects configuration where known, otherwise neutral with diagnostic; priority equal top requests conflict unless configured explicit deterministic tie policy, no incidental ordering. Manual/automation precedence configurable rather than inherent. Mixing candidate normalized weighted sum or bounded sum with explicit neutral/absent rule and compatible units, saturation/rate policy. Device-defined safety inhibit is hard eligibility constraint before effects, not globally privileged arbitrary source. No allowed request → device-declared safe neutral/coast/brake request; powered braking still requires budget. Energy allocation independent of control precedence.

Основания: GD-LA13; ARCH-MACH05/18; ARCH-ENER11; ARCH-SYS13.

### 6.20.14. Revocation and stale signals (ARCH-AUTO14)

Alternatives: Unbind participant but latched direct mapping keeps driving indefinitely.

**Принято:** P2 revoke held binding and associated direct requests immediately; invalidate downstream commands carrying that revoked authorization. Distinguish sampled control as ordinary data from delegated authority: a previously latched numeric value alone grants no permission, automated control has its own authorized configuration. For binding-scoped command pipelines preserve authorization provenance/lease and invalidate affected requests upon revoke; do not recursively cancel unrelated autonomous devices or data-only sensor history. Explicit safe neutral policy, P8 destruction/protection invalidation before next tick, no implicit control handover. Recheck safety at P6 where relevant; suppress not substitute new unbudgeted action.

Основания: ARCH-PCE05/06/14; ARCH-CHAR21/23; ARCH-MACH18/20; GD-LA13.

### 6.20.15. Energy handshake (ARCH-AUTO15)

Alternatives: Evaluate powered logic before grant; free sensor computation output; recursively allocate on result.

**Принято:** P4 prepare bounded compute/sample/transport demand for supported powered capabilities from eligible frozen inputs and scheduled work, and actuator demands from already resolved current targets. P5 Energy grants according to ordinary configured allocation; P5b evaluate permitted blocks only when minimum/indivisible cost met, or explicitly supported degradation. Stage outputs/memory and actual bounded consumption evidence; P7 settle once. Passive/unpowered logic only when descriptor explicitly allows. Current new output cannot initiate new P6 unbudgeted demand; next tick only. If denied grant, do not advance powered program memory or pretend new reading; publish defined unavailable or explicit passive fallback. Computational query work itself bounded separately from in-game energy; no claim CPU energy equivalence.

Основания: GD-LA08/14; GD-E05/07; ARCH-SYS12/13/16; ARCH-ENER09/13/15.

### 6.20.16. Memory and reset (ARCH-AUTO16)

Alternatives: Unbounded JS objects; reset controller on group change; serialize closure.

**Принято:** Per capability bounded typed state owned by Automation: registers, prior eligible samples, finite counters, sequence step and timer facts as needed. Separate immutable definition/config from live memory. Initial defaults explicit, memory retained on semantic part transfer/remap and baseline power interruption; powered computation frozen until eligible, not automatically reset. Explicit reset/config migration operation validated P2; damage reset only by defined rule. No function/closure/global mutable memory; counters bounded with explicit overflow handling, no unbounded history. Restore exact required state and revision, not init defaults.

Основания: GD-LA09/16; ARCH-CHAR17; ARCH-STRUCT18; ARCH-MACH23; ARCH-GAME13.

### 6.20.17. Trigger semantics (ARCH-AUTO17)

Alternatives: Boolean true repeats one-shot every tick; callback chains; replay edge on reconnect.

**Принято:** Separate level condition from discrete activation. Baseline threshold/edge trigger compares prior valid sampled state and current valid input at evaluation, initial or reacquired valid sample establishes baseline without synthetic rising edge unless explicit trigger config; invalid sample resets comparison validity. Rising/falling transition produces at most one bounded occurrence per evaluation. Event signal family deferred unless needed; candidate occurrence identity with producing tick and sequence, bounded fan-out/queue and per-consumer once semantics. Current emitted occurrence available next tick, no synchronous callback cascade; Game domain events consumed as bounded authorized facts from prior committed boundary, not public subscriber callbacks. Discrete actuator action requires owner validation/cost and unique causal identity, never repeat per substep.

Основания: GD-LA10; ARCH-PCE18/23; ARCH-SYS11/15; ARCH-ENER09.

### 6.20.18. Game-time timers (ARCH-AUTO18)

Alternatives: setTimeout; Date.now; replay accumulated callbacks after power loss.

**Принято:** Integer logical ticks, not system time. Duration configuration converts seconds to ticks via explicit rounding (ceil for not-before delay; verify safe integer), interval positive, bounded nextDueTick, checked arithmetic. Timer clock policy explicit: passive scheduled timer measures game ticks even if output unavailable; powered run-time timer advances only eligible granted evaluations. Baseline powered interval counts active ticks, no catch-up burst on outage; elapsed passive schedule skips missed emissions under documented policy, no repeated catch-up. Global Game pause stops both since ticks stop. Reset/stop/reconfigure and restore preserve defined state; no per-device independent scheduler or wall clock.

Основания: GD-LA11; ARCH-TIME; ARCH-SYS06/20; ARCH-GAME13.

### 6.20.19. Feedback candidate (ARCH-AUTO19)

Alternatives: PID mandatory; unbounded integral; assume stable from fixed step.

**Принято:** Support basic threshold/hysteresis feedback where required; PID remains optional candidate after actual delay/physics tests. If used, e=target−measured, bounded output Kp e+Ki integral+Kd derivative with explicit units/sample interval, bounded integral/anti-windup based on actual saturation/availability, derivative initialization/filter if needed and no update on invalid measurement or denied power. Registered delay affects stability: sensor sample at tick k publishes boundary k, controller reads k+1 publishes k+1, actuator consumes k+2. No guarantee of target attainment or stability under energy/actuator limits. Test delay, hysteresis, power dropout, feedback and external disturbances; no final gains/thresholds.

Основания: GD-LA12; ARCH-SYS11; ARCH-MACH05/09; ARCH-ENER14.

### 6.20.20. Bounded execution and program scope (ARCH-AUTO20)

Alternatives: eval/new Function; arbitrary JS sandbox by convention; timeout based on wall time.

**Принято:** MVP no user code execution, only validated declarative configuration of trusted fixed evaluators. Bound graph size, link fan-out, per-device state, sensor query count, pending occurrences and aggregate scheduled work; reject over-limit configuration before mutation; unavoidable integrity failure follows Game fault policy, no frame-time dependent skipping. Future visual/text programming requires separately reviewed data-only bounded instruction model/interpreter or verified isolation with capability allowlist, deterministic instruction/memory/event budgets and explicit failure semantics; no browser/network/file/ambient globals, no direct Game access, no eval, no language/VM/dependency selection now. Do not treat static TS types as sandbox.

Основания: GD-LA07/14; GD-MVP10; ARCH-SYS20/21; ARCH-CO07.

### 6.20.21. Failure and topology lifecycle (ARCH-AUTO21)

Alternatives: Broken cable clears all controller state; controller fault faults every game by default.

**Принято:** P2 config/link changes and P8 break/destruction update canonical topology, invalidate derived adjacency, samples/routes and affected authority before dependent reads. Keep memory for surviving semantic capability; physical split alone does not sever signal links, validate actual endpoint/link rule. Expected invalid user config rejects without mutation. Supported device-level evaluation errors (invalid observation, denied budget, declared numeric operation failure) stage typed unavailable/fault status and specified memory policy without corrupting world. Unexpected invariant failure or partial mutation faults Game, not silently swallowed. No automatic free reset/repair on remap.

Основания: ARCH-SYS07–09/21; ARCH-STRUCT18; ARCH-ENER21; GD-LA14.

### 6.20.22. Diagnostics and reusability (ARCH-AUTO22)

Alternatives: Global debug view of hidden graph; copy live memory into every blueprint.

**Принято:** Scoped read-only diagnostics include available signal sample/tick/quality, port/link status, controller state summary, trigger/timer status, demand/grant, arbitration result/reason and configured limits. Bounded trace/history optional, no full-world debug leak or arbitrary external stepping. Templates/Blueprint describe configuration, typed port keys and remappable local references, exact revision/dependencies; not live authority, current memory, grant or physical resources by default. Import validates known kinds/size/relationships and rebinds under Game rules, full checkpoint distinct. No visual editor dependency.

Основания: GD-LA15/16; ARCH-GAME15/17; ARCH-DEF14/17; ARCH-PCE17.

### 6.20.23. Tick, state and recovery (ARCH-AUTO23)

Alternatives: Persist only output values; restore pending uncontrolled callbacks.

**Принято:** P1 timers/mode; P2 configure/connect/reset/bind; P3 freeze input snapshot and sample; P4 resolve direct/latched control and demands; P5 grant; P5b stage next logic output/memory; P6 current authorized effects; P7 settle cost; P8 invalidate destroyed/revoked links/samples/requests; P9/10 verify final candidate; P11 publish latch and outcomes. New outputs invalidated by same-tick destruction cannot become valid committed samples. Full checkpoint canonical config/links/allocators, committed samples with validity/provenance, memory/timers/prior trigger baselines, pending authorized occurrence state, required binding/energy/physical state. No open tick-local candidates at boundary baseline; derived graph rebuilt. Limited scope cannot invent hidden input, authority or controller state, unsupported calculation explicit. Incarnation change invalidates old external references.

Основания: ARCH-SYS04–22; ARCH-GAME13–16; ARCH-ENER23; ARCH-MACH23.

### 6.20.24. File organization and dependencies (ARCH-AUTO24)

Alternatives: Signals imports Automation while Automation imports Signals; global shared logic manager.

**Принято:** Two owner-local modules: signals value/ports/network/samples/delivery, automation sensors/controllers/memory/triggers/timers/mapping/arbitration/execution/diagnostics. Automation uses narrow Signals read/stage operations/contracts; Signals no Automation runtime. Other owners supply facts and consume resolved requests through composition, no reverse Machine/Energy imports. Immutable definitions and semantic IDs lower leaves; no root self barrel, no mandatory future programming files. Abstract DAG and file paths below, 6.41 reconciles actual graph.

Основания: ARCH-GAME19/20; ARCH-MD14/18; ARCH-SYS23; ARCH-MACH24.

### 6.20.25. Verification and handoff (ARCH-AUTO25)

Alternatives: Claim working feedback/VM from diagrams; expand MVP.

**Принято:** GD-MVP10 basic signals/configurable control unchanged. Verify Boolean/Number compatibility, one-tick registered boundaries, cycles, direct vs signal path, stale/revoked output, energy denial, deterministic arbitration, triggers/timers, memory/restore, topology changes, scope and aggregate workload. Actual fixed step latency and feedback stability with real solver remain open. No user-code runtime, final catalog, numeric gains, queue/graph limits or programming language selected. No source/config/install/tests/Blind changes. 6.21 combat uses discrete/held actions and arbitration; 6.22 sensors/anomalies; 6.24/25–27 descriptions/state; 6.29/35 Client mappings; 6.39/41/42 verification; 8/11/13 implementation evidence.

Основания: GD-MVP10/18; GD-LA01–16; ARCH-PR17/18.

## 4. File layout and dependencies

Projected paths, not scaffolding.

```text
game/src/
├── signals/
│   ├── value/
│   │   ├── signalValue.types.ts
│   │   └── validateSignalValue.ts
│   ├── ports/
│   │   ├── signalPort.types.ts
│   │   └── resolveSignalPort.ts
│   ├── network/
│   │   ├── signalLink.types.ts
│   │   ├── signalNetwork.ts
│   │   ├── validateSignalLink.ts
│   │   └── prepareSignalNetworkChange.ts
│   ├── samples/
│   │   ├── signalSample.types.ts
│   │   ├── signalSampleRegistry.ts
│   │   ├── stageSignalOutputs.ts
│   │   └── commitSignalOutputs.ts
│   ├── delivery/
│   │   ├── resolveSignalInput.ts
│   │   └── invalidateSignalSamples.ts
│   └── index.ts
└── automation/
    ├── sensors/
    │   ├── sensor.types.ts
    │   ├── sampleSensor.ts
    │   └── prepareSensorOutput.ts
    ├── controllers/
    │   ├── controller.types.ts
    │   ├── controllerRegistry.ts
    │   ├── evaluateController.ts
    │   └── validateControllerConfig.ts
    ├── memory/
    │   ├── logicMemory.types.ts
    │   └── logicMemoryRegistry.ts
    ├── triggers/
    │   ├── trigger.types.ts
    │   └── evaluateTrigger.ts
    ├── timers/
    │   ├── logicTimer.types.ts
    │   └── advanceLogicTimer.ts
    ├── mapping/
    │   ├── controlMapping.types.ts
    │   ├── validateControlMapping.ts
    │   └── resolveControlMapping.ts
    ├── arbitration/
    │   ├── controlRequest.types.ts
    │   ├── validateControlRequest.ts
    │   └── resolveControlArbitration.ts
    ├── execution/
    │   ├── automationExecution.types.ts
    │   ├── prepareAutomationDemand.ts
    │   ├── evaluateAutomation.ts
    │   └── commitAutomationState.ts
    ├── diagnostics/
    │   ├── automationDiagnostic.types.ts
    │   └── getAutomationDiagnostics.ts
    └── index.ts
```

41 candidate TS paths. Timer/trigger/sensor files only if actual supported capability requires; no empty future scaffolds. No visual or textual programming runtime directory now. Definitions/capabilities declares immutable port and evaluator kind vocabulary; no duplicate runtime store. Signals sample registry stores committed outputs, pending outputs separately owned within tick. Automation controller registry holds runtime config/state association; memory registry is canonical memory, not duplicated controller memory fields. Game systems call owner operations at safe boundaries.

| Importer | Allowed providers (abstract) |
| --- | --- |
| Signals index | delivery, samples, network, contract leaves |
| delivery | network read, sample read/stage invalidation, signal leaves |
| samples / network | signal leaves and lower contracts, no reciprocal runtime import |
| signal leaves | lower definition/identity/value contracts |
| Automation index | execution, mapping/arbitration, diagnostics, contract leaves |
| execution | sensors/controllers/memory/triggers/timers, mapping/arbitration, Signals narrow API, lower ports |
| evaluators | automation leaves, supplied inputs; no Game/world mutation API |
| mapping/arbitration | automation leaves, lower authorization facts |
| diagnostics | read-only owner facts/contract leaves |
| automation leaves | signal leaves where needed, lower contracts |

```mermaid
flowchart TD
 AI[Automation index] --> X[Execution]
 AI --> A[Mapping and arbitration]
 AI --> D[Diagnostics]
 X --> V[Evaluators and memory]
 X --> A
 X --> SI[Signals index]
 X --> AT[Automation leaves]
 V --> AT
 A --> AT
 D --> AT
 AT --> ST[Signal leaves]
 AT --> L[Lower owner contracts]
 SI --> R[Delivery]
 SI --> N[Network]
 SI --> S[Samples]
 R --> N
 R --> S
 R --> ST
 N --> ST
 S --> ST
 ST --> L
```

Composition passes narrow Energy grants, Machines interface facts, Participants binding/permission, World/Physics observation and Damage eligibility. No Machines→Automation→Machines or Energy→Automation→Energy cycle. Actual file closure and type cycles 6.41. No new dependency.

## 5. Typed signal contract

Illustrative candidates, not final signatures:
```ts
type tSignalValue =
  | { readonly kind: 'boolean'; readonly value: boolean }
  | { readonly kind: 'number'; readonly value: number };

interface iSignalEndpoint {
  readonly entityId: tEntityId;
  readonly capabilityKey: string;
  readonly portKey: string;
}

type tSignalSample =
  | { readonly kind: 'available'; readonly value: tSignalValue;
      readonly producedTick: number }
  | { readonly kind: 'unavailable'; readonly reason: tSignalUnavailableReason;
      readonly producedTick: number };
```

Actual available sample also carries required validity interval and semantic provenance; port descriptor carries quantity/unit/range. A boolean false is valid data, not absence. Numeric zero is valid, not power denial. NaN/infinity invalid. No automatic number/boolean conversion or incompatible unit connection. Default input one link; explicit combiner handles multiple values with missing policy and bounded range. Fan-out bounded. Event/vector/reference/structured value kinds only with actual reviewed schema and bounds; no generic arbitrary JSON payload. Typed reference never authority.

## 6. Registered timing

For tick k, prior committed state S[k−1], memory M[k−1]:

```
input[k] = deliver(S[k-1], eligibleTopology[k])
(outputCandidate[k], memoryCandidate[k]) =
  evaluate(input[k], observation[k], M[k-1], config[k], grantedBudget[k])
S[k], M[k] = validated coherent commit at P11
```

P2 topology/authorization changes apply before input sampling. Frozen snapshot excludes invalidated samples. Stage writes separately; never read newly produced output in another block during same evaluation pass. Passive cable delivery adds no extra registered delay. Each evaluated block adds one boundary delay before downstream consumption. At candidate 60 Hz, one boundary interval ≈16.67 ms.

| Tick | Sensor | Controller | Actuator |
| --- | --- | --- | --- |
| k | Sample observation, stage output | Reads earlier sensor value | Uses earlier resolved target |
| k+1 | New sample | Reads sensor output k, stages target | Uses prior controller output |
| k+2 | New sample | Next evaluation | Consumes target from k+1 |

This is two tick intervals from sensor sample to actuator use, about 33.3 ms at candidate 60 Hz, excluding other sampling/physical response delays. Direct semantic held mapping configured explicitly can act during current tick without signal traversal. No hidden direct bypass if graph input unavailable. Feedback cycles bounded by registered reads; NOT self-feedback initial false alternates each tick, not infinite same-tick computation. Stability is not guaranteed. Combinational optimization deferred because it changes causal/energy semantics.

### Validity and authorization

Previous powered output earned at boundary may be consumed for next tick if its route, source capability and authorization remain eligible. Powered output normally expires after that tick unless explicitly supported persistence/lease. P5 denial prevents fresh powered output, yields unavailable next boundary; memory frozen baseline. Explicit safety inhibition can suppress already planned effect, never authorize new unbudgeted effect. P2 disconnection/revocation/destroyed target invalidates affected eligibility before sampling; P8 destruction invalidates next-boundary pending samples. Data-only numeric history is not delegated participant authority. Binding-scoped control requests preserve relevant binding revision/lease; ordinary automated control requires its own authorized configuration. No stale command after revoked authority; unrelated autonomous sources not disabled.

## 7. Control mapping and arbitration

Illustrative contract candidates:
```ts
interface iControlTargetRef {
  readonly entityId: tEntityId;
  readonly capabilityKey: string;
  readonly channelKey: string;
}
type tControlSource =
  | { readonly kind: 'participant'; readonly participantId: tParticipantId;
      readonly bindingRevision: number }
  | { readonly kind: 'controller'; readonly entityId: tEntityId;
      readonly capabilityKey: string };
```

Actual request includes target, typed value, tick/lifetime, configured source authorization/provenance. No transport source discriminator. Resolve allowed inputs after P2, reject unauthorized or stale values, then explicit policy per target channel.

| Policy | Resolution |
| --- | --- |
| Exclusive | Exactly one eligible source; ambiguous runtime conflict yields declared neutral and diagnostic |
| Priority | Highest configured eligible priority; equal top priority needs explicit tie rule, otherwise conflict |
| Mix | Explicit compatible bounded sum/weighted combination, missing-input and normalization rules |
| No valid source | Device-defined safe neutral/coast/brake intent, powered brake needs grant |
| Safety inhibition | Explicit owner eligibility constraint, not user-provided priority |

No universal manual override or emergency source priority assumed. Configuration conflicts rejected where knowable. Example manual .8, automation -.4: exclusive conflict→neutral; manual-priority .8; automation-priority -.4; additive normalized mix .4. These are control targets, not velocity or force. Direct mapping scale/invert/offset/deadzone/clamp only as supported; e.g. left=clamp(throttle−turn), right=clamp(throttle+turn). Arbitration yields one resolved target; Machines and Energy still determine admissible operation. Signal combiners not actuator arbitration. No last-writer-wins.

## 8. Sensors, evaluation, memory and timing

P3 obtains bounded observations from owner ports under sensor capability, range, filters and availability. Powered output staged only after P5 grant, actual cost evidence P7. Query computation budget independent of in-world energy. Sensor false detection only if sufficiently observed; limited hidden scope unknown. Built-in evaluator reads frozen typed input/config/memory/tick, returns bounded candidate output and memory. No direct writes to physics, energy or inventory. Powered denial freezes memory and does not fabricate a new sample. Passive behavior only if authored. Device-level expected failure has typed status, unexpected invariant or unsafe partial mutation faults Game.

Memory bounded per capability, stable identity independent of physical body. Reset explicit P2, configuration migration validated, restore not default initialization. Edge trigger uses consecutive valid evaluated samples, initial/reacquired value establishes baseline (no artificial transition); true level not repeated discrete event unless defined. Event family future candidate: occurrence ID/tick/sequence, bounded queue/fan-out, once per consumer and explicit expiry, no recursion. Prior committed Game events only through authorized facts, not public callbacks. One-shot effect requires unique causal operation and proper budget.

Logical timer duration ceil(seconds/dt) for not-before, validated finite safe tick arithmetic, interval >0. Passive elapsed-game timer vs powered active-evaluation timer explicit. Powered timer freezes during denied grant, no catch-up burst; passive missed activation policy skips rather than floods unless future reviewed queue semantics. Game pause freezes tick progression. Persist counters, due ticks, trigger baseline and remaining state. No setTimeout/Date.now.

Feedback candidate threshold hysteresis; optional PID requires actual delay, anti-windup, derivative initialization, finite bounds and energy-aware saturation. No gains selected, no stable-system claim. Registered causal latency and sensor/actuator saturation measured in real scenarios.

## 9. Programming and resource limits

MVP declarative known-kind configuration, trusted fixed evaluators. No user executable source, arbitrary JS, eval, Function, ambient APIs or raw state. Bound admitted links, ports, devices, sensor queries, per-device memory, pending occurrences and total scheduled evaluations. Deterministic work budget, no wall-time early exit that changes game results; reject unsupported workload pre-mutation where possible. Exact limits based on stage 8/11/13 evidence, W1/W2/W3 not hard caps. Future visual/text programming separate review: data-only bounded instructions or verified isolation, explicit allowed capabilities, instruction/memory/event budget and fault semantics, no direct world mutation; no runtime/language selected. No claim isolation achieved by TypeScript alone.

## 10. Tick integration and recovery

| Phase | Signals and Automation |
| --- | --- |
| P1 | Mode/timer boundary facts |
| P2 | Configure, connect/disconnect, reset, held intent/binding changes |
| P3 | Refresh topology, freeze input and sensor observations |
| P4 | Resolve current authorized targets, prepare logic and actuator demands |
| P5 | Energy grants |
| P5b | Evaluate permitted blocks, stage next samples/memory and cost evidence |
| P6 | Apply current budgeted targets only |
| P7 | Settle actual logic/device costs, collect observations |
| P8 | Invalidate broken/revoked capabilities and pending samples |
| P9/P10/P11 | Validate candidate and publish next boundary state |

Full checkpoint includes canonical links/allocator and config, valid committed samples/provenance, controller memory, previous trigger values and timers, required pending authorized occurrences and relevant owner state. Tick-local candidate/grant not present at coherent boundary baseline. Derived adjacency/delivery cache rebuilt. Scoped projection distinct, cannot assume hidden input is false or unavailable target destroyed. Restore invalidates old runtime context/incarnation. Blueprint/template contains description/config and local port keys/remapped links, no live control authority, memory, energy or charge by default. Debug read scope, bounded trace, no external pause of others or arbitrary memory mutation.

## 11. Verification gates

| Future test | Expected result |
| --- | --- |
| Boolean/number/quantity/range invalid input | Typed rejection, no coercion or nonfinite propagation |
| False/zero vs unknown | Distinct semantics and safe unavailable output |
| Fan-in/out and parallel links | Valid capacity/compatibility, no incidental writer |
| Registered chain and self feedback | One boundary per evaluation, no same-tick recursion |
| Reversed iteration order | Same logical result under defined numeric ordering |
| Direct vs signal path | Correct latency, no implicit bypass |
| Power denied after valid output | Prior earned sample valid only for declared interval, no stale indefinite actuation |
| Disconnect/revoke/destroy before consumption | Eligibility invalidated, no unauthorized target |
| Same-tick destroyed producer pending output | No valid publication of destroyed capability |
| Priority/tie/exclusive/mix | Defined result or conflict neutral, no last-writer behavior |
| Sensor incomplete scope | Unknown, no hidden target or invented measurement |
| Powered sensor/logic grant | No free fresh output, actual cost settled once |
| Trigger initial/reacquired input | No synthetic edge unless authored |
| Timer pause/outage/reset/restore | Logical timing, no catch-up burst |
| Threshold feedback and optional PID | Test real latency, saturation and instability |
| Rebuild/transfer/repair | Preserve semantic memory, revalidate links |
| Large/adversarial graph | Bounded aggregate work, no recursion or arbitrary code |
| Full restore / limited state / Blueprint | Continuation vs description and scope separation |
| Static graph / independent worlds | No forbidden dependencies or shared mutable state |

Planned only. GD-MVP10 unchanged. Sensor catalog, exact limits, block costs, feedback gains, event family and programming runtime unresolved/conditional. 6.21 combat/one-shot costs; 6.22 anomaly sensors; 6.24 reusable config; 6.25–27 state and scope; 6.29/35 input/editor; 6.39/41/42 review. Real feedback latency and workload verification 8/11/13. No practical tests performed.

## 12. Risk register

| ID | Risk | Priority | Gate |
| --- | --- | --- | --- |
| ARCH-AUTOR01 | Signal confers authorization or direct mutation | Critical | 6.41/12 |
| ARCH-AUTOR02 | Implicit conversion or unknown interpreted as false/zero | Critical | 6.27/11 |
| ARCH-AUTOR03 | Port identity/occupancy invalid after config | Critical | 6.24/11 |
| ARCH-AUTOR04 | Same-tick recursion or pending output read | Critical | 11 |
| ARCH-AUTOR05 | Wire/block latency confused, feedback unstable | Critical | 8/11 |
| ARCH-AUTOR06 | Stale powered output continues indefinitely | Critical | 11 |
| ARCH-AUTOR07 | Revoked binding remains effective through latch | Critical | 6.21/11 |
| ARCH-AUTOR08 | Fan-in last-writer conflict or invalid mix | Critical | 11 |
| ARCH-AUTOR09 | Sensor leaks hidden state or invents observation | Critical | 6.27/11 |
| ARCH-AUTOR10 | Controller grants itself energy/effect | Critical | 6.19/11 |
| ARCH-AUTOR11 | New output initiates unbudgeted same-tick work | Critical | 11 |
| ARCH-AUTOR12 | Safety inhibition bypassed or substitutes unbudgeted action | Critical | 6.21/11 |
| ARCH-AUTOR13 | Memory lost or reset on physical rebuild | Critical | 6.25/11 |
| ARCH-AUTOR14 | Trigger repeated or artificial edge creates discrete work | Critical | 6.21/11 |
| ARCH-AUTOR15 | Timer uses wall clock or unbounded catch-up | Critical | 11 |
| ARCH-AUTOR16 | Unbounded controller/sensor aggregate workload | Critical | 8/11/13 |
| ARCH-AUTOR17 | User executable code or untrusted ambient access | Critical | 6.42/12 |
| ARCH-AUTOR18 | Partial logic mutation published as valid tick | Critical | 11 |
| ARCH-AUTOR19 | Restored or limited state fabricates permission/data | Critical | 6.25–27 |
| ARCH-AUTOR20 | Blueprint copies live control authority or resources | Critical | 6.24/11 |
| ARCH-AUTOR21 | Unnecessary graph abstractions/VM expand MVP | High | 6.42 |
| ARCH-AUTOR22 | Cross-owner cycle or duplicate memory store | High | 6.41/12 |
| ARCH-AUTOR23 | Too many diagnostic traces or sample copies | High | 13 |
| ARCH-AUTOR24 | Priority tie/neutral policy impairs usability | High | 6.35/11 |
| ARCH-AUTOR25 | Timer/feedback parameters and signal limits uncalibrated | High | 8/11 |
| ARCH-AUTOR26 | Analytic timing mistaken for verified physical response | High | 11 |

26 records, 20 critical and 6 high, all open; overlaps prior design risks possible.

## 13. Result

25 decisions ARCH-AUTO01–25. Independent choices: Boolean/Number initial candidates, directed typed graph, registered per-block delay and passive link delivery, one-tick powered sample lease, explicit direct path, exclusive/priority/mix arbitration, binding-scoped authorization invalidation, memory freeze on power loss, edge trigger initialization and logical timer policies, no user code runtime in MVP. Actual workload bounds, sensor catalog, energy costs, feedback gains and physical responsiveness remain unresolved. No source/config/dependency/install/tests/Blind changes. Next: 6.21 Combat, Damage & Destruction.
