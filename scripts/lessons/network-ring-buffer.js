/* Lesson source: current ring-buffer teaching conversation; illustrative values only. */
(function lesson(){
"use strict";
const steps=["Why rings exist","Four packets arrive","Two more packets arrive","CPU frees P1 and P2","Fill the last slots","Wrap around; ring full","Reclaim the oldest packets","RX and TX data paths","Descriptors and DMA buffers","Receive processing and replenishment","Qdisc and the TX ring","Compare queues","Inspect with ethtool","Check your understanding"];
const notes=[
"A ring is a fixed-size circular structure at the NIC–driver interface. The NIC and CPU work asynchronously. With 1,000 packets/s arriving and 800 packets/s processed, 200 packets/s accumulate during overload; when no RX buffers are available, packets may be dropped. Rates are illustrative.",
"Four packets occupy slots 0–3. The diagram shows logical packets, not literal payload bytes inside descriptors.",
"P5 and P6 occupy slots 4 and 5.",
"The driver processes P1 and P2 in FIFO order. Slots 0 and 1 are available again.",
"P7 and P8 occupy the last two entries. The producer returns to slot 0.",
"P9 and P10 reuse slots 0 and 1. All eight entries are occupied. New arrivals can be dropped if no receive buffer is available.",
"FIFO illustration correction: the next oldest packets are P3 and P4, so slots 2 and 3 are freed, not slots 0 and 1. P9 and P10 remain queued. Fixed-size entries are reused without shifting the array.",
"RX receives network packets; TX transmits outgoing packets. Modern NICs can have multiple RX/TX rings, distributing processing across CPU cores.",
"Typically, descriptors hold DMA buffer addresses and associated information such as status and length. The actual packet bytes reside in system RAM buffers. This is a simplified conceptual representation.",
"The driver allocates RAM buffers and prepares RX descriptors. The NIC receives a packet and writes into RAM using DMA. The driver processes completions using mechanisms such as NAPI and replenishes buffers. The CPU need not manually copy every byte from the NIC.",
"Transmission: application → TCP/IP stack → qdisc → network driver → TX ring → NIC → physical network. The qdisc schedules packets; the TX ring transfers work to the NIC.",
"Qdisc: Linux stack; scheduling and queue management; behavior depends on FIFO, CoDel or FQ-CoDel. Rings: driver/NIC interface; RX/TX descriptors and available buffers. Larger rings can absorb bursts and reduce drops, but may increase queuing latency under load.",
"Run ip link show, then sudo ethtool -g eth0 (replace eth0 with your interface). The example shows current RX/TX entries of 512, with supported maxima of 4096. Values are illustrative, not measured.",
"All 512 RX entries are occupied and the CPU has not yet processed them. What happens to the next packet? Open Controls to select an answer."
];
const states=[[1,2,3,4,0,0,0,0],[1,2,3,4,5,6,0,0],[0,0,3,4,5,6,0,0],[0,0,3,4,5,6,7,8],[9,10,3,4,5,6,7,8],[9,10,0,0,5,6,7,8]];
const read=[0,0,2,2,2,4],write=[4,6,6,0,2,2];
const blue="#326CE5",green="#16804a",orange="#b45309",ink="var(--ink)",muted="var(--muted)",border="var(--border)",surface="var(--surface)",subtle="var(--surface-muted)";
const E=x=>window.StorageArchitecture.escape(String(x));
const T=(x,y,s,size=24,color=ink,weight=500,anchor="middle")=>`<text x="${x}" y="${y}" fill="${color}" font-size="${size}" font-weight="${weight}" text-anchor="${anchor}">${E(s)}</text>`;
const R=(x,y,w,h,stroke=border,fill=surface)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="7" stroke="${stroke}" stroke-width="2" fill="${fill}"/>`;
const B=(x,y,w,h,title,sub="",color=border)=>R(x,y,w,h,color,surface)+window.StorageArchitecture.labelBlock({x,y,w,h,padY:5,rows:[{text:title,size:25,min:19,color:ink,weight:650},...(sub?[{text:sub,size:19,min:15,color:muted,weight:400}]:[])]});
const F=(id,path,kind="data",animated=false,color=null)=>({id,path,kind,animated,color});
function svg(title,body,flows=[],viewBox=[0,0,1200,510]){
 const A=window.StorageArchitecture;
 const markup=flows.map(f=>{
  let s=A.flow(f);
  if(f.color){const id="lesson-arrow-"+f.id;
   s=s.replace("<g ","<g style=\"--wire:"+f.color+"\" ").replace(/marker-end="url\(#.*?\)"/,'marker-end="url(#'+id+')"');
   s="<defs>"+A.connector.arrowMarker(id,f.color)+"</defs>"+s;
  }
  return s;
 }).join("");
 return A.render({title,viewBox,nodes:[],flows:[]}).replace("</svg>",markup+body+"</svg>");
}
function slots(x,y,w,h,values,{color=blue,labels=false,id="queue"}={}){
 const gap=7,cell=(w-(values.length-1)*gap)/values.length;
 return '<g data-queue="'+id+'">'+values.map((p,i)=>{
 const px=x+i*(cell+gap);
 return '<g data-slot="'+i+'" data-occupied="'+Boolean(p)+'" data-packet="'+(p||"")+'">'+R(px,y,cell,h,p?color:border,p?color:surface)+(labels?T(px+cell/2,y+h/2+8,p?"P"+p:"—",22,p?"white":muted,650):"")+'</g>';
 }).join("")+'</g>';
}
function ring(i){
 const v=states[i],count=v.filter(Boolean).length,cx=315,cy=251,r=168;
 let q='<g data-source-visual="circular-fifo"><circle cx="'+cx+'" cy="'+cy+'" r="'+r+'" fill="none" stroke="'+border+'" stroke-width="2" stroke-dasharray="5 6"/>';
 for(let j=0;j<8;j++){
  const a=j*Math.PI/4,x=cx+r*Math.sin(a)-49,y=cy-r*Math.cos(a)-38,p=v[j];
  q+='<g data-ring-slot="'+j+'" data-packet="'+(p||"")+'" data-occupied="'+Boolean(p)+'">'+R(x,y,98,76,p?blue:border,p?blue:surface)+T(x+49,y+46,p?"P"+p:"Free",25,p?"white":ink,650)+T(cx+(r+67)*Math.sin(a),cy-(r+67)*Math.cos(a)+6,String(j),18,muted)+'</g>';
 }
 q+=T(cx,218,"RX ring capacity",21,muted,600)+T(cx,270,count+"/8",55,ink,700)+T(cx,301,"Occupied slots",20,muted);
 q+='<path d="M253 348 Q315 380 377 348" fill="none" stroke="'+muted+'" stroke-width="2"/><path d="M366 348 L379 347 L373 358 Z" fill="'+muted+'"/>';
 q+='<g aria-hidden="true">'+R(173,492,15,12,blue,blue)+T(198,503,"Occupied",15,muted,500,"start")+R(318,492,15,12,border,surface)+T(343,503,"Available",15,muted,500,"start")+'</g></g>';
 q+=R(680,70,480,368,border,subtle)+T(714,108,"Circular FIFO",26,ink,650,"start")+T(714,161,"Next entry to consume",19,muted,500,"start")+T(714,195,"Slot "+read[i],30,ink,650,"start")+T(714,245,count===8?"Producer position (full)":"Next entry to fill",19,muted,500,"start")+T(714,279,"Slot "+write[i],30,ink,650,"start")+T(714,336,"Oldest → newest",19,muted,500,"start");
 const order=Array.from({length:count},(_,k)=>v[(read[i]+k)%8]).map(n=>"P"+n);
 q+=T(714,373,order.slice(0,4).join("  →  "),23,ink,600,"start");
 if(order.length>4)q+=T(714,408,order.slice(4).join("  →  "),23,ink,600,"start");
 return svg(steps[i+1],q,[],[0,0,1200,525]);
}
function intro(){
 let q='<g data-source-visual="network-rx-driver">'+B(240,15,280,56,"Network");
 q+='<g data-incoming-packets="">'+[0,1,2,3].map(i=>'<rect data-incoming-packet="'+i+'" x="'+(282+i*50)+'" y="84" width="38" height="21" rx="4" fill="'+blue+'" opacity=".78"/>').join("")+'</g>';
 q+=B(200,143,360,61,"NIC","",blue);
 q+=T(60,230,"RX ring",22,green,650,"start")+R(55,240,650,94,green,surface)+slots(68,252,624,70,[1,2,3,4,5,0,0,0],{labels:true,id:"intro-rx"});
 q+=B(200,390,360,57,"CPU / Linux driver")+'</g>';
 return svg(steps[0],q,[F("intro-network-nic","M380 111V139","data",false,muted),F("intro-nic-ring","M380 204V236","data",false,muted),F("intro-ring-driver","M380 334V386","data",false,muted)],[0,0,760,465]);
}
function paths(){
 let q='<g data-source-visual="shared-rx-tx">'+B(145,16,530,61,"Network")+B(145,126,530,61,"NIC");
 const x=[35,425],cs=[green,blue],names=["RX ring","TX ring"];
 for(let i=0;i<2;i++){q+=R(x[i],245,360,91,cs[i],surface)+T(x[i]+180,273,names[i],23,cs[i],650)+slots(x[i]+15,285,330,37,[1,1,1,0,0],{color:cs[i],id:i?"tx":"rx"});}
 q+=B(35,392,750,61,"Linux network driver");
 q+=T(35,487,"RX — Receive",21,green,650,"start")+T(425,487,"TX — Transmit",21,blue,650,"start")+'</g>';
 const flows=[
 F("rx0","M215 77V122","data",true,green),F("rx1","M215 187V241","data",true,green),F("rx2","M215 336V388","data",true,green),
 F("tx0","M605 392V340","data",true,blue),F("tx1","M605 245V191","data",true,blue),F("tx2","M605 126V81","data",true,blue)];
 return svg(steps[7],q,flows,[0,0,820,510]);
}
function descriptors(){
 let q='<g data-source-visual="descriptors-buffers"><rect x="30" y="20" width="1140" height="464" rx="12" stroke="'+border+'" stroke-width="2" stroke-dasharray="7 6" fill="none"/>';
 q+=T(64,65,"System RAM",28,ink,650,"start")+T(315,120,"RX descriptor ring",26,ink,650)+T(885,120,"Packet buffers",26,ink,650);
 const flows=[];
 for(let i=0;i<4;i++){const y=145+i*78;q+='<g data-descriptor="'+i+'">'+B(90,y,450,62,"Descriptor "+i,"",blue)+'</g><g data-buffer="'+i+'">'+B(660,y,450,62,"Buffer "+i,"",green)+'</g>';flows.push(F("ptr"+i,"M540 "+(y+31)+"H655","data",false,muted));}
 q+=T(600,470,"Descriptors reference buffers; they are not the packet payload.",21,muted)+'</g>';
 return svg(steps[8],q,flows);
}
function receiving(){const labels=[["Driver","Allocate RAM buffers"],["RX descriptors","Prepare entries"],["NIC","DMA into RAM"],["Linux driver","NAPI / replenish"]];let q=T(600,68,"Receive lifecycle",30,ink,650);for(let i=0;i<4;i++)q+=B(40+i*290,160,250,115,labels[i][0],labels[i][1],i===2?green:border);q+=T(600,345,"The NIC writes packet bytes directly into system memory.",25,ink,650)+T(600,395,"The driver processes completed entries and supplies new buffers.",23,muted);return svg(steps[9],q,Array.from({length:3},(_,i)=>F("life"+i,`M${290+i*290} 217H${325+i*290}`,"management")));}
function qdisc(){
 const x=130,w=400;
 let q='<g data-source-visual="vertical-qdisc-tx">';
 q+=B(x,12,w,48,"Application")+B(x,82,w,48,"TCP/IP stack")+B(x,152,w,65,"Qdisc","FIFO / FQ-CoDel",orange)+B(x,240,w,48,"Network driver");
 q+=R(x,310,w,78,blue,surface)+T(330,338,"TX ring buffer",23,blue,650)+slots(x+36,348,w-72,29,[1,1,1,1,0,0],{id:"qdisc-tx"});
 q+=B(x,410,w,48,"NIC")+B(x,480,w,48,"Physical network")+'</g>';
 const f=[[60,78],[130,148],[217,236],[288,306],[388,406],[458,476]].map(([a,b],i)=>F("q"+i,"M330 "+a+"V"+b,"data",false,muted));
 return svg(steps[10],q,f,[0,0,660,545]);
}
function comparison(){let q=R(40,45,540,385,orange,surface)+R(620,45,540,385,blue,surface);for(const [x,title,rows] of [[70,"Qdisc",["Location: Linux network stack","Purpose: scheduling / queue management","Examples: FIFO, CoDel, FQ-CoDel","Congestion: algorithm-dependent"]],[650,"Ring buffer",["Location: driver / NIC interface","Purpose: hand off packet work","Examples: RX ring, TX ring","Limited by descriptors and buffers"]]]){q+=T(x,100,title,34,ink,700,"start");rows.forEach((s,i)=>q+=T(x,164+i*62,s,23,ink,500,"start"))}q+=T(600,478,"Larger rings: absorb bursts, but may increase queuing delay.",24,muted,600);return svg(steps[11],q);}
function commands(){
 const mono='ui-monospace,SFMono-Regular,Consolas,monospace';
 function terminal(x,y,w,h,title,lines){
  let q=R(x,y,w,h,border,surface)+T(x+22,y+35,title,19,muted,650,"start");
  q+='<path d="M'+x+' '+(y+49)+'H'+(x+w)+'" stroke="'+border+'"/>';
  q+='<g font-family="'+mono+'">'+lines.map((l,i)=>T(x+22,y+83+i*32,l,22,ink,500,"start")).join("")+'</g>';return q;
 }
 let q='<g data-source-visual="ethtool-terminal">'+terminal(36,38,550,126,"Bash",["ip link show"])+terminal(36,184,550,126,"Bash",["sudo ethtool -g eth0"])+T(58,350,"Replace eth0 with your interface.",20,muted,500,"start");
 q+=terminal(620,38,544,340,"Illustrative output",["Pre-set maximums:","RX: 4096","TX: 4096","","Current hardware settings:","RX:   512","TX:   512"])+T(642,414,"Entries, not packet bytes",20,muted,500,"start")+'</g>';
 return svg(steps[12],q);
}
const answers=["A. The ring automatically doubles its size.","B. The packet is dropped if no receive buffer is available.","C. The NIC overwrites the oldest unprocessed packet.","D. The packet is transferred to the TX ring."];
function quiz(a){let q=T(600,48,"RX ring: 512 / 512 entries occupied",32,ink,700)+T(600,87,"What happens to a newly arriving packet?",23,muted);answers.forEach((s,i)=>{const k="ABCD"[i],selected=a.answer===k;q+=R(80,115+i*74,1040,62,selected?(k==="B"?green:orange):border,subtle)+T(110,154+i*74,s,24,ink,selected?650:500,"start")});q+=T(600,465,a.answer?(a.answer==="B"?"Correct — the driver must reclaim and replenish entries.":"Not quite — the configured ring has fixed capacity."):"Open Controls to choose A, B, C or D.",23,a.answer==="B"?green:ink,650);return svg(steps[13],q);}
function render(a){const s=a.step;if(s===0)return intro();if(s<=6)return ring(s-1);return [paths,descriptors,receiving,qdisc,comparison,commands,()=>quiz(a)][s-7]();}
function controls(a){if(a.step!==13)return "";return '<div class="labctl" role="group" aria-label="Select quiz answer">'+["A","B","C","D"].map(k=>'<button type="button" data-lesson-action="answer" data-value="'+k+'" aria-pressed="'+(a.answer===k)+'" class="'+(a.answer===k?"picked":"")+'">'+k+'</button>').join("")+'</div>'}
window.StorageLessons=window.StorageLessons||{};
window.StorageLessons["network-ring-buffer"]={id:"network-ring-buffer",title:"Linux networking · Ring buffers",steps,notes,initial:()=>({step:0,answer:""}),render,controls,onAction:(a,action,value)=>{if(action==="answer"&&"ABCD".includes(value))a.answer=value;}};
})();
