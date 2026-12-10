# TR07.2 — Provider inventory reconciliation (verified)

**Disposition: PASS: 30/30 relay and 4/4 STUN independent static reconciliation and hosted V5 replay; final baseline and clean checks PASS; TR07.2 complete. Earlier literal-only mismatch was an extraction defect, not artifact drift. Research denominator remains 34. No provider approved.** [Task packet](tr07-implementation-plan.md), [7.9 section5](../../../stages/07-networking/09-signaling-and-peer-discovery.md), [7.10](../../../stages/07-networking/10-ice-stun-and-turn.md), [TR01 artifact pins](tr01-published-artifact-evidence.md). Exact research predecessor `5dbd7dbf77dc3c97dab1c258d05692e2cab47b8c`. Q07/G1 and Q08/G2 BLOCKED, M02 OPEN. No SDK execution, provider probe, terms acceptance or configuration change.

## 1. Evidence and retained discrepancy

| Attempt | Exact temporary workflow / run | Outcome |
| --- | --- | --- |
| V1 | [43c6c37](https://github.com/djakuzi/build-and-break/commit/43c6c375c8e1bf8e85ac6302598c9e7b21252b4a) / [48551847899](https://github.com/djakuzi/build-and-break/actions/runs/48551847899) job149170630689 | FAIL extracting defaultIceServers; both archive/member hash assertions preceded failure; final baseline NOT_RUN |
| V2 | [99dd7e9](https://github.com/djakuzi/build-and-break/commit/99dd7e9dbec857cc5406a1b8bde7309bdf9c33cd) / [48554575635](https://github.com/djakuzi/build-and-break/actions/runs/48554575635) job149180214157 | Exact published relay list 30/30 same order; historical STUN equality FAIL, one literal extracted at peer.mjs line503, final baseline NOT_RUN |
| V3 | [e176384](https://github.com/djakuzi/build-and-break/commit/e176384c325bb93112084d4fee1a93979bb5d5c6) / [48554816995](https://github.com/djakuzi/build-and-break/actions/runs/48554816995) job149181084918 | FAIL UNRECOGNIZED_DECLARATION; exact declaration shows generated Google prefix via alloc(3, ...), falsifying literal-only mismatch hypothesis; final baseline NOT_RUN |
| V4 | [a512ea4](https://github.com/djakuzi/build-and-break/commit/a512ea476da2fd135f8836d2b54a544f861fd5c0) / [48555228176](https://github.com/djakuzi/build-and-break/actions/runs/48555228176) job149182534509 | FAIL ALLOC_GRAMMAR_REVIEW_REQUIRED; actual import and exact pinned helper observed; final baseline NOT_RUN |
| V5 | [727c168](https://github.com/djakuzi/build-and-break/commit/727c168673d160486d58bce43de56356eb9b5508) / [48555645794](https://github.com/djakuzi/build-and-break/actions/runs/48555645794) job149184024165 | PASS; actual TR07_EXPANDED_STUN four URIs, TR07_INVENTORY_PASS relay30/stun4/exactOrder true/generatedStun3, two archive hashes, pinned member verification; four baseline SHA256 OK and TR07_INVENTORY_CLEAN_PASS |

V2/V3 logs: Nostr defaultRelayUrls lines330–361, 30 unique WSS addresses, matching all historical rows. Published core member SHA256 `eb63742e7dac54267fdccee2c4807f6858ab343654c888c7c92d0a41714eb375`, 18024 bytes. Archive hashes matched prior TR01 pins before extraction, and Core MJS members were checked against historical byte/hash inventory. V3 exact declaration at peer.mjs line503:

```js
const defaultIceServers = [...alloc(3, (_, i) => `stun:stun${i || ""}.l.google.com:19302`), "stun:stun.cloudflare.com:3478"].map((url) => ({ urls: url }));
```

V2/V3 literal-only extraction omitted template-generated entries. V4 actual import resolves alloc from ./utils.mjs, and the logged pinned helper (utils.mjs SHA256 53cc0e8453a7f7dd015264e687f1acc469bc9d849bfe97dabf61d08228285962, 7902 bytes) is `const alloc = (n, f) => Array(n).fill(void 0).map(f);`. The Array.from-only grammar assumption was incorrect, causing V4 failure after source readback. A separate read-only comparison in the current agent session matched the exact logged declaration and helper, independently constructed indices 0,1,2 and compared ordered URI arrays against the exact historical Markdown rows: relay30, STUN4, unique34, exactOrder true. No SDK code evaluated. V5 verified the exact observed helper string and repeated equality and baseline verification in hosted CI. Both job and run completed success; actual output has SDK execution false and provider probe false. All four baseline hashes OK (package.json, package-lock.json, .npmrc, tests/foundation/artifact-license-baseline.json); clean git status required. Scratch removal via EXIT trap, no separate post-cleanup inventory. Prior failures remain distinct from the independent static PASS.

## 2. Fixed research inventory

Local R/S IDs are dossier row labels only, not new normative risk IDs. Published-default column records V4 observed source, independent static expansion and V5 hosted confirmation, not permission or runtime behavior.

| Row | Exact historical URI | Published default evidence | Research order | Eligibility |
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
| S01 | `stun:stun.l.google.com:19302` | YES (generated) | Reserve | UNKNOWN |
| S02 | `stun:stun1.l.google.com:19302` | YES (generated) | Reserve | UNKNOWN |
| S03 | `stun:stun2.l.google.com:19302` | YES (generated) | Reserve | UNKNOWN |
| S04 | `stun:stun.cloudflare.com:3478` | YES | First candidate | UNKNOWN |

Denominator: 30 WSS plus four STUN = 34 unique research rows; 34 published default entries after static expansion, 31 directly quoted URI literals and three generated entries; exact historical ordering independently verified. 34 UNKNOWN, 0 APPROVED_FOR_TEST, 0 APPROVED_FOR_RELEASE, 0 REJECTED. All operator-specific permission, limits, retention and current service status pending.

## 3. Impact and disposition

Keep the historical source documents unchanged. Do not remove the three Google reserve candidates. V3/V4 declaration and helper support the historical four-address list; independent static expansion passed. Hosted V5 replay passed. Explicit rtcConfig.iceServers is still required by the approved design; an omitted list cannot be relied on, and an empty array remains controlled host-only lab configuration. No new endpoint, automatic fallback, SDK activation or change to approved profile. Historical literal-only equality failure is preserved as a failed extraction method, not asserted as an actual package discrepancy. Any normative correction is subject to reviewed source mapping, not automatic supersession by this evidence.

Next: TR07.3 priority relay research, R04/R23/R26/R28, public documentation only. No address is authorized for use.
