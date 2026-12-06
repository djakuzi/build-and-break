# 5.17 — Networking Technologies

**Проект:** Rivet Paradox.
**Дата исследования:** 2026-12-06.
**Статус:** WebRTC + Trystero выбран условно; публичная связность и delivery semantics ожидают подтверждения.
**Основания:** [Project Plan](../00-project-plan.md), [Concept](../01-concept-design.md), [GDD Review](../02-game-design/19-gdd-review.md), [MVP](../02-game-design/17-mvp.md), [Plan](00-tech-stack-plan.md), [Requirements](01-technical-requirements.md), [Platform](02-target-platform.md), [Engine Strategy](04-game-engine-strategy.md), [Simulation](09-simulation-technologies.md), [Input](13-input-technologies.md), [Storage](16-storage-and-serialization.md).

## 1. Цель и границы

Технологии P2P на двух игроков по коду/ссылке, без обязательной регистрации, собственного backend, выделенного игрового сервера, серверной БД и обязательных расходов. Solo работает без сетевой инициализации после доступности приложения и ресурсов. Game знает участников и действия, но не источник данных, сеть, комнаты, роли транспорта или протокол. Выбор технологии не означает выбор authority, алгоритма синхронизации, rollback, lockstep, wire schema или окончательной архитектуры. Не устанавливать зависимости и не разворачивать инфраструктуру.

## 2. Сравнение

| Вариант | Транспорт | Discovery / инфраструктура | Решение |
| --- | --- | --- | --- |
| Trystero 0.27.0 | WebRTC DataChannel | Public Nostr relays, default STUN | Conditional primary |
| Native WebRTC | WebRTC DataChannel | Need signaling integration | Reserve for delivery control |
| PeerJS | WebRTC DataChannel | Free PeerServer Cloud or own server | Reserve, no SLA assumed |
| WebSocket/Socket.IO | Client-server | Requires server endpoint | Not primary P2P |
| Managed backend / dedicated server | Varies | Account, backend, ongoing service | Not selected |

Сравнение качественное, не benchmark. Trystero@0.27.0 (MIT) — кандидат; официальный latest release от 2026-11-11. 0.27 wire incompatible with 0.26.x. Не считать публичный signaling сервисом с гарантированной доступностью. Не доказано, что Trystero подходит для всех требований delivery будущего протокола.

## 3. Реестр решений

| ID | Область | Направление |
| --- | --- | --- |
| TS-NT01 | Transport Strategy | WebRTC DataChannel + Trystero conditional selection |
| TS-NT02 | Version Compatibility | Pinned 0.27.0 and explicit compatibility gate |
| TS-NT03 | Game Independence | Source-agnostic independent Game |
| TS-NT04 | Solo Independence | Network initialized only for multiplayer |
| TS-NT05 | Signaling | Public Nostr relays primary |
| TS-NT06 | Signaling Fallback | Explicit reserve strategy selection |
| TS-NT07 | ICE and STUN | ICE with default STUN candidates |
| TS-NT08 | TURN and Cost | No mandatory TURN, explicit optional future fallback |
| TS-NT09 | Invitations | Unpredictable invite and explicit admission |
| TS-NT10 | Identity and Seats | Separate participant identity and endpoint admission |
| TS-NT11 | Message API | Trystero actions as external transport adapter |
| TS-NT12 | Delivery Semantics | Delivery requirements before protocol selection |
| TS-NT13 | Serialization | Bounded application messages and validated data |
| TS-NT14 | Backpressure and Bulk | Bounded queues and transfer admission |
| TS-NT15 | Security and Trust | Encrypted transport with untrusted peers |
| TS-NT16 | Lifecycle and Recovery | Explicit connection and session lifecycle |
| TS-NT17 | Diagnostics | Measured network health without sensitive logging |
| TS-NT18 | Execution and Hosting | Static HTTPS host with external transport lifecycle |
| TS-NT19 | Feasibility Gates | Real two-computer network test matrix |
| TS-NT20 | Scope and Decision Gate | Technology choice only, architecture and protocol deferred |

## 4. Решения

### 5.17.1. Transport Strategy (TS-NT01)

- A. Dedicated authoritative server.
- B. WebSocket game server.
- C. Custom peer discovery and RTC only.
- D. WebRTC DataChannel + Trystero conditional selection.

