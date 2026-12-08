// PH04.4B native restraint and stall experiment only. No production imports or exports.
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
const scratch = realpathSync(mkdtempSync(join(tmpdir(), 'rivet-ph04-restraint-stall-')));
const emit = (label, data) =>
  console.log('PH04_RESTRAINT_STALL_' + label + ' ' + JSON.stringify(data));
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
  function admitPowered(policy){
    if(!policy.isolated||policy.limits||policy.contacts||policy.extraConstraint||policy.offsetLever||policy.externalImpulse)
      throw Error('Unsupported powered envelope');
  }
  function fixture(n,kind,sign){
    const name=kind+' N='+n+' sign='+sign,w=acquire(n);
    try{
      const {a,b,j}=create(w,kind,true,name,n);
      const U=kind==='revolute'?.5:3, target=sign>0?.3:-.2, tolerance=kind==='revolute'?.02:.01;
      j.setLimits(-.2,.3);
      check(name+' native limits',j.limitsEnabled()&&Math.abs(j.limitsMin()+.2)<=1e-6&&Math.abs(j.limitsMax()-.3)<=1e-6,
        [j.limitsMin(),j.limitsMax()],[-.2,.3]);
      const phaseSpecs=[
        {label:'approach',ticks:60,effort:sign*U},
        {label:'hold',ticks:60,effort:sign*U},
        {label:'unpowered',ticks:30,effort:0},
        {label:'release',ticks:60,effort:-sign*U}
      ];
      const phases=[];
      let pairCount=0,resetCount=0,totalSteps=0,auxOnly=0,positive=0,negative=0;
      const read=x=>kind==='revolute'?x.userTorque():x.userForce();
      const rr=()=>rate(b,kind)-rate(a,kind);
      const coord=()=>relativeCoordinate(a,b,kind);
      for(const p of phaseSpecs){
        const start=coord();
        let peakRate=0,peakCoordinate=0,peakTransverse=0,maxDelta=0,variation=0,pos=0,neg=0;
        let settledError=0,settledRate=0,aux=0,readbackError=0;
        for(let tick=1;tick<=p.ticks;tick++){
          // Policy-only auxiliary reservation. This is NOT a powered grant.
          if(p.effort!==0)aux+=.001;
          for(let index=0;index<n;index++){
            const q0=coord();
            if(kind==='revolute'){a.resetTorques(false);b.resetTorques(false)}
            else{a.resetForces(false);b.resetForces(false)}
            resetCount++;
            apply(a,kind,-p.effort);apply(b,kind,p.effort);pairCount++;
            const left=read(a),right=read(b);
            readbackError=Math.max(readbackError,Math.abs(left.x+p.effort),Math.abs(right.x-p.effort),Math.hypot(left.y,left.z,right.y,right.z));
            if(!finite(left)||!finite(right)||readbackError>1e-6)throw Error(name+' effect readback');
            w.step();steps++;totalSteps++;
            const q1=coord(),r1=rr(),raw=q1-q0,dq=kind==='revolute'?Math.atan2(Math.sin(raw),Math.cos(raw)):raw;
            if(![q1,r1,dq].every(Number.isFinite))throw Error(name+' nonfinite native state');
            peakRate=Math.max(peakRate,Math.abs(r1));
            peakCoordinate=Math.max(peakCoordinate,Math.abs(q1));
            peakTransverse=Math.max(peakTransverse,transverse(a,kind),transverse(b,kind));
            maxDelta=Math.max(maxDelta,Math.abs(dq));variation+=Math.abs(dq);
            const work=p.effort*dq;
            pos+=Math.max(0,work);neg+=Math.max(0,-work);
            if(tick>p.ticks-30){
              settledError=Math.max(settledError,Math.abs(q1-target));
              settledRate=Math.max(settledRate,Math.abs(r1));
            }
          }
        }
        const phase={label:p.label,ticks:p.ticks,effort:p.effort,start,end:coord(),finalRate:rr(),
          peakRate,peakCoordinate,peakTransverse,maxDelta,variation,positiveEndpointWork:pos,negativeEndpointWork:neg,
          settledError,settledRate,auxiliaryPolicyOnly:aux,readbackError};
        phases.push(phase);auxOnly+=aux;positive+=pos;negative+=neg;
        check(name+' '+p.label+' state envelope',peakCoordinate<=.5&&peakTransverse<=.001&&
          j.isValid()&&w.impulseJoints.len()===1&&w.bodies.len()===2&&w.colliders.len()===2,phase,'finite constrained state and fixed topology');
        check(name+' '+p.label+' auxiliary policy',Math.abs(aux-(p.effort===0?0:p.ticks*.001))<=1e-12&&
          .001<=.006&&readbackError<=1e-6,phase,'auxiliary only; no mechanical debit or powered authorization');
        if(p.label==='approach')check(name+' reach stop',Math.abs(phase.end-target)<=tolerance&&Math.abs(phase.finalRate)<=.02,phase,'actual native limit reached');
        if(p.label==='hold')check(name+' restrained under effort',p.effort!==0&&settledError<=tolerance&&settledRate<=.02,
          phase,'bounded position/rate at actual limit under nonzero effort');
        if(p.label==='unpowered')check(name+' unpowered hold',settledError<=tolerance&&settledRate<=.02&&
          norm(read(a))===0&&norm(read(b))===0&&pos===0&&neg===0,phase,'zero applied effort; remain near stop');
        if(p.label==='release')check(name+' reverse departure',sign*(start-phase.end)>=.1,phase,'move at least .1 away from initial stop');
      }
      const result={name,target,phases,positiveEndpointWork:positive,negativeEndpointWork:negative,
        auxiliaryPolicyOnly:auxOnly,poweredAuthorization:false,mechanicalDebit:null,totalSteps,pairCount,resetCount};
      observations.push(result);
      check(name+' exact counts and nonauthorization',totalSteps===210*n&&pairCount===totalSteps&&resetCount===totalSteps&&
        Math.abs(auxOnly-.18)<=1e-12&&!result.poweredAuthorization&&result.mechanicalDebit===null,
        result,'210 logical ticks; diagnostic unbudgeted effort; auxiliary policy only');
    }finally{release(w)}
  }
  function attempt(name,fn){try{fn()}catch(e){failures.push({name,error:String(e)})}}
  try{
    await sdk.init();
    check('version',sdk.version()==='0.21.0',sdk.version(),'0.21.0');
    const base={isolated:true,limits:false,contacts:false,extraConstraint:false,offsetLever:false,externalImpulse:false};
    admitPowered(base);
    check('isolated policy control',true,null,'pure admission control');
    for(const field of ['limits','contacts','extraConstraint','offsetLever','externalImpulse','isolated']){
      const policy={...base,[field]:field!=='isolated'};
      let rejected=false;try{admitPowered(policy)}catch{rejected=true}
      check('reject unsupported powered '+field,rejected,policy,'reject before native mutation');
    }
    for(const n of [1,2,4])for(const kind of ['revolute','prismatic'])for(const sign of [1,-1])
      attempt(kind+n+sign,()=>fixture(n,kind,sign));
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
  for (const name of ['setLocalFrame1', 'setLocalFrame2', 'setLimits', 'setContactsEnabled'])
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
  assert.equal(node.steps, 2 * 2 * (1 + 2 + 4) * 210);
  assert.equal(web.steps, node.steps);
  assert.equal(node.worlds, 12);
  assert.equal(web.worlds, node.worlds);
  assert.equal(node.cleanup.ownedRemaining, 0);
  assert.equal(web.cleanup.ownedRemaining, 0);
  assert.deepEqual(node.cleanup.errors, []);
  assert.deepEqual(web.cleanup.errors, []);
  emit('DISPOSITION', {
    status: 'PASS',
    scope: 'PH04_4B_NATIVE_RESTRAINT_DIAGNOSTIC_ONLY',
    casesPerEnvironment: node.cases.length,
    steps: node.steps,
    worlds: node.worlds,
  });
} finally {
  if (browser) await browser.close();
  if (server) await new Promise((ok) => server.close(ok));
  rmSync(scratch, { recursive: true, force: true });
}
