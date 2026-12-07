# Rivet Paradox — Network Risk Backlog: Sync & Recovery

## 8.8 — Network Risk Backlog (7.30–7.52)

**Date:** 2026-12-07  
**Pinned source revision:** djakuzi/build-and-break 6271339f3fc285480c97b46be3209c9c030bad96.  
**Status:** inventory in progress; no practical qualification.  
**Sources:** [Roadmap](00-roadmap-plan.md), [Scope](01-scope-and-acceptance-baseline.md), [Delivery](02-delivery-strategy-and-milestone-model.md), [Risk model](03-risk-prioritization-and-evidence-model.md), [Prior network slice](07-network-risk-backlog-foundation-and-protocol.md), [Testing](../07-networking/51-network-testing-architecture.md), [Review](../07-networking/52-networking-architecture-review.md).

Preserve source-qualified key, original ID/fields, pinned revision and line; add canonical aliases explicitly where 7.52 controls. Every Critical receives a separate candidate /A01 (source-qualified) action/oracle, not an executable fixture or observed result. All PARTIAL pending exact applicable tier(s), fixture/version, quantitative bounds, oracle revision, WP ID and authorized environment. High retains family route and original mitigation when supplied. All OPEN; actual NOT_RUN or BLOCKED, never empirical PASS. Failure holds dependent work, retains evidence, bounded corrective or reviewed alternative. No scope reduction, actual provider access, installation, source edits or tests in8. Source gates historical; later explicit supersessions control. Game/Engine remain network-agnostic, trusted history never network checkpoint. Actual P11 only; unexpected partial mutation faults, not blanket rollback; later delivery failure does not undo commit.

## 1. Scoped state, Full/Delta, entities, structure, gameplay and resync (7.30–7.37)

### [7.30 30-state-synchronization-architecture.md](../07-networking/30-state-synchronization-architecture.md)

Owner / roadmap step / gate families / candidate evidence: Match Sync / Game · 8.13/15/20 · G3/G5/G7/G8 · A/I/F/B. Shared fixture: Actual P11 scoped captures for both players, Full and enabled Delta, apply/observe, memory and rate limits. All source risks OPEN; candidate mapping PARTIAL, evidence NOT_RUN or BLOCKED by missing prerequisites.

| Original ID | Source line | Original risk | Source severity | Source gate | Candidate individual /A01 (Critical only) |
| --- | ---: | --- | --- | --- | --- |
| NET-SYNCR01 | 235 | Full network snapshot mistaken for genuine full continuation | Critical | 7.31/45/51 | Offer network Full to trusted restore; reject, no native or hidden state mutation. |
| NET-SYNCR02 | 236 | Private world serialized before recipient projection | Critical | 7.45/51 | Instrument serialization inputs for unequal scopes; projection precedes serialization, no private world bytes. |
| NET-SYNCR03 | 237 | Scope revocation interpreted as destruction or retained active data | Critical | 7.33/36 | Revoke visible live part; local fact becomes unavailable, obsolete visuals/targets removed without destruction. |
| NET-SYNCR04 | 238 | Different recipient baselines reused or leaked | Critical | 7.32/45 | Attempt base from other recipient; reject without revealing or applying. |
| NET-SYNCR05 | 239 | Mixed tick/topology and physical pose facts | Critical | 7.34/51 | Capture across topology rebuild; one actual P11 boundary for graph and pose. |
| NET-SYNCR06 | 240 | Failed P11 state published or committed tick replayed on send failure | Critical | 7.51 | Inject precommit fault and postcommit send loss separately; no failed publication or repeat tick. |
| NET-SYNCR07 | 241 | State identity based only on completedTick | Critical | 7.31/36 | Same tick with changed publication/revision; distinct exact state ref, tick alone insufficient. |
| NET-SYNCR08 | 242 | Publication ordinal mistaken for wire sequence or hidden revision | Critical | 7.31/49 | Interleave wire and publication counters; no equivalence or hidden global revision in output. |
| NET-SYNCR09 | 243 | Action context rotated on every snapshot or stale token refreshed | Critical | 7.31/36 | Ordinary refresh with stable scope then revoke target; no needless token rotation or blind authorization refresh. |
| NET-SYNCR10 | 244 | Every-tick publication or missed-opportunity burst | Critical | 7.37/47 | Suspend publication pump then wake; no per-tick or missed-opportunity burst. |
| NET-SYNCR11 | 245 | Oversized periodic Full silently truncated or sent as bulk stream | Critical | 7.47/51 | Oversized ordinary Full; reject/profile fail, no truncation or periodic bulk. |
| NET-SYNCR12 | 246 | 4MiB memory cap interpreted as transfer feasibility guarantee | Critical | 7.47 | Compare 4MiB staging vs revised remote document cap and actual deadline; memory fit insufficient. |
| NET-SYNCR13 | 247 | Full-first declared W2 viable without measurements | High | 7.47/52 | Family route; individual refinement pending |
| NET-SYNCR14 | 248 | Delta installed directly as partial Game mutation | Critical | 7.32/51 | Invalid Delta leaves current state unchanged; reconstruct full candidate before apply. |
| NET-SYNCR15 | 249 | Delta guessed from last sent or missing acknowledged base | Critical | 7.32/51 | Use last sent or missing acknowledged pin; no Delta eligibility. |
| NET-SYNCR16 | 250 | StateObserved emitted before actual apply | Critical | 7.31/51 | Decode valid state but fail apply; no704 observation of success. |
| NET-SYNCR17 | 251 | ACK interpreted cumulatively or as proof honest client | Critical | 7.32/45 | ACK one exact ref; no cumulative pin or proof of honest client. |
| NET-SYNCR18 | 252 | Failed Limited apply leaves stale targets authorized | Critical | 7.36/51 | Fail apply after scope revocation; fence interaction, no stale authorized target. |
| NET-SYNCR19 | 253 | Event-only reconstruction invents or duplicates gameplay facts | Critical | 7.35/51 | Replay event without state/domain commit; no invented facts or duplicate effect. |
| NET-SYNCR20 | 254 | Split/merge reuses old rigid group or interpolates across incompatible revision | Critical | 7.34/38 | Native split/merge with retained PartId and revised group; no interpolation across incompatible association. |
| NET-SYNCR21 | 255 | Partial visible assembly inferred complete for physics calculation | Critical | 7.34/39 | Visible fragment of assembly; no canonical complete mass/graph inference. |
| NET-SYNCR22 | 256 | Guest or host-local UI gains Full step/maintenance capability | Critical | 7.48/51 | Inspect both Player public APIs; no Full step or maintenance capability. |
| NET-SYNCR23 | 257 | Network history conflated with Game checkpoint history | Critical | 7.32/50 | Replace network cache; trusted Game history and ownership unchanged. |
| NET-SYNCR24 | 258 | Decoded/candidate/baseline storage escapes actual memory ledger | Critical | 7.47 | Overlap raw/decoded/candidate/pins; actual copies charged, bounded rejection. |
| NET-SYNCR25 | 259 | Resync request creates unbounded transfer or historical state disclosure | Critical | 7.36/46 | Request arbitrary historical ref or repeated refresh; no disclosure/unbounded transfer. |
| NET-SYNCR26 | 260 | Synthetic pose fixture described as measured complete snapshot size | High | 7.47/52 | Family route; individual refinement pending |
| NET-SYNCR27 | 261 | Full-only failure causes unjustified scope/rules reduction | Critical | 7.47/52 | Full-only W2 fails measured cap; block/review alternative, retain required scope. |
| NET-SYNCR28 | 262 | Recovery activation ignores unresolved held-control safety proof | Critical | 7.42/43 | Apply fresh state but unsafe accepted held FIFO unresolved; no resume without actual proof. |
| NET-SYNCR29 | 263 | Design verification treated as actual network/runtime test | High | 7.51/52 | Family route; individual refinement pending |

### [7.31 31-participant-state-and-full-snapshot.md](../07-networking/31-participant-state-and-full-snapshot.md)

Owner / roadmap step / gate families / candidate evidence: Game Projection / Match Sync · 8.13/20/22 · G3/G4/G7/G8 · U/P/I/F. Shared fixture: Independent authorized scope and reference oracle, staged Limited apply and actual readiness. All source risks OPEN; candidate mapping PARTIAL, evidence NOT_RUN or BLOCKED by missing prerequisites.

| Original ID | Source line | Original risk | Source severity | Source gate | Candidate individual /A01 (Critical only) |
| --- | ---: | --- | --- | --- | --- |
| NET-FULLR01 | 252 | Network metadata enters Game DTO or API | Critical | 7.48/51 | Inspect public Game DTO/types for wire metadata; source-neutral boundary rejects. |
| NET-FULLR02 | 253 | Unavailable defaults to zero/false or hidden placeholder | Critical | 7.33/51 | Omit hidden scalar; explicit unavailable, never default zero/false. |
| NET-FULLR03 | 254 | Owner fact duplicated with conflicting values | Critical | 7.35/51 | Supply contradictory duplicate owner fact; reject candidate. |
| NET-FULLR04 | 255 | Unsent snapshot still exposes revoked scope | Critical | 7.45/51 | Revoke scope before send; pending obsolete publication not offered. |
| NET-FULLR05 | 256 | Mixed boundary or failed P11 projection | Critical | 7.34/51 | Capture failed/mixed P11 boundary; no coherent projection. |
| NET-FULLR06 | 257 | Ref reused for different publication | Critical | 7.36/51 | Reuse StateRef for changed payload; conflict rejected. |
| NET-FULLR07 | 258 | Ordinal resets on rebind or interpreted as wire seq | Critical | 7.42/49 | Rebind; publication identity follows declared scope/epoch, no reset by wire counter alone. |
| NET-FULLR08 | 259 | InitialStateRef differs from actual applied reference | Critical | 7.18/51 | Prepare receipt referencing different actually applied state; start blocked. |
| NET-FULLR09 | 260 | Action context confused with Limited incarnation or input lease | Critical | 7.29/51 | Swap Limited incarnation/input lease independently; ActionContextRef not interchangeable. |
| NET-FULLR10 | 261 | Blind token refresh authorizes stale action | Critical | 7.36/51 | Old context after target revoke; no automatic refresh to legalize original intent. |
| NET-FULLR11 | 262 | Hidden relation endpoints or counts leak | Critical | 7.45/51 | Visible relation to hidden endpoint; no ID/count leakage. |
| NET-FULLR12 | 263 | Partial visible assembly claimed complete | Critical | 7.34/39 | Partial assembly visible; completeness not asserted. |
| NET-FULLR13 | 264 | Transfer manifest/content/ref mismatch applied | Critical | 7.36/51 | Mismatch manifest/ref/content; no apply. |
| NET-FULLR14 | 265 | Oversized ordinary snapshot silently partial-applied | Critical | 7.47/51 | Oversized ordinary Full; no partial apply or truncation. |
| NET-FULLR15 | 266 | Unapproved epoch jump or lower tick applied | Critical | 7.36/51 | Unapproved epoch/lower tick; reject unchanged. |
| NET-FULLR16 | 267 | Duplicate apply renews context unnecessarily | Critical | 7.51 | Exact duplicate publication; no repeated apply or context renewal. |
| NET-FULLR17 | 268 | Game swap or rebind failure creates fabricated receipt | Critical | 7.36/51 | Fail candidate swap/rebind; no fabricated applied receipt. |
| NET-FULLR18 | 269 | Old revoked data remains current after failed apply | Critical | 7.45/51 | Fail replacement after revoke; old scoped facts not interactive. |
| NET-FULLR19 | 270 | Availability revocation treated as destruction/refund | Critical | 7.33/51 | Availability revoke; no destruction/refund. |
| NET-FULLR20 | 271 | StateObserved confused with TransferCompleted/readiness | Critical | 7.18/42 | Transfer completed but state unapplied or consumers not ready; separate facts. |
| NET-FULLR21 | 272 | Evicted optional ACK used as Delta base | Critical | 7.32/51 | Evict optional ACK or applyOnly; no eligible retained Delta base. |
| NET-FULLR22 | 273 | Mandatory startup receipt evicted | Critical | 7.18/51 | Fill receipt pressure during startup; mandatory receipt retained or fault. |
| NET-FULLR23 | 274 | Resync exposes arbitrary history or floods transfers | Critical | 7.46/51 | Repeated arbitrary historical resync; bounded current response only. |
| NET-FULLR24 | 275 | Decoded/old/new representation memory unbounded | Critical | 7.47 | Overlap old/new/decoded state; actual aggregate owned cap. |
| NET-FULLR25 | 276 | Recovery bypasses unresolved input neutralization | Critical | 7.42/43 | Fresh scoped apply with pending unsafe input; recovery barrier remains closed. |
| NET-FULLR26 | 277 | Semantic ID disclosure assumed side-channel free | High | 7.45/52 | Family route; individual refinement pending |
| NET-FULLR27 | 278 | Numerical caps insufficient for actual W2 state | High | 7.47 | Family route; individual refinement pending |
| NET-FULLR28 | 279 | Design contract treated as implemented/tested | High | 7.51/52 | Family route; individual refinement pending |

