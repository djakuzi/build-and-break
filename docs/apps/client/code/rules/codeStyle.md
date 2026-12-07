# Client code style

**Status:** Stage 10 consolidation of reviewed design. Historical decisions remain normative until explicitly mapped supersession. Projected APIs, paths, dependencies and numeric profiles are not implemented or empirically qualified unless stated as actual.

**Owner:** Client code conventions, subordinate to project code standards. ARCH-STYLE01–19 with Client-specific 13–16.

- Vue components PascalCase names and file names, role prefixes View/Layout/Widget/Ui/App and Provider when appropriate; script camelCase. SFC order script setup lang=ts, template, scoped style by default. Typed defineProps/withDefaults/defineEmits, explicit slots/attrs/forwarding and stable semantic keys; no props or Game DTO mutation, no duplicate activation.
- Preserve app/view singular, features/stores/layouts/providers plural, owner-local files and narrow named public entries. @/ Client src only; no cross-owner traversal or self barrel. Exact project graph, Core tool entry and App layer matrices, no raw SDK leakage. Pure App domain no Vue/Pinia/DOM/IO; Shared no business.
- useName composable, scope ownership and cleanup, computed derived values, watch only actual effects, stale generation guards. Setup Store defineStore stable ID/useNameStore, return actual refs/getters/actions; shallowRef owned projection root replacement, no whole Game/native object, no implicit render watcher persistence or default cross-store coupling.
- English API identifiers and concise invariant/ownership/units/failure comments. Follow strict TS and actual root formatter/lint; no new tooling, relaxed gate or broad formatting. Verify macro constraints against actual Vue; no unsafe casts to bypass graph or optionality.

See [component props](componentProps.md) and [CSS rules](cssStyle.md); candidate code shapes become actual only in authorized implementation.

## Source trace

- [6.38 ARCH-STYLE13–19](../../../../stages/06-architecture/38-code-style-and-module-organization.md)
- [Project naming and contracts](../../../../project/code/rules/codeStyle.md)
- [App architecture](../../architecture/sections/app-flow.md)
- [Verification](../../projectSetup/sections/verification.md)
