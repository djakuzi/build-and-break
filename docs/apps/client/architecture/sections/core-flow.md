# Core flow and browser platform

**Status:** Stage 10 consolidation of reviewed design. Historical decisions remain normative until explicitly mapped supersession. Projected APIs, paths, dependencies and numeric profiles are not implemented or empirically qualified unless stated as actual.

**Owner:** Core (ARCH-CORE01–20). Generic browser infrastructure only. No imports of App, Match, Presentation, Game, Engine, Config or Assets; inject neutral config/registry and narrow ports. No gameplay action names or rule state.

## Technical tools

Preserve core/app, dom, types, lib, platform, input, media and justified renderer. platform/runtime neutral facts; adapter typed explicit supplied registry or direct web adapter factory; platform/tool/<name>/{index.ts,tool.ts,type.ts,adapters/,helpers/,engines/} where useful. Tool→runtime, no reverse; tool peers independent by default; higher owner composes. No generic service locator, HTTP scaffold without actual use, native/Electron/Capacitor/mobile bridge or backend requirement. Browser desktop HTTPS (localhost dev), keyboard/mouse; Windows/macOS primary, Linux/Safari supplementary per technical matrix. API availability differs from successful initialization; actual probe, permission, failure and readiness explicit.

| Tool/area | Responsibility |
| --- | --- |
| system/runtime | Secure context/capability and lifecycle observation |
| view | CSS viewport size/DPR, actual fullscreen state, resize |
| scheduler | External monotonic time, cancellable one-shot frame/timeout |
| input | Browser capability adapter including pointer lock; core/input generic routing |
| storage/filesystem | Neutral bounded browser IO, not owner schemas |
| media/audio/renderer | Generic acquisition/leases, technical playback/graphics |
| transport | Neutral bounded byte lanes, observed endpoint, custody and lifecycle (Stage7) |
| core/app/setup | Generic task graph runner, not concrete App tasks |

Create app-scope tools explicitly, session resources by consumer; no import-time IO, listeners, timers, room or context. Typed expected unavailable/denied/unsupported/cancelled/failure, actual success evidence; operation generation, AbortSignal when supported, late result discard/release, no timeout-as-rollback. One owner per listener/resource; reverse partial cleanup and repeat-safe disposal. DOM helpers explicit elements, no arbitrary markup or global import effects. Pure lib/types small, no redundant game math. Monotonic time separate calendar metadata, CSS px separate render buffer, actual browser event confirmation for fullscreen/lock. App/Match/Presentation use public entries only.

Stage7 transport private web adapter alone imports selected SDK; no wire semantics, participant/seat IDs, protocol, Config lookup or authority decisions in Core. Local encoded pair and remote technical routes distinct owned endpoint resources, bounded queues, exclusive consumer drain, no in-stack dispatch. Neutral Web Crypto only with injected policy. No actual provider activated. See [Match protocol and session](match-flow.md) for application owners.

Verify isolated tool sets, import effect traps, injected failures, actual browser capability/denial, generation/cancel, viewport/DPR/resize, cleanup and native custody; mock IO not native feasibility proof.

## Source trace

- [6.28 ARCH-CORE01–20](../../../../stages/06-architecture/28-client-core-and-platform.md)
- [7.6 transport boundary](../../../../stages/07-networking/06-transport-abstraction.md)
- [7.50 Core tool structure](../../../../stages/07-networking/50-complete-networking-project-structure.md)
- [7.52 canonical explicit network refinements](../../../../stages/07-networking/52-networking-architecture-review.md)
- [Project dependency matrix](../../../../project/architecture/sections/module-boundaries.md)
- [Input](input-flow.md)
- [Renderer and Media](presentation-flow.md)
- [Storage](storage-flow.md)
- [Setup](app-lifecycle.md)
