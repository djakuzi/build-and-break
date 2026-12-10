# TR01.2 — Published artifact evidence

**Disposition: PASS for actual published three-package artifact integrity and bounded inventory; TR-A01 overall incomplete; Q07/G1 and Q08/G2 BLOCKED.** [Entry](tr01-implementation-plan.md), [7.8](../../../stages/07-networking/08-trystero-integration.md), [8.14](../../../stages/08-roadmap/14-transport-and-infrastructure-feasibility-plan.md). Main c47c9f882ba233a752614346c8ec8e7d222eb1f6; exact checked-out documentary predecessor b88f00613b7617ae79ace2f0ea5c41695f294cbf. Sole new documentary leaf. No dependency installation, SDK import or provider activation.

## 1. Observed hosted run

Temporary workflow [2610a061a30055457fea78c3bf38b2098bc71457](https://github.com/djakuzi/build-and-break/commit/2610a061a30055457fea78c3bf38b2098bc71457), branch stage11/tr01-artifact-hosted-verification-v1, [run 48521204472](https://github.com/djakuzi/build-and-break/actions/runs/48521204472), job 149064100624, completed success. Ubuntu24.04, pinned checkout and setup-node actions; exact checkout, Node24.23.0/npm11.21.3 verified. Actual log 35308 characters, all job steps success. Local registry DNS unavailable on prior attempt; hosted retrieval succeeded. Workflow only retrieves version metadata and exact tarballs from registry.npmjs.org via HTTPS curl, no redirect, bounded connect10s/total45s, metadata1MiB/archive8MiB caps. Python standard-library SHA512 SRI, SHA1, SHA256 and bounded tar iteration in scratch. No extraction to filesystem or package code execution. SHA512 and SHA1 compared to registry metadata; SHA256 independently recorded as an additional reproducibility pin, not claimed compared to a registry SHA256. Registry and computed hashes agree; this is integrity against registry metadata, not independent publisher signature/provenance or a reproducible build from source. All three metadata gitHead values null; no actual tarball-to-tag source equivalence claim.

## 2. Exact published artifacts

| Package | Version | Archive bytes | Files | Unpacked bytes | SHA1 |
| --- | --- | ---: | ---: | ---: | --- |
| trystero | 0.27.0 | 7322 | 5 | 17377 | 2f3209d7fc5cb9eac7d10d18c6d5e4681f5567f0 |
| @trystero-p2p/nostr | 0.27.0 | 11769 | 6 | 32977 | 376de47ac23bcfe7a6761171ea5477feaf0810c4 |
| @trystero-p2p/core | 0.27.0 | 128488 | 47 | 532259 | b3bb6261430d5533a155ec464bc8f817152ba85b |
| Total | — | 147579 | 58 | 582613 | — |

### trystero@0.27.0

- [Version metadata](https://registry.npmjs.org/trystero/0.27.0), [published tarball](https://registry.npmjs.org/trystero/-/trystero-0.27.0.tgz).
- SHA512 SRI: `sha512-2oUTc/G7K8/l5DOXA6pajFBMXKPuy7WcU1So1S+NVFvzL5xy7DlbIVSBQkIkV7ALL9uBEuFuCuacvKuUWxNdlw==`
- SHA256: `b284f9b3600168ee30b36b7af7d4e12e09f6285d43f8f364a6ba1ca73588e9d3`

### @trystero-p2p/nostr@0.27.0

- [Version metadata](https://registry.npmjs.org/@trystero-p2p%2fnostr/0.27.0), [published tarball](https://registry.npmjs.org/@trystero-p2p/nostr/-/nostr-0.27.0.tgz).
- SHA512 SRI: `sha512-ZkuF64wCwtibGVnKzhrJXsq7DbrT/yNbaeUT9/hUcVZ1SiDAbjSQ5KzJh1lNgnUTKvSG00dqO4hNPbf4KuLuAw==`
- SHA256: `92949b08f8edfd018a6643a1165116ff71b7f5b2eabb28cd1deda3cdb645f7d4`

### @trystero-p2p/core@0.27.0

- [Version metadata](https://registry.npmjs.org/@trystero-p2p%2fcore/0.27.0), [published tarball](https://registry.npmjs.org/@trystero-p2p/core/-/core-0.27.0.tgz).
- SHA512 SRI: `sha512-8e85VEYLMOUSwBZDr9D+StbMrRYQRWn1egWvgdqHG1OwO//eZEwG9CvslY60D+Yqnq8XhkDobuIdXdBjNu/gnA==`
- SHA256: `ee1e7587af570ec11b62722b22bc57dc3cb5b2a546ca2b238129d83910fe6de4`

## 3. Manifest and export targets

All three actual archive manifests matched registry fields name/version/license/type/engines/exports/dependencies/optionalDependencies/peerDependencies/peerDependenciesMeta exactly. All declare MIT, ESM type module, Node>=22, sideEffects false, types ./dist/index.d.mts. All seven concrete export targets exist (2+2+3); all three root declaration paths present on independent inventory readback. Presence is not proof of actual TypeScript module resolution or browser behavior.

| Package | Exports | Declared direct dependencies |
| --- | --- | --- |
| trystero | {".":"./dist/index.mjs","./package.json":"./package.json"} | {"@trystero-p2p/nostr":"0.27.0"} |
| @trystero-p2p/nostr | {".":"./dist/index.mjs","./package.json":"./package.json"} | {"@noble/secp256k1":"^3.2.0","@trystero-p2p/core":"0.27.0"} |
| @trystero-p2p/core | {".":"./dist/index.mjs","./package.json":"./package.json","./types":{"types":"./dist/types.d.mts"}} | {} |

No workspace:* placeholder in these published dependency fields. Nostr depends on @noble/secp256k1 ^3.2.0: unresolved range, not a selected exact version; TR01.4 must resolve and verify transitive packages and notices. No production lock change. All three LICENSE entries are1060 bytes and SHA256 `bbf91fd979faac0def9551c570e2e9f92b4e02d22f38ca5d98860b6284e1ea25`; license declaration and file presence/hash verified, full license text and complete dependency notice audit pending TR01.4.

## 4. Complete actual file inventory

All regular members were read without extracting; path rooted at package, no empty/dot/dotdot/backslash/control components, no duplicate paths, nonregular entry rejection, bounded count512, each file8MiB, unpacked total16MiB per archive. Actual observed58 regular entries, zero directory entries; declared file counts and unpacked bytes matched exactly. No adversarial archive negative fixture executed. Full file SHA256 inventory retained below from actual log.

### trystero

| Path | Bytes | SHA256 |
| --- | ---: | --- |
| package/LICENSE | 1060 | bbf91fd979faac0def9551c570e2e9f92b4e02d22f38ca5d98860b6284e1ea25 |
| package/README.md | 15258 | 8d2d6b2742d1164807c860cdf7bc65f2c44f9d1ab02a34de2db08a9fdb045202 |
| package/dist/index.d.mts | 36 | 4479901391c752fc95c60d8a642b2b2f7971f86d27a2b97ce61c55f0b617a01e |
| package/dist/index.mjs | 49 | acee4b62f6be67303611e9605ffb59d204ee8b75d54fcd5b3ce8b540d8ae79d0 |
| package/package.json | 974 | b0613945d76d5270198528e1d4b8987f8c0e8cbb102e776713d076ac5ccaaa45 |

### @trystero-p2p/nostr

| Path | Bytes | SHA256 |
| --- | ---: | --- |
| package/LICENSE | 1060 | bbf91fd979faac0def9551c570e2e9f92b4e02d22f38ca5d98860b6284e1ea25 |
| package/README.md | 15258 | 8d2d6b2742d1164807c860cdf7bc65f2c44f9d1ab02a34de2db08a9fdb045202 |
| package/dist/index.d.mts | 574 | 9965be4e4ff2e122c294a8b28f9637aba937f0d256f6e77a19833b7834d4d5a0 |
| package/dist/index.mjs | 13696 | 013277d10dcb222bb77f37b9a81db2b12ce6d3b10bb7703ca7f68fff4efeab4b |
| package/dist/protocol.mjs | 1457 | a8372626da28e449d6c99198650138ee416949d7f532dca7b3902ad1469fa4c6 |
| package/package.json | 932 | 8e496df9e43014e06b216180b0055ea9b45ba77510504a9720591f8dcc8f54ad |

### @trystero-p2p/core

| Path | Bytes | SHA256 |
| --- | ---: | --- |
| package/LICENSE | 1060 | bbf91fd979faac0def9551c570e2e9f92b4e02d22f38ca5d98860b6284e1ea25 |
| package/README.md | 15258 | 8d2d6b2742d1164807c860cdf7bc65f2c44f9d1ab02a34de2db08a9fdb045202 |
| package/dist/action-wire.mjs | 39052 | c93e7d74b2c81430272197ad9cc5a96cdff360baa824d2f4d18dd46b5bd8057e |
| package/dist/actions.mjs | 19511 | 0a3a11720ac8641bd7aec1d9eeff718bafc39036128a85017b48cabb9e1870af |
| package/dist/anti-entropy.mjs | 7009 | ec8e51fe5f6d96894d785411cdb4a4149f67ee303b7f8ab469ff8c8787806b82 |
| package/dist/authority.d.mts | 161 | feaf4bc78861ab2274aabb82e5a29a1af0eed501c9361b2d1ba1aefefefa0b8d |
| package/dist/authority.mjs | 43584 | 6377890d9773d3823a42a8f7266d856f2267575a505fabab19b08d6b2ca6ab4e |
| package/dist/crypto.d.mts | 65 | f95f226d9e34e74a0506c085c0fc10069cb878231496292bdcf9658408d4028b |
| package/dist/crypto.mjs | 7450 | 9f59c49f4301da590f54135de0a1f6bd97ec8a8fe7c52aa00406c477561f0201 |
| package/dist/data-limits.mjs | 359 | d1608ba3ead82c8df66e0a1ce988cc8dc5171878f79595c8dd9860eda0199c9c |
| package/dist/emitter.mjs | 3922 | b2e3ed3ae55ffb4cd24ef65bba32eafdc8080df9267565c9830375318640accc |
| package/dist/handshake.mjs | 12728 | 19be6fd2152bdcc5c162f0789922a0dd75adc1728e4bda15969ccbe649e5b2e2 |
| package/dist/identity-idb.mjs | 4567 | 6ea6c3fe25c0311e13f1d796af1ad0c9afc3ad4d6a5f4b939b1446a2e485380e |
| package/dist/identity.d.mts | 363 | 602ea6617d785d7524cdb90cc264181e4eeed9e4b41cb0ebe71cd64200886b7d |
| package/dist/identity.mjs | 20637 | c7842c0369feddd33840965e894ab8c7ed5648122df0d6ef8804ba5f1a398421 |
| package/dist/index.d.mts | 4675 | d2f9c8a7657442d94b395555d1528853c29df1fa8526676ae71a28af8f61104a |
| package/dist/index.mjs | 1011 | 6ae501fee1032c3bc04a0721dc94c860239c11c6d8ae83c4279110c3c95158ea |
| package/dist/internal-types.d.mts | 4590 | a0082f409a72ac08bd0116bad71f9d3c765a8eeff5db3b24f447c22aebe33e51 |
| package/dist/media.mjs | 17609 | be74c8dd633b193884fcd630b3d77c3637f31fb8508af04515fb564f2cb833e7 |
| package/dist/offer-manager.mjs | 2543 | 2bbc163c1bee77f93c852e87286b234d0e4c3c48c9bab080b08875f8a7275df0 |
| package/dist/peer-transport.mjs | 4415 | f005f31f52a209ff860a133319fd0fa1a6bc5121318421ba2381b6130bc12b73 |
| package/dist/peer.mjs | 18024 | eb63742e7dac54267fdccee2c4807f6858ab343654c888c7c92d0a41714eb375 |
| package/dist/primitives.d.mts | 325 | 3680d1079cdf8ec49daad9f8c35d5b361812fa8c2f8166463eca2a727dc07cf7 |
| package/dist/primitives.mjs | 4233 | efcfbb51216780969963c0e1a8e6c64b94d0cfca2441f5b6e1c7dce8df3d1c13 |
| package/dist/relay-manager.d.mts | 1198 | 6fbf6f87ce0b9d272dc61ac0f2249fb9692bb05487188371eb12fd1525044d27 |
| package/dist/relay-manager.mjs | 10402 | aac6442e4411dad6d86879c47e7461ec99125bfaeafb234a693d2b5fe387d94e |
| package/dist/room.mjs | 42885 | 446af3e42ad85364fb38fae2b5d2195b3bda265f7f76f10bfa07f2b11c41ebda |
| package/dist/scale/crypto-frame.mjs | 6611 | 00566e9ba87964991cc29b8e024755b54f7532f1736b03ff221e69f1b038d268 |
| package/dist/scale/data-plane.mjs | 20458 | b6070b598a5f4fda6c31f1579b3808c1bb482b59cfd516bdbb65279b04dea51e |
| package/dist/scale/descriptors.mjs | 26804 | 3a6a46b3fe19368d010aaa168ddabb607658f26c028e38a7fce774ec7d2f513f |
| package/dist/scale/index.d.mts | 162 | de84b11e2d12e9884393192f41f793355d321c1231d0b18e3b0d6eae2dbe55c1 |
| package/dist/scale/index.mjs | 7775 | 8afcf0ab9c0df1567668f884f9d2ddfc73540fc02d4f2bee44919d70134a4db9 |
| package/dist/scale/manager.mjs | 17045 | 1f51f073d0b50e68ea0713cc98a1a76ecbe602187cb374be2041719ac8599039 |
| package/dist/scale/routing.mjs | 21555 | 78f1c9d3d448886bf8229f4188c46dcb7bd782e1e8b222b05cd3ec7e811259e9 |
| package/dist/scale/seq.mjs | 3208 | 7a177ccb4ae7a16b8b7ce1d6b5f30482801582b7e72969992051ab5a9fef047c |
| package/dist/scale/topology.mjs | 5105 | 98d2f16feceb78f9546c776a937e374bbdfbeb617280235a1e9c957ba8ae886f |
| package/dist/signal-handler.mjs | 29795 | 1cda62cc76db168e2bbc7f101c20fae3c5120066c80f5ecccc3c19b9a680b7b7 |
| package/dist/signed-record.mjs | 8019 | 2633c017efb66e70f0234c34086b10b773bfac09b7896d406785d54e1c0098e0 |
| package/dist/state.mjs | 53843 | 91e3f51e4c60f4805f6864797d959a988c9d41ad45a7e9562472e1ee068b20dd |
| package/dist/strategy.d.mts | 343 | e1b553c5a055f5b458c6f70b6af179c2f55cb31ced7dcbe54fd7694fafb0afde |
| package/dist/strategy.mjs | 18563 | c90e58da61ae3aa167f181595104cc949e7bfa984139123113a880bd0bc962ba |
| package/dist/topic-strategy.d.mts | 412 | 30b841956b61ffe841421f106632e0a183e90daa5bb150f106b61a3c9074b8cc |
| package/dist/topic-strategy.mjs | 2175 | f0e7993bd7a44a2c23ae46513f088c8307189587500805d8d3fc76c91febac87 |
| package/dist/types.d.mts | 13698 | c90ef61156324fbcca4c827fb5ca195106a05606a627cbbb611a491f62ce0885 |
| package/dist/utils.d.mts | 187 | 527915c2ead74017b68cbebbeba975ae5495c0b9f0ea5fa3ca22dfaff3f83050 |
| package/dist/utils.mjs | 7902 | 53cc0e8453a7f7dd015264e687f1acc469bc9d849bfe97dabf61d08228285962 |
| package/package.json | 963 | 6d97a206024aef9b68ec8001c13da89e57376dd6e656980484d6e758d577c620 |

## 5. Final disposition and handoff

Observed TR01_ARTIFACT_AUDIT PASS packages3/install false/sdkImport false/provider false and TR01_CLEAN_PASS; package.json, package-lock.json, .npmrc and tests/foundation/artifact-license-baseline.json all SHA256 verification OK; clean git status required. Scratch EXIT cleanup in workflow, no independent post-cleanup inventory. Temporary workflow excluded from work/main. No new runtime tests, no application SDK execution or real transport. TR01.3 next: fetch these same pinned bytes and inspect actual public declaration and entry/native implementation text, compare exact hashes, map required API and native ownership. TR01.4 isolated lock resolution and license audit remains NOT_RUN. Q07/Q08 and Q05/Q06/PH04/M02 holds unchanged. No risk closure or provider approval.
