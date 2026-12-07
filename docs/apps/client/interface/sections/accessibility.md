# Accessibility and comfort

**Status:** Stage 10 consolidation of reviewed design. Historical decisions remain normative until explicitly mapped supersession. Projected APIs, paths, dependencies and numeric profiles are not implemented or empirically qualified unless stated as actual.

**Owner:** Client App/Shared and Presentation for actual experience (ARCH-UI18–19, ARCH-TEST17; UX-AL01–16). WCAG2.2 A/AA and WAI APG engineering reference for ordinary web UI, no conformance claim or guarantee full gameplay accessibility.

- Use semantic native labels/roles/headings/landmarks, visible non-obscured focus, actual accessible name for icon-only action, decorative icon aria-hidden, keyboard activation/navigation and predictable modal focus restoration. One owner for Reka/native control behavior, no duplicate custom input. Context/layer cancel, release/fresh press, pointer lock explicit actual state and Escape/unlock, clear recovery guidance. Configurable context bindings, alternatives to drag where feasible, no forced hidden capture.
- Redundant text/icon/shape/sound cues; no color-only critical fact. Candidate contrast 4.5:1 normal text, 3:1 large and essential nontext subject to criteria; verify actual composited HUD and varying world backgrounds. UI scale/reflow, 200% zoom and 320 CSS px ordinary UI, long locale labels, no focusable hidden controls. Ordinary screen controls vs specialized canvas interaction documented separately.
- Reduced motion/flash and comfort settings (camera transitions/shake and optional effects), no semantic feedback lost on Low/mute/reduced motion. Audio complements visual cues, not sole cue; blocked audio nonfatal. No animation dependency for command commit or result; distinguish pending/unknown/error and accessible feedback/announcements without noisy repeated state.
- Actual browser/manual verification: keyboard traversal/traps/IME/native activation, lock loss, focus restore, zoom/reflow, long labels, noncolor cues, actual HUD contrast, reduced effects and muted audio, screen reader NVDA/VoiceOver where available. Candidate axe adapter ordinary DOM audit; review incomplete/manual cases and actual violations; no automated pass substitutes full accessibility. Explicit unsupported/NOT_RUN with evidence.

Localization/comfort settings never change Game rules, tick, authority or outcome.

## Source trace

- [4.17 UX-AL01–16](../../../../stages/04-ui-ux/17-accessibility-and-localization.md)
- [6.36 ARCH-UI18–19](../../../../stages/06-architecture/36-shared-ui-and-design-system.md)
- [6.39 ARCH-TEST17](../../../../stages/06-architecture/39-testing-diagnostics-and-verification.md)
- [Input and focus](../../architecture/sections/input-flow.md)
- [Localization](localization.md)
- [Visual/audio comfort](../../architecture/sections/presentation-flow.md)
