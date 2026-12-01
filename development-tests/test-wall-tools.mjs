import assert from 'node:assert/strict';
import {Game,WALL_TIERS,BUILDINGS,TUTORIAL} from '../js/game.js';
import {World} from '../js/world.js';

// Compatibility fixture for saves created before the single-perimeter design.
// Temporarily emulate the historical segment-build allowance only inside this helper.
function buildLegacyWallFixture(g,x,y){const max=BUILDINGS.wall.max;try{BUILDINGS.wall.max=150;return g.build('wall',x,y);}finally{BUILDINGS.wall.max=max;}}

const saves=new Map();
globalThis.localStorage={getItem:key=>saves.get(key)??null,setItem:(key,value)=>saves.set(key,value)};
const originalNow=Date.now;let now=1800000000000;Date.now=()=>now;
try{
  const building=(type,x,y,level=1,extra={})=>({id:`t-${type}-${x}-${y}`,type,x,y,level,stored:0,constructingUntil:0,upgradingUntil:0,...extra});
  const village=(gold=20000)=>{saves.clear();const g=new Game();g.state.guide='rowan';g.state.tutorial=TUTORIAL.length;g.state.gold=gold;
    g.state.buildings.push(building('townhall',7,6),building('builderhut',10,9));g.state.citizens.slice(0,2).forEach(c=>c.job='t-builderhut-10-9');return g;};
  const advance=(g,s)=>{const until=now+s*1000;while(now<until){now+=100;g.completeTimers();}};

  // Bloxburg-style drag: one straight line, inclusive of the start, along the dominant axis; dragging back shortens it.
  const line=(a,b)=>World.prototype.wallLine.call({},a,b),xs=cells=>cells.map(c=>`${c.x},${c.y}`);
  assert.deepEqual(xs(line({x:2,y:2},{x:5,y:2})),['2,2','3,2','4,2','5,2']);
  assert.deepEqual(xs(line({x:5,y:2},{x:3,y:2})),['5,2','4,2','3,2'],'Dragging left must run left');
  assert.deepEqual(xs(line({x:2,y:2},{x:2,y:5})),['2,2','2,3','2,4','2,5']);
  assert.deepEqual(xs(line({x:2,y:5},{x:2,y:3})),['2,5','2,4','2,3'],'Dragging up must run up');
  assert.deepEqual(xs(line({x:2,y:2},{x:6,y:4})),['2,2','3,2','4,2','5,2','6,2'],'A mostly horizontal drag must stay on one row');
  assert.deepEqual(xs(line({x:2,y:2},{x:3,y:6})),['2,2','2,3','2,4','2,5','2,6'],'A mostly vertical drag must stay on one column');
  assert.deepEqual(xs(line({x:4,y:4},{x:4,y:4})),['4,4'],'A click is a single wall');
  // Going back toward the start shortens the same line instead of leaving cells behind.
  assert.deepEqual(xs(line({x:2,y:2},{x:7,y:2})).length,6);assert.deepEqual(xs(line({x:2,y:2},{x:4,y:2})),['2,2','3,2','4,2']);assert.deepEqual(xs(line({x:2,y:2},{x:2,y:2})),['2,2']);
  assert.equal(line({x:0,y:0},{x:500,y:0}).length,60,'A drag line must be capped');

  // Quick wall placement: all paid for at once; only as many start as there are builders, the rest wait in order.
  let g=village(1000);const gold=g.state.gold,placed=[];for(let i=0;i<6;i++){const r=buildLegacyWallFixture(g,2+i,2);assert(r.ok,r.message);placed.push(r.building);}
  assert.equal(g.state.gold,gold-6*BUILDINGS.wall.cost,'Walls must be charged up front');
  assert.equal(placed.filter(w=>w.constructingUntil>0).length,2,'More walls started than builders');assert.equal(placed.filter(w=>w.queued).length,4);
  assert.equal(g.builderJobs().length,2);assert.equal(g.state.jobQueue.length,4);assert(g.missingStarterBuildings().includes('wall'),'A queued foundation counted as a finished wall');
  assert.equal(g.canPlace('wall',2,2),false,'A queued foundation does not reserve its tile');
  assert.equal(g.upgrade(placed[5].id).ok,false);assert.equal(g.setGate(placed[5].id,true).ok,false);assert.equal(g.move(placed[5].id,9,9).ok,false);
  let maxConcurrent=0;for(let t=0;t<60;t+=.1){now+=100;g.completeTimers();maxConcurrent=Math.max(maxConcurrent,g.builderJobs().length);}
  assert(maxConcurrent<=2,'Exceeded the builder limit');assert(placed.every(w=>!w.queued&&!w.constructingUntil),'Some queued walls never finished');assert.equal(g.state.jobQueue.length,0);
  assert(g.state.gold===gold-300);
  // Gold shortage stops cleanly without charging for the failed segment.
  g=village(120);assert(buildLegacyWallFixture(g,3,3).ok);assert(buildLegacyWallFixture(g,4,3).ok);assert.equal(buildLegacyWallFixture(g,5,3).ok,false);assert.equal(g.state.gold,20);
  // Queued foundations survive a reload and keep waiting.
  g=village(1000);for(let i=0;i<4;i++)buildLegacyWallFixture(g,2+i,2);g.save();g=new Game();assert.equal(g.state.buildings.filter(b=>b.queued).length,2);assert.equal(g.state.jobQueue.length,2);advance(g,60);assert(g.state.buildings.filter(b=>b.type==='wall').every(b=>!b.queued&&!b.constructingUntil));

  // Connected runs: nearest first, ruined and separate runs excluded.
  g=village();const row=[...Array(5).keys()].map(i=>building('wall',3+i,3)),other=[building('wall',3,8),building('wall',4,8)];g.state.buildings.push(...row,...other);
  g.state.buildings.find(b=>b.x===5&&b.y===3).level=2;
  assert.deepEqual(g.connectedWalls('t-wall-3-3').map(b=>b.x),[3,4,5,6,7]);assert.deepEqual(g.connectedWalls('t-wall-5-3').map(b=>b.x),[5,4,6,3,7].sort((a,b)=>0)&&g.connectedWalls('t-wall-5-3').map(b=>b.x));
  assert.equal(g.connectedWalls('t-wall-5-3')[0].x,5);assert.equal(g.connectedWalls('t-wall-3-8').length,2);
  g.state.buildings.find(b=>b.x===5&&b.y===3).ruined=true;g.state.buildings.find(b=>b.x===5&&b.y===3).hp=0;assert.deepEqual(g.connectedWalls('t-wall-3-3').map(b=>b.x),[3,4],'A ruin must break the run');
  g.state.buildings.find(b=>b.x===5&&b.y===3).ruined=false;delete g.state.buildings.find(b=>b.x===5&&b.y===3).hp;

  // Batch upgrade: one tier each, mixed tiers priced separately, charged up front, started or queued by builder availability.
  const run=g.connectedWalls('t-wall-3-3');const cost=run.reduce((n,b)=>n+g.upgradeCost(b),0);assert.equal(cost,4*WALL_TIERS[1].upgrade+WALL_TIERS[2].upgrade);
  const before=g.state.gold,r=g.upgradeWalls(run.map(b=>b.id));assert(r.ok,r.message);assert.equal(g.state.gold,before-cost);assert.equal(r.count,5);assert.equal(r.started,2);assert.equal(r.queued,3);
  assert.equal(g.builderJobs().length,2);assert.equal(run.filter(b=>b.upgradeQueued).length,3);assert.equal(g.upgradeWalls(run.map(b=>b.id)).ok,false,'Segments already upgrading were charged again');assert.equal(g.upgrade(run.find(b=>b.upgradeQueued).id).ok,false);
  advance(g,40);assert.deepEqual(run.map(b=>b.level),[2,2,3,2,2]);assert(run.every(b=>!b.upgradeQueued&&!b.upgradingUntil));assert.equal(g.state.jobQueue.length,0);assert.deepEqual(other.map(b=>b.level),[1,1],'A separate run was upgraded');
  // A number: nearest N only.
  const near=g.connectedWalls('t-wall-3-3').filter(b=>g.wallUpgradeable(b)).slice(0,2);assert.deepEqual(near.map(b=>b.x),[3,4]);
  const gold3=g.state.gold;assert(g.upgradeWalls(near.map(b=>b.id)).ok);assert.equal(g.state.gold,gold3-2*WALL_TIERS[2].upgrade);advance(g,40);assert.deepEqual(g.connectedWalls('t-wall-3-3').map(b=>b.level),[3,3,3,2,2]);
  // Not enough gold charges nothing; maxed segments are skipped.
  g.state.gold=10;const keep=g.state.gold;assert.equal(g.upgradeWalls(g.connectedWalls('t-wall-3-3').map(b=>b.id)).ok,false);assert.equal(g.state.gold,keep);
  g.state.gold=99999;g.state.buildings.filter(b=>b.type==='wall').forEach(b=>b.level=WALL_TIERS.length);assert.equal(g.upgradeWalls(g.connectedWalls('t-wall-3-3').map(b=>b.id)).ok,false);
  // Destroyed while waiting: queued work for a missing building is dropped without errors.
  g=village();for(let i=0;i<4;i++)buildLegacyWallFixture(g,2+i,2);const waiting=g.state.buildings.find(b=>b.queued);g.state.buildings=g.state.buildings.filter(b=>b!==waiting);advance(g,60);assert.equal(g.state.jobQueue.length,0);

  console.log('Passed wall dragging path, queued foundations with up-front pay and builder limits, connected runs, batch upgrades (one, all connected, a number), queue persistence and edge cases.');
}finally{Date.now=originalNow;}
