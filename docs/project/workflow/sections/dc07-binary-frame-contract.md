# DC07.3 — Binary frame and predecode boundary contract

**Status:** DESIGN FROZEN for bounded qualification candidate / implementation NOT_RUN / actual transport and enabled profile BLOCKED. Stage11 IT04, WP-DOMAIN-STRICT-THIN-CODEC, DC-A04, NET-SECR11–14, NET-SER01–04/13/16/17, NET-CON02. Match Protocol / Verification; Core owns neutral byte custody, Game owns semantics. Entry ca62dc70628d6cb4878aeef25044913432eb0d03; sole documentary write this file. [Entry](dc07-implementation-plan.md), [Registry](dc07-registry-enablement-contract.md), [7.6](../../../stages/07-networking/06-transport-abstraction.md), [7.21](../../../stages/07-networking/21-serialization-and-runtime-validation.md), [7.22](../../../stages/07-networking/22-routing-sequencing-and-correlation.md), [7.45](../../../stages/07-networking/45-network-security-and-privacy.md), [7.46](../../../stages/07-networking/46-network-resource-protection-and-diagnostics.md), [7.49](../../../stages/07-networking/49-complete-protocol-and-public-contracts.md), [7.52](../../../stages/07-networking/52-networking-architecture-review.md).

## 1. Exact wire layout and size

One complete Core unit equals one RP frame. No concatenation, stream scan, padding, resynchronization, compression, checksum, extra version or remote-selected representation. All multibyte fields unsigned big-endian.

| Offset | Width B | Field | Exact constraint |
| ---: | ---: | --- | --- |
| 0 | 2 | magic | 52 50 hexadecimal (RP) |
| 2 | 1 | framingVersion | 1 |
| 3 | 1 | codecVersion | 1 |
| 4 | 2 | messageType | canonical reserved uint16 ID |
| 6 | 2 | reserved | 0 |
| 8 | 4 | bodyLength | actual view length minus12, positive |
| 12 | bodyLength | body | registry-selected representation |

| Route / cap class | Max complete B | Max body B |
| --- | ---: | ---: |
| Restricted B/Q | 2048 | 2036 |
| LobbySnapshot / lobby cap | 4096 | 4084 |
| TransferChunk | 4096 | 4084 |
| Ordinary ceiling | 8192 | 8180 |

All caps include header. Effective complete cap=min(trusted route cap, canonical type cap); tighter independent owner limit may further reduce, never increase. Body cap=effective complete cap minus12; header-only12 is invalid,13 is structural minimum (not valid schema evidence). 603/601/605 max2048,604/602 max8192, independent of receipt retained detail. Use restricted lexical budgets only for actual B/Q context, ordinary for selected R even when type cap2048; lower raw-byte bound still applies. Never derive depth/count budget solely from numeric frame cap. 903 reserved raw format u16BE metadataLength1..512 + strict sequenced JSON metadata + raw1..3072; arithmetic12+2+512+3072=3598, margin498 to4096. Preserve recognition but reject raw903 before any body decoding in DC07 thin candidate; no raw transfer implementation or JSON fallback. B/Q root exactly context,payload; L/T/R/X exactly seq,context,payload, per7.22/49; exact selected R schemas next DC07.5.

## 2. Owned view and trusted input boundary

Frame functions operate synchronously on an exclusively owned, fixed-length Uint8Array view supplied by the trusted local consuming owner; not arbitrary remote JS object, SDK metadata, Blob, number array, SharedArrayBuffer, detached or resizable buffer. Use intrinsic brand/buffer checks or explicitly narrower same-realm Uint8Array guard and verify fixed ordinary ArrayBuffer before reading; reject unsupported views, do not coerce or read arbitrary object fields. Accept valid nonzero-offset subview of ordinary fixed backing buffer; actual byteOffset and byteLength define span. Never inspect prefix/suffix outside span or charge backing length as frame length; backing custody charged separately by owner. DataView(buffer,byteOffset,byteLength) exact span, no whole-buffer default. Ownership/exclusive access and no mutation during synchronous codec call are composition premises; brand check cannot prove alias absence. No Proxy sandbox, hostile realm guarantee or actual native memory claim.

Core reserve actual byte charge before owned copy at ingress, then transfers custody on drain. DC07 no actual adapter or queue; tests supply independently owned fixture span. Header validation is scalar-only, no body copy/parse/decode or allocation based on declared size. Internal header result copies fixed scalar metadata only, no returned mutable backing alias or remote fields in diagnostics. After policy pass, decoder consumes exact bounded body span synchronously with no deferred reference; if retaining bytes, copy exact span under separate charge. No callback may mutate owned frame during borrowed lifetime; trusted capabilities responsible for this premise. Header read not authentication or schema validity.

## 3. Deterministic guard order

