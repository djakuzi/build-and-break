import assert from 'node:assert/strict';
import { pathToFileURL } from 'node:url';
import { join } from 'node:path';

const packageRoot = process.env.ABSOLUTE_RAPIER_PACKAGE;
assert.ok(packageRoot, 'ABSOLUTE_RAPIER_PACKAGE');
const R = (await import(pathToFileURL(join(packageRoot, 'dist/rapier.mjs')))).default;
const build = await import(pathToFileURL(join(packageRoot, 'dist/build-info.mjs')));
const buildInfo = build.buildInfo;
await R.init();

const v = (x=0,y=0,z=0)=>({x,y,z});
const add=(a,b)=>v(a.x+b.x,a.y+b.y,a.z+b.z);
const sub=(a,b)=>v(a.x-b.x,a.y-b.y,a.z-b.z);
const mul=(a,s)=>v(a.x*s,a.y*s,a.z*s);
const cross=(a,b)=>v(a.y*b.z-a.z*b.y,a.z*b.x-a.x*b.z,a.x*b.y-a.y*b.x);
const norm=a=>Math.hypot(a.x,a.y,a.z);
const rotate=(q,p)=>{
  const tx=2*(q.y*p.z-q.z*p.y),ty=2*(q.z*p.x-q.x*p.z),tz=2*(q.x*p.y-q.y*p.x);
  return v(p.x+q.w*tx+q.y*tz-q.z*ty,p.y+q.w*ty+q.z*tx-q.x*tz,p.z+q.w*tz+q.x*ty-q.y*tx);
};
const angularMomentum=s=>{
  const q=s.rotation, wLocal=rotate({x:-q.x,y:-q.y,z:-q.z,w:q.w},s.angvel);
  return rotate(q,v((2/3)*wLocal.x,(14/3)*wLocal.y,(14/3)*wLocal.z));
};
const state=b=>({position:b.translation(),rotation:b.rotation(),linvel:b.linvel(),angvel:b.angvel()});
const dist=(a,b)=>norm(sub(a,b));

