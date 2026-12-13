// PH04.C3 B02 draft: host-side report validation, not a launcher or admission.
// Independent host observations must be authentic, not supplied by candidate code.
// No package loading, native calls, CI registration or production import.
const ENUMS = ["EActivation_Activate","EActivation_DontActivate","EMotionQuality_Discrete","EMotionQuality_LinearCast","EMotionType_Dynamic","EMotionType_Kinematic","EMotionType_Static","EMotorState_Off","EMotorState_Position","EMotorState_PositionAndVelocity","EMotorState_Velocity"];
const GROUPS = ["EActivation_","EMotionQuality_","EMotionType_","EMotorState_"];

function keysExactly(obj,keys){
 return obj!==null&&typeof obj==="object"&&!Array.isArray(obj)&&Object.keys(obj).sort().join("\0")===keys.slice().sort().join("\0");
}

function checkWorker(runtime,observation,raw){
 const errors=[],fail=code=>errors.push(runtime+":"+code);
 // observation must be independently captured by the admitted trusted host;
 // this function cannot establish containment or authenticity by itself.
 if(!keysExactly(observation,["runtime","version","exitCode","signal","timedOut","elapsedMs","remainingTasks","oomKills","containmentVerified","cleanupVerified"]))return {errors:[runtime+":host-shape"],values:null};
 if(observation.runtime!==runtime||observation.version!==(runtime==="node"?"v24.23.0":"159.0.8154.6"))fail("runtime-identity");
 if(observation.exitCode!==0||observation.signal!==null||observation.timedOut!==false)fail("exit");
 if(!Number.isSafeInteger(observation.elapsedMs)||observation.elapsedMs<0||observation.elapsedMs>120000)fail("duration");
 if(observation.remainingTasks!==0||observation.oomKills!==0)fail("resources");
 if(observation.containmentVerified!==true||observation.cleanupVerified!==true)fail("boundary");
 if(typeof raw!=="string"||raw.length===0||raw.length>16384||!/^[\x20-\x7e]+$/.test(raw))return {errors:[...errors,runtime+":report-framing"],values:null};
 let report;
 try{report=JSON.parse(raw);}catch{return {errors:[...errors,runtime+":report-json"],values:null};}
 // Exact compact JSON.stringify framing rejects duplicate keys, alternate
 // encodings and extra data; not a general purpose JSON canonicalizer.
 if(JSON.stringify(report)!==raw)return {errors:[...errors,runtime+":report-canonical"],values:null};
 if(!keysExactly(report,["runtime","status","stage","initialized","errors","enumValues"]))return {errors:[...errors,runtime+":report-shape"],values:null};
 if(report.runtime!==runtime||report.status!=="PASS"||report.stage!=="compare"||report.initialized!==2||!Array.isArray(report.errors)||report.errors.length!==0)fail("report-state");
 if(!keysExactly(report.enumValues,ENUMS)||!ENUMS.every(k=>Number.isSafeInteger(report.enumValues[k])))return {errors:[...errors,runtime+":enum-shape"],values:null};
 for(const group of GROUPS){const v=ENUMS.filter(k=>k.startsWith(group)).map(k=>report.enumValues[k]);if(new Set(v).size!==v.length)fail("enum-alias:"+group);}
 return {errors,values:report.enumValues};
}

function assessPair(nodeObservation,nodeReport,browserObservation,browserReport){
 const a=checkWorker("node",nodeObservation,nodeReport),b=checkWorker("chromium",browserObservation,browserReport),errors=[...a.errors,...b.errors];
 if(a.values&&b.values)for(const k of ENUMS)if(a.values[k]!==b.values[k])errors.push("cross-runtime:"+k);
 return {status:errors.length?"FAIL":"PASS",errors};
}

function syntheticControls(){
 const make=(runtime)=>({observation:{runtime,version:runtime==="node"?"v24.23.0":"159.0.8154.6",exitCode:0,signal:null,timedOut:false,elapsedMs:1000,remainingTasks:0,oomKills:0,containmentVerified:true,cleanupVerified:true},report:{runtime,status:"PASS",stage:"compare",initialized:2,errors:[],enumValues:Object.fromEntries(ENUMS.map((k,i)=>[k,i]))}});
 const cases=[
 ["positive",()=>{},[]],
 ["nonzero-exit",a=>{a.observation.exitCode=1},["node:exit"]],
 ["timeout",a=>{a.observation.timedOut=true},["node:exit"]],
 ["deadline",a=>{a.observation.elapsedMs=120001},["node:duration"]],
 ["oom",a=>{a.observation.oomKills=1},["node:resources"]],
 ["remaining-tasks",a=>{a.observation.remainingTasks=1},["node:resources"]],
 ["missing-containment",a=>{a.observation.containmentVerified=false},["node:boundary"]],
 ["missing-cleanup",a=>{a.observation.cleanupVerified=false},["node:boundary"]],
 ["wrong-version",a=>{a.observation.version="v22.0.0"},["node:runtime-identity"]],
 ["one-initializer",a=>{a.report.initialized=1},["node:report-state"]],
 ["contradictory-pass",a=>{a.report.errors=["failure"]},["node:report-state"]],
 ["wrong-runtime",a=>{a.report.runtime="chromium"},["node:report-state"]],
 ["extra-report-key",a=>{a.report.extra=1},["node:report-shape"]],
 ["missing-enum",a=>{delete a.report.enumValues[ENUMS[0]]},["node:enum-shape"]],
 ["different-enum",a=>{a.report.enumValues[ENUMS[0]]=1000},["cross-runtime:"+ENUMS[0]]],
 ["alias-enum",a=>{a.report.enumValues[ENUMS[0]]=a.report.enumValues[ENUMS[1]]},["node:enum-alias:EActivation_","cross-runtime:"+ENUMS[0]]],
 ["duplicate-key",a=>{a.raw=JSON.stringify(a.report).replace('"status":"PASS"','"status":"FAIL","status":"PASS"')},["node:report-canonical"]],
 ["extra-line",a=>{a.raw=JSON.stringify(a.report)+"\n"},["node:report-framing"]],
 ["malformed-json",a=>{a.raw="{"},["node:report-json"]],
 ["oversize",a=>{a.raw="x".repeat(16385)},["node:report-framing"]]
 ];
 return cases.map(([name,mutate,expected])=>{const a=make("node"),b=make("chromium");mutate(a,b);const result=assessPair(a.observation,a.raw??JSON.stringify(a.report),b.observation,JSON.stringify(b.report));return {name,pass:JSON.stringify(result.errors)===JSON.stringify(expected)&&result.status===(expected.length?"FAIL":"PASS"),actual:result.errors};});
}

export { assessPair, syntheticControls };
