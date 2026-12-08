// PH04.6G exact conditional energy reservation experiment only. No production imports or exports.
import assert from 'node:assert/strict';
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
const scratch = realpathSync(mkdtempSync(join(tmpdir(), 'rivet-ph04-exact-energy-')));
const emit = (label, data) =>
  console.log('PH04_EXACT_ENERGY_' + label + ' ' + JSON.stringify(data));
const put = (path, data) => writeFileSync(join(scratch, path), data);
const runtime = `
export async function run(){
 const cases=[],failures=[],observations={grid:0,generated:0,edges:0,naiveUnder:0,naiveOver:0,maxNaiveShortfall:0,ledgers:0};
 const D=1n<<1074n,S=1000000000n,MAX=(1n<<53n)-1n,AUX=1000000n;
 const bits=new DataView(new ArrayBuffer(8));
 const ceil=(n,d)=>(n+d-1n)/d;
 const int=x=>typeof x==='bigint'&&x>=0n&&x<=MAX;
 const require=(ok,label)=>{if(!ok)throw Error(label)};
 function check(name,ok){cases.push({name,pass:!!ok});if(!ok)failures.push(name)}
 function rejected(f){try{f();return false}catch{return true}}
 function decode(x,max){
  require(typeof x==='number'&&Number.isFinite(x)&&x>=0&&x<=max,'invalid bound');
  bits.setFloat64(0,x,false);
  const u=bits.getBigUint64(0,false),e=(u>>52n)&2047n,f=u&((1n<<52n)-1n);
  return e===0n?f:((1n<<52n)+f)<<(e-1n);
 }
 function reserve(J,R,H){
  const j=decode(J,1),r=decode(R,8),h=decode(H,16);
  const result=ceil(S*(j*r*D+h*j*j),D**3n);
  require(int(result),'reserve range');return result;
 }
 // Independent arithmetic reference: exact doubling of the original floating value.
 function fraction(x){
  let d=1n;
  while(!Number.isInteger(x)){x*=2;d*=2n}
  return [BigInt(x),d];
 }
 function oracle(J,R,H){
  const [j,jd]=fraction(J),[r,rd]=fraction(R),[h,hd]=fraction(H);
  return [S*(j*r*jd*hd+h*j*j*rd),jd*jd*rd*hd];
 }
 function minimal(q,n,d){return q*d>=n&&(q===0n?n===0n:(q-1n)*d<n)}
 function assess(name,J,R,H,n,d){
  const q=reserve(J,R,H);check(name+' minimal upper integer',minimal(q,n,d));
  const naive=Math.ceil(1e9*J*(R+H*J)),delta=Number(q)-naive;
  if(delta>0){observations.naiveUnder++;observations.maxNaiveShortfall=Math.max(observations.maxNaiveShortfall,delta)}
  if(delta<0)observations.naiveOver++;
  check(name+' monotone',reserve(Math.min(1,J*2),R,H)>=q&&reserve(J,Math.min(8,R*2),H)>=q&&reserve(J,R,Math.min(16,H*2))>=q);
 }
 function cap(g){require(int(g)&&g>=AUX,'invalid grant');return 3n*(g-AUX)/4n}
 function ledger(source,tick,requests){
  require(int(source)&&Number.isSafeInteger(tick)&&tick>=0&&requests.length>0&&requests.length<=3,'invalid ledger');
  require(requests.every(g=>int(g)&&g>=AUX)&&requests.reduce((s,g)=>s+g,0n)<=source,'source overcommit');
  const es=requests.map((grant,device)=>({token:Object.freeze({grant,device,tick}),next:1,reserved:0n}));
  let closed=false;
  function take(token,device,t,index,q){
   const e=es[device];
   require(!closed&&e&&e.token===token&&t===tick&&index===e.next&&int(q),'invalid scope or reserve');
   const ok=q<=cap(e.token.grant)-e.reserved;
   if(ok)e.reserved+=q;
   e.next++;return ok;
  }
  function settle(n,works,negative){
   require(!closed&&Number.isSafeInteger(n)&&n>=1&&works.length===es.length&&negative.length===es.length,'invalid settlement');
   require(es.every((e,i)=>e.next===n+1&&int(works[i])&&works[i]<=e.reserved&&int(negative[i])),'unsupported work');
   const rows=es.map((e,i)=>{
    const work=works[i],variable=ceil(4n*work,3n),debit=AUX+variable;
    require(debit<=e.token.grant,'over grant');
    return {work,negative:negative[i],debit,unused:e.token.grant-debit,conversionThirds:work,roundingThirds:3n*variable-4n*work};
   });
   const debit=rows.reduce((s,r)=>s+r.debit,0n);require(debit<=source,'over source');
   closed=true;return {rows,debit,remaining:source-debit};
  }
  const tokens=es.map(e=>e.token),snapshot=()=>[closed,...es.flatMap(e=>[e.next,e.reserved.toString()])].join(':');
  return {tokens,take,settle,snapshot};
 }
 try{
  for(const a of [0,1,7,8192,524288,1048576])for(const b of [0,1,1024,4096,8192])for(const c of [0,1,1024,6144,16384]){
   const j=BigInt(a),r=BigInt(b),h=BigInt(c);
   assess('grid '+a+'/'+b+'/'+c,a/2**20,b/2**10,c/2**10,S*(j*r*(1n<<20n)+h*j*j),1n<<50n);observations.grid++;
  }
  const edges=[[0,0,0],[-0,8,16],[Number.MIN_VALUE,1,1],[Number.MIN_VALUE,0,Number.MIN_VALUE],[2**-1022,8,16],[1-2**-53,1,1],[1,8,16],[.1,.2,.3],[.008333333333333333,.4,6.01],[.05,4,1.001],[1,1e-9,0],[.5,2e-9,0],[.25,4e-9,0],[.1,1e-8,0],[1,0,1e-9]];
  for(let i=0;i<edges.length;i++){const [j,r,h]=edges[i];assess('edge '+i,j,r,h,...oracle(j,r,h));observations.edges++}
  let seed=0x6a09e667;
  function rng(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed}
  for(let i=0;i<256;i++){
   const j=rng()/4294967295,r=8*rng()/4294967295,h=16*rng()/4294967295;
   assess('generated '+i,j,r,h,...oracle(j,r,h));observations.generated++;
  }
  for(const [i,max] of [[0,1],[1,8],[2,16]])for(const [k,value] of [NaN,Infinity,-1,max+.001,'1'].entries()){
   const p=[.1,.2,.3];p[i]=value;check('invalid '+i+'/'+k,rejected(()=>reserve(...p)));
  }
  for(const g of [AUX,AUX+1n,AUX+2n,AUX+3n,AUX+4n,MAX]){
   const q=cap(g);
   check('cap '+g,4n*q<=3n*(g-AUX)&&4n*(q+1n)>3n*(g-AUX));
  }
  for(const n of [1,2,4])for(const offset of [-1n,0n,1n]){
   const label='ledger '+n+'/'+offset,q=12345n,mechanical=q+offset,g=AUX+ceil(4n*mechanical,3n);
   const grants=[g,g,g],source=3n*g,l=ledger(source,7,grants);
   const t=l.tokens[0],before=l.snapshot();
   check(label+' invalid scopes',Object.isFrozen(t)&&rejected(()=>l.take({...t},0,7,1,q))&&rejected(()=>l.take(t,1,7,1,q))&&rejected(()=>l.take(t,0,8,1,q))&&rejected(()=>l.take(t,0,7,2,q))&&rejected(()=>l.take(t,0,7,1,-1n))&&l.snapshot()===before);
   check(label+' oversubscription',rejected(()=>ledger(source-1n,7,grants)));
   for(let d=0;d<3;d++)for(let i=1;i<=n;i++){
    const expected=offset>=0n&&i===1;
    check(label+' reserve '+d+'/'+i,l.take(l.tokens[d],d,7,i,q)===expected);
    const snap=l.snapshot();check(label+' duplicate '+d+'/'+i,rejected(()=>l.take(l.tokens[d],d,7,i,q))&&snap===l.snapshot());
   }
   const snap=l.snapshot(),work=offset<0n?0n:q-1n;
   check(label+' over settlement',rejected(()=>l.settle(n,[q+2n,0n,0n],[0n,0n,0n]))&&snap===l.snapshot());
   const result=l.settle(n,[work,work,work],[100n,0n,MAX]);
   check(label+' exact settlement',result.remaining+result.debit===source&&result.rows.every((r,i)=>r.work===work&&r.debit+r.unused===grants[i]&&r.debit<=grants[i]&&3n*(r.debit-AUX)===3n*r.work+r.conversionThirds+r.roundingThirds&&r.roundingThirds>=0n&&r.roundingThirds<3n));
   check(label+' no negative credit',result.rows.every(r=>r.debit===result.rows[0].debit));
   check(label+' closed scope',rejected(()=>l.settle(n,[0n,0n,0n],[0n,0n,0n]))&&rejected(()=>l.take(t,0,7,n+1,0n)));observations.ledgers++;
  }
  for(const [i,g] of [0,NaN,-1n,MAX+1n,AUX-1n].entries())check('invalid grant '+i,rejected(()=>cap(g)));
  const maxLedger=ledger(MAX,9,[MAX]),q=cap(MAX);
  check('maximum reservation',maxLedger.take(maxLedger.tokens[0],0,9,1,q));
  const full=maxLedger.settle(1,[q],[0n]);
  check('maximum exact conservation',full.debit<=MAX&&full.remaining+full.debit===MAX&&full.rows[0].unused===full.remaining);
  const zero=ledger(AUX,10,[AUX]);
  check('zero mechanical budget',!zero.take(zero.tokens[0],0,10,1,1n));
  check('auxiliary only',zero.settle(1,[0n],[MAX]).remaining===0n);
 }catch(e){failures.push(String(e))}
 return {status:failures.length?'FAIL':'PASS',cases,failures,observations};
}


`;
let browser;
let server;
try {
  symlinkSync(join(root, 'node_modules'), join(scratch, 'node_modules'), 'dir');
  put('runtime.mjs', runtime);
  const node = await import(pathToFileURL(join(scratch, 'runtime.mjs'))).then((m) => m.run());
  emit('NODE', node);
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
  emit('BROWSER', { browser: browser.version(), result: web, errors, external });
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
  assert.equal(node.observations.grid, 150);
  assert.equal(node.observations.generated, 256);
  assert.equal(node.observations.edges, 15);
  assert.equal(node.observations.ledgers, 9);
  emit('DISPOSITION', {
    status: 'PASS',
    scope: 'PH04_6G_CONDITIONAL_EXACT_ARITHMETIC_ONLY',
    casesPerEnvironment: node.cases.length,
    observations: node.observations,
  });
} finally {
  if (browser) await browser.close();
  if (server) await new Promise((ok) => server.close(ok));
  rmSync(scratch, { recursive: true, force: true });
}
