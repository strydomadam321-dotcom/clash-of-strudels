// Guards for problems found in the December 2026 code review: tampered villages, one bad village spoiling raids
// for everyone, loot that is no longer there, repeated settlement, away soldiers, saved wins and one tab at a time.
import assert from 'node:assert/strict';
import http from 'node:http';
import {createRequire} from 'node:module';
import {Game,BUILDINGS,SAVE_KEY,UNREADABLE_KEY,wipeOldWorld} from '../js/game.js';
import {limitLoot} from '../js/pvp.js';
import {createPlayLock,PLAY_KEY} from '../js/play-lock.js';
const require=createRequire(import.meta.url);
const {memoryStore}=require('../server/store.cjs'),{createApi,validateVillage}=require('../server/api.cjs'),{BUILDING_TYPES}=require('../server/village.cjs');
const saves=new Map();globalThis.localStorage={getItem:k=>saves.get(k)??null,setItem:(k,v)=>saves.set(k,v),removeItem:k=>saves.delete(k)};
const clone=x=>JSON.parse(JSON.stringify(x));
let clock=1800000000000;const realNow=Date.now,realError=console.error;Date.now=()=>clock;console.error=()=>{};
function village(name,army={warrior:8,archer:4,giant:1}){saves.clear();const g=new Game();g.chooseGuide('rowan');g.setVillageName(name);assert(g.command('$sudo skip-tutorial').ok);for(let i=0;i<5;i++)g.state.completed[i]=3;g.state.army={...army};g.state.gold=8000;g.state.elixir=4000;return g.state;}

