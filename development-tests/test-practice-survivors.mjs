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
console.log('Passed practice raid survivor return.');
