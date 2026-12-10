# TR07.7 — Provider decision matrix

**Disposition: documentary decision matrix complete, 34/34 UNKNOWN, 0 APPROVED_FOR_TEST, 0 APPROVED_FOR_RELEASE, 0 REJECTED. Runtime profile BLOCKED.** Exact predecessor `3730da78a9e349a5a8380be6418ad41ca13ec00b`, Stage11 / IT05 / WP-TRANSPORT-PROVIDER-REVIEW, decision date 2026-12-10. [Entry oracle](tr07-implementation-plan.md), [verified inventory](tr07-provider-inventory.md), [privacy and limits](tr07-provider-privacy-and-limits.md), [8.14](../../../stages/08-roadmap/14-transport-and-infrastructure-feasibility-plan.md). Synthesis of prior dated documentary research, not refreshed live operator policy or legal certification. No network probes, account, acceptance, contacts, payment, SDK execution, profile creation or activation.

## 1. Decision semantics

UNKNOWN means a mandatory predicate is missing or ambiguous; fail closed for eligibility, not a finding of operator prohibition or downtime. REJECTED requires actual applicable prohibition or demonstrated material baseline incompatibility. APPROVED_FOR_TEST requires exact applicable operator permission, no mandatory paid/account service, terms/privacy, quantitative limits, bounded test scope, named internal approver and recheck condition. APPROVED_FOR_RELEASE requires separate current release authorization. No actual operator grants or internal approved test scope exist in these dossiers. No actual browser/native runtime performed. Documentary coverage PASS is not a provider, Q07 or Q08 PASS.

All rows below share missing complete permission, numeric workload caps, exact privacy/retention applicability, test authority and runtime evidence; the gap column highlights endpoint-specific evidence rather than claiming other requirements satisfied. NO in either eligibility column is a local exclusion, not an operator rejection. Source links are dossier documents with exact ID and dated original links. Do not equate public/free/no-auth descriptions or SDK defaults with approval.

## 2. Exact inventory decisions

| ID | Exact URI | Dossier | Distinguishing evidence / blocker | Disposition | Eligible test | Eligible release |
| --- | --- | --- | --- | --- | --- | --- |
| R01 | `wss://bucket.coracle.social` | [Remaining R01](tr07-relay-remaining-research.md) | Testing-relay purpose; historical short-storage claim not current policy | UNKNOWN | NO | NO |
| R02 | `wss://fanfares.nostr1.com` | [Remaining R02](tr07-relay-remaining-research.md) | Cached no-auth label; connection-as-acceptance terms not retrieved | UNKNOWN | NO | NO |
| R03 | `wss://no.str.cr` | [Remaining R03](tr07-relay-remaining-research.md) | Public versus separate paid service; exact public AUP unknown | UNKNOWN | NO | NO |
| R04 | `wss://nostr-01.yakihonne.com` | [Priority R04](tr07-relay-priority-research.md) | Creator/app terms not exact relay workload permission | UNKNOWN | NO | NO |
| R05 | `wss://nostr-pub.wellorder.net` | [Remaining R05](tr07-relay-remaining-research.md) | Official page inaccessible; historical contact unverified | UNKNOWN | NO | NO |
| R06 | `wss://nostr.azzamo.net` | [Remaining R06](tr07-relay-remaining-research.md) | Free limited tier and applicable terms; no numeric caps or RP authorization; short-lived logs | UNKNOWN | NO | NO |
| R07 | `wss://nostr.chaima.info` | [Remaining R07](tr07-relay-remaining-research.md) | Directory only; operator and terms unverified | UNKNOWN | NO | NO |
| R08 | `wss://nostr.data.haus` | [Remaining R08](tr07-relay-remaining-research.md) | General service terms; Nostr-specific applicability/retention unresolved | UNKNOWN | NO | NO |
| R09 | `wss://nostr.hifish.org` | [Remaining R09](tr07-relay-remaining-research.md) | Official page inaccessible; operator/policy unverified | UNKNOWN | NO | NO |
| R10 | `wss://nostr.liberty.fans` | [Remaining R10](tr07-relay-remaining-research.md) | Cached generic strfry description; operator/policy unknown | UNKNOWN | NO | NO |
| R11 | `wss://nostr.overmind.lol` | [Remaining R11](tr07-relay-remaining-research.md) | Third-party description only; authority/policy unknown | UNKNOWN | NO | NO |
| R12 | `wss://nostr.sathoarder.com` | [Remaining R12](tr07-relay-remaining-research.md) | Directory only; exact root policy unknown | UNKNOWN | NO | NO |
| R13 | `wss://nostrelay.circum.space` | [Remaining R13](tr07-relay-remaining-research.md) | Third-party free label; authority and policy unverified | UNKNOWN | NO | NO |
| R14 | `wss://relay.angor.io` | [Remaining R14](tr07-relay-remaining-research.md) | Inaccessible exact page; third-party usage is not permission | UNKNOWN | NO | NO |
| R15 | `wss://relay.ditto.pub` | [Remaining R15](tr07-relay-remaining-research.md) | Exact public relay in technical reference; AUP/processing scope missing | UNKNOWN | NO | NO |
| R16 | `wss://relay.dwadziesciajeden.pl` | [Remaining R16](tr07-relay-remaining-research.md) | Experimental community relay; authority and policy unknown | UNKNOWN | NO | NO |
| R17 | `wss://relay.fundstr.me` | [Remaining R17](tr07-relay-remaining-research.md) | Fundstr app-oriented relay; unrelated use not authorized | UNKNOWN | NO | NO |
| R18 | `wss://relay.guggero.org` | [Remaining R18](tr07-relay-remaining-research.md) | Directory only; operator/policy unknown | UNKNOWN | NO | NO |
| R19 | `wss://relay.masize.com` | [Remaining R19](tr07-relay-remaining-research.md) | Third-party list only; operator/policy unknown | UNKNOWN | NO | NO |
| R20 | `wss://relay.minibolt.info` | [Remaining R20](tr07-relay-remaining-research.md) | MiniBolt project reference; applicable relay policy missing | UNKNOWN | NO | NO |
| R21 | `wss://relay.mostro.network` | [Remaining R21](tr07-relay-remaining-research.md) | Mostro-specific technical/terms context; independent RP use unknown | UNKNOWN | NO | NO |
| R22 | `wss://relay.nostr.com` | [Remaining R22](tr07-relay-remaining-research.md) | Client read/write label; actual authorization not established | UNKNOWN | NO | NO |
| R23 | `wss://relay.nostr.net` | [Priority R23](tr07-relay-priority-research.md) | Free donation-supported public relay; exact applicable policy missing | UNKNOWN | NO | NO |
| R24 | `wss://relay.nostrhub.fr` | [Remaining R24](tr07-relay-remaining-research.md) | Applicable terms restrict unsolicited automation; retention partial; RP scope unknown | UNKNOWN | NO | NO |
| R25 | `wss://relay.notoshi.win` | [Remaining R25](tr07-relay-remaining-research.md) | Indexed operator profile claim; authority and policy unverified | UNKNOWN | NO | NO |
| R26 | `wss://relay.primal.net` | [Priority R26](tr07-relay-priority-research.md) | Public relay; terms/privacy inaccessible as readable text | UNKNOWN | NO | NO |
| R27 | `wss://relay.snort.social` | [Remaining R27](tr07-relay-remaining-research.md) | Cached in-memory description; zero retention or permission not established | UNKNOWN | NO | NO |
| R28 | `wss://relay.wavlake.com` | [Priority R28](tr07-relay-priority-research.md) | Potential platform automated-access restriction; relay applicability unresolved | UNKNOWN | NO | NO |
| R29 | `wss://soloco.nl` | [Remaining R29](tr07-relay-remaining-research.md) | Cached operator contact; applicable policy and caps unknown | UNKNOWN | NO | NO |
| R30 | `wss://yabu.me` | [Remaining R30](tr07-relay-remaining-research.md) | Japanese-oriented client invitation; exact policy unknown | UNKNOWN | NO | NO |
| S01 | `stun:stun.l.google.com:19302` | [STUN S01](tr07-stun-provider-research.md) | Google product example; independent-use terms/retention unresolved | UNKNOWN | NO | NO |
| S02 | `stun:stun1.l.google.com:19302` | [STUN S02](tr07-stun-provider-research.md) | Product hostname allowlist; independent-use terms/retention unresolved | UNKNOWN | NO | NO |
| S03 | `stun:stun2.l.google.com:19302` | [STUN S03](tr07-stun-provider-research.md) | Product hostname allowlist; independent-use terms/retention unresolved | UNKNOWN | NO | NO |
| S04 | `stun:stun.cloudflare.com:3478` | [STUN S04](tr07-stun-provider-research.md) | Documented public/free STUN; exact terms scope, retention and authorization unresolved | UNKNOWN | NO | NO |

