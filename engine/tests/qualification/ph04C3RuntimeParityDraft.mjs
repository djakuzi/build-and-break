// PH04.C3 B02 draft — standalone review-only qualification helper.
// Evidence: exact types SHA256 dc528aa47d9b62bdad5d0243c80573d0df981ab1b2c667c10cdd3fd5b4895ab7; CI 49091676687, job 151009386373.
// No package import, initializer, native call, CI registration or production entry.
// Requires separately reviewed execution admission. Same-realm initialized modules only.
// Descriptor/identity observations cannot prove native lifetime or complete isolation.
// A PASS from syntheticControls is checker evidence only, not Jolt qualification.
const manifest = {
  "classes": [
    [
      "Body",
      [
        "GetAngularVelocity",
        "GetID",
        "GetLinearVelocity",
        "GetPosition",
        "GetRotation"
      ],
      []
    ],
    [
      "BodyCreationSettings",
      [
        "set_mAllowSleeping",
        "set_mAngularDamping",
        "set_mGravityFactor",
        "set_mLinearDamping",
        "set_mMaxAngularVelocity",
        "set_mMaxLinearVelocity",
        "set_mMotionQuality"
      ],
      [
        "mAllowSleeping",
        "mAngularDamping",
        "mGravityFactor",
        "mLinearDamping",
        "mMaxAngularVelocity",
        "mMaxLinearVelocity",
        "mMotionQuality"
      ]
    ],
    [
      "BodyID",
      [
        "GetIndex",
        "GetIndexAndSequenceNumber"
      ],
      []
    ],
    [
      "BodyInterface",
      [
        "AddBody",
        "CreateBody",
        "CreateConstraint",
        "DestroyBody",
        "GetLinearVelocity",
        "GetMotionQuality",
        "GetPosition",
        "GetRotation",
        "RemoveBody",
        "SetLinearVelocity",
        "SetMotionQuality"
      ],
      []
    ],
    [
      "BroadPhaseLayer",
      [],
      []
    ],
    [
      "BroadPhaseLayerInterfaceTable",
      [
        "MapObjectToBroadPhaseLayer"
      ],
      []
    ],
    [
      "Constraint",
      [
        "AddRef",
        "GetRefCount",
        "Release"
      ],
      []
    ],
    [
      "ContactListenerJS",
      [
        "OnContactAdded",
        "OnContactPersisted",
        "OnContactRemoved",
        "OnContactValidate"
      ],
      []
    ],
    [
      "HingeConstraint",
      [
        "GetMotorSettings",
        "GetTotalLambdaMotor",
        "SetLimits",
        "SetMotorState",
        "SetTargetAngularVelocity"
      ],
      []
    ],
    [
      "HingeConstraintSettings",
      [
        "set_mHingeAxis1",
        "set_mHingeAxis2",
        "set_mLimitsMax",
        "set_mLimitsMin",
        "set_mMotorSettings",
        "set_mNormalAxis1",
        "set_mNormalAxis2",
        "set_mPoint1",
        "set_mPoint2"
      ],
      [
        "mHingeAxis1",
        "mHingeAxis2",
        "mLimitsMax",
        "mLimitsMin",
        "mMotorSettings",
        "mNormalAxis1",
        "mNormalAxis2",
        "mPoint1",
        "mPoint2"
      ]
    ],
    [
      "JoltInterface",
      [
        "GetPhysicsSystem",
        "Step"
      ],
      []
    ],
    [
      "JoltSettings",
      [
        "set_mBroadPhaseLayerInterface",
        "set_mMaxBodies",
        "set_mMaxBodyPairs",
        "set_mMaxContactConstraints",
        "set_mMaxWorkerThreads",
        "set_mObjectLayerPairFilter",
        "set_mObjectVsBroadPhaseLayerFilter"
      ],
      [
        "mBroadPhaseLayerInterface",
        "mMaxBodies",
        "mMaxBodyPairs",
        "mMaxContactConstraints",
        "mMaxWorkerThreads",
        "mObjectLayerPairFilter",
        "mObjectVsBroadPhaseLayerFilter"
      ]
    ],
    [
      "MotorSettings",
      [
        "set_mMaxForceLimit",
        "set_mMaxTorqueLimit",
        "set_mMinForceLimit",
        "set_mMinTorqueLimit"
      ],
      [
        "mMaxForceLimit",
        "mMaxTorqueLimit",
        "mMinForceLimit",
        "mMinTorqueLimit"
      ]
    ],
    [
      "ObjectLayerPairFilterTable",
      [
        "EnableCollision"
      ],
      []
    ],
    [
      "ObjectVsBroadPhaseLayerFilterTable",
      [],
      []
    ],
    [
      "PhysicsSystem",
      [
        "AddConstraint",
        "GetBodyInterface",
        "GetContactListener",
        "RemoveConstraint",
        "RestoreState",
        "SaveState",
        "SetContactListener",
        "SetGravity"
      ],
      []
    ],
    [
      "Quat",
      [
        "GetW",
        "GetX",
        "GetY",
        "GetZ"
      ],
      []
    ],
    [
      "RVec3",
      [
        "GetX",
        "GetY",
        "GetZ"
      ],
      []
    ],
    [
      "Shape",
      [
        "AddRef",
        "GetRefCount",
        "Release"
      ],
      []
    ],
    [
      "SliderConstraint",
      [
        "GetMotorSettings",
        "GetTotalLambdaMotor",
        "SetLimits",
        "SetMotorState",
        "SetTargetVelocity"
      ],
      []
    ],
    [
      "SliderConstraintSettings",
      [
        "set_mLimitsMax",
        "set_mLimitsMin",
        "set_mMotorSettings",
        "set_mNormalAxis1",
        "set_mNormalAxis2",
        "set_mPoint1",
        "set_mPoint2",
        "set_mSliderAxis1",
        "set_mSliderAxis2"
      ],
      [
        "mLimitsMax",
        "mLimitsMin",
        "mMotorSettings",
        "mNormalAxis1",
        "mNormalAxis2",
        "mPoint1",
        "mPoint2",
        "mSliderAxis1",
        "mSliderAxis2"
      ]
    ],
    [
      "SphereShape",
      [],
      []
    ],
    [
      "StateRecorderImpl",
      [
        "Clear",
        "IsEqual",
        "Rewind"
      ],
      []
    ],
    [
      "Vec3",
      [
        "GetX",
        "GetY",
        "GetZ"
      ],
      []
    ]
  ],
  "functions": [
    "castObject",
    "destroy",
    "getPointer",
    "wrapPointer",
    "getCache"
  ],
  "enums": [
    "EActivation_Activate",
    "EActivation_DontActivate",
    "EMotionQuality_Discrete",
    "EMotionQuality_LinearCast",
    "EMotionType_Dynamic",
    "EMotionType_Kinematic",
    "EMotionType_Static",
    "EMotorState_Off",
    "EMotorState_Position",
    "EMotorState_PositionAndVelocity",
    "EMotorState_Velocity"
  ],
  "enumGroups": [
    "EMotionQuality_",
    "EMotionType_",
    "EActivation_",
    "EMotorState_"
  ]
};

