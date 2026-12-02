// With full storage: a goal reward is kept for later instead of being thrown away, and Collect all says why.
import assert from 'node:assert/strict';
import {Game} from '../js/game.js';
const saves=new Map();globalThis.localStorage={getItem:k=>saves.get(k)??null,setItem:(k,v)=>saves.set(k,v),removeItem:k=>saves.delete(k)};
const g=new Game();g.chooseGuide('rowan');g.setVillageName('Full');assert(g.command('$sudo skip-tutorial').ok);
g.state.stats.collected=1000;g.state.gold=g.capacity()-50;
let r=g.claimQuest('collect');assert(!r.ok&&/too full/.test(r.message),r.message);assert(!g.state.quests.includes('collect'));assert.equal(g.state.gold,g.capacity()-50);
g.state.gold=g.capacity()-200;r=g.claimQuest('collect');assert(r.ok,r.message);assert.equal(g.state.gold,g.capacity());assert(/^Goal complete/.test(r.message));
const mine=g.state.buildings.find(b=>b.type==='goldmine');mine.stored=100;g.state.gold=g.capacity();for(const b of g.state.buildings)if(b.type==='elixir')b.stored=0;
r=g.collect(mine.id);assert(!r.ok&&/gold storage is full/.test(r.message),r.message);
mine.stored=0;r=g.collect(mine.id);assert(!r.ok&&/filling up/.test(r.message),r.message);
console.log('Passed full-storage goal and collect messages.');
