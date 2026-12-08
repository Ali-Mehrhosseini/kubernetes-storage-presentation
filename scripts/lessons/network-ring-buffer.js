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
const B=(x,y,w,h,title,sub="",color=border)=>R(x,y,w,h,color,surface)+T(x+w/2,y+h/2+(sub?-7:8),title,25,ink,650)+(sub?T(x+w/2,y+h/2+24,sub,19,muted):"");
const F=(id,path,kind="data",animated=false)=>({id,path,kind,animated});
function svg(title,body,flows=[]){return window.StorageArchitecture.render({title,viewBox:[0,0,1200,510],nodes:[],flows}).replace("</svg>",body+"</svg>")}
function ring(i){
const v=states[i],count=v.filter(Boolean).length;
let q=`<circle cx="340" cy="255" r="174" fill="none" stroke="${border}" stroke-width="3" stroke-dasharray="6 7"/>`;
for(let j=0;j<8;j++){
const a=j*Math.PI/4,x=340+174*Math.sin(a)-65,y=255-174*Math.cos(a)-35,p=v[j];
q+=R(x,y,130,70,p?blue:border,p?blue:subtle)+T(x+65,y+29,p?"P"+p:"Free",24,p?"white":ink,650)+T(x+65,y+52,"Slot "+j,17,p?"white":muted);
}
q+=T(340,222,"OCCUPIED",20,muted,650)+T(340,276,count+" / 8",54,ink,700)+T(340,307,"logical ring entries",18,muted);
q+=R(680,70,480,368,border,subtle)+T(714,108,"Circular FIFO",26,ink,650,"start")+T(714,161,"Next entry to consume",19,muted,500,"start")+T(714,195,"Slot "+read[i],30,ink,650,"start")+T(714,245,count===8?"Producer position (full)":"Next entry to fill",19,muted,500,"start")+T(714,279,"Slot "+write[i],30,ink,650,"start")+T(714,336,"Oldest → newest",19,muted,500,"start");
const order=Array.from({length:count},(_,k)=>v[(read[i]+k)%8]).map(n=>"P"+n);
q+=T(714,373,order.slice(0,4).join("  →  "),23,ink,600,"start");
if(order.length>4)q+=T(714,408,order.slice(4).join("  →  "),23,ink,600,"start");
return svg(steps[i+1],q);
}
function intro(){let q=T(600,60,"The NIC and CPU do not need to run at the same speed",28,ink,650);
const x=[40,330,620,910],labels=[["Network","1,000 packets/s"],["NIC","Receives frames"],["RX ring","Temporary capacity"],["CPU / driver","800 packets/s"]];
q+=labels.map((v,i)=>B(x[i],170,250,104,v[0],v[1],i===2?blue:border)).join("");
q+=T(600,345,"200 packets/s accumulate while overload persists",31,orange,650)+T(600,392,"When receive buffers run out, new arrivals can be dropped.",23,muted)+T(600,462,"Illustrative rates — not measured performance",19,muted);
return svg(steps[0],q,[F("n1","M290 222H325"),F("n2","M580 222H615"),F("n3","M870 222H905")]);}
function paths(){let q=T(40,54,"RX · Receive",27,green,650,"start")+T(40,284,"TX · Transmit",27,blue,650,"start");const rx=["Network","NIC","RX ring","Linux driver"],tx=["Linux driver","TX ring","NIC","Network"];for(let i=0;i<4;i++){const x=40+i*290;q+=B(x,90,250,105,rx[i],"",i===2?green:border)+B(x,320,250,105,tx[i],"",i===1?blue:border)}return svg(steps[7],q,[...Array.from({length:3},(_,i)=>F("rx"+i,`M${290+i*290} 142H${325+i*290}`,"data",true)),...Array.from({length:3},(_,i)=>F("tx"+i,`M${290+i*290} 372H${325+i*290}`,"management",false))]);}
function descriptors(){let q=R(30,25,1140,460,border,subtle)+T(64,65,"System RAM",28,ink,650,"start")+T(315,120,"RX descriptor ring",26,ink,650)+T(885,120,"Packet buffers",26,ink,650);const flows=[];for(let i=0;i<4;i++){const y=145+i*78;q+=B(90,y,450,62,"Descriptor "+i,"",blue)+B(660,y,450,62,"Buffer "+i,"",green);flows.push(F("ptr"+i,`M540 ${y+31}H655`,"management",false));}q+=T(600,470,"Descriptors reference buffers; they are not the packet payload.",21,muted);return svg(steps[8],q,flows);}
function receiving(){const labels=[["Driver","Allocate RAM buffers"],["RX descriptors","Prepare entries"],["NIC","DMA into RAM"],["Linux driver","NAPI / replenish"]];let q=T(600,68,"Receive lifecycle",30,ink,650);for(let i=0;i<4;i++)q+=B(40+i*290,160,250,115,labels[i][0],labels[i][1],i===2?green:border);q+=T(600,345,"The NIC writes packet bytes directly into system memory.",25,ink,650)+T(600,395,"The driver processes completed entries and supplies new buffers.",23,muted);return svg(steps[9],q,Array.from({length:3},(_,i)=>F("life"+i,`M${290+i*290} 217H${325+i*290}`,"management")));}
function qdisc(){const labels=[["Application",""],["TCP/IP stack",""],["Qdisc","FIFO / FQ-CoDel"],["Network driver",""],["TX ring","Descriptors"],["NIC",""],["Physical network",""]];let q=T(600,58,"Linux transmission path",29,ink,650);const p=[[25,145],[310,145],[595,145],[880,145],[880,330],[595,330],[310,330]];for(let i=0;i<p.length;i++)q+=B(p[i][0],p[i][1],245,90,labels[i][0],labels[i][1],i===2?orange:i===4?blue:border);const f=[F("q0","M270 190H305"),F("q1","M555 190H590"),F("q2","M840 190H875"),F("q3","M1002 235V325"),F("q4","M880 375H845"),F("q5","M595 375H560")];q+=T(600,465,"Qdisc schedules packets; the ring hands work to the NIC.",24,ink,600);return svg(steps[10],q,f);}
function comparison(){let q=R(40,45,540,385,orange,surface)+R(620,45,540,385,blue,surface);for(const [x,title,rows] of [[70,"Qdisc",["Location: Linux network stack","Purpose: scheduling / queue management","Examples: FIFO, CoDel, FQ-CoDel","Congestion: algorithm-dependent"]],[650,"Ring buffer",["Location: driver / NIC interface","Purpose: hand off packet work","Examples: RX ring, TX ring","Limited by descriptors and buffers"]]]){q+=T(x,100,title,34,ink,700,"start");rows.forEach((s,i)=>q+=T(x,164+i*62,s,23,ink,500,"start"))}q+=T(600,478,"Larger rings: absorb bursts, but may increase queuing delay.",24,muted,600);return svg(steps[11],q);}
function commands(){let q=R(40,55,540,395,border,subtle)+R(620,55,540,395,border,surface)+T(70,102,"Inspect interface",28,ink,650,"start")+T(70,163,"ip link show",25,ink,600,"start")+T(70,217,"sudo ethtool -g eth0",25,ink,600,"start")+T(70,282,"Replace eth0 with your interface.",20,muted,500,"start")+T(650,102,"Illustrative output",28,ink,650,"start");
["Pre-set maximums:","RX: 4096       TX: 4096","Current hardware settings:","RX:   512       TX:   512"].forEach((s,i)=>q+=T(650,163+i*60,s,24,ink,i%2?650:500,"start"));q+=T(650,415,"Entries, not packet bytes",20,muted,500,"start");return svg(steps[12],q);}
const answers=["A. The ring automatically doubles its size.","B. The packet is dropped if no receive buffer is available.","C. The NIC overwrites the oldest unprocessed packet.","D. The packet is transferred to the TX ring."];
function quiz(a){let q=T(600,48,"RX ring: 512 / 512 entries occupied",32,ink,700)+T(600,87,"What happens to a newly arriving packet?",23,muted);answers.forEach((s,i)=>{const k="ABCD"[i],selected=a.answer===k;q+=R(80,115+i*74,1040,62,selected?(k==="B"?green:orange):border,subtle)+T(110,154+i*74,s,24,ink,selected?650:500,"start")});q+=T(600,465,a.answer?(a.answer==="B"?"Correct — the driver must reclaim and replenish entries.":"Not quite — the configured ring has fixed capacity."):"Open Controls to choose A, B, C or D.",23,a.answer==="B"?green:ink,650);return svg(steps[13],q);}
function render(a){const s=a.step;if(s===0)return intro();if(s<=6)return ring(s-1);return [paths,descriptors,receiving,qdisc,comparison,commands,()=>quiz(a)][s-7]();}
function controls(a){if(a.step!==13)return "";return '<div class="labctl" role="group" aria-label="Select quiz answer">'+["A","B","C","D"].map(k=>'<button type="button" data-lesson-action="answer" data-value="'+k+'" aria-pressed="'+(a.answer===k)+'" class="'+(a.answer===k?"picked":"")+'">'+k+'</button>').join("")+'</div>'}
window.StorageLessons=window.StorageLessons||{};
window.StorageLessons["network-ring-buffer"]={id:"network-ring-buffer",title:"Linux networking · Ring buffers",steps,notes,initial:()=>({step:0,answer:""}),render,controls,onAction:(a,action,value)=>{if(action==="answer"&&"ABCD".includes(value))a.answer=value;}};
})();
