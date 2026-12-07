# Rivet Paradox — F01 Environment Recovery

Date: 2026-12-07  
WP-FOUND-ENVIRONMENT / FT-A01 — **BLOCKED**. Recovery evidence only.  
Predecessor: [01-environment-inventory.md](01-environment-inventory.md).  
No new work package, no architecture change, no dependency installation or CI workflow.

## Observed recovery attempt

The execution sandbox again reported Linux x86_64, Debian 13, Node v22.16.0, npm 10.9.2, Git 2.47.3 and configured registry https://registry.npmjs.org/. DNS lookup returned no addresses for registry.npmjs.org, nodejs.org and github.com. No actual project checkout was identified. Only the existing Node22 NVM version was found in the inspected location. The GitHub integration confirmed main at d1d78dd714312eac26ff805e43c4533fd9fd3e17. This is remote-only evidence.

## Official publication evidence

| Candidate | Publication evidence |
| --- | --- |
| Node 24.23.0 LTS and bundled npm 11.21.3 | [Official archive](https://nodejs.org/en/download/archive/v24.23.0), [release dated 2026-11-30](https://nodejs.org/en/blog/release/v24.23.0) |
| TypeScript 6.0.3 | [npm version list](https://www.npmjs.com/package/typescript?activeTab=versions) |
| Vue 3.5.47 | [npm package](https://www.npmjs.com/package/vue) |
| Vite 8.4.1 | [npm package](https://www.npmjs.com/package/vite) |

The Node release page includes the expected SHA-256 for node-v24.23.0-linux-x64.tar.xz:
`2fc22187ff0f84142061112bb34fa8e1f5161172f0735b8aa98ba45917fa2369`.

This is a published reference, not a locally measured digest or verified signature. The binary was not downloaded. Obtain official release artifacts and signed checksums for the actual platform and validate using trusted release keys before provisioning. Direct registry JSON, unpkg/jsDelivr package.json and the standalone checksum file could not be retrieved via the available web reader. npm version pages are not complete registry manifests or compatibility proof.

## Read-only recovery preflight

A standalone CommonJS helper was prepared in the chat and syntax-checked using `node --check f01-preflight.cjs`. Its actual execution in the sandbox exited 1, reporting mismatched Node/npm, missing checkout, zero package metadata probes and BLOCKED. It contains all 30 exact npm candidate pins from the original inventory; the unresolved @types/node 24.x patch is deliberately not selected. No packages were installed. The successful metadata path and Windows behavior have not been tested.

The following is the reproducible manual equivalent of its intended probe, not a claim these commands succeeded:

1. Use a network-capable real checkout; preserve existing local changes. Verify actual HEAD against the current authorized main and compare to Stage8 baseline 04af1301d2d0dfc03145a094abb2e79e1f6024d1. Only recorded F01 evidence changes are expected.
2. Provision verified exact Node and bundled npm for the actual platform. Do not silently substitute versions.
3. Record OS/arch, Git version, clean worktree, Node and npm versions, official registry. Do not put credentials, private paths or raw config in shared evidence.
4. For each of the 30 exact candidates in the original inventory run the metadata probe below. Record the exact returned version, engines, peer requirements, license metadata, tarball URL and integrity. Review any missing or incompatible entry and separately resolve the exact Node types patch and additional required peers. Registry metadata alone does not establish artifact authenticity or license compliance.

```sh
git rev-parse HEAD
git status --porcelain=v1
git --version
node --version
npm --version
npm config get registry
npm view typescript@6.0.3 version engines peerDependencies peerDependenciesMeta license dist.integrity dist.tarball --json --registry=https://registry.npmjs.org/ --fetch-retries=0 --fetch-timeout=10000 --prefer-online
```

5. Review provenance, peer and engine constraints against the actual stack. Only after completing the original FT-A01 criteria may Foundation accept F01 and begin F02. No npm install, npm ci, force flags, remote install scripts, new CI workflows or external provider activation in this recovery step.

## Disposition

Node/npm published baseline confirmed; sandbox installation and real checkout remain blocked. No version changes justified. No practical gate, risk or acceptance criterion closed. F01 remains BLOCKED and F02 remains DRAFT with an unmet hard prerequisite. M00 remains 0/7 accepted packages. Do not repeat documentation-only recovery attempts as progress: the next useful activity requires a supported network-capable runner and actual checkout. A separate authorized execution environment is required; GitHub content operations cannot supply shell execution.

Sources: [8.10](../../stages/08-roadmap/10-foundation-and-toolchain-qualification-plan.md), [8.25](../../stages/08-roadmap/25-iteration-backlog-and-definition-of-done.md), [8.30](../../stages/08-roadmap/30-roadmap-review-and-foundation-handoff.md).
