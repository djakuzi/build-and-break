// PH05.2 pure graph qualification only. No production imports or exports.
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import {
  readFileSync,
  readdirSync,
  mkdtempSync,
  realpathSync,
  rmSync,
  symlinkSync,
  writeFileSync,
} from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { createServer } from 'node:http';
import { build } from 'vite';
import { chromium } from '@playwright/test';

const root = realpathSync(fileURLToPath(new URL('../../../', import.meta.url)));
const scratch = realpathSync(mkdtempSync(join(tmpdir(), 'rivet-ph05-graph-')));
const emit = (label, data) =>
  console.log('PH05_GRAPH_PARTITION_' + label + ' ' + JSON.stringify(data));
const put = (path, data) => writeFileSync(join(scratch, path), data);
const runtime = `
import {empty,apply} from './subject.mjs';
export async function run(){
 const cases=[],failures=[],stats={exhaustive:0,seeded:0,named:0,negative:0,boundary:0,exhaustiveNoop:0,seededNoop:0,maxAffected:0,seed:0x5EED0501};
 const eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b),sort=a=>[...a].sort((a,b)=>a-b),byId=a=>[...a].sort((a,b)=>a.id-b.id);
 const edge=(id,a,b,kind='rigid')=>({id,a,b,kind});
 const require=(ok,label)=>{if(!ok)throw Error(label)};
 const frozen=x=>x===null||typeof x!=='object'||Object.isFrozen(x)&&Object.values(x).every(frozen);
 function test(name,category,fn){stats[category]++;try{fn();cases.push({name,pass:true})}catch(e){cases.push({name,pass:false});failures.push({name,error:String(e)})}}
 // Independent global BFS scans the edge list, not the subject adjacency.
 function bfs(vertices,edges){
  const remaining=new Set(vertices),components=[];
  while(remaining.size){
   const start=Math.min(...remaining),queue=[start];remaining.delete(start);
   for(let i=0;i<queue.length;i++)for(const e of edges){
    const next=e.a===queue[i]?e.b:e.b===queue[i]?e.a:null;
    if(remaining.has(next)){remaining.delete(next);queue.push(next)}
   }
   components.push(sort(queue));
  }
  return components;
 }
 function reference(old,d){
  const parts=sort(old.parts.filter(p=>!(d.rp||[]).includes(p)).concat(d.ap||[]));
  const physical=byId(old.physical.filter(e=>!(d.re||[]).includes(e.id)).map(e=>({...e,kind:(d.ue||[]).find(u=>u.id===e.id)?.kind??e.kind})).concat(d.ae||[]));
  const functional=byId(old.functional.filter(e=>!(d.rf||[]).includes(e.id)).concat(d.af||[]));
  const high={...old.high};
  for(const [k,items] of [['part',parts],['physical',physical.map(e=>e.id)],['functional',functional.map(e=>e.id)]])for(const i of items)high[k]=Math.max(high[k],i);
  const oldRigid=old.physical.filter(e=>e.kind==='rigid'),newRigid=physical.filter(e=>e.kind==='rigid');
  const groups=bfs(parts,newRigid).map(members=>{
   const retained=old.groups.find(g=>eq(g.members,members));
   return retained||{id:++high.group,representationRevision:1,members,reference:members[0]};
  });
  const seeds=new Set([...(d.ap||[]),...(d.rp||[])]);
  for(const [left,right] of [[oldRigid,newRigid],[newRigid,oldRigid]])for(const e of left)if(!right.some(f=>eq(e,f))){seeds.add(e.a);seeds.add(e.b)}
  const all=sort(new Set([...old.parts,...parts])),closure=bfs(all,oldRigid.concat(newRigid)).filter(c=>c.some(p=>seeds.has(p))).flat();
  const affectedOld=old.parts.filter(p=>closure.includes(p)),affectedFinal=parts.filter(p=>closure.includes(p));
  const quotient=physical.filter(e=>e.kind==='articulated'||e.kind==='separate-fixed').map(e=>({id:e.id,a:groups.find(g=>g.members.includes(e.a)).id,b:groups.find(g=>g.members.includes(e.b)).id,kind:e.kind}));
  require(quotient.every(e=>e.a!==e.b),'oracle invalid same-group constraint');
  const before=old.groups.map(g=>g.id),after=groups.map(g=>g.id);
  const changed=!eq(old.parts,parts)||!eq(old.physical,physical)||!eq(old.functional,functional);
  return {state:{parts,physical,functional,groups,high,revision:old.revision+Number(changed)},affectedOld,affectedFinal,visited:affectedFinal.length,retained:sort(after.filter(i=>before.includes(i))),retired:sort(before.filter(i=>!after.includes(i))),created:sort(after.filter(i=>!before.includes(i))),quotient,assemblies:bfs(after,quotient)};
 }
 function accepted(s,d){
  const before=JSON.stringify(s),input=JSON.stringify(d),r=apply(s,d),expected=reference(s,d);
  require(eq(r,expected),'reference mismatch '+JSON.stringify({d,actual:r,expected}));
  require(frozen(r)&&JSON.stringify(s)===before&&JSON.stringify(d)===input,'mutation/freeze');
  stats.maxAffected=Math.max(stats.maxAffected,r.visited);return r;
 }
 const init=(p,e=[],f=[],seed={})=>accepted(empty(seed),{ap:p,ae:e,af:f}).state;
 const ids=s=>s.groups.map(g=>[g.id,g.members,g.representationRevision,g.reference]);
 function reject(s,d,code='INVALID'){
  const before=JSON.stringify(s),input=JSON.stringify(d);let got;
  try{apply(s,d)}catch(e){got=e.message}
  require(got===code,'expected '+code+' got '+got);
  require(JSON.stringify(s)===before&&JSON.stringify(d)===input&&frozen(s),'rejected state changed');
 }
 const pairs=[[1,2],[1,3],[1,4],[2,3],[2,4],[3,4]];
 for(let from=0;from<64;from++)for(let to=0;to<64;to++)test('exhaustive '+from+'/'+to,'exhaustive',()=>{
  let next=0;const initial=pairs.flatMap(([a,b],i)=>from&(1<<i)?[edge(++next,a,b)]:[]);
  const s=init([1,2,3,4],initial),re=initial.filter(e=>!(to&(1<<pairs.findIndex(([a,b])=>a===e.a&&b===e.b)))).map(e=>e.id);
  const ae=pairs.flatMap(([a,b],i)=>(to&(1<<i))&&!(from&(1<<i))?[edge(++next,a,b)]:[]);
  const r=accepted(s,{re,ae});
  if(from===to){require(r.visited===0&&r.state.revision===s.revision,'no-op');stats.exhaustiveNoop++}
 });
 const bit=()=>{stats.seed=(Math.imul(stats.seed,1664525)+1013904223)>>>0;return stats.seed>>>31};
 const slots=[[1,2,'rigid'],[1,2,'rigid'],[2,3,'rigid'],[3,4,'rigid'],[4,5,'rigid'],[5,6,'inactive'],[7,8,'rigid'],[8,9,'rigid'],[9,10,'rigid'],[11,12,'rigid'],[2,8,'articulated'],[3,9,'separate-fixed']];
 const fs=[[1,7,'energy'],[2,8,'signal'],[3,9,'energy'],[4,10,'signal']];
 for(let i=0;i<256;i++)test('seeded '+i,'seeded',()=>{
  const make=slots=>{let high=0;const initial=[],added=[],removed=[];
   for(const [a,b,k] of slots){const x=bit(),y=bit();let id;if(x){id=++high;initial.push(edge(id,a,b,k));if(!y)removed.push(id)}else if(y)added.push([a,b,k])}
   return {initial,removed,added:added.map(([a,b,k])=>edge(++high,a,b,k))};
  };
  const p=make(slots),f=make(fs),s=init(Array.from({length:12},(_,i)=>i+1),p.initial,f.initial);
  const r=accepted(s,{ae:p.added,re:p.removed,af:f.added,rf:f.removed});
  if(r.state.revision===s.revision)stats.seededNoop++;
 });
 const named=(name,fn)=>test(name,'named',fn);
 named('empty singleton delete',()=>{let s=empty();let r=accepted(s,{ap:[1]});require(eq(ids(r.state),[[1,[1],1,1]]),'singleton');r=accepted(r.state,{rp:[1]});require(eq(r.retired,[1])&&r.state.high.group===1,'empty');r=accepted(r.state,{ap:[2]});require(eq(ids(r.state),[[2,[2],1,2]]),'new identity')});
 named('triangle alternate path then bridge',()=>{let s=init([1,2,3],[edge(1,1,2),edge(2,2,3),edge(3,1,3)]);let r=accepted(s,{re:[3]});require(eq(r.retained,[1])&&r.visited===3,'alternate');r=accepted(r.state,{re:[2]});require(eq(ids(r.state),[[2,[1,2],1,1],[3,[3],1,3]])&&eq(r.retired,[1]),'bridge')});
 named('parallel first and last',()=>{let s=init([1,2],[edge(1,1,2),edge(2,1,2)]);let r=accepted(s,{re:[1]});require(eq(r.retained,[1]),'first');r=accepted(r.state,{re:[2]});require(eq(r.created,[2,3]),'last')});
 named('joint removal of nonbridges',()=>{const s=init([1,2,3],[edge(1,1,2),edge(2,2,3),edge(3,1,3)]);require(accepted(s,{re:[1]}).state.groups.length===1&&accepted(s,{re:[2]}).state.groups.length===1,'individual');require(eq(ids(accepted(s,{re:[1,2]}).state),[[2,[1,3],1,1],[3,[2],1,2]]),'joint')});
 named('sequential versus final replacement',()=>{const s=init([1,2,3],[edge(1,1,2),edge(2,2,3)]);const batch=accepted(s,{re:[2],ae:[edge(3,1,3)]});const seq=accepted(accepted(s,{re:[2]}).state,{ae:[edge(3,1,3)]});require(eq(batch.retained,[1])&&batch.state.high.group===1&&eq(seq.created,[4])&&seq.state.revision===3,'no intermediate identities')});
 named('unaffected group and locality',()=>{const s=init([1,2,3,4,5],[edge(1,1,2),edge(2,2,3),edge(3,4,5)]);const r=accepted(s,{re:[2]});require(r.visited===3&&eq(r.affectedOld,[1,2,3])&&r.state.groups.find(g=>g.id===2)===s.groups[1],'unaffected')});
 named('inactive classification update',()=>{const s=init([1,2],[edge(1,1,2,'inactive')]);const r=accepted(s,{ue:[{id:1,kind:'rigid'}]});require(eq(r.created,[3])&&eq(r.retired,[1,2]),'activate');const no=accepted(r.state,{ue:[{id:1,kind:'rigid'}]});require(no.visited===0&&no.state.revision===r.state.revision,'same kind')});
 named('quotient parallel and separate fixed',()=>{const s=init([1,2,3,4],[edge(1,1,2),edge(2,2,3,'articulated'),edge(3,1,3,'articulated'),edge(4,3,4,'separate-fixed')]);const r=accepted(s,{});require(eq(r.assemblies,[[1,2,3]])&&r.quotient.length===3&&r.state.groups.length===3,'quotient');const c=accepted(s,{re:[2]});require(c.visited===0&&eq(c.assemblies,[[1,2,3]]),'parallel quotient')});
 named('functional-only does not union',()=>{const s=init([1,2]);const r=accepted(s,{af:[edge(1,1,2,'energy'),edge(2,1,2,'signal')]});require(r.visited===0&&eq(r.assemblies,[[1],[2]])&&eq(r.retained,[1,2]),'functional isolation')});
 named('insertion permutation',()=>{const p=[1,2,3,4],e=[edge(1,1,2),edge(2,3,4),edge(3,2,3)];require(eq(init(p,e),init([...p].reverse(),[...e].reverse())),'order independent')});
 named('independent instances and copies',()=>{const d={ap:[1,2],ae:[edge(1,1,2)]},a=accepted(empty(),d),b=accepted(empty(),d);d.ae[0].kind='inactive';d.ap.push(3);require(a.state.physical[0].kind==='rigid'&&a.state.parts.length===2&&a.state!==b.state&&a.state.groups[0]!==b.state.groups[0],'independent copies')});
 named('explicit part incident removal',()=>{const s=init([1,2,3],[edge(1,1,2),edge(2,2,3)],[edge(1,1,2,'signal')]);const r=accepted(s,{rp:[2],re:[1,2],rf:[1]});require(eq(r.affectedOld,[1,2,3])&&eq(r.affectedFinal,[1,3])&&eq(r.created,[2,3]),'remove incident records')});
 const s=init([1,2,3],[edge(1,1,2)],[edge(1,2,3,'signal')]);
 for(const [name,d,code] of [
  ['zero part',{ap:[0]}],['fraction part',{ap:[3.5]}],['unsafe part',{ap:[Number.MAX_SAFE_INTEGER+1]}],['duplicate part',{ap:[4,4]}],['reuse part',{ap:[2]}],
  ['missing part',{rp:[9]}],['duplicate remove',{rp:[3,3]}],['dangling removal',{rp:[2]}],['conflicting part',{rp:[3],ap:[3]}],
  ['self edge',{ae:[edge(2,1,1)]}],['dangling edge',{ae:[edge(2,1,9)]}],['bad edge kind',{ae:[edge(2,1,3,'signal')]}],['invalid edge id',{ae:[edge(0,1,3)]}],['duplicate edge',{ae:[edge(2,1,3),edge(2,2,3)]}],['reuse edge',{ae:[edge(1,1,3)]}],
  ['stale edge remove',{re:[9]}],['conflicting edge',{re:[1],ue:[{id:1,kind:'inactive'}]}],['duplicate update',{ue:[{id:1,kind:'inactive'},{id:1,kind:'rigid'}]}],['invalid update',{ue:[{id:1,kind:'energy'}]}],
  ['functional self',{af:[edge(2,1,1,'energy')]}],['functional dangling',{af:[edge(2,1,9,'energy')]}],['functional kind',{af:[edge(2,1,3,'rigid')]}],['functional id',{af:[edge(-1,1,3,'energy')]}],['functional reuse',{af:[edge(1,1,3,'signal')]}],['functional stale remove',{rf:[9]}],
  ['unknown field',{bogus:[]}],['null delta',null],['malformed array',{ap:1}],['internal articulated',{ae:[edge(2,1,2,'articulated')]},'INTERNAL_CONSTRAINT'],
  ['part cap',{ap:Array.from({length:30},(_,i)=>4+i)},'CAPACITY'],['physical cap',{ae:Array.from({length:96},(_,i)=>edge(i+2,1,3))},'CAPACITY'],['functional cap',{af:Array.from({length:64},(_,i)=>edge(i+2,1,3,'signal'))},'CAPACITY'],['edit cap',{ap:Array(129).fill(4)},'CAPACITY'],
 ])test('reject '+name,'negative',()=>reject(s,d,code));
 test('reject retired part and edge reuse','negative',()=>{const t=accepted(s,{rp:[1],re:[1]}).state;reject(t,{ap:[1]});reject(t,{ae:[edge(1,2,3)]})});
 test('reject final internal constraint','negative',()=>{const t=init([1,2],[edge(1,1,2,'articulated')]);reject(t,{ae:[edge(2,1,2)]},'INTERNAL_CONSTRAINT')});
 const MAX=Number.MAX_SAFE_INTEGER;
 for(const k of ['part','physical','functional','group'])test('boundary '+k,'boundary',()=>{
  const seed={[k]:MAX-1};let t;
  if(k==='part'){t=init([MAX],[],[],seed);require(t.high.part===MAX,'last part');reject(t,{ap:[1]},'EXHAUSTED')}
  else if(k==='physical'){t=init([1,2],[edge(MAX,1,2)],[],seed);require(t.high.physical===MAX,'last edge');reject(t,{ae:[edge(1,1,2)]},'EXHAUSTED')}
  else if(k==='functional'){t=init([1,2],[],[edge(MAX,1,2,'signal')],seed);require(t.high.functional===MAX,'last functional');reject(t,{af:[edge(1,1,2,'signal')]},'EXHAUSTED')}
  else{t=init([1],[],[],seed);require(t.high.group===MAX,'last group');reject(t,{ap:[2]},'EXHAUSTED')}
 });
 test('boundary group split atomic exhaustion','boundary',()=>{const t=init([1,2],[edge(1,1,2)],[],{group:MAX-2});reject(t,{re:[1]},'EXHAUSTED');require(t.high.group===MAX-1&&t.groups.length===1,'partial allocation escaped')});
 return {status:failures.length?'FAIL':'PASS',cases,failures,observations:stats};
}

`;
let browser;
let server;
try {
  symlinkSync(join(root, 'node_modules'), join(scratch, 'node_modules'), 'dir');
  put('runtime.mjs', runtime);
  put(
    'subject.mjs',
    readFileSync(new URL('./ph05GraphPartitionSubject.mjs', import.meta.url), 'utf8'),
  );
  const node = await import(pathToFileURL(join(scratch, 'runtime.mjs'))).then((m) => m.run());
  emit('NODE', {
    status: node.status,
    cases: node.cases.length,
    passed: node.cases.filter((c) => c.pass).length,
    failures: node.failures,
    observations: node.observations,
  });
  put(
    'index.html',
    '<!doctype html><meta charset="utf-8"><script type="module" src="/browser.mjs"></script>',
  );
  put('browser.mjs', "import {run} from './runtime.mjs';window.result=await run();");
  await build({
    root: scratch,
    configFile: false,
    logLevel: 'error',
    build: { target: 'esnext', outDir: 'web', emptyOutDir: false },
  });
  const dir = join(scratch, 'web');
  const routes = new Map([['/', join(dir, 'index.html')]]);
  for (const name of readdirSync(join(dir, 'assets')))
    routes.set('/assets/' + name, join(dir, 'assets', name));
  server = createServer((req, res) => {
    const p = routes.get(req.url);
    if (!p) {
      res.writeHead(404);
      res.end();
      return;
    }
    res.writeHead(200, { 'content-type': p.endsWith('.html') ? 'text/html' : 'text/javascript' });
    res.end(readFileSync(p));
  });
  await new Promise((ok, reject) => {
    server.once('error', reject);
    server.listen(0, '127.0.0.1', ok);
  });
  browser = await chromium.launch({ headless: true });
  const page = await browser.newPage();
  const address = 'http://127.0.0.1:' + server.address().port;
  const errors = [],
    external = [];
  await page.route('**/*', (route) => {
    if (
      route
        .request()
        .url()
        .startsWith(address + '/')
    )
      return route.continue();
    external.push(route.request().url());
    return route.abort();
  });
  page.on('pageerror', (error) => errors.push(String(error)));
  await page.goto(address + '/');
  await page.waitForFunction(() => window.result !== undefined, undefined, { timeout: 30000 });
  const web = await page.evaluate(() => window.result);
  emit('BROWSER', {
    browser: browser.version(),
    result: {
      status: web.status,
      cases: web.cases.length,
      passed: web.cases.filter((c) => c.pass).length,
      failures: web.failures,
      observations: web.observations,
    },
    errors,
    external,
  });
  assert.equal(node.status, 'PASS');
  assert.equal(web.status, 'PASS');
  assert.deepEqual(
    web.cases.map((c) => c.name),
    node.cases.map((c) => c.name),
  );
  assert.deepEqual(errors, []);
  assert.deepEqual(external, []);
  assert.deepEqual(web.observations, node.observations);
  assert.deepEqual(node.failures, []);
  assert.deepEqual(web.failures, []);
  assert.deepEqual(web.cases, node.cases);
  assert.equal(node.observations.exhaustive, 4096);
  assert.equal(node.observations.exhaustiveNoop, 64);
  assert.equal(node.observations.seeded, 256);
  assert.equal(node.observations.named, 12);
  assert.equal(node.observations.negative, 35);
  assert.equal(node.observations.boundary, 5);
  emit('DISPOSITION', {
    status: 'PASS',
    scope: 'PH05_2_PURE_GRAPH_FIXTURE_ONLY',
    casesPerEnvironment: node.cases.length,
    orderedNameSha256: createHash('sha256')
      .update(JSON.stringify(node.cases.map((c) => c.name)))
      .digest('hex'),
    observations: node.observations,
  });
} finally {
  if (browser) await browser.close();
  if (server) await new Promise((ok) => server.close(ok));
  rmSync(scratch, { recursive: true, force: true });
}
