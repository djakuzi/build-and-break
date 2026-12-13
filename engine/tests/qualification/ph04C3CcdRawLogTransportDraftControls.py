"""Standalone synthetic raw-log transport controls; no network or native execution."""
import io,urllib.error
from email.message import Message
from ph04C3CcdRawLogTransportDraft import _read_job_log, signed_url, NoRedirect, ENDPOINT
E='repos/djakuzi/build-and-break/actions/jobs/151245066546/logs'
U='https://mock.blob.core.windows.net/log?sig=mock'
T='synthetic-token'
def headers(**fields):
    h=Message()
    for k,v in fields.items():h[k.replace('_','-')]=str(v)
    return h
class Response(io.BytesIO):
    def __init__(self,data=b'abc',status=200,h=None):
        super().__init__(data);self.status=status;self.headers=h if h is not None else headers(Content_Length=len(data))
def redirect(url=U,code=302,h=None):
    return urllib.error.HTTPError('https://api.github.com/mock',code,'mock',h if h is not None else headers(Location=url),io.BytesIO(b''))
class Opener:
    def __init__(self,*responses):self.responses=list(responses);self.requests=[]
    def open(self,request,timeout):
        self.requests.append(request)
        if not self.responses:raise AssertionError('unexpected request')
        response=self.responses.pop(0)
        if isinstance(response,Exception):raise response
        return response
def invoke(*responses,endpoint=E,cap=8,token=T):
    op=Opener(*responses)
    return _read_job_log(endpoint,cap,token,op),op
data,op=invoke(redirect(),Response())
assert data==b'abc' and len(op.requests)==2
assert op.requests[0].get_header('Authorization')=='Bearer '+T
assert op.requests[1].full_url==U and not any(op.requests[1].has_header(k) for k in ('Authorization','Cookie','Referer','X-github-api-version'))
assert all(r.get_method()=='GET' for r in op.requests)
assert invoke(Response())[0]==b'abc'
assert invoke(redirect(),Response(h=Message()))[0]==b'abc'
assert NoRedirect().redirect_request(None,None,None,None,None,None) is None
count=4
duplicate=headers(Location=U);duplicate['Location']=U
duplicate_length=headers(Content_Length=3);duplicate_length['Content-Length']='3'
negatives=[
    lambda:invoke(Response(),endpoint=E+'?x=1'),lambda:invoke(Response(),endpoint=E.replace('/151','/0151')),
    lambda:invoke(Response(),endpoint=E.replace('djakuzi','other')),lambda:invoke(Response(),cap=0),
    lambda:invoke(Response(),cap=True),lambda:invoke(Response(),cap=4194305),lambda:invoke(Response(),token=''),
    lambda:invoke(Response(),token='bad\nvalue'),lambda:invoke(redirect(code=401)),lambda:invoke(redirect(h=Message())),
    lambda:invoke(redirect(h=duplicate)),lambda:invoke(redirect('http://mock.blob.core.windows.net/log')),
    lambda:invoke(redirect('https://user@mock.blob.core.windows.net/log')),
    lambda:invoke(redirect('https://mock.blob.core.windows.net.evil.example/log')),
    lambda:invoke(redirect('https://mock.blob.core.windows.net:444/log')),
    lambda:invoke(redirect('https://mock.blob.core.windows.net/log#x')),
    lambda:invoke(redirect(U+'\n')),lambda:invoke(redirect(),redirect()),lambda:invoke(Response(status=206)),
    lambda:invoke(Response(h=headers(Content_Encoding='gzip'))),
    lambda:invoke(Response(h=duplicate_length)),lambda:invoke(Response(h=headers(Content_Length=9))),
    lambda:invoke(Response(h=headers(Content_Length=4))),lambda:invoke(Response(data=b'')),
    lambda:invoke(Response(data=b'123456789',h=Message())),
    lambda:invoke(Response(h=headers(Content_Length='invalid'))),
    lambda:invoke(urllib.error.URLError('synthetic-sensitive-url')),
    lambda:invoke(redirect(),urllib.error.URLError('synthetic-sensitive-url'))]
for test in negatives:
    try:test()
    except ValueError as exc:
        assert 'synthetic-sensitive-url' not in str(exc) and T not in str(exc)
        count+=1
    else:raise AssertionError('negative accepted')
