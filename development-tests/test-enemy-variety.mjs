import assert from 'node:assert/strict';
import {Game,STARTER_BUILDINGS,BUILDINGS,TUTORIAL} from '../js/game.js';
const saves=new Map();globalThis.localStorage={getItem:k=>saves.get(k)||null,setItem:(k,v)=>saves.set(k,v)};
const game=new Game();game.state.guide='rowan';game.state.tutorial=TUTORIAL.length;
game.state.buildings=STARTER_BUILDINGS.map((type,i)=>({id:'b'+i,type,x:i*2%14,y:Math.floor(i/7)*4,level:1,constructingUntil:0,stored:0}));
game.state.army={warrior:8,archer:4,giant:1};game.state.completed={0:3,1:3,2:3,3:3};
const sets=[];
for(let i=0;i<5;i++){
 assert(game.startBattle(i).ok);const b=game.battle;assert.equal(typeof b.enemy.faction,'string');assert(b.enemy.faction.length>5);assert.equal(b.enemy.encounter,1);
 for(const u of b.defenders){assert(['goblin','bandit','skeleton','orc'].includes(u.appearance));assert(['goblin','slinger'].includes(u.type));assert(u.displayName);assert(u.maxHp>0);assert.equal(u.faction,'enemy');}
 const appearances=new Set(b.defenders.map(u=>u.appearance));sets.push([...appearances]);
 if(i===0)assert.deepEqual([...appearances],['goblin']);else assert(appearances.size>=2);
 const roster=b.defenders.map(u=>u.appearance+':'+u.displayName+':'+u.variant).join('|');game.battle=null;
 assert(game.startBattle(i).ok);assert.equal(game.battle.enemy.encounter,2);assert.notEqual(game.battle.defenders.map(u=>u.appearance+':'+u.displayName+':'+u.variant).join('|'),roster);game.battle=null;
}
const restored=new Game();for(let i=0;i<5;i++)assert.equal(restored.state.raidVisits[i],2);
assert(new Set(sets.flat()).size===4);
console.log('Passed: faction labels, all 4 appearances, Goblin tutorial preserved, role stats intact, per-mission mixed encounters, replay rotation and persisted visit counts.');console.log(sets);

