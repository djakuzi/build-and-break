# DC08.7K — Neutral/revocation focused qualification evidence

**Disposition:** focused PASS for bounded private qualification; full regression and final review pending. Integrated baseline f410dec8f6fcdf98e6e6f3ad894dcbf321706f1d; exact qualified source 4e9dd59a1dd35efd98419f75e9aa781fb5328c60. Documentary write only; no tests rerun by this write. [Lease and oracle](dc08-qualification-plan.md), [implementation plan](dc08-implementation-plan.md), [physical sessions](dc08-physical-input-session-contract.md), [browser contract](dc08-browser-source-lock-contract.md).

| Attempt | Exact source | Temporary workflow commit | Run / job | Gates / named executions |
| --- | --- | --- | --- | --- |
| V1 | fa979c479084d57fbbffceb0e13a3e519c2ead55 | b0a10fe9f74ff0edb2cb8701b450d0c532499137 | [48424543846](https://github.com/djakuzi/build-and-break/actions/runs/48424543846) / 148734490301 | FAIL 7/10; 331/336 |
| V2 | 6742f9e3c65dcb41c03811dac2c2fad925759b0c | 4e10ae51955df5bccaac70afddabd8e06c49d05a | [48425883589](https://github.com/djakuzi/build-and-break/actions/runs/48425883589) / 148739262619 | FAIL 8/10; 334/336 |
| V3 | 4e9dd59a1dd35efd98419f75e9aa781fb5328c60 | 5b7337478957bdb7d4e36ebcd5f98443fd6274c0 | [48426408950](https://github.com/djakuzi/build-and-break/actions/runs/48426408950) / 148741089806 | PASS 10/10; 336/336 |

Decoded logs 653868, 475648, 357053 characters respectively inspected. Ubuntu24.04, Node24.23.0, npm11.21.3; pinned TS6.0.3, Vite8.4.1, Playwright1.65.2, Chromium159.0.8154.6, fast-check4.10.2. Exact checkout and environment, unchanged lock hash, npm ci and clean-tree assertions passed.

| Gate (ordered) | V1 exit | V2 exit | V3 exit |
| --- | ---: | ---: | ---: |
| dc08-game-neutral | 1 | 0 | 0 |
| dc08-client-input | 1 | 1 | 0 |
| typecheck-game | 0 | 0 | 0 |
| typecheck-client | 0 | 0 | 0 |
| typecheck-tests | 0 | 0 | 0 |
| architecture-foundation | 0 | 0 | 0 |
| architecture-actual | 0 | 0 | 0 |
| lint | 0 | 0 | 0 |
| format | 1 | 1 | 0 |
| format-projections | 0 | 0 | 0 |

## Corrections and retained negative evidence

V1 G036 capacity oracle used three 768-byte held commands against 2048 normal bytes; corrected to two held commands plus 512-byte remove, leaving the 512-byte reserve for neutralizeHeld without FIFO leapfrog (44c0c6a). B008 exposed capturing Window blur observing descendant blur and clearing physical down; noncapturing Window blur retains element focusout suppression (bfca45c). I100 request missing in both runtimes; exact suppressed down/current scope guards and additional denial/duplicate/reentry assertions (d23d899, 1ca23b3) did not alone resolve it. Native probe V1 observed target and none but no change events, FAIL releaseOrChangeNotConfirmed; await trusted acquisition event and subsequent release event, record final in-page evidence before target removal (a628a11). V2 confirms G036, B008 and native PASS, I100 still FAIL. Root cause: normalized press rejected repeat=true for nonkeyboard identities despite source suppression using this bit; c2c0bc2 accepts exact validated mouse suppression without activating sessions, I094 extends both actual adapter routes (4e9dd59). No Game production change or capacity relaxation. V1 22 format projections; 18 unchanged leaves applied exactly in 6742f9e, four corrected leaves formatted from V2 projections in 07204b8; exact readbacks verified. V3 zero projections, format PASS.

## Positive V3 evidence

| Suite | Node | Chromium common | Chromium DOM | Strict source closure |
| --- | ---: | ---: | ---: | ---: |
| Game neutral | 48 | 48 | 0 | 40 |
| Client Input | 112 | 112 | 16 | 15 |
| Total | 160 | 160 | 16 | Not additive |

All 12 required markers unique, exact ordered G001–G048/I001–I112/B001–B016, unique names within each suite, exact case keys id/name/pass, all pass=true, failures=[]; exact common Node/Chromium result equality. Strict diagnostics=[] and platform=[] in both hosts. Browser errors=[], external=[], unexpected=[]; both scratchRemoved=true/serverListening=false/browserConnected=false. Game disposition PASS scope DC08_OWNER_LOCAL_NEUTRAL_REVOCATION casesPerEnvironment48 total96; Client disposition PASS scope DC08_QUALIFICATION_ONLY_CLIENT_INPUT casesPerEnvironment112 total224 browserOnly16 namedTotal240 nativeLock PASS. 176 distinct named cases, 336 executions; I080/I112 fixed seeds83101/83102 with100 trials each per environment, not additional named executions or whole assertion count.

Native probe separate: supported=true, exactly one trusted click, request accepted with element none/route blocked, request settlement fulfilled, actual change trace target/captured then none/unlocked; observedOwned=true, finalElement none, cleanupPending=false, controllerDisposed=true, unsafe=false, errors=[]. PASS observedOwnedAcquisitionAndRelease. No promise-only or synthetic native proof, no page-close-as-release claim.

## Boundary and next gate

DC08 owner-local Game evidence and private Client Input composition only. Actual Game P3/P11, before-effect neutralization, actual autonomous behavior, public seam, full Match/App Input, wheel/relative look, approved live owner/transport/lease/fence, Q05/Q06/PH04/Q02/Q03/M02/Q09/Q15/Q16/Q17 remain OPEN. No C2/C3 self-approval, live authorization or release. No permanent CI or dependency change. Full regression separately pinned to 4e9dd59a1dd35efd98419f75e9aa781fb5328c60, workflow 72179147e65a10c66c4636a1ba5be3355ff9528d, [run 48426708566](https://github.com/djakuzi/build-and-break/actions/runs/48426708566) in progress at evidence preparation. Target54 gates, 2224 named DC executions; final audit before guarded integration.
