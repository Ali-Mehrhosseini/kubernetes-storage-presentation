(function focusStory(window){"use strict";
const A=window.StorageArchitecture,blue="#326ce5",purple="#8053c6",green="#16804a",gray="#94a3b8",ink="#20252c",muted="#58677a";
const phases=[
 {title:"Request 10 GiB of persistent storage",focus:null,step:0,caption:"The StorageClass already exists; the new PVC is Pending."},
 {title:"PVC — what storage do we need?",focus:"pvc",step:0,file:"pvc",fields:["select","size","mode"],caption:"The claim requests 10Gi, ReadWriteOnce, and selects longhorn."},
 {title:"The PVC selects the StorageClass",focus:null,step:1,active:["select"],caption:"The claim refers to the existing class by name."},
 {title:"StorageClass — how is storage created?",focus:"sc",step:1,file:"sc",fields:["sc-name","driver","replicas"],caption:"Longhorn is the provisioner; three replicas are requested."},
 {title:"Longhorn creates a 10 GiB volume",focus:null,step:2,active:["provisioner","create"],caption:"The external provisioner watches the claim and calls the CSI driver with the class configuration."},
 {title:"CSI — create the Longhorn volume",focus:"csi",step:2,operation:true,caption:"CSI handles volume provisioning, not the application’s read/write data path."},
 {title:"Kubernetes binds the new PV to the claim",focus:null,step:3,active:["bind","represents"],caption:"The PV records the volume identity; the PVC becomes Bound."},
 {title:"PV — which volume was allocated?",focus:"pv",step:3,file:"generated-pv",fields:["pv-capacity","pv-class","pv-driver","pv-handle"],caption:"Illustrative generated PV excerpt, not a manifest to apply."},
 {title:"The Pod references the bound claim",focus:null,step:4,active:["uses"],caption:"The Pod specifies the PVC. Kubernetes arranges attachment and mounting."},
 {title:"Pod — where is the volume mounted?",focus:"pod",step:4,file:"pod",fields:["pod-claim","mount","mount-name","volume-name"],caption:"The Pod references shop-pvc and mounts shop-data at /data."},
 {title:"The application writes to persistent storage",focus:null,step:4,active:["io"],caption:"Application data flows through the mounted filesystem and Longhorn data path, not through PVC, PV or StorageClass API objects."}
];
const nodes=[
 {id:"sc",x:30,y:68,w:320,h:106,title:"StorageClass",sub:"longhorn",icon:"k8s.storageclass",color:purple,fill:"#eee6fa",step:0},
 {id:"pvc",x:440,y:68,w:320,h:106,title:"PVC",sub:"shop-pvc · 10 GiB",icon:"k8s.pvc",color:blue,fill:"#dbe7fb",step:0},
 {id:"csi",x:850,y:68,w:320,h:106,title:"Longhorn CSI",sub:"Provisioner / driver",icon:"k8s.csi",color:purple,fill:"#eee6fa",step:2},
 {id:"pod",x:30,y:335,w:320,h:106,title:"Application Pod",sub:"shop · /data",icon:"k8s.pod",color:blue,fill:"#dbe7fb",step:4},
 {id:"pv",x:440,y:335,w:320,h:106,title:"PersistentVolume",sub:"10 GiB · Bound",icon:"k8s.pv",color:green,fill:"#d7fae4",step:3},
 {id:"volume",x:850,y:335,w:320,h:106,title:"Longhorn volume",sub:"10 GiB · 3 replicas",icon:"longhorn.volume",color:green,fill:"#d7fae4",step:2}
];
const edges=[
 {id:"select",d:"M432 121H358",label:"Selects",x:395,y:101,step:1,reference:true},
 {id:"provisioner",d:"M768 121H842",label:"Request",x:805,y:101,step:2},
 {id:"create",d:"M1010 182V327",label:"Creates",x:1010,y:250,step:2,vertical:true},
 {id:"bind",d:"M600 182V327",label:"Binds",x:600,y:250,step:3,vertical:true,green:true,reference:true},
 {id:"represents",d:"M768 388H842",label:"Volume",x:805,y:368,step:3,green:true,reference:true},
 {id:"uses",d:"M190 327V245H520V182",label:"Uses PVC",x:355,y:232,step:4,reference:true},
 {id:"io",d:"M190 449V492H1010V449",label:"WRITE via /data",x:600,y:480,step:4,green:true,data:true}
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
 const links=edges.map(e=>{const color=e.green?green:blue;return `<g data-focus-edge="${e.id}" class="provision-edge"><path data-relation-shaft="true" d="${e.d}" fill="none" stroke="${color}" stroke-width="3" ${A.connector.wireAttrs(e.d,!!e.reference)} marker-end="url(#${id+(e.green?"-green":"-blue")})"/><g data-edge-packets="true" opacity="0">${A.connector.packet(e.d,color,undefined,{scale:1.2,spacing:55})}</g>${t(e.vertical?e.x+16:e.x,e.y,e.label,18,color,650,e.vertical?"start":"middle")}</g>`}).join("");
 graph.innerHTML=`<svg viewBox="0 0 1200 510" role="img" aria-label="Dynamic provisioning architecture"><defs>${arrow(blue,id+"-blue")}${arrow(green,id+"-green")}</defs><g class="provision-camera">${links}${markup}</g></svg>`;
 const svg=graph.querySelector("svg"),camera=svg.querySelector(".provision-camera");
 // Stable card identities; only the camera transform and opacity change.
 stage.append(graph,detail);host.append(title,stage,caption);
 const generated={id:"generated-pv",name:"Generated PV · excerpt",weight:1,lines:["apiVersion: v1","kind: PersistentVolume","metadata:","  name: pvc-<claim-uid>","spec:","  capacity:","    storage: 10Gi","  accessModes:","    - ReadWriteOnce","  storageClassName: longhorn","  csi:","    driver: driver.longhorn.io","    volumeHandle: <volume-id>"],fields:[{id:"pv-capacity",line:6,token:"10Gi"},{id:"pv-class",line:9,token:"longhorn"},{id:"pv-driver",line:11,token:"driver.longhorn.io"},{id:"pv-handle",line:12,token:"<volume-id>"}]};
 const available=[...files,generated];
 const updatePlayback=()=>{if(active&&current>=0&&!phases[current].focus&&!reduced())svg.unpauseAnimations?.();else svg.pauseAnimations?.()};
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
  for(const edge of edges){const g=svg.querySelector('[data-focus-edge="'+edge.id+'"]'),visible=!m.focus&&edge.step<=m.step&&(!edge.data||n===phases.length-1),on=visible&&(m.active||[]).includes(edge.id);
   g.style.opacity=visible?(on?"1":".32"):"0";g.dataset.edgeActive=String(on);g.dataset.edgeVisible=String(visible);
   const packets=g.querySelector("[data-edge-packets]");packets.setAttribute("opacity",on&&active&&!reduced()?"1":"0");
  }
  for(const node of nodes){const g=svg.querySelector('[data-focus-node="'+node.id+'"]');if(node.id==="pvc"&&m.step>=3){g.querySelector("rect").setAttribute("fill","#d7fae4");g.querySelector("rect").setAttribute("stroke",green)}else{g.querySelector("rect").setAttribute("fill",node.fill);g.querySelector("rect").setAttribute("stroke",node.color)}}
  host.dataset.activeEdges=(m.active||[]).join(",");updatePlayback();
  if(m.focus){const node=nodes.find(x=>x.id===m.focus),scale=1.38,x=35-node.x*scale,y=170-node.y*scale;
   camera.style.transform=`translate(${x}px,${y}px) scale(${scale})`;showDetail(m);
   detail.setAttribute("aria-hidden","false");detail.inert=false;host.classList.add("is-focused");
   if(animate){anim=detail.animate([{opacity:0,transform:"translateX(15px)"},{opacity:1,transform:"translateX(0)"}],{delay:130,duration:350,easing:"ease-out"})}
  }else{camera.style.transform="translate(0px,0px) scale(1)";host.classList.remove("is-focused");detail.setAttribute("aria-hidden","true");detail.inert=true;}
  requestAnimationFrame(layout);
 };
 host.setActive=on=>{if(active===on)return;active=on;for(const g of svg.querySelectorAll("[data-focus-edge]"))g.querySelector("[data-edge-packets]").setAttribute("opacity",active&&g.dataset.edgeActive==="true"&&!reduced()?"1":"0");updatePlayback();if(!on){anim?.cancel();host.classList.add("no-motion")}else{layout();document.fonts.ready.then(layout)}};
 host.setPhase(0,{motion:false});return host;
}
window.ProvisionFocusStory={create,phases,nodes};
})(window);
