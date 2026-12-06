# 6.30 — Renderer & Presentation

**Проект:** Rivet Paradox.  
**Блок:** Client Core Architecture, 3/5.  
**Дата:** 2026-12-07.  
**Статус:** проектирование, не реализация.  
**План:** [Architecture Plan](00-architecture-plan.md).  
**Основания:** [Dependencies](03-module-and-dependency-architecture.md), [Math](06-mathematics-and-geometry.md), [Time](09-time-and-simulation-infrastructure.md), [Participant state](27-participant-state-and-external-projections.md), [Client Core](28-client-core-and-platform.md), [Input](29-input-and-action-architecture.md), [Rendering](../05-tech-stack/05-rendering-engine.md), [Assets](../05-tech-stack/15-assets-and-resource-pipeline.md), [Performance](../05-tech-stack/21-performance-and-deployment.md), [Input & Camera UX](../04-ui-ux/05-input-and-camera.md), ADD 3.9–14.

## 1. Reference evidence and scope

Read-only Blind feature/engine-math at 3e3d64f432d3e6e10d171dac9931103df0db9dd5. [engine-flow](https://github.com/djakuzi/blind/blob/3e3d64f432d3e6e10d171dac9931103df0db9dd5/docs/engine/sections/engine-flow.md) explicitly selects Three.js through separate Engine renderer API, states renderer not implemented, independent simulation and rendering rates, no authoritative movement/damage in renderer and separate entry to avoid loading graphics in headless mode. [match-flow](https://github.com/djakuzi/blind/blob/3e3d64f432d3e6e10d171dac9931103df0db9dd5/docs/apps/client/architecture/sections/match-flow.md) gives prepared available state to renderer, excludes hidden data and separates presentation state. Inspected pinned tree: no implemented gameplay renderer/presentation module established. Do not claim a one-to-one code port. Preserve boundaries; adapt location to Client Core per ARCH-MD07/CORE01. Existing TS 5.5/5.15/5.21 and ADD 3.9–14 decisions unchanged. No external version update or practical API validation.

## 2. Invariants

Game/Engine headless, no Three/browser dependencies. Technical renderer knows no Game IDs or rules. Presentation knows only permitted semantic data, no live Game. Graphics visibility differs from information availability and physical existence. Graphics quality does not alter game tick or mechanics. No visual hit as authorization, no mesh-derived authoritative geometry. Independent resource lifetimes and explicit cleanup. No automatic interpolation across discontinuity. No network model here.

## 3. Decision register

| ID | Direction |
| --- | --- |
| ARCH-RENDER01 | Layer ownership |
| ARCH-RENDER02 | Backend and readiness |
| ARCH-RENDER03 | Technical surface and handles |
| ARCH-RENDER04 | Viewport and frame loop |
| ARCH-RENDER05 | Scene organization |
| ARCH-RENDER06 | Read model boundary |
| ARCH-RENDER07 | Visual identity and reconciliation |
| ARCH-RENDER08 | Coordinate and transform contract |
| ARCH-RENDER09 | Interpolation and discontinuity |
| ARCH-RENDER10 | Component visual definition mapping |
| ARCH-RENDER11 | Visual resource and batch lifetime |
| ARCH-RENDER12 | Materials and lighting |
| ARCH-RENDER13 | Camera ownership and modes |
| ARCH-RENDER14 | Camera frames and obstacles |
| ARCH-RENDER15 | Picking and interaction |
| ARCH-RENDER16 | Construction and diagnostics overlays |
| ARCH-RENDER17 | Animation and mechanism state |
| ARCH-RENDER18 | Effects and event lifetime |
| ARCH-RENDER19 | Quality and visibility |
| ARCH-RENDER20 | Context loss and resource cleanup |
| ARCH-RENDER21 | Metrics and budgets |
| ARCH-RENDER22 | Public APIs and file closure |
| ARCH-RENDER23 | Verification and handoff |

### 6.30.1. Layer ownership (ARCH-RENDER01)

Alternatives: Put Three in Engine or Game; renderer calculates game rules.

**Принято:** Core renderer owns generic Three/WebGL graphics capabilities, Presentation owns semantic mapping and visual lifetime, Match owns Game/read boundary and external scheduling, App owns viewport mount and settings through narrow composition/Match contract. Blind engine-flow proposes separate Renderer API but has no game renderer implementation at pinned commit. Adopt separation, deliberately locate renderer in Client Core per 6.2–5/28. Game/Engine headless, no imports from Client. Presentation imports @game types only; no runtime Game or @engine access.

Основания: ARCH-MD06–08; ARCH-CORE01/19; ARCH-PROJ17; Blind engine-flow/match-flow.

### 6.30.2. Backend and readiness (ARCH-RENDER02)

Alternatives: Choose latest package or automatic WebGPU fallback.

**Принято:** Preserve 5.5 candidates Three 0.187.0 and @types/three 0.187.0, same-release addons, WebGLRenderer/WebGL2. Explicit factory checks actual context and necessary limits; typed unavailable/init failure, no WebGL1 or transparent WebGPU fallback. Backend readiness is external, not Game creation prerequisite. No package/API compatibility claim; verified stages 8/9/11. Renderer imports SDK only in technical modules; Presentation may use narrow Three-specific visual adapters when needed, no parallel renderer abstraction for another backend.

Основания: 5.5 Rendering Engine; ARCH-CORE03/07; TS-GE05.

### 6.30.3. Technical surface and handles (ARCH-RENDER03)

Alternatives: Wrap all Three classes; expose raw global scene and mutable renderer everywhere.

**Принято:** Prefer small technical capabilities for viewport, scene/objects, camera, geometry/material instancing, picking, render and dispose. World-local opaque visual handles where lifetime/identity matters; no mandatory wrapper for every Three math/material method. Narrow Three-specific implementation adapters may use actual objects inside Presentation visual construction; ownership explicitly tracked, no public SDK objects to App/Match/Game, no duplicate resource owner. Visual handle is not entity ID, slot, collider or permission. Explicit backend factories and owner-local imports.

Основания: ARCH-CO03/06/14; ARCH-MD07; 5.5.

### 6.30.4. Viewport and frame loop (ARCH-RENDER04)

Alternatives: Renderer owns simulation rAF; use CSS size as drawing buffer size.

**Принято:** App supplies canvas/container via Match/composition narrow lifecycle port; one renderer instance per active gameplay viewport baseline, optional preview separate explicit consumer if measured. Core owns resize and draw buffer, CSS dimensions vs physical buffer and capped DPR/render scale distinct. Size zero skips rendering without changing Game time. Match external frame coordinator invokes tick runner and render; no second autonomous gameplay frame loop inside renderer. UI resize observations from View tool or explicit adapter, no duplication. Quality/refresh/render frequency independent from logical step.

Основания: ARCH-CORE10/11; ARCH-TIME09–15; 5.5/5.21.

### 6.30.5. Scene organization (ARCH-RENDER05)

Alternatives: One mesh per rigid body; new scene for every state update.

**Принято:** One active world scene with explicit environment, dynamic visual entities, functional overlays/previews and bounded effects ownership groups. Groups organize graphics, not canonical game graph. Individual part visual pose from semantic projection (may derive from shared body+local transform only when authorized complete facts), not physics body handle. Scene lifetime separate from Game; reattach/rebuild without changing Game. Optional separate preview scene/camera only justified by actual UI, no mandatory multi-pass pipeline.

Основания: ARCH-WORLD10–12; ARCH-STRUCT; ARCH-PROJ17; 5.5.

### 6.30.6. Read model boundary (ARCH-RENDER06)

Alternatives: Renderer reads Game instance or full snapshot; UI filters hidden world.

**Принято:** Match supplies owned permitted semantic state/read model, explicit generation/discontinuity, time and render alpha; Presentation consumes no Game runtime. Owner projection includes authorized stable IDs, kind, definition ref, semantic pose, applicable permitted condition/functional state and relation facts. Use exact public DTOs as finalized 6.41, no invented required hidden fields. Unknown is not zero, do not infer geometry or effects from omitted private facts. Renderer receives technical visual descriptors only. No raw Rapier/ECS/native checkpoint data. Game permission filters upstream; render culling not information scope.

Основания: ARCH-GAME11; ARCH-PROJ03–08/17; ARCH-STATE19; ARCH-MD07.

### 6.30.7. Visual identity and reconciliation (ARCH-RENDER07)

Alternatives: Use Object3D.uuid as game ID; rebuild every frame.

**Принято:** Presentation registry maps currently available semantic entity IDs plus local projection generation to one or more visual records; reverse pick mapping stores permitted entity/visual role. Diff full available visual sets at coherent boundary, create/update/remove independently of canonical world lifecycle. Generation replacement clears stale records and pick maps, cancel prior async assets/effects. Absence revokes visual representation, not proof of destruction. Same semantic ID after restore may refer to different timeline; no stale reference reuse. Structural split/merge retains live part identity where Game does; update visuals without deriving topology from scene parenting.

Основания: ARCH-WORLD04/05/15; ARCH-PROJ07/08/10; ARCH-STATE18.

### 6.30.8. Coordinate and transform contract (ARCH-RENDER08)

Alternatives: Infer collider dimensions from mesh; negative scale conversion between Game and Three.

**Принято:** Preserve RH +Y up, +Z model forward, -X model right, SI metres, quaternion XYZW active. Camera Three local -Z view/+X right, explicit frame conversion from semantic aim/character basis; not negate arbitrary axes. Part pose WFromPart compose PartFromVisualRoot (authored verified offset); local socket and port positions from permitted semantic data. Render scale allowed cosmetic/asset correction only, never feeds collision/mass/placement. Do not copy native body COM as part pivot. Convert readonly values at visual adapter boundary; no Game imports Three or SDK math types. Validate finite transforms and normalized rotations; no default identity for corrupt data.

Основания: ARCH-MATH03/04/08–12; ARCH-WORLD10; 5.8/5.15.

### 6.30.9. Interpolation and discontinuity (ARCH-RENDER09)

Alternatives: Extrapolate all entities; use interpolated pose as game truth.

**Принято:** Keep two owned compatible committed samples, normal alpha=r/dt in [0,1] from runner; lerp positions and shortest-arc normalized quaternion slerp, no interpolation of discrete state. Pair only same generation and adjacent coherent samples (baseline), same stable identity and compatible visual reference. No valid pair, retained backlog >=dt, missing sample or invalid alpha -> latest coherent sample, explicit stale/overload where appropriate. Spawn, teleport, availability change, split/merge reference change, restore or participant apply -> snap/reset affected sample, no blending across discontinuity. Conservative 6.27 every apply renews incarnation; no smoothing across applies unless later approved explicit continuity proof, external 7. No extrapolation default, no authoritative feedback; normal interpolation ~one tick behind.

Основания: ARCH-TIME13/18; ARCH-MATH14; ARCH-PROJ07/11; ARCH-STATE18.

### 6.30.10. Component visual definition mapping (ARCH-RENDER10)

Alternatives: Import GLB in Game definitions; require model per assembly.

**Принято:** Presentation maps exact supported definition ID/revision to authored visual asset keys, local pivot, primitive roles/material variants and optional animation/effect selectors. Config/Assets supply manifest, 6.31 owns acquisition and versioned lease. User-built machine is composition of part visuals, not new GLB; articulated subvisuals driven by permitted actual mechanism state. Missing required model uses explicitly approved readable placeholder or reports visual readiness failure; no gameplay dimension inferred from mesh. Async completion checked against owner generation/entity/definition/asset revision, release stale lease.

Основания: ARCH-DEF17/18; ARCH-BP10; 5.15; ARCH-CORE08/15.

### 6.30.11. Visual resource and batch lifetime (ARCH-RENDER11)

Alternatives: Every Mesh owns texture; global cache never evicts; use instanceId as semantic ID.

**Принято:** Share compatible geometry/material/textures with explicit lease ownership; per-instance transforms/color/state independent. Initial correct individual meshes then InstancedMesh for compatible geometry/material/layout/shadow/visibility and state variants; BatchedMesh only measured need. Batch owns slot→visual handle and reverse mapping; swap-remove updates both and moved slot, generation invalidates stale hit; stable Game ID stays outside technical renderer. Bound capacity, grow/rebuild deliberately, update GPU ranges/bounds as needed. Unique/skinned/transparent/preview objects may remain individual. No hidden objects retained in render batch as available, no gameplay limits inferred from graphics capacity.

Основания: 5.5/5.15/5.21; ARCH-CORE15; ARCH-WORLD19.

### 6.30.12. Materials and lighting (ARCH-RENDER12)

Alternatives: Derive friction from visual material; full photorealism and unlimited shadows.

**Принято:** MeshStandardMaterial candidate, shared industrial stylized PBR families, texture color-space roles from 5.15, cosmetic tint/condition separate from physical material. Soft directional + fill/environment lighting, selective shadows, limited local lights, functional emissive following permitted actual state. Optional environment/reflection/contact AO/postprocessing only after visual and perf evidence; no mandatory composer or shader suite. Quality profile controls shadow resolution/casters/effects not simulation. Color never sole indicator of essential status. Exact art assets/presets 6.31 and production.

Основания: ADD 3.9/3.10; 5.5/5.15; ARCH-DEF08.

### 6.30.13. Camera ownership and modes (ARCH-RENDER13)

Alternatives: Three controls own raw listeners; camera changes world or character.

**Принято:** Presentation owns camera controller, pose/lens, local settings and transitions; receives generic local action samples through Match/composition, not direct duplicate device listeners. PerspectiveCamera first/third person, free build and contextual machine modes; modes as strategies rather than mandatory class hierarchy. First person follows authorized character/aim frame; third person follow/orbit with permitted target; free build local translation independent of character; machine camera follows actual authorized seat/interface/assembly facts, no assumed vehicle type. Orthographic only optional preview. Camera mode does not grant data/control permissions. Input remains sole lock/source owner.

Основания: UX-IC05–11/15/16; ARCH-INPUT14/20; 5.5.

### 6.30.14. Camera frames and obstacles (ARCH-RENDER14)

Alternatives: Assume world Y always character up; trust visual raycast as collision proof.

**Принято:** Explicit camera basis using permitted aim/up and stable fallback at near-parallel degeneracy; support anomaly-related effective up only supplied/authorized fact, normalize orientation and avoid flip/pole singularity with bounded pitch candidate. Third-person obstruction via available render geometry for cosmetic shortening or supplied scope-safe query result; no Game runtime access or hidden-geometry oracle. Unknown region not proof free, use conservative permitted camera policy. Camera collision not physics body or authoritative reach. Transition resets on discontinuity/target loss, fallback allowed view, no new permissions. Smoothing/comfort/FOV/inversion local, degrees UI/radians calculation conversion explicit.

Основания: ARCH-CHAR05/06; ARCH-ANOM; UX-IC10/11/15; ARCH-PROJ12.

### 6.30.15. Picking and interaction (ARCH-RENDER15)

Alternatives: Mesh selection directly modifies Game; use stale instanced hit after update.

**Принято:** Core technical Raycaster returns bounded current visual handle/instance mapping hit, distance/point and optional normal in declared frame; exclude nonpickable previews/effects/helpers. Presentation resolves permitted semantic entity/role and generation, no SDK ref beyond boundary. Match uses current originating read/admission context and semantic Game query/intent to validate target/reach/geometry; never treat visual hit or interpolated point as authoritative. Stale mapping after batch change/resize/replacement rejected or re-query; no hidden entity fallback. CSS coordinates to NDC relative to actual canvas rect, lock uses center/approved aim policy; devicePixelRatio not applied twice. Game independently resolves physical query where necessary.

Основания: 5.5 Raycaster; ARCH-CHAR13; ARCH-BUILD09/10; ARCH-PCE08/17; ARCH-INPUT16.

### 6.30.16. Construction and diagnostics overlays (ARCH-RENDER16)

Alternatives: Ghost object in Physics; preview success guarantees placement.

**Принято:** Presentation displays scoped candidate pose, grid/snap/socket markers, selected part, functional connections and validation diagnostics supplied by owner/Match. Visual preview has no real entity ID, nonpickable unless explicitly editor-local target, no collision body or cost reservation. Placement intent references current permitted facts and actual context; P2 fresh validation. Colors + shape/icon/line style for state, no hidden endpoint graph, unknown distinct from invalid. Debug collider geometry only if explicitly available and authorized, not raw Engine access. HUD text belongs App, world-space markers Presentation. No gameplay mutation from overlays.

Основания: ARCH-BUILD07–11/17; ARCH-BP16; ARCH-PROJ14; UX 4.8; 5.5.

### 6.30.17. Animation and mechanism state (ARCH-RENDER17)

Alternatives: Animation root motion moves Game; independently animate motor as if active.

**Принято:** Hybrid Functional Animation per ADD 3.14: character clips and bounded procedural transitions from actual permitted state, visual-only mixer/time; authored root motion does not move physics. Component transform motion follows actual mechanical pose/angle/rate where supplied; no invented rotation or operating state from config/charge absence. Shared clips/model data, independent mixer/skeleton instance where necessary. On restore/split/equipment/availability discontinuity reset/rebind appropriate state, no old clip completion triggers game action. No mandatory IK/mocap/full procedural rig.

Основания: ADD 3.14; 5.15; ARCH-MACH; ARCH-CHAR; ARCH-PROJ03.

### 6.30.18. Effects and event lifetime (ARCH-RENDER18)

Alternatives: Physics particles apply damage; replay old effects on restore.

**Принято:** Bounded visual effect instances driven by authorized semantic events or current persistent facts: contacts, operation, energy, combat, damage/structural separation, anomalies and environment. Actual split parts separate according Game; decorative debris purely visual, no collision/damage/resource effects. Persistent effects reconcile from current allowed state, transient effects at most once per locally received scoped batch identity in current generation (not transport dedup guarantee); no replay on state apply/restore or inferred death on disappearance. Bounded lifetime/pool and quality cap, discard cosmetic overload first, keep essential cues. Reduced motion/flash comfort, anomaly boundaries only from authorized facts. Audio events routed 6.31.

Основания: ADD 3.11–14; ARCH-DMG; ARCH-ANOM; ARCH-PROJ15/16; ARCH-STATE20.

### 6.30.19. Quality and visibility (ARCH-RENDER19)

Alternatives: Lower graphics quality removes colliders or hides authorized required cues; fixed native DPR.

**Принято:** External Low/Target/High presets set render resolution/scale, DPR cap, shadows, optional effects and measured LOD/culling. CSS viewport unchanged, fixed Game tick independent. Frustum culling/LOD/instance partition only presentation, accurate bounds after movement/slot changes, no mandatory LOD for every part. Essential construction/status cues remain readable, no change to targetability/rules or disclosure. Render-hidden due culling distinct from participant unavailable. Avoid expensive sync GPU readback, no dynamic auto quality algorithm baseline; optional measured hysteresis later.

Основания: 5.2/5.5/5.21; ARCH-PROJ02/17; ARCH-TIME13.

### 6.30.20. Context loss and resource cleanup (ARCH-RENDER20)

Alternatives: Removing mesh disposes texture automatically; context loss destroys Game.

**Принято:** Explicit lifecycle create/ready/lost/failed/disposed candidate; listen on owned canvas for context loss/restoration, prevent default where controlled restore desired, stop invalid draws and report readiness. Verify actual backend recovery or rebuild with retained permitted latest read and resource leases, no auto replay historical events; invalidate old visual handles/generation, release late loads. Match decides external scheduling on graphics failure, Game independent. Remove objects, stop mixers/effects, release leases once; geometry/material/texture/render target and loader-owned resources disposed by actual owner after last use; ImageBitmap separately only when no users. Renderer disposal and listeners/resize cleanup tracked reverse order; no double disposal or forced GPU context loss per ordinary session. Exact recovery supported browsers gate.

Основания: 5.5/5.15; ARCH-CORE06/08; ARCH-CO14; ARCH-STATE21.

### 6.30.21. Metrics and budgets (ARCH-RENDER21)

Alternatives: Claim 60 FPS from draw calls; add CPU and GPU p95s; lower logical tick to pass.

**Принято:** Preserve 5.21 candidate W1 Low 100 parts/25 bodies/12 joints; W2 Target 300/75/40; W3 600/150/80 exploratory, not caps. Low 30 FPS/720p, Target 60/1080p and High 60/1440p candidate. Target render prep/submission 4ms nominal, GPU p95 <=12ms Target/25ms Low; W1 <=150 draws/200k triangles p95, W2 <=300/500k Target, High <=450/800k; estimated GPU budgets W1 128MiB/W2 256MiB/High384MiB. Measure renderer.info including actual passes/reset semantics, frame pacing, resize/picking/instance updates, asset load and memory separately; async timer query optional disjoint excluded, unknown GPU time not zero. CPU/GPU overlap not summed. No actual benchmark. Three runs warmup/steady and lifecycle/soak as 5.21.

Основания: 5.21 Performance and Deployment; 5.5; ARCH-TIME20.

### 6.30.22. Public APIs and file closure (ARCH-RENDER22)

Alternatives: Presentation imports Match or Core imports Game; giant universal renderer framework.

**Принято:** Core renderer generic contracts/backend/scene/objects/resources/camera/picking/viewport/diagnostics; Presentation composition/world mapping/interpolation/camera/selection/overlays/animation/effects/settings. Candidate createRenderer, resize/render/dispose and narrow resource operations; createPresentation, updateAvailableState, renderFrame, handleLocalAction, pick, setQuality, dispose. No Game runtime received; Match external supplies data/context and invokes controlled rendering. App viewport attach via Match/composition only. Preserve no reverse imports; asset lease contract narrow, actual loading 6.31. Type-only dependencies count, final names/paths/API 6.41.

Основания: ARCH-MD06–10/18; ARCH-CORE19; ARCH-INPUT20; ARCH-PROJ17.

### 6.30.23. Verification and handoff (ARCH-RENDER23)

Alternatives: Treat design or Blind reference as tested graphics implementation.

**Принято:** Verify real WebGL2 readiness, axes/anchors, interpolation discontinuity and unavailable fields, visual ID/batch swap mapping, pointer lock/camera basis, picking stale context and authoritative validation, shared lease lifetime, async stale load, context loss/rebuild, overlay scope, animation/effect reset and actual frame/memory budgets. Exact shader/asset/quality/camera values, backend compatibility and performance remain open. No new dependency/version choice, source/config/install or runtime tests; Blind read-only. Next 6.31 Assets, Resources & Audio.

Основания: ARCH-PR17/18; 5.5/5.15/5.21.

## 4. Projected file organization

```text
apps/client/src/
├── core/renderer/
│   ├── type.ts
│   ├── renderer.ts
│   ├── index.ts
│   ├── backend/
│   │   ├── createWebGLBackend.ts
│   │   └── resolveGraphicsCapabilities.ts
│   ├── viewport/
│   │   ├── resizeRenderer.ts
│   │   └── observeContextLifecycle.ts
│   ├── scene/createRenderScene.ts
│   ├── objects/
│   │   ├── renderObject.types.ts
│   │   ├── renderObjectRegistry.ts
│   │   ├── createRenderObject.ts
│   │   └── disposeRenderObject.ts
│   ├── instancing/
│   │   ├── instanceBatch.types.ts
│   │   ├── createInstanceBatch.ts
│   │   └── updateInstanceBatch.ts
│   ├── resources/
│   │   ├── renderResource.types.ts
│   │   └── disposeRenderResource.ts
│   ├── camera/createRenderCamera.ts
│   ├── picking/raycastRenderObjects.ts
│   └── diagnostics/getRenderMetrics.ts
└── presentation/
    ├── index.ts
    ├── presentation.types.ts
    ├── createPresentation.ts
    ├── world/
    │   ├── visualEntity.types.ts
    │   ├── visualEntityRegistry.ts
    │   ├── resolveVisualDefinition.ts
    │   ├── createEntityVisual.ts
    │   ├── reconcileWorldVisuals.ts
    │   └── disposeEntityVisual.ts
    ├── interpolation/
    │   ├── interpolation.types.ts
    │   ├── poseBuffer.ts
    │   └── interpolatePose.ts
    ├── camera/
    │   ├── camera.types.ts
    │   ├── cameraController.ts
    │   ├── resolveCameraFrame.ts
    │   ├── resolveCameraObstruction.ts
    │   └── modes/
    │       ├── firstPerson.ts
    │       ├── thirdPerson.ts
    │       ├── freeBuild.ts
    │       └── machine.ts
    ├── environment/
    │   ├── createEnvironmentVisuals.ts
    │   └── applyLightingPreset.ts
    ├── selection/
    │   ├── selection.types.ts
    │   └── resolveVisualHit.ts
    ├── overlays/
    │   ├── constructionPreview.ts
    │   ├── connectionOverlay.ts
    │   └── selectionOverlay.ts
    ├── animation/
    │   ├── characterAnimation.ts
    │   └── mechanismAnimation.ts
    ├── effects/
    │   ├── effect.types.ts
    │   ├── effectRegistry.ts
    │   ├── applyVisualEvents.ts
    │   └── reconcilePersistentEffects.ts
    └── quality/
        ├── quality.types.ts
        └── applyGraphicsQuality.ts
```

55 candidate TS paths (20 technical Renderer, 35 Presentation). No scaffolds created. Resource lease/cache contracts refined in 6.31, only technical disposal primitive here; not duplicate Media cache. Config/Assets own preset and asset data; actual paths refined in 6.31/41. Camera modes may be functions; no mandatory base class. No second renderer for Blueprint preview. No separate shader/composer/LOD framework until proven need.

```mermaid
flowchart TD
 B[Bootstrap composition] --> M[Match]
 M --> G[Game public API]
 M --> P[Presentation]
 P --> T[Game public types only]
 P --> R[Core renderer]
 P --> L[Core media lease port]
 P --> C[Config / Assets]
 R --> W[Three / browser graphics]
 L --> N[Neutral Core contracts]
 R --> N
```

No reverse edges. Presentation receives local action data, not Input listener ownership. Core renderer uses its own backend capability and narrow supplied view/resize facts, not Game types. Within Presentation composition invokes world/interpolation/camera/selection/overlays/animation/effects/quality; these consume explicit leaf contracts and supplied operations, no cross-sibling cycle or aggregate mutable context. SDK imports in backend and justified Presentation visual adapters only. Actual file/type audit 6.41.

## 5. Runtime boundaries and sample flow

| Owner | Owns | Excludes |
| --- | --- | --- |
| Game | authoritative pose, rules, scope, events | render objects, camera, assets |
| Match | read/update boundary, runner and local semantic intent | technical mesh lifecycle |
| Presentation | visual entity mapping, pose samples, camera, effects, overlays | Game runtime or mutation |
| Core renderer | graphics context, object and batch operations, draw, technical picking | gameplay meaning/IDs |
| Media/Assets (6.31) | resource registry, acquisition, shared lifetime | live Game state |

Illustrative public contracts, not final TS:
```ts
// Presentation boundary receives only owned scoped values.
interface iPresentationFrame {
  readonly generation: tPresentationGeneration;
  readonly completedTick: number;
  readonly alpha: number;
  readonly interpolationAllowed: boolean;
}
// updateAvailableState(availableRead, generation)
// renderFrame(frame), pick(request), handleLocalAction(action)
// setQuality(profile), dispose()
```

Opaque local presentation generation from external composition distinct from Game tick or transport ID. Actual Game incarnation and read context passed as opaque guard where needed, not serialized. Renderer technical handles never exposed as semantic IDs. App mounts canvas through Match/composition, no direct App→Presentation import. No rAF inside renderer; Match coordinates one gameplay frame callback and fixed-step runner. Resize CSS vs draw buffer: candidate effective scale = min(devicePixelRatio, profileDprCap) * renderScale, bounded positive and actual device limits. Set drawing buffer once (avoid double DPR), zero-sized viewport skip render, no time mutation.

## 6. Pose, visual identity and interpolation

WFromVisual = WFromPart compose PartFromVisualRoot. Game semantic metres, RH +Y up, +Z forward; Three camera local -Z look/+X right explicit basis. Part pivot differs from body COM; no collision dimensions from mesh. Visual records map allowed semantic IDs to multiple primitive handles; compatible primitives may share batch. Batch reverse map slot→visual record plus local generation; swap-remove updates both indexes, stale hit invalid. Mesh removal doesn't imply destroyed part or resource dispose.

Normal interpolation of adjacent compatible committed samples A/B:
- position = (1-alpha)*A + alpha*B; shortest-arc unit quaternion slerp;
- alpha=r/dt only if 0<=r<dt and valid pair; otherwise latest coherent pose;
- discrete status from latest authorized state, no interpolate ID, damage event or graph topology;
- spawn/despawn, unavailable/reappear, teleport, incompatible local mapping, restore/participant apply and split/merge reference change reset affected pair. Never interpolate different incarnations; 6.27 conservative apply means snap by default, stage 7 may approve explicit continuity contract. No extrapolation or authoritative use of blended pose.

## 7. Cameras, picking and construction

| Mode | Local representation | Authority boundary |
| --- | --- | --- |
| First person | authorized actor/aim frame, controlled pitch and comfort | Game validates independent aim |
| Third person | follow/orbit and cosmetic obstacle shortening | no hidden geometry query |
| Free build | local position/orientation/zoom | no physical character move |
| Machine | current authorized seat/interface and assembly facts | no presumed steering or control grant |

Resolve finite basis with stable nonparallel fallback, permitted up (including anomaly effects only when available), explicit radians and UI degree conversion. Exact camera numeric settings open. Input alone owns pointer lock/listeners. On target loss switch approved fallback or unavailable, not hidden target chase. Visual raycast uses actual canvas CSS rect/NDC, lock center if appropriate; result has current technical hit mapping and generation, not canonical collision. Presentation maps to permitted semantic candidate, Match retains originating context and asks Game semantic queries/commands. Stale hit after slot move or replacement invalid. Preview uses candidate transforms and scoped diagnostics, no physical body/cost; actual P2 validates again. World-space overlays and diagnostic shapes based on authorized facts, no hidden graph or full state fallback.

## 8. Resources, visual effects and recovery

Exact definition/revision→asset mapping with verified local visual root, material variants and permitted animation selector. Shared geometry/material/texture lease acquired via resource owner; local mesh removal releases lease, last owner disposes actual shared resource. Material.dispose does not imply texture disposal; ImageBitmap separately where needed. Async results check owner generation and desired asset version; discard/release stale result. No blanket disposal of all traversed shared resources. Actual cache/refcount ownership 6.31.

Industrial stylized PBR, controlled lights/shadows and functional emission per ADD; no cosmetic field defines physical property. Character clips/mixer and mechanism pose visual, root motion never moves Game. Scoped event transient effects bounded (local receipt identity only, not external dedup guarantee), persistent effects reconciled from current permitted facts. Cosmetic debris not physical projectile. On replacement clear old transient effects, re-evaluate persistent cues, no historic replay. Context loss stops drawing, invalidate technical handles, controlled recovery/recreate with latest permitted view and resource ownership; no Game destruction or implicit pause. Match chooses appropriate policy. Explicit failure if unsupported restoration. Dispose owned listeners, loops, objects, mixers, effects, render targets and backend resources reverse order. No automatic release of shared assets still used elsewhere.

## 9. Performance candidates (from 5.21, not measurements)

| Profile / workload | FPS / buffer target | Draw calls p95 | Submitted triangles p95 |
| --- | --- | ---: | ---: |
| Low W1 | 30 / 720p | 150 | 200k |
| Target W2 | 60 / 1080p | 300 | 500k |
| High W2 | 60 / 1440p | 450 | 800k |

W1=100 parts/25 bodies/12 joints, W2=300/75/40, W3=600/150/80 exploratory; actual fixtures measured later. Target render prep/submission 4 ms nominal CPU, GPU p95 <=12 ms Target and <=25 ms Low; actual frame pacing and CPU/GPU overlap measured separately. Estimated graphics allocation 128/256/384 MiB candidate Low/Target/High. Quality controls resolution, DPR, optional shadow/effect/LOD; never physics or scope. Culling/LOD only with correct updated bounds and measured benefit. renderer.info stats not exact GPU time or VRAM; measure all relevant passes/reset behavior, optional asynchronous timer query and exclude disjoint results. Unknown metrics explicit. Repeated lifecycle and soak, 3 runs/10s warmup/60s steady candidate per 5.21.

## 10. Verification gates

| Planned check | Expected |
| --- | --- |
| Headless Game and static imports | No renderer/browser dependency |
| Real WebGL2 init / unsupported / zero viewport | Typed readiness, no false success |
| Axes, quaternion, part pivot and camera direction | Correct transforms, no COM/pivot mix |
| Two samples / discontinuity / catch-up backlog | Correct interpolation or latest, no extrapolation |
| Scope revocation and same ID in new incarnation | No hidden/stale visual or hit |
| Instanced swap-remove and bounds update | Correct reverse mapping, no stale hit |
| First/third/build/machine camera and anomaly up | Finite orientation and no authority gain |
| Pointer lock and CSS→NDC picking | One input owner, current generation |
| Preview vs P2 collision/permission | Visual result advisory |
| Shared resources / async stale asset | Exact ownership and release |
| Context loss/recovery / repeated disposal | Independent Game, coherent rebind and resource cleanup |
| Damage/split/effects/animation | Actual permitted state, no fake physical effect |
| W1/W2/W3 / quality presets | Measured frame/tick, allocation, graphics counts |

Planned only. No final SDK verification, asset schema, camera settings, GPU recovery feasibility or benchmark. Stage 6.31 assets/audio, 6.33 coordination, 6.36 UI, 6.39/41/42 review; stages 8/9/11/13 actual runtime gates. No source/config/install/Blind changes.

## 11. Risk register

| ID | Risk | Priority | Gate |
| --- | --- | --- | --- |
| ARCH-RENDERR01 | Renderer dependency enters headless Game/Engine | Critical | 6.41/12 |
| ARCH-RENDERR02 | Full hidden state leaked to graphics | Critical | 7/11 |
| ARCH-RENDERR03 | Visual identity mistaken for semantic ID | Critical | 11 |
| ARCH-RENDERR04 | Stale batch slot mapping selects wrong entity | Critical | 11 |
| ARCH-RENDERR05 | Wrong coordinate/pivot/axis conversion | Critical | 11 |
| ARCH-RENDERR06 | Interpolation crosses restore or scope discontinuity | Critical | 11 |
| ARCH-RENDERR07 | Interpolated pose used as gameplay truth | Critical | 11 |
| ARCH-RENDERR08 | Visual raycast bypasses reach/geometry validation | Critical | 11 |
| ARCH-RENDERR09 | Camera exposes unavailable world or moves physical actor | Critical | 7/11 |
| ARCH-RENDERR10 | Duplicate input or frame loops | Critical | 11 |
| ARCH-RENDERR11 | Shared geometry/material/texture disposed while in use | Critical | 6.31/11 |
| ARCH-RENDERR12 | Late asset result resurrects revoked entity | Critical | 11 |
| ARCH-RENDERR13 | Context loss corrupts Game or old graphics refs reused | Critical | 8/11 |
| ARCH-RENDERR14 | Animation/effect creates authoritative consequence | Critical | 11 |
| ARCH-RENDERR15 | Quality preset changes simulation rules | Critical | 11 |
| ARCH-RENDERR16 | Missing available fact interpreted as zero or destroyed | Critical | 11 |
| ARCH-RENDERR17 | Actual graphics API/typing compatibility unverified | Critical | 8/9 |
| ARCH-RENDERR18 | Bounds/LOD fail after instance update | High | 11/13 |
| ARCH-RENDERR19 | CSS size and buffer DPR mismatch | High | 11 |
| ARCH-RENDERR20 | Effects/lighting obscure necessary cues | High | 11/13 |
| ARCH-RENDERR21 | GPU/CPU budgets exceeded or metrics misleading | High | 13 |
| ARCH-RENDERR22 | Resource memory growth across sessions | High | 13 |
| ARCH-RENDERR23 | Camera comfort/degenerate frame handling incomplete | High | 11 |
| ARCH-RENDERR24 | Speculative renderer abstraction expands scope | High | 6.42 |
| ARCH-RENDERR25 | Blind design mistaken for tested implementation | High | 9/11 |

25 records, 17 critical and 8 high, all open; overlaps prior design risks possible.

## 12. Result

23 decisions ARCH-RENDER01–23. Independent candidates: technical renderer in Client Core, Presentation-specific registry, explicit per-generation pose sampling and discontinuity, batch reverse mapping, limited Three-specific adapters, one external frame coordinator, camera modes and controlled context recovery. Actual backend/version compatibility, resource lease contract, exact camera/art settings and performance remain unverified. No source/config/dependency/install/tests or Blind changes. Next 6.31 Assets, Resources & Audio.
