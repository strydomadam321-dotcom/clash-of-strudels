import assert from 'node:assert/strict';
import {readPNG}from './png-reader.mjs';
import {ChimneySmoke,CHIMNEY_SMOKE_FILE,CHIMNEY_SMOKE_FRAMES,CHIMNEY_SMOKE_SECONDS,smokeFrameMix}from '../js/chimney-smoke.js';
const im=readPNG(CHIMNEY_SMOKE_FILE);assert.equal(im.width,1774);assert.equal(im.height,887);
let soft=0,opaque=0;for(let i=3;i<im.data.length;i+=4){if(im.data[i]>8&&im.data[i]<240)soft++;if(im.data[i]>=240)opaque++;}
assert(soft>50000&&soft>opaque*5,'Smoke must retain graduated alpha, not opaque blobs');
for(const f of CHIMNEY_SMOKE_FRAMES){assert(f.w>50&&f.h>100);let paint=0;for(let y=f.y;y<f.y+f.h;y++)for(let x=f.x;x<f.x+f.w;x++)if(im.data[(y*im.width+x)*4+3]>8)paint++;assert(paint>1000);assert(f.anchorX>=0&&f.anchorX<=f.w);}
globalThis.Image=class{};let uploaded;
globalThis.document={createElement:()=>({getContext:()=>({drawImage(){},getImageData:()=>({data:new Uint8ClampedArray(im.data)}),putImageData:d=>uploaded=d.data})})};
const art=new ChimneySmoke();art.image.naturalWidth=im.width;art.image.naturalHeight=im.height;art.image.onload();assert(art.ready);
for(let i=3;i<im.data.length;i+=4){assert.equal(uploaded[i],im.data[i]<=2?0:im.data[i]);}
for(let time=0;time<CHIMNEY_SMOKE_SECONDS;time+=.037){const a=smokeFrameMix(time),b=smokeFrameMix(time+CHIMNEY_SMOKE_SECONDS);assert.equal(a.frame,b.frame);assert(Math.abs(a.mix-b.mix)<1e-10);assert(a.next>=0&&a.next<8&&a.mix>=0&&a.mix<=1);}
const stack=[],draws=[];const ctx={globalAlpha:1,save(){stack.push(this.globalAlpha);},restore(){this.globalAlpha=stack.pop();},drawImage(...a){assert(a.slice(1).every(Number.isFinite));draws.push({a,alpha:this.globalAlpha});}};
const world={ctx,base:35,zoom:1,time:.71},p={x:100,y:200},w=140;
assert(art.draw(world,{id:'well',type:'elixir'},p,w));assert.equal(stack.length,0);assert.equal(ctx.globalAlpha,1);
assert(draws.length>=1&&draws.length<=2);assert(Math.abs(draws.reduce((n,d)=>n+d.alpha,0)-.4)<1e-10);
for(const {a}of draws){const f=CHIMNEY_SMOKE_FRAMES.find(f=>f.x===a[1]&&f.y===a[2]),k=a[7]/f.w;assert(Math.abs(a[5]+f.anchorX*k-(p.x-.12*w))<1e-10);assert(Math.abs(a[6]+f.anchorY*k-(p.y-.71*w))<1e-10);}
const count=draws.length;assert(art.draw(world,{ruined:true},p,w));assert.equal(draws.length,count);
art.ready=false;assert.equal(art.draw(world,{},p,w),false);
console.log('Passed eight isolated generated smoke frames, soft alpha preservation, seamless3.8s mix, fixed chimney anchor, restrained opacity and ruined/missing-art handling.');