### [7.32 32-delta-snapshot-and-baselines.md](../07-networking/32-delta-snapshot-and-baselines.md)

Owner / roadmap step / gate families / candidate evidence: Match Sync · 8.13/15/20 · G3/G5/G7/G8 · U/P/I/F/B. Shared fixture: Exact applied-and-retained pin, candidate reconstruction and ordered promotion, two scopes, bounded retention. All source risks OPEN; candidate mapping PARTIAL, evidence NOT_RUN or BLOCKED by missing prerequisites.

| Original ID | Source line | Original risk | Source severity | Source gate | Candidate individual /A01 (Critical only) |
| --- | ---: | --- | --- | --- | --- |
| NET-DELTAR01 | 279 | Last sent or unacknowledged document used as base | Critical | 7.51 | Offer Delta against last sent but unobserved state; reject. |
| NET-DELTAR02 | 280 | Cross-recipient/epoch/binding baseline reuse | Critical | 7.45/51 | Cross recipient/epoch/binding pin; no reuse. |
| NET-DELTAR03 | 281 | Generic patch mutates live ECS or prototype | Critical | 7.49/51 | Synthetic generic patch/prototype field; strict closed reconstruction, no live mutation. |
| NET-DELTAR04 | 282 | Array index diff changes semantic identity | Critical | 7.33/51 | Reorder keyed records; exact semantic identity not positional. |
| NET-DELTAR05 | 283 | Remove interpreted as destruction or hidden ID disclosure | Critical | 7.35/45 | Remove visible record due scope loss; no destruction or hidden ID output. |
| NET-DELTAR06 | 284 | Upsert merges revoked omitted fields | Critical | 7.51 | Upsert omitting previously visible private field; revoked field absent after reconstruction. |
| NET-DELTAR07 | 285 | Incomplete topology/pose candidate applied | Critical | 7.34/51 | Candidate missing relation/pose closure; reject before apply. |
| NET-DELTAR08 | 286 | Target digest treated as proof of authority honesty | High | 7.45/52 | Family route; individual refinement pending |
| NET-DELTAR09 | 287 | Normalization differences yield false digest match/mismatch | Critical | 7.49/51 | Permute canonical equivalent records and distinct values; digest equality only per defined canonicalization. |
| NET-DELTAR10 | 288 | StateObserved pin sent before actual apply/retention | Critical | 7.51 | Fail actual apply or retention; no appliedAndRetained ACK. |
| NET-DELTAR11 | 289 | AppliedOnly ACK promotes unknown base | Critical | 7.51 | Receive appliedOnly ACK; no base promotion. |
| NET-DELTAR12 | 290 | Sender releases old pin before valid ordered switch | Critical | 7.51 | Delay ordered switch; old sender pin kept until eligible transition. |
| NET-DELTAR13 | 291 | Receiver ordinary apply evicts still-referenced anchor | Critical | 7.51 | Apply ordinary state while anchor retained; referenced pin not evicted. |
| NET-DELTAR14 | 292 | Third pin or unlimited proposals bypass memory cap | Critical | 7.47/51 | Attempt third pin/extra proposal; bounded denial without extra custody. |
| NET-DELTAR15 | 293 | Old-anchor queued frame accepted after promotion | Critical | 7.24/51 | Old-anchor frame after ordered promotion; no apply. |
| NET-DELTAR16 | 294 | Lost ACK causes infinite wait or blind retry | Critical | 7.36/51 | Lose ACK past absolute deadline; no indefinite wait or blind retry. |
| NET-DELTAR17 | 295 | Expired base silently reused | Critical | 7.51 | Age base beyond limit; no reuse. |
| NET-DELTAR18 | 296 | Full reset generation jumps or old delta reactivates | Critical | 7.42/51 | Full reset generation gap or old Delta; reject/fault according to current route. |
| NET-DELTAR19 | 297 | Uncertain wire handoff treated as safe ordering | Critical | 7.47/51 | Accepted uncertain handoff; no promotion based on assumed order. |
| NET-DELTAR20 | 298 | Per-role retained cap multiplied into unbounded host memory | Critical | 7.47 | Fill both recipient pins and staged copies; aggregate cap, not unlimited per role. |
| NET-DELTAR21 | 299 | Digest/reconstruction overhead defeats frame budget | Critical | 7.47 | Measure actual reconstruction/hash CPU and memory at W2; qualify or block. |
| NET-DELTAR22 | 300 | Delta chosen by record count instead of encoded bytes | High | 7.47 | Family route; individual refinement pending |
| NET-DELTAR23 | 301 | Dense motion or churn exceeds ordinary cap | Critical | 7.47 | Dense motion and churn at 5Hz; complete unit and rate limits measured. |
| NET-DELTAR24 | 302 | Bulk fallback becomes periodic snapshot stream | Critical | 7.47 | Periodic oversized Delta; no generic bulk fallback stream. |
| NET-DELTAR25 | 303 | Delta fallback truncates scope or reduces physics accuracy | Critical | 7.47/52 | Size failure; no unauthorized scope reduction or precision change. |
| NET-DELTAR26 | 304 | Resync discloses history or bypasses input safety | Critical | 7.42/45 | Request old history and attempt unsafe resume; no arbitrary disclosure or input bypass. |
| NET-DELTAR27 | 305 | Static synthetic fixtures presented as runtime measurements | High | 7.52 | Family route; individual refinement pending |

### [7.33 33-entity-and-component-synchronization.md](../07-networking/33-entity-and-component-synchronization.md)

Owner / roadmap step / gate families / candidate evidence: Game World / Match Sync · 8.13/16/20 · G3/G6/G7/G8 · A/U/P/I. Shared fixture: Stable semantic IDs and owner facts, scoped replacement, stale selection and definition mismatch. All source risks OPEN; candidate mapping PARTIAL, evidence NOT_RUN or BLOCKED by missing prerequisites.

| Original ID | Source line | Original risk | Source severity | Source gate | Candidate individual /A01 (Critical only) |
| --- | ---: | --- | --- | --- | --- |
| NET-ENTR01 | 249 | Native ECS/physics identity used as network identity | Critical | 7.48/51 | Recycle native handles; network semantic IDs remain distinct, native absent. |
| NET-ENTR02 | 250 | Entity and Part/Character independent allocators invented | Critical | 7.49/51 | Create Part/Character and generic Entity; exact shared semantic identity rule, no invented allocators. |
| NET-ENTR03 | 251 | Participant/group/connection numeric namespace confusion | Critical | 7.51 | Use same number in different domains; typed namespace resolves correctly. |
| NET-ENTR04 | 252 | Abandoned future ID reused without epoch/context fence | Critical | 7.36/42 | Restore abandoned future then reuse numeric ID; old epoch/context cannot authorize. |
| NET-ENTR05 | 253 | Sparse ID used as array size | Critical | 7.46/51 | Sparse huge ID in bounded record; no ID-indexed huge allocation. |
| NET-ENTR06 | 254 | Unsupported kind creates generic entity | Critical | 7.49/51 | Unknown entity kind; explicit unsupported, no generic placeholder authority. |
| NET-ENTR07 | 255 | Definition mismatch falls back to wrong geometry | Critical | 7.34/51 | Mismatched definition revision; reject rather than substitute geometry. |
| NET-ENTR08 | 256 | Remote catalog payload executes code or loads arbitrary content | Critical | 7.45/49 | Remote code/asset URL in catalog payload; strict reject, no execution/fetch. |
| NET-ENTR09 | 257 | Unknown config default interpreted as actual fact | Critical | 7.51 | Unavailable config; no default substituted as actual fact. |
| NET-ENTR10 | 258 | ECS registration or tag reflection exposed | Critical | 7.48/50 | Inspect encoded records; no ECS registration/tag reflection. |
| NET-ENTR11 | 259 | Owner facts duplicated with divergent truth | Critical | 7.35/51 | Duplicate conflicting owner fact; reject. |
| NET-ENTR12 | 260 | Visible entity implies permission or complete capabilities | Critical | 7.45/51 | Visible target with denied capability; Game still denies. |
| NET-ENTR13 | 261 | Disabled/detached part interpreted as removed | Critical | 7.34/51 | Disable or detach live part; existence not falsely removed. |
| NET-ENTR14 | 262 | Availability revoke interpreted as destruction/debit | Critical | 7.35/51 | Revoke scope; no destruction/debit event. |
| NET-ENTR15 | 263 | Reappearance resurrects stale runtime reference | Critical | 7.36/51 | Reappear same semantic entity; old runtime/context reference remains invalid. |
| NET-ENTR16 | 264 | Global continuationRevision or fabricated entity revision leaks | Critical | 7.45/49 | Inspect scoped metadata; no hidden continuationRevision or invented entity revision. |
| NET-ENTR17 | 265 | Composite key collision or positional identity | Critical | 7.49/51 | Collision of composite keys/reordered arrays; distinct exact identities preserved. |
| NET-ENTR18 | 266 | Hidden relation endpoint fabricated or disclosed | Critical | 7.45/51 | Hidden relation endpoint; no disclosure/fabrication. |
| NET-ENTR19 | 267 | Generic cascade silently rewrites target DTO | Critical | 7.36/51 | Malformed target missing referenced record; no generic cascade rewrites candidate. |
| NET-ENTR20 | 268 | Delta upsert merges revoked fields | Critical | 7.51 | Upsert after field revoke; no retained omitted private value. |
| NET-ENTR21 | 269 | Partial candidate mutation visible before commit | Critical | 7.51 | Inject apply failure mid-staging; no partial candidate visible. |
| NET-ENTR22 | 270 | Old selection automatically renews original intent | Critical | 7.27/51 | Restore/rebind with old selection; new valid intent required. |
| NET-ENTR23 | 271 | Topology remap changes surviving PartId | Critical | 7.34/51 | Rebuild group; surviving PartId unchanged. |
| NET-ENTR24 | 272 | Record/count caps insufficient or multiplied across copies | Critical | 7.46/47 | Dense records and copy overlap; actual aggregate work/bytes/count bounds. |
| NET-ENTR25 | 273 | Pinned old disclosure used as current permission | Critical | 7.45/51 | Old pin after scope loss; no current permission inferred. |
| NET-ENTR26 | 274 | Semantic ID gaps imply perfect privacy | High | 7.45/52 | Family route; individual refinement pending |
| NET-ENTR27 | 275 | Chosen record caps mistaken for measured capacity | High | 7.47/52 | Family route; individual refinement pending |
| NET-ENTR28 | 276 | Static fixture claimed runtime validation | High | 7.51/52 | Family route; individual refinement pending |

### [7.34 34-structural-and-physics-synchronization.md](../07-networking/34-structural-and-physics-synchronization.md)

Owner / roadmap step / gate families / candidate evidence: Game Structure / Match / Presentation · 8.11/13/15/20 · G3/G5/G7/G8 · I/P/F/B. Shared fixture: Actual native split/merge and scoped graph/pose closure, independent frame/velocity oracle, measured density. All source risks OPEN; candidate mapping PARTIAL, evidence NOT_RUN or BLOCKED by missing prerequisites.

