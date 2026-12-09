/* Source: current PV/PVC/SC teaching conversation. Conceptual examples; no measurements. */
(function lesson(window){
"use strict";
const id="k8s-pv-pvc-sc";
const steps=["Container-local data can be lost","Three resources, three responsibilities","Create a PVC","Read the StorageClass","Create the storage volume","Create and bind the PV","Mount the volume","StorageClass YAML","PersistentVolumeClaim YAML","Pod YAML","Delete and replace the Pod","Inspect the resources","Check your understanding"];
const yaml=[
["apiVersion: storage.k8s.io/v1","kind: StorageClass","metadata:","  name: longhorn","provisioner: driver.longhorn.io","parameters:","  numberOfReplicas: \"3\""],
["apiVersion: v1","kind: PersistentVolumeClaim","metadata:","  name: shop-pvc","spec:","  storageClassName: longhorn","  accessModes:","    - ReadWriteOnce","  resources:","    requests:","      storage: 10Gi"],
["apiVersion: v1","kind: Pod","metadata:","  name: shop","spec:","  containers:","    - name: app","      image: nginx","      volumeMounts:","        - name: shop-data","          mountPath: /data","  volumes:","    - name: shop-data","      persistentVolumeClaim:","        claimName: shop-pvc"]
];
const stages=[
"The user requests 10 GiB of persistent storage using the Longhorn StorageClass.",
"Kubernetes and the storage provisioner identify which driver and configuration to use.",
"The Longhorn CSI provisioner and driver arrange creation of a 10 GiB Longhorn volume.",
"A PersistentVolume representing the Longhorn volume is created and bound to the PVC.",
"The Pod references the PVC, and the CSI driver makes the volume available to the Pod."
];
const answers=["A. A PersistentVolume (PV)","B. A PersistentVolumeClaim (PVC) specifying the Ceph StorageClass","C. A StorageClass only","D. A Pod without a PVC"];
const good="The PVC specifies how much storage you need and which StorageClass should provide it.", bad="Try again. Think about which resource is responsible for requesting storage.";
const commands=[["kubectl get sc","Available StorageClasses"],["kubectl get pvc -A","Storage requests across namespaces"],["kubectl get pv","PersistentVolumes"],["kubectl get pods -o wide","Pods and their assigned nodes"]];
const responsibilities=[["PVC","What storage do I need?"],["SC","How should storage be created?"],["PV","Which storage volume has been allocated?"]];
const descriptions=[
["PVC — Persistent Volume Claim","A request for storage.","“I need 10 GB of storage.”"],
["SC — StorageClass","Defines how storage should be provided.","“Use Longhorn to create the storage with three replicas.”"],
["PV — Persistent Volume","A Kubernetes resource representing an actual storage volume.","“Here is your allocated 10 GB volume.”"]
];
const sections=(title,paragraphs,extra={})=>({title,paragraphs,...extra});
const teaching=[
{summary:["Container-local data can be lost when a Pod is replaced."],sections:[sections("Why do we need persistent storage?",["Imagine we have a Kubernetes Pod running a shop application that saves customer orders.","When the Pod is replaced, its container-local data can be lost.","We need storage that exists independently of the Pod, so a replacement Pod can access the same data.","This is why Kubernetes uses PVs and PVCs."])]},
{summary:["PVC requests; StorageClass defines how; PV represents the allocated volume."],sections:[...descriptions.map(d=>sections(d[0],d.slice(1))),sections("Component responsibilities",[],{table:{headers:["Component","Responsibility"],rows:responsibilities}})]},
...stages.map((s,i)=>({summary:[s],sections:[sections("How do they work together?",[s,...(i===4?["This process is called dynamic provisioning because Kubernetes automatically arranges the creation of storage instead of requiring an administrator to manually create a PV beforehand."]:[])])]})),
{summary:["Use Longhorn with three replicas."],sections:[sections("StorageClass",["This tells Kubernetes to use Longhorn as the storage provider and configure three replicas.","The StorageClass itself does not store any application data."],{code:yaml[0]})]},
{summary:["Request 10 GiB using the Longhorn StorageClass."],sections:[sections("PersistentVolumeClaim (PVC)",["We are requesting:"],{bullets:["10 GiB of storage.","Longhorn as the storage provider.","ReadWriteOnce access mode."],code:yaml[1]}),sections("Dynamic provisioning",["With dynamic provisioning, we don't need to manually write the PV YAML. The storage provisioner creates the PV for us."])]},
{summary:["The Pod references the PVC, not the PV or the StorageClass directly."],sections:[sections("Pod",["Notice something very important: the Pod references the PVC, not the PV or the StorageClass directly."],{code:yaml[2]})]},
{summary:["The Pod can disappear; the persistent resources and order remain."],sections:[sections("What happens when the Pod is deleted?",["The Pod can access the saved order through its PVC.","The Pod is gone, but the PVC, PV and saved order still exist.","Even if the replacement Pod runs on another worker node, it can access the same Longhorn volume once it is properly attached and mounted."])]},
{summary:["PVCs are namespaced; PVs and StorageClasses are cluster-wide."],sections:[sections("Useful Kubernetes commands",["You can inspect these resources in your cluster."],{table:{headers:["Command","What it shows"],rows:commands}}),sections("Resource scope",["Remember that PVCs belong to a namespace, while PVs and StorageClasses are cluster-wide resources."])]},
{summary:["Choose the resource that requests storage and selects Ceph."],sections:[sections("Check your understanding",["Suppose you have Longhorn and Ceph installed in the same Kubernetes cluster. Your application needs 20 GiB of storage provided by Ceph.","Which resource should you create to request this storage and select Ceph?"],{bullets:answers}),sections("Feedback",["Choose an answer using the visible quiz controls. The diagram reveals the original feedback."])]}
];
const notes=teaching.map(t=>t.summary.join(" "));
const blue="#326CE5",purple="#8b5cf6",green="#16804a",gold="#b45309",red="#dc2626",ink="var(--ink)",muted="var(--muted)",border="var(--border)",surface="var(--surface)",subtle="var(--surface-muted)";
const A=()=>window.StorageArchitecture;
const E=s=>A().escape(String(s));
const T=(x,y,s,size=25,color=ink,weight=500,anchor="middle")=>'<text x="'+x+'" y="'+y+'" font-size="'+size+'" fill="'+color+'" font-weight="'+weight+'" text-anchor="'+anchor+'">'+E(s)+'</text>';
const R=(x,y,w,h,stroke=border,fill=surface,extra="")=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="10" stroke="'+stroke+'" stroke-width="2" fill="'+fill+'" '+extra+'/>';
const B=(x,y,w,h,title,sub="",color=border,active=false,semantic="")=>'<g data-source-node="'+E(semantic||title)+'">'+R(x,y,w,h,color,surface,active?'style="stroke-width:4"':"")+A().labelBlock({x,y,w,h,padY:8,rows:[{text:title,size:27,min:21,color:ink,weight:650},...(sub?[{text:sub,size:20,min:16,color:muted,weight:400}]:[])]})+'</g>';
const F=(id,path,label,lx,ly,active=false,kind="management")=>({id,path,label,lx,ly,kind,animated:active});
function svg(title,body,flows=[],viewBox=[0,0,1200,510]){
 return A().render({sceneId:id,title,viewBox,nodes:[],flows:[]}).replace("</svg>",body+flows.map(f=>A().flow(f)).join("")+"</svg>");
}
function heading(s,sub=""){return T(600,39,s,31,ink,700)+(sub?T(600,69,sub,19,muted):"")}
function intro(a={}){const lost=a.scrollPhase===1;let q=heading(lost?"Replacement Pod: container-local order is gone":"A Pod can disappear — its local data can be lost");
 q+=R(285,91,630,330,border,subtle,'stroke-dasharray="7 6"')+T(315,126,lost?"Replacement Kubernetes Pod":"Kubernetes Pod",22,muted,650,"start");
 q+=B(400,151,400,72,"Shop application","","#326CE5",false,"shop-app");
 q+=B(400,287,400,105,"Container storage",lost?"Empty — order not recovered":"order-1042.txt",lost?red:gold,false,"container-storage");
 q+=T(600,472,"Persistent storage must exist independently of the Pod.",25,ink,650);
 return svg(steps[0],q,[F("app-local","M600 223V284","",0,0)]);
}
function roles(a={}){let q=heading("Request · provision · allocate");
 const cards=[["PVC","Persistent Volume Claim","A request for storage.","“I need 10 GB of storage.”",blue],["SC","StorageClass","Defines how storage is provided.","“Use Longhorn with three replicas.”",purple],["PV","Persistent Volume","Represents an actual storage volume.","“Here is your allocated 10 GB volume.”",green]];
 cards.forEach((v,i)=>{const x=28+i*391;q+='<g data-reveal-part="role-'+i+'" opacity="'+(a.scrollPhase===undefined||i<=a.scrollPhase?1:.13)+'">'+R(x,98,362,322,v[4],surface)+T(x+181,158,v[0],48,v[4],700)+T(x+181,202,v[1],22,ink,650)+A().labelBlock({x:x+16,y:225,w:330,h:76,rows:[{text:v[2],size:21,min:18,color:ink}]})+A().labelBlock({x:x+12,y:315,w:338,h:88,rows:[{text:v[3],size:21,min:18,color:muted}]})+'</g>';});
 return svg(steps[1],q);
}
function provision(i){
 const shown=(n)=>i>=n; let q=heading(["Request 10 GiB through a PVC","The StorageClass selects the provisioner","Longhorn creates the storage volume","The PV binds to the claim","The Pod mounts storage through the PVC"][i],"Dynamic provisioning · "+(i+1)+" / 5");
 q+=R(28,85,1144,307,border,"none",'stroke-dasharray="7 6"')+T(48,111,"KUBERNETES",16,muted,650,"start");
 const flows=[];
 q+=B(420,137,300,80,"PVC","Request: 10 GiB",blue,i===0,"pvc");
 if(shown(1)){q+=B(846,137,300,80,"StorageClass","longhorn",purple,i===1,"sc");flows.push(F("select-sc","M720 177H843","Selects",782,160,i===1))}
 if(shown(2)){q+=B(420,433,350,68,"Longhorn volume","Actual persistent storage",gold,i===2,"volume");flows.push(F("sc-csi","M996 217V467H773","CSI",1032,353,i===2))}
 if(shown(3)){q+=B(420,303,300,72,"PV","Capacity: 10 GiB",green,i===3,"pv");flows.push(F("bind","M570 217V300","Binds",622,263,i===3),F("represents","M570 375V430","Represents",651,409,false))}
 if(shown(4)){q+=B(55,137,270,80,"Application Pod","/data",blue,true,"pod");flows.push(F("uses","M325 177H417","Uses",371,160,true))}
 return svg(steps[i+2],q,flows);
}
function codePage(i){
 const title=["StorageClass: how storage is created","PVC: what storage is requested","Pod: the claim is referenced"][i];
 const tips=[["driver.longhorn.io","Longhorn provider","numberOfReplicas: \"3\"","Three replicas","No application data stored here."],["storageClassName: longhorn","Selects the StorageClass","ReadWriteOnce","10Gi requested","PV created automatically."],["claimName: shop-pvc","References the PVC","mountPath: /data","Mounts the storage","Not a direct PV or SC reference."]][i];
 let q=heading(title);q+=R(28,64,682,430,border,surface)+T(49,94,"YAML",18,muted,650,"start");
 const lineH=i===2?24:29; q+='<g font-family="ui-monospace,SFMono-Regular,Consolas,monospace">'+yaml[i].map((l,j)=>T(49,127+j*lineH,l,i===2?19:22,ink,500,"start")).join("")+'</g>';
 q+=R(745,100,427,340,border,subtle);
 q+=T(771,147,tips[0],22,blue,650,"start")+T(771,183,tips[1],22,ink,500,"start")+T(771,253,tips[2],22,purple,650,"start")+T(771,289,tips[3],22,ink,500,"start");
 q+=A().labelBlock({x:760,y:330,w:397,h:80,rows:[{text:tips[4],size:23,min:19,color:ink,weight:650}]});
 return svg(steps[7+i],q);
}
function persistence(a){
 let q=heading(a.deleted?"The Pod is gone. The saved order remains.":"A replacement Pod can access the same storage");
 const x=[38,341,644,947],w=[240,240,240,220],y=195,h=108;
 const labels=[[a.replaced?"Replacement Pod":"Shop Pod",""],["shop-pvc",""],["PV","10 GiB"],["Longhorn storage","order-1042.txt"]];
 const colors=[blue,blue,green,green];labels.forEach((v,i)=>{q+='<g '+(i===0&&a.deleted?'opacity=".2"':"")+'>'+B(x[i],y,w[i],h,v[0],v[1],colors[i],false,["pod","pvc","pv","volume"][i])+'</g>'});
 if(a.deleted)q+='<path d="M75 215L241 284M241 215L75 284" stroke="'+red+'" stroke-width="5"/>'+T(158,340,"Deleted",24,red,650);
 q+=T(1057,340,"✓ Saved order",23,green,650)+T(600,425,a.deleted?"PVC, PV and saved order still exist.":"The Pod accesses the saved order through its PVC.",25,ink,650);
 const f=[F("persist-binding","M581 249H641","",0,0),F("persist-volume","M884 249H944","",0,0)];if(!a.deleted)f.unshift(F("persist-use","M278 249H338","",0,0));
 return svg(steps[10],q,f);
}
function inspect(a={}){let q=heading("Inspect storage and resource scope");
 q+=R(35,73,1130,350,border,surface)+T(63,114,"Command",23,muted,650,"start")+T(560,114,"What it shows",23,muted,650,"start");
 commands.forEach(([c,d],i)=>{const y=152+i*68;q+='<g data-reveal-part="command-'+i+'" opacity="'+(a.scrollPhase===undefined||i<2||a.scrollPhase>=1?1:.13)+'"><path d="M55 '+(y-20)+'H1145" stroke="'+border+'"/><g font-family="ui-monospace,SFMono-Regular,Consolas,monospace">'+T(63,y+15,c,23,blue,600,"start")+'</g>'+T(560,y+15,d,24,ink,500,"start")+'</g>'});
 q+=T(600,465,"PVC: namespace  ·  PV and StorageClass: cluster-wide",25,ink,650);return svg(steps[11],q);
}
function quiz(a){
 let q=heading("Request 20 GiB of Ceph storage","Longhorn and Ceph are installed. Which resource should you create?");
 answers.forEach((s,i)=>{const k="ABCD"[i],selected=a.answer===k;q+='<g data-reveal-part="answer-'+i+'" opacity="'+(a.scrollPhase===undefined||a.scrollPhase>=1?1:0)+'">'+R(45,99+i*76,1110,62,selected?(k==="B"?green:gold):border,selected?subtle:surface)+T(66,138+i*76,s,24,ink,selected?650:500,"start")+'</g>'});
 q+=A().labelBlock({x:45,y:408,w:1110,h:83,rows:[{text:a.answer?(a.answer==="B"?"Correct! "+good:bad):a.scrollPhase===0?"Think of the resource that requests storage.":"Select A, B, C or D.",size:23,min:19,color:a.answer==="B"?green:ink,weight:650}]});
 return svg(steps[12],q);
}
function render(a){if(a.step===0)return intro(a);if(a.step===1)return roles(a);if(a.step<=6)return provision(a.step-2);if(a.step<=9)return codePage(a.step-7);if(a.step===10)return persistence(a);if(a.step===11)return inspect(a);return quiz(a)}
const btn=(action,value,label,selected=false)=>'<button type="button" data-lesson-action="'+action+'" data-value="'+value+'" aria-pressed="'+selected+'">'+label+'</button>';
function controls(a){if(a.step===10)return '<div class="labctl" role="group" aria-label="Pod deletion simulation">'+btn("delete","toggle",a.deleted?"Create replacement Pod":"Simulate Pod deletion",a.deleted)+'</div>';if(a.step===12)return '<div class="labctl" role="group" aria-label="Choose quiz answer">'+["A","B","C","D"].map(k=>btn("answer",k,k,a.answer===k)).join("")+'</div>';return ""}
function onAction(a,action,value){if(action==="delete"&&a.step===10)a.deleted=!a.deleted;if(action==="answer"&&a.step===12&&"ABCD".includes(value))a.answer=value}
window.StorageLessons=window.StorageLessons||{};
window.StorageLessons[id]={id,title:"Persistent storage · PV, PVC and StorageClass",steps,notes,teaching,yaml,initial:()=>({step:0,deleted:false,answer:""}),render,controls,onAction};
})(window);
