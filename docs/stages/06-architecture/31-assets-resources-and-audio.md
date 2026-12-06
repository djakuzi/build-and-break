# 6.31 — Assets, Resources & Audio

**Проект:** Rivet Paradox.  
**Блок:** Client Core Architecture, 4/5.  
**Дата:** 2026-12-07.  
**Статус:** проектирование, не реализация.  
**План:** [Architecture Plan](00-architecture-plan.md).  
**Основания:** [Client Core](28-client-core-and-platform.md), [Renderer](30-renderer-and-presentation.md), [Participant state](27-participant-state-and-external-projections.md), [Modules](03-module-and-dependency-architecture.md), [Audio](../05-tech-stack/14-audio-technologies.md), [Assets](../05-tech-stack/15-assets-and-resource-pipeline.md), [Performance](../05-tech-stack/21-performance-and-deployment.md).

## 1. Reference evidence

Read-only Blind feature/engine-math at 3e3d64f432d3e6e10d171dac9931103df0db9dd5. Actual source inspected:

| Source | Observed | Adaptation |
| --- | --- | --- |
| [core-flow](https://github.com/djakuzi/blind/blob/3e3d64f432d3e6e10d171dac9931103df0db9dd5/docs/apps/client/architecture/sections/core-flow.md) | Media obtains, Tool uses | Preserve |
| [media/audio/tool.ts](https://github.com/djakuzi/blind/blob/3e3d64f432d3e6e10d171dac9931103df0db9dd5/apps/client/src/core/media/audio/tool.ts), const.ts, index.ts | typed getAudio/getAudioGroup, concrete imported WAV assets, asset volume and channels metadata | Supply concrete registry from Assets, Core generic |
| [media/icons/tool.ts](https://github.com/djakuzi/blind/blob/3e3d64f432d3e6e10d171dac9931103df0db9dd5/apps/client/src/core/media/icons/tool.ts) | themed lookup with empty-string fallback | explicit required/optional result |
| [audio/tool.ts](https://github.com/djakuzi/blind/blob/3e3d64f432d3e6e10d171dac9931103df0db9dd5/apps/client/src/core/platform/tool/audio/tool.ts), type.ts | injected adapter, deduplicated preload, play counts, loop/mute state keyed by asset, async destroy | preserve factory; independent voice/emitter identity and bounded lifecycle |
| [web-audio.engine.ts](https://github.com/djakuzi/blind/blob/3e3d64f432d3e6e10d171dac9931103df0db9dd5/apps/client/src/core/platform/tool/audio/engines/web-audio.engine.ts) | lazy AudioContext/master GainNode, decode and reuse AudioBuffer, new source per playback, loop map by asset ID, ended disconnect, close | explicit activation, shared resource leases, multi-source spatial graph |
| [web.adapter.ts](https://github.com/djakuzi/blind/blob/3e3d64f432d3e6e10d171dac9931103df0db9dd5/apps/client/src/core/platform/tool/audio/adapters/web.adapter.ts) | fetch arrayBuffer with response.ok, module-level adapter | bounded injected IO and explicit factory |

Blind assets tree contains UI WAV, SVG, images/fonts and license records. No implemented game spatial audio or GLB resource manager established by inspected tree. Do not copy native adapters or assume channels metadata enforces polyphony. Preserve structural approach, adapt for many machines sharing one sound. Existing stage 5 formats, tools, delivery and budget candidates unchanged; no external version verification or package installation.

## 2. Invariants

Asset identity != semantic definition identity != resource representation != lease != visual/voice instance. Concrete manifest outside Core; no Game dependency. Explicit ownership, bounded load and retention, no mutable shared template state, no evict active lease. User activation and actual audio readiness distinct. Scoped semantic audio never authoritative. No historic playback on restore; no network role or external IO inside Game.

## 3. Decision register

| ID | Direction |
| --- | --- |
| ARCH-MEDIA01 | Layer ownership |
| ARCH-MEDIA02 | Asset identity and manifest |
| ARCH-MEDIA03 | Source versus delivery pipeline |
| ARCH-MEDIA04 | Resource classes and readiness |
| ARCH-MEDIA05 | Acquisition pipeline |
| ARCH-MEDIA06 | Resource identity and representations |
| ARCH-MEDIA07 | Shared lease semantics |
| ARCH-MEDIA08 | In-flight cancellation and failure |
| ARCH-MEDIA09 | Retention and eviction |
| ARCH-MEDIA10 | Model and texture ownership |
| ARCH-MEDIA11 | UI assets and deployment |
| ARCH-MEDIA12 | Audio Tool boundary |
| ARCH-MEDIA13 | Audio activation and status |
| ARCH-MEDIA14 | Mixer and settings |
| ARCH-MEDIA15 | Voice identity and buffer reuse |
| ARCH-MEDIA16 | Spatial audio and listener policy |
| ARCH-MEDIA17 | Semantic audio projection |
| ARCH-MEDIA18 | Voice arbitration and load limits |
| ARCH-MEDIA19 | Playback scheduling and loops |
| ARCH-MEDIA20 | Session and application lifecycle |
| ARCH-MEDIA21 | Memory and delivery accounting |
| ARCH-MEDIA22 | File boundaries and public APIs |
| ARCH-MEDIA23 | Verification and handoff |

### 6.31.1. Layer ownership (ARCH-MEDIA01)

Alternatives: Copy Blind concrete asset registries into Core; Audio Tool imports Game.

**Принято:** Preserve Blind media obtains resource/tool uses it. Assets owns concrete authored files and typed manifest, Config owns neutral policy values, Core Media resolves supplied registry and owns generic resource acquisition/cache, renderer and Audio Tool own technical use, Presentation maps permitted semantic facts to visual/audio requests, App chooses UI feedback. Core imports neither concrete Assets/Config nor @game/@engine, App/Match/Presentation. Bootstrap or consumer composition supplies registry/ports. No new package, Game has no asset availability, URI, sound or graphics dependency.

Основания: ARCH-CORE01/15/19; ARCH-RENDER10/22; Blind core-flow.

### 6.31.2. Asset identity and manifest (ARCH-MEDIA02)

Alternatives: File name is identity; semantic definition revision equals content hash.

**Принято:** Typed immutable authored manifest with stable namespaced asset key, kind, runtime URL, content revision/hash, dependencies, expected transfer/decoded estimates where known and group/criticality metadata in consumer policy. Keep asset key, definition ID/revision, release/build hash, cache representation and runtime lease identity distinct. Validate unique keys/kind references, dependency closure and acyclic acquisition graph, local approved paths and compatible release. No automatic fallback across missing versions or content hot-swap. Provenance/license and authoring metadata separate from runtime critical path. No manifest generator required baseline; candidate TS registry uses Vite imported URLs or verified base-aware public paths.

Основания: 5.15 asset manifest/delivery; ARCH-DEF17; ARCH-RENDER10.

### 6.31.3. Source versus delivery pipeline (ARCH-MEDIA03)

Alternatives: Commit all masters into runtime site; load arbitrary user GLB.

**Принято:** Separate editable source/master, repeatable offline export/validation and deployable runtime files. Client assets/{models,textures,audio,icons,images,fonts,manifest} by role, source archive policy outside runtime dist, exact authoring location 6.41/production. GLB self-contained baseline; reject unapproved external URI/extensions and missing deps in offline checks, no user-provided GLB import. Blender 4.5.17 LTS candidate, WAV masters, glTF Validator and license records; no paid CDN/backend or mandatory LFS. Verify axes/pivots/units/slots/clips vs semantic definitions, not derive authoritative physics from art.

Основания: 5.15; ARCH-RENDER08/10; ADD 3.9/14.

### 6.31.4. Resource classes and readiness (ARCH-MEDIA04)

Alternatives: Preload everything or block simulation on optional sound.

**Принято:** Explicit consumer load plan: bootstrap UI, required playable context, optional cosmetic, lazy preview resources. Required data/visual minimum must be genuinely ready before relevant Client ready; Game creation/step remains independent. Audio activation and optional assets nonblocking; denied audio never blocks required UI/Game. Approved readable placeholders only for explicitly optional or accepted degraded visual assets, no false playable status if essential cue missing. Progress counts completed known tasks/bytes where measurable, indeterminate otherwise; not promise GPU warm-up from decoded model. Retry scoped failed group, preserve successful owned leases, no automatic retry storm.

Основания: 5.15 load groups; ARCH-CORE07/18; ARCH-RENDER02/10; 6.37.

### 6.31.5. Acquisition pipeline (ARCH-MEDIA05)

Alternatives: Unbounded Promise.all; trust Content-Length as hard cap.

**Принято:** Resolve manifest key+revision+representation, validate dependency plan and expected budgets, coalesce compatible in-flight acquisition, queue bounded fetch/decode operations, validate status/type and actual bytes, decode through injected owner loader, validate result and publish lease only if still requested/compatible. Bound streamed bytes (or reject oversized before uncontrolled allocation where API permits), concurrency, aggregate staging/decoded budget and graph size; manifest estimates not proof. Trusted shipped inputs still need offline validation; no remote URL or executable content from user DTO. Decoder CPU/memory may be unbounded by simple byte check; measure and bound trusted asset profiles. No background prefetch by default.

Основания: ARCH-CO07/14/16; 5.15; 5.21.

### 6.31.6. Resource identity and representations (ARCH-MEDIA06)

Alternatives: Cache one object for key irrespective of backend/context.

**Принято:** Cache key includes asset revision, kind and representation profile; context-bound GPU/audio resources include necessary owner/context compatibility identity (not Game tick). Distinguish transfer bytes, decoded reusable resource and per-instance state; do not keep all representations automatically. Model template not mutable instance; per-instance transforms/mixers/skeleton/material variants allocated explicitly. Texture sampling/color-space options that affect interpretation part of representation or separate verified resource. One authoritative cache owner per representation. Renderer-specific loader and audio decoder supplied through narrow ports; Media does not import Renderer or Audio Tool runtime, and those tools do not import concrete registry.

Основания: ARCH-RENDER11/20; ARCH-CORE05/15; 5.15.

### 6.31.7. Shared lease semantics (ARCH-MEDIA07)

Alternatives: Return raw cached mesh; GC decides disposal; reference count requests not actual users.

**Принято:** Media resource entry tracks ready payload, dependency leases and live lease count; each successful acquire returns independent idempotently releasable lease (opaque ownership handle; technical payload access only within approved adapter/consumer). Acquire linearizes at ready publication, distinct lease per requester; release decreases exactly once; active users cannot be evicted. Lease cannot use resource after release, no public mutable cache map. Dependency leases retained until parent payload disposed, release reverse acquisition order. If model and standalone texture share actual SDK object, register single technical disposer/owner; no recursive blind dispose or double charge. Per-instance object cleanup before lease release. Explicit app shutdown invalidates consumers first; unexpected active leases reported, no ordinary forced eviction.

Основания: ARCH-CO08/14; ARCH-RENDER11/20; 5.15.

### 6.31.8. In-flight cancellation and failure (ARCH-MEDIA08)

Alternatives: Cancel one requester aborts all; late decode installs after session dispose.

**Принято:** One in-flight task per compatible key, separate waiter ownership and cancellation. Cancel removes that waiter only; abort supported underlying fetch when no remaining demand, not promise decode cancellation. On late completion check cache generation/task identity and remaining demand, publish only if valid; otherwise dispose decoded resource and release dependency leases. Failed task releases partial resources, removes matching in-flight entry and returns typed failure; later explicit retry starts new task. Compare task identity before deleting to avoid race with retry. No stale asset completion resurrects revoked entity/session; Presentation also checks target generation and desired version. App shutdown stops admission and drains/cleans late nonabortable completions without reactivating owner.

Основания: ARCH-CORE08; ARCH-RENDER10; Blind preloadRequests.

### 6.31.9. Retention and eviction (ARCH-MEDIA09)

Alternatives: Infinite caches; evict active resources on budget pressure.

**Принято:** Bound retained ready entries, measured/estimated bytes by representation, in-flight work and temporary peak separately. Baseline idle LRU (stable access ordinal, not Game time) for zero-live-lease entries; remove oldest idle until candidate fits. No evict active/pinned required dependencies. Oversized candidate or no reclaimable capacity -> explicit unavailable/budget failure; preserve coherent active users, optional caller may choose approved cheaper representation. Avoid deleting useful entries for individually impossible candidate where known. Final resource publication checks actual measured/estimated charge, dispose rejected partial payload. Budget is logical estimated retention not total process/VRAM cap; external technical owners tracked, shared dependencies charged once in their owner. Explicit clear idle and app disposal; no mandatory persistent CacheStorage/service worker.

Основания: ARCH-STATE21; ARCH-RENDER21; 5.15/5.21.

### 6.31.10. Model and texture ownership (ARCH-MEDIA10)

Alternatives: Every GLB clone owns every material; custom shader/decoder suite now.

**Принято:** Renderer-owned technical model/texture loader adapters use pinned GLTFLoader, approved self-contained GLB with PNG/JPEG and MeshStandardMaterial candidate. Shared decoded geometry/material/texture records immutable by convention/guard; clone mutable variants and skinned state when required, track ownership precisely. BaseColor/emissive sRGB, normal/metal/roughness/AO data linear, alpha semantics verified. Optional KTX2/Meshopt (Draco alternative) only after compatibility, quality, decoder payload and memory evidence; no mandatory CDN/worker. GLTF scene template not directly inserted as multiple instances; no authoritative mesh metadata. Disposer releases textures, material, geometry, render target/ImageBitmap separately by actual owner after last use; context loss revalidate/rebuild technical representations and never invalidate Game state.

Основания: 5.5/5.15; ARCH-RENDER08/11/20.

### 6.31.11. UI assets and deployment (ARCH-MEDIA11)

Alternatives: Core embeds theme/game icon set; arbitrary SVG markup.

**Принято:** Preserve Blind MediaIcons lookup concept, move typed icon/image/audio groups and actual files to Assets. Core can resolve supplied key/theme variant where useful, no concrete names; Lucide/Vue and CSS font loading App/shared owner per 6.36. Explicit missing icon fallback only approved, no empty string as successful required resource. Trusted build-time SVG, no untrusted innerHTML. WOFF2 Inter candidate and fallback per 5.18, own license. Vite hashed imports/base-aware URLs, GitHub Pages actual root/project path and MIME validation, coherent versioned release; no network service needed beyond static delivery and no guaranteed offline cold reload. Runtime manifest does not include authoring masters.

Основания: Blind media/icons; 5.11/5.15/5.18; ARCH-CORE01.

### 6.31.12. Audio Tool boundary (ARCH-MEDIA12)

Alternatives: Three Audio and Web Audio in parallel; per-component context.

**Принято:** Use Web Audio API only baseline, preserve Blind platform/tool/audio/{type,tool,index,adapters,engines,helpers}. Tool owns one app AudioContext and listener/output graph, actual voice registry and bus state; Media supplies encoded data and coordinates shared decoded buffer leases using injected Audio Tool decoder/disposer port. Tool owns decoding semantics/context, Media owns retained decoded entry lifetime; no second buffer map with independent eviction. Audio context generation included where representation requires it, invalidate dependent leases safely on context replacement. No audio SDK in Game, no Howler/Three Audio mandatory, no microphone, voice chat/music requirement or custom DSP.

Основания: 5.14; ARCH-CORE15; Blind web-audio.engine.ts.

### 6.31.13. Audio activation and status (ARCH-MEDIA13)

Alternatives: Preload calls implicitly open context; await arbitrary work before activation; resume success equals audible.

**Принято:** Explicit user-gesture activation invokes create/resume promptly within actual activation opportunity, no prior asynchronous resource work that loses gesture. Observe AudioContext.state/statechange and operational graph readiness, report uninitialized/blocked/suspended/interrupted/running/failed/closed as supported; running does not prove audible device. Fetch encoded assets before activation if useful, decode only via prepared compatible context under approved lifecycle. Resume may remain pending; bounded UI operation generation, no automatic repeated contexts or autoplay loops. On late result check owner still alive, close obsolete owned context if necessary. Audio unavailable nonfatal, UI explicit enable path. No Game pause or clock mutation.

Основания: 5.14 autoplay; ARCH-CORE03/06/08; Blind activate.

### 6.31.14. Mixer and settings (ARCH-MEDIA14)

Alternatives: One gain per asset controls everyone; connect each source twice.

**Принято:** Graph source→per-voice gain/filter/panner as appropriate→one selected bus→master→destination. Candidate World/SFX, UI, Ambient (when used); no Music bus unless approved feature. Master/group gain normalized finite [0,1] candidate, asset/per-voice gain safe bounded with headroom, smooth ramps, no double connection. Master mute silences graph and stops decorative one-shots / reconciles loops per lifecycle; no stale unmute replay. App preference store supplies volume/mute, Tool owns actual gain, persist 6.32; no Game state. Compressor/filter optional measured; not guarantee clipping impossible.

Основания: 5.14 mixer/accessibility; UX-SP06; ARCH-CORE07.

### 6.31.15. Voice identity and buffer reuse (ARCH-MEDIA15)

Alternatives: Loop keyed by asset ID as Blind; stop one engine stops all engines.

**Принято:** Separate AssetKey, resource lease, opaque VoiceId scoped to Audio Tool incarnation and consumer owner, persistent emitter key scoped to Presentation generation/entity/role. Many simultaneous sources share one AudioBuffer lease representation but each voice owns its playback node/gain/panner and lease. New AudioBufferSourceNode each start, cannot restart; stop by VoiceId or explicit owner group, not asset ID by default. Per-source ended callback checks exact voice identity, removes once and disconnects nodes/releases lease even on failed start, stop and late end race. No voice ID in Game, no semantic entity key in generic Audio Tool. Completion means audio lifecycle, not gameplay result.

Основания: Blind audio/tool.ts and web-audio.engine.ts; 5.14.

### 6.31.16. Spatial audio and listener policy (ARCH-MEDIA16)

Alternatives: Every part owns PannerNode; free camera expands hearing; maxDistance means silence.

**Принято:** One listener pose supplied by Presentation from allowed context, RH +Y up, metres and actual forward/up (camera -Z convention converted explicitly); validate finite nondegenerate basis. Candidate first person actor/aim, third person and machine listener anchored at authorized actor/seat with presentation orientation as allowed, free build listener stays authorized anchor rather than follow unrestricted free camera. No available anchor -> nonspatial UI only or approved limited ambience. This is presentation policy not new hearing/stealth rule, exact tuning later. PannerNode equalpower default, HRTF optional measured; explicit distance/priority culling independent of maxDistance. No hidden source/raycast or inferred private facts. UI normally nonspatial.

Основания: 5.14 spatial/listener; ARCH-RENDER13/14; ARCH-PROJ02/17.

### 6.31.17. Semantic audio projection (ARCH-MEDIA17)

Alternatives: Play on input press as game success; derive motor activity from key or missing data.

**Принято:** Presentation/audio maps permitted domain facts and scoped events to authored sound roles/asset selectors, source pose/intensity, persistent emitter descriptors. Construction success/damage/impact/break from committed authorized outcomes, UI click separate local feedback. Continuous machine/energy/anomaly/ambient loops from current actual available state; unknown state not zero nor operating. On disappearance revoke emitter without destruction sound. Apply/restore generation clears stale effects/voices and reconstructs currently valid loops only; no past event replay, no global event ordinal or native snapshot. Local receipt identity handles repeated processing of same delivered batch only, not transport dedup guarantee. No effect audio callback mutates Game.

Основания: ARCH-PROJ15–17; ARCH-STATE20; ARCH-RENDER18; 5.14.

### 6.31.18. Voice arbitration and load limits (ARCH-MEDIA18)

Alternatives: Unlimited sounds; reject all important feedback when crowded.

**Принято:** Candidate global cap 32 spatial +8 nonspatial, compare 16/32/64 spatial. Presentation selects eligible emitters by permitted importance/distance/intensity, hysteresis and bounded grouped repeated contacts; Tool enforces capacity including pending starts and voice cleanup, stable tie break. Bounded per-asset/polyphony and owner quotas if needed, explicit dropped cosmetic result, no silent claim played. Reserve important cues only within approved cap, visual/text remains essential channel. At capacity steal lower-priority compatible decorative voice with controlled fade if it fits budget, otherwise stop/release before new start; never create unbounded fading tail. No mandatory node per detail. Audio decoded budget 24 MiB Low/48 MiB Target from 5.21, not compressed bytes.

Основания: 5.14/5.21; ARCH-RENDER19.

### 6.31.19. Playback scheduling and loops (ARCH-MEDIA19)

Alternatives: Audio clock advances Game; replay queued sound after resume.

**Принято:** AudioContext.currentTime only technical scheduling; bounded finite delay/horizon, no unbounded pending starts. Loop is desired persistent state plus actual voice, reconcile by emitter key, smooth gain/playbackRate (rate changes pitch+duration), validate loop points and offsets, no independent pitch shifter promise. Repeated start same desired emitter updates existing voice if compatible, recreate only when needed. Suspended/blocked/muted/background state does not accumulate old one-shots; discard stale transients and on resume derive loops from latest authorized state. Browser audio completion and device latency not logical tick. No autoplay retry or mandatory audio worker.

Основания: 5.14 scheduling/loops; ARCH-TIME18; ARCH-CORE11.

### 6.31.20. Session and application lifecycle (ARCH-MEDIA20)

Alternatives: Closing session closes UI context; keep old emitter after restore.

**Принято:** Differentiate menu, local simulation pause, background, mute, audio interruption, session stop and app dispose. Match/composition supplies policy, Presentation owns session voices and resource leases, App UI voices independent. Session end/restore stops or revokes session voices and pending starts, releases leases and subscriptions; shared idle buffers may remain under budget. Context reused for UI/new session. App dispose first stops consumers, cancels/drops pending resource tasks and drains late completion, disconnects nodes/listeners, invalidates buffer context entries and closes actual context once. No promise JS/GPU/OS memory reclaimed synchronously. Context loss graphics independent of audio except explicit session presentation policy.

Основания: ARCH-CORE06/08; ARCH-RENDER20; 5.14/5.15.

### 6.31.21. Memory and delivery accounting (ARCH-MEDIA21)

Alternatives: Compressed file bytes equal decoded RAM or VRAM; claim guaranteed offline.

**Принято:** Track transfer bytes, retained CPU decoded/encoded estimates, GPU allocation estimate, temporary decode/fetch and voices separately. PCM estimate frames*channels*4 bytes for Float32 AudioBuffer sample storage, plus overhead measured; RGBA8 full mip chain approx 4/3 base where applicable. 5.21 candidates decoded audio 24/48 MiB, total attributable CPU W1 256 MiB/W2 512 MiB, investigation peak 768 MiB, graphics 128/256/384 MiB. Delivery menu <=2 MiB, cumulative first solo <=20 MiB, dist <=100 MiB with 10 code/WASM/fonts/decoders+70 visual+15 audio+5 reserve; no double sum cumulative. Cold/warm readiness and actual load/decode/first-use/peak measured separately. Required resources available locally for solo after readiness, no guaranteed reload offline. No final resource limits chosen beyond prior candidates.

Основания: 5.21; ARCH-RENDER21.

### 6.31.22. File boundaries and public APIs (ARCH-MEDIA22)

Alternatives: Universal resource framework all media must use; circular Media↔Audio/Renderer imports.

**Принято:** Assets manifest and role-specific files; core/media generic contracts/registry/loading/cache/leases plus typed audio/icons/model lookup as needed; core/renderer/resources loader adapter extension; platform audio tool and web adapter/engine/voices/mixer; presentation/audio semantic orchestration. Media receives typed generic loader+dispose ports from external composition, no import of SDK tool runtime; Audio Tool accepts buffer lease or narrow decode capability, does not own Media registry. Presentation receives necessary capabilities; Match/App own lifecycle wiring, no App direct Presentation import. Candidate acquire/release/getProgress/clearIdle/dispose and activate/play/startLoop/updateVoice/stopVoice/setBusVolume/dispose, exact names 6.41. No mandatory empty source directories or over-generalized plugin framework.

Основания: ARCH-MD06–10/18; ARCH-CORE05/19; ARCH-RENDER22.

### 6.31.23. Verification and handoff (ARCH-MEDIA23)

Alternatives: Treat Blind audio implementation and budget arithmetic as tested Rivet behavior.

**Принято:** Verify typed manifest and dependency closure, static delivery path/format/license, bounded group loading/coalescing/cancel/retry, exact leases and disposal on failures, shared textures/AudioBuffers, independent spatial loops, activation/late resume, voice end/stop races, scoped audio and restore, session/UI lifetime, memory/delivery budgets, actual supported browsers. OfflineAudioContext tests graph only, not user activation or hardware. Exact assets, schema, cache limits, audio attenuation/mix/voice priority, browser decode and resource lifetime/performance remain open. No source/config/install/assets or Blind modifications; 6.32 storage next.

Основания: ARCH-PR17/18; 5.14/5.15/5.21.

## 4. Projected file organization

```text
apps/client/src/
├── assets/
│   ├── models/                  # runtime GLB
│   ├── textures/
│   ├── audio/
│   ├── icons/
│   ├── images/
│   ├── fonts/
│   └── manifest/
│       ├── assetManifest.ts
│       ├── modelAssets.ts
│       ├── textureAssets.ts
│       ├── audioAssets.ts
│       ├── uiAssets.ts
│       └── index.ts
├── core/media/
│   ├── type.ts
│   ├── index.ts
│   ├── registry/
│   │   ├── createResourceRegistry.ts
│   │   └── validateResourceManifest.ts
│   ├── loading/
│   │   ├── resourceLoader.types.ts
│   │   ├── loadResource.ts
│   │   ├── loadResourceGroup.ts
│   │   └── createLoadQueue.ts
│   ├── cache/
│   │   ├── resourceCache.types.ts
│   │   ├── createResourceCache.ts
│   │   ├── resolveResourceKey.ts
│   │   ├── acquireResource.ts
│   │   ├── releaseResource.ts
│   │   └── evictIdleResources.ts
│   ├── lifecycle/disposeMedia.ts
│   ├── audio/
│   │   ├── type.ts
│   │   ├── tool.ts
│   │   └── index.ts
│   ├── icons/
│   │   ├── type.ts
│   │   ├── tool.ts
│   │   └── index.ts
│   └── models/
│       ├── type.ts
│       ├── tool.ts
│       └── index.ts
├── core/renderer/resources/
│   ├── loadModelResource.ts
│   └── loadTextureResource.ts
├── core/platform/tool/audio/
│   ├── type.ts
│   ├── tool.ts
│   ├── index.ts
│   ├── adapters/web.adapter.ts
│   ├── engines/web-audio.engine.ts
│   ├── helpers/audio.helper.ts
│   ├── mixer/createAudioMixer.ts
│   ├── voices/
│   │   ├── voice.types.ts
│   │   ├── voiceRegistry.ts
│   │   ├── createAudioVoice.ts
│   │   └── disposeAudioVoice.ts
│   └── spatial/updateAudioPose.ts
└── presentation/audio/
    ├── audioPresentation.types.ts
    ├── createAudioPresentation.ts
    ├── resolveSoundDefinition.ts
    ├── resolveListenerPose.ts
    ├── applyAudioEvents.ts
    ├── reconcileAudioEmitters.ts
    └── selectAudibleEmitters.ts
```

51 projected additional TypeScript files (manifest 6, Media 24, renderer loader 2, audio tool 12, Presentation audio 7). Existing renderer/resources disposal/type files from 6.30 remain, no duplication. Asset directories represent intended content, no empty placeholders or actual binary assets. Source/license records tracked outside critical runtime data as production needs. Config policy paths and composition refined 6.37/41. Media has no concrete const.ts registry import unlike Blind; supplied registry. No core media import of Renderer/Audio runtime, no native adapters, no mandatory decoder or universal plugin framework.

```mermaid
flowchart TD
 B[Composition] --> A[Assets manifest]
 B --> M[Media]
 B --> R[Core renderer]
 B --> T[Audio Tool]
 P[Presentation] --> M
 P --> R
 P --> T
 P --> A
 P --> G[Game types only]
 M --> L[Neutral loader / lease contracts]
 R --> L
 T --> L
 R --> W[Three / browser]
 T --> W
 A --> L
```

Composition supplies loader and disposal operations; dependency direction is not runtime callback direction. Media owns generic lifecycle/retained entries, backend adapters own decoding/use/dispose semantics. Do not import aggregate Core or concrete asset registries from technical Tool. Actual combined type/file graph 6.41.

## 5. Resource contracts and lifetime

Illustrative candidate, not final TS API:
```ts
interface iResourceDescriptor {
  readonly key: string;
  readonly revision: string;
  readonly kind: tResourceKind;
  readonly url: string;
  readonly dependencies: readonly string[];
}
interface iResourceLease<T> {
  readonly resource: T; // narrow authorized technical consumer only
  release(): void;
}
```

Resource payload access not a promise of runtime immutability for SDK objects; shared templates guarded by owner contract. Consumer must not mutate shared resource or use after release. Each lease idempotent and distinct, active count tracks successful ownership, not number of callers ever requesting. Entry holds dependency leases; disposer called once per owned actual technical resource. Representations may share physical SDK object only through explicit common ownership. No duplicate retained buffer registry in Audio Tool.

| Stage | Owner | Failure behavior |
| --- | --- | --- |
| Resolve key/revision and dependencies | Registry | missing/incompatible, no guessed substitute |
| Queue/acquire | Media | bounded pending work |
| Fetch/validate/decode | Injected loader | status/byte/format checks, cleanup |
| Publish ready entry + lease | Cache | actual estimated charge check |
| Instantiate/use | Consumer | instance-owned state, no shared mutation |
| Release | Lease owner | idempotent decrement |
| Evict idle | Cache | only zero active leases, dependency-aware |
| Dispose | Technical owner via cache | release actual objects and dependencies once |

Coalescing: A and B request same representation; one fetch/decode, two leases on success. A cancels while loading -> B unaffected. Both cancel -> abort supported fetch, late decode is disposed if task obsolete/no demand. On retry stale completion must not delete new entry. Consumer generation separately checks target/session. No promise abort stops decode. Idle LRU by bounded access ordering; budget pressure cannot evict active users. Example budget 10, active=6, idle=3, candidate=5: even removing all idle leaves 11, reject candidate; preflight when known. Candidate bytes above limit never retained. Temporary peak measured separately, unknown estimated sizes cannot masquerade as zero. Shared dependency charge once at owner, no forced synchronous memory reclaim.

## 6. Audio runtime

```mermaid
flowchart LR
 V[Source / voice] --> E[Gain / optional filter]
 E --> P[Optional Panner]
 P --> S[World / SFX bus]
 E --> U[UI bus - alternative route]
 S --> M[Master gain]
 U --> M
 M --> D[Destination]
```

Diagram shows alternative routing, each voice selects exactly one bus. Ambient optional, no mandatory music. One AudioContext and listener app lifetime, create/resume in user gesture and observe actual state; running not proof audible. Encoded fetch may precede activation; actual decode via prepared context. No automatic repeated resume/context or backlog replay. Audio status independent of Game ready.

Identity example: engine A and engine B use same asset and decoded buffer entry, each owns a separate voice/lease and panner. Stop A by VoiceId, B unaffected. On session replacement both revoked, UI sound remains independent. Source nodes one-shot start; allocate new node for each playback/loop restart. Cleanup on stop/end/failed start is idempotent by exact voice identity, disconnect and release once; stale callback cannot delete replacement. Tool capacity includes pending starts/fading tails, no over-budget temporary voices.

Listener uses authorized anchor and actual orientation; first/third/vehicle/free-build policies from ARCH-MEDIA16. No hearing or stealth rules introduced. Equalpower baseline, HRTF measured optional. Explicit distance and priority culling, maxDistance is not universal silence. UI nonspatial, no panner per part. Persistent emitter desired state derived from scoped facts, one-shot from authorized outcomes, local UI feedback separate from gameplay success. Current generation only, no historic replay or inferred destruction. Gain ramps and bounded schedule via AudioContext.currentTime, no Game clock. Exact attenuation/priority/loop points tuned later.

## 7. Budgets and readiness

| Candidate from 5.21 | Low | Target |
| --- | ---: | ---: |
| Decoded audio retained | 24 MiB | 48 MiB |
| Spatial voices | compare 16/32/64 | 32 initial |
| Nonspatial voices | 8 initial | 8 initial |
| CPU attributable total | 256 MiB W1 | 512 MiB W2 |
| Estimated GPU | 128 MiB | 256 MiB |

Voice cap candidate 32+8, comparisons not final profile assignment. W2 investigation peak 768 MiB, High GPU 384 MiB. PCM Float32 sample storage example 48kHz*2ch*10s*4=3,840,000 bytes (~3.66 MiB) before overhead; compressed transfer size not decoded memory. RGBA8 1024²=4 MiB base, ~5.33 MiB full mip chain where applicable. No exact GPU/JS process memory promise. Delivery menu <=2 MiB, cumulative first solo <=20 MiB, full dist <=100 MiB (10 code/WASM/fonts/decoders,70 models/textures/UI,15 audio,5 reserve). Candidate cold menu <=3s, first solo <=12s, warm <=5s on defined 5.21 Target network/device, not measured. Record actual load, decode, first draw, readiness, peak, voice glitches, cache hit and eviction. No cold offline guarantee, no mandatory service worker/CDN. Required context resources loaded and owned before relevant Client ready; optional failed audio/graphics explicit, no change to simulation.

## 8. Verification and handoff

| Planned check | Expected |
| --- | --- |
| Manifest duplicate/version/cycle/invalid URI | Reject before acquisition |
| Static base path, missing file, GLB external dependency, license | Verified release artifacts |
| Concurrent acquisition and independent cancel | One task, distinct leases |
| Retry and stale decode result | No resurrection or wrong deletion |
| Budget/active lease/dependency pressure | No active eviction, bounded failure |
| Shared material/texture/model clone and context loss | Exact ownership and independent instance |
| Explicit gesture, denied/pending resume, interrupted context | Accurate status, no autoplay loop |
| Two engine emitters same sound | Independent voice, shared buffer |
| Stop/end/start failure race | Release exactly once |
| Spatial orientation / camera transition / unavailable anchor | Permitted source and listener only |
| Dense events, voice cap and mute/unmute | Bounded, no historic burst |
| Restore/revocation/session exit vs UI | Stale voices removed, current loops only |
| App disposal with pending IO/decode | No active leak or stale completion |
| W1/W2 load/soak and delivery | Measured budgets and latency |
| Headless Game/static dependency | No assets/audio/graphics in simulation |

Planned only. Real loader/codec/SDK compatibility, actual manifest/assets, cache accounting constants, exact mix/attenuation/voice limits, activation/context behavior and performance open. Stage 6.32 storage, 6.33 coordination, 6.37 lifecycle, 6.39/41/42 review; stages 8/9/11/13/15 evidence. No implementation or tests.

## 9. Risk register

| ID | Risk | Priority | Gate |
| --- | --- | --- | --- |
| ARCH-MEDIAR01 | Concrete assets or audio types enter Game/Core reverse dependency | Critical | 6.41/12 |
| ARCH-MEDIAR02 | Asset revision confused with semantic definition or stale cache key | Critical | 11 |
| ARCH-MEDIAR03 | Dependency cycle or hidden external resource load | Critical | 9/11 |
| ARCH-MEDIAR04 | Required readiness falsely reported after missing asset | Critical | 11 |
| ARCH-MEDIAR05 | Unbounded fetch/decode/staging allocation | Critical | 8/13 |
| ARCH-MEDIAR06 | One cancelled waiter aborts other active demand | Critical | 11 |
| ARCH-MEDIAR07 | Stale decode publishes into disposed/replaced owner | Critical | 11 |
| ARCH-MEDIAR08 | Active shared resource evicted or disposed twice | Critical | 11 |
| ARCH-MEDIAR09 | Shared model/material mutation leaks across instances | Critical | 11 |
| ARCH-MEDIAR10 | GPU context invalid representation reused | Critical | 11 |
| ARCH-MEDIAR11 | Activation lost by preceding await or duplicate AudioContext | Critical | 8/11 |
| ARCH-MEDIAR12 | Audio blocked state falsely reported ready | Critical | 11 |
| ARCH-MEDIAR13 | Asset-key loop stops unrelated source | Critical | 11 |
| ARCH-MEDIAR14 | Voice end/stop race releases incorrect lease | Critical | 11 |
| ARCH-MEDIAR15 | Hidden source or free camera leaks unavailable facts | Critical | 7/11 |
| ARCH-MEDIAR16 | Audio event interpreted as authoritative result | Critical | 11 |
| ARCH-MEDIAR17 | Restore/mute/resume replays stale transient backlog | Critical | 11 |
| ARCH-MEDIAR18 | Voice admission/fading tail exceeds cap | Critical | 11/13 |
| ARCH-MEDIAR19 | Session cleanup closes shared UI context or leaks resources | Critical | 11 |
| ARCH-MEDIAR20 | Budget estimate confused with actual RAM/VRAM | High | 13 |
| ARCH-MEDIAR21 | Codec/GLB export/color-space or license incompatible | High | 9/15 |
| ARCH-MEDIAR22 | Static Pages base path/cache readiness assumed | High | 13/15 |
| ARCH-MEDIAR23 | Audio mix/attenuation/comfort insufficient | High | 11/13 |
| ARCH-MEDIAR24 | Speculative cache/decoder/DSP framework expands scope | High | 6.42 |
| ARCH-MEDIAR25 | Blind source or target budgets mistaken for tested RP | High | 9/11 |

25 records, 19 critical and 6 high, all open; overlaps prior design risks possible.

## 10. Result

23 decisions ARCH-MEDIA01–23. Independent candidates: supplied immutable manifest, per-representation cache ownership, independent leases and coalesced waiters, idle-only LRU, separate asset/resource/voice identity, one app AudioContext, authorized listener anchor, bounded audio projection and explicit session cleanup. No runtime tests, new package choices, source/config/assets or Blind changes. Next 6.32 Storage & Serialization.
