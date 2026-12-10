# TR02.6 — Inherited descriptor guard contract and qualification packet

**Disposition: READY for bounded pure snapshot validation; kernel collector, launcher integration and browser runtime BLOCKED.** Date 2026-12-10, Stage11 IT05/M02, WP-TRANSPORT-LAB-HARNESS, Core Transport / Verification. Exact predecessor `cd33c80c6dc9a6383d9ec592d56b472d6c031113`, main `017a647a7964ad77b589b6c04957cc3269b355ac`. [Entry](tr02-implementation-plan.md), [actual evidence](tr02-focused-qualification-evidence.md), [TR01 lab contract](tr01-controlled-lab-entry-contract.md), [8.14](../../../stages/08-roadmap/14-transport-and-infrastructure-feasibility-plan.md), [change control](../rules/changeRule.md). Root and Client AGENTS, platform skill, actual host/isolation modules and pivot V3 launcher, root package/Vitest/ESLint/Prettier configuration read. LAB02/LAB09 and TR-A02, NET-ICER09/NET-LIFER03/NET-PERFR18/NET-SIGR01 remain open for actual runtime. No policy change, new dependency, alternate runner migration, browser or SDK execution.

## 1. Defect and trust boundary

Existing checkInheritedDescriptors rejects socket: and tolerates any disappearing fd entry (ENOENT). It does not exclude old-root directory or file handles; lazy detach alone cannot certify closure. Root/cwd identity and standard stream provenance also not checked. Actual outside access NOT_OBSERVED; this is a static gap. Existing guard remains necessary and is not sufficient. Do not start runtime until a separately qualified collector and trusted launcher bind the new validator into the existing pre-import guard. No new proof boolean alone may substitute for observation.

Two separate stages: A pure snapshot policy validation, B real kernel acquisition and launcher integration. Stage A exact allowed leaves: existing apps/client/tests/qualification/tr02LabIsolation.mjs (one additive pure function, no change to current runtime call path), new apps/client/tests/qualification/tr02LabIsolation.test.mjs, separate temporary CI and evidence lease after readback. Ordinary Vitest config includes only client unit/component TS and specified foundation architecture MJS; this standalone Node test is not discovered by it. Stage B not leased yet: inspect actual trusted pre-exec closure and runtime capture, exact host proof shape, then freeze changed paths and controls. Never claim A fixes runtime in isolation.

## 2. Pure policy input and oracle

Input snapshot is normalized kernel observation data, not directly attacker-provided or a caller approval. Root and cwd each consist of exact decimal string device/inode/mount ID (canonical nonnegative integers; inode/mount nonzero). Independently expected identity comes from trusted launcher; compare all three, no path-string equality substitute. Root/cwd must both match. Snapshot and expected descriptor data are ordinary closed records; do not coerce, accept inherited/sparse fields or unknown keys. Bounded descriptor list 3..64 entries, fd integer 0..1023, unique. Each descriptor has fd, kind, device/inode/mount identity, and access mode r/w/rw. Expected manifest contains root/cwd, three exact standard-stream identities in fd order and approved local devnull identity; no directory or arbitrary file allowed.

Policy: fd0 exact launcher-owned read pipe or approved local devnull, fd1/2 exact launcher-owned write pipe or local devnull with correct mode; fingerprint equality (kind, device, inode, mount and mode), not FD number alone. Runtime fd>=3 allowed only pipe (r/w/rw), eventfd or eventpoll (rw), or validated local devnull (identity match). All other kinds denied, including socket, directory, regular file, other devices, other anonymous handles. Exact kind derivation and provenance are collector responsibilities. Pipe/eventfd/eventpoll admission requires trusted pre-exec closure of every fd>=3 plus clean Node startup; a normalized kind alone cannot prove inherited ownership. No generic fallback or target strings in results. Output immutable aggregate descriptor count only, root/cwd matched true, explicitly scope=normalized-snapshot; no raw identity or security-equivalence claim.

## 3. Frozen standalone independent tests

25 named test cases, one assertion outcome each except the positive immutability aggregate. Expected result values and failure codes authored independently of validator; no SDK import/network. Fixture identities are synthetic decimal strings; no private data.

| IDs | Oracle |
| --- | --- |
| D01–D03 | Valid canonical snapshot with Node types; minimal stdio; devnull stdio; return immutable aggregate |
| D04–D06 | Root/cwd mismatch and malformed root identity deny |
| D07–D10 | Missing fd0, duplicate fd, negative fd, over-1023 fd deny |
| D11–D14 | Wrong stdio identity, kind, mode, nonmatching devnull identity deny |
| D15–D20 | Socket, directory, file, other device, unknown anon, unapproved runtime devnull deny |
| D21–D25 | Invalid eventfd access, unknown field, sparse array, inherited record, count above64 deny |

Test command node --test apps/client/tests/qualification/tr02LabIsolation.test.mjs, exact 25/25, no skipped/todo; targeted eslint and Prettier, four baseline hashes and clean checkout. Existing profile/WS/relay component evidence remains historical, not rerun by A. Failure retains actual diagnostic and no gate closure.

## 4. Real collector obligations (not implemented)

Before actual runtime, trusted launcher must close all non-stdio inherited descriptors before exec, specify owned pipe/devnull fingerprints, prove root/cwd identities and mount namespace; collect independently observed fstat/fdinfo identities and kind from Linux /proc, validate local devnull device identity, reject unsupported/racy/ambiguous data. Distinguish only the deliberately held self-enumeration directory from any inherited handle by explicit ownership and identity; no generic ENOENT skip. A bounded synchronous collector with a held enumeration handle and deterministic cleanup is a candidate, not qualified yet. Reconcile descriptor inventory with the trusted pre-exec discipline; test actual negative directory/file/Unix and network socket/unknown handle, stdio mismatch, old-root and enumeration race controls in an approved isolated environment. No attempt to read retained old-root contents. Verify root/cwd and descriptor boundary before browser import, repeat native observer and firewall gates. Failure blocks runtime. Existing Ubuntu24.04 sandbox failure and alternative22.04 migration hold unchanged.

TR02.6 remains BLOCKED; 5/10 children complete. This packet is a test-only engineering decision, not a normative security change, authorization to weaken host policy, or release approval.
