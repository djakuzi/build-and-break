"""Standalone local process cleanup controls; no external acquisition or native execution."""
import os,pathlib,subprocess,sys,tempfile,time,signal
from unittest.mock import patch
import ph04C3CcdArtifactCollectDraft as aggregate
from ph04C3CcdRawLogTransportDraft import _worker_bytes
E='repos/djakuzi/build-and-break/actions/jobs/151245066546/logs'
real_run=subprocess.run
count=0
def check(ok):
    global count
    assert ok
    count+=1
def reject(fn,kind):
    global count
    try:fn()
    except kind:count+=1
    else:raise AssertionError('unexpected acceptance')
with tempfile.TemporaryDirectory() as td:
    root=pathlib.Path(td)
    def child_args(marker,code):
        return [sys.executable,'-I','-B','-c',
                'import os,sys,time;open(sys.argv[1],"w").write(str(os.getpid()));sys.stdout.write("abc");sys.stdout.flush();'+code,str(marker)]
    def verify_reaped(marker):
        pid=int(marker.read_text())
        try:os.kill(pid,0)
        except ProcessLookupError:check(True)
        else:raise AssertionError('child still exists')
        try:os.waitpid(pid,os.WNOHANG)
        except ChildProcessError:check(True)
        else:raise AssertionError('child not reaped by caller')
    for route in ('legacy','raw'):
        for mode in ('timeout','alarm'):
            marker=root/(route+'-'+mode+'.pid')
            target=root/(route+'-'+mode+'.out')
            def fixture(args,**kw):
                return real_run(child_args(marker,'time.sleep(20)'),**kw)
            def invoke():
                if route=='raw':
                    return _worker_bytes(E,8,'synthetic-token',fixture,timeout=0.8 if mode=='timeout' else 10)
                with patch.object(aggregate.subprocess,'run',fixture):
                    return aggregate.get('synthetic-only',target,32,timeout=0.8 if mode=='timeout' else 10)
            start=time.monotonic()
            previous=signal.getsignal(signal.SIGALRM)
            if mode=='alarm':
                def under_alarm():
                    with aggregate.hard_deadline(0.8):invoke()
                # Raw worker sanitizes TimeoutError as ValueError; legacy preserves it.
                reject(under_alarm,ValueError if route=='raw' else TimeoutError)
            else:reject(invoke,ValueError if route=='raw' else subprocess.TimeoutExpired)
            check(time.monotonic()-start<5)
            verify_reaped(marker)
            check(not target.exists())
            check(signal.getsignal(signal.SIGALRM)==previous and signal.getitimer(signal.ITIMER_REAL)==(0.0,0.0))
    marker=root/'exit.pid';target=root/'exit.out'
    def failing(args,**kw):return real_run(child_args(marker,'sys.exit(2)'),**kw)
    with patch.object(aggregate.subprocess,'run',failing):
        reject(lambda:aggregate.get('synthetic-only',target,32),subprocess.CalledProcessError)
    check(not target.exists());verify_reaped(marker)
    target.write_bytes(b'preserve')
    def unexpected(*args,**kw):raise AssertionError('existing target invoked child')
    with patch.object(aggregate.subprocess,'run',unexpected):
        reject(lambda:aggregate.get('synthetic-only',target,32),FileExistsError)
    check(target.read_bytes()==b'preserve')
print('CCD_SHARED_PROCESS_CLEANUP PASS',count,flush=True)
