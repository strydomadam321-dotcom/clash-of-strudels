// QA-only village raid simulation. The game does not yet let anyone raid the player's village, so this applies the REAL troop stats and the REAL
// damageBuilding rules to a village to see how its structures hold. Used by development-tests/raid-sim.html and test-raid-sim.mjs.
import {TROOPS,BUILDINGS,borderGate,TOWN_HALL_FLOOR} from '../js/game.js';

const TILES_PER_BATTLE_UNIT=16;           // combat uses a 0..1 battlefield; the village is 16 tiles wide
const ATTACK_COOLDOWN=.85;                // same cadence as live combat (friendly strikes)
export const raidVillage=(game,{tier=1,gate={side:'south',ratio:.5}}={})=>{
  const b=(id,type,x,y,level=1)=>({id,type,x,y,level,stored:0,constructingUntil:0,upgradingUntil:0});
  game.state.citizens=[];game.state.gold=0;game.state.elixir=0;
  game.state.buildings=[b('hall','townhall',7,6),b('hut','builderhut',10,9),b('mine','goldmine',4,5),b('well','elixir',11,4),b('storage','storage',3,9),b('cannon','cannon',6,11),b('tower','archertower',10,12),
    {...b('wall','wall',-1,-1,tier),perimeter:{gate}}];
  return game.state.buildings;
};
export function createRaid(game,{giants=10,archers=20,defenses=false}={}){
  const n=game.villageSize(),units=[];
  for(let i=0;i<giants;i++)units.push({id:`g${i}`,type:'giant',x:3+i*(10/Math.max(1,giants-1)),y:n+2.4+(i%2)*.7,hp:TROOPS.giant.hp,maxHp:TROOPS.giant.hp,cd:i*.05,dead:false});
  for(let i=0;i<archers;i++)units.push({id:`a${i}`,type:'archer',x:2+i*(12/Math.max(1,archers-1)),y:n+4.2+(i%3)*.8,hp:TROOPS.archer.hp,maxHp:TROOPS.archer.hp,cd:i*.04,dead:false});
  return{time:0,units,defenses,log:{wallStart:null,wallHalf:null,wallBreach:null,hallFloor:null,firstLoss:null,wallHits:0,events:[]},done:false};
}
const speedOf=u=>TROOPS[u.type].speed*TILES_PER_BATTLE_UNIT,rangeOf=u=>TROOPS[u.type].range*TILES_PER_BATTLE_UNIT;
const sizeOf=b=>BUILDINGS[b.type].size;
function nearestWallPoint(n,u){return{x:Math.max(0,Math.min(n,u.x)),y:Math.max(0,Math.min(n,u.y))};}
export function stepRaid(game,raid,dt){
  if(raid.done)return raid;const n=game.villageSize(),buildings=game.state.buildings,wall=buildings.find(b=>b.perimeter),log=raid.log;
  raid.time+=dt;
  const alive=raid.units.filter(u=>!u.dead);
  for(const u of alive){
    u.cd-=dt;
    const wallUp=wall&&!wall.ruined;
    let target,dist,tx,ty;
    if(wallUp){const p=nearestWallPoint(n,u);tx=p.x;ty=p.y;dist=Math.hypot(tx-u.x,ty-u.y);target=wall;}
    else{const live=buildings.filter(b=>!b.perimeter&&!b.ruined&&!(b.type==='townhall'&&game.health(b)<=TOWN_HALL_FLOOR));
      if(!live.length){u.state='idle';continue;}
      // giants go for defenses first, everyone else for the nearest structure
      const pool=u.type==='giant'&&live.some(b=>BUILDINGS[b.type].damage)?live.filter(b=>BUILDINGS[b.type].damage):live;
      target=pool.reduce((best,b)=>{const d=Math.hypot(b.x+sizeOf(b)/2-u.x,b.y+sizeOf(b)/2-u.y);return!best||d<best.d?{b,d}:best;},null).b;
      tx=target.x+sizeOf(target)/2;ty=target.y+sizeOf(target)/2;dist=Math.max(0,Math.hypot(tx-u.x,ty-u.y)-sizeOf(target)/2);}
    u.target=target.id;u.aim={x:tx,y:ty};
    if(dist>rangeOf(u)){const d=Math.hypot(tx-u.x,ty-u.y)||1,step=Math.min(speedOf(u)*dt,dist-rangeOf(u)*.9);u.x+=(tx-u.x)/d*step;u.y+=(ty-u.y)/d*step;u.state='walk';}
    else{u.state='attack';if(u.cd<=0){u.cd=ATTACK_COOLDOWN;u.flash=.2;
      if(target.perimeter){if(log.wallStart===null)log.wallStart=raid.time;log.wallHits++;}
      const r=game.damageBuilding(target.id,TROOPS[u.type].damage);
      if(target.perimeter){const frac=game.health(target)/game.maxHealth(target);if(log.wallHalf===null&&frac<=.5)log.wallHalf=raid.time;if(log.wallBreach===null&&target.ruined)log.wallBreach=raid.time;}
      if(target.type==='townhall'&&r.objective&&log.hallFloor===null)log.hallFloor=raid.time;}}
    if(u.flash>0)u.flash-=dt;
  }
  if(raid.defenses){
    for(const d of buildings.filter(b=>BUILDINGS[b.type].damage&&!b.ruined&&!b.constructingUntil)){
      d.cool=(d.cool??0)-dt;if(d.cool>0)continue;
      const range=BUILDINGS[d.type].range*TILES_PER_BATTLE_UNIT,cx=d.x+sizeOf(d)/2,cy=d.y+sizeOf(d)/2;
      const tgt=alive.filter(u=>!u.dead&&Math.hypot(u.x-cx,u.y-cy)<=range).sort((a,b)=>Math.hypot(a.x-cx,a.y-cy)-Math.hypot(b.x-cx,b.y-cy))[0];
      if(tgt){d.cool=1.2;tgt.hp-=BUILDINGS[d.type].damage;tgt.hit=.2;if(tgt.hp<=0){tgt.dead=true;if(log.firstLoss===null)log.firstLoss=raid.time;}}
    }
  }
  const hall=buildings.find(b=>b.type==='townhall');
  if(hall&&game.health(hall)<=TOWN_HALL_FLOOR)raid.done=true;
  if(raid.units.every(u=>u.dead))raid.done=true;
  if(raid.time>240)raid.done=true;
  return raid;
}
export function runRaid(game,opts,dt=.05){const raid=createRaid(game,opts);while(!raid.done)stepRaid(game,raid,dt);return raid;}
