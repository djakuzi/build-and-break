# Component props and contracts

**Status:** Stage 10 consolidation of reviewed design. Historical decisions remain normative until explicitly mapped supersession. Projected APIs, paths, dependencies and numeric profiles are not implemented or empirically qualified unless stated as actual.

**Owner:** Client UI contracts (ARCH-STYLE14, ARCH-UI07). Keep native semantic behavior and explicit parent/child ownership.

Use PropsAppName named interface, flat attributes belonging to root, reusable PropsWidth/PropsSpacing fragments only genuine reuse in shared/types/props. optionsChild for expressly supported nested configuration, not wholesale child inheritance. Prefer Pick of actual supported child props; Omit only clear safe case; exclude parent-owned size/disabled/value. Compute child defaults then valid caller fields; explicit parent-owned override in binding, explicit events/slots and intended attrs forwarding to actual control. Do not spread untrusted CSS/HTML or allow child override of parent-controlled semantics.

Typed defineProps/withDefaults/defineEmits; object/array defaults per instance when needed. Absent optional group differs from artificial empty/undefined; exactOptionalPropertyTypes, actual Vue macro behavior and model defaults verified, don't copy explicit undefined defaults indiscriminately or desynchronize parent/child. Controlled value + update:modelValue or explicit apply/activate; draft not accepted semantic state. No direct prop mutation, no duplicate click/keyboard/native event. Stable keys for reorderable state, explicit inheritAttrs for wrappers/multiple roots, preserve accessible labels and disabled state.

Example pattern only (not actual component): a parent controls disabled and modelValue, exposes optionsIcon restricted to supported icon appearance fields, forwards accessible label to native button, emits one explicit activation. No broad arbitrary child props or runtime inheritance.

Verify component typecheck, actual SFC mount, independent defaults, parent override, native keyboard activation, emits/slots/attrs and stale draft behavior.

## Source trace

- [6.38 ARCH-STYLE13–14](../../../../stages/06-architecture/38-code-style-and-module-organization.md)
- [6.36 ARCH-UI07](../../../../stages/06-architecture/36-shared-ui-and-design-system.md)
- [Client code style](codeStyle.md)
- [Shared controls](../../interface/sections/design-system.md)
