import assert from 'node:assert/strict';
import fs from 'node:fs';
import zlib from 'node:zlib';
import {World} from '../js/world.js';

// Read the actual generated RGBA PNG rather than assuming its atlas dimensions.
const png=fs.readFileSync(new URL('../assets/settlement-buildings.png',import.meta.url));
const width=png.readUInt32BE(16),height=png.readUInt32BE(20);assert.equal(png[24],8);assert.equal(png[25],6);
let pieces=[];for(let i=8;i<png.length;){const n=png.readUInt32BE(i),type=png.toString('ascii',i+4,i+8);if(type==='IDAT')pieces.push(png.subarray(i+8,i+8+n));i+=n+12;}
const bytes=zlib.inflateSync(Buffer.concat(pieces)),stride=width*4,rgba=new Uint8ClampedArray(width*height*4);
const paeth=(a,b,c)=>{const p=a+b-c,aa=Math.abs(p-a),bb=Math.abs(p-b),cc=Math.abs(p-c);return aa<=bb&&aa<=cc?a:bb<=cc?b:c;};
for(let y=0;y<height;y++){const filter=bytes[y*(stride+1)],start=y*(stride+1)+1;for(let x=0;x<stride;x++){const n=y*stride+x,a=x>=4?rgba[n-4]:0,b=y?rgba[n-stride]:0,c=y&&x>=4?rgba[n-stride-4]:0;rgba[n]=(bytes[start+x]+[0,a,b,Math.floor((a+b)/2),paeth(a,b,c)][filter])&255;}}
assert.equal(rgba[3],0,'asset has a visible corner matte');
globalThis.document={createElement(){const canvas={width:0,height:0};let data;canvas.getContext=()=>({drawImage(image,sx=0,sy=0,sw=width,sh=height){
  const source=image.data||rgba,iw=image.width||image.naturalWidth||width;data=new Uint8ClampedArray(canvas.width*canvas.height*4);
  for(let y=0;y<canvas.height;y++)for(let x=0;x<canvas.width;x++){const sourceX=Math.min(iw-1,Math.floor(sx+x*sw/canvas.width)),sourceY=Math.floor(sy+y*sh/canvas.height),n=(sourceY*iw+sourceX)*4;data.set(source.subarray(n,n+4),(y*canvas.width+x)*4);}
},getImageData(){return{data}},putImageData(d){canvas.data=d.data}});return canvas;}};
const w=Object.create(World.prototype);w.settlementAtlas={naturalWidth:width,naturalHeight:height};w.base=35;w.zoom=1;w.prepareSettlementFrames();
for(const type of ['cottage','builderhut']){const f=w.spriteFrame(type),m=w.spriteMetrics(type,500,300);assert(f.w>width*.3&&f.h>height*.5);assert(f.groundWidth>width*.3);const k=1;assert(m.width>110*k&&m.width<190*k);assert(m.height>100*k&&m.height<190*k);assert(Math.abs(m.x+f.anchorX*m.scale-500)<1e-6);assert(Math.abs(m.y+f.anchorY*m.scale-300)<1e-6);assert(Number.isFinite(m.width+m.height));}
w.game={state:{buildings:[{id:'mine',type:'goldmine',x:16,y:16,level:1}]},villageSize:()=>18,staffSlots:()=>1,buildingOperational:()=>false};w.walkers=[];w.rebuildGrid(true);assert.equal(w.blocked.has(16*18+16),true);assert(w.cellFree(17.5,15.5));assert(!w.cellFree(18.1,15.5));const path=w.findPath({x:14.5,y:14.5},{x:17.5,y:15.5});assert(path.length>0);assert(path.every(p=>w.cellFree(p.x,p.y)));
assert.equal(w.buildingAlert(w.game.state.buildings[0]).label,'Needs workers');w.game.buildingOperational=()=>true;w.game.state.buildings[0].stored=700;assert.equal(w.buildingAlert(w.game.state.buildings[0]),null,'Full output uses a resource badge, not a warning');w.game.state.buildings[0].stored=0;assert.equal(w.buildingAlert(w.game.state.buildings[0]),null);
w.game.state.citizens=Array.from({length:8},(_,i)=>({id:'c'+i,job:i===0?'mine':null}));w.time=0;w.syncCitizens();assert.equal(w.walkers.length,8);assert.equal(w.walkers[0].job,'mine');w.game.state.citizens.pop();w.syncCitizens();assert.equal(w.walkers.length,7);
w.trees=[{x:17,y:8,size:1},{x:8,y:17,size:1},{x:-2,y:8,size:1}];w.boulders=[{x:16.5,y:8,size:1}];w.sceneryCache=new Map();const expanded=w.sceneScenery();assert(expanded.trees.every(p=>p.x<0||p.y<0||p.x>18||p.y>18),'old border tree remains in expanded land');assert.equal(expanded.trees[0].x,19);assert.equal(expanded.trees[1].y,19);assert.equal(expanded.boulders[0].x,18.5);w.game.battle={status:'active'};assert.equal(w.sceneScenery().trees[0].x,17,'battle forest stopped using 16-tile layout');w.game.battle=null;assert.equal(w.sceneScenery(),expanded,'expanded scenery should be cached');
console.log('Passed real cottage/hut atlas alpha and grounded metrics, expanded-grid navigation, worker/full-store alerts and civilian count/job synchronization.');