print('CCD_ENUM_RAW_COLLECTOR_SYNTHETIC PASS',count,flush=True)
import subprocess,sys,time
from ph04C3CcdRawLogTransportDraft import _worker_bytes,TOTAL_TIMEOUT
def worker_ok(args,**kw):
    assert T not in ' '.join(args) and kw['env']=={'GH_TOKEN':T}
    assert kw['timeout']==TOTAL_TIMEOUT==60 and kw['check'] is True
    assert kw['stderr']==subprocess.DEVNULL and kw['stdin']==subprocess.DEVNULL
    assert kw['stdout']==subprocess.PIPE and args[-3:]==['--read-job-log',E,'8']
    assert args[1:4]==['-E','-s','-B']
    return subprocess.CompletedProcess(args,0,b'abc')
assert _worker_bytes(E,8,T,worker_ok)==b'abc'
assert invoke(redirect('https://pipelines.actions.githubusercontent.com/log?sig=mock'),Response())[0]==b'abc'
assert invoke(redirect('https://objects.githubusercontent.com/log?sig=mock'),Response())[0]==b'abc'
assert invoke(Response(h=headers(Transfer_Encoding='chunked')))[0]==b'abc'
added=4
duplicate_encoding=headers(Content_Encoding='identity');duplicate_encoding['Content-Encoding']='identity'
duplicate_transfer=headers(Transfer_Encoding='chunked');duplicate_transfer['Transfer-Encoding']='chunked'
def worker_fail(args,**kw):raise subprocess.CalledProcessError(1,args,output=b'synthetic-sensitive-url')
def worker_timeout(args,**kw):raise subprocess.TimeoutExpired(args,kw['timeout'],output=b'synthetic-sensitive-url')
def worker_output(value,rc=0):
    return lambda args,**kw:subprocess.CompletedProcess(args,rc,value)
def real_deadline(args,**kw):
    # Exercise real subprocess timeout/kill without network, at a short test-only duration.
    return subprocess.run([sys.executable,'-c','import time;time.sleep(10)'],
                          timeout=0.1,check=True,stdout=subprocess.PIPE,stderr=subprocess.DEVNULL)
hard_negatives=[
    lambda:invoke(redirect('https://raw.githubusercontent.com/log?sig=mock')),
    lambda:invoke(redirect('https://evil.githubusercontent.com/log?sig=mock')),
    lambda:invoke(redirect('https://a.blob.core.windows.net/log?sig=mock')),
    lambda:invoke(redirect('https://a-b.blob.core.windows.net/log?sig=mock')),
    lambda:invoke(redirect('https://a.b.blob.core.windows.net/log?sig=mock')),
    lambda:invoke(redirect('https://mock.blob.core.windows.net/log')),
    lambda:invoke(redirect('https://MOCK.blob.core.windows.net/log?sig=mock')),
    lambda:invoke(redirect(U+'%0a')),lambda:invoke(redirect(U+'%0D')),
    lambda:invoke(redirect(U+'%00')),lambda:invoke(redirect(U+'%5c')),
    lambda:invoke(Response(h=duplicate_encoding)),lambda:invoke(Response(h=duplicate_transfer)),
    lambda:invoke(Response(h=headers(Content_Length=3,Transfer_Encoding='chunked'))),
    lambda:invoke(Response(h=headers(Transfer_Encoding='gzip'))),
    lambda:invoke(Response(h=headers(Content_Range='bytes 0-2/3'))),
    lambda:_worker_bytes(E,8,T,worker_fail),lambda:_worker_bytes(E,8,T,worker_timeout),
    lambda:_worker_bytes(E,8,T,worker_output(b'')),lambda:_worker_bytes(E,8,T,worker_output(b'123456789')),
    lambda:_worker_bytes(E,8,T,worker_output('abc')),lambda:_worker_bytes(E,8,T,worker_output(b'abc',1)),
    lambda:_worker_bytes(E,8,T,real_deadline)]
for test in hard_negatives:
    begin=time.monotonic()
    try:test()
    except ValueError as exc:
        assert 'synthetic-sensitive-url' not in str(exc) and T not in str(exc)
        assert time.monotonic()-begin<3
        added+=1
    else:raise AssertionError('hardening negative accepted')
print('CCD_ENUM_RAW_HARDENING_SYNTHETIC PASS',added,flush=True)
