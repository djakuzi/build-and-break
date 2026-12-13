# PH04.6F.2 — initializer-only enum admission draft

Status: HOLD, review preparation only. This document is not a lease, owner
approval, human review, native qualification or executable activation.

## Scope and pins

- Main baseline: `86b15242199ac0449ed605e9e72b3d3aad590a19`.
- Reviewed technical input: PR #23 head `c447bf6ebb1e3d25cd5fb0095e55a5f2442d7bea`.
- Held initializer-only launcher: `ph04C3CcdEnumExecutionDraft.yml`,
  blob `9efeba42305a2403044df9e5c0b8fe1db17abfe2`, five disabled jobs.
- Enum probe: `ph04C3CcdEnumEvidenceDraft.mjs`,
  blob `b39896425b9e79f4166c0283bc5ccfb72da3a1c9`.
- Independent retained replay: `ph04C3CcdEnumRetainedDraft.mjs`,
  blob `4978368fa84680476cc10f398668644823b34b54`.
- Archive/log collector: `ph04C3CcdEnumCollectDraft.py`,
  proposed replacement blob `d8cb8705ef495204d691931d81d4c584885355dd`.
- Proposed raw job-log transport: `ph04C3CcdRawLogTransportDraft.py`,
  blob `753e0034f53a0a1ca90dc09ea2b0c53070814397` (proposed shared deadline revision).
  Material security review pending; no owner approval is inferred.
- Candidate: published jolt-physics 1.1.2 archive, 12690947 bytes,
  SHA256 `83a16ad7cee7ff29f9ffc41bc1b036716a3025a738fbdb3fafe364cb05517d19`;
  selected JS 3235858 bytes, SHA256
  `c2555fa7fdc09ab079f8cdbe6faf8f2a2fea0c7fa8d078fc486101aea6e06b7e`.
- Node v24.23.0, Chromium 159.0.8154.6, existing pinned VM custody.
- Native source commit `1a14e5e68d25c425a70fd1f04dcad21339176615`,
  MotionQuality.h blob `6d944bda91cbc80741efce4aa406964626816f4e`;
  binding commit `4a180925b90660a19b75ae576bd8abca6673bf71`,
  IDL blob `449268b61b88f7456853da7ea639dd043d8ce59b`.

## Permitted proposed operation

One push-triggered attempt, exactly two fresh offline VM boots, one per runtime,
two distinct namespace initializations per boot, only own numeric descriptors for
Discrete and LinearCast, repeat reading the first namespace after the second
initialization. No explicit world, body, constraint, Step, CCD experiment,
callbacks, solver substitution, production dependency or distribution change.
No automatic retry, manual dispatch, broadened routes or extra package access.

Keep existing candidate archive and binary custody, UID boundary, host/guest
canary checks, network denial, browser renderer sandbox, process-group teardown,
worker memory and task limits, and immutable ramdisk checks. Preserve all failures.
The existing 120s per boot, 512MiB worker memory, 128 tasks, 1 CPU, zero swap,
128MiB scratch, 2MiB serial and 4096B report ceilings remain mandatory.
No physical acceptance follows from this operation.

## Required evidence

1. Exact executable source revision and inverse diff against the held draft.
   Only explicitly reviewed activation changes may occur, on a dedicated branch
   with an exact branch/path push trigger, attempt-one guard, nonempty scoped lease.
   No executable leaf has yet been created for this candidate.
2. Successful static run 49164825363 and synthetic enum/retained/ZIP run
   49165449288 (57 + 73 + 52 controls; 2765 cumulative distinct controls).
3. Mock-only VM rehearsal run 49165708107, workflow commit
   `0a8545b1d417691f56144a27df74fbdc4f5beba5`, blob
   `774e40ba78e16b5d00c3e626eaa9a37531cd4f08`.
   Actual SUCCESS: all five jobs and both isolated VM workers; job 151245066546.
   Node 28.694s, Chromium 43.984s, both peak 156090368 bytes; live host security,
   root worker counters and cleanup PASS. Mock report map 0/1 in both runtimes.
   Artifact 16697183644, 4632 bytes, SHA256
   `4ad378b96205fc9e9e55653c2aecd28f525d60951614f27d7756ff23b0115e40`.
   Independent mock retained audit submitted: run 49166152997, workflow
   `017371ce2c2681ec1ac200b3e6d4fc5246e20c0c`.
   Audit completion is a separate predicate, not inferred from VM success.
   Mock archive name, receipt marker and manifest scope deliberately differ
   from the native path and must never be accepted as native admission evidence.
4. Actual admitted run: five successful jobs, two successful isolated workers,
   exact archive/artifact/run/job identity and trusted logs, one eight-file ZIP,
   externally anchored receipt and serial hashes, bounded extraction,
   independent replay by the pinned validator.
5. Expected observations: Discrete=0, LinearCast=1 for both initializations
   in both environments, distinct namespaces and unchanged first namespace.
   A mismatch, incomplete run, malformed report, failed boundary or missing
   external anchor blocks subsequent native CCD admission. Matching source alone
   is not physical qualification.

## Raw log transport review candidate (mock-only evidence)

