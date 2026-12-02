// Player raids: a live battle and the server's replay of its inputs agree, and the outcome applies to both villages.
import assert from 'node:assert/strict';
import {Game,TUTORIAL,CAMPAIGN,PVP_STEP,TOWN_HALL_FLOOR} from '../js/game.js';
import {PVP,startRaid,replayRaid,buildRaid,applyToAttacker,applyToDefender,returnSurvivors,raidUnlocked,canBeRaided,similarTownHall,villageView} from '../js/pvp.js';
const saves=new Map();globalThis.localStorage={getItem:k=>saves.get(k)??null,setItem:(k,v)=>saves.set(k,v),removeItem:k=>saves.delete(k)};
const clone=x=>JSON.parse(JSON.stringify(x));
function village(name){saves.clear();const g=new Game();g.chooseGuide('rowan');g.setVillageName(name);assert(g.command('$sudo skip-tutorial').ok);for(let i=0;i<5;i++)g.state.completed[i]=3;return g;}

const home=village('Defender');
home.state.gold=8000;home.state.elixir=4000;home.state.bankGold=500;home.state.army={warrior:4,archer:2,giant:0};
home.state.buildings.filter(b=>b.type==='goldmine'||b.type==='elixir').forEach(b=>b.stored=300);
const defender=clone(home.state);
const att=village('Attacker');att.state.army={warrior:24,archer:16,giant:4};att.state.gold=1000;att.state.elixir=1000;
assert(raidUnlocked(att.state)&&canBeRaided(defender)&&similarTownHall(att.state,defender));
assert(!raidUnlocked({...att.state,completed:{}}));
const battle=buildRaid(defender,7);
assert(battle.field>1,'A player village gets a larger field with room to deploy outside it');
assert.equal(battle.defenders.length,6);assert(battle.wall&&battle.buildings.every(b=>b.x<battle.field&&b.y<battle.field));

function play(seed,{choice='leave',taking={warrior:12,archer:8,giant:3},defence=defender}={}){
  const g=village('Live');g.state=clone(att.state);const before=clone(g.state);
  assert(startRaid(g,defence,taking,seed).ok);const b=g.battle;
  assert.equal(g.deploy('warrior',.1,.5).ok,false,'Scout first');g.beginDeployment();
  assert.equal(g.deploy('warrior',b.zone.rect.x0+.1,b.zone.rect.y0+.1).ok,false,'No placing inside the village');
  let k=0;for(const [type,n] of Object.entries(taking))for(let i=0;i<n;i++){assert(g.deploy(type,.09+.001*(k%3),.2+(k%12)*.07).ok,type+' '+k);k++;if(k%5===0)for(let f=0;f<7;f++)g.tick(.016);}
  let frames=0;while(b.status==='active'&&frames++<20000){if(b.paused){if(choice==='continue'&&!g.campCleared())assert(g.chooseObjective('continue').ok);else assert(g.chooseObjective('leave').ok);}g.tick(.0167);}
  assert.equal(b.status,'finished');return{g,b,before,taking,log:clone(b.log),result:b.result};
}
for(const [seed,choice] of [[11,'leave'],[12,'continue']]){
  const live=play(seed,{choice});
  assert(live.result.pvp&&live.result.deployed===23);
  assert.equal(live.g.state.gold,live.before.gold,'Nothing is paid until the server settles');
  const replay=replayRaid({attacker:live.before,defender,taking:live.taking,seed,actions:live.log});
  const strip=r=>{const {civilians,...rest}=r;return rest;};
  assert.deepEqual(strip(replay),strip(live.result),'Replay must match the live battle ('+choice+')');
}
const won=play(11);assert(won.result.win,'A strong army beats a starter village: '+won.result.destruction);
assert.equal(won.result.wallet.gold,6000,'75 percent of the wallet');assert.equal(won.result.wallet.elixir,3000);
const minedGold=won.result.destroyed.filter(id=>defender.buildings.find(b=>b.id===id).type==='goldmine').length*300;
assert.equal(won.result.mined.gold,minedGold,'Mine contents are stolen only when the mine is destroyed');
assert.equal(won.result.gold,6000+minedGold);

// A destroyed mine hands over its stored gold even without winning.
const mineOnly=clone(defender);mineOnly.army={warrior:0,archer:0,giant:0};
const probe=buildRaid(mineOnly,1),mine=probe.buildings.find(b=>b.type==='goldmine');assert.equal(mine.stored,300);

// Settling: defender loses only what was taken, bank untouched, new work kept; attacker gets survivors and loot.
const after=clone(defender);after.buildings.push({id:'new-since-snapshot',type:'cottage',x:0,y:0,level:1});
applyToDefender(after,won.result);
assert.equal(after.gold,2000);assert.equal(after.bankGold,500);assert(after.buildings.some(b=>b.id==='new-since-snapshot'&&!b.ruined));
for(const id of won.result.destroyed){const b=after.buildings.find(v=>v.id===id);assert(b.ruined&&b.hp===0);assert(!after.citizens.some(c=>c.job===id));}
for(const id of won.result.hall)assert.equal(after.buildings.find(v=>v.id===id).hp,TOWN_HALL_FLOOR);
assert.equal(after.army.warrior,defender.army.warrior-won.result.defenders.warrior);
const server=clone(won.before);applyToAttacker(server,won.result);
const client=clone(won.g.state);returnSurvivors(client,won.result);
assert.deepEqual(client.army,server.army,'Live client and server agree on the army left');assert.equal(client.gold,server.gold);

// A disconnect still fights to the end and takes the loot, never the optional destruction. No deployment means no raid.
const cut=replayRaid({attacker:won.before,defender,taking:won.taking,seed:11,actions:won.log.filter(a=>a[0]==='d')});
assert(cut&&cut.choice!=='continue');
assert.equal(replayRaid({attacker:won.before,defender,taking:won.taking,seed:11,actions:[]}),null);
// Invented deployments are ignored.
const cheat=replayRaid({attacker:won.before,defender,taking:{warrior:1},seed:3,actions:Array.from({length:50},()=>['d','giant',.1,.5,0])});
assert.equal(cheat,null);
console.log(`Passed player raids: live battle matches server replay, loot and mine theft, damage settlement, disconnects (won with ${won.result.destruction}% destroyed).`);
