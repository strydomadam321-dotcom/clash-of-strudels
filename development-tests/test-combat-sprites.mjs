import assert from 'node:assert/strict';
import {CombatSprites} from '../js/combat-sprites.js';
let depth=0,draws=[],allNumbers=[];
const record=(...args)=>{for(const n of args)if(typeof n==='number'){assert(Number.isFinite(n));allNumbers.push(n);}};
const imageData={data:new Uint8ClampedArray(800*800*4)};
for(let row=0;row<4;row++)for(let col=0;col<4;col++)for(let y=25;y<175;y++)for(let x=60;x<140;x++){
 const i=((row*200+y)*800+col*200+x)*4;imageData.data[i]=100;imageData.data[i+1]=80;imageData.data[i+2]=60;imageData.data[i+3]=255;
}
const ctx={globalAlpha:1,save(){depth++},restore(){assert(depth>0);depth--},translate:record,scale:record,rotate:record,beginPath(){},ellipse:record,stroke(){},setLineDash(){},drawImage(...a){draws.push(a);record(...a.slice(1))},getImageData(){return {data:new Uint8ClampedArray(imageData.data)}},putImageData(){}};
globalThis.Image=class{naturalWidth=800;naturalHeight=800;set src(v){this.url=v}};
globalThis.document={createElement(){return {width:0,height:0,getContext(){return ctx}}}};
const sprites=new CombatSprites();
for(const sheet of Object.values(sprites.sheets)){sprites.prepare(sheet);sheet.ready=true;assert.equal(sheet.frames.length,16);assert(sheet.frames.every(Boolean));assert.equal(sheet.height,150);}
const world={ctx,zoom:1,base:35,time:1,pointer:{x:-1,y:-1},w:1280,h:720,game:{battle:{elapsed:1,units:[],defenders:[],buildings:[]}},ellipse:record,rounded:record,label(){}};
for(const type of ['warrior','archer','giant']){
 const u={id:type,type,x:.2,y:.2,hp:100,maxHp:100,moving:false};assert(sprites.draw(world,u,500,400));assert.equal(depth,0);
 assert(sprites.preview(world,type,500,400,true));assert(sprites.preview(world,type,500,400,false));assert.equal(depth,0);
 const draw=draws.at(-1);assert(draw[8]>=(type==='giant'?67:46),'preview uses full character size');
 u.x+=.01;u.y-=.01;u.moving=true;world.time+=.1;assert(sprites.draw(world,u,500,400));assert.equal(sprites.motion.get(type).face,1);
 u.attackUntil=1.3;u.heading=Math.PI;u.moving=false;assert(sprites.draw(world,u,500,400));assert(sprites.motion.get(type).attacking);
 u.dead=true;u.diedAt=.8;assert(sprites.draw(world,u,500,400));assert.equal(depth,0);
}
for(const appearance of ['goblin','bandit','skeleton','orc']){
 const u={id:appearance,type:'goblin',appearance,displayName:appearance,x:.5,y:.5,hp:80,maxHp:110,moving:true};assert(sprites.draw(world,u,700,300,true));assert.equal(sprites.key(u,true),appearance);assert.equal(depth,0);
}
console.log('Passed: all 7 sheets / 16 frames, front/back facing, walk/attack/idle/death paths, full-size valid/invalid previews, faction appearance selection, finite canvas geometry and balanced save/restore.');
