"""PH04.C3 B02 read-only guest payload draft, not execution admission.

Exact receipts: custody run 49091676687, job 151009386373.
Only in-memory archive selection. No download, filesystem extraction, import of
candidate code, process launch, initramfs write, or automatic CI registration.
The admitted host launcher must supply exact verified bytes and enforce its
separate execution, resource, provenance and cleanup obligations.
"""

import hashlib
import io
import tarfile
import zlib

ARCHIVE_SIZE = 12690947
ARCHIVE_SHA256 = "83a16ad7cee7ff29f9ffc41bc1b036716a3025a738fbdb3fafe364cb05517d19"
EXPANDED_SIZE = 46786048
SELECTED = "package/dist/jolt-physics.wasm-compat.js"
CHECKER_BLOB = "22433a6a3e99c7cda52d0ff9a30ad5a8cb1c8083"
INITIALIZER_BLOB = "b2e4d55fd6484f7e1596b00a4c3907d4ce9025b8"
ROOT = "opt/ph04-b02"
INVENTORY = {
    "package/asm/package.json": (100, "cac17a558cc4ff37acfa5eeedb673a192aa26563d1b1c20f73aa1314a7e15e10"),
    "package/debug-wasm-compat-multithread/package.json": (160, "a51381087cc90a15c08b73db46ccaf6fa490aaa032a4b61344961d81a244e1eb"),
    "package/debug-wasm-compat/package.json": (136, "41b4c3c365e59470d48419e78e12353951744adc761ef92f6aa2af3009838b01"),
    "package/dist/jolt-physics.d.ts": (76, "5ae83d0cefd8df84ecef28d563bb0ff27662eb39e7695ae662d6ab6490083b61"),
    "package/dist/jolt-physics.debug.multithread.wasm-compat.d.ts": (76, "5ae83d0cefd8df84ecef28d563bb0ff27662eb39e7695ae662d6ab6490083b61"),
    "package/dist/jolt-physics.debug.multithread.wasm-compat.js": (15330187, "4386f6ec91644d220356fb52ee80bad69fa0d0cb22fee824fbdb121fb34fd87e"),
    "package/dist/jolt-physics.debug.wasm-compat.d.ts": (76, "5ae83d0cefd8df84ecef28d563bb0ff27662eb39e7695ae662d6ab6490083b61"),
    "package/dist/jolt-physics.debug.wasm-compat.js": (12221033, "db98799f27f5e50b64c9dc79ad098f2ad34426221ec15bb9221b550664e01ac8"),
    "package/dist/jolt-physics.js": (5486734, "78d272f51a62795afea5092ad1263d6a4d372c48f142b88559dba919395a8ede"),
    "package/dist/jolt-physics.multithread.wasm-compat.d.ts": (76, "5ae83d0cefd8df84ecef28d563bb0ff27662eb39e7695ae662d6ab6490083b61"),
    "package/dist/jolt-physics.multithread.wasm-compat.js": (3822289, "38628b6bcb91ee9ed15c6503897225d770c2550916647cb13aedb35fd2fcecb1"),
    "package/dist/jolt-physics.multithread.wasm.d.ts": (76, "5ae83d0cefd8df84ecef28d563bb0ff27662eb39e7695ae662d6ab6490083b61"),
    "package/dist/jolt-physics.multithread.wasm.js": (976830, "9efa853ed9aaacb00020764d5aec283ad87fe6f0f15ad9c672636682e0a55f1b"),
    "package/dist/jolt-physics.multithread.wasm.wasm": (2469718, "5791b9b7d002ffc2a6e18a02bc39c058c8ca9b1c2ee8a5c11f4555250a732dc2"),
    "package/dist/jolt-physics.wasm-compat.d.ts": (76, "5ae83d0cefd8df84ecef28d563bb0ff27662eb39e7695ae662d6ab6490083b61"),
    "package/dist/jolt-physics.wasm-compat.js": (3235858, "c2555fa7fdc09ab079f8cdbe6faf8f2a2fea0c7fa8d078fc486101aea6e06b7e"),
    "package/dist/jolt-physics.wasm.d.ts": (76, "5ae83d0cefd8df84ecef28d563bb0ff27662eb39e7695ae662d6ab6490083b61"),
    "package/dist/jolt-physics.wasm.js": (970094, "dbf26c49be76946b9f881961862512d2dafed687a36a8314e140c7c09c18ef6d"),
    "package/dist/jolt-physics.wasm.wasm": (2027832, "13de99d6b111f8a9ed934d39bfa9093ea767e05a2cc1b30ff1025d5f175b5080"),
    "package/dist/types.d.ts": (207227, "dc528aa47d9b62bdad5d0243c80573d0df981ab1b2c667c10cdd3fd5b4895ab7"),
    "package/LICENSE": (1074, "9907e3cd4976e88e7b4d8aee1a035ffa7d3ebe84993d00b6b273f716c74b794c"),
    "package/package.json": (3016, "f62660f3f19de32f3164a8176aba8081a72243892589377fd77c09ddb9fa7f04"),
    "package/README.md": (8908, "3a70462963116080fd2f2440037bb2ad1b8f31b22942b01707076f896ec6c594"),
    "package/wasm-compat-multithread/package.json": (148, "55f52d7306b4dd0f7f42cbd34d06d6e6658b2c6f4db1cf1899e68f465095009c"),
    "package/wasm-compat/package.json": (124, "490961c9a61644ae2b3f4cc6b7c3fe963881c10e36fe89989091da28983b4b62"),
    "package/wasm-multithread/package.json": (134, "199357435639a1788e315b8c318ebee643a8848b9525462709d96ab99b0e1549"),
    "package/wasm/package.json": (110, "d24a7f0bccf2bea19ee4559061c148f4b2607e5664cc347df72e55805ed2d209"),
}