function inspectModule(ns,manifest) {
 const errors=[],values=Object.create(null);
 function own(o,k){return o!=null?Object.getOwnPropertyDescriptor(o,k)?.value:undefined;}
 function find(o,k){for(let p=o;p&&p!==Object.prototype&&p!==Function.prototype;p=Object.getPrototypeOf(p)){const d=Object.getOwnPropertyDescriptor(p,k);if(d)return d;}return null;}
 if(!ns||typeof ns!=="object")return {errors:["module-shape"],values};
 for(const [name,methods,props] of manifest.classes){
   const C=own(ns,name);
   if(typeof C!=="function"||!C.prototype){errors.push(name+":class");continue;}
   // Exact 1.1.2 glue (byte offset 2663058): getCache(C) reads C.pEa.
   // Observe the data property only; do not call getCache or mutate caches.
   const cache=own(C,"pEa");
   if(!cache||typeof cache!=="object"||Object.getPrototypeOf(cache)!==Object.prototype)errors.push(name+":cache-shape");
   for(const k of methods)if(typeof find(C.prototype,k)?.value!=="function")errors.push(name+"."+k+":method");
   for(const k of props){const d=find(C.prototype,k);if(typeof d?.get!=="function"||typeof d?.set!=="function")errors.push(name+"."+k+":accessor");}
 }
 for(const k of manifest.functions)if(typeof own(ns,k)!=="function")errors.push(k+":function");
 for(const k of manifest.enums){const val=own(ns,k);if(!Number.isSafeInteger(val))errors.push(k+":enum");else values[k]=val;}
 for(const g of manifest.enumGroups){const keys=manifest.enums.filter(k=>k.startsWith(g));if(keys.every(k=>Object.hasOwn(values,k))&&new Set(keys.map(k=>values[k])).size!==keys.length)errors.push(g+":alias");}
 const heap=own(ns,"HEAPU8");
 if(!(heap instanceof Uint8Array)||!(heap.buffer instanceof ArrayBuffer)||heap.byteOffset!==0||heap.byteLength===0||heap.byteLength!==heap.buffer.byteLength)errors.push("heap-shape");
 return {errors,values};
}

