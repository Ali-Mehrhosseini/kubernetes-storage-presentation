import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import vm from "node:vm";
const window={ArchitectureCatalog:{},StorageOfficialIcons:{}};
vm.runInNewContext(readFileSync("scripts/components/architecture.js","utf8"),{window});
const c=window.StorageArchitecture.connector;
for(const d of ["M220 291 V315 H600 V348","M220 291 V348","M202 339H217","M600 339 V272","M650 78H546"]){
 const n=c.pathLength(d);assert.ok(n>0);
 for(const dashed of [false,true]){
  const values=c.shaftPattern(n,dashed).split(" ").map(Number);
  assert.ok(Math.abs(values.slice(0,-1).reduce((a,b)=>a+b,0)-(n-7))<.2);
  assert.ok(values.every(x=>x>=0));
 }
}
assert.match(c.arrowMarker("test","#16a34a"),/markerUnits="userSpaceOnUse"/);
assert.match(c.arrowMarker("test","#16a34a"),/refX="14"/);
// The current approved renderer streams over the complete visible path.
// Suppress only paths with <=4 units after the endpoint clearance.
assert.equal(c.packet("M0 0 V6"),"");
for(const d of ["M0 0 V23","M0 0 H150","M0 0 H40 V60"]){
 const p=c.packet(d),length=c.pathLength(d),motions=[...p.matchAll(/<animateMotion[^>]*>/g)].map(m=>m[0]);
 assert.ok(motions.length>0,"Usable paths must have payloads");
 for(const m of motions){
  assert.match(m,/repeatCount="indefinite"/);
  const [start,end]=m.match(/keyPoints="([^"]+)"/)[1].split(";").map(Number);
  assert.equal(start,0);
  assert.ok(Math.abs(length*(1-end)-c.geometry.packetEndClearance)<.01);
 }
 if(length>=30)assert.ok(motions.length>=2,"Long paths need staggered streams");
}
console.log("Shared connector geometry unit checks passed.");
