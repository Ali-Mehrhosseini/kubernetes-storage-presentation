/* Non-destructive profiles. Original lesson models remain authoritative. */
(function(){
"use strict";
const KEY="storage-presentation-profiles-v1",SEED="ceph-selected";
const legacy={
 write:["Application generates a write","Engine receives the request","Engine distributes the write","Replicas acknowledge completion","Engine returns success"],
 thin:["Volume provisioned","First 1 GB written","More data written","Logical capacity reached"],
 engine:["One logical block device","One active engine","Three complete replicas","Physical disks store the data"],
 read:["Application requests a block","Engine receives the read","One replica serves the request","Data returns to the engine","Application receives the block"],
 latency:["Parallel write dispatched","First acknowledgement","Second acknowledgement","All active replicas acknowledged"],
 failure:["Three healthy replicas","One replica failed","Two replicas failed","All replicas unavailable"]
};
const seedSteps={
 "ceph-architecture":["Distributed storage","Storage interfaces and RADOS","OSD — Object Storage Daemon","MON — Monitor quorum","Application write","Obtain cluster maps","Calculate placement","Write to primary OSD","Replicate data","Acknowledge write"],
 "ceph-placement":["RADOS — common foundation","Why placement groups?","Group objects into PGs","Scale of placement groups","Hash an object to its PG","CRUSH topology","Failure-domain awareness","RBD object","Pool","Placement group","CRUSH placement","Replication","Add a worker"]
};
const seed=()=>({id:SEED,name:"Ceph — selected concepts",topics:Object.entries(seedSteps).map(([id,titles])=>({id,enabled:true,steps:titles.map(title=>({title,enabled:true}))}))});
const copy=x=>JSON.parse(JSON.stringify(x));
function clean(p){if(!p||typeof p.id!=="string"||!p.id||typeof p.name!=="string"||!p.name.trim()||!Array.isArray(p.topics))return null;
 const seen=new Set(),topics=[];for(const t of p.topics){if(!t||typeof t.id!=="string"||seen.has(t.id)||!Array.isArray(t.steps))continue;seen.add(t.id);const used=new Set();topics.push({id:t.id,enabled:t.enabled===true,steps:t.steps.filter(s=>s&&typeof s.title==="string"&&!used.has(s.title)&&(used.add(s.title),true)).map(s=>({title:s.title,enabled:s.enabled===true}))});}
 return {id:p.id,name:p.name.trim(),topics};
}
function load(){try{const raw=localStorage.getItem(KEY);if(raw!==null){const p=JSON.parse(raw);if(Array.isArray(p))return p.map(clean).filter(Boolean)}}catch(e){}return [seed()]}
function save(profiles){const data=profiles.map(clean).filter(Boolean);localStorage.setItem(KEY,JSON.stringify(data));return data}
function active(search=location.search){const id=new URLSearchParams(search).get("profile");return id?load().find(p=>p.id===id)||null:null}
function selectPages(p,pages){if(!p)return pages.slice();const byId=new Map(pages.map(x=>[x.id,x]));return p.topics.filter(t=>t.enabled&&t.steps.some(s=>s.enabled)&&byId.has(t.id)).map(t=>byId.get(t.id))}
function sequence(p,id,titles){if(!p)return titles.map((_,i)=>i);const t=p.topics.find(t=>t.id===id&&t.enabled);if(!t)return [];return t.steps.filter(s=>s.enabled).map(s=>titles.indexOf(s.title)).filter(i=>i>=0)}
function move(a,i,d){const j=i+d;if(j<0||j>=a.length)return false;[a[i],a[j]]=[a[j],a[i]];return true}
function reconcile(p,catalog){const out=copy(p);const byId=new Map(catalog.map(t=>[t.id,t]));out.topics=out.topics.filter(t=>byId.has(t.id));for(const t of out.topics){const source=byId.get(t.id).steps,old=new Map(t.steps.map(s=>[s.title,s]));t.steps=t.steps.filter(s=>source.includes(s.title));for(const title of source)if(!old.has(title))t.steps.push({title,enabled:false})}
 for(const t of catalog)if(!out.topics.some(x=>x.id===t.id))out.topics.push({id:t.id,enabled:false,steps:t.steps.map(title=>({title,enabled:true}))});return out}
function all(catalog,name,id){return {id,name,topics:catalog.map(t=>({id:t.id,enabled:true,steps:t.steps.map(title=>({title,enabled:true}))}))}}
function params(profile,embed=false){const q=new URLSearchParams();if(embed)q.set("embed","1");if(profile)q.set("profile",profile.id);return q.toString()?"?"+q.toString():""}
function presenterURL(base,id,profile){const q=new URLSearchParams({topic:id});if(profile)q.set("profile",profile.id);return base+"present.html?"+q}
/* One explicit theme preference across the editor, learning slides and audience. */
const themeKey="longhorn-presentation-theme";
function readTheme(){try{const v=localStorage.getItem(themeKey);if(v==="dark"||v==="light")return v}catch(e){}return "light"}
function setTheme(v){if(v!=="dark"&&v!=="light")return;document.documentElement.dataset.theme=v;try{localStorage.setItem(themeKey,v)}catch(e){}}
window.StorageTheme={read:readTheme,set:setTheme,key:themeKey};
window.StorageProfiles={legacy,seed,load,save,active,selectPages,sequence,move,reconcile,all,params,presenterURL,clean,copy,KEY};
})();