# DC07.7I — Strict thin codec focused qualification evidence

**Disposition:** focused PASS, qualification-only; full regression and final integration pending. [Lease and oracle](dc07-qualification-plan.md). Integrated baseline a82f5fc98c7eceed6220f4efc99434b1b13e2e7d unchanged. Qualified source f307aa77567cd7958369b81a23a1ebf2ee2d5cca; this evidence commit is documentary only.

| Attempt | Exact source | Temporary workflow commit | Run / job | Disposition |
| --- | --- | --- | --- | --- |
| V1 | 2f6d8c76c1dc1237d5009201db67d6ff7882bb4a | ef13ecbf5c4e4118cccacb1bc260764b78d4c1c1 | [48408304037](https://github.com/djakuzi/build-and-break/actions/runs/48408304037) / 148676577016 | FAIL: format only, 7/8 |
| V2 | f307aa77567cd7958369b81a23a1ebf2ee2d5cca | abb879824ca6841463208df740851481525a39a5 | [48408845187](https://github.com/djakuzi/build-and-break/actions/runs/48408845187) / 148678541390 | PASS: 8/8 |

V1 completed 2026-12-09T21:23:03Z, both runtimes 176/176 with exact parity; 13 actual hosted Prettier projections subsequently applied in 13 commits, all exact readbacks verified. No functional correction, dependency change or public entry. V2 completed 2026-12-09T21:25:42Z, job and all steps success; full decoded log 330857 characters inspected. Ubuntu24.04, Node24.23.0, npm11.21.3, TypeScript6.0.3, Vite8.4.1, Playwright1.65.2, Chromium159.0.8154.6, fast-check4.10.2. Pinned checkout/setup-node, exact source and lock hash, npm ci, clean working tree checks passed.

| Gate (ordered) | V1 exit | V2 exit |
| --- | ---: | ---: |
| dc07-strict-thin | 0 | 0 |
| typecheck-client | 0 | 0 |
| typecheck-tests | 0 | 0 |
| architecture-foundation | 0 | 0 |
| architecture-actual | 0 | 0 |
| lint | 0 | 0 |
| format | 1 | 0 |
| format-projections | 0 | 0 |

V2 exact single DC07_STRICT_THIN_TYPES/NODE/BROWSER/CLEANUP/DISPOSITION markers; exact sorted14 nondeclaration source paths match lease, diagnostics=[], platform=[]. Node and Chromium result objects identical, ordered C001–C176, 176 unique names, exact per-case keys id/name/pass, every pass=true, failures=[]; 352 named executions, including six 100-trial property cases per environment and separate reproducibility probe, not an assertion count. Browser errors=[], external=[], unexpected=[]; requests only / and /assets/index-BgObbWcX.js. Cleanup scratchRemoved=true, serverListening=false, browserConnected=false. Disposition PASS, scope DC07_QUALIFICATION_ONLY_STRICT_THIN_CODEC, casesPerEnvironment176,total352. Zero format candidates.

**Boundary:** actual evidence qualifies bounded private candidate and test-only Core/Match composition, not live protocol activation, authenticated transport, real owner scope/reason or terminal ledger proof. All 72 reserved types remain live-disabled. Q05/Q06/PH04/Q02/Q03/M02/Q09/Q15/Q16/Q17 and real public owner integration remain OPEN. Full regression next: preserve prior50 gates, insert typecheck-client and dc07-strict-thin; target52 gates and 944 named DC cases per environment. No main integration before full PASS and scoped final review.
