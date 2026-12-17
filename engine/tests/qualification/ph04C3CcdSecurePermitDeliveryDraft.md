# PH04.6F.2 Secure Permit Delivery — local feasibility, live HOLD

Owner-approved architecture B preparation, not permission to change settings,
create credentials or deploy an endpoint. Prior protocol c06c0bfe956c231bf9a22f5317e61b8c89fa3213.
Source cd85321408d006e76916125628504349bcb64af9,
blob d218ec171133eedd43bafe9031d1c4e9c8467f5f.

## Actual bounded experiment

CI 49175550380 job151276115818 SUCCESS, workflow
e0cd463c25955f8dfc36e66a4c8fce37f469aa72
blob d272ada4867753f426f85c9437ae28c88dc3b853. Ubuntu24.04,
Python3.12.3, OpenSSL3.0.13. Exact pinned source and absent native
workflow verified before execution. 62/62 controls PASS.

Generated disposable self-signed loopback TLS certificate and Ed25519
key pairs inside a private temporary directory; no credential leaves the
fixture. Real TLS1.3 over 127.0.0.1, verified certificate and IP identity,
reject untrusted certificate, wrong hostname and TLS1.2. Fixed HTTP path,
bounded response, wrong synthetic challenge and repeat delivery denied.
Actual OpenSSL signatures verified using pinned public key. Canonical
JSON, strict fields/types, exact expected context, bounded expiry,
malformed/altered/wrong-key signatures and duplicate JSON denied.
One process gate serialized eight competing consumers; exactly one
accepted. All ephemeral resources scoped to fixture; no public endpoint.

The synthetic payload binds version, operation, repository ID, workflow
SHA/blob, run/attempt, job and separate check-run ID, environment ID,
instance, fresh challenge, policy digest, release commit, issue and
expiry. Clock and release commit are fixture inputs. The server serves
a presigned receipt for a matching synthetic challenge, not an actual
authenticated requester. The fixture verifies duplicate delivery after
successful delivery; it does not simulate loss of a live network reply.
OneGate is in-process only; restart/crash durability, cross-run replay,
actual ledger consumption and authenticated job mapping NOT_ESTABLISHED.
No claim of a production parser, network hardening, key custody or real
issuer. No live OIDC token, actual runner identity, GitHub deployment
approval, remote ledger or native execution exercised.

## Delivery alternatives and decision boundary

Public Git refs/artifacts are suitable for nonsecret evidence, not for
sending a bearer OIDC credential to an operator. Avoid tokens in logs,
repository content, workflow outputs and artifacts. Do not infer identity
from a public challenge or self-attested runner environment.

Proposed short-lived externally reachable HTTPS endpoint operated outside
candidate runners: authenticate real job OIDC against independent metadata,
pin reviewed issuer verification key and transport identity, require exact
one-time challenge and independently verified durable FINAL_RELEASE,
return signed short-lived receipt. The trusted bootstrap must verify and
consume the receipt before any candidate code; live trusted clock and
credential isolation required. Endpoint/network ingress, operator custody,
secret handling, retention, cost and termination remain unspecified.
Loopback TLS demonstrates primitives, not reachability from a GitHub runner.
No extra provider or paid resource approved. Do not expose a developer
machine or open inbound ports as an implicit workaround.

Alternative GitHub-mediated relay would require a separately reviewed
confidential authenticated protocol with actual proof of identity, freshness
and endpoint binding; no such channel selected. A self-hosted runner would
change the reviewed isolation/authority boundary; not authorized here.

B11 remains BLOCKED: no evidence of atomic ordering of STOP and remote
environment approval. Signed receipt does not solve that distributed race.
Need reviewed disposition of exact bootstrap/final-release distinction or
an actual authoritative fence, and proof of cancellation acknowledgement.
No native activation on inferred acceptance. B01–B16 remain NOT_RUN live.

Next material work: establish actual eligible independent operator/reviewer,
approved administration method and no-new-spend reachable channel or
explicitly reject the architecture for lack of feasibility. Further local
cryptographic fixtures do not establish these external prerequisites.
