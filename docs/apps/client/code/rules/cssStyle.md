# CSS style and semantic tokens

**Status:** Stage 10 consolidation of reviewed design. Historical decisions remain normative until explicitly mapped supersession. Projected APIs, paths, dependencies and numeric profiles are not implemented or empirically qualified unless stated as actual.

**Owner:** Client Shared styles (ARCH-STYLE16, ARCH-UI03–05,10,19). Standard CSS, scoped Vue styles; no additional CSS framework. styles/index.css, core/tokens/contracts/presets/utilities/helpers projected. CSS custom properties authoritative, TS exports finite semantic names and var resolver; no raw untrusted CSS or duplicate literal palette.

Candidate normal layer order reset → tokens → base → utilities → components → overrides. Unlayered normal styles outrank layered normal rules; important reverses layer precedence; no uncontrolled !important/deep/global. Component-local kebab-case classes, BEM block__element--modifier where useful, blank line between meaningful property groups, no manual sort plugin. Global theme/reset/portal only explicit owner. Semantic tokens for role and state, no literal palette repeated in controls without documented reason. Typed role-specific values, bounded numeric where justified; no v-html or user template injection.

Layer order world canvas/HUD/panel/popover/modal/notification/loader/blocking, actual stacking context and portal root checked; CSS z-index independent from Input context priority. Noninteractive HUD pointer-events none with explicit interactive descendants and accessible focus; don't create hidden focusable control. Responsive layout, flexible text/wrapping, native semantic HTML/Reka behavior, focus not obscured. Reduced motion/flash and bounded simple transitions; no simulation completion determined by animation. Measure actual layout/paint and HUD contrast against world; no performance/conformance claims.

Use project actual Prettier/ESLint, no new CSS tooling or unapproved global overrides.

## Source trace

- [6.38 ARCH-STYLE16](../../../../stages/06-architecture/38-code-style-and-module-organization.md)
- [6.36 token/layer policy](../../../../stages/06-architecture/36-shared-ui-and-design-system.md)
- [3.3 palette](../../../../stages/03-art-direction/03-color-palette.md)
- [Design system](../../interface/sections/design-system.md)
- [Accessibility](../../interface/sections/accessibility.md)
