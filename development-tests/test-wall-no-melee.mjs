// While a wall stands only projectiles cross it, for both sides, in camp raids and player raids. A player wall fights at full strength.
import assert from 'node:assert/strict';
import {Game,TUTORIAL,CAMPAIGN,TROOPS,GIANT_WALL_BOOST} from '../js/game.js';
import {startRaid,buildRaid,villageView} from '../js/pvp.js';
const saves=new Map();globalThis.localStorage={getItem:k=>saves.get(k)??null,setItem:(k,v)=>saves.set(k,v),removeItem:k=>saves.delete(k)};
const clone=x=>JSON.parse(JSON.stringify(x));
function village(army){saves.clear();const g=new Game();g.chooseGuide('rowan');g.setVillageName('Walls');assert(g.command('$sudo skip-tutorial').ok);for(let i=0;i<CAMPAIGN.length;i++)g.state.completed[i]=3;g.state.army=army;return g;}

// Every melee blow while a wall stands must have both ends on the same side of it (blows at the wall itself excepted).
function watch(g){const seen={melee:0,shots:0};g.onEvent(({type,source,target,kind})=>{const w=g.battle?.wall;if(type!=='attack'||!w||w.dead)return;
  if(source.isWall||target.isWall)return;if(kind!=='melee'){seen.shots++;return;}seen.melee++;
  assert.equal(g.insideWall(source),g.insideWall(target),`${source.id} struck ${target.id} through a standing wall`);});return seen;}
function assault(g,spots){g.beginDeployment();for(const [type,n] of Object.entries(g.battle.available))for(let i=0;i<n;i++)g.deploy(type,spots.x,spots.y+(i%12)*.03);}
const run=(g,seconds)=>{for(let i=0;i<seconds*20&&g.battle.status==='active';i++){if(g.battle.paused)g.chooseObjective('leave');if(g.battle.status!=='active')break;if(g.battle.pvp)g.stepPvp();else g.tickBattle(.05);}};

// Camp raids.
let crossed=0;
for(let index=0;index<CAMPAIGN.length;index++){const g=village({warrior:12,archer:8,giant:2});assert(g.startBattle(index).ok);const seen=watch(g);assault(g,{x:.1,y:.25});run(g,90);crossed+=seen.shots;}
assert(crossed>0,'Projectiles still cross');

// Player raids: full wall strength, and melee on neither side reaches across.
const home=village({warrior:10,archer:6,giant:2});assert(home.state.buildings.some(b=>b.type==='wall'&&b.perimeter));
const defender=clone(home.state),view=villageView(defender),border=defender.buildings.find(b=>b.type==='wall');
const wall=buildRaid(defender,3).wall;assert.equal(wall.hp,Math.round(view.health(border)));assert.equal(wall.maxHp,Math.round(view.maxHealth(border)));assert.equal(wall.maxHp,24000,'Timber wall at full strength');
const g=village({warrior:8,archer:4,giant:0});assert(startRaid(g,defender,{warrior:8,archer:0,giant:0},3).ok);const seen=watch(g);assault(g,{x:.1,y:.4});
const hpStart=g.battle.units.map(u=>u.hp);run(g,12);assert(!g.battle.wall.dead);
const standing=g.battle.defenders.filter(d=>!d.dead&&d.type!=='slinger');assert(standing.length>0&&standing.every(d=>g.insideWall(d)),'Melee guards stay inside');
assert.equal(seen.melee,0,'No sword reaches across');
// Once the wall falls the guards fight again.
g.battle.wall.hp=1;run(g,40);assert(g.battle.wall.dead);assert(seen.melee===0);assert(g.battle.defenders.some(d=>d.dead)||g.battle.units.some((u,i)=>u.hp<hpStart[i]),'Fighting resumes after the breach');
// A Giant's blow on a player wall is boosted; a Warrior's is not, and practice camp walls are unchanged.
function blow(type,pvp){const a=village({warrior:2,archer:0,giant:1});if(pvp)assert(startRaid(a,defender,{warrior:1,archer:0,giant:1},3).ok);else assert(a.startBattle(0).ok);
  a.beginDeployment();const b=a.battle;b.defenders=[];b.civilians=[];const w=b.wall;assert(a.deploy(type,w.rect.x0-.04,(w.rect.y0+w.rect.y1)/2).ok);w.hp=w.maxHp=1e6;
  for(let i=0;i<200&&w.hp===1e6;i++){b.units[0].hp=1e6;if(pvp)a.stepPvp();else a.tickBattle(.05);}return 1e6-w.hp;}
assert.equal(blow('giant',true),TROOPS.giant.damage*GIANT_WALL_BOOST);assert.equal(blow('warrior',true),TROOPS.warrior.damage);assert.equal(blow('giant',false),TROOPS.giant.damage);
console.log('Passed no melee through standing walls on either side, and full-strength player walls.');
