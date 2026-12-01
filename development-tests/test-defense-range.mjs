import assert from 'node:assert/strict';
import {BUILDINGS} from '../js/game.js';
import {defenseRange,defenseRangePoints,drawDefenseRange} from '../js/defense-range.js';
import {World} from '../js/world.js';
for(const type of ['cannon','archertower'])for(let level=1;level<=10;level++){
 const b={type,level,x:3,y:5},r=defenseRange(type,level);assert.equal(r.outer,BUILDINGS[type].range*16);assert.equal(r.inner,0);
 for(const battle of [false,true]){const points=defenseRangePoints({point:(x,y)=>({x,y})},b,battle,r.outer),cx=battle?48:4,cy=battle?80:6;
  for(const p of points)assert(Math.abs(Math.hypot(p.x-cx,p.y-cy)-r.outer)<1e-12);
 }
}
assert.equal(defenseRange('townhall'),null);assert.equal(defenseRange('cannon').outer,3.52);assert.equal(defenseRange('archertower').outer,4.8);
const w=Object.create(World.prototype);Object.assign(w,{w:1200,h:700,base:35,zoom:1.7,pan:{x:23,y:-31},game:{villageSize:()=>16},ctx:{save(){},restore(){},setLineDash(){}}});
const b={type:'cannon',x:4,y:4,level:1};let polygons=[];w.poly=(points,fill,stroke)=>polygons.push({points,fill,stroke});
assert(drawDefenseRange(w,b));for(const p of polygons[0].points){const q=w.unpoint(p.x,p.y);assert(Math.abs(Math.hypot(q.x-5,q.y-5)-3.52)<1e-12);}
polygons=[];assert(!drawDefenseRange(w,{...b,ruined:true}));assert(!drawDefenseRange(w,null));assert.equal(polygons.length,0);
console.log('Passed exact combat-to-tile defense radii at every level, battle/village centers, projected ground geometry and invalid selection removal.');
