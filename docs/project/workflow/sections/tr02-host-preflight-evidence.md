# TR02.2 — Hosted network capability and pinned relay evidence

**Disposition: PASS for actual bounded host preflight and full pinned relay text review; LAB02 preflight component PASS, mandatory per-runtime isolation recheck pending; LAB01/03–10 actual harness NOT_RUN. Q07/G1 and Q08/G2 BLOCKED.** [Entry](tr02-implementation-plan.md), [TR01 lab contract](tr01-controlled-lab-entry-contract.md), [artifact pins](tr01-published-artifact-evidence.md), [API audit](tr01-public-api-and-native-boundary-audit.md), [8.14](../../../stages/08-roadmap/14-transport-and-infrastructure-feasibility-plan.md). Exact checked-out documentary predecessor 4c517050b815e43950f1f9a9004d7729286c0627; main 60b3ea3c0ea5d351c273efa7134a9a1ae8eed841. One documentary leaf only. No package install, browser launch, SDK import or public signaling/ICE probe.

## 1. Actual attempts and narrow correction

| Attempt | Temporary workflow commit | Run / job | Log characters | Actual result |
| --- | --- | --- | ---: | --- |
| V1 | [72d9778441181172a0f73fb7c457b060b82bfed2](https://github.com/djakuzi/build-and-break/commit/72d9778441181172a0f73fb7c457b060b82bfed2) | [48526223100](https://github.com/djakuzi/build-and-break/actions/runs/48526223100) /149081542033 | 54663 | FAIL exit1 |
| V2 | [c4fe1e0b2b4a5fb6cf9b71508d4c095a6b60888c](https://github.com/djakuzi/build-and-break/commit/c4fe1e0b2b4a5fb6cf9b71508d4c095a6b60888c) | [48526577514](https://github.com/djakuzi/build-and-break/actions/runs/48526577514) /149082772733 | 54222 | PASS |

V1 exact published text and namespace/loopback/IPv4+IPv6 observations succeeded; nft readback failed with FileNotFoundError errno2 because env -i PATH=/usr/bin:/bin omitted /usr/sbin. V1 cleanup marker1 is combined original failure/cleanup status, not proof either successful or failed cleanup in isolation. V1 final baseline hash check NOT_RUN. V2 changes only temporary branch trigger, sanitized PATH including sbin and explicit /usr/sbin/nft invocation; original checks and filter rules unchanged. No policy relaxation. One corrective iteration, both attempts retained. V2 completed success, all job steps success. Exact root checkout and Node24.23.0/npm11.21.3 verified; Ubuntu24.04. Three full relay records and namespace/loopback/reserved-deny JSON records exactly equal across both logs. No new runtime dependency or permanent workflow. GitHub listing pagination handled via exact ref endpoints.

## 2. Actual host capability evidence

Actual commands: sudo -n true, ip netns add, ip -n namespace link set lo up, link add lab0 type dummy, addr add isolated documentation /32, link set lab0 up; nft table inet rp_lab output hook default drop; allow only loopback IPv4/IPv6 and lab-local dummy destination, named denied counter for remaining routed packets. No host routing/firewall mutation outside new namespace. Run Python socket checks inside namespace with env -i, sanitized PATH and parent namespace identifier. Actual observed V2:

| Observation | Result |
| --- | --- |
| Distinct network namespace | true |
| Interface set | lab0, lo only, both UP |
| IPv4 / IPv6 route entries | 4 / 4, local links only |
| Default route / gateway / inherited proxy env | false / false / false |
| Actual local TCP request/response | PASS, literal request and ACK |
| Actual local UDP datagram | PASS, literal bytes |
| Reserved IPv4 / IPv6 UDP connect | errno101 ENETUNREACH each |
| nft output hook policy | drop, named denied counter exists |
| Counter at final readback | deniedPackets0 / deniedBytes0 |
| TR02_PREFLIGHT | PASS, browser false, publicProbe false, sdkImport false |
| Baseline SHA256 verification | package.json, package-lock.json, .npmrc, artifact-license-baseline.json all OK |
| Final status / cleanup | clean status, TR02_PREFLIGHT_PASS, TR02_PREFLIGHT_CLEANUP 0 |

Reserved destination controls were route-denial checks without sending a datagram; no public destination or DNS lookup. Zero firewall counter does not demonstrate a packet actually hit the drop rule: unroutable traffic rejected before it. nft configuration installed and default policy/counter read back, not an actual routed deny-rule exercise. No independent packet capture, DNS-specific probe, inherited FD enumeration, browser privilege separation or actual SDK/native egress measurement. Namespace deletion/no remaining namespace PID verified by successful cleanup trap, scratch removal included. Future runtime must repeat isolation checks in its own namespace, drop runtime privileges, prevent access to host sockets/proxies, observe HTTP/WS plus native attempts and counters, and retain unknowns; no assumption that a new hosted runner has identical capability. LAB02 preflight only; LAB09 remains NOT_RUN.

## 3. Exact published relay text review

Setup fetches two already SHA256-pinned registry tarballs, bounded HTTPS downloads, no redirects or execution, reads unique regular members by exact path and checks per-file SHA256. No installed package or extracted executable. Full text received from both attempts, byte counts and exact text objects equal:

| Artifact member | Bytes | Text lines | SHA256 |
| --- | ---: | ---: | --- |
| nostr:package/dist/index.mjs | 13696 | 363 | 013277d10dcb222bb77f37b9a81db2b12ce6d3b10bb7703ca7f68fff4efeab4b |
| nostr:package/dist/protocol.mjs | 1457 | 47 | a8372626da28e449d6c99198650138ee416949d7f532dca7b3902ad1469fa4c6 |
| core:package/dist/relay-manager.mjs | 10402 | 331 | aac6442e4411dad6d86879c47e7461ec99125bfaeafb234a693d2b5fe387d94e |
| Total | 25555 | 741 | — |

Reviewed full three texts; no mismatch with TR01.5 selected Nostr subset. Nostr index lines101–154 batch topics, unsubscribe CLOSE, zero-delay flush and cleanup; lines158–192 single REQ per chunk with id generated length64, kinds deduped, since and #x arrays, max250 topics; replacement semantics and EOSE needed. Lines193–242 reannounce/retry and no send when relay not open; announce nonce generated length8, steady announce60000ms, subscription retry5333ms. Lines243–294 use explicit list via getRelays, real WebSocket, OK/EOSE/CLOSED/NOTICE and EVENT dispatch by subscription and x topic. EOSE only subscription sync, not room readiness; do not fake readiness. Lines295–328 root waits for batch flush; reference-count room signer and cleanup, publish announcement or signal content. Protocol lines5–44 x tag, 60s since skew, ephemeral kinds20000–29999, canonical event hash [0,pubkey,created_at,kind,tags,content] and Schnorr signature. Fixture independently recomputes hash and bounds signature shape, no claim of signature authenticity. Core relay-manager lines18/127/179–181 exact configured urls or defaults, real WebSocket, send only when open; lines221–245 socket lifecycle close, lines268–331 pooled relay lease release/unpool, final close. No native resource proof from source. Fixture must support actual text frames, exact matching and ordering; no synthetic signaling success, no public relay protocol guarantee or claim of full Nostr compliance.

## 4. Next and holds

TR02.3 closed test-only lab profile validation before SDK import/join, independent positive/negative controls. Inspect actual runner globs before choosing standalone test leaf name; normal runner must not execute opt-in network experiment. TR02.4–5 bounded WebSocket and Nostr fixture, TR02.6 actual isolated browser harness only after per-run isolation proof. If host isolation cannot be confirmed at runtime, fail closed. No SDK runtime in this child, no release, production dependency promotion, public provider or gate closure. TR-A02 actual profile/SDK/egress still PARTIAL; Q05/Q06/PH04/M02 and Q07/Q08 holds unchanged.
