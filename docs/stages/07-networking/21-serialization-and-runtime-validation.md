# Rivet Paradox — Serialization & Runtime Validation

## 7.21 — Serialization & Runtime Validation

**Date:** 2026-12-07  
**Status:** codec/framing design selected; actual scanner, schemas, sequence and transfer contracts and runtime evidence open.  
**Baseline:** djakuzi/build-and-break main 61ad0caeec55d30733631a9376194f9c1d5ebd75.  
**Plan:** [Networking plan](00-networking-plan.md), [Delivery](12-transport-delivery-and-backpressure.md), [Compatibility](16-compatibility-architecture.md), [Protocol](19-protocol-architecture.md), [Registry](20-message-contracts-and-registry.md).  
**Blind:** feature/engine-math @ a82b73ed1be0b34e2282e6b9719ec0ddbba34796 read-only.

## 1. Evidence and limits

Reviewed RP 7.12/16/19/20, [5.16 Storage & Serialization](../05-tech-stack/16-storage-and-serialization.md), [5.22 Tech Stack Review](../05-tech-stack/22-tech-stack-review.md). Prior selection zod@4.6.7, bounded JSON Blueprint, strict schemas, no coercion and no mandatory runtime eval. Registry has 71 candidate entries, no finalized concrete runtime schema. [Blind Match flow](https://github.com/djakuzi/blind/blob/a82b73ed1be0b34e2282e6b9719ec0ddbba34796/docs/apps/client/architecture/sections/match-flow.md) leaves exact binary format, precision and compression to measurements; adopt transport-independent protocol, not Blind-specific wire format. 

Public reference review 2026-12-07:
- [RFC8259 JSON](https://www.rfc-editor.org/rfc/rfc8259.html), [RFC7493 I-JSON](https://www.rfc-editor.org/rfc/rfc7493.html), [RFC8785 JCS](https://www.rfc-editor.org/rfc/rfc8785.html): UTF-8, duplicate names, Unicode and interoperable/canonical numeric rules; RP chooses stricter wire lexical policy, not full canonical JSON requirement.
- [MDN TextDecoder constructor](https://developer.mozilla.org/en-US/docs/Web/API/TextDecoder/TextDecoder), [ignoreBOM](https://developer.mozilla.org/en-US/docs/Web/API/TextDecoder/ignoreBOM), [DataView](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/DataView), [getUint32](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/DataView/getUint32): fatal decoding, BOM behavior, explicit byte order and span.
- [Zod npm](https://www.npmjs.com/package/zod) lists 4.6.7; [strictObject API](https://zod.dev/api), [basics](https://zod.dev/basics), [compilation/CSP](https://zod.dev/compile): strict unknown-key policy, safeParse result, allocation and jitless consideration. Pin retained, not a complete artifact/advisory audit or runtime proof.

No source, dependency, generated schema, codec implementation, scanner prototype, build or actual browser/network tests. Synthetic JSON size arithmetic only. Exact final schemas and limits depend on later sections; no approved provider or adapter feasibility proof.

## 2. Decision register

| ID | Topic | Direction |
| --- | --- | --- |
| NET-SER01 | Codec baseline | Hybrid fixed binary envelope + UTF-8 JSON + raw chunks |
| NET-SER02 | Fixed envelope | Exact offsets, big endian, one frame per transport unit |
| NET-SER03 | Header validation | Bound actual byte span before any allocation or decode |
| NET-SER04 | Bootstrap version | Minimal parser independent of negotiated codec |
| NET-SER05 | JSON body | Strict UTF-8, plain closed context and payload |
| NET-SER06 | UTF-8 | Fatal decoding and explicit BOM/Unicode policy |
| NET-SER07 | Bounded preparse | Duplicate-aware token/structure scanner before JSON.parse |
| NET-SER08 | Numeric representation | Finite ECMAScript number semantics with canonical token guard |
| NET-SER09 | Primitive schemas | Validate encoded identifiers and strings precisely |
| NET-SER10 | Zod policy | Retain pinned zod@4.6.7 as structural validator |
| NET-SER11 | CSP and schema safety | No runtime code generation dependency |
| NET-SER12 | Shape vs semantic checks | Validation layers and explicit outcomes |
| NET-SER13 | Chunk format | Binary raw bytes with length-prefixed bounded metadata |
| NET-SER14 | Transfer content | Independent bounded semantic encoding, no nested frames |
| NET-SER15 | Parsing resource bounds | Separate unit and transfer budgets |
| NET-SER16 | Outbound encoder | Validate before stringify and byte custody |
| NET-SER17 | Decoder contract | Pure bounded result, no side effects |
| NET-SER18 | Budget arithmetic | Measure illustrative frames and preserve future overhead |
| NET-SER19 | Compression and quantization | Disabled baseline; evidence-driven reserve |
| NET-SER20 | Fault and diagnostics | Bound failures and avoid reflection |
| NET-SER21 | Verification and handoff | Static arithmetic and sourced API review, actual implementation open |

## 3. Decisions

### 7.21.1. Codec baseline (NET-SER01)

**Принято:** Compare all JSON incl base64 chunks, MessagePack/CBOR, Protobuf, custom fixed-layout entire state. Choose 12-byte binary framing with minified UTF-8 JSON context/payload for ordinary units and raw chunk bytes with bounded JSON metadata for type903. Readable semantic DTOs, early cheap type/length gate, no base64 expansion for chunks; costs JSON text/parse allocations. MessagePack/CBOR reserve only measured and explicit version/profile supersession; no dependency or codegen now. Same byte codec Local/Remote, Solo no codec. Portable Blueprint file remains separate JSON contract, not network frame.

### 7.21.2. Fixed envelope (NET-SER02)

**Принято:** Magic RP=0x52 0x50, framingVersion uint8=1, codecVersion uint8=1, type uint16 BE, reserved uint16 BE=0, bodyLength uint32 BE; header12 bytes. One complete RP frame per Core unit, no concatenate/stream scanning/padding/trailing data. ProtocolVersion from accepted immutable release agreement (bootstrap descriptor before admission), not a duplicate mutable header. Codec version1 includes both body forms; registry type selects form, no remote flag selection. Unknown magic/version/type/flags/size -> fail closed before body parse. No CRC or new crypto; DTLS plus application semantic integrity checks, transfer digest separately.

### 7.21.3. Header validation (NET-SER03)

**Принято:** Accept owned Uint8Array exact byteOffset/byteLength only, no SharedArrayBuffer mutable aliases or arbitrary SDK object. Check actual length >=12 and <= route cap, then DataView restricted to view span with explicit BE; validate declared bodyLength==actualLength-12 (safe subtraction) and nonempty body; no allocation from attacker length, no overflow/truncation. Registry lookup exact supported entry, phase/direction and per-type cap before parse when safe. Provisional B/Q 2048, ordinary8192, lobby4096, chunk4096. Reserved R or incomplete entry never dispatched. One receive frame no resync by searching magic.

### 7.21.4. Bootstrap version (NET-SER04)

**Принято:** Framing v1 codec v1 restricted bootstrap JSON decoder and known initial/resume registry only under observed provisional route. Unsupported header/version no presumed compatible response; drop/fault bounded. Descriptor handshake/protocol/codec equality per 7.16, no negotiation of weaker schema or profile. After admission enforce immutable agreement. Bootstrap profile/SessionId/txn assertions not identity. No remote codec loading.

### 7.21.5. JSON body (NET-SER05)

**Принято:** Ordinary body exactly one JSON object with context and payload, no duplicate type/version or role/priority fields; type from header determines closed schema. Context variant derived from registry, where multiple variants allowed use exact explicit discriminator (B0/B1 etc) and closed fields, no nullable bag. Sender uses JSON.stringify of validated fresh plain DTO, no pretty whitespace/replacer/toJSON hooks. Receiver accepts valid permitted JSON whitespace/key ordering, not required JCS byte canonical; reject invalid tokens, duplicate keys, forbidden keys and noncanonical numeric lexemes. Compatibility and semantic canonical digests use JCS only on approved normalized data per 7.16. Never hash arbitrary received JSON text as semantic equality.

### 7.21.6. UTF-8 (NET-SER06)

**Принято:** Reject UTF-8 BOM bytes EF BB BF at start of JSON section; TextDecoder('utf-8',{fatal:true,ignoreBOM:true}) plus explicit BOM rejection, decode once non-streaming. Reject invalid UTF-8, unpaired surrogate after escaped JSON string decoding, disallowed field controls/Unicode and noncharacters per chosen I-JSON subset; valid emoji allowed subject to field bounds. TextEncoder UTF-8 size not JS string.length, validate outbound strings before encoder to avoid replacement. NFC only where domain schema requires (label), not silent normalization of wire identity or entire JSON. Distinguish escaped keys after decoding; reject duplicate decoded key even if different escapes.

### 7.21.7. Bounded preparse (NET-SER07)

**Принято:** RFC8259 permits parsers with different duplicate behavior; JSON.parse loses duplicate evidence. Require reviewed bounded lexical preflight, iterative stack, exact JSON grammar/string escape decoding and per-object decoded-key set; reject duplicates before full parse, forbidden keys __proto__, prototype, constructor and reserved Object.prototype property names in protocol object schemas. Bound depth, value/member counts, decoded string/key bytes, number token length, raw bytes and work. No regex-only JSON parser or unbounded recursion; implementation strategy qualified at stage9, no new library chosen. Scanner must agree with native parse on valid/invalid tokens; fail closed on mismatch. Use native JSON.parse only after preflight; never eval/merge untrusted data. No claim scanner implemented.

### 7.21.8. Numeric representation (NET-SER08)

**Принято:** All numeric tokens must parse to finite binary64 and equal ECMAScript JSON.stringify(Number(token)) as lexical spelling; rejects -0, 1.0, rounded unsafe spellings, overflow/underflow and noncanonical exponent spelling. Sender uses standard JSON.stringify of validated values. This is intentionally stricter than RFC8259 and not full JCS; no claim decimal exactness. Integer fields Number.isSafeInteger plus explicit per-field min/max, no coercion, no wrapping or fractional ID; floats bounded per semantic units and finite, normalize -0 only in approved owner before encoding or reject. No NaN/Infinity/null substitution, BigInt, implicit quantization, or arbitrary reduction of physics accuracy. Positive ticks/counters scoped per 7.20; tick0 allowed.

### 7.21.9. Primitive schemas (NET-SER09)

**Принято:** Canonical unpadded Base64URL ID16 bytes/22 chars, digest/proof32 bytes/43 chars, exact decode/reencode and alphabet; distinct branded types, no same-string authorization. Base62 technical creator ref only in approved invite contract, no normal SDK object. Versions uint8 positive candidate and current exact values; message type header uint16. Counters safe integer >0, tick >=0, domain IDs unchanged. String lengths count code points and actual UTF-8, field allowlist, NFC label validated not auto-trim during decode, no raw error text. Missing vs null vs zero distinct, no defaults/coercion.

### 7.21.10. Zod policy (NET-SER10)

**Принято:** 5.16/5.22 pin confirmed npm listing; z.strictObject at every nested object boundary, exact discriminated unions selected by header and context, bounded arrays/strings and refinements on already bounded data. safeParse typed result; only use parsed output after success, treat possible deep clones/error allocations as real costs. No z.any/unknown escape, loose/passthrough, implicit coercion/default/catch/transform to silently repair untrusted input. No dynamic schema from peer; no recursive lazy unbounded grammar. Exact installed source/dependency/CSP/advisory audit at stage9/14; no install now. Zod cannot detect original duplicate keys after JSON.parse, enforce lexical guard first.

### 7.21.11. CSP and schema safety (NET-SER11)

**Принято:** Use documented jitless configuration before schema initialization as candidate, do not enable z.compile runtime/new Function or unsafe-eval to make validator work. Verify pinned built artifact under strict CSP including eval probes and all imports; no guarantee from docs. Require own-property presence, no schema keys inherited from Object.prototype, fresh allowlisted records, no arbitrary object maps or spread merge into state. Treat parser/schema exceptions as bounded local faults, not remote crash. Public Zod docs and source issues are guidance, not exhaustive audit.

### 7.21.12. Shape vs semantic checks (NET-SER12)

**Принято:** Core technical gate and observed origin; Match frame/lexical/schema; Match current context/phase/direction/identity, rate/sequence/causal; feature owner external permission; Game pure/domain semantic validation at actual admission/apply/execute. Zod valid does not imply admitted, committed or correct recipient. No Game direct import of protocol/Zod adapter; Game may use source-agnostic validators per 5.16. Recheck current generation before dispatch, no callback step, no remote state merge. Output typed local decode result or bounded category; no raw invalid bytes/issues/secret logs.

### 7.21.13. Chunk format (NET-SER13)

**Принято:** Only registry type903 TransferChunk uses body uint16 BE metadataLength + UTF-8 strict JSON {context,payload} (payload metadata only, no bytes field) + raw nonempty bytes remainder. Metadata cap512 bytes candidate including parent context, transferId/index/offset and future sequence fields. Actual byte span/length checked before slicing; exact expected chunk length/index/offset and parent/purpose checked against admitted manifest by transfer owner before copy/write. No Base64, nested JSON byte array, raw untyped file or SDK bulk. Body length cap4084, worst metadata512 -> raw <=3570; choose candidate raw chunk max3072 (3KiB) to leave margin, 7.24 fixes exact count/last chunk. No chunk acceptance before manifest or outside context. No zero length chunk, no trailing padding.

### 7.21.14. Transfer content (NET-SER14)

**Принято:** Complete transfer data is exact purpose-specific UTF-8 JSON DTO (initial/full/recovery state or explicitly allowed Blueprint) without per-unit RP header; manifest binds content codec/version, exact totalBytes, purpose and SHA-256 of exact assembled bytes, not semantic compatibility digest. No nested packet stream, executable content, generic file or remote checkpoint. Validate reservation/length/offset/coverage/digest then bounded decode+schema+owner semantic checks. TransferCompleted means verified complete bytes, not successful apply; StateObserved/other domain receipt separately. Keep 4MiB aggregate reassembly candidate, Blueprint file 2MiB ceiling from 5.16 applies until explicit revision; no automatic expansion. 7.24/31/36 refine exact manifest and semantic limits.

### 7.21.15. Parsing resource bounds (NET-SER15)

**Принято:** Candidate ordinary JSON raw<=8180 bytes, depth24, <=4096 total JSON nodes/members (count each value and each object member), <=1024 array elements, <=128 members/object, decoded key<=64 UTF-8 B, string<=2048 UTF-8 B, number token<=32 ASCII chars; stricter field limits win. Restricted JSON raw<=2036, depth12, <=512 nodes/members, <=64 elements, <=64 members/object, key64/string512/number32. Chunk metadata uses restricted limits +512 bytes. Complete transfer JSON<=4MiB (Blueprint<=2MiB), depth24 (Blueprint<=16), <=262144 nodes/members, <=8192 array elements, <=128 members/object, key64/string16384/number32, Blueprint parts1000/links4000 and field limits 5.16; these are protective candidates, not balance limits. Domain collection counts may be stricter; actual valid W1–W3 state fit and parser work/memory 7.47. Count before recursive validation, cap errors and tasks, do not assume 4MiB bytes equals total heap.

### 7.21.16. Outbound encoder (NET-SER16)

**Принято:** Feature owner produces immutable authorized DTO, fresh schema-specific plain records, no Vue proxy, accessor, prototype, cycle, function, typed native object, undefined, toJSON, Map/Set or nonfinite number. Validate shape/field bounds and recipient scope; count structural work before stringify, no unbounded source generation. Encode minified JSON via TextEncoder; check actual byte length incl header and registry cap before allocating/enqueueing frame. For chunk validate metadata and exact source slice, copy once per owned stage as necessary, charge actual copies. Never truncate or silently coerce to fit; use permitted transfer or explicit failure. Header write exact BE length; no sender chosen priority.

### 7.21.17. Decoder contract (NET-SER17)

**Принято:** Match codec receives owned bytes plus trusted route policy input, returns discriminated decoded/schema-valid message or typed failure; does not mutate Session, Game, queues or send error packets. Decoder consults injected immutable registry/schema, exact supported context. Context authorization separately using actual observed origin, no sender/receiver from payload. Raw chunk bytes retained as owned view only while backing lifetime charged, copy exact span if ownership transfer requires. No returned mutable alias across owners. Handler only after all guards. No extra root module or Core semantic import.

### 7.21.18. Budget arithmetic (NET-SER18)

**Принято:** Fixed header12 yields body maxima2036/4084/8180 at 2/4/8KiB. Synthetic JoinHello and JoinChallenge field shapes use canonical-length zero-like placeholder IDs/digests, profile max16, version1, label32 non-BMP Unicode points (128 UTF-8 B); descriptor and whole frame size calculated with UTF-8 count. Add illustrative 128-byte future sequence/correlation overhead inside caps, not fixed wire field or proof maximal valid final schema. Lobby/start/state sizes depend on unresolved semantic DTO, no false proof. Chunk max3072 + metadata512 + prefix2 + header12=3598 <=4096, remaining498. 7.22/24/49 verify actual maximum metadata/context and sequence before enabling.

### 7.21.19. Compression and quantization (NET-SER19)

**Принято:** No automatic gzip/deflate/Brotli, zip, arbitrary codec flag or decompression path. Avoid decompression bombs, CPU and hidden memory until real measurements. Optional compact state representation/binary codec/quantization only explicit profile/version and semantic precision bounds, scope preserved and no authoritative physics precision change. Full-first candidate not guaranteed fit, transfer if permitted. 7.30/37/47 evaluate actual workloads. No new dependency or prototype.

### 7.21.20. Fault and diagnostics (NET-SER20)

**Принято:** Distinguish frameTooShort/oversize, badMagic, unsupportedVersion/type, reservedType, invalidFlags/length, malformedUTF8/JSON, duplicate/forbiddenKey, complexityLimit, schemaMismatch, chunkMalformed, internalCodecFault; exact public safe mapping 7.49. Unknown/stale/malformed generally drop/fault per owner, no auto negative reply, never echo raw payload, Zod issue text/paths with untrusted keys, secret/digest values or stack. Candidate record first bounded category and <=4 safe fixed schema-path aliases only; no retain entire issue tree beyond validation lifetime, actual Zod error allocation bounded via preflight. Unknown native bytes not zero. Rate and escalation 7.46.

### 7.21.21. Verification and handoff (NET-SER21)

**Принято:** Compare known vectors for header endian/offset, malformed lengths/trailing data/unknown flags, invalid UTF8/BOM/escaped surrogates, duplicate escaped keys, number lexemes and bounds, forbidden keys, nested schema/unknown fields, canonical ID/digest, maximum actual message bytes, chunk span/manifest, bounded transfer parser, CSP and no eval, allocation/latency/fuzz and local/remote parity. No encoder/decoder/scanner/schema code executed or dependency installed; only synthetic serialization arithmetic and header fixture description. All 71 draft registry contracts remain disabled until concrete schemas/policies. Next 7.22 routing/sequence/correlation, 7.24 transfer, 7.49 final registry.

## 4. Binary framing v1

| Offset | Width | Field | Value / interpretation |
| ---: | ---: | --- | --- |
| 0 | 2 | magic | 0x52 0x50 (RP) |
| 2 | 1 | framingVersion | 1 |
| 3 | 1 | codecVersion | 1 |
| 4 | 2 | messageType | uint16 BE, exact registry entry |
| 6 | 2 | reserved | uint16 BE, zero only |
| 8 | 4 | bodyLength | uint32 BE, exact following bytes |
| 12 | bodyLength | body | registry-selected representation |

One complete Core unit = one frame. DataView over exact owned Uint8Array span with explicit byte order; reject truncated or extra bytes, unknown versions/flags/type, empty body and caps before parsing. No scanning for magic, arbitrary payload length allocation or shared mutable alias. Registry type903 selects chunk body; all other candidate types JSON object body. Protocol version bound to agreed descriptor and current route, not another unconstrained header field. Header itself is not authentication. Future framing changes require explicit compatibility supersession. Example header for type101 and illustrative bodyLength=100: 52 50 01 01 00 65 00 00 00 00 00 64 (hex); illustrative header only, not a valid complete JoinHello.

| Route/contract | Frame max B | Body max B |
| --- | ---: | ---: |
| restricted admission/recovery | 2048 | 2036 |
| LobbySnapshot | 4096 | 4084 |
| TransferChunk | 4096 | 4084 |
| ordinary maximum | 8192 | 8180 |

Actual per-entry lower cap wins. 7.12 Trystero inline frame margin: max RP8192 + SDK inline36 =8228 bytes (metadata absent), below16384 SDK threshold, not native route proof. No mandatory extra SDK fragmentation or private channel access. Actual native/SDK allocations beyond app frame accounted separately.

## 5. JSON body and validation

Conceptual shape: {"context":{...},"payload":{...}}. Header contains type, no redundant payload type. Context discriminator exact registry variant including multi-variant messages. No local EndpointRef, arbitrary recipient, role, priority or schema selectors. Exact context fields from 7.20 and future 7.22, no nullable bag. Sender minified JSON.stringify only after strict bounded outbound DTO validation. Receiver permits valid whitespace and key order, rejects duplicate decoded keys and unsafe lexical values. No full-wire JCS requirement. Numeric lexical rule: finite binary64 and raw token equals standard JSON.stringify(parsedNumber). 1, 0, 1e-7 valid spellings; 1.0, -0, 1e0, 1e999, 1e-999 invalid; per-field semantic limits still apply. Reject ambiguous rounded integer spellings; no precision guarantee beyond binary64. For canonical compatibility digest use separate domain-separated JCS normalized projection, not raw received bytes.

```mermaid
flowchart TD
 A[Owned bounded bytes and observed route] --> B[Header and exact length / registry cap]
 B --> C[Allowed type and bootstrap guard]
 C --> D[Strict UTF-8 / BOM check]
 D --> E[Bounded lexical preflight]
 E --> F[Native JSON parse]
 F --> G[Closed Zod runtime schema]
 G --> H[Current origin context and sequence checks]
 H --> I[Recheck at owner dispatch]
 I --> J[Feature handler / Game semantic validation]
```

For chunk only, check bounded metadata prefix, decode metadata through same JSON path, raw bytes separately validated against admitted manifest. No Game mutation or network send in codec. All failure edges typed and bounded. Duplicate-key scanner required before native parse; must handle escaped names, escaped quotes, Unicode surrogate pairs and exact grammar, count depth/nodes/members before constructing full object. Key restrictions include prototype-pollution names and Object.prototype inherited names (schema keys reserved, dynamic maps represented as bounded array records). Own-property checks for required fields; no object merge or default repair. Scanner implementation/qualification at stage9; differential tests, no new parser dependency approved. Zod safeParse after lexical cap, not a streaming parser or authorization. Schema errors may allocate; count budgets, don't retain raw issues. CSP jitless before schema initialization and no runtime compilation; actual pinned bundle and imports need tests.

| Candidate defensive limit | Restricted B/Q or chunk metadata | Ordinary unit | Complete transfer |
| --- | ---: | ---: | ---: |
| JSON bytes (before decoding) | 2036 (metadata512) | 8180 | 4194304 |
| Depth (root container=1) | 12 | 24 | 24 |
| Nodes + members | 512 | 4096 | 262144 |
| Array elements per array | 64 | 1024 | 8192 |
| Object members per object | 64 | 128 | 128 |
| Decoded key UTF-8 bytes | 64 | 64 | 64 |
| Decoded string UTF-8 bytes | 512 | 2048 | 16384 |
| Number lexeme ASCII bytes | 32 | 32 | 32 |

Count each JSON value plus each object member, including containers; no unbounded recursion. Field-specific limits win. Raw caps include actual encoded bytes, not string.length. Blueprint content additionally <=2MiB/depth16/1000 parts/4000 links and field constraints per 5.16. Complete transfer limits distinct from ordinary unit caps and aggregate reassembly; actual peak includes source, byte buffers, decoded UTF-16, scanner state, parsed tree, Zod result/errors, Game staging and old state. These ceilings are not gameplay balance/approved workload sizes. If valid required state exceeds caps, fail explicitly and revise representation/limits at 7.47, no silent omission. Large complete transfer work is not assumed to fit a single frame budget; schedule bounded work and measure main-thread stalls, exact design 7.24/46/47. No promise preflight can interrupt arbitrary synchronous JSON.parse.

## 6. Raw binary chunk

| Offset from body | Width | Meaning |
| ---: | ---: | --- |
| 0 | 2 | metadataLength uint16 BE, 1..512 |
| 2 | metadataLength | strict UTF-8 JSON context and metadata payload |
| 2+metadataLength | remaining | nonempty raw chunk bytes |

Metadata contains parent context, transfer ID/index/offset and later sequence/correlation fields, no duplicated bytes field. Purpose and authorized sender derived from existing manifest, no arbitrary upload. Check metadata length <=bodyLength-2, actual nonempty remainder and cap before slicing; expected chunk range and exact length from admitted manifest before copy into reserved buffer. Choose raw chunk max3072 bytes candidate. At max metadata: 12+2+512+3072=3598 B, remaining498 B inside4096. Arithmetic maximum with metadata512 is3570 B, not chosen chunk size. Actual context must fit metadata512 even after 7.22 sequencing; 7.24 confirms and explicitly revises if necessary. No zero-length chunks or padded final chunk; exact count/last length 7.24.

Manifest binds content purpose/version, exact total encoded bytes and SHA-256 of exact assembled content bytes. Separate from JCS semantic digests. Content is one approved semantic JSON DTO, not nested frames. No decode until complete coverage and integrity validated; then separate runtime and Game semantic validation/apply. TransferCompleted verified bytes != StateObserved applied state. No compression, native checkpoint or automatic import. 7.24 exact manifest/admission/state and resource accounting; no actual transfer implemented.

## 7. Synthetic size checks

Descriptor fixture has 22-character release ID, 16-character profile ID, version1, eight 43-character digests; placeholder A strings are synthetic canonical-length examples, not real secrets or hashes. Hello fixture context B0, session/request IDs, guest nonce, profile ID, label of 32 non-BMP code points (128 UTF-8 bytes), descriptor. Challenge fixture B1, session/request/txn IDs, guest nonce echo, host nonce, descriptor. Context kind included for conservative sample. No final schema or actual version-specific message validator invoked.

| Fixture | JSON UTF-8 B | With 12-byte header | With illustrative extra128 B future fields |
| --- | ---: | ---: | ---: |
| CompatibilityDescriptor (nested only) | 640 | n/a | n/a |
| JoinHello | 976 | 988 | 1116 |
| JoinChallenge | 889 | 901 | 1029 |

Descriptor cap1024 and sample frames+illustrative reserve fit2048. Actual sequence fields are not yet frozen; reserve is arithmetic only, not a wire field. No claim these are maximal valid complete final messages, nor that all 31 detailed contracts/40 reserved fit; actual complete schemas and maximum encoded fixtures mandatory 7.22/49. Lobby/Start/State sizes depend on unresolved semantic fields. JSON sender UTF-8 size calculated, not JS UTF-16 length. No performance measurements or implementation. At 3KiB raw vs base64 4096 characters alone, raw saves1024 B before metadata; no compression assumptions.

## 8. Ownership, faults and verification

Conceptual ports (not source):
```ts
type tDecodeResult =
  | { kind: 'decoded'; message: tSchemaValidatedMessage }
  | { kind: 'rejected'; reason: tSafeDecodeFailure };
interface iProtocolCodec {
  encode(message: tAuthorizedOutboundMessage): tEncodeResult;
  decode(bytes: Uint8Array, policy: tTrustedDecodePolicy): tDecodeResult;
}
```

Trusted policy supplied by Match current route/registry, not wire fields. Decode success structural only; context/sequence/authorization and Game semantics afterward. Frame/UTF8/JSON/schema/complexity/chunk faults separate from owner permission, result and uncertain transport. No raw payload, Zod arbitrary issue text, secret, stack, raw IDs or untrusted keys in diagnostics; first bounded category and up to four safe fixed path aliases candidate. No auto error response loop. Actual parser exceptions safe local fault; no hidden repair. Core neutral bytes only, no schema dependency; Match protocol codec/validation/registry, feature semantic owners and Game pure contracts, Config/Bootstrap controlled schema/version injection. No new package, exact tree7.50. Solo no codec.

| Verification scenario | Required later oracle |
| --- | --- |
| header truncation, nonzero offset, BE golden vector | exact bounded span |
| declared oversize/trailing/unknown flags/version/type | reject before payload parse |
| malformed UTF8/BOM/lone surrogate/noncharacter | fail without replacement |
| duplicate escaped keys, prototype names | reject before full parse |
| deep nesting, massive arrays/members and long strings | preflight counts and bounded work |
| numeric edge/rounding/-0/NaN/unsafe integer | canonical lexeme and field limits |
| unknown nested field/missing required/null/coercion | exact strict schema |
| invalid canonical Base64URL | reject length/alphabet/roundtrip |
| max valid admission/metadata and all enabled registry types | actual encoded bytes under cap |
| transfer range/digest/partial content | no allocation/apply outside reservation |
| Zod jitless and strict CSP | no runtime eval requirement |
| malformed input/error flood | measured CPU/memory, no reflection |
| Local/Remote/Solo | same wire semantics where applicable; no Solo codec |
| JCS normalized data vs raw JSON | correct distinct semantic digest |

Static arithmetic only, no actual parser, Zod execution, codec, fuzz, CSP or performance tests. Actual implementation qualification stage9/11/13 and release audit stage14; 7.46/47 resource/feasibility and 7.51 test design. No practical gates closed.

## 9. Risk register

| ID | Risk | Priority | Gate | Evidence objective |
| --- | --- | --- | --- | --- |
| NET-SERR01 | Header read outside actual Uint8Array span | Critical | 7.21/51 | nonzero byteOffset and short input |
| NET-SERR02 | Declared length drives unbounded allocation | Critical | 7.46/51 | actual length first |
| NET-SERR03 | Trailing bytes or concatenated frames accepted | Critical | 7.51 | exact frame length |
| NET-SERR04 | Unknown codec/type/flags fall back to decoder | Critical | 7.49/51 | default deny |
| NET-SERR05 | Provisional route parses arbitrary run traffic | Critical | 7.45/51 | bootstrap allowlist |
| NET-SERR06 | UTF8 decoder replaces malformed bytes or hides BOM | Critical | 7.51 | fatal and explicit BOM |
| NET-SERR07 | Escaped lone surrogate or invalid Unicode normalized silently | Critical | 7.51 | Unicode fixtures |
| NET-SERR08 | Duplicate decoded JSON key lost by native parse | Critical | 7.45/51 | duplicate-aware lexical preflight |
| NET-SERR09 | Lexical scanner disagrees with JSON grammar | Critical | 9/12/51 | differential/property/fuzz tests |
| NET-SERR10 | Deep nesting or token/member flood exhausts resources | Critical | 7.46/47 | bounded preflight |
| NET-SERR11 | Numeric rounding or negative zero changes semantic identity | Critical | 7.51 | canonical number lexeme and safe integer |
| NET-SERR12 | Nonfinite/undefined converted to null or omitted on encode | Critical | 7.51 | outbound strict validation |
| NET-SERR13 | Unknown nested field silently stripped or coerced | Critical | 7.51 | strict nested schemas |
| NET-SERR14 | Prototype inheritance or unsafe merge changes state | Critical | 7.45/51 | own-property and forbidden-key audit |
| NET-SERR15 | Zod runtime JIT violates CSP or dependency advisory unresolved | Critical | 9/14 | pinned artifact and strict CSP test |
| NET-SERR16 | Schema-valid input grants permission or canonical effect | Critical | 7.22/27/45 | layered context/domain gate |
| NET-SERR17 | Zod clone/error allocation exceeds raw byte budget | Critical | 7.46/47 | peak memory and fault tests |
| NET-SERR18 | Chunk metadata exceeds cap after sequence fields added | Critical | 7.22/24 | max actual metadata |
| NET-SERR19 | Chunk bytes copied outside admitted manifest range | Critical | 7.24/51 | offset/count/last length |
| NET-SERR20 | Transfer verified bytes treated as applied Game state | Critical | 7.31/36 | distinct receipts |
| NET-SERR21 | Transfer content parsed before reservation/completion/integrity | Critical | 7.24/45 | complete verified bytes first |
| NET-SERR22 | Blueprint or state collection ceilings silently truncate scope | Critical | 7.31/47 | explicit failure or reviewed format |
| NET-SERR23 | Compatibility hash computed from raw noncanonical wire JSON | Critical | 7.16/49 | domain-separated normalized JCS |
| NET-SERR24 | Synthetic handshake size presented as final maximum | High | 7.22/49 | actual encoded fixture |
| NET-SERR25 | Compression enabled without bounded decompression and version | Critical | 7.47/52 | explicit disabled baseline |
| NET-SERR26 | Codec error leaks credential or amplifies invalid request | Critical | 7.45/46 | bounded safe diagnostics |
| NET-SERR27 | Local bypasses wire codec or Solo initializes it | Critical | 7.48/51 | common path and factory spy |
| NET-SERR28 | Protocol codec imports SDK or Game gets protocol DTO | Critical | 7.50 | dependency audit |
| NET-SERR29 | Static arithmetic treated as runtime validation or performance proof | High | 7.51/52 | actual test evidence |

All open. Earlier NET-MSGR/PROTR/COMPR/DELR and other risks retained.

## 10. Handoff

21 decisions, 29 risk records (27 Critical, 2 High). Selected 12-byte BE envelope, strict UTF-8 JSON, raw chunk with 512B metadata and 3072B raw candidate, duplicate-aware bounded lexical preflight, Zod4.6.7 strict schemas and independent context/domain validation. Compression off; actual wire maximum, scanner strategy, CSP/allocations, semantic payload schemas and adapter evidence open. Next 7.22 Routing, Sequencing & Correlation. No source, dependency, prototype, provider activation, deployment, Blind writes or stage8.
