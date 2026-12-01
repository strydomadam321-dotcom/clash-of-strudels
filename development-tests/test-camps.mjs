import assert from 'node:assert/strict';
import {Game,TUTORIAL,CAMPAIGN,LOOT_REFILL_SECONDS,LOOT_SHARE,SAVE_KEY} from '../js/game.js';

const saves=new Map();
globalThis.localStorage={getItem:key=>saves.get(key)??null,setItem:(key,value)=>saves.set(key,value)};
const originalNow=Date.now,originalRandom=Math.random;let now=1800000000000;Date.now=()=>now;Math.random=()=>.5;
try{
  const building=(type,x,y)=>({id:`t-${type}`,type,x,y,level:1,stored:0,constructingUntil:0,upgradingUntil:0});
  const village=()=>{saves.clear();const g=new Game();g.state.guide='rowan';g.state.tutorial=TUTORIAL.length;g.state.army={warrior:10,archer:4,giant:2};g.state.gold=100;g.state.elixir=100;
    g.state.buildings.push(building('townhall',7,6),building('cottage',1,3),building('builderhut',10,9),building('goldmine',4,5),building('elixir',10,5),building('storage',3,8),building('barracks',5,9),building('archerlodge',12,2),building('gianthall',1,12),building('cannon',8,10),building('archertower',7,3),building('wall',6,6));return g;};
  const breakHall=g=>{const u=g.battle.units[0];u.hp=u.maxHp=1e9;g.combatStrike(u,g.battle.buildings.find(b=>b.type==='townhall'),1e9,'melee','friendly');};
  const raid=(g,index=0)=>{g.state.army={warrior:10,archer:4,giant:2};assert(g.startBattle(index).ok);g.beginDeployment();g.deploy('giant',.15,.3);return g;};

  // A fresh camp is standing with full stores.
  let g=village();assert.deepEqual(g.campState(0),{broken:false,loot:1,refillIn:0});assert.equal(g.resetCamp(0).ok,false,'Rebuilt a standing camp');

  // Taking the spoils breaks the camp, drains it, and blocks an accidental instant replay.
  raid(g);breakHall(g);const full=g.objectiveSpoils().leave;assert.equal(full.gold,Math.round(CAMPAIGN[0].gold*LOOT_SHARE));
  assert(g.chooseObjective('leave').ok);assert.equal(g.battle.result.lootFraction,1);g.closeBattle();
  let c=g.campState(0);assert.equal(c.broken,true);assert.equal(c.loot,0);assert.equal(c.refillIn,LOOT_REFILL_SECONDS);
  const blocked=g.startBattle(0);assert.equal(blocked.ok,false);assert.match(blocked.message,/ruins/);assert.equal(g.battle,null,'A raid started on a broken camp');

  // Rebuilding is on purpose; stores keep regrowing meanwhile, so an immediate replay pays almost nothing.
  assert.equal(g.resetCamp(1).ok,false,'Rebuilt a camp that was never broken');assert(g.resetCamp(0).ok);assert.equal(g.campState(0).broken,false);assert.equal(g.resetCamp(0).ok,false);
  raid(g);breakHall(g);assert.equal(g.battle.lootFraction,0);assert.equal(g.objectiveSpoils().leave.gold,0);assert.equal(g.objectiveSpoils().perStructure.gold,0);
  const wallet=g.state.gold;assert(g.chooseObjective('leave').ok);assert.equal(g.state.gold,wallet,'An undrained replay paid loot from nothing');g.closeBattle();
  assert(g.resetCamp(0).ok);

  // Linear regrowth over LOOT_REFILL_SECONDS; payouts scale with it.
  now+=LOOT_REFILL_SECONDS*500;c=g.campState(0);assert(Math.abs(c.loot-.5)<1e-9);assert.equal(c.refillIn,Math.ceil(LOOT_REFILL_SECONDS/2));
  raid(g);breakHall(g);assert(Math.abs(g.battle.lootFraction-.5)<1e-9);assert.equal(g.objectiveSpoils().leave.gold,Math.round(CAMPAIGN[0].gold*.5*LOOT_SHARE));
  const before=g.state.gold;assert(g.chooseObjective('leave').ok);assert.equal(g.state.gold-before,Math.round(CAMPAIGN[0].gold*.5*LOOT_SHARE));g.closeBattle();
  assert.equal(g.campState(0).loot,0,'Cashing out must drain the camp again');
  g.resetCamp(0);now+=LOOT_REFILL_SECONDS*1000*3;assert.equal(g.campState(0).loot,1,'Regrowth must cap at full');

  // Continuing also breaks and drains the camp (its stores burn); structure rewards scale with stores too.
  raid(g);breakHall(g);assert(g.chooseObjective('continue').ok);for(let i=0;i<4000&&g.battle.status==='active';i++){g.battle.units.forEach(u=>{u.hp=u.maxHp=1e9;});g.tick(.05);}
  g.closeBattle();assert.equal(g.campState(0).broken,true);assert.equal(g.campState(0).loot,0);g.resetCamp(0);

  // A loss leaves the camp standing and its stores untouched.
  now+=LOOT_REFILL_SECONDS*1000;raid(g);g.battle.units[0].dead=true;g.battle.available={warrior:0,archer:0,giant:0};g.endBattle();assert.equal(g.battle.result.win,false);g.closeBattle();
  assert.deepEqual(g.campState(0),{broken:false,loot:1,refillIn:0});

  // Camps are independent and survive a reload; saves without camp data still load.
  g.state.completed={0:3};raid(g,1);breakHall(g);g.chooseObjective('leave');g.closeBattle();assert.equal(g.campState(1).broken,true);assert.equal(g.campState(0).broken,false);
  g.save();g=new Game();assert.equal(g.campState(1).broken,true);assert.equal(g.campState(1).loot,0);assert.equal(g.campState(0).broken,false);
  const old=JSON.parse(saves.get(SAVE_KEY));delete old.camps;saves.set(SAVE_KEY,JSON.stringify(old));g=new Game();assert.deepEqual(g.campState(2),{broken:false,loot:1,refillIn:0});

  console.log('Passed camp ruins, rebuild on purpose, no accidental instant replay, linear store regrowth, scaled payouts, drain on cash-out/continue, losses leave camps standing, independence and persistence.');
}finally{Date.now=originalNow;Math.random=originalRandom;}