function verifyModulePair(a,b,manifest){
 const left=inspectModule(a,manifest),right=inspectModule(b,manifest);
 const errors=[...left.errors.map(x=>"A:"+x),...right.errors.map(x=>"B:"+x)];
 if(a===b)errors.push("same-module");
 if(!errors.length){
   // Trusted same-realm executor only; no pointer dereference or cache mutation.
   const aa=Object.getOwnPropertyDescriptor(a,"HEAPU8").value;
   const bb=Object.getOwnPropertyDescriptor(b,"HEAPU8").value;
   if(aa===bb)errors.push("same-view");
   if(aa.buffer===bb.buffer)errors.push("same-buffer");
   for(const [name] of manifest.classes){
     const x=Object.getOwnPropertyDescriptor(a,name).value,y=Object.getOwnPropertyDescriptor(b,name).value;
     if(x===y||x.prototype===y.prototype)errors.push("shared-class:"+name);
     if(Object.getOwnPropertyDescriptor(x,"pEa").value===Object.getOwnPropertyDescriptor(y,"pEa").value)errors.push("shared-cache:"+name);
   }
   // Also reject aliases across DIFFERENT class names in the other module.
   const leftCaches=new Set(manifest.classes.map(([name])=>Object.getOwnPropertyDescriptor(Object.getOwnPropertyDescriptor(a,name).value,"pEa").value));
   for(const [name] of manifest.classes){
     const x=Object.getOwnPropertyDescriptor(a,name).value;
     const y=Object.getOwnPropertyDescriptor(b,name).value;
     const cache=Object.getOwnPropertyDescriptor(y,"pEa").value;
     if(leftCaches.has(cache)&&Object.getOwnPropertyDescriptor(x,"pEa").value!==cache)errors.push("cross-class-cache:"+name);
   }
   for(const key of manifest.enums)if(left.values[key]!==right.values[key])errors.push("enum-mismatch:"+key);
 }
 return {status:errors.length?"FAIL":"PASS",errors,enumValues:left.values};
}

function compareRuntimeReports(node,browser,manifest){
 if(node?.status!=="PASS"||browser?.status!=="PASS")return ["runtime-report-failed"];
 const errors=[];
 for(const [label,report] of [["node",node],["browser",browser]]){
   if(!Array.isArray(report.errors)||report.errors.length!==0)errors.push(label+":inconsistent-pass");
   for(const group of manifest.enumGroups){
     const vals=manifest.enums.filter(k=>k.startsWith(group)).map(k=>report.enumValues?.[k]);
     if(vals.every(Number.isSafeInteger)&&new Set(vals).size!==vals.length)errors.push(label+":enum-alias:"+group);
   }
 }
 return [...errors,...manifest.enums.filter(k=>!Number.isSafeInteger(node.enumValues?.[k])||node.enumValues[k]!==browser.enumValues?.[k]).map(k=>"runtime-enum-mismatch:"+k)];
}