| Original ID | Source line | Original risk | Source severity | Source gate | Candidate individual /A01 (Critical only) |
| --- | ---: | --- | --- | --- | --- |
| NET-STRUCTR01 | 215 | Client computes canonical partition from partial graph | Critical | 7.51 | Partial graph lacks alternate path; client cannot infer canonical partition. |
| NET-STRUCTR02 | 216 | Physical edge and functional/contact link unioned | Critical | 7.51 | Connect same parts by rigid, mechanical, functional and contact relations; only rigid edges union. |
| NET-STRUCTR03 | 217 | Native Rapier body/joint handles disclosed | Critical | 7.45/48 | Inspect scoped structural DTO; no Rapier handles. |
| NET-STRUCTR04 | 218 | Surviving PartId changed during rebuild | Critical | 7.51 | Native rebuild; surviving PartId stable. |
| NET-STRUCTR05 | 219 | Redundant edge removal creates false split | Critical | 7.51 | Remove redundant rigid edge; no false split, last-path split actual. |
| NET-STRUCTR06 | 220 | Scope loss mistaken for actual group membership change | Critical | 7.36/51 | Revoke visible member only; no actual membership change inferred. |
| NET-STRUCTR07 | 221 | Group frame derived from lowest visible member | Critical | 7.51 | Remove lowest visible member from view; authorized group frame not recomputed from it. |
| NET-STRUCTR08 | 222 | Unauthorized group origin or hidden geometry disclosed | Critical | 7.45 | Private group origin/geometry fixture; no disclosure through derived pose. |
| NET-STRUCTR09 | 223 | Part has two conflicting pose authorities | Critical | 7.49/51 | Conflicting group and independent part pose; reject inconsistent authority. |
| NET-STRUCTR10 | 224 | Group pose applied with obsolete association revision | Critical | 7.38/51 | New group association with old pose revision; no mixed apply. |
| NET-STRUCTR11 | 225 | COM assumed equal group frame origin | Critical | 7.51 | Asymmetric group COM offset; independently verify frame origin distinct. |
| NET-STRUCTR12 | 226 | Linear velocity reference point ambiguous | Critical | 7.47/49 | Known angular velocity and COM offset; linear velocity reference explicit and correct. |
| NET-STRUCTR13 | 227 | Unknown velocity defaults to zero | Critical | 7.51 | Unavailable velocity; not zero. |
| NET-STRUCTR14 | 228 | Quaternion or frame convention inconsistent | Critical | 7.51 | Analytic frame/quaternion conversion; same declared units/axes. |
| NET-STRUCTR15 | 229 | Joint coordinate reset on remap or multi-turn guessed | Critical | 7.51 | Remap joint with active coordinate; no reset or guessed multiturn. |
| NET-STRUCTR16 | 230 | Motor target interpreted as actual pose or energy | Critical | 7.35/51 | Command target vs actual pose/work; distinct authorized facts. |
| NET-STRUCTR17 | 231 | Hidden assembly completeness inferred | Critical | 7.39/45 | Partial scope contains group fragment; no hidden completeness. |
| NET-STRUCTR18 | 232 | Split/merge partial state exposed | Critical | 7.36/51 | Inject split/merge candidate missing member/pose; no partial visibility. |
| NET-STRUCTR19 | 233 | Client calculates momentum/fracture as authoritative | Critical | 7.48/51 | Client estimates fracture/momentum; cannot write canonical result. |
| NET-STRUCTR20 | 234 | Static/kinematic merge assumed closed conservation | Critical | 7.51 | Merge mixed static/kinematic bodies; no unsupported closed-conservation claim. |
| NET-STRUCTR21 | 235 | Availability removal synthesizes destruction event | Critical | 7.35/51 | Availability removal; no destruction event. |
| NET-STRUCTR22 | 236 | Independent pose stream bypasses exact target closure | Critical | 7.49/51 | Independent pose update with incompatible target closure; reject. |
| NET-STRUCTR23 | 237 | Interpolation crosses group revision or revoked scope | Critical | 7.38/51 | Interpolate across remap/scope revoke; old samples purged. |
| NET-STRUCTR24 | 238 | Structural records evade aggregate bounds | Critical | 7.46/47 | Dense records and staged copies; actual aggregate cap. |
| NET-STRUCTR25 | 239 | Dense group pose updates exceed bandwidth | Critical | 7.47 | Measure W2 dense group pose bandwidth; complete frame/rate or block. |
| NET-STRUCTR26 | 240 | Unverified compact quantization changes semantic geometry | Critical | 7.47/49 | Candidate compact encoding; reject unreviewed quantization, independent geometry oracle. |
| NET-STRUCTR27 | 241 | Synthetic scalar estimate treated as measured payload | High | 7.47/52 | Family route; individual refinement pending |
| NET-STRUCTR28 | 242 | Actual Rapier rebuild/velocity contract assumed verified | High | 7.51/52 | Family route; individual refinement pending |
| NET-STRUCTR29 | 243 | Static fixtures mistaken for runtime physics/network test | High | 7.52 | Family route; individual refinement pending |

### [7.35 35-gameplay-state-and-event-synchronization.md](../07-networking/35-gameplay-state-and-event-synchronization.md)

Owner / roadmap step / gate families / candidate evidence: Game Domain / Match Events · 8.13/19/20/22 · G3/G4/G7/G8 · I/P/F. Shared fixture: Actual domain result, scoped state/event and staged Blueprint, bounded event/correlation custody. All source risks OPEN; candidate mapping PARTIAL, evidence NOT_RUN or BLOCKED by missing prerequisites.

| Original ID | Source line | Original risk | Source severity | Source gate | Candidate individual /A01 (Critical only) |
| --- | ---: | --- | --- | --- | --- |
| NET-GAMER01 | 242 | Requested machine target treated as actual motion | Critical | 7.51 | Requested actuator target differs from measured motion; display actual fact separately. |
| NET-GAMER02 | 243 | Energy grant treated as settled debit or source production | Critical | 7.51 | Finite energy grant then partial work; settled debit and source production distinct. |
| NET-GAMER03 | 244 | Hidden charge/source/route inferred from visible graph | Critical | 7.45 | Visible power edge to hidden source; no inferred charge/route. |
| NET-GAMER04 | 245 | Signal unknown treated as false/zero or held indefinitely | Critical | 7.51 | Signal unavailable; no false/zero or stale indefinite output. |
| NET-GAMER05 | 246 | Client evaluates controller memory to invent output | Critical | 7.48/51 | Client has incomplete controller memory; no invented canonical result. |
| NET-GAMER06 | 247 | Character and Damage duplicate canonical health | Critical | 7.49/51 | Apply character damage; one canonical health writer, no duplicate. |
| NET-GAMER07 | 248 | Effect or contact event causes second damage | Critical | 7.51 | Receive effect/contact twice; no second damage. |
| NET-GAMER08 | 249 | Character support/custody inferred from unavailable fact | Critical | 7.45/51 | Missing support/custody fact; no inferred owner/grounding. |
| NET-GAMER09 | 250 | Hidden field source disclosed by effective gravity observation | Critical | 7.45 | Observe effective gravity with hidden field; no source identity leak. |
| NET-GAMER10 | 251 | UI phase timer or disconnect decides winner | Critical | 7.43/51 | UI timer expires/disconnects; no winner absent actual terminal P11. |
| NET-GAMER11 | 252 | Construction budget confused with operational power | Critical | 7.51 | Construction budget and operational energy; independent ledgers. |
| NET-GAMER12 | 253 | Blueprint imports live IDs/charge/permissions or runtime memory | Critical | 7.49/51 | Import Blueprint containing live IDs/charge/authority; reject/exclude per strict policy. |
| NET-GAMER13 | 254 | Manifest or verified transfer places construction without 501 | Critical | 7.45/51 | Verify upload without501; no construction effect. |
| NET-GAMER14 | 255 | Staged upload reused across command/context/participant | Critical | 7.42/51 | Reuse staged upload in different context/participant/command; deny. |
| NET-GAMER15 | 256 | Large Blueprint bypasses Game complexity/cost limits | Critical | 7.47/51 | Small encoded Blueprint with expensive expansion; Game complexity and cost gate independent. |
| NET-GAMER16 | 257 | Verified upload unbounded storage or late release | Critical | 7.46/47 | Hold staged upload then revoke/expire; bounded actual custody, no late release bypass. |
| NET-GAMER17 | 258 | Critical outcome duplicated by event reaction | Critical | 7.51 | Deliver actual result and matching event; one effect, no duplicate authoritative reaction. |
| NET-GAMER18 | 259 | Event reveals hidden event-time or boundary facts | Critical | 7.45/51 | Event-time eligible then current scope revoked; no private disclosure. |
| NET-GAMER19 | 260 | Global event sequence leaks hidden count | Critical | 7.45/49 | Compare scoped event ordinals; no hidden global count. |
| NET-GAMER20 | 261 | Duplicate or evicted old event redelivered | Critical | 7.51 | Replay duplicate or retired event; no repeated reaction. |
| NET-GAMER21 | 262 | State apply synthesizes historical events | Critical | 7.51 | Apply state with historical effects; no invented historical events. |
| NET-GAMER22 | 263 | Event with missing target resurrects stale representation | Critical | 7.36/51 | Event references absent/revoked target; no resurrection. |
| NET-GAMER23 | 264 | Required event silently expires without recovery | Critical | 7.36/41 | Required event expires; explicit recovery/fault policy, no silent loss. |
| NET-GAMER24 | 265 | Listener failure reruns authoritative operation or reaction | Critical | 7.51 | Listener throws after commit; no rerun tick or reaction. |
| NET-GAMER25 | 266 | Recovery replays stale cosmetic events or loses actual terminal result | Critical | 7.42/43 | Recover with old cosmetics and actual committed outcome; discard obsolete cosmetics, retain scoped outcome. |
| NET-GAMER26 | 267 | Event flood consumes critical result/neutralization reserve | Critical | 7.46/47 | Flood optional events; mandatory result/release reserve within total preserved. |
| NET-GAMER27 | 268 | Event retention candidates insufficient for real W2 | High | 7.47 | Family route; individual refinement pending |
| NET-GAMER28 | 269 | Blueprint upload deadline conflicts with actual phase and throughput | High | 7.47/49 | Family route; individual refinement pending |
| NET-GAMER29 | 270 | Static checks mistaken for tested runtime and privacy | High | 7.52 | Family route; individual refinement pending |

### [7.36 36-state-validation-and-resynchronization.md](../07-networking/36-state-validation-and-resynchronization.md)

Owner / roadmap step / gate families / candidate evidence: Match Sync / Authority · 8.13/20/22 · G3/G4/G7/G8 · U/P/I/F. Shared fixture: Exact current sequence, valid scoped replacement and missing base, resync deadlines, actual consumer readiness and control proof. All source risks OPEN; candidate mapping PARTIAL, evidence NOT_RUN or BLOCKED by missing prerequisites.

