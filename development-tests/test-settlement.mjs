import assert from 'node:assert/strict';
import {Game,BUILDINGS,TUTORIAL,SAVE_KEY} from '../js/game.js';

const saves=new Map();
globalThis.localStorage={getItem:key=>saves.get(key)??null,setItem:(key,value)=>saves.set(key,value)};
const originalNow=Date.now;let now=1800000000000;Date.now=()=>now;
try{
  let game=new Game();
  assert.equal(game.state.buildings.length,0);assert.equal(game.populationSummary().total,10);
  assert.equal(game.populationSummary().housing,10);assert.equal(game.builderLimit,2,'Arrival crew must bootstrap the empty village');
  assert.equal(game.bankDeposit(1).ok,false,'Unfinished Town Hall opened Bank');
  const building=(type,x,y,level=1)=>({id:`test-${type}`,type,x,y,level,stored:0,constructingUntil:0,upgradingUntil:0});
  game.state.buildings.push(building('townhall',5,5),building('cottage',0,0),building('builderhut',3,0),building('goldmine',6,0),building('elixir',9,0),building('storage',12,0),building('barracks',0,3));
  assert.equal(game.builderLimit,0,'Completed empty hut should require assigned builders');
  const hut=game.state.buildings.find(b=>b.type==='builderhut');
  assert(game.assignWorker(hut.id).ok);assert.equal(game.builderLimit,1);assert(game.assignWorker(hut.id).ok);assert.equal(game.builderLimit,2);
  assert.equal(game.assignWorker(hut.id).ok,false,'Overfilled hut');
  game.state.gold=10000;const job=game.build('cannon',3,3);assert(job.ok);
  assert(game.unassignWorker(hut.id).ok);assert.equal(game.builderLimit,1);
  assert.equal(game.unassignWorker(hut.id).ok,false,'Removed last builder supporting active job');
  now+=11000;game.completeTimers();assert(game.unassignWorker(hut.id).ok);
  assert.equal(game.builderLimit,0);const queuedWall=game.build('wall',15,15);assert(queuedWall.ok&&queuedWall.building.queued===true,'A wall foundation should wait for a builder');assert.equal(queuedWall.building.constructingUntil,0);assert.equal(game.settlementReady(),false);
  assert(game.assignWorker(hut.id).ok);assert(game.assignWorker(hut.id).ok);

  const mine=game.state.buildings.find(b=>b.type==='goldmine'),well=game.state.buildings.find(b=>b.type==='elixir'),treasury=game.state.buildings.find(b=>b.type==='storage'),barracks=game.state.buildings.find(b=>b.type==='barracks');
  game.produce(10);assert.equal(mine.stored,0);assert.equal(well.stored,0);
  assert(game.assignWorker(mine.id).ok);game.produce(10);assert.equal(mine.stored,70);assert.equal(well.stored,0);
  game.state.gold=0;assert.equal(game.collect().ok,false,'Unstaffed Treasury should block bulk collection');
  assert(game.collect(mine.id).ok,'Individual producer recovery collection should remain available');assert.equal(game.state.gold,70);
  assert(game.assignWorker(treasury.id).ok);game.produce(1);assert(game.collect().ok);
  const cap=game.capacity();assert(game.unassignWorker(treasury.id).ok);assert.equal(game.capacity(),cap,'Staff reassignment erased storage capacity');
  game.state.elixir=1000;assert.equal(game.train('warrior').ok,false,'Unstaffed Barracks trained troops');assert(game.assignWorker(barracks.id).ok);assert(game.train('warrior').ok);

  game.state.gold=1000;const before=game.state.gold+game.state.bankGold;
  for(const amount of [0,-1,1.5,NaN,Infinity,'100'])assert.equal(game.bankDeposit(amount).ok,false);
  assert(game.bankDeposit(1000).ok);assert.equal(game.state.gold,0);assert.equal(game.state.bankGold,1000);assert.equal(game.bankDeposit(1).ok,false);
  assert.equal(game.state.gold+game.state.bankGold,before,'Deposit created or lost gold');
  assert.equal(game.bankWithdraw(1001).ok,false);assert(game.bankWithdraw(400).ok);assert.equal(game.state.gold,400);assert.equal(game.state.bankGold,600);
  const wallet=game.state.gold;game.state.gold=game.capacity();assert.equal(game.bankWithdraw(1).ok,false);game.state.gold=wallet;
  game.battle={status:'active'};assert.equal(game.bankDeposit(1).ok,false);assert.equal(game.bankWithdraw(1).ok,false);game.battle=null;
  game.save();game=new Game();assert.equal(game.state.bankGold,600);assert.equal(game.state.gold,400);
  assert.equal(game.staffCount(mine.id),1);assert.equal(game.builderLimit,2);

  const hall=game.state.buildings.find(b=>b.type==='townhall');
  assert.equal(game.upgradeCost(hall),5000);game.state.gold=5000;
  assert.equal(game.villageSize(),16);assert.equal(game.bankCapacity(),1000);assert.equal(game.canPlace('wall',17,17),false);
  assert(game.upgrade(hall.id).ok);assert.equal(game.villageSize(),16);assert.equal(game.bankCapacity(),1000,'Capacity expanded before construction finished');
  now+=61000;game.completeTimers();assert.equal(hall.level,2);assert.equal(game.villageSize(),18);assert.equal(game.bankCapacity(),4000);assert.equal(game.canPlace('wall',17,17),true);assert.equal(game.state.bankGold,600);
  assert.equal(game.upgradeCost(hall),20000);assert(game.capacity()>=20000);

  const count=game.populationSummary().total;game.growPopulation(119);assert.equal(game.populationSummary().total,count);game.growPopulation(1);assert.equal(game.populationSummary().total,count+1);
  game.growPopulation(3600);assert.equal(game.populationSummary().total,game.populationSummary().housing);assert.equal(game.populationSummary().nextArrivalIn,null);
  const total=game.populationSummary().total;game.growPopulation(3600);assert.equal(game.populationSummary().total,total,'Population overfilled housing');

  // A real legacy village gains no free structures/resources, receives one-time
  // staffing migration, and resumes at the earliest new foundation lesson.
  const legacy={...game.fresh(),gold:656,elixir:315,guide:'tom',villageNamed:true,name:'Owner Village',tutorial:11,tutorialVersion:3,supplies:{village:true,army:false},buildings:[building('townhall',5,5),building('goldmine',0,0),building('elixir',3,0)],stats:{...game.fresh().stats,collectedGold:100,collectedElixir:60}};
  delete legacy.settlementVersion;delete legacy.citizens;delete legacy.bankGold;
  const legacyText=JSON.stringify(legacy);saves.delete(SAVE_KEY);
  saves.set('emberfall-village-v3',legacyText);game=new Game();
  assert.equal(game.state.gold,656);assert.equal(game.state.elixir,315);assert.equal(game.state.name,'Owner Village');assert.equal(game.state.buildings.length,3);
  assert.equal(TUTORIAL[game.state.tutorial].type,'cottage');assert.equal(game.staffCount('test-goldmine'),1);assert.equal(game.staffCount('test-elixir'),1);assert.equal(game.builderLimit,2);
  game.state.gold=1000;assert(game.bankDeposit(100).ok);game.save();game=new Game();assert.equal(game.state.bankGold,100,'Migration reran and erased Bank');assert.equal(game.state.gold,900);
  assert.equal(saves.get('emberfall-village-v3'),legacyText,'Migration overwrote the preserved original save');
  saves.set('emberfall-village-v3',JSON.stringify({...legacy,gold:9999}));game=new Game();
  assert.equal(game.state.bankGold,100,'An old tab replaced protected Bank state');assert.equal(game.state.gold,900,'An old tab replaced the migrated wallet');assert(saves.has(SAVE_KEY));
  console.log('Passed empty bootstrap, ten settlers, builder job protection, staffed production/training, collection recovery, housing arrivals, atomic Bank transfers/persistence, unified Town Hall land/bank upgrades, and non-destructive legacy migration.');
}finally{Date.now=originalNow;}
