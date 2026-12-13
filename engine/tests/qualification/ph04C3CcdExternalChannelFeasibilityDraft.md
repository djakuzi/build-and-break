# PH04.6F.2 — external channel feasibility disposition (HOLD)

Exact base PR29 9aa56279356da03811038bc58ff3429e6345d6ad. Owner selected
architecture B for preparation only (Issue #1 comment7682001658). No actual
endpoint, provider, extra privilege, credential or settings change authorized
by this record. PR29 readback draft/unmerged with zero reviews.

## Options, documented capabilities and limitations

A. Direct confidential HTTPS to a trusted on-demand operator/controller.
GitHub documents an OIDC-authenticated API gateway for accessing an external
service. Requires a reachable, independently controlled endpoint, confidential
transport and operator/key custody. No such endpoint or operator verified.
No additional service or ingress on a developer machine assumed.

B. WireGuard overlay: requires an actual independently controlled peer and
network/key provisioning. Does not remove the external endpoint prerequisite.
Self-hosted runner changes the reviewed isolation/authority boundary. Neither
is selected or authorized.

C. GitHub-mediated attested public request and instance-bound signed response.
GitHub artifact attestations are documented for public repositories and use
OIDC-derived provenance; gh attestation verify supports source digest/ref
and signer workflow restrictions. A separate operator may poll public
nonsecret evidence and return an instance-bound encrypted response through
the reviewed Git ledger/evidence channel. No public inbound endpoint needed.
Standard public hosted-runner compute is documented free; no guarantee of
zero aggregate storage/operations costs. Attestation creation needs
id-token:write and attestations:write; neither granted here. Sigstore trust,
network access, exact pinned implementation, evidence retention and access
must be reviewed. No external service or signing key provisioned.

Recommend C as a candidate for bounded review, not a selected or authorized
replacement of the approved protocol. No bearer OIDC token or private key
in public artifacts, repository, outputs or logs, even for this proposal.

## Candidate relay protocol, not executable

Trusted bootstrap generates a fresh ephemeral response-encryption key pair
and challenge. Publish only public request fields and attestation of their
canonical digest; never the bearer token. Independent operator verifies
attestation signature/trust root, verified signer workflow, source digest
and ref, repository, exact run/attempt, freshness, request digest and
independent job/environment metadata. Only then may operator consider
serialized FINAL_RELEASE under existing policy. Return signed receipt bound
to exact scope, release commit, challenge and ephemeral public key, protected
for its holder by a reviewed authenticated encryption scheme; do not treat
encryption as requester authentication. Bootstrap verifies signature,
binding, freshness, one-time consumption and current enforcement boundary.
No candidate execution before release. STOP, ambiguous response and recovery
rules unchanged. This design does not select crypto algorithms or add
dependencies; existing Ed25519/TLS fixture is not relay qualification.

## Blocking evidence gap: attestation identity is not OIDC equivalence

GitHub documents check_run_id in its OIDC token. Published Fulcio certificate
extension mapping for GitHub Actions identifies run invocation using
repository/run_id/run_attempt; it does not establish a CA-certified
check_run_id for the exact job. A check_run_id copied into an attested
predicate remains a statement from the signer, not an independently
authenticated platform claim. A signed ephemeral key proves neither
exclusive physical runner identity nor actual environment approval by itself.
Distinct reusable workflow identities might provide a stronger job mapping,
but would change the exact reviewed workflow and must be independently
tested and explicitly reviewed as an alternative identity contract.
No change to repository-wide OIDC subject customization proposed.

Therefore C does not presently satisfy B15 as written. Do not equate
successful gh attestation verify with job-instance authentication or
authorize work on a merely self-asserted check_run_id. Need demonstrated
independently authenticated exact job/instance evidence or an explicit
reviewed alternative contract retaining equivalent security. If unavailable,
reject C. Do not publish raw OIDC tokens to solve this gap.

B11 also remains BLOCKED: no cross-resource atomic STOP vs remote
environment approval effect. Separating trusted bootstrap from final
release needs the already identified explicit reviewed disposition, including
late approval and cancellation obligations, or actual authoritative fence.
This proposal does not waive B11, B15, anti-rollback or independent review.

## Next actual work and prerequisites

1. Establish eligible independent reviewer/operator, approved administration
   method, explicit review of relay candidate and exact permitted permissions.
2. Only after review, design a minimal benign attestation diagnostic with
   one exact pinned source, nonsecret public challenge/key and negative
   cross-job/attempt evidence; retain verified certificate extensions and
   actual claim mapping without exposing tokens. No candidate/native code.
3. Accept the relay only if B15 mapping, secure delivery, B11 disposition,
   remote ledger policy and cancellation can actually be established. If not,
   defer native qualification or review an alternative external controller.

No more local synthetic crypto or provider enumeration is justified as a
substitute for these material prerequisites. No test run or new assertion
count in this document. Prior 3577 cumulative controls and eight mock VMs
unchanged. B01–B16 live NOT_RUN; Q02/Q03/M02 OPEN; native NOT_RUN.

Sources checked 2026-12-14 (public documentation):
- https://docs.github.com/en/actions/concepts/runners/private-networking
- https://docs.github.com/en/actions/how-tos/manage-runners/github-hosted-runners/connect-to-a-private-network/connect-with-oidc
- https://docs.github.com/en/actions/how-tos/secure-your-work/use-artifact-attestations/use-artifact-attestations
- https://cli.github.com/manual/gh_attestation_verify
- https://docs.github.com/en/actions/reference/security/oidc
- https://github.com/sigstore/fulcio/blob/main/docs/oid-info.md
- https://docs.github.com/en/billing/concepts/product-billing/github-actions
