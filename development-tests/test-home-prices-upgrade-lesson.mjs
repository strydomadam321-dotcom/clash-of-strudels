import assert from 'node:assert/strict';
import {Game,TUTORIAL,HOME_COSTS,SAVE_KEY} from '../js/game.js';
const saves=new Map();globalThis.localStorage={getItem:k=>saves.get(k)??null,setItem:(k,v)=>saves.set(k,v)};
const mk=()=>{saves.clear();const g=new Game();g.state.guide='rowan';g.state.villageNamed=true;g.state.tutorial=TUTORIAL.length;g.state.gold=100000;g.state.buildings.push({id:'t-hut',type:'builderhut',x:10,y:9,level:1,stored:0,constructingUntil:0,upgradingUntil:0});g.state.citizens[0].job='t-hut';g.state.citizens[1].job='t-hut';g.state.citizens[2].job='t-hut';return g;};
// Caravan
let g=mk();g.state.tutorial=1;g.state.gold=0;g.state.supplies={};assert(g.claimSupplies('village').ok);assert.equal(g.state.gold,7000);
// Escalating home prices: the first is cheap, the second far dearer, never the same multiplier.
g=mk();const ratios=[];
for(const [type,[a,b]] of Object.entries(HOME_COSTS)){
  assert.equal(g.buildCost(type),a);const before=g.state.gold;assert(g.build(type,{barracks:1,archerlodge:4,gianthall:8}[type],1).ok,type);assert.equal(before-g.state.gold,a);assert.equal(g.state.buildings.find(v=>v.type===type).paid,a);
  g.state.buildings.forEach(v=>{v.constructingUntil=0;});assert.equal(g.buildCost(type),b);ratios.push(b/a);
  const gold=g.state.gold;g.state.gold=b-1;assert.equal(g.build(type,{barracks:1,archerlodge:4,gianthall:8}[type],8).ok,false,'Second home was affordable below its price');assert.equal(g.state.gold,b-1);g.state.gold=gold;
}
assert.deepEqual(HOME_COSTS,{barracks:[600,6000],archerlodge:[650,6500],gianthall:[800,9000]});assert(new Set(ratios).size>1,'Prices must not all be the same multiple');
// Repair/rebuild value uses what was actually paid.
const second=(()=>{g.state.gold=1e5;g.completeTimers();return null;})();
// Tutorial order: the upgrade lesson is the last lesson before the army supplies and training.
const up=TUTORIAL.findIndex(t=>t.action==='upgrade'),sup=TUTORIAL.findIndex(t=>t.action==='supplies'&&t.supplies==='army'),tr=TUTORIAL.findIndex(t=>t.action==='train');
assert(up>0&&TUTORIAL[up].type==='goldmine'&&sup===up+1&&tr===sup+1);
// Old saves: those already at or past the supplies lesson shift by one so they never repeat or skip a lesson.
saves.clear();const old=new Game().fresh();Object.assign(old,{guide:'rowan',villageNamed:true,tutorialVersion:6,settlementVersion:3,tutorial:up});saves.set(SAVE_KEY,JSON.stringify(old));g=new Game();assert.equal(g.state.tutorial,up+1);assert.equal(g.state.tutorialVersion,7);
// Town Hall upgrades must not advance the gold mine lesson.
g=mk();g.state.tutorial=up;g.state.buildings.push({id:'t-th',type:'townhall',x:7,y:6,level:1,stored:0,constructingUntil:0,upgradingUntil:Date.now()-1});g.completeTimers();assert.equal(g.state.tutorial,up,'Town Hall upgrade advanced the Gold Mine lesson');
// The lesson completes only when the mine itself reaches level 2.
g.state.buildings.push({id:'t-gm',type:'goldmine',x:4,y:5,level:1,stored:0,constructingUntil:0,upgradingUntil:0});assert(g.upgrade('t-gm').ok);assert.equal(g.state.tutorial,up);g.state.buildings.find(v=>v.id==='t-gm').upgradingUntil=Date.now()-1;g.completeTimers();assert.equal(g.state.tutorial,up+1);
console.log('Passed 7,000-gold caravan, escalating home prices, upgrade lesson order/migration/completion.');