**Принято:** D. Выбрать WebRTC RTCDataChannel как транспорт, trystero@0.27.0 (MIT) как основной кандидат discovery/session/message adapter. PeerJS — резерв с PeerServer Cloud, raw WebRTC — резерв при необходимости полного контроля channels. WebSocket/Socket.IO не основной игровой транспорт: требуют серверного endpoint. Не устанавливать несколько библиотек. Подтверждение пригодности — 7/8/11/13.

### 5.17.2. Version Compatibility (TS-NT02)

- A. Use latest dynamically.
- B. Mix 0.26 and 0.27 peers.
- C. Assume compatible game builds from library version.
- D. Pinned 0.27.0 and explicit compatibility gate.

**Принято:** D. Официальный release 0.27.0 от 2026-11-11, npm stable на 2026-12-06, MIT. Release вводит несовместимый с 0.26.x wire protocol, отдельные userId/peerId и новые API подписок. TypeScript >=5.0 документирован; не считать подтверждённой совместимость TS7/TS6, Vite и всех transitive deps. Проверить exact manifest, exports, types, license notices в 5.19/5.22/9. Отдельно проверять app protocol/build/catalog compatibility; несовместимые peers не допускаются к игровым операциям. Не использовать устаревшие примеры trystero/<strategy>.

### 5.17.3. Game Independence (TS-NT03)

- A. Game imports Trystero.
- B. Game knows host/client and local/remote player.
- C. Game handles room and reconnect.
- D. Source-agnostic independent Game.

**Принято:** D. Game знает участников, игровые полномочия, действия, состояние, время, результаты, controlled update/capture/restore и собственную историю. Ничего не знает о roomId, peerId, userId Trystero, signaling, transport, network role, packets, latency, UI или источнике данных. Внешняя интеграция связывает допущенного участника с предметным ID и проверяет актуальность сессии. Game проверяет игровые инварианты одинаково для всех источников. Не добавлять isHost/isRemote/networkMode в Game. Точные контракты — 6; authority, synchronization — 7.

### 5.17.4. Solo Independence (TS-NT04)

- A. Solo joins private room.
- B. Initialize signaling on app start.
- C. Require internet for Game bootstrap.
- D. Network initialized only for multiplayer.

**Принято:** D. Solo работает без сетевой инициализации и внешних сетевых сервисов после доступности нужного приложения/ресурсов. Trystero room создаётся только при явном multiplayer intent; lazy import — кандидат для внешней интеграции. Отказ signaling/STUN не блокирует solo. Не обещать cold-cache offline startup. Проверить отсутствие попыток открытия relay/ICE connections при solo, включая переходы из меню.

### 5.17.5. Signaling (TS-NT05)

- A. Own matchmaking server required.
- B. Firebase mandatory.
- C. Manual SDP copy as normal UX.
- D. Public Nostr relays primary.

**Принято:** D. Root package trystero defaults to Nostr; публичные relay по документации работают без API keys, default redundancy 5. Они нужны для discovery/SDP/ICE, не для игровой симуляции. Публичные endpoints могут быть недоступны, rate-limited или измениться, SLA не обещается. Зафиксировать actual defaultRelayUrls и terms/limits pinned release в 5.19/7/9; не утверждать текущую доступность endpoints без теста. Конфиг relay URLs контролируемый, не arbitrary URL из invitation. Не вводить криптовалюты, Nostr accounts или публичное игровое состояние.

### 5.17.6. Signaling Fallback (TS-NT06)

- A. Install all strategies.
- B. Automatically choose different strategy per browser.
- C. Assume signaling fallback replaces TURN.
- D. Explicit reserve strategy selection.

**Принято:** D. @trystero-p2p/mqtt и @trystero-p2p/torrent — резервные стратегии (public broker/tracker), PeerJS Cloud — другой резерв. Supabase/Firebase требуют внешнего проекта, self-hosted ws relay — собственной инфраструктуры; не выбраны. Не переключать независимо на разных peers без согласованной discovery policy, они должны использовать совместимую стратегию. Проверить terms, browser access, limits, privacy и устойчивость выбранной пары endpoints. Не обходить rate limits и не считать relay redundancy гарантией.

### 5.17.7. ICE and STUN (TS-NT07)

- A. Direct IP manually.
- B. Assume STUN always connects.
- C. Treat STUN as gameplay relay.
- D. ICE with default STUN candidates.

