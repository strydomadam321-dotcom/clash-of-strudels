// Terminal cheats: amounts with k/m/b, nothing trimmed later, tutorial skip yields a raid-ready village, and the one-time old-save wipe.
import assert from 'node:assert/strict';
import {Game,TUTORIAL,STARTER_ARMY,SAVE_KEY,MAX_RESOURCE,wipeOldWorld} from '../js/game.js';
const saves=new Map();globalThis.localStorage={getItem:k=>saves.get(k)??null,setItem:(k,v)=>saves.set(k,v),removeItem:k=>saves.delete(k)};
let g=new Game();
for(const text of ['hello','rm -rf /','process.exit()',''])assert.equal(g.command(text),null);
assert(g.command('$sudo give gold 5k').ok);assert.equal(g.state.gold,5000);
assert(g.command('sudo give elixr 2M').ok);assert.equal(g.state.elixir,2000000);
assert(g.command('$sudo give gold 1.5k').ok);assert.equal(g.state.gold,6500);
for(const bad of ['$sudo give wood 5','$sudo remove gold -5','$sudo remove gold','$sudo remove trophies 5','$sudo give gold -5','$sudo give gold lots','$sudo give gold','$sudo reboot'])assert.equal(g.command(bad).ok,false,bad);
assert(g.command('$sudo give gold 50b').ok);assert.equal(g.state.gold,MAX_RESOURCE);
g.gain('gold',100);g.gain('elixir',100);assert.equal(g.state.gold,MAX_RESOURCE,'Later income must not trim a gifted wallet');assert.equal(g.state.elixir,2000000);
assert(g.command('$sudo give gems 25').ok);assert.equal(g.state.gems,25);
assert(g.command('$sudo remove gems 10').ok);assert.equal(g.state.gems,15);
assert(g.command('$sudo remove gems 1k').ok);assert.equal(g.state.gems,0,'Never below zero');assert(g.command('$sudo remove gems 1').ok);assert.equal(g.state.gems,0);
assert(g.command('$sudo remove gold 500m').ok);assert.equal(g.state.gold,MAX_RESOURCE-500e6);assert(g.command('sudo remove elixr 99b').ok);assert.equal(g.state.elixir,0);
for(const guide of ['rowan','strudel','welix']){saves.clear();g=new Game();g.chooseGuide(guide);g.setVillageName('Skipper');let events=0;g.onEvent(()=>events++);
  const r=g.command('$sudo skip-tutorial');assert(r.ok,r.message);assert.equal(g.state.tutorial,TUTORIAL.length);assert.deepEqual(g.missingStarterBuildings(),[]);
  assert(g.settlementReady());for(const [t,n] of Object.entries(STARTER_ARMY))assert(g.state.army[t]>=n);assert(events<=1,'No burst of build events');
  for(const t of TUTORIAL.filter(t=>t.action==='assign'))assert(g.state.buildings.some(b=>b.type===t.type&&g.staffCount(b.id)>=t.required),'unstaffed '+t.type);
  assert(g.startBattle(0).ok,'A skipped village can raid');assert.equal(g.command('$sudo skip-tutorial').ok,false);}
// Unlocking raids skips the tutorial if needed and counts every practice raid as won.
const {raidUnlocked}=await import('../js/pvp.js');
saves.clear();g=new Game();g.chooseGuide('rowan');g.setVillageName('Unlocker');assert(!raidUnlocked(g.state));
let unlocked=g.command('$sudo unlock-raids');assert(unlocked.ok,unlocked.message);assert(raidUnlocked(g.state));assert.equal(g.state.tutorial,TUTORIAL.length);
g.state.completed[2]=3;assert(g.command('sudo unlock-raids').ok);assert.equal(g.state.completed[2],3,'Earned stars are kept');
// Old saves are removed once; current ones stay.
saves.clear();saves.set(SAVE_KEY,JSON.stringify({version:3,gold:9}));saves.set('emberfall-village-v3','{}');wipeOldWorld();assert.equal(saves.size,0);
g=new Game();g.state.gold=123;g.save();wipeOldWorld();assert.equal(new Game().state.gold,123);
console.log('Passed terminal give and skip-tutorial commands and the one-time old-save wipe.');