| Original ID | Source line | Original risk | Source severity | Source gate | Candidate individual /A01 (Critical only) |
| --- | ---: | --- | --- | --- | --- |
| NET-RESR01 | 224 | Malformed current frame consumed as harmless stale | Critical | 7.49/51 | Malformed exact-next current frame vs valid stale generation; current fault, stale ignored. |
| NET-RESR02 | 225 | Wire gap repaired with arbitrary seq reset | Critical | 7.49/51 | Deliver wire gap; no sequence reset or705 repair. |
| NET-RESR03 | 226 | Unauthorized source treated as recoverable base miss | Critical | 7.49/51 | Wrong actual origin; security/protocol fault, not base miss. |
| NET-RESR04 | 227 | Unapproved epoch or incompatible definition accepted | Critical | 7.49/51 | Unapproved epoch or definition mismatch; reject. |
| NET-RESR05 | 228 | Digest interpreted as proof of honest Full Game | High | 7.45/51 | Family route; individual refinement pending |
| NET-RESR06 | 229 | Hidden completeness inferred from scoped closure | Critical | 7.49/51 | Scoped valid closure lacks hidden facts; no inferred full completeness. |
| NET-RESR07 | 230 | Invalid Full retried indefinitely | Critical | 7.49/51 | Invalid Full response; bounded fail policy, no infinite retry. |
| NET-RESR08 | 231 | Failed apply leaves unknown state interactive | Critical | 7.49/51 | Fail apply; stale/unknown state fenced from interaction. |
| NET-RESR09 | 232 | Resync automatically resumes unsafe held control | Critical | 7.42/43/51 | Complete resync but unsafe held FIFO remains; no ordinary resume. |
| NET-RESR10 | 233 | Old input cached and replayed | Critical | 7.42/43/51 | Cached pressed input after refresh; no replay, fresh press required. |
| NET-RESR11 | 234 | Resync request exposes arbitrary history | Critical | 7.49/51 | 705 requests arbitrary history; no disclosure. |
| NET-RESR12 | 235 | Duplicate request generates second Full response | Critical | 7.49/51 | Duplicate exact request; bounded same-transaction policy, no extra Full allocation. |
| NET-RESR13 | 236 | Old ordinary update applied during reset | Critical | 7.49/51 | Old ordinary state during reset; no stale apply. |
| NET-RESR14 | 237 | Reset generation skipped after retired transfer | Critical | 7.49/51 | Retire transfer then propose generation gap; exact permitted transition only. |
| NET-RESR15 | 238 | StateObserved implies readiness or activation | Critical | 7.42/43/51 | 704 applied receipt before consumer readiness; no activation inference. |
| NET-RESR16 | 239 | Retained ACK emitted without actual pin | Critical | 7.49/51 | Emit appliedAndRetained only with actual eligible pin. |
| NET-RESR17 | 240 | Post-swap consumer failure causes repeat apply | Critical | 7.49/51 | Consumer fails after actual swap; no repeat apply, explicit recovery/fault. |
| NET-RESR18 | 241 | Timeout extends on progress | Critical | 7.49/51 | Progress near120s deadline; absolute expiry unchanged. |
| NET-RESR19 | 242 | Resync incident quota reset on rebind | Critical | 7.42/43/51 | Rebind during resync incident; quota not reset. |
| NET-RESR20 | 243 | Resync flood consumes safety reserve | Critical | 7.49/51 | Flood bounded705; safety reserve and shared work preserved. |
| NET-RESR21 | 244 | Second candidate allocated before actual cleanup | Critical | 7.49/51 | Prior candidate cleanup unresolved; no second allocation beyond actual cap. |
| NET-RESR22 | 245 | Oversized Full truncated or split-applied | Critical | 7.49/51 | Oversized Full; no truncation/split-apply. |
| NET-RESR23 | 246 | Limited repair mutates Full Game or uses remote checkpoint | Critical | 7.49/51 | Limited repair; Full Game and trusted checkpoint untouched. |
| NET-RESR24 | 247 | Full fault creates fabricated winner | Critical | 7.42/43/51 | Fault Full before actual terminal outcome; no fabricated winner. |
| NET-RESR25 | 248 | Unknown old result treated as failed command | Critical | 7.49/51 | Unknown operation result after refresh; not known failed or replayable. |
| NET-RESR26 | 249 | Actual W2 resync feasibility unmeasured | High | 7.47 | Family route; individual refinement pending |
| NET-RESR27 | 250 | Static policy fixtures mistaken for runtime tests | High | 7.52 | Family route; individual refinement pending |
| NET-RESR28 | 251 | Stale authorized read leaks revoked scope | Critical | 7.45/51 | Retain old read after scope revoke; no unauthorized current display. |

### [7.37 37-latency-and-network-adaptation.md](../07-networking/37-latency-and-network-adaptation.md)

Owner / roadmap step / gate families / candidate evidence: Match Adaptation / Core Transport · 8.14/15/20 · G1/G4/G5/G8 · I/F/N/B. Shared fixture: Actual pressure and clock continuity, publication tiers, required control and full memory/queue measurement. All source risks OPEN; candidate mapping PARTIAL, evidence NOT_RUN or BLOCKED by missing prerequisites.

| Original ID | Source line | Original risk | Source severity | Source gate | Candidate individual /A01 (Critical only) |
| --- | ---: | --- | --- | --- | --- |
| NET-LATR01 | 199 | Adaptation changes Game tick/substeps or scope | Critical | 7.47/51 | Change publication tier under load; Game dt/substeps and authorized scope unchanged. |
| NET-LATR02 | 200 | Unknown metric shown as zero | High | 7.47/51 | Family route; individual refinement pending |
| NET-LATR03 | 201 | Probe timeout or ordinal gap reported as packet loss | High | 7.47/51 | Family route; individual refinement pending |
| NET-LATR04 | 202 | RTT/2 treated as measured one-way delay | High | 7.47/51 | Family route; individual refinement pending |
| NET-LATR05 | 203 | Authority assumes remote Player RTT available | Critical | 7.47/51 | Host lacks remote RTT measurement; report unavailable, no invented estimate. |
| NET-LATR06 | 204 | Clock continuity reset ignored | Critical | 7.47/51 | Clock epoch changes; old observations invalidated. |
| NET-LATR07 | 205 | High RTT alone causes incorrect route fault | Critical | 7.47/51 | High RTT alone with actual healthy route; no automatic fault. |
| NET-LATR08 | 206 | Unbounded quality telemetry or probe traffic | Critical | 7.47/51 | Burst probes/metrics; bounded fixed taxonomy and shared rates. |
| NET-LATR09 | 207 | Rate changes produce missed-interval burst | Critical | 7.47/51 | Change 10/8/5Hz cadence after suspension; no missed-opportunity burst. |
| NET-LATR10 | 208 | Shared pressure misattributed only to remote path | Critical | 7.47/51 | Host-local and remote share pressure; actual aggregate owner ledger, not remote-only blame. |
| NET-LATR11 | 209 | Pressure recovery oscillates without hysteresis | High | 7.47/51 | Family route; individual refinement pending |
| NET-LATR12 | 210 | Queue low inferred from unknown native buffer | Critical | 7.47/51 | Unknown native buffer; low-pressure recovery not inferred. |
| NET-LATR13 | 211 | Burst token cap bypassed by critical traffic | Critical | 7.47/51 | Critical bursts at aggregate cap; no token bypass. |
| NET-LATR14 | 212 | Repeated oversized capture burns CPU indefinitely | Critical | 7.47/51 | Repeated oversized capture; bounded attempt and explicit profile failure, no endless CPU loop. |
| NET-LATR15 | 213 | Optional bulk starves mandatory results/input release | Critical | 7.47/51 | Bulk saturates route; actual mandatory service or explicit safe interruption. |
| NET-LATR16 | 214 | Accepted frame assumed preemptible | Critical | 7.47/51 | Accepted frame unresolved; no claim preempted/recalled. |
| NET-LATR17 | 215 | Discrete command coalesced as latest level | Critical | 7.29/51 | Coalesce discrete command among held samples; preserve discrete effect. |
| NET-LATR18 | 216 | Held refresh slowed with snapshot tier | Critical | 7.29/51 | Lower snapshot cadence; held refresh policy unchanged. |
| NET-LATR19 | 217 | Lease deadline increased without proof | Critical | 7.29/51 | High latency; input lease not extended. |
| NET-LATR20 | 218 | State silence treated as unchanged world | Critical | 7.47/51 | State silence crosses stale thresholds; not unchanged world. |
| NET-LATR21 | 219 | Stale target remains interactive | Critical | 7.36/41/51 | Stale action context; fence interaction. |
| NET-LATR22 | 220 | State age mistaken for one-way network latency | High | 7.47/51 | Family route; individual refinement pending |
| NET-LATR23 | 221 | Resync used to repair wire continuity | Critical | 7.36/41/51 | Wire gap; no state-only resync. |
| NET-LATR24 | 222 | Baseline age extended or guessed on degraded route | Critical | 7.47/51 | Expired retained base; no lifetime extension by degradation. |
| NET-LATR25 | 223 | Mandatory event suppressed with lower cadence | Critical | 7.47/51 | Lower publication tier; mandatory event/result not suppressed. |
| NET-LATR26 | 224 | Host fairness claimed from same tier | High | 7.40 | Family route; individual refinement pending |
| NET-LATR27 | 225 | 5Hz floor claimed viable without actual W2 evidence | High | 7.47 | Family route; individual refinement pending |
| NET-LATR28 | 226 | Synthetic policy fixture treated as network test | High | 7.51/52 | Family route; individual refinement pending |

Batch inventory: 226 definitions, 197 Critical.

## 2. Presentation, prediction, fairness, interruption, recovery, browser and security (7.38–7.45)

### [7.38 38-snapshot-interpolation-and-extrapolation.md](../07-networking/38-snapshot-interpolation-and-extrapolation.md)

Owner / roadmap step / gate families / candidate evidence: Presentation / Match · 8.15/17/20 · G3/G5/G6/G8 · A/U/P/I/B. Shared fixture: Scoped applied samples, cursor and frame reference, discontinuity and visual-only effect; actual renderer resource bound. All source risks OPEN; mapping PARTIAL, actual assertion NOT_RUN or BLOCKED. Optional prediction, extrapolation and lag-compensation changes are not authorized by these negative/conditional fixtures.

| Original ID | Source line | Original risk | Source severity | Source gate | Candidate individual /A01 (Critical only) |
| --- | ---: | --- | --- | --- | --- |
| NET-VISR01 | 198 | Interpolation mutates canonical Game | Critical | 7.51 | Render/interpolate applied samples; immutable canonical Limited/Full state unchanged. |
| NET-VISR02 | 199 | Decoded but unapplied snapshot becomes visual truth | Critical | 7.51 | Decode a valid frame but fail apply; visual sample not admitted. |
| NET-VISR03 | 200 | Historical Game handle survives new incarnation | Critical | 7.51 | Swap incarnation with retained Game handle; old reference invalidated. |
| NET-VISR04 | 201 | Matching ID/revision assumed proof no teleport across skipped ticks | Critical | 7.49/51 | Skip ticks across teleport with same IDs; no continuity assumed without actual compatible context. |
| NET-VISR05 | 202 | Hidden or revoked sample retained/displayed | Critical | 7.45/51 | Revoke visible data before sample consumption; purge old samples and selection. |
| NET-VISR06 | 203 | Visual sample budget multiplied by per-entity history | Critical | 7.51 | Fill many entities and history frames; one aggregate sample cap, no per-entity multiplication. |
| NET-VISR07 | 204 | Same tick divides by zero or advances logical time | Critical | 7.51 | Two samples same tick; no zero division or logical time advancement. |
| NET-VISR08 | 205 | Raw authority clock compared with local clock | Critical | 7.51 | Use unrelated local and authority clock origins; no raw subtraction. |
| NET-VISR09 | 206 | Cursor rewinds or advances past authorized state | Critical | 7.51 | Advance cursor through sparse data and reset; no unauthorized time/rewind, explicit discontinuity. |
| NET-VISR10 | 207 | Apply interarrival mistaken for measured network delay | High | 7.51 | Family route; individual refinement pending |
| NET-VISR11 | 208 | Delay adjustment increases reaction lag without evidence | High | 7.40/47 | Family route; individual refinement pending |
| NET-VISR12 | 209 | Buffer underrun generates uncontrolled prediction | Critical | 7.51 | Drain interpolation buffer; freeze/explicit stale state, no default extrapolation. |
| NET-VISR13 | 210 | Quaternion antipodal path flips or invalid normalization | Critical | 7.51 | Antipodal quaternion and degenerate norm; shortest valid orientation, invalid rejected. |
| NET-VISR14 | 211 | Independent part lerp distorts rigid construction | Critical | 7.51 | Move rigid group with offset parts; derive part poses from one frame, no independent deformation. |
| NET-VISR15 | 212 | Joint interpolation treated as canonical constraint solve | Critical | 7.51 | Interpolate joint coordinates; no canonical constraint result or mutation. |
| NET-VISR16 | 213 | Split/merge blends incompatible frames | Critical | 7.51 | Split/merge between samples; no blend across changed group association. |
| NET-VISR17 | 214 | Scope-only removal interpreted as destruction | Critical | 7.51 | Scope revoke; no destruction event. |
| NET-VISR18 | 215 | Velocity at COM used as group-origin velocity | Critical | 7.51 | Asymmetric COM offset and angular velocity; correct authorized group-origin velocity reference. |
| NET-VISR19 | 216 | Unknown velocity defaults to zero | Critical | 7.51 | Unknown velocity remains unavailable, not zero. |
| NET-VISR20 | 217 | Extrapolation accumulates across frames or exceeds horizon | Critical | 7.51 | Optional extrapolation fixture if reviewed; fixed base/horizon, not accumulated frame-to-frame; default off. |
| NET-VISR21 | 218 | Projectile/target extrapolation fabricates hit or danger | Critical | 7.51 | Projected target/projectile beyond sample; no invented hit or canonical danger. |
| NET-VISR22 | 219 | Cosmetic correction perpetually restarts | Critical | 7.51 | Repeated cosmetic corrections; bounded lifetime and no endless reset. |
| NET-VISR23 | 220 | Visual pick treated as actual permission or physical hit | Critical | 7.51 | Pick rendered pose vs actual legal target; Game current validation alone decides. |
| NET-VISR24 | 221 | State sample replays events/results | Critical | 7.51 | Reapply sample; no historical event/result reaction. |
| NET-VISR25 | 222 | Host local smoothing claimed latency parity | High | 7.40/47 | Family route; individual refinement pending |
| NET-VISR26 | 223 | 10/8/5Hz visual quality and memory not measured | High | 7.47 | Family route; individual refinement pending |
| NET-VISR27 | 224 | Static math treated as runtime verification | High | 7.52 | Family route; individual refinement pending |
| NET-VISR28 | 225 | Continuity marker or backend velocity proof absent prevents feature | High | 7.49/51 | Family route; individual refinement pending |

