// Raids on other players' villages. The browser plays the battle and the server replays the same inputs with this
// same file, so only what the replay produces is ever taken from or given to a village.
import {Game,BUILDINGS,TROOPS,TUTORIAL,CAMPAIGN,PVP_STEP,TOWN_HALL_FLOOR,CIVILIAN_HP} from './game.js';

export const PVP={
  seconds:180,          // battle clock
  countdown:30,         // warning before the battle starts
  margin:3,             // open ground around the defender's village, in tiles
  hallFloorStart:400,   // a broken Town Hall can still be raided
  townHallRange:1,      // "similar level": at most one level apart
  shieldMs:6*3600000,cooldownMs:24*3600000,cancelMs:10*60000,
  trophies:20
};

// A read-only Game around a stored village, so its rules (health, staffing, defence roster) can be reused.
export function villageView(state){const g=Object.create(Game.prototype);Object.assign(g,{state,battle:null,listeners:[],eventListeners:[],save(){},notify(){},event(){}});return g;}

export function practiceWon(state){return !!state&&CAMPAIGN.every((_,i)=>state.completed?.[i]);}
export function raidUnlocked(state){return practiceWon(state)&&villageView(state).settlementReady();}
export function canBeRaided(state){return !!state?.villageNamed&&state.tutorial>=TUTORIAL.length-2&&state.buildings?.some(b=>b.type==='townhall'&&!b.ruined&&!b.constructingUntil);}
export function townHall(state){return villageView(state).townHallLevel();}
export function similarTownHall(a,b){return Math.abs(townHall(a)-townHall(b))<=PVP.townHallRange;}
export function lootPreview(state){return{gold:Math.floor(state.gold||0),elixir:Math.floor(state.elixir||0)};}

export function seededRandom(seed){let a=seed>>>0;return()=>{a=(a+0x6D2B79F5)>>>0;let t=a;t=Math.imul(t^(t>>>15),t|1);t^=t+Math.imul(t^(t>>>7),t|61);return((t^(t>>>14))>>>0)/4294967296;};}

const standing=b=>!b.ruined&&!b.queued&&!b.demolishing&&!b.constructingUntil;

// Posts spread as far from one another as the open ground allows.
function guardPosts(rect,buildings,count){
  const open=[],step=1/16,pad=.035;
  for(let y=rect.y0+pad;y<=rect.y1-pad;y+=step/2)for(let x=rect.x0+pad;x<=rect.x1-pad;x+=step/2)if(!buildings.some(b=>{const h=(BUILDINGS[b.type].size||2)/32+.012;return Math.abs(b.x-x)<h&&Math.abs(b.y-y)<h;}))open.push({x,y,near:Infinity});
  const posts=[];
  while(posts.length<count&&open.length){
    let best=0;if(posts.length)for(let i=1;i<open.length;i++)if(open[i].near>open[best].near+1e-12)best=i;
    const [post]=open.splice(best,1);posts.push(post);
    for(const p of open)p.near=Math.min(p.near,(p.x-post.x)**2+(p.y-post.y)**2);
  }
  return posts;
}

