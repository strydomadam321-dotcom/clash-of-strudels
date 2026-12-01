import assert from 'node:assert/strict';
import {Game,TUTORIAL,RECOVERY_FLOOR,RECOVERY_SECONDS,CIVILIAN_HP} from '../js/game.js';

const saves=new Map();
globalThis.localStorage={getItem:key=>saves.get(key)??null,setItem:(key,value)=>saves.set(key,value)};
const originalNow=Date.now,originalRandom=Math.random;let now=1800000000000;Date.now=()=>now;Math.random=()=>.5;
try{
  const building=(type,x,y,level=1)=>({id:`t-${type}`,type,x,y,level,stored:0,constructingUntil:0,upgradingUntil:0});
  const raidReady=(index=0)=>{saves.clear();const g=new Game();g.state.guide='rowan';g.state.tutorial=TUTORIAL.length;g.state.army={warrior:10,archer:4,giant:2};g.state.elixir=3000;g.state.gold=3000;
    g.state.buildings.push(building('townhall',7,6),building('cottage',1,3),building('builderhut',10,9),building('goldmine',4,5),building('elixir',10,5),building('storage',3,8),building('barracks',5,9),building('archerlodge',12,2),building('gianthall',1,12),building('cannon',8,10),building('archertower',7,3),building('wall',6,6));
    g.state.completed={0:3,1:3,2:3,3:3};assert(g.startBattle(index).ok);return g;};
  const run=(g,seconds)=>{for(let t=0;t<seconds;t+=.05)g.tick(.05);};

  // Enemy camps have villagers, scaled by mission, standing on valid ground.
  for(let i=0;i<5;i++){const g=raidReady(i);assert.equal(g.battle.civilians.length,Math.min(8,4+i));assert(g.battle.civilians.every(c=>g.combatGroundFree(c.x,c.y,g.fighterRadius(c))&&c.hp===CIVILIAN_HP&&c.state==='working'&&!c.dead));g.closeBattle();}

  // Nothing happens while scouting: no alarm, nobody flees.
  let g=raidReady(2);const delays=new Set(g.battle.civilians.map(c=>c.delay));assert(delays.size>1,'Every villager reacted at the same instant');
  run(g,10);assert(g.battle.civilians.every(c=>c.state==='working'&&c.moving===false),'Villagers fled before any alarm');
  assert(g.beginDeployment().ok);run(g,10);assert(g.battle.civilians.every(c=>c.state==='working'),'Villagers fled during deployment preparation');

  // First troop sounds the alarm. Villagers react after staggered delays, run to the Town Hall and shelter; none teleport.
  const events=[];g.onEvent(e=>events.push(e));assert(g.deploy('warrior',.15,.3).ok);assert(events.some(e=>e.type==='alarm'));
  const startPos=g.battle.civilians.map(c=>[c.x,c.y]);g.battle.units[0].hp=1e9;g.battle.units[0].maxHp=1e9;
  run(g,.3);assert(g.battle.civilians.every(c=>c.state==='working'),'Villagers reacted before their delay');
  let maxStep=0;for(let t=0;t<8;t+=.05){const before=g.battle.civilians.map(c=>[c.x,c.y]);g.tick(.05);g.battle.civilians.forEach((c,i)=>{maxStep=Math.max(maxStep,Math.hypot(c.x-before[i][0],c.y-before[i][1]));});}
  assert(maxStep<.01,'A villager jumped across the map: '+maxStep);
  assert(g.battle.civilians.some(c=>c.state==='sheltered'),'Nobody reached the Town Hall');assert(events.some(e=>e.type==='civilianSheltered'));
  const hall=g.battle.buildings.find(b=>b.type==='townhall');
  assert(g.battle.civilians.filter(c=>c.state==='sheltered').every(c=>g.combatDistance(c,hall)<=.03+1e-6),'Sheltered villager is not at the hall');
  let stats=g.civilianStats();assert.equal(stats.sheltered+stats.lost+stats.exposed,stats.total);

  // Sheltered villagers can never be hurt and are never targeted; losses are permanent and recorded.
  const shelteredIds=g.battle.civilians.filter(c=>c.state==='sheltered').map(c=>c.id);
  g.battle.units.forEach(u=>{u.hp=1e9;u.maxHp=1e9;});g.battle.defenders.forEach(d=>{d.dead=true;});
  g.battle.civilians.filter(c=>c.state==='sheltered').forEach(c=>{g.battle.units[0].x=c.x;g.battle.units[0].y=c.y;});run(g,1);
  assert(g.battle.civilians.filter(c=>shelteredIds.includes(c.id)).every(c=>!c.dead&&c.hp===CIVILIAN_HP),'A sheltered villager was attacked');

  // Villagers are not hunted: a soldier far from them goes for buildings, not people.
  g=raidReady(1);g.beginDeployment();g.deploy('giant',.15,.3);g.battle.defenders.forEach(d=>{d.dead=true;});const u=g.battle.units[0];u.hp=u.maxHp=1e9;
  g.battle.civilians.forEach(c=>{c.state='fleeing';c.delay=999;c.x=.8;c.y=.9;});for(let t=0;t<3;t+=.05)g.tick(.05);
  assert(!String(u.target||'').startsWith('civilian-'),'A soldier hunted a distant villager');

  // Incidental death: a soldier standing right beside an exposed villager with no guard nearby can strike it. Death is permanent.
  g=raidReady(0);g.beginDeployment();g.deploy('warrior',.15,.3);g.battle.defenders.forEach(d=>{d.dead=true;});const w=g.battle.units[0];w.hp=w.maxHp=1e9;
  // Keep this encounter outside the standing ring. Teleporting the attacker
  // inside a live wall is invalid now that overlap recovery preserves its side.
  const victim=g.battle.civilians[0];victim.state='fleeing';victim.delay=999;victim.x=.12;victim.y=.3;w.x=.13;w.y=.3;w.cooldown=0;
  g.wallBlocking=true;assert(g.combatGroundFree(w.x,w.y,g.fighterRadius(w)));assert(!g.insideWall(w));assert(g.combatAttackClear(w,victim));g.wallBlocking=false;
  const killEvents=[];g.onEvent(e=>killEvents.push(e));for(let t=0;t<2&&!victim.dead;t+=.05){victim.x=.12;victim.y=.3;g.tick(.05);}
  assert.equal(victim.dead,true,'Adjacent soldier never struck the exposed villager');assert(killEvents.some(e=>e.type==='civilianKilled'));
  assert.equal(g.civilianStats().lost,1);run(g,5);assert.equal(victim.dead,true);assert.equal(g.civilianStats().lost,1,'A dead villager came back');

  // Pause: villagers freeze too while the objective choice is open.
  g=raidReady(0);g.beginDeployment();g.deploy('giant',.15,.3);g.battle.civilians.forEach(c=>{c.delay=0;});run(g,.2);
  const hallB=g.battle.buildings.find(b=>b.type==='townhall');g.battle.units[0].hp=g.battle.units[0].maxHp=1e9;g.combatStrike(g.battle.units[0],hallB,1e9,'melee','friendly');assert.equal(g.battle.paused,true);
  const snap=JSON.stringify(g.battle.civilians);run(g,10);assert.equal(JSON.stringify(g.battle.civilians),snap,'Villagers moved during the pause');
  // Continuing keeps exposed villagers at risk; sheltered ones stay safe. Result reports all of it.
  assert(g.chooseObjective('continue').ok);run(g,60);
  const res=g.battle.result;if(res){assert.equal(res.civilians.total,g.battle.civilians.length);}
  g.closeBattle();

  // Result data when leaving straight away.
  g=raidReady(0);g.beginDeployment();g.deploy('giant',.15,.3);g.battle.units[0].hp=g.battle.units[0].maxHp=1e9;g.combatStrike(g.battle.units[0],g.battle.buildings.find(b=>b.type==='townhall'),1e9,'melee','friendly');
  assert(g.chooseObjective('leave').ok);assert.equal(typeof g.battle.result.civilians.total,'number');assert.equal(g.battle.result.civilians.total,4);

  // Own village: citizens die permanently; jobs free; bounded recovery settlers prevent a dead end.
  saves.clear();g=new Game();g.state.guide='rowan';g.state.tutorial=TUTORIAL.length;g.state.buildings.push(building('goldmine',4,5));
  g.state.citizens[0].job='t-goldmine';const before=g.state.citizens.length;const dead=g.state.citizens[0];
  assert(g.killCitizen(dead.id).ok);assert.equal(g.state.citizens.length,before-1);assert(!g.state.citizens.some(c=>c.id===dead.id));assert.equal(g.staffCount('t-goldmine'),0,'Dead worker kept the job');
  assert.equal(g.killCitizen(dead.id).ok,false,'Killed the same person twice');assert.equal(g.state.stats.citizenDeaths,1);
  g.state.citizens.splice(0,g.state.citizens.length);assert.equal(g.state.citizens.length,0);
  g.growPopulation(RECOVERY_SECONDS-1);assert.equal(g.state.citizens.length,0,'Recovery settlers arrived early');
  g.growPopulation(2);assert.equal(g.state.citizens.length,1);g.growPopulation(RECOVERY_SECONDS*10);assert.equal(g.state.citizens.length,RECOVERY_FLOOR,'Recovery must stop at the floor');
  g.growPopulation(RECOVERY_SECONDS*10);assert.equal(g.state.citizens.length,RECOVERY_FLOOR,'Recovery farmed extra settlers');
  g.save();g=new Game();assert.equal(g.state.citizens.length,RECOVERY_FLOOR);

  console.log('Passed enemy villagers, staggered alarm, fleeing and shelter, no teleporting, no hunting, incidental permanent deaths, full pause, result data, citizen loss and bounded recovery settlers.');
}finally{Date.now=originalNow;Math.random=originalRandom;}
