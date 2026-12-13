// PH04.C3 B02 initializer-only proposal. NOT APPROVED / NOT RUN on Jolt.
// This file is intentionally inert on import and not registered in CI.
// Exact checker predecessor: 750dd6cd3ee5be63ebbadaa4fb7804d982bed42a, blob 22433a6a3e99c7cda52d0ff9a30ad5a8cb1c8083.
// Trusted launcher must independently verify artifact bytes, exact runtime,
// fresh worker, containment and reviewed admission before loading the candidate
// namespace and explicitly calling this function. The runtime label is not
// authentication; the host must verify it. Host-enforced timeout/exit/cleanup
// required, including on failure. No runtime permission is granted by this file.
// Candidate archive sha256 83a16ad7cee7ff29f9ffc41bc1b036716a3025a738fbdb3fafe364cb05517d19
// Selected single-thread JS sha256 c2555fa7fdc09ab079f8cdbe6faf8f2a2fea0c7fa8d078fc486101aea6e06b7e
import { manifest, verifyModulePair } from './ph04C3RuntimeParityDraft.mjs';

async function runInitializerOnly(namespace,runtime){
  if(runtime!=="node"&&runtime!=="chromium")return {runtime:"unknown",status:"FAIL",stage:"runtime",initialized:0,errors:["unsupported-runtime"],enumValues:{}};
  let initialized=0,stage="export";
  const fail=code=>({runtime,status:"FAIL",stage,initialized,errors:[code],enumValues:{}});
  try {
    const factory=namespace&&Object.getOwnPropertyDescriptor(namespace,"default")?.value;
    if(typeof factory!=="function")return fail("missing-default-initializer");
    // No alternative export, factory options, world creation or pointer operations.
    stage="initialize-A";
    const a=await factory();
    initialized++;
    stage="initialize-B";
    const b=await factory();
    initialized++;
    stage="compare";
    const report=verifyModulePair(a,b,manifest);
    return {runtime,status:report.status,stage,initialized,errors:report.errors,enumValues:report.enumValues};
  }catch{
    // Do not leak candidate exception text, pointers or retained module objects.
    return fail("exception:"+stage);
  }
}

export { runInitializerOnly };