**Принято:** D. Использовать ICE, browser candidate checks и STUN из Trystero defaults (официальная документация называет Google и Cloudflare). Проверить фактический список iceServers pinned release, условия использования, работоспособность UDP/IPv4/IPv6. ICE выбирает viable route; LAN успех не доказывает соединение из разных сетей. Trickle ICE — default Nostr candidate; не менять настройки без причины. Signaling success не равен RTC connection success. Не утверждать конкретный процент успешных соединений.

### 5.17.8. TURN and Cost (TS-NT08)

- A. Hardcode shared paid TURN credentials.
- B. Assume universal free TURN.
- C. Deploy own coturn now.
- D. No mandatory TURN, explicit optional future fallback.

**Принято:** D. Начальный MVP path без обязательного TURN. При ICE failure сообщать ограничение и оставлять solo; не обещать соединение в любых сетях. turnConfig предусмотрен библиотекой. Cloudflare Realtime TURN — изученный вариант: FAQ 2026-07-14 указывает free tier 1000 GB, далее $0.05/GB egress; общая квота SFU/TURN, уточнить billing period/terms до использования. Документация credential generation требует доверенного сервиса с TURN key secret. Не публиковать API token, master secret или постоянные платные credentials в bundle, не подключать платный provider, не создавать endpoint/аккаунт. coturn/self-hosted требует эксплуатации. Optional managed TURN или credential service — только отдельное согласование изменения инфраструктуры/затрат. Public STUN не заменяет TURN.

### 5.17.9. Invitations (TS-NT09)

- A. Public sequential room IDs.
- B. Use permanent account IDs.
- C. Room name alone guarantees access.
- D. Unpredictable invite and explicit admission.

**Принято:** D. Приватная комната по коду/ссылке без регистрации, crypto.getRandomValues/Web Crypto для high-entropy invite secret. Кандидат opaque room/invite token не менее 128 бит энтропии для ссылки; короткий удобный код, если нужен, требует отдельной threat model (не обещать равноценную защиту). Trystero password — кандидат shared secret для signaling; appId и roomId сами по себе не защищают угадываемую комнату. URL fragment — кандидат передачи секрета вне HTTP request, но не защищает от JS/history/copy/screenshots. Не логировать secret и не включать его в telemetry. Exact link/code, admission, expiry/reuse и UX — 6/7.

### 5.17.10. Identity and Seats (TS-NT10)

- A. Peer ID equals player ID.
- B. Persistent account mandatory.
- C. maxUsers guarantees global exclusive seat.
- D. Separate participant identity and endpoint admission.

**Принято:** D. В 0.27 userId может сохраняться в IndexedDB и разделяться вкладками, peerId соответствует endpoint. Предпочесть identity:'none' как стартовый кандидат для сессии без обязательного persistence; последствия reload/reconnect изучить в 7. Persistent local identity — альтернативная возможность, не доказательство личности человека. maxUsers:2 — advisory locally enforced cap, не глобальная атомарная блокировка и не защита от нескольких tabs; считать допустимых игровых участников отдельно, выбрать один актуальный endpoint на участника. Reject third/unknown/stale endpoints. Не импортировать библиотечные ID в Game как обязательную предметную identity. Роли, admission race и reconnection binding — 7.

### 5.17.11. Message API (TS-NT11)

- A. Use makeState as authoritative Game state.
- B. Use shared LWW to resolve physics.
- C. Every action namespace is separate RTC channel.
- D. Trystero actions as external transport adapter.

**Принято:** D. Использовать makeAction/onMessage/send и при необходимости request для внешней передачи JSON/binary. makeState/makeUserState могут быть кандидатами для lobby presence only; не использовать LWW state как замену Game, simulation synchronization или правилам authority. Логические action namespaces не считаются независимыми RTCDataChannel. send resolved означает завершение локальной отправки, не принятие действия Game и не гарантию удалённого применения; broadcast без peers может сразу завершиться. Подтверждения, idempotency, sequence/epoch и message semantics — 7. Не утверждать конкретные API Game.

### 5.17.12. Delivery Semantics (TS-NT12)

- A. Assume all messages must be reliable ordered.
- B. Assume unreliable channels exist in Trystero.
- C. Retry every failed action.
- D. Delivery requirements before protocol selection.

