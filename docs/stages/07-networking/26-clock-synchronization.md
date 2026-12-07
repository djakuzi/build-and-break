# Rivet Paradox — Clock Synchronization

## 7.26 — Clock Synchronization

**Date:** 2026-12-07  
**Status:** application clock estimation design; practical timing accuracy and final schemas open.  
**Baseline:** djakuzi/build-and-break main 43fef5f113861aa83702ce55ab82d3af3bce3453.  
**Plan:** [Networking plan](00-networking-plan.md), [WebRTC](07-webrtc-architecture.md), [Delivery](12-transport-delivery-and-backpressure.md), [Registry](20-message-contracts-and-registry.md), [Sequencing](22-routing-sequencing-and-correlation.md), [Queues](24-protocol-queues-and-transfer-policies.md), [Network Time](25-network-time-architecture.md).

## 1. Evidence and limits

Read RP 7.7/12/20/22/25 and plan at baseline. Preserve single authority, local monotonic clock, independent tick and mapping epochs, no remote deadline authority, application RTT distinct from ICE statistics. [Blind Match flow](https://github.com/djakuzi/blind/blob/a82b73ed1be0b34e2282e6b9719ec0ddbba34796/docs/apps/client/architecture/sections/match-flow.md) at feature/engine-math a82b73ed1be0b34e2282e6b9719ec0ddbba34796 read-only calls for measuring delay and synchronizing time outside Game; does not specify estimator. No Blind code imported.

Public sources reviewed 2026-12-07: [RFC5905 §8](https://datatracker.ietf.org/doc/html/rfc5905#section-8) four-timestamp offset/round-trip delay equations; [MDN performance.now](https://developer.mozilla.org/en-US/docs/Web/API/Performance/now) and [timeOrigin](https://developer.mozilla.org/en-US/docs/Web/API/Performance/timeOrigin) monotonic local timing, precision and sleep limitations; [W3C WebRTC Stats](https://www.w3.org/TR/webrtc-stats/#dom-rtcicecandidatepairstats-currentroundtriptime) ICE STUN RTT in seconds. RP uses only the mathematical exchange pattern, not NTP protocol, server, clock discipline or NTP filter implementation. Filter/uncertainty/limits below are delegated RP design decisions, not standard recommendations. No runtime tests or provider/dependency changes.

## 2. Decision register

| ID | Topic | Direction |
| --- | --- | --- |
| NET-CLK01 | Model | Four timestamp exchange, local-only clocks |
| NET-CLK02 | Clock scope | Explicit continuity segment and route key |
| NET-CLK03 | Sampling boundary | Precisely identify t1–t4 |
| NET-CLK04 | Exchange contracts | Preserve IDs 401/402/403 |
| NET-CLK05 | Probe lifecycle | One outstanding probe per eligible player route |
| NET-CLK06 | Cadence | Bounded startup acquisition and steady sampling |
| NET-CLK07 | Validation | Strict finite samples and actual context |
| NET-CLK08 | RTT | Distinguish elapsed, adjusted and native stats |
| NET-CLK09 | Offset | Signed estimate and conditional asymmetry interval |
| NET-CLK10 | Filter | Small rolling window, low-delay median |
| NET-CLK11 | Uncertainty | Conservative heuristic envelope and explicit assumptions |
| NET-CLK12 | Drift | Observe trend, do not discipline clocks in MVP |
| NET-CLK13 | Discontinuity | Invalidate rather than jump time or reuse stale fit |
| NET-CLK14 | Tick mapping | Map only advisory observation, not future committed fact |
| NET-CLK15 | Authority admission | Never trust player clock for eligibility |
| NET-CLK16 | Local parity | Same protocol with verified shared origin optimization |
| NET-CLK17 | Quality contract | Explicit unavailable/acquiring/usable/degraded with age |
| NET-CLK18 | Bounds and privacy | Fixed state and safe observations |
| NET-CLK19 | Verification | Arithmetic fixtures and measurement gates |

## 3. Decisions

### 7.26.1. Model (NET-CLK01)

**Принято:** Choose NTP-inspired four timestamp application probes instead of comparing Date.now, SDK ping alone or synchronizing system clocks. No NTP server/service, no clock adjustment, no new dependency. Estimate authority monotonic value relative to player; Game/Engine receive neither timestamps nor RTT/offset. Authority remains sole tick owner. Reference RFC5905 formulas only; RP is not an NTP implementation.

### 7.26.2. Clock scope (NET-CLK02)

**Принято:** Player estimator scoped to current SessionId/RunId/AuthorityId/ConnectionGeneration, local clock continuity generation and authority clockEpoch. Core supplies monotonic performance.now in ms, no cross-device timeOrigin subtraction, no calendar correction. Authority clockEpoch from 7.25 mapping segment; any verified reanchor invalidates old probe/mapping. Local continuity generation private; no raw timeOrigin or device identity transmitted. Rebind/known suspension resets estimate; no authority tick reset.

### 7.26.3. Sampling boundary (NET-CLK03)

**Принято:** t1 player at final eligible dispatch just before encoding/offer; t2 authority at first Match drain of owned probe bytes before decode, captured provisionally and used only after validation; t3 authority final eligible reply dispatch before encode/offer; t4 player first Match drain of reply bytes before decode, used only after validation. All four samples from respective same local origins, ms. t2/t4 are not native arrival timestamps. t1/t3 include encode/handoff cost afterward; t2−t1 and t4−t3 include queue and drain delay. Capture per unit, not fabricated transport timing. If offer rejects before acceptance discard tentative timestamp and resample on next eligible attempt; accepted probe immutable. No new Core semantic coupling.

### 7.26.4. Exchange contracts (NET-CLK04)

**Принято:** 401 TimeProbe current R context, seq, payload probeId canonical random16B, playerSendMs=t1, expectedClockEpoch (current known epoch; if not yet known explicit initial variant). 402 TimeReply same current R context, probeId, echoedPlayerSendMs, authorityReceiveMs=t2, authoritySendMs=t3, clockEpoch. 403 TickMapping per NET-TIME17: completedTick, tickRateHz, authorityMonotonicMs, clockEpoch, mappingRevision, publicationEpoch, pacingStatus. No t4 on wire, no remote offset claim or privileged client time. P→A and A→P exact origin, Control class <=2048B; active-only baseline, recovery/interrupt status refinement 7.42/49. Current mapping first after activation candidate, time sync not a start prerequisite. Refines NET-MSG09/NET-TIME17, no new type IDs.

### 7.26.5. Probe lifecycle (NET-CLK05)

**Принято:** Player creates fresh probe only on eligible active route, reserves pending slot and bounded rate; t1 finalized at first accepted offer, local deadline2s from t1 candidate, no timer before unsent offer beyond ordinary queue deadline. No retransmit same probe, stale/late/duplicate response does not alter estimator; next scheduled sample fresh ID. Authority one pending reply slot per eligible route, echo only verified probe fields, no arbitrary payload. If reply already pending, rate limit/drop newer probe without creating task or authority fault; never drop an accepted sequenced unit silently. Sender settlement uncertain follows NET-SEQ08; lost application reply alone is sample miss, not proof route failure or Game fault. No ACK-of-ACK.

### 7.26.6. Cadence (NET-CLK06)

**Принято:** Candidate first probe after current activation/mapping available, acquire 3 valid samples at most2/s (500ms minimum) for first5s; steady opportunities1Hz, one outstanding, no missed-interval catch-up. Authority receive admission token bucket2/s capacity1 per route plus one pending reply, burst not above one admitted reply at same instant. 403 mapping opportunity1Hz, immediate first/current discontinuity or reanchor observation only if authorized and within Control budget; no extra unbounded queue. Mapping coalescing only before acceptance for independent ordinary observations, mandatory segment/status evidence cannot be silently lost. Charge actual bytes to ordinary bucket, no priority bypass. No clock probe in Solo or preadmission.

### 7.26.7. Validation (NET-CLK07)

**Принято:** Validate exact current route, expected probe ID and echo t1 numeric equality, same continuity segment, nonnegative finite ms <=2^43-1 candidate, t4>=t1, t3>=t2, local duration<=2000ms and authority processing<=250ms candidate for usable offset sample. Remote values not trusted for authorization. Equal local timestamps permitted, no arbitrary cross-origin absolute comparison. Reject negative adjusted RTT rather than clamp to zero; retain separately observed gross local elapsed if valid, mark unusable sample. Invalid/late/unsolicited reply no estimator mutation; schema/protocol fault per registry, sample-quality rejection not necessarily route fault. No task/array allocation from remote timestamps.

### 7.26.8. RTT (NET-CLK08)

**Принято:** Gross application RTT G=t4−t1 from local clock, authority-reported processing P=t3−t2, adjusted D=G−P. D estimates aggregate transit and application scheduling outside reported processing, not native RTT. ICE selected candidate pair currentRoundTripTime is optional STUN-based seconds, normalize separately to ms with source/age; SDK ping separate if available. Never substitute ICE or SDK ping for four-timestamp offset, derive loss rate from probe timeout, or infer one-way network delay as RTT/2. Local route gross delay may be nonzero. Unknown != zero.

### 7.26.9. Offset (NET-CLK09)

**Принято:** theta=((t2−t1)+(t3−t4))/2, authority time estimate=player time+theta. Under stable equal-rate clocks, honest consistent timestamp boundaries and nonnegative forward/reverse elapsed, true theta is in [t3−t4,t2−t1]; half width D/2, midpoint error from asymmetry (forward−reverse)/2. Not a universal bound with drift, timestamp quantization, suspension or dishonest host. Record sample interval, gross/adjusted/processing separately; do not label midpoint exact or assume symmetric link. Numeric calculations use centered differences and finite checks; no integer rounding of ms before estimation.

### 7.26.10. Filter (NET-CLK10)

**Принято:** Keep latest8 valid samples within last10s in current estimator scope. Choose up to3 with smallest adjusted D, tie newer local receive first, offset estimate median theta (even count average). Reference local midpoint=(t1+t4)/2 of newest selected sample for age; retain actual per-sample midpoints and no extrapolation from expired samples. Delay filter reduces queue bias but cannot remove stable path asymmetry. Require >=3 valid samples for usable estimate; before then acquiring, no fake zero. Diagnostics separately keep latest gross RTT and EWMA gross RTT alpha1/8, variation EWMA abs successive gross RTT difference alpha1/4; invalid/late observations counted separately, reset EWMAs on continuity loss. These are application RTT variability, not RFC3550 packet jitter or measured loss.

### 7.26.11. Uncertainty (NET-CLK11)

**Принято:** For selected low-delay samples build enclosing interval [min(t3−t4), max(t2−t1)], expand each side by candidate2ms timestamp allowance plus age-dependent drift allowance 0.001×max sample age in ms (1000ppm engineering allowance, not measured physical bound). Define uncertainty=max(theta−lower,upper−theta); record estimate age and sample count. Usable candidate uncertainty<=100ms and latest valid sample age<=3s, selected samples all<=10s; otherwise degraded. Assumptions honest stable clocks and sampling resolution, actual browser quantization/drift may exceed allowance; no statistical confidence claim or security bound. Never tighten by intersecting incompatible samples or discard high RTT from link-health metrics. Actual precision quality tested 7.47/51.

### 7.26.12. Drift (NET-CLK12)

**Принято:** Baseline offset-only rolling refresh, no affine frequency correction or Kalman filter, no tick rate adjustment. Optional diagnostic trend in ppm=(thetaNew−thetaOld)/(localMidpointNew−localMidpointOld)×1e6 for two valid low-delay observations at least5s apart, same continuity segment, finite result; path asymmetry changes may masquerade as drift. Trend >1000ppm magnitude candidate degrades estimate and reacquires rather than applying correction; no clamp pretending good estimate. Do not treat observed trend as actual oscillator measurement or improve uncertainty by assuming it. Evaluate affine fit only with long stable measured traces and explicit supersession.

### 7.26.13. Discontinuity (NET-CLK13)

**Принято:** On route replacement, authority clockEpoch change, local visibility/suspension or invalid monotonic continuity, clear pending and samples, reset quality/metrics, invalidate render mapping. Same-context technical interruption also invalidates estimator; no wire seq reset. Large offset shift beyond candidate max(50ms, sum of old/new sample uncertainty) on two successive valid low-delay observations (D<=window minD+20ms) triggers reacquisition; first suspicious observation marks degraded, not smooth through possible discontinuity. Drop old scope; no automatic authority pause solely because client estimate poor, owner interruption policy 7.43/44. If epoch unknown, wait authorized mapping, not infer from remote timestamp.

### 7.26.14. Tick mapping (NET-CLK14)

**Принято:** 403 exact current completedTick observed with authority monotonic sample, not necessarily commit timestamp; validate rate equals immutable config, mappingRevision monotonic, clockEpoch/publicationEpoch current or authorized transition. In same epoch running segment, estimate authority now using theta; advisory continuous tick position=k+(estimatedAuthorityNow−sampleMs)×rate/1000, only when estimate usable, mapping age<=2s local receive age candidate and projected interval within bounded render/input policy. Mapping may overestimate actual progression due to debt; uncertainty in clock converted to ticks does not bound Game progression. Do not apply synthetic state, advance Game, infer completed tick or extrapolate interrupted segment. At unknown/degraded use last applied coherent state and safe nonpredictive input timing. Exact render extrapolation7.38, command timing7.28.

### 7.26.15. Authority admission (NET-CLK15)

**Принято:** Only actual current authority completedTick, owner receipt/dispatch time and rule limits schedule commands. Client timingHint advisory; no accepted tick based only on offset, no user-selectable time advantage, no remote timestamp deadline extension, no correction of physics/mode timer from RTT. Authority does not need reverse clock estimate or trust player-reported RTT in MVP. If later fairness adaptation uses measurements, verify authority-observed evidence and bound influence7.40. Unknown sync alone does not prevent valid ordinary commands or start; no default zero estimate.

### 7.26.16. Local parity (NET-CLK16)

**Принято:** Host Player uses same encoded TimeProbe/Reply and TickMapping route if sampling enabled, shares budgets and validation. If both clock ports demonstrably use identical live execution-context origin and continuity, offset=0 by composition evidence (not guessed from local transport); local scheduling delay still measured with same application probes and never set RTT=0. If origin not proven use same estimator. No fake native ICE metric for local route. No loopback/clock sync in Solo.

### 7.26.17. Quality contract (NET-CLK17)

**Принято:** Match time owner exposes immutable quality read model, scope, sample count, latest gross/adjusted RTT when valid, offset/uncertainty only when qualified, age, driftTrend optional and mapping revision. On loss of usable estimate retain last values marked historical for diagnostics, never use as active offset; missing not zero. Degraded does not automatically disconnect, change tick rate, force lag compensation or declare failure; 7.37 adapts only external pacing. Local receipt time and deadline from same origin; 7.44 suspension policy. No UI authority claim from ping bars.

### 7.26.18. Bounds and privacy (NET-CLK18)

**Принято:** At most one pending probe and one reply per actual route, eight valid samples, fixed EWMA and trend fields; no arbitrary peer-key maps or raw timestamp history beyond window. Control caps2048 and shared queue/rate; candidate 2 probes/s per route during acquire, 1/s steady, mapping1/s. No echo arbitrary fields, no response to unknown/invalid/retired route, no fingerprinting identifiers, raw timeOrigin, calendar time or payload logs. Safe local aggregate count, stage, durations and quality only. Probe misses independent of transport failure; abuse limits7.46.

### 7.26.19. Verification (NET-CLK19)

**Принято:** Verify four-timestamp signed offsets, asymmetry, processing vs gross, negative D, rounding/precision, duplicates, stale epoch, local origin, queue delay and timeout, outlier filter, drift false positives and mapping freshness. Actual browser sleep/clock precision, ordered adapter under congestion, measured RTT/offset error against controlled reference and W1–W3 remain 7.47/51. No encoder, estimator or runtime implementation; static arithmetic only. Next7.27 Command Routing & Admission. No new dependencies, provider activation, prototype, deployment, Blind writes or stage8.

## 4. Exchange and schema refinement

```mermaid
sequenceDiagram
 participant P as Player Match
 participant A as Authority Match
 P->>P: t1 at final eligible encode/offer
 P->>A: TimeProbe (401)
 A->>A: t2 at Match drain, validate exact context
 A->>A: t3 at final reply encode/offer
 A-->>P: TimeReply (402), echoes t1 and t2/t3
 P->>P: t4 at Match drain, validate then estimate
 A-->>P: TickMapping (403), independent observation
```

No timestamp taken from untrusted packet as local evidence. Tentative t1/t3 discarded on synchronous rejected offer, resample only for new eligible offer; acceptance consumes sequence, no recall or timestamp rewrite. t2/t4 before decode at application drain, not native arrival. Gross local elapsed includes authority scheduling. Adjusted RTT subtracts reported authority processing, not all non-network work.

| ID | Direction | Payload (logical fields, final runtime schema 7.49) |
| ---: | --- | --- |
| 401 | P→A | probeId, playerSendMs, expectedClockEpoch (explicit known/initial variant) |
| 402 | A→P | probeId, echoedPlayerSendMs, authorityReceiveMs, authoritySendMs, clockEpoch |
| 403 | A→P | completedTick, tickRateHz, authorityMonotonicMs, clockEpoch, mappingRevision, publicationEpoch, pacingStatus |

R context and seq per 7.22; Control class, <=2048B per frame. Initial variant only before first verified mapping; reply epoch must match known expected epoch or remain provisional until current 403 validates it. Do not mix provisional samples with old segment. 401/402 active only; 403 active and reserved interrupted/recovering extension requiring 7.42/49 explicit phase policy. No new type or wire ACK. No time sync prerequisite to first tick, no application probe in Solo. Authority response may be rate-limited; missed probe not proof disconnect. One pending probe and reply per route, independent actual Core send limits.

## 5. Mathematics and quality

All timestamps milliseconds. G=t4−t1 (gross local application RTT); P=t3−t2 (reported authority turnaround); D=G−P (adjusted delay); theta=((t2−t1)+(t3−t4))/2 (authority minus player). Estimate authority monotonic time as local+theta. Under equal-rate stable honest clocks and nonnegative forward/reverse elapsed, L=t3−t4 <= true theta <= U=t2−t1; width D, midpoint error (forward−reverse)/2. Conditional model, not guaranteed bound; actual browser precision, drift, sleep, queues and untrusted timestamps can violate assumptions. Gross local observation retained distinctly. Negative adjusted D unusable, not clamped.

| Fixture | t1,t2,t3,t4 (ms) | Gross | Processing | Adjusted | Offset | Conditional interval |
| --- | --- | ---: | ---: | ---: | ---: | --- |
| symmetric, offset +500ms | 1000, 1540, 1550, 1090 | 90 | 10 | 80 | 500 | [460, 540] |
| asymmetric 20/80ms, offset +500ms | 1000, 1520, 1530, 1110 | 110 | 10 | 100 | 470 | [420, 520] |
| negative offset −300ms | 1000, 730, 735, 1065 | 65 | 5 | 60 | -300 | [-330, -270] |
| invalid adjusted delay | 1000, 1500, 1600, 1050 | 50 | 100 | -50 | reject | invalid |

Asymmetric fixture true offset500, midpoint470: 30ms bias even with valid RTT100. No inference of exact one-way delay. Native ICE STUN RTT optional and separately labeled, seconds converted to ms, no substituting for application RTT. SDK ping optional separate. Local gross RTT may be nonzero. 

Filter pseudologic (design, not implementation):
- Keep latest8 valid samples within10s current scope; select up to3 smallest D, ties newer first. Median theta (two average), require three valid samples for usable estimate.
- Each sample interval expanded by 2ms candidate timestamp allowance plus 0.001×sample age in ms; take enclosing union range of selected intervals, uncertainty=max distance from median to bounds. This is an engineering heuristic, not guaranteed confidence or measured oscillator limit.
- Require latest valid sample age<=3s, uncertainty<=100ms, current scope and no discontinuity. Report age of selected estimate separately; if newest selected sample >3s old, mark degraded too. Expire old observations even if low RTT.
- Track gross RTT EWMA alpha1/8 and gross RTT variation EWMA abs successive differences alpha1/4 separately from filtered offset. Invalid offset samples with valid gross elapsed may still inform gross observations; timeouts count misses, not packet loss. No arbitrary high-delay hiding.
- Optional drift trend from two qualified low-delay observations >=5s apart: delta theta / delta local midpoint × 1e6 ppm. Above1000ppm absolute candidate degrade/reacquire; not actual measured oscillator drift, no correction applied. Two consecutive low-delay offset outliers above max(50ms, old/new uncertainty sum) trigger reset; first mark degraded. Compare with pre-outlier qualified estimate, not moving baseline; low-delay D<=window minD+20ms. No smooth through suspected clock jump.

Quality unavailable (no current sample), acquiring (<3 valid), usable (qualified), degraded (stale/uncertain/discontinuity); no active offset when degraded, historical diagnostics separate. No system or Game clock adjustment. Authority does not need reverse estimator or trust client reports.

## 6. Candidate policy and bounds

| Policy | Candidate |
| --- | --- |
| acquisition | up to2 probes/s, min500ms, first5s or 3 valid samples |
| steady | 1 probe opportunity/s |
| mapping | 1 opportunity/s plus bounded current activation/discontinuity evidence |
| outstanding | 1 probe and 1 pending reply per route |
| probe timeout | 2s from first accepted offer, no retransmission |
| authority response admission | 2/s refill, capacity1 token |
| sample processing | <=250ms for usable offset, gross<=2000ms |
| timestamp range | finite 0..2^43−1 ms, no cross-origin absolute compare |
| history | 8 samples, max age10s |
| usable freshness | latest and newest selected <=3s |
| usable uncertainty | <=100ms heuristic |
| mapping age | <=2s from local receipt, additionally bound estimated projection horizon by feature policy |
| drift allowance | 1000ppm candidate, no frequency correction |

No catch-up burst; actual encoded traffic charged ordinary shared cap. 403 current segment change and mandatory status cannot silently coalesce away; ordinary independent unsent observations may coalesce. P0 Control no priority/rate bypass. Validate exact pending probeId, echo t1, current context/epoch, monotonic per-side order, finite durations, no negative D. Equal timestamps valid; zero delay not automatically high confidence. Authority timestamp range is sanity only, not authentication. Outbound and ingress queues per7.24. Rebind/suspension/clockEpoch change resets estimator, not Game tick or same-binding wire seq. Same-context interruption invalidates mapping, fresh probes after eligible resume. No guarantee monotonic source ticks through sleep; lifecycle policy7.44.

## 7. Tick mapping and consumers

Given verified current 403 mapping (k, sampleAuthorityMs, fixed rate, epoch) and usable theta, advisory continuous tick estimate k + ((localNowMs+theta)−sampleAuthorityMs)×rate/1000. Example: k=600, sample=1500ms, localNow=1100ms, theta=500ms, rate60 -> estimated606, **not** observed completed tick606. Actual authority may have debt/interruption, so clock uncertainty in ticks is not a bound on progression. Require current running segment, mapping revision, immutable rate, publicationEpoch, age and projected interval within feature policy. Never use to create Game state or authoritative time, no extrapolation through interrupted status. Fallback last applied coherent state, nonpredictive valid input. No extra client timing authority; authority determines eligible command target via own current tick and receipt/dispatch policy 7.27–29. No automatic compensation; 7.40 evaluates fairness.

Host-local same encoded protocol, optional exact zero offset only with proven identical clock origin/continuity, actual local delay measured and not zero by assumption. Solo no probes. Presentation reads qualified advisory estimate through narrow Match port; no SDK/native objects or network clocks in Game. Candidate module match/protocol/time, estimator in Player Match, authority reply/mapping owner in Host Runtime, Core neutral clock. Final tree7.50. Diagnostics safe aggregate ages/durations/counts/quality, no raw identifiers/timeOrigin or payload. 

## 8. Verification

| Scenario | Required later oracle |
| --- | --- |
| symmetric/negative/asymmetric offset | correct sign and conditional interval |
| gross vs authority processing, negative adjusted D | distinct measurement and rejection |
| duplicate/late/wrong echo or stale scope | no estimator mutation |
| rejected offer / queue congestion | correct actual timestamp boundary |
| low-delay window and high-delay health samples | bounded filter and separate gross diagnostics |
| stale best sample / clock jump / drift trend | degrade/reacquire, no false precision |
| sleep / visibility / rebind / epoch | invalidate pending/mapping, no tick or seq reset |
| mapping delay, simulation debt or pause | no false committed tick |
| poor sync and valid command | authority policy independent |
| local same origin | offset evidence, actual RTT not assumed zero |
| malicious timestamps / probe flood | bounded validation/response, no authority gain |
| real W1–W3, browser sleep/precision, asymmetric path | measured error, RTT variability, queue cost |

Four synthetic arithmetic fixtures checked; no actual codec/estimator/runtime tests. 7.47 measured feasibility, 7.51 testing architecture. Actual estimator accuracy, browser precision and feature thresholds open.

## 9. Risk register

| ID | Risk | Priority | Gate | Evidence objective |
| --- | --- | --- | --- | --- |
| NET-CLKR01 | Remote timestamps directly change Game time | Critical | 7.27/48 | headless boundary |
| NET-CLKR02 | Unrelated time origins subtracted as same clock | Critical | 7.51 | scope fixtures |
| NET-CLKR03 | t1/t3 measured at enqueue and mislabelled as send | Critical | 7.51 | dispatch sampling |
| NET-CLKR04 | t2/t4 misrepresented as native arrival | High | 7.47 | explicit observation boundary |
| NET-CLKR05 | Rejected offer retains incorrect t1 | Critical | 7.22/51 | tentative dispatch |
| NET-CLKR06 | Duplicate or unsolicited reply alters estimator | Critical | 7.45/51 | pending exact ref |
| NET-CLKR07 | Stale route or clock epoch accepted | Critical | 7.42/51 | scope fence |
| NET-CLKR08 | Probe retry creates unbounded outstanding tasks | Critical | 7.46 | one slot |
| NET-CLKR09 | Negative adjusted RTT silently clamped | Critical | 7.51 | reject sample |
| NET-CLKR10 | RTT/2 claimed exact one-way delay | Critical | 7.40/52 | asymmetry model |
| NET-CLKR11 | ICE RTT substituted for application RTT | High | 7.47 | source labels |
| NET-CLKR12 | Stable path asymmetry biases offset undetected | Critical | 7.38/40 | controlled asymmetric traces |
| NET-CLKR13 | Heuristic uncertainty treated as guaranteed bound | Critical | 7.40/52 | explicit assumptions |
| NET-CLKR14 | Stale low-delay sample remains usable indefinitely | Critical | 7.51 | age bound |
| NET-CLKR15 | Drift estimate causes frequency or tick adjustment | Critical | 7.25/51 | diagnostic only |
| NET-CLKR16 | Suspension or clock discontinuity reused | Critical | 7.44/51 | reacquire |
| NET-CLKR17 | Poor client estimate blocks valid authority input | Critical | 7.27/51 | safe timing fallback |
| NET-CLKR18 | Predicted tick treated as committed state | Critical | 7.38/51 | advisory mapping |
| NET-CLKR19 | Mapping extrapolates through interruption | Critical | 7.43/51 | status and epoch |
| NET-CLKR20 | Clock uncertainty mistaken for simulation progression bound | Critical | 7.38/40 | separate debt |
| NET-CLKR21 | Player-reported time grants compensation advantage | Critical | 7.40/45 | authority-only admission |
| NET-CLKR22 | Local route fabricated zero RTT | High | 7.40/47 | actual gross timing |
| NET-CLKR23 | Time response amplification or timestamp fingerprint logging | Critical | 7.45/46 | bounded fields |
| NET-CLKR24 | Probe traffic bypasses shared queue or rate | Critical | 7.24/47 | actual encoded charge |
| NET-CLKR25 | Probe miss treated as packet loss or automatic disconnect | Critical | 7.41/51 | separate evidence |
| NET-CLKR26 | Chosen thresholds unsuitable for actual browser precision | High | 7.47/51 | device traces |
| NET-CLKR27 | Static arithmetic presented as runtime sync proof | High | 7.52 | evidence boundary |

All open, earlier risks retained.

## 10. Handoff

19 decisions, 27 risks (22 Critical, 5 High). Four timestamps, bounded low-delay median, explicit heuristic uncertainty, drift diagnostic only, qualified tick mapping and fallback. Refines NET-MSG09 and NET-TIME17. No actual runtime/prototype/dependency/provider/Blind changes. Next 7.27 — Command Routing & Admission.
