
(()=>{"use strict";
const steps=["Application requests storage","Longhorn Manager reconciles desired state","Instance Managers start runtime processes","CSI exposes the volume to the workload","Engine replicates application I/O"];
const notes=[
"An ordinary replicated V1 RWO volume is requested through a PVC. The Kubernetes API records desired state; neither the PVC nor the API carries application block I/O.",
"Longhorn Manager is a DaemonSet of Kubernetes controllers. It reconciles Longhorn volume, engine and replica resources and coordinates scheduling and lifecycle. The Manager box is a logical group, not one process on the control-plane node.",
"On each selected worker, an Instance Manager supervises runtime engine and replica processes. The active engine for this attached RWO volume is on Worker 1, the node consuming the volume.",
"CSI handles attachment and mounting. The application accesses the resulting block device through its filesystem or raw block interface; CSI is not in the steady-state read/write path.",
"Order #1042 produces block writes. The active engine distributes writes to three participating replicas, each backed by a physical disk. The Longhorn Manager and Kubernetes API are not data-path proxies."
];
function render(a,root){
 const s=a.step, nodes=[
 {id:"control",type:"k8s.control-plane",x:14,y:8,w:550,h:116,label:"Kubernetes API resources",boundary:true},
 {id:"pvc",type:"k8s.pvc",x:35,y:48,w:225,h:60,label:"PVC",sub:"10 GiB · RWO",active:s===0,status:s===0?"active":"normal"},
 {id:"api",type:"k8s.api",x:315,y:48,w:230,h:60,label:"Kubernetes API",sub:"desired state",active:s<=1},
 {id:"mgr",type:"longhorn.manager",x:650,y:48,w:260,h:60,label:"Longhorn Manager",sub:"DaemonSet · logical group",active:s===1,status:s===1?"active":"normal"},
 {id:"csi",type:"k8s.csi",x:956,y:48,w:226,h:60,label:"CSI components",sub:"attach / mount",active:s===3,status:s===3?"active":"normal"},
 ...[0,1,2].map(i=>({id:"worker"+i,type:"k8s.node",x:14+i*394,y:151,w:384,h:319,label:"Worker "+(i+1),boundary:true})),
 {id:"app",type:"k8s.pod",x:35,y:191,w:157,h:54,label:"Database",sub:"Order #1042",active:s>=3},
 {id:"device",type:"longhorn.volume",x:220,y:191,w:157,h:54,label:"Block device",sub:"Volume A",active:s>=3},
 ...[0,1,2].map(i=>({id:"im"+i,type:"longhorn.instance-manager",x:33+i*394,y:267,w:346,h:139,label:"Instance Manager",boundary:true,active:s>=2})),
 {id:"engine",type:"longhorn.engine",x:45,y:307,w:148,h:65,label:"Engine",sub:"Volume A",active:s>=2,status:s===4?"active":"normal"},
 ...[0,1,2].map(i=>({id:"r"+i,type:"longhorn.replica",x:i===0?229:45+i*394,y:307,w:i===0?148:300,h:65,label:"Replica "+(i+1),sub:"Volume A",active:s>=2,status:s===4?"active":"normal"})),
 ...[0,1,2].map(i=>({id:"disk"+i,type:"longhorn.disk",x:113+i*394,y:416,w:185,h:44,label:"Physical disk",active:s===4}))
 ];
 const flows=[
 {path:"M260 78H314",kind:"management",active:s===0},
 {path:"M650 78H546",kind:"management",active:s===1},
 {path:"M780 108V138H207V266",kind:"management",active:s===1,label:"Reconcile / schedule",lx:780,ly:133},
 {path:"M600 138V266",kind:"management",active:s===1},
 {path:"M780 138H995V266",kind:"management",active:s===1},
 {path:"M1070 108V142H390V218H378",kind:"management",active:s===3,label:"Attach / mount",lx:1020,ly:137},
 {path:"M192 218H219",kind:"data",active:s===4},
 {path:"M298 245V255H124V306",kind:"data",active:s===4},
 {path:"M193 339H225",kind:"data",active:s===4},
 {path:"M124 372V392H591V373",kind:"data",active:s===4},
 {path:"M124 392H985V373",kind:"data",active:s===4},
 {path:"M300 372V412",kind:"data",active:s===4},
 {path:"M589 372V412",kind:"data",active:s===4},
 {path:"M983 372V412",kind:"data",active:s===4}
 ];
 return window.StorageArchitecture.render({title:"Longhorn V1 control plane versus data plane, step "+(s+1),viewBox:[0,0,1200,510],nodes,flows,legend:[{kind:"management",label:"Management / setup"},{kind:"data",label:"Application block I/O"}],legendX:32,legendY:494},root);
}
window.StorageLessons=window.StorageLessons||{};
window.StorageLessons["control-data"]={id:"control-data",title:"Control plane & data plane",steps,notes,initial:()=>({step:0}),render,controls:()=>'<div class="labctl labhint">Illustrative Longhorn V1 · ordinary replicated RWO · 3 replicas · logical controller grouping</div>',sources:["https://longhorn.io/docs/1.13.0/concepts/","https://longhorn.io/docs/1.13.0/terminology/","https://longhorn.io/docs/1.13.0/references/networking/"]};
})();