**Принято:** D. Native RTCDataChannel поддерживает ordered, maxRetransmits или maxPacketLifeTime (последние два взаимоисключающие). Критичные команды/результаты, replaceable frequent data и bulk transfers имеют разные требования. Не подтверждён документами Trystero 0.27 публичный API для произвольного выбора reliability/order на отдельный игровой поток; это условие пригодности, проверить pinned source и реальный loss/jitter. Не считать makeAction независимым transport QoS. Если reliable path достаточен, не добавлять unreliable канал заранее; если требования 7 не достигаются, raw WebRTC/другой adapter вместо принудительного обхода. Никаких окончательных channel configs, prediction/rollback/lockstep сейчас.

### 5.17.13. Serialization (TS-NT13)

- A. Send full native Rapier snapshots to strangers.
- B. Serialize entire Vue/ECS state.
- C. Select binary protocol before networking design.
- D. Bounded application messages and validated data.

**Принято:** D. JSON-compatible data и Uint8Array доступны через Trystero; конкретный wire format — 7, не повторять Blueprint JSON как обязательный сетевой формат. Zod (5.16) кандидат envelope/schema checks, Game — semantic/context checks. Не принимать произвольные native physics bytes от remote peer (TS-SS17); согласовать безопасное state representation и controlled update/restore. No runtime object serialization, eval or arbitrary imports. Separate protocol version and library wire version. Bounds before expensive work; validate finite numbers, lengths, IDs, message types, dependencies, sender and session context.

### 5.17.14. Backpressure and Bulk (TS-NT14)

- A. Queue unlimited reliable snapshots.
- B. Send 256 MiB transfers by default.
- C. Chunking guarantees low latency.
- D. Bounded queues and transfer admission.

**Принято:** D. MDN bufferedAmount/low threshold and negotiated SCTP maxMessageSize are native tools; large transfers may create HOL blocking. Trystero docs describe inline payloads up to 16 KiB, larger chunked/pace, default concurrent receive budget 256 MiB, onReceive approval for chunked transfer and AbortSignal. Не принимать default as app budget; initial hypothesis maxReceiveBytes 4 MiB aggregate bulk, no unsolicited file transfers, explicit per-kind size/rate/count/deadline limits and early validation. 4 MiB is candidate, not snapshot size guarantee. Register receive handlers before send, bound pending sends, avoid mutating binary buffer until send settles; verify inline and chunked bounds separately. Exact queue priorities, replacement/drop policies, size/rate caps — 7/5.21. Do not blindly drop required actions or promise chunking eliminates head-of-line blocking.

### 5.17.15. Security and Trust (TS-NT15)

- A. Encryption equals anticheat.
- B. Trust all authenticated peers.
- C. Client contains backend secrets.
- D. Encrypted transport with untrusted peers.

**Принято:** D. RTCDataChannel DTLS protects data in transit, Trystero password/signaling encryption and identity can assist admission. Peer is still untrusted; modified browser client can lie about local state, manipulate inputs, refuse delivery or cheat. Validate allowed participant/actions, bounds and relevant rules, avoid trusting peer-reported results blindly; exact authority model 7. No full anti-cheat, global rank integrity, trusted host guarantee or secret in shipped frontend. Do not expose hidden information via broad snapshots. No microphone/camera/voice chat or mandatory telemetry. Direct connection can expose network addresses to other peer; public relay observes connection metadata, not guaranteed anonymity.

### 5.17.16. Lifecycle and Recovery (TS-NT16)

- A. Reconnect means same game session.
- B. Local menu pauses peer.
- C. Auto-retry every mutation after timeout.
- D. Explicit connection and session lifecycle.

**Принято:** D. Separate relay available, discovery, ICE/data open, admission, compatible/ready game session, interrupted, closed and errors. Trystero onError/ActionError, presence events, unsubscribe/AbortSignal, await room.leave() and owner cleanup. Reconnect/disconnected ICE may be transient; do not assert precise cause without evidence. Stale callbacks and old endpoint actions rejected by external context. Neutralize local controls on interruption as 5.13; delivery failure cannot guarantee remote neutralization, explicit held-action expiration/failure policy in 7. No automatic host migration/rejoin/replay guarantee, no global pause from local menu. Game history remains independent.

### 5.17.17. Diagnostics (TS-NT17)

- A. Ping equals one-way latency.
- B. Log raw SDP/IPs and secrets.
- C. Use browser online status as connection proof.
- D. Measured network health without sensitive logging.

