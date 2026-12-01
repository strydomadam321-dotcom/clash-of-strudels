import assert from 'node:assert/strict';
import {Game,WALL_TIERS,TOWN_HALL_FLOOR} from '../js/game.js';
import {raidVillage,createRaid,stepRaid,runRaid} from './raid-sim-core.mjs';

const saves=new Map();
globalThis.localStorage={getItem:key=>saves.get(key)??null,setItem:(key,value)=>saves.set(key,value)};
const fmt=v=>v===null?'never':`${v.toFixed(1)}s`;
const rows=[];
for(const defenses of [false,true]){
  for(const tier of WALL_TIERS.map((_,i)=>i+1)){
    saves.clear();const g=new Game();g.state=g.fresh();g.state.guide='rowan';raidVillage(g,{tier});
    const wall=g.state.buildings.find(b=>b.perimeter);assert.equal(g.health(wall),g.maxHealth(wall));
    const raid=runRaid(g,{giants:10,archers:20,defenses});
    const L=raid.log;
    rows.push({defenses:defenses?'on':'off',tier:WALL_TIERS[tier-1].name,wallHP:g.maxHealth(wall),startsHitting:fmt(L.wallStart),half:fmt(L.wallHalf),breached:fmt(L.wallBreach),hallBroken:fmt(L.hallFloor),attackersLeft:raid.units.filter(u=>!u.dead).length});
    // Sanity: the wall is hit before it breaks, a breach comes before the Town Hall objective, and the Town Hall holds at its floor.
    if(L.wallBreach!==null){assert(L.wallStart<=L.wallHalf&&L.wallHalf<=L.wallBreach);}
    if(L.hallFloor!==null){assert(L.wallBreach!==null&&L.wallBreach<L.hallFloor,'Town Hall broke before the wall');const hall=g.state.buildings.find(b=>b.type==='townhall');assert.equal(g.health(hall),TOWN_HALL_FLOOR);}
  }
}
// Stronger tiers must hold at least as long as weaker ones (no defenses, so only the wall differs).
const t=rows.filter(r=>r.defenses==='off').map(r=>parseFloat(r.breached));assert(t.every((v,i)=>i===0||v>=t[i-1]),'A stronger wall broke sooner: '+t);
// Determinism: the same raid gives the same result.
saves.clear();const a=new Game();a.state=a.fresh();raidVillage(a,{tier:2});const r1=runRaid(a,{});saves.clear();const b2=new Game();b2.state=b2.fresh();raidVillage(b2,{tier:2});const r2=runRaid(b2,{});assert.equal(r1.log.wallBreach,r2.log.wallBreach);
console.table(rows);
console.log('Passed village raid simulation: real troop stats against the border wall at every tier, ordering of wall/hall events and determinism.');
