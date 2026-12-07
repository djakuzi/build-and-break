# 6.38 — Code Style & Module Organization

**Проект:** Rivet Paradox.  
**Блок:** Engineering Standards, 1/3.  
**Дата:** 2026-12-07.  
**Статус:** проектирование, не реализация.  
**План:** [Architecture Plan](00-architecture-plan.md).  
**Основания:** [Repository](02-repository-and-package-architecture.md), [Modules](03-module-and-dependency-architecture.md), [Contracts](04-contracts-and-ownership.md), [Client Core](28-client-core-and-platform.md), [App layers](34-application-layers-and-domain.md), [Shared UI](36-shared-ui-and-design-system.md), [Setup](37-application-lifecycle-and-setup.md), [Language](../05-tech-stack/03-programming-language.md), [Toolchain](../05-tech-stack/19-development-toolchain.md).

## 1. Reference evidence

Read-only Blind feature/engine-math at 3e3d64f432d3e6e10d171dac9931103df0db9dd5. Inspected actual source, rules and configuration.

| Source | Observed | Rivet adaptation |
| --- | --- | --- |
| [project codeStyle](https://github.com/djakuzi/blind/blob/3e3d64f432d3e6e10d171dac9931103df0db9dd5/docs/project/code/rules/codeStyle.md) | camelCase, i/t prefixes, semantic classes, const dictionaries, public entries | preserve |
| [project formatting](https://github.com/djakuzi/blind/blob/3e3d64f432d3e6e10d171dac9931103df0db9dd5/docs/project/code/rules/codeFormatting.md) and [Prettier](https://github.com/djakuzi/blind/blob/3e3d64f432d3e6e10d171dac9931103df0db9dd5/prettier.config.mjs) | 2 spaces, single quotes, semi, trailing all, width 140, LF, Markdown excluded | preserve except width 100 per 5.19 |
| [client codeStyle](https://github.com/djakuzi/blind/blob/3e3d64f432d3e6e10d171dac9931103df0db9dd5/docs/apps/client/code/rules/codeStyle.md) and [componentProps](https://github.com/djakuzi/blind/blob/3e3d64f432d3e6e10d171dac9931103df0db9dd5/docs/apps/client/code/rules/componentProps.md) | View/Layout/Widget/Ui/App, Props prefix, child options, shared fragments, typed SFC | preserve with stricter optionality and native control ownership |
| [AppButton.vue](https://github.com/djakuzi/blind/blob/3e3d64f432d3e6e10d171dac9931103df0db9dd5/apps/client/src/app/shared/components/ui/button/AppButton.vue) | typed props, Pick, withDefaults, computed, explicit child attrs, BEM, custom input | reuse organization, not custom click or permissive CSS/defaults |
| [storage/tool.ts](https://github.com/djakuzi/blind/blob/3e3d64f432d3e6e10d171dac9931103df0db9dd5/apps/client/src/core/platform/tool/storage/tool.ts) | factory closure, local relative imports, type.ts, generic JSON cast | preserve tool convention, runtime validation required |
| [root ESLint](https://github.com/djakuzi/blind/blob/3e3d64f432d3e6e10d171dac9931103df0db9dd5/eslint.config.mjs), [client ESLint](https://github.com/djakuzi/blind/blob/3e3d64f432d3e6e10d171dac9931103df0db9dd5/apps/client/eslint.config.mjs), tsconfig.base.json | flat configs, TS recommended, Vue parser/context, base noEmit/noUncheckedIndexedAccess/Bundler | one scoped root config and stronger agreed checks |
| [codeVerification](https://github.com/djakuzi/blind/blob/3e3d64f432d3e6e10d171dac9931103df0db9dd5/docs/project/code/rules/codeVerification.md), engine/AGENTS.md, game/AGENTS.md | nonmutating checks, public API, headless constraints, consumer verification; architecture mainly review | automated graph and environment closure per RP 6.3, tests 6.39 |

Reference package layout differs: RP one private root npm package, aliases not separate packages. Blind Engine Three.js rule does not supersede RP headless Engine. Blind Options Stores, unchecked generic JSON, UI custom Input click and width 140 not copied. Earlier TS7 candidate explicitly superseded by TS6.0.3 in 5.19. No current external version/compatibility verification.

## 2. Invariants

Style must serve ownership and behavior. No public SDK handles or Game dependencies on source of input. No naming rule authorizes a new layer, class or import. No type-only bypass. Formatting, typing, static dependency checks and behavioral tests are independent. No implementation at stage 6.

## 3. Decision register

| ID | Direction |
| --- | --- |
| ARCH-STYLE01 | Naming baseline |
| ARCH-STYLE02 | File suffixes and organization |
| ARCH-STYLE03 | Function vocabulary |
| ARCH-STYLE04 | Type design |
| ARCH-STYLE05 | Dictionary constants and exhaustive maps |
| ARCH-STYLE06 | Function and module size |
| ARCH-STYLE07 | Public entrypoints and contract ownership |
| ARCH-STYLE08 | Import paths and grouping |
| ARCH-STYLE09 | Strict TS and environment contexts |
| ARCH-STYLE10 | Error and result conventions |
| ARCH-STYLE11 | Ownership and mutation |
| ARCH-STYLE12 | Engine/Game hot paths and semantic units |
| ARCH-STYLE13 | Vue component naming and SFC layout |
| ARCH-STYLE14 | Component props composition |
| ARCH-STYLE15 | Composables and Stores |
| ARCH-STYLE16 | CSS and UI code style |
| ARCH-STYLE17 | Comments and public documentation |
| ARCH-STYLE18 | Formatting and lint policy |
| ARCH-STYLE19 | Verification and handoff |

### 6.38.1. Naming baseline (ARCH-STYLE01)

Alternatives: Adopt unrelated TS conventions; mechanically rename established design contracts.

**Принято:** Preserve Blind camelCase directories/files/functions/variables, UPPER_SNAKE_CASE semantic constants, iPascalCase interfaces and tPascalCase type aliases, Model/Service prefixes for corresponding classes, Vue naming exception. Use meaningful domain vocabulary and conventional acronym forms (entityId, dtSeconds, getWorldState); generic parameters T, TValue or TContext are not t-prefixed type aliases. Constants convention for meaningful immutable named constants, not every local const binding. Preserve approved public names and definition IDs; naming is not grounds for breaking contract. Directory/file examples in 6.5–37 are candidates, reconcile inconsistencies in 6.41 explicitly.

Основания: Blind project/code/rules/codeStyle.md; ARCH-CO04.

### 6.38.2. File suffixes and organization (ARCH-STYLE02)

Alternatives: One suffix for every possible kind; one file per function or giant utils.ts.

**Принято:** Default camelCase .ts for implementation, .types.ts for grouped types, .const.ts for constants (existing .constants.ts accepted), .model.ts/.service.ts only actual roles, .helper.ts for cohesive reusable helper, .actions.ts or actions/ for substantial actions, .schema.ts for validation, .store.ts/.setup.ts/.contract.ts/.preset.ts for established owners. Preserve Blind technical tool/{type.ts,tool.ts,index.ts,adapters/,engines/,helpers/} and existing setupLifecycle.type.ts as scoped conventions, not universal singular type suffix. Local small types/helpers remain near use, split by responsibility and dependency/lifetime not arbitrary line threshold. No global catchall utils/models/services/types bucket or empty scaffold.

Основания: Blind codeStyle; ARCH-CORE05; ARCH-SETUP19; ARCH-APP19.

### 6.38.3. Function vocabulary (ARCH-STYLE03)

Alternatives: Generic processData, getValue, async prefix; ambiguous get mutates state.

**Принято:** Use create for factory, handle for event, is/has/can/should for predicate, get/read for query, resolve for pure resolution, validate for checks/result, prepare for candidate plan, apply/commit/submit for documented mutation/admission, set/update for explicit changes, dispose/release for lifetime. Names do not replace contracts; document query cache side effects and distinguish preview from execution. No async prefix; async semantics obvious in return contract. Avoid magic abbreviations except established mathematics/domain terms. Use unit/frame names for ambiguous scalars/vectors and stable semantic IDs distinct from backend handles. No generic patch of world.

Основания: Blind naming; ARCH-CO04/09; ARCH-MATH; ARCH-PCE.

### 6.38.4. Type design (ARCH-STYLE04)

Alternatives: Everything interface or everything type; type aliases as runtime validation.

**Принято:** Interface for named object/port shape, type for unions, aliases, derived/mapped values. Discriminated unions for operation outcomes/state variants, exhaustiveness by compiler with never checks in trusted typed paths, unknown at untrusted boundary. Use readonly owned data contracts and optionality explicitly; distinguish absent, unavailable, null, zero/false, and empty as specified per domain. exactOptionalPropertyTypes: do not assign undefined to absent-only optional keys. noUncheckedIndexedAccess: check missing entries, no unchecked indexing. Narrow via actual checks, not as cast, generic getJson<T> or non-null assertion. Branded IDs only when justified; runtime checks still required.

Основания: Blind codeStyle; ARCH-CO04/06–08; TS-DT; ARCH-STORE14.

### 6.38.5. Dictionary constants and exhaustive maps (ARCH-STYLE05)

Alternatives: Runtime enum and repeated string unions; export mutable tables.

**Принято:** Preserve Blind const dictionary with as const and derived value union (typeof MAP)[keyof typeof MAP]; use satisfies for exhaustive typed mapping without unnecessary widening. Distinguish keys from values explicitly. Prefer literal unions for simple local variants; don't create dictionary merely to avoid two occurrences. With erasableSyntaxOnly candidate avoid runtime enum/namespace and parameter-property syntax; explicit field declarations/constructor assignments if class used. as const/readonly is compile-time only; share immutable-by-ownership definitions, validate trusted data and freeze where meaningful, no mutation through aliases. Never serialize enum ordinal as implicit protocol or definition identity.

Основания: Blind constant dictionary; ARCH-DEF; TS-DT03–04.

### 6.38.6. Function and module size (ARCH-STYLE06)

Alternatives: Require one export/file or classes for every system.

**Принято:** Use cohesive function modules and closures/factories for per-instance owned state, pure functions for calculations and stateless mapping. Class only justified model/service/lifetime invariants, no abstract base hierarchy by default. Keep state near owner; extract function when its semantics, reuse or independent verification justify it. Prefer direct control flow and explicit loops in measured hot paths; avoid allocation-heavy abstractions only after evidence, not premature optimization. No fixed line limit or generic service locator. Public exported functions explicit argument and return contracts; infer local types when clear, avoid needless annotations and redundant generics.

Основания: Blind class rule; ARCH-ENG; ARCH-CO05; ARCH-SYS.

### 6.38.7. Public entrypoints and contract ownership (ARCH-STYLE07)

Alternatives: Export all from recursive barrels; SDK handles become public domain types.

**Принято:** @engine and @game exact public src/index.ts exports; module-local index.ts only intentional public surface, explicit named export/export type, no export * for broad boundary. Internal owner imports direct specific files, never own aggregate barrel that creates cycle. Other packages/logical areas consume public entrypoints, not deep internals. Public contract defined by semantic owner, narrow capability ports defined by consumer at allowed level and injected externally, no duplicated DTO or central shared-contract package. Explicit type/return surfaces include units, validity, ownership, lifetime, error behavior and scope. No raw Rapier/bitECS/glMatrix/Three SDK types at Game/Engine public boundary. Default exports only framework/tool required (e.g. config, SFC convention).

Основания: ARCH-RP; ARCH-MD02–04/18; ARCH-CO02–04; Blind imports.

### 6.38.8. Import paths and grouping (ARCH-STYLE08)

Alternatives: Copy package names or permit @game/*; use import type to bypass graph.

**Принято:** One root ESM npm project. @engine and @game exact root aliases only; @/* only Client src, never access Engine/Game via relative traversal or alias. Engine/Game internal relative paths, Client @/ for app-wide and cross-owner allowed paths, short relative allowed within same technical owner as existing Blind tool source; no new aliases for style. Node-native tools use actual Node resolution, not pretend bundled alias works. Candidate grouping external packages, allowed public roots, Client aliases, same-owner relative; type-only imports explicit import type/export type or inline type specifier when mixed. Preserve intentional side-effect import order (CSS/bootstrap) and do not alphabetically reorder it. No import sorting plugin required. All import forms and reexports subject to graph rules.

Основания: Blind imports; ARCH-RP; ARCH-MD16–18; TS-DT13.

### 6.38.9. Strict TS and environment contexts (ARCH-STYLE09)

Alternatives: Relax strict, add DOM to fix SDK declarations; use any or skipLibCheck as escape.

**Принято:** Retain TS6.0.3 candidate superseding earlier TS7 per 5.19. strict, noUncheckedIndexedAccess, exactOptionalPropertyTypes, useUnknownInCatchVariables, verbatimModuleSyntax, isolatedModules, noEmit, erasableSyntaxOnly where compatible; ES2022, ESNext/Bundler bundled context. Engine/Game lib ES2022 types[] no DOM/Node/WebWorker; browser DOM only client, Node tooling/test separate, worker if approved later. No implicit ambient globals. Use unknown and runtime narrowing, no explicit any by convenience, no double assertions/as unknown as, ts-ignore or lint-disable without narrow documented verified boundary; ts-expect-error for intentional negative test with reason, not suppression of real defect. skipLibCheck only documented toolchain need, not fix own errors. Actual configs 9; declarations and runtime closure separate.

Основания: TS-DT02–04/08; ARCH-RP; ARCH-MD16.

### 6.38.10. Error and result conventions (ARCH-STYLE10)

Alternatives: throw expected rule rejection; one universal Result<T> for all owners; catch and ignore.

**Принято:** Use owner-specific discriminated result for expected domain rejection and stable reason code, scoped diagnostic, no UI strings or transport assumptions in Game. Unexpected invariant/SDK fault explicit fault result or exception per owner, halt damaged tick; don't turn fault into accepted/applied. External IO normalized by owner with unknown catch and narrow check, retain internal cause where safe; no arbitrary universal Result hierarchy. Async promises awaited/returned or explicitly owned fire-and-forget with rejection handling and cleanup; void alone is not error handling. Distinguish cancelled, unavailable and failed, admission and committed result. No logging secret/full state/raw participant hidden facts.

Основания: ARCH-CO10–12; ARCH-STORE20; ARCH-MATCH09/18; TS-DT lint.

### 6.38.11. Ownership and mutation (ARCH-STYLE11)

Alternatives: Readonly means deep runtime immutable; expose live arrays; copy all state every tick.

**Принято:** Retain ARCH-CO ownership rules: one writer per fact, borrowed input only sync call unless explicit transfer; copy/normalize retained command data before await/storage. Public retained projection/snapshot/result independent or immutable-by-ownership, typed arrays and readonly not runtime freeze. Narrow documented internal borrow/output buffer only where needed, do not retain across tick/restore/dispose. Mutate canonical state through explicit phase owner; no generic setter or deep cloning whole world every tick. Candidate prepare/validate/commit and controlled fault boundaries. Local mutable instance state in closures, no module shared mutable world/cache/scratch. Stateless immutable definitions may shared with documented ownership.

Основания: ARCH-CO01/05–10; ARCH-STATE; ARCH-PROJ.

### 6.38.12. Engine/Game hot paths and semantic units (ARCH-STYLE12)

Alternatives: Use browser Date.now/Math.random, global time, SDK vectors in public types; optimize before measuring.

**Принято:** Engine/Game synchronous logical systems, explicit tick/substep and fixed units per 6.6/6.9; no DOM/Node/network/UI/storage, wall-clock timers or ambient random for gameplay decisions. Random if used through explicitly owned logical RNG with captured state. Stable iteration/order only where semantic ordering matters, do not depend on accidental insertion or SDK handles for tie break; document numeric tolerance and finite/degenerate checks, no global epsilon for all quantities. Clear SI/frame naming at boundaries (positionWorld, angularVelocityRadPerSec examples), don't imply determinism across platforms. Hot path reusable scratch scoped to owner, measure W1/W2/W3 before allocation optimizations. No silent catch or partial successful tick.

Основания: ARCH-MATH; ARCH-TIME; ARCH-SYS; ARCH-CO10.

### 6.38.13. Vue component naming and SFC layout (ARCH-STYLE13)

Alternatives: Copy all Blind component APIs or Options API everywhere.

**Принято:** Use View/Layout/Widget/Ui/App prefixes per Blind role; Provider for global providers already approved. PascalCase filename and template component, local script camelCase. <script setup lang="ts"> then template then style scoped by default; global stylesheet only intentional theme/reset/portal policy. PropsAppName interface (Props for purely local component only if useful; prefer full name baseline), typed defineProps/withDefaults and defineEmits; avoid destructuring that breaks intended reactivity under actual selected Vue compiler. Stable keys from semantic identity, not index for reorderable state. Explicit slots/attrs/forwarding, no duplicate activation or hidden state in DOM. No direct mutation of props or Game DTO.

Основания: Blind client codeStyle; ARCH-UI07; ARCH-APP06.

### 6.38.14. Component props composition (ARCH-STYLE14)

Alternatives: Universal options object or extends all child props.

**Принято:** Preserve Blind componentProps rule: own root attributes flat, reuse justified PropsWidth/PropsSpacing etc fragments under shared/types/props; optionsChild only allowed nested component/part configuration. Prefer Pick of actual supported child props, Omit when clear and safe; exclude parent-controlled size/disabled/value and avoid wholesale inheritance. Child defaults computed, caller provided valid fields take precedence, parent-owned fields explicit v-bind override, explicit events/slots. Object/array defaults per-instance when required; optional group absent instead of fake empty semantics. Under exactOptionalPropertyTypes do not copy Blind explicit undefined defaults indiscriminately; verify Vue macro type constraints and model defaults, don't desync parent/child. Props types exported from owner only if real consumer, separate .types.ts if SFC compiler/export boundary requires.

Основания: Blind componentProps.md/AppButton.vue; ARCH-UI07/11; ARCH-MD13.

### 6.38.15. Composables and Stores (ARCH-STYLE15)

Alternatives: Composable returns global singleton; Vue effects in pure Domain; Options Store from Blind.

**Принято:** Use useName for composable with owner scope; computed for derived state, watch for actual effects, stop listeners and watchers on scope dispose, stale generation guards, no hidden app singleton. Setup Store defineStore stable ID and useNameStore; return actual state refs and explicit actions/getters, shallowRef for owned projections, no SDK objects/whole Game. Pure domain utilities no Vue/Pinia/DOM. Store persistence owner local, feature/setup applies effects and Match intents, no default cross-store imports. No watch loop that implicitly persists/apply every render; owner coalescing. Actual Pinia/Vue APIs validated 9/11.

Основания: Blind client codeStyle/useSettings; ARCH-FEAT03/05/15/18.

### 6.38.16. CSS and UI code style (ARCH-STYLE16)

Alternatives: Inline arbitrary color/style strings; copy BEM blindly or generic deep selectors.

**Принято:** Use semantic CSS custom properties and typed contracts, component-local kebab-case classes, BEM-style block__element--modifier where useful as Blind; no global class collision. Scoped SFC CSS, one blank line between meaningful property groups, no manual property sort plugin. Token/preset names explicit, no duplicated literal palette in component unless local exception documented. CSS normal cascade layer policy per 6.36; no !important/deep/global without narrow reason. Native semantic HTML/Reka behavior owner, no duplicate Input activation, accessible labels/role/keyboard and visible focus. No v-html or untrusted CSS/template values.

Основания: Blind formatting/AppButton; ARCH-UI04/05/09/18.

### 6.38.17. Comments and public documentation (ARCH-STYLE17)

Alternatives: Comment every obvious line or no contract docs; TODO as substitute for rule.

**Принято:** Explain why/invariants/units/ordering/ownership/failure conditions, not paraphrase syntax. JSDoc for nonobvious public contracts, borrowed lifetime, expected outcomes and unusual algorithm constraints; examples only where useful. Code identifiers and API terms English, comments concise English by default for consistent repo, design docs Russian/English per existing material; do not mass translate old docs. TODO/FIXME requires actual scope/reason and issue/risk reference when available, no hidden bypass or indefinite workaround. No commented-out dead code or speculative disabled features. Update affected owner docs with changed contract; 6.40 defines documentation source ownership.

Основания: ARCH-CO04; ARCH-PR; Blind code rules.

### 6.38.18. Formatting and lint policy (ARCH-STYLE18)

Alternatives: Copy printWidth 140 or use auto-fix in CI; install extra plugins now.

**Принято:** One root prettier.config.mjs, 2 spaces, singleQuote true, semi true, trailingComma all, bracketSpacing true, printWidth 100 per 5.19 candidate, LF/final newline, UTF-8 editorconfig. Prettier width heuristic not strict max-len; Vue SFC whole file, JSON normal syntax. Do not format historic Markdown/design docs or generated/binary/lockfile by default. Root ESLint flat ESM scoped TS/SFC/browser/Node contexts, selected recommended + typed essentials, no-unused-vars, no floating promises/unsafe usage where supported, architecture restrictions plus graph check. eslint-config-prettier candidate, separate check and write commands, no auto-fix in verification. No new lint/format deps beyond prior stack, actual peer/config verification stage9.

Основания: Blind prettier.config.mjs, eslint.config.mjs; TS-DT11/12; ARCH-RP.

### 6.38.19. Verification and handoff (ARCH-STYLE19)

Alternatives: Treat lint as architecture proof or formatting as runtime correctness.

**Принято:** Review naming and module ownership with real implementation, negative type/import fixtures and headless tests per 6.39. Check exact public exports, canonical alias/relative resolution, type/reexport/dynamic/SFC edges and runtime closure. ESLint/typecheck/Prettier checks nonmutating, run affected consumers and tests/build as applicable; report actual results/limitations, no fake checks. No configs/source/install/refactors now. Resolve candidate file naming discrepancies and explicit exceptions in 6.41; 6.40 owner docs/AI guidance. Next 6.39 Testing, Diagnostics & Verification.

Основания: ARCH-MD17/18; ARCH-PR17/18; Blind codeVerification.

## 4. Naming and file organization reference

| Role | Convention | Example |
| --- | --- | --- |
| Directory | camelCase | rigidBodies/ |
| Implementation | camelCase.ts | createPhysicsWorld.ts |
| Public/local types | .types.ts | gameState.types.ts |
| Semantic constants | .const.ts; existing .constants.ts valid | routeNames.const.ts |
| Service/model | .service.ts / .model.ts | resource.service.ts |
| Helper/schema/actions | .helper.ts / .schema.ts / .actions.ts or actions/ | preferences.schema.ts |
| Tool | type.ts / tool.ts / index.ts | core/platform/tool/storage/ |
| Setup | .setup.ts; existing setupLifecycle.type.ts | input.setup.ts |
| Store | .store.ts | workspace.store.ts |
| Vue | PascalCase role prefix | ViewGame.vue, WidgetInventory.vue |
| TS interface/type | iName / tName | iGameConfig, tGameCommand |
| Generic | T / descriptive TName | TValue |
| Class | Model/Service for actual role | ModelGameMode |
| Composable | useName | useConstruction |
| Constant | UPPER_SNAKE_CASE | MAX_HISTORY_ENTRIES |
| Props interface | Props + component name | PropsAppButton |

No mandatory files added. Reusable organization patterns (illustrative, not additional projected paths):

```text
owner/
├── owner.types.ts
├── createOwner.ts
├── resolveOwnerValue.ts
└── index.ts              # only when real boundary

tool/
├── type.ts
├── tool.ts
├── index.ts
└── adapters/web.adapter.ts

feature/
├── composables/useFeature.ts
└── widgets/WidgetFeature.vue
```

Actual owner names and tree defined by prior steps. Small local contracts/helpers can remain in one file. No blanket rename of type.ts to types.ts, no automatic expansion of every role into empty directories. 6.41 reconciles conflicting projected paths/counts with explicit cross-reference.

## 5. Illustrative conventions (not production API)

```ts
export const OPERATION_KINDS = {
  inspect: 'inspect',
  prepare: 'prepare',
} as const;

export type tOperationKind =
  (typeof OPERATION_KINDS)[keyof typeof OPERATION_KINDS];

export interface iOperationInput {
  readonly kind: tOperationKind;
  readonly entityId: number;
}

export type tOperationResult =
  | { readonly kind: 'accepted' }
  | { readonly kind: 'rejected'; readonly reason: 'unavailable' };
```

Example is style only, not a new Game command or ID contract. Accepted != applied. Use owner-specific stable reason codes and actual scoped types. as const not runtime freeze. Interface is structural; runtime validation remains necessary. Use unknown for input boundary, check finite/safe integer/range/context as required, avoid unchecked casts.

```ts
// Module public entrypoint, explicit export surface.
export { createOwner } from './createOwner';
export type { iOwner, tOwnerStatus } from './owner.types';
```

Internal owner imports direct implementation/type files, not its own barrel. Import type and export type still dependency edges. Only @engine/@game public aliases, no wildcard deep aliases. Client @/ points at its own src. Short relative paths permitted within same owner, not traversal across boundaries. Keep CSS and side-effect import order intentional.

## 6. Vue component contract

Illustrative type fragment, not committed AppButton API:

```ts
export interface PropsAppParent extends PropsDisabled {
  size?: tControlSize;
  optionsChild?: Pick<PropsAppChild, 'text' | 'ariaLabel'>;
}
```

Root own values flat. Child option group names actual nested owner; allowlisted fields only, no parent-controlled size/disabled/value. Parent propagates controlled state explicitly; slots/emits forwarded explicitly. withDefaults for compatible macro types and actual defaults; object/array defaults per-instance as needed. Do not blindly assign undefined to absent-only props under exactOptionalPropertyTypes. No automatic child default that desynchronizes parent model. Use native semantic control/Reka where appropriate, not custom duplicate click.

SFC order script setup, template, scoped style; component classes kebab-case and BEM where useful. Public Props type export only if needed; colocate or move to owner .types.ts for verified compiler boundary. Vue and Pinia effects remain outside pure App Domain and Game. No source changes.

## 7. Format and verification policy

Candidate root Prettier settings:

```js
export default {
  singleQuote: true,
  semi: true,
  trailingComma: 'all',
  tabWidth: 2,
  useTabs: false,
  bracketSpacing: true,
  printWidth: 100,
  endOfLine: 'lf',
};
```

Not a created config. Final newline, UTF-8 and editorconfig; width heuristic, not forced manual wrapping. Historical Markdown excluded; generated/binary/lockfiles excluded where appropriate. Preserve 5.19 selected toolchain candidates, no new install. ESLint scope by production/headless/client/tools/test context, Vue parser + TS script where supported, recommended and typed essentials plus explicit restrictions. Prettier separate from lint, check commands read-only; format write explicit. No arbitrary rule suppression, no skipLibCheck as own-code workaround. Actual typed lint/formatter performance and compatibility verify stage9.

| Check | Evidence required |
| --- | --- |
| Naming/owner review | Actual API and module responsibility |
| TS typecheck | Separate ES2022 headless and client/SFC/tool/test contexts |
| Lint | Applicable rules, documented exceptions |
| Format | Prettier check only, no mutation |
| Graph | Canonical aliases, paths, type/reexport/dynamic/SFC edges, cycles and closure |
| Runtime tests | Actual behavior, ownership, disposal, rejected/failed outcomes |
| Consumer build/check | Affected Game/Client when upstream changes |

No check is proof of another. Actual checks/test strategy 6.39; docs/AI owner standards 6.40; combined paths and exact exceptions 6.41/42. Code comments explain units, ownership, reasons and constraints; English identifiers/default concise English comments, existing documentation language preserved. No formatting/refactor of prior design documents. Report checks actually performed.

## 8. Risk register

| ID | Risk | Priority | Gate |
| --- | --- | --- | --- |
| ARCH-STYLER01 | Naming convention causes breaking public rename or semantic ID change | High | 6.41/11 |
| ARCH-STYLER02 | Generic barrels expose internals or introduce type/runtime cycles | Critical | 6.41/12 |
| ARCH-STYLER03 | Alias or relative import bypasses public boundary | Critical | 6.39/12 |
| ARCH-STYLER04 | Type-only import or ambient declarations leak forbidden environment | Critical | 6.39/9 |
| ARCH-STYLER05 | Unchecked assertions/generic JSON cast bypass validation | Critical | 11 |
| ARCH-STYLER06 | Readonly/as const mistaken for runtime ownership safety | Critical | 11 |
| ARCH-STYLER07 | Expected rejection thrown or unexpected fault swallowed | Critical | 11 |
| ARCH-STYLER08 | Async promise loses rejection/cleanup or retains stale input | Critical | 11 |
| ARCH-STYLER09 | Module-level mutable state crosses Game/app instances | Critical | 11 |
| ARCH-STYLER10 | Wall clock/random/iteration ordering breaks logical simulation contract | Critical | 11/13 |
| ARCH-STYLER11 | Runtime enum/namespace or parameter properties incompatible with agreed TS context | High | 9 |
| ARCH-STYLER12 | Vue macro optional/default behavior violates exactOptionalPropertyTypes | High | 9/11 |
| ARCH-STYLER13 | Parent/child props duplicate controlled state or activation | Critical | 11 |
| ARCH-STYLER14 | Store/composable bypasses owner effects or leaks subscriptions | Critical | 11 |
| ARCH-STYLER15 | CSS raw values/cascade overrides semantic and accessible behavior | High | 11 |
| ARCH-STYLER16 | Formatting/lint auto-fix mutates verification or historic docs | High | 9/14 |
| ARCH-STYLER17 | Lint/format config mistaken for actual graph/runtime evidence | Critical | 6.39/12 |
| ARCH-STYLER18 | Unverified toolchain compatibility or typed lint cost | High | 9/13 |
| ARCH-STYLER19 | Speculative helper/class/contract expansion increases coupling | High | 6.42 |
| ARCH-STYLER20 | Inconsistent candidate suffixes and file paths across prior plans | High | 6.41 |
| ARCH-STYLER21 | Blind source mistaken for tested RP implementation | High | 9/11 |

21 records, 12 critical and 9 high, all open; overlaps prior design risks possible.

## 9. Result

19 decisions ARCH-STYLE01–19. Independent decisions: preserve i/t and technical tool naming, explicit named boundary exports, local relative imports within owner, width 100 per earlier stack, prefer finite child option Pick, English default comments, no mandatory file per function or new formatter plugin. Strict TS and environment/ownership requirements retained; exact config, compiler/macro/lint compatibility and complete path reconciliation unverified. No new production paths, source, config, dependency, install, test or Blind changes. Next 6.39 Testing, Diagnostics & Verification.
