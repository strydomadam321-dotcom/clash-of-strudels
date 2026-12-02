// The raid API end to end with two accounts on the in-memory store: matching, warning countdown, replayed settlement,
// shield and cooldown, protection from out-of-date saves, and abandoned raids.
import assert from 'node:assert/strict';
import http from 'node:http';
import {createRequire} from 'node:module';
import {Game} from '../js/game.js';
import {startRaid,PVP} from '../js/pvp.js';
const require=createRequire(import.meta.url);
const {memoryStore}=require('../server/store.cjs'),{createApi}=require('../server/api.cjs');
const saves=new Map();globalThis.localStorage={getItem:k=>saves.get(k)??null,setItem:(k,v)=>saves.set(k,v),removeItem:k=>saves.delete(k)};
const clone=x=>JSON.parse(JSON.stringify(x));
let clock=1800000000000;const realNow=Date.now;Date.now=()=>clock;
function village(name,army){saves.clear();const g=new Game();g.chooseGuide('rowan');g.setVillageName(name);assert(g.command('$sudo skip-tutorial').ok);for(let i=0;i<5;i++)g.state.completed[i]=3;g.state.army=army;g.state.gold=8000;g.state.elixir=4000;return g.state;}

const store=memoryStore();let app,publicUrl;
const srv=http.createServer(async(req,res)=>{if(!await app.handle(req,res,new URL(req.url,'http://x'))){res.writeHead(404);res.end();}});
await new Promise(r=>srv.listen(0,'127.0.0.1',r));publicUrl='http://127.0.0.1:'+srv.address().port;app=createApi({store,providers:{},publicUrl,now:()=>clock});
async function account(name,state){const u=await store.upsertUser({provider:'neon',sub:name,username:name,avatar:null});const token=(name+'x'.repeat(40)).slice(0,40);await store.createSession(u.id,token,clock+1e11);const first=await store.putVillage(u.id,clone(state),null);
  const call=async(path,body,method)=>{const r=await fetch(publicUrl+path,{method:method||(body?'POST':'GET'),headers:{cookie:'cos_sid='+token,...(body?{'Content-Type':'application/json',Origin:publicUrl}:{})},body:body?JSON.stringify(body):undefined});return{status:r.status,...await r.json()};};
  return{id:u.id,call,updatedAt:first.updatedAt,village:async()=>(await store.getVillage(u.id))};}
