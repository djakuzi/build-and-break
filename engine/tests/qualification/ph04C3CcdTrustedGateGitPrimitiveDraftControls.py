import os, subprocess, tempfile, pathlib, concurrent.futures
checks=0
def check(x,label):
 global checks
 if not x: raise AssertionError(label)
 checks+=1; print('PASS',label)
with tempfile.TemporaryDirectory(prefix='ph04-git-protocol-') as td:
 p=pathlib.Path(td)
 env={'PATH':os.environ['PATH'],'LC_ALL':'C','GIT_CONFIG_NOSYSTEM':'1','GIT_CONFIG_GLOBAL':'/dev/null','GIT_AUTHOR_NAME':'Fixture','GIT_AUTHOR_EMAIL':'fixture@example.invalid','GIT_COMMITTER_NAME':'Fixture','GIT_COMMITTER_EMAIL':'fixture@example.invalid'}
 def run(*args,ok=True,input=None):
  r=subprocess.run(['git','-C',str(p),*args],env=env,input=input,text=True,capture_output=True,timeout=10)
  if ok and r.returncode:raise AssertionError(r.stderr)
  return r
 def value(*args,input=None): return run(*args,input=input).stdout.strip()
 run('init','--bare','--object-format=sha1','-q')
 tree=value('mktree',input='')
 genesis=value('commit-tree',tree,input='GENESIS\n')
 claim=value('commit-tree',tree,'-p',genesis,input='CLAIM\n')
 stop=value('commit-tree',tree,'-p',claim,input='STOPPED\n')
 release=value('commit-tree',tree,'-p',claim,input='FINAL_RELEASE\n')
 ref='refs/heads/fixture-ledger'
 run('update-ref',ref,genesis,'0'*40)
 check(value('rev-parse',ref)==genesis,'create genesis with absent expected ref')
 check(run('update-ref',ref,claim,'0'*40,ok=False).returncode!=0,'duplicate creation denied')
 run('update-ref',ref,claim,genesis)
 check(value('rev-parse',ref)==claim,'claim from exact genesis')
 with concurrent.futures.ThreadPoolExecutor(max_workers=2) as pool:
  results=list(pool.map(lambda sha:run('update-ref',ref,sha,claim,ok=False).returncode,[stop,release]))
 check(sum(x==0 for x in results)==1,'sibling STOP/release exact-old-value CAS: one winner')
 winner=value('rev-parse',ref); loser=release if winner==stop else stop
 check(winner in (stop,release),'winner is one sibling')
 check(run('update-ref',ref,loser,claim,ok=False).returncode!=0,'stale expected parent rejected')
 check(value('rev-parse',ref)==winner,'losing update leaves ref unchanged')
 check(run('merge-base','--is-ancestor',winner,loser,ok=False).returncode==1,'sibling update is not fast-forward')
 after=value('commit-tree',tree,'-p',winner,input='UNVALIDATED FOLLOWUP\n')
 check(run('merge-base','--is-ancestor',winner,after,ok=False).returncode==0,'descendant is fast-forward even if semantically invalid')
 run('update-ref',ref,after,winner)
 check(value('rev-parse',ref)==after,'raw local CAS accepts syntactically valid semantic-invalid transition')
 check(run('update-ref',ref,winner,after,ok=False).returncode==0,'local admin can roll back: CAS not a policy')
 check(value('rev-parse',ref)==winner,'rollback observed; protection not supplied by local git')
 print('CCD_TRUSTED_GATE_LOCAL_GIT PASS',checks)
 print('CCD_TRUSTED_GATE_SCOPE localBareRepoOnly=true githubRulesetsTested=false nativeExecuted=false')
