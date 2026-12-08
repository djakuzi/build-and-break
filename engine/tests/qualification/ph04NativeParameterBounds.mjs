// PH04.6H native parameter enclosure experiment only. No production imports or exports.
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
const scratch = realpathSync(mkdtempSync(join(tmpdir(), 'rivet-ph04-native-bounds-')));
const emit = (label, data) =>
  console.log('PH04_NATIVE_BOUNDS_' + label + ' ' + JSON.stringify(data));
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
  const dv=new DataView(new ArrayBuffer(8)),D=1n<<1074n,D32=1n<<149n,S=1000000000n;
  let pairs=0,calls=0,conversionCases=0;
  function require(ok,label){if(!ok)throw Error(label)}
  function rejected(fn){try{fn();return false}catch{return true}}
  function f32bits(x){dv.setFloat32(0,x,false);return dv.getUint32(0,false)}
  function f32value(bits){dv.setUint32(0,bits,false);return dv.getFloat32(0,false)}
  function down32(x){
    require(typeof x==='number'&&Number.isFinite(x)&&x>=0&&x<=1,'invalid impulse magnitude');
    const y=Math.fround(x);return y>x?f32value(f32bits(y)-1):Math.abs(y);
  }
  function next32(x){return f32value(f32bits(x)+1)}
  function up64(x){
    require(Number.isFinite(x)&&x>=0,'invalid outward operand');
    dv.setFloat64(0,x===0?0:x,false);dv.setBigUint64(0,dv.getBigUint64(0,false)+1n,false);
    return dv.getFloat64(0,false);
  }
  function exact64(x){
    dv.setFloat64(0,x,false);const u=dv.getBigUint64(0,false),e=(u>>52n)&2047n,f=u&((1n<<52n)-1n);
    return e===0n?f:((1n<<52n)+f)<<(e-1n);
  }
  function exact32(x){
    require(Number.isFinite(x)&&Math.fround(x)===x,'not finite f32');
    const u=f32bits(x),e=(u>>>23)&255,f=BigInt(u&0x7fffff);
    const a=e===0?f:((1n<<23n)+f)<<BigInt(e-1);
    return (u>>>31)?-a:a;
  }
  function fraction(x){let d=1n;while(!Number.isInteger(x)){x*=2;d*=2n}return [BigInt(x),d]}
  function reserve(J,R,H){
    require(J>=0&&J<=1&&R>=0&&R<=8.000000000000002&&H>=0&&H<=16,'bound outside fixture');
    const j=exact64(J),r=exact64(R),h=exact64(H),n=S*(j*r*D+h*j*j),d=D**3n;
    return (n+d-1n)/d;
  }
  function conversion(x,name){
    const y=down32(x);
    check(name+' maximal inward f32',Number.isFinite(y)&&y>=0&&y<=x&&Math.fround(y)===y&&next32(y)>x,{requested:x,canonical:y,successor:next32(y)},'exact represented cap');conversionCases++;
  }
  function fixture(n,kind,sign,mode){
    const name=kind+' N='+n+' sign='+sign+' '+mode,w=acquire(n,4);
    try{
      const {a,b,j}=create(w,kind,true,name,n,4);
      const Hnom=kind==='revolute'?6:1,U=kind==='revolute'?.5:3;
      const request=mode==='zero'?0:mode==='subnormal'?2**-149:mode==='asymmetric-tie'?2**-24:U*w.timestep;
      const J=down32(request),impulse=sign*J,initial=mode==='opposing'?[-sign*.2,sign*.2]:
        mode==='crossing'?[sign*Hnom*J/4,-sign*Hnom*J/4]:mode==='common'?[sign*3.5,sign*3.5]:
        mode==='asymmetric-tie'?[sign,sign*(1-2**-24)]:mode==='zero'?[sign,sign]:[0,0];
      const set=(body,r)=>kind==='revolute'?body.setAngvel(v(r),true):body.setLinvel(v(r),true);
      set(a,initial[0]);set(b,initial[1]);
      const bodies=[a,b],before=bodies.map(state),rates=bodies.map(body=>rate(body,kind)),r=rates[1]-rates[0];
      const axial=kind==='revolute'?'w':'v';
      const minValues=before.map(x=>kind==='revolute'?Math.min(x.inertia.x,x.inertia.y,x.inertia.z):x.mass);
      const R=r===0?0:up64(Math.abs(r)),H=up64(up64(1/minValues[0])+up64(1/minValues[1]));
      const [ra,da]=fraction(rates[0]),[rb,db]=fraction(rates[1]),[rr,dr]=fraction(R);
      const rd=rb*da-ra*db,absrd=rd<0n?-rd:rd;
      const [ma,dm]=fraction(minValues[0]),[mb,dn]=fraction(minValues[1]),[hh,dh]=fraction(H);
      const valid=before.every((x,i)=>[x.p,x.q,x.v,x.w,x.inertia,x.force,x.torque].every(finite)&&
        Math.abs(x.mass-2)<=.00021&&Object.values(x.inertia).every(I=>Math.abs(I-1/3)<=1e-5+1e-3/3)&&
        norm(x.force)===0&&norm(x.torque)===0&&Math.abs(rates[i])<=4&&
        [x.v,x.w].every(z=>Object.values(z).every(k=>Math.fround(k)===k)))&&
        bodies.every(body=>norm(body.localCom())<=1e-6&&norm(body.worldCom())<=1e-6)&&
        Math.abs(r)<=8&&J<=.051&&J<=request&&next32(J)>request;
      check(name+' pre-effect envelope',valid,{before,rates,J,request},'finite bounded centered f32 fixture');
      check(name+' exact R and H enclosure',rr*da*db>=absrd*dr&&hh*ma*mb>=dh*(dm*mb+dn*ma),{R,H,minValues},'cross-multiplied represented-value enclosure');
      if(kind==='prismatic')check(name+' exact scalar mass and axis',before.every(x=>x.mass===2&&x.v.y===0&&x.v.z===0&&norm(x.w)===0),before,'linear scalar fixture only');
      const reserved=reserve(J,R,H),K0=energy(before),m0=momentum(before),oracle=signedWork(r,impulse,Hnom);
      apply(a,kind,-impulse);calls++;apply(b,kind,impulse);calls++;pairs++;
      const after=bodies.map(state),postRates=bodies.map(body=>rate(body,kind)),deltaK=energy(after)-K0,residual=deltaK-oracle.net,m1=momentum(after);
      const observed={name,n,kind,sign,mode,request,J,R,H,rates,postRates,minimums:minValues,reservedNJ:reserved.toString(),deltaK,idealWork:oracle.net,residual,exactLinearResidual:null,actualAboveIdealReserve:null,graphMatch:null};
      observations.push(observed);
      check(name+' fixed-pose mutation',after.every((x,i)=>[x.p,x.q,x.v,x.w,x.inertia,x.force,x.torque].every(finite)&&
        same(x.p,before[i].p)&&same(x.q,before[i].q)&&same(x.inertia,before[i].inertia)&&x.mass===before[i].mass&&norm(x.force)===0&&norm(x.torque)===0&&[x.v,x.w].every(z=>Object.values(z).every(k=>Math.fround(k)===k)))&&
        j.isValid()&&w.bodies.len()===2&&w.colliders.len()===2&&w.impulseJoints.len()===1&&bodies.every(body=>transverse(body,kind)<=.001),{after},'no step, pose, topology or other force change');
      check(name+' momentum and nominal delta',norm(diff(m0.linear,m1.linear))<=1e-4&&norm(diff(m0.angular,m1.angular))<=1e-4&&postRates.every((x,i)=>close(x,rates[i]+(i===0?-1:1)*impulse*(kind==='revolute'?3:.5))),{m0,m1,postRates},'bounded nominal instantaneous response');
      if(J===0)check(name+' zero impulse exact control',after.every((x,i)=>same(x.v,before[i].v)&&same(x.w,before[i].w)),{before,after},'zero rate mutation');
      if(kind==='prismatic'){
        const graph=rates.map((x,i)=>{const change=(i===0?-1:1)*impulse/2;return [Math.fround(x+Math.fround(change)),Math.fround(x+change)]});
        const graphMatch=postRates.every((x,i)=>graph[i].includes(x));
        const [a0,b0]=rates.map(exact32),[a1,b1]=postRates.map(exact32),jj=exact32(impulse),actual=a1*a1+b1*b1-a0*a0-b0*b0,ideal2=2n*jj*(b0-a0)+jj*jj,err2=2n*actual-ideal2,absErr2=err2<0n?-err2:err2;
        observed.graphMatch=graphMatch;observed.exactLinearResidual=Number(err2)/Number(2n*D32*D32);
        observed.actualAboveIdealReserve=actual*S>reserved*D32*D32;
        observed.actualDeltaKExact=Number(actual)/Number(D32*D32);
        check(name+' scalar conditional graph',graphMatch&&after.every(x=>x.v.y===0&&x.v.z===0&&norm(x.w)===0),{postRates,graph},'one of conditional rounding graphs');
        check(name+' exact linear residual enclosure',absErr2*(1n<<16n)<=2n*D32*D32,{residual:observed.exactLinearResidual,actualAboveIdealReserve:observed.actualAboveIdealReserve},'conditional 2^-16 J endpoint residual');
      }else check(name+' rotary nominal residual diagnostic',Math.abs(residual)<=1e-5,{residual,H,minimums:minValues,postRates},'frozen diagnostic only');
    }finally{release(w)}
  }
  function attempt(name,fn){try{fn()}catch(e){failures.push({name,error:String(e)})}}
  try{
    await sdk.init();check('version',sdk.version()==='0.21.0',sdk.version(),'0.21.0');
    for(const e of [-149,-148,-126,-125,-100,-64,-32,-24,-10,-1,0])for(const k of [0,.5,1,1+2**-24,1+2**-23])conversion(Math.min(1,2**e*k),'convert '+e+'/'+k);
    for(const [i,x] of [Number.MIN_VALUE,2**-150,2**-149,1-2**-53,1].entries())conversion(x,'edge '+i);
    for(const [i,x] of [NaN,Infinity,-1,1.001,'1'].entries())check('invalid magnitude '+i,rejected(()=>down32(x)),null,'rejected before effect');
    for(const n of [1,2,4])for(const kind of ['revolute','prismatic'])for(const sign of [1,-1])for(const mode of ['opposing','crossing','common','asymmetric-tie','zero','subnormal'])
      attempt(kind+n+sign+mode,()=>fixture(n,kind,sign,mode));
  }catch(e){failures.push({name:'setup',error:String(e)})}
  finally{for(const w of owned)release(w)}
  return {status:failures.length||cleanupErrors.length||owned.size?'FAIL':'PASS',cases,observations,failures,steps,worlds,pairs,calls,conversionCases,
    cleanup:{ownedRemaining:owned.size,errors:cleanupErrors}};
}