### [7.39 39-client-prediction-and-reconciliation.md](../07-networking/39-client-prediction-and-reconciliation.md)

Owner / roadmap step / gate families / candidate evidence: Presentation / Match · 8.13/17/20 · G3/G4/G6/G8 · A/U/I/F/B. Shared fixture: Default prediction off; optional cosmetic workspace uses only current scoped facts, no canonical replay, test negative capability. All source risks OPEN; mapping PARTIAL, actual assertion NOT_RUN or BLOCKED. Optional prediction, extrapolation and lag-compensation changes are not authorized by these negative/conditional fixtures.

| Original ID | Source line | Original risk | Source severity | Source mitigation | Source gate | Candidate individual /A01 (Critical only) |
| --- | ---: | --- | --- | --- | --- | --- |
| NET-PREDR01 | 195 | Prediction mutates canonical Limited or Full | Critical | Separate workspace; immutable actual read | 7.51 | Apply optional cosmetic offset to read projection; actual Limited/Full unchanged. |
| NET-PREDR02 | 196 | Game imports protocol or receipt semantics | Critical | Source-agnostic owner calculation only | 7.51 | Seed protocol/receipt import in Game; actual dependency closure rejects. |
| NET-PREDR03 | 197 | Scope assumed from visible proximity | Critical | Explicit swept-domain closure | 7.45 | Visible nearby object but scope denies field; no inferred permission. |
| NET-PREDR04 | 198 | Hidden collision or field inferred | Critical | Default unsupported; no hidden disclosure | 7.45 | Omit hidden obstacle/field; no invented collision or gravity. |
| NET-PREDR05 | 199 | Unknown support treated as ground | Critical | Owner proof or deny | 7.51 | Unknown support; do not assume grounded. |
| NET-PREDR06 | 200 | Moving support velocity counted twice | Critical | Verify locomotion model/point velocity | 11 | Move rotating support with known point velocity; optional display calculation counts contribution once. |
| NET-PREDR07 | 201 | Wrong gravity/control/damage continuation | Critical | Require owner facts over interval | 11 | Damage/gravity/control revision changes; old cosmetic context invalidated, no guessed continuation. |
| NET-PREDR08 | 202 | Machine prediction bypasses energy grant | Critical | No baseline machine prediction | 7.51 | Command machine without authorized energy; no predicted canonical work. |
| NET-PREDR09 | 203 | Speculative topology leaks or corrupts structure | Critical | No local split/merge mutation | 7.45 | Speculate split/placement; no canonical graph or hidden geometry disclosure. |
| NET-PREDR10 | 204 | Participant document treated as native checkpoint | Critical | Independent qualified factory only | 11 | Pass participant document to native restore; reject. |
| NET-PREDR11 | 205 | Exact input revision treated as cumulative ACK | Critical | Exact effect coverage gate | 7.49 | Receive exact input revision status with gaps; no cumulative acknowledgement. |
| NET-PREDR12 | 206 | Lease refresh mistaken for Game commit | Critical | Separate lease and commit evidence | 7.49 | Qualifying lease refresh before P11; no committed effect inferred. |
| NET-PREDR13 | 207 | Result order inferred from snapshot order | Critical | Independent receipts and state | 7.51 | Reorder result and state observations; no inferred operation order from snapshot. |
| NET-PREDR14 | 208 | RTT mapping guesses actual execution tick | Critical | Actual evidence only | 7.51 | Estimate RTT/tick; no actual execution tick asserted without result. |
| NET-PREDR15 | 209 | Discrete command or jump replayed twice | Critical | No automatic replay | 7.51 | One jump/discrete operation with visual correction; no duplicate effect or replay. |
| NET-PREDR16 | 210 | Local replay resends authority command | Critical | Workspace no network side effects | 7.51 | Reconcile cosmetics after lost result; no resend to authority. |
| NET-PREDR17 | 211 | Expired or revoked input reactivated | Critical | Generation/lease fence and fresh press | 7.42 | Expire/revoke input then refresh view; no cached intent activation. |
| NET-PREDR18 | 212 | Prediction masks unsafe neutralization | Critical | Actual authority safety gate unchanged | 7.43 | Unsafe accepted FIFO with cosmetic neutral pose; actual neutral proof still required. |
| NET-PREDR19 | 213 | Revoked facts retained in workspace | Critical | Immediate purge and disposal | 7.45 | Revoke visible field; old workspace purged. |
| NET-PREDR20 | 214 | Estimated pose used for hit or reach | Critical | Actual Game validation only | 7.40 | Estimated pose used by visual pick; actual current Game reach/hit decides. |
| NET-PREDR21 | 215 | Actual apply repeated on prediction failure | Critical | Independent apply commit and 704 | 7.51 | Fail cosmetic update after actual apply; no repeat apply. |
| NET-PREDR22 | 216 | Replay consumes mandatory pump capacity | Critical | Bound optional work; fail closed | 7.47 | Stress optional reconciliation; cannot consume mandatory pump budget; disable or bound. |
| NET-PREDR23 | 217 | Correction blends incompatible poses | High | Snap on discontinuity; verified correspondence | 7.51 | Family route; individual refinement pending |
| NET-PREDR24 | 218 | Input feedback falsely signals success | High | Explicit pending/confirmed/unknown | 7.50 | Family route; individual refinement pending |
| NET-PREDR25 | 219 | History overflow loses causal prefix | High | Disable optional calculation | 7.47 | Family route; individual refinement pending |
| NET-PREDR26 | 220 | Actual heap exceeds logical charge | High | Measure JS/native custody | 7.47 | Family route; individual refinement pending |
| NET-PREDR27 | 221 | Host/Guest visual responsiveness diverges | High | Shared gate; measure separately | 7.40 | Family route; individual refinement pending |
| NET-PREDR28 | 222 | MVP confirmed movement latency unacceptable | High | Measured usability gate and roadmap | 7.40 | Family route; individual refinement pending |

### [7.40 40-lag-compensation-and-host-advantage.md](../07-networking/40-lag-compensation-and-host-advantage.md)

Owner / roadmap step / gate families / candidate evidence: Match Authority / Game · 8.13/20/22 · G3/G4/G7/G8 · A/I/F/N. Shared fixture: Current tick adjudication, identical Host-local admission, actual hit/outcome; historical compensation disabled. All source risks OPEN; mapping PARTIAL, actual assertion NOT_RUN or BLOCKED. Optional prediction, extrapolation and lag-compensation changes are not authorized by these negative/conditional fixtures.

| Original ID | Source line | Original risk | Source severity | Source mitigation | Source gate | Candidate individual /A01 (Critical only) |
| --- | ---: | --- | --- | --- | --- | --- |
| NET-LAGR01 | 198 | Live Full Game rewind used for late action | Critical | Prohibit ordinary restore; one current commit | 7.51 | Late legal action targets past tick; no live Full restore, only current eligible step. |
| NET-LAGR02 | 199 | Guest supplied tick or RTT authorizes past action | Critical | Authority actual boundary only | 7.49 | Supply guest time/RTT/targetTick; no historical authority privilege. |
| NET-LAGR03 | 200 | RTT/2 treated as exact one-way delay | Critical | Advisory metrics only | 7.47 | Asymmetric route fixture; RTT/2 heuristic only, not exact one-way. |
| NET-LAGR04 | 201 | Host bypasses shared admission | Critical | Shared Match path and genuine context | 7.48 | Host-local illegal action; same encoded admission and semantic validation. |
| NET-LAGR05 | 202 | Same-tick scheduler violates causal FIFO | Critical | Alternate eligible heads, preserve barriers | 7.51 | Competing same-seat intents; causal FIFO, no overtaking. |
| NET-LAGR06 | 203 | Host priority hidden in budget handling | Critical | Measure per-seat opportunities and reserve | 7.47 | Fill Host-local and Guest budgets; no unapproved Host priority. |
| NET-LAGR07 | 204 | Visual ray used as authoritative hit | Critical | Game-owned current query | 7.51 | Visual ray hits stale target; actual Game current hit rules decide. |
| NET-LAGR08 | 205 | Instant hit and projectile both apply damage | Critical | One approved policy per effect | 7.51 | One attack with contact and instant hit observations; one actual damage per rule. |
| NET-LAGR09 | 206 | Projectile spawned or advanced retroactively | Critical | Actual P6 spawn and forward motion | 11 | Late projectile request; no retroactive spawn/advance. |
| NET-LAGR10 | 207 | Historical resource/ownership permits current mutation | Critical | Current rules and resource validation | 7.51 | Historical possession/budget differs current; current validation required. |
| NET-LAGR11 | 208 | Current hit result replaced after commit | Critical | No correction of committed outcomes | 7.51 | Commit actual hit then get late input; committed result unchanged. |
| NET-LAGR12 | 209 | Opaque history treated as exact per-tick scene | Critical | Separate verified spatial evidence | 11 | Opaque history lacks per-tick scene; no exact historic scene claim. |
| NET-LAGR13 | 210 | Historical geometry omits moving blocker | Critical | Exact closure or deny query | 11 | Historical query proposal misses moving blocker; no eligibility until independently proven; feature off. |
| NET-LAGR14 | 211 | Historical query crosses split/merge or teleport | Critical | Require compatible continuity | 11 | Split/teleport between history samples; no unsupported cross-discontinuity query. |
| NET-LAGR15 | 212 | Old actor/target identity reused after respawn | Critical | Generation and semantic validity gate | 7.51 | Respawn reuses visible actor shape; old semantic identity/context cannot authorize target. |
| NET-LAGR16 | 213 | Hidden information inferred through history query | Critical | No peer history API; scoped denial | 7.45 | Query hidden historical object; no existence disclosure. |
| NET-LAGR17 | 214 | Optional historical query mutates live world | Critical | Read-only isolated analysis | 7.51 | Optional historical read experiment (not MVP); live world unchanged, no native restore. |
| NET-LAGR18 | 215 | Choose better of current and historical hit | Critical | Single policy before execution | 7.51 | Current and historic hit disagree; no best-of-two selection. |
| NET-LAGR19 | 216 | Artificial delay extends lease or changes safety | Critical | No adaptive input safety changes | 7.43 | Artificial delay proposed; not enabled, no lease/deadline extension. |
| NET-LAGR20 | 217 | Historical query monopolizes mandatory work | Critical | Independent bounded optional budget | 7.47 | Optional historical query at work cap; mandatory service unaffected or disabled. |
| NET-LAGR21 | 218 | Host manipulation mistaken for solved fairness | Critical | Explicit honest-host trust limit | 7.45 | Modified Host may manipulate state; no fairness certification from latency. |
| NET-LAGR22 | 219 | Unauthorized old scope displayed as target | Critical | Current scope wins; invalidate | 7.51 | Revoke scope then inspect historical visual target; not displayed/authorized. |
| NET-LAGR23 | 220 | Interpolation hides real reaction delay | High | Separate confirmed effect and display age | 7.47 | Family route; individual refinement pending |
| NET-LAGR24 | 221 | Uncalibrated clocks produce false role comparison | High | Same-clock metrics or calibrated fixture | 7.47 | Family route; individual refinement pending |
| NET-LAGR25 | 222 | Timeout samples excluded from success analysis | High | Report censored/unknown and denominator | 7.51 | Family route; individual refinement pending |
| NET-LAGR26 | 223 | Role comparison confounded by hardware | High | Paired role swap and controlled workload | 7.47 | Family route; individual refinement pending |
| NET-LAGR27 | 224 | Optional history memory exceeds logical budget | High | Measure actual JS/native allocation | 7.47 | Family route; individual refinement pending |
| NET-LAGR28 | 225 | Honest Host advantage unacceptable for PvP MVP | High | Usability review and roadmap gate | 7.52 | Family route; individual refinement pending |
| NET-LAGR29 | 226 | Candidate thresholds advertised as tested SLA | High | Label provisional; qualify before release | 7.52 | Family route; individual refinement pending |

