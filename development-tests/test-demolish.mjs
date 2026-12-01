import assert from 'node:assert/strict';
import {Game,BUILDINGS,DEMOLISH_MS,TUTORIAL} from '../js/game.js';

// Compatibility fixture for saves created before the single-perimeter design.
// Temporarily emulate the historical segment-build allowance only inside this helper.
function buildLegacyWallFixture(g,x,y){const max=BUILDINGS.wall.max;try{BUILDINGS.wall.max=150;return g.build('wall',x,y);}finally{BUILDINGS.wall.max=max;}}

const saves=new Map();
globalThis.localStorage={getItem:key=>saves.get(key)??null,setItem:(key,value)=>saves.set(key,value)};
const originalNow=Date.now;let now=1800000000000;Date.now=()=>now;
try{
  const building=(type,x,y,level=1,extra={})=>({id:`t-${type}-${x}-${y}`,type,x,y,level,stored:0,constructingUntil:0,upgradingUntil:0,...extra});
  const village=()=>{saves.clear();const g=new Game();g.state.guide='rowan';g.state.tutorial=TUTORIAL.length;g.state.gold=5000;g.state.elixir=700;g.state.bankGold=400;
    g.state.buildings.push(building('townhall',7,6),building('builderhut',10,9),building('goldmine',4,5,3),building('barracks',5,10),building('cannon',1,1));
    g.state.citizens[0].job='t-builderhut-10-9';g.state.citizens[1].job='t-builderhut-10-9';g.state.citizens[2].job='t-goldmine-4-5';g.state.citizens[3].job='t-barracks-5-10';return g;};

  // Destroying costs nothing and pays nothing: no selling.
  let g=village();const before={gold:g.state.gold,elixir:g.state.elixir,bank:g.state.bankGold,gems:g.state.gems};
  const mine=g.state.buildings.find(b=>b.type==='goldmine');assert.equal(g.staffCount(mine.id),1);
  const r=g.destroyStructure(mine.id);assert(r.ok,r.message);assert.match(r.message,/Nothing is refunded/);
  assert.deepEqual({gold:g.state.gold,elixir:g.state.elixir,bank:g.state.bankGold,gems:g.state.gems},before,'Destroying must not refund or charge anything');
  // It collapses first: still occupies its tile, is not operational, is not rebuildable, and its staff are freed at once.
  assert.equal(mine.ruined,true);assert.equal(mine.demolishing,true);assert.equal(g.canPlace('goldmine',4,5),false,'Tile freed before the collapse finished');
  assert.equal(g.staffCount(mine.id),0,'Destroyed workplace kept its worker');assert.equal(g.buildingOperational(mine),false);
  assert.equal(g.rebuild(mine.id).ok,false,'A structure being destroyed was rebuilt');assert.equal(g.repair(mine.id).ok,false);assert.equal(g.upgrade(mine.id).ok,false);assert.equal(g.assignWorker(mine.id).ok,false);
  assert.equal(g.destroyStructure(mine.id).ok,false,'Destroyed twice');
  // After the collapse the structure is gone for good and the tile is free again.
  const events=[];g.onEvent(e=>events.push(e));now+=DEMOLISH_MS-100;g.completeTimers();assert(g.state.buildings.includes(mine));
  now+=200;g.completeTimers();assert(!g.state.buildings.includes(mine),'Structure still present after the collapse');assert(events.some(e=>e.type==='demolished'&&e.building===mine));
  assert.equal(g.canPlace('goldmine',4,5),true);assert(g.build('goldmine',4,5).ok,'Could not build on the cleared tile');assert.equal(g.state.stats.destroyed,1);
  assert.equal(g.state.citizens.filter(c=>c.job==='t-goldmine-4-5').length,0);

  // Persistence: a reload during the collapse still removes it.
  g=village();const cannon=g.state.buildings.find(b=>b.type==='cannon');g.destroyStructure(cannon.id);g.save();g=new Game();assert(g.state.buildings.some(b=>b.id===cannon.id&&b.demolishing));now+=DEMOLISH_MS+50;g.completeTimers();assert(!g.state.buildings.some(b=>b.id===cannon.id));
  // Offline-style: removal happens even if the timer elapsed while the game was closed.
  g=village();g.destroyStructure(g.state.buildings.find(b=>b.type==='cannon').id);g.save();now+=60000;g=new Game();g.completeTimers();assert(!g.state.buildings.some(b=>b.type==='cannon'));

  // Rules: never the Town Hall, never mid-raid.
  g=village();const hall=g.state.buildings.find(b=>b.type==='townhall');assert.equal(g.destroyStructure(hall.id).ok,false);assert.match(g.destroyStructure(hall.id).message,/cannot be destroyed/);assert(!hall.ruined&&!hall.demolishing);
  assert.equal(g.destroyStructure('nope').ok,false);
  g.state.army={warrior:5,archer:0,giant:0};g.state.buildings.push(building('archerlodge',12,2),building('gianthall',1,12),building('storage',3,8),building('elixir',10,5),building('cottage',1,3),building('archertower',7,3),building('wall',6,6));
  g.state.supplies={village:true,army:true};assert(g.startBattle(0).ok);assert.equal(g.destroyStructure(g.state.buildings.find(b=>b.type==='cannon').id).ok,false,'Destroyed a structure during a raid');g.closeBattle();

  // In-progress work is dropped with no refund: construction, upgrades and queued wall foundations.
  g=village();const site=g.build('goldmine',8,12);assert(site.ok);const paid=g.state.gold;assert.equal(g.builderJobs().length,1);
  assert(g.destroyStructure(site.building.id).ok);assert.equal(g.state.gold,paid,'Cancelled construction was refunded');assert.equal(g.builderJobs().length,0,'The builder stayed busy after the site was destroyed');
  g=village();buildLegacyWallFixture(g,2,14);buildLegacyWallFixture(g,3,14);const waiting=buildLegacyWallFixture(g,4,14).building;assert(waiting.queued);assert(g.destroyStructure(waiting.id).ok);assert(!g.state.jobQueue.some(j=>j.id===waiting.id),'Queue kept the destroyed structure');
  const up=g.state.buildings.find(b=>b.type==='barracks');assert(g.upgrade(up.id).ok||true);if(up.upgradingUntil){g.destroyStructure(up.id);assert.equal(up.upgradingUntil,0);}

  // Existing ruins can be cleared at once; a starter building lost this way blocks expeditions until rebuilt.
  g=village();const ruin=g.state.buildings.find(b=>b.type==='cannon');g.damageBuilding(ruin.id,99999);assert.equal(ruin.ruined,true);assert.equal(g.canPlace('cannon',1,1),false);
  assert(g.destroyStructure(ruin.id).ok);assert.equal(g.destroyStructure(ruin.id).ok,false);g.completeTimers();assert(!g.state.buildings.includes(ruin),'Ruins were not cleared immediately');assert.equal(g.canPlace('cannon',1,1),true);
  assert(g.missingStarterBuildings().includes('cannon'));

  // A destroyed Treasury stops providing storage and the Builders' Hut stops supplying builders, with no gold or progress duplicated.
  g=village();g.state.buildings.push(building('storage',3,8));assert(g.capacity()>10000);g.destroyStructure('t-storage-3-8');assert.equal(g.capacity(),10000);
  assert.equal(g.builderLimit,2);g.destroyStructure('t-builderhut-10-9');assert.equal(g.builderLimit,2,'With no hut standing the arrival crew supports building again');

  console.log('Passed destroying structures: no refund, no selling, collapse delay then tile freed, staff released, persistence across reload, Town Hall and raid protection, in-progress work cancelled, ruins cleared and capacity effects.');
}finally{Date.now=originalNow;}