// Turn a stored village into a battlefield. One battle unit is 16 village tiles.
export function buildRaid(defender,seed){
  const view=villageView(defender),size=view.villageSize(),M=PVP.margin,unit=16,at=tiles=>(tiles+M)/unit;
  const buildings=defender.buildings.filter(b=>b.type!=='wall'&&Object.hasOwn(BUILDINGS,b.type)&&standing(b)).map((b,i)=>{
    const half=(BUILDINGS[b.type].size||2)/2,max=view.maxHealth(b),hp=Math.max(b.type==='townhall'?PVP.hallFloorStart:1,Math.round(view.health(b)));
    return{id:`enemy-${i}`,refId:b.id,type:b.type,faction:'enemy',level:b.level||1,x:at(b.x+half),y:at(b.y+half),hp,startHp:hp,maxHp:Math.max(max,hp),cooldown:1,dead:false,
      armed:view.buildingOperational(b),damageScale:1+.25*((b.level||1)-1),stored:BUILDINGS[b.type].production?Math.floor(b.stored||0):0};
  });
  const zone={rect:{x0:at(0),y0:at(0),x1:at(size),y1:at(size)},thick:.012};
  const border=defender.buildings.find(b=>b.type==='wall'&&b.perimeter&&standing(b));
  let wall=null;
  if(border&&view.health(border)>0){// A player wall fights at its full strength.
    const hp=Math.max(1,Math.round(view.health(border)));
    wall={id:'enemy-wall',refId:border.id,type:'wall',isWall:true,faction:'enemy',level:border.level||1,rect:zone.rect,thick:zone.thick,x:at(size/2),y:at(size/2),hp,startHp:hp,maxHp:Math.max(hp,Math.round(view.maxHealth(border))),dead:false};}
  const hall=buildings.find(b=>b.type==='townhall'),centre=hall||{x:at(size/2),y:at(size/2)};
  const roster=view.defenseRoster({...defender.army}).troops;
  const troops=['giant','warrior','archer'].flatMap(type=>Array(roster[type]||0).fill(type));
  const posts=guardPosts(zone.rect,buildings,troops.length);
  const defenders=troops.map((troop,i)=>{const d=TROOPS[troop],{x,y}=posts[i]||centre;
    return{id:`defender-${i}`,type:troop==='archer'?'slinger':'goblin',troop,appearance:troop,displayName:`${d.name} defender`,roleName:d.name,variant:i%3,faction:'enemy',x,y,homeX:x,homeY:y,hp:d.hp,maxHp:d.hp,damage:d.damage,speed:d.speed,range:d.range,vx:0,vy:0,heading:0,moving:false,walkCycle:i,cooldown:.6+(i%7)*.12,target:null,dead:false};});
  const civilians=(defender.citizens||[]).slice(0,8).map((c,i)=>{const angle=i*1.7+.4,x=centre.x+Math.cos(angle)*.2,y=centre.y+Math.sin(angle)*.2;
    return{id:`civilian-${i}`,refId:c.id,type:'civilian',faction:'enemy',x,y,homeX:x,homeY:y,hp:CIVILIAN_HP,maxHp:CIVILIAN_HP,vx:0,vy:0,heading:0,moving:false,travel:0,spriteVariant:i%6,face:1,facing:'front',state:'working',delay:.8+(i*37%10)/10*6.4,dead:false};});
  const loot=lootPreview(defender),name=String(defender.name||'').replace(/[^\p{L}\p{M}\p{N} '\u2019-]/gu,'').slice(0,24)||'Rival village';
  return{pvp:true,field:(size+2*M)/unit,zone,wall,buildings,defenders,civilians,defendersRemaining:defenders.length,
    enemy:{id:'pvp',name,faction:name,factionTitle:name,region:'Rival village',gold:loot.gold,elixir:loot.elixir,trophies:PVP.trophies,power:1},
    rng:seededRandom(seed),step:0,acc:0,log:[],patrolTime:0,phase:'scout',units:[],projectiles:[],effects:[],lootFraction:1,timeLeft:PVP.seconds,elapsed:0,destruction:0,stars:0,status:'active',result:null,deployed:0,hadDeployment:false};
}

function mount(game,battle,taking,staying){
  Object.assign(battle,{available:{...taking},departed:{...taking},homeStaying:{...staying}});
  game.battle=battle;
  const settle=list=>{for(const u of list){const p=game.nearestCombatGround(u.x,u.y,game.fighterRadius(u));u.x=u.homeX=p.x;u.y=u.homeY=p.y;}};
  settle(battle.defenders);settle(battle.civilians);game.keepGuardsInside(battle.defenders);
}

// Feed recorded inputs into a battle up to the step it has reached. Returns the next unread input.
export function applyActions(view,list,index){
  const b=view.battle,stepOf=a=>a[a.length-1];
  while(b.status==='active'&&index<list.length&&Array.isArray(list[index])&&stepOf(list[index])<=b.step){
    const a=list[index++];
    if(a[0]==='d')view.deploy(String(a[1]),Number(a[2]),Number(a[3]));
    else if(a[0]==='c'&&(a[1]==='leave'||a[1]==='continue'))view.chooseObjective(a[1]);
    else if(a[0]==='e'&&!b.paused)view.finishBattle();
  }
  return index;
}

// The defender's live view of an attack on their village: the same battle, driven by the attacker's inputs.
export function watchRaid(defender,taking,seed,forward=()=>{}){
  const view=villageView({army:{warrior:0,archer:0,giant:0,...taking},buildings:[],citizens:[],stats:{},tutorial:TUTORIAL.length});
  view.event=(type,data)=>{if(!['battleStart','battleEnd','pvpAction'].includes(type))forward(type,data);};
  const battle=buildRaid(defender,seed);battle.spectator=true;mount(view,battle,view.state.army&&{...view.state.army},{});view.beginDeployment();
  return view;
}

// Start a raid inside the attacker's game. `taking` is the army that marches.
export function startRaid(game,defender,taking,seed){
  if(game.battle?.status==='active')return game.result(false,'A battle is already in progress.');
  const plan=game.planExpedition(taking);if(!plan.ok)return game.result(false,plan.errors[0]);
  const battle=buildRaid(defender,seed);
  mount(game,battle,plan.taking,plan.staying);
  const settle=(list,field)=>{for(const u of list){const p=game.nearestCombatGround(u.x,u.y,game.fighterRadius(u));u.x=p.x;u.y=p.y;if(field){u.homeX=p.x;u.homeY=p.y;}}};
  game.save();game.event('battleStart',{battle});game.notify();
  return game.result(true,'Scout the village, then place your first troop.');
}

// Replay recorded inputs. Actions: ['d',type,x,y,step], ['c','leave'|'continue',step], ['e',step].
export function replayRaid({attacker,defender,taking,seed,actions}){
  const view=villageView(JSON.parse(JSON.stringify(attacker)));
  if(!startRaid(view,defender,taking,seed).ok)return null;
  view.beginDeployment();
  const b=view.battle,list=Array.isArray(actions)?actions.slice(0,600):[];
  let i=0;
  const limit=Math.round(PVP.seconds/PVP_STEP)+10;
  while(b.status==='active'){
    i=applyActions(view,list,i);
    if(b.status!=='active')break;
    if(b.phase!=='combat')break;                 // nobody was ever placed
    if(b.paused){view.chooseObjective('leave');continue;} // an absent attacker takes the loot, never the destruction
    if(b.step>limit){view.finishBattle();break;}
    view.stepPvp();
  }
  if(!b.deployed)return null;
  if(b.status==='active')view.finishBattle();
  return b.result;
}

// Only what the defender still has can be taken: they may have spent, banked or collected while the battle ran.
export function limitLoot(result,state){
  const out={...result,wallet:{...result.wallet},mined:{...result.mined}},buildings=Array.isArray(state?.buildings)?state.buildings:[];
  for(const [resource,type] of [['gold','goldmine'],['elixir','elixir']]){
    out.wallet[resource]=Math.min(result.wallet[resource],Math.max(0,Math.floor(state?.[resource]||0)));
    const held=buildings.filter(b=>b.type===type&&result.destroyed.includes(b.id)).reduce((n,b)=>n+Math.max(0,Math.floor(b.stored||0)),0);
    out.mined[resource]=Math.min(result.mined[resource],held);
    out[resource]=out.wallet[resource]+out.mined[resource];
  }
  return out;
}

const add=(state,key,n,cap)=>{state[key]=Math.max(state[key]||0,Math.min(cap,(state[key]||0)+n));};

// What the raid does to the attacker: troops that fell stay dead, survivors come home, loot arrives.
export function applyToAttacker(state,result){
  const view=villageView(state);
  for(const type of Object.keys(TROOPS))state.army[type]=Math.max(0,(state.army[type]||0)-(result.lost[type]||0));
  add(state,'gold',result.gold,view.capacity());add(state,'elixir',result.elixir,view.capacity());
  state.trophies=(state.trophies||0)+result.trophies;
}
// The same, for an attacker whose live game already removed every deployed soldier.
export function returnSurvivors(state,result){
  const view=villageView(state);
  for(const type of Object.keys(TROOPS))state.army[type]=(state.army[type]||0)+(result.survivors[type]||0);
  add(state,'gold',result.gold,view.capacity());add(state,'elixir',result.elixir,view.capacity());
  state.trophies=(state.trophies||0)+result.trophies;
}

// What the raid does to the defender. Applied as changes, so anything they built meanwhile is kept.
export function applyToDefender(state,result){
  const view=villageView(state),find=id=>state.buildings.find(b=>b.id===id);
  const ruin=b=>{b.ruined=true;b.hp=0;b.stored=0;b.constructingUntil=0;b.upgradingUntil=0;b.upgradingStartedAt=0;b.queued=false;b.upgradeQueued=false;(state.citizens||[]).forEach(c=>{if(c.job===b.id)c.job=null;});state.jobQueue=(state.jobQueue||[]).filter(j=>j.id!==b.id);};
  for(const id of result.destroyed){const b=find(id);if(b&&!b.ruined&&b.type!=='townhall')ruin(b);}
  for(const id of result.hall){const b=find(id);if(b){b.hp=TOWN_HALL_FLOOR;}}
  for(const hit of result.damaged){const b=find(hit.id);if(!b||b.ruined||result.hall.includes(hit.id))continue;b.hp=Math.max(b.type==='townhall'?TOWN_HALL_FLOOR:1,Math.round(view.health(b)-hit.lost));}
  if(result.wall&&result.wall.fraction>0){const b=find(result.wall.id);if(b&&!b.ruined){const hp=Math.round(view.health(b)-view.maxHealth(b)*result.wall.fraction);if(hp<=0)ruin(b);else b.hp=hp;}}
  state.gold=Math.max(0,(state.gold||0)-result.wallet.gold);state.elixir=Math.max(0,(state.elixir||0)-result.wallet.elixir);
  for(const type of Object.keys(TROOPS))state.army[type]=Math.max(0,(state.army[type]||0)-(result.defenders[type]||0));
  if(result.citizens.length)state.citizens=(state.citizens||[]).filter(c=>!result.citizens.includes(c.id));
}
