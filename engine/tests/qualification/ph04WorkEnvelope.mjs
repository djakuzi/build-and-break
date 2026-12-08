// PH04.4A bounded mechanical work experiment only. No production imports or exports.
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
const scratch = realpathSync(mkdtempSync(join(tmpdir(), 'rivet-ph04-work-envelope-')));
const emit = (label, data) =>
  console.log('PH04_WORK_ENVELOPE_' + label + ' ' + JSON.stringify(data));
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
  function acquire(n){
    const w=new sdk.World(v());owned.add(w);worlds++;
    w.timestep=1/(60*n);w.numSolverIterations=4;w.maxCcdSubsteps=1;
    return w;
  }
  function release(w){
    if(!owned.delete(w))return;
    try{w.free()}catch(e){cleanupErrors.push(String(e))}
  }
  function create(w,kind,pair,name,n){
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
    check(name+' config',Math.abs(w.timestep-1/(60*n))<=1e-8&&w.numSolverIterations===4&&w.maxCcdSubsteps===1&&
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
    if(kind==='revolute')b.addTorque(v(value),true);
    else b.addForce(v(value),true);
  }
  function admit(policy){
    if(!policy.isolated||policy.contacts||policy.extraConstraint||!Number.isFinite(policy.disturbanceBound)||policy.disturbanceBound<0)
      throw Error('Unsupported envelope');
  }
  function ledger(n,E,enabled){
    const token=Object.freeze({}),aux=enabled&&E>=.001?.001:0,eta=.75;
    const cap=enabled?eta*(E-aux):0;
    let remaining=cap,ordinal=0,settled=false,reserved=0;
    return {
      token,cap,aux,eta,
      reserve(key,index,U,D,sign){
        if(key!==token||settled||index!==ordinal+1||index>n||!Number.isFinite(D)||D<=0||!Number.isFinite(U)||U<0||![1,-1].includes(sign))
          throw Error('Grant admission rejected');
        // Round the proposed effort down BEFORE native effects, never clip settled work.
        const available=Math.min(remaining,cap-reserved);
        if(!Number.isFinite(available)||available<0)throw Error('Invalid grant balance');
        let magnitude=Math.min(U,available/D);
        let cost=magnitude*D;
        if(cost>available||reserved+cost>cap){
          magnitude*=1-Number.EPSILON;
          cost=magnitude*D;
        }
        const nextRemaining=remaining-cost,nextReserved=reserved+cost;
        if(!Number.isFinite(magnitude)||magnitude<0||magnitude>U||
          !Number.isFinite(cost)||cost<0||cost>available||
          nextRemaining<0||nextReserved>cap)throw Error('Grant overflow');
        remaining=nextRemaining;reserved=nextReserved;ordinal++;
        return {u:sign*magnitude,cost};
      },
      state(){return {remaining,ordinal,reserved,settled}},
      settle(key){
        if(key!==token||settled||ordinal!==n)throw Error('Settlement rejected');
        const debit=aux+reserved/eta;
        if(!Number.isFinite(debit)||debit<0||debit>E)throw Error('Electrical budget exceeded');
        settled=true;
        return {debit,unused:E-debit,reserved,remaining,aux,cap};
      }
    };
  }
  function rejects(name,fn,book){
    const before=book?JSON.stringify(book.state()):null;
    let rejected=false;try{fn()}catch{rejected=true}
    check(name,rejected&&(!book||JSON.stringify(book.state())===before),rejected,true);
  }
  function idealIntegral(r,a,dt,u){
    const crossing=a===0?Infinity:-r/a;
    const times=crossing>0&&crossing<dt?[0,crossing,dt]:[0,dt];
    let positive=0,negative=0,variation=0;
    for(let i=1;i<times.length;i++){
      const lo=times[i-1],hi=times[i];
      const dq=r*(hi-lo)+.5*a*(hi*hi-lo*lo),work=u*dq;
      variation+=Math.abs(dq);
      positive+=Math.max(0,work);negative+=Math.max(0,-work);
    }
    return {positive,negative,variation,reversed:times.length===3};
  }
  function fixture(n,kind,mode){
    const name=kind+' N='+n+' '+mode,w=acquire(n);
    try{
      const {a,b}=create(w,kind,true,name,n);
      const U=kind==='revolute'?.5:3,K=kind==='revolute'?1/6:1,dt=w.timestep;
      const enabled=mode!=='power-loss',E=mode==='zero-grant'?0:.006,sign=mode==='negative'?-1:1;
      const initial=mode==='stall-proxy'?0:mode==='reversal'?-.001:mode==='backdrive'||mode==='negative'?-.4:.4;
      const setter=(body,r)=>kind==='revolute'?body.setAngvel(v(r),true):body.setLinvel(v(r),true);
      setter(a,-initial/2);setter(b,initial/2);
      admit({isolated:true,contacts:false,extraConstraint:false,disturbanceBound:2*U});
      const book=ledger(n,E,enabled),key=book.token;
      let pos=0,neg=0,idealPos=0,idealNeg=0,variation=0,idealVariation=0,peakTransverse=0,peakRateError=0,peakDisplacementError=0;
      let pairCount=0,resetCount=0,reversals=0,expectedRate=initial,expectedQ=0,observedQ=0;
      const samples=[];
      rejects(name+' foreign grant',()=>book.reserve({},1,U,dt,sign),book);
      rejects(name+' wrong ordinal',()=>book.reserve(key,2,U,dt,sign),book);
      rejects(name+' premature settlement',()=>book.settle(key),book);
      for(let index=1;index<=n;index++){
        const r0=rate(b,kind)-rate(a,kind),q0=relativeCoordinate(a,b,kind);
        const Dmax=(Math.abs(r0)+3*U*dt/K+.002)*dt;
        const {u,cost}=book.reserve(key,index,enabled?U:0,Dmax,sign);
        rejects(name+' duplicate reservation '+index,()=>book.reserve(key,index,U,Dmax,sign),book);
        const disturbance=mode==='assisting'||mode==='reversal'||mode==='power-loss'||mode==='zero-grant'?2*U:
          mode==='backdrive'?-2*U:mode==='stall-proxy'?-u:0;
        check(name+' bounded inputs '+index,sign*u>=0&&cost>=0&&book.state().remaining>=0&&book.state().reserved<=book.cap&&Math.abs(u)<=U&&Math.abs(disturbance)<=2*U&&(!enabled||E!==0||u===0)&&
          (enabled||u===0),{u,disturbance},'admitted bounded effort');
        const total=u+disturbance;
        if(kind==='revolute'){a.resetTorques(false);b.resetTorques(false)}
        else{a.resetForces(false);b.resetForces(false)}
        resetCount++;
        apply(a,kind,-total);apply(b,kind,total);pairCount++;
        const read=x=>kind==='revolute'?x.userTorque():x.userForce();
        check(name+' aggregate pair readback '+index,Math.abs(read(a).x+total)<=1e-6&&Math.abs(read(b).x-total)<=1e-6&&
          Math.hypot(read(a).y,read(a).z,read(b).y,read(b).z)<=1e-6,[read(a),read(b)],[-total,total]);
        const acceleration=total/K;
        // Independent PH04 calibration: k=4 equal increments in this isolated fixture.
        const coefficient=(4+1)/(2*4);
        const expectedDisplacement=r0*dt+acceleration*dt*dt*coefficient;
        const ideal=idealIntegral(r0,acceleration,dt,u);
        expectedQ+=expectedRate*dt+acceleration*dt*dt*coefficient;
        expectedRate+=acceleration*dt;
        w.step();steps++;
        const r1=rate(b,kind)-rate(a,kind),q1=relativeCoordinate(a,b,kind);
        const raw=q1-q0,dq=kind==='revolute'?Math.atan2(Math.sin(raw),Math.cos(raw)):raw;
        const endpointWork=u*dq;
        observedQ+=dq;variation+=Math.abs(dq);idealVariation+=ideal.variation;
        pos+=Math.max(0,endpointWork);neg+=Math.max(0,-endpointWork);
        idealPos+=ideal.positive;idealNeg+=ideal.negative;
        if(ideal.reversed)reversals++;
        peakTransverse=Math.max(peakTransverse,transverse(a,kind),transverse(b,kind));
        peakRateError=Math.max(peakRateError,Math.abs(r1-(r0+acceleration*dt)));
        peakDisplacementError=Math.max(peakDisplacementError,Math.abs(dq-expectedDisplacement));
        const sample={index,r0,r1,dq,expectedDisplacement,coefficient,Dmax,u,disturbance,cost,endpointWork,ideal,remaining:book.state().remaining};
        samples.push(sample);
        check(name+' analytic discrete step '+index,Number.isFinite(dq)&&close(r1,r0+acceleration*dt)&&
          close(dq,expectedDisplacement)&&peakRateError<=.002&&peakTransverse<=.001,sample,'analytic rate/displacement and transverse envelope');
        check(name+' work envelope '+index,Math.abs(dq)<=Dmax&&ideal.variation<=Dmax&&
          Math.abs(endpointWork)<=cost+1e-12&&ideal.positive+ideal.negative<=cost+1e-12,sample,'bounded reservation');
      }
      const settlement=book.settle(key);
      rejects(name+' stale settled grant',()=>book.reserve(key,1,U,dt,sign),book);
      rejects(name+' double settlement',()=>book.settle(key),book);
      const finalRate=rate(b,kind)-rate(a,kind);
      const observation={name,mode,initial,finalRate,expectedRate,observedQ,expectedQ,peakTransverse,peakRateError,peakDisplacementError,
        pos,neg,idealPos,idealNeg,variation,idealVariation,reversals,settlement,pairCount,resetCount,samples};
      observations.push(observation);
      check(name+' exact ledger and counts',pairCount===n&&resetCount===n&&book.state().ordinal===n&&
        book.state().settled&&settlement.remaining>=0&&settlement.reserved>=0&&settlement.unused>=0&&settlement.debit<=E&&settlement.reserved<=settlement.cap&&
        pos+neg<=settlement.reserved+1e-12&&idealPos+idealNeg<=settlement.reserved+1e-12,observation,'one scoped grant and settlement');
      check(name+' accumulated analytic motion',close(finalRate,expectedRate)&&close(observedQ,expectedQ),{finalRate,expectedRate,observedQ,expectedQ},'independent discrete integral');
      if(mode==='power-loss'||mode==='zero-grant')check(name+' no powered debit',settlement.debit===0&&pos===0&&neg===0&&idealPos===0&&idealNeg===0,observation,'zero');
      if(mode==='stall-proxy')check(name+' balanced load auxiliary reserved',Math.abs(finalRate)<=1e-4&&Math.abs(observedQ)<=1e-4&&settlement.aux===.001,observation,'near zero motion with auxiliary reservation');
      if(mode==='backdrive')check(name+' negative work separate',neg>0&&idealNeg>0&&pos===0&&idealPos===0,observation,'negative work, no generation credit');
      if(mode==='reversal')check(name+' continuous reversal oracle',reversals>0&&idealPos>0&&idealNeg>0,observation,'both ideal work signs');
      if(mode==='motoring'||mode==='negative'||mode==='assisting')check(name+' positive work',pos>0&&idealPos>0,observation,'positive work');
    }finally{release(w)}
  }
  function attempt(name,fn){try{fn()}catch(e){failures.push({name,error:String(e)})}}
  try{
    await sdk.init();
    check('version',sdk.version()==='0.21.0',sdk.version(),'0.21.0');
    // Reproduce the exact Float64 quotient/product edge before any World acquisition.
    for(const sign of [1,-1]){
      const book=ledger(4,.006,true),key=book.token;
      const distances=[.0018312501284914729,.001899865012313955,.002004031585072257,.002108198157830559];
      for(let i=0;i<distances.length;i++){
        const before=book.state(),sample=book.reserve(key,i+1,3,distances[i],sign),after=book.state();
        check('rounding edge sign '+sign+' substep '+(i+1),
          sign*sample.u>=0&&sample.cost>=0&&sample.cost<=before.remaining&&after.remaining>=0&&
          after.reserved>=before.reserved&&after.reserved<=book.cap,
          {before,sample,after},'strict nonnegative budget and requested effort sign');
      }
      const result=book.settle(key);
      check('rounding edge settlement '+sign,result.debit<=.006&&result.unused>=0&&result.reserved<=result.cap,
        result,'strict electrical budget');
    }
    for(const policy of [
      {isolated:true,contacts:true,extraConstraint:false,disturbanceBound:1},
      {isolated:true,contacts:false,extraConstraint:true,disturbanceBound:1},
      {isolated:true,contacts:false,extraConstraint:false,disturbanceBound:Infinity},
      {isolated:false,contacts:false,extraConstraint:false,disturbanceBound:1}
    ])rejects('unsupported envelope '+JSON.stringify(policy),()=>admit(policy));
    for(const n of [1,2,4])for(const kind of ['revolute','prismatic'])
      for(const mode of ['motoring','assisting','backdrive','reversal','stall-proxy','power-loss','zero-grant','negative'])
        attempt(kind+n+mode,()=>fixture(n,kind,mode));
  }catch(e){failures.push({name:'setup',error:String(e)})}
  finally{for(const w of owned)release(w)}
  return {status:failures.length||cleanupErrors.length||owned.size?'FAIL':'PASS',cases,observations,failures,steps,worlds,cleanup:{ownedRemaining:owned.size,errors:cleanupErrors}};
}
`;
let browser;
let server;
try {
  const declaration = readFileSync(
    join(root, 'node_modules/@dimforge/rapier3d-compat/dist/dynamics/impulse_joint.d.ts'),
    'utf8',
  );
  for (const name of ['setLocalFrame1', 'setLocalFrame2', 'setContactsEnabled'])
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
  assert.equal(node.steps, 2 * (1 + 2 + 4) * 8);
  assert.equal(web.steps, node.steps);
  assert.equal(node.worlds, 48);
  assert.equal(web.worlds, node.worlds);
  assert.equal(node.cleanup.ownedRemaining, 0);
  assert.equal(web.cleanup.ownedRemaining, 0);
  assert.deepEqual(node.cleanup.errors, []);
  assert.deepEqual(web.cleanup.errors, []);
  emit('DISPOSITION', {
    status: 'PASS',
    scope: 'PH04_4A_ISOLATED_WORK_GRANT_FIXTURE_ONLY',
    casesPerEnvironment: node.cases.length,
    steps: node.steps,
    worlds: node.worlds,
  });
} finally {
  if (browser) await browser.close();
  if (server) await new Promise((ok) => server.close(ok));
  rmSync(scratch, { recursive: true, force: true });
}
