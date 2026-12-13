"""Read-only proof of a pinned Git object relation, not admission authority."""
import hashlib
import pathlib
import re
import subprocess

from ph04C3CcdOneShotLeaseModelDraft import need,token

MAX_OBJECT=512*1024
PATHS=(
    '.github/workflows/ph04-c3-ccd-enum-native-v1.yml',
    '.github/workflows/ph04-c3-ccd-evidence-observe.yml',
)


def object_id(kind,data):
    need(kind in ('commit','blob') and type(data) is bytes and 0<len(data)<=MAX_OBJECT)
    return hashlib.sha1(kind.encode()+b' '+str(len(data)).encode()+b'\0'+data).hexdigest()


def prove_local(repo,expected):
    """Trusted, read-only checkout only. Does not authenticate original push or owner."""
    need(type(expected) is dict and set(expected)=={'before','head','workflow_blob','path'})
    need(all(token(expected[k],r'[a-f0-9]{40}') for k in ('before','head','workflow_blob')))
    need(expected['path'] in PATHS and expected['before']!=expected['head'])
    base,head,blob,path=(expected[k] for k in ('before','head','workflow_blob','path'))
    root=pathlib.Path(repo).resolve(strict=True)
    def git(*args):
        r=subprocess.run(['/usr/bin/git','--no-replace-objects','-C',str(root),*args],
            env={'PATH':'/usr/bin:/bin','LC_ALL':'C','GIT_CONFIG_NOSYSTEM':'1',
                 'GIT_CONFIG_GLOBAL':'/dev/null','GIT_OPTIONAL_LOCKS':'0'},
            stdin=subprocess.DEVNULL,stdout=subprocess.PIPE,stderr=subprocess.DEVNULL,
            timeout=10,check=False)
        need(r.returncode==0 and len(r.stdout)<=MAX_OBJECT)
        return r.stdout
    need(git('rev-parse','--verify','HEAD').strip()==head.encode())
    raw=git('cat-file','commit',head)
    need(object_id('commit',raw)==head)
    headers=raw.split(b'\n\n',1)[0].splitlines()
    need([line for line in headers if line.startswith(b'parent ')]==[b'parent '+base.encode()])
    raw_base=git('cat-file','commit',base)
    need(object_id('commit',raw_base)==base)
    need(git('ls-tree','-z',head,'--',path)==b'100644 blob '+blob.encode()+b'\t'+path.encode()+b'\0')
    raw_blob=git('cat-file','blob',blob)
    need(object_id('blob',raw_blob)==blob)
    need(git('diff-tree','--no-commit-id','--no-renames','--name-status','-r','-z',base,head)==
         b'A\0'+path.encode()+b'\0')
    return {'before':base,'head':head,'workflow_blob':blob}