The original selected-excerpt audit did not establish the full log endpoint.
Run 49168374457 established byte-identical raw job logs through job, run ZIP and
attempt ZIP endpoints: 159648 bytes, 1356 lines, SHA256
`d8553c6c52848afa9593b8b7fa4d1ab051fd2483e3944513d42aea5b83294545`.
CLI view is diagnostic only: timestamps differ and ANSI is rendered differently.
The proposed enum collector routes job-log GETs to the hardened REST worker;
metadata and artifact ZIP GETs retain their existing contract. No fallback.
Actual mock regression 49168774689: 32 transport and 27 hardening controls,
exact full log, 8/8 archive files, deterministic 2/2 mock replay, native metadata,
log and decoder rejection, cleanup PASS. No new VM boots or candidate execution.
The earlier live-log failure is preserved as historical evidence.

Review: authenticated request restricted to the repository/job endpoint; one
canonical HTTPS storage redirect without credentials; no ambient proxy; bounded
4 MiB response; 60 s parent worker timeout; private exclusive file creation.
Remaining risks: storage service family allowlist is not an exact account pin;
trusted runner and Python standard library remain part of the TCB; the output
cap relies on trusted worker protocol; proposed campaign aggregate shares raw
job-log acquisition, with metadata and ZIP acquisition replaced by the proposed REST-only module below. No new dependency or resource lease. Exact native workflow,
owner decision, role mapping and human-review disposition remain pending.
Rollback: omit this proposal; old held launcher and main remain untouched.
Standalone controls are qualification-only, not an active workflow.

## Aggregate transport and deadline review (proposal only)

The aggregate default route binds all 23 job logs via the raw worker, retaining
3 metadata and 23 ZIP requests on the common GET interface (REST-only in the proposal below). No log CLI fallback. Exact
138 receipt anchors and 874 files remain required. Proposed collection budget
720 seconds, each request at most min(60 seconds, remaining); unchanged
1200-second workflow limit. Nominal 480-second reserve for setup, replay and
cleanup is not a measured live guarantee. Main-thread Linux alarm, monotonic
budget and per-child timeout; no timer replacement; failed staging and bound
record removed, incomplete individual downloads discarded, pre-existing files
preserved. Private diagnostic archives remain subject to caller cleanup.
Pinned aggregate checkout and all five/six hard-held jobs are unchanged;
future admission requires explicit reviewed checkout/source pins.

Run 49169606358: 2630/2630 reference controls twice identical, including 88
external custody controls, plus 59 repeated raw transport controls. Run
49169815827: 30 process assertions, actual immediate child exit/reaping on
both interruption paths, original mock log and 8/8 ZIP, 51 existing Python
controls and retained replay, native rejection, cleanup PASS. No additional
VM or candidate execution. Child cleanup is established only for tested
immediate children, not arbitrary descendants or all spawn/signal races.
No native live aggregate completion or actual physics inferred.
Rollback: omit this stacked proposal; prior draft and main remain untouched.

## Metadata and ZIP transport review (proposal only)

The shared GET interface now uses the qualification-only metadata/ZIP REST
module, blob `4ad34179c07d973f5c3a8aa5c509af99e38e5a05`.
Aggregate collector blob `179ec44629342b79a2bd233ac480e81121a39c78`.
Exactly three metadata routes for numeric run IDs (run, attempt-one jobs,
artifact inventory), and one artifact ZIP route for numeric artifact IDs.
Metadata: at most 2 MiB, JSON content type, no redirects. ZIP: exact
expected byte count, ZIP signature, at most 20 MiB, one canonical HTTPS
storage redirect with no authorization forwarding. Enum-specific 5 MiB
limit and all independent SHA256, ZIP and receipt checks remain unchanged.
No CLI fallback. Worker has minimal environment, no ambient proxy,
bounded file/core limits, parent timeout, exclusive private output and
rollback on failure. Shared raw log route remains separate and unchanged.

Actual CI 49170368184: 54 metadata/ZIP controls, 59 repeated raw controls,
24 exact leaves, 2630/2630 reference controls twice identical.
Actual CI 49170373859: 42 process assertions, all three live mock metadata
requests, original raw log, two byte-identical ZIP downloads (4632 bytes)
with PATH deliberately unavailable, eight-file retained mock replay,
51 existing collector controls, native rejection and cleanup PASS.
No new VM boots, native run, or production changes. Live evidence is the
fixed mock run only; no live 23-shard campaign is qualified.
Service-family storage allowlist is not an account pin; trusted runner
and child remain in the TCB; immediate child cleanup is not arbitrary
descendant-tree qualification; nominal reserve is unmeasured.
Rollback: omit this stacked proposal. No active workflow or launcher
changes, new dependencies or new execution lease.

## Decision and rollback

Under docs/project/workflow/rules/changeRule.md, material native execution
requires an exact reviewed decision; previous B02 and C01/C02 one-time exceptions
are consumed. Ordinary engineering delegation does not itself approve a new
lease or waive any required human review. Review candidate and exact executable
diff separately, record owner/role mapping, allowed scope, human-review
disposition and one-shot conditions before activation. Do not infer approval
from this draft. Until then keep both native launchers held, PR draft, main
unchanged. Stop on failure, retain diagnostic evidence, do not rerun or expand
scope automatically. A successful retained initializer-only result would permit
consideration of CCD admission, not close Q02/Q03/M02 or PH04.C3.

Owner disposition: NOT RECORDED.
Executable revision: NOT PREPARED.
Independent native enum result: NOT_RUN.