## 3. Decision totals and fail-closed profile boundary

| Class | Reviewed | UNKNOWN | REJECTED | APPROVED_FOR_TEST | APPROVED_FOR_RELEASE |
| --- | ---: | ---: | ---: | ---: | ---: |
| Nostr relay | 30 | 30 | 0 | 0 | 0 |
| STUN | 4 | 4 | 0 | 0 | 0 |
| Total | 34 | 34 | 0 | 0 | 0 |

Zero eligible relay endpoints against target five; zero eligible STUN endpoints. No independently verified operator failure-domain count. Three Google hosts share the named operator, Cloudflare is the second named STUN operator. R06/R24 have comparatively detailed policies; S04 has public/free STUN documentation. These are research leads, not a selected or provisional allowlist. R02/R24/R28 carry acceptance or automation-specific concerns; do not activate or circumvent. No smaller profile, no default pool, no optional TURN, no provider substitution, no runtime configuration including an empty production profile. The controlled host-only lab is distinct; TR02 remains BLOCKED.

## 4. Gate and risk disposition

| Requirement | Evidence disposition |
| --- | --- |
| TR-A11 / TS-NTR02 / NET-SIGR01 / NET-PERFR30 | Documentary coverage complete; permission/limits unresolved; OPEN |
| TR-A12 / NET-ICER06 / NET-ICER07 / NET-ICER08 / TS-NTR09 | Four documented STUN rows, zero approved, no TURN; OPEN |
| ROAD-TFQR17 | Conditional test scope documented; no operator-specific approved volume/deadline; OPEN |
| TR08 / TR09 | BLOCKED for approved profile and public route execution, respectively |
| Q07/G1 / Q08/G2 | BLOCKED, no actual controlled qualification or approved physical route |
| M02 | OPEN; no aggregate gate closure |

Reopen only on new applicable operator documentation or explicit compatible permission, resolved limits/privacy/retention/cost and exact approved internal scope, approver, expiry/recheck, plus separate controlled prerequisites before external runtime. New or changed terms, operator, profile, browser, SDK or release require re-review. No operator messages authorized in this task. If no eligible infrastructure exists, record the blocker rather than silently relaxing constraints. A material alternate strategy needs reviewed change control.

TR07.7 exit: verify all 34 unique IDs and URIs against exact inventory and the three dossier sources, 4+26+4 coverage, no missing/duplicate rows, no positive eligibility or unauthorized profile. TR07.8 next: independent scoped documentary review, risk/source trace, local link and scope checks, and explicit hold disposition before guarded integration.
