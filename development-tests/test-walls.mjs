import assert from 'node:assert/strict';
import {Game,BUILDINGS,WALL_TIERS,GATE_COST,TOWN_HALL_FLOOR,TUTORIAL,SAVE_KEY} from '../js/game.js';

// Compatibility fixture for saves created before the single-perimeter design.
// Temporarily emulate the historical segment-build allowance only inside this helper.
function buildLegacyWallFixture(g,x,y){const max=BUILDINGS.wall.max;try{BUILDINGS.wall.max=150;return g.build('wall',x,y);}finally{BUILDINGS.wall.max=max;}}

const saves=new Map();
globalThis.localStorage={getItem:key=>saves.get(key)??null,setItem:(key,value)=>saves.set(key,value)};
const originalNow=Date.now;let now=1800000000000;Date.now=()=>now;
try{
  const building=(type,x,y,level=1,extra={})=>({id:`t-${type}-${x}-${y}`,type,x,y,level,stored:0,constructingUntil:0,upgradingUntil:0,...extra});
  const village=()=>{saves.clear();const g=new Game();g.state.guide='rowan';g.state.tutorial=TUTORIAL.length;g.state.gold=20000;
    g.state.buildings.push(building('townhall',7,6),building('builderhut',10,9),building('goldmine',4,5),building('storage',3,8),building('barracks',5,10));
    g.state.citizens.slice(0,2).forEach(c=>c.job='t-builderhut-10-9');g.state.citizens[2].job='t-goldmine-4-5';g.state.citizens[3].job='t-storage-3-8';g.state.citizens[4].job='t-barracks-5-10';return g;};

  assert.equal(BUILDINGS.wall.max,1);const limited=village();assert(limited.build('wall',12,1).ok);assert.equal(limited.build('wall',13,1).ok,false,'Second Wall must be rejected');

  // Every new wall segment starts as timber with its own identity and full health.
  let g=village();assert.equal(BUILDINGS.wall.name,'Wall');
  const placed=[0,1,2].map(i=>{const r=buildLegacyWallFixture(g,12+i,1);assert(r.ok,r.message);now+=4100;g.completeTimers();return r.building;});
  assert(placed.every(w=>w.level===1&&g.wallTier(w).name==='Timber Wall'&&g.health(w)===300&&g.maxHealth(w)===300));
  assert.equal(new Set(placed.map(w=>w.id)).size,3);

  // Upgrading one segment never touches its neighbours; cost and time are per segment.
  const goldBefore=g.state.gold,u=g.upgrade(placed[1].id);assert(u.ok,u.message);assert.equal(g.state.gold,goldBefore-WALL_TIERS[1].upgrade);
  assert.equal(placed[0].level,1);assert.equal(placed[2].level,1);assert.equal(placed[1].upgradingUntil,now+WALL_TIERS[1].time*1000);
  now+=WALL_TIERS[1].time*1000+50;g.completeTimers();assert.equal(placed[1].level,2);assert.equal(g.maxHealth(placed[1]),700);assert.equal(placed[0].level,1);
  for(let l=2;l<WALL_TIERS.length;l++){assert(g.upgrade(placed[1].id).ok);now+=WALL_TIERS[l].time*1000+50;g.completeTimers();}
  assert.equal(placed[1].level,5);assert.equal(g.wallTier(placed[1]).name,'Archer Fence');assert.equal(g.upgrade(placed[1].id).ok,false,'Walls cap at the archer fence tier');

  // Damage persists; repairs cost gold, scale with missing health and never touch the Town Hall floor rules.
  const wall=placed[0];assert(g.damageBuilding(wall.id,100).ok);assert.equal(g.health(wall),200);
  assert.equal(g.repairCost(wall),Math.ceil(100/300*50*.6));const gold=g.state.gold;assert(g.repair(wall.id).ok);assert.equal(g.state.gold,gold-Math.ceil(100/300*50*.6));assert.equal(g.health(wall),300);
  assert.equal(g.repair(wall.id).ok,false,'Repaired a healthy wall');
  g.save();g=new Game();const reloaded=g.state.buildings.find(b=>b.id===placed[2].id);g.damageBuilding(reloaded.id,50);g.save();g=new Game();assert.equal(g.health(g.state.buildings.find(b=>b.id===placed[2].id)),250,'Damage did not persist');

  // Gates: cost gold, reduce health, can be removed, only walls.
  const gate=g.state.buildings.find(b=>b.id===placed[2].id);g.repair(gate.id);
  const gg=g.state.gold;assert(g.setGate(gate.id,true).ok);assert.equal(g.state.gold,gg-GATE_COST);assert.equal(gate.gate,true);assert.equal(g.maxHealth(gate),240);
  assert.equal(g.setGate(gate.id,true).ok,false);assert(g.setGate(gate.id,false).ok);assert.equal(gate.gate,undefined);assert.equal(g.setGate('t-goldmine-4-5',true).ok,false);

  // Ruins: destroyed buildings stop working, release staff, keep level and can be rebuilt for gold and a builder.
  const mine=g.state.buildings.find(b=>b.type==='goldmine');mine.level=3;mine.stored=50;
  const r=g.damageBuilding(mine.id,99999);assert.equal(r.destroyed,true);assert.equal(mine.ruined,true);assert.equal(g.health(mine),0);
  assert.equal(g.staffCount(mine.id),0,'Dead workplace kept its staff');assert.equal(g.buildingOperational(mine),false);
  assert.equal(g.assignWorker(mine.id).ok,false);assert.equal(g.upgrade(mine.id).ok,false);assert.equal(g.repair(mine.id).ok,false);
  const stock=mine.stored;now+=60000;g.produce(60);assert.equal(mine.stored,stock,'Ruined mine kept producing');
  assert(g.missingStarterBuildings().includes('goldmine'),'Ruin counted as a finished building');
  const builtBefore=g.state.stats.built,rb=g.rebuildCost(mine);assert.equal(rb,Math.ceil(g.investedValue(mine)*.5));const gold2=g.state.gold;
  assert(g.rebuild(mine.id).ok);assert.equal(g.state.gold,gold2-rb);assert.equal(mine.level,3,'Rebuilding lost its level');assert.equal(g.buildingOperational(mine),false,'Operational while rebuilding');
  now+=BUILDINGS.goldmine.time*1000+100;g.completeTimers();assert.equal(mine.ruined,false);assert.equal(g.health(mine),g.maxHealth(mine));assert.equal(g.state.stats.built,builtBefore,'Rebuild counted as a new building');
  assert.equal(g.rebuild(mine.id).ok,false);
  // Rebuilding needs a free builder.
  const store=g.state.buildings.find(b=>b.type==='storage');g.damageBuilding(store.id,99999);g.state.buildings.push(building('cannon',1,13,1,{constructingUntil:now+99999}));
  g.state.citizens.forEach(c=>{if(c.job==='t-builderhut-10-9')c.job=null;});g.assignWorker('t-builderhut-10-9');
  assert.equal(g.rebuild(store.id).ok,false,'Rebuilt without a free builder');
  // Destroyed treasury no longer provides capacity.
  assert.equal(g.capacity(),10000,'Ruined treasury still counted');

  // Town Hall clamps at the floor, never becomes a ruin, and signals the objective exactly once.
  const hall=g.state.buildings.find(b=>b.type==='townhall');g.state.buildings.push(building('cottage',0,0));
  const first=g.damageBuilding(hall.id,99999);assert.equal(first.objective,true);assert.equal(g.health(hall),TOWN_HALL_FLOOR);assert.equal(hall.ruined,undefined);
  const second=g.damageBuilding(hall.id,500);assert.equal(second.objective,false);assert.equal(g.health(hall),TOWN_HALL_FLOOR);
  assert(g.repairCost(hall)>0);assert(g.repair(hall.id).ok);assert.equal(g.health(hall),g.maxHealth(hall));

  // Destroying a building cancels any upgrade on it and never pays out.
  const hut=g.state.buildings.find(b=>b.type==='barracks');g.state.gold=9999;const up=g.upgrade(hut.id);
  if(up.ok){g.damageBuilding(hut.id,99999);assert.equal(hut.upgradingUntil,0);}

  // Migration: first-slice saves keep their walls and gain the new schema; no free health fields appear.
  saves.clear();const old=new Game().fresh();Object.assign(old,{settlementVersion:2,tutorialVersion:5,guide:'tom',villageNamed:true,tutorial:TUTORIAL.length});
  old.buildings=[building('townhall',7,6),building('wall',2,2,1),building('wall',3,2,7)];saves.set(SAVE_KEY,JSON.stringify(old));
  g=new Game();assert.equal(g.state.settlementVersion,3);assert.deepEqual(g.state.buildings.filter(b=>b.type==='wall').map(b=>b.level),[1,5]);
  assert(g.state.buildings.every(b=>b.hp===undefined&&!b.ruined));assert.equal(g.health(g.state.buildings[1]),300);

  console.log('Passed wall segments, per-segment tiers/upgrades, persistent damage, gold repair, gates, ruins and rebuilds, Town Hall floor and migration.');
}finally{Date.now=originalNow;}
