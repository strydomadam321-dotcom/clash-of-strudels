// Practice raids: soldiers still standing come home on retreat, defeat or time out; only the fallen are gone.
import assert from 'node:assert/strict';
import {Game} from '../js/game.js';
const saves=new Map();globalThis.localStorage={getItem:k=>saves.get(k)??null,setItem:(k,v)=>saves.set(k,v),removeItem:k=>saves.delete(k)};
const g=new Game();g.chooseGuide('rowan');g.setVillageName('Home');assert(g.command('$sudo skip-tutorial').ok);
const before={...g.state.army};
assert(g.startBattle(0,{warrior:3,archer:2,giant:0}).ok);g.beginDeployment();
for(const [type,x,y] of [['warrior',.08,.3],['warrior',.08,.4],['archer',.08,.5]]){const r=g.deploy(type,x,y);assert(r.ok,r.message);}
assert.equal(g.state.army.warrior,before.warrior-2);assert.equal(g.state.army.archer,before.archer-1);
const fallen=g.battle.units.find(u=>u.type==='warrior');fallen.hp=0;fallen.dead=true;
g.endBattle();assert.equal(g.battle.result.win,false);
assert.equal(g.state.army.warrior,before.warrior-1,'only the fallen Warrior is gone');
assert.equal(g.state.army.archer,before.archer,'deployed and undeployed Archers are home');
g.endBattle();assert.equal(g.state.army.warrior,before.warrior-1,'survivors are returned once');
g.closeBattle();
// Scouting and leaving without placing anyone is not a lost raid worth advice.
const t=new Game();t.reset();t.chooseGuide('rowan');t.setVillageName('Scout');assert(t.command('$sudo skip-tutorial').ok);
assert(t.startBattle(0,{warrior:2,archer:0,giant:0}).ok);t.endBattle();assert.equal(t.battle.deployed,0);assert.equal(t.battle.result.win,false);assert(!t.state.tutorialLost);
// A reload in the middle of a raid brings the standing soldiers home, once, and leaves the fallen behind.
saves.clear();
const r1=new Game();r1.chooseGuide('rowan');r1.setVillageName('Reload');assert(r1.command('$sudo skip-tutorial').ok);
const start={...r1.state.army};
assert(r1.startBattle(0,{warrior:2,archer:1,giant:0}).ok);r1.beginDeployment();
for(const [type,x,y] of [['warrior',.08,.3],['warrior',.08,.4],['archer',.08,.5]])assert(r1.deploy(type,x,y).ok);
const dying=r1.battle.units.find(u=>u.type==='warrior');dying.hp=1;
r1.combatStrike({id:'enemy-test',type:'cannon',x:dying.x,y:dying.y,faction:'enemy'},dying,50,'melee','enemy');assert(dying.dead);
const r2=new Game();
assert.equal(r2.state.army.warrior,start.warrior-1);assert.equal(r2.state.army.archer,start.archer);assert.equal(r2.state.afield,undefined);
const r3=new Game();assert.deepEqual(r3.state.army,r2.state.army,'a second reload adds nobody');
console.log('Passed practice raid survivor return.');