function syntheticControls(manifest){
 function make(){const ns={};for(const [n,methods,props] of manifest.classes){const C=function(){};C.pEa={};for(const k of methods)Object.defineProperty(C.prototype,k,{value:function(){},configurable:true});for(const k of props)Object.defineProperty(C.prototype,k,{get(){throw Error("getter must not execute")},set(){throw Error("setter must not execute")},configurable:true});ns[n]=C;}for(const k of manifest.functions)ns[k]=()=>{};manifest.enums.forEach((k,i)=>ns[k]=i);ns.HEAPU8=new Uint8Array(64);return ns;}
 const cases=[
 ["positive",()=>{},[]],
 ["same namespace",(a,b)=>[a,a],["same-module"]],
 ["same heap buffer",(a,b)=>{b.HEAPU8=new Uint8Array(a.HEAPU8.buffer)},["same-buffer"]],
 ["same heap view",(a,b)=>{b.HEAPU8=a.HEAPU8},["same-view","same-buffer"]],
 ["shared constructor",(a,b)=>{b.BodyID=a.BodyID},["shared-class:BodyID","shared-cache:BodyID"]],
 ["shared prototype",(a,b)=>{b.BodyID.prototype=a.BodyID.prototype},["shared-class:BodyID"]],
 ["shared cache",(a,b)=>{b.BodyID.pEa=a.BodyID.pEa},["shared-cache:BodyID"]],
 ["cross-class cache",(a,b)=>{b.BodyID.pEa=a.Vec3.pEa},["cross-class-cache:BodyID"]],
 ["missing cache",(a,b)=>{delete b.BodyID.pEa},["B:BodyID:cache-shape"]],
 ["cache accessor",(a,b)=>{Object.defineProperty(b.BodyID,"pEa",{get(){throw Error("must not invoke")}})},["B:BodyID:cache-shape"]],
 ["missing API",(a,b)=>{delete b.JoltInterface},["B:JoltInterface:class"]],
 ["wrong enum",(a,b)=>{b.EActivation_Activate=1000},["enum-mismatch:EActivation_Activate"]],
 ["alias enum",(a,b)=>{b.EMotionType_Static=b.EMotionType_Dynamic},["B:EMotionType_:alias"]],
 ["heap accessor",(a,b)=>{Object.defineProperty(b,"HEAPU8",{get(){throw Error("must not invoke")}})},["B:heap-shape"]],
 ["subview",(a,b)=>{b.HEAPU8=b.HEAPU8.subarray(1)},["B:heap-shape"]]
 ];
 const results=cases.map(([name,mutate,expected])=>{let a=make(),b=make();const pair=mutate(a,b);if(pair)[a,b]=pair;const actual=verifyModulePair(a,b,manifest).errors;return{name,pass:JSON.stringify(actual)===JSON.stringify(expected),actual};});
 const p=verifyModulePair(make(),make(),manifest);
 const changed={status:"PASS",errors:[],enumValues:{...p.enumValues,EActivation_Activate:1000}};
 const alias={status:"PASS",errors:[],enumValues:{...p.enumValues,EMotionType_Static:p.enumValues.EMotionType_Dynamic}};
 const falsePass={...p,errors:["unresolved"]};
 for(const [name,actual,expected] of [
 ["cross-runtime match",compareRuntimeReports(p,p,manifest),[]],
 ["cross-runtime mismatch",compareRuntimeReports(p,changed,manifest),["runtime-enum-mismatch:EActivation_Activate"]],
 ["cross-runtime failure",compareRuntimeReports(p,{status:"FAIL"},manifest),["runtime-report-failed"]],
 ["cross-runtime aliased enums",compareRuntimeReports(alias,alias,manifest),["node:enum-alias:EMotionType_","browser:enum-alias:EMotionType_"]],
 ["cross-runtime contradictory PASS",compareRuntimeReports(p,falsePass,manifest),["browser:inconsistent-pass"]]
 ])results.push({name,pass:JSON.stringify(actual)===JSON.stringify(expected),actual});
 return results;
}

export { manifest, inspectModule, verifyModulePair, compareRuntimeReports, syntheticControls };
