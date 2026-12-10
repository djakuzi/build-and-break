# TR07.6 — Cross-provider privacy, service limits and conditional test boundary

**Disposition: documentary synthesis complete; 34/34 researched, 0/34 authorized.** Stage11 / IT05 / WP-TRANSPORT-PROVIDER-REVIEW. Exact predecessor `22110a1e5ff6dbafda87cd9d5a643266a7361951`; evidence reviewed 2026-12-10. [Task packet](tr07-implementation-plan.md), [inventory](tr07-provider-inventory.md), [priority relay dossiers](tr07-relay-priority-research.md), [remaining relay dossiers](tr07-relay-remaining-research.md), [STUN dossiers](tr07-stun-provider-research.md). Source decisions [7.9](../../../stages/07-networking/09-signaling-and-peer-discovery.md) NET-SIG06/09/10/11/12/13/19, [7.10](../../../stages/07-networking/10-ice-stun-and-turn.md) NET-ICE05/06/07/08/16, [7.45](../../../stages/07-networking/45-network-security-and-privacy.md) privacy/security, [7.47](../../../stages/07-networking/47-network-performance-and-infrastructure-budgets.md) budgets, [8.14](../../../stages/08-roadmap/14-transport-and-infrastructure-feasibility-plan.md) TR-A11/12 and ROAD-TFQR17. Synthesis of dated existing evidence, not a fresh independent legal review or provider qualification. No new external traffic, contacts, SDK execution, account or payment. No normative supersession.

## 1. Metadata and disclosure boundary

| Surface | Exposed or potentially observable | Required boundary / unresolved evidence |
| --- | --- | --- |
| Nostr relay | Network source address, timing, event pubkey, kind, tags/topic hashes, visible technical peer/offer identifiers and envelope; encrypted SDP/candidate content | No gameplay, display name, invite secret or raw proof sent to relay; technical metadata can correlate sessions. Ephemeral kind and encrypted content do not guarantee anonymity, no logs or deletion. Exact relay retention and recipients require review. |
| STUN | Request source address and timing; mapped address/port returned to browser | Browser-managed mapping only; no gameplay payload relay. General corporate privacy statements do not establish specific STUN logging. |
| Direct peer | Relevant network addresses and technical ICE/connection metadata; authorized game protocol bytes | P2P IP exposure disclosed before create/join; browser mDNS is not anonymity. No raw address/SDP/candidate or secret in application logs, exports or Game. |
| Static hosting | Ordinary HTTP access metadata for application delivery | Separate hosting terms and budgets; not a signaling/STUN provider and not a game server. No approval inferred here. |
| Optional TURN | Relay address/traffic/timing metadata and encrypted transport | Out of baseline; new security, privacy, credentials, cost and operator approval required. No activation or fallback. |

The approved design requires accurate pre-create/join disclosure of external signaling/STUN services, peer-address exposure and limitations of encryption, with no background provider acquisition in Solo/menu. Proposed disclosure review is not user consent, a privacy notice or a UI implementation. Exact operator roles, processing regions, applicable law, age/geographic eligibility, recipient categories and retention must be assessed for the chosen profile. No blanket GDPR/compliance or deletion claims. Data minimization applies to diagnostics: record opaque test IDs and coarse route class, counters and bounded failure categories; no raw IP, SDP, candidate, topic, key, credential or invite proof in committed evidence. A native observer may need destination-level verification within a qualified environment; sanitize before retention and distinguish observer coverage from no-egress proof.

## 2. Most informative policy evidence, not an allowlist

| Rows | Documented positive evidence | Material restriction or privacy gap |
| --- | --- | --- |
| R06 Azzamo | Exact free general-purpose relay and terms/privacy covering relays | Limited free tier; no numeric caps or explicit RP permission. Short-lived IP/request logging, exact period and ephemeral-event retention unknown. |
| R24 NostrHub | Exact free donation-supported relay; applicable terms/privacy | Unsolicited automation and flooding restricted; technical logs span a few days; weekly event backups kept four weeks. Exact RP ephemeral retention and numeric caps unresolved. Gift-wrap 60-day rule is not RP signaling retention. |
| R28 Wavlake | Platform terms and operator contact | Potential automated-access restriction; applicability to exact relay unresolved. Exclude, not definitive rejection. |
| R02 Fanfares | Cached no-auth description | Connection described as acceptance of terms; full terms not retrieved. Hosted tenant distinct from platform; no-auth not permission. |
| R01 Bucket / R27 Snort | Historical short-storage or cached in-memory description | No proof of current deletion, absence of logs, permitted use or limits. |
| R04 YakiHonne / R23 Nostr.net | Creator-oriented free facility / donation-supported public relay | No exact automated-game permission or retention/limit scope. |
| R08 Data.haus / R21 Mostro / R15 Ditto | Operator or product policy/technical context | Exact relay applicability and workload permission unresolved; product semantics not relay AUP. |
| S01–S03 Google | Documented product host usage | No general independent-use permission, cost or STUN-specific privacy/limits established. |
| S04 Cloudflare | Official public/free STUN service description | No exact approved test scope, standalone agreement applicability, STUN-specific logs or numeric abuse threshold established. |

