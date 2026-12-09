/* Source: block, file and object storage lesson, 2026-12-08.
 * Conceptual diagrams only; no measured performance data. */
(()=>{
"use strict";
const id="storage-types", A=window.StorageArchitecture;
const blue="#3b82f6", gold="#d97706", green="#10b981", ok="#16a34a", ink="var(--ink)", muted="var(--muted)", border="var(--border)", surface="var(--surface)";
const steps=["Three storage interfaces","Block storage: how it works","Block storage: applications","File storage: how it works","File storage: applications","Object storage: how it works","Object storage: applications","Interactive comparison","Online shop: order #1042","Compare the three interfaces","Kubernetes storage technologies","Test your understanding","Remember the simple rule"];
const blockApps=[["PostgreSQL","Frequent random reads and writes"],["MySQL","Database transactions"],["MongoDB","Persistent database files"],["Virtual machines","Virtual hard disks"],["Operating systems","Boot and system disks"],["Kubernetes databases","Persistent volumes"]];
const fileApps=[["Company shared folders","Employees share documents"],["WordPress","Multiple instances share uploaded files"],["Home directories","Users access files from different machines"],["Machine learning","Workers share training datasets"],["Kubernetes shared volumes","Multiple pods access common files"],["Media editing","Teams access shared media files"]];
const objectApps=[["Video streaming platforms","Movies and video segments"],["Social media platforms","Photos and videos"],["E-commerce websites","Product images"],["Backup systems","Database and server backups"],["AI and machine learning","Training datasets and models"],["Data lakes","Large analytical datasets"],["Logging platforms","Archived logs"]];
const compare=[["Access unit","Block","File","Object"],["Interface","Disk device","File path","API and key"],["Partial updates","Yes","Yes","Generally no (S3 PUT)"],["Shared access","Requires coordination","Shared filesystem","Shared API access"],["Typical strength","Low-latency I/O","File sharing","Massive scalability"],["Typical workload","Databases","Shared documents","Media and backups"],["AWS service","EBS","EFS","S3"]];
const mappings=[["Longhorn","Block","Also supports RWX through NFS"],["Ceph RBD","Block","Virtual block devices"],["CephFS","File","Distributed shared filesystem"],["Ceph RGW","Object","S3-compatible API"],["MinIO","Object","S3-compatible API"]];
const questions=[{q:"You deploy PostgreSQL on Kubernetes. It performs thousands of small random writes. Which storage would you typically choose?",lines:["You deploy PostgreSQL on Kubernetes.","It performs thousands of small random writes.","Which storage would you typically choose?"],a:0,why:"Block storage is well suited to database workloads involving frequent small reads and writes."},{q:"Three pods on different worker nodes need to access the same shared directory. Which storage is most suitable?",lines:["Three pods on different worker nodes need","to access the same shared directory.","Which storage is most suitable?"],a:1,why:"File storage provides a shared filesystem accessible from multiple nodes."},{q:"You need to store 100 million product images that applications retrieve through HTTP APIs. Which storage would you choose?",lines:["You need to store 100 million product images","that applications retrieve through HTTP APIs.","Which storage would you choose?"],a:2,why:"Object storage is designed to scale to large numbers of independently accessible objects."}];
const options=["Block storage","File storage","Object storage"];
const lesson=[
["Block storage stores data in blocks, like a virtual hard disk. File storage stores data in files and directories.","Object storage stores independent objects identified by keys. The important difference is how an application accesses data, not necessarily how the SSD physically stores it."],
["Imagine buying an SSD: the OS sees a disk containing numbered blocks, which it can read and write independently. Usually it creates a filesystem such as ext4 or XFS.","PostgreSQL updates a customer's order; the filesystem and storage stack can write the affected blocks without rewriting the entire database."],
["Block storage is particularly suitable for low latency and frequent small updates.","Popular technologies: AWS EBS, Longhorn, Ceph RBD, iSCSI and local SSDs."],
["Imagine a shared folder multiple computers access over a network. The storage server already manages the filesystem; applications use names and paths.","All three applications can access /shared/report.pdf. The server coordinates access to the filesystem."],
["File storage is particularly useful when multiple machines need a shared filesystem.","Popular technologies: NFS, SMB, AWS EFS, CephFS and Azure Files."],
["Imagine a warehouse of independent packages, each with a unique key, data and metadata. No disk or filesystem needs to be mounted; applications typically use an HTTP API such as S3.","A profile picture is uploaded using PUT and retrieved using GET."],
["Object storage is particularly suitable for massive amounts of independent data.","Traditional S3-style object storage generally replaces an object when updating its contents rather than modifying arbitrary blocks in place. Technologies: Amazon S3, MinIO, Ceph RGW, Google Cloud Storage and Azure Blob Storage."],
["Modify one small part of a document containing eight blocks. Block: specific block addresses. File: part of a named file; filesystem handles underlying block operations.","Object: conventional S3 PUT replaces the object with updated contents. Simplified logical operations, not exact physical disk writes."],
["A single application can use all three storage types simultaneously.","For order #1042, the database records the transaction using block storage; employees share invoices using file storage; product images are served from object storage."],
["Compare access units, interfaces, partial updates, shared access, strengths, workloads and AWS services.","The same data can be exposed through different interfaces; select storage based on the workload."],
["Ceph provides all three storage interfaces. MinIO focuses on object storage; Longhorn primarily provides block storage.","Longhorn can also support RWX through NFS."],
["Select an answer and read the feedback. The questions, choices and rationale are reproduced from the learning conversation.","Advance to the next question or restart the quiz."],
["Need a disk for a database? Block storage. Need a shared directory? File storage.","Need to store millions of independent images, videos or backups? Object storage."]
];
const teaching=lesson.map((summary,i)=>({summary,sections:[{title:steps[i],paragraphs:summary},...([2,4,6].includes(i)?[{title:"Common applications",table:{headers:["Application","Why / what is stored"],rows:i===2?blockApps:i===4?fileApps:objectApps}}]:i===9?[{title:"Comparison",table:{headers:["Feature","Block","File","Object"],rows:compare}}]:i===10?[{title:"Storage interface",table:{headers:["Technology","Interface","Description"],rows:mappings}}]:[])]}));
const T=(x,y,s,size=24,color=ink,weight=500,anchor="middle")=>'<text x="'+x+'" y="'+y+'" font-size="'+size+'" fill="'+color+'" font-weight="'+weight+'" text-anchor="'+anchor+'">'+A.escape(String(s))+'</text>';
// Longhorn-style semantic fills, measured icon lanes and shared packet geometry.
const tint=c=>c===border?"var(--surface-muted)":"color-mix(in srgb, "+c+" 12%, var(--surface))";
const R=(x,y,w,h,c=border,f=tint(c),sw=2.5)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="12" stroke="'+c+'" stroke-width="'+sw+'" fill="'+f+'"/>';
const iconGlyph=(kind,x,y,z,color)=>window.StorageIcons(kind,'x="'+x+'" y="'+y+'" width="'+z+'" height="'+z+'" style="width:'+z+'px;height:'+z+'px;color:'+color+'"');
const B=(x,y,w,h,t,s="",c=border,kind="",active=false)=>R(x,y,w,h,active?ok:c,active?tint(ok):tint(c),active?3.2:2.5)+A.labelBlock({x,y,w,h,padY:6,iconSize:36,icon:kind?(ix,iy,z)=>iconGlyph(kind,ix,iy,z,c===border?muted:c):undefined,rows:[{text:t,size:25,min:19,color:ink,weight:650},...(s?[{text:s,size:19,min:15,color:muted,weight:400}]:[])]});
const F=(id,path,color,animated=false,active=true)=>({id,path,kind:"data",animated,active,color:active?color:"#94a3b8"});
function svg(title,body,flows=[],viewBox=[0,0,1200,510]){
 const markup=flows.slice().sort((a,b)=>Number(a.active)-Number(b.active)).map(f=>{let s=A.flow(f);const key="storage-arrow-"+f.id;
 s=s.replace("<g ","<g style=\"--wire:"+f.color+"\" ").replace(/marker-end="url\(#.*?\)"/,'marker-end="url(#'+key+')"');
 return "<defs>"+A.connector.arrowMarker(key,f.color)+"</defs>"+s;}).join("");
 // The body contains opaque node surfaces, but connectors must remain visible in reserved lanes.
 return A.render({title,viewBox,nodes:[],flows:[]}).replace("</svg>",body+markup+"</svg>");
}
function cells(x,y,w,h,values,c,updated=false,whole=false){
 const gap=9,cw=(w-gap*(values.length-1))/values.length;
 return values.map((v,i)=>{const highlight=updated&&(whole||i===3),color=highlight?ok:c;
 return '<g data-block="'+i+'" data-value="'+A.escape(v)+'" data-updated="'+highlight+'">'+R(x+i*(cw+gap),y,cw,h,color,highlight?color:tint(c))+T(x+i*(cw+gap)+cw/2,y+h/2+8,v,25,highlight?"white":ink,650)+'</g>';}).join("");
}
function folder(x,y,w,h,name,active=false){return '<path d="M'+x+' '+(y+12)+' V'+y+' H'+(x+w*.38)+' L'+(x+w*.48)+' '+(y+12)+' H'+(x+w)+' V'+(y+h)+' H'+x+' Z" fill="'+tint(active?ok:gold)+'" stroke="'+(active?ok:gold)+'" stroke-width="'+(active?3.2:2.5)+'"/>'+T(x+w/2,y+h*.68,name,23,ink,650)}
function obj(x,y,w,h,name,size,active=false){const c=active?ok:green;return R(x,y,w,h,c,tint(c),active?3.2:2.5)+iconGlyph("file",x+w/2-22,y+17,44,c)+T(x+w/2,y+97,name,23,ink,650)+T(x+w/2,y+126,size,20,muted)+T(x+w/2,y+154,"Metadata",18,c,650)}

function overview(){
  let q="";const columns=[{x:20,c:blue,name:"Block storage",sub:"Block address"},{x:420,c:gold,name:"File storage",sub:"File path"},{x:820,c:green,name:"Object storage",sub:"Object key"}];
  columns.forEach(({x,c,name,sub})=>{q+=R(x,16,360,470,c,tint(c),2)+T(x+180,56,name,30,ink,700)+T(x+180,86,sub,22,c,650)});
  q+=R(48,126,304,294,blue,surface,2.4)+iconGlyph("hard-drive",67,141,42,blue)+T(221,172,"Virtual disk",26,ink,700);
  for(let i=0;i<16;i++){const x=69+i%4*67,y=201+Math.floor(i/4)*49;q+=R(x,y,58,40,i===3?ok:blue,i===3?tint(ok):tint(blue),1.7)+T(x+29,y+27,i,21,ink,650)}
  q+=T(200,458,"Numbered blocks",23,ink,650);
  q+=folder(537,125,126,74,"Root")+folder(448,278,132,88,"Docs")+folder(620,278,132,88,"Photos")+T(600,458,"Directory hierarchy",23,ink,650);
  q+=R(848,126,304,294,green,surface,2.4);
  for(let i=0;i<3;i++){const y=144+i*87;q+=R(865,y,270,71,green,tint(green),1.6)+iconGlyph("file",880,y+16,35,green)+T(930,y+29,"Object "+"ABC"[i],23,ink,650,"start")+T(930,y+53,"Key + data",18,muted,500,"start")}
  q+=T(1000,458,"Independent objects",23,ink,650);
  return svg(steps[0],q,[F("root-docs","M600 199V234H514V272",gold),F("root-photos","M600 199V234H686V272",gold)]);
 }
function block(a){
  const live=a.blockLive!==false;
  let q=B(24,166,286,114,"PostgreSQL","Database",blue,"database",live)+B(370,166,278,114,"ext4 / XFS","Filesystem",gold,"folder");
  q+=R(720,42,460,420,blue,tint(blue),2.5)+iconGlyph("hard-drive",740,59,39,blue)+T(798,87,"Virtual disk",29,ink,700,"start")+T(798,114,"/dev/sdb",21,muted,500,"start");
  q+=T(950,151,"Numbered blocks",22,blue,650);
  for(let i=0;i<8;i++){const x=748+i%4*104,y=180+Math.floor(i/4)*105,active=live&&i===3;
   q+='<g data-block="'+i+'" data-value="'+i+'" data-updated="'+active+'">'+R(x,y,91,84,active?ok:blue,active?tint(ok):surface,active?3:1.8)+T(x+45.5,y+50,i,30,ink,700)+'</g>';
  }
  q+=T(950,422,live?"Block 3 updated":"Ready to write",24,live?ok:muted,650);
  return svg(steps[1],q,[F("b1","M310 223H364",blue,live,live),F("b2","M648 223H714",blue,live,live)]);
 }
function file(a){
  const app=a.fileApp??0;let q="";
  [0,1,2].forEach(i=>{const y=48+i*149;q+=B(24,y,310,104,"Application "+(i+1),"Worker "+(i+1),blue,"box",i===app)});
  q+=R(545,28,635,450,gold,tint(gold),2.5)+B(566,45,593,80,"NFS server","Shared filesystem",gold,"server");
  q+=folder(768,158,190,67,"/shared",true);
  const items=["report.pdf","photo.jpg","data.csv"];
  items.forEach((v,i)=>{const y=257+i*65;q+=B(648,y,430,54,v,"",gold,"file",i===0)});
  // Three independent client routes terminate at distinct server ports.
  const paths=[0,1,2].map(i=>F("nfs"+i,"M334 "+(100+i*149)+"H"+(386+i*49)+"V"+(75+i*17)+"H560",gold,i===app,i===app));
  paths.push(F("folder","M863 125V152",gold,true),F("file0","M863 225V251",gold,true));
  return svg(steps[3],q,paths);
 }
function object(a){
  const put=a.objectOp!=="get";let q=B(24,175,310,116,"Web application","HTTP API",blue,"globe",true);
  q+=R(510,26,670,454,green,tint(green),2.5)+iconGlyph("cloud",530,43,43,green)+T(589,73,"S3 bucket: my-storage",28,ink,700,"start");
  [["photo.jpg","2 MB"],["video.mp4","800 MB"],["backup.zip","5 GB"]].forEach(([name,size],i)=>{const y=111+i*112;q+=R(534,y,622,96,i===0?ok:green,i===0?tint(ok):surface,i===0?3:1.8)+iconGlyph("file",553,y+25,43,green)+T(616,y+37,name,27,ink,700,"start")+T(616,y+69,size+" · Metadata",20,muted,500,"start")+T(1135,y+36,"Key",18,green,650,"end")});
  q+=T(422,168,"PUT",24,put?ok:muted,700)+T(422,326,"GET",24,!put?ok:muted,700);
  return svg(steps[5],q,[F("put","M334 209H422V159H528",green,put,put),F("get","M534 183H462V257H340",green,!put,!put)]);
 }
function table(title,heads,rows,widths,colors=[]){
 let x=[30];widths.forEach((w,i)=>x.push(x[i]+w));
 const rowH=Math.min(62,Math.floor(435/(rows.length+1)));let q="";
 const cell=(v,i,y,h,head)=>A.labelBlock({x:x[i]+3,y,w:widths[i]-6,h,padX:9,padY:4,rows:[{text:v,size:head?23:21,min:16,color:head?(colors[i]||ink):ink,weight:head||i===0?650:400}]});
 q+=R(30,8,1140,48,border,tint(border));heads.forEach((h,i)=>q+=cell(h,i,8,48,true));
 rows.forEach((row,j)=>{const y=63+j*rowH;q+=R(30,y,1140,rowH-4,border,j%2===0?surface:tint(border),1.2);row.forEach((v,i)=>q+=cell(v,i,y,rowH-4,false))});
 return svg(title,q,[],[0,0,1200,Math.max(260,70+rows.length*rowH)]);
}
function demo(a){
  const mode=a.mode,c={block:blue,file:gold,object:green}[mode],whole=mode==="object",title={block:"Block device",file:"/shared/document.txt",object:"Object: document.txt"}[mode],action={block:"Block write · address 3",file:"File write · selected range",object:"PUT · complete object"}[mode];
  const before=Array.from({length:8},(_,i)=>String.fromCharCode(65+i)),after=before.map((v,i)=>a.updated&&i===3?"D′":v);
  let q=R(30,14,1140,58,c,tint(c),2)+T(55,51,title,28,ink,700,"start")+T(1140,51,action,23,c,650,"end");
  const x=120,w=960,h=75,gap=9,cw=(w-gap*7)/8;
  q+=T(120,113,"Before",24,muted,650,"start");
  before.forEach((v,i)=>{const bx=x+i*(cw+gap);q+=R(bx,127,cw,h,c,surface,1.8)+T(bx+cw/2,174,v,28,ink,650)});
  q+=T(120,286,"After",24,muted,650,"start");
  after.forEach((v,i)=>{const bx=x+i*(cw+gap),updated=a.updated&&(whole||i===3);q+='<g data-block="'+i+'" data-value="'+A.escape(v)+'" data-updated="'+updated+'">'+R(bx,302,cw,h,updated?ok:c,updated?tint(ok):surface,updated?3:1.8)+T(bx+cw/2,349,v,28,ink,700)+(updated?'<rect x="'+(bx+3)+'" y="305" width="'+(cw-6)+'" height="69" rx="8" fill="#16a34a" opacity="0"><animate attributeName="opacity" values=".4;0" dur=".65s" fill="freeze"/></rect>':'')+'</g>'});
  const mid=x+3*(cw+gap)+cw/2;
  if(a.updated){
   if(whole){q+=R(108,290,984,99,ok,"none",3)+T(600,250,"Replace the complete object",27,ok,700)}
   else q+=T(mid,251,"D → D′",26,ok,700);
  }else q+=T(600,251,"Update D only",26,muted,650);
  q+=T(600,441,a.updated?{block:"Affected block updated",file:"Selected file content updated",object:"Complete object replaced"}[mode]:"Original data",27,a.updated?ok:ink,650);
  // One update is a finite state change; no simulated continuous application I/O.
  return svg(steps[7],q);
 }
function shop(a){
  let q=B(365,12,470,72,"E-commerce website","Online shop · order #1042",blue,"globe");
  const data=[["PostgreSQL","Orders & payments","Block storage","AWS EBS",blue,"database","hard-drive"],["Shared files","Staff documents","File storage","AWS EFS",gold,"folder","folder"],["Product media","Images & videos","Object storage","Amazon S3",green,"file","cloud"]];
  data.forEach((d,i)=>{const x=24+i*398,active=i===a.shopPath;q+=B(x,168,356,94,d[0],d[1],d[4],d[5],active)+R(x,336,356,153,active?ok:d[4],tint(d[4]),active?3:2)+T(x+178,366,d[2],25,ink,700)+T(x+178,391,d[3],20,muted,500);
   if(i===0){[1040,1041,1042,1043].forEach((v,j)=>{const xx=x+16+j*82;q+=R(xx,410,73,55,active&&v===1042?ok:blue,active&&v===1042?tint(ok):surface,1.7)+T(xx+36.5,443,v,19,ink,650)})}
   else if(i===1){q+=folder(x+32,411,130,54,"Invoices",active)+iconGlyph("file",x+214,410,40,gold)+T(x+255,460,"PDF",17,muted,650)}
   else{["photo","video","image"].forEach((v,j)=>{const xx=x+17+j*112;q+=R(xx,409,100,57,green,surface,1.5)+iconGlyph("file",xx+8,419,25,green)+T(xx+61,443,v,15,ink,650)})}
  });
  return svg(steps[8],q,[...data.map((d,i)=>F("shop"+i,"M"+(i===0?470:i===1?600:730)+" 84V124H"+(202+398*i)+"V162",d[4],i===a.shopPath,i===a.shopPath)),...data.map((d,i)=>F("shop-store"+i,"M"+(202+398*i)+" 262V330",d[4],i===a.shopPath,i===a.shopPath))]);
 }
function quiz(a){const qn=questions[a.qIndex];let q=T(600,33,"Question "+(a.qIndex+1)+" of 3",23,muted,650);qn.lines.forEach((v,i)=>q+=T(600,76+i*33,v,26,ink,650));options.forEach((v,i)=>{const y=184+i*70,selected=a.answer===String(i);q+=R(180,y,840,58,selected?(i===qn.a?ok:gold):border)+T(210,y+36,"ABC"[i]+". "+v,24,ink,selected?700:500,"start")});
 if(a.answer!==""){q+=T(600,420,Number(a.answer)===qn.a?"Correct!":"Not quite.",28,Number(a.answer)===qn.a?ok:gold,700);const parts=qn.why.match(/.{1,76}(?:\s|$)/g)||[qn.why];parts.forEach((v,i)=>q+=T(600,456+i*26,v.trim(),21,ink));}else q+=T(600,450,"Select A, B or C below.",23,muted);
 return svg(steps[11],q);}
function remember(){return svg(steps[12],[["Disk for a database","Block storage",blue],["Shared directory","File storage",gold],["Millions of images, videos or backups","Object storage",green]].map((d,i)=>B(50,35+i*150,1100,115,d[0],d[1],d[2])).join(""))}
function render(a){switch(a.step){case 0:return overview();case 1:return block(a);case 2:return table(steps[2],["Application","Why block storage?"],blockApps,[420,720]);case 3:return file(a);case 4:return table(steps[4],["Application","Why file storage?"],fileApps,[430,710]);case 5:return object(a);case 6:return table(steps[6],["Application","What is stored?"],objectApps,[490,650]);case 7:return demo(a);case 8:return shop(a);case 9:return table(steps[9],["Feature","Block","File","Object"],compare,[270,280,280,310],[ink,blue,gold,green]);case 10:return table(steps[10],["Technology","Interface","Description"],mappings,[260,190,690]);case 11:return quiz(a);default:return remember();}}
const btn=(action,value,label,selected=false,disabled=false)=>'<button type="button" data-lesson-action="'+action+'" data-value="'+value+'" aria-pressed="'+selected+'"'+(disabled?' disabled':'')+'>'+label+'</button>';
function controls(a){
if(a.step===1)return '<div class="labctl" role="group" aria-label="Block update">'+btn("block","write","Write block 3",a.blockLive!==false)+btn("block","reset","Reset",a.blockLive===false)+'</div>';
if(a.step===3)return '<div class="labctl" role="group" aria-label="Access shared report">'+[0,1,2].map(i=>btn("file",String(i),"Application "+(i+1),a.fileApp===i)).join("")+'</div>';
if(a.step===5)return '<div class="labctl" role="group" aria-label="Object access">'+btn("object","put","PUT photo.jpg",a.objectOp==="put")+btn("object","get","GET photo.jpg",a.objectOp==="get")+'</div>';
if(a.step===8)return '<div class="labctl" role="group" aria-label="Shop workload">'+["Orders & payments","Staff documents","Product images"].map((t,i)=>btn("shop",String(i),t,a.shopPath===i)).join("")+'</div>';
if(a.step===7)return '<div class="labctl" role="group" aria-label="Select storage and update data">'+["block","file","object"].map((m,i)=>btn("mode",m,["Block","File","Object"][i],a.mode===m)).join("")+btn("update","1","Update data",false,a.updated)+btn("reset","1","Reset")+'</div>';if(a.step===11)return '<div class="labctl" role="group" aria-label="Quiz answers">'+options.map((v,i)=>btn("answer",String(i),"ABC"[i]+". "+v,a.answer===String(i))).join("")+btn("quiz-next","1",a.qIndex===2?"Restart quiz":"Next question",false,a.answer==="")+'</div>';return "";}
function onAction(a,action,value){if(action==="block")a.blockLive=value==="write";if(action==="file"&&["0","1","2"].includes(value))a.fileApp=Number(value);if(action==="object"&&["put","get"].includes(value))a.objectOp=value;if(action==="shop"&&["0","1","2"].includes(value))a.shopPath=Number(value);if(action==="mode"&&["block","file","object"].includes(value)){a.mode=value;a.updated=false}if(action==="update")a.updated=true;if(action==="reset")a.updated=false;if(action==="answer"&&["0","1","2"].includes(value))a.answer=value;if(action==="quiz-next"&&a.answer!==""){a.qIndex=(a.qIndex+1)%3;a.answer=""}}
window.StorageLessons=window.StorageLessons||{};
window.StorageLessons[id]={id,title:"Block, file and object storage",steps,notes:lesson.map(v=>v.join(" ")),teaching,initial:()=>({step:0,mode:"block",updated:false,qIndex:0,answer:"",blockLive:true,fileApp:0,objectOp:"put",shopPath:0}),render,controls,onAction};
})();
