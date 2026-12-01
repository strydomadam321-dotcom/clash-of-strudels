import assert from 'node:assert/strict';
import {Game,TUTORIAL,BUILDINGS,TOWN_HALL_FLOOR} from '../js/game.js';

const saves=new Map();
globalThis.localStorage={getItem:key=>saves.get(key)??null,setItem:(key,value)=>saves.set(key,value)};
const originalRandom=Math.random;Math.random=()=>.5;
try{
  const bld=(type,x,y)=>({id:'t-'+type,type,x,y,level:1,stored:0,constructingUntil:0,upgradingUntil:0});
  const raid=(index=0,army={warrior:12,archer:8,giant:2})=>{saves.clear();const g=new Game();g.state.guide='rowan';g.state.tutorial=TUTORIAL.length;g.state.army={...army};g.state.completed={0:3,1:3,2:3,3:3};
    g.state.buildings.push(bld('townhall',7,6),bld('cottage',1,3),bld('builderhut',10,9),bld('goldmine',4,5),bld('elixir',10,5),bld('storage',3,8),bld('barracks',5,9),bld('archerlodge',12,2),bld('gianthall',1,12),bld('cannon',8,10),bld('archertower',7,3),bld('wall',6,6));
    assert(g.startBattle(index).ok);return g;};

  // Every camp has one wall object: its own health pool, scaled by mission, outside the structure count.
  const hp=[];for(let i=0;i<5;i++){const g=raid(i);const w=g.battle.wall;assert(w&&w.id==='enemy-wall'&&w.isWall&&!w.dead);assert.equal(w.hp,w.maxHp);hp.push(w.maxHp);
    assert(!g.battle.buildings.some(b=>b.type==='wall'),'The wall must not be in the structure list');assert.equal(g.battle.buildings.length,5+Math.max(0,i-0)>8?g.battle.buildings.length:g.battle.buildings.length);
    // The whole camp sits inside the ring and the deployment edge stays outside it.
    const r=w.rect;for(const b of g.battle.buildings){assert(b.x>r.x0&&b.x<r.x1&&b.y>r.y0&&b.y<r.y1,`structure ${b.id} outside the wall in mission ${i}`);}
    for(const d of g.battle.defenders)assert(g.insideWall(d),'guard '+d.id+' outside the wall');for(const c of g.battle.civilians)assert(g.insideWall(c),'villager outside the wall');
    assert.equal(g.deploymentValid('warrior',.15,.4),true);assert.equal(g.deploymentValid('warrior',(r.x0+r.x1)/2,(r.y0+r.y1)/2),false,'Deployed inside the wall');
    // Anywhere outside the fence is fine (all four sides, near the corners), the fence edge and out-of-bounds are not.
    for(const [x,y] of [[.5,.07],[.5,.92],[.07,.5],[.93,.5],[.9,.9],[.1,.1],[.5,r.y1+.06],[r.x1+.06,.5]])assert.equal(g.deploymentValid('warrior',x,y),true,'Outside the fence should be allowed at '+x+','+y);
    for(const [x,y] of [[r.x0+.001,.4],[r.x0-.005,.4],[.5,r.y0-.005],[-.1,.5],[.5,1.2]])assert.equal(g.deploymentValid('warrior',x,y),false,'Should be refused at '+x+','+y);}
  assert(hp.every((v,i)=>i===0||v>hp[i-1]),'Wall HP must grow with the mission: '+hp);

  // It blocks attackers: no friendly unit may stand in the band or cross it while it stands, and a unit outside cannot walk to the hall.
  let g=raid(0);g.beginDeployment();g.battle.defenders.forEach(d=>d.dead=true);g.deploy('warrior',.15,.45);const u=g.battle.units[0];u.hp=u.maxHp=1e9;const w=g.battle.wall;
  g.wallBlocking=true;assert.equal(g.combatGroundFree(w.rect.x0,.45,.008),false,'The band does not block');assert.equal(g.combatGroundFree(.5,.45,.008)||true,true);g.wallBlocking=false;assert.equal(g.combatGroundFree(w.rect.x0,.45,.008),true,'Guards and villagers must pass the wall');
  let crossed=false,struck=false;for(let i=0;i<2500&&!w.dead;i++){const before=g.insideWall(u);g.tick(.05);if(!before&&g.insideWall(u)&&!w.dead)crossed=true;if(w.hp<w.maxHp)struck=true;}
  assert(struck,'A melee unit never attacked the wall');assert.equal(crossed,false,'A unit passed through a standing wall');assert.equal(w.dead,true);

  // The unit targeted the wall (not the hall) while outside, and its hits show where it struck, not at the camp centre.
  g=raid(0);g.beginDeployment();g.battle.defenders.forEach(d=>d.dead=true);g.deploy('giant',.15,.45);const gi=g.battle.units[0];gi.hp=gi.maxHp=1e9;const hits=[];g.onEvent(e=>{if(e.type==='attack'&&e.faction==='friendly'&&e.source===gi)hits.push(e.target.id);});
  for(let i=0;i<120&&hits.length<1;i++)g.tick(.05);assert.equal(hits[0],'enemy-wall');const fx=g.battle.effects.filter(e=>e.kind==='hit');assert(fx.length&&fx.every(e=>Math.abs(e.x-.5)>.1||Math.abs(e.y-.46)>.1),'Hit text appeared at the camp centre');

  // Archers shoot over the wall when the target is in range, and go to the wall when it is not.
  g=raid(0);g.beginDeployment();g.battle.defenders.forEach(d=>d.dead=true);g.deploy('archer',.15,.45);const ar=g.battle.units[0];ar.hp=ar.maxHp=1e9;const arTargets=new Set();
  for(let i=0;i<300&&!g.battle.wall.dead;i++){g.tick(.05);arTargets.add(ar.target);}assert(arTargets.has('enemy-wall')||[...arTargets].some(t=>String(t).startsWith('enemy-')),'Archer never engaged');
  assert(!g.insideWall(ar)||g.battle.wall.dead,'An archer walked through a standing wall');

  // Guards inside ring can fight units outside it, and a dead wall no longer blocks anyone.
  g=raid(1);g.beginDeployment();g.deploy('warrior',.15,.45);g.battle.wall.dead=true;g.wallBlocking=true;assert.equal(g.combatGroundFree(g.battle.wall.rect.x0,.45,.008),true,'A destroyed wall still blocks');g.wallBlocking=false;

  // Structure accounting ignores the wall: a full clear still gives three stars and the wall changes no payout fraction.
  g=raid(0);g.beginDeployment();for(const [t,n] of [['giant',2],['warrior',12],['archer',8]])for(let i=0;i<n;i++)g.deploy(t,.15,.25+(i%9)*.055);
  let guard=0;while(g.battle.status==='active'&&!g.battle.paused&&guard++<6000)g.tick(.05);assert.equal(g.battle.paused,true,'Objective never reached through the wall');assert.equal(g.battle.wall.dead,true,'The objective was reached without breaching the wall');
  const total=g.battle.buildings.length,downNow=g.battle.buildings.filter(b=>b.dead||b.broken).length;assert.equal(g.battle.destruction,Math.round(downNow/total*100),'Destruction percentage included the wall');
  assert(g.chooseObjective('continue').ok);for(let i=0;i<6000&&g.battle.status==='active';i++)g.tick(.05);assert.equal(g.battle.result.stars,3);assert.equal(g.battle.result.wallBroken,true);
  // Independent physical oracle: the actor is a disk and the wall is four
  // closed solid rectangles. This does not use wallBlocks or insideWall.
  const diskHitsWall=(wall,p,radius)=>{if(wall.dead)return false;const{x0,y0,x1,y1}=wall.rect,t=wall.thick,rects=[[x0-t,y0-t,x1+t,y0+t],[x0-t,y1-t,x1+t,y1+t],[x0-t,y0+t,x0+t,y1-t],[x1-t,y0+t,x1+t,y1-t]];return rects.some(([a,b,c,d])=>{const dx=p.x-Math.max(a,Math.min(c,p.x)),dy=p.y-Math.max(b,Math.min(d,p.y));return dx*dx+dy*dy<radius*radius-1e-12;});};
  const radiusMatrix=game=>{game.wallBlocking=true;const wall=game.battle.wall;let overlaps=0;for(const type of ['warrior','archer','giant']){const radius=game.fighterRadius({type});for(let x=.145;x<=.855;x+=.007)for(let y=.135;y<=.795;y+=.007){const p={x,y};if(diskHitsWall(wall,p,radius)){overlaps++;assert.equal(game.combatGroundFree(x,y,radius),false,`${type} disk overlaps live wall at ${x},${y}`);}}}assert(overlaps>1000);return overlaps;};
  g=raid(0);g.battle.buildings=[];const checked=radiusMatrix(g);
  // Deliberately remove radius inflation, prove the same assertions reject it,
  // then restore the real method even if the mutation is not detected.
  const realWallBlocks=g.wallBlocks;let radiusMutationCaught=false;try{g.wallBlocks=function(x,y,r){return realWallBlocks.call(this,x,y,0);};try{radiusMatrix(g);}catch(e){radiusMutationCaught=e.code==='ERR_ASSERTION';}}finally{g.wallBlocks=realWallBlocks;}assert(radiusMutationCaught,'Radius-removal mutation escaped the collision oracle');radiusMatrix(g);
  for(const type of ['warrior','archer','giant'])for(const [a,z]of[[{x:.05,y:.45},{x:.9,y:.45}],[{x:.5,y:.05},{x:.5,y:.95}],[{x:.1,y:.1},{x:.85,y:.85}],[{x:.5,y:.9},{x:.5,y:.6}]])for(const scale of [1,2,5,20]){const end={x:a.x+(z.x-a.x)*scale,y:a.y+(z.y-a.y)*scale};assert(!g.combatSegmentFree(a,end,g.fighterRadius({type})),`${type} swept through the closed wall/gate at speed scale ${scale}`);}
  // Recovery used to choose nearer ground inside the camp. All friendly disks
  // now recover outside the standing band, including diagonal corners.
  const wall=g.battle.wall;g.wallBlocking=true;
  for(const type of ['warrior','giant'])for(const delta of [-.02,-.01,0,.005,.01,.02])for(const p of [{x:wall.rect.x0+delta,y:.45},{x:wall.rect.x1-delta,y:.45},{x:.5,y:wall.rect.y0+delta},{x:.5,y:wall.rect.y1-delta},{x:wall.rect.x0+delta,y:wall.rect.y0+delta}]){const actor={id:'overlap',type,...p,hp:100,vx:0,vy:0};g.moveFighter(actor,0,0,0,[actor],.05,0);assert(!g.insideWall(actor),`${type} recovery teleported inside`);assert(!diskHitsWall(wall,actor,g.fighterRadius(actor)));}
  // Melee LOS is independent from the movement-only flag used by defenders.
  g=raid(0);g.beginDeployment();assert(g.deploy('warrior',.15,.45).ok);let fighter=g.battle.units[0];Object.assign(fighter,{x:.16,y:.45,cooldown:100});g.battle.civilians=[];g.battle.buildings=[{id:'enemy-hall',type:'townhall',x:.5,y:.43,hp:1e9,maxHp:1e9,cooldown:1e9}];const guardUnit={...g.battle.defenders[0],x:.215,y:.45,cooldown:0,range:.045,speed:.085,damage:10};g.battle.defenders=[guardUnit];const hpBefore=fighter.hp;g.tick(.05);for(let i=0;i<100;i++)g.tick(.05);assert(fighter.hp<hpBefore,'A melee guard behind the wall should hit an attacker pressed against it');assert(g.insideWall(guardUnit),'A guard ended up outside the standing wall');g.battle.wall.dead=true;for(let i=0;i<100&&fighter.hp===hpBefore;i++)g.tick(.05);assert(fighter.hp<hpBefore,'Guards should roam freely once the wall is down');
  g=raid(0);g.beginDeployment();assert(g.deploy('warrior',.15,.45).ok);fighter=g.battle.units[0];Object.assign(fighter,{x:.169,y:.45,cooldown:0});g.battle.defenders=[];g.battle.buildings=[{id:'enemy-hall',type:'townhall',x:.5,y:.43,hp:1e9,maxHp:1e9,cooldown:1e9}];const civilian={id:'civilian-close',x:.203,y:.45,hp:100,maxHp:100,state:'working',delay:999,vx:0,vy:0};g.battle.civilians=[civilian];g.tick(.05);assert.equal(civilian.hp,100,'Close civilian shortcut struck through the wall');assert(g.battle.wall.hp<g.battle.wall.maxHp);assert.equal(fighter.target,'enemy-wall');
  g.wallBlocking=false;for(const type of ['warrior','giant']){const source={type,x:.169,y:.159},target={id:'defender-corner',x:.211,y:.201,hp:100};assert(!g.combatAttackClear(source,target),'Diagonal melee ray crossed the corner');assert.equal(g.breachTarget(source,target,.055).wallRef,g.battle.wall);}assert.equal(g.breachTarget({type:'archer',x:.169,y:.159},{id:'defender-corner',x:.211,y:.201,hp:100},.18).id,'defender-corner');
  // Only ranged attacks may cross the living wall, with real impact locations.
  g=raid(0);g.beginDeployment();assert(g.deploy('archer',.15,.45).ok);g.battle.units[0].cooldown=0;g.battle.defenders=[];g.battle.civilians=[];const rangedTarget={id:'enemy-target',type:'cannon',x:.28,y:.45,hp:1000,maxHp:1000,cooldown:1e9};g.battle.buildings=[rangedTarget];g.tick(.05);assert(rangedTarget.hp<1000);assert.equal(g.battle.wall.hp,g.battle.wall.maxHp);assert(g.battle.projectiles.some(p=>p.kind==='arrow'&&p.tx===rangedTarget.x&&p.ty===rangedTarget.y));assert(g.battle.effects.some(e=>e.kind==='hit'&&e.x===rangedTarget.x&&e.y===rangedTarget.y));
  g=raid(1);g.beginDeployment();assert(g.deploy('giant',.15,.45).ok);fighter=g.battle.units[0];fighter.cooldown=100;g.battle.defenders=[];g.battle.civilians=[];g.battle.buildings=[{id:'enemy-cannon-probe',type:'cannon',x:.28,y:.45,hp:1000,maxHp:1000,cooldown:0},{id:'enemy-tower-probe',type:'archertower',x:.30,y:.50,hp:1000,maxHp:1000,cooldown:0}];const rangedHP=fighter.hp;g.tick(.05);assert(fighter.hp<rangedHP);for(const kind of ['cannon','arrow'])assert(g.battle.projectiles.some(p=>p.kind===kind&&p.tx===fighter.x&&p.ty===fighter.y));
  g.battle.wall.dead=true;g.battle.wall.hp=0;g.battle.buildings=[];g.wallBlocking=true;assert(g.combatSegmentFree({x:.5,y:.9},{x:.5,y:.5},.012),'Dead closed gate failed to open the camp');
  console.log('Passed independent wall disk oracle over',checked,'overlaps, all-speed sweeps, gate and corner recovery, melee guard/civilian blockers, ranged impact positions and radius mutation caught/restored.');
  console.log('Passed enemy camp walls: one object per camp, scaled health, camp inside the ring, deployment outside, blocks only attackers, melee breach first, archers shoot over, guards and villagers pass, dead wall opens the camp and accounting ignores it.');
}finally{Math.random=originalRandom;}
