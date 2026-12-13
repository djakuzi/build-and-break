// Review-only case producer. No candidate import, launcher, filesystem or top-level execution.
// Exactly one case per disposable worker. Runtime and case selection are trusted launcher inputs.
import {createSequence,runWorldSequence,ControlledAbort,abortStages} from "./ph04C3WorldLifecycleDraft.mjs";

async function runWorldCase(initializer,request){
  if(typeof initializer!=="function"||!request||typeof request!=="object"||Array.isArray(request))throw TypeError("case request");
  const {gate,runtime}=request;
  if(!["node","chromium"].includes(runtime))throw Error("runtime");
  const keys=Object.keys(request).sort().join(",");
  if(gate==="C01"){
    if(keys!=="gate,order,repetition,runtime")throw Error("C01 request shape");
    return {gate,report:await runWorldSequence(initializer,runtime,request.order,request.repetition)};
  }
  if(gate!=="C02"||keys!=="case,gate,runtime,stage")throw Error("C02 request shape");
  const {stage}=request,variant=request.case;
  if(!["prefix","survivor"].includes(variant)||!abortStages.includes(stage)||variant==="survivor"&&stage!=="velocity")throw Error("C02 request case");
  const role=variant==="survivor"?"B":"A";
  const q=createSequence(initializer,{role,stage});
  let handle,before,after,stepped,trace;
  if(variant==="survivor"){
    handle=await q.create("A");
    before=q.sample(handle);
  }
  try{
    await q.create(role);
    throw Error("controlled abort did not occur");
  }catch(e){
    // Native faults and unexpected errors must escape to the disposable supervisor.
    if(!(e instanceof ControlledAbort)||e.role!==role||e.stage!==stage||e.cleanup?.remaining!==0||!Array.isArray(e.cleanup.trace))throw e;
    trace=[...e.cleanup.trace];
  }
  const afterAbort=q.summary();
  if(afterAbort.faulted)throw Error("faulted controlled rollback");
  if(handle){
    after=q.sample(handle);
    if(!["position","velocity"].every(k=>before[k].every((v,i)=>Object.is(v,after[k][i])))||
      before.identity!==after.identity||before.bodyCount!==after.bodyCount||before.active!==after.active)throw Error("survivor changed during abort");
    q.step(handle);stepped=q.sample(handle);
    q.dispose(handle);
  }
  const final=q.summary();
  if(final.faulted||final.outstandingOwned!==0)throw Error("controlled rollback incomplete");
  return {gate,report:{runtime,case:variant,stage,role,trace,remaining:0,afterAbort,final,
    survivor:handle?{before,after,stepped}:null}};
}
export {runWorldCase};
