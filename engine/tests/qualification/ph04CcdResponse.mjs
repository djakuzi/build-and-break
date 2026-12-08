// PH04.5B.4 bounded CCD response experiment only. No production imports or exports.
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
const scratch = realpathSync(mkdtempSync(join(tmpdir(), 'rivet-ph04-ccd-response-')));
const emit = (label, data) =>
  console.log('PH04_CCD_RESPONSE_' + label + ' ' + JSON.stringify(data));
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
  function read(obj,name){
    if(!(name in obj))return null;
    const value=obj[name];
    return typeof value==='function'?value.call(obj):value;
  }
  function inspect(obj){
    const out=[];
    for(let p=Object.getPrototypeOf(obj);p&&p!==Object.prototype;p=Object.getPrototypeOf(p))
      out.push(...Object.getOwnPropertyNames(p).filter(x=>/ccd|prediction|linearerror|iteration/i.test(x)));
    return [...new Set(out)].sort();
  }
  function fixture(n,mode){
    const name='N='+n+' '+mode,w=acquire(n);
    try{
      const slow=mode==='slow-discrete',enabled=mode==='global2-body-on'||mode==='global1-body-on';
      const globalCount=mode==='global0-negative'?0:mode.startsWith('global2')?2:1;
      const speed=slow?3:360,ticks=slow?30:6;
      w.maxCcdSubsteps=globalCount;
      const wall=w.createRigidBody(sdk.RigidBodyDesc.fixed());
      const wallCollider=w.createCollider(sdk.ColliderDesc.cuboid(.025,2,2).setFriction(0).setRestitution(0),wall);
      const ball=w.createRigidBody(sdk.RigidBodyDesc.dynamic().setTranslation(-.5,0,0).setLinvel(speed,0,0)
        .setCcdEnabled(enabled).setCanSleep(false).setLinearDamping(0).setAngularDamping(0));
      const ballCollider=w.createCollider(sdk.ColliderDesc.ball(.1).setDensity(2).setFriction(0).setRestitution(0),ball);
      ball.recomputeMassPropertiesFromColliders();ball.enableCcd(enabled);ball.setSoftCcdPrediction(0);
      const prediction=w.integrationParameters.normalizedPredictionDistance,allowedError=w.integrationParameters.normalizedAllowedLinearError;
      const mass=2*4*Math.PI*.1*.1*.1/3;
      check(name+' config',ball.isCcdEnabled()===enabled&&ball.softCcdPrediction()===0&&
        Math.abs(w.timestep-1/(60*n))<=1e-8&&w.numSolverIterations===4&&w.maxCcdSubsteps===globalCount&&
        Math.abs(prediction-.02)<=1e-7&&Math.abs(allowedError-.005)<=1e-7&&Math.abs(ball.mass()-mass)<=1e-5+1e-4*mass&&
        near(ball.translation(),v(-.5),1e-6)&&near(ball.linvel(),v(speed),1e-6),
        {prediction,allowedError,global:w.maxCcdSubsteps,body:ball.isCcdEnabled(),mass:ball.mass()},'frozen settings');
      const trace=[];
      let peakTransverse=0;
      for(let tick=1;tick<=ticks;tick++)for(let i=0;i<n;i++){
        w.step();steps++;
        const p=ball.translation(),l=ball.linvel(),r=ball.rotation(),a=ball.angvel();
        if(![p,l,r,a].every(finite))throw Error('nonfinite state');
        trace.push({x:p.x,vx:l.x});peakTransverse=Math.max(peakTransverse,Math.hypot(p.y,p.z,l.y,l.z));
      }
      const last=trace.at(-1),analyticX=-.5+speed*ticks/60,peakX=Math.max(...trace.map(x=>x.x));
      const crossed=trace.some(x=>x.x>.125);
      const strictStop=peakX<=-.115&&Math.abs(last.x+.125)<=.02&&Math.abs(last.vx)<=.02;
      const result={name,n,mode,globalCount,enabled,speed,ticks,trace,crossed,peakX,approachPlaneExcess:Math.max(0,peakX+.125),
        finalX:last.x,finalV:last.vx,analyticX,peakTransverse,strictStop};
      observations.push(result);
      check(name+' exact completion',trace.length===ticks*n&&w.bodies.len()===2&&w.colliders.len()===2&&
        wallCollider.isValid()&&ballCollider.isValid()&&w.maxCcdSubsteps===globalCount&&ball.isCcdEnabled()===enabled,
        {steps:trace.length,global:w.maxCcdSubsteps,body:ball.isCcdEnabled()},'exact counts and unchanged flags');
      if(mode==='global0-negative')check(name+' tunneling negative control',trace[0].x>.125&&Math.abs(last.x-analyticX)<=1e-4+1e-3*Math.abs(analyticX)&&
        Math.abs(last.vx-speed)<=1e-4+1e-3*speed,result,'analytic unobstructed flight past thin wall');
      else if(mode==='global2-body-on')check(name+' strict stop',strictStop,result,'original fast CCD thresholds unchanged');
      else if(slow)check(name+' slow geometry control',peakX<=-.105&&Math.abs(last.x+.125)<=.02&&Math.abs(last.vx)<=.02,result,'original slow geometry thresholds');
      else if(globalCount===1)check(name+' reproduce original penetration failure',!crossed&&peakX>-.115,result,'retained failed strict peak criterion');
      else check(name+' body-off diagnostic completion',true,result,'observed only; no selective CCD capability claim');
    }finally{release(w)}
  }
  const failures=[];
  function attempt(name,fn){try{fn()}catch(e){failures.push({name,error:String(e)})}}
  try{
    await sdk.init();
    check('version',sdk.version()==='0.21.0',sdk.version(),'0.21.0');
    for(const n of [1,2,4])for(const mode of ['global0-negative','global1-body-off','global1-body-on','global2-body-off','global2-body-on','slow-discrete'])
      attempt(n+' '+mode,()=>fixture(n,mode));
  }catch(e){failures.push({name:'setup',error:String(e)})}
  finally{for(const w of owned)release(w)}
  return {status:failures.length||cleanupErrors.length||owned.size?'FAIL':'PASS',cases,observations,failures,steps,worlds,
    cleanup:{ownedRemaining:owned.size,errors:cleanupErrors}};
}
`;
let browser;
let server;
try {
  const declaration=readFileSync(join(root,'node_modules/@dimforge/rapier3d-compat/dist/pipeline/world.d.ts'),'utf8');
  assert.ok(declaration.includes('set maxCcdSubsteps('),'installed global CCD setter');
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
  assert.equal(node.steps, (5 * 6 + 30) * (1 + 2 + 4));
  assert.equal(web.steps, node.steps);
  assert.deepEqual(
    web.observations.map((x) => [x.name, x.crossed, x.strictStop]),
    node.observations.map((x) => [x.name, x.crossed, x.strictStop]),
  );
  assert.equal(node.worlds, 18);
  assert.equal(web.worlds, node.worlds);
  assert.equal(node.cleanup.ownedRemaining, 0);
  assert.equal(web.cleanup.ownedRemaining, 0);
  assert.deepEqual(node.cleanup.errors, []);
  assert.deepEqual(web.cleanup.errors, []);
  emit('DISPOSITION', {
    status: 'PASS',
    scope: 'PH04_5B_BOUNDED_GLOBAL2_RESPONSE_ONLY',
    casesPerEnvironment: node.cases.length,
    steps: node.steps,
    worlds: node.worlds,
  });
} finally {
  if (browser) await browser.close();
  if (server) await new Promise((ok) => server.close(ok));
  rmSync(scratch, { recursive: true, force: true });
}