### [7.41 41-connection-failure-architecture.md](../07-networking/41-connection-failure-architecture.md)

Owner / roadmap step / gate families / candidate evidence: Core Transport / Match Authority · 8.14/20/22/27 · G1/G4/G7/G8 · I/F/E/N/B. Shared fixture: Actual route observation, local deadlines, committed step, one-way failure and safety lease; SDK release separate. All source risks OPEN; mapping PARTIAL, actual assertion NOT_RUN or BLOCKED. Optional prediction, extrapolation and lag-compensation changes are not authorized by these negative/conditional fixtures.

| Original ID | Source line | Original risk | Source severity | Source mitigation | Source gate | Candidate individual /A01 (Critical only) |
| --- | ---: | --- | --- | --- | --- | --- |
| NET-FAILR01 | 228 | Signaling failure closes healthy established route | Critical | Separate discovery and data path | 7.51 | Lose discovery relay with actual healthy established route; no immediate run closure solely from relay. |
| NET-FAILR02 | 229 | Mixed native axes mask disconnected/terminal evidence | Critical | Conservative precedence and actual adapter observation | 7.47 | Contradictory native axes including terminal evidence; explicit fault/unknown continuity. |
| NET-FAILR03 | 230 | Native connected treated as admitted active Game | Critical | Separate Core and Match readiness | 7.48 | Native connected without app activation; no active gameplay. |
| NET-FAILR04 | 231 | Duplicate/stale frame renews liveness | Critical | Exact current semantic progress only | 7.51 | Duplicate/stale validated frame near deadline; no liveness renewal. |
| NET-FAILR05 | 232 | Local send completion proves remote receipt | Critical | Separate evidence and unknown outcome | 7.51 | Resolve local SDK send with peer unavailable; no remote receipt. |
| NET-FAILR06 | 233 | One-way failure hidden by inbound progress | Critical | Independent outbound mandatory gate | 7.47 | One-way failure while inbound messages arrive; required bidirectional current progress independently checked. |
| NET-FAILR07 | 234 | Silence deadline reset by progress on retired binding | Critical | Generation and absolute owner deadline | 7.42 | Retired binding reports progress; current silence deadline unchanged. |
| NET-FAILR08 | 235 | Late callback resurrects terminal endpoint | Critical | Terminal dominance and generation fence | 7.51 | Late callback on terminal EndpointRef; cannot reactivate. |
| NET-FAILR09 | 236 | Sequence gap treated as state-only resync | Critical | Fence protocol; explicit rebind only | 7.42 | Exact-next wire gap; route fault, no705 repair. |
| NET-FAILR10 | 237 | Accepted unknown send replayed | Critical | Preserve sequence and receipt ledger | 7.51 | Accepted uncertain send after failure; no replay/sequence skip. |
| NET-FAILR11 | 238 | Mandatory traffic dropped during pressure | Critical | Deadline escalation, no silent drop | 7.46 | Saturate queue; mandatory traffic preserved or explicit route fault. |
| NET-FAILR12 | 239 | Heartbeat renews gameplay Input Lease | Critical | Only eligible current input sample | 7.51 | Heartbeat without qualifying held sample; lease unchanged. |
| NET-FAILR13 | 240 | Watchdog waits seconds despite expired active input | Critical | Independent before-tick250ms lease gate | 7.51 | Lease expires before connection watchdog; safety gates prevent unsafe step. |
| NET-FAILR14 | 241 | Pending nonneutral admission ignored | Critical | Account accepted pending FIFO | 7.43 | Pending accepted nonneutral action without actual execution; included in safety proof. |
| NET-FAILR15 | 242 | Queued release claimed as neutral | Critical | Require actual proof; fail closed | 7.43 | Queued release before actual P11; not neutral proof. |
| NET-FAILR16 | 243 | Hidden release tick violates Game invariants | Critical | No unsafe or cleanup-only step | 7.43 | Pause then attempt hidden release tick; prohibited. |
| NET-FAILR17 | 244 | Physical recovery resumes input automatically | Critical | Explicit scope and safety gate | 7.42 | Transport restored but readiness/safety pending; input stays fenced. |
| NET-FAILR18 | 245 | Old input replayed on reconnect | Critical | Fresh context and press; retire speculative work | 7.42 | Cached held input after reconnect; fresh press required. |
| NET-FAILR19 | 246 | Historical outcomes lost on interruption | Critical | Preserve bounded actual evidence | 7.42 | Lose result delivery after actual commit; scoped ledger fact preserved, unknown if unavailable. |
| NET-FAILR20 | 247 | Remote pause inferred from local detection | Critical | Independent local observations | 7.43 | Player observes local failure; cannot assert remote pause. |
| NET-FAILR21 | 248 | Startup partial activation treated as running | Critical | Preserve7.18 barriers | 7.51 | Lose one startup activation observation; no actual runner start. |
| NET-FAILR22 | 249 | Timer extends parent recovery or resync | Critical | Earliest absolute deadline | 7.42 | Child progress exceeds parent deadline; parent expiry still applies. |
| NET-FAILR23 | 250 | Suspension wake executes unsafe catch-up | Critical | Check safety before dispatch/step | 7.44 | Wake after suspension; deadline/continuity checks precede work, no catchup. |
| NET-FAILR24 | 251 | Cleanup timeout claimed actual release | Critical | Quarantine and actual custody | 7.44 | Close wait timeout; actual unresolved custody remains. |
| NET-FAILR25 | 252 | Diagnostic leak of hidden IDs or credentials | Critical | Closed sanitized categories | 7.45 | Inject synthetic secret/hidden ID in native failure; sanitized bounded diagnostics. |
| NET-FAILR26 | 253 | Application silence mistaken for physical packet loss | High | Observed age, unknown cause | 7.46 | Family route; individual refinement pending |
| NET-FAILR27 | 254 | Probe backlog causes excessive false interruption | High | Measure HOL/CPU; qualify thresholds | 7.47 | Family route; individual refinement pending |
| NET-FAILR28 | 255 | Liveness opportunities starve mandatory traffic | High | Shared scheduler and caps | 7.47 | Family route; individual refinement pending |
| NET-FAILR29 | 256 | Metrics unknown interpreted as healthy | High | Explicit acquiring/unknown quality | 7.46 | Family route; individual refinement pending |
| NET-FAILR30 | 257 | Recovery state shown despite no active attempt | High | Truthful status mapping | 7.50 | Family route; individual refinement pending |

### [7.42 42-reconnection-and-session-recovery.md](../07-networking/42-reconnection-and-session-recovery.md)

Owner / roadmap step / gate families / candidate evidence: Match Recovery · 8.13/14/20/22 · G1/G3/G4/G7/G8 · U/P/I/F/E/N. Shared fixture: Same surviving authority, exact Q transaction, current credential, refresh/readiness/activation and actual accepted FIFO. All source risks OPEN; mapping PARTIAL, actual assertion NOT_RUN or BLOCKED. Optional prediction, extrapolation and lag-compensation changes are not authorized by these negative/conditional fixtures.

| Original ID | Source line | Original risk | Source severity | Source mitigation | Source gate | Candidate individual /A01 (Critical only) |
| --- | ---: | --- | --- | --- | --- | --- |
| NET-RECOR01 | 244 | Invite or claimed identity permits recovery takeover | Critical | Verify original credential and current secret | 7.45 | Old invite or claimed UserId without current proof and verified context; deny takeover. |
| NET-RECOR02 | 245 | Guest accepts replacement authority | Critical | Verify original creator and run | 7.45 | Replacement authority claims old run; reject, original surviving authority only. |
| NET-RECOR03 | 246 | Reload recovery assumed without live credentials | Critical | Memory-only explicit eligibility | 7.44 | Reload guest without memory proof or Host lost; no recovery promise. |
| NET-RECOR04 | 247 | Terminal Full Game recovered as alive | Critical | Require coherent surviving authority | 7.43 | Original Full terminal/faulted; no restoration as live. |
| NET-RECOR05 | 248 | Same endpoint resets sequence after gap | Critical | Keep counters or authorized new endpoint | 7.51 | Same endpoint with accepted sequence hole; no reset, retire/fail. |
| NET-RECOR06 | 249 | Security fault bypassed via rebind | Critical | Explicit recoverable classification | 7.45 | Fatal security fault followed by rebind request; no recovery bypass. |
| NET-RECOR07 | 250 | Concurrent recovery candidates claim seat | Critical | Single owner reservation | 7.51 | Competing recovery candidates; one bounded reservation, no duplicate seat. |
| NET-RECOR08 | 251 | Pending next proof authenticates before commit | Critical | One active proof invariant | 7.45 | Prepared new proof before commit; unusable. |
| NET-RECOR09 | 252 | Old proof remains usable after commit | Critical | Atomic retire/activate | 7.45 | Commit rotates proof; old no longer accepted, one active proof. |
| NET-RECOR10 | 253 | Duplicate Accept increments generation twice | Critical | Exact immutable receipt | 7.51 | Repeat exact1005 Accept; one generation/proof rotation and same receipt. |
| NET-RECOR11 | 254 | Lost commit causes rollback of credential | Critical | Exact status or fail closed | 7.51 | Lose1006 commit; exact same txn status only, no rollback or blind old proof. |
| NET-RECOR12 | 255 | Proof leaks through status/log/storage | Critical | Restricted encrypted channel and redaction | 7.45 | Inspect Q status/log/storage with synthetic credentials; no proof disclosure. |
| NET-RECOR13 | 256 | R traffic admitted before ResumeObserved | Critical | Separate Q and R gate | 7.49 | After commit before1007 Observed; ordinary R traffic blocked. |
| NET-RECOR14 | 257 | Old binding dispatch after rebind | Critical | Generation and owner fence | 7.51 | Queue old validated frame then rebind; dispatch recheck rejects. |
| NET-RECOR15 | 258 | Old Full or Delta anchor applied | Critical | Fresh scoped full and reset lineage | 7.51 | Apply old Full/Delta anchor after refresh; no stale apply. |
| NET-RECOR16 | 259 | Recovery exposes Full Game checkpoint | Critical | Participant-only projection | 7.45 | Inspect recovery state; scoped participant data only, no Full checkpoint. |
| NET-RECOR17 | 260 | Full apply treated as consumer readiness | Critical | Separate 704 and1008 | 7.51 | 704 appliedAndRetained without actual consumer readiness; no recovery readiness. |
| NET-RECOR18 | 261 | Same state reapplied after consumer fault | Critical | Actual apply evidence retained | 7.51 | Actual swap then consumer fault; no repeated apply, explicit failure. |
| NET-RECOR19 | 262 | Command high-water reset on reconnect | Critical | Preserve Run+participant ledger | 7.51 | Rebind new wire counters; semantic high-water persists. |
| NET-RECOR20 | 263 | Unknown command automatically replayed | Critical | Status-only exact retained refs | 7.51 | Unknown accepted operation; no automatic replay, exact status only when active. |
| NET-RECOR21 | 264 | Ordinal gap treated as successful outcome | Critical | Separate nonexecuting high-water evidence | 7.49 | Ordinal gap; not a successful outcome, bounded reconciliation or fail. |
| NET-RECOR22 | 265 | Accepted pending activation ignored | Critical | Actual FIFO safety proof | 7.43 | Pending nonneutral accepted FIFO; recovery requires actual absence of conflict. |
| NET-RECOR23 | 266 | Recovery executes hidden neutralization tick | Critical | Fail closed without safe domain proof | 7.43 | Stopped runner asked to step for release; no hidden tick, safe end if impossible. |
| NET-RECOR24 | 267 | Old lease/cached press reactivated | Critical | Fresh neutral lease and fresh input | 7.51 | Old lease/pressed key after new generation; no revive, fresh valid lease and press. |
| NET-RECOR25 | 268 | Partial activation resumes runner | Critical | Both prepared and observed barriers | 7.51 | 1009 arm and only one activationObserved; no runner resume. |
| NET-RECOR26 | 269 | Late arm or old grant activates wrong incident | Critical | Exact txn/state/binding context | 7.49 | Late old incident arm/grant; context/deadline reject. |
| NET-RECOR27 | 270 | Progress extends total deadline | Critical | Fixed parent and clipped child deadlines | 7.51 | Progress/retry near total180s; absolute incident deadline not extended. |
| NET-RECOR28 | 271 | Retired resources leak into new owner | Critical | Quarantine and generation cleanup | 7.44 | Old retired resource unresolved; charge/custody retained, no unsafe new group. |
| NET-RECOR29 | 272 | Recovery budget too long for users | High | Measure and tune with explicit UX gate | 7.47 | Family route; individual refinement pending |
| NET-RECOR30 | 273 | Recovery full transfer exceeds remaining budget | High | Preflight feasible size/rate and fail explicitly | 7.47 | Family route; individual refinement pending |
| NET-RECOR31 | 274 | Proof loss conservative close harms usability | High | Evaluate exact transaction recovery evidence | 7.52 | Family route; individual refinement pending |
| NET-RECOR32 | 275 | User sees active before actual recovery | High | Truthful phase and grant status | 7.50 | Family route; individual refinement pending |

