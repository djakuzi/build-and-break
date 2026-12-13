"""Held enum collector raw job-log acquisition. No candidate execution or CLI fallback."""
import http.client
import os
import pathlib
import re
import ssl
import urllib.error
import urllib.parse
import urllib.request
from ph04C3CcdZipCustodyDraft import need

REPO = 'djakuzi/build-and-break'
MAX_LOG = 4 * 1024 * 1024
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
    # Storage families exercised by the isolated transport diagnostic.
    need(h.endswith('.blob.core.windows.net') or
         h.endswith('.actions.githubusercontent.com') or
         h.endswith('.githubusercontent.com') or h == 'objects.githubusercontent.com',
         'redirect-host')
    return url


def bounded(response, cap):
    with response as r:
        need(r.status == 200 and r.headers.get('Content-Encoding', 'identity').lower() == 'identity',
             'log-response')
        lengths = r.headers.get_all('Content-Length', [])
        need(len(lengths) <= 1, 'log-length-duplicate')
        length = lengths[0] if lengths else None
        if length is not None:
            need(re.fullmatch(r'[0-9]{1,10}', length) and 0 < int(length) <= cap, 'log-length')
        data = r.read(cap + 1)
        need(type(data) is bytes and 0 < len(data) <= cap and
             (length is None or len(data) == int(length)), 'log-bound')
        return data


def _read_job_log(endpoint, cap, token, opener):
    need(type(endpoint) is str and ENDPOINT.fullmatch(endpoint) is not None, 'log-endpoint')
    need(type(cap) is int and 0 < cap <= MAX_LOG, 'log-cap')
    need(type(token) is str and 0 < len(token) <= 4096 and
         all(33 <= ord(c) <= 126 for c in token), 'log-token')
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


def get_job_log(endpoint, target, cap):
    opener = urllib.request.build_opener(NoRedirect(),
        urllib.request.HTTPSHandler(context=ssl.create_default_context()))
    data = _read_job_log(endpoint, cap, os.environ.get('GH_TOKEN',''), opener)
    target = pathlib.Path(target)
    fd = os.open(target, os.O_WRONLY | os.O_CREAT | os.O_EXCL | os.O_NOFOLLOW, 0o600)
    try:
        with os.fdopen(fd, 'wb') as f:
            f.write(data)
        need(target.stat().st_size == len(data), 'log-file-size')
    except BaseException:
        target.unlink()
        raise
