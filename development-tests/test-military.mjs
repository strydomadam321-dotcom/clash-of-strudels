import assert from 'node:assert/strict';
import {Game,BUILDINGS,TROOPS,TUTORIAL,SAVE_KEY} from '../js/game.js';

const saves=new Map();
globalThis.localStorage={getItem:key=>saves.get(key)??null,setItem:(key,value)=>saves.set(key,value)};
const originalNow=Date.now,originalRandom=Math.random;let now=1800000000000;Date.now=()=>now;
try{
  const building=(type,x,y,level=1,extra={})=>({id:`t-${type}`,type,x,y,level,stored:0,constructingUntil:0,upgradingUntil:0,...extra});
  const fresh=(types)=>{saves.clear();const g=new Game();g.state.guide='rowan';g.state.tutorial=TUTORIAL.length;g.state.elixir=3000;g.state.gold=500;
    g.state.buildings.push(building('townhall',6,6),...types.map((t,i)=>building(t,i*3,0)));return g;};

  // Role homes: each role needs its own completed AND staffed home, and has its own capacity.
  let g=fresh(['builderhut','barracks']);
  assert.equal(g.train('archer').ok,false);assert.match(g.train('archer').message,/Archer Lodge/);
  assert.equal(g.train('warrior').ok,false);assert.match(g.train('warrior').message,/Assign a citizen/);
  assert(g.assignWorker('t-barracks').ok);assert(g.train('warrior',12).ok);
  assert.equal(g.train('warrior').ok,false);assert.match(g.train('warrior').message,/full/);
  assert.equal(g.roleCapacity('warrior'),12);assert.equal(g.roleCapacity('archer'),0);assert.equal(g.armyCapacity(),12);
  assert.equal(g.train('giant').ok,false);
  g.state.buildings.push(building('gianthall',9,0));assert(g.assignWorker('t-gianthall').ok);
  assert(g.train('giant',2).ok);assert.equal(g.train('giant').ok,false,'Giant Lodge held more than 6 spaces');
  assert.equal(g.roleHomeStatus('giant').used,6);
  g.state.buildings.find(b=>b.type==='gianthall').constructingUntil=now+5000;
  assert.match(g.train('giant').message,/under construction/);

  // Expedition planning: exact counts, availability, capacity, warnings.
  g=fresh(['builderhut','barracks','archerlodge','gianthall']);g.state.army={warrior:10,archer:6,giant:2};
  let p=g.planExpedition({warrior:4,archer:2,giant:1});
  assert(p.ok);assert.deepEqual(p.taking,{warrior:4,archer:2,giant:1});assert.deepEqual(p.staying,{warrior:6,archer:4,giant:1});assert.equal(p.takingSpace,9);
  assert.equal(g.planExpedition({warrior:11}).ok,false,'More warriors than ready');
  assert.equal(g.planExpedition({}).ok,false,'Empty expedition');
  assert.equal(g.planExpedition({warrior:-1,archer:1}).ok,false);
  assert.equal(g.planExpedition({warrior:1.5}).ok,true,'fractions floor');
  assert.equal(g.expeditionCapacity(),30);g.state.army={warrior:40,archer:0,giant:0};
  assert.equal(g.planExpedition({warrior:31}).ok,false,'Exceeded expedition capacity');assert(g.planExpedition({warrior:30}).ok);
  g.state.army={warrior:3,archer:0,giant:0};p=g.planExpedition({warrior:3});assert.match(p.warnings.join(' '),/undefended/);
  g.state.army={warrior:10,archer:0,giant:0};p=g.planExpedition({warrior:9});assert.match(p.warnings.join(' '),/Very few/);
  g.state.army={warrior:30,archer:0,giant:0};p=g.planExpedition({warrior:1});assert.equal(p.defense.space,20);assert.equal(p.defense.overflow,9);assert.match(p.warnings.join(' '),/off duty/);

  // Starting a raid takes exactly the chosen troops; the rest stay home and defend.
  g=fresh(['builderhut','barracks','archerlodge','gianthall','cannon','archertower','goldmine','elixir','storage','wall','cottage']);
  g.state.army={warrior:8,archer:4,giant:1};
  assert.equal(g.startBattle(0,{warrior:99}).ok,false);assert.equal(g.battle,null);
  assert(g.startBattle(0,{warrior:5,giant:1}).ok);
  assert.deepEqual(g.battle.available,{warrior:5,archer:0,giant:1});assert.deepEqual(g.battle.homeStaying,{warrior:3,archer:4,giant:0});
  assert.deepEqual(g.homeDefense().staying,{warrior:3,archer:4,giant:0});assert.deepEqual(g.homeDefense().away,{warrior:5,archer:0,giant:1});
  assert(g.beginDeployment().ok);assert.equal(g.deploy('archer',.15,.25).ok,false,'Deployed a troop that stayed home');
  assert(g.deploy('warrior',.15,.25).ok);assert.equal(g.state.army.warrior,7);
  assert.deepEqual(g.homeDefense().staying,{warrior:3,archer:4,giant:0},'Deployed troops must not change home defenders');
  // Casualties are permanent: the dead warrior is not restored when the raid ends.
  g.battle.units[0].hp=0;g.battle.units[0].dead=true;g.endBattle();g.closeBattle();
  assert.equal(g.state.army.warrior,7,'Deployed warrior died but returned');assert.equal(g.state.army.archer,4);
  assert.deepEqual(g.homeDefense().away,{warrior:0,archer:0,giant:0},'Troops still away after the raid');

  // Default selection (legacy callers) takes everything that fits.
  g.state.army={warrior:8,archer:4,giant:1};assert(g.startBattle(0).ok);assert.deepEqual(g.battle.available,{warrior:8,archer:4,giant:1});

  // Migration: a first-slice save keeps everything, gains settlers, and the tutorial re-checks the new lodges.
  saves.clear();const old=new Game().fresh();
  Object.assign(old,{settlementVersion:1,tutorialVersion:4,guide:'tom',villageNamed:true,tutorial:26,gold:777,elixir:321,army:{warrior:8,archer:4,giant:1}});
  old.citizens=Array.from({length:8},(_,i)=>({id:`founder-${i}`,name:`C${i}`,job:null}));
  old.buildings=['townhall','cottage','builderhut','goldmine','elixir','storage','barracks','cannon','archertower','wall'].map((t,i)=>building(t,i*2,0));
  saves.set(SAVE_KEY,JSON.stringify(old));
  g=new Game();assert.equal(g.state.settlementVersion,3);assert.equal(g.state.gold,777);assert.equal(g.state.elixir,321);assert.deepEqual(g.state.army,{warrior:8,archer:4,giant:1});
  assert.equal(g.state.buildings.length,10);assert.equal(g.state.citizens.length,10);
  assert.equal(TUTORIAL[g.state.tutorial].type,'archerlodge');assert.equal(g.settlementReady(),false);
  assert.equal(g.train('archer').ok,false,'Legacy village trained archers without an Archer Lodge');assert.equal(g.state.army.archer,4,'Existing archers must survive migration');
  // Finished legacy tutorial stays finished.
  old.tutorial=28;saves.set(SAVE_KEY,JSON.stringify(old));g=new Game();assert.equal(g.state.tutorial,TUTORIAL.length);
  console.log('Passed role-specific homes and capacity, expedition planning/validation/warnings, exact troop departure, home defense, permanent casualties and first-slice migration.');
}finally{Date.now=originalNow;Math.random=originalRandom;}