### [7.43 43-match-interruption-and-host-failure.md](../07-networking/43-match-interruption-and-host-failure.md)

Owner / roadmap step / gate families / candidate evidence: Match Authority / Game · 8.13/20/22/27 · G3/G4/G7/G8 · I/F/E/N. Shared fixture: Interrupt at safe synchronous boundary, actual domain proof, terminal receipt and cleanup, no migration or hidden tick. All source risks OPEN; mapping PARTIAL, actual assertion NOT_RUN or BLOCKED. Optional prediction, extrapolation and lag-compensation changes are not authorized by these negative/conditional fixtures.

| Original ID | Source line | Original risk | Source severity | Source mitigation | Source gate | Candidate individual /A01 (Critical only) |
| --- | ---: | --- | --- | --- | --- | --- |
| NET-STOPR01 | 230 | Continue shared ticks after observed interruption | Critical | Latch stop and check before each step | 7.51 | Observe active interruption before next pump; no further ordinary shared tick. |
| NET-STOPR02 | 231 | Interrupt synchronous protected Game phase | Critical | Stop at safe boundary only | 7.51 | Interrupt while synchronous protected Game call executing; no reentry or midphase mutation; stop at next coherent boundary. |
| NET-STOPR03 | 232 | Commit already completed tick again | Critical | Preserve actual P11 evidence | 7.51 | Fail delivery after actual P11; no repeat commit. |
| NET-STOPR04 | 233 | Uncommitted partial mutation claimed coherent | Critical | Fault and block normal reads | 7.51 | Unexpected precommit partial mutation; faulted state not coherent. |
| NET-STOPR05 | 234 | Game imports network disconnect responsibility | Critical | Match-owned stop and lifecycle | 7.48 | Seed Game network disconnect API/type; actual dependency checker rejects. |
| NET-STOPR06 | 235 | Host-local bypass continues gameplay | Critical | Fence both player paths | 7.51 | Host-local route remains available during shared stop; ordinary input and runner fenced too. |
| NET-STOPR07 | 236 | Local menu implicitly globally pauses | Critical | Separate explicit safety/lifecycle evidence | 7.44 | Open local menu while otherwise active; no implicit global pause. |
| NET-STOPR08 | 237 | Logical time advances during interruption | Critical | No step or wall-time catch-up | 7.51 | Stop runner for external recovery; committed logical tick frozen. |
| NET-STOPR09 | 238 | Game timer expires using recovery wall clock | Critical | Independent clock owners | 7.51 | Wait wall clock during interruption; Game timer not advanced. |
| NET-STOPR10 | 239 | Queued release assumed committed neutral | Critical | Actual safety evidence gate | 7.51 | Release accepted but not actually executed; no neutral proof. |
| NET-STOPR11 | 240 | Pending nonneutral command ignored | Critical | Inspect actual accepted causal effects | 7.51 | Pending nonneutral intent with currently neutral state; conflicting FIFO blocks proof. |
| NET-STOPR12 | 241 | Neutralization forcibly rewrites ECS or FIFO | Critical | No privileged release path | 7.51 | Attempt direct ECS clear/cancel/reorder accepted FIFO; prohibited. |
| NET-STOPR13 | 242 | Hidden cleanup/release tick | Critical | No step solely to discover safety | 7.51 | Attempt cleanup/release step in stopped Game; no hidden tick. |
| NET-STOPR14 | 243 | Recovery waits for impossible transition | Critical | End early on proven impossibility | 7.51 | Prove safety impossible under current FIFO; nonadvancing end rather than wait futile deadline. |
| NET-STOPR15 | 244 | Paused Game temporarily resumed for admission | Critical | No ordinary admission bypass | 7.51 | Paused Game temporarily resumed solely to admit ordinary release; prohibited. |
| NET-STOPR16 | 245 | Lease or cached press revived on resume | Critical | 7.42 fresh grant and barrier | 7.51 | Recovery activation with cached lease/press; new valid neutral lease and fresh press. |
| NET-STOPR17 | 246 | Remote silence treated as proven Host destruction | Critical | Local evidence/unknown outcome | 7.50 | Guest observes silence; no proven Host destruction claim. |
| NET-STOPR18 | 247 | Guest promotes Limited state into Full authority | Critical | No migration or promotion | 7.48 | Guest attempts promote Limited; no Full authority. |
| NET-STOPR19 | 248 | Checkpoint or hidden state exported for failover | Critical | Trusted local maintenance only | 7.45 | Failover request native checkpoint/hidden state; reject. |
| NET-STOPR20 | 249 | Explicit leave fabricates defeat or resource transfer | Critical | Separate lifecycle and semantic result | 7.51 | Explicit leave during run; no fabricated defeat or resource transfer. |
| NET-STOPR21 | 250 | Previously committed result lost on disconnect | Critical | Preserve independent actual evidence | 7.51 | P11 terminal result already committed then route fails; preserve actual outcome. |
| NET-STOPR22 | 251 | Unknown outcome becomes no-result assertion | Critical | Discriminated scoped outcome evidence | 7.49 | Unknown terminal evidence; no assertion of no committed result without coherent proof. |
| NET-STOPR23 | 252 | Duplicate end creates new terminal transition | Critical | Immutable idempotent receipt | 7.51 | Repeat end receipt; one irreversible terminal transition. |
| NET-STOPR24 | 253 | End waits indefinitely for remote ACK | Critical | Bounded best-effort notification | 7.51 | Peer absent during terminal notification; bounded drain, no indefinite wait. |
| NET-STOPR25 | 254 | Faulted Game queried as coherent at termination | Critical | Safe status and independent facts only | 7.51 | Faulted Game at cleanup; safe status/disposal only, no coherent live query. |
| NET-STOPR26 | 255 | Old callbacks reactivate ended run | Critical | Generation fence and disposal | 7.44 | Late activation callback after terminal; cannot resurrect. |
| NET-STOPR27 | 256 | Cleanup timeout treated as release | Critical | Actual custody and quarantine | 7.44 | Cleanup timeout; actual resource charge retained or explicitly unresolved. |
| NET-STOPR28 | 257 | Recovery deadline creates excessive user wait | High | Early end / explicit leave / UX measurement | 7.47 | Family route; individual refinement pending |
| NET-STOPR29 | 258 | Terminal UI retains live resources | High | Owned bounded summary only | 7.50 | Family route; individual refinement pending |
| NET-STOPR30 | 259 | Interruption mistaken for intentional defeat | High | Explicit status and safe reason | 7.50 | Family route; individual refinement pending |
| NET-STOPR31 | 260 | Terminal notification blocked by HOL | High | Measure and bound offer/drain | 7.47 | Family route; individual refinement pending |
| NET-STOPR32 | 261 | Repeated benign interruptions harm playability | High | Incident quotas and real-network qualification | 7.47 | Family route; individual refinement pending |

### [7.44 44-browser-lifecycle-and-network-cleanup.md](../07-networking/44-browser-lifecycle-and-network-cleanup.md)

Owner / roadmap step / gate families / candidate evidence: Core Platform / Match · 8.14/17/20/22/27 · G1/G4/G6/G8 · A/I/F/E/N/B. Shared fixture: Actual supported browser lifecycle and delayed native acquisition, pagehide, suspension, custody and app/session isolation. All source risks OPEN; mapping PARTIAL, actual assertion NOT_RUN or BLOCKED. Optional prediction, extrapolation and lag-compensation changes are not authorized by these negative/conditional fixtures.

