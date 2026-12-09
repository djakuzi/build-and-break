# DC01.4 — Fail-closed enablement model and synthetic oracle

**Status:** DOCUMENTARY MODEL REVIEW / synthetic Boolean reference PASS / actual generator and owner handlers NOT_RUN. Stage11 IT04/M02/Q05, WP-DOMAIN-LEAF-INVENTORY, DC-A01, ROAD-DCQ01–04, ROAD-DCQR01/21/23; Game domain owners / Architecture; Match / Protocol / Verification consumers. Exact integrated baseline 3b7167ea35e2b802290b6ee705b52f6cd698364a; review branch stage11/dc01-domain-leaf-inventory-work at 25476d5b6bb19e4e6d3847900735fcdf7cebfc18. Review-only write lease this document. [Owner inventory](dc01-domain-owner-inventory.md), [Protocol inventory](dc01-protocol-leaf-dependency-inventory.md), [8.13](../../../stages/08-roadmap/13-domain-contract-and-input-safety-plan.md), [8.25](../../../stages/08-roadmap/25-iteration-backlog-and-definition-of-done.md), [change control](../rules/changeRule.md). No public API, executable protocol, dependency, production source, workflow or main mutation.

## 1. Proposed inventory and separate eligibility layers

Use exact identity (semantic kind, schema revision, approved profile); protocol mapping additionally identifies reserved message ID, exact variant and direction/context. Do not equate protocol ID with Game command kind or enable all variants of a registered message. These are review record fields, not new runtime DTOs, approved APIs or wire payloads. Each record links owner/source decision and approval revision, exact type and strict decoder, actual handler and current predicate, field units/bounds, scope/phase policy, required result/reason/event and compact receipt, size/work oracle, dependencies, and positive/negative evidence bound to compatible source/fixture/catalog/config/profile revisions. Keep semantic registry Game-owned and wire mapping Match-owned. No shared generic payload.

1. Inventory identity and completeness: exact unique key, actual reserved registry identity, selected profile, explicit required dependency list, no missing or orphan records. Resolve all applicable transitive leaves; unresolved cycle or dependency is HOLD, not assumed complete.
2. Descriptor readiness: exact owner-approved type/shape and predicate/handler contract, scope/phase rules, bounds and independent oracle. A design-ready descriptor remains non-dispatchable until implementation and required evidence exist.
3. Static profile enablement: only exact compatible approved implemented descriptors with actual required positive/negative, bounded receipt and size evidence. Reject entire affected required profile candidate atomically on missing dependency; disabled optional variant remains explicitly disabled, never silently drop mandatory scope. No fallback to generic decoder or default kind.
4. Per-operation eligibility: actual current context, direction, phase, scope, capability, permission, binding and owner state rechecked at dispatch/admission and execution as applicable. Static enablement never grants current authority. No hidden target inference, replay, refresh of stale context, or fabricated committed outcome. Stage7 recovery and Q06 remain separate actual proofs.

Model missing, false and unknown as deny. Preserve observed FAIL, NOT_RUN and BLOCKED distinctly in evidence even though each denies affected enablement. Only actual compatible evidence can establish a true prerequisite; no arbitrary input flags used as production proof. Stale revision invalidates affected evidence, not all unrelated evidence by assumption. If no approved concrete descriptors, the current actual enabled domain subset is not established; no production manifest generated.

## 2. Synthetic executable reference

Executed a bounded JavaScript experiment in the analysis/tool environment, using no repository runtime, dependencies or external service. Exact reference algorithm and complete case construction below are reproducible; the inputs are authored synthetic flags only. The expected outcomes are predetermined: one complete vector allows synthetic eligibility, every incomplete vector denies. This is a conjunction sanity check, not an independent test of an implemented generator or semantic owner predicate.

```js
const fields = [
  'registered', 'uniqueKey', 'profileSelected', 'ownerApproved',
  'exactSchema', 'strictDecoder', 'handler', 'ownerPredicate',
  'scopePolicy', 'phasePolicy', 'receiptBound', 'sizeProof',
  'positiveEvidence', 'negativeEvidence', 'revisionCompatible',
  'dependencyClosure',
];
const all = Object.fromEntries(fields.map(k => [k, true]));
const decide = x => fields.every(k => Object.hasOwn(x, k) && x[k] === true)
  ? 'eligibleSynthetic' : 'deny';
const cases = [
  { id: 'E01-complete', input: all, expected: 'eligibleSynthetic' },
  { id: 'E02-empty', input: {}, expected: 'deny' },
];
for (const k of fields) {
  const absent = { ...all };
  delete absent[k];
  cases.push(
    { id: 'missing-' + k, input: absent, expected: 'deny' },
    { id: 'false-' + k, input: { ...all, [k]: false }, expected: 'deny' },
    { id: 'unknown-' + k, input: { ...all, [k]: 'unknown' }, expected: 'deny' },
  );
}
const special = [
  ['603-recovering', 'phasePolicy'],
  ['604-before-activation', 'phasePolicy'],
  ['703-full-only', 'profileSelected'],
  ['1105-unapproved-reason', 'ownerApproved'],
  ['901-blueprint-unqualified', 'dependencyClosure'],
  ['601-missing-game-reason', 'exactSchema'],
  ['605-received-not-neutral-proof', 'ownerPredicate'],
  ['801-hidden-target', 'scopePolicy'],
  ['602-oversized-receipt', 'receiptBound'],
  ['702-stale-evidence', 'revisionCompatible'],
];
for (const [id, k] of special)
  cases.push({ id, input: { ...all, [k]: false }, expected: 'deny' });
const out = cases.map(c => ({ id: c.id, expected: c.expected, actual: decide(c.input) }));
if (out.length !== 60 || out.some(c => c.expected !== c.actual))
  throw Error('Synthetic reference mismatch');
```

Actual result: 60/60 expected matches, 1 synthetic positive, 59 deny, failures empty. Composition: 2 baseline cases, 48 single-prerequisite missing/false/unknown cases across16 flags, 10 manually labeled special cases. Special cases are manually mapped to a false prerequisite and do not independently exercise real phase, receipt encoding, revision resolution, visibility or dependency handling. Runtime version not measured in this tool environment. No claim of Node/Chromium or hosted regression execution. No new test files or generated output.

## 3. Actual DC07 follow-up oracle and negative controls

DC-A01 actual generator/manifest test remains NOT_RUN. Require a reviewed positive concrete descriptor with actual owner predicate and schema, independently authored expected enabled key set; remove one required leaf, strict decoder, handler or predicate at a time; assert exact rejection, no partial enabled union, no fallback, previous published profile unchanged where relevant. Include duplicate keys, unknown kinds, wrong schema/profile revision, missing transitive dependency, orphan variant, unapproved reason, over-cap required receipt, stale evidence and profile condition controls. Check actual parsed bytes, handler call counters and coherent state, not just Boolean labels. Separately test 603/604 before actual activation, 703 Full-only, 1105 disabled, Blueprint purpose gate, hidden target denial and offered/received vs committed neutral. Freeze actual denominator, exact fixture/commands/exits, cleanup and reviewed path lease at DC07. Preserve original 72 identities and 7.52 corrections; no actual safety claim from this model.

## 4. Disposition

DC01.4 review output complete, synthetic reference only. Actual generator/codec/owner predicate proof and Q05/Q06 open; no C2 contract approval or C3 scope change implied. Next DC01.5 review exact four documentary paths, link and registry integrity, resolve handoff for DC02/DC03 preparation, retain actual DC-A01 implementation obligation for DC07. No integration or release in this step.
