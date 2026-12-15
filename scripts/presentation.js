(()=>{
"use strict";

const steps=[
["Idle","Application generates a write","The database generates a 4 KiB block write."],
["WRITE received","Engine receives the request","The engine receives the block address and its new contents."],
["Replicating","Engine distributes the write","The same 4 KiB write is sent to all three healthy replicas in parallel."],
["ACKs received","Replicas acknowledge completion","Each replica completes its write and acknowledges the operation."],
["Write completed","Engine returns success","The engine completes the block I/O request after the active replicas acknowledge it."]
];
const blue="#326CE5", purple="#8955f5", green="#16a34a", gray="#94a3b8", ink="#20252c";
function rect(x,y,w,h,fill,stroke,sw=2.5,r=12){return '<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+r+'" fill="'+fill+'" stroke="'+stroke+'" stroke-width="'+sw+'"/>'}
function txt(x,y,t,size=24,color=ink,bold=false){return '<text x="'+x+'" y="'+y+'" text-anchor="middle" fill="'+color+'" font-size="'+size+'" font-weight="'+(bold?700:400)+'">'+t+'</text>'}
function path(d,c,w,marker="",dash=false){const shared=window.StorageArchitecture.connector,attrs=marker?shared.wireAttrs(d,dash):(dash?' stroke-dasharray="9 7"':"");return '<path d="'+d+'" fill="none" stroke="'+c+'" stroke-width="'+(marker?Math.min(w,shared.geometry.maxStroke):w)+'" stroke-linejoin="round"'+attrs+(marker?' marker-end="url(#'+marker+')"':'')+'/>'}
function marker(id,color){return window.StorageArchitecture.connector.arrowMarker(id,color)}
function dot(d,c=green){return window.StorageArchitecture.connector.packet(d,c)}
function labelNode(x,y,w,h,kind,rows,opts={}){
 return window.StorageArchitecture.labelBlock({x,y,w,h,rows,...opts,icon:kind?(ix,iy,z)=>infra(kind,ix,iy,z,opts.iconColor||blue):undefined});
}
const titleRow=(text,size,color,min=Math.max(18,size-4))=>({text,size,min,color,weight:700});
const subRow=(text,size,color,min=Math.max(16,size-4),badge)=>({text,size,min,color,weight:400,badge});
function diagram(s){
 const k=s+1,done=s>=3, a=done?green:gray;
 let q='<svg class="diagram" viewBox="0 0 1200 510" role="img" aria-label="Longhorn write operation step '+k+'"><defs>'+marker('g'+k,gray)+marker('b'+k,blue)+marker('r'+k,green)+'</defs>';
 q+=rect(400,18,400,96,"#dbe7fb",blue,2.7,16)+labelNode(400,18,400,96,"box",[titleRow("Database Pod",28,"#1d3fae"),subRow("Order #1042",22,"#1d3fae",18,"#fff")],{iconSize:34});
 q+=path("M600 114 V175",s?blue:gray,s===1?6:3.5,(s?'b':'g')+k,!s);
 q+=engine(steps[s][0],s===1);
 const xs=[220,600,980], col=s>=2?green:gray, width=s===2?5:3.2;
 if(!done){
 q+=path("M600 269 V300 H220 V337",col,width,(s>=2?'r':'g')+k,s<2);
 q+=path("M600 300 H980 V337",col,width,(s>=2?'r':'g')+k,s<2);
 q+=path("M600 300 V337",col,width,(s>=2?'r':'g')+k,s<2);
 if(s===2){q+=dot("M600 269 V300 H220 V337")+dot("M600 269 V337")+dot("M600 269 V300 H980 V337")}
 }else{
 // Separate return arrows indicate acknowledgement direction, from replicas toward the engine.
 q+=path("M220 339 V300 H600",green,3.2)+path("M980 339 V300 H600",green,3.2)+path("M600 339 V272",green,3.2,'r'+k);
 }
 xs.forEach((x,i)=>{
 q+=rect(x-164,340,328,160,"#f5f6f8",a,2.5,15)+replicaHeader(x,340,i);
 [99,100,101].forEach((n,j)=>{const hit=done&&j===1,bx=x-145+j*98;q+=rect(bx,414,92,47,hit?"#22c55e":"#e2e6ec",hit?green:gray,2.4,7)+txt(bx+46,445,String(n),24,hit?"#fff":ink)});
 q+=txt(x,486,done?"4 KiB written":"Disk blocks",24,a);
 if(done){q+=rect(x+12,304,94,30,"#d7fae4","none",0,8)+txt(x+59,326,"ACK ↑",20,"#166534")}
 });
 if(s===4){q+=path("M775 226 H875 V66 H804",green,5,'r'+k)+txt(916,154,"OK",28,green,true)}
 return q+"</svg>";
}

let current=0,deck=null;
const sourcePage=document.body.dataset.topic,requestedAlias=new URLSearchParams(location.search).get('topicAlias'),alias=window.StorageProfiles?.aliases?.[requestedAlias];
const page=alias?.sourceTopic===sourcePage&&new URLSearchParams(location.search).has('profile')?requestedAlias:sourcePage;
const P=window.StorageProfiles,profile=P?.active()||null,requestedProfile=new URLSearchParams(location.search).get("profile");
const writeTitles=steps.map(v=>v[1]);
function stageSequence(id){const titles=id==="write"?writeTitles:topics.find(t=>t.id===id).steps;return P?P.sequence(profile,id,titles):titles.map((_,i)=>i)}
function stagePosition(id,n){return stageSequence(id).indexOf(n)}
function stageMove(id,n,d){const seq=stageSequence(id),i=seq.indexOf(n);return seq[Math.max(0,Math.min(seq.length-1,i+d))]}
function stageAllowed(id,n){return !profile||stageSequence(id).includes(n)}
function scale(){const v=document.querySelector(".deck-viewport");if(!v)return;document.documentElement.style.setProperty("--scale",Math.max(.05,Math.min(v.clientWidth/1280,v.clientHeight/720)*.985));if(deck)deck.layout()}
function full(){if(embedded){parent.postMessage({type:"storage-fullscreen"},location.origin);return}location.assign(presenterURL(page))}
function go(n){if(!stageAllowed("write",n))return;current=Math.max(0,Math.min(steps.length-1,n));renderWrite()}
function moveWrite(d){go(stageMove("write",current,d))}
function resetWrite(){go(stageSequence("write")[0])}
function renderWrite(){
 const i=current,st=steps[i],el=document.getElementById("write-slide");
 if(!el.querySelector(".stage")){
 el.innerHTML='<div class="stage"><div class="top"><strong>Write operation</strong>'+topicSelect(pages.findIndex(p=>p.id===page))+'<span class="counter"></span></div><div class="labdiagram"></div><div class="note" aria-live="polite"></div><div class="nav"><button data-write="prev">‹ Previous</button><button data-write="restart">↻ Restart</button><div class="progress"></div><button data-write="full" title="Full screen">⛶</button><button class="next" data-write="next">Next step ›</button></div></div>';
 el.addEventListener("click",e=>{let b=e.target.closest("[data-write]");if(!b)return;switch(b.dataset.write){case "prev":moveWrite(-1);break;case "next":moveWrite(1);break;case "restart":resetWrite();break;case "full":full();break;}});
 }
 const seq=stageSequence("write"),pos=seq.indexOf(i);
 el.querySelector(".counter").textContent="Step "+(pos+1)+" of "+seq.length;
 window.StorageArchitecture.mountScene(el.querySelector(".labdiagram"),diagram(i));
 el.querySelector(".note").innerHTML="<strong>"+(pos+1)+". "+st[1]+"</strong>"+st[2];
 el.querySelector(".progress").innerHTML=steps.map((_,j)=>'<span class="'+(j<=i?'done':'')+'"></span>').join("");
 el.querySelector('[data-write="prev"]').disabled=pos===0;
 const next=el.querySelector('[data-write="next"]');next.disabled=pos===seq.length-1;buttonIcon(next,next.disabled?"check":"arrow-right",next.disabled?"Animation complete":"Next step");
}
/* Longhorn V1 learning slides: independent local step state, shared deck navigation. */
const topics=[
 {id:"thin",title:"Thin provisioning",steps:["Volume provisioned","First 1 GB written","More data written","Logical capacity reached"]},
 {id:"engine",title:"Engine architecture",steps:["One logical block device","One active engine","Three complete replicas","Physical disks store the data"]},
 {id:"read",title:"Read operation",steps:["Application requests a block","Engine receives the read","One replica serves the request","Data returns to the engine","Application receives the block"]},
 {id:"latency",title:"Synchronous write latency",steps:["Parallel write dispatched","First acknowledgement","Second acknowledgement","All active replicas acknowledged"]},
 {id:"failure",title:"Replica failure",steps:["Three healthy replicas","One replica failed","Two replicas failed","All replicas unavailable"]}
];
const state={thin:{step:0,used:0},engine:{step:0},read:{step:0,rep:0},latency:{step:0,ms:[1,2,5]},failure:{step:0,off:[false,false,false]}};
const xx=[220,600,980], paleBlue="#dbe7fb",palePurple="#ede8fc",paleGreen="#d7fae4",red="#dc2626",orange="#ea580c";
function svgOpen(id,label){return '<svg class="diagram" viewBox="0 0 1200 510" role="img" aria-label="'+label+'"><defs>'+marker(id+'g',gray)+marker(id+'b',blue)+marker(id+'r',green)+marker(id+'x',red)+'</defs>'}
function conn(id,d,active,c=blue,animated=false){let m=c===green?'r':c===red?'x':'b';return path(d,active?c:gray,active?5:3,id+(active?m:'g'),!active)+(active&&animated?dot(d,c):'')}
function pod(label="Database Pod",sub="Order #1042",active=true){return rect(400,18,400,96,paleBlue,blue,active?4:2.5,16)+labelNode(400,18,400,96,"box",[titleRow(label,28,"#1d3fae"),subRow(sub,22,"#1d3fae",18,"#fff")],{iconSize:34})}
function engine(sub,active=true){return rect(425,181,350,88,palePurple,purple,active?5:2.5,14)+labelNode(425,181,350,88,"cpu",[titleRow("Longhorn Engine",26,"#7025d9"),subRow(sub,22,"#7025d9")],{iconSize:34,iconColor:purple})}
function blocks(x,hit,off=false){return [99,100,101].map((n,j)=>{let b=x-145+j*98,h=hit&&j===1;return rect(b,414,92,47,h?"#22c55e":"#e2e6ec",h?green:gray,2.4,7)+txt(b+46,445,String(n),24,h?"#fff":off?"#9ca3af":ink)}).join("")}
function replicaHeader(x,y,i,kind="server"){return labelNode(x-164,y,328,70,kind,[subRow("Worker "+(i+1),21,ink),titleRow("Replica "+(i+1),24,ink)],{iconSize:32,iconColor:gray,padY:5})}
function replica(x,i,active,status,off=false){let c=off?red:active?green:gray;return rect(x-164,340,328,160,off?"#fef2f2":active?"#f0fdf4":"#f5f6f8",c,active||off?3.5:2.5,15)+replicaHeader(x,340,i)+blocks(x,active&&!off,off)+txt(x,486,status,22,c,true)}
function thinDraw(a){
 let q=svgOpen("thin","Thin provisioning: "+a.used+" GB per replica");
 q+=rect(350,20,500,91,paleBlue,blue,3,16)+labelNode(350,20,500,91,"database",[titleRow("One logical volume",28,"#1d3fae"),subRow("10 GB capacity",23,"#1d3fae")],{iconSize:36});
 q+=txt(600,146,"Application data written: "+a.used+" GB",27,ink,true);
 xx.forEach((x,i)=>{
  q+=rect(x-164,177,328,252,"#f5f6f8",gray,2.5,15)+replicaHeader(x,181,i,"hard-drive");
  q+=rect(x-135,270,270,53,"#e2e6ec",gray,2,7);
  for(let j=0;j<10;j++){let hit=j<a.used;q+=rect(x-130+j*26,275,23,43,hit?green:"#f9fafb",hit?green:"#cbd5e1",1,3)}
  q+=txt(x,355,a.used+" / 10 GB",30,green,true)+txt(x,397,"Used data / logical limit",21);
 });
 q+=txt(600,478,"Total replica data: "+(a.used*3)+" GB",30,green,true);
 return q+"</svg>";
}
function engineDraw(a){
 const s=a.step;let q=svgOpen("eng","One volume, one active engine, three replicas");
 [60,440,820].forEach((x,i)=>{q+=rect(x,8,320,494,"#f7f8fa",gray,2,14)+labelNode(x,8,320,48,"server",[titleRow("Worker "+(i+1),23,ink)],{iconSize:30,padY:5})});
 q+=rect(90,59,260,55,paleBlue,blue,3,10)+labelNode(90,59,260,55,"box",[titleRow("Database Pod",25,"#1d3fae")],{iconSize:30,padY:6});
 q+=conn("eng","M220 114 V133",true);
 q+=rect(90,137,260,54,"#eaf2ff",blue,s===0?5:2,10)+labelNode(90,137,260,54,null,[titleRow("Logical block device",22,"#1d3fae",18),subRow("10 GB volume",18,"#1d3fae",15)],{padY:4});
 q+=conn("eng","M220 191 V214",s>=1);
 q+=rect(90,219,260,72,palePurple,purple,s===1?5:2,10)+labelNode(90,219,260,72,"cpu",[titleRow("Longhorn Engine",24,"#7025d9",19),subRow("Volume A",20,"#7025d9",16)],{iconSize:32,iconColor:purple,padX:12,padY:6});
 xx.forEach((x,i)=>{
  let d=i===0?"M220 291 V348":"M220 291 V315 H"+x+" V348";
  q+=conn("eng",d,s>=2,green,s===2);
  q+=rect(x-128,352,256,63,paleGreen,s>=2?green:gray,s===2?5:2,10)+labelNode(x-128,352,256,63,null,[titleRow("Replica "+(i+1),24,"#166534"),subRow("Full copy",20,"#166534")],{padY:5});
  q+=conn("eng","M"+x+" 415 V438",s>=3,green,s===3);
  q+=rect(x-92,442,184,43,"#e2e6ec",s>=3?green:gray,s===3?4:2,8)+txt(x,470,"Physical disk",23,ink,true);
 });
 q+=txt(600,302,"Network replication",21,s>=2?green:gray,true);
 return q+"</svg>";
}
function readDraw(a){
 let s=a.step,q=svgOpen("read","Single replica read, step "+(s+1));
 q+=pod("Database Pod",s===4?"Order #1042 received":"READ block 100",s===0||s===4);
 q+=conn("read",s===4?"M600 181 V116":"M600 114 V175",s===1||s===4,blue,s===1||s===4);
 q+=engine(["Idle","READ received","Reading replica "+(a.rep+1),"Data received","Read completed"][s],s===1||s===3);
 const links=xx.map((rx,i)=>{
  const selected=i===a.rep,active=selected&&(s===2||s===3);
  // Return data runs towards the engine. Render idle branches before active
  // branches so shared trunks never paint grey dashes over the blue stream.
  let d=s===3&&selected?"M"+rx+" 339 V300 H600 V272":"M600 269 V300 H"+rx+" V337";
  if(rx===600)d=s===3&&selected?"M600 339 V272":"M600 269 V337";
  return {d,active};
 });
 links.sort((a,b)=>Number(a.active)-Number(b.active)).forEach(l=>{q+=conn("read",l.d,l.active,blue,l.active)});
 xx.forEach((rx,i)=>{const selected=i===a.rep;
  q+=replica(rx,i,selected&&s>=2,selected&&s>=2?(s===2?"Reading block 100":"4 KiB block returned"):"Healthy copy");
 });
 return q+"</svg>";
}
function latencyDraw(a){
 const s=a.step,times=[...a.ms].sort((a,b)=>a-b),t=s===0?0:times[s-1],max=times[2];let q=svgOpen("lat","Parallel synchronous replica acknowledgements");
 q+=rect(425,15,350,72,palePurple,purple,3,14)+labelNode(425,15,350,72,"cpu",[titleRow("Longhorn Engine",26,"#7025d9"),subRow(s===3?"WRITE completed":"Waiting for active replicas",22,"#7025d9",17)],{iconSize:34,iconColor:purple,padY:5});
 q+=txt(600,124,"Elapsed: "+t+" ms",29,ink,true);
 const left=250,w=780;
 [0,5,10,15,20].forEach(v=>{let x=left+w*v/20;q+=path("M"+x+" 158 V404","#e2e6ec",1)+txt(x,147,v+" ms",19,"#64748b")});
 a.ms.forEach((v,i)=>{const y=178+i*78,ack=s>0&&v<=t,slow=v===max,c=slow?orange:green;
 q+=txt(130,y+30,"Replica "+(i+1),25,ink,true)+rect(left,y,w,42,"#f4f4f5","#e2e6ec",1,7)+rect(left,y,w*v/20,42,ack?c:"#dbe7fb",ack?c:blue,2,7)+txt(Math.min(left+w*v/20+42,1062),y+29,v+" ms",20,c,true);
 q+=txt(1150,y+29,ack?"ACK ✓":"Pending",19,ack?green:"#64748b",true);
 });
 const tx=left+w*t/20;q+=path("M"+tx+" 160 V408",blue,3,"",true);
 q+=rect(280,421,640,73,s===3?paleGreen:"#f4f4f5",s===3?green:"#e2e6ec",2,13)+txt(600,451,"Completion time ≈ max(T1, T2, T3)",27,ink,true)+txt(600,480,max+" ms · illustrative, excludes overhead",23,s===3?green:orange,true);
 return q+"</svg>";
}
function failureDraw(a){
 const n=a.off.filter(x=>!x).length;let q=svgOpen("fail","Replica failure: "+n+" healthy replicas");
 q+=rect(400,18,400,96,paleBlue,blue,3,16)+labelNode(400,18,400,96,"box",[titleRow("Database Pod",28,"#1d3fae"),titleRow(n?"Read / write available":"I/O unavailable",22,n?green:red)],{iconSize:34});
 q+=conn("fail","M600 114 V175",n>0,blue);
 q+=engine(n===3?"Healthy":n?"Degraded":"Faulted",true);
 xx.forEach((x,i)=>{
  const off=a.off[i],d="M600 269 V300 H"+x+" V337";
  q+=off?path(d,red,4,"failx",true):conn("fail",d,true,green,n>0);
  q+=replica(x,i,!off,off?"ERR · Unavailable":"RW · Healthy",off);
 });
 return q+"</svg>";
}
const drawers={thin:thinDraw,engine:engineDraw,read:readDraw,latency:latencyDraw,failure:failureDraw};
function describe(id,a){
 const s=a.step;
 if(window.StorageLessons?.[id]){const n=window.StorageLessons[id].notes;return typeof n==="function"?n(a):n[s]}
 if(id==="thin")return ["Thin provisioning allocates logical capacity, not all physical data immediately. Each copy currently contains "+a.used+" GB of application data.","Three replicas hold "+(a.used*3)+" GB in total. Filesystem, snapshots and metadata overhead excluded."][s===0?0:1];
 if(id==="engine")return ["The application uses a single logical device, not three separate disks.","The active V1 engine runs on the node consuming the ordinary RWO volume.","The engine sends writes to participating replicas; each stores a full logical copy.","Replica processes store volume data on their underlying disks."][s];
 if(id==="read")return ["Assume one 4 KiB block read for order #1042.","The engine receives the request for logical block 100.","Replica "+(a.rep+1)+" serves this read; the other copies are not needed.","The selected replica returns the 4 KiB block to the engine.","The engine completes the read. A later request may use a different replica."][s];
 if(id==="latency")return ["All three writes begin concurrently. Adjust the replica response times below.","The first acknowledgement arrives; other active replicas may still be pending.","The second acknowledgement arrives; ties may complete together.","The slowest participating replica determines the illustrative completion time."][s];
 const n=a.off.filter(x=>!x).length;return n===3?"All replicas are healthy. Toggle failures or advance through the scenario.":n===0?"No healthy replica remains; I/O cannot continue.":n+" consistent replica"+(n===1?" remains":"s remain")+". I/O can continue with an operational engine; redundancy is reduced.";
}
function topicControls(id,a){
 if(window.StorageLessons?.[id])return window.StorageLessons[id].controls?.(a)||"";
 if(id==="thin")return '<label class="labctl">Data written <input aria-label="Data written in GB" type="range" min="0" max="10" value="'+a.used+'" data-input="thin"> <output>'+a.used+' GB</output></label>';
 if(id==="read")return '<div class="labctl">Serving replica: '+[0,1,2].map(i=>'<button data-rep="'+i+'" aria-pressed="'+(a.rep===i)+'" class="'+(a.rep===i?"picked":"")+'">R'+(i+1)+'</button>').join("")+' <button data-cycle="read">Next read ↻</button></div>';
 if(id==="latency")return '<div class="labctl">'+a.ms.map((v,i)=>'<label>R'+(i+1)+' <input aria-label="Replica '+(i+1)+' response time" type="range" min="1" max="20" value="'+v+'" data-lat="'+i+'"> <output>'+v+' ms</output></label>').join("")+'</div>';
 if(id==="failure")return '<div class="labctl">'+a.off.map((v,i)=>'<label><input type="checkbox" data-fail="'+i+'" '+(v?"checked":"")+'> Fail R'+(i+1)+'</label>').join("")+'<span class="labhint">Scenario toggles, not a recovery procedure.</span></div>';
 return '<div class="labctl labhint">Traditional V1 replicated RWO volume · illustrative placement</div>';
}


const icon=window.StorageIcons,chapters=window.StorageChapters.map(ch=>({...ch,slides:ch.slides.filter(p=>!p.profileOnly||profile?.topics.some(t=>t.enabled&&t.id===p.id))})),base=document.body.dataset.root||"./",embedded=new URLSearchParams(location.search).get("embed")==="1";
const allPages=chapters.flatMap(ch=>ch.slides.map(s=>({...s,chapter:ch})));const pages=P?P.selectPages(profile,allPages):allPages;
if(requestedProfile&&(!profile||!pages.length)){location.replace(base+"builder.html");return}
if(profile&&!pages.some(p=>p.id===page)){location.replace(pageURL(pages[0]));return}
function pageURL(p){return base+p.path+(P?P.params(profile,embedded,p.id):(embedded?"?embed=1":""))}
function presenterURL(id){return P?P.presenterURL(base,id,profile):base+"present.html?topic="+encodeURIComponent(id)}
function topicSelect(selected){return '<label class="topic-select"><span class="sr-only">Choose topic</span><select aria-label="Choose presentation topic" data-topic-select>'+pages.map((p,i)=>'<option value="'+pageURL(p)+'" '+(i===selected?"selected":"")+'>'+p.label+'</option>').join("")+'</select></label>'}
function infra(name,x,y,size,color){if(window.StorageArchitecture&&name==="box")return window.StorageArchitecture.image("k8s.pod",x,y,size,base);if(window.StorageArchitecture&&name==="server")return window.StorageArchitecture.image("k8s.node",x,y,size,base);return icon(name,'x="'+x+'" y="'+y+'" width="'+size+'" height="'+size+'" style="color:'+color+';width:'+size+'px;height:'+size+'px"')}
function buttonIcon(el,name,label){if(!el)return;el.innerHTML=icon(name)+(label?'<span>'+label+'</span>':'');}
function resetTopic(id){if(isFilesystemScene(id)){setFilesystemShot(id,0);return}if(window.StorageLessons?.[id])state[id]=window.StorageLessons[id].initial();if(id==="thin")state.thin={step:0,used:0};if(id==="engine")state.engine={step:0};if(id==="read")state.read={step:0,rep:0};if(id==="latency")state.latency={step:0,ms:[1,2,5]};if(id==="failure")state.failure={step:0,off:[false,false,false]};if(profile)setTopicStep(id,stageSequence(id)[0]);else {renderTopic(id);syncFragment(id)}}
function setTopicStep(id,n){let a=state[id],t=topics.find(x=>x.id===id);if(!stageAllowed(id,n))return;if(!isFilesystemScene(id,n))a.filesCamera=0;a.step=Math.max(0,Math.min(t.steps.length-1,n));if(id==="thin")a.used=[0,1,5,10][a.step];if(id==="failure")a.off=[0,1,2].map(i=>i<a.step);if(window.StorageLessons?.[id]?.onStep)window.StorageLessons[id].onStep(a,a.step);renderTopic(id);syncFragment(id)}

// Camera frames are subordinate to the concept; the catalog and Builder indices stay unchanged.
function isFilesystemScene(id,n=state[id]?.step){return !!window.StorageFilesystemCamera&&id==="storage-types"&&window.StorageLessons?.[id]?.sceneIds?.[n]==="files"}
function filesystemShot(id){return Math.max(0,Math.min(6,Number(state[id]?.filesCamera)||0))}
function setFilesystemShot(id,n){if(!isFilesystemScene(id))return;state[id].filesCamera=Math.max(0,Math.min(6,Number(n)||0));renderTopic(id);syncFragment(id)}
function fragmentFrames(id){const l=window.StorageLessons?.[id];return (l?.steps||[]).flatMap((_,step)=>Array.from({length:isFilesystemScene(id,step)?7:1},(_,shot)=>({step,shot})))}
function moveTopicStep(id,d){
 if(isFilesystemScene(id)){const shot=filesystemShot(id);if(shot+d>=0&&shot+d<=6){setFilesystemShot(id,shot+d);return}}
 const n=stageMove(id,state[id].step,d);if(n===state[id].step)return;
 if(isFilesystemScene(id,n))state[id].filesCamera=d<0?6:0;
 setTopicStep(id,n)
}
function restoreHiddenStage(id,before){if(!stageAllowed(id,state[id].step)){state[id]=before;return true}return false}
let fragmentSync=false;
function syncFragment(id){if(profile||!deck||!window.StorageLessons?.[id]||fragmentSync)return;const shot=isFilesystemScene(id)?filesystemShot(id):0;const i=fragmentFrames(id).findIndex(f=>f.step===state[id].step&&f.shot===shot);if(i<0)return;fragmentSync=true;try{deck.slide(0,0,i-1)}finally{fragmentSync=false}}
// Optional structured learning content: talk mode is concise; E opens the
// complete source-grounded study explanation for the same teaching stage.
function teachingMarkup(entry,a){
 const esc=window.StorageArchitecture.escape;
 const list=(items,tag)=>items?.length?"<"+tag+">"+items.map(t=>"<li>"+esc(t)+"</li>").join("")+"</"+tag+">":"";
 const table=t=>!t?"":'<div class="teaching-table-wrap"><table><thead><tr>'+t.headers.map(h=>'<th scope="col">'+esc(h)+'</th>').join("")+'</tr></thead><tbody>'+t.rows.map(row=>'<tr>'+row.map(cell=>'<td>'+esc(cell)+'</td>').join("")+'</tr>').join("")+'</tbody></table></div>';
 const summary='<div class="teaching-summary">'+entry.summary.map(t=>'<p>'+esc(t)+'</p>').join("")+'</div>';
 const details=entry.sections.map(s=>{
  const feedback=s.quizFeedback?(a.answer?(a.answer==="B"?"Correct: B. If no receive buffer is available, the incoming packet can be dropped. The driver needs to reclaim and replenish entries.":"Not quite. The configured ring has fixed capacity. Try again using Controls."):"Choose an answer in Controls before revealing feedback."):"";
  return '<section class="teaching-section"><h3>'+esc(s.title)+'</h3>'+(s.paragraphs||[]).map(t=>'<p>'+esc(t)+'</p>').join("")+list(s.bullets,"ul")+list(s.numbered,"ol")+table(s.table)+(s.code?'<pre><code>'+esc(s.code.join("\n"))+'</code></pre>':"")+(s.caption?'<p class="teaching-caption">'+esc(s.caption)+'</p>':"")+(feedback?'<p>'+esc(feedback)+'</p>':"")+'</section>';
 }).join("");
 return summary+'<div class="teaching-study" data-study-content="">'+details+'</div>';
}

function renderTopic(id,keepControls=false){
 const t=topics.find(x=>x.id===id),a=state[id],el=document.getElementById("topic-"+id),i=topics.indexOf(t)+1,s=a.step;
 const heading=id==="thin"?"Logical capacity vs physical data":id==="failure"?["Healthy","Degraded — two copies","Degraded — one copy","Faulted"][s]:t.steps[s];
 if(!el.querySelector(".stage")){
 el.innerHTML='<div class="stage"><div class="top"><strong>'+t.title+'</strong>'+topicSelect(pages.findIndex(p=>p.id===id))+'<span class="counter"></span></div><div class="labdiagram"></div><div class="labcontrols"></div><div class="note" aria-live="polite"></div><div class="nav"><button data-act="prev">‹ Previous</button><button data-act="restart">↻ Restart</button><div class="progress"></div><button data-act="full" title="Full screen">⛶</button><button class="next" data-act="next">Next step ›</button></div></div>';
 el.addEventListener("click",e=>{const b=e.target.closest("button");if(!b)return;e.stopPropagation();const k=b.dataset.act;if(k==="prev")moveTopicStep(id,-1);if(k==="next")moveTopicStep(id,1);if(k==="restart")resetTopic(id);if(k==="full")full();if(b.hasAttribute("data-lesson-action")&&window.StorageLessons?.[id]?.onAction){const before=JSON.parse(JSON.stringify(state[id]));window.StorageLessons[id].onAction(state[id],b.dataset.lessonAction,b.dataset.value);if(restoreHiddenStage(id,before)&&b.dataset.lessonAction==="object"){state[id].obj=b.dataset.value}renderTopic(id);syncFragment(id)}if(b.hasAttribute("data-rep")){state.read.rep=Number(b.dataset.rep);state.read.step=stageAllowed("read",0)?0:state.read.step;renderTopic(id)}if(b.hasAttribute("data-cycle")){state.read.rep=(state.read.rep+1)%3;state.read.step=stageAllowed("read",0)?0:state.read.step;renderTopic(id)}});
 el.addEventListener("input",e=>{const x=e.target,a=state[id];if(x.hasAttribute("data-lesson-input")&&window.StorageLessons?.[id]?.onInput){const before=JSON.parse(JSON.stringify(a));window.StorageLessons[id].onInput(a,x.dataset.lessonInput,x.type==="checkbox"?x.checked:x.value);const reverted=restoreHiddenStage(id,before);renderTopic(id,!reverted);syncFragment(id)}if(x.dataset.input==="thin"){const before={...a};a.used=Number(x.value);a.step=a.used===0?0:a.used<5?1:a.used<10?2:3;const reverted=restoreHiddenStage(id,before);if(!reverted)x.parentElement.querySelector("output").value=a.used+" GB";renderTopic(id,!reverted)}if(x.hasAttribute("data-lat")){a.ms[Number(x.dataset.lat)]=Number(x.value);x.parentElement.querySelector("output").value=x.value+" ms";renderTopic(id,true)}if(x.hasAttribute("data-fail")){const before={...a,off:a.off.slice()};a.off[Number(x.dataset.fail)]=x.checked;a.step=a.off.filter(Boolean).length;renderTopic(id,!restoreHiddenStage(id,before))}});
 }
 const seq=stageSequence(id),pos=seq.indexOf(s);el.querySelector(".counter").textContent="Step "+(pos+1)+" of "+seq.length;
 const diagram=el.querySelector(".labdiagram"),camera=window.StorageFilesystemCamera,cinematic=isFilesystemScene(id);
 if(cinematic){
  if(!diagram.querySelector(".fs-cinematic"))window.StorageArchitecture.mountScene(diagram,"");
  camera.mount(diagram,filesystemShot(id),n=>setFilesystemShot(id,n));
 }else{camera?.unmount(diagram);window.StorageArchitecture.mountScene(diagram,drawers[id](a))}
 let speaker=el.querySelector("aside.fs-speaker-notes");
 if(cinematic){if(!speaker){speaker=document.createElement("aside");speaker.className="notes fs-speaker-notes";el.append(speaker)}speaker.textContent=camera.cues[filesystemShot(id)]}else speaker?.remove();
 if(!keepControls)el.querySelector(".labcontrols").innerHTML=topicControls(id,a);
 const entry=window.StorageLessons?.[id]?.teaching?.[s];
 const note=el.querySelector(".note");note.classList.toggle("has-teaching",!!entry);
 note.innerHTML="<strong>"+(pos+1)+". "+heading+"</strong>"+(entry?teachingMarkup(entry,a):describe(id,a));
 el.querySelector(".progress").innerHTML=t.steps.map((_,j)=>'<span class="'+(j<=s?'done':'')+'"></span>').join("");
 el.querySelector('[data-act="prev"]').disabled=pos===0&&(!cinematic||filesystemShot(id)===0);
 const next=el.querySelector('[data-act="next"]');next.disabled=pos===seq.length-1&&(!cinematic||filesystemShot(id)===6);buttonIcon(next,next.disabled?"check":"arrow-right",next.disabled?"Animation complete":"Next step");

}


const custom=window.StorageLessons||{};
if(page!==sourcePage&&custom[sourcePage])custom[page]={...custom[sourcePage],id:page};
for(const l of Object.values(custom)){topics.push(l);state[l.id]=l.initial();drawers[l.id]=a=>l.render(a,base)}
const root=document.getElementById("slides"),section=document.createElement("section");
section.className="active";
if(!stageSequence(page).length){location.replace(base+"builder.html"+(profile?"?profile="+encodeURIComponent(profile.id):""));return}
if(page==="write"){section.id="write-slide";root.append(section);current=stageSequence(page)[0];renderWrite()}
else {const t=topics.find(x=>x.id===page);if(!t)throw Error("Unknown topic: "+page);section.id="topic-"+page;root.append(section);if(profile)setTopicStep(page,stageSequence(page)[0]);else renderTopic(page)}


const pageIndex=pages.findIndex(p=>p.id===page),activePage=pages[pageIndex];
const themeKey="longhorn-presentation-theme";
function readTheme(){return window.StorageTheme?.read()||"light"}
let theme=readTheme();
const header=document.querySelector(".site-header"),sidebar=document.querySelector(".chapter-sidebar"),workspace=document.querySelector(".workspace");
const btn=(name,label,cls="icon-btn")=>'<button type="button" class="'+cls+'" aria-label="'+label+'" title="'+label+'">'+icon(name)+'</button>';
const builderURL=base+"builder.html"+(profile?"?profile="+encodeURIComponent(profile.id):"");
header.innerHTML='<a class="brand" href="'+base+'index.html"><img src="'+base+'assets/storage-mark.svg" alt=""><span>Kubernetes <strong>Storage</strong><small>LEARNING WORKSPACE</small></span></a><nav class="workspace-nav" aria-label="Workspace"><a href="'+base+'index.html" aria-current="page">Syllabus</a><a href="'+builderURL+'">Presentation Builder</a></nav><div class="header-actions">'+btn("panel-left","Toggle syllabus","icon-btn sidebar-toggle")+btn("moon","Toggle theme","icon-btn theme-toggle")+'</div>';
const themeButton=header.querySelector(".theme-toggle");
function applyTheme(){document.documentElement.dataset.theme=theme;themeButton.innerHTML=icon(theme==="dark"?"sun":"moon")+"<span>"+(theme==="dark"?"Light mode":"Dark mode")+"</span>";themeButton.title=theme==="dark"?"Switch to light mode (D)":"Switch to dark mode (D)";themeButton.setAttribute("aria-label",themeButton.title);themeButton.setAttribute("aria-pressed",String(theme==="dark"));}
function toggleTheme(){theme=theme==="dark"?"light":"dark";window.StorageTheme?.set(theme);applyTheme()}
themeButton.addEventListener("click",toggleTheme);applyTheme();addEventListener("storage",e=>{if(e.key===themeKey){theme=readTheme();applyTheme()}});
// Full presentations have their own navigation and are separate from builder topics.
const syllabusChapters=chapters.map(ch=>ch.id==="longhorn"?{...ch,slides:[
 {id:"longhorn-architecture-intro",label:"Longhorn architecture · 20 slides",path:"drafts/longhorn-architecture-intro.html"},
 ...ch.slides
]}:ch.id==="ceph"?{...ch,slides:[
 {id:"ceph-full-deck",label:"Ceph architecture · 13 slides",path:"drafts/ceph-beginner-deck.html#/slide-cluster-overview"},
 ...ch.slides.map(p=>p.id==="ceph-client-test"&&!profile?{...p,path:p.path+"#/slide-ceph-architecture"}:p)
]}:ch.id==="aws"?{...ch,label:"AWS experiments",slides:window.StorageChapters.find(c=>c.id==="aws").slides.map(p=>p.experiment?{...p,profileOnly:false}:p)}:ch);
sidebar.innerHTML='<div class="sidebar-title">SYLLABUS <span>'+syllabusChapters.reduce((n,ch)=>n+ch.slides.length,0)+' topics</span></div>'+syllabusChapters.map(ch=>'<details '+(ch.slides.length?'open':'')+'><summary>'+icon(ch.icon)+'<span>'+ch.label+'</span>'+icon("chevron-down")+'</summary><div class="chapter-items">'+(ch.slides.length?ch.slides.map(p=>'<a href="'+(p.id==="storage-types"?base+"slides/storage/types-scroll.html"+P.params(profile,embedded):p.profileOnly?pageURL(p):base+p.path)+'" '+(p.id===page?'class="active" aria-current="page"':'')+'>'+p.label+'</a>').join(""):'<span class="chapter-empty">No slides yet</span>')+'</div></details>').join("")+'<div class="sidebar-foot">'+icon("book-open")+'<span>Storage architecture<br><small>Interactive learning deck</small></span></div>';
const sidebarButton=header.querySelector(".sidebar-toggle");
let collapsed=matchMedia("(max-width: 850px)").matches;try{const saved=localStorage.getItem("storage-sidebar");if(saved!==null)collapsed=saved==="closed"}catch(e){}
const narrowWorkspace=matchMedia("(max-width: 850px)");
function setSidebar(){const hidden=narrowWorkspace.matches&&collapsed;workspace.classList.toggle("sidebar-closed",hidden);sidebarButton.setAttribute("aria-expanded",String(!hidden));sidebar.setAttribute("aria-hidden",String(hidden));requestAnimationFrame(scale)}
narrowWorkspace.addEventListener?.("change",setSidebar);
sidebarButton.addEventListener("click",()=>{collapsed=!collapsed;try{localStorage.setItem("storage-sidebar",collapsed?"closed":"open")}catch(e){}setSidebar()});setSidebar();
document.querySelector(".breadcrumb").innerHTML='<span>Storage</span>'+icon("chevron-right")+'<span>'+activePage.chapter.label+'</span>'+icon("chevron-right")+'<strong>'+activePage.label+'</strong>';
document.querySelector(".topic-position")?.remove();
const headerBar=section.querySelector(".top");
// The syllabus is the learning navigation; audience mode uses the footer only.
headerBar.querySelector(".topic-select")?.remove();
// The footer page-count is the only slide number.
function navigateTopic(delta){const target=pages[pageIndex+delta];if(target)location.assign(pageURL(target))}
const pageNav=document.createElement("nav");pageNav.className="page-nav";pageNav.setAttribute("aria-label","Slide navigation");
function pageLink(delta){const target=pages[pageIndex+delta],label=delta<0?"Previous slide":"Next slide",glyph=icon(delta<0?"chevron-left":"chevron-right");const content=delta<0?glyph+'<span>'+label+'</span>':'<span>'+label+'</span>'+glyph;return target?'<a class="icon-btn slide-link" href="'+pageURL(target)+'" aria-label="'+label+': '+target.label+'" title="'+label+': '+target.label+'">'+content+'</a>':'<span class="icon-btn slide-disabled" aria-disabled="true" aria-label="'+label+'">'+content+'</span>'}
pageNav.innerHTML='<span class="page-nav-label">SLIDES</span>'+pageLink(-1)+'<span class="page-count">'+(pageIndex+1)+' / '+pages.length+'</span>'+pageLink(1);
const footer=document.createElement("footer");footer.className="presentation-footer";
const stage=section.querySelector(".stage"),animationNav=stage.querySelector(".nav");stage.append(footer);animationNav.setAttribute("role","group");animationNav.setAttribute("aria-label","Animation steps");const stepLabel=document.createElement("span");stepLabel.className="step-nav-label";stepLabel.textContent="STEPS";animationNav.prepend(stepLabel);footer.append(animationNav,pageNav);
const settings=document.createElement("div");settings.className="presentation-settings";settings.hidden=true;settings.setAttribute("role","group");settings.setAttribute("aria-label","Presentation settings");headerBar.after(settings);
if(embedded){
 const themeControl=document.createElement("button");themeControl.type="button";themeControl.className="focus-extra";themeControl.textContent="Theme";themeControl.setAttribute("aria-label","Toggle theme");themeControl.addEventListener("click",toggleTheme);settings.append(themeControl);
 const exit=document.createElement("a");exit.className="audience-exit";exit.href=builderURL;exit.target="_top";exit.textContent="Exit to builder";headerBar.append(exit);
}
if(profile){const label=document.createElement("span");label.className="profile-caption";label.textContent=profile.name;label.title=profile.name;label.style.cssText="max-width:145px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:12px;color:var(--muted);flex-shrink:1";headerBar.append(label);}
if(window.StorageLayout)window.StorageLayout.attach(stage);
const tools=stage.querySelector(".arch-tools");if(tools)settings.append(tools);
const stepCounter=headerBar.querySelector(".counter");if(stepCounter)animationNav.insertBefore(stepCounter,animationNav.querySelector(".next"));
if(window.StorageChrome)window.StorageChrome.attach(stage);
if(page==="storage-types"&&!embedded){
 const scrollLink=document.createElement("a");
 scrollLink.href=base+"slides/storage/types-scroll.html"+P.params(profile,false);
 scrollLink.className="control-edge";
 scrollLink.style.textDecoration="none";
 scrollLink.textContent="Scroll view";
 headerBar.insertBefore(scrollLink,headerBar.querySelector("button.control-edge"));
}
if(custom[page]&&!profile){const f=document.createElement("div");f.className="arch-fragments";f.setAttribute("aria-hidden","true");f.innerHTML=fragmentFrames(page).slice(1).map((_,i)=>'<span class="fragment" data-fragment-index="'+i+'"></span>').join("");stage.append(f)}
document.body.dataset.chapter=activePage.chapter.id;
const key=page==="write"?"data-write":"data-act";
buttonIcon(animationNav.querySelector('['+key+'="prev"]'),"chevron-left","Previous step");buttonIcon(animationNav.querySelector('['+key+'="restart"]'),"rotate-ccw","");
const restart=animationNav.querySelector('['+key+'="restart"]');restart.setAttribute("aria-label","Restart animation");restart.title="Restart animation";
const fullButton=animationNav.querySelector('['+key+'="full"]');buttonIcon(fullButton,"maximize","");fullButton.setAttribute("aria-label",embedded?"Toggle fullscreen":"Presentation mode");fullButton.title=embedded?"Toggle fullscreen (F)":"Presentation mode (F)";
if(embedded){fullButton.innerHTML=icon("maximize")+"<span>Fullscreen</span>";fullButton.classList.add("focus-extra");settings.prepend(fullButton)}else fullButton.remove();
root.addEventListener("change",e=>{if(e.target.hasAttribute("data-topic-select"))location.assign(e.target.value)});
if(embedded){document.body.classList.add("present-embed");parent.postMessage({type:"storage-topic",id:page,label:activePage.label,index:pageIndex,total:pages.length},location.origin);}
if(embedded){addEventListener("message",e=>{if(e.origin!==location.origin||e.source!==parent||e.data?.type!=="storage-animation-key")return;const key=e.data.key,step=page==="write"?current:state[page].step;if(key==="ArrowDown"||key===" ")page==="write"?moveWrite(1):moveTopicStep(page,1);else if(key==="ArrowUp")page==="write"?moveWrite(-1):moveTopicStep(page,-1);else if(key==="Home")page==="write"?resetWrite():resetTopic(page);else if(key.toLowerCase()==="d")toggleTheme();else return;});}
addEventListener("resize",scale);if(typeof ResizeObserver!=="undefined")new ResizeObserver(scale).observe(document.querySelector(".deck-viewport"));scale();
addEventListener("keydown",e=>{
 if(e.target.closest?.("input,select,textarea,[contenteditable]")||e.altKey||e.ctrlKey||e.metaKey)return;
 if(e.target.closest?.("button,a")&&e.key===" ")return;
 const step=page==="write"?current:state[page].step;
 if(e.key==="ArrowRight"||e.key==="PageDown"){e.preventDefault();navigateTopic(1)}
 else if(e.key==="ArrowLeft"||e.key==="PageUp"){e.preventDefault();navigateTopic(-1)}
 else if(["ArrowDown"," "].includes(e.key)){e.preventDefault();page==="write"?moveWrite(1):moveTopicStep(page,1)}
 else if(e.key==="ArrowUp"){e.preventDefault();page==="write"?moveWrite(-1):moveTopicStep(page,-1)}
 else if(e.key==="Home"){e.preventDefault();page==="write"?resetWrite():resetTopic(page)}
 else if(e.key.toLowerCase()==="f"&&embedded)full();
 else if(e.key.toLowerCase()==="d")toggleTheme();
});
async function startReveal(){try{const d=new Reveal(document.querySelector(".reveal"),{embedded:true,width:1280,height:720,margin:.015,controls:false,progress:false,slideNumber:false,hash:false,transition:"none",center:false,keyboard:false,touch:false,overview:false,plugins:[window.RevealNotes,window.RevealZoom].filter(Boolean)});await d.initialize();deck=d;document.body.classList.remove("fallback");if(custom[page]&&!profile){const changed=()=>{if(fragmentSync)return;const f=d.getIndices().f;const frame=fragmentFrames(page)[Number.isInteger(f)?f+1:0];if(!frame)return;const a=state[page];if(a.step!==frame.step||(isFilesystemScene(page,frame.step)&&filesystemShot(page)!==frame.shot)){fragmentSync=true;try{a.filesCamera=frame.shot;setTopicStep(page,frame.step)}finally{fragmentSync=false}}};d.on("fragmentshown",changed);d.on("fragmenthidden",changed);d.on("slidechanged",changed);syncFragment(page)}scale()}catch(e){document.body.classList.add("fallback");deck=null;scale()}}
if(typeof Reveal!=="undefined")startReveal();
})();