| Original ID | Source line | Original risk | Source severity | Source mitigation | Source gate | Candidate individual /A01 (Critical only) |
| --- | ---: | --- | --- | --- | --- | --- |
| NET-BROWR01 | 221 | Game imports browser lifecycle or network state | Critical | Neutral Core observations and Match policy | 7.48 | Seed browser lifecycle/network imports in Game; actual graph rejects. |
| NET-BROWR02 | 222 | Hidden Host continues shared simulation | Critical | Foreground-only stop gate | 7.51 | Hide Host during active run; stop ordinary shared runner, no background continuation. |
| NET-BROWR03 | 223 | Blur or menu automatically globally pauses | Critical | Independent actual safety/readiness gate | 7.51 | Blur/menu without observed required interruption; local input fence only, not automatic global pause. |
| NET-BROWR04 | 224 | Guest local suspension asserted as authority pause | Critical | Independent observed status | 7.50 | Suspend Guest locally; no assertion remote authority paused. |
| NET-BROWR05 | 225 | Held keys replay after visibility return | Critical | Clear state, fresh press and lease | 7.51 | Return visibility with pressed key cached; fresh valid press required. |
| NET-BROWR06 | 226 | Neutralization send treated as actual release | Critical | 7.29 coherent safety proof | 7.51 | Send release then interrupt before actual P11; not actual neutralization. |
| NET-BROWR07 | 227 | Freeze event assumed always available | Critical | Optional observation and wake checks | 7.51 | Suspend without freeze event; wake continuity check handles missing notification. |
| NET-BROWR08 | 228 | Pagehide persisted resumes retired Run | Critical | Terminal fence and shell-only restore | 7.51 | pagehide persisted then pageshow; retired Run not resumed, shell only. |
| NET-BROWR09 | 229 | Reload restores secret or Full Game from storage | Critical | Memory-only recovery scope | 7.45 | Reload with persisted invite/proof/checkpoint fixture; no stored secret or cross-page recovery. |
| NET-BROWR10 | 230 | Unload delivery required for remote safety | Critical | Independent lease/liveness gates | 7.51 | Drop all unload notification; remote safety independent of guaranteed delivery. |
| NET-BROWR11 | 231 | Wall clock advances Game or extends deadline | Critical | Monotonic owner and conservative expiry | 7.51 | Jump wall clock; no Game tick or deadline extension. |
| NET-BROWR12 | 232 | Suspension catch-up executes unsafe ticks | Critical | 100ms gate and explicit recovery | 7.51 | Wake after elapsed debt limit; no catchup, safe interruption. |
| NET-BROWR13 | 233 | Queued stale input processed before wake checks | Critical | Deadline and generation first | 7.51 | Wake with queued stale input; expiry and current context check before work. |
| NET-BROWR14 | 234 | Late callback mutates new owner | Critical | Generation recheck and fence | 7.51 | Late old-owner callback after replacement; no current mutation. |
| NET-BROWR15 | 235 | Late Room acquisition lost before ready | Critical | Register ownership synchronously | 7.51 | Cancel Room acquisition before ready; original owner owns actual late handle and leave once. |
| NET-BROWR16 | 236 | Timeout frees unresolved send custody | Critical | Retain charge until actual release | 7.46 | Timeout SDK send unresolved; actual custody retained. |
| NET-BROWR17 | 237 | Abort assumed to undo committed effect | Critical | Separate cancellation and actual evidence | 7.51 | Abort after actual commit; not rollback. |
| NET-BROWR18 | 238 | Double disposal of shared resource | Critical | Single owner and idempotent cleanup | 7.51 | Dispose two leases referencing shared resource; actual last owner releases once. |
| NET-BROWR19 | 239 | Provider removed before dependent cleanup | Critical | Dependency-aware order | 7.48 | Tear down dependent session before app provider; no early shared provider release. |
| NET-BROWR20 | 240 | Private SDK PC mutation during cleanup | Critical | Public Room.leave only | 7.51 | Attempt private SDK PC mutation to clean up; prohibited. |
| NET-BROWR21 | 241 | Logical close treated as actual release | Critical | Separate cleanup evidence/quarantine | 7.51 | Logical close without native proof; unresolved actual release status. |
| NET-BROWR22 | 242 | New remote group acquired while retired unresolved | Critical | One retired group gate | 7.46 | Unresolved retired remote group; no new acquisition until qualified release/restart policy. |
| NET-BROWR23 | 243 | Late cleanup republishes retired endpoint | Critical | Original custody only | 7.51 | Old cleanup completion; never publishes endpoint to current owner. |
| NET-BROWR24 | 244 | Terminal result lost due unload/cleanup failure | Critical | Preserve actual independent result | 7.51 | Commit terminal result then fail unload/delivery; actual result not relabeled. |
| NET-BROWR25 | 245 | Faulted Game read during cleanup as coherent | Critical | Safe status and independent facts only | 7.51 | Faulted Game teardown; no coherent live state claim. |
| NET-BROWR26 | 246 | Secret or raw browser/network identity logged | Critical | Bounded redacted diagnostics | 7.45 | Inject synthetic raw browser/network identity/secret; sanitized fixed diagnostics. |
| NET-BROWR27 | 247 | Optional lifecycle listener breaks browser compatibility | High | Cross-browser capability tests | 7.51 | Family route; individual refinement pending |
| NET-BROWR28 | 248 | Monotonic/wall discrepancy false interruption | High | Advisory only; measure | 7.47 | Family route; individual refinement pending |
| NET-BROWR29 | 249 | Frozen retained group consumes resources or blocks BFCache | High | Bounded owner and actual browser qualification | 7.47 | Family route; individual refinement pending |
| NET-BROWR30 | 250 | Listener/timer leaks across repeated sessions | High | Owner ledger and soak test | 7.51 | Family route; individual refinement pending |
| NET-BROWR31 | 251 | Actual heap/native allocation differs from logical count | High | Measure trend and custody | 7.47 | Family route; individual refinement pending |
| NET-BROWR32 | 252 | Cleanup pending UX implies recovery already running | High | Explicit state and exit | 7.50 | Family route; individual refinement pending |

### [7.45 45-network-security-and-privacy.md](../07-networking/45-network-security-and-privacy.md)

Owner / roadmap step / gate families / candidate evidence: Match Security / Core / App · 8.13/14/20/27 · G1/G2/G3/G4/G6/G8 · A/U/P/I/F/E/N. Shared fixture: Bounded synthetic hostile fixtures and pinned public adapter, actual route/profile approval; no secret, hidden state or unsafe code. All source risks OPEN; mapping PARTIAL, actual assertion NOT_RUN or BLOCKED. Optional prediction, extrapolation and lag-compensation changes are not authorized by these negative/conditional fixtures.

| Original ID | Source line | Source severity | Original risk | Source mitigation | Source gate | Candidate individual /A01 (Critical only) |
| --- | ---: | --- | --- | --- | --- | --- |
| NET-SECR01 | 200 | Critical | DTLS treated as gameplay authorization | Independent admission and domain gates | 7.51 | DTLS-authenticated peer sends illegal action; independent application admission and Game validation deny. |
| NET-SECR02 | 201 | Critical | Unverified SDK origin becomes admitted seat | Observed credential and actual context | 7.51 | Spoof expected creator/sender in payload; actual verified endpoint and binding required. |
| NET-SECR03 | 202 | Critical | SDK crypto/source assumption wrong for shipped artifact | Pin and audit artifact/transcript | 7.47 | Review pinned credential binding and negative fingerprint fixture; unsupported assurance remains unknown. |
| NET-SECR04 | 203 | Critical | Signaling replay or metadata treated as authenticated admission | Verified endpoint and challenge | 7.51 | Guess valid room identifier without secret/admission; no authorization. |
| NET-SECR05 | 204 | Critical | Invitation supplies arbitrary service endpoint | Fixed approved profile allowlist | 7.49 | Weak/reused invite and invalid grammar fixture; reject, independent random generation. |
| NET-SECR06 | 205 | Critical | Invite secret leaked through URL/log/store | Memory-only owner and fragment consumption | 7.51 | Synthetic invite in fragment then explicit join; no query/router/log/persistence leakage. |
| NET-SECR07 | 206 | Critical | Leaked invite alone grants player seat | Explicit admission and identity | 7.51 | Revoke consumed invite after disclosure; no claim SDK key changed, fresh group needed for compromise. |
| NET-SECR08 | 207 | Critical | Resume proof sent outside restricted channel | Exact Q context and redaction | 7.51 | Same-user duplicate candidate; no second seat or user-wide admitted ban. |
| NET-SECR09 | 208 | Critical | Old and new resume proof both valid | Atomic rotation and bounded receipt | 7.51 | Provisional endpoint sends private roster/state request; no disclosure. |
| NET-SECR10 | 209 | Critical | Claimed participant or role trusted | Actual binding mapping | 7.51 | Resume proof replay outside current verified context; deny. |
| NET-SECR11 | 210 | Critical | Malformed frame allocates unbounded memory | Preflight caps and bounded scanner | 7.46 | Rotate proof and lose receipt; exact txn only, old proof not active. |
| NET-SECR12 | 211 | Critical | Duplicate JSON keys bypass schema | Decoded key preflight | 7.51 | Capture synthetic secret in raw error/status; sanitized bounded outputs. |
| NET-SECR13 | 212 | Critical | Prototype pollution via arbitrary merge | Closed DTO fields and no merge | 7.51 | Malformed/oversized frame before parse; strict bounded preflight and current context. |
| NET-SECR14 | 213 | Critical | Numeric coercion bypasses limits | Canonical finite range checks | 7.51 | Schema-valid wrong direction or unauthorized command; reject independent of type. |
| NET-SECR15 | 214 | Critical | Old binding replay accepted | Exact context/generation/seq | 7.51 | Queue valid work then revoke; dispatch recheck denies. |
| NET-SECR16 | 215 | Critical | Discrete ordinal reset reexecutes effect | Run-scoped high-water | 7.51 | Replay prior run/generation or accepted ordinal; no effect. |
| NET-SECR17 | 216 | Critical | Stale input lease reactivates machine | Exact current lease/revision | 7.51 | Guest claims canonical hit/outcome; Game owner only. |
| NET-SECR18 | 217 | Critical | Client claims authoritative hit/resource state | Game-owned effect validation | 7.51 | Compare unequal scoped payloads; no hidden relation or global metadata. |
| NET-SECR19 | 218 | Critical | Visible entity exposes private field group | Explicit scoped owner projector | 7.51 | Event-time authorized then revoked current; no leak via queued/cached event. |
| NET-SECR20 | 219 | Critical | Hidden relation endpoint/count leaks | Authorized closure or omit | 7.51 | Request hidden ID and observe denial; generic scoped reason, no enumeration claim. |
| NET-SECR21 | 220 | Critical | Forbidden target rejection reveals existence | Generic scoped denial | 7.51 | Untrusted native checkpoint/general transfer; reject purpose and content. |
| NET-SECR22 | 221 | Critical | Scope-revoked cached facts sent | Recheck before offer and use | 7.51 | Staged Blueprint verified but not semantically admitted; no construction, strict one-use policy. |
| NET-SECR23 | 222 | Critical | Full checkpoint disclosed through transfer | Purpose and recipient allowlist | 7.51 | Malicious display text/markup/URL fixture; literal safe rendering, no executable fetch. |
| NET-SECR24 | 223 | Critical | Blueprint content treated as executable code | Portable DTO validation only | 7.51 | Actual deployed CSP and dependency candidate review; unsupported unsafe execution blocked. |
| NET-SECR25 | 224 | Critical | Remote label executes HTML/script | Safe text binding | 7.51 | Unapproved relay/ICE URL or TURN credential in invite/config; no activation. |
| NET-SECR26 | 225 | Critical | Compromised dependency reads secrets | Provenance and deployment audit | 15 | Inspect production artifact and diagnostic export for synthetic private data; absent. |
| NET-SECR27 | 226 | Critical | CSP assumed to prevent all WebRTC traffic | Separate actual ICE/provider audit | 7.47 | Require pre-create/join disclosure and explicit intent; no anonymity promise or hidden service. |
| NET-SECR28 | 227 | Critical | Modified Host advertised as trustworthy referee | Explicit no competitive integrity claim | 7.52 | Modified Host claims fair result; no trusted anti-cheat/ranking assurance. |
| NET-SECR29 | 228 | Critical | Security fault bypassed through recovery | Classify fatal faults and fence | 7.51 | Abuse current ordered frame; explicit protocol fault not silent drop or lag ban. |
| NET-SECR30 | 229 | Critical | Private data persisted or logged by network path | Minimized custody and redaction | 7.46 | Fatal security fault then recovery; no bypass. |
| NET-SECR31 | 230 | High | IP metadata exposure surprises users | P2P disclosure before connect | 7.50 | Family route; individual refinement pending |
| NET-SECR32 | 231 | High | Stable IDs or timing reveal hidden patterns | Residual side-channel review | 7.52 | Family route; individual refinement pending |
| NET-SECR33 | 232 | High | Static meta CSP mistaken for frame protection | Header and deployment gate | 15 | Family route; individual refinement pending |
| NET-SECR34 | 233 | High | Provider retention/terms unknown | Review before production enable | 7.47 | Family route; individual refinement pending |
| NET-SECR35 | 234 | High | Macro or collusion falsely labeled detectable | Honest-host limits and no automatic verdict | 7.50 | Family route; individual refinement pending |
| NET-SECR36 | 235 | High | Memory reference release mistaken for secure erase | Document residual custody limits | 7.46 | Family route; individual refinement pending |

Batch inventory: 247 definitions, 202 Critical.
