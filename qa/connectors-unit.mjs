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
assert.equal(c.packet("M0 0 V23"),"");
const p=c.packet("M0 0 H150");
assert.match(p,/repeatCount="1"/);assert.match(p,/keyPoints="0\.066667;0\.826667"/);
assert.ok(!p.includes("indefinite"));
console.log("Shared connector geometry unit checks passed.");
