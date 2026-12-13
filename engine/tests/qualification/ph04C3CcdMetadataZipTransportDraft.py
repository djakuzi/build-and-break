"""Held metadata and ZIP GETs. No candidate execution, CLI or extra routes."""
import http.client
import math
import os
import pathlib
import re
import resource
import ssl
import subprocess
import sys
import urllib.error
import urllib.request
from ph04C3CcdRawLogTransportDraft import NoRedirect, signed_url, bounded, TOTAL_TIMEOUT
from ph04C3CcdZipCustodyDraft import need, MAX_ARCHIVE

MAX_API=2*1024*1024
PREFIX=r'repos/djakuzi/build-and-break/actions/'
ID=r'[1-9][0-9]{0,19}'
META=re.compile(PREFIX+r'runs/'+ID+r'(?:/attempts/1/jobs\?per_page=100|/artifacts\?per_page=100)?')
ZIP=re.compile(PREFIX+r'artifacts/'+ID+r'/zip')


def route(endpoint,cap):
    need(type(endpoint) is str and type(cap) is int and cap>0,'metadata-zip-route')
    if META.fullmatch(endpoint):
        need(cap<=MAX_API,'metadata-cap')
        return 'metadata'
    if ZIP.fullmatch(endpoint):
        need(cap<=MAX_ARCHIVE,'zip-cap')
        return 'zip'
    raise ValueError('metadata-zip-route')


def validate(endpoint,cap,token):
    kind=route(endpoint,cap)
    need(type(token) is str and 0<len(token)<=4096 and
         all(33<=ord(c)<=126 for c in token),'metadata-zip-token')
    return kind


def read_response(endpoint,cap,token,opener):
    kind=validate(endpoint,cap,token)
    common={'User-Agent':'ph04-metadata-zip-custody','Accept-Encoding':'identity'}
    first=urllib.request.Request('https://api.github.com/'+endpoint,
        headers={**common,'Authorization':'Bearer '+token,'Accept':'application/vnd.github+json',
                 'X-GitHub-Api-Version':'2022-11-28'},method='GET')
    try:
        try:
            response=opener.open(first,timeout=30)
        except urllib.error.HTTPError as error:
            with error:
                locs=error.headers.get_all('Location',[])
                need(kind=='zip' and error.code in (302,303,307,308) and len(locs)==1,'metadata-zip-redirect')
                location=signed_url(locs[0])
            response=opener.open(urllib.request.Request(location,headers=common,method='GET'),timeout=30)
        if kind=='metadata':
            with response as r:
                types=r.headers.get_all('Content-Type',[])
                need(len(types)==1 and types[0].split(';',1)[0].strip().lower() in
                     ('application/json','application/vnd.github+json'),'metadata-type')
                # bounded owns/ closes its response; outer context also closes on type rejection.
                return bounded(r,cap)
        data=bounded(response,cap)
        need(len(data)==cap and data.startswith(b'PK\x03\x04'),'zip-response-bound')
        return data
    except (OSError,ValueError,http.client.HTTPException) as error:
        if isinstance(error,urllib.error.HTTPError):error.close()
        raise ValueError('metadata-zip-acquisition') from None


def get_metadata_zip(endpoint,target,cap,*,timeout=TOTAL_TIMEOUT):
    token=os.environ.get('GH_TOKEN','')
    kind=validate(endpoint,cap,token)
    need(type(timeout) in (int,float) and math.isfinite(timeout) and 0<timeout<=TOTAL_TIMEOUT,'metadata-zip-timeout')
    target=pathlib.Path(target)
    args=[sys.executable,'-E','-s','-B',str(pathlib.Path(__file__).resolve()),
          '--read-metadata-zip',endpoint,str(cap)]
    fd=os.open(target,os.O_WRONLY|os.O_CREAT|os.O_EXCL|os.O_NOFOLLOW,0o600)
    try:
        with os.fdopen(fd,'wb') as f:
            try:
                result=subprocess.run(args,env={'GH_TOKEN':token},stdin=subprocess.DEVNULL,
                    stdout=f,stderr=subprocess.DEVNULL,timeout=timeout,check=True)
            except (OSError,subprocess.SubprocessError):
                raise ValueError('metadata-zip-worker') from None
            size=os.fstat(f.fileno()).st_size
            need(result.returncode==0 and 0<size<=cap and (kind!='zip' or size==cap),'metadata-zip-file-bound')
    except BaseException:
        target.unlink(missing_ok=True)
        raise


if __name__=='__main__':
    try:
        need(len(sys.argv)==4 and sys.argv[1]=='--read-metadata-zip' and
             re.fullmatch(r'[1-9][0-9]{0,7}',sys.argv[3]),'worker-args')
        cap=int(sys.argv[3])
        token=os.environ.get('GH_TOKEN','')
        validate(sys.argv[2],cap,token)
        resource.setrlimit(resource.RLIMIT_FSIZE,(cap,cap))
        resource.setrlimit(resource.RLIMIT_CORE,(0,0))
        opener=urllib.request.build_opener(urllib.request.ProxyHandler({}),NoRedirect(),
            urllib.request.HTTPSHandler(context=ssl.create_default_context()))
        sys.stdout.buffer.write(read_response(sys.argv[2],cap,token,opener))
        sys.stdout.buffer.flush()
    except Exception:
        raise SystemExit(1) from None
