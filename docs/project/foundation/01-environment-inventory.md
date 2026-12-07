# Rivet Paradox — F01 Environment Inventory

Date: 2026-12-07  
Stage 9 / IT00 / M00 — F01 / WP-FOUND-ENVIRONMENT  
Disposition: **BLOCKED (partial evidence collected)**. FT-A01 not passed. F02 not READY.  
Owner: Foundation. Scope: read-only repository/environment inspection; evidence-only write to `docs/project/foundation/01-environment-inventory.md`.  
Baseline: [04af1301d2d0dfc03145a094abb2e79e1f6024d1](https://github.com/djakuzi/build-and-break/commit/04af1301d2d0dfc03145a094abb2e79e1f6024d1).

## 1. Controlling sources and entry conditions

- [Foundation plan 8.10](../../stages/08-roadmap/10-foundation-and-toolchain-qualification-plan.md): F01 exit, candidate inventory, FT-A01.
- [Backlog and DoD 8.25](../../stages/08-roadmap/25-iteration-backlog-and-definition-of-done.md): ENV write scope, F01 risk/assertion mapping and evidence policy.
- [Integrated register 8.29](../../stages/08-roadmap/29-complete-roadmap-and-milestone-register.md): F01 has no preceding WP; F02 requires F01.
- [Handoff 8.30](../../stages/08-roadmap/30-roadmap-review-and-foundation-handoff.md): remote vs actual environment distinction, no fake qualification, local CI-ready contract.
- [Stack review 5.22](../../stages/05-tech-stack/22-tech-stack-review.md), [toolchain 5.19](../../stages/05-tech-stack/19-development-toolchain.md).
- [Repository architecture 6.2](../../stages/06-architecture/02-repository-and-package-architecture.md), [structure 6.41](../../stages/06-architecture/41-complete-project-structure.md).

Stage9 continuation authorized by user. No source mutation, dependency installation, external provider activation, workflow creation, or publication in F01. Evidence location selected within ENV scope; historical stage documents remain immutable.

## 2. Remote repository evidence

Observed through authenticated GitHub integration; not a local Git checkout.

| Property | Observed |
| --- | --- |
| Repository | djakuzi/build-and-break |
| Default branch | main |
| HEAD before evidence write | 04af1301d2d0dfc03145a094abb2e79e1f6024d1 |
| Baseline tree | 3592bb80763f7a65473823179f4405db1762bbc6 |
| Recursive tree truncated | false |
| File blobs | 208 |
| Directory tree entries | 9 |
| Contents | README.md and docs/stages historical planning documents |
| Root README | # build-and-break |
| package.json, package-lock.json | absent |
| Production sources, CI workflows | absent |
| Connector read/write permissions | pull and push reported true |
| Main protected flag | false (observed flag only; not comprehensive ruleset review) |

HEAD matched Stage8 handoff. No reset or branch change required. This establishes remote baseline identity only; local cleanliness, filesystem state and actual runner availability in the user's development environment remain unverified.

## 3. Actual execution sandbox

| Probe | Expected / purpose | Actual | Disposition |
| --- | --- | --- | --- |
| cat /etc/os-release; uname -sm | record platform | Debian GNU/Linux 13 (13.3), Linux x86_64 | OBSERVED |
| node --version | v24.23.0 | v22.16.0 | FAIL: pin mismatch |
| npm --version | 11.21.3 | 10.9.2 | FAIL: pin mismatch |
| git --version | record Git | 2.47.3 | OBSERVED |
| pwd; git rev-parse --is-inside-work-tree | actual project checkout | /; fatal: not a git repository | BLOCKED |
| npm config get registry | record configured origin | https://registry.npmjs.org/ | OBSERVED; not proof of connectivity |
| curl -I --connect-timeout 5 --max-time 10 https://registry.npmjs.org/typescript | registry reachability | curl (6): Could not resolve host | FAIL in sandbox |
| git ls-remote https://github.com/djakuzi/build-and-break.git refs/heads/main | Git reachability | fatal: Could not resolve host; exit 128 | FAIL in sandbox |
| ls -1 /opt/nvm/versions/node | inspect available NVM versions | v22.16.0 only | OBSERVED; other locations not exhaustively audited |
| npm view typescript@6.0.3 version engines --offline --fetch-retries=0 --json | cached exact metadata | ENOTCACHED | BLOCKED |

Bounded directory scan (depth 3 in existing /mnt/data, /workspace, /workspaces, /home/oai/share, /root) returned no .git directory. This is not exhaustive and does not prove absence elsewhere. No local project checkout was established. No claim about the user's physical machine. Separate public web retrieval attempts for exact TypeScript/npm registry manifests and Node24 checksum file also did not return usable content.

## 4. Canonical candidate inventory (documentary only)

Source: 8.10 section 3 and 5.22. The following pins are inherited, not installed or confirmed available. All published exact manifest, integrity, actual artifact and compatible resolution checks remain BLOCKED/NOT_RUN. No automatic substitute is selected.

| Runtime candidate | Pin | Owner / qualification |
| --- | --- | --- |
| three | 0.187.0 | Presentation |
| @dimforge/rapier3d-compat | 0.21.0 | Engine Physics; conditional |
| bitecs | 0.4.0 | Engine ECS; conditional |
| gl-matrix | 3.4.4 | Engine Math |
| vue | 3.5.47 | Client |
| reka-ui | 2.12.0 | Client UI |
| @lucide/vue | 1.88.0 | Client icons |
| pinia | 4.1.0 | UI state |
| @vue/devtools-api | 8.2.1 | Pinia peer candidate |
| idb | 8.0.4 | Storage |
| zod | 4.6.7 | Owner-bound schemas |
| trystero | 0.27.0 | Transport adapter; conditional |
| vue-i18n | 11.4.25 | Client locale |

| Environment / dev candidate | Pin |
| --- | --- |
| Node.js | 24.23.0 |
| npm | 11.21.3 |
| typescript | 6.0.3 |
| vite | 8.4.1 |
| @vitejs/plugin-vue | 6.1.1 |
| vue-tsc | 3.4.0 |
| @types/three | 0.187.0 |
| @types/node | 24.x; exact patch unresolved |
| eslint | 10.16.0 |
| typescript-eslint | 8.74.0 |
| eslint-plugin-vue | 10.13.0 |
| prettier | 3.10.2 |
| eslint-config-prettier | 10.1.9 |
| vitest | 5.1.0 |
| @vitest/coverage-v8 | 5.1.0 |
| @playwright/test | 1.65.2 |
| @vue/test-utils | 2.6.0 |
| jsdom | 31.0.1 |
| fast-check | 4.10.2 |
| @axe-core/playwright | 4.14.1 |

13 runtime and 18 npm dev candidates plus 2 environment tools; not a manifest proposal. Resolve exact Node type patch, compiler/parser/VTU/axe peers and necessary native/browser artifacts before admitting them. Inter 4.1, Blender 4.5.17 LTS and unresolved glTF Validator remain separate asset/tool candidates. Conditional dependency adoption remains under existing domain gates.

## 5. FT-A01 and risk disposition

| Required evidence | Status |
| --- | --- |
| Pinned remote baseline | PASS (remote inspection only) |
| Actual sandbox OS/arch and versions | OBSERVED |
| Supported actual Node/npm pins | FAIL |
| Actual local checkout identity and cleanliness | BLOCKED |
| Published exact candidate manifests/provenance, engines and peers | BLOCKED |
| FT-A01 overall | BLOCKED |
| F01 exit | BLOCKED |
| F02 entry / dependent execution | BLOCKED |

Source risks remain open:
- [TS-DTR04](../../stages/05-tech-stack/19-development-toolchain.md): published peer/engine/transitive mismatch despite source ranges (High).
- [TS-PLR08](../../stages/05-tech-stack/03-programming-language.md): compiler version changes before installation (Medium).
- ROAD-RFHR02 and ROAD-RFHR08 in 8.30: actual artifacts and local environment cannot be inferred from remote snapshots.

AC01 and AC13 not qualified by inventory. No change to acceptance statuses, risk closures, Q01, G6 or M00.

## 6. Recovery / next eligible activity

1. Obtain a network-capable execution environment with actual checkout of main. Preserve any unrelated local work; no forced reset/clean.
2. Record actual HEAD, status, OS/arch, Git, Node and npm versions. Verify authorized baseline/diff including this evidence-only commit.
3. Verify exact selected Node/npm artifacts and provenance from official sources, then provision reviewed versions. No silent upgrades/downgrades. If a candidate cannot be obtained, record incompatibility and evaluate alternatives under 8.26.
4. Fetch exact published manifests for candidates (including unresolved required peers); record version, registry, dist URL/integrity, engines, peer dependencies, provenance and availability. Inspect artifacts/scripts/licenses as required before execution. No arbitrary lifecycle scripts.
5. Rerun FT-A01 on supported environment. Only after passing F01 can F02 resolve and generate actual root manifest and lock, then perform reviewed clean installs per 8.10.

Illustrative read-only checks to run on the actual checkout (not executed here as a successful sequence):

```sh
git rev-parse HEAD
git status --porcelain=v1
git --version
node --version
npm --version
npm config get registry
npm view typescript@6.0.3 version engines peerDependencies dist.integrity dist.tarball --json
```

No package.json or lock generated. No dependency installed; no build/test, local CI, Pages, networking or source work performed. Do not waive F01 because a remote commit can be written. The active blocker is actual runner/toolchain/metadata availability, not a request for architectural clarification. Stage9 remains 0/7 accepted WPs. This document preserves negative evidence for subsequent recovery and must be superseded by actual successful evidence, not silently relabeled PASS.
