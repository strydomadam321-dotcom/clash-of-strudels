import assert from 'node:assert/strict';
import {Game,BUILDINGS,STARTER_BUILDINGS,TUTORIAL} from '../js/game.js';
globalThis.localStorage={getItem:()=>null,setItem(){}};
const originalRandom=Math.random;Math.random=()=>.5;try{
function ready(index=0){const g=new Game();g.state.guide='rowan';g.state.tutorial=TUTORIAL.length;g.state.army={warrior:8,archer:4,giant:1};g.state.completed={0:3,1:3,2:3,3:3};g.state.buildings=STARTER_BUILDINGS.map((type,i)=>({id:'home-'+i,type,x:i,y:0,level:1,constructingUntil:0}));assert(g.startBattle(index).ok);return g;}
function assertClear(g,u){assert(g.combatGroundFree(u.x,u.y,g.fighterRadius(u)),`${u.type} entered a live building at ${u.x},${u.y}`);}

// A giant prefers a far cannon, but the hall directly on its straight line is solid.
const g=ready();const b=g.battle;
g.beginDeployment();const reserve=b.available.giant;for(const [x,y]of[[-.1,.5],[.5,1.1],[NaN,.5],[Infinity,.5]])assert.equal(g.deploy('giant',x,y).ok,false);assert.equal(b.available.giant,reserve);assert.equal(b.units.length,0);
b.buildings=[{id:'enemy-hall',type:'townhall',x:.48,y:.5,hp:1e6,maxHp:1e6,dead:false,cooldown:1000},{id:'enemy-cannon',type:'cannon',x:.75,y:.5,hp:400,maxHp:400,dead:false,cooldown:1000}];
b.wall.dead=true;b.defenders.forEach(d=>d.dead=true);g.deploy('giant',.15,.5);const giant=b.units[0],cannon=b.buildings[1];giant.hp=giant.maxHp=1e6;
let detour=0,steps=0;for(;steps<3000&&cannon.hp===400;steps++){const old={x:giant.x,y:giant.y};g.tick(.016);assertClear(g,giant);assert(g.combatSegmentFree(old,giant,g.fighterRadius(giant)),'swept giant crossed a lot');detour=Math.max(detour,Math.abs(giant.y-.5));}
assert(cannon.hp<400,'giant failed to reach and strike preferred cannon');assert(detour>.10,'giant did not route around the hall');assert(g.combatDistance(giant,cannon)<=.055);assert(g.combatAttackClear(giant,cannon));
console.log('Giant detoured around hall and attacked cannon from its perimeter',{steps,detour});

// The larger late-game guard roster spawns and patrols outside every live footprint.
const patrol=ready(4),time=patrol.battle.timeLeft;let moving=0,idle=0;
for(const u of patrol.battle.defenders)assertClear(patrol,u);
for(let i=0;i<1800;i++){patrol.tick(1/60);for(const u of patrol.battle.defenders){assertClear(patrol,u);if(u.moving)moving++;else idle++;assert(Number.isFinite(u.vx+u.vy+u.travel));}}
assert.equal(patrol.battle.timeLeft,time);assert(moving>0&&idle>0);assert(patrol.battle.defenders.every(u=>!u.target));
console.log('Scout patrol: all seven guards clear lots, walk and pause; combat clock stays paused');

// Test actual travel on every mission, including defenders chasing through the base.
for(let mission=0;mission<5;mission++){
 const game=ready(mission);game.state.army=mission>=3?{warrior:24,archer:16,giant:4}:{warrior:12,archer:10,giant:6};game.battle.available={...game.state.army};game.beginDeployment(); if(mission===4)game.battle.wall.hp=Math.floor(game.battle.wall.hp*.5); // guards stay behind the fence, so the Archer Fence camp is harder; this suite checks movement only
 for(const [type,count]of Object.entries(game.state.army))for(let i=0;i<count;i++)assert(game.deploy(type,.15,.25+(i%9)*.055).ok);
 let ticks=0;for(;ticks<5000&&game.battle.status==='active';ticks++){game.tick(.025);if(game.battle.paused)game.chooseObjective('continue');for(const unit of [...game.battle.units,...game.battle.defenders])if(!unit.dead)assertClear(game,unit);}
 assert(game.battle.result?.win,'mission did not complete');console.log('Mission',mission,'all fighters remained outside live lots, stars:',game.battle.stars,ticks); // Full-clear balance is covered by test-game at the production 50ms step; this suite verifies navigation at 25ms.
}
// Crowding and 2-second simulation stalls must never push a body through the
// standing closed gate. This physical disk oracle is independent of game LOS.
const crowd=ready(1),cb=crowd.battle;crowd.beginDeployment();cb.available={warrior:20,giant:10,archer:0};cb.defenders=[];cb.civilians=[];cb.buildings=[{id:'enemy-hall',type:'townhall',x:.5,y:.43,hp:1e9,maxHp:1e9,cooldown:1e9}];cb.wall.hp=cb.wall.maxHp=1e9;cb.timeLeft=1e9;
for(let i=0;i<30;i++){assert(crowd.deploy(i<10?'giant':'warrior',.38+(i%10)*.026,.82+Math.floor(i/10)*.025).ok);const u=cb.units.at(-1);u.hp=u.maxHp=1e9;}
function diskOverlap(w,p,r){const{x0,y0,x1,y1}=w.rect,t=w.thick;return [[x0-t,y0-t,x1+t,y0+t],[x0-t,y1-t,x1+t,y1+t],[x0-t,y0+t,x0+t,y1-t],[x1-t,y0+t,x1+t,y1-t]].some(([a,b,c,d])=>{const dx=Math.max(a-p.x,0,p.x-c),dy=Math.max(b-p.y,0,p.y-d);return dx*dx+dy*dy<r*r-1e-12;});}
let checkedBodies=0;for(let tick=0;tick<250;tick++){const before=cb.units.map(u=>({x:u.x,y:u.y}));crowd.tick(tick%17===0?2:.05);cb.units.forEach((u,i)=>{assert(!diskOverlap(cb.wall,u,crowd.fighterRadius(u)),`${u.type} body entered closed gate at tick ${tick}`);assert(u.y>cb.wall.rect.y1,'Crowd changed sides of the standing wall');for(let n=0;n<=20;n++){const p={x:before[i].x+(u.x-before[i].x)*n/20,y:before[i].y+(u.y-before[i].y)*n/20};assert(!diskOverlap(cb.wall,p,crowd.fighterRadius(u)),'Swept crowd body crossed solid wall');}checkedBodies++;});}
assert(cb.wall.hp<1e9,'Crowd failed to reach and attack closed wall');cb.wall.dead=true;cb.wall.hp=0;for(let i=0;i<200;i++)crowd.tick(.05);assert(cb.units.some(u=>crowd.insideWall(u)),'Troops failed to enter after wall destruction');console.log('30 crowded bodies, maximum 2-second Giant steps, closed gate and post-break entry:',checkedBodies,'body checks passed');

}finally{Math.random=originalRandom;}