F-A: validate trusted route policy and owned view contract; actual length below12 => frameTooShort, above route cap => oversize. Invalid trusted configuration is integrity fault; unsupported view => fixed local invalidBytes. Route cap must be supported positive configured cap no greater than8192, no remote cap. No DataView construction/read before actual span bound. F-B: read magic, framing/codec versions, reserved flags, then bodyLength; exact actual subtraction and nonzero; reject badMagic, unsupportedVersion, invalidFlags or invalidLength. Type read as unsigned scalar; no truncation/wrap/declared-length allocation. F-C: canonical reservation lookup, unknown => unsupportedType, per-type cap => oversize, reserved unsupported body mode or absent selected descriptor => reservedType. Header-only reader may return structural metadata for reserved known type for isolated tests; that result is never an enabled decode result. F-D: predecode policy checks trusted observed direction, current phase/active recovery condition, exact current qualification selection and compatible revision/context family; denied => fixed local ineligibleRoute. No body decoding or schema/handler call on any failed F-A..D. F-E: bounded body UTF8/lexical parse, selected exact schema, current context/own correlation and owner predicate, then fixture-local handler only through separate candidate consumer. No generic decoder fallback. Final function signatures/exact closed error vocabulary frozen DC07.6; categories above private local, not wire ProtocolRejected reasons.

For selected 603 P→A and604 A→P, R and current active only; during recovering arm/refresh deny even if prior generation or known commandRef; actual postgate activation is external proof, fixture boolean is explicitly local premise. 601 optional only if qualified later; all other types remain non-dispatchable in this scope. No sequence ledger advance from codec; no route fence/send/reply or state mutation in pure decode; actual ordered invalid frame handling belongs Match runtime. No automatic 1105 reply, error payload echo, raw buffer/log/stack retention or speculative downgrade. Unknown/capability mismatch does not produce a semantic Game rejection.

## 4. Outbound and exact byte accounting

Private encoding path accepts only reconstructed closed owned schema-valid DTO for explicit eligible candidate descriptor; no arbitrary raw object stringify or user-supplied type/cap/priority. Validate structure and owner/route eligibility, enforce canonical numeric/string and lexical budget (next contracts), then minified JSON.stringify without replacer/toJSON and TextEncoder. Check actual UTF8 body bytes and complete cap before allocating final frame, not JS string.length. Body encoding itself is bounded by validated owned structure; no claim exact heap usage. Construct fresh exact-sized Uint8Array(12+bodyBytes), write literal magic/versions, canonical uint16 ID, zero flags, uint32 BE length, copy body into offset12. No source mutation, transfer, enqueue, seq allocation, truncation or hidden receipt substitution. Fixture frame construction may deliberately create malformed bytes independently of production encoder, so structural cap tests do not require a fictitious maximally padded valid semantic payload. No raw arbitrary-body public encode API. Source schema-valid does not imply actual transport or owner permission.

## 5. Independent structural vectors and required negatives

Literal header vectors (hex, header only; append exactly indicated body bytes for structural test, independent schema vectors separately):

| Type | Body B | Header hex |
| ---: | ---: | --- |
| 603 | 100 | 52 50 01 01 02 5b 00 00 00 00 00 64 |
| 604 | 8180 | 52 50 01 01 02 5c 00 00 00 00 1f f4 |
| 603 | 2036 | 52 50 01 01 02 5b 00 00 00 00 07 f4 |
| 903 | 3586 | 52 50 01 01 03 87 00 00 00 00 0e 02 |

Documentary arithmetic check executed in tool JavaScript: decoded all4 literal vectors using standard DataView, matched RP magic, versions, type, zero flags and expected BE length; no repository codec/runtime executed. Test exact route/type maxima and one-over, 0..11 short,12 empty,13 structural minimum, declared0/short/long/0xffffffff, wrong magic/versions/reserved, unknown ID, reserved disabled known ID, wrong direction/phase/recovering, valid view with sentinels outside offset, truncated view despite larger backing, extra/concatenated bytes, unsupported view/shared/resizable/detached, exact encoder bytes and independence, UTF8 multibyte length vs code units. Instrument preflight failures: zero body parser/schema/handler calls, no partial result, fixed error category. 903 valid header structurally recognizable but no body parse. Verify independent cap arithmetic and early rejection; no timing, actual heap, resource custody or transport proof inferred from fixture. Fuzz only bounded isolated byte spans and header mutations, seeded denominator next DC07.6.

**Residual holds:** actual Core ingress ownership/transport, authenticated origin, sequence/fence/dispatch, approved live profile, native allocation and measured route resource behavior remain OPEN. No raw903/complete transfer enablement, public API, dependency, permanent CI or C2/C3 change. Next DC07.4 strict UTF8 and iterative JSON lexical contract.
