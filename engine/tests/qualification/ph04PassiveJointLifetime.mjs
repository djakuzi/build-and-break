// PH04.7P.1 native passive joint lifetime experiment only. No production imports or exports.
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
const scratch = realpathSync(mkdtempSync(join(tmpdir(), 'rivet-ph04-passive-lifetime-')));
const emit = (label, data) =>
  console.log('PH04_PASSIVE_LIFETIME_' + label + ' ' + JSON.stringify(data));
const put = (path, data) => writeFileSync(join(scratch, path), data);
const runtime = `
import sdk from '@dimforge/rapier3d-compat';
export async function run(){
  const cases=[],observations=[],owned=new Set(),cleanupErrors=[];
  let steps=0,worlds=0;
  const v=(x=0,y=0,z=0)=>({x,y,z}),q=(x=0,y=0,z=0,w=1)=>({x,y,z,w});
  const add=(a,b)=>v(a.x+b.x,a.y+b.y,a.z+b.z),sub=(a,b)=>v(a.x-b.x,a.y-b.y,a.z-b.z);
  const scale=(a,k)=>v(a.x*k,a.y*k,a.z*k),dot=(a,b)=>a.x*b.x+a.y*b.y+a.z*b.z;
  const norm=a=>Math.hypot(a.x,a.y,a.z),conj=a=>q(-a.x,-a.y,-a.z,a.w);
  const mul=(a,b)=>q(a.w*b.x+a.x*b.w+a.y*b.z-a.z*b.y,
    a.w*b.y-a.x*b.z+a.y*b.w+a.z*b.x,
    a.w*b.z+a.x*b.y-a.y*b.x+a.z*b.w,
    a.w*b.w-a.x*b.x-a.y*b.y-a.z*b.z);
  const rotate=(r,p)=>{const t=mul(mul(r,q(p.x,p.y,p.z,0)),conj(r));return v(t.x,t.y,t.z)};
  const finite=a=>Object.values(a).every(Number.isFinite);
  const angle=(a,b)=>Math.acos(Math.max(-1,Math.min(1,dot(a,b)/(norm(a)*norm(b)))));
  const rotationAngle=r=>2*Math.acos(Math.min(1,Math.abs(r.w)/Math.hypot(r.x,r.y,r.z,r.w)));
  const wrap=x=>Math.atan2(Math.sin(x),Math.cos(x));
  const near=(a,b,t)=>norm(sub(a,b))<=t;
  const h=Math.SQRT1_2,ra=q(0,0,h,h),rb=q(0,h,0,h),pa=v(),pb=v(0,1),anchor=v(0,.5);
  const la=v(.5,0,0),lb=v(0,-.5,0);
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
  let bodyCreates=0,colliderCreates=0,jointCreates=0,jointRemoves=0,bodyRemoves=0;
  const state=b=>({p:{...b.translation()},q:{...b.rotation()},v:{...b.linvel()},w:{...b.angvel()}});
  const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
  function frame(body,localAnchor,localRotation){
    const r=body.rotation(),p=body.translation();
    if(!finite(r)||!finite(p)||!finite(localAnchor)||!finite(localRotation))throw Error('Nonfinite frame');
    return {p:add(p,rotate(r,localAnchor)),r:mul(r,localRotation)};
  }
  function sample(j,first,second,kind){
    const f1=frame(first,j.anchor1(),j.frameX1()),f2=frame(second,j.anchor2(),j.frameX2());
    const axis1=rotate(f1.r,v(1)),axis2=rotate(f2.r,v(1)),d=sub(f2.p,f1.p),rel=mul(conj(f1.r),f2.r);
    const coordinate=kind==='revolute'?wrap(2*Math.atan2(rel.x,rel.w)):dot(d,axis1);
    return {coordinate,error:kind==='revolute'?norm(d):norm(sub(d,scale(axis1,coordinate))),axisError:angle(axis1,axis2),rotationError:rotationAngle(rel),anchor1:f1.p,anchor2:f2.p,axis1,axis2};
  }
  function fixture(n,kind,topology){
    const name=kind+' N='+n+' '+topology,w=acquire(n);
    const phases=[],stale={bodies:[],colliders:[],joints:[]};
    try{
      const positions={A:v(),B:v(2),C:v(4),D:v(0,10)},rotations={A:ra,B:rb,C:q(),D:q()};
      function make(id){
        const p=positions[id],r=rotations[id],fixed=id==='A'&&topology==='supported';
        const d=fixed?sdk.RigidBodyDesc.fixed():sdk.RigidBodyDesc.dynamic().setCanSleep(false).setLinearDamping(0).setAngularDamping(0);
        const body=w.createRigidBody(d.setTranslation(p.x,p.y,p.z).setRotation(r));bodyCreates++;
        let collider=null;
        if(!fixed){collider=w.createCollider(sdk.ColliderDesc.cuboid(.5,.5,.5).setDensity(2).setFriction(0).setRestitution(0),body);colliderCreates++;body.recomputeMassPropertiesFromColliders();}
        check(name+' create '+id+' '+bodyCreates+' mass and pose',body.isValid()&&(fixed?body.isFixed():body.isDynamic()&&Math.abs(body.mass()-2)<=.00021)&&near(body.translation(),p,1e-6)&&rotationAngle(mul(conj(r),body.rotation()))<=1e-3&&norm(body.linvel())===0&&norm(body.angvel())===0,{mass:body.mass(),pose:state(body)},'authored pose and type');
        return {id,body,collider};
      }
      const A=make('A'),C=make('C'),D=make('D');let B=make('B');
      const live=[A,B,C,D],joints=[];
      function joinPair(first,second,anchor,label){
        const a1=rotate(conj(rotations[first.id]),sub(anchor,positions[first.id])),a2=rotate(conj(rotations[second.id]),sub(anchor,positions[second.id]));
        const data=kind==='revolute'?sdk.JointData.revolute(a1,a2,v(1)):sdk.JointData.prismatic(a1,a2,v(1));
        const j=w.createImpulseJoint(data,first.body,second.body,true);jointCreates++;
        j.setLocalFrame1(a1,conj(rotations[first.id]));j.setLocalFrame2(a2,conj(rotations[second.id]));j.setContactsEnabled(false);j.setLimits(-.2,.3);
        const initial=sample(j,first.body,second.body,kind);
        check(name+' '+label+' independent frame',near(j.anchor1(),a1,1e-6)&&near(j.anchor2(),a2,1e-6)&&near(initial.anchor1,anchor,1e-6)&&near(initial.anchor2,anchor,1e-6)&&near(initial.axis1,v(1),1e-6)&&near(initial.axis2,v(1),1e-6)&&initial.rotationError<=1e-3&&Math.abs(initial.coordinate)<=1e-6,initial,'authored matching world frames');
        const entry={j,first,second};joints.push(entry);return entry;
      }
      function handles(set){const h=[];set.forEach(x=>h.push(x.handle));return h}
      function verify(phase){
        const bh=handles(w.bodies),ch=handles(w.colliders),jh=handles(w.impulseJoints),expectedB=live.map(x=>x.body.handle),expectedC=live.filter(x=>x.collider).map(x=>x.collider.handle),expectedJ=joints.map(x=>x.j.handle);
        const matches=(a,b)=>a.length===b.length&&new Set(a).size===a.length&&b.every(x=>a.includes(x));
        const counts=w.bodies.len()===expectedB.length&&w.colliders.len()===expectedC.length&&w.impulseJoints.len()===expectedJ.length&&w.multibodyJoints.len()===0;
        const valid=counts&&matches(bh,expectedB)&&matches(ch,expectedC)&&matches(jh,expectedJ)&&live.every(x=>x.body.isValid()&&(!x.collider||x.collider.isValid()&&x.collider.parent()?.handle===x.body.handle))&&joints.every(({j,first,second})=>j.isValid()&&j.body1().handle===first.body.handle&&j.body2().handle===second.body.handle&&j.type()===(kind==='revolute'?sdk.JointType.Revolute:sdk.JointType.Prismatic)&&!j.contactsEnabled()&&j.limitsEnabled()&&Math.abs(j.limitsMin()+.2)<=1e-6&&Math.abs(j.limitsMax()-.3)<=1e-6);
        const staleValid=stale.bodies.every(x=>!x.isValid()&&!bh.includes(x.handle))&&stale.colliders.every(x=>!x.isValid()&&!ch.includes(x.handle))&&stale.joints.every(x=>!x.isValid()&&!jh.includes(x.handle));
        phases.push({phase,bodies:bh,colliders:ch,joints:jh,stale:{bodies:stale.bodies.map(x=>x.handle),colliders:stale.colliders.map(x=>x.handle),joints:stale.joints.map(x=>x.handle)}});
        check(name+' '+phase+' registry and associations',valid,phases.at(-1),'exact live membership and typed endpoints');
        check(name+' '+phase+' retired handles',staleValid,phases.at(-1).stale,'all removed wrappers invalid and absent');
      }
      const survivors=[A,C,D],survivorStates=survivors.map(x=>state(x.body));
      const unchanged=()=>survivors.every((x,i)=>same(state(x.body),survivorStates[i]));
      let AB=joinPair(A,B,v(1),'initial AB'),BC=joinPair(B,C,v(3),'initial BC');
      verify('initial');const originalBState=state(B.body),firstAB=AB.j.handle,firstBC=BC.j.handle,firstB=B.body.handle,firstCollider=B.collider.handle;
      w.removeImpulseJoint(AB.j,true);jointRemoves++;stale.joints.push(AB.j);joints.splice(joints.indexOf(AB),1);
      verify('explicit joint removal');
      check(name+' explicit removal preserves bodies',unchanged()&&same(state(B.body),originalBState),null,'no state mutation');
      AB=joinPair(A,B,v(1),'replacement AB');const replacementAB=AB.j.handle;verify('joint rebuilt');
      w.removeRigidBody(B.body);bodyRemoves++;stale.bodies.push(B.body);stale.colliders.push(B.collider);stale.joints.push(AB.j,BC.j);
      joints.length=0;live.splice(live.indexOf(B),1);
      verify('body cascade');
      check(name+' cascade survivors unchanged',unchanged(),survivors.map(x=>state(x.body)),survivorStates);
      B=make('B');live.push(B);AB=joinPair(A,B,v(1),'rebuilt AB');BC=joinPair(B,C,v(3),'rebuilt BC');verify('complete rebuild');
      check(name+' rebuild survivors unchanged',unchanged(),survivors.map(x=>state(x.body)),survivorStates);
      if(kind==='revolute')B.body.setAngvel(v(.2),true);else B.body.setLinvel(v(.2),true);
      let peakError=0,peakAxis=0,peakRotation=0,peakViolation=0,last=null,localSteps=0,stable=true,finiteState=true,unaffected=true;
      for(let tick=1;tick<=30;tick++)for(let i=0;i<n;i++){
        w.step();steps++;localSteps++;
        last=[sample(AB.j,A.body,B.body,kind),sample(BC.j,B.body,C.body,kind)];
        const f=live.every(x=>Object.values(state(x.body)).every(finite))&&last.every(x=>[x.coordinate,x.error,x.axisError,x.rotationError].every(Number.isFinite));
        if(!f){finiteState=false;throw Error('nonfinite motion')}
        for(const x of last){peakError=Math.max(peakError,x.error);peakAxis=Math.max(peakAxis,x.axisError);peakRotation=Math.max(peakRotation,x.rotationError);peakViolation=Math.max(peakViolation,x.coordinate-.3,-.2-x.coordinate,0)}
        stable=stable&&w.bodies.len()===4&&w.colliders.len()===(topology==='supported'?3:4)&&w.impulseJoints.len()===2&&w.multibodyJoints.len()===0&&joints.every(({j,first,second})=>j.isValid()&&j.body1().handle===first.body.handle&&j.body2().handle===second.body.handle&&!j.contactsEnabled()&&j.limitsEnabled()&&Math.abs(j.limitsMin()+.2)<=1e-6&&Math.abs(j.limitsMax()-.3)<=1e-6);
        unaffected=unaffected&&same(state(D.body),survivorStates[2])&&(topology!=='supported'||same(state(A.body),survivorStates[0]));
      }
      const observed={name,n,kind,topology,phases,handles:{firstAB,firstBC,firstB,firstCollider,replacementAB,rebuiltAB:AB.j.handle,rebuiltBC:BC.j.handle,rebuiltB:B.body.handle,rebuiltCollider:B.collider.handle},last,peakError,peakAxis,peakRotation,peakViolation,steps:localSteps,unaffected};
      observations.push(observed);
      check(name+' motion and interval',finiteState&&stable&&localSteps===30*n&&Math.abs(w.timestep-1/(60*n))<=1e-8&&w.numSolverIterations===4&&w.maxCcdSubsteps===1,observed,'exact explicit interval and stable topology');
      check(name+' passive spatial envelope',peakError<=.01&&peakAxis<=.02&&(kind==='revolute'||peakRotation<=.02)&&peakViolation<=(kind==='revolute'?.02:.01),{peakError,peakAxis,peakRotation,peakViolation},'frozen limits and frame error');
      check(name+' passive motion signs',last[0].coordinate>.02&&last[1].coordinate<-.02,last,'AB positive and BC negative');
      check(name+' unaffected state',unaffected,state(D.body),survivorStates[2]);
      verify('after motion');
    }finally{release(w)}
  }
  const failures=[];
  try{
    await sdk.init();check('version',sdk.version()==='0.21.0',sdk.version(),'0.21.0');
    for(const n of [1,2,4])for(const kind of ['revolute','prismatic'])for(const topology of ['supported','free']){
      try{fixture(n,kind,topology)}catch(e){failures.push({name:kind+' N='+n+' '+topology,error:String(e)})}
    }
  }catch(e){failures.push({name:'setup',error:String(e)})}
  finally{for(const w of owned)release(w)}
  return {status:failures.length||cleanupErrors.length||owned.size?'FAIL':'PASS',cases,observations,failures,steps,worlds,bodyCreates,colliderCreates,jointCreates,jointRemoves,bodyRemoves,cleanup:{ownedRemaining:owned.size,errors:cleanupErrors}};
}

`;
let browser;
let server;
try {
  const dist = join(root, 'node_modules/@dimforge/rapier3d-compat/dist');
  const required = {
    'pipeline/world.d.ts': [
      'createRigidBody',
      'createCollider',
      'createImpulseJoint',
      'removeRigidBody',
      'removeImpulseJoint',
    ],
    'dynamics/impulse_joint.d.ts': [
      'setLocalFrame1',
      'setLocalFrame2',
      'setLimits',
      'frameX1',
      'frameX2',
      'isValid',
      'body1',
      'body2',
      'type',
    ],
    'dynamics/rigid_body_set.d.ts': ['forEach', 'len'],
    'geometry/collider_set.d.ts': ['forEach', 'len'],
    'dynamics/impulse_joint_set.d.ts': ['forEach', 'len'],
    'dynamics/rigid_body.d.ts': ['isValid'],
    'geometry/collider.d.ts': ['isValid', 'parent'],
  };
  for (const [path, names] of Object.entries(required)) {
    const declaration = readFileSync(join(dist, path), 'utf8');
    emit('DECLARATIONS', {
      path,
      signatures: declaration
        .split('\n')
        .filter((line) => names.some((name) => line.includes(name + '('))),
    });
    for (const name of names)
      assert.ok(declaration.includes(name + '('), path + ' missing ' + name);
  }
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
  for (const result of [node, web]) {
    assert.equal(result.steps, 840);
    assert.equal(result.worlds, 12);
    assert.equal(result.observations.length, 12);
    assert.equal(result.bodyCreates, 60);
    assert.equal(result.colliderCreates, 54);
    assert.equal(result.jointCreates, 60);
    assert.equal(result.jointRemoves, 12);
    assert.equal(result.bodyRemoves, 12);
    assert.deepEqual(result.cleanup, { ownedRemaining: 0, errors: [] });
  }
  assert.deepEqual(
    web.cases.map((c) => c.pass),
    node.cases.map((c) => c.pass),
  );
  emit('DISPOSITION', {
    status: 'PASS',
    scope: 'PH04_7P1_NATIVE_PASSIVE_LIFETIME_ONLY',
    casesPerEnvironment: node.cases.length,
    worlds: node.worlds,
    steps: node.steps,
  });
} finally {
  if (browser) await browser.close();
  if (server) await new Promise((ok) => server.close(ok));
  rmSync(scratch, { recursive: true, force: true });
}