**Принято:** D. room.ping for application RTT, underlying direct RTCPeerConnection via room.getPeers()[peerId].connection and getStats for candidate pair/type and available byte/RTT metrics. Distinguish signaling reachability, ICE path/direct vs relay, RTT, jitter/loss proxies, queue/transfer sizes, simulation latency and application acknowledgements. Do not divide RTT by 2 and label measured one-way latency. Statistics availability varies; do not assume RTP packet loss fields apply to data channel. Redact IPs, SDP, invite secrets and payloads; diagnostics local by default. No fixed latency SLA yet.

### 5.17.18. Execution and Hosting (TS-NT18)

- A. Require own signaling endpoint on Pages.
- B. Start service worker for networking.
- C. Transport in Game Worker required.
- D. Static HTTPS host with external transport lifecycle.

**Принято:** D. GitHub Pages delivers bundled app; actual P2P in browsers. No mandatory COOP/COEP/SAB, server functions or backend DB. Web Crypto/RTC availability check on target browsers. Trystero external host owns connection, may forward compact validated participant data to Game Worker if chosen (5.9); no RTC objects in Game. Base path/invitation links verified later, no external CDN needed for runtime package. External relay/STUN use explicitly documented. No automatic external service registration or deployment.

### 5.17.19. Feasibility Gates (TS-NT19)

- A. Only localhost test.
- B. Assume library docs prove P2P.
- C. Declare unsupported networks solved.
- D. Real two-computer network test matrix.

**Принято:** D. Test independent devices across LAN and different ISPs/home/mobile/CGNAT/VPN/restrictive networks, Chrome/Edge/Firefox and secondary Safari (5.2), same vs separate profiles/tabs, incompatible versions, third peer, relay partial/total failure, ICE failure, reconnect, background, lost/stale actions, large payloads, congestion and cleanup. Simulate latency/jitter/loss with controlled impairment; test actual public signaling and direct routes only after approval. TURN tests only with authorized infrastructure, no credential embedding. Measure connection success by tested cases, setup time, RTT/queue/memory/throughput and user-visible failure. Stage 7 requirements, 8 priorities, 11/13 experiments.

### 5.17.20. Scope and Decision Gate (TS-NT20)

- A. Choose host authority now.
- B. Adopt deterministic lockstep now.
- C. Implement networking prototype now.
- D. Technology choice only, architecture and protocol deferred.

**Принято:** D. Не утверждать host-authoritative, distributed authority, lockstep, snapshot sync, prediction, reconciliation, rollback, tick/message rates, host migration, late join, wire schemas or final network budgets. 6 определяет Game contracts and independent integration; 7 chooses network model/protocol and re-evaluates Trystero feasibility; 8 schedules tests; 5.21 budgets candidates. If public relay or transport semantics fail, consider reserves or request explicit change of infrastructure/requirements. Do not silently introduce paid backend or remove multiplayer. No source code, dependencies, accounts, services, CI/CD or prototypes changed at 5.17.

## 5. Инфраструктурная матрица

| Сервис | Роль | Обязательность / стоимость |
| --- | --- | --- |
| GitHub Pages | Static app/assets delivery | Existing baseline; limits 5.2 |
| Public Nostr relays | Discovery/signaling | Primary candidate, no account/API key per docs, availability/terms unverified |
| Google/Cloudflare STUN | ICE candidates | Library defaults per docs; exact endpoints/terms and practical availability later |
| Direct WebRTC | Game data | Preferred connection; depends on actual network path |
| TURN | Encrypted packet relay | Optional; not configured or provisioned |
| Cloudflare Realtime TURN | Managed TURN alternative | Documented 1000 GB free tier then $0.05/GB egress; credential service needed; not selected |
| coturn | Self-hosted alternative | Requires hosting/operations; not selected |
| MQTT/BitTorrent | Alternative discovery | Reserve; public endpoint conditions not verified |
| PeerServer Cloud | Alternative discovery | Free signaling per PeerJS FAQ; no TURN or SLA guarantee inferred |

No mandatory expenses by selected baseline; no universal connectivity claim. Public relay and STUN providers are external infrastructure, not own game backend. No service terms or individual endpoint availability independently tested. No credentials, account creation, deployment or billing activation. Concrete endpoints from pinned package, provider terms, and external-service inventory to verify in 5.19/7/9.

## 6. Conceptual responsibility boundaries (not architecture)

