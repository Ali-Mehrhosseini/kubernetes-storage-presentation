/* One persistent camera world and a single seekable GSAP timeline. */
(()=>{
"use strict";
const checkpoints=[0,4,9,14,24,32,43,48], names=["cluster","worker","incoming","disk","read","replication","return"];
const colors={A:"#2563eb",B:"#0891b2",C:"#d97706",request:"#7c3aed"};
const hosts=[...document.querySelectorAll("[data-cine-host]")];
if(!hosts.length)return;
const S=(tag,attrs={},children="")=>"<"+tag+" "+Object.entries(attrs).map(([k,v])=>k+'="'+v+'"').join(" ")+">"+children+"</"+tag+">";
const txt=(x,y,t,cls="cine-label",extra={})=>S("text",{x,y,class:cls,...extra},t);
const rect=(x,y,width,height,rx,cls,extra={})=>S("rect",{x,y,width,height,rx,class:cls,...extra});
const group=(key,children,extra={})=>S("g",{"data-part":key,...extra},children);
const drive=(x,y)=>S("g",{transform:"translate("+x+" "+y+")"},rect(0,0,86,57,9,"cine-drive")+rect(7,6,72,45,6,"cine-drive-inner")+S("circle",{cx:37,cy:28,r:18,class:"cine-platter"})+S("circle",{cx:37,cy:28,r:4,fill:"#64748b"})+S("path",{d:"M69 45L53 29L37 28",stroke:"#64748b","stroke-width":3,fill:"none","stroke-linecap":"round"}));
const chip=(x,y)=>S("g",{transform:"translate("+x+" "+y+")"},rect(3,3,22,22,5,"cine-chip")+S("path",{d:"M10 0V3M18 0V3M10 25V28M18 25V28M0 10H3M0 18H3M25 10H28M25 18H28M10 14H18M14 10V18",stroke:"#b91c1c","stroke-width":1.5,fill:"none","stroke-linecap":"round"}));
const icon=(name,x,y,w)=>S("image",{x,y,width:w,height:w,href:"../icons/official/kubernetes/"+name+".svg","data-icon":name});
const token=(x,y,label,c,w=32)=>S("g",{transform:"translate("+x+" "+y+")"},rect(-w/2,-11,w,22,6,"cine-token",{fill:c})+txt(0,4,label,"cine-token-text"));
const centers=[107,253,487,633,867,1013];
const routes={
 incoming:"M120 87 C120 108 10 92 10 132 L10 243 L42 243",
 incomingB:"M176 87 C176 108 10 92 10 132 L10 243 L42 243",
 incomingC:"M232 87 C232 108 10 92 10 132 L10 243 L42 243",
 writeA:"M107 264 L107 307 C107 328 73 330 73 355",
 writeB:"M107 264 L107 355",
 writeC:"M107 264 L107 307 C107 328 141 330 141 355",
 readRequest:"M176 87 C176 108 10 92 10 132 L10 243 L42 243",
 readLocal:"M107 264 L107 355",
 returnLocal:"M107 355 L107 264",
 returnClient:"M42 243 L10 243 L10 132 C10 92 176 108 176 87",
 rep2:"M42 243 L10 243 L10 118 Q10 105 24 105 L384 105 Q394 105 394 118 L394 243 L422 243",
 rep4:"M42 243 L10 243 L10 118 Q10 98 30 98 L764 98 Q774 98 774 118 L774 243 L802 243",
 disk2:"M487 264 L487 307 C487 328 453 330 453 355",
 disk4:"M867 264 L867 307 C867 328 833 330 833 355"
};
const flights=[
 {k:"inA",route:"incoming",label:"A",start:10,end:12.5},
 {k:"writeA",route:"writeA",label:"A",start:15,end:17.3},
 {k:"inB",route:"incomingB",label:"B",start:17.6,end:19.1},
 {k:"writeB",route:"writeB",label:"B",start:19.25,end:20.8},
 {k:"inC",route:"incomingC",label:"C",start:18.8,end:20.5},
 {k:"writeC",route:"writeC",label:"C",start:20.8,end:22.3},
 {k:"read",route:"readRequest",label:"READ B",start:24.7,end:26.15},
 {k:"readDisk",route:"readLocal",label:"READ B",start:26.25,end:27.25},
 {k:"returnDisk",route:"returnLocal",label:"B",start:27.6,end:28.6},
 {k:"returnClient",route:"returnClient",label:"B",start:28.85,end:30.5},
 {k:"copy2",route:"rep2",label:"A",start:33.7,end:36},
 {k:"copy4",route:"rep4",label:"A",start:34.5,end:38.2},
 {k:"save2",route:"disk2",label:"A",start:36.1,end:37.5},
 {k:"save4",route:"disk4",label:"A",start:38.35,end:39.8}
].map(f=>({...f,color:f.label.startsWith("READ")?colors.request:colors[f.label],p:{x:0,y:0}}));
const camera={x:560,y:215,z:1};
const shots=[
 [0,560,215,1],[1.2,560,215,1],[4,508,222,1.04],
 [6.1,310,270,1.52],[9,310,270,1.52],
 [10,240,190,1.17],[12.5,230,224,1.32],[14,230,232,1.32],
 [15,230,245,1.32],[16.8,235,332,1.72],[17.7,235,332,1.72],[19.1,250,215,1.13],[24,250,215,1.13],
 [25.7,240,200,1.18],[27.2,235,315,1.56],[28.6,235,260,1.35],[30.5,240,195,1.16],[32,250,215,1.13],
 [33.5,560,215,1],[36,487,251,1.19],[37.6,487,302,1.30],[38.3,790,245,1.17],[39.8,867,302,1.29],[42,560,215,1],[43,560,215,1],
 [48,560,215,1]
];
const layers={background:"",enclosure:"",software:"",storage:"",network:"",activity:"",data:""};
layers.background=group("boundary",rect(18,132,1084,285,24,"cine-boundary")+txt(35,151,"Ceph storage cluster","cine-cluster-label"),{opacity:0});
layers.background+=group("client",rect(72,10,242,77,13,"cine-client")+icon("pod",82,17,28)+txt(121,31,"Ceph client","cine-title")+[["A",120],["B",176],["C",232]].map(([l,x])=>group("client-"+l,token(x,67,l,colors[l]))).join("")+group("client-result",token(288,67,"B",colors.B)),{opacity:0});
for(let i=0;i<3;i++){
 const x=24+i*380;
 layers.enclosure+=group("worker-"+i,group("shell-"+i,rect(x,160,312,252,19,"cine-worker"),{"clip-path":"url(#cine-shell-mask-"+i+")"})+icon("node",x+12,169,25)+txt(x+46,187,"Worker "+(i+1),"cine-title"),{"data-worker":i});
 for(let j=0;j<2;j++){
  const k=2*i+j,c=centers[k],dx=c-65;
  layers.software+=group("osd-"+k,rect(dx,222,130,42,10,"cine-osd")+chip(dx+9,229)+txt(dx+46,248,"osd."+k,"cine-osd-label")+group("input-"+k,rect(dx+104,232,16,20,4,"cine-input")),{"data-worker":i,"data-osd":k,"clip-path":"url(#cine-osd-mask-"+k+")"});
  layers.storage+=group("disk-"+k,rect(dx,310,130,76,11,"cine-disk")+group("art-"+k,drive(c-43,319))+group("cut-"+k,rect(dx+7,319,116,58,8,"cine-cut")+txt(c,375,"Stored data","cine-small",{"text-anchor":"middle"})+["A","B","C"].map((l,z)=>group("stored-"+k+"-"+l,token(c-34+34*z,355,l,colors[l],28))).join(""),{"clip-path":"url(#cine-cut-mask-"+k+")",opacity:0})+txt(c,401,"Disk "+(k+1)+" · 1 TiB","cine-disk-label",{"text-anchor":"middle"}),{"data-worker":i});
  layers.network+=group("pipe-"+k,S("path",{d:"M"+c+" 264V310",class:"cine-pipe"}),{"data-worker":i});
 }
}
layers.network+=group("bus",S("path",{d:"M10 105H1102",class:"cine-bus"})+txt(560,96,"Shared network","cine-network-label",{"text-anchor":"middle"}),{opacity:0});
for(const [k,d] of Object.entries(routes))layers.network+=S("path",{"data-route":k,d,class:"cine-route",opacity:0});
for(const k of [0,2,4])layers.activity+=group("activity-"+k,rect(centers[k]-67,220,134,46,12,"cine-activity"),{opacity:0});
layers.activity+=group("read-highlight",rect(92,341,30,28,5,"cine-read-highlight"),{opacity:0});
layers.activity+=group("pending-A",token(148,243,"A",colors.A,25),{opacity:0});
for(const f of flights)layers.data+=group("flight-"+f.k,token(0,0,f.label,f.color,f.label==="READ B"?60:30),{opacity:0});
const defs=S("defs",{},centers.map((x,k)=>S("clipPath",{id:"cine-cut-mask-"+k},rect(x-58,319,116,58,8,"",{"data-mask":k}))+S("clipPath",{id:"cine-osd-mask-"+k},rect(x-65,222,130,42,10,"",{"data-osd-mask":k}))).join("")+[0,1,2].map(i=>S("clipPath",{id:"cine-shell-mask-"+i},rect(24+i*380,160,312,252,19,"",{"data-shell-mask":i}))).join(""));
const world=document.createElementNS("http://www.w3.org/2000/svg","svg");
world.setAttribute("viewBox","0 0 1120 430");world.setAttribute("class","cine-world");world.setAttribute("role","img");world.setAttribute("aria-label","Three Kubernetes workers with six OSD processes and six physical disks");
world.innerHTML=defs+S("g",{"data-camera":""},Object.entries(layers).map(([k,v])=>S("g",{"data-layer":k},v)).join(""));
const parts=new Map([...world.querySelectorAll("[data-part]")].map(e=>[e.dataset.part,e]));
const routeEls=new Map([...world.querySelectorAll("[data-route]")].map(e=>[e.dataset.route,e]));
const clamp=x=>Math.max(0,Math.min(1,x)),ramp=(t,a,b)=>clamp((t-a)/(b-a)),between=(t,a,b)=>t>=a&&t<b;
const opacity=(key,v)=>parts.get(key)?.setAttribute("opacity",String(v));
const sceneAt=t=>Math.max(0,checkpoints.slice(0,-1).findLastIndex(x=>t>=x));
let tl=null,active=null,scene=0,end=4,playing=false,ready=!!(window.gsap&&window.MotionPathPlugin),reduced=matchMedia("(prefers-reduced-motion: reduce)").matches;
function cameraAt(t){for(let i=1;i<shots.length;i++)if(t<=shots[i][0]){const a=shots[i-1],b=shots[i],u=ramp(t,a[0],b[0]);return {x:a[1]+(b[1]-a[1])*u,y:a[2]+(b[2]-a[2])*u,z:a[3]+(b[3]-a[3])*u}}return {x:560,y:215,z:1}}
function render(t){
 const c=ready?camera:cameraAt(t),n=sceneAt(t);
 world.querySelector("[data-camera]").setAttribute("transform","translate("+(560-c.x*c.z)+" "+(215-c.y*c.z)+") scale("+c.z+")");
 opacity("boundary",ramp(t,0,.95));opacity("bus",ramp(t,.7,1.7));opacity("client",ramp(t,9,10));
 for(const l of ["A","B","C"]){const cutoff={A:10,B:17.6,C:18.8}[l];opacity("client-"+l,t<cutoff?1:0)}
 opacity("client-result",t>=30.5?1:0);
 for(let i=0;i<3;i++){
  const focus=t<2?1:t<4?1-.62*ramp(t,2,4):t<32?.22:t<33.7?.22+.78*ramp(t,32,33.7):1;
  const dim=i===0?1:focus;
  world.querySelectorAll('[data-worker="'+i+'"]').forEach(e=>e.setAttribute("opacity",dim));
  const worker=parts.get("worker-"+i);worker.setAttribute("opacity",dim);const shell=parts.get("shell-"+i);shell.setAttribute("opacity",i===0&&t>=4&&t<9?1-.6*ramp(t,4,6):1);world.querySelector('[data-shell-mask="'+i+'"]').setAttribute("height",String(i===0&&t>=4&&t<9?252-32*ramp(t,4,6):252));
 }
 for(let k=0;k<6;k++){
  const shown=k<2?ramp(t,5.1+k*.6,6.2+k*.6):ramp(t,42,45);
  const dim=k<2?1:t<32?.22:1;
  const sw=parts.get("osd-"+k),pipe=parts.get("pipe-"+k);
  // Replica processes must already be visible during their copy operations.
  const reveal=k===2||k===4?Math.max(shown,ramp(t,32,33.7)):shown;
  sw.setAttribute("opacity",reveal*dim);pipe.setAttribute("opacity",reveal*dim);
  sw.setAttribute("transform","translate(0 "+(12*(1-reveal))+")");world.querySelector('[data-osd-mask="'+k+'"]').setAttribute("height",String(42*reveal));
  const cut=k===0?ramp(t,15.2,16.9):k===2?ramp(t,36,37.1):k===4?ramp(t,38.2,39.4):0;
  opacity("art-"+k,1-cut);opacity("cut-"+k,cut);
  const mask=world.querySelector('[data-mask="'+k+'"]');mask.setAttribute("width",String(116*cut));
  for(const l of ["A","B","C"]){const at=k===0?{A:17.3,B:20.8,C:22.3}[l]:l==="A"&&k===2?37.5:l==="A"&&k===4?39.8:Infinity;opacity("stored-"+k+"-"+l,t>=at?1:0)}
 }
 for(const p of routeEls.values())p.setAttribute("opacity","0");
 for(const f of flights){
  const on=between(t,f.start,f.end),el=parts.get("flight-"+f.k);el.setAttribute("opacity",on?"1":"0");
  if(on){el.setAttribute("transform","translate("+f.p.x+" "+f.p.y+")");routeEls.get(f.route).setAttribute("opacity",".78");routeEls.get(f.route).setAttribute("stroke",f.color)}
 }
 opacity("pending-A",between(t,12.5,15)?1:0);
 opacity("activity-0",between(t,12.5,17.3)||between(t,19.1,22.3)||between(t,26.15,30.5)||between(t,33.7,38.2)?1:0);
 opacity("activity-2",between(t,36,37.5)?1:0);opacity("activity-4",between(t,38.2,39.8)?1:0);if(t>=45&&t<47.7){for(let k=0;k<6;k++){const a=parts.get("osd-"+k),d=parts.get("disk-"+k);const p=clamp(1-Math.abs(t-(45.2+k*.28))/.45);a.querySelector("rect").setAttribute("stroke-width",String(1.2+2*p));d.querySelector("rect").setAttribute("stroke-width",String(1.3+2*p))}}else{for(let k=0;k<6;k++){parts.get("osd-"+k).querySelector("rect").removeAttribute("stroke-width");parts.get("disk-"+k).querySelector("rect").removeAttribute("stroke-width")}}
 opacity("read-highlight",between(t,27.25,28.6)?1:0);
 if(active){const input=active.querySelector("[data-cine-seek]"),out=active.querySelector("[data-cine-progress]");if(input)input.value=String(Math.round((t-checkpoints[scene])*100)/100);if(out)out.textContent=Math.max(0,t-checkpoints[scene]).toFixed(1)+" / "+(end-checkpoints[scene])+" s"}
}
function snapshot(host,t){
 if(ready){tl.time(t,true)}render(t);const clone=world.cloneNode(true),suffix="-snapshot-"+host.closest("section").id;
 clone.querySelectorAll("[id]").forEach(e=>{e.id+=suffix});clone.querySelectorAll("[clip-path]").forEach(e=>e.setAttribute("clip-path",e.getAttribute("clip-path").replace(")",suffix+")")));clone.dataset.snapshot="true";host.replaceChildren(clone);
}
function tick(){if(!active)return;const t=tl.time();if(playing&&t>=end-.025){tl.pause();tl.time(end,true);playing=false;render(end);update();return}render(t)}
if(ready){
 gsap.registerPlugin(MotionPathPlugin);tl=gsap.timeline({paused:true,onUpdate:tick});
 checkpoints.slice(0,-1).forEach((t,i)=>tl.addLabel(names[i],t));
 for(let i=1;i<shots.length;i++){const a=shots[i-1],b=shots[i];tl.fromTo(camera,{x:a[1],y:a[2],z:a[3]},{x:b[1],y:b[2],z:b[3],duration:b[0]-a[0],ease:"power2.inOut",immediateRender:false},a[0])}
 for(const f of flights){const d=routes[f.route];const xy=d.match(/^M([\d.]+) ([\d.]+)/);tl.fromTo(f.p,{x:+xy[1],y:+xy[2]},{motionPath:{path:d,fromCurrent:false},duration:f.end-f.start,ease:"power1.inOut",immediateRender:false},f.start)}
}
function update(){if(!active)return;active.querySelector("[data-cine-play]").textContent=playing?"Pause":"Play";active.querySelectorAll("[data-cine-play],[data-cine-replay],[data-cine-speed]").forEach(b=>b.disabled=!ready||reduced);active.querySelectorAll("[data-cine-seek],[data-cine-reset]").forEach(b=>b.disabled=!ready);active.querySelector("[data-cine-state]").textContent=!ready?"Static view · GSAP unavailable":reduced?"Reduced motion · final state":playing?"Playing":tl.time()>=end-.025?"Complete":"Paused"}
function seek(t){if(!ready)return;tl.pause();playing=false;tl.time(t,true);render(t);update()}
function deactivate(){if(tl)tl.pause();playing=false;if(active){const old=active;active=null;snapshot(old.querySelector("[data-cine-host]"),checkpoints[Number(old.dataset.cineScene)+1]-.001)}}
function activate(s){deactivate();if(!s?.hasAttribute("data-cine-scene"))return;active=s;scene=Number(s.dataset.cineScene);end=checkpoints[scene+1];const host=s.querySelector("[data-cine-host]");host.replaceChildren(world);const input=s.querySelector("[data-cine-seek]");input.max=String(end-checkpoints[scene]);if(tl)tl.timeScale(Number(s.querySelector("[data-cine-speed]").value));if(!ready||reduced){if(ready)tl.time(end-.001,true);render(end-.001);update();return}seek(checkpoints[scene]);if(scene<2||scene===6)start()}
function start(){if(!active||!ready||reduced)return;if(playing){tl.pause();playing=false;update();return}if(tl.time()>=end-.025)seek(checkpoints[scene]);playing=true;tl.play();update()}
function replay(){if(!active||!ready||reduced)return;seek(checkpoints[scene]);start()}
hosts.forEach(h=>snapshot(h,checkpoints[Number(h.closest("section").dataset.cineScene)+1]-.001));
document.addEventListener("click",e=>{const b=e.target.closest("[data-cine-play],[data-cine-replay],[data-cine-reset]");if(!b||!active?.contains(b))return;e.stopPropagation();b.blur();if(b.hasAttribute("data-cine-play"))start();else if(b.hasAttribute("data-cine-replay"))replay();else seek(checkpoints[scene])});
document.addEventListener("input",e=>{if(active?.contains(e.target)&&e.target.hasAttribute("data-cine-seek"))seek(checkpoints[scene]+Number(e.target.value))});
document.addEventListener("change",e=>{if(active?.contains(e.target)&&e.target.hasAttribute("data-cine-speed")&&tl)tl.timeScale(Number(e.target.value))});
document.addEventListener("visibilitychange",()=>{if(document.hidden&&playing){tl.pause();playing=false;update()}});
Reveal.on("ready",e=>activate(e.currentSlide||Reveal.getCurrentSlide()));Reveal.on("slidechanged",e=>activate(e.currentSlide));
document.addEventListener("error",e=>{const im=e.target;if(im?.hasAttribute?.("data-icon")&&!im.hasAttribute("data-fallback")){im.setAttribute("data-fallback","1");im.setAttribute("href","https://cdn.jsdelivr.net/gh/Ali-Mehrhosseini/kubernetes-storage-presentation@main/icons/official/kubernetes/"+im.dataset.icon+".svg")}},true);
window.CephOSDCinema={replay,seek,checkpoints:checkpoints.slice(),labels:names.slice(),get state(){return {scene,time:tl?.time()??end,playing,ready}}};
})();
