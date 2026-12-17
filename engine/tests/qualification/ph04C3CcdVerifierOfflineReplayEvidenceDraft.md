# PH04.6F.2 — retained attestation replay with process socket denial (bounded PASS)

Owner preparation authorization Issue #1 comment7682372417. Prior PR29
head b0dd3e4e0ae246d2bc571079cb770f02b1f0aba0 confirmed at entry,
zero independent reviews. No independent review waiver.

## Network namespace attempt — FAIL

Dedicated read-only workflow
.github/workflows/ph04-c3-ccd-verifier-offline-readonly.yml
commit38c603840b7613de5c848221c9879958a7ef07a4
blob1b9ffafd7ccd605260d9e38ec7c5713312f5f250.
Actual CI49179443801 job151288559957 FAILURE.
Exact archive and preinstalled verifier pins rechecked. Official public
bundle download with existing job token and permissions {} succeeded.
Two bundles, 20295 bytes, original exact SHA256
09a95d21c84ed8ae78fddcc80d31fee4bc737b1b96fa9f44d7f25d69d29c4d43.
Unprivileged unshare --user --map-root-user --net failed:
write failed /proc/self/uid_map: Operation not permitted.
No verification in isolated namespace, no sudo or permission escalation.
Public evidence bytes emitted as ordered base64 chunks before isolation.

Retained exact bundles in qualification leaf
ph04C3CcdVerifierPublicBundlesEvidenceDraft.jsonl
commitad40d22768057902b7999a84fb1227c84c3fbde5
blobd90099842c80265b896da4af75eb38516fbff328.
Reassembled 57 consecutive chunks, validated byte count and SHA256
in a separate runtime with abc SHA256 known-answer selfcheck.
UTF8 decode preserved actual non-ASCII bytes; two structured bundles
and exact text readback. No raw bearer tokens in retained evidence.

## Alternative process-local Seccomp diagnostic — actual PASS

Separate read-only workflow
.github/workflows/ph04-c3-ccd-verifier-seccomp-replay.yml
commitac09f101c917a0275831091f9802f2b5205620a5
bloba0c14d92f30cd93ed7d0c1d784f2f2cf7451162e.
CI49179660708 job151289250024 SUCCESS, observed
2026-12-13T23:35:44Z (2026-12-14 Helsinki).
Permissions {}, no GH_TOKEN supplied, no attestation API access.
Archive downloaded before isolation and verified against original pin.
Exact retained bundle bytes and public trusted root bytes embedded from
repository at known commits; both SHA256 pins verified before replay.
Existing hosted gh2.106.0 binary pin unchanged, no downloaded binary
installation, extraction or execution.

Single-threaded Python guard uses existing libseccomp and no_new_privs,
checks stdio not sockets and subprocess close_fds=True. Adds EPERM
rules for socket/socketpair, connection and message syscalls, io_uring,
pidfd_getfd, ptrace, process_vm_writev and bpf. Verifies NoNewPrivs=1
and Seccomp=2 in /proc/self/status. Four actual denial probes (IPv4,
IPv6, Unix sockets and socketpair), all required EPERM before exec of
existing verifier. Filter inherited by exec and descendants. No elevated
permissions. The actual marker PH04_SECCOMP_DENIAL True was retained;
verify exit0 with original strict identity flags and custom root.
Exactly one verified SLSA result, timestamp(s) and exact subject.
Verified JSON SHA256
060de0630947d11b5297d84ee84a72a8b2aedc3d6a6d7d677101d9bd0788faff
matches both earlier successful verification runs.

## Evidence boundary

PASS for reproduction using retained public attestations, explicit
retained trust target and tested process-local socket denial. Not a
network namespace or fully air-gapped machine; archive acquisition
still online. Seccomp is a scoped denylist, not a general adversarial
sandbox or proof against all possible indirect host IPC/network paths.
No claim of independent verifier/anchor trust approval, independent
certified-field comparison/repository ID binding, approved current
root refresh/anti-rollback, or actual project job-instance mapping.
No A01-A10 or B01-B16 qualification tests completed here; prior3577
controls and 8 mock VM boots unchanged. One failed namespace and one
successful process-local diagnostic recorded separately. No settings
change, new privileges, native lease or execution. Independent reviewer,
operator and admin readiness and B11/B15 remain open. Q02/Q03/M02 OPEN.
Native NOT_RUN; do not activate held workflow.
