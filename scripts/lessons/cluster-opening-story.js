(function clusterStory(window){"use strict";
const A=window.StorageArchitecture,blue="#326CE5",dark="#20252c",muted="#58677a",green="#16a34a",red="#dc2626",gray="#94a3b8",paleBlue="#dbe7fb";
const phases=[
{title:"A database runs on Worker 1",detail:"The database saves its records on the local disk."},
{title:"The database saves customer orders",detail:"Orders are stored on Worker 1."},
{title:"Worker 1 is taken out of service",detail:"Kubernetes evicts the database Pod. Its disk and saved records remain intact."},
{title:"Kubernetes creates a new database Pod on Worker 2",detail:"The new Pod uses Worker 2’s local disk."},
{title:"The database is running, but its orders are missing",detail:"The saved orders are still on Worker 1."},
{title:"Storage must be independent of Pod placement",detail:"The replacement needs access to the same persistent data."}];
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
const mark="opening-write-"+(++serial),readMark=mark+"-read";
function disk(x,i){
 const dx=x+38,dw=W-76;
 const orderSlots=[3,4,5,9,10,11],existing={0:i===1?"801":"901",1:i===1?"802":"902",6:i===1?"803":"903",7:i===1?"804":"904"};
 const slots=Array.from({length:12},(_,j)=>{const xx=dx+22+(j%6)*66,yy=diskY+63+Math.floor(j/6)*47,orderIndex=i===1?orderSlots.indexOf(j):-1,base=existing[j];
 return `<g data-block="${j}" data-disk-node="${i}">${r(xx,yy,58,34,base?"#cbd5e1":"#fff",base?"#94a3b8":"#bcc8d6",5,1.5)}
 ${base?`<g data-existing-data="${base}">${t(xx+29,yy+23,base,17,dark,600)}</g>`:""}
 ${orderIndex>=0?`<g data-filled-block="${orderIndex}" data-order-id="${1042+orderIndex}" opacity="0"><rect data-order-rect="true" x="${xx}" y="${yy}" width="58" height="34" rx="5" fill="#d7fae4" stroke="${green}" stroke-width="2"/><text data-order-label="true" x="${xx+29}" y="${yy+23}" font-size="17" font-weight="700" fill="#166534" text-anchor="middle">${1042+orderIndex}</text></g>`:""}</g>`}).join("");
 return `<g data-physical-disk="${i}">${r(dx,diskY,dw,diskH,"#e2e6ec",gray,13,2.5)}
 ${label(dx+6,diskY+5,dw-12,49,"longhorn.disk",[["Physical disk",26,dark]],{iconSize:34})}
 ${slots}
 </g>`;
}
function worker(x,i){return `<g data-worker="${i}">${r(x,8,W,494,"#f7f8fa",gray,14,2)}
 ${label(x,8,W,55,"k8s.node",[["Worker "+i,27,dark]],{iconSize:36})}${disk(x,i)}</g>`}
function pod(x,id,newPod){return group(id,`${r(x+38,podY,W-76,podH,paleBlue,blue,11,3)}
 ${label(x+38,podY,W-76,podH,"k8s.pod",[[newPod?"New Database Pod":"Database Pod",29,"#1d3fae"]],{iconSize:40,padY:6})}`)}
const path="M315 143V294";
const write=group("write",`<path data-write-path="true" d="${path}" fill="none" stroke="${blue}" stroke-width="3.2"${A.connector.wireAttrs(path)} marker-end="url(#${mark})"/>
 ${A.connector.packet(path,blue,1.35,{scale:1.35,spacing:45})}${t(342,213,"WRITE",24,blue,700,"start")}`);
const readPath="M885 143V294";
const read=group("read",`<path data-read-path="true" d="${readPath}" fill="none" stroke="${blue}" stroke-width="3.2"${A.connector.wireAttrs(readPath)} marker-end="url(#${readMark})"/>${A.connector.packet(readPath,blue,1.35,{scale:1.35,spacing:45})}${t(910,205,"READ #1042",22,blue,700,"start")}${t(910,232,"Not found",20,red,700,"start")}`);
const shards=Array.from({length:18},(_,i)=>{const col=i%6,row=Math.floor(i/6),x=98+col*72,y=67+row*25;return `<g data-shard="${i}" style="opacity:0"><rect x="${x+2}" y="${y+2}" width="68" height="21" rx="3" fill="${i%3===0?blue:paleBlue}" stroke="${blue}" stroke-width="1.5"/></g>`}).join("");
visual.innerHTML=`<svg xmlns="http://www.w3.org/2000/svg" class="cluster-canvas" viewBox="0 0 1200 510" role="img" aria-label="Two Kubernetes workers, database writes, node maintenance, replacement Pod and inaccessible node-local orders">
<defs>${A.connector.arrowMarker(mark,blue)}${A.connector.arrowMarker(readMark,blue)}</defs>
${workers.map((x,i)=>worker(x,i+1)).join("")}
${pod(60,"original-pod",false)}${pod(630,"replacement-pod",true)}
${write}
${group("deleted-pod",`${t(315,119,"Pod evicted",28,red)}`)}
${group("maintenance",`${r(183,167,264,42,"#fff1f1","#dc2626",8,1.8)}${t(315,194,"Maintenance",21,red)}`)}
${read}
<g data-destruction-effect="true" aria-hidden="true">${shards}</g>
</svg>`;
host.append(title,visual,desc);
const svg=visual.querySelector("svg"),objects=new Map([...host.querySelectorAll("[data-cluster-object]")].map(e=>[e.dataset.clusterObject,e]));
const blocks=[...svg.querySelectorAll('[data-disk-node="1"] [data-filled-block]')],pieces=[...svg.querySelectorAll("[data-shard]")];
let current=-1,active=false,animations=[],fillTimers=[],generation=0;
const reduced=()=>matchMedia("(prefers-reduced-motion: reduce)").matches;
const layout=()=>{if(svg.isConnected)A.layoutLabels(svg)};host.refreshLayout=layout;
function cancel(){generation++;for(const a of animations)a.cancel();animations=[];for(const id of fillTimers)clearTimeout(id);fillTimers=[];pieces.forEach(p=>{p.style.opacity="0"})}
function playback(){const run=active&&current>=0&&current<=1&&!reduced();const reading=active&&current>=4&&!reduced();host.dataset.writeRunning=String(run);host.dataset.readRunning=String(reading);if(run||reading)svg.unpauseAnimations?.();else svg.pauseAnimations?.()}
function fill(count,stale=false){blocks.forEach((b,i)=>{const filled=i<count;b.setAttribute("opacity",filled?"1":"0");b.dataset.occupied=String(filled);b.dataset.orderState=!filled?"free":stale?"inaccessible":"available";
 const rect=b.querySelector("[data-order-rect]"),label=b.querySelector("[data-order-label]");rect.setAttribute("fill",stale?"#fef3c7":"#d7fae4");rect.setAttribute("stroke",stale?"#b7791f":green);rect.setAttribute("stroke-dasharray",stale?"4 3":"none");label.setAttribute("fill",stale?"#92400e":"#166534");
 });host.dataset.filledBlocks=String(count);host.dataset.oldDataState=stale?"inaccessible":"available"}
function fillTo(from,to,animate){fill(from);if(!animate){fill(to);return}const gen=generation;for(let i=from+1;i<=to;i++){const id=setTimeout(()=>{if(generation===gen&&active)fill(i)},(i-from)*145);fillTimers.push(id)}}
function visibility(id,visible,animate){const node=objects.get(id),was=node.dataset.shown==="true";node.dataset.shown=String(visible);node.style.opacity=visible?"1":"0";node.setAttribute("aria-hidden",String(!visible));if(animate&&was!==visible&&!["write","read","deleted-pod"].includes(id)){animations.push(node.animate([{opacity:was?1:0},{opacity:visible?1:0}],{duration:visible?360:190,easing:"ease-out"}))}}
function destroy(){host.dataset.destruction="playing";const gen=generation;pieces.forEach((piece,i)=>{const col=i%6,row=Math.floor(i/6),dx=(col-2.5)*34,dy=(row-1)*58+22,angle=(col-2.5)*17+(row-1)*12;const a=piece.animate([{opacity:1,transform:"translate(0px,0px) rotate(0deg) scale(1)"},{opacity:1,offset:.24,transform:`translate(${dx*.4}px,${dy*.4}px) rotate(${angle*.4}deg) scale(.92)`},{opacity:0,transform:`translate(${dx}px,${dy}px) rotate(${angle}deg) scale(.18)`}],{duration:690+i*9,easing:"cubic-bezier(.15,.55,.3,1)"});piece.style.transformBox="fill-box";piece.style.transformOrigin="center";animations.push(a)});
 const id=setTimeout(()=>{if(generation===gen){host.dataset.destruction="complete";pieces.forEach(p=>p.style.opacity="0")}},900);fillTimers.push(id);
}
function setPhase(n,{motion=true}={}){n=Math.max(0,Math.min(phases.length-1,n));if(n===current)return;const previous=current,animate=previous>=0&&active&&motion&&!reduced();const occupied=Number(host.dataset.filledBlocks||0);cancel();current=n;host.dataset.clusterPhase=String(n);host.dataset.destruction="idle";title.textContent=phases[n].title;desc.textContent=phases[n].detail;
const shown={"original-pod":n<2,"replacement-pod":n>=3,"write":n<2,"deleted-pod":n===2,"maintenance":n>=2,"read":n>=4};
for(const [id,on] of Object.entries(shown))visibility(id,on,animate&&!(n===2&&id==="original-pod"));
if(n===0)fillTo(0,2,animate||active&&!reduced());else if(n===1)fillTo(Math.min(occupied,2),6,animate);else {fill(6,true);if(n===2&&previous<2&&animate)destroy()}
playback();
}
host.setPhase=setPhase;host.setActive=on=>{if(active===on)return;active=on;if(!active){cancel();if(current===2)host.dataset.destruction="complete"}else{layout();document.fonts.ready.then(layout);if(current<=1)fillTo(Number(host.dataset.filledBlocks||0),current===0?2:6,!reduced())}playback()};host.stopMotion=()=>host.setActive(false);
setPhase(0,{motion:false});return host;
}
window.ClusterOpeningStory={create,phases};
})(window);
