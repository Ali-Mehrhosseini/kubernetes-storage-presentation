
(()=>{"use strict";
const steps=["Application requests storage","Longhorn Manager reconciles desired state","Instance Managers start runtime processes","CSI exposes the volume to the workload","Engine replicates application I/O"];
const notes=[
"An ordinary replicated V1 RWO volume is requested through a PVC. The Kubernetes API records desired state; neither the PVC nor the API carries application block I/O.",
"Longhorn Manager is a DaemonSet of Kubernetes controllers. It reconciles Longhorn volume, engine and replica resources and coordinates scheduling and lifecycle. The Manager box is a logical group, not one process on the control-plane node.",
"On each selected worker, an Instance Manager supervises runtime engine and replica processes. The active engine for this attached RWO volume is on Worker 1, the node consuming the volume.",
"CSI handles attachment and mounting. The application accesses the resulting block device through its filesystem or raw block interface; CSI is not in the steady-state read/write path.",
"Order #1042 produces block writes. The active engine distributes writes to three participating replicas, each backed by a physical disk. The Longhorn Manager and Kubernetes API are not data-path proxies."
];

const N=(id,type,x,y,w,h,label,sub,extra={})=>({id,type,x,y,w,h,label,...(sub?{sub}:{}),...extra});
const F=(id,from,to,path,layer,label,lx,ly)=>({id,from,to,path,layer,kind:layer==="data"?"data":"management",...(label?{label,lx,ly}:{})});
const boundary=(id,type,x,y,w,h,label)=>N(id,type,x,y,w,h,label,null,{boundary:true});
const worker=(i,x,y,w,h)=>boundary("worker"+i,"k8s.node",x,y,w,h,"Worker "+(i+1));
const im=(i,x,y,w,h)=>boundary("im"+i,"longhorn.instance-manager",x,y,w,h,"Instance Manager");
const replica=(i,x,y,w,h)=>N("r"+i,"longhorn.replica",x,y,w,h,"Replica "+(i+1),"Volume A",{iconSize:w<190?30:32});
const disk=(i,x,y,w,h)=>N("disk"+i,"longhorn.disk",x,y,w,h,"Physical disk",null,{iconSize:30});
const app=(x,y,w,h)=>N("app","k8s.pod",x,y,w,h,"Database","Order #1042");
const device=(x,y,w,h)=>N("device","longhorn.volume",x,y,w,h,"Block device","Volume A",{iconSize:w<190?30:32});
const engine=(x,y,w,h)=>N("engine","longhorn.engine",x,y,w,h,"Engine","Volume A");
const api=(x,y,w,h)=>N("api","k8s.api",x,y,w,h,"Kubernetes API","desired state");
const pvc=(x,y,w,h)=>N("pvc","k8s.pvc",x,y,w,h,"PVC","10 GiB · RWO");
const manager=(x,y,w,h)=>N("mgr","longhorn.manager",x,y,w,h,"Longhorn Manager","DaemonSet · logical group");
const csi=(x,y,w,h)=>N("csi","k8s.csi",x,y,w,h,"CSI components","attach / mount");
function scene(id,nodes,flows,viewBox=[0,0,1200,510]){
 return {sceneId:id,title:"Longhorn V1 — "+id,viewBox,nodes,flows};
}
// Each scene answers one question. Stable semantic IDs keep source identity
// across compositions; omitted nodes and links are not rendered at all.
function request(){
 return scene("request",[
  boundary("control","k8s.control-plane",80,65,880,230,"Kubernetes API resources"),
  pvc(115,145,320,100),api(605,145,320,100)
 ],[F("request","pvc","api","M435 195H604","management")],[40,20,960,330]);
}
function reconcile(){
 const nodes=[boundary("control","k8s.control-plane",100,14,390,136,"Kubernetes API resources"),api(130,61,330,75),manager(680,61,400,75)];
 [0,1,2].forEach(i=>{const x=18+i*394;nodes.push(worker(i,x,266,376,200),im(i,x+24,330,318,112))});
 // Separate manager ports; route down the right-hand worker gutter,
 // never through the worker or instance-manager headings.
 const source=[740,880,1020],lanes=[182,204,182];
 return scene("reconcile",nodes,[
  F("api-reconcile","mgr","api","M680 98H461","management"),
  ...[0,1,2].map(i=>{const x=18+i*394;return F("schedule"+i,"mgr","im"+i,"M"+source[i]+" 136V"+lanes[i]+"H"+(x+364)+"V390H"+(x+343),"management")})
 ]);
}
function runtime(){
 const nodes=[];
 [0,1,2].forEach(i=>{const x=18+i*394;nodes.push(worker(i,x,60,376,385),im(i,x+18,136,340,270));
  if(i===0){nodes.push(engine(x+45,190,286,80),replica(i,x+45,300,286,80))}
  else nodes.push(replica(i,x+45,245,286,90));
 });
 return scene("runtime",nodes,[]);
}
function attachment(){
 return scene("attachment",[
  csi(330,20,340,85),worker(0,55,175,890,220),
  app(95,255,320,100),device(585,255,320,100)
 ],[F("attach","csi","device","M500 105V140H745V254","attachment")],[0,0,1000,430]);
}
// Common lower architecture geometry for the focus and overview scenes.
// Header bands, remote-replication corridors, side gutters and disk lanes
// are reserved separately. Worker containment and component IDs are stable.
function workerInventory(base){
 const nodes=[];
 for(let i=0;i<3;i++){
  const x=14+i*394;
  nodes.push(worker(i,x,base,384,370),im(i,x+19,base+133,330,170));
  if(i===0){
   nodes.push(app(30,base+45,157,60),device(212,base+45,168,60),engine(45,base+215,145,65),replica(0,225,base+215,135,65),disk(0,205,base+315,185,44));
  }else{
   nodes.push(replica(i,x+31,base+215,300,65),disk(i,x+88,base+315,186,44));
  }
 }
 return nodes;
}
function dataRoutes(b){
 // The two remote replicas receive independent writes through distinct
 // top ports and corridors. Disk writes leave bottom ports, never the
 // same segment as a network input. No implied common bus.
 return [
  F("app-device","app","device","M187 "+(b+75)+"H211","data"),
  F("device-engine","device","engine","M296 "+(b+105)+"V"+(b+115)+"H25V"+(b+247)+"H44","data"),
  F("engine-r0","engine","r0","M190 "+(b+247)+"H224","data"),
  F("engine-r1","engine","r1","M150 "+(b+215)+"V"+(b+200)+"H589V"+(b+214),"data"),
  F("engine-r2","engine","r2","M90 "+(b+215)+"V"+(b+184)+"H983V"+(b+214),"data"),
  ...[0,1,2].map(i=>F("disk"+i,"r"+i,"disk"+i,"M"+[297,589,983][i]+" "+(b+280)+"V"+(b+314),"data"))
 ];
}
function data(){
 const base=22;
 return scene("data",workerInventory(base),dataRoutes(base),[0,0,1200,420]);
}
// Complete source inventory, with relationships optional and static.
function overview(){
 const b=175;
 const nodes=[
  boundary("control","k8s.control-plane",14,8,550,116,"Kubernetes API resources"),pvc(35,48,225,60),api(315,48,230,60),manager(650,48,260,60),csi(956,48,226,60),
  ...workerInventory(b)
 ];
 const source=[730,780,830],lane=[135,149,135];
 const flows=[
  F("request","pvc","api","M260 78H314","management"),
  F("api-reconcile","mgr","api","M650 78H546","management"),
  ...[0,1,2].map(i=>{const x=14+i*394;return F("schedule"+i,"mgr","im"+i,"M"+source[i]+" 108V"+lane[i]+"H"+(x+375)+"V"+(b+182)+"H"+(x+350),"management")}),
  F("attach","csi","device","M1070 108V160H389V"+(b+75)+"H381","attachment"),
  ...dataRoutes(b)
 ];
 return scene("overview",nodes,flows,[0,0,1200,580]);
}
const scenes=[request,reconcile,runtime,attachment,data];
const layers={structure:"Structure only",management:"Management / setup",attachment:"Attachment / mount",data:"Application block I/O"};
function render(a,root){
 const arch=window.StorageArchitecture;
 const model=a.overview?overview():scenes[a.step]();
 const selected=a.overview?(a.layer==="structure"?[]:[a.layer]):null;
 const filtered=arch.selectScene(model,{layers:selected,animate:!a.overview});
 if(!a.overview)filtered.nodes=filtered.nodes.map(n=>!n.boundary&&n.w>=280&&n.h>=75?{...n,titleSize:24,subSize:18,iconSize:40,iconGap:16}:n);
 // Static overview labels describe structural placement, not current activity.
 if(a.overview&&a.layer!=="structure"){
  filtered.legend=[{kind:a.layer==="data"?"data":"management",label:layers[a.layer]}];filtered.legendX=24;filtered.legendY=565;
 }
 return arch.render(filtered,root);
}
function controls(a){
 const button=(action,value,label,pressed)=>'<button type="button" data-lesson-action="'+action+'" data-value="'+value+'" aria-pressed="'+pressed+'" class="'+(pressed?'picked':'')+'">'+label+'</button>';
 return '<div class="labctl" role="group" aria-label="Architecture view">'+button("view","focus","Current step",!a.overview)+button("view","overview","Full overview",a.overview)+(a.overview?'<span>Relationships:</span>'+Object.entries(layers).map(([v,l])=>button("layer",v,l,a.layer===v)).join(""):"")+'</div>';
}
function onAction(a,action,value){
 if(action==="view"&&["focus","overview"].includes(value)){a.overview=value==="overview";if(a.overview)a.layer="structure"}
 if(action==="layer"&&a.overview&&Object.hasOwn(layers,value))a.layer=value;
}
window.StorageLessons=window.StorageLessons||{};
window.StorageLessons["control-data"]={id:"control-data",title:"Control plane & data plane",steps,notes,initial:()=>({step:0,overview:false,layer:"structure"}),render,controls,onAction,onStep:a=>{a.overview=false;a.layer="structure"},sources:["https://longhorn.io/docs/1.13.0/concepts/","https://longhorn.io/docs/1.13.0/terminology/","https://longhorn.io/docs/1.13.0/references/networking/"]};
})();
