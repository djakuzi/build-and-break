# TR01.4 — Isolated dependency lock, license and TypeScript audit

**Disposition: PASS for isolated exact dependency resolution, published/installed artifact matching, scoped MIT notice review and compiler-only public API controls. Production dependency promotion NOT_RUN; Q07/G1 and Q08/G2 BLOCKED.** [Entry](tr01-implementation-plan.md), [artifact evidence](tr01-published-artifact-evidence.md), [public API audit](tr01-public-api-and-native-boundary-audit.md), [8.14](../../../stages/08-roadmap/14-transport-and-infrastructure-feasibility-plan.md), [change control](../rules/changeRule.md). Remote-only at 71a77d71ae550f21ecf9ed90256d61ba366ebd5d. Sole new documentary leaf. Main c47c9f882ba233a752614346c8ec8e7d222eb1f6 unchanged.

## 1. Actual hosted run

Temporary workflow [714232f404c6b1166d25119bd332c14b07e3f0f2](https://github.com/djakuzi/build-and-break/commit/714232f404c6b1166d25119bd332c14b07e3f0f2), stage11/tr01-lock-hosted-verification-v1, [run48522912899](https://github.com/djakuzi/build-and-break/actions/runs/48522912899), job149070039166, completed success, all steps success. Ubuntu24.04, exact checkout and pinned actions, Node24.23.0/npm11.21.3/TS6.0.3. Actual log 47243 characters. Copy [manifest](../../../../package.json), [lock](../../../../package-lock.json), [.npmrc](../../../../.npmrc) and [base compiler config](../../../../tsconfig.base.json) into scratch. Use fresh scratch npm cache. Actual commands (exit0):

```sh
npm install --save-prod --save-exact trystero@0.27.0 --package-lock-only --ignore-scripts --engine-strict --strict-peer-deps --no-audit --no-fund --fetch-retries=1 --fetch-timeout=30000
npm ci --ignore-scripts --engine-strict --strict-peer-deps --no-audit --no-fund --fetch-retries=1 --fetch-timeout=30000
cmp package-lock.json resolved-lock.json
```

Compiler-only Node program calls TypeScript createProgram/getPreEmitDiagnostics; SDK modules not imported/executed, no emit. All original baseline hashes OK and clean git status observed, TR01_LOCK_TYPES_PASS and TR01_LOCK_CLEAN_PASS. Scratch EXIT trap cleanup, no independent post-cleanup inventory. No lifecycle scripts run, no SDK/provider calls, no permanent CI.

## 2. Exact experimental lock delta

LockfileVersion3; 232 -> 236 package entries, exactly four additions, zero removed, zero modified nonroot entries (231 preserved). Root manifest and root lock entry deep-equal prior objects plus dependencies.trystero='0.27.0'. Actual scratch lock SHA256 `fbc09df5eb519446986d1c1bf3cf4c55cd5691c10394e09f6d791b07d4225e11`. npm ci retained exact resolved lock bytes. No production lock or package mutation. Range ^3.2.0 resolved to @noble/secp256k1@3.3.0 on this run, not a forever guarantee of fresh resolution. Retain the exact selected entries below; later qualified dependency promotion must recreate/check this pin and resolve any mismatch before use, not silently take a newer version.

| Package | Resolved version | Direct runtime dependencies | License | Node engines |
| --- | --- | --- | --- | --- |
| @noble/secp256k1 | 3.3.0 | None | MIT | Not declared |
| @trystero-p2p/core | 0.27.0 | None | MIT | >=22 |
| @trystero-p2p/nostr | 0.27.0 | @noble/secp256k1@^3.2.0, @trystero-p2p/core@0.27.0 | MIT | >=22 |
| trystero | 0.27.0 | @trystero-p2p/nostr@0.27.0 | MIT | >=22 |

No new optional or peer dependencies in the four inspected manifests. All four resolved records use public npm HTTPS registry and sha512 integrity, none dev-only. No incompatible declared engine/peer requirement observed in strict npm install/ci. Exact added lock entries (path is the key, remaining fields are the value):

```json
{
  "node_modules/@noble/secp256k1": {
    "version": "3.3.0",
    "resolved": "https://registry.npmjs.org/@noble/secp256k1/-/secp256k1-3.3.0.tgz",
    "integrity": "sha512-CK4x4wbZ69I1EoRMb4gtKlRXUwcRliCyuXfdwv93zcj8a9Ghn0JO+Ro8DB8GF+b4wh8wQE7rD6/BMqSxg15VWQ==",
    "license": "MIT",
    "funding": {
      "url": "https://paulmillr.com/funding/"
    }
  },
  "node_modules/@trystero-p2p/core": {
    "version": "0.27.0",
    "resolved": "https://registry.npmjs.org/@trystero-p2p/core/-/core-0.27.0.tgz",
    "integrity": "sha512-8e85VEYLMOUSwBZDr9D+StbMrRYQRWn1egWvgdqHG1OwO//eZEwG9CvslY60D+Yqnq8XhkDobuIdXdBjNu/gnA==",
    "license": "MIT",
    "engines": {
      "node": ">=22"
    }
  },
  "node_modules/@trystero-p2p/nostr": {
    "version": "0.27.0",
    "resolved": "https://registry.npmjs.org/@trystero-p2p/nostr/-/nostr-0.27.0.tgz",
    "integrity": "sha512-ZkuF64wCwtibGVnKzhrJXsq7DbrT/yNbaeUT9/hUcVZ1SiDAbjSQ5KzJh1lNgnUTKvSG00dqO4hNPbf4KuLuAw==",
    "license": "MIT",
    "dependencies": {
      "@noble/secp256k1": "^3.2.0",
      "@trystero-p2p/core": "0.27.0"
    },
    "engines": {
      "node": ">=22"
    }
  },
  "node_modules/trystero": {
    "version": "0.27.0",
    "resolved": "https://registry.npmjs.org/trystero/-/trystero-0.27.0.tgz",
    "integrity": "sha512-2oUTc/G7K8/l5DOXA6pajFBMXKPuy7WcU1So1S+NVFvzL5xy7DlbIVSBQkIkV7ALL9uBEuFuCuacvKuUWxNdlw==",
    "license": "MIT",
    "dependencies": {
      "@trystero-p2p/nostr": "0.27.0"
    },
    "engines": {
      "node": ">=22"
    }
  }
}
```

This is exact delta evidence and hash, not a checked-in complete scratch lock or approved production dependency.

## 3. Published and installed artifact verification

Independently fetch each resolved tarball by HTTPS, bounded archive<=8MiB, member<=8MiB, total<=16MiB, <=512 entries, safe rooted paths, no duplicates or nonregular files. Compare computed SHA512 SRI to resolved lock; compute SHA256; compare every published regular file to installed bytes. Three prior full path/SHA256 inventories equal TR01.2 (58 files); Noble new six files. No whole node_modules extra-file inventory or adversarial tar fixture. No independent publisher provenance or crypto implementation security certification.

| Package | Archive bytes | Regular files | Unpacked bytes | Archive SHA256 |
| --- | ---: | ---: | ---: | --- |
| @noble/secp256k1 | 51769 | 6 | 183273 | 4a49d42521c2382d07785066a35bbfc773bd0aca791423c6a0afc158723191b4 |
| @trystero-p2p/core | 128488 | 47 | 532259 | ee1e7587af570ec11b62722b22bc57dc3cb5b2a546ca2b238129d83910fe6de4 |
| @trystero-p2p/nostr | 11769 | 6 | 32977 | 92949b08f8edfd018a6643a1165116ff71b7f5b2eabb28cd1deda3cdb645f7d4 |
| trystero | 7322 | 5 | 17377 | b284f9b3600168ee30b36b7af7d4e12e09f6285d43f8f364a6ba1ca73588e9d3 |
| Total | 199348 | 64 | 765886 | — |

All four manifest name/version/license identities match lock, all64 published regular files byte-equal scratch-installed copies. License files actual UTF-8 read and reviewed: each includes copyright, MIT permission, required retention of copyright/permission notice, disclaimer of warranty/liability. Four declarations MIT, two distinct texts. Noble has developer benchmark/build/check/format/test scripts, none used; three Trystero manifests have no scripts in observed record.

| Package | License path | Bytes | Copyright | SHA256 |
| --- | --- | ---: | --- | --- |
| @noble/secp256k1 | LICENSE | 1109 | 2019 Paul Miller | 394c2e6e5552e5dba202bee6390b9d6aa2754d657f5b9869e83b3d265a315501 |
| @trystero-p2p/core | LICENSE | 1060 | 2021 Dan Motzenbecker | bbf91fd979faac0def9551c570e2e9f92b4e02d22f38ca5d98860b6284e1ea25 |
| @trystero-p2p/nostr | LICENSE | 1060 | 2021 Dan Motzenbecker | bbf91fd979faac0def9551c570e2e9f92b4e02d22f38ca5d98860b6284e1ea25 |
| trystero | LICENSE | 1060 | 2021 Dan Motzenbecker | bbf91fd979faac0def9551c570e2e9f92b4e02d22f38ca5d98860b6284e1ea25 |

Retain complete actual notices in eventual distributed copies/substantial portions. Source of exact text: integrity-pinned archives and TR01_DEP_ARTIFACT log records, no need to duplicate upstream text here. Current [artifact license baseline](../../../../tests/foundation/artifact-license-baseline.json) preserved; future production dependency/bundle admission requires reviewed inventory/notice update and actual artifact gates. No legal assurance, vulnerability scan (npm audit disabled), or assertion of shipped bundle/license compliance. No dependency funding transaction.

## 4. Actual compiler controls

TS6.0.3, actual base config plus ES2022/DOM/DOM.Iterable libs, types:[], noUncheckedSideEffectImports:true; strict, Bundler resolution, skipLibCheck:false, noEmit and exactOptionalPropertyTypes retained. This is a standalone compiler-only browser-context fixture, not full client typecheck or SDK execution. Positive fixture uses only trystero root value/type imports; joins typed config, awaits ready/getSelf, reads peers/users, typed Uint8Array<ArrayBuffer> action, receive/message/event subscriptions, exact target and signal, ping, read-only getStats, roles unban signature, unsubscribes and leave. No casts to any or runtime invocation. Actual diagnostics0.

Negative fixture independently expected exact ordered line/code pairs; actual9/9 match, all in negative.ts, no extra declaration diagnostics. These are intended compiler failures, not unexpected regressions.

| Line | Control | Actual TS diagnostic |
| --- | --- | --- |
| 2 | Cannot find module or type declarations for side-effect import of 'trystero/nostr'. | TS2882 |
| 3 | Cannot find module or type declarations for side-effect import of 'trystero/dist/index.mjs'. | TS2882 |
| 4 | Cannot find module or type declarations for side-effect import of '@trystero-p2p/core/dist/peer.mjs'. | TS2882 |
| 5 | Cannot find module or type declarations for side-effect import of '@trystero-p2p/core/dist/peer-transport.mjs'. | TS2882 |
| 7 | Property 'kick' does not exist on type 'Room'. | TS2339 |
| 8 | Property 'channel' does not exist on type 'Room'. | TS2339 |
| 9 | Property 'bufferedAmount' does not exist on type 'Room'. | TS2339 |
| 10 | Property 'bufferedAmount' does not exist on type 'MessageAction<Uint8Array<ArrayBuffer>>'. | TS2339 |
| 11 | Argument of type 'string' is not assignable to parameter of type 'Uint8Array<ArrayBuffer>'. | TS2345 |

Exact same declaration closure for both fixtures, 14 files (12 Core + one Nostr + one root):

- `node_modules/@trystero-p2p/core/dist/authority.d.mts`
- `node_modules/@trystero-p2p/core/dist/crypto.d.mts`
- `node_modules/@trystero-p2p/core/dist/identity.d.mts`
- `node_modules/@trystero-p2p/core/dist/index.d.mts`
- `node_modules/@trystero-p2p/core/dist/internal-types.d.mts`
- `node_modules/@trystero-p2p/core/dist/primitives.d.mts`
- `node_modules/@trystero-p2p/core/dist/relay-manager.d.mts`
- `node_modules/@trystero-p2p/core/dist/scale/index.d.mts`
- `node_modules/@trystero-p2p/core/dist/strategy.d.mts`
- `node_modules/@trystero-p2p/core/dist/topic-strategy.d.mts`
- `node_modules/@trystero-p2p/core/dist/types.d.mts`
- `node_modules/@trystero-p2p/core/dist/utils.d.mts`
- `node_modules/@trystero-p2p/nostr/dist/index.d.mts`
- `node_modules/trystero/dist/index.d.mts`

Compiler rejection of four unsupported/deep subpaths and five API/type controls establishes bounded negative coverage, not comprehensive architectural import enforcement. Direct import of a valid transitive package may resolve and must still be denied by future actual boundary policy; no native mutation permission inferred from public PC type. Typed binary send does not prove received runtime binary representation, local settlement, remote receipt, native ordering/custody or cleanup. No actual browser/runtime test in this packet.

## 5. Residual and next

TR01.2–4 actual package and compiler evidence supports candidate compatibility within isolated scope; no actual product adapter or production dependency promotion. Main baseline source, lock, architecture policies and prior tests unchanged. TR-A01 overall review pending; NET-TRYR01/NET-TRYR02/TS-NTR10 remain open pending actual boundary and relevant runtime conformance, no formal security proof. Q07/Q08 and Q05/Q06/PH04/M02 holds retained. Next TR01.5: controlled lab entry contract, exact loopback signaling fixture, egress denial, actual browser/SDK evidence and fail-closed cleanup, without external provider activation or installing an additional unreviewed runtime dependency.
