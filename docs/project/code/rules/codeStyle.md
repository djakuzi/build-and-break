# Code style

**Status:** Stage 10 consolidation; reviewed historical design remains normative until explicit mapped supersession. This page does not approve a new contract or claim runtime implementation.

**Owner:** Project Code Standards. Applies to new authorized code; do not reformat historic records.

- Naming (ARCH-STYLE01–03): camelCase files/directories/functions/variables; UPPER_SNAKE_CASE semantic constants; iPascalCase interfaces, tPascalCase type aliases; Model/Service prefixes only for real roles. Vue-specific naming belongs to Client. Use meaningful verbs: create, read/get, resolve, validate, prepare, apply/commit/submit, dispose.
- Organization (ARCH-STYLE02, 06): group by cohesive responsibility; .types.ts/.const.ts/.schema.ts/.contract.ts where warranted, models/services/actions/helpers by actual role. Functions and factories by default; classes only for justified model/service/lifetime invariants. No speculative framework or empty wrappers.
- Types (ARCH-STYLE04–05, 09): interface for named object/port shapes; type for unions/derived aliases; discriminated results, unknown at untrusted boundary, exhaustive trusted unions; as const/satisfies for semantic maps. Keep strict compiler flags; avoid runtime enum/namespace incompatible with erasableSyntaxOnly. Distinguish missing, null, unavailable, zero and empty.
- Imports (ARCH-STYLE07–08): intentional named public exports; no broad export-star; no owner internal self-barrel cycle; @engine/@game exact public roots only, @/ Client scope only, internal Engine/Game relative imports. No cross-owner traversal.
- Mutation and errors (ARCH-STYLE10–12): follow [ownership](../../architecture/sections/contracts-and-ownership.md); typed expected rejection, explicit invariant fault, no UI strings or transport assumptions in Game. Explicit tick/units, owned logical RNG if needed, no ambient random or wall-clock gameplay.
- Documentation (ARCH-STYLE17,19): explain why, invariants, units, ownership, failure and ordering. Use JSDoc for nonobvious public contracts. English API names; concise comments. Review imports and affected consumers, not only formatting.

Client Vue component/props/store/CSS specifics are ARCH-STYLE13–16; keep their full source rules until F08.5 consolidation.

## Source trace

- [6.38 ARCH-STYLE01–19](../../../stages/06-architecture/38-code-style-and-module-organization.md)
- [6.4 contract policy](../../../stages/06-architecture/04-contracts-and-ownership.md)
- [Actual strict TypeScript base](../../../../tsconfig.base.json)
