"""Held enum collector raw job-log acquisition. No candidate execution or CLI fallback."""
import http.client
import math
import os
import pathlib
import re
import ssl
import subprocess
import sys
import urllib.error
import urllib.parse
import urllib.request
from ph04C3CcdZipCustodyDraft import need

REPO = 'djakuzi/build-and-break'
MAX_LOG = 4 * 1024 * 1024
TOTAL_TIMEOUT = 60
ENDPOINT = re.compile(r'repos/djakuzi/build-and-break/actions/jobs/[1-9][0-9]{0,19}/logs')


class NoRedirect(urllib.request.HTTPRedirectHandler):
    def redirect_request(self, *args, **kwargs):
        return None


def signed_url(url):
    need(type(url) is str and 0 < len(url) <= 8192 and
         all(33 <= ord(c) <= 126 for c in url) and '\\' not in url, 'redirect-url')
    u = urllib.parse.urlsplit(url)
    h = u.hostname or ''
    need(u.scheme == 'https' and u.username is None and u.password is None and
         u.port in (None, 443) and not u.fragment and u.path.startswith('/') and
         re.fullmatch(r'[a-z0-9.-]+', h) is not None, 'redirect-url')
    # Accept only DNS-shaped storage accounts or Actions service subdomains.
    # Generic githubusercontent.com subdomains (including user content) are excluded.
    need(re.fullmatch(r'[a-z0-9]{3,24}\.blob\.core\.windows\.net', h) or
         re.fullmatch(r'[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.actions\.githubusercontent\.com', h) or
         h == 'objects.githubusercontent.com', 'redirect-host')
    need(u.netloc in (h,h+':443') and bool(u.query) and
         not re.search(r'%(?:00|0a|0d|5c)',url,re.I), 'redirect-canonical')
    return url


def bounded(response, cap):
    with response as r:
        encodings = r.headers.get_all('Content-Encoding', [])
        transfers = r.headers.get_all('Transfer-Encoding', [])
        need(r.status == 200 and (not encodings or len(encodings)==1 and encodings[0].lower()=='identity') and
             (not transfers or len(transfers)==1 and transfers[0].lower()=='chunked') and
             not r.headers.get_all('Content-Range', []), 'log-response')
        lengths = r.headers.get_all('Content-Length', [])
        need(not (lengths and transfers),'log-framing-conflict')
        need(len(lengths) <= 1, 'log-length-duplicate')
        length = lengths[0] if lengths else None
        if length is not None:
            need(re.fullmatch(r'[0-9]{1,10}', length) and 0 < int(length) <= cap, 'log-length')
        data = r.read(cap + 1)
        need(type(data) is bytes and 0 < len(data) <= cap and
             (length is None or len(data) == int(length)), 'log-bound')
        return data


def validate_request(endpoint, cap, token):
    need(type(endpoint) is str and ENDPOINT.fullmatch(endpoint) is not None, 'log-endpoint')
    need(type(cap) is int and 0 < cap <= MAX_LOG, 'log-cap')
    need(type(token) is str and 0 < len(token) <= 4096 and
         all(33 <= ord(c) <= 126 for c in token), 'log-token')
    

def _read_job_log(endpoint, cap, token, opener):
    validate_request(endpoint,cap,token)
    common = {'User-Agent':'ph04-enum-log-custody', 'Accept-Encoding':'identity'}
    first = urllib.request.Request('https://api.github.com/' + endpoint,
        headers={**common, 'Authorization':'Bearer '+token, 'Accept':'application/vnd.github+json',
                 'X-GitHub-Api-Version':'2022-11-28'}, method='GET')
    try:
        try:
            response = opener.open(first, timeout=30)
        except urllib.error.HTTPError as error:
            with error:
                locs = error.headers.get_all('Location', [])
                need(error.code in (302, 303, 307, 308) and len(locs) == 1, 'log-redirect')
                location = signed_url(locs[0])
            # New request, no credentials or other first-hop headers. No second redirect.
            second = urllib.request.Request(location, headers=common, method='GET')
            response = opener.open(second, timeout=30)
        return bounded(response, cap)
    except (OSError, ValueError, http.client.HTTPException) as error:
        # Never propagate a URL, response body, or credentials in an exception.
        if isinstance(error, urllib.error.HTTPError):
            error.close()
        raise ValueError('raw-job-log-acquisition') from None


def _worker_bytes(endpoint, cap, token, run=subprocess.run, *, timeout=TOTAL_TIMEOUT):
    validate_request(endpoint,cap,token)
    need(type(timeout) in (int,float) and math.isfinite(timeout) and 0<timeout<=TOTAL_TIMEOUT,'worker-timeout')
    # A separate trusted worker gives the complete DNS/TLS/redirect/read path
    # one parent-enforced deadline; the token is never a command-line argument.
    args=[sys.executable,'-E','-s','-B',str(pathlib.Path(__file__).resolve()),
          '--read-job-log',endpoint,str(cap)]
    try:
        result=run(args,env={'GH_TOKEN':token},stdin=subprocess.DEVNULL,
                   stdout=subprocess.PIPE,stderr=subprocess.DEVNULL,
                   timeout=timeout,check=True)
    except (OSError,subprocess.SubprocessError):
        raise ValueError('raw-job-log-worker') from None
    need(result.returncode==0 and type(result.stdout) is bytes and
         0<len(result.stdout)<=cap,'raw-job-log-worker-output')
    return result.stdout


def get_job_log(endpoint, target, cap, *, timeout=TOTAL_TIMEOUT):
    data = _worker_bytes(endpoint,cap,os.environ.get('GH_TOKEN',''),timeout=timeout)
    target = pathlib.Path(target)
    fd = os.open(target, os.O_WRONLY | os.O_CREAT | os.O_EXCL | os.O_NOFOLLOW, 0o600)
    try:
        with os.fdopen(fd, 'wb') as f:
            f.write(data)
        need(target.stat().st_size == len(data), 'log-file-size')
    except BaseException:
        target.unlink()
        raise


if __name__ == '__main__':
    try:
        need(len(sys.argv)==4 and sys.argv[1]=='--read-job-log' and
             re.fullmatch(r'[1-9][0-9]{0,7}',sys.argv[3]),'worker-args')
        opener=urllib.request.build_opener(urllib.request.ProxyHandler({}),NoRedirect(),
            urllib.request.HTTPSHandler(context=ssl.create_default_context()))
        raw=_read_job_log(sys.argv[2],int(sys.argv[3]),os.environ.get('GH_TOKEN',''),opener)
        sys.stdout.buffer.write(raw)
    except Exception:
        raise SystemExit(1) from None