Browser A ↔ public signaling ↔ Browser B; ICE uses STUN, optional TURN if configured; RTCDataChannel carries application messages directly or over TURN. In each browser external network/session integration maps admitted endpoint to participant and uses independent Game operations. Game never imports transport, knows only domain participants and state. Solo uses the same Game without joining any room. This does not choose the authority model or require every peer to execute identical simulation. Independent local state ownership is not network authority.

## 7. Candidate parameters and capability gates

| Parameter | Starting candidate / status |
| --- | --- |
| Participants | 2; app admission plus advisory maxUsers:2 |
| Library | trystero@0.27.0, exact version verified on installation |
| Discovery | Nostr default redundancy 5, actual endpoints inspected later |
| Identity | Ephemeral identity:'none' candidate; reconnection policy deferred |
| Invite entropy | >=128 bits for opaque link secret candidate, short code assessed separately |
| Native message size | Negotiated SCTP maxMessageSize; no universal limit assumed |
| Trystero inline size | Documented 16 KiB, not an app packet budget |
| Concurrent bulk receive | 4 MiB candidate instead of documented default 256 MiB; verify feasibility |
| Delivery modes | Native supports ordered/partial reliability; Trystero per-stream configurability unconfirmed |
| Tick/send frequency, RTT threshold, timeout | Not set; 7/5.21 |
| TURN | Not mandatory/configured |

Numbers other than agreed two participants and documented library defaults are independently proposed test hypotheses. Do not equate maxUsers with secure global admission, payload cap with total heap budget, successful send with remote application, or transport encryption with gameplay integrity. No native solver snapshot from an untrusted peer by default.

## 8. Future test matrix

| Scenario | Criterion |
| --- | --- |
| Solo | No room/relay/STUN initialization, full Game available after resources |
| Real peers | Two independent computers, LAN and distinct internet networks |
| Browser matrix | Primary Chromium/Gecko, secondary Safari, HTTPS Pages |
| NAT | Home/cellular/CGNAT/VPN/firewall cases; report actual direct/relay outcomes |
| Signaling | Partial/total relay failure, rate limits, incompatible config |
| Admission | Secret, third user, same user multiple tabs, concurrent joins, stale endpoint |
| Compatibility | Mismatched app/catalog/library versions fail safely |
| Delivery | Ordered/loss behavior, RTT/jitter, backpressure, burst and bulk interference |
| Validation | Malformed/oversized/unknown messages, wrong sender/context, no unsafe WASM restore |
| Lifecycle | Join/leave, disconnect/reconnect, background, late callbacks, no stuck input |
| Isolation | Game tests without network, no transport IDs or roles in core |
| Security | No embedded service secrets, no leaked hidden state or sensitive diagnostic data |
| Performance | Setup time, tested success rate, queue/memory, bytes/sec and p95 RTT |
| Failure UX | Accurate available error reason; retry/solo without false success |

All tests planned, not run. Stage 7 determines requirements, stage 8 prioritizes, stages 11/13 perform practical checks. No infrastructure or source code changes.

## 9. Sources

Documentary research 2026-12-06; public documentation does not establish endpoint availability or actual runtime compatibility.

