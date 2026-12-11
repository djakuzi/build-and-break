# PH04.C2 — hosted public qualification evidence (DRAFT)

**Disposition: scoped public qualification PASS; full qualification INCOMPLETE; promotion BLOCKED.** Stage11 / IT03 / M02 / WP-PHYS-DRIVE-WORK / CHG-PH04-PASSIVE-PUBLIC-V1. 2026-12-11. Evidence only; not a reviewed contract approval, active implementation lease or source-risk closure. [Draft packet](ph04-c2-draft-implementation-packet.md), [decision #2](https://github.com/djakuzi/build-and-break/issues/2).

## Exact custody

- Main baseline and observed main head: `017a647a7964ad77b589b6c04957cc3269b355ac`.
- Unapproved candidate: `78bd96c65092b669e9c544f176a49b918bc68a72`.
- Temporary workflow head: `10c293d41b827be0d4d5d3c720692a37f9091d7b`; [workflow](https://github.com/djakuzi/build-and-break/blob/10c293d41b827be0d4d5d3c720692a37f9091d7b/.github/workflows/ph04-c2-hosted-build.yml).
- [Run 48795905429](https://github.com/djakuzi/build-and-break/actions/runs/48795905429), [job 150020879971](https://github.com/djakuzi/build-and-break/actions/runs/48795905429/job/150020879971): completed/success; actual decoded job log retrieved, 3,365,891 characters, actual output markers distinguished from echoed script. No new run triggered by this evidence review.
- GitHub Compare baseline to candidate: ahead 20, behind 0, eight changed paths (six modified, two added), no dependency or production Game/Client changes in reported diff. Generated projections are not among committed changes; workflow emits them in its checkout only. No local worktree or independent complete-tree audit claimed.

## Actual scoped results

Ubuntu 24.04; Node 24.23.0, npm 11.21.3, TypeScript 6.0.3, Rapier 0.21.0 (Apache-2.0). Exact checkout, protected blob verification, lock regeneration, pinned install, SDK artifact hashes, compiler emission and byte check, Engine and Game typecheck all passed as recorded by job steps and actual markers. Private report PASS: 103 files, 43 vendor entries, zero issues. Emitted SHA-256:
- rapier.generated.js: `dd1b51341079a9ef69c1b60a27da06a994b2f9288c3ddc6700e60b30bece317f`
- rapier.generated.d.ts: `b257f486ca0f0d8f7ec1296c22f2c1b16f88c20ff5b399d763dac60ae3abe120`

| Metric | Node | Chromium 159.0.8154.6 |
| --- | ---: | ---: |
| Main worlds / explicit steps | 24 / 1680 | 24 / 1680 |
| Admission worlds / steps | 3 / 3 | 3 / 3 |
| Control worlds / steps | 48 / 10080 | 48 / 10080 |
| Named checks | 36184 | 36184 |
| Admission denials in uninstrumented result | 54 | 54 |
| Cleanup errors / owned remaining | 0 / 0 | 0 / 0 |

Aggregate uninstrumented matrix: 150 worlds, 23526 explicit steps, 72368 named check executions (not unique contract gates). Both reports error=null, mutationDenials empty, browser errors and external requests empty. Separate Node instrumentation reported 174 denial cases across 18 monitored sites (not additive to the uninstrumented denial count); PASS. Fault orchestration: F01–F13 and A01, 14/14 PASS, Node only; F11 and F13 explicitly report incomplete native free. These controls do not establish leak-free native release under faults. Declaration policy: eight mutations rejected, recovery true; four emitted public declarations, zero positive/platform diagnostics, seven wrong-reference/profile, three hidden and seven invalid-contract diagnostics. Runner exit 0. Actual final marker: PH04_PUBLIC_DISPOSITION status PASS, scope PH04_PUBLIC_TYPES_AND_GAME_MATRIX_ONLY, fullQualification INCOMPLETE.

## Sandbox boundary

Actual preflight PASS with Chromium 159.0.8154.6; host restricted unprivileged user namespaces (AppArmor sysctl=1), generic userns unavailable. Workflow used a temporary exact-path root-owned browser profile, chromiumSandbox:true, checked global restriction and generic unshare again and registered cleanup trap; final sysctl check and job success observed. This is scoped physics runner evidence, not TR02 controlled transport sandbox/egress qualification. No permanent host policy or production workflow change authorized. Profile flags=(unconfined) with userns allowance does not prove a stronger AppArmor confinement claim; Chromium sandbox enablement is the observed configured mode.

## Remaining qualification

Issue #2 remains open; user execution permission is not independent owner/consumer review. Before promotion: reconcile exact reviewed passive-only contract, candidate/compiled projection custody and explicit lease; freeze and run all applicable 60 inherited DC11 gates and historical passive/frame/lifetime/rate checks on exact candidate, verify historical mutation anchors and unaffected consumer paths, inspect negative/fault oracles and independently review results. Do not mark retained regressions PASS from this run; they were not run by this workflow. Preserve PHY-A09 bounded native, PHY-A10/11 PARTIAL/BLOCKED, Q02/Q03/M02 OPEN and C3 motor/work/CCD separate. No main update, permanent CI or release approval.
