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

/* Teaching content reconstructed from the visible original learning page and
 * the existing lesson. Preserve the approved FIFO correction. This is a
 * source-grounded study adaptation, not a verbatim transcript. */
const teaching=[
 {summary:["A ring buffer is a fixed-size circular structure at the NIC–driver interface.","It temporarily absorbs differences between packet arrival and CPU processing rates."],sections:[
  {title:"What is a ring buffer?",paragraphs:["In Linux networking, a ring buffer is a circular data structure used by the Network Interface Card (NIC) and the Linux network driver to temporarily manage incoming and outgoing network packets.","Its main purpose is to allow the NIC and CPU to work asynchronously, even when packets arrive faster than the CPU can process them."]},
  {title:"Why do we need it?",paragraphs:["Imagine a Linux server receiving packets from the network. The RX ring temporarily holds the work until the driver can process it."],bullets:["NIC receives 1,000 packets per second.","CPU can currently process 800 packets per second.","The remaining 200 packets per second accumulate while overload persists.","When the ring has no available receive buffers, new arrivals may be dropped."],caption:"Illustrative rates; not a measured benchmark. The diagram shows five occupied and three available entries."}
 ]},
 {summary:["Four packets occupy slots 0–3 in the eight-entry ring.","The next free producer position is slot 4; the oldest queued packet is P1."],sections:[
  {title:"Why is it called a ring?",paragraphs:["When we reach the last position, we return to the first position and reuse available entries. The fixed-size structure does not require the array to shift."],bullets:["P1, P2, P3 and P4 occupy slots 0–3.","Occupancy is 4/8.","The consumer starts at slot 0; the producer can fill slot 4."],caption:"The packet labels represent logical occupancy, not bytes stored directly inside descriptors."}
 ]},
 {summary:["P5 and P6 fill slots 4 and 5.","Six of eight entries are occupied; the producer advances to slot 6."],sections:[
  {title:"Packet arrival",paragraphs:["Incoming packets occupy available entries in order. The producer moves forward around the fixed-size ring."],bullets:["P1–P6 are queued.","Slots 6 and 7 remain free.","The oldest entry is still P1 at slot 0."]}
 ]},
 {summary:["The driver consumes P1 and P2 in FIFO order.","Slots 0 and 1 become available again, without shifting the remaining entries."],sections:[
  {title:"Reclaiming entries",paragraphs:["The driver processes the oldest queued work first in this illustrative FIFO model. Processed entries can be reused."],bullets:["P3, P4, P5 and P6 remain in slots 2–5.","The next entry to consume is slot 2.","The next entry to fill is slot 6.","Occupancy falls to 4/8."]}
 ]},
 {summary:["P7 and P8 occupy the last two slots.","The producer wraps around to slot 0; the ring has six occupied entries."],sections:[
  {title:"Wraparound",paragraphs:["The name ring comes from reusing the beginning of the array after reaching its end."],bullets:["P7 and P8 fill slots 6 and 7.","Slots 0 and 1 remain available after P1 and P2 were consumed.","The producer returns to slot 0 without moving existing entries."]}
 ]},
 {summary:["P9 and P10 reuse slots 0 and 1.","All eight entries are occupied. Without available RX buffers, new arrivals may be dropped."],sections:[
  {title:"When the ring becomes full",paragraphs:["The fixed-size ring cannot accept additional work in this model until entries become available."],bullets:["P9 and P10 occupy slots 0 and 1.","The oldest queued packet is P3 at slot 2, not P9 at slot 0.","Occupancy is 8/8.","If the NIC has no available receive buffer, a newly arriving packet may be dropped."]}
 ]},
 {summary:["The next oldest entries are P3 and P4, so slots 2 and 3 are freed.","P9 and P10 remain queued; array position is not the same as arrival order."],sections:[
  {title:"FIFO after wraparound",paragraphs:["Reclaiming the oldest entries follows the consumer position, not the numerical beginning of the array."],bullets:["P3 and P4 are processed next.","P5, P6, P7, P8, P9 and P10 remain queued in that order.","Occupancy is 6/8.","The consumer advances to slot 4."],caption:"Preserves the existing FIFO illustration correction: slots 2 and 3 are freed, not slots 0 and 1."}
 ]},
 {summary:["RX (Receive): incoming packets from the network → NIC → RX ring → Linux driver.","TX (Transmit): outgoing packets from the Linux driver → TX ring → NIC → network.","Modern NICs can have multiple RX/TX rings to distribute processing across CPU cores."],sections:[
  {title:"RX ring vs. TX ring",paragraphs:["A network interface usually has two types of rings: receive (RX) and transmit (TX). The diagram shows both directions through the same NIC and Linux network driver."],table:{headers:["RX — Receive","TX — Transmit"],rows:[["Incoming packets from the network","Outgoing packets to the network"],["Network → NIC → RX ring → Linux driver","Linux driver → TX ring → NIC → network"]]}},
  {title:"Why can a NIC have multiple rings?",paragraphs:["Modern NICs can have multiple RX and TX rings to distribute network processing across multiple CPU cores. The diagram is a simplified representation of one RX ring and one TX ring."],caption:"Filled and empty slots represent illustrative queue occupancy."}
 ]},
 {summary:["A ring typically contains descriptors, not the actual packet bytes.","Descriptors reference DMA-accessible packet buffers in system RAM."],sections:[
  {title:"Where are packets actually stored?",paragraphs:["This is an important technical detail: the ring typically contains descriptors rather than the actual packet contents.","A descriptor contains information such as the buffer's DMA address, packet length and status. The actual packet bytes reside in system RAM buffers."],bullets:["Descriptor 0 references Buffer 0.","Descriptor 1 references Buffer 1.","Descriptor 2 references Buffer 2.","Descriptor 3 references Buffer 3."],caption:"Simplified illustrative descriptor-to-buffer mapping."}
 ]},
 {summary:["The driver prepares RX descriptors and buffers; the NIC writes packet bytes using DMA.","The Linux driver processes completed descriptors using mechanisms such as NAPI and replenishes buffers."],sections:[
  {title:"Receive lifecycle",numbered:["The Linux driver allocates buffers in RAM.","The driver prepares the RX descriptors.","The NIC receives a packet.","The NIC writes the packet bytes into RAM using DMA (Direct Memory Access).","The Linux driver processes completed descriptors using mechanisms such as NAPI.","The driver replenishes the available receive buffers."]},
  {title:"Why DMA matters",paragraphs:["The CPU does not need to manually copy every byte from the NIC to RAM. DMA allows the NIC to write into the prepared memory buffers."]}
 ]},
 {summary:["Qdisc belongs to the Linux networking stack and schedules packets.","The TX ring is at the driver/NIC interface and hands transmit work to the NIC."],sections:[
  {title:"The transmission path",numbered:["Application","TCP/IP stack","Qdisc (e.g. FIFO, CoDel, FQ-CoDel)","Network driver","TX ring buffer","NIC","Physical network"]},
  {title:"Two different kinds of queue",paragraphs:["The qdisc is responsible for scheduling and queue management. The TX ring is used to hand outgoing packet work from the driver to the NIC. They are distinct parts of the transmission path."]}
 ]},
 {summary:["Qdisc manages scheduling and congestion in the Linux stack; rings manage descriptors and available buffers at the driver/NIC interface.","Larger rings can absorb bursts and reduce drops, but may increase queuing latency under load."],sections:[
  {title:"Ring buffer vs. Qdisc",table:{headers:["Feature","Qdisc","Ring buffer"],rows:[["Location","Linux networking stack","Driver/NIC interface"],["Purpose","Packet scheduling / queue management","Hand off packet work"],["Examples","FIFO, CoDel, FQ-CoDel","RX and TX rings"],["Congestion management","Depends on algorithm","Limited by available descriptors and buffers"]]}},
  {title:"Ring-size trade-off",paragraphs:["A larger ring can absorb larger bursts and reduce packet drops, but it can also increase queuing delay under load. A ring is not a replacement for a qdisc."]}
 ]},
 {summary:["Use ip link show to find the interface and sudo ethtool -g eth0 to inspect ring configuration.","The illustrative output shows 512 configured RX/TX entries, with supported maxima of 4,096."],sections:[
  {title:"Check ring buffers on Linux",paragraphs:["First inspect your network interfaces, then check the ring configuration. Replace eth0 with your actual interface name."],code:["ip link show","sudo ethtool -g eth0"]},
  {title:"Example output",code:["Pre-set maximums:","RX: 4096","TX: 4096","","Current hardware settings:","RX: 512","TX: 512"],paragraphs:["This means the example RX and TX rings currently have 512 entries each and support a maximum of 4,096 entries. These are entries, not packet bytes."],caption:"Illustrative output, not measured on your machine."},
  {title:"Remember the trade-off",paragraphs:["A larger ring can absorb bursts and reduce packet drops, but may increase queuing latency."]}
 ]},
 {summary:["Suppose all 512 RX entries are occupied and the CPU has not yet processed them.","What happens to the next packet? Select an answer in Controls."],sections:[
  {title:"Check your understanding",paragraphs:["Suppose we have an RX ring with 512 entries. All entries are occupied, the CPU has not processed them, and a new packet arrives."],bullets:["A. The ring automatically doubles its size.","B. The packet is dropped if no receive buffer is available.","C. The NIC overwrites the oldest unprocessed packet.","D. The packet is transferred to the TX ring."]},
  {title:"Feedback",quizFeedback:true}
 ]}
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
 q+='<g aria-hidden="true">'+R(173,521,15,12,blue,blue)+T(198,532,"Occupied",15,muted,500,"start")+R(318,521,15,12,border,surface)+T(343,532,"Available",15,muted,500,"start")+'</g></g>';
 q+=R(680,70,480,368,border,subtle)+T(714,108,"Circular FIFO",26,ink,650,"start")+T(714,161,"Next entry to consume",19,muted,500,"start")+T(714,195,"Slot "+read[i],30,ink,650,"start")+T(714,245,count===8?"Producer position (full)":"Next entry to fill",19,muted,500,"start")+T(714,279,"Slot "+write[i],30,ink,650,"start")+T(714,336,"Oldest → newest",19,muted,500,"start");
 const order=Array.from({length:count},(_,k)=>v[(read[i]+k)%8]).map(n=>"P"+n);
 q+=T(714,373,order.slice(0,4).join("  →  "),23,ink,600,"start");
 if(order.length>4)q+=T(714,408,order.slice(4).join("  →  "),23,ink,600,"start");
 return svg(steps[i+1],q,[],[0,0,1200,550]);
}
// A slowed, illustrative replay of the source's 1,000:800 arrival/service
// ratio. Each batch attempts five arrivals and four FIFO consumptions.
// The queue is fixed-size; the only loss occurs at an occupied producer slot.
// Never silently overwrite or remove entries to manufacture a loop.
function introTimeline(){
 const slots=[1,2,3,4,5,0,0,0],frames=[];
 let head=0,tail=5,next=6,arrivals=0,processed=0,dropped=0;
 function record(event,duration){frames.push({slots:[...slots],event,duration,arrivals,processed,dropped,occupied:slots.filter(Boolean).length})}
 function consume(){if(!slots[head])throw Error("Unexpected empty FIFO head");const packet=slots[head];slots[head]=0;head=(head+1)%8;processed++;record("Driver processes P"+packet,.28)}
 function arrive(){const packet=next++;arrivals++;if(slots[tail]){dropped++;record("P"+packet+" dropped · no free entry",.9)}else{slots[tail]=packet;tail=(tail+1)%8;record("NIC queues P"+packet,.28)}}
 record("Initial state · 5 queued",1.3);
 for(let batch=0;batch<4;batch++){for(let i=0;i<4;i++){consume();arrive()}arrive()}
 record("Ring full · replay restarts",1.7);
 return frames;
}
function intro(a){
 const frames=introTimeline(),total=frames.reduce((n,f)=>n+f.duration,0);
 const animate=!(a&&a.introPaused);
 let q='<g data-source-visual="network-rx-driver" data-live-simulation="'+(animate?"playing":"paused")+'">'+B(240,15,280,56,"Network");
 q+=T(18,39,"1,000 packets/s",18,blue,650,"start");
 q+='<g data-incoming-packets="">'+[0,1,2,3].map(i=>'<rect data-incoming-packet="'+i+'" x="'+(282+i*50)+'" y="84" width="38" height="21" rx="4" fill="'+blue+'" opacity=".78"/>').join("")+'</g>';
 q+=B(200,143,360,61,"NIC","",blue);
 q+=T(60,230,"RX ring",22,green,650,"start")+R(55,240,650,94,green,surface);
 const status=(frame)=>T(700,230,frame.occupied+"/8 occupied",19,frame.occupied===8?orange:green,650,"end")+T(55,478,frame.event,19,frame.dropped&&frame.event.includes("dropped")?orange:ink,650,"start")+T(705,478,"Dropped: "+frame.dropped,18,frame.dropped?orange:muted,650,"end");
 // The initial source screenshot is preserved as the static/reduced-motion
 // fallback. The animated layer renders the actual queue state, not just dots.
 q+='<g class="ring-intro-static">'+slots(68,252,624,70,frames[0].slots,{labels:true,id:"intro-rx"})+status(frames[0])+'</g>';
 if(animate){
  q+='<style>@media(prefers-reduced-motion:no-preference){.ring-intro-static{display:none}}@media(prefers-reduced-motion:reduce){.ring-intro-live{display:none}}</style><g class="ring-intro-live" aria-hidden="true">';
  let elapsed=0;
  frames.forEach((frame,i)=>{
   const from=elapsed/total;elapsed+=frame.duration;const to=elapsed/total;
   const times=i===0?"0;"+to.toFixed(7)+";1":i===frames.length-1?"0;"+from.toFixed(7)+";1":"0;"+from.toFixed(7)+";"+to.toFixed(7)+";1";
   const values=i===0?"visible;hidden;hidden":i===frames.length-1?"hidden;visible;visible":"hidden;visible;hidden;hidden";
   q+='<g data-intro-frame="'+i+'" data-live-occupied="'+frame.occupied+'" data-live-arrivals="'+frame.arrivals+'" data-live-processed="'+frame.processed+'" data-live-dropped="'+frame.dropped+'" visibility="'+(i===0?"visible":"hidden")+'">'+slots(68,252,624,70,frame.slots,{labels:true,id:"intro-frame-"+i})+status(frame)+'<animate attributeName="visibility" calcMode="discrete" values="'+values+'" keyTimes="'+times+'" dur="'+total.toFixed(4)+'s" repeatCount="indefinite"/></g>';
  });
  q+='</g>';
 }
 q+=B(200,390,360,57,"CPU / Linux driver")+T(575,424,"800 packets/s",18,green,650,"start");
 q+=T(380,505,"Illustrative replay · slowed for clarity · 5 arrivals / 4 processed per batch",15,muted,500)+'</g>';
 return svg(steps[0],q,[F("intro-network-nic","M380 111V139","data",animate,blue),F("intro-nic-ring","M380 204V236","data",animate,blue),F("intro-ring-driver","M380 334V386","data",animate,green)],[0,0,760,520]);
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
function render(a){const s=a.step;if(s===0)return intro(a);if(s<=6)return ring(s-1);return [paths,descriptors,receiving,qdisc,comparison,commands,()=>quiz(a)][s-7]();}
function controls(a){if(a.step===0)return '<div class="labctl" role="group" aria-label="Ring simulation controls"><button type="button" data-lesson-action="intro-toggle" data-value="toggle" aria-pressed="'+Boolean(a.introPaused)+'">'+(a.introPaused?"Play from start":"Stop / reset replay")+'</button><button type="button" data-lesson-action="intro-replay" data-value="replay">Replay</button></div>';if(a.step!==13)return "";return '<div class="labctl" role="group" aria-label="Select quiz answer">'+["A","B","C","D"].map(k=>'<button type="button" data-lesson-action="answer" data-value="'+k+'" aria-pressed="'+(a.answer===k)+'" class="'+(a.answer===k?"picked":"")+'">'+k+'</button>').join("")+'</div>'}
window.StorageLessons=window.StorageLessons||{};
window.StorageLessons["network-ring-buffer"]={id:"network-ring-buffer",title:"Linux networking · Ring buffers",steps,notes,teaching,initial:()=>({step:0,answer:"",introPaused:false}),render,controls,onAction:(a,action,value)=>{if(action==="answer"&&"ABCD".includes(value))a.answer=value;if(action==="intro-toggle")a.introPaused=!a.introPaused;if(action==="intro-replay")a.introPaused=false;},introTimeline};
})();