Other rows retain their own source evidence and all UNKNOWN fields in the dossier; this selected comparison does not downgrade or omit those rows. All 30 relays lack complete required authorization/limit/retention evidence; all four STUN rows lack complete qualification evidence. No candidate selected. No mandatory account, payment, PoW or auth has been shown compatible for the entire exact proposed profile. No authority to create accounts or accept terms. No provider availability or independently proven relay operator/failure-domain count. Google S01–S03 share the named operator; distinct hostnames are not redundancy proof. Cloudflare is a second named STUN operator, not a guarantee of independent underlying network failure. For WSS require a common exact approved list on both peers, target five reviewed endpoints; fewer only by reviewed profile decision, no default pool expansion.

## 3. Workload arithmetic (illustrative, not measured or permitted)

Source7.9 candidate steady announce period 60s, warmup233/533/1333ms, batching up to250 topics, retry5333ms. Constants and internal relay fixture caps are not provider quotas. Actual SDK connection sharing, event count, bytes, reannouncements, reconnects and native requests remain NOT_RUN. Illustrative model: two peers, N configured relays, one announcement per peer per relay per minute, hypothetical 500-byte serialized event; excludes startup, subscriptions, offer/answer/candidates, fanout, retransmissions, TLS/WebSocket and all failure overhead.

| N | Candidate peer-relay socket upper planning count (2N, not measured) | Publications/min | Publications/hour | Publication bytes/hour |
| ---: | ---: | ---: | ---: | ---: |
| 1 | 2 | 2 | 120 | 60000 |
| 3 | 6 | 6 | 360 | 180000 |
| 5 | 10 | 10 | 600 | 300000 |
| 30 (forbidden fallback, contrast only) | 60 | 60 | 3600 | 1800000 |

Per-relay illustrative steady count = 2/min =120/h, 60000B/h outbound publication only. For M concurrent two-peer sessions under the same assumptions and N=5, model =600M events/h and 300000M bytes/h aggregate outbound publication payload. This is not a forecast, quota, SLA, approved test volume or permission to scale. N=1/3 are arithmetic scenarios, not selected smaller profiles. No actual STUN count derived from game messages or time; native ICE transactions/retries depend on browser and network. Measure authorized native operation independently before claiming a request cap; do not use browser defaults as a rate-limit mechanism.

Cost boundary: documented free access (R06/R24/R23, S04 under its published public STUN description) is not proven zero total operating cost or unlimited signaling. Other products, optional subscriptions and identity fees are not the exact endpoint cost. Required baseline is no mandatory paid account/service, no automatic charge, no automatic TURN. Historical7.47 TURN hypothetical 2*64KiB/s =471859200 payload bytes/h (0.4718592 decimal GB/h) assumes sustained symmetric workload and one billed delivery per byte; optional x1.2 overhead =0.56623104GB/h, not actual billing. Historical pricing and shared allowance are not refreshed or authorized by this synthesis; no cost guarantee, no reserve activation. Static hosting and P2P payload budgets remain separate.

## 4. Conditional future test scope proposal — NOT_AUTHORIZED

The following bounded proposal is for later review only, not a runner, actual profile or permission. No WSS/ICE activity until exact endpoint-specific documented operator permission, applicable terms/privacy, approved internal scope, TR08 exact profile and Q07 controlled evidence with required TR06/TR10-LAB predecessors. Two consenting physical desktop devices on authorized networks, synthetic technical bytes only, one active room and two peers, explicit matching allowlist, no default/fallback endpoints and no TURN. Use TR09 baseline candidate three attempts per required route/browser pairing and both role orientations where qualified; no actual pairing, device or schedule approved here. Exact duration and max attempts including failure/cancellation, per-endpoint socket/event/byte/request caps (including startup/retry/overhead), native observation and cleanup deadlines must be reviewed against operator limits and controlled measured SDK behavior. All numeric provider-side caps remain UNKNOWN; do not invent or equate to 2-socket lab cap, application 4MiB or illustrative counts. If reliable enforcement or observation of permitted native request budget is unavailable, test BLOCKED. Existing roadmap soak/fault/load scenarios remain controlled lab only unless separately explicitly authorized, and no public fault injection.

Stop before launch if any endpoint missing from approved profile, terms/review expired or changed, consent/network authorization missing, limits or observer unknown, unqualified browser/SDK, or controlled prerequisite blocked. During authorized future test stop/fence on auth/payment/PoW, explicit rejection, rate limiting, unexpected endpoint/route, permission withdrawal, exceeded limit/deadline, inability to count/observe or unresolved cleanup. Do not retry around restriction, switch identities, increase pool, bypass firewall or activate fallback. Record failures and unknowns, no retry loop to manufacture PASS. Preserve sanitized observed counts/denominators and scope; re-review on operator, endpoint, terms, privacy, SDK, browser, profile or release change. User delegation is not external permission.

## 5. Risk trace and exit

| Existing source risk/assertion | Outcome |
| --- | --- |
| TS-NTR02 / NET-SIGR01 / NET-PERFR30 / TR-A11 | OPEN: no exact complete relay authorization or limits; all excluded |
| NET-ICER06 / NET-ICER07 / NET-ICER08 / TS-NTR09 / TR-A12 | OPEN: no approved STUN profile, no TURN credential/billing activation |
| ROAD-TFQR17 | OPEN: conditional bounded scope only; no approved numeric public-service budgets or actual tests |
| Q07/G1 / Q08/G2 | BLOCKED: native controlled qualification and approved infrastructure/physical route evidence missing |

This documentary comparison does not constitute legal certification, risk closure, provider selection, runtime verification or spending authorization. Next TR07.7 exact 34-row decision matrix: UNKNOWN for all until evidence meets entry oracle; separate evidence completeness from approval and runtime. TR02 remains blocked, M02 open, main unchanged.