def require(condition, reason):
    if not condition:
        raise ValueError(reason)


def sha256(data):
    return hashlib.sha256(data).hexdigest()


def git_blob(data):
    # Source identity from the reviewed immutable Git commit, not a substitute
    # for the authenticated npm archive SHA256.
    return hashlib.sha1(b"blob " + str(len(data)).encode("ascii") + b"\0" + data).hexdigest()


def select_candidate(archive):
    require(type(archive) is bytes, "archive-type")
    require(len(archive) == ARCHIVE_SIZE, "archive-size")
    require(sha256(archive) == ARCHIVE_SHA256, "archive-digest")

    decoder = zlib.decompressobj(16 + zlib.MAX_WBITS)
    raw = decoder.decompress(archive, EXPANDED_SIZE + 1)
    require(len(raw) == EXPANDED_SIZE, "expanded-size")
    require(decoder.eof and not decoder.unconsumed_tail and not decoder.unused_data,
            "gzip-boundary")

    seen = set()
    selected = None
    with tarfile.open(fileobj=io.BytesIO(raw), mode="r:") as package:
        for member in package:
            require(member.name in INVENTORY and member.name not in seen,
                    "member-identity")
            require(member.type == tarfile.REGTYPE and not member.pax_headers
                    and not member.issparse(), "member-type")
            expected_size, expected_hash = INVENTORY[member.name]
            require(member.size == expected_size, "member-size")
            stream = package.extractfile(member)
            require(stream is not None, "member-stream")
            with stream:
                data = stream.read(expected_size + 1)
            require(len(data) == expected_size and sha256(data) == expected_hash,
                    "member-digest")
            seen.add(member.name)
            if member.name == SELECTED:
                selected = data

    require(seen == set(INVENTORY) and selected is not None, "inventory-completeness")
    return selected


def prepare_payload(archive, checker, initializer):
    """Return read-only member bytes and independent digest receipts.

    Names are fixed, relative to guest root. The host must create ROOT as
    root-owned 0755 and use 0444 for each file. Do not make a shared mount.
    The selected JS is renamed to .mjs without changing bytes for Node ESM.
    Browser import mechanism and its actual compatibility remain unqualified.
    """
    for data, expected in ((checker, CHECKER_BLOB), (initializer, INITIALIZER_BLOB)):
        require(type(data) is bytes and 0 < len(data) <= 65536, "source-size")
        require(git_blob(data) == expected, "source-receipt")
    candidate = select_candidate(archive)
    files = (
        (ROOT + "/jolt-physics.wasm-compat.mjs", 0o444, candidate),
        (ROOT + "/ph04C3RuntimeParityDraft.mjs", 0o444, checker),
        (ROOT + "/ph04C3InitializerDraft.mjs", 0o444, initializer),
    )
    receipts = tuple((name, mode, len(data), sha256(data)) for name, mode, data in files)
    return files, receipts
