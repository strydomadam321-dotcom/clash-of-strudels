import assert from 'node:assert/strict';
import {buildRoadNetwork,roadLayoutSignature} from '../js/roads.js';

const sizes={townhall:3,goldmine:2,elixir:2,barracks:2,cannon:2,archertower:2,storage:2,wall:1};
const village=[{id:'hall',type:'townhall',x:2,y:2},{id:'gold',type:'goldmine',x:10,y:2},{id:'elixir',type:'elixir',x:10,y:10},{id:'cannon',type:'cannon',x:3,y:10}];
function checkLots(result,buildings){
  for(const [a,b]of result.segments){assert([...a,...b].every(Number.isFinite));for(let i=1;i<20;i++){const x=a[0]+(b[0]-a[0])*i/20,y=a[1]+(b[1]-a[1])*i/20;
    for(const lot of buildings){const size=sizes[lot.type]||2;assert(!(x>lot.x+1e-7&&x<lot.x+size-1e-7&&y>lot.y+1e-7&&y<lot.y+size-1e-7),`road overlaps ${lot.id} at ${x},${y}`);}
  }}
}
const basic=buildRoadNetwork(village,sizes);assert.equal(basic.connections.length,4);assert(basic.connections.every(c=>c.connected));checkLots(basic,village);
assert.deepEqual(buildRoadNetwork([...village].reverse(),sizes).segments,basic.segments,'input order must not alter the shared route');
const interior=basic.segments.find(([a,b])=>a.every(n=>n%1===.5)&&b.every(n=>n%1===.5));assert(interior);
const wall={id:'obstacle',type:'wall',x:Math.floor(interior[0][0]),y:Math.floor(interior[0][1]),constructingUntil:Date.now()+10000};
const obstructed=[...village,wall],rerouted=buildRoadNetwork(obstructed,sizes);assert(rerouted.connections.every(c=>c.connected));assert.notDeepEqual(rerouted.segments,basic.segments);checkLots(rerouted,obstructed);
const moved=village.map(b=>b.id==='gold'?{...b,x:0,y:11}:b),afterMove=buildRoadNetwork(moved,sizes);assert.notEqual(roadLayoutSignature(moved),basic.signature);assert(afterMove.connections.every(c=>c.connected));checkLots(afterMove,moved);
const constructing=village.map(b=>({...b,constructingUntil:Date.now()+10000}));assert.deepEqual(buildRoadNetwork(constructing,sizes).segments,basic.segments,'roads attach from the foundation stage');
const fractional=village.map(b=>({...b,x:b.x+.37,y:b.y+.21}));const fractionalRoads=buildRoadNetwork(fractional,sizes);assert(fractionalRoads.connections.every(c=>c.connected));checkLots(fractionalRoads,fractional);
const alone=buildRoadNetwork([village[0]],sizes);assert.equal(alone.connections.length,1);assert.equal(alone.segments.length,1);
const enclosed=[{id:'hall',type:'townhall',x:5,y:5},{id:'mine',type:'goldmine',x:0,y:0}];
for(let x=4;x<=8;x++)for(let y=4;y<=8;y++)if(x===4||y===4||x===8||y===8)enclosed.push({id:`wall-${x}-${y}`,type:'wall',x,y});
const sealed=buildRoadNetwork(enclosed,sizes);assert.equal(sealed.connections.find(c=>c.id==='hall').connected,false);checkLots(sealed,enclosed);
assert.equal(buildRoadNetwork([],sizes).segments.length,0);
console.log('Passed: all door attachments, shared deterministic network, footprint avoidance, construction-site rerouting, moves, single hall and sealed-yard handling.');
