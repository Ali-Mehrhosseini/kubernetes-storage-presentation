/* Page-level profiles for the standalone Longhorn Reveal deck. */
(function(){
"use strict";
const P=window.StorageProfiles;
const KEY="storage-longhorn-deck-profiles-v1",FINAL="longhorn-final",FULL="longhorn-full";
const PATH="drafts/longhorn-architecture-intro.html",WHOLE="Entire page — all teaching steps";
const groups=[
 {id:"why",label:"01 · Why Longhorn?",pages:["lh-intro-camera","lh-local-camera","lh-lesson-3","lh-lesson-4"]},
 {id:"design",label:"02 · Architecture",pages:["lh-lesson-6","lh-lesson-9","lh-lesson-10","lh-lesson-8"]},
 {id:"io",label:"03 · Read and write",pages:["lh-lesson-11","lh-lesson-12"]},
 {id:"recovery",label:"04 · Failure and recovery",pages:["lh-lesson-13","lh-lesson-14","lh-lesson-22"]},
 {id:"research",label:"05 · Trade-offs and research",pages:["lh-lesson-17","lh-lesson-18"]},
 {id:"appendix",label:"Optional / alternate lessons",pages:["lh-lesson-19","lh-lesson-20","lh-lesson-7","lh-lesson-15","lh-lesson-16"]}
];
const order=groups.slice(0,5).flatMap(g=>g.pages);
const original=["lh-intro-camera","lh-local-camera","lh-lesson-3","lh-lesson-4","lh-lesson-6","lh-lesson-19","lh-lesson-20","lh-lesson-7","lh-lesson-8","lh-lesson-9","lh-lesson-22","lh-lesson-10","lh-lesson-11","lh-lesson-12","lh-lesson-13","lh-lesson-14","lh-lesson-15","lh-lesson-16","lh-lesson-17","lh-lesson-18"];
function entry(id){return {id,enabled:true,steps:[{title:WHOLE,enabled:true}]}}
function seed(){return {id:FINAL,name:"Longhorn — final presentation",topics:order.map(entry)}}
function full(){return {id:FULL,name:"Longhorn — complete library",topics:original.map(entry)}}
function load(){
  try{const raw=localStorage.getItem(KEY);if(raw!==null){const saved=JSON.parse(raw);if(Array.isArray(saved)){const list=saved.map(P.clean).filter(Boolean);if(list.length)return list}}}catch(e){}
  return [seed(),full()];
}
function save(profiles){
  const valid=profiles.map(P.clean).filter(Boolean);
  localStorage.setItem(KEY,JSON.stringify(valid));return valid;
}
function horizontal(doc){return Array.from(doc.querySelectorAll(".reveal .slides > section"))}
function catalog(doc){
  const sections=horizontal(doc),seen=new Set();
  return sections.map((s,i)=>{
    const id=s.id;
    if(!id||seen.has(id))throw Error("Longhorn page IDs must be unique and stable");
    seen.add(id);
    const vertical=Array.from(s.children).filter(el=>el.tagName==="SECTION");
    const first=vertical[0]||s;
    const label=first.querySelector("h2")?.textContent.trim();
    if(!label)throw Error("Missing title for "+id);
    const chapter=groups.find(g=>g.pages.includes(id))||groups[5];
    const fragments=Array.from(first.querySelectorAll(".fragment:not(.disabled)"));
    const indices=new Set(fragments.map((el,n)=>el.getAttribute("data-fragment-index")??"unindexed-"+n));
    return {id,label,chapter,path:PATH,steps:[WHOLE],sourceNumber:i+1,teachingSteps:vertical.length>1?vertical.length:indices.size+1};
  });
}
function presenterURL(base,id,profile){return base+PATH+"?"+new URLSearchParams({deckProfile:profile.id})}
function builderURL(id){return "../builder.html?"+new URLSearchParams({deck:"longhorn",profile:id||FINAL})}
function apply(doc){
  const requested=new URLSearchParams(location.search).get("deckProfile");
  if(!requested)return null;
  const source=horizontal(doc),meta=catalog(doc);
  const saved=load().find(p=>p.id===requested);
  if(!saved){location.replace(builderURL());return null}
  const profile=P.reconcile(saved,meta),chosen=P.selectPages(profile,meta);
  if(!chosen.length){location.replace(builderURL(requested));return null}
  const byId=new Map(source.map(s=>[s.id,s])),keep=new Set(chosen.map(t=>t.id)),container=source[0].parentNode;
  source.filter(s=>!keep.has(s.id)).forEach(s=>s.remove());
  const pad=n=>String(n).padStart(2,"0"),total=pad(chosen.length);
  const select=doc.getElementById("lh-page-select"),opts=[];
  chosen.forEach((t,index)=>{
    const s=byId.get(t.id);
    container.append(s);
    for(const header of s.querySelectorAll("header")){
      const last=Array.from(header.querySelectorAll("span")).filter(el=>el.children.length===0&&/^\d+\s*\/\s*\d+$/.test(el.textContent.trim())).at(-1);
      if(last)last.textContent=pad(index+1)+" / "+total;
    }
    const option=doc.createElement("option");option.value=String(index);option.textContent=pad(index+1)+" · "+t.label;opts.push(option);
  });
  select.replaceChildren(...opts);
  doc.getElementById("lh-page-position").textContent="01 / "+total;
  doc.body.dataset.deckProfile=profile.id;
  doc.title=profile.name+" | Kubernetes Storage";
  return profile;
}
window.LonghornDeckProfiles={KEY,FINAL,FULL,PATH,WHOLE,groups,order,original,seed,full,load,save,catalog,presenterURL,builderURL,apply};
})();
