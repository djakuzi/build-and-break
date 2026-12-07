# App flow and application ownership

**Status:** Stage 10 consolidation of reviewed design. Historical decisions remain normative until explicitly mapped supersession. Projected APIs, paths, dependencies and numeric profiles are not implemented or empirically qualified unless stated as actual.

**Owner:** Client App (ARCH-APP01–20, ARCH-FEAT01–21). App owns user scenarios, local drafts/settings, UI composition, scoped display and navigation. Match owns actual session/intent/read; Core infrastructure; Presentation visual resources; Game rules. No direct Engine import, Game instance/step, raw network or solver/renderer object in App.

## Layers and directed imports

main.ts bootstrap distinct from App.vue UI root. Ten Blind-derived layers: setup/router/layouts/providers/overlay/view/features/stores/domain/shared. Use exact 6.3 matrix; allowed edges within App below (self denotes owner-local, never cycles). Cross-area capability restrictions cumulative.

| From | Allowed other App layers |
| --- | --- |
| Root | setup, router, view, providers, layouts, overlay, shared |
| setup | overlay, features, stores, domain, shared |
| router | view |
| view | layouts, overlay, features, stores, domain, shared |
| providers | overlay, features, stores, domain, shared |
| layouts | stores, shared |
| overlay | stores, domain, shared |
| features | stores, domain, shared |
| stores | domain, shared (pure contracts/utilities) |
| domain / shared | None |

Root no direct Game/Match runtime; setup binds narrow lifecycle/read ports; router only neutral Config/navigation and permitted navigation helpers, no business. Vue Router hash history candidate, no pinned version or installed dependency. Candidate menu/lobby/game/settings/blueprints routes; result in game, loading/dialog/error not routes; in-game panels do not destroy session. Private invite intake and scrub before hash router per [Match](match-flow.md). No secret in routes or history state.

View composes feature widgets/layout/overlay, navigates after observed operation result. Features independent peers, no feature→feature/overlay; provider/view mediates cross-scenario actions, dialog/notification and confirmation. Layout structural slots not feature logic. Domain pure client-specific shape/mapping/codec; no Vue/Pinia/DOM/IO or gameplay rules. Shared generic primitives, no business dependencies. App→Game type-only until actual approved pure leaf allowlist; no semantic authority from UI.

## Features, stores and data flow

Candidate nine Setup Stores: settings, blueprints (app lifetime); preGame (preparation draft); session, gameplay, workspace (generation scoped); loader, dialog, notifications (explicit owner scope). Return all actual state refs and explicit getters/actions; independent local component/composable state for short-lived filters/hover. No global mutable composable singleton. Setup injects read-only Match subscription once; store never invokes lifecycle or submit. Owned scoped DTOs shallowRef root replaced, correlated read slices coherent, no reactive Game/ECS/Three/native instance. Match owns occurrence/admission/commit evidence; display records bounded, distinguish pending, admitted, committed, rejected, unknown.

Features cover session setup/lobby/gameplay/mode, interaction/build/catalog/inventory/configuration, Blueprint/settings/locale/pause and feedback as exact 6.35 inventory. User gesture → feature validation/draft → Match intent → Game operation → scoped result/read → view/store. Preview, selection and cost estimates advisory; origin context/revision preserved. No optimistic canonical inventory transfer or machine/energy state; unknown not zero. Catalog immutable read, no duplicating authoritative store. Workspace selection/draft/preview revisions local; settings desired/effective/persisted distinct; Blueprint repository owner-local and independent of Match. Pause capability/result from Match, not store boolean; shared menu does not pause authority. Loader reports actual tasks, dialog resolver lives in owner scope and resolves once; generation change resets stale actionable data and callbacks, not rollback of committed effects.

Verify exact source/SFC/lazy graph, route reload/back static base, stale selection and dialog resolution, actual fresh Pinia, read replacement, no peer imports or direct mutation.

## Source trace

- [6.34 ARCH-APP01–20](../../../../stages/06-architecture/34-application-layers-and-domain.md)
- [6.35 ARCH-FEAT01–21](../../../../stages/06-architecture/35-features-and-application-stores.md)
- [6.3 App matrix and capabilities](../../../../stages/06-architecture/03-module-and-dependency-architecture.md)
- [Project dependency matrix](../../../../project/architecture/sections/module-boundaries.md)
- [Setup ownership](app-lifecycle.md)
- [Persistence](storage-flow.md)
- [Code conventions](../../code/rules/codeStyle.md)
- [Match public boundary](match-flow.md)