`;
let browser;
let server;
try {
  const declaration = readFileSync(
    join(root, 'node_modules/@dimforge/rapier3d-compat/dist/dynamics/rigid_body.d.ts'),
    'utf8',
  );
  for (const name of [
    'applyImpulse',
    'applyTorqueImpulse',
    'principalInertia',
    'mass',
    'localCom',
    'worldCom',
  ])
    assert.ok(declaration.includes(name + '('), name + ' missing installed declaration');
  emit(
    'INVERSE_DECLARATIONS',
    declaration
      .split('\n')
      .filter((line) =>
        /invMass|inverseMass|invInertia|inverseInertia|effective.*Inertia/i.test(line),
      ),
  );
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
    assert.equal(result.steps, 0);
    assert.equal(result.worlds, 72);
    assert.equal(result.pairs, 72);
    assert.equal(result.calls, 144);
    assert.equal(result.conversionCases, 60);
    assert.equal(result.observations.length, 72);
    assert.deepEqual(result.cleanup, { ownedRemaining: 0, errors: [] });
  }
  emit('DISPOSITION', {
    status: 'PASS',
    scope: 'PH04_6H_CONDITIONAL_NATIVE_PARAMETER_ENCLOSURE_ONLY',
    casesPerEnvironment: node.cases.length,
    worlds: node.worlds,
    pairs: node.pairs,
    steps: node.steps,
  });
} finally {
  if (browser) await browser.close();
  if (server) await new Promise((ok) => server.close(ok));
  rmSync(scratch, { recursive: true, force: true });
}
