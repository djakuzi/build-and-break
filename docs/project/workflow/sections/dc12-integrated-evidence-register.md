# DC12.2 — Integrated evidence register DC01–DC11

**Disposition: integrated bounded evidence retained; actual Q05/G3-thin and Q06/G4-thin BLOCKED; new runtime NOT_RUN.** [DC12 entry](dc12-implementation-plan.md), [8.13](../../../stages/08-roadmap/13-domain-contract-and-input-safety-plan.md). Remote-only review. Baseline main 9e0a8a9991f3473541efaf25b205ab044ef9cef0, tree 216c7264ae9fee625525b6306b83acaa545ea4ab, 769 non-tree entries. Work predecessor 21f6e9856416a37c3cafa890dd1c19a2b57a7d88, 770 entries; sole addition entry Markdown. Sole writable path this register.

## 1. Independently verified source retention and ancestry

Complete nontruncated Git trees read for all eleven historical source revisions, current main and work predecessor. Each historical source is an ancestor of main (compare merge base equals source, behind0). Compare every historical path/type/mode/blob against main; counts below are inventory sizes, not new files per package.

| Package | Historical exact source or documentary head | Entries | Changed historical entries in main | Final review |
| --- | --- | ---: | --- | --- |
| DC01 | f574e9771174ad1d2941127f8126f935f74317c9 | 498 | 0 | [Inventory](dc01-final-inventory-review.md) |
| DC02 | fbc5814b4fb44c4656465d9a167d04f23b47d082 | 566 | 0 | [Config/command](dc02-final-scoped-review.md) |
| DC03 | 2b9b656e469d4229d086190cc503972b3b01fb57 | 586 | 0 | [Held](dc03-final-scoped-review.md) |
| DC04 | 490acbfb076804783526291a6fb8b46852ce5e10 | 609 | 0 | [Result/event](dc04-final-scoped-review.md) |
| DC05 | f20477822f53218d73a4fb4016a8111a7f3da72d | 630 | 0 | [State](dc05-final-scoped-review.md) |
| DC06 | 7c5b76a4e542b94a720dc54ea8aa9371aa604377 | 649 | 0 | [Complete leaves](dc06-final-scoped-review.md) |
| DC07 | f307aa77567cd7958369b81a23a1ebf2ee2d5cca | 675 | 0 | [Codec](dc07-final-scoped-review.md) |
| DC08 | 4e9dd59a1dd35efd98419f75e9aa781fb5328c60 | 706 | 0 | [Input](dc08-final-scoped-review.md) |
| DC09 | 40b757eb787219d3e3084f58c0df87dea550fdf9 | 730 | 0 | [Lease/FIFO](dc09-final-scoped-review.md) |
| DC10 | 5275cf2d37508f12cc8c819064ca28e442467530 | 751 | 1 documentary | [Recovery](dc10-final-scoped-review.md) |
| DC11 | 18cd4fd276408a8b39a09c0b7f6b0f59a881272e | 765 | 0 | [Parity/fault](dc11-final-scoped-review.md) |

DC01 is documentary/synthetic, not a qualified runtime source. DC10 sole changed historical entry is [focused evidence](dc10-safe-end-recovery-focused-evidence.md), which retains earlier V1/V2 and records V3; not an executable change. No missing or changed executable entry from any source. Latest exact qualified DC11 source to main delta exactly four added DC11 Markdown evidence/review records, no modified/deleted paths. Main to DC12 predecessor delta exactly one added plan. Historical review status reflects its own revision, not a claim that main is still pre-integration.

## 2. Cumulative regression lineage (not summed across reruns)

