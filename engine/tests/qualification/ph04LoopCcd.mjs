// PH04.5B closed loop and CCD experiment only. No production imports or exports.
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
const scratch = realpathSync(mkdtempSync(join(tmpdir(), 'rivet-ph04-loop-ccd-')));
const emit = (label, data) =>
  console.log('PH04_LOOP_CCD_' + label + ' ' + JSON.stringify(data));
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
  function frame(body,localAnchor,localRotation){
    const r=body.rotation(),p=body.translation();
    if(!finite(r)||!finite(p)||!finite(localAnchor)||!finite(localRotation))throw Error('Nonfinite frame');
    return {p:add(p,rotate(r,localAnchor)),r:mul(r,localRotation)};
  }
  function sample(j,first,second,kind){
    const f1=frame(first,j.anchor1(),j.frameX1()),f2=frame(second,j.anchor2(),j.frameX2());
    const axis1=rotate(f1.r,v(1)),axis2=rotate(f2.r,v(1)),delta=sub(f2.p,f1.p);
    const rel=mul(conj(f1.r),f2.r);
    const coordinate=kind==='revolute'?wrap(2*Math.atan2(rel.x,rel.w)):dot(delta,axis1);
    const error=kind==='revolute'?norm(delta):norm(sub(delta,scale(axis1,coordinate)));
    return {coordinate,error,axisError:angle(axis1,axis2),rotationError:rotationAngle(rel),axis1,axis2,
      anchor1:f1.p,anchor2:f2.p,relativeRotation:rel};
  }
  function constructors(kind,a1,a2){
    return kind==='revolute'?sdk.JointData.revolute(a1,a2,v(1)):sdk.JointData.prismatic(a1,a2,v(1));
  }
  function loop(n,ratio,supported,closed){
    const name='loop N='+n+' ratio='+ratio+' '+(supported?'supported':'free')+' '+(closed?'closed':'open');
    const w=acquire(n),exploratory=ratio===10;
    try{
      const positions=[v(),v(0,2),v(0,1,Math.sqrt(3))],rotations=[ra,rb,q(h,0,0,h)],masses=[2,2,2*ratio];
      const bodies=positions.map((p,i)=>{
        const fixed=supported&&i===0;
        const desc=(fixed?sdk.RigidBodyDesc.fixed():sdk.RigidBodyDesc.dynamic()).setTranslation(p.x,p.y,p.z).setRotation(rotations[i]);
        if(!fixed)desc.setCanSleep(false).setLinearDamping(0).setAngularDamping(0);
        const body=w.createRigidBody(desc);
        if(!fixed){
          w.createCollider(sdk.ColliderDesc.cuboid(.5,.5,.5).setDensity(masses[i]).setFriction(0).setRestitution(0),body);
          body.recomputeMassPropertiesFromColliders();
        }
        return body;
      });
      const pairs=closed?[[0,1],[1,2],[2,0]]:[[0,1],[1,2]];
      const joints=pairs.map(([i,j])=>{
        const anchor=scale(add(positions[i],positions[j]),.5);
        const l1=rotate(conj(rotations[i]),sub(anchor,positions[i])),l2=rotate(conj(rotations[j]),sub(anchor,positions[j]));
        const joint=w.createImpulseJoint(constructors('revolute',l1,l2),bodies[i],bodies[j],true);
        joint.setLocalFrame1(l1,conj(rotations[i]));joint.setLocalFrame2(l2,conj(rotations[j]));
        joint.setContactsEnabled(false);joint.setLimits(-.2,.3);
        const x=sample(joint,bodies[i],bodies[j],'revolute');
        check(name+' initial edge '+i+j,joint.isValid()&&joint.body1().handle===bodies[i].handle&&joint.body2().handle===bodies[j].handle&&
          joint.type()===sdk.JointType.Revolute&&!joint.contactsEnabled()&&joint.limitsEnabled()&&Math.abs(joint.limitsMin()+.2)<=1e-6&&
          Math.abs(joint.limitsMax()-.3)<=1e-6&&near(x.anchor1,anchor,1e-6)&&near(x.anchor2,anchor,1e-6)&&
          near(x.axis1,v(1),1e-6)&&near(x.axis2,v(1),1e-6)&&Math.abs(x.coordinate)<=1e-6&&x.rotationError<=1e-3,x,'independent aligned midpoint frames');
        return joint;
      });
      check(name+' config',Math.abs(w.timestep-1/(60*n))<=1e-8&&w.numSolverIterations===4&&w.maxCcdSubsteps===1&&
        w.bodies.len()===3&&w.colliders.len()===(supported?2:3)&&w.impulseJoints.len()===pairs.length&&
        bodies.every((body,i)=>(supported&&i===0)||Math.abs(body.mass()-masses[i])<=1e-5+1e-4*masses[i]),
        {dt:w.timestep,masses:bodies.map((body,i)=>supported&&i===0?null:body.mass()),joints:w.impulseJoints.len()},'frozen settings');
      let effects=0,completed=0;
      function load(sign){
        for(const [i,direction] of [[1,1],[2,-1]]){
          const body=bodies[i],force=v(0,0,sign*direction);
          body.resetForces(false);body.resetTorques(false);body.addForce(force,true);
          if(!near(body.userForce(),force,1e-6)||!near(body.userTorque(),v(),1e-6))throw Error('load readback');
        }
        effects++;
      }
      const empty=()=>({anchor:0,axis:0,coordinate:0,violation:0,center:0,linearRate:0,angularRate:0,momentum:0,lengthError:0});
      const peak=empty(),first=empty(),tail=empty();
      const edges=joints.map(()=>({peakAnchor:0,peakAxis:0,peakCoordinate:0,peakViolation:0,tailViolation:0}));
      let last=[];
      load(1);
      for(let tick=1;tick<=600;tick++){
        if(tick===301)load(-1);
        for(let i=0;i<n;i++){
          w.step();steps++;completed++;
          const p=bodies.map(b=>b.translation()),l=bodies.map(b=>b.linvel()),a=bodies.map(b=>b.angvel());
          if(![...p,...l,...a,...bodies.map(b=>b.rotation())].every(finite))throw Error(name+' nonfinite body');
          last=joints.map((j,k)=>sample(j,bodies[pairs[k][0]],bodies[pairs[k][1]],'revolute'));
          const violations=last.map(x=>Math.max(x.coordinate-.3,-.2-x.coordinate,0));
          const value={anchor:Math.max(...last.map(x=>x.error)),axis:Math.max(...last.map(x=>x.axisError)),
            coordinate:Math.max(...last.map(x=>Math.abs(x.coordinate))),violation:Math.max(...violations),
            center:Math.max(...p.map(norm)),linearRate:Math.max(...l.map(norm)),angularRate:Math.max(...a.map(norm)),
            momentum:supported?0:norm(l.reduce((sum,velocity,index)=>add(sum,scale(velocity,masses[index])),v())),
            lengthError:Math.max(...[[0,1],[1,2],[2,0]].map(([u,z])=>Math.abs(norm(sub(p[u],p[z]))-2)))};
          if(!Object.values(value).every(Number.isFinite)||value.center>25||value.linearRate>20||value.angularRate>20)
            throw Error(name+' unsafe runaway '+JSON.stringify(value));
          for(const k of Object.keys(value)){
            peak[k]=Math.max(peak[k],value[k]);
            if(tick<=300)first[k]=Math.max(first[k],value[k]);
            if(tick>=541)tail[k]=Math.max(tail[k],value[k]);
          }
          for(let k=0;k<edges.length;k++){
            const edge=edges[k],x=last[k];
            edge.peakAnchor=Math.max(edge.peakAnchor,x.error);
            edge.peakAxis=Math.max(edge.peakAxis,x.axisError);
            edge.peakCoordinate=Math.max(edge.peakCoordinate,Math.abs(x.coordinate));
            edge.peakViolation=Math.max(edge.peakViolation,violations[k]);
            if(tick>=541)edge.tailViolation=Math.max(edge.tailViolation,violations[k]);
          }
        }
      }
      const envelope={anchor:peak.anchor<=.01,axis:peak.axis<=.02,coordinate:peak.coordinate<=1,settledLimit:tail.violation<=.02,
        momentum:supported||peak.momentum<=.01,closedLength:!closed||peak.lengthError<=.05};
      const envelopePass=Object.values(envelope).every(Boolean);
      observations.push({name,kind:'loop',n,ratio,supported,closed,exploratory,envelopePass,envelope,peak,first,tail,edges,
        finalCoordinates:last.map(x=>x.coordinate),completed,effects});
      check(name+' exact completion',completed===600*n&&effects===2&&joints.every(j=>j.isValid())&&
        w.bodies.len()===3&&w.colliders.len()===(supported?2:3)&&w.impulseJoints.len()===pairs.length,
        {completed,effects},'exact steps, effects and topology');
      check(name+(exploratory?' exploratory completion':' mandatory envelope'),exploratory||envelopePass,{peak,tail,envelope},'declared envelope, exploratory misses retained');
    }finally{release(w)}
  }
  function ccd(n,mode){
    const name='ccd N='+n+' '+mode,w=acquire(n);
    try{
      const enabled=mode==='fast-ccd',speed=mode==='slow-discrete'?3:360,ticks=mode==='slow-discrete'?30:6;
      const wall=w.createRigidBody(sdk.RigidBodyDesc.fixed());
      const wallCollider=w.createCollider(sdk.ColliderDesc.cuboid(.025,2,2).setFriction(0).setRestitution(0),wall);
      const ball=w.createRigidBody(sdk.RigidBodyDesc.dynamic().setTranslation(-.5,0,0).setLinvel(speed,0,0)
        .setCcdEnabled(enabled).setCanSleep(false).setLinearDamping(0).setAngularDamping(0));
      const ballCollider=w.createCollider(sdk.ColliderDesc.ball(.1).setDensity(2).setFriction(0).setRestitution(0),ball);
      ball.recomputeMassPropertiesFromColliders();
      const mass=2*4*Math.PI*.1*.1*.1/3;
      check(name+' config',Math.abs(w.timestep-1/(60*n))<=1e-8&&w.numSolverIterations===4&&w.maxCcdSubsteps===1&&
        ball.isCcdEnabled()===enabled&&Math.abs(ball.mass()-mass)<=1e-5+1e-4*mass&&w.bodies.len()===2&&w.colliders.len()===2&&
        wallCollider.isValid()&&ballCollider.isValid()&&near(ball.translation(),v(-.5),1e-6)&&near(ball.linvel(),v(speed),1e-6),
        {dt:w.timestep,enabled:ball.isCcdEnabled(),mass:ball.mass(),wall:wallCollider.handle,ball:ballCollider.handle},'frozen settings and geometry construction');
      let firstX=null,peakX=-.5,peakTransverse=0,completed=0;
      for(let tick=1;tick<=ticks;tick++)for(let i=0;i<n;i++){
        w.step();steps++;completed++;
        const p=ball.translation(),l=ball.linvel(),r=ball.rotation(),a=ball.angvel();
        if(![p,l,r,a].every(finite))throw Error(name+' nonfinite state');
        if(firstX===null)firstX=p.x;
        peakX=Math.max(peakX,p.x);peakTransverse=Math.max(peakTransverse,Math.hypot(p.y,p.z,l.y,l.z));
      }
      const finalX=ball.translation().x,finalV=ball.linvel().x,analyticX=-.5+speed*ticks/60;
      const result={name,kind:'ccd',mode,n,enabled,speed,ticks,completed,firstX,peakX,finalX,finalV,analyticX,peakTransverse};
      observations.push(result);
      check(name+' exact completion',completed===ticks*n&&w.bodies.len()===2&&w.colliders.len()===2&&wallCollider.isValid()&&ballCollider.isValid(),result,'exact steps and topology');
      if(mode==='fast-discrete')check(name+' tunneling negative control',firstX>.125&&Math.abs(finalX-analyticX)<=1e-4+1e-3*Math.abs(analyticX)&&
        Math.abs(finalV-speed)<=1e-4+1e-3*speed,result,'analytic unobstructed flight past thin wall');
      else check(name+' stop before wall',peakX<=(enabled?-.115:-.105)&&Math.abs(finalX+.125)<=.02&&Math.abs(finalV)<=.02,result,'approach-side stop');
    }finally{release(w)}
  }
  const failures=[];
  function attempt(name,fn){try{fn()}catch(e){failures.push({name,error:String(e)})}}
  try{
    await sdk.init();
    check('version',sdk.version()==='0.21.0',sdk.version(),'0.21.0');
    for(const n of [1,2,4]){
      for(const ratio of [1,10])for(const supported of [true,false])for(const closed of [true,false])
        attempt('loop '+n+ratio+supported+closed,()=>loop(n,ratio,supported,closed));
      for(const mode of ['fast-ccd','fast-discrete','slow-discrete'])attempt('ccd '+n+mode,()=>ccd(n,mode));
    }
  }catch(e){failures.push({name:'setup',error:String(e)})}
  finally{for(const w of owned)release(w)}
  return {status:failures.length||cleanupErrors.length||owned.size?'FAIL':'PASS',cases,observations,failures,steps,worlds,cleanup:{ownedRemaining:owned.size,errors:cleanupErrors}};
}
`;
let browser;
let server;
try {
  const declaration=readFileSync(join(root,'node_modules/@dimforge/rapier3d-compat/dist/dynamics/impulse_joint.d.ts'),'utf8');
  for(const name of ['setLocalFrame1','setLocalFrame2','setLimits','setContactsEnabled'])
    assert.ok(declaration.includes(name+'('),name+' missing installed declaration');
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
  assert.equal(node.steps, (8 * 600 + 2 * 6 + 30) * (1 + 2 + 4));
  assert.equal(web.steps, node.steps);
  assert.deepEqual(
    web.observations.map((x) => [x.name, x.kind, x.exploratory, x.envelopePass]),
    node.observations.map((x) => [x.name, x.kind, x.exploratory, x.envelopePass]),
  );
  assert.equal(node.worlds, 33);
  assert.equal(web.worlds, node.worlds);
  assert.equal(node.cleanup.ownedRemaining, 0);
  assert.equal(web.cleanup.ownedRemaining, 0);
  assert.deepEqual(node.cleanup.errors, []);
  assert.deepEqual(web.cleanup.errors, []);
  emit('DISPOSITION', {
    status: 'PASS',
    scope: 'PH04_5B_LOOP_CCD_ONLY',
    casesPerEnvironment: node.cases.length,
    steps: node.steps,
    worlds: node.worlds,
  });
} finally {
  if (browser) await browser.close();
  if (server) await new Promise((ok) => server.close(ok));
  rmSync(scratch, { recursive: true, force: true });
}
