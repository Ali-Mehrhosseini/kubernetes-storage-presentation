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
const workers=[36,428,820],podY=113,podH=88,fsY=319,fsH=84;
function worker(x,i){
 const cx=x+172;
 return `<g data-worker="${i}">${r(x,65,344,373,"#f8fafc","#c5d0df",14,1.6)}
 ${icon("k8s.node",x+17,80,30)}${t(x+61,103,"Worker "+i,23,ink,650)}
 <path d="M${x+16} 415H${x+328}" stroke="#dce2eb" stroke-width="1.5"/>
 ${icon("longhorn.disk",x+17,420,17)}${t(x+44,433,"Physical disk",14,muted,500)}
 </g>`;
}
function pod(x,id,newPod){
 return group(id,`${r(x+20,podY,304,podH,"#eaf1ff",blue,12,2.4)}
 ${icon("k8s.pod",x+36,podY+20,47)}${t(x+98,podY+35,newPod?"Replacement Pod":"Shop Pod",23,"#1d3fae",650)}
 ${t(x+98,podY+63,newPod?"New Pod · running":"Application · running",17,muted,500)}
 <circle cx="${x+303}" cy="${podY+15}" r="5" fill="${green}"/>`);
}
function localFS(x,id,newPod){
 return group(id,`${r(x+20,fsY,304,fsH,"#fff","#9eabc0",9,1.8)}
 ${icon("k8s.container",x+35,fsY+7,27)}
 ${t(x+78,fsY+27,"Container writable layer",17,ink,650)}
 ${newPod?t(x+78,fsY+58,"Empty · no saved order",15,muted):""}`);
}
function file(x,y,id,label,lost=false){
 return group(id,`${r(x,y,270,43,lost?"#fff1f1":"#e6f5eb",lost?"#c43b46":"#16804a",7,1.5)}
 <path d="M${x+14} ${y+8}h12l7 7v19h-19z m12 0v7h7" fill="none" stroke="${lost?red:green}" stroke-width="1.7" stroke-linejoin="round"/>
 ${t(x+44,y+27,label,16,lost?red:green,650)}`);
}
const path="M208 201V319",mark="opening-write-"+(++serial);
const write=group("write",`<path data-write-path="true" d="${path}" fill="none" stroke="${blue}" stroke-width="3.2"${A.connector.wireAttrs(path)} marker-end="url(#${mark})"/>
 ${A.connector.packet(path,blue,1.25)}
 ${t(228,253,"WRITE",19,blue,700)}${t(228,277,"order data",16,muted)}`);
visual.innerHTML=`<svg xmlns="http://www.w3.org/2000/svg" class="cluster-canvas" viewBox="0 0 1200 532" role="img" aria-label="Three-worker Kubernetes cluster, continuous local writes, Pod deletion and replacement">
<defs>${A.connector.arrowMarker(mark,blue)}</defs>
${r(12,9,1176,444,"#fff","#9fb4d0",16,1.8)}
${icon("multi.cluster",30,22,32)}${t(76,46,"Kubernetes cluster",25,ink,650)}
${workers.map((x,i)=>worker(x,i+1)).join("")}
${pod(36,"original-pod",false)}${pod(428,"replacement-pod",true)}
${localFS(36,"original-fs",false)}${localFS(428,"replacement-fs",true)}
${write}
${group("empty-original",t(208,376,"Local to this Pod",16,muted,500,"middle"))}
${file(73,354,"saved-file","order-1042.txt")}
${group("deleted-pod",`${r(56,113,304,88,"#fff3f3","#d9848a",12,2)}<path d="M80 137L110 167M110 137L80 167" stroke="${red}" stroke-width="4" stroke-linecap="round"/>${t(135,148,"Pod deleted",23,red,650)}${t(135,176,"Container removed",17,muted)}`)}
${file(73,348,"lost-file","Order unavailable",true)}
${group("empty-local",t(600,265,"Old order not found",20,red,650,"middle"))}
${group("lost-access",`<path d="M362 315H446" fill="none" stroke="${red}" stroke-width="2.5" stroke-dasharray="6 5"/><circle cx="404" cy="315" r="13" fill="#fff" stroke="${red}" stroke-width="2"/><path d="M398 309L410 321M410 309L398 321" stroke="${red}" stroke-width="2.5" stroke-linecap="round"/>`)}
${group("persistent",`${r(238,467,724,57,"#e8f5ed","#55a578",10,2)}${icon("k8s.pv",258,476,38)}${t(311,492,"Persistent storage",23,green,650)}${t(311,514,"Independent of the Pod’s lifetime",17,muted)}`)}
</svg>`;
host.append(title,visual,desc);
const svg=visual.querySelector("svg"),objects=new Map([...svg.querySelectorAll("[data-cluster-object]")].map(e=>[e.dataset.clusterObject,e]));
let current=-1,active=false,animations=[];
const reduced=()=>matchMedia("(prefers-reduced-motion: reduce)").matches;
function cancel(){for(const a of animations)a.cancel();animations=[]}
function playback(){const run=active&&current>=0&&current<=1&&!reduced();host.dataset.writeRunning=String(run);if(run)svg.unpauseAnimations?.();else svg.pauseAnimations?.()}
function visibility(id,visible,animate){const node=objects.get(id),was=node.dataset.shown==="true";node.dataset.shown=String(visible);node.style.opacity=visible?"1":"0";node.setAttribute("aria-hidden",String(!visible));if(animate&&was!==visible&&id!=="write"){const a=node.animate([{opacity:was?1:0},{opacity:visible?1:0}],{duration:visible?450:330,easing:"ease-out"});animations.push(a)}}
function setPhase(n,{motion=true}={}){n=Math.max(0,Math.min(phases.length-1,n));if(n===current)return;const p=phases[n],animate=current>=0&&active&&motion&&!reduced();cancel();current=n;host.dataset.clusterPhase=String(n);title.textContent=p.title;desc.textContent=p.detail;
const shown={"original-pod":p.old==="running","original-fs":p.old==="running","empty-original":p.file==="empty","deleted-pod":p.old==="deleted","replacement-pod":p.replacement,"replacement-fs":p.replacement,"write":p.old==="running","saved-file":p.file==="saved","lost-file":p.file==="lost","empty-local":p.replacement,"lost-access":n>=4,"persistent":p.storage};
for(const [id,on] of Object.entries(shown))visibility(id,on,animate);
playback();
}
host.setPhase=setPhase;host.setActive=on=>{if(active===on)return;active=on;if(!active)cancel();playback()};host.stopMotion=()=>host.setActive(false);
setPhase(0,{motion:false});return host;
}
window.ClusterOpeningStory={create,phases};
})(window);
