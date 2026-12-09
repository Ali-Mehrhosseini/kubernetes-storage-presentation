(function clusterStory(window){"use strict";
const A=window.StorageArchitecture,blue="#326CE5",ink="#172538",muted="#58677a",green="#16804a",red="#c43b46";
const phases=[
{title:"A Pod is running on Worker 1",detail:"The shop application writes to its own container filesystem.",old:"running",file:"empty",replacement:false,storage:false},
{title:"The application saves a customer order",detail:"The order is stored in the container’s writable layer on Worker 1.",old:"running",file:"saved",replacement:false,storage:false},
{title:"A Pod can disappear — its local data can be lost",detail:"The original Pod and its writable layer are removed. The worker and its physical disk still exist.",old:"deleted",file:"lost",replacement:false,storage:false},
{title:"A replacement Pod starts on Worker 2",detail:"A controller creates a different Pod with its own local filesystem.",old:"gone",file:"lost",replacement:true,storage:false},
{title:"The application is running, but the order is missing",detail:"The replacement cannot automatically access data associated with the previous Pod on Worker 1.",old:"gone",file:"lost",replacement:true,storage:false},
{title:"Data must outlive the Pod",detail:"Use persistent storage independently of the Pod’s lifecycle. Already-lost data is not recovered automatically.",old:"gone",file:"lost",replacement:true,storage:true}
];
let serial=0;
function create(){
const host=document.createElement("div");host.className="cluster-story";host.dataset.clusterPhase="0";
const title=document.createElement("h2");title.className="cluster-headline";
const desc=document.createElement("p");desc.className="cluster-caption";
const visual=document.createElement("div");visual.className="cluster-visual";
const e=A.escape;
const t=(x,y,s,size=22,color=ink,weight=500,anchor="start")=>`<text x="${x}" y="${y}" font-size="${size}" font-weight="${weight}" fill="${color}" text-anchor="${anchor}">${e(s)}</text>`;
const r=(x,y,w,h,fill,stroke,rx=12,sw=1.8)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}"/>`;
const icon=(type,x,y,s)=>A.image(type,x,y,s,"../../");
const group=(id,body)=>`<g data-cluster-object="${id}" class="cluster-object" opacity="0">${body}</g>`;
// Layout grid: equal worker lanes, large disks, consistent internal margins.
// Physical disks are permanent node hardware; the writable layer is a logical allocation inside the disk.
const workers=[30,420,810],W=360,podY=115,podH=100,diskY=322,diskH=158,fsY=370,fsH=94;
const cx=x=>x+W/2;
const label=(x,y,w,h,type,rows,iconSize=38)=>A.labelBlock({x,y,w,h,padX:16,padY:8,gap:16,iconSize,icon:type?(ix,iy,size)=>icon(type,ix,iy,size):null,rows:rows.map(([text,size,color,weight=500])=>({text,size,min:size-2,color,weight}))});
function worker(x,i){
 return `<g data-worker="${i}">${r(x,65,W,431,"#f7f8fa","#aebdce",14,2)}
 ${label(x+9,72,W-18,40,"k8s.node",[["Worker "+i,25,ink,650]],28)}
 <g data-physical-disk="${i}">${r(x+18,diskY,W-36,diskH,"#e8edf3","#899bb1",13,2.4)}
 ${label(x+24,diskY+3,W-48,43,"longhorn.disk",[["Physical disk",23,ink,650]],32)}
 </g></g>`;
}
function pod(x,id,newPod){
 return group(id,`${r(x+18,podY,W-36,podH,"#dbe7fb",blue,12,3)}
 ${label(x+18,podY,W-36,podH,"k8s.pod",[[newPod?"Replacement Pod":"Shop Pod",25,"#1d3fae",650],[newPod?"New Pod · running":"Application · running",18,muted]],44)}`);
}
function localFS(x,id,newPod){
 return group(id,`${r(x+32,fsY,W-64,fsH,"#fff","#a0aec0",8,1.8)}
 ${t(cx(x),fsY+25,"Container writable layer",19,ink,650,"middle")}
 ${newPod?t(cx(x),fsY+61,"Empty · no saved order",17,muted,500,"middle"):""}`);
}
function file(x,y,id,label,lost=false){
 return group(id,`${r(x,y,270,42,lost?"#fff1f1":"#d7fae4",lost?red:green,7,1.8)}
 <path d="M${x+15} ${y+8}h12l7 7v19h-19z m12 0v7h7" fill="none" stroke="${lost?red:green}" stroke-width="2" stroke-linejoin="round"/>
 ${t(x+46,y+27,label,18,lost?red:green,650)}`);
}
const path="M210 215V322",mark="opening-write-"+(++serial);
const write=group("write",`<path data-write-path="true" d="${path}" fill="none" stroke="${blue}" stroke-width="3.2"${A.connector.wireAttrs(path)} marker-end="url(#${mark})"/>
 ${A.connector.packet(path,blue,1.1,{scale:1.75,spacing:50})}
 ${t(235,258,"WRITE",23,blue,700)}${t(235,284,"order data",18,muted)}`);
visual.innerHTML=`<svg xmlns="http://www.w3.org/2000/svg" class="cluster-canvas" viewBox="0 0 1200 515" role="img" aria-label="Three-worker Kubernetes cluster, continuous local writes, Pod deletion and replacement">
<defs>${A.connector.arrowMarker(mark,blue)}</defs>
${r(9,8,1182,501,"#fff","#9fb4d0",16,1.8)}
${icon("multi.cluster",28,19,32)}${t(73,44,"Kubernetes cluster",25,ink,650)}
${workers.map((x,i)=>worker(x,i+1)).join("")}
${pod(30,"original-pod",false)}${pod(420,"replacement-pod",true)}
${localFS(30,"original-fs",false)}${localFS(420,"replacement-fs",true)}
${write}
${group("empty-original",t(210,431,"Local to this Pod",17,muted,500,"middle"))}
${file(75,409,"saved-file","order-1042.txt")}
${group("deleted-pod",`${r(48,podY,W-36,podH,"#fff3f3","#d9848a",12,2.4)}<path d="M73 144L107 178M107 144L73 178" stroke="${red}" stroke-width="4" stroke-linecap="round"/>${t(132,152,"Pod deleted",25,red,650)}${t(132,184,"Container removed",18,muted)}`)}
${file(75,398,"lost-file","Order unavailable",true)}
${group("empty-local",t(600,265,"Old order not found",23,red,650,"middle"))}
${group("lost-access",`<path d="M390 277H420" fill="none" stroke="${red}" stroke-width="2.5" stroke-dasharray="5 4"/><circle cx="405" cy="277" r="13" fill="#fff" stroke="${red}" stroke-width="2"/><path d="M399 271L411 283M411 271L399 283" stroke="${red}" stroke-width="2.5" stroke-linecap="round"/>`)}
${group("persistent",`${r(676,18,492,38,"#e8f5ed","#55a578",7,1.6)}${icon("k8s.pv",687,23,26)}${t(725,43,"Persistent storage · independent lifecycle",19,green,650)}`)}
</svg>`;
host.append(title,visual,desc);
const svg=visual.querySelector("svg"),objects=new Map([...svg.querySelectorAll("[data-cluster-object]")].map(e=>[e.dataset.clusterObject,e]));
let current=-1,active=false,animations=[];
 const layout=()=>{if(svg.isConnected)A.layoutLabels(svg)};
 host.refreshLayout=layout;
const reduced=()=>matchMedia("(prefers-reduced-motion: reduce)").matches;
function cancel(){for(const a of animations)a.cancel();animations=[]}
function playback(){const run=active&&current>=0&&current<=1&&!reduced();host.dataset.writeRunning=String(run);if(run)svg.unpauseAnimations?.();else svg.pauseAnimations?.()}
function visibility(id,visible,animate){const node=objects.get(id),was=node.dataset.shown==="true";node.dataset.shown=String(visible);node.style.opacity=visible?"1":"0";node.setAttribute("aria-hidden",String(!visible));if(animate&&was!==visible&&id!=="write"&&id!=="empty-original"&&id!=="saved-file"&&id!=="lost-file"){const a=node.animate([{opacity:was?1:0},{opacity:visible?1:0}],{duration:visible?450:330,easing:"ease-out"});animations.push(a)}}
function setPhase(n,{motion=true}={}){n=Math.max(0,Math.min(phases.length-1,n));if(n===current)return;const p=phases[n],animate=current>=0&&active&&motion&&!reduced();cancel();current=n;host.dataset.clusterPhase=String(n);title.textContent=p.title;desc.textContent=p.detail;
const shown={"original-pod":p.old==="running","original-fs":p.old==="running","empty-original":p.file==="empty","deleted-pod":p.old==="deleted","replacement-pod":p.replacement,"replacement-fs":p.replacement,"write":p.old==="running","saved-file":p.file==="saved","lost-file":p.file==="lost","empty-local":p.replacement,"lost-access":n>=4,"persistent":p.storage};
for(const [id,on] of Object.entries(shown))visibility(id,on,animate);
playback();
}
host.setPhase=setPhase;host.setActive=on=>{if(active===on)return;active=on;if(!active)cancel();else {layout();document.fonts.ready.then(layout)}playback()};host.stopMotion=()=>host.setActive(false);
setPhase(0,{motion:false});return host;
}
window.ClusterOpeningStory={create,phases};
})(window);
