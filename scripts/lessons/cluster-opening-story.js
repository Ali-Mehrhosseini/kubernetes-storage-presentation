(function clusterStory(window){"use strict";
const ns="http://www.w3.org/2000/svg";
const phases=[
{title:"An application runs on Worker 1",detail:"A shop application runs inside a Kubernetes Pod.",old:"running",file:"empty",replacement:false,storage:false},
{title:"The application saves a customer order",detail:"order-1042.txt is written to the container’s writable layer on Worker 1.",old:"running",file:"saved",replacement:false,storage:false},
{title:"A Pod can disappear — its local data can be lost",detail:"Deleting the Pod removes its container-local storage. The worker itself still exists.",old:"deleted",file:"lost",replacement:false,storage:false},
{title:"Kubernetes starts a replacement on Worker 2",detail:"A controller creates a new Pod. Its local filesystem does not contain the old order.",old:"gone",file:"lost",replacement:true,storage:false},
{title:"The application is running. The order is not available.",detail:"Worker 2 cannot automatically access data left on Worker 1. Container-local data is not guaranteed to survive.",old:"gone",file:"lost",replacement:true,storage:false},
{title:"Data needs a lifetime independent of the Pod",detail:"Persistent storage must be created and used separately from the Pod. It does not recover an already-lost order.",old:"gone",file:"lost",replacement:true,storage:true}
];
const esc=s=>String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
function create(){
 const host=document.createElement("div");host.className="cluster-story";host.dataset.clusterPhase="0";
 const title=document.createElement("h2");title.className="cluster-headline";
 const desc=document.createElement("p");desc.className="cluster-caption";
 const visual=document.createElement("div");visual.className="cluster-visual";
 const text=(x,y,s,size=21,extra="")=>`<text x="${x}" y="${y}" font-size="${size}" ${extra}>${esc(s)}</text>`;
 const pod=(x,id,replacement)=>`<g transform="translate(${x} 131)" data-cluster-object="${id}" class="cluster-object pod-object"><rect width="300" height="122" rx="12" class="pod-frame"/><g transform="translate(20 24)" stroke="#d7eaff" stroke-width="2.5" stroke-linejoin="round"><path d="M25 0L47 13V38L25 51L3 38V13Z" fill="#326ce5"/><path d="M3 13L25 26L47 13M25 26V51" fill="none"/></g>${text(87,38,replacement?"Replacement Pod":"Shop Pod",23,'class="pod-name"')}${text(87,64,"Shop application",17,'class="quiet-text"') }<circle cx="91" cy="93" r="5" fill="#48dc9a"/>${text(103,99,"Running",17,'fill="#48dc9a"')}<g transform="translate(249 19)">${text(0,0,replacement?"B":"A",14,'class="pod-identity" text-anchor="end"')}</g></g>`;
 const disk=(x,i)=>`<g transform="translate(${x} 300)" class="disk-object"><path d="M0 19V73C0 98 300 98 300 73V19" fill="#112d3d" stroke="#52758b" stroke-width="2"/><ellipse cx="150" cy="19" rx="150" ry="19" fill="#173b50" stroke="#52758b" stroke-width="2"/><path d="M0 48C0 73 300 73 300 48" fill="none" stroke="#365568" stroke-width="1.5"/>${text(150,47,"Worker-local disk",17,'class="quiet-text" text-anchor="middle"')}</g>`;
 const worker=(x,i)=>`<g data-worker="${i}"><rect x="${x}" y="70" width="344" height="356" rx="14" class="worker-frame"/><g transform="translate(${x+20} 87)" stroke="#a9c5d6" fill="none" stroke-width="2"><rect width="30" height="21" rx="3"/><path d="M6 7H23M6 14H23"/><circle cx="25" cy="7" r="1" fill="#a9c5d6"/><circle cx="25" cy="14" r="1" fill="#a9c5d6"/></g>${text(x+64,105,"Worker "+i,25,'font-weight="650"')}${disk(x+22,i)}</g>`;
 const file=(x,y,id,label,status)=>`<g transform="translate(${x} ${y})" data-cluster-object="${id}" class="cluster-object"><rect width="264" height="39" rx="6" class="${status}"/><path d="M13 8H25L32 15V31H13Z M25 8V15H32" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/>${text(43,26,label,16,'font-family="ui-monospace, SFMono-Regular, Consolas, monospace"')}</g>`;
 visual.innerHTML=`<svg xmlns="${ns}" class="cluster-canvas" viewBox="0 0 1200 532" role="img" aria-label="Three-worker Kubernetes cluster, Pod replacement and storage lifecycle">
 <defs><marker id="cluster-write-arrow" viewBox="0 0 12 10" markerWidth="12" markerHeight="10" markerUnits="userSpaceOnUse" refX="11" refY="5" orient="auto"><path d="M0 0L11 5L0 10Z" fill="#48dc9a"/></marker></defs>
 <rect x="12" y="12" width="1176" height="427" rx="18" class="cluster-boundary"/>
 <g transform="translate(31 28)"><path d="M16 0L31 7L35 23L24 36H8L-3 23L1 7Z" fill="#326ce5"/><circle cx="16" cy="18" r="8" fill="none" stroke="#fff" stroke-width="2"/>${[0,51.4,102.8,154.2,205.7,257.1,308.6].map(a=>`<path d="M16 4V12" stroke="white" stroke-width="2" transform="rotate(${a} 16 18)"/>`).join("")}</g>
 ${text(83,51,"Kubernetes cluster",25,'font-weight="650"')}
 ${worker(36,1)}${worker(428,2)}${worker(820,3)}
 ${pod(58,"original-pod",false)}${pod(450,"replacement-pod",true)}
 <g transform="translate(58 131)" data-cluster-object="deleted-pod" class="cluster-object"><rect width="300" height="122" rx="12" fill="#542d35" fill-opacity=".26" stroke="#ee8994" stroke-width="2" stroke-dasharray="8 5"/><path d="M27 29L70 72M70 29L27 72" stroke="#ee8994" stroke-width="5" stroke-linecap="round"/>${text(88,52,"Pod deleted",25,'fill="#ffb5bd" font-weight="650"')}${text(88,81,"Container removed",17,'class="quiet-text"')}</g>
 <g data-cluster-object="write" class="cluster-object"><path d="M208 253V294" stroke="#48dc9a" stroke-width="2.5" fill="none" marker-end="url(#cluster-write-arrow)"/>${text(224,279,"Write",17,'fill="#48dc9a"')}<circle data-order-packet="true" cx="208" cy="260" r="5.5" fill="#a4ffd0"/></g>
 ${file(76,365,"saved-file","order-1042.txt","file-saved")}${file(76,365,"lost-file","Order unavailable","file-lost")}
 <g data-cluster-object="empty-local" class="cluster-object">${text(600,389,"No saved order",19,'fill="#ffb5bd" font-weight="600" text-anchor="middle"')}</g>
 <g data-cluster-object="lost-access" class="cluster-object"><path d="M375 274H424" stroke="#ee8994" stroke-width="2.5" stroke-dasharray="5 5"/><circle cx="399.5" cy="274" r="10" fill="#532f36" stroke="#ee8994" stroke-width="2"/><path d="M395 269L404 279M404 269L395 279" stroke="#ffb5bd" stroke-width="2" stroke-linecap="round"/></g>
 <g data-cluster-object="persistent" class="cluster-object"><rect x="242" y="456" width="716" height="66" rx="12" fill="#103a39" stroke="#48dc9a" stroke-width="2"/><g transform="translate(270 465)" fill="#123d3c" stroke="#8be7bf" stroke-width="1.8"><path d="M0 8V35C0 48 43 48 43 35V8"/><ellipse cx="21.5" cy="8" rx="21.5" ry="8"/><path d="M0 21C0 33 43 33 43 21" fill="none"/></g>${text(335,484,"Persistent storage",25,'fill="#a4ffd0" font-weight="650"')}${text(335,508,"Independent lifecycle · solution introduced next",17,'class="quiet-text"')}</g>
 </svg>`;
 host.append(title,visual,desc);
 const svg=visual.querySelector("svg"),objects=new Map([...svg.querySelectorAll("[data-cluster-object]")].map(e=>[e.dataset.clusterObject,e]));
 let current=-1,animations=[];
 function visibility(id,visible,animate){const e=objects.get(id);const was=e.dataset.shown==="true";e.dataset.shown=String(visible);e.style.opacity=visible?"1":"0";e.setAttribute("aria-hidden",String(!visible));if(animate&&was!==visible){const a=e.animate([{opacity:was?1:0},{opacity:visible?1:0}],{duration:visible?380:300,easing:"ease-out"});animations.push(a)}}
 function setPhase(n,{motion=true}={}){n=Math.max(0,Math.min(phases.length-1,n));if(n===current)return;const p=phases[n],animate=current>=0&&motion&&!matchMedia("(prefers-reduced-motion: reduce)").matches;for(const a of animations)a.cancel();animations=[];current=n;host.dataset.clusterPhase=String(n);title.textContent=p.title;desc.textContent=p.detail;
 const shown={"original-pod":p.old==="running","deleted-pod":p.old==="deleted","replacement-pod":p.replacement,"write":p.file==="saved","saved-file":p.file==="saved","lost-file":p.file==="lost","empty-local":p.replacement,"lost-access":n>=4,"persistent":p.storage};
 for(const [id,visible] of Object.entries(shown))visibility(id,visible,animate);
 if(n===1&&animate){const packet=svg.querySelector("[data-order-packet]");animations.push(packet.animate([{transform:"translateY(0px)",opacity:1},{transform:"translateY(29px)",opacity:1,offset:.85},{transform:"translateY(29px)",opacity:0}],{duration:650,easing:"linear"}));}
 if(n===3&&animate){const e=objects.get("replacement-pod");animations.push(e.animate([{opacity:0,translate:"0 -12px"},{opacity:1,translate:"0 0"}],{duration:450,easing:"ease-out"}))}
 }
 host.setPhase=setPhase;host.stopMotion=()=>{for(const a of animations)a.cancel();animations=[]};setPhase(0,{motion:false});return host;
}
window.ClusterOpeningStory={create,phases};
})(window);
