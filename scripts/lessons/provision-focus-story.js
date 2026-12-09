(function focusStory(window){"use strict";
const A=window.StorageArchitecture,blue="#326ce5",purple="#8053c6",green="#16804a",gray="#94a3b8",ink="#20252c",muted="#58677a";
const phases=[
 {title:"Request storage through a PVC",focus:null,step:0,caption:"A claim requests 10 GiB from an existing StorageClass."},
 {title:"PVC — what storage do we need?",focus:"pvc",step:0,file:"pvc",fields:["select","size","mode"],caption:"The claim requests 10Gi, ReadWriteOnce, and selects longhorn."},
 {title:"The PVC selects the StorageClass",focus:null,step:1,caption:"storageClassName refers to the name of the existing class."},
 {title:"StorageClass — how is storage created?",focus:"sc",step:1,file:"sc",fields:["sc-name","driver","replicas"],caption:"Longhorn is the provisioner; three replicas are requested."},
 {title:"Longhorn creates the backing volume",focus:null,step:2,caption:"The external provisioner and CSI driver arrange volume creation."},
 {title:"CSI — create the Longhorn volume",focus:"csi",step:2,operation:true,caption:"This is a provisioning operation, not a YAML resource or the application data path."},
 {title:"A PV is created and bound to the PVC",focus:null,step:3,caption:"The new PV represents the provisioned Longhorn volume."},
 {title:"PV — which volume was allocated?",focus:"pv",step:3,file:"generated-pv",fields:["pv-capacity","pv-class","pv-driver","pv-handle"],caption:"This is an illustrative excerpt of generated PV YAML, not a manifest to apply."},
 {title:"The Pod uses the bound claim",focus:null,step:4,caption:"Kubernetes makes the volume available to the Pod."},
 {title:"Pod — where is the volume mounted?",focus:"pod",step:4,file:"pod",fields:["pod-claim","mount","mount-name","volume-name"],caption:"The Pod references shop-pvc and mounts shop-data at /data."},
 {title:"Dynamic provisioning — the complete architecture",focus:null,step:4,caption:"PVC requests → StorageClass configures → CSI provisions → PV binds → Pod mounts."}
];
const nodes=[
 {id:"pvc",x:30,y:68,w:340,h:114,title:"PVC",sub:"shop-pvc · 10 GiB",icon:"k8s.pvc",color:blue,fill:"#dbe7fb",step:0},
 {id:"sc",x:430,y:68,w:340,h:114,title:"StorageClass",sub:"longhorn",icon:"k8s.storageclass",color:purple,fill:"#eee6fa",step:0},
 {id:"csi",x:830,y:68,w:340,h:114,title:"Longhorn CSI",sub:"Provisioner / driver",icon:"k8s.csi",color:purple,fill:"#eee6fa",step:2},
 {id:"pod",x:30,y:340,w:340,h:114,title:"Application Pod",sub:"shop · /data",icon:"k8s.pod",color:blue,fill:"#dbe7fb",step:4},
 {id:"pv",x:430,y:340,w:340,h:114,title:"PersistentVolume",sub:"10 GiB · Bound",icon:"k8s.pv",color:green,fill:"#d7fae4",step:3},
 {id:"volume",x:830,y:340,w:340,h:114,title:"Longhorn volume",sub:"10 GiB · 3 replicas",icon:"longhorn.volume",color:green,fill:"#d7fae4",step:2}
];
const edges=[
 {id:"select",d:"M370 125H426",label:"Selects",x:400,y:104,step:1},
 {id:"provisioner",d:"M770 125H826",label:"Driver",x:800,y:104,step:2},
 {id:"create",d:"M1000 182V336",label:"Creates",x:1000,y:252,step:2,vertical:true},
 {id:"bind",d:"M600 340V258H200V186",label:"Bound to claim",x:400,y:248,step:3,green:true},
 {id:"represents",d:"M770 397H826",label:"Represents",x:800,y:376,step:3,green:true},
 {id:"uses",d:"M200 340V186",label:"Uses PVC",x:200,y:300,step:4,vertical:true}
];
let serial=0;
function create(files){
 const host=document.createElement("div");host.className="provision-focus-story";
 const title=document.createElement("h2");title.className="provision-focus-title";
 const stage=document.createElement("div");stage.className="provision-focus-stage";
 const graph=document.createElement("div");graph.className="provision-focus-graph";
 const detail=document.createElement("div");detail.className="provision-focus-detail";detail.setAttribute("aria-hidden","true");detail.inert=true;
 const caption=document.createElement("p");caption.className="provision-focus-caption";
 const t=(x,y,s,size=21,color=ink,weight=600,anchor="middle")=>`<text x="${x}" y="${y}" font-size="${size}" font-weight="${weight}" fill="${color}" text-anchor="${anchor}">${A.escape(s)}</text>`;
 const id="provision-focus-"+(++serial);
 const arrow=(color,mid)=>A.connector.arrowMarker(mid,color);
 const markup=nodes.map(n=>`<g data-focus-node="${n.id}" class="provision-node"><rect x="${n.x}" y="${n.y}" width="${n.w}" height="${n.h}" rx="12" fill="${n.fill}" stroke="${n.color}" stroke-width="2.8"/>${A.labelBlock({x:n.x,y:n.y,w:n.w,h:n.h,padX:16,padY:9,gap:16,iconSize:43,icon:(x,y,z)=>A.image(n.icon,x,y,z,"../../"),rows:[{text:n.title,size:27,min:22,color:ink,weight:700},{text:n.sub,size:21,min:18,color:muted,weight:500}]})}</g>`).join("");
 const links=edges.map(e=>{const color=e.green?green:blue;return `<g data-focus-edge="${e.id}" class="provision-edge"><path d="${e.d}" fill="none" stroke="${color}" stroke-width="3" ${A.connector.wireAttrs(e.d)} marker-end="url(#${id+(e.green?"-green":"-blue")})"/>${t(e.vertical?e.x+16:e.x,e.y,e.label,18,color,650,e.vertical?"start":"middle")}</g>`}).join("");
 graph.innerHTML=`<svg viewBox="0 0 1200 510" role="img" aria-label="Dynamic provisioning architecture"><defs>${arrow(blue,id+"-blue")}${arrow(green,id+"-green")}</defs><g class="provision-camera">${links}${markup}</g></svg>`;
 const svg=graph.querySelector("svg"),camera=svg.querySelector(".provision-camera");
 // Stable card identities; only the camera transform and opacity change.
 stage.append(graph,detail);host.append(title,stage,caption);
 const generated={id:"generated-pv",name:"Generated PV · excerpt",weight:1,lines:["apiVersion: v1","kind: PersistentVolume","metadata:","  name: pvc-<claim-uid>","spec:","  capacity:","    storage: 10Gi","  accessModes:","    - ReadWriteOnce","  storageClassName: longhorn","  csi:","    driver: driver.longhorn.io","    volumeHandle: <volume-id>"],fields:[{id:"pv-capacity",line:6,token:"10Gi"},{id:"pv-class",line:9,token:"longhorn"},{id:"pv-driver",line:11,token:"driver.longhorn.io"},{id:"pv-handle",line:12,token:"<volume-id>"}]};
 const available=[...files,generated];
 let current=-1,active=false,panel=null,anim=null;
 const reduced=()=>matchMedia("(prefers-reduced-motion: reduce)").matches;
 function showDetail(m){
  detail.replaceChildren();panel=null;
  if(m.operation){
   const h=document.createElement("h3");h.textContent="CSI CreateVolume";detail.append(h);
   for(const [key,value] of [["Driver","driver.longhorn.io"],["Requested capacity","10 GiB"],["StorageClass parameter","numberOfReplicas: \"3\""],["Result","Longhorn volume"]]){
    const row=document.createElement("div");row.className="provision-operation";const k=document.createElement("span");k.textContent=key;const v=document.createElement("strong");v.textContent=value;row.append(k,v);detail.append(row);
   }
  }else if(m.file){const file=available.find(f=>f.id===m.file);if(!file)throw Error("Missing focus manifest "+m.file);panel=window.ConnectedCodePanels.create({files:[file],highlight:m.fields,links:[]});panel.classList.add("focus-code");detail.append(panel);}
 }
 function layout(){if(!host.isConnected)return;A.layoutLabels(svg);panel?.fitCode();panel?.redrawLinks()}
 host.refreshLayout=layout;
 host.setPhase=(n,{motion=true}={})=>{
  n=Math.max(0,Math.min(phases.length-1,n));if(n===current)return;
  const m=phases[n],old=current>=0?phases[current]:null,animate=active&&motion&&!reduced()&&current>=0;
  current=n;host.dataset.provisionPhase=String(n);host.dataset.focusResource=m.focus||"overview";title.textContent=m.title;caption.textContent=m.caption;
  if(anim)anim.cancel();host.classList.toggle("no-motion",!animate);
  for(const node of nodes){const g=svg.querySelector('[data-focus-node="'+node.id+'"]'),visible=node.step<=m.step,focus=!m.focus||node.id===m.focus;g.style.opacity=visible&&focus?"1":"0";g.dataset.shown=String(visible);g.dataset.focused=String(node.id===m.focus);g.setAttribute("aria-hidden",String(!visible||!focus))}
  for(const edge of edges){const g=svg.querySelector('[data-focus-edge="'+edge.id+'"]');g.style.opacity=!m.focus&&edge.step<=m.step?"1":"0"}
  if(m.focus){const node=nodes.find(x=>x.id===m.focus),scale=1.38,x=35-node.x*scale,y=170-node.y*scale;
   camera.style.transform=`translate(${x}px,${y}px) scale(${scale})`;showDetail(m);
   detail.setAttribute("aria-hidden","false");detail.inert=false;host.classList.add("is-focused");
   if(animate){anim=detail.animate([{opacity:0,transform:"translateX(15px)"},{opacity:1,transform:"translateX(0)"}],{delay:130,duration:350,easing:"ease-out"})}
  }else{camera.style.transform="translate(0px,0px) scale(1)";host.classList.remove("is-focused");detail.setAttribute("aria-hidden","true");detail.inert=true;}
  requestAnimationFrame(layout);
 };
 host.setActive=on=>{if(active===on)return;active=on;if(!on){anim?.cancel();host.classList.add("no-motion")}else{layout();document.fonts.ready.then(layout)}};
 host.setPhase(0,{motion:false});return host;
}
window.ProvisionFocusStory={create,phases,nodes};
})(window);
