# Client project setup

**Status:** Stage 10 consolidation of reviewed design. Historical decisions remain normative until explicitly mapped supersession. Projected APIs, paths, dependencies and numeric profiles are not implemented or empirically qualified unless stated as actual.

**Owner:** Client Foundation / Project Setup.

## Actual M00 setup (not projected full app)

Single private ESM npm root, Node24.23.0/npm11.21.3, Vue3.5.47, Vite8.4.1, TypeScript6.0.3 pinned. Actual main.ts creates Vue and mounts #app; App.vue static heading and Foundation text. Client app/test contexts separate. No runtime Pinia/router/Three/Reka/Lucide/i18n/idb/Zod/Trystero installed; no approved network provider. No native package/app, no extra child manifest or workspace.

From repo root after qualified toolchain: npm ci; npm run dev. Vite actual root apps/client, base /build-and-break/, host 127.0.0.1 for dev/preview, output root dist, emptyOutDir false, sourcemap false, assetsInlineLimit0. Confined build refuses nonempty output, symlink/invalid output, unreviewed config and nonregular public files; do not bypass by overrides or destructive arbitrary cleanup. Use authorized clean output directory procedure from M00 evidence. No automatic external dev exposure. Actual aliases exact @engine/@game targets projected nonexistent source, @/ Client; alias existence not permission to import. Dev deny docs/.ai-core/tests/secrets; artifact checks separate, no source maps or docs in dist.

Root npm run check ordered static/required tests; npm run test:e2e, npm run build, npm run artifact:check, npm run artifact:inventory separately. Browser provisioning pinned Playwright actual qualification environment; no Firefox/WebKit/native hardware proof. Static GitHub Pages design, not deployed release; permanent CI Stage14 and permissioned release Stage15 separate. Hash router candidate future, no fabricated current route. No new install/build during F08.5.

- [Client verification and future gates](sections/verification.md)
- [Planned application lifecycle](../architecture/sections/app-lifecycle.md)
- [Actual 19 npm scripts](../../../project/code/rules/codeVerification.md)
- [Client architecture](../architecture/index.md)

## Source trace

- [M00 clean checkout and build evidence](../../../project/foundation/11-foundation-verification.md)
- [Actual Vite policy](../../../../apps/client/vite.config.ts)
- [Actual entry](../../../../apps/client/src/main.ts)
- [Actual shell](../../../../apps/client/src/App.vue)
- [Actual lock pins/scripts](../../../../package.json)
- [8.17 later Client Foundation](../../../stages/08-roadmap/17-client-and-presentation-foundation.md)
