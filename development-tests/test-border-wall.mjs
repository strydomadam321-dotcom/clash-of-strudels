import assert from 'node:assert/strict';
import {Game,BUILDINGS,WALL_TIERS,BORDER_WALL_COSTS,BORDER_WALL_SECONDS,BORDER_WALL_HP,borderGate,gateIndex,isBorderWall,TUTORIAL} from '../js/game.js';

const saves=new Map();
globalThis.localStorage={getItem:key=>saves.get(key)??null,setItem:(key,value)=>saves.set(key,value)};
const originalNow=Date.now;let now=1800000000000;Date.now=()=>now;
try{
  const building=(type,x,y,level=1,extra={})=>({id:`t-${type}-${x}-${y}`,type,x,y,level,stored:0,constructingUntil:0,upgradingUntil:0,...extra});
  const village=(gold=20000)=>{saves.clear();const g=new Game();g.state.guide='rowan';g.state.tutorial=TUTORIAL.length;g.state.gold=gold;
    g.state.buildings.push(building('townhall',7,6,1),building('builderhut',10,9),building('goldmine',4,5),building('cannon',1,1));
    g.state.citizens.slice(0,2).forEach(c=>c.job='t-builderhut-10-9');g.state.citizens[2].job='t-goldmine-4-5';return g;};
  const advance=(g,s)=>{const until=now+s*1000;while(now<until){now+=100;g.completeTimers();}};

  // The gate sits on the edge nearest the cursor, at the cursor's position along it; it is always kept off the corners.
  // The gate is always in the middle of the side facing the river (north edge), wherever the cursor is.
  for(const [x,y] of [[8.5,.5],[8,15.5],[.5,5.2],[15.5,5.2],[.2,.2],[3,12]])assert.deepEqual(borderGate(16,x,y),{side:'north',ratio:.5});assert.deepEqual(borderGate(24,3,3),{side:'north',ratio:.5});
  assert.equal(gateIndex(16,{side:'south',ratio:.5}),8);assert.equal(gateIndex(18,{side:'south',ratio:.5}),9,'Gate keeps its proportional place when the village grows');
  assert.equal(isBorderWall({perimeter:{}}),true);assert.equal(isBorderWall({type:'wall'}),false);

  // One purchase: 500 gold, 12 s, one builder, exactly one border.
  assert.deepEqual(BORDER_WALL_COSTS,[500,1500,4000,9000,22000]);assert.equal(BORDER_WALL_SECONDS,12);
  let g=village(499);let r=g.buildBorderWall(8,8);assert.equal(r.ok,false);assert.equal(g.state.gold,499,'Charged for a failed purchase');assert.match(r.message,/500 gold/);
  g.state.gold=5000;assert.equal(g.buildBorderWall(-1,3).ok,false);assert.equal(g.buildBorderWall(NaN,3).ok,false);assert.equal(g.buildBorderWall(99,3).ok,false);assert.equal(g.state.gold,5000);
  r=g.buildBorderWall(8.5,0.5);assert(r.ok,r.message);const wall=r.building;assert.equal(g.state.gold,4500);assert.equal(wall.type,'wall');assert.equal(wall.level,1);assert.deepEqual(wall.perimeter.gate,{side:'north',ratio:.5});assert.equal(wall.constructingUntil,now+12000);
  assert.equal(g.builderJobs().length,1,'The border must use one builder');assert.equal(g.buildBorderWall(3,3).ok,false,'A second border was sold');assert.equal(g.state.gold,4500);
  assert.equal(g.settlementReady(),false);advance(g,11.9);assert(wall.constructingUntil>0);advance(g,.3);assert.equal(wall.constructingUntil,0);assert.equal(g.state.stats.built,1);
  // No floor space: nothing else is blocked or reserved, and other buildings place right up to the edge.
  assert.equal(g.canPlace('goldmine',14,14),true);assert(g.build('goldmine',14,14).ok);assert.equal(g.canPlace('elixir',0,13),true);
  // Needs a free builder.
  const g2=village(5000);const p1=g2.buildCost('cottage');g2.build('cottage',12,12);const p2=g2.buildCost('cottage');g2.build('cottage',12,14);assert.equal(g2.builderBusy(),true);assert.equal(g2.buildBorderWall(8,8).ok,false);assert.equal(g2.state.gold,5000-p1-p2);

  // One health pool; tiers upgrade the whole border at the new prices and times, one builder each.
  assert.deepEqual(BORDER_WALL_HP,[24000,60000,120000,160000,200000]);assert.equal(g.maxHealth(wall),24000);assert.equal(g.health(wall),24000);
  g.state.gold=100000;const costs=[];for(let tier=1;tier<WALL_TIERS.length;tier++){const before=g.state.gold,u=g.upgrade(wall.id);assert(u.ok,u.message);assert.equal(before-g.state.gold,BORDER_WALL_COSTS[tier]);costs.push(before-g.state.gold);assert.equal(wall.upgradingUntil,now+WALL_TIERS[tier].time*1000);advance(g,WALL_TIERS[tier].time+.2);assert.equal(wall.level,tier+1);}
  assert.deepEqual(costs,[1500,4000,9000,22000]);assert.equal(g.upgrade(wall.id).ok,false,'Walls cap at the archer fence tier');assert.equal(g.wallTier(wall).name,'Archer Fence');assert.equal(g.maxHealth(wall),200000);
  // Repair/rebuild use the invested total; Move and the per-segment tools do not apply.
  assert.equal(g.investedValue(wall),500+1500+4000+9000+22000);g.damageBuilding(wall.id,100000);assert.equal(g.health(wall),100000);  assert.equal(g.repairCost(wall),Math.ceil(100000/200000*37000*.6));const gold=g.state.gold;assert(g.repair(wall.id).ok);assert.equal(g.state.gold,gold-Math.ceil(100000/200000*37000*.6));assert.equal(g.health(wall),200000);
  assert.equal(g.move(wall.id,3,3).ok,false);assert.equal(g.setGate(wall.id,true).ok,false);assert.equal(g.wallUpgradeable(wall),false);assert.deepEqual(g.connectedWalls(wall.id),[wall]);
  g.damageBuilding(wall.id,999999);assert.equal(wall.ruined,true);const rb=g.rebuildCost(wall);assert.equal(rb,Math.ceil(37000*.5));const g3=g.state.gold;assert(g.rebuild(wall.id).ok);assert.equal(g.state.gold,g3-rb);assert.equal(wall.constructingUntil,now+12000,'Rebuilding the border takes the border build time');advance(g,12.1);assert.equal(wall.ruined,false);assert.equal(wall.level,5);

  // Destroying the border frees the slot so a new one can be bought; a legacy single wall does not block it.
  assert(g.destroyStructure(wall.id).ok);now+=4000;g.completeTimers();assert(!g.state.buildings.includes(wall));const again=g.buildBorderWall(2,8);assert(again.ok,again.message);assert.equal(again.building.perimeter.gate.side,'north');
  g=village(5000);g.state.buildings.push(building('wall',3,3));assert(g.buildBorderWall(8,8).ok,'A legacy wall segment blocked the border purchase');

  // Persistence, and the border follows the Town Hall level (gate keeps its proportional place).
  g=village();g.buildBorderWall(8,15.5);advance(g,13);g.save();g=new Game();const saved=g.state.buildings.find(b=>b.perimeter);assert(saved&&saved.constructingUntil===0&&saved.perimeter.gate.side==='north');
  const size16=g.villageSize();g.state.buildings.find(b=>b.type==='townhall').level=2;assert.equal(g.villageSize(),size16+2);assert.equal(gateIndex(g.villageSize(),saved.perimeter.gate),9);

  // Tutorial: the Wall lesson is done by the border purchase.
  saves.clear();g=new Game();g.state.guide='rowan';g.state.gold=3000;const idx=TUTORIAL.findIndex(s=>s.action==='build'&&s.type==='wall');assert(idx>0);assert.match(TUTORIAL[idx].text,/500 gold/);assert.match(TUTORIAL[idx].text,/border/);
  g.state.tutorial=idx;g.state.buildings.push(building('townhall',7,6));assert(g.buildBorderWall(8,8).ok);advance(g,13);g.reconcileTutorial();assert(g.state.tutorial>idx,'Border purchase did not complete the wall lesson');
  console.log('Passed border wall: gate placement, 500-gold one-purchase rules, builder use, no reserved floor tiles, tier prices/times, single health pool, repair/rebuild, destroy and rebuy, persistence, Town Hall growth and tutorial completion.');
}finally{Date.now=originalNow;}