| Package | Historical full run / job | Gates | Cumulative named executions |
| --- | --- | ---: | ---: |
| DC02 | [48322413003](https://github.com/djakuzi/build-and-break/actions/runs/48322413003) / 148368256537 | 46 | 608 |
| DC03 | [48345720792](https://github.com/djakuzi/build-and-break/actions/runs/48345720792) / 148452120808 | 47 | 768 |
| DC04 | [48372085662](https://github.com/djakuzi/build-and-break/actions/runs/48372085662) / 148546741872 | 48 | 992 |
| DC05 | [48386929086](https://github.com/djakuzi/build-and-break/actions/runs/48386929086) / 148599839165 | 49 | 1248 |
| DC06 | [48393457109](https://github.com/djakuzi/build-and-break/actions/runs/48393457109) / 148623323642 | 50 | 1536 |
| DC07 | [48409258847](https://github.com/djakuzi/build-and-break/actions/runs/48409258847) / 148679997526 | 52 | 1888 |
| DC08 | [48426708566](https://github.com/djakuzi/build-and-break/actions/runs/48426708566) / 148742150745 | 54 | 2224 |
| DC09 | [48438352975](https://github.com/djakuzi/build-and-break/actions/runs/48438352975) / 148783064243 | 56 | 2544 |
| DC10 | [48503724904](https://github.com/djakuzi/build-and-break/actions/runs/48503724904) / 149004446740 | 58 | 2848 |
| DC11 | [48514784694](https://github.com/djakuzi/build-and-break/actions/runs/48514784694) / 149041928530 | 60 | 3104 |

Historical DC02–DC06 counts read from [context](dc02-context-full-regression-evidence.md), [held](dc03-held-binding-full-regression-evidence.md), [result](dc04-result-event-full-regression-evidence.md), [state](dc05-scoped-state-full-regression-evidence.md), [complete](dc06-complete-leaf-full-regression-evidence.md). Later counts read from corresponding final reviews/full reports. Latest DC11 actual log retrieved and independently reparsed here, plus DC10 full V2 and DC11 focused V2 for exact comparisons. Historical prior runs not all freshly downloaded. No double-counting historical runs or property trials as separate cases.

## 3. Latest observed execution inventory

| Suite | Common cases per runtime | DOM-only | Qualified scope |
| --- | ---: | ---: | --- |
| DC02 definitions | 60 | 0 | Owner-local catalog/definition predicates |
| DC02 resources | 48 | 0 | Owner-local resource planning |
| DC02 permissions | 60 | 0 | Owner-local participant and rules |
| DC02 discrete | 72 | 0 | Owner-local command precheck |
| DC02 context | 64 | 0 | Owner-local context and binding probe |
| DC03 held binding | 80 | 0 | Owner-local held/neutral and binding transitions |
| DC04 result event | 112 | 0 | Private candidate admission/FIFO/root commit and scoped events |
| DC05 scoped state | 128 | 0 | Private typed projection/closure and data-only replacement |
| DC06 complete leaf | 144 | 0 | Portable Blueprint, public configuration and scoped result candidates |
| DC07 strict thin | 176 | 0 | Private actual bounded parser/frame/registry and 603/604 qualification variants |
| DC08 Game neutral | 48 | 0 | Private owner-local revoke and accepted FIFO |
| DC08 Client input | 112 | 16 | Actual private browser input components; DOM/native pointer lock in qualified browser |
| DC09 Game FIFO | 32 | 0 | Private actual coordinator and scoped result order |
| DC09 Match authority | 128 | 0 | Private actual lease/ledger/scheduler/runner with injected evidence |
| DC10 Game safe end | 24 | 0 | Private no-advance and retained custody |
| DC10 Match recovery | 128 | 0 | Private bounded stop/end/recovery and conditional activation |
| DC11 Game semantic parity | 32 | 0 | Actual public headless and separate private semantic boundary |
| DC11 Match input faults | 96 | 0 | Actual private methods and conditional route/capacity/observation models |
| Total | 1544 | 16 | 3104 named executions across Node and Chromium |

Actual job149041928530 completed success; 60 exit0 markers; 18 suites, 91 unique markers (90 standard plus one DOM). Every named case pass, exact common result equality, empty failures, all cleanup objects exact. DC08 DOM object 16/16 and identical to DC10. All 48 prior TYPES/NODE/DISPOSITION objects equal DC10 full V2; six new objects equal focused V2. See [full evidence](dc11-full-regression-evidence.md), [integration](dc11-integration-evidence.md). PH02 expected negative control is not positive native world query proof; PH08, actual strict architecture, lock/native and static artifact checks retained, not counted as additional domain case IDs.

## 4. Failure history and residual scope

DC01 synthetic oracle 60/60 (1 allow,59 deny) is separate, not production runtime evidence. Preserve previous focused failures: DC02/DC03/DC04/DC05 format corrections and DC06 material length/format correction; DC07 format-only failure; DC08 V1/V2 queue/blur/mouse/native observation corrections; DC09 format-only failure; DC10 V1 Match type diagnostics/lint/format, Match runtime NOT_RUN, V2 prior source, V3 terminal-intent correction; DC11 V1 runtime PASS but overall format FAIL and absent final projection gate marker, V2 exact correction. Review links retain exact details and candidate revisions; this register does not overwrite failed attempts.

No public semantic submit, actual production Solo coordinator, live 72-reservation enable manifest, authorized actual Full/Limited application, actual authenticated shared route, physical neutral before effect, native receipt queue or verified recovery proven by this register. Public headless lifecycle and actual browser cancellation are real scoped observations but not full gameplay. Q05/Q06/PH04/Q02/Q03/M02/Q09/Q15/Q16/Q17 remain OPEN/BLOCKED as applicable. No risk closure or owner approval inferred. New runtime NOT_RUN; documentation-only evidence audit. Next DC12.3: exact L01–L10 and 72-reservation enablement dossier, actual code and 7.49/7.52 reconciliation.
