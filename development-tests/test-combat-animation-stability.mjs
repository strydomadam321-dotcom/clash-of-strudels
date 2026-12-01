import assert from 'node:assert/strict';
import fs from 'node:fs';
import {CombatSprites} from '../js/combat-sprites.js';
globalThis.Image=class{};
const sprites=new CombatSprites();
const world={time:0,game:{battle:{elapsed:0,units:[],defenders:[],buildings:[]}}};
const sheet={frames:Array.from({length:16},(_,i)=>({index:i}))};
const u={id:'slow-patrol',type:'goblin',x:.3,y:.3,hp:100,moving:false};
sprites.state(world,u);
let modeChanges=0,lastMoving=false,lastPose=null,poseChanges=0,lastChange=-10,minFrameDuration=Infinity;
for(let i=1;i<=1200;i++){
  world.time=i/60;u.x+=.025/60;u.y+=(i%2?1:-1)*1e-8;u.moving=i%2===0;
  const m=sprites.state(world,u),pose=sprites.pose(sheet,m,0).index;
  if(m.moving!==lastMoving){modeChanges++;lastMoving=m.moving;}
  if(lastPose!==null&&pose!==lastPose&&m.moving&&lastPose<8){poseChanges++;minFrameDuration=Math.min(minFrameDuration,world.time-lastChange);lastChange=world.time;}
  else if(lastPose!==pose)lastChange=world.time;
  lastPose=pose;
  assert.equal(m.face,1,'near-zero lateral noise changed facing');assert.equal(m.back,false);
}
assert.equal(modeChanges,1,'patrol oscillated between walking and resting');
assert(poseChanges>=35&&poseChanges<=45,`slow patrol changed poses ${poseChanges} times`);
assert(minFrameDuration>=.119,'walk frames advanced too quickly');
for(let i=0;i<180;i++){world.time+=1/60;u.x+=(i%2?1:-1)*1e-9;u.moving=true;sprites.state(world,u);}
assert.equal(sprites.motion.get(u.id).moving,false,'intent flag kept a stationary unit walking');
assert.equal(sprites.pose(sheet,sprites.motion.get(u.id),0).index,8,'rest uses planted ready pose');
// An eight-frame fast attack remains independent from the slow patrol frame clock.
u.attackUntil=.3;u.heading=0;world.game.battle.elapsed=.01;world.time+=.01;
let m=sprites.state(world,u);assert(m.attacking);assert.equal(sprites.pose(sheet,m,.01).index,8);
world.game.battle.elapsed=.21;world.time+=.2;m=sprites.state(world,u);assert.equal(sprites.pose(sheet,m,.21).index,10);
world.game.battle.elapsed=.5;world.time+=.29;m=sprites.state(world,u);assert.equal(m.attacking,false);
// Actual generated archer pixels: border-connected matte must disappear while paint remains.
const meta=JSON.parse(fs.readFileSync(new URL('./archer-pixel-metadata.json',import.meta.url),'utf8'));
const raw=new Uint8ClampedArray(fs.readFileSync(new URL('./archer-pixels.rgba',import.meta.url)));
let cleaned;
globalThis.document={createElement(){return{width:0,height:0,getContext(){return{drawImage(){},getImageData(){return{data:new Uint8ClampedArray(raw)}},putImageData(d){cleaned=d.data}}}}}};
const real={key:'archer',image:{naturalWidth:meta.width,naturalHeight:meta.height},frames:[]};sprites.prepare(real);
let paleBefore=0,paleAfter=0,paintBefore=0,paintAfter=0;
for(let i=0;i<raw.length;i+=4){const lo=Math.min(...raw.slice(i,i+3)),hi=Math.max(...raw.slice(i,i+3));if(lo>230&&hi-lo<16&&raw[i+3]>=245){paleBefore++;if(cleaned[i+3]>20)paleAfter++;}if(hi-lo>45&&raw[i+3]>=245){paintBefore++;if(cleaned[i+3]>200)paintAfter++;}}
assert.equal(real.frames.length,16);assert(real.frames.every(Boolean));
assert(paleAfter<paleBefore*.015,`pale background remains ${paleAfter}/${paleBefore}`);
assert(paintAfter/paintBefore>.998,'archer colour paint was damaged');
console.log({poseChanges,minFrameDuration,modeChanges,paleBefore,paleAfter,paintPreserved:paintAfter/paintBefore});
console.log('Passed slow patrol timing/facing/idle stability, planted resting frame, attack timing, and real archer alpha cleanup.');
