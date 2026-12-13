import gzip, hashlib, io, pathlib, tarfile, unittest, zlib
from unittest.mock import patch
import ph04C3GuestPayloadDraft as subject

SELECTED = 'package/dist/jolt-physics.wasm-compat.js'
OTHER = 'package/LICENSE'
DATA = {SELECTED: b'inert candidate bytes', OTHER: b'inert notice'}
CHECKER = b'inert checker'
INIT = b'inert initializer'

def sha(data): return hashlib.sha256(data).hexdigest()
def blob(data): return hashlib.sha1(b'blob '+str(len(data)).encode()+b'\0'+data).hexdigest()
def archive(entries):
    out = io.BytesIO()
    with tarfile.open(fileobj=out,mode='w',format=tarfile.USTAR_FORMAT) as t:
        for name,data,kind in entries:
            info=tarfile.TarInfo(name); info.type=kind
            if kind==tarfile.REGTYPE:
                info.size=len(data); t.addfile(info,io.BytesIO(data))
            else:
                info.linkname=OTHER; t.addfile(info)
    raw=out.getvalue(); return gzip.compress(raw,mtime=0),len(raw)

ENTRIES=[(n,d,tarfile.REGTYPE) for n,d in DATA.items()]

class PayloadTests(unittest.TestCase):
    def setUp(self):
        self.data,self.expanded=archive(ENTRIES)
    def pins(self, data=None, expanded=None, **extra):
        if data is None: data=self.data
        if expanded is None: expanded=self.expanded
        values=dict(ARCHIVE_SIZE=len(data),ARCHIVE_SHA256=sha(data),EXPANDED_SIZE=expanded,INVENTORY={n:(len(d),sha(d)) for n,d in DATA.items()},CHECKER_BLOB=blob(CHECKER),INITIALIZER_BLOB=blob(INIT))
        values.update(extra)
        return patch.multiple(subject,**values)
    def deny(self,data,reason,expanded=None,**extra):
        with self.pins(data,expanded,**extra):
            with self.assertRaisesRegex(ValueError,'^'+reason+'$'): subject.select_candidate(data)
    def test_exact_published_pins_unchanged(self):
        self.assertEqual(len(subject.INVENTORY),27)
        self.assertEqual(subject.INVENTORY[SELECTED],(3235858,'c2555fa7fdc09ab079f8cdbe6faf8f2a2fea0c7fa8d078fc486101aea6e06b7e'))
    def test_positive_payload(self):
        with self.pins():
            files,receipts=subject.prepare_payload(self.data,CHECKER,INIT)
        expected=[('opt/ph04-b02/jolt-physics.wasm-compat.mjs',0o444,DATA[SELECTED]),('opt/ph04-b02/ph04C3RuntimeParityDraft.mjs',0o444,CHECKER),('opt/ph04-b02/ph04C3InitializerDraft.mjs',0o444,INIT)]
        self.assertEqual(list(files),expected)
        self.assertEqual(list(receipts),[(n,m,len(d),sha(d)) for n,m,d in expected])
    def test_type(self):
        with self.pins():
            with self.assertRaisesRegex(ValueError,'^archive-type$'): subject.select_candidate(bytearray(self.data))
    def test_size(self): self.deny(self.data,'archive-size',ARCHIVE_SIZE=len(self.data)+1)
    def test_digest(self): self.deny(self.data,'archive-digest',ARCHIVE_SHA256='0'*64)
    def test_actual_pin_rejects_synthetic(self):
        with self.assertRaisesRegex(ValueError,'^archive-size$'): subject.select_candidate(self.data)
    def test_expanded_size(self): self.deny(self.data,'expanded-size',self.expanded-1)
    def test_gzip_extra_member(self): self.deny(self.data+gzip.compress(b'x',mtime=0),'gzip-boundary')
    def test_gzip_truncated(self): self.deny(self.data[:-1],'gzip-boundary')
    def test_gzip_corrupt(self):
        data=b'\x00'+self.data[1:]
        with self.pins(data):
            with self.assertRaises(zlib.error): subject.select_candidate(data)
    def test_duplicate(self):
        a,n=archive(ENTRIES+ENTRIES[:1]); self.deny(a,'member-identity',n)
    def test_unknown(self):
        a,n=archive(ENTRIES+[('package/unknown',b'x',tarfile.REGTYPE)]); self.deny(a,'member-identity',n)
    def test_traversal(self):
        a,n=archive(ENTRIES+[('../outside',b'x',tarfile.REGTYPE)]); self.deny(a,'member-identity',n)
    def test_missing(self):
        a,n=archive(ENTRIES[:1]); self.deny(a,'inventory-completeness',n)
    def test_symlink(self):
        a,n=archive([(SELECTED,b'',tarfile.SYMTYPE),ENTRIES[1]]); self.deny(a,'member-type',n)
    def test_hardlink(self):
        a,n=archive([(SELECTED,b'',tarfile.LNKTYPE),ENTRIES[1]]); self.deny(a,'member-type',n)
    def test_member_size(self):
        a,n=archive([(SELECTED,b'x',tarfile.REGTYPE),ENTRIES[1]]); self.deny(a,'member-size',n)
    def test_member_hash(self):
        a,n=archive([(SELECTED,b'x'*len(DATA[SELECTED]),tarfile.REGTYPE),ENTRIES[1]]); self.deny(a,'member-digest',n)
    def test_checker_receipt(self):
        with self.pins():
            with self.assertRaisesRegex(ValueError,'^source-receipt$'): subject.prepare_payload(self.data,b'wrong',INIT)
    def test_initializer_receipt(self):
        with self.pins():
            with self.assertRaisesRegex(ValueError,'^source-receipt$'): subject.prepare_payload(self.data,CHECKER,b'wrong')
    def test_source_limit(self):
        with self.pins():
            with self.assertRaisesRegex(ValueError,'^source-size$'): subject.prepare_payload(self.data,b'x'*65537,INIT)

if __name__=='__main__': unittest.main(verbosity=2)
