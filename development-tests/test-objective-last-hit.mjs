// Regression: when every other structure and every guard is already down and the Town Hall is the LAST thing to break, the raid used to end in
// the same tick and silently take the spoils, so the player never saw the choice. The choice must always appear and nothing may auto-finish.
import assert from 'node:assert/strict';
import {Game,TUTORIAL,LOOT_SHARE,CAMPAIGN} from '../js/game.js';

const saves=new Map();globalThis.localStorage={getItem:k=>saves.get(k)??null,setItem:(k,v)=>saves.set(k,v)};
const bld=(type,x,y)=>({id:'t-'+type,type,x,y,level:1,stored:0,constructingUntil:0,upgradingUntil:0});
const start=index=>{saves.clear();const g=new Game();g.state.guide='rowan';g.state.tutorial=TUTORIAL.length;g.state.army={warrior:12,archer:8,giant:2};g.state.completed={0:3,1:3,2:3,3:3};
  g.state.buildings.push(bld('townhall',7,6),bld('cottage',1,3),bld('builderhut',10,9),bld('goldmine',4,5),bld('elixir',10,5),bld('storage',3,8),bld('barracks',5,9),bld('archerlodge',12,2),bld('gianthall',1,12),bld('cannon',8,10),bld('archertower',7,3),bld('wall',6,6));
  assert(g.startBattle(index).ok);g.beginDeployment();g.deploy('giant',.15,.3);const u=g.battle.units[0];u.hp=u.maxHp=1e9;return g;};

for(const index of [0,1,2]){
  const g=start(index);const b=g.battle,hall=b.buildings.find(v=>v.type==='townhall');
  // Everything else is already gone: structures dead, guards dead, wall down.
  b.buildings.filter(v=>v!==hall).forEach(v=>{v.dead=true;v.hp=0;});b.defenders.forEach(d=>{d.dead=true;});b.wall.dead=true;
  assert.equal(g.campCleared(),false,'The hall still stands, so the camp is not cleared');
  // The decisive hit lands; then the rest of that same tick runs.
  // Let the real tick land the decisive hit (so destruction/stars are computed at the end of that same tick, as in a live raid).
  hall.hp=101;const giant=b.units[0];giant.x=hall.x-.1;giant.y=hall.y;giant.cooldown=0;g.nearestCombatGround;for(let i=0;i<200&&!b.paused&&b.status==='active';i++)g.tick(.05);
  assert.equal(b.paused,true,'The decisive hit never landed');g.tick(.05);g.tick(.05);
  assert.equal(b.status,'active',`Mission ${index}: the raid ended by itself instead of offering the choice`);assert.equal(b.result,null);assert.equal(b.objective.choice,null);assert.equal(g.state.completed[index]!==undefined,true);
  assert.equal(g.campCleared(),true,'Camp should now count as cleared (hall broken, all else down)');
  // Continuing would only forfeit the payout, so it is refused; leaving pays exactly the promised 75 percent.
  const promised=g.objectiveSpoils().leave;assert.equal(g.chooseObjective('continue').ok,false);assert.equal(b.objective.choice,null);assert.equal(b.paused,true);
  const before={gold:g.state.gold,elixir:g.state.elixir};assert(g.chooseObjective('leave').ok);
  assert.equal(b.result.gold,promised.gold);assert.equal(b.result.cashedOut,true);assert.equal(b.result.destruction,100);assert.equal(b.result.stars,3);
  assert.equal(promised.gold,Math.round(CAMPAIGN[index].gold*LOOT_SHARE));assert(g.state.gold>=before.gold);
}
// While the choice is pending the timer running out, or having no troops left, must not end the raid either.
let g=start(0);let b=g.battle;const hall=b.buildings.find(v=>v.type==='townhall');g.combatStrike(b.units[0],hall,1e9,'melee','friendly');b.timeLeft=0;b.units.forEach(u=>{u.dead=true;});for(let i=0;i<5;i++)g.tick(.1);assert.equal(b.status,'active','Timer or casualties ended a raid that was waiting for the choice');
assert(g.chooseObjective('leave').ok);assert.equal(b.result.win,true);
console.log('Passed the objective choice always appears (even when the hall is the last thing to fall), continue is refused when nothing is left, leaving pays the promised amount, and nothing auto-finishes while paused.');
