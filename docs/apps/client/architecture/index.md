# Client architecture

**Status:** Stage 10 consolidation of reviewed design. Historical decisions remain normative until explicitly mapped supersession. Projected APIs, paths, dependencies and numeric profiles are not implemented or empirically qualified unless stated as actual.

**Owner:** Client. Browser-only presentation and orchestration. App→Match/Core/Config/Assets, Game types and expressly approved pure definitions only; Match→Game/Core/Presentation/Config; Presentation→Core/Config/Assets and Game types; Core neutral. Exact project graph and owner capabilities apply. No direct Client→Engine; no source-specific Game rules.

- [App flow and layers](sections/app-flow.md)
- [Core flow and platform](sections/core-flow.md)
- [Input and intent](sections/input-flow.md)
- [Match and network lifecycle](sections/match-flow.md)
- [Presentation, resources and audio](sections/presentation-flow.md)
- [Storage and serialization](sections/storage-flow.md)
- [Application setup](sections/app-lifecycle.md)
- [Client code rules](../code/index.md)
- [Interface rules](../interface/index.md)
- [Actual setup and verification](../projectSetup/index.md)

Actual client has two production source files at baseline 1c5196f867dab99b0606976f580913d0a5cae559; all runtime layer names are projected except existing bootstrap. Stage7 final explicit refinements apply to shared network behavior; exact historical source registers retained. No empty source scaffolding or dependency activation.

## Source trace

- [Project dependency matrix](../../../project/architecture/sections/module-boundaries.md)
- [6.42 explicit refinements](../../../stages/06-architecture/42-architecture-review.md)
- [7.52 canonical explicit network refinements](../../../stages/07-networking/52-networking-architecture-review.md)
- [6.40 thematic owner inventory](../../../stages/06-architecture/40-documentation-and-ai-architecture.md)
- [M00 evidence](../../../project/foundation/11-foundation-verification.md)
