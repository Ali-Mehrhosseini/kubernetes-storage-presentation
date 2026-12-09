(function clusterStory(window){"use strict";
const A=window.StorageArchitecture,blue="#326CE5",dark="#20252c",muted="#58677a",green="#16a34a",red="#dc2626",gray="#94a3b8",paleBlue="#dbe7fb";
const phases=[
{title:"A Pod is running on Worker 1",detail:"The shop application writes data to its local disk."},
{title:"The application saves a customer order",detail:"The order is stored locally, in space associated with this Pod."},
{title:"A Pod can disappear — its local data can be lost",detail:"The Pod and its local writable data disappear. The physical disk remains."},
{title:"A replacement Pod starts on Worker 2",detail:"The controller creates a new Pod on another worker. It has its own local storage."},
{title:"The application is running, but the order is missing",detail:"The new Pod cannot automatically access the previous Pod’s local data."},
{title:"Data must outlive the Pod",detail:"Persistent storage provides a lifetime independent of a Pod. It cannot recover an already-lost order."}];
let serial=0;
function create(){
const host=document.createElement("div");host.className="cluster-story";host.dataset.clusterPhase="0";
const title=document.createElement("h2");title.className="cluster-headline";
const desc=document.createElement("p");desc.className="cluster-caption";
const visual=document.createElement("div");visual.className="cluster-visual";
const t=(x,y,s,size=23,color=dark,weight=700,anchor="middle")=>`<text x="${x}" y="${y}" font-size="${size}" font-weight="${weight}" fill="${color}" text-anchor="${anchor}">${A.escape(s)}</text>`;
const r=(x,y,w,h,fill,stroke,rx=12,sw=2.5)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}"/>`;
const icon=(type,x,y,s)=>A.image(type,x,y,s,"../../");
const label=(x,y,w,h,type,rows,opts={})=>A.labelBlock({x,y,w,h,padY:5,iconSize:34,...opts,icon:type?(ix,iy,size)=>icon(type,ix,iy,size):undefined,rows:rows.map(([text,size,color,weight=700])=>({text,size,min:Math.max(18,size-4),color,weight}))});
const group=(id,body)=>`<g data-cluster-object="${id}" class="cluster-object" opacity="0">${body}</g>`;
const workers=[60,630],W=510,cx=x=>x+W/2,podY=67,podH=76,diskY=299,diskH=184;
const mark="opening-write-"+(++serial);
function disk(x,i){
 const dx=x+38,dw=W-76;
 const slots=Array.from({length:12},(_,j)=>{const xx=dx+22+(j%6)*66,yy=diskY+63+Math.floor(j/6)*43;return `<g data-block="${j}" data-disk-node="${i}"><rect x="${xx}" y="${yy}" width="58" height="34" rx="5" fill="#fff" stroke="#bcc8d6" stroke-width="1.5"/><rect data-filled-block="${j}" x="${xx}" y="${yy}" width="58" height="34" rx="5" fill="#d7fae4" stroke="${green}" stroke-width="2" opacity="0"/></g>`}).join("");
 return `<g data-physical-disk="${i}">${r(dx,diskY,dw,diskH,"#e2e6ec",gray,13,2.5)}
 ${label(dx+6,diskY+5,dw-12,49,"longhorn.disk",[["Physical disk",26,dark]],{iconSize:34})}
 ${slots}
 ${t(cx(x),diskY+168,i===1?"Pod-local data (illustrative)":"Local data area",19,muted,500)}
 </g>`;
}
function worker(x,i){return `<g data-worker="${i}">${r(x,8,W,494,"#f7f8fa",gray,14,2)}
 ${label(x,8,W,55,"k8s.node",[["Worker "+i,27,dark]],{iconSize:36})}${disk(x,i)}</g>`}
function pod(x,id,newPod){return group(id,`${r(x+38,podY,W-76,podH,paleBlue,blue,11,3)}
 ${label(x+38,podY,W-76,podH,"k8s.pod",[[newPod?"Replacement Pod":"Shop Pod",29,"#1d3fae"]],{iconSize:40,padY:6})}`)}
const path="M315 143V294";
const write=group("write",`<path data-write-path="true" d="${path}" fill="none" stroke="${blue}" stroke-width="3.2"${A.connector.wireAttrs(path)} marker-end="url(#${mark})"/>
 ${A.connector.packet(path,blue,1.35,{scale:1.35,spacing:45})}${t(342,213,"WRITE",24,blue,700,"start")}`);
const shards=Array.from({length:18},(_,i)=>{const col=i%6,row=Math.floor(i/6),x=98+col*72,y=67+row*25;return `<g data-shard="${i}" style="opacity:0"><rect x="${x+2}" y="${y+2}" width="68" height="21" rx="3" fill="${i%3===0?blue:paleBlue}" stroke="${blue}" stroke-width="1.5"/></g>`}).join("");
visual.innerHTML=`<svg xmlns="http://www.w3.org/2000/svg" class="cluster-canvas" viewBox="0 0 1200 510" role="img" aria-label="Two Kubernetes workers, local disk writes, Pod deletion and replacement">
<defs>${A.connector.arrowMarker(mark,blue)}</defs>
${workers.map((x,i)=>worker(x,i+1)).join("")}
${pod(60,"original-pod",false)}${pod(630,"replacement-pod",true)}
${write}
${group("saved-file",`${r(157,260,316,34,"#d7fae4",green,6,2)}${t(315,283,"order-1042.txt",20,"#166534")}`)}
${group("deleted-pod",`${t(315,119,"Pod deleted",28,red)}`)}
${group("lost-file",t(315,278,"Local order lost",23,red))}
${group("empty-local",t(885,251,"No saved order",24,red))}
${group("lost-access",`<path d="M573 225H627" fill="none" stroke="${red}" stroke-width="2.5" stroke-dasharray="6 5"/><circle cx="600" cy="225" r="13" fill="#fff" stroke="${red}" stroke-width="2"/><path d="M594 219L606 231M606 219L594 231" stroke="${red}" stroke-width="2.5" stroke-linecap="round"/>`)}
<g data-destruction-effect="true" aria-hidden="true">${shards}</g>
</svg>`;
host.append(title,visual,desc);
const svg=visual.querySelector("svg"),objects=new Map([...host.querySelectorAll("[data-cluster-object]")].map(e=>[e.dataset.clusterObject,e]));
const blocks=[...svg.querySelectorAll('[data-disk-node="1"] [data-filled-block]')],pieces=[...svg.querySelectorAll("[data-shard]")];
let current=-1,active=false,animations=[],fillTimers=[],generation=0;
const reduced=()=>matchMedia("(prefers-reduced-motion: reduce)").matches;
const layout=()=>{if(svg.isConnected)A.layoutLabels(svg)};host.refreshLayout=layout;
function cancel(){generation++;for(const a of animations)a.cancel();animations=[];for(const id of fillTimers)clearTimeout(id);fillTimers=[];pieces.forEach(p=>{p.style.opacity="0"})}
function playback(){const run=active&&current>=0&&current<=1&&!reduced();host.dataset.writeRunning=String(run);if(run)svg.unpauseAnimations?.();else svg.pauseAnimations?.()}
function fill(count){blocks.forEach((b,i)=>{b.setAttribute("opacity",i<count?"1":"0");b.dataset.occupied=String(i<count)});host.dataset.filledBlocks=String(count)}
function fillTo(from,to,animate){fill(from);if(!animate){fill(to);return}const gen=generation;for(let i=from+1;i<=to;i++){const id=setTimeout(()=>{if(generation===gen&&active)fill(i)},(i-from)*145);fillTimers.push(id)}}
function visibility(id,visible,animate){const node=objects.get(id),was=node.dataset.shown==="true";node.dataset.shown=String(visible);node.style.opacity=visible?"1":"0";node.setAttribute("aria-hidden",String(!visible));if(animate&&was!==visible&&!["write","saved-file","lost-file","deleted-pod"].includes(id)){animations.push(node.animate([{opacity:was?1:0},{opacity:visible?1:0}],{duration:visible?360:190,easing:"ease-out"}))}}
function destroy(){host.dataset.destruction="playing";const gen=generation;pieces.forEach((piece,i)=>{const col=i%6,row=Math.floor(i/6),dx=(col-2.5)*34,dy=(row-1)*58+22,angle=(col-2.5)*17+(row-1)*12;const a=piece.animate([{opacity:1,transform:"translate(0px,0px) rotate(0deg) scale(1)"},{opacity:1,offset:.24,transform:`translate(${dx*.4}px,${dy*.4}px) rotate(${angle*.4}deg) scale(.92)`},{opacity:0,transform:`translate(${dx}px,${dy}px) rotate(${angle}deg) scale(.18)`}],{duration:690+i*9,easing:"cubic-bezier(.15,.55,.3,1)"});piece.style.transformBox="fill-box";piece.style.transformOrigin="center";animations.push(a)});
 const id=setTimeout(()=>{if(generation===gen){host.dataset.destruction="complete";pieces.forEach(p=>p.style.opacity="0")}},900);fillTimers.push(id);
}
function setPhase(n,{motion=true}={}){n=Math.max(0,Math.min(phases.length-1,n));if(n===current)return;const previous=current,animate=previous>=0&&active&&motion&&!reduced();const occupied=Number(host.dataset.filledBlocks||0);cancel();current=n;host.dataset.clusterPhase=String(n);host.dataset.destruction="idle";title.textContent=phases[n].title;desc.textContent=phases[n].detail;
const shown={"original-pod":n<2,"replacement-pod":n>=3,"write":n<2,"saved-file":n===1,"deleted-pod":n===2,"lost-file":n>=2,"empty-local":n>=3,"lost-access":n>=4};
for(const [id,on] of Object.entries(shown))visibility(id,on,animate&&!(n===2&&id==="original-pod"));
if(n===0)fillTo(0,4,animate||active&&!reduced());else if(n===1)fillTo(Math.min(occupied,4),12,animate);else {fill(0);if(n===2&&previous<2&&animate)destroy()}
playback();
}
host.setPhase=setPhase;host.setActive=on=>{if(active===on)return;active=on;if(!active){cancel();if(current===2)host.dataset.destruction="complete"}else{layout();document.fonts.ready.then(layout);if(current<=1)fillTo(Number(host.dataset.filledBlocks||0),current===0?4:12,!reduced())}playback()};host.stopMotion=()=>host.setActive(false);
setPhase(0,{motion:false});return host;
}
window.ClusterOpeningStory={create,phases};
})(window);
