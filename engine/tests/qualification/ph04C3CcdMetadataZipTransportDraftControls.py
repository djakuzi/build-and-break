"""Synthetic metadata/ZIP REST controls; no network or candidate execution."""
import io,os,pathlib,subprocess,tempfile,urllib.error
from email.message import Message
from unittest.mock import patch
import ph04C3CcdMetadataZipTransportDraft as transport

P='repos/djakuzi/build-and-break/actions/'
M=P+'runs/49165708107'
J=M+'/attempts/1/jobs?per_page=100'
A=M+'/artifacts?per_page=100'
Z=P+'artifacts/16697183644/zip'
U='https://mock.blob.core.windows.net/archive?sig=mock'
T='synthetic-token'
B=b'PK\x03\x04abc'
count=0
def check(ok):
    global count
    assert ok
    count+=1
def reject(fn,kind=ValueError):
    global count
    try:fn()
    except kind as e:
        assert T not in str(e) and 'synthetic-sensitive-url' not in str(e)
        count+=1
    else:raise AssertionError('unexpected acceptance')
def headers(**values):
    h=Message()
    for k,v in values.items():h[k.replace('_','-')]=str(v)
    return h
class Response(io.BytesIO):
    def __init__(self,data=b'{}',status=200,h=None):
        super().__init__(data);self.status=status
        self.headers=h if h is not None else headers(Content_Length=len(data),Content_Type='application/json; charset=utf-8')
def redirect(url=U,code=302,h=None):
    return urllib.error.HTTPError('https://api.github.com/mock',code,'mock',
        h if h is not None else headers(Location=url),io.BytesIO(b''))
class Opener:
    def __init__(self,*responses):self.responses=list(responses);self.requests=[]
    def open(self,request,timeout):
        self.requests.append(request)
        if not self.responses:raise AssertionError('unexpected request')
        r=self.responses.pop(0)
        if isinstance(r,Exception):raise r
        return r
def invoke(endpoint,cap,*responses,token=T):
    op=Opener(*responses)
    return transport.read_response(endpoint,cap,token,op),op
for e in (M,J,A):
    data,op=invoke(e,16,Response())
    check(data==b'{}' and len(op.requests)==1 and op.requests[0].get_header('Authorization')=='Bearer '+T)
data,op=invoke(Z,len(B),redirect(),Response(B))
check(data==B and len(op.requests)==2 and op.requests[1].full_url==U and
      not any(op.requests[1].has_header(k) for k in ('Authorization','Cookie','Referer','X-github-api-version')) and
      all(r.get_method()=='GET' for r in op.requests))
check(invoke(Z,len(B),Response(B))[0]==B)
check(invoke(M,16,Response(h=headers(Content_Type='application/vnd.github+json')))[0]==b'{}')
check(transport.route(Z,20*1024*1024)=='zip')
check(transport.route(M,2*1024*1024)=='metadata')
duplicate=headers(Location=U);duplicate['Location']=U
types=headers(Content_Type='application/json');types['Content-Type']='application/json'
for test in [
    lambda:invoke(M,16,redirect()),lambda:invoke(J,16,redirect()),lambda:invoke(A,16,redirect()),
    lambda:invoke(M,16,Response(h=headers(Content_Type='text/html'))),
    lambda:invoke(M,16,Response(h=Message())),lambda:invoke(M,16,Response(h=types)),
    lambda:invoke(M,16,Response(status=206)),lambda:invoke(M,16,Response(h=headers(Content_Type='application/json',Content_Encoding='gzip'))),
    lambda:invoke(Z,len(B),redirect(h=duplicate)),lambda:invoke(Z,len(B),redirect(),redirect()),
    lambda:invoke(Z,len(B),redirect('https://raw.githubusercontent.com/archive?sig=mock')),
    lambda:invoke(Z,len(B),redirect('http://mock.blob.core.windows.net/archive?sig=mock')),
    lambda:invoke(Z,len(B),redirect('https://user@mock.blob.core.windows.net/archive?sig=mock')),
    lambda:invoke(Z,len(B),redirect(code=401)),lambda:invoke(Z,len(B),Response(B[:-1])),
    lambda:invoke(Z,len(B),Response(B+b'x')),lambda:invoke(Z,len(B),Response(b'x'*len(B))),
    lambda:invoke(Z,len(B),Response(B,h=headers(Content_Length=len(B)+1))),
    lambda:invoke(Z,len(B),urllib.error.URLError('synthetic-sensitive-url')),
    lambda:invoke(Z,len(B),redirect(),urllib.error.URLError('synthetic-sensitive-url')),
    lambda:invoke(M,16,Response(),token=''),lambda:invoke(M,16,Response(),token='bad\nvalue'),
    lambda:transport.route(M+'?x=1',16),lambda:transport.route(J.replace('attempts/1','attempts/2'),16),
    lambda:transport.route(J.replace('100','99'),16),lambda:transport.route(M.replace('djakuzi','other'),16),
    lambda:transport.route(P+'runs/01',16),lambda:transport.route(P+'jobs/1/logs',16),
    lambda:transport.route(P+'artifacts/1/zip/extra',16),lambda:transport.route(Z,20*1024*1024+1),
    lambda:transport.route(M,2*1024*1024+1),lambda:transport.route(M,True),
    lambda:transport.route(M,0)]:
    reject(test)
with tempfile.TemporaryDirectory() as td,patch.dict(os.environ,{'GH_TOKEN':T}):
    root=pathlib.Path(td)
    def runner(args,**kw):
        assert T not in ' '.join(args) and kw['env']=={'GH_TOKEN':T}
        assert kw['stdin']==subprocess.DEVNULL and kw['stderr']==subprocess.DEVNULL
        assert kw['timeout']==12.5 and kw['check'] and args[1:4]==['-E','-s','-B']
        kw['stdout'].write(B);kw['stdout'].flush()
        return subprocess.CompletedProcess(args,0)
    target=root/'ok'
    with patch.object(transport.subprocess,'run',runner):
        transport.get_metadata_zip(Z,target,len(B),timeout=12.5)
    check(target.read_bytes()==B and target.stat().st_mode&0o777==0o600)
    def unexpected(*args,**kw):raise AssertionError('worker invoked')
    with patch.object(transport.subprocess,'run',unexpected):
        reject(lambda:transport.get_metadata_zip(Z,target,len(B)),FileExistsError)
        check(target.read_bytes()==B)
        for t in (0,-1,61,float('nan'),True):
            reject(lambda:transport.get_metadata_zip(Z,root/'invalid',len(B),timeout=t))
        check(not (root/'invalid').exists())
    def failing(args,**kw):
        kw['stdout'].write(b'bad');kw['stdout'].flush()
        raise subprocess.CalledProcessError(1,args,output=b'synthetic-sensitive-url')
    with patch.object(transport.subprocess,'run',failing):
        reject(lambda:transport.get_metadata_zip(Z,root/'failed',len(B)))
    check(not (root/'failed').exists())
    def short(args,**kw):
        kw['stdout'].write(b'bad');kw['stdout'].flush()
        return subprocess.CompletedProcess(args,0)
    with patch.object(transport.subprocess,'run',short):
        reject(lambda:transport.get_metadata_zip(Z,root/'short',len(B)))
    check(not (root/'short').exists())
print('CCD_METADATA_ZIP_SYNTHETIC PASS',count,flush=True)
