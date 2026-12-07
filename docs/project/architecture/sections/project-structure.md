# Project structure

**Status:** Stage 10 consolidation; reviewed historical design remains normative until explicit mapped supersession. This page does not approve a new contract or claim runtime implementation.

**Owner:** Project Architecture / Foundation.

## Actual M00 layout

| Path | Actual role |
| --- | --- |
| package.json, package-lock.json | Single private ESM npm root and reviewed lock |
| tsconfig.base.json, tsconfig.json, tsconfig.node.json | Shared and root compiler contexts |
| engine/tsconfig.json, engine/tsconfig.test.json | Engine compiler/test contexts only |
| game/tsconfig.json, game/tsconfig.test.json | Game compiler/test contexts only |
| apps/client/src/main.ts, App.vue, apps/client/index.html | Minimal static Vue bootstrap |
| apps/client/vite.config.ts and client tsconfig files | Build/compiler contexts |
| tests/foundation/ | Scoped actual and synthetic qualification tools and tests |
| docs/stages/ | Retained historical plans/decisions |
| docs/project/foundation/ | M00 evidence |

Actual paths are pinned to M00 commit d0a061bde58cff11200f7a82df1d343c83295efd. The 288 baseline blobs were verified by F08.1. No Engine/Game src/index.ts exists at that baseline. Stage10 adds documentation, not source scaffolding.

## Projected owner roots

The complete design tree in 6.41 is a candidate inventory: Engine math/ECS/physics/time; Game game/world/definitions/systems/commands/state and other semantic areas; Client app/core/match/presentation/config/assets. No creation of a directory or placeholder merely to satisfy the tree. Owner public entries and aliases become actual only with authorized implementation and qualification. Single root install; no child package manifests, workspaces or independent publishing by default. Web-only MVP; no native platform bridge.

Developer docs and .ai-core stay outside public/dist. Stage14 owns permanent CI, Stage15 permissioned release. Do not treat planned or previous temporary workflows as current repo configuration.

## Source trace

- [6.2 repository and package policy](../../../stages/06-architecture/02-repository-and-package-architecture.md)
- [6.41 projected inventory](../../../stages/06-architecture/41-complete-project-structure.md)
- [6.42 reconciliation](../../../stages/06-architecture/42-architecture-review.md)
- [M00 actual file evidence](../../foundation/11-foundation-verification.md)
- [F08 implementation plan](../../workflow/sections/f08-implementation-plan.md)