| ID | Source | Evidence |
| --- | --- | --- |
| N01 | [Trystero npm versions](https://www.npmjs.com/package/trystero?activeTab=versions), [releases](https://github.com/dmotz/trystero/releases) | 0.27.0, MIT, breaking changes, TS >=5 |
| N02 | [Getting started](https://trystero.dev/docs/getting-started/) | joinRoom, default discovery |
| N03 | [Signaling & relays](https://trystero.dev/docs/signaling-strategies/) | Nostr, fallback packages, public relay limitations |
| N04 | [TURN and troubleshooting](https://trystero.dev/docs/connections/) | Google/Cloudflare STUN, turnConfig, ping, rtcConfig, failure |
| N05 | [Identity and room access](https://trystero.dev/docs/identity/) | user/peer separation, identity modes, password, advisory maxUsers |
| N06 | [Actions and files](https://trystero.dev/docs/actions/) | Payloads, send semantics, inline/chunked, receive bounds |
| N07 | [Shared state](https://trystero.dev/docs/state/) | Built-in state semantics; not Game authority |
| N08 | [PeerJS FAQ](https://peerjs.com/client/faq), [getting started](https://peerjs.com/client/getting-started) | Free signaling alternative |
| N09 | [WebRTC peer connections](https://webrtc.org/getting-started/peer-connections), [TURN](https://webrtc.org/getting-started/turn-server) | ICE and fallback |
| N10 | [MDN Using data channels](https://developer.mozilla.org/en-US/docs/Web/API/WebRTC_API/Using_data_channels) | DTLS, message size, HOL blocking |
| N11 | [createDataChannel](https://developer.mozilla.org/en-US/docs/Web/API/RTCPeerConnection/createDataChannel) | Ordered/retransmit/lifetime options |
| N12 | [bufferedAmount](https://developer.mozilla.org/en-US/docs/Web/API/RTCDataChannel/bufferedAmount), [send](https://developer.mozilla.org/en-US/docs/Web/API/RTCDataChannel/send) | Buffer and errors |
| N13 | [ICE connection state](https://developer.mozilla.org/en-US/docs/Web/API/RTCPeerConnection/iceConnectionState), [candidate pair stats](https://developer.mozilla.org/en-US/docs/Web/API/RTCIceCandidatePairStats) | State and route diagnostics |
| N14 | [Cloudflare TURN FAQ](https://developers.cloudflare.com/realtime/turn/faq/), [credentials](https://developers.cloudflare.com/realtime/turn/generate-credentials/) | Free tier, egress pricing and trusted credential generation |

Exact default relay URLs, STUN URLs, terms and reachability not independently verified; use pinned package inspection before practical connection tests. Public documentation did not establish configurable per-action reliability/ordering in Trystero; critical capability gate. npm package main URL could not be opened directly, version/MIT license corroborated using npm versions page and GitHub release. No empirical benchmark.

## 10. Risks

| ID | Risk | Priority | Stages |
| --- | --- | --- | --- |
| TS-NTR01 | Direct connectivity unavailable across restrictive networks without TURN | Critical | 7, 8, 11, 13 |
| TS-NTR02 | Public signaling availability, terms or rate limits | Critical | 5.19, 7, 11 |
| TS-NTR03 | Trystero delivery semantics / HOL blocking incompatible with game requirements | Critical | 7, 8, 11 |
| TS-NTR04 | Network-specific dependency or role leaks into Game | Critical | 6, 12 |
| TS-NTR05 | Malformed remote data or unsafe physics snapshot restore | Critical | 6, 7, 11, 13 |
| TS-NTR06 | Unauthorized/third endpoint, multi-tab or stale admission | High | 7, 11, 13 |
| TS-NTR07 | Cheating / hidden state leakage, false trust in encryption | High | 7, 12, 13 |
| TS-NTR08 | Backpressure, unbounded memory, stale data and bulk contention | High | 5.21, 7, 11 |
| TS-NTR09 | TURN credentials exposed or unexpected expenses | High | 7, 9, 15 |
| TS-NTR10 | Incompatible library, protocol or catalog versions | High | 5.19, 7, 9 |
| TS-NTR11 | Disconnect/reconnect and stuck participant intentions | High | 7, 11, 13 |
| TS-NTR12 | Background throttling, cross-browser and real-device discrepancies | High | 7, 11, 13 |
| TS-NTR13 | Sensitive address/invite data exposed in diagnostics | High | 7, 12 |
| TS-NTR14 | Solo accidentally initializes external network services | High | 6, 11, 13 |

Все риски открыты. Do not silently relax agreed requirements, enable paid infrastructure, or remove multiplayer to close a risk. If direct-only baseline fails feasibility, review reserve options and explicitly agree any changed infrastructure constraint.

## 11. Итог

20 решений TS-NT01–TS-NT20. WebRTC DataChannel + trystero@0.27.0 (MIT), public Nostr signaling and documented default STUN, conditional selection with no mandatory TURN. PeerJS/raw WebRTC reserves. Game entirely independent of network and owns its own state/history. Library/version, signaling choice, provisional invitation/identity/receive-budget directions independently selected. No network authority/model, synchronization algorithm, exact wire schema, message rates or final network budget selected. Actual endpoint availability, per-stream transport semantics and real connectivity remain unverified. No tests, source code, dependency installation, service registration, infrastructure or billing changes.

Этап 5: 17/22 (77,27%), 318 решений суммарно, 18 документов с планом. Следующий — 5.18 Localization & Accessibility после сообщения «Дальше».
