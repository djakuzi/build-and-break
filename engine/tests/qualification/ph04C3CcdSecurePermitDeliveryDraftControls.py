"""Loopback-only TLS and Ed25519 receipt experiment. No OIDC, GitHub or native authority."""
import base64
import concurrent.futures
import contextlib
import hashlib
import http.client
import http.server
import json
import os
import pathlib
import secrets
import ssl
import subprocess
import tempfile
import threading

MAX_BODY=8192
MAX_TTL=10
NOW=1000
count=0

def need(ok):
    if not ok:raise ValueError('receipt-denied')

def canonical(x):
    return json.dumps(x,sort_keys=True,separators=(',',':'),ensure_ascii=True,allow_nan=False).encode('ascii')

def unique_pairs(items):
    result={}
    for k,v in items:
        need(k not in result);result[k]=v
    return result

def decode(raw):
    need(type(raw) is bytes and 0<len(raw)<=MAX_BODY)
    try:out=json.loads(raw,object_pairs_hook=unique_pairs)
    except (UnicodeError,ValueError):raise ValueError('receipt-denied')
    need(canonical(out)==raw)
    return out

def openssl(root,*args,ok=True):
    env={'PATH':'/usr/bin:/bin','LC_ALL':'C','OPENSSL_CONF':'/dev/null'}
    r=subprocess.run(['/usr/bin/openssl',*args],cwd=root,env=env,stdin=subprocess.DEVNULL,
                     stdout=subprocess.PIPE,stderr=subprocess.PIPE,timeout=10)
    if ok:need(r.returncode==0)
    return r

def cert(root,stem):
    openssl(root,'req','-x509','-newkey','rsa:2048','-nodes','-days','1',
            '-subj','/CN=fixture-loopback','-addext','subjectAltName=IP:127.0.0.1',
            '-keyout',stem+'.key','-out',stem+'.crt')

def signed(root,key,payload):
    raw=canonical(payload)
    with tempfile.TemporaryDirectory(dir=root) as td:
        p=pathlib.Path(td)
        (p/'msg').write_bytes(raw)
        openssl(p,'pkeyutl','-sign','-inkey',str(root/key),'-rawin','-in','msg','-out','sig')
        signature=(p/'sig').read_bytes()
    need(len(signature)==64)
    return canonical({'payload':payload,'signature':base64.b64encode(signature).decode('ascii')})

def verify(root,raw,expected,now):
    envelope=decode(raw)
    need(type(envelope) is dict and set(envelope)=={'payload','signature'})
    p=envelope['payload']
    need(type(p) is dict and set(p)==set(expected)|{'issued_at','expires'})
    need(all(type(p[k]) is type(v) and p[k]==v for k,v in expected.items()))
    need(type(now) is int and type(p['issued_at']) is int and type(p['expires']) is int)
    need(0<p['issued_at']<=now<p['expires'] and 0<p['expires']-p['issued_at']<=MAX_TTL)
    s=envelope['signature'];need(type(s) is str)
    try:signature=base64.b64decode(s,validate=True)
    except (ValueError,TypeError):raise ValueError('receipt-denied')
    need(len(signature)==64 and base64.b64encode(signature).decode('ascii')==s)
    with tempfile.TemporaryDirectory(dir=root) as td:
        d=pathlib.Path(td)
        (d/'msg').write_bytes(canonical(p));(d/'sig').write_bytes(signature)
        need(openssl(d,'pkeyutl','-verify','-pubin','-inkey',str(root/'issuer.pub'),
                     '-rawin','-in','msg','-sigfile','sig',ok=False).returncode==0)
    return p

class OneGate:
    """One local trusted process only; no restart, distributed or ledger guarantee."""
    def __init__(self):self.lock=threading.Lock();self.used=False
    def accept(self,root,raw,expected,now):
        with self.lock:
            need(not self.used)
            result=verify(root,raw,expected,now)
            self.used=True
            return result

def check(ok):
    global count
    need(ok);count+=1

def deny(fn,errors=(ValueError,)):
    try:fn()
    except errors:check(True)
    else:raise AssertionError('unexpected acceptance')

