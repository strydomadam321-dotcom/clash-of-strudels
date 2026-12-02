// Troops keep apart, defenders start spread out and share themselves between threats, and a watched raid mirrors the real one.
import assert from 'node:assert/strict';
import {Game} from '../js/game.js';
import {startRaid,watchRaid,applyActions,buildRaid} from '../js/pvp.js';
const saves=new Map();globalThis.localStorage={getItem:k=>saves.get(k)??null,setItem:(k,v)=>saves.set(k,v),removeItem:k=>saves.delete(k)};
const clone=x=>JSON.parse(JSON.stringify(x));
function village(army){saves.clear();const g=new Game();g.chooseGuide('rowan');g.setVillageName('Spacing');assert(g.command('$sudo skip-tutorial').ok);for(let i=0;i<5;i++)g.state.completed[i]=3;g.state.army=army;return g;}
const defender=clone(village({warrior:10,archer:0,giant:0}).state);
const gap=list=>Math.min(...list.flatMap((a,i)=>list.slice(i+1).map(b=>Math.hypot(a.x-b.x,a.y-b.y))),9);

// Posts: spread over the village, not bunched around the Town Hall.
const posts=buildRaid(defender,1).defenders;assert(gap(posts)>.12,'Defenders start well apart: '+gap(posts));
const xs=posts.map(p=>p.x),ys=posts.map(p=>p.y);assert(Math.max(...xs)-Math.min(...xs)>.6&&Math.max(...ys)-Math.min(...ys)>.6);

// Placing on the same spot puts troops side by side.
let g=village({warrior:12,archer:8,giant:2});assert(startRaid(g,defender,{warrior:12,archer:0,giant:2},5).ok);g.beginDeployment();
for(let i=0;i<8;i++)assert(g.deploy('warrior',.1,.5).ok,'warrior '+i);
assert(gap(g.battle.units)>=.0216-1e-6,'No stacking on placement');
for(let i=0;i<120;i++)g.stepPvp();
assert(gap(g.battle.units.filter(u=>!u.dead))>.012,'No piling up while fighting: '+gap(g.battle.units.filter(u=>!u.dead)));

// One Giant draws everyone; a second on the far side takes half of them.
g=village({warrior:0,archer:0,giant:2});assert(startRaid(g,defender,{warrior:0,archer:0,giant:2},5).ok);g.beginDeployment();
assert(g.deploy('giant',.08,.7).ok);g.battle.units[0].hp=1e9;g.stepPvp();
const on=id=>g.battle.defenders.filter(d=>!d.dead&&d.assigned===id).length,first=g.battle.units[0].id;
assert.equal(on(first),10,'All ten go to the only threat');
for(let i=0;i<40;i++)g.stepPvp();
assert(g.deploy('giant',g.battle.field-.08,.7).ok);g.battle.units[1].hp=1e9;g.stepPvp();
assert.equal(on(first),5);assert.equal(on(g.battle.units[1].id),5,'Half switch to the new threat');

// A lone Giant cannot distract from a large group.
g=village({warrior:12,archer:8,giant:1});assert(startRaid(g,defender,{warrior:12,archer:8,giant:1},5).ok);g.beginDeployment();
g.deploy('giant',.08,.7);for(let i=0;i<12;i++)g.deploy('warrior',g.battle.field-.09,.3+i*.05);for(let i=0;i<8;i++)g.deploy('archer',g.battle.field-.14,.3+i*.06);g.stepPvp();
const toGiant=g.battle.defenders.filter(d=>d.assigned===g.battle.units[0].id).length;assert(toGiant<=2,'Only a couple answer the decoy: '+toGiant);

// The watching defender sees the same battle from the attacker's inputs, and their own village is untouched.
g=village({warrior:12,archer:8,giant:2});assert(startRaid(g,defender,{warrior:10,archer:6,giant:1},9).ok);g.beginDeployment();
for(let i=0;i<10;i++){g.deploy('warrior',.09,.2+i*.07);for(let k=0;k<6;k++)g.stepPvp();}
g.deploy('giant',.09,.9);for(let i=0;i<300&&g.battle.status==='active'&&!g.battle.paused;i++)g.stepPvp();
const home=clone(defender),view=watchRaid(defender,{warrior:10,archer:6,giant:1},9);let next=0;
while(view.battle.step<g.battle.step){next=applyActions(view,g.battle.log,next);if(view.battle.phase!=='combat'||view.battle.paused)break;view.stepPvp();}
next=applyActions(view,g.battle.log,next);
assert.deepEqual(view.battle.units.map(u=>[u.type,u.x,u.y,u.hp]),g.battle.units.map(u=>[u.type,u.x,u.y,u.hp]));
assert.deepEqual(view.battle.buildings.map(b=>b.hp),g.battle.buildings.map(b=>b.hp));assert.deepEqual(defender,home);assert(view.battle.spectator);
console.log('Passed spread guard posts, side-by-side placement, defender switching, decoy resistance and the live spectator view.');