try{
  // ---- the server only keeps villages shaped like villages
  assert.deepEqual([...BUILDING_TYPES].sort(),Object.keys(BUILDINGS).sort(),'server/village.cjs lists every building type');
  assert(validateVillage(clone(new Game().fresh())),'a brand new village is accepted');
  const good=village('Alice Keep');assert(validateVillage(clone(good)),'a played village is accepted');
  const busy=clone(good);busy.buildings[0].hp=null;busy.buildings[1].ruined=true;busy.queue=[{id:'q',type:'giant',readyAt:clock}];busy.pendingWin={index:0,gold:1,elixir:1,trophies:0,stars:1};busy.away={warrior:1};
  assert(validateVillage(busy));
  const broken=change=>{const s=clone(good);change(s);return validateVillage(s);};
  assert.equal(broken(s=>s.buildings[0].level='<img src=x onerror=alert(1)>'),null);
  assert.equal(broken(s=>s.buildings.push(null)),null);
  assert.equal(broken(s=>s.citizens.push(null)),null);
  assert.equal(broken(s=>s.buildings[0].type='constructor'),null);
  assert.equal(broken(s=>s.name='<b>hi</b>'),null);
  assert.equal(broken(s=>s.settings={sound:true,note:'<script>'}),null);
  assert.equal(broken(s=>s.army=null),null);

  // ---- only what is still there can be taken
  const result={wallet:{gold:1000,elixir:500},mined:{gold:300,elixir:0},gold:1300,elixir:500,destroyed:['m']};
  const limited=limitLoot(result,{gold:200,elixir:900,buildings:[{id:'m',type:'goldmine',stored:0}]});
  assert.deepEqual([limited.gold,limited.elixir,limited.wallet.gold,limited.mined.gold],[200,500,200,0]);
  assert.equal(result.gold,1300,'the replayed result itself is not rewritten');

  // ---- raid API
  const store=memoryStore();let app,url;
  const srv=http.createServer(async(req,res)=>{if(!await app.handle(req,res,new URL(req.url,'http://x'))){res.writeHead(404);res.end();}});
  await new Promise(r=>srv.listen(0,'127.0.0.1',r));url='http://127.0.0.1:'+srv.address().port;app=createApi({store,providers:{},publicUrl:url,now:()=>clock});
  let people=0;
  async function account(name,state){const u=await store.upsertUser({provider:'neon',sub:'s'+(people++),username:name,avatar:null});const token=(name+'x'.repeat(40)).slice(0,40);await store.createSession(u.id,token,clock+1e11);await store.putVillage(u.id,clone(state),null);
    const call=async(path,body,method)=>{const r=await fetch(url+path,{method:method||(body?'POST':'GET'),headers:{cookie:'cos_sid='+token,...(body?{'Content-Type':'application/json',Origin:url}:{})},body:body?JSON.stringify(body):undefined});return{status:r.status,...await r.json()};};
    return{id:u.id,call,village:()=>store.getVillage(u.id)};}
  try{
    const a=await account('alice',village('Alice Keep')),b=await account('bob',village('Bob Hollow')),c=await account('carol',village('Carol Rest'));
    // Villages stored before the checks existed are skipped, never passed on and never fatal.
    const nasty=village('Mallory');nasty.buildings.find(v=>v.type==='townhall').level='<img src=x>';const m=await account('mallory',nasty);
    const hollow=village('Hollow');hollow.buildings=[null];await account('hollow',hollow);
    const trap=village('Trap');trap.citizens=[null];const t=await account('trap',trap);
    let list=await a.call('/api/pvp/list',{});assert.equal(list.status,200);assert.deepEqual(list.villages.map(v=>v.name).sort(),['Bob Hollow','Carol Rest']);
    for(const bad of[m,t])assert.equal((await a.call('/api/pvp/start',{defenderId:bad.id,taking:{warrior:1}})).status,409);
    assert.equal((await a.call('/api/village',{state:nasty,baseUpdatedAt:(await a.village()).updatedAt},'PUT')).status,422);
    // A raid that cannot be replayed is dropped instead of failing everybody's requests.
    await store.createRaid({id:'00000000-0000-0000-0000-000000000001',attackerId:c.id,defenderId:t.id,status:'active',createdAt:clock,beginsAt:clock,endedAt:0,data:{attackerName:'Carol',defenderName:'Trap',taking:{warrior:1},seed:1,attacker:clone((await c.village()).state),snapshot:clone(trap),actions:[['d','warrior',.09,.5,0]]}});
    clock+=10*60000;assert.equal((await b.call('/api/pvp/status')).status,200);assert.equal((await store.getRaid('00000000-0000-0000-0000-000000000001')).status,'cancelled');

    // Soldiers away on a raid are not at home to be copied as defenders.
    const out=await a.call('/api/pvp/start',{defenderId:b.id,taking:{warrior:8,archer:4}});assert.equal(out.status,200);
    clock+=31000;assert.equal((await a.call('/api/pvp/begin',{raidId:out.raidId})).status,200);
    const hit=await c.call('/api/pvp/start',{defenderId:a.id,taking:{warrior:2}});clock+=31000;
    const begun=await c.call('/api/pvp/begin',{raidId:hit.raidId});assert.equal(begun.status,200);assert.deepEqual([begun.defender.army.warrior,begun.defender.army.archer,begun.defender.army.giant],[0,0,1]);

    // A restart between paying one village and the other does not pay the first one twice.
    const actions=[['d','warrior',.09,.5,0]];
    const real=store.putVillage.bind(store);let writes=0;
    store.putVillage=async(...args)=>{if(++writes===2)throw new Error('restart');return real(...args);};
    assert.equal((await c.call('/api/pvp/finish',{raidId:hit.raidId,actions})).status,500);
    store.putVillage=real;const paid=clone((await c.village()).state);
    const done=await c.call('/api/pvp/finish',{raidId:hit.raidId,actions:[]});assert.equal(done.status,200);
    const after=(await c.village()).state;
    assert.deepEqual([after.gold,after.army,after.raidSeq],[paid.gold,paid.army,paid.raidSeq]);assert.equal((await a.village()).state.raidSeq,1);
    assert(done.previous>0&&done.updatedAt>=done.previous,'the browser is told which saved copy was settled');
    // The list of settled raids is the server's: a browser cannot drop it.
    const mine=await c.village(),sent=clone(mine.state);delete sent.raidsSettled;
    assert.equal((await c.call('/api/village',{state:sent,baseUpdatedAt:mine.updatedAt},'PUT')).status,200);assert.equal((await c.village()).state.raidsSettled.length,1);
  }finally{srv.close();}

  // ---- a win is kept when the page closes on the loot choice
  const state=village('Reload Keep',{warrior:30,archer:10,giant:4});state.camps={};state.completed={};
  saves.set(SAVE_KEY,JSON.stringify(state));const g=new Game();assert(g.startBattle(0,{warrior:12,archer:6,giant:2}).ok);g.beginDeployment();
  for(const type of['warrior','archer','giant'])for(let i=0;g.battle.available[type];i++)assert(g.deploy(type,.09,.2+(i%12)*.05).ok||g.deploy(type,.9,.2+(i%12)*.05).ok);
  for(let i=0;i<6000&&!g.battle.paused&&g.battle.status==='active';i++)g.tickBattle(.05);
  assert(g.battle.paused&&g.battle.objective,'the Town Hall broke');
  const kept=JSON.parse(saves.get(SAVE_KEY));assert(kept.pendingWin?.stars>=1&&kept.pendingWin.gold>0);
  const before={gold:kept.gold,wins:kept.stats.wins};
  const again=new Game();assert.equal(again.state.completed[0],kept.pendingWin.stars);assert.equal(again.state.stats.wins,before.wins+1);assert(again.state.gold>before.gold);
  assert(again.recovered&&!again.state.pendingWin&&!again.state.afield&&!again.state.away);assert(again.state.camps[0].broken);
  const third=new Game();assert.equal(third.state.stats.wins,before.wins+1,'paid once only');

  // ---- time in a background tab still counts
  const idle=new Game();const mineB=idle.state.buildings.find(v=>v.type==='goldmine');mineB.stored=0;idle.catchUp(60);assert(mineB.stored>=400);

  // ---- a save that will not open is kept and never written over
  for(const raw of['{not json',JSON.stringify({epoch:1,version:3}),(()=>{const s=village('Dented');s.citizens=[null];return JSON.stringify(s);})()]){
    saves.clear();saves.set(SAVE_KEY,raw);wipeOldWorld();const broke=new Game();
    assert(broke.unreadable,'flagged');broke.save();broke.tick(10);assert.equal(saves.get(SAVE_KEY),raw,'left as it was');assert.equal(saves.get(UNREADABLE_KEY),raw,'copied');
    new Game();assert.equal(saves.get(UNREADABLE_KEY+'-2'),undefined,'one copy of the same text');
    saves.set(SAVE_KEY,raw+' ');new Game();assert.equal(saves.get(UNREADABLE_KEY),raw,'an earlier copy is not replaced');assert.equal(saves.get(UNREADABLE_KEY+'-2'),raw+' ');
  }
  saves.clear();assert.equal(new Game().unreadable,false,'a first visit is not a damaged save');

  // ---- the newest tab plays, older ones stop
  const shared=new Map(),tabs=[];const storage={getItem:k=>shared.get(k)??null,setItem:(k,v)=>{shared.set(k,v);}};
  const open=id=>{const on={},tab={taken:0};tab.lock=createPlayLock({id,storage,target:{addEventListener:(type,fn)=>on[type]=fn},onTaken:()=>tab.taken++});tab.on=on;tabs.push(tab);return tab;};
  const first=open('one'),second=open('two');first.on.storage({key:PLAY_KEY,newValue:shared.get(PLAY_KEY)});first.on.focus();
  assert.equal(first.taken,1);assert.equal(first.lock.held(),false);second.on.focus();assert.equal(second.taken,0);assert(second.lock.held());
  console.log('Passed village checks, raid isolation, loot limits, single settlement, away soldiers, kept wins, background time and one tab.');
}finally{Date.now=realNow;console.error=realError;}
