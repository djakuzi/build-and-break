# DC02.2 — Bounded Definitions and Catalog candidate contract

**Status:** DESIGN CANDIDATE / internal qualification scope / NOT_RUN. Stage11 IT04/M02/Q05, WP-DOMAIN-CONFIG-COMMAND; Definitions owner, Construction/Modes/World consumers. Exact integrated baseline d79c9e92d98b8533a259d901db9b8751c2d59d73; branch stage11/dc02-config-command-work at a05d765aae6160a2542a38224bbbfe085bfbe756. Review-only write lease this document. [DC02 entry](dc02-implementation-plan.md), [6.12 ARCH-DEF01–22](../../../stages/06-architecture/12-game-definitions-and-catalog.md), [2.5 materials](../../../stages/02-game-design/05-components-and-materials.md), [2.17 MVP](../../../stages/02-game-design/17-mvp.md), [8.12 RP-P01](../../../stages/08-roadmap/12-gameplay-prototype-plan.md), [8.13 DC-A02](../../../stages/08-roadmap/13-domain-contract-and-input-safety-plan.md). Proposal narrows a qualification fixture, not approved gameplay content, public API, normative scope reduction or material C2 approval. No code change.

## 1. Complete catalog coverage and first fixture

All24 original candidate positions retained; 11 RP-P01 candidates are marked P, first internal synthetic Definitions fixture marked F (subset of P). Role column preserves original architectural candidate semantics, not an actual runtime capability.

| Category | Original position | Candidate role | Scope |
| --- | --- | --- | --- |
| Structural | Блок | part | P/F |
| Structural | Балка | part | P/F |
| Structural | Панель | part | later |
| Structural | Клин | part | later |
| Structural | Платформа | part or recipe | later |
| Mechanical | Жёсткое соединение | rigid relation | P/F |
| Mechanical | Шарнир | articulated relation in RP-P01 | P |
| Mechanical | Пружина | connection/part | later |
| Mechanical | Подвижная направляющая | connection/part | later |
| Mobility | Колесо | part/capability | P |
| Mobility | Двигатель | part/capability | P |
| Mobility | Рулевой привод | part/capability | later |
| Mobility | Линейный привод | part/capability | later |
| Energy | Аккумулятор | part/storage | P |
| Energy | Источник питания | part/generation | later |
| Energy | Энергетический кабель | functional relation in RP-P01 | P |
| Control | Контроллер | part/capability | P |
| Control | Переключатель | part/capability | later |
| Control | Сигнальный кабель | functional relation in RP-P01 | P |
| Control | Датчик расстояния | part/capability | later |
| Interaction/Combat | Управляющее сиденье | part/capability | P |
| Interaction/Combat | Игровое атакующее устройство | part/capability | later |
| Interaction/Combat | Защитная панель | part/capability | later |
| Anomalous | Генератор гравитационного поля | part/capability | later |

First fixture tests exact revision, defaults, material-derived nominal mass, mount identity and separate rigid relation vs unsupported functional kind. Other8 prototype positions and remaining13 MVP positions are not implemented or removed. No final dimensions, material selection, cost, port/device power, strength, or actuator behavior asserted. No use of native Physics or public Game API.

## 2. Proposed exact internal data vocabulary

Fixture values are authored synthetic data in namespace qualification, not actual product IDs or balance. Record notation below denotes exact required keys, readonly copied data, no additional keys. Alternatives discriminated by kind. All reference records = {id,revision}; revision positive safe integer. Distinguish material/definition/catalog entry identity by admitted namespace prefix and exact expected lookup domain, not permission; candidate grammar total length <=96 ASCII characters, exact prefix qualification:material/, qualification:part/, qualification:connection/ or qualification:entry/, suffix 1–3 slash-separated segments each [a-z][a-z0-9-]{0,23}. No whitespace, empty segment, case conversion or latest-revision fallback. Local mount keys exactly minusX and plusX in this fixture.

| Record | Exact fields / supported shapes |
| --- | --- |
| Material | {ref,densityKgPerM3}; finite density 1..10000 |
| Part | {kind:part,ref,geometry,materialRef,mountProfile:axialEnds}; geometry fixedCuboid {kind,lengthMeters,widthMeters,heightMeters} or enumeratedLengthCuboid {kind,lengthChoicesMeters,defaultLengthMeters,widthMeters,heightMeters}; all dimensions finite .1..5m; distinct ascending length choices 1..8; default exactly a choice |
| Connection | {kind:connection,ref,edgeKind:rigid,mountProfile:axialEnds}; no articulated, energy or signal representation silently admitted |
| Catalog entry | {ref,definitionRef}; exact reference to part or connection in immutable catalog; no cost or permission |
| Catalog input | {revision,materials,parts,connections,entries}; independent bounded arrays max16 each, at least one material/part/entry for this fixture; each ID unique within collection, one active revision per ID; references exact ID and revision |
| Part configuration | fixedCuboid: {}; enumeratedLengthCuboid: {} or {lengthMeters}; absent permitted key applies authored default, present undefined or invalid value rejects |
| Resolved part | {definitionRef,materialRef,lengthMeters,widthMeters,heightMeters,nominalMassKg,mounts}; two ordered local mount records {key,positionMeters:{x,y,z},rotation:{x,y,z,w}} with positions (-L/2,0,0),(L/2,0,0), identity rotation and declared axialEnds profile retained by source definition |

