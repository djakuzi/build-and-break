# Application lifecycle and setup

**Status:** Stage 10 consolidation of reviewed design. Historical decisions remain normative until explicitly mapped supersession. Projected APIs, paths, dependencies and numeric profiles are not implemented or empirically qualified unless stated as actual.

**Owner:** Bootstrap and App Setup concrete tasks; Core/app/setup generic runner (ARCH-SETUP01–19).

Actual main.ts only creates Vue app and mounts existing #app; throws if missing. App.vue static title/Foundation text. No Pinia/router/i18n/Match/tools/asset/audio lifecycle implemented. Projected lifecycle below is not current behavior.

## Planned boot and readiness

main.ts explicit composition creates app-scope tools and idle Match, no import-time IO/Game/room/RTC. Before hash router, private bounded invite intake/scrub per Stage7. Validate task registry phase+key uniqueness, dependencies, acyclicity and legal phase before effects. Per-app runner with attempt token/generation/AbortSignal and immediate cleanup registration. preMount stable sequential topological order; independent postMount bounded concurrency candidate2. Blocking/background explicit.

PreMount preferences once, safe defaults and effective locale, theme/scale/comfort, create Pinia before stores, i18n/router installed when supported, resolve initial route under bounded startup policy; mount shell/loader. PostMount actual root/view observation, one app-owned Input start, bind narrow Match read-only stores once, context UI, required resources. No gameplay input binding until Match. App ready iff shell/initial route and mandatory blocking tasks actual ready or expressly approved degraded. Optional assets/audio not blocking; user gesture activation no hidden context creation. Loader reports owner facts by scope, not second scheduler or invented progress.

States created/preMount/mounted/starting/ready/failed/disposing/disposed; task waiting/running/ready/degraded/error/blocked/cancelled. Required failure cannot be hidden behind timeout. Explicit eligible retry only after cleanup, one active attempt, dependencies/budget rechecked; retain successful independent leases, retry blocked descendants when prerequisites recover. Missing required capability fail/blocked; safe fallback e.g. memory preferences, supported bundled locale/no audio explicit. Late completion discard/release, no stale ready. Task acquisition immediately registers cleanup before await; commit transfers ownership, failed attempts reverse cleanup.

Dispose fence admission, invalidate generations, cancel work; while valid capabilities remain leave Match and neutral/revoke input; detach subscriptions/watchers, cancel overlays, stop tools, release resources, unmount. Session leave independent of app shutdown; no guaranteed asynchronous unload save/packet; pagehide terminal shared, BFCache shell only. Measure external monotonic startup/route/first Solo and asset time separately, bounded local diagnostic, no telemetry.

Verify actual startup task order, missing/duplicate/cycle, blocking/degraded, cancellation/retry/late cleanup, one mount/read binding, no implicit network or Game, actual session leave.

## Source trace

- [6.37 ARCH-SETUP01–19](../../../../stages/06-architecture/37-application-lifecycle-and-setup.md)
- [7.48 pre-router/private invite and startup](../../../../stages/07-networking/48-complete-network-integration.md)
- [7.52 canonical explicit network refinements](../../../../stages/07-networking/52-networking-architecture-review.md)
- [Actual bootstrap](../../../../../apps/client/src/main.ts)
- [Actual static shell](../../../../../apps/client/src/App.vue)
- [Preferences](storage-flow.md)
- [Session lifecycle](match-flow.md)
- [Qualification](../../projectSetup/sections/verification.md)
