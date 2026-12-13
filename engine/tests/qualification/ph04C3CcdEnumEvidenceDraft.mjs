// CCD enum evidence preparation only. No candidate import, initialization at
// module scope, world construction or launcher. Actual execution requires a
// separate reviewed initializer-only lease or explicitly approved CCD admission.
// The host must bind report bytes to independently observed artifact/runtime,
// process isolation and successful cleanup. This module cannot authenticate them.
const sourcePin=Object.freeze({
  nativeCommit:'1a14e5e68d25c425a70fd1f04dcad21339176615',
  motionQualityBlob:'6d944bda91cbc80741efce4aa406964626816f4e',
  bindingCommit:'4a180925b90660a19b75ae576bd8abca6673bf71',
  idlBlob:'449268b61b88f7456853da7ea639dd043d8ce59b'
});
const candidateSha256='c2555fa7fdc09ab079f8cdbe6faf8f2a2fea0c7fa8d078fc486101aea6e06b7e';
const runtimeVersions=Object.freeze({node:'v24.23.0',chromium:'159.0.8154.6'});
const expected=Object.freeze({discrete:0,linearCast:1});
const fields=Object.freeze({discrete:'EMotionQuality_Discrete',linearCast:'EMotionQuality_LinearCast'});
const MAX_BYTES=4096;
const exact=(x,k)=>x!==null&&typeof x==='object'&&!Array.isArray(x)&&
  Object.keys(x).length===k.length&&k.every(n=>Object.hasOwn(x,n));
function requireThat(ok,label){if(!ok)throw Error(label);}
function readValues(module){
  requireThat(module!==null&&typeof module==='object','namespace');
  return Object.fromEntries(Object.entries(fields).map(([k,name])=>{
    const d=Object.getOwnPropertyDescriptor(module,name);
    requireThat(d&&Object.hasOwn(d,'value')&&Number.isSafeInteger(d.value)&&d.value>=0&&d.value<=0x7fffffff,'enum:'+name);
    return [k,d.value];
  }));
}
// A one-shot runner observes two initializations, not two worlds. Do not retry
// on failure. Process teardown must be enforced by an external supervisor.
function createEnumProbe(){
  let used=false;
  return async(initializer,runtime)=>{
    requireThat(!used,'probe-consumed');
    used=true;
    requireThat(typeof initializer==='function'&&Object.hasOwn(runtimeVersions,runtime),'probe-input');
    const a=await initializer(), first=readValues(a);
    const b=await initializer(), second=readValues(b);
    requireThat(a!==b,'module-alias');
    const after=readValues(a);
    return JSON.stringify({schema:'PH04_CCD_ENUM_OBSERVATION_V1',runtime,first,second,after,
      distinctNamespaces:true,worldsCreated:0,scope:'INITIALIZER_ENUM_ONLY'});
  };
}
function inspectEnumReports(rawByRuntime){
  requireThat(exact(rawByRuntime,['node','chromium']),'runtime-inventory');
  const map={},diagnostics=[];
  for(const runtime of Object.keys(runtimeVersions)){
    const raw=rawByRuntime[runtime];
    requireThat(typeof raw==='string'&&raw.length>0&&raw.length<=MAX_BYTES&&/^[\x20-\x7e]+$/.test(raw),'frame:'+runtime);
    const r=JSON.parse(raw);
    requireThat(JSON.stringify(r)===raw,'canonical:'+runtime);
    requireThat(exact(r,['schema','runtime','first','second','after','distinctNamespaces','worldsCreated','scope'])&&
      r.schema==='PH04_CCD_ENUM_OBSERVATION_V1'&&r.runtime===runtime&&
      r.distinctNamespaces===true&&r.worldsCreated===0&&r.scope==='INITIALIZER_ENUM_ONLY','shape:'+runtime);
    for(const k of ['first','second','after']){
      const p=r[k];
      requireThat(exact(p,['discrete','linearCast'])&&Object.values(p).every(v=>Number.isSafeInteger(v)&&v>=0&&v<=0x7fffffff)&&
        p.discrete!==p.linearCast,'pair:'+runtime+':'+k);
      if(p.discrete!==expected.discrete||p.linearCast!==expected.linearCast)diagnostics.push(runtime+':'+k+':source-value-mismatch');
      if(p.discrete!==r.first.discrete||p.linearCast!==r.first.linearCast)diagnostics.push(runtime+':'+k+':initialization-drift');
    }
    map[runtime]={...r.first};
  }
  if(map.node.discrete!==map.chromium.discrete||map.node.linearCast!==map.chromium.linearCast)diagnostics.push('cross-runtime-mismatch');
  return {status:diagnostics.length?'ENUM_OBSERVATIONS_MISMATCH':'ENUM_OBSERVATIONS_MATCH_SOURCE',
    map,diagnostics,sourcePin,candidateSha256,runtimeVersions,
    provenance:'EXTERNAL_VERIFICATION_REQUIRED',nativeQualification:'NOT_ESTABLISHED'};
}
export {createEnumProbe,inspectEnumReports,sourcePin,candidateSha256,runtimeVersions,MAX_BYTES};
