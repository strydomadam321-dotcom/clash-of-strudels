import assert from 'node:assert/strict';import fs from 'node:fs';import vm from 'node:vm';import {Game,BUILDINGS,TUTORIAL} from '../js/game.js';
const storage=new Map();globalThis.localStorage={getItem:k=>storage.get(k)||null,setItem:(k,v)=>storage.set(k,v)};const realNow=Date.now;let now=realNow();Date.now=()=>now;
try{
 const game=new Game();game.state.guide='rowan';game.state.villageNamed=true;game.state.tutorial=TUTORIAL.length;game.state.gold=1e7;game.state.gems=1e5;
 const hall={id:'hall',type:'townhall',x:5,y:5,level:1},cottage={id:'home',type:'cottage',x:1,y:1,level:1};game.state.buildings=[hall,cottage];game.state.citizens[0].job='preserved-job';const initial=game.state.citizens.length,jobId=game.state.citizens[0].id;assert.equal(game.populationSummary().housing,14);
 assert.equal(game.maxLevel(cottage),1);const spent=game.state.gold;assert(!game.upgrade('home').ok);assert.equal(game.state.gold,spent);assert.equal(game.populationSummary().housing,14);assert(!game.rushUpgrade('home').ok);
 // The new fixed-home policy cancels and refunds a legacy pending paid upgrade once.
 cottage.upgradingUntil=now+10000;game.state.gold-=320;game.completeTimers();assert.equal(cottage.level,1);assert.equal(game.state.gold,spent);assert.equal(cottage.upgradingUntil,0);game.completeTimers();assert.equal(game.state.gold,spent);
 for(let level=2;level<=5;level++){
  const before=game.state.citizens.length,beds=game.populationSummary().housing;assert(game.upgrade('hall').ok);assert.equal(game.state.citizens.length,before,'Citizens arrived before completion');
  if(level%2===0){now=hall.upgradingUntil;game.completeTimers();}else assert(game.rushUpgrade('hall').ok);
  assert.equal(hall.level,level);assert.equal(game.state.citizens.length,before+2);assert.equal(game.populationSummary().housing,beds+2);assert.equal(game.state.citizens.find(c=>c.id===jobId).job,'preserved-job');assert(game.state.citizens.slice(-2).every(c=>c.job===null));assert.equal(new Set(game.state.citizens.map(c=>c.id)).size,game.state.citizens.length);
  game.completeTimers();assert(!game.rushUpgrade('hall').ok);assert.equal(game.state.citizens.length,before+2);game.save();const loaded=new Game();assert.equal(loaded.state.citizens.length,before+2);loaded.completeTimers();assert.equal(loaded.state.citizens.length,before+2);
 }
 assert.equal(game.state.citizens.length,initial+8);assert(!game.upgrade('hall').ok);game.save();let loaded=new Game();assert.equal(loaded.state.citizens.length,initial+8);
 // Legacy completed halls keep their citizens/jobs and do not replay rewards.
 delete hall.populationLevel;game.save();loaded=new Game();assert.equal(loaded.state.citizens.length,initial+8);assert.equal(loaded.state.buildings.find(b=>b.id==='hall').populationLevel,5);
 // Pending completion across reload awards only the new level, exactly once.
 hall.level=4;hall.populationLevel=4;hall.upgradingUntil=now+1000;game.save();now+=1001;loaded=new Game();assert.equal(loaded.state.buildings.find(b=>b.id==='hall').level,5);assert.equal(loaded.state.citizens.length,initial+10);loaded=new Game();assert.equal(loaded.state.citizens.length,initial+10);
 console.log('Passed fixed Cottage cap, pending paid upgrade cancellation, four normal/rushed Town Hall expansions, real unique citizens, housing/jobs, max-level guards, reload idempotency and offline completion.');
}finally{Date.now=realNow;}
