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
