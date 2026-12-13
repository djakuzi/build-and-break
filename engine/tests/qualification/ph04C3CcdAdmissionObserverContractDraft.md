# PH04.6F.2 — Trusted Admission Observer contract (HOLD)

Synthetic model only. No live authority, authenticated channel or authorization.

## Inputs and sequence

The external issuer verifies the owner decision and applicable independent review
for the exact executable commit/workflow blob before binding the operation to
one run and attempt. The observer obtains authoritative evidence independently
of the requesting runner. The fixture snapshot is a normalized internal contract,
not a claim that the GitHub REST API supplies these fields or an instance identity.
It requires exact repository, branch, path, parent, head, workflow blob, run ID,
attempt-one push, in-progress status, no conclusion, and the five unique jobs
with unique IDs and authenticated instance bindings. Incomplete inventories,
unrecognized statuses, stale or future evidence, any failure, or mismatches deny.

A production adapter must establish authenticity, verify complete pagination and
the exact workflow/job dependency graph, and bind an independently authenticated
execution instance. Job names and caller-provided metadata alone are insufficient.
The fixture maximum age of 15 seconds and permit lifetime of 10 seconds are
provisional test parameters, not measured network budgets or approved policy.
A live gate may need to deny before all job records become visible; API visibility
and consistency have not been qualified. Observer time must be trusted and
nondecreasing; local supplied timestamps do not establish this.

## Atomic permit and consumption

The model extends the local one-shot SQLite ledger. In one transaction it
checks the existing irreversible claim and grant, binds a named job to a job ID
and instance, commits the permit digest and expiration, and only then returns a
fixture receipt. A separate final gate revalidates the evidence, grant, clock,
receipt digest and exact instance and consumes the permit atomically before
work. No second issue or consume is allowed. The binary-inventory job requires
all four predecessors completed successfully AND their matching permits consumed.
This is checked both at issuance and final consumption. A predecessor permit
alone does not demonstrate completion. No automatic retry on lost response.

The receipt is not a signature, credential, or proof of authentic delivery. The
fixture nonce is caller-provided, intentionally deterministic in tests; no live
nonce issuer or secure delivery implementation exists. A real gate must use
authenticated, confidential delivery, trusted random challenge and channel/
instance binding, prevent replay and substitution, and refuse ambiguous outcomes.
No credential should reach candidate code. Revocation prevents new gates but
cannot undo previously initiated work. Cancellation and durable anti-rollback
state remain external requirements. SQLite is only a local test fixture; no
deployment, permission changes, external network calls, costs or new lease.

## State

Consolidated source 8f8c2b7a04b61078675b79e1055d875dd44749d3. Prior local ledger
14536649931c11b2c3267e85af9ecedc07b7b788 and nonactive template
e7949268c319e3317346b518075fe5dc763db567 unchanged. All five hard holds remain.
Owner disposition NOT RECORDED; authenticated observer NOT IMPLEMENTED;
external ledger NOT PROVISIONED; native NOT_RUN; Q02/Q03/M02 OPEN.