function runCase(n,reverse,clustering){
  const world=new R.World(v());
  world.timestep=1/(60*n);
  world.numSolverIterations=4;
  world.maxCcdSubsteps=1;
  world.integrationParameters.contactClustering=clustering;
  assert.equal(world.integrationParameters.contactClustering,clustering);
  const floorBodyDesc=R.RigidBodyDesc.fixed().setTranslation(0,-.5,0);
  const dynamicDesc=R.RigidBodyDesc.dynamic().setTranslation(0,.6,0).setLinvel(0,-2,0).setGravityScale(0).setCanSleep(false);
  let floorBody,body,floor,left,right;
  if(reverse){
    body=world.createRigidBody(dynamicDesc);
    left=world.createCollider(R.ColliderDesc.cuboid(.5,.5,.5).setTranslation(-1,0,0).setDensity(2).setFriction(0).setRestitution(0),body);
    right=world.createCollider(R.ColliderDesc.cuboid(.5,.5,.5).setTranslation(1,0,0).setDensity(2).setFriction(0).setRestitution(0),body);
    floorBody=world.createRigidBody(floorBodyDesc);
    floor=world.createCollider(R.ColliderDesc.cuboid(4,.5,4).setDensity(0).setFriction(0).setRestitution(0),floorBody);
  }else{
    floorBody=world.createRigidBody(floorBodyDesc);
    floor=world.createCollider(R.ColliderDesc.cuboid(4,.5,4).setDensity(0).setFriction(0).setRestitution(0),floorBody);
    body=world.createRigidBody(dynamicDesc);
    left=world.createCollider(R.ColliderDesc.cuboid(.5,.5,.5).setTranslation(-1,0,0).setDensity(2).setFriction(0).setRestitution(0),body);
    right=world.createCollider(R.ColliderDesc.cuboid(.5,.5,.5).setTranslation(1,0,0).setDensity(2).setFriction(0).setRestitution(0),body);
  }
  const before=state(body);
  const impulses={plus:v(),minus:v()};
  const moments={plusPre:v(),plusPost:v(),minusPre:v(),minusPost:v()};
  const geometryCounts=[],geometrySolverCounts=[],solverCounts=[],solverDistances=[];
  const pointSamples=[];
  try{
    for(let step=0;step<30*n;step++){
      const pre=state(body);
      world.step();
      const post=state(body);
      const q=post.rotation, q0=pre.rotation;
      const comPre=pre.position,comPost=post.position;
      for(const [child,offset,label] of [[left,-1,'left'],[right,1,'right']]){
        world.contactPair(floor,child,(m,flipped)=>{
          const normal=m.normal();
          const gc=m.numContacts(),sc=m.numSolverContacts();
          geometryCounts.push(gc);geometrySolverCounts.push(sc);
          const geomWorld=[];
          for(let i=0;i<gc;i++){
            const p1=m.localContactPoint1(i),p2=m.localContactPoint2(i);
            const local=flipped?p1:p2;
            assert.ok(local && Number.isFinite(local.x+local.y+local.z));
            const j=m.contactImpulse(i);
            assert.ok(Number.isFinite(j)&&j>=0);
            const localBody=add(local,v(offset,0,0));
            const prePoint=add(pre.position,rotate(q0,localBody));
            const postPoint=add(post.position,rotate(q,localBody));
            geomWorld.push(postPoint);
            const nvec=v(normal.x,normal.y,normal.z);
            for(const sign of [1,-1]){
              const impulse=mul(nvec,j*sign);
              const key=sign===1?'plus':'minus';
              impulses[key]=add(impulses[key],impulse);
              moments[key+'Pre']=add(moments[key+'Pre'],cross(sub(prePoint,comPre),impulse));
              moments[key+'Post']=add(moments[key+'Post'],cross(sub(postPoint,comPost),impulse));
            }
            if(j>0&&pointSamples.length<16)pointSamples.push({step:step+1,child:label,flipped,normal:nvec,impulse:j,local,geometryWorld:postPoint,geometricCount:gc,solverCount:sc});
          }
          const solver=[];
          for(let i=0;i<sc;i++){const p=m.solverContactPoint(i);if(p)solver.push(v(p.x,p.y,p.z));}
          if(solver.length)for(const p of geomWorld)solverDistances.push(Math.min(...solver.map(s=>dist(p,s))));
        });
        world.solverContactPair(floor,child,(m,flipped)=>{
          const count=m.numSolverContacts();solverCounts.push(count);
          for(let i=0;i<count;i++){const p=m.solverContactPoint(i);assert.ok(p&&Number.isFinite(p.x+p.y+p.z));}
        });
      }
    }
    const after=state(body),deltaP=mul(sub(after.linvel,before.linvel),4),deltaL=sub(angularMomentum(after),angularMomentum(before));
    const linearResiduals={plus:norm(sub(impulses.plus,deltaP)),minus:norm(sub(impulses.minus,deltaP))};
    const sign=linearResiduals.plus<=linearResiduals.minus?'plus':'minus';
    const preMoment=moments[sign+'Pre'],postMoment=moments[sign+'Post'];
    return {n,reverse,clustering,worlds:1,steps:30*n,before,after,deltaP,deltaL,impulses,linearResiduals,selectedSign:sign,preMoment,postMoment,preMomentResidual:norm(sub(preMoment,deltaL)),postMomentResidual:norm(sub(postMoment,deltaL)),geometryCounts,geometrySolverCounts,solverCounts,solverDistanceRange:solverDistances.length?{min:Math.min(...solverDistances),max:Math.max(...solverDistances)}:null,pointSamples};
  }finally{world.free();}
}

const cases=[];
for(const clustering of [true,false])for(const n of [1,2,4])for(const reverse of [false,true])cases.push(runCase(n,reverse,clustering));
assert.equal(cases.length,12);
const report={status:'PROBE_COMPLETE',package:buildInfo,cases};
console.log('ABSOLUTE_RAPIER_MOMENT_PROBE '+JSON.stringify(report));