try{
  const a=await account('alice',village('Alice Keep',{warrior:24,archer:16,giant:4})),b=await account('bob',village('Bob Hollow',{warrior:4,archer:2,giant:0}));
  assert.equal((await fetch(publicUrl+'/api/pvp/status')).status,401);
  let r=await a.call('/api/pvp/find',{});if(!r.target)console.log('FIND',JSON.stringify(r));assert.equal(r.target.name,'Bob Hollow');assert.equal(r.target.loot.gold,8000);
  r=await a.call('/api/pvp/start',{defenderId:b.id,taking:{warrior:999}});assert.equal(r.status,422);
  r=await a.call('/api/pvp/start',{defenderId:a.id,taking:{warrior:1}});assert.equal(r.status,409);
  const taking={warrior:12,archer:8,giant:3};r=await a.call('/api/pvp/start',{defenderId:b.id,taking});assert.equal(r.status,200);assert.equal(r.beginsIn,30);const raidId=r.raidId;
  let s=await b.call('/api/pvp/status');assert.equal(s.incoming.attacker,'Alice Keep');assert.equal(s.incoming.beginsIn,30,'The defender is warned');
  r=await b.call('/api/pvp/start',{defenderId:a.id,taking:{warrior:1}});assert.equal(r.status,409);assert.equal(r.error,'under_attack','A village with a raid coming cannot send its own army out');
  assert.equal((await a.call('/api/pvp/begin',{raidId})).error,'early');
  assert.equal((await b.call('/api/pvp/finish',{raidId,actions:[]})).status,404,'Only the attacker may act on a raid');
  // The defender prepares during the warning; the copy is taken afterwards.
  let theirs=await b.village();const prepared=clone(theirs.state);prepared.army.warrior=6;await store.putVillage(b.id,prepared,theirs.updatedAt);
  clock+=31000;r=await a.call('/api/pvp/begin',{raidId});assert.equal(r.status,200);assert.equal(r.defender.army.warrior,6);assert.equal(r.defender.bankGold,undefined,'Bank savings are not sent to the attacker');
  const attackerState=clone((await a.village()).state);
  const live=Object.assign(Object.create(Game.prototype),{state:clone(attackerState),battle:null,listeners:[],eventListeners:[],save(){},notify(){},event(){}});
  assert(startRaid(live,r.defender,r.taking,r.seed).ok);live.beginDeployment();let k=0;for(const [type,n] of Object.entries(r.taking))for(let i=0;i<n;i++){assert(live.deploy(type,.09,.2+(k++%12)*.07).ok);}
  while(live.battle.status==='active'){if(live.battle.paused)live.chooseObjective('leave');else live.stepPvp();}
  // The defender can follow the attack live; nobody else can.
  assert.equal((await a.call('/api/pvp/actions',{raidId,actions:live.battle.log,step:live.battle.step})).status,200);
  let w=await b.call('/api/pvp/watch',{raidId});assert.equal(w.status,'active');assert.equal(w.step,live.battle.step);assert.equal(w.actions.length,live.battle.log.length);assert.equal(w.defender.name,'Bob Hollow');assert(w.seed&&w.taking);
  assert.equal((await b.call('/api/pvp/watch',{raidId,have:true})).defender,undefined);assert.equal((await a.call('/api/pvp/watch',{raidId})).status,404);
  assert.equal((await a.call('/api/pvp/list',{})).villages.find(v=>v.id===b.id).status,'busy');
  // While the attack runs, the attacker cannot save over the village that is about to be settled.
  let mine=await a.village();let put=await a.call('/api/village',{state:mine.state,baseUpdatedAt:mine.updatedAt},'PUT');assert.equal(put.error,'raiding');
  assert.equal((await a.call('/api/pvp/actions',{raidId,actions:live.battle.log})).status,200);
  const before={a:clone((await a.village()).state),b:clone((await b.village()).state)};
  r=await a.call('/api/pvp/finish',{raidId,actions:live.battle.log});assert.equal(r.status,200);assert.equal(r.result.destruction,live.battle.result.destruction);assert.equal(r.result.gold,live.battle.result.gold);assert.equal(r.raidSeq,1);
  const after={a:(await a.village()).state,b:(await b.village()).state};
  assert.equal(after.b.gold,before.b.gold-r.result.wallet.gold);assert(after.a.gold>before.a.gold);assert.equal(after.a.army.warrior,before.a.army.warrior-r.result.lost.warrior);
  assert.equal((await a.call('/api/pvp/finish',{raidId,actions:[]})).result.gold,r.result.gold,'Finishing twice pays once');assert.equal((await a.village()).state.gold,after.a.gold);
  // The defender hears about it, and an old save cannot undo it.
  s=await b.call('/api/pvp/status');assert.equal(s.incoming,null);assert.equal(s.news.length,1);assert.equal(s.news[0].raidSeq,1);assert.equal(s.log[0].attack,false);
  const current=await b.village();put=await b.call('/api/village',{state:before.b,baseUpdatedAt:current.updatedAt},'PUT');assert.equal(put.error,'raided');
  await b.call('/api/pvp/seen',{ids:[s.news[0].id]});assert.equal((await b.call('/api/pvp/status')).news.length,0);
  // Both timers are listed with the time left.
  let row=(await a.call('/api/pvp/list',{})).villages.find(v=>v.id===b.id);assert.equal(row.status,'cooldown');assert(row.seconds>23*3600&&row.seconds<=24*3600);
  const shield=(await b.call('/api/pvp/status')).shield;assert(shield>5.9*3600&&shield<=6*3600);assert.equal((await b.call('/api/pvp/list',{})).shield,shield);
  assert.equal((await a.call('/api/pvp/actions',{raidId,actions:[],step:0})).status,409,'A settled raid takes no more inputs');
  // The one-off clear lifts the shield and the wait but keeps the raid in the log.
  const kept=await store.getRaid(raidId);assert.equal(await store.clearWaits(),1);
  assert.equal((await a.call('/api/pvp/list',{})).villages.find(v=>v.id===b.id).status,'ready');s=await b.call('/api/pvp/status');assert.equal(s.shield,0);assert.equal(s.log.length,1);
  await store.saveRaid(kept);
  // Shield, then the 24-hour wait for the same attacker.
  assert.equal((await a.call('/api/pvp/find',{})).target,null);assert.equal((await a.call('/api/pvp/start',{defenderId:b.id,taking:{warrior:1}})).error,'shielded');
  clock+=PVP.shieldMs+1000;assert.equal((await a.call('/api/pvp/start',{defenderId:b.id,taking:{warrior:1}})).error,'cooldown');
  clock+=PVP.cooldownMs;
  // A cancelled warning leaves both villages alone; an abandoned raid with no troops is dropped.
  const army={warrior:Math.min(1,(await a.village()).state.army.warrior),archer:Math.min(1,(await a.village()).state.army.archer)};
  r=await a.call('/api/pvp/start',{defenderId:b.id,taking:army});assert.equal(r.status,200,r.error);assert.equal((await a.call('/api/pvp/cancel',{raidId:r.raidId})).status,200);
  assert.equal((await b.call('/api/pvp/status')).incoming,null);clock+=PVP.cancelMs+1000;
  r=await a.call('/api/pvp/start',{defenderId:b.id,taking:army});clock+=31000;assert.equal((await a.call('/api/pvp/begin',{raidId:r.raidId})).status,200);
  const untouched=clone((await b.village()).state);clock+=9*60000;await app.sweepRaids();assert.deepEqual((await b.village()).state,untouched);assert.equal((await b.call('/api/pvp/status')).incoming,null);
  // Locked until the practice raids are won.
  const c=await account('carol',{...village('Carol Rest',{warrior:2,archer:0,giant:0}),completed:{}});assert.equal((await c.call('/api/pvp/find',{})).error,'locked');
  console.log('Passed raid API: matching, 30 second warning, preparation, replayed settlement, stale-save protection, shield, cooldown, cancel and abandonment.');
}finally{Date.now=realNow;srv.close();}
