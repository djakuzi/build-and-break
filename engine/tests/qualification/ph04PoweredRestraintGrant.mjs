// PH04.6C powered restraint grant experiment only. No production imports or exports.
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
const scratch = realpathSync(mkdtempSync(join(tmpdir(), 'rivet-ph04-powered-restraint-')));
const emit = (label, data) =>
  console.log('PH04_POWERED_RESTRAINT_' + label + ' ' + JSON.stringify(data));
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
  function fixture(n,kind,sign){
    const name=kind+' N='+n+' sign='+sign,w=acquire(n,4);
    try{
      const {a,b,j}=create(w,kind,true,name,n,4);
      const H=kind==='revolute'?6:1,upper=kind==='revolute'?6.01:1.001,U=kind==='revolute'?.5:3;
      const dt=w.timestep,tol=kind==='revolute'?.02:.01,target=sign>0?.3:-.2;
      j.setLimits(-.2,.3);
      check(name+' limit readback',j.limitsEnabled()&&Math.abs(j.limitsMin()+.2)<=1e-6&&Math.abs(j.limitsMax()-.3)<=1e-6,[j.limitsMin(),j.limitsMax()],[-.2,.3]);
      let store=100,tick=0,active=null,lastGrant=null,totalDebit=0,totalPositive=0,totalNegative=0,totalAux=0,totalLoss=0,totalReserved=0,pairs=0,externalPairs=0,passive=0,completed=0;
      const eta=.75,device='drive',phases=[],phasespec=[
        ['approach',60,sign,.2],['hold',60,sign,.2],['off',30,0,0],
        ['reverse',60,-sign,.2],['load',30,-sign,.2],['insufficient',1,sign,.001],
      ];
      const require=(ok,label,data)=>{if(!ok)throw Error(name+' '+label+' '+JSON.stringify(data))};
      function grant(request){
        require(active===null,'overlapping grant',tick);
        const amount=Math.min(request,store),token=Object.freeze({device,tick,amount});
        active={token,next:1,reserved:0,positive:0,negative:0,aux:amount>=.001?.001:0};
        return token;
      }
      function authorize(token,d,t,i){
        if(!active||token!==active.token||d!==device||t!==tick||i!==active.next||i>n)throw Error('invalid grant scope');
      }
      function reject(fn){try{fn();return false}catch(e){return String(e).includes('invalid grant scope')}}
      function finish(token){
        authorize(token,device,tick,1); // only used for pre-effect scope control below, not settlement
      }
      function settle(token){
        require(active&&active.token===token&&active.next===n+1,'invalid settlement',tick);
        const debit=active.aux+active.positive/eta,loss=active.positive/eta-active.positive;
        require(debit<=token.amount+1e-12&&debit<=store+1e-12&&active.reserved<=eta*(token.amount-active.aux)+1e-12,'ledger overrun',{debit,active});
        store-=debit;totalDebit+=debit;totalAux+=active.aux;totalLoss+=loss;
        totalPositive+=active.positive;totalNegative+=active.negative;totalReserved+=active.reserved;
        lastGrant=token;active=null;
        return {debit,loss,unused:token.amount-debit};
      }
      for(const [label,ticks,direction,request] of phasespec){
        const phase={label,start:relativeCoordinate(a,b,kind),positive:0,negative:0,debit:0,aux:0,loss:0,unused:0,reserve:0,
          pairs:0,externalPairs:0,passive:0,peakLimit:0,settledError:0,settledRate:0,peakEnergyError:0,peakSolverGain:0,solverGain:0,solverLoss:0,externalDeltaK:0,finalRate:0};
        for(let t=0;t<ticks;t++){
          tick++;const token=grant(request);
          if(tick===1||t===0){
            check(name+' '+label+' forged and wrong scope',reject(()=>authorize({...token},device,tick,1))&&reject(()=>authorize(token,'other',tick,1))&&reject(()=>authorize(token,device,tick+1,1))&&(!lastGrant||reject(()=>authorize(lastGrant,device,tick,1))),null,'all rejected before effect');
            finish(token);
          }
          for(let index=1;index<=n;index++){
            authorize(token,device,tick,index);
            const impulse=direction*U*dt;
            if(label==='load'){
              const e0=energy([state(a),state(b)]);
              apply(a,kind,2*impulse);apply(b,kind,-2*impulse);externalPairs++;phase.externalPairs++;
              phase.externalDeltaK+=energy([state(a),state(b)])-e0;
            }
            const before=[state(a),state(b)],r0=rate(b,kind)-rate(a,kind);
            const inverse=before.reduce((s,x)=>s+1/(kind==='revolute'?x.inertia.x:x.mass),0);
            require(before.every(x=>[x.p,x.q,x.v,x.w,x.inertia,x.force,x.torque].every(finite)&&Math.abs(x.mass-2)<=.00021&&Object.values(x.inertia).every(I=>Math.abs(I-1/3)<=1e-5+1e-3/3)&&norm(x.force)===0&&norm(x.torque)===0)&&
              Number.isFinite(r0)&&Math.abs(r0)<=4&&inverse<=upper&&transverse(a,kind)<=.001&&transverse(b,kind)<=.001&&
              norm(diff(rotateAxis(a.rotation(),conj(ra)),v(1)))<=.001&&norm(diff(rotateAxis(b.rotation(),conj(rb)),v(1)))<=.001,
              'pre-effect envelope',{r0,inverse,before});
            const cap=eta*(token.amount-active.aux),B=(Math.abs(impulse)+1e-7)*(Math.abs(r0)+1e-4+upper*(Math.abs(impulse)+1e-7))+1e-5;
            if(impulse!==0&&B<=cap-active.reserved){
              active.reserved+=B;phase.reserve+=B;
              const oracle=signedWork(r0,impulse,H),m0=momentum(before),k0=energy(before);
              apply(a,kind,-impulse);apply(b,kind,impulse);pairs++;phase.pairs++;
              const after=[state(a),state(b)],m1=momentum(after),deltaK=energy(after)-k0,r1=rate(b,kind)-rate(a,kind);
              const error=Math.abs(deltaK-oracle.net);
              require(after.every((x,i)=>[x.p,x.q,x.v,x.w,x.force,x.torque].every(finite)&&same(x.p,before[i].p)&&same(x.q,before[i].q)&&norm(x.force)===0&&norm(x.torque)===0)&&
                close(r1,r0+H*impulse)&&close(rate(a,kind),(kind==='revolute'?before[0].w.x:before[0].v.x)-impulse/(kind==='revolute'?1/3:2))&&
                close(rate(b,kind),(kind==='revolute'?before[1].w.x:before[1].v.x)+impulse/(kind==='revolute'?1/3:2))&&
                norm(diff(m1.linear,m0.linear))<=1e-4&&norm(diff(m1.angular,m0.angular))<=1e-4&&error<=1e-5&&
                Math.abs(oracle.positive-oracle.refPositive)<=1e-12&&Math.abs(oracle.negative-oracle.refNegative)<=1e-12&&oracle.positive+oracle.negative<=B&&deltaK<=B,
                'instantaneous reserved effect',{r0,r1,deltaK,oracle,B,error});
              active.positive+=oracle.positive;active.negative+=oracle.negative;
              phase.positive+=oracle.positive;phase.negative+=oracle.negative;phase.peakEnergyError=Math.max(phase.peakEnergyError,error);
            }else{
              passive++;phase.passive++;
              require(label==='off'||label==='insufficient','unexpected budget denial',{B,cap,reserved:active.reserved});
            }
            active.next++;
            require(reject(()=>authorize(token,device,tick,index)),'duplicate substep not rejected',index);
            const preStep=energy([state(a),state(b)]);
            w.step();steps++;completed++;
            const end=[state(a),state(b)],gain=energy(end)-preStep,q1=relativeCoordinate(a,b,kind),r2=rate(b,kind)-rate(a,kind);
            require(end.every(x=>[x.p,x.q,x.v,x.w].every(finite))&&Number.isFinite(q1)&&Number.isFinite(r2)&&gain<=.01&&transverse(a,kind)<=.001&&transverse(b,kind)<=.001,
              'passive native step',{gain,q1,r2});
            phase.peakSolverGain=Math.max(phase.peakSolverGain,gain);phase.solverGain+=Math.max(0,gain);phase.solverLoss+=Math.max(0,-gain);
            phase.peakLimit=Math.max(phase.peakLimit,0,q1-.3,-.2-q1);
            if(t>=ticks-30){phase.settledError=Math.max(phase.settledError,Math.abs(q1-target));phase.settledRate=Math.max(phase.settledRate,Math.abs(r2))}
            phase.finalRate=r2;
          }
          const s=settle(token);phase.debit+=s.debit;phase.loss+=s.loss;phase.unused+=s.unused;phase.aux+=request>=.001?.001:0;
          require(reject(()=>authorize(token,device,tick,1)),'settled grant reused',tick);
          let duplicate=false;try{settle(token)}catch{duplicate=true}
          require(duplicate,'duplicate settlement accepted',tick);
        }
        phase.end=relativeCoordinate(a,b,kind);
        if(label==='approach')check(name+' approach reached stop',Math.abs(phase.end-target)<=tol&&Math.abs(phase.finalRate)<=.02,phase,'stop and bounded rate');
        if(label==='hold')check(name+' powered restraint',phase.settledError<=tol&&phase.settledRate<=.02&&phase.pairs===ticks*n&&phase.aux>0&&phase.debit>0,phase,'powered settled stop and nonzero debit');
        if(label==='off')check(name+' unpowered restraint',phase.settledError<=tol&&phase.settledRate<=.02&&phase.pairs===0&&phase.debit===0&&phase.passive===ticks*n,phase,'no powered effect or debit');
        if(label==='reverse')check(name+' reverse departure',sign*(phase.start-phase.end)>=.1,phase,'signed displacement >=.1');
        if(label==='load')check(name+' external backdrive',phase.negative>0&&phase.externalPairs===ticks*n&&phase.end>=-.2-tol&&phase.end<=.3+tol,phase,'negative work and bounded final coordinate');
        if(label==='insufficient')check(name+' insufficient grant',phase.pairs===0&&phase.passive===n&&Math.abs(phase.debit-.001)<=1e-12,phase,'auxiliary only and no powered mutation');
        check(name+' '+label+' ledger',Math.abs(phase.debit-phase.aux-phase.positive-phase.loss)<=1e-10&&phase.negative>=0&&phase.unused>=-1e-10&&phase.positive<=phase.reserve+1e-12,phase,'separate work signs, modeled loss and returned grant');
        phases.push(phase);
      }
      const result={name,phases,store,totalDebit,totalPositive,totalNegative,totalAux,totalLoss,totalReserved,pairs,externalPairs,passive,completed,tick};
      observations.push(result);
      check(name+' source conservation and exact counts',Math.abs(100-store-totalDebit)<=1e-9&&Math.abs(totalDebit-totalAux-totalPositive-totalLoss)<=1e-9&&
        completed===241*n&&pairs===210*n&&externalPairs===30*n&&passive===31*n&&tick===241&&active===null&&j.isValid()&&w.bodies.len()===2&&w.colliders.len()===2&&w.impulseJoints.len()===1,result,'single source ledger and exact physical operations');
    }finally{release(w)}
  }
  function rotateAxis(rotation,local){
    const x=mul(rotation,local),r=mul(mul(x,q(1,0,0,0)),conj(x));return v(r.x,r.y,r.z);
  }
  function fault(n,kind){
    const name=kind+' N='+n+' partial pair fault',w=acquire(n,4);
    try{
      const {a,b}=create(w,kind,true,name,n,4);
      let terminal=false,published=0,settled=0,first=0,second=0,localSteps=0;
      const pre=rate(a,kind);
      function operation(){
        if(terminal)throw Error('terminal');
        try{apply(a,kind,-.01);first++;throw Error('injected between sides')}
        catch(e){terminal=true;throw e}
      }
      let injected=false;try{operation()}catch(e){injected=String(e).includes('injected between sides')}
      let rejected=false;try{operation()}catch(e){rejected=String(e).includes('terminal')}
      check(name,injected&&terminal&&rejected&&first===1&&second===0&&localSteps===0&&published===0&&settled===0&&rate(a,kind)!==pre&&rate(b,kind)===0,
        {terminal,first,second,localSteps,published,settled,rateA:rate(a,kind),rateB:rate(b,kind)},'actual first-side mutation; controlled terminal orchestration, no retry');
    }finally{release(w)}
  }
  function attempt(name,fn){try{fn()}catch(e){failures.push({name,error:String(e)})}}
  try{
    await sdk.init();check('version',sdk.version()==='0.21.0',sdk.version(),'0.21.0');
    for(const n of [1,2,4])for(const kind of ['revolute','prismatic']){
      for(const sign of [1,-1])attempt(kind+n+sign,()=>fixture(n,kind,sign));
      attempt(kind+n+' fault',()=>fault(n,kind));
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
  assert.equal(node.steps, 2 * (1 + 2 + 4) * 2 * 241);
  assert.equal(web.steps, node.steps);
  assert.equal(node.worlds, 18);
  assert.equal(web.worlds, node.worlds);
  assert.equal(node.cleanup.ownedRemaining, 0);
  assert.equal(web.cleanup.ownedRemaining, 0);
  assert.deepEqual(node.cleanup.errors, []);
  assert.deepEqual(web.cleanup.errors, []);
  emit('DISPOSITION', {
    status: 'PASS',
    scope: 'PH04_6C_POWERED_RESTRAINT_GRANT_FIXTURE_ONLY',
    casesPerEnvironment: node.cases.length,
    steps: node.steps,
    worlds: node.worlds,
  });
} finally {
  if (browser) await browser.close();
  if (server) await new Promise((ok) => server.close(ok));
  rmSync(scratch, { recursive: true, force: true });
}
