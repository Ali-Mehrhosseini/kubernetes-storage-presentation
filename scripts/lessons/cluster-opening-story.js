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
// Visual contract: existing Longhorn engineDraw, not a new layout style.
// Use its actual worker bounds, component alignment, colors and typographic scale.
const workers=[60,440,820],W=320,gray="#94a3b8",dark="#20252c",paleBlue="#dbe7fb",paleGreen="#d7fae4";
const cx=x=>x+160;
const label=(x,y,w,h,type,rows,opts={})=>A.labelBlock({x,y,w,h,padY:5,iconSize:30,...opts,icon:type?(ix,iy,size)=>icon(type,ix,iy,size):undefined,rows:rows.map(([text,size,color,weight=700])=>({text,size,min:Math.max(16,size-4),color,weight}))});
function worker(x,i){
 return `<g data-worker="${i}">${r(x,8,W,494,"#f7f8fa",gray,14,2)}
 ${label(x,8,W,48,"k8s.node",[["Worker "+i,23,dark]],{iconSize:30,padY:5})}
 <g data-physical-disk="${i}">${r(cx(x)-92,442,184,43,"#e2e6ec",gray,8,2)}
 ${t(cx(x),470,"Physical disk",23,dark,700,"middle")}</g></g>`;
}
function pod(x,id,newPod){
 return group(id,`${r(x+30,59,260,55,paleBlue,blue,10,3)}
 ${label(x+30,59,260,55,"k8s.pod",[[newPod?"New Shop Pod":"Shop Pod",25,"#1d3fae"]],{iconSize:30,padY:6})}`);
}
function localFS(x,id,newPod){
 return group(id,`${r(x+30,248,260,102,"#eaf2ff",blue,10,2.5)}
 ${label(x+30,248,260,45,null,[["Writable layer",22,"#1d3fae"]],{padY:4})}
 ${newPod?t(cx(x),323,"No saved order",20,red,600,"middle"):""}`);
}
function file(x,y,id,label,lost=false){
 return group(id,`${r(x,y,240,40,lost?"#fef2f2":paleGreen,lost?red:"#16a34a",7,2.5)}
 ${t(x+120,y+26,label,19,lost?red:"#166534",700,"middle")}`);
}
const mark="opening-write-"+(++serial),diskMark=mark+"-disk";
const writePath="M220 114V244",diskPath="M220 350V438";
function wire(path,marker,color,animated){
 return `<path data-write-path="true" d="${path}" fill="none" stroke="${color}" stroke-width="3.2"${A.connector.wireAttrs(path)} marker-end="url(#${marker})"/>
 ${animated?A.connector.packet(path,color,undefined,{scale:1.15,spacing:48}):""}`;
}
const write=group("write",wire(writePath,mark,blue,true)+wire(diskPath,diskMark,"#16a34a",true)+t(243,182,"WRITE",21,blue,700));
visual.innerHTML=`<svg xmlns="http://www.w3.org/2000/svg" class="cluster-canvas" viewBox="0 0 1200 510" role="img" aria-label="Three-worker Kubernetes cluster, continuous local writes, Pod deletion and replacement">
<defs>${A.connector.arrowMarker(mark,blue)}${A.connector.arrowMarker(diskMark,"#16a34a")}</defs>
${workers.map((x,i)=>worker(x,i+1)).join("")}
${pod(60,"original-pod",false)}${pod(440,"replacement-pod",true)}
${localFS(60,"original-fs",false)}${localFS(440,"replacement-fs",true)}
${write}
${group("empty-original",t(220,323,"Local to this Pod",20,muted,500,"middle"))}
${file(100,300,"saved-file","order-1042.txt")}
${group("deleted-pod",`${r(90,59,260,55,"#fef2f2",red,10,2.5)}${label(90,59,260,55,null,[["Pod deleted",25,red]],{padY:5})}`)}
${file(100,300,"lost-file","Order unavailable",true)}
${group("empty-local",t(600,186,"Old order missing",20,red,700,"middle"))}
${group("lost-access",`<path d="M383 303H437" fill="none" stroke="${red}" stroke-width="2.5" stroke-dasharray="5 4"/><circle cx="410" cy="303" r="10" fill="#fff" stroke="${red}" stroke-width="2"/><path d="M405 298L415 308M415 298L405 308" stroke="${red}" stroke-width="2" stroke-linecap="round"/>`)}
</svg>`;
const nextConcept=document.createElement("span");nextConcept.dataset.clusterObject="persistent";nextConcept.className="cluster-next-concept";nextConcept.textContent="Persistent storage";nextConcept.hidden=true;
 host.append(title,visual,desc,nextConcept);
const svg=visual.querySelector("svg"),objects=new Map([...host.querySelectorAll("[data-cluster-object]")].map(e=>[e.dataset.clusterObject,e]));
let current=-1,active=false,animations=[];
 const layout=()=>{if(svg.isConnected)A.layoutLabels(svg)};
 host.refreshLayout=layout;
const reduced=()=>matchMedia("(prefers-reduced-motion: reduce)").matches;
function cancel(){for(const a of animations)a.cancel();animations=[]}
function playback(){const run=active&&current>=0&&current<=1&&!reduced();host.dataset.writeRunning=String(run);if(run)svg.unpauseAnimations?.();else svg.pauseAnimations?.()}
function visibility(id,visible,animate){const node=objects.get(id),was=node.dataset.shown==="true";node.dataset.shown=String(visible);node.style.opacity=visible?"1":"0";node.setAttribute("aria-hidden",String(!visible));if(id==="persistent"){node.hidden=!visible;return}if(animate&&was!==visible&&id!=="write"&&id!=="empty-original"&&id!=="saved-file"&&id!=="lost-file"){const a=node.animate([{opacity:was?1:0},{opacity:visible?1:0}],{duration:visible?450:330,easing:"ease-out"});animations.push(a)}}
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