def run(root):
    cert(root,'tls');cert(root,'untrusted')
    for key in ('issuer','other'):
        openssl(root,'genpkey','-algorithm','ED25519','-out',key+'.key')
        openssl(root,'pkey','-in',key+'.key','-pubout','-out',key+'.pub')
    expected=dict(version='fixture-permit/v1',operation='PH04.6F.2/BENIGN_POLICY_ONLY/v1',
                  repository_id='1484670982',workflow_sha='1'*40,workflow_blob='2'*40,
                  run_id='123',attempt=1,job='inventory',job_id='456',check_run_id='789',
                  environment_id='10',instance=secrets.token_hex(32),
                  challenge=secrets.token_hex(32),policy_digest='3'*64,release_commit='4'*40)
    payload={**expected,'issued_at':NOW,'expires':NOW+MAX_TTL}
    raw=signed(root,'issuer.key',payload)
    check(verify(root,raw,expected,NOW)==payload)
    for k,v in expected.items():
        altered={**payload,k: v+1 if type(v) is int else 'altered'}
        deny(lambda altered=altered:verify(root,signed(root,'issuer.key',altered),expected,NOW))
    for k in payload:
        altered={a:b for a,b in payload.items() if a!=k}
        deny(lambda altered=altered:verify(root,signed(root,'issuer.key',altered),expected,NOW))
    for times in ({'issued_at':NOW+1},{'expires':NOW},{'expires':NOW+MAX_TTL+1},
                  {'issued_at':True},{'expires':float(NOW+1)},{'issued_at':0}):
        altered={**payload,**times}
        deny(lambda altered=altered:verify(root,signed(root,'issuer.key',altered),expected,NOW))
    deny(lambda:verify(root,raw,expected,NOW+MAX_TTL))
    check(verify(root,raw,expected,NOW+MAX_TTL-1)==payload)
    deny(lambda:verify(root,signed(root,'other.key',payload),expected,NOW))
    deny(lambda:verify(root,signed(root,'issuer.key',{**payload,'extra':True}),expected,NOW))
    for malformed in (b'',b'{}',b'x'* (MAX_BODY+1),raw+b'\n',
                      b'{"payload":{},"payload":{},"signature":""}',
                      canonical({'payload':payload,'signature':'!'})):
        deny(lambda malformed=malformed:verify(root,malformed,expected,NOW))
    parsed=decode(raw);sig=bytearray(base64.b64decode(parsed['signature']));sig[0]^=1
    deny(lambda:verify(root,canonical({**parsed,'signature':base64.b64encode(sig).decode()}),expected,NOW))
    gate=OneGate();check(gate.accept(root,raw,expected,NOW)==payload)
    deny(lambda:gate.accept(root,raw,expected,NOW))
    gate=OneGate()
    def contender(_):
        try:gate.accept(root,raw,expected,NOW);return True
        except ValueError:return False
    with concurrent.futures.ThreadPoolExecutor(max_workers=8) as pool:
        check(sum(pool.map(contender,range(8)))==1)

    # Real TLS loopback. Server serves only the exact synthetic challenge once.
    # This is NOT a live issuer: authentication and durable release are assumed
    # fixture inputs, and there is no OIDC token or real credential in the body.
    request=canonical({'challenge':expected['challenge'],'instance':expected['instance']})
    class Handler(http.server.BaseHTTPRequestHandler):
        protocol_version='HTTP/1.0'
        spent=False
        def log_message(self,*args):pass
        def do_POST(self):
            if self.path!='/fixture-release' or self.headers.get('Content-Type')!='application/json':
                self.send_error(404);return
            n=self.headers.get('Content-Length','')
            if not n.isascii() or not n.isdecimal() or len(n)>4 or not 0<int(n)<=MAX_BODY:
                self.send_error(400);return
            if self.rfile.read(int(n))!=request:
                self.send_error(403);return
            if Handler.spent:
                self.send_error(409);return
            Handler.spent=True
            self.send_response(200);self.send_header('Content-Type','application/json')
            self.send_header('Content-Length',str(len(raw)));self.end_headers();self.wfile.write(raw)
    server=http.server.HTTPServer(('127.0.0.1',0),Handler)
    tls=ssl.SSLContext(ssl.PROTOCOL_TLS_SERVER);tls.minimum_version=ssl.TLSVersion.TLSv1_3
    tls.load_cert_chain(root/'tls.crt',root/'tls.key')
    server.socket=tls.wrap_socket(server.socket,server_side=True)
    t=threading.Thread(target=server.serve_forever,daemon=True);t.start()
    def client(ca,body=request,host='127.0.0.1',version=ssl.TLSVersion.TLSv1_3,path='/fixture-release'):
        ctx=ssl.create_default_context(cafile=str(root/ca));ctx.minimum_version=version;ctx.maximum_version=version
        conn=http.client.HTTPSConnection(host,server.server_port,context=ctx,timeout=3)
        try:
            conn.connect()
            need(conn.sock.version()=='TLSv1.3')
            conn.request('POST',path,body=body,headers={'Content-Type':'application/json'})
            response=conn.getresponse();data=response.read(MAX_BODY+1)
            need(len(data)<=MAX_BODY)
            return response.status,data
        finally:conn.close()
    try:
        deny(lambda:client('untrusted.crt'),(ssl.SSLError,))
        deny(lambda:client('tls.crt',host='localhost'),(ssl.SSLError,))
        deny(lambda:client('tls.crt',version=ssl.TLSVersion.TLSv1_2),(ssl.SSLError,))
        check(client('tls.crt',path='/wrong')[0]==404)
        check(client('tls.crt',body=b'{}')[0]==403)
        status,data=client('tls.crt');check(status==200)
        check(OneGate().accept(root,data,expected,NOW)==payload)
        check(client('tls.crt')[0]==409)
        # Client lost response: server remains spent; no automatic retry.
        check(Handler.spent)
    finally:
        server.shutdown();server.server_close();t.join(5)
    print('CCD_SECURE_PERMIT_DELIVERY_CONTROLS PASS',count,flush=True)
    print('CCD_SECURE_PERMIT_DELIVERY_SCOPE loopbackOnly=true syntheticIdentity=true liveOidc=false durableRemoteRelease=false nativeExecuted=false',flush=True)

if __name__=='__main__':
    os.umask(0o077)
    with tempfile.TemporaryDirectory(prefix='ph04-permit-fixture-') as td:run(pathlib.Path(td))
