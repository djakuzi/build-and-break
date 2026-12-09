# Module boundaries

**Status:** Stage 10 consolidation; reviewed historical design remains normative until explicit mapped supersession. This page does not approve a new contract or claim runtime implementation.

**Owner:** Project Architecture. Direction is default-deny; permission in this matrix is necessary, not sufficient. Every edge must also respect owner-level capabilities and actual export allowlists.

## Cross-owner graph (ARCH-MD01–09, 14–20)

| From / To | Bootstrap | App | Match | Presentation | Core | Game | Engine | Config | Assets |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Bootstrap | — | + | + | + | + | + | × | + | + |
| App | × | — | + | × | + | T/P | × | + | + |
| Match | × | × | — | + | + | + | × | + | × |
| Presentation | × | × | × | — | + | T | × | + | + |
| Core | × | × | × | × | — | × | × | × | × |
| Game | × | × | × | × | × | — | + | × | × |
| Engine | × | × | × | × | × | × | — | × | × |
| Config | × | × | × | × | × | × | × | — | × |
| Assets | × | × | × | × | × | × | × | × | — |

+ = allowed public API subject to capabilities; T = type-only; T/P = type-only or explicitly allowlisted pure public definitions/config getters; × = forbidden; — = owner-local rules. Until exact pure export allowlist exists, App→Game is type-only. Bootstrap is main.ts, not App.vue or app/setup. Core is generic; Config and Assets are passive leaf areas relative to these owners.

Game may use only the exact @engine public entry. Engine has no Game, browser, Node, network, renderer, UI or storage dependency; Game has no Client or transport role, DOM, Node, UI, storage or renderer dependency. Type-only imports, re-exports, dynamic edges and transitive closure cannot bypass these restrictions. Exact @game/@engine root entrypoints were not present at pinned M00; actual F09, PH01, PH02 and PH03 entries are now qualified in their bounded profiles.

Match owns coordination and external session lifetime, not semantic rules; Presentation uses only Game public types, read data/events supplied by consumers, no Game instance or mutation capability. App operates through Match, with only approved pure read/type exceptions. Do not retain native handles or mutable simulation objects in UI stores. Solo must not initialize transport. Network specifics require Stage 7 sources and Client owner review.

## Local layers (ARCH-MD10–13)

Core platform/tool may depend on its neutral runtime; runtime cannot depend back on a tool. Feature peers and feature→overlay imports are forbidden; Shared cannot import business layers. UI lower-layer dependencies are directional: atoms/effects no component-layer dependencies; elements→atoms; interaction→atoms/effects/elements; ui→lower/ui; widgets→lower/widgets. Same-layer ui/widgets still require acyclicity. Use the exact App matrix in 6.3 §6 for a concrete task; this summary is not a broader permission.

## Verification and change

Resolve actual paths and aliases in the appropriate compiler context. Scan every production source, including unused files and SFC scripts; check type-inclusive cycles, runtime closure, external declaration closure and environment restrictions separately. Owner tests may inspect owner internals; cross-owner tests use public APIs. Production cannot import tooling, docs or fixtures. New edges require owner, purpose, exact target, kind, cycle/closure review and tests. No allowlist relaxation for convenience.

Foundation boundary harness is qualified. At M00 the actual graph was BLOCKED by missing Engine/Game roots; F09 and PH01 actual scoped graph checks subsequently passed. Run the commands in [code verification](../../code/rules/codeVerification.md); a fixture pass is not actual headless evidence.

## PH01 exact private compiler mapping

CHG-PH01-PRIVATE-RAPIER-01 C2 engineering acceptance is recorded in [PH01 final acceptance](../../workflow/sections/ph01-final-acceptance.md). It permits only the named private Rapier adapter compiler and verified generated projection, with two exact consumers (internal qualification and public world composition). Ordinary Engine/Game ES2022/types:[]/strict/skipLibCheck:false remains unchanged; no platform runtime permission, raw SDK public export, new cross-owner edge or general generated-source exemption. Effective on main only after guarded integration.

## Source trace

- [6.3 ARCH-MD01–20 (matrix §§5–8)](../../../stages/06-architecture/03-module-and-dependency-architecture.md)
- [6.1 principles](../../../stages/06-architecture/01-architecture-principles.md)
- [6.42 reconciliation](../../../stages/06-architecture/42-architecture-review.md)
- [M00 actual scope and limitations](../../foundation/11-foundation-verification.md)

## PH02 additive public geometry mapping

The existing exact private compiler/projection exception is retained. The public composition leaf adds createPhysicsGeometryWorld and neutral structural contracts only, with exact allowlist updates and no additional SDK imports or owner edges. The isolated Game consumer compiles through @engine without platform/vendor declaration closure. See [PH02 acceptance](../../workflow/sections/ph02-final-acceptance.md).

## PH03 additive public simulation mapping

The exact existing private compiler/projection exception is retained. The public composition leaf adds createPhysicsSimulationWorld and 12 neutral type names. Generated declaration policy admits exactly the authored iSimulationBodyState discriminated union AST alongside existing interfaces/functions; no arbitrary alias, native SDK or platform exemption. Game-owned consumer uses only @engine; 32/32 actual gates including public compile/runtime and controlled faults. See [PH03 acceptance](../../workflow/sections/ph03-final-acceptance.md). No new owner/dependency edge.

## PH05 owner-local structural graph mapping

Ten internal Game Construction leaves under graph/ and assemblies/ qualify projected topology and immutable candidate state without changing the @game/@engine entrypoints or adding a cross-owner edge. Assemblies consumes graph, never the reverse. Exact actual architecture and strict ES-only compiler pass; full 38-gate regression confirms unchanged baseline artifact bytes. See [PH05 acceptance](../../workflow/sections/ph05-final-acceptance.md). No new policy exception, live identity capability or native representation contract.

## PH08 owner-local structural load mapping

Five internal Game Construction leaves under loads/ qualify interval-average residual wrench capture, evidence preparation, deterministic tree and bounded cyclic solving, and full endpoint residual certification. The load types have no runtime imports; collection consumes the existing graph/assemblies registry read seam; solver leaves consume only prepared load types; evaluator composes these leaves. Graph and assemblies do not depend on loads. No production Engine import, public Game/Engine export, additional owner edge, dependency, generated-source exception or policy change. Owner-local tests inspect actual registry/evaluator; native consumer uses only the existing exact @engine public entry. Strict ES-only compiler closure and actual architecture pass; full41-gate regression confirms unchanged baseline artifact bytes. See [PH08 acceptance](../../workflow/sections/ph08-final-acceptance.md). No live World authority, general native attribution or Damage integration inferred.
