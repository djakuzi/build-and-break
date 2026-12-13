# PH04.6F.2 — durable fail-stop contract (HOLD)

Local synthetic model only; no deployed authority, real cancellation or native
execution. Exact tested source d86768999614e0191839e1b61309f43dd67e830d.

A trusted independent control plane may record a confirmed source conflict,
observation conflict, boundary failure, ambiguous gate outcome or trusted
cancellation. Scope and evidence digest are bound to the existing grant; the
digest is not proof of authenticity. Untrusted request rejection alone cannot
invoke stop_fixture. Independent incident verification and authenticated
authority remain prerequisites. No automatic retry on denial or ambiguity.

The common ledger has an immutable stop record keyed by fixed operation. Its
transaction uses BEGIN IMMEDIATE and FULL synchronization, serialized with
claim/issue/consume; after committed STOPPED no new gate can pass. Ordinary
SQL update/delete/replacement are rejected by triggers. There is no resume
or reissue API. A stop may be recorded even after revocation or expiry.
The first committed reason/digest/time is retained; later stops deny without
replacement. Existing consumed permits remain historical facts. Local DB
administrators, deletion, backup rollback, storage outage or tampering are
outside this fixture guarantee. Real durable authority must resist rollback.

A gate committed before STOPPED may already have authorized work: the stop
does not undo a prior permit or kill running processes. Actual external
cancellation and acknowledgement are separate requirements. If a stop
transaction crashes before commit, persistence is not established; external
orchestration must fail closed on ambiguity, not resume or retry automatically.
A crash after commit leaves STOPPED intact.

Actual static CI 49173086036 job151268203068 SUCCESS: 59 fail-stop controls,
including two eight-process contention tests (four stop contenders versus
four issue or consume contenders), one stop winner, at most one gate winner,
no subsequent gate, process exits before/after commit, exact scope and
reopen persistence, SQL trigger denial. Prior guard79, lease90, observer157,
visibility77 and source21 also PASS. Repeated visibility import not counted
again. No additional candidate execution or VM boots.

Remaining material prerequisites: authenticated issuer/observer/control-plane,
independent push and instance proof, anti-rollback external store and trusted
clock, secure permit delivery, actual cancellation and acknowledgement,
owner/provider/authority decision and applicable independent human review.
All five native holds and blank label preserved, native NOT_RUN.
