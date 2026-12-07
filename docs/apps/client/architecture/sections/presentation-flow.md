# Presentation, rendering, resources and audio

**Status:** Stage 10 consolidation of reviewed design. Historical decisions remain normative until explicitly mapped supersession. Projected APIs, paths, dependencies and numeric profiles are not implemented or empirically qualified unless stated as actual.

**Owner:** Core Renderer/Media/Audio technical resources; Presentation semantic visual/audio mapping (ARCH-RENDER01–23, ARCH-MEDIA01–23). App supplies viewport/settings through composition/Match; Match supplies permitted owned state/events and generation/time. Presentation @game type-only, no Game instance/mutation or Match/App import. Core neutral, injected assets/config. No direct Engine.

## Rendering and camera

Three 0.187.0 and @types/three same version, WebGLRenderer/WebGL2 candidates, not installed. Actual context/limits prerequisite for playable presentation, not Game creation; no transparent WebGPU/WebGL1 fallback. Explicit create/ready/lost/failed/disposed, one active gameplay viewport baseline, separate preview only justified. Canvas resize CSS px vs DPR/render scale/buffer; zero size suspend draw. No auto-loop; Match runner supplies frame. Context loss stop invalid draws, owner recovery/rebuild from latest permitted state; cleanup actual GPU/leases. Scene groups visual only, no authoritative graph.

Registry semantic entity ID + projection generation ↔ visual roles/instance slots; owned coherent set diff, remove revocation not destruction. RH Y-up, +Z model forward/-X right, camera local -Z/+X right; semantic WFromPart·PartFromVisualRoot, SI XYZW; verify authored pivots/asymmetric transforms. Two compatible committed samples, lerp/slerp shortest arc, alpha from external runner (shared 7.38 buffered policy), no interpolation discrete state, no extrapolation baseline; reset on spawn/despawn/restore/generation/split discontinuity or incompatible samples. No hidden data, no speculative canonical movement. Camera first/third person, free build, contextual machine modes; actual permitted up/aim, stable fallback near parallel, bounded pitch, obstruction visual only. Core technical pick mapping→Presentation semantic candidate+generation, Game revalidates actual geometry. Preview local visual, no real ID/physics/cost, exclude nonpickable effects.

Share immutable geometry/material/texture leases; per-instance state independent. Correct meshes before measured compatible instancing, verify slot remapping after remove/swap, bounds and visibility. Industrial PBR MeshStandardMaterial candidate, functional emissive from authorized facts, visual tint not physical material. Character hybrid functional animation, clips/procedural transitions and visual mixer time, root motion never moves physics; mechanical animation follows actual state; decorative debris/effects purely visual, no hidden hit or resource. Reduced motion/flash and restrained transitions retain semantic feedback. Low/Target/High candidates W1 100 parts/25 bodies/12 joints, W2 300/75/40, W3 600/150/80 exploratory, not caps; 30/60/60 FPS and 720p/1080p/1440p profiles candidates. Quality never changes logical dt/rules.

## Assets and Media lifetime

Assets typed immutable manifest key/kind/URL/revision/hash/dependencies/estimates; definition revision separate from asset key and build hash. Editable masters/offline export validation separate runtime files, self-contained GLB candidate and approved PNG/JPEG, explicit source/license/provenance, no unapproved external dependency. Bootstrap UI, required playable context, optional cosmetic/lazy preview groups. Required genuinely ready, audio optional activation not blocking. Media obtains supplied resource, tool uses it. Bounded fetch/decode/dependency plan, one compatible in-flight task, independent waiter cancel, abort underlying only if no demand and supported; generation/late result release. Cache by revision/kind/representation and context compatibility, independently owned idempotent leases; zero-live-lease idle LRU only, no active eviction, separate transfer/decoded/GPU/temporary accounting. Shared mutable variants cloned and actual ownership tracked. No asset lookup or concrete config import in Core.

## Audio

Web Audio API baseline, explicit trusted gesture create/resume promptly, actual AudioContext.state and graph readiness; denied/blocked audio nonfatal with visible cues. App-owned context and bus/master, voice-specific nodes/gain/panner, independent opaque voice/lease and Presentation persistent emitter generation key. Candidate World/SFX, UI, Ambient buses, no music requirement. Smooth bounded gain, technical scheduling currentTime external, bounded pending starts and cleanup. Candidate 32 spatial+8 nonspatial voices, compare alternatives; actual cap/importance/tie rules explicit. Listener pose authorized actor/seat/context, RH frame conversion, no hidden source leakage. Committed outcomes/events and permitted persistent state drive cues, not fabricated collision/operating state; UI click local distinct. Restore/leave stops session voices/late starts, release leases and nodes, app UI independent; mute/hidden/interruption policy explicit. No simulation dependence on audio/graphics.

Verify actual WebGL2 loss/rebuild, frame/pose oracle, scope shrink/stale picks, asset failure/cancel/shared lease, actual audio activation/end/stop races, reduced motion and hardware budgets.

## Source trace

- [6.30 ARCH-RENDER01–23](../../../../stages/06-architecture/30-renderer-and-presentation.md)
- [6.31 ARCH-MEDIA01–23](../../../../stages/06-architecture/31-assets-resources-and-audio.md)
- [7.38 shared visual buffering](../../../../stages/07-networking/38-snapshot-interpolation-and-extrapolation.md)
- [7.52 canonical explicit network refinements](../../../../stages/07-networking/52-networking-architecture-review.md)
- [3.14 AD-ANIM](../../../../stages/03-art-direction/14-animation-direction.md)
- [3.9 material design](../../../../stages/03-art-direction/09-materials-and-textures.md)
- [8.17 CF04–06](../../../../stages/08-roadmap/17-client-and-presentation-foundation.md)
- [Interface tokens](../../interface/sections/design-system.md)
- [Comfort and accessibility](../../interface/sections/accessibility.md)
