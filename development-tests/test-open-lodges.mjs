import assert from 'node:assert/strict';
import {readPNG} from './png-reader.mjs';
import {StructureArt} from '../js/structure-art.js';
import {HALF_DAMAGE_ART,HalfDamageVisuals} from '../js/half-damage.js';
import {World} from '../js/world.js';
import {villageLoadingAssets} from '../js/loading.js';

const images={};
for(const name of ['archer-lodge.png','giant-lodge.png']){
 const im=readPNG(name);images[name]=im;assert.equal(im.width,1536);assert.equal(im.height,768);
 for(let cell=0;cell<2;cell++){
  let pixels=0;
  for(let y=0;y<768;y++)for(let x=0;x<768;x++){
   const a=im.data[(y*im.width+cell*768+x)*4+3];
   if(x<76||x>=692||y<76||y>=692)assert.equal(a,0,`${name} cell ${cell} has edge bleed`);
   if(a>128)pixels++;
  }
  assert(pixels>100000,`${name} has no real building paint`);
 }
}
globalThis.Image=class{};
globalThis.document={createElement(){const canvas={width:0,height:0};canvas.getContext=()=>({drawImage:source=>canvas.data=new Uint8ClampedArray(source.data),getImageData:()=>({data:canvas.data}),putImageData:d=>canvas.data=d.data});return canvas;}};
const art=new StructureArt();
for(const [key,name]of [['archer','archer-lodge.png'],['giant','giant-lodge.png']]){
 const im=images[name],lodge=art[key];Object.assign(lodge.image,{naturalWidth:im.width,naturalHeight:im.height,data:im.data});lodge.image.onload();assert(lodge.ready,`${name} preparation failed`);
 const type=key==='archer'?'archerlodge':'gianthall',full=art.asset({type}),half=art.asset({type},true);
 assert.equal(full.image,lodge.texture);assert.equal(half.image,lodge.texture);
 assert.equal(half.frame.x-full.frame.x,768);
 for(const k of ['w','h','anchorX','anchorY','groundWidth'])assert.equal(full.frame[k],half.frame[k],`${type}: half-health art changes ${k}`);
 const world=Object.create(World.prototype);Object.assign(world,{base:35,zoom:1,structureArt:art});const m=world.spriteMetrics(type,500,300);
 assert.equal(m.frame,full.frame);assert(Math.abs(m.y+full.frame.anchorY*m.scale-300)<1e-8);
 const damage=new HalfDamageVisuals();damage.structureArt=art;assert.equal(damage.asset({type}).frame,half.frame);
 const entries=villageLoadingAssets({structureArt:art});assert(entries.some(e=>e.image===lodge.image&&e.ready()),`${name} not gated before entry`);
}
assert.deepEqual(HALF_DAMAGE_ART.archerlodge,['archer',1]);assert.deepEqual(HALF_DAMAGE_ART.gianthall,['giant',1]);
for(const name of ['archer-lodge-ui.png','giant-lodge-ui.png']){const im=readPNG(name);assert.equal(im.width,512);assert.equal(im.height,512);assert.equal(im.data[3],0);}
console.log('Passed open-lodge pairs: real pixels/padding, actual world routing, shared anchors, matching damage, loading gates and card exports.');
