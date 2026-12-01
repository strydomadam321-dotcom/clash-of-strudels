import {WallArt} from '../js/wall-art.js';
import assert from 'node:assert/strict';
import fs from 'node:fs';import vm from 'node:vm';import zlib from 'node:zlib';
import {WallGateArt,WALL_GATE_MANIFEST,cleanGateAlpha,gateProjection} from '../js/wall-gate-art.js';
import {readPNG} from './png-reader.mjs';
globalThis.Image=class{};
const art=new WallGateArt();
for(let tier=1;tier<=5;tier++){
 const spec=WALL_GATE_MANIFEST[tier-1],im=readPNG(spec.file.replace('assets/','')),original=im.data;
 assert.equal(im.width,spec.width);assert.equal(im.height,spec.height);assert(original[3]<=2,'Only negligible background alpha is allowed before cleanup');
 const pixels=cleanGateAlpha(new Uint8ClampedArray(original));let removed=0;
 for(let i=3;i<pixels.length;i+=4){assert(pixels[i]===0||pixels[i]>=190);if(original[i]>0&&pixels[i]===0)removed++;}
 assert(removed>0,'Fringe cleanup must run');
 assert.equal(spec.frames.length,7);
 for(const [row,f]of spec.frames.entries()){
  let paint=0;
  for(let y=f.y;y<f.y+f.h;y++)for(let x=f.x;x<f.x+f.w;x++)if(pixels[(y*im.width+x)*4+3]>=190)paint++;
  assert(paint>1500,`${spec.key} missing state ${row}`);
  assert(f.ground.span>150,'Dedicated gate resolution regressed');
  for(const height of [1,.3]){
   const projection=gateProjection(f,height),left=f.ground.left,right=f.ground.right;
   const slope=(height*(right.y-left.y)+projection.shear*(right.x-left.x))/(right.x-left.x);
   assert(Math.abs(slope+.5)<1e-12,'Connector baseline must remain exact 2:1 at construction heights');
  }
 }
 let uploaded;
 globalThis.document={createElement:()=>({width:0,height:0,getContext:()=>({
  drawImage(){},getImageData:()=>({data:new Uint8ClampedArray(original)}),putImageData:d=>{uploaded=d.data;}
 })})};
 const sheet=art.sheets[tier-1];sheet.image.naturalWidth=im.width;sheet.image.naturalHeight=im.height;
 art.prepare(sheet);sheet.ready=true;assert(art.ready(tier));const fittedHeight=art.heightForWall(tier,.9);assert(Math.abs(fittedHeight*sheet.frames[0].heightAboveGround*1.5/sheet.frames[0].ground.span-.9)<1e-12,'Gate height must match actual neighboring post height');assert(uploaded);assert(sheet.projectedTop.every(Number.isFinite));
 let depth=0,calls=[];const ctx={globalAlpha:1,save(){depth++;},restore(){depth--;},translate(){},scale(){},transform(...v){calls.push(['transform',...v]);},drawImage(...v){calls.push(['image',...v]);}};
 const world={base:35,zoom:1.7,ctx},p={x:300,y:200},scales=[];
 for(let row=0;row<7;row++){assert(art.paint(world,tier,row,p,true));const call=calls.filter(v=>v[0]==='image').at(-1);scales.push(call[8]/spec.frames[row].w);}
 assert(scales.every(k=>Math.abs(k-scales[0])<1e-12),'Damage state scaling must stay fixed');assert.equal(depth,0);
 assert(art.top(world,tier,p)<p.y);
 assert(sheet.projectedTopTall.every(Number.isFinite));
 assert.equal(art.top(world,tier,p),art.top(world,tier,p,1),'Default height unchanged');
 assert(art.top(world,tier,p,1.25)<art.top(world,tier,p),'Taller posts must raise the true opaque top');
 const f=spec.frames[0],g=f.ground,sh=gateProjection(f,1.25).shear;let expectedTop=Infinity;
 for(let y=0;y<f.h;y++)for(let x=0;x<f.w;x++)if(pixels[((y+f.y)*im.width+x+f.x)*4+3]>=190)expectedTop=Math.min(expectedTop,(y-g.anchorY)*1.25+sh*(x-g.anchorX));
 assert.equal(art.top(world,tier,p,1.25),p.y+expectedTop*world.base*world.zoom*1.5/g.span,'Tall top must match actual projected opaque pixels');
 sheet.ready=false;assert.equal(art.paint(world,tier,0,p,false),false);assert.equal(art.top(world,tier,p),null);
}
console.log('Passed all five replacement gate PNG sets,35 states and wall-relative height calibration; gate PNG states, alpha cleanup, gutter rectangles, connector registration, exact projected slope, fixed damage scale and failed-load fallback.');


// A dedicated gate already includes its piers; do not overlay connector beams
// or a second regular wall post at the same endpoint.
{
 const renderer=Object.create(WallArt.prototype),calls=[];renderer.gates={ready:()=>true};renderer.ready=()=>true;renderer.contact=()=>{};renderer.join=()=>{throw new Error('Connector passes through generated gate');};renderer.paint=(world,w,tier,col)=>calls.push(col);
 const world={base:35,zoom:1,point:(x,y)=>({x,y}),wallCornerArt:{ready:true}};
 renderer.village(world,{}, {sd:'north',i:8},{tier:1,n:16,side:'north',at:8,t:.1,alpha:1});assert.deepEqual(calls,[2]);calls.length=0;
 const wall={level:1,rect:{x0:0,x1:1,y0:0,y1:1}};renderer.camp(world,wall,{sd:'gate',fixed:16,k0:7,k1:9});assert.deepEqual(calls,[2]);calls.length=0;
 renderer.camp(world,wall,{sd:'south',fixed:16,k0:6,k1:7});assert(!calls.includes(1),'Ordinary post overlaps gate pier');
 for(const spec of WALL_GATE_MANIFEST){const image=readPNG(spec.file.replace('assets/','')),f=spec.frames[0],g=f.ground;assert(g.footDepth>0);for(const side of ['left','right']){const cx=f.x+g[side].x,ys=[];for(let x=Math.round(cx)-8;x<=Math.round(cx)+8;x++){let bottom=-1;for(let y=f.y;y<f.y+f.h;y++)if(image.data[(y*image.width+x)*4+3]>=190)bottom=y;if(bottom>=0)ys.push(bottom-f.y);}ys.sort((a,b)=>a-b);const median=ys[Math.floor(ys.length/2)];assert(Math.abs(median-g[side].y-g.footDepth)<=1,'Foot anchor is still on the front edge');}}
 console.log('Passed no gate connector overlays, no duplicate camp pier and actual-pixel ground-footprint center registration for all five tiers.');
}
