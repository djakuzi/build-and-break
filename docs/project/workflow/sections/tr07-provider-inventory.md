# TR07.2 — Provider inventory reconciliation (interim discrepancy evidence)

**Disposition: 30/30 relay identity PASS; STUN historical equality FAIL; exact declaration confirmation V3 pending. Research denominator remains 34. No provider approved.** [Task packet](tr07-implementation-plan.md), [7.9 section5](../../../stages/07-networking/09-signaling-and-peer-discovery.md), [7.10](../../../stages/07-networking/10-ice-stun-and-turn.md), [TR01 artifact pins](tr01-published-artifact-evidence.md). Exact research predecessor `5dbd7dbf77dc3c97dab1c258d05692e2cab47b8c`. Q07/G1 and Q08/G2 BLOCKED, M02 OPEN. No SDK execution, provider probe, terms acceptance or configuration change.

## 1. Evidence and retained discrepancy

| Attempt | Exact temporary workflow / run | Outcome |
| --- | --- | --- |
| V1 | [43c6c37](https://github.com/djakuzi/build-and-break/commit/43c6c375c8e1bf8e85ac6302598c9e7b21252b4a) / [48551847899](https://github.com/djakuzi/build-and-break/actions/runs/48551847899) job149170630689 | FAIL extracting defaultIceServers; both archive/member hash assertions preceded failure; final baseline NOT_RUN |
| V2 | [99dd7e9](https://github.com/djakuzi/build-and-break/commit/99dd7e9dbec857cc5406a1b8bde7309bdf9c33cd) / [48554575635](https://github.com/djakuzi/build-and-break/actions/runs/48554575635) job149180214157 | Exact published relay list 30/30 same order; historical STUN equality FAIL, one literal extracted at peer.mjs line503, final baseline NOT_RUN |
| V3 | [e176384](https://github.com/djakuzi/build-and-break/commit/e176384c325bb93112084d4fee1a93979bb5d5c6) | Submitted; full declaration grammar and explicit set difference oracle, original equality failure retained; NOT_VERIFIED |

V2 logs: Nostr defaultRelayUrls lines330–361, 30 unique WSS addresses, matching all historical rows; peer.mjs declaration line503, one literal stun:stun.cloudflare.com:3478, suffix .map((url) => ({ urls: url })). Published core member SHA256 `eb63742e7dac54267fdccee2c4807f6858ab343654c888c7c92d0a41714eb375`, 18024 bytes. Archive hashes matched prior TR01 pins before extraction, and Core MJS members were checked against historical byte/hash inventory. Exact declaration readback and separate discrepancy confirmation remain pending. Historical list includes three additional Google STUN addresses; no claim that these are currently SDK defaults. Their absence from this extracted declaration is not a service ban or a provider availability finding.

## 2. Fixed research inventory

Local R/S IDs are dossier row labels only, not new normative risk IDs. Published-default column records V2 static extraction, not permission or runtime behavior.

| Row | Exact historical URI | Published default (V2) | Research order | Eligibility |
| --- | --- | --- | --- | --- |
| R01 | `wss://bucket.coracle.social` | YES | Remaining | UNKNOWN |
| R02 | `wss://fanfares.nostr1.com` | YES | Remaining | UNKNOWN |
| R03 | `wss://no.str.cr` | YES | Remaining | UNKNOWN |
| R04 | `wss://nostr-01.yakihonne.com` | YES | Priority | UNKNOWN |
| R05 | `wss://nostr-pub.wellorder.net` | YES | Remaining | UNKNOWN |
| R06 | `wss://nostr.azzamo.net` | YES | Remaining | UNKNOWN |
| R07 | `wss://nostr.chaima.info` | YES | Remaining | UNKNOWN |
| R08 | `wss://nostr.data.haus` | YES | Remaining | UNKNOWN |
| R09 | `wss://nostr.hifish.org` | YES | Remaining | UNKNOWN |
| R10 | `wss://nostr.liberty.fans` | YES | Remaining | UNKNOWN |
| R11 | `wss://nostr.overmind.lol` | YES | Remaining | UNKNOWN |
| R12 | `wss://nostr.sathoarder.com` | YES | Remaining | UNKNOWN |
| R13 | `wss://nostrelay.circum.space` | YES | Remaining | UNKNOWN |
| R14 | `wss://relay.angor.io` | YES | Remaining | UNKNOWN |
| R15 | `wss://relay.ditto.pub` | YES | Remaining | UNKNOWN |
| R16 | `wss://relay.dwadziesciajeden.pl` | YES | Remaining | UNKNOWN |
| R17 | `wss://relay.fundstr.me` | YES | Remaining | UNKNOWN |
| R18 | `wss://relay.guggero.org` | YES | Remaining | UNKNOWN |
| R19 | `wss://relay.masize.com` | YES | Remaining | UNKNOWN |
| R20 | `wss://relay.minibolt.info` | YES | Remaining | UNKNOWN |
| R21 | `wss://relay.mostro.network` | YES | Remaining | UNKNOWN |
| R22 | `wss://relay.nostr.com` | YES | Remaining | UNKNOWN |
| R23 | `wss://relay.nostr.net` | YES | Priority | UNKNOWN |
| R24 | `wss://relay.nostrhub.fr` | YES | Remaining | UNKNOWN |
| R25 | `wss://relay.notoshi.win` | YES | Remaining | UNKNOWN |
| R26 | `wss://relay.primal.net` | YES | Priority | UNKNOWN |
| R27 | `wss://relay.snort.social` | YES | Remaining | UNKNOWN |
| R28 | `wss://relay.wavlake.com` | YES | Priority | UNKNOWN |
| R29 | `wss://soloco.nl` | YES | Remaining | UNKNOWN |
| R30 | `wss://yabu.me` | YES | Remaining | UNKNOWN |
| S01 | `stun:stun.l.google.com:19302` | NO (historical reserve) | Reserve | UNKNOWN |
| S02 | `stun:stun1.l.google.com:19302` | NO (historical reserve) | Reserve | UNKNOWN |
| S03 | `stun:stun2.l.google.com:19302` | NO (historical reserve) | Reserve | UNKNOWN |
| S04 | `stun:stun.cloudflare.com:3478` | YES | First candidate | UNKNOWN |

Denominator: 30 WSS plus four STUN = 34 unique research rows; 31 published default literals observed (30+1), three historical-only reserve STUN rows. 34 UNKNOWN, 0 APPROVED_FOR_TEST, 0 APPROVED_FOR_RELEASE, 0 REJECTED. All operator-specific permission, limits, retention and current service status pending.

## 3. Impact and disposition

Keep the historical source documents unchanged. Do not silently remove the three Google reserve candidates or reinterpret the documented four as actual packaged defaults. Explicit rtcConfig.iceServers is still required by the approved design; an omitted list cannot be relied on, and an empty array remains controlled host-only lab configuration. No new endpoint, automatic fallback, SDK activation or change to approved profile. Historical equality failure is preserved even if V3 successfully confirms the discrepancy. Any normative correction is subject to reviewed source mapping, not automatic supersession by this evidence.

Next: confirm V3 actual declaration and exact difference, update this same evidence leaf, then proceed to TR07.3 priority relay research if reconciliation is complete. A confirmed discrepancy does not authorize service use.