Material, part and connection arrays are separate; references cannot cross role or be accepted on matching numeric revision alone. Exact lookup by ID/revision; no generic dictionary payload, user code, callbacks, arbitrary geometry, params, ports or capabilities. Missing unsupported feature fields are not implicit executable capabilities. Distinct geometry and material policy: centered homogeneous single nonoverlapping cuboid, nominal mass density*L*W*H; no equipment mass, solver mass or live COM claim. Mount profile describes geometric frames only, no mating transform, occupancy, current compatibility, actual joint or permission implied. Part types and resolved values remain internal.

## 3. Frozen illustrative fixture and independent expected results

Catalog revision1; material qualification:material/test-solid rev1 density1000kg/m3; block qualification:part/block rev1 fixed 1x1x1m; beam qualification:part/beam rev2 length choices [1,2,3], default2, width .5m,height .5m; both same material ref and axialEnds. Rigid relation qualification:connection/rigid rev1. Three catalog entries qualification:entry/block, /beam, /rigid rev1 each mapping exact respective definition. Independent expected block nominal1000kg, mount x+/-.5m; beam length1/2/3 nominal250/500/750kg and x+/-.5/1/1.5m. All other coordinates zero, quaternions identity. Numeric fixture values exact binary-representable except unused general bounds. No native world or product content created. Exact stale beam revision1 and material revision2 rejected; no use of revision ordering to auto-migrate. Changed beam selection retains mount keys while moving positions; occupied endpoint migration/rejection belongs Construction current edit predicate, not pure resolver. No general cost/permission success from valid definition.

## 4. Input ownership, bounds and failure

Admission of unknown plain data: exact own enumerable string data keys, plain Object or null prototype, no symbol keys/accessors; arrays dense own indexed data, no extra keys, cap length before traversal; validate finite values and discriminants before resolution; reject unknown keys and unsupported kind, do not coerce. No security guarantee for hostile Proxy/executable objects, external bytes must pass separate strict decoder. Bound inspected own keys to fixed shape and arrays to caps; reflective key enumeration cost can scale with hostile object size, not claim total constant-time parser. Copy normalized values and deeply freeze records/arrays; private lookup maps never exposed. No global mutable cache, no import-time Game instance, no Engine dependencies. Expected invalid input yields bounded typed internal rejection (candidate codes invalidShape,invalidValue,duplicateId,missingReference,revisionMismatch,unsupportedKind,capacity); deterministic first error order and exact return discriminant frozen with implementation plan. Unexpected invariant fault distinct, no partial catalog published. Catalog manifest proposed canonical ascending ASCII ID order with kind/revision, independent of input array order, not content hash or authenticity proof. Same revision with altered gameplay content must be caught by authored revision review, not claim manifest alone detects mutation.

## 5. Proposed implementation boundaries and evidence

Use existing 6.12 owner DAG: identity -> no imports; materials/geometry/parts/connections lower contracts; validation consumes lower leaves only; catalog assembles immutable normalized lookup and calls validation; pure part resolver accepts narrow material lookup, not reverse catalog import. Candidate source names from existing projected tree to be minimized in DC02.5 exact lease; no empty scaffold, @game reexport, Game Core, World, native adapter, manifest/lock or CI edit. Test fixture authored in qualification runner only, not shipped coreCatalog content. Actual DC-A02 positive exact reference, stale revision, wrong endpoint kind, nonowner rejection; this child covers exact reference/config and kind separation only. Need DC02.3 owner permission and DC02.4 actual context/command tests for remaining parts. Additional negatives: wrong key/undefined, nonfinite/out-of-range dimension/density, invalid default/list order, duplicate ID, sparse/accessor records, role mismatch, capacity, mutable input/returned alias, stable key under resolution and order-invariant manifest. Freeze concrete named assertion counts and exact commands before run; no actual test executed here.

Next DC02.3 mode/roster/resource/permission predicates. This candidate is not final content or public contract approval; exact internal implementation lease and applicable review remain required. Actual DC-A02/03 and Q05 not passed. PH04/Q02/Q03 holds remain.
