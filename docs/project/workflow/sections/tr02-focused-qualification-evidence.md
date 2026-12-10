# TR02.7 — Focused qualification evidence (interim ledger)

**Disposition: INCOMPLETE / TR02.6 BLOCKED on actual Chromium sandbox capability and actual SDK runtime; TR02.7 is not entered or closed. Q07/G1 and Q08/G2 BLOCKED; M02 OPEN; TR03 held.** This is an interim evidence preservation record at the already proposed TR02.7 leaf, not permission to advance the child sequence. [Entry and oracle](tr02-implementation-plan.md), [host preflight](tr02-host-preflight-evidence.md), [lab contract](tr01-controlled-lab-entry-contract.md).

Exact implementation candidate: `b50d024f0dd82bdcf4fc1a9ae1e5531b0e4bca4e`, tree `caaa9b009d9edcad6b072f2dff4de629222c9948`. Prior browser bundle and artifact proof refer to `627c3d73035d77a26794bd38fac86c4f0b05cb07`; the later host-only patch did not modify the browser generator or SDK lock. Main remains outside this evidence branch; no production dependency, workflow or runtime promotion.

## 1. Confirmed component evidence

All links are temporary qualification runs in this repository. Success is limited to the reported controls, not transitive approval of future runtime.

| Control | Run | Observed outcome |
| --- | --- | --- |
| LAB03 profile | [48527958429](https://github.com/djakuzi/build-and-break/actions/runs/48527958429) | 42/42 independent controls; 3 positives, 39 negatives |
| LAB04 WebSocket first attempt | [48533381946](https://github.com/djakuzi/build-and-break/actions/runs/48533381946) | FAIL 16/17; actual server-side disconnect event not awaited |
| LAB04 WebSocket corrected V2 | [48537449919](https://github.com/djakuzi/build-and-break/actions/runs/48537449919) | 24/24 runtime tests and lint PASS; formatting FAIL |
| LAB04 WebSocket V3 | [48537688669](https://github.com/djakuzi/build-and-break/actions/runs/48537688669) | 24/24, lint, format, baseline hashes and clean status PASS |
| LAB05 Relay V1 | [48538173575](https://github.com/djakuzi/build-and-break/actions/runs/48538173575) | 21/21 and lint PASS; formatting FAIL |
| LAB05 Relay V2 | [48538399346](https://github.com/djakuzi/build-and-break/actions/runs/48538399346) | 21/21, lint, format, baseline hashes and clean status PASS |
| LAB01 scratch bundle | [48539960524](https://github.com/djakuzi/build-and-break/actions/runs/48539960524) | Exact lock and 64/64 installed artifact bytes, Vite build 3 files / 518897 bytes; no SDK execution |
| LAB01 Chromium artifacts | [48540797845](https://github.com/djakuzi/build-and-break/actions/runs/48540797845) | Chromium 159.0.8154.6 revision1255, two measured executable hashes; no launch |
| Browser static V1/V2 | [48538993005](https://github.com/djakuzi/build-and-break/actions/runs/48538993005), [48539538052](https://github.com/djakuzi/build-and-break/actions/runs/48539538052) | Syntax/negative/lint PASS; format FAIL |
| Browser static V3/V4 | [48539742125](https://github.com/djakuzi/build-and-break/actions/runs/48539742125), [48541911275](https://github.com/djakuzi/build-and-break/actions/runs/48541911275) | Syntax, negative, lint, format, four baseline hashes and clean status PASS; V4 includes hardened host |
| LAB04–05 real wire integration | [48542971081](https://github.com/djakuzi/build-and-break/actions/runs/48542971081) | 2 real loopback sockets, 8 commands, 2 events, 3 deliveries, 0 rejects/errors/send failures; all sockets, peers, subscriptions and topics zero before forced teardown |

Scratch lock SHA256 `fbc09df5eb519446986d1c1bf3cf4c55cd5691c10394e09f6d791b07d4225e11`. Browser executable measured SHA256: Chromium `045558b2f167db04624e36d952496705418a85d87ff9b5fb55a8c40cc59201ae`; headless shell `24eb0a14de64ab0c9c2e283a5512ca817db64af8fd853cdb4d818f19a8e23b9b`. Subsequent sandbox attempts independently matched both executable hashes. Measurement is not independent publisher provenance. Fixture signature validation is shape only, not Nostr authentication. No real user data.

## 2. Host launcher corrections and evidence

| Attempt | Run | Actual disposition |
| --- | --- | --- |
| Launcher V1 | [48540501446](https://github.com/djakuzi/build-and-break/actions/runs/48540501446) | Guard/network/synthetic trace PASS, final counter assertion FAIL, cleanup0 |
| Launcher V2 | [48541504877](https://github.com/djakuzi/build-and-break/actions/runs/48541504877) | Guard/network PASS, exit124 at 240s, counter diagnostic NOT_RUN, cleanup0 |
| Launcher V3 | [48542597192](https://github.com/djakuzi/build-and-break/actions/runs/48542597192) | Child exit0; 11 local packets, 5 denied ICMPv6 multicast / 280 bytes, no denied IPv4 or IPv6 unicast; FAIL strict zero-denied oracle, cleanup0 |
| IPv4-only dummy alternative | [48543338698](https://github.com/djakuzi/build-and-break/actions/runs/48543338698) | PASS: lo retains IPv6, lab0 IPv4 only; route counts 4/1, both reserved destinations errno101, 12 local packets, denied0, child exit0, four baseline hashes OK, cleanup0 |

V3 recorded the slow /usr socket scan independently of ptrace; causal attribution of the V2 timeout solely to ptrace is not established. The IPv4-only alternative changes only the disposable namespace lab0 setting before interface up; no host-wide sysctl/security relaxation and no weakened counter oracle. Synthetic isolation PASS does not waive per-attempt runtime readback. Firewall drop count zero is not proof of no unroutable attempts.

## 3. Native observer evidence (synthetic only)

| Control | Run | Actual disposition |
| --- | --- | --- |
| Syscall observer | [48541171357](https://github.com/djakuzi/build-and-break/actions/runs/48541171357) | PASS: connect3, sendto2, sendmsg1, unreachable2; clean |
| Explicit destination | [48542307144](https://github.com/djakuzi/build-and-break/actions/runs/48542307144) | PASS: 12 operations in nine classes, including four explicit outside destinations and two connected-or-unnamed; clean |
| Connected destination | [48544132403](https://github.com/djakuzi/build-and-break/actions/runs/48544132403) | PASS: 9 connected inet, 2 unnamed denied, 1 Unix socket; clean |
| Combined parent/descendant/cgroup exclusion | [48544834546](https://github.com/djakuzi/build-and-break/actions/runs/48544834546) | PASS: 48/48 hook observations in 15 classes, same-namespace outside-cgroup control excluded; baseline and cleanup PASS |

No Chromium or SDK was observed in these controls. Hook counts are observations, not packets; no claim of complete native egress coverage until armed across the real workload, reconciled with kernel counters and unknown/loss disposition. Unix socket access requires separate containment proof; family classification alone cannot prove destination ownership.

## 4. Chromium capability blocker

| Attempt | Run | Actual disposition |
| --- | --- | --- |
| Sandbox V1 | [48543722335](https://github.com/djakuzi/build-and-break/actions/runs/48543722335) | Runtime gate PASS, first launch failed SANDBOX_OR_NAMESPACE, browsersStarted0, denied0, cleanup0 |
| Sandbox V2 diagnostics | [48544439260](https://github.com/djakuzi/build-and-break/actions/runs/48544439260) | Runtime gate PASS; outside-chroot userns exit0, inside-chroot userns exit1 permission denied; Chromium no usable sandbox, AppArmor/userns/zygote markers, no missing-library marker, browsersStarted0, denied0, cleanup0 |
| Private pivot-root alternative V1 | [48545311031](https://github.com/djakuzi/build-and-break/actions/runs/48545311031) | FAIL: post-pivot Python line11 empty /home and /run assertion, before any unprivileged work; child exit1, local0, denied0, cleanup0 |
| Private pivot-root diagnostics V2 | [48545921982](https://github.com/djakuzi/build-and-break/actions/runs/48545921982) | FAIL: pre-pivot home/run entries0; post-pivot home0/run1, socket or symlink entries0, exact 9/9 mounts; POST_PIVOT_RUN_NOT_EMPTY, child exit1, local0, denied0, cleanup0 |
| Private pivot-root correction V3 | [48546823043](https://github.com/djakuzi/build-and-break/actions/runs/48546823043) | Filesystem and userns PASS: exact9/9 mounts, old root detached, home/run empty, both userns probes exit0, runtime gate PASS; Chromium no usable sandbox, browsersStarted0, child exit1, local12, denied0, cleanup0 |
| Read-only sandbox policy inventory | [48547447917](https://github.com/djakuzi/build-and-break/actions/runs/48547447917) | PASS inventory only: AppArmor enabled, userns restriction1, userns clone1, max58121; loaded chrome (unconfined), profile attachment /opt/google/chrome/chrome with explicit userns rule; no separate headless-shell profile detected; no launch or policy change; baseline and clean PASS |

V2 observes AppArmor unprivileged userns restriction enabled, unprivileged_userns_clone enabled, max_user_namespaces55554. The within/outside chroot contrast localizes a compatibility blocker, not definitive proof of a specific AppArmor denial. New pivot-root hypothesis preserves existing AppArmor settings, capability drop, no-new-privs, network namespace, exact firewall rules and strict deny oracle. Its temporary workflow detaches old root and checks mount allowlist before unprivileged work; new userns positive is prerequisite for browser launch. No security bypass, no SDK execution. If alternative cannot meet the same boundary, stop and retain BLOCKED rather than weaken controls.

## 5. Remaining gate and next action

LAB01 component artifact checks PASS, LAB02 synthetic capability PASS (runtime repetition required), LAB03–05 component controls PASS. LAB06–08 actual two-process SDK identity/route/bidirectional byte exchange NOT_RUN. LAB09 actual workload HTTP/WS and native network observation NOT_RUN. LAB10 actual SDK leave and pending custody NOT_RUN; only relay fixture cleanup proven. TR02.6 remains incomplete; TR02.7 focused qualification, TR02.8 regression, TR02.9 scoped review and TR02.10 integration remain incomplete. No automatic gate closure, no Q07/Q08 or M02 completion, no TR03 advancement.

V1 failure maps to the exact Python line11 combined empty-directory assertion; the prior mount allowlist, private propagation, read-only /usr and absence of named host socket checks were not the reported failure. V2 localizes the failure to one new entry in /run, not /home or the mount allowlist. Its origin is not yet established. The V3 hypothesis is util-linux mount bookkeeping during old-root detach; use umount --no-mtab --lazy in the private mount namespace only, retain exact mountinfo, empty-directory, capability and firewall oracles, and classify the expected /run/mount directory without deleting unexpected content. This is the second bounded correction of the pivot-root filesystem hypothesis; if it fails, review rather than automatically retry. No browser or user namespace capability was reached in V1/V2. Separately, before actual SDK admission, audit inherited descriptors for directories and other handles referring to the detached root; a socket-only check is insufficient to establish this boundary.

Static lifecycle recheck of the pinned core relay-manager.mjs lines259–321 confirms reference-counted lease release, unpool and closeRelay callback on last lease. Nostr index.mjs lines12–13 invokes batcher cleanup in the close callback. This is source evidence only; retain LAB10 graceful release oracle without assuming the actual leave path reaches it.

V3 completes the bounded filesystem correction: exact9/9 mounts, empty /home and /run, successful userns probes under dropped privileges, and successful same-namespace runtime gate. The no-mtab detach removes the observed directory regression, although the exact V2 directory identity was not logged. The remaining Chromium sandbox failure persists even when the generic userns probe succeeds. This disproves generic userns availability as a sufficient browser capability oracle. No further blind browser retry or host security policy relaxation. Review existing executable-specific AppArmor profiles by read-only inventory; no claim that a compatible approved profile exists, and no policy change is authorized by this ledger.

Policy inventory confirms an existing Chrome executable-specific attachment but does not establish a compatible approved attachment for the pinned Playwright Headless Shell. Do not copy/rename the binary to impersonate an attachment, disable AppArmor or sandbox, add setuid privilege, relax capability bounds, or silently change browser version. Generic userns success does not prove Chromium sandbox availability. Exact existing environment is BLOCKED at TR02.6; no further blind attempts. A compatible independently approved isolated runner/configuration preserving executable identity, exact artifact pins, filesystem and network boundary, Chromium sandbox, privilege drop and native observer proof is required before runtime resume. Material security/runner changes require reviewed change control. TR07 dated provider policy research is independent per 8.14 and can proceed as research only, not provider authorization or TR03/TR08 activation. A successful capability run still requires independent runtime-native observation, exact scratch artifact reconstruction, two distinct sandboxed browsers, bounded exchange and graceful/containment reconciliation. If any prerequisite fails, preserve evidence and retain holds. This interim ledger modifies documentation only; all cited runtime candidates remain exact immutable commits. No new qualification workflow integrated.
