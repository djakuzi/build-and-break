# Blueprints: portable construction descriptions

**Status:** Stage 10 consolidation of reviewed design. Historical decisions remain normative until explicitly mapped supersession. API shapes, numeric limits and technical choices described as candidates are not implemented or empirically qualified.

**Owner:** Blueprints for semantic portable data/capture/validation/expansion (ARCH-BP01–25). Construction owns placement/topology, Definitions exact catalog, Resources cost, Client bytes/library/editor/storage.

## Portable data

Versioned description (schema separate from catalog/definition revision and external user-library ID). Bounded local part IDs and graph-family local edge IDs/keys, exact definition revision/config/material, rigid local pose BFromPart, physical edges with supported local mount/anchor/limit policy, independent energy/signal and other explicitly supported functional links. Unique local IDs, not runtime IDs/array position. WFromPart=WFromB·BFromPart, RH Y-up metres unit XYZW. Preserve legal cycles/parallel edges and exact owner port keys. External connections omitted/warned under explicit capture policy; no inference from physical graph. No native handles, live IDs, current health/charge/velocity/condition, controller memory, leases, authority, resource ownership or pending actions. New recreation initializes state by ordinary mode/definition rules.

Capture read-only coherent boundary, explicit eligible selection/frame, bounded closure, same tick poses. Articulated current pose allowed as initial geometry only if anchors/limits/reference semantics validated. Limited capture only verified sufficient authorized facts, no hidden dependency expansion. External editor draft/undo/persistence separate. MVP flat self-contained description; nested module dependencies beyond baseline require explicit bounded pinned supplied data, no implicit lookup/network.

## Validation and application

External envelope candidate versioned UTF-8 JSON, parse/byte/depth/duplicate key limits in Client; Zod 4.6.7 candidate not installed/qualified by F08. Game validates typed bounded semantic description independently of source: known keys/kinds and safe IDs/finite frames, exact catalog/revisions/config/mounts/ports, graph/reference closure, scope, context/permission/geometry, cost and native feasibility. Schema migration vs trusted semantic definition migration distinct; missing/incompatible refs block, no silent substitute or drop. Bound parts/each graph/expansion/shapes/pairwise work/diagnostics and checked arithmetic.

Pure validation and compatible description helpers candidate via @game with required catalog; capture/preview read capabilities, preview advisory. Recreation P2 ordinary FIFO, normalize/expand local→new IDs, WFromPart, validate candidate-vs-world and pairwise geometry, all topology and current cost by mode versioned schedule (metadata price not authority). Stage resources, complete coherent allocation/mapping/cost once; expected rejection no partial construction/debit. Same operation as Construction, no special bypass, no arbitrary Game state patch. Pending admitted recreate retains owned normalized payload in full checkpoint.

Client owns IndexedDB candidate library, names/tags/favorites/revisions and byte import/export. Match optional approved bounded upload is transport-only, does not mutate world or bypass command admission. Blueprint != trusted Full snapshot != Participant State != editor history. Verify round trip, local frames/graph/cycles, exact refs, new IDs, no live continuation, cut links, malformed/oversize/unsupported config, stale revision, cost/atomic failure.

## Source trace

- [6.24 ARCH-BP01–25](../../stages/06-architecture/24-blueprint-architecture.md)
- [2.16 Blueprints](../../stages/02-game-design/16-blueprints.md)
- [7.35 Blueprint boundary](../../stages/07-networking/35-gameplay-state-and-event-synchronization.md)
- [8.21 Blueprint completion](../../stages/08-roadmap/21-singleplayer-and-blueprint-completion.md)
- [Construction plan](construction.md)
- [Resource owner](modes-and-resources.md)
- [State distinctions](state-and-history.md)
