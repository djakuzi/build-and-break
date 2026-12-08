// PH04.6D powered coupling and grant precision experiment only. No production imports or exports.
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
const scratch = realpathSync(mkdtempSync(join(tmpdir(), 'rivet-ph04-coupling-precision-')));
const emit = (label, data) =>
  console.log('PH04_COUPLING_PRECISION_' + label + ' ' + JSON.stringify(data));
const put = (path, data) => writeFileSync(join(scratch, path), data);
const runtime = `
import sdk from '@dimforge/rapier3d-compat';
export async function run(){
  const cases=[],observations=[],failures=[],owned=new Set(),cleanupErrors=[];
  let steps=0,worlds=0;
  const v=(x=0,y=0,z=0)=>({x,y,z}),q=(x=0,y=0,z=0,w=1)=>({x,y,z,w});
  const h=Math.SQRT1_2,ra=q(0,0,h,h),rb=q(0,h,0,h);
  const conj=a=>q(-a.x,-a.y,-a.z,a.w);
  const mul=(a,b)=>q(a.w*b.x+a.x*b.w+a.y*b.z-a.z*b.y,
    a.w*b.y-a.x*b.z+a.y*b.w+a.z*b.x,
    a.w*b.z+a.x*b.y-a.y*b.x+a.z*b.w,
    a.w*b.w-a.x*b.x-a.y*b.y-a.z*b.z);
  const finite=a=>Object.values(a).every(Number.isFinite);
  const norm=a=>Math.hypot(a.x,a.y,a.z);
  const close=(a,b)=>Math.abs(a-b)<=1e-4+1e-3*Math.abs(b);
  const effortClose=(a,b,cap)=>Math.abs(a-b)<=.002+.01*cap;
  const rotationError=r=>2*Math.acos(Math.min(1,Math.abs(r.w)/Math.hypot(r.x,r.y,r.z,r.w)));
  function check(name,condition,actual,expected){
    cases.push({name,pass:!!condition,actual,expected});
    if(!condition)throw Error(name);
  }
  function acquire(n,k){
    const w=new sdk.World(v());owned.add(w);worlds++;
    w.timestep=1/(60*n);w.numSolverIterations=k;w.maxCcdSubsteps=1;
    return w;
  }
  function release(w){
    if(!owned.delete(w))return;
    try{w.free()}catch(e){cleanupErrors.push(String(e))}
  }
  function create(w,kind,pair,name,n,k){
    function body(rotation,dynamic){
      const d=(dynamic?sdk.RigidBodyDesc.dynamic():sdk.RigidBodyDesc.fixed()).setRotation(rotation);
      if(dynamic)d.setCanSleep(false).setLinearDamping(0).setAngularDamping(0);
      const b=w.createRigidBody(d);
      if(dynamic){
        w.createCollider(sdk.ColliderDesc.cuboid(.5,.5,.5).setDensity(2).setFriction(0).setRestitution(0),b);
        b.recomputeMassPropertiesFromColliders();
      }
      return b;
    }
    const a=body(ra,pair),b=body(rb,true);
    const d=kind==='revolute'?sdk.JointData.revolute(v(),v(),v(1)):sdk.JointData.prismatic(v(),v(),v(1));
    const j=w.createImpulseJoint(d,a,b,true);
    j.setLocalFrame1(v(),conj(ra));j.setLocalFrame2(v(),conj(rb));j.setContactsEnabled(false);
    const inertia=b.principalInertia();
    check(name+' config',Math.abs(w.timestep-1/(60*n))<=1e-8&&w.numSolverIterations===k&&w.maxCcdSubsteps===1&&
      close(b.mass(),2)&&[inertia.x,inertia.y,inertia.z].every(x=>close(x,1/3))&&(!pair||close(a.mass(),2)),
      {mass:b.mass(),inertia,dt:w.timestep},'analytic cube and fixed settings');
    check(name+' identity and frames',j.isValid()&&j.body1().handle===a.handle&&j.body2().handle===b.handle&&
      j.type()===(kind==='revolute'?sdk.JointType.Revolute:sdk.JointType.Prismatic)&&
      w.impulseJoints.len()===1&&!j.contactsEnabled()&&!j.limitsEnabled()&&
      norm(j.anchor1())<=1e-6&&norm(j.anchor2())<=1e-6&&
      rotationError(mul(a.rotation(),j.frameX1()))<=1e-3&&rotationError(mul(b.rotation(),j.frameX2()))<=1e-3,
      {type:j.type(),count:w.impulseJoints.len()},'correct independent centered joint without limits');
    return {a,b,j};
  }
  function rate(b,kind){return kind==='revolute'?b.angvel().x:b.linvel().x}
  function relativeCoordinate(a,b,kind){
    if(kind==='prismatic')return b.translation().x-a.translation().x;
    const ar=mul(a.rotation(),conj(ra)),br=mul(b.rotation(),conj(rb));
    const r=mul(conj(ar),br);
    const theta=2*Math.atan2(r.x,r.w);
    return Math.atan2(Math.sin(theta),Math.cos(theta));
  }
  function transverse(b,kind){
    const l=b.linvel(),a=b.angvel();
    if(!finite(l)||!finite(a)||!finite(b.translation())||!finite(b.rotation()))throw Error('Nonfinite body state');
    return kind==='revolute'?Math.max(norm(l),Math.hypot(a.y,a.z)):Math.max(norm(a),Math.hypot(l.y,l.z));
  }
  function apply(b,kind,value){
    if(kind==='revolute')b.applyTorqueImpulse(v(value),true);
    else b.applyImpulse(v(value),true);
  }
  function state(b){return {p:b.translation(),q:b.rotation(),v:b.linvel(),w:b.angvel(),mass:b.mass(),inertia:b.principalInertia(),
    force:b.userForce(),torque:b.userTorque()}}
  const same=(a,b)=>Object.keys(a).every(k=>a[k]===b[k]);
  const sum=(a,b)=>v(a.x+b.x,a.y+b.y,a.z+b.z);
  const scale=(a,k)=>v(a.x*k,a.y*k,a.z*k);
  const diff=(a,b)=>sum(a,scale(b,-1));
  const energy=states=>states.reduce((total,x)=>total+.5*2*norm(x.v)**2+.5*(1/3)*norm(x.w)**2,0);
  const momentum=states=>({linear:scale(sum(states[0].v,states[1].v),2),angular:scale(sum(states[0].w,states[1].w),1/3)});
  function signedWork(r,j,H){
    const slope=H*j,zero=slope===0?Infinity:-r/slope,times=zero>0&&zero<1?[0,zero,1]:[0,1];
    let positive=0,negative=0;
    for(let i=1;i<times.length;i++){
      const lo=times[i-1],hi=times[i],w=j*(r*(hi-lo)+.5*slope*(hi*hi-lo*lo));
      positive+=Math.max(0,w);negative+=Math.max(0,-w);
    }
    const r1=r+slope,k0=r*r/(2*H),k1=r1*r1/(2*H);
    const minimum=zero>0&&zero<1?0:Math.min(k0,k1);
    return {positive,negative,net:j*r+.5*H*j*j,bound:Math.abs(j)*(Math.abs(r)+H*Math.abs(j)),
      refPositive:k1-minimum,refNegative:k0-minimum,crossing:times.length===3};
  }
  const scaleNJ=1e9,auxNJ=1000000,eta=.75;
  const fail=(ok,label,data)=>{if(!ok)throw Error(label+' '+JSON.stringify(data))};
  const axis=(rotation,local)=>{const a=mul(rotation,local),r=mul(mul(a,q(1,0,0,0)),conj(a));return v(r.x,r.y,r.z)};
  const bound=(r,j,H)=>(Math.abs(j)+1e-7)*(Math.abs(r)+1e-4+H*(Math.abs(j)+1e-7))+1e-5;
  const toReserve=x=>{const y=Math.ceil(x*scaleNJ);fail(Number.isSafeInteger(y)&&y>=0,'invalid reserve',y);return y};
  const capFor=g=>Math.floor(3*(g-auxNJ)/4);
  function openLedger(store,tick,requests){
    fail(requests.every(x=>Number.isSafeInteger(x)&&x>=auxNJ)&&Number.isSafeInteger(tick),'invalid grant inputs',requests);
    fail(requests.reduce((s,x)=>s+x,0)<=Math.floor(store*scaleNJ),'source oversubscription',requests);
    const entries=requests.map((amount,i)=>({token:Object.freeze({device:i,tick,amount}),next:1,reserved:0,positive:0,negative:0,closed:false}));
    function authorize(token,d,t,i){
      const e=entries[d];
      if(!e||e.closed||e.token!==token||t!==tick||token.tick!==t||i!==e.next)throw Error('invalid grant scope');
      return e;
    }
    function reserve(token,d,t,i,b){
      const e=authorize(token,d,t,i);
      if(!Number.isSafeInteger(b)||b<0)throw Error('invalid reserve');
      const admitted=b<=capFor(token.amount)-e.reserved;
      if(admitted)e.reserved+=b;
      e.next++;
      return {e,admitted};
    }
    function settle(n){
      fail(entries.every(e=>!e.closed&&e.next===n+1),'invalid settlement',tick);
      const values=entries.map(e=>{
        const used=auxNJ/scaleNJ+e.positive/eta,loss=e.positive/eta-e.positive;
        fail(e.reserved<=capFor(e.token.amount)&&e.positive<=e.reserved/scaleNJ+1e-12&&used<=e.token.amount/scaleNJ+1e-12,'grant overrun',{used,e});
        return {used,loss,positive:e.positive,negative:e.negative,reserved:e.reserved,unused:e.token.amount/scaleNJ-used};
      });
      const debit=values.reduce((s,x)=>s+x.used,0);
      fail(debit<=store+1e-12,'source overrun',debit);
      for(const e of entries)e.closed=true;
      return {values,debit,store:store-debit};
    }
    return {entries,authorize,reserve,settle};
  }
  function rejected(fn,match){try{fn();return false}catch(e){return String(e).includes(match)}}
  function createSystem(w,kind,loop,count,name,n){
    const rotations=[ra,rb,q()],bodies=rotations.slice(0,count).map(rotation=>{
      const b=w.createRigidBody(sdk.RigidBodyDesc.dynamic().setRotation(rotation).setCanSleep(false).setLinearDamping(0).setAngularDamping(0));
      w.createCollider(sdk.ColliderDesc.cuboid(.5,.5,.5).setDensity(2).setFriction(0).setRestitution(0).setCollisionGroups(0),b);
      b.recomputeMassPropertiesFromColliders();return b;
    });
    const endpoints=count===2?[[0,1]]:loop?[[0,1],[1,2],[0,2]]:[[0,1],[1,2]];
    const joints=endpoints.map(([a,b])=>{
      const d=kind==='revolute'?sdk.JointData.revolute(v(),v(),v(1)):sdk.JointData.prismatic(v(),v(),v(1));
      const j=w.createImpulseJoint(d,bodies[a],bodies[b],true);
      j.setLocalFrame1(v(),conj(rotations[a]));j.setLocalFrame2(v(),conj(rotations[b]));j.setContactsEnabled(false);
      return j;
    });
    check(name+' config and topology',Math.abs(w.timestep-1/(60*n))<=1e-8&&w.numSolverIterations===4&&w.maxCcdSubsteps===1&&w.bodies.len()===count&&w.colliders.len()===count&&w.impulseJoints.len()===endpoints.length,
      {dt:w.timestep,bodies:w.bodies.len(),colliders:w.colliders.len(),joints:w.impulseJoints.len()},'pinned settings and authored topology');
    check(name+' independent joint frames',joints.every((j,i)=>{const [a,b]=endpoints[i];return j.isValid()&&j.body1().handle===bodies[a].handle&&j.body2().handle===bodies[b].handle&&j.type()===(kind==='revolute'?sdk.JointType.Revolute:sdk.JointType.Prismatic)&&!j.contactsEnabled()&&!j.limitsEnabled()&&norm(j.anchor1())<=1e-6&&norm(j.anchor2())<=1e-6&&rotationError(mul(bodies[a].rotation(),j.frameX1()))<=1e-3&&rotationError(mul(bodies[b].rotation(),j.frameX2()))<=1e-3}),null,'centered common axis');
    return {bodies,rotations,joints,endpoints};
  }
  function coord(b,rotation,kind){
    if(kind==='prismatic')return b.translation().x;
    const r=mul(b.rotation(),conj(rotation)),theta=2*Math.atan2(r.x,r.w);
    return Math.atan2(Math.sin(theta),Math.cos(theta));
  }
  function totalMomentum(states){return {linear:scale(states.reduce((s,x)=>sum(s,x.v),v()),2),angular:scale(states.reduce((s,x)=>sum(s,x.w),v()),1/3)}}
  function snapshot(system,kind){
    const states=system.bodies.map(state),rates=system.bodies.map(b=>rate(b,kind));
    fail(states.every((x,i)=>[x.p,x.q,x.v,x.w,x.inertia,x.force,x.torque].every(finite)&&Math.abs(x.mass-2)<=.00021&&Object.values(x.inertia).every(I=>Math.abs(I-1/3)<=1e-5+1e-3/3)&&norm(x.force)===0&&norm(x.torque)===0&&Math.abs(rates[i])<=4&&transverse(system.bodies[i],kind)<=.001&&norm(diff(axis(x.q,conj(system.rotations[i])),v(1)))<=.001),'pre-state envelope',{states,rates});
    return {states,rates,coords:system.bodies.map((b,i)=>coord(b,system.rotations[i],kind)),K:energy(states),momentum:totalMomentum(states)};
  }
  function metrics(){return {pairs:0,denied:0,positive:0,negative:0,residualAbs:0,residualPositive:0,peakResidual:0,solverGain:0,solverLoss:0,peakSolverGain:0,staleDiscriminated:0,debit:0,conversion:0,aux:0,unused:0}}
  function effect(system,kind,device,impulse,ledger,tick,index,m,staleRate){
    const [a,b]=system.endpoints[device],before=snapshot(system,kind),r=before.rates[b]-before.rates[a];
    const H=kind==='revolute'?6:1,upper=kind==='revolute'?6.01:1.001,M=kind==='revolute'?1/3:2;
    const actualH=[a,b].reduce((s,i)=>s+1/(kind==='revolute'?before.states[i].inertia.x:before.states[i].mass),0);
    fail(Math.abs(r)<=4&&actualH<=upper,'relative envelope',{r,actualH});
    const B=bound(r,impulse,upper),reserveNJ=toReserve(B),token=ledger.entries[device].token;
    const {e,admitted}=ledger.reserve(token,device,tick,index,reserveNJ);
    fail(rejected(()=>ledger.reserve(token,device,tick,index,reserveNJ),'invalid grant scope'),'duplicate effect',index);
    if(!admitted){
      const after=snapshot(system,kind);
      fail(JSON.stringify(before)===JSON.stringify(after),'denied mutation',{before,after});
      m.denied++;return false;
    }
    const oracle=signedWork(r,impulse,H),expected=before.rates.slice();
    expected[a]-=impulse/M;expected[b]+=impulse/M;
    apply(system.bodies[a],kind,-impulse);apply(system.bodies[b],kind,impulse);
    const after=snapshot(system,kind),deltaK=after.K-before.K,residual=deltaK-oracle.net;
    fail(after.rates.every((x,i)=>close(x,expected[i]))&&after.states.every((x,i)=>same(x.p,before.states[i].p)&&same(x.q,before.states[i].q)&&(i===a||i===b||JSON.stringify(x)===JSON.stringify(before.states[i])))&&
      norm(diff(after.momentum.linear,before.momentum.linear))<=1e-4&&norm(diff(after.momentum.angular,before.momentum.angular))<=1e-4&&Math.abs(residual)<=1e-5&&
      Math.abs(oracle.positive-oracle.refPositive)<=1e-12&&Math.abs(oracle.negative-oracle.refNegative)<=1e-12&&oracle.positive+oracle.negative<=reserveNJ/scaleNJ&&deltaK<=reserveNJ/scaleNJ,
      'instantaneous ordered work',{r,impulse,expected,actual:after.rates,oracle,deltaK,residual,reserveNJ});
    if(staleRate!==undefined){
      const wrong=signedWork(staleRate,impulse,H);
      if(Math.abs(wrong.net-oracle.net)>1e-7&&Math.abs(deltaK-wrong.net)>Math.abs(residual)+1e-7)m.staleDiscriminated++;
    }
    e.positive+=oracle.positive;e.negative+=oracle.negative;m.pairs++;m.positive+=oracle.positive;m.negative+=oracle.negative;
    m.residualAbs+=Math.abs(residual);m.residualPositive+=Math.max(0,residual);m.peakResidual=Math.max(m.peakResidual,Math.abs(residual));
    return true;
  }
  function step(w,system,kind,m){
    const pre=snapshot(system,kind);w.step();steps++;
    const post=snapshot(system,kind),gain=post.K-pre.K;
    fail(gain<=.01&&post.coords.every((c,i)=>Math.abs(c)<=2&&close(kind==='revolute'?Math.atan2(Math.sin(c-pre.coords[i]),Math.cos(c-pre.coords[i])):c-pre.coords[i],pre.rates[i]*w.timestep))&&post.rates.every((r,i)=>close(r,pre.rates[i])),'passive step',{pre:pre.rates,post:post.rates,coords:post.coords,gain});
    m.solverGain+=Math.max(0,gain);m.solverLoss+=Math.max(0,-gain);m.peakSolverGain=Math.max(m.peakSolverGain,gain);
  }
  function finish(ledger,n,m){
    const s=ledger.settle(n);
    fail(rejected(()=>ledger.settle(n),'invalid settlement'),'duplicate settlement',n);
    for(const e of ledger.entries)fail(rejected(()=>ledger.authorize(e.token,e.token.device,e.token.tick,n+1),'invalid grant scope'),'settled grant reused',e.token);
    m.debit+=s.debit;
    for(const v of s.values){m.aux+=auxNJ/scaleNJ;m.conversion+=v.loss;m.unused+=v.unused}
    return s.store;
  }
  function controls(ledger,tick,name){
    const t=ledger.entries[0].token;
    check(name+' grant scope controls',rejected(()=>ledger.authorize({...t},0,tick,1),'invalid grant scope')&&rejected(()=>ledger.authorize(t,1,tick,1),'invalid grant scope')&&rejected(()=>ledger.authorize(t,0,tick+1,1),'invalid grant scope')&&rejected(()=>ledger.authorize(t,0,tick,2),'invalid grant scope')&&rejected(()=>openLedger(.001,tick,[200000000]),'source oversubscription'),null,'no scope or source overcommit');
  }
  function coupling(n,kind,loop,reverse){
    const name=kind+' N='+n+' '+(loop?'loop':'chain')+' '+(reverse?'BC-AB':'AB-BC'),w=acquire(n,4);
    try{
      const system=createSystem(w,kind,loop,3,name,n),m=metrics(),U=kind==='revolute'?.5:3,order=reverse?[1,0]:[0,1];
      let store=100;
      for(let tick=1;tick<=60;tick++){
        const ledger=openLedger(store,tick,[200000000,200000000]);if(tick===1)controls(ledger,tick,name);
        for(let i=1;i<=n;i++){
          const base=snapshot(system,kind).rates,sign=tick<=30?1:-1;
          for(let index=0;index<2;index++){
            const device=order[index],[a,b]=system.endpoints[device],j=(device===0?sign:-sign)*U*w.timestep;
            fail(effect(system,kind,device,j,ledger,tick,i,m,index===1?base[b]-base[a]:undefined),'unexpected denial',{device,tick,i});
          }
          step(w,system,kind,m);
        }
        store=finish(ledger,n,m);
      }
      check(name+' budget and ordered coupling',m.pairs===120*n&&m.denied===0&&m.staleDiscriminated>0&&Math.abs(100-store-m.debit)<=1e-9&&Math.abs(m.debit-m.aux-m.positive-m.conversion)<=1e-9&&m.residualAbs<=.001&&m.solverGain<=.001&&system.joints.every(j=>j.isValid()),{store,...m},'exact counts, fresh state, explicit residual and bounded solver gain');
      observations.push({name,kind,n,loop,reverse,store,...m,final:snapshot(system,kind).rates});
    }finally{release(w)}
  }
  function boundary(n,kind,offset){
    const name=kind+' N='+n+' boundary '+offset,w=acquire(n,4);
    try{
      const system=createSystem(w,kind,false,2,name,n),m=metrics(),U=kind==='revolute'?.5:3,j=U*w.timestep,upper=kind==='revolute'?6.01:1.001;
      const first=toReserve(bound(0,j,upper)),cap=first+offset,g=auxNJ+Math.ceil(4*cap/3),ledger=openLedger(100,1,[g]);
      check(name+' integer cap',capFor(g)===cap,{first,cap,g},'exact integer budget');
      controls(ledger,1,name);
      for(let i=1;i<=n;i++){
        const allowed=effect(system,kind,0,j,ledger,1,i,m);
        fail(allowed===(i===1&&offset>=0),'boundary admission',{i,offset,allowed});
        step(w,system,kind,m);
      }
      const store=finish(ledger,n,m);
      check(name+' exact admission and settlement',m.pairs===(offset>=0?1:0)&&m.denied===n-m.pairs&&Math.abs(100-store-m.debit)<=1e-9&&m.residualAbs<=.001&&m.solverGain<=.001&&m.unused>=-1e-12,{store,first,cap,...m},'exact boundary, passive on denial');
      observations.push({name,kind,n,offset,first,cap,store,...m});
    }finally{release(w)}
  }
  function attempt(name,fn){try{fn()}catch(e){failures.push({name,error:String(e)})}}
  try{
    await sdk.init();check('version',sdk.version()==='0.21.0',sdk.version(),'0.21.0');
    for(const n of [1,2,4])for(const kind of ['revolute','prismatic']){
      for(const loop of [false,true])for(const reverse of [false,true])attempt(kind+n+loop+reverse,()=>coupling(n,kind,loop,reverse));
      for(const offset of [-1,0,1])attempt(kind+n+' boundary '+offset,()=>boundary(n,kind,offset));
    }
  }catch(e){failures.push({name:'setup',error:String(e)})}
  finally{for(const w of owned)release(w)}
  return {status:failures.length||cleanupErrors.length||owned.size?'FAIL':'PASS',cases,observations,failures,steps,worlds,cleanup:{ownedRemaining:owned.size,errors:cleanupErrors}};
}
`;
let browser;
let server;
try {
  const declaration = readFileSync(
    join(root, 'node_modules/@dimforge/rapier3d-compat/dist/dynamics/rigid_body.d.ts'),
    'utf8',
  );
  for (const name of ['applyImpulse', 'applyTorqueImpulse', 'principalInertia', 'mass'])
    assert.ok(declaration.includes(name + '('), name + ' missing installed declaration');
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
  assert.deepEqual(errors, []);
  assert.deepEqual(external, []);
  assert.deepEqual(
    web.cases.map((c) => c.name),
    node.cases.map((c) => c.name),
  );
  assert.equal(node.steps, 3402);
  assert.equal(web.steps, node.steps);
  assert.equal(node.worlds, 42);
  assert.equal(web.worlds, node.worlds);
  assert.equal(node.cleanup.ownedRemaining, 0);
  assert.equal(web.cleanup.ownedRemaining, 0);
  assert.deepEqual(node.cleanup.errors, []);
  assert.deepEqual(web.cleanup.errors, []);
  emit('DISPOSITION', {
    status: 'PASS',
    scope: 'PH04_6D_POWERED_COUPLING_PRECISION_FIXTURE_ONLY',
    casesPerEnvironment: node.cases.length,
    steps: node.steps,
    worlds: node.worlds,
  });
} finally {
  if (browser) await browser.close();
  if (server) await new Promise((ok) => server.close(ok));
  rmSync(scratch, { recursive: true, force: true });
}
